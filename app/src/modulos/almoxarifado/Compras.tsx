/**
 * Pedir a compra de um item que o almoxarifado não tem: a pessoa cola o link do
 * produto (o nome vem do link), completa e envia. O administrador edita, aprova
 * ou recusa; aprovado, vai para a lista de compras; quando chega, vira item.
 */
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { buscaItemAlmox, lerLinkColado, linkSeguro, quantidadeAlmox, ROTULO_SITUACAO_COMPRA, UNIDADES_ALMOX, type Registro } from '@crads/dominio';
import { BotaoFoto } from '../../componentes/BotaoFoto';
import { Icone } from '../../componentes/Icone';
import { MiniaturaBlob } from '../../componentes/Miniatura';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { CAMPO_DECIMAL, lerNumero } from '../../plataforma/numero';
import { comprimirFoto, recortar } from '../../plataforma/imagem';
import { identificarPelaFoto } from './api';
import { dataHoraBR, useAlmox, usePapelAlmox } from './dados';
import { FotoItem } from './FotoItem';

const seloCompra = (sit: string) => `selo${sit === 'comprado' ? ' ok' : sit === 'enviado' ? ' perto' : ''}`;
const siteDoLink = (l: string) => l.replace(/^https?:\/\/(www\.|produto\.)?/i, '').split(/[/?#]/)[0];

export function LinhaCompra({ c, situacao = false, podeEntrada = false }: { c: Registro; situacao?: boolean; podeEntrada?: boolean }) {
  return (
    <li className={podeEntrada ? 'linha-compra' : undefined}>
      <Link to={`/almoxarifado/compras/${c.id}`} className="item-almox" data-testid="linha-compra-nova">
        <FotoItem item={c} colecao="almox_compra" tamanho={56} />
        <div className="item-almox-texto">
          <strong>{String(c.nome ?? '')}</strong>
          <b>{quantidadeAlmox(Number(c.quantidade), c.unidade)}</b>
          <span className="dica">{String(c.solicitante_nome ?? '')}</span>
          {situacao ? <span className={seloCompra(String(c.situacao))}>{ROTULO_SITUACAO_COMPRA[String(c.situacao)]}</span> : <span className="selo">Item novo</span>}
        </div>
      </Link>
      {podeEntrada && (
        <Link className="botao-secundario pequeno" aria-label={`Comprei ${String(c.nome ?? '')}`} to={`/almoxarifado/novo?compra=${c.id}`}>
          Comprei
        </Link>
      )}
    </li>
  );
}

interface Campos {
  link: string;
  nome: string;
  descricao: string;
  quantidade: string;
  unidade: string;
}

function CamposCompra({ v, setV, depoisDoLink }: { v: Campos; setV: (f: (x: Campos) => Campos) => void; depoisDoLink?: ReactNode }) {
  const colar = (texto: string) =>
    setV((x) => {
      const lido = lerLinkColado(texto);
      return { ...x, link: lido.link || texto, nome: x.nome.trim() ? x.nome : lido.nome };
    });
  return (
    <>
      <label>
        Link do produto
        <input inputMode="url" autoCapitalize="off" value={v.link} onChange={(e) => colar(e.target.value)} placeholder="Cole aqui o link da loja" />
      </label>
      {depoisDoLink}
      <label>
        Nome do item
        <input required value={v.nome} onChange={(e) => setV((x) => ({ ...x, nome: e.target.value }))} placeholder="Ex.: Colher de pedreiro nº 8" />
      </label>
      <label>
        Detalhes
        <textarea className="texto-curto" rows={2} value={v.descricao} onChange={(e) => setV((x) => ({ ...x, descricao: e.target.value }))} placeholder="Tamanho, material, marca…" />
      </label>
      <div className="duas-colunas">
        <label>
          Quantidade
          <input {...CAMPO_DECIMAL} required value={v.quantidade} onChange={(e) => setV((x) => ({ ...x, quantidade: e.target.value }))} />
        </label>
        <label>
          Unidade
          <input list="unidades-compra" value={v.unidade} onChange={(e) => setV((x) => ({ ...x, unidade: e.target.value }))} />
          <datalist id="unidades-compra">
            {UNIDADES_ALMOX.map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
        </label>
      </div>
    </>
  );
}

/** Confere e prepara os dados; devolve o que falta, em palavras. */
function lerCampos(v: Campos): { erro: string } | { dados: Record<string, unknown> } {
  const q = lerNumero(v.quantidade);
  if (v.link.trim() && !linkSeguro(v.link)) return { erro: 'Confira o link: copie o endereço do produto na loja.' };
  if (!v.nome.trim()) return { erro: 'Escreva o nome do item.' };
  if (q === null || q <= 0) return { erro: 'Escreva a quantidade.' };
  return { dados: { link: v.link.trim(), nome: v.nome.trim(), descricao: v.descricao.trim(), quantidade: q, unidade: v.unidade.trim() || 'unidade' } };
}

export function NovaCompra() {
  const { repo, db, viveiroId, sessao, online } = useApp();
  const papel = usePapelAlmox();
  const dados = useAlmox();
  const navegar = useNavigate();
  const viveiro = useLiveQuery(() => (viveiroId ? db.colecao('viveiro').get(viveiroId) : undefined), [viveiroId]);
  const [v, setV] = useState<Campos>({ link: '', nome: '', descricao: '', quantidade: '1', unidade: 'unidade' });
  const [foto, setFoto] = useState<{ foto: Blob; miniatura: Blob } | null>(null);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [lendo, setLendo] = useState(false);
  const [aviso, setAviso] = useState('');
  const vez = useRef(0);
  if (!papel.pedeCompra) return <Tela titulo="Pedir compra"><p className="mensagem alerta">Você não tem acesso para pedir compras.</p></Tela>;
  // talvez o almoxarifado já tenha: avisa antes de comprar de novo
  const jaTem = v.nome.trim().length >= 3 ? dados?.itens.find((i) => i.saldo > 0 && buscaItemAlmox(i, v.nome)) : undefined;

  /** Print da loja (ou foto do produto): a IA preenche o que a pessoa ainda não escreveu e recorta a foto. */
  async function lerImagem(f: File) {
    const minha = ++vez.current;
    setErro('');
    setAviso('');
    try {
      const inteira = await comprimirFoto(f, 1600, 0.8);
      const guardar = (c: { foto: Blob; miniatura: Blob }) => setFoto({ foto: c.foto, miniatura: c.miniatura });
      guardar(await comprimirFoto(f, 1024, 0.7));
      if (!online) return setAviso('Sem internet: escreva o nome e os detalhes.');
      setLendo(true);
      const r = await identificarPelaFoto(sessao, inteira.foto, true);
      if (minha !== vez.current) return;
      if (!r.ok) return setAviso(`Não deu para ler agora. Escreva o nome e os detalhes.${r.mensagem ? ` (${r.mensagem})` : ''}`);
      setV((x) => ({ ...x, nome: x.nome.trim() ? x.nome : (r.nome ?? ''), descricao: x.descricao.trim() ? x.descricao : (r.descricao ?? ''), unidade: x.unidade === 'unidade' && r.unidade ? r.unidade : x.unidade }));
      setAviso('Preenchido. Confira e diga a quantidade.');
      if (r.area) guardar(await comprimirFoto(await recortar(inteira.foto, r.area), 1024, 0.75));
    } catch {
      if (minha === vez.current) setErro('Não deu para abrir esta imagem.');
    } finally {
      if (minha === vez.current) setLendo(false);
    }
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const lido = lerCampos(v);
    if ('erro' in lido) return setErro(lido.erro);
    setErro('');
    setSalvando(true);
    try {
      const c = await repo.salvar('almox_compra', {
        ...lido.dados,
        quantidade_pedida: lido.dados.quantidade,
        codigo: await repo.codigoProvisorio('PC'),
        solicitante_usuario_id: papel.id,
        solicitante_nome: papel.nome,
        destino: String(viveiro?.nome ?? ''),
        situacao: 'enviado',
        enviado_em: new Date().toISOString(),
      });
      if (foto) {
        await db._miniaturas.put({ id: c.id, blob: foto.miniatura });
        await repo.anexarArquivo('almox_compra', c.id, 'foto', foto.foto, 'compra.jpg');
        await repo.anexarArquivo('almox_compra', c.id, 'miniatura', foto.miniatura, 'compra-mini.jpg');
      }
      navegar(`/almoxarifado/compras/${c.id}?novo=1`, { replace: true });
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : 'Não foi possível enviar.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Tela titulo="Pedir compra">
      <form className="formulario" onSubmit={(e) => void enviar(e)} data-testid="form-compra">
        <p className="dica explica">Ache o produto na loja (por exemplo, no Mercado Livre), toque em Compartilhar, copie o link e cole aqui.</p>
        <CamposCompra
          v={v}
          setV={setV}
          depoisDoLink={
            <section className="cartao formulario" data-testid="print-compra">
              {foto ? (
                <MiniaturaBlob blob={foto.miniatura} alt="Foto do produto" tamanho={120} />
              ) : linkSeguro(v.link) && !v.nome.trim() ? (
                <p className="mensagem alerta" data-testid="link-sem-nome">
                  Este link não mostra o nome do produto. Tire um print da tela da loja e anexe aqui: o app preenche o resto.
                </p>
              ) : (
                <p>Anexe o print do produto: o app preenche o resto.</p>
              )}
              <BotaoFoto className="botao-secundario" rotuloAnexar="Anexar o print" aoEscolher={(f) => void lerImagem(f)}>
                <Icone nome="camera" /> Tirar foto
              </BotaoFoto>
              {!foto && <p className="dica">A imagem vai para a IA do Google: sem pessoas nem documentos.</p>}
              {lendo && <p className="mensagem">Lendo o produto…</p>}
              {aviso && (
                <p className="mensagem alerta" data-testid="aviso-ia">
                  {aviso}
                </p>
              )}
            </section>
          }
        />
        {jaTem && (
          <p className="mensagem alerta" data-testid="ja-tem">
            O almoxarifado já tem: <Link to={papel.pede ? '/almoxarifado/pedir' : `/almoxarifado/itens/${jaTem.id}`}>{jaTem.nome}</Link>.
          </p>
        )}
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <button className="botao-principal" disabled={salvando}>
          <Icone nome="certo" /> {salvando ? 'Enviando…' : 'Enviar pedido'}
        </button>
      </form>
    </Tela>
  );
}

export function DetalheCompra() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { repo } = useApp();
  const papel = usePapelAlmox();
  const dados = useAlmox();
  const [v, setV] = useState<Campos | null>(null);
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState(params.get('novo') ? 'Pedido enviado. Você recebe um aviso.' : '');
  if (!dados) return <Tela titulo="Pedido de compra"><p className="vazio">Carregando…</p></Tela>;
  const c = dados.compras.find((x) => x.id === id);
  if (!c) return <Tela titulo="Pedido de compra"><p className="vazio">Pedido não encontrado.</p></Tela>;
  const sit = String(c.situacao);
  const link = linkSeguro(c.link);
  const pedida = Number(c.quantidade_pedida ?? c.quantidade);
  const edita = papel.admin && ['enviado', 'aprovado', 'recusado'].includes(sit);
  const campos: Campos = v ?? { link: String(c.link ?? ''), nome: String(c.nome ?? ''), descricao: String(c.descricao ?? ''), quantidade: String(c.quantidade ?? '').replace('.', ','), unidade: String(c.unidade ?? '') };

  async function gravar(mais: Record<string, unknown>, ok: string, comCampos = true) {
    setErro('');
    setMsg('');
    const lido = comCampos && edita ? lerCampos(campos) : { dados: {} };
    if ('erro' in lido) return setErro(lido.erro);
    try {
      await repo.salvar('almox_compra', { ...lido.dados, ...mais }, id);
      setV(null);
      setMsg(ok);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.');
    }
  }
  const analise = () => ({ analisado_por_nome: papel.nome, analisado_em: new Date().toISOString() });

  return (
    <Tela titulo="Pedido de compra">
      <section className="cartao formulario">
        <div className="item-almox-texto">
          <p>
            <span className={seloCompra(sit)} data-testid="situacao-compra">
              {ROTULO_SITUACAO_COMPRA[sit]}
            </span>
          </p>
          {(Boolean(c.foto) || Boolean(c.miniatura)) && <FotoItem item={c} colecao="almox_compra" tamanho={140} />}
          <strong>{String(c.nome)}</strong>
          <b data-testid="qtd-compra">{quantidadeAlmox(Number(c.quantidade), c.unidade)}</b>
          {pedida !== Number(c.quantidade) && <span className="dica">Pediu {quantidadeAlmox(pedida, c.unidade)}</span>}
          {Boolean(c.descricao) && <span>{String(c.descricao)}</span>}
        </div>
        {link && (
          <a className="botao-secundario" href={link} target="_blank" rel="noopener noreferrer" title={siteDoLink(link)}>
            Ver na loja
          </a>
        )}
        <ul className="rastro-pedido">
          <li>
            {String(c.solicitante_nome ?? '')}
            {c.destino ? ` · ${String(c.destino)}` : ''} · {dataHoraBR(c.enviado_em)} · {String(c.codigo ?? '')}
          </li>
          {Boolean(c.analisado_em) && (
            <li>
              {sit === 'recusado' ? 'Recusado' : 'Aprovado'} por {String(c.analisado_por_nome ?? '')} · {dataHoraBR(c.analisado_em)}
              {sit === 'recusado' && c.motivo ? ` · ${String(c.motivo)}` : ''}
            </li>
          )}
          {Boolean(c.comprado_em) && (
            <li>
              Chegou · {String(c.comprado_por_nome ?? '')} · {dataHoraBR(c.comprado_em)}
            </li>
          )}
          {Boolean(c.cancelado_em) && <li>Cancelado · {dataHoraBR(c.cancelado_em)}</li>}
        </ul>
      </section>

      {msg && <p className="mensagem">{msg}</p>}

      {sit === 'aprovado' && papel.almoxarife && (
        <Link className="botao-principal" to={`/almoxarifado/novo?compra=${c.id}`}>
          <Icone nome="certo" /> Comprei
        </Link>
      )}
      {sit === 'comprado' && Boolean(c.item_id) && (papel.pede || papel.veTudo) && (
        <Link className="botao-secundario" to={`/almoxarifado/itens/${String(c.item_id)}`}>
          Ver o item
        </Link>
      )}

      {edita && (
        <form
          className="cartao formulario"
          data-testid="editar-compra"
          onSubmit={(e) => {
            e.preventDefault();
            void (sit === 'aprovado' ? gravar({}, 'Pedido atualizado.') : gravar({ situacao: 'aprovado', motivo: '', ...analise() }, 'Aprovado. Está na lista de compras.'));
          }}
        >
          <h2>{sit === 'aprovado' ? 'Editar' : 'Conferir e aprovar'}</h2>
          <CamposCompra v={campos} setV={(f) => setV(f(campos))} />
          <button className="botao-principal">
            <Icone nome="certo" /> {sit === 'aprovado' ? 'Salvar' : 'Aprovar'}
          </button>
          {sit !== 'recusado' && (
            <details className="mais-almox">
              <summary>Recusar</summary>
              <label>
                Motivo da recusa
                <input value={motivo} onChange={(e) => setMotivo(e.target.value)} />
              </label>
              <button type="button" className="botao-secundario" onClick={() => (motivo.trim() ? void gravar({ situacao: 'recusado', motivo: motivo.trim(), ...analise() }, 'Pedido recusado.', false) : setErro('Escreva o motivo da recusa.'))}>
                Recusar o pedido
              </button>
            </details>
          )}
        </form>
      )}

      {sit === 'enviado' && c.solicitante_usuario_id === papel.id && (
        <button className="botao-secundario" onClick={() => confirm('Cancelar este pedido?') && void gravar({ situacao: 'cancelado', cancelado_em: new Date().toISOString() }, 'Pedido cancelado.', false)}>
          Cancelar o pedido
        </button>
      )}
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
    </Tela>
  );
}

/**
 * Ficha do item: foto e descrição ao lado, quantidade e situação, entrada,
 * saída e acerto (com motivo), edição com histórico (o que era, o que ficou,
 * quem e quando) e a linha do tempo de tudo o que aconteceu. A quantidade só
 * muda por entrada, saída ou acerto; um lançamento errado é desfeito com um
 * acerto ao contrário (nada é apagado).
 */
import { useState, type FormEvent } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { CATEGORIAS_ALMOX, efeitoMov, normalizarBusca, quantidadeAlmox, ROTULO_CATEGORIA_ALMOX, ROTULO_SITUACAO_ITEM, UNIDADES_ALMOX, type Registro } from '@crads/dominio';
import { BotaoFoto } from '../../componentes/BotaoFoto';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { CAMPO_DECIMAL, lerNumero, mostrarNumero } from '../../plataforma/numero';
import { comprimirFoto } from '../../plataforma/imagem';
import { CLASSE_SITUACAO, dataHoraBR, useAlmox, usePapelAlmox } from './dados';
import { FotoItem } from './FotoItem';

type Acao = '' | 'entrada' | 'saida' | 'acerto' | 'editar';
const ROTULO_CAMPO: Record<string, string> = { nome: 'Nome', descricao: 'Descrição', categoria: 'Categoria', unidade: 'Unidade', minimo: 'Mínimo', local: 'Local', foto: 'Foto', nao_comprar: 'Não comprar mais' };

export function DetalheItem() {
  const { id = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const { db, repo, online } = useApp();
  const dados = useAlmox();
  const papel = usePapelAlmox();
  const [acao, setAcao] = useState<Acao>(params.get('comprei') && papel.almoxarife ? 'entrada' : '');
  const [f, setF] = useState({ quantidade: params.get('comprei') ?? '', destino: '', destino_viveiro_id: '', recebedor: '', motivo: '', sinal: '-' });
  const [ed, setEd] = useState<Record<string, string>>({});
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState(params.get('novo') ? 'Item cadastrado.' : '');
  const [salvando, setSalvando] = useState(false);
  const viveiros = useAlmoxViveiros();

  if (!dados) return <Tela titulo="Item"><p className="vazio">Carregando…</p></Tela>;
  const item = dados.itens.find((i) => i.id === id);
  if (!item) return <Tela titulo="Item"><p className="vazio">Item não encontrado.</p></Tela>;
  const movs = dados.movs.filter((m) => m.item_id === id);
  const estornados = new Set(movs.map((m) => String(m.estorno_de ?? '')).filter(Boolean));
  const edicoes = dados.edicoes.filter((e) => e.item_id === id);
  const linha = [...movs.map((m) => ({ tipo: 'mov' as const, data: String(m.criado_no_aparelho_em ?? ''), r: m })), ...edicoes.map((e) => ({ tipo: 'ed' as const, data: String(e.criado_no_aparelho_em ?? ''), r: e }))].sort((a, b) => b.data.localeCompare(a.data));

  function abrir(a: Acao) {
    setErro('');
    setMsg('');
    setAcao(acao === a ? '' : a);
    if (a === 'editar') setEd({ nome: item!.nome, descricao: item!.descricao, categoria: item!.categoria, unidade: item!.unidade, minimo: item!.minimo ? mostrarNumero(item!.minimo) : '', local: item!.local });
    else setF({ quantidade: '', destino: '', destino_viveiro_id: '', recebedor: '', motivo: '', sinal: '-' });
  }

  async function lancar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    const q = lerNumero(f.quantidade);
    if (q === null || q <= 0) return setErro('Escreva a quantidade.');
    if (acao === 'saida' && !f.destino.trim()) return setErro('Diga para onde vai.');
    if (acao === 'acerto' && !f.motivo.trim()) return setErro('Escreva o motivo do acerto.');
    const efeito = acao === 'entrada' ? q : acao === 'saida' ? -q : f.sinal === '-' ? -q : q;
    if (item!.saldo + efeito < 0) return setErro(`O almoxarifado tem ${quantidadeAlmox(Math.max(0, item!.saldo), item!.unidade)}.`);
    setSalvando(true);
    try {
      await repo.salvar('almox_mov', {
        codigo: await repo.codigoProvisorio('MA'),
        item_id: id,
        tipo: acao,
        quantidade: acao === 'acerto' ? efeito : q,
        item_nome: item!.nome,
        unidade: item!.unidade,
        motivo: f.motivo.trim(),
        destino: acao === 'saida' ? f.destino.trim() : '',
        destino_viveiro_id: acao === 'saida' && f.destino_viveiro_id ? f.destino_viveiro_id : null,
        recebedor: acao === 'saida' ? f.recebedor.trim() : '',
        feito_por_nome: papel.nome,
      });
      const compra = acao === 'entrada' && dados!.compras.find((c) => c.id === params.get('compra') && c.situacao === 'aprovado');
      if (compra) await repo.salvar('almox_compra', { situacao: 'comprado', item_id: id, comprado_em: new Date().toISOString(), comprado_por_nome: papel.nome }, compra.id);
      setMsg(acao === 'entrada' ? 'Entrada registrada.' : acao === 'saida' ? f.recebedor.trim() ? 'Saída registrada e entregue.' : 'Saída registrada. Falta confirmar quem recebeu.' : 'Acerto registrado.');
      setAcao('');
      setParams({}, { replace: true }); // reabrir a tela não traz a mesma entrada de novo
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  async function salvarEdicao(e: FormEvent) {
    e.preventDefault();
    setErro('');
    if (!String(ed.nome ?? '').trim()) return setErro('Escreva o nome do item.');
    const minimo = String(ed.minimo ?? '').trim() ? lerNumero(ed.minimo) : 0;
    if (minimo === null || minimo < 0) return setErro('Confira o mínimo.');
    const novo: Record<string, unknown> = { nome: ed.nome.trim(), descricao: String(ed.descricao ?? '').trim(), categoria: ed.categoria || 'outro', unidade: String(ed.unidade ?? '').trim() || 'unidade', minimo, local: String(ed.local ?? '').trim() };
    const antes: Record<string, unknown> = { nome: item!.nome, descricao: item!.descricao, categoria: item!.categoria, unidade: item!.unidade, minimo: item!.minimo, local: item!.local };
    const mudancas: Record<string, [unknown, unknown]> = {};
    for (const k of Object.keys(novo)) if (String(antes[k] ?? '') !== String(novo[k] ?? '')) mudancas[k] = [antes[k] ?? '', novo[k]];
    if (!Object.keys(mudancas).length) return setAcao('');
    setSalvando(true);
    try {
      await repo.salvar('almox_item', { ...novo, nome_busca: normalizarBusca(String(novo.nome)) }, id);
      await repo.salvar('almox_edicao', { item_id: id, mudancas, feito_por_nome: papel.nome });
      setMsg('Item atualizado. A mudança ficou no histórico.');
      setAcao('');
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  async function mudarCompra(nao: boolean) {
    if (nao && !confirm(`Tirar ${item!.nome} da lista de compras?`)) return;
    setErro('');
    try {
      await repo.salvar('almox_item', { nao_comprar: nao }, id);
      await repo.salvar('almox_edicao', { item_id: id, mudancas: { nao_comprar: [nao ? 'não' : 'sim', nao ? 'sim' : 'não'] }, feito_por_nome: papel.nome });
      setMsg(nao ? 'Saiu da lista de compras.' : 'Voltou para as compras.');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.');
    }
  }

  async function trocarFoto(arquivo: File) {
    const c = await comprimirFoto(arquivo, 1024, 0.7);
    await db._miniaturas.put({ id, blob: c.miniatura });
    await repo.anexarArquivo('almox_item', id, 'foto', c.foto, 'item.jpg');
    await repo.anexarArquivo('almox_item', id, 'miniatura', c.miniatura, 'item-mini.jpg');
    await repo.salvar('almox_edicao', { item_id: id, mudancas: { foto: ['', 'foto nova'] }, feito_por_nome: papel.nome });
    setMsg('Foto trocada.');
  }

  async function desfazer(m: Registro) {
    const motivo = prompt(`Desfazer ${String(m.codigo ?? '')}? Escreva o motivo (fica no histórico):`);
    if (!motivo?.trim()) return;
    const efeito = -efeitoMov(m);
    if (item!.saldo + efeito < 0) return setErro(`Não dá para desfazer: o almoxarifado tem ${quantidadeAlmox(Math.max(0, item!.saldo), item!.unidade)}.`);
    await repo.salvar('almox_mov', { codigo: await repo.codigoProvisorio('MA'), item_id: id, tipo: 'acerto', quantidade: efeito, item_nome: item!.nome, unidade: item!.unidade, motivo: `Desfeito ${String(m.codigo ?? '')}: ${motivo.trim()}`, estorno_de: m.id, feito_por_nome: papel.nome });
    setMsg('Lançamento desfeito. Os dois ficam no histórico.');
  }

  return (
    <Tela titulo={item.nome}>
      <section className="cartao ficha-almox">
        <FotoItem item={item.reg} tamanho={110} />
        <div>
          <span className="cod">{item.codigo}</span>
          {item.descricao && <p>{item.descricao}</p>}
          <p className="dica">{[ROTULO_CATEGORIA_ALMOX[item.categoria], item.local && `Local: ${item.local}`, item.reg.preenchido_por === 'ia' ? 'Preenchido pela IA e conferido' : item.reg.preenchido_por === 'lista' ? 'Cadastrado por lista' : 'Preenchido à mão', item.reg.cadastrado_por_nome && `por ${String(item.reg.cadastrado_por_nome)}`].filter(Boolean).join(' · ')}</p>
          <p className="qtd-ficha" data-testid="saldo-item">
            <b>{quantidadeAlmox(Math.max(0, item.saldo), item.unidade)}</b>
            {item.minimo > 0 && <small> mínimo {quantidadeAlmox(item.minimo, item.unidade)}</small>}
          </p>
          {papel.veTudo && item.naoComprar && <p className="dica" data-testid="nao-comprar">Não comprar mais</p>}
          {papel.veTudo && item.comprar > 0 && <p className="dica" data-testid="comprar-item">Na lista de compras: {quantidadeAlmox(item.comprar, item.unidade)}</p>}
          <span className={`selo selo-almox ${CLASSE_SITUACAO[item.situacao]}`}>{ROTULO_SITUACAO_ITEM[item.situacao]}</span>
        </div>
      </section>

      {msg && <p className="mensagem">{msg}</p>}

      {papel.almoxarife && (
        <div className="acoes-almox">
          <button type="button" className={`botao-secundario${acao === 'entrada' ? ' ativo' : ''}`} onClick={() => abrir('entrada')}>
            <Icone nome="mais" /> Entrada
          </button>
          <button type="button" className={`botao-secundario${acao === 'saida' ? ' ativo' : ''}`} onClick={() => abrir('saida')}>
            <Icone nome="doacao" /> Saída
          </button>
          <button type="button" className={`botao-secundario${acao === 'acerto' ? ' ativo' : ''}`} onClick={() => abrir('acerto')}>
            <Icone nome="sincronizar" /> Acerto
          </button>
          <button type="button" className={`botao-secundario${acao === 'editar' ? ' ativo' : ''}`} onClick={() => abrir('editar')}>
            <Icone nome="lapis" /> Editar
          </button>
        </div>
      )}

      {papel.almoxarife && (
        <button type="button" className="botao-secundario" onClick={() => void mudarCompra(!item.naoComprar)}>
          {item.naoComprar ? 'Voltar a comprar' : 'Não comprar mais'}
        </button>
      )}

      {(acao === 'entrada' || acao === 'saida' || acao === 'acerto') && (
        <form className="formulario cartao" onSubmit={lancar} data-testid={`form-${acao}`}>
          <h2>{acao === 'entrada' ? 'Entrada (chegou material)' : acao === 'saida' ? 'Saída (sem pedido)' : 'Acerto de estoque'}</h2>
          {acao === 'acerto' && (
            <label>
              O que houve
              <select value={f.sinal} onChange={(e) => setF({ ...f, sinal: e.target.value })}>
                <option value="-">Tem menos do que o app mostra (perda, quebra, contagem)</option>
                <option value="+">Tem mais do que o app mostra</option>
              </select>
            </label>
          )}
          <label className="campo-quantidade">
            Quantidade ({item.unidade})
            <input {...CAMPO_DECIMAL} required value={f.quantidade} onChange={(e) => setF({ ...f, quantidade: e.target.value })} aria-label="Quantidade" />
          </label>
          {acao === 'saida' && (
            <>
              <label>
                Para onde vai
                <input list="destinos-almox" required value={f.destino} onChange={(e) => {
                  const viv = viveiros.find((v) => v.nome === e.target.value);
                  setF({ ...f, destino: e.target.value, destino_viveiro_id: viv?.id ?? '' });
                }} placeholder="Viveiro, setor ou município" />
                <datalist id="destinos-almox">
                  {viveiros.map((v) => (
                    <option key={v.id} value={v.nome} />
                  ))}
                </datalist>
              </label>
              <label>
                Quem recebeu (se já entregou)
                <input value={f.recebedor} onChange={(e) => setF({ ...f, recebedor: e.target.value })} />
              </label>
            </>
          )}
          <label>
            {acao === 'acerto' ? 'Motivo' : acao === 'entrada' ? 'De onde veio (opcional)' : 'Observação (opcional)'}
            <input required={acao === 'acerto'} value={f.motivo} onChange={(e) => setF({ ...f, motivo: e.target.value })} placeholder={acao === 'entrada' ? 'Ex.: compra, doação recebida' : ''} />
          </label>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <button className="botao-principal" disabled={salvando}>
            <Icone nome="certo" /> {salvando ? 'Salvando…' : 'Registrar'}
          </button>
        </form>
      )}

      {acao === 'editar' && (
        <form className="formulario cartao" onSubmit={salvarEdicao} data-testid="form-editar-item">
          <h2>Editar item</h2>
          <label>
            Nome
            <input required value={ed.nome ?? ''} onChange={(e) => setEd({ ...ed, nome: e.target.value })} />
          </label>
          <label>
            Descrição
            <textarea className="texto-curto" rows={3} value={ed.descricao ?? ''} onChange={(e) => setEd({ ...ed, descricao: e.target.value })} />
          </label>
          <div className="duas-colunas">
            <label>
              Categoria
              <select value={ed.categoria ?? ''} onChange={(e) => setEd({ ...ed, categoria: e.target.value })}>
                {CATEGORIAS_ALMOX.map((c) => (
                  <option key={c} value={c}>
                    {ROTULO_CATEGORIA_ALMOX[c]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Unidade
              <input list="unidades-almox-ed" value={ed.unidade ?? ''} onChange={(e) => setEd({ ...ed, unidade: e.target.value })} />
              <datalist id="unidades-almox-ed">
                {UNIDADES_ALMOX.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </label>
          </div>
          <div className="duas-colunas">
            <label>
              Mínimo
              <input {...CAMPO_DECIMAL} value={ed.minimo ?? ''} onChange={(e) => setEd({ ...ed, minimo: e.target.value })} />
            </label>
            <label>
              Local
              <input value={ed.local ?? ''} onChange={(e) => setEd({ ...ed, local: e.target.value })} />
            </label>
          </div>
          <BotaoFoto aoEscolher={(arq) => void trocarFoto(arq)} className="botao-secundario">
            <Icone nome="camera" /> Trocar a foto
          </BotaoFoto>
          <p className="dica explica">A quantidade não se edita aqui: use Entrada, Saída ou Acerto, para o saldo sempre bater com o histórico.</p>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <button className="botao-principal" disabled={salvando}>
            <Icone nome="certo" /> Salvar mudanças
          </button>
        </form>
      )}

      {papel.veTudo && (
      <section className="cartao">
        <h2>Linha do tempo</h2>
        {!online && <p className="dica">Sem internet: o que você registrar aqui vai para o servidor quando o sinal voltar.</p>}
        <ol className="linha-tempo" data-testid="linha-tempo-item">
          {linha.map((x) =>
            x.tipo === 'mov' ? (
              <li key={x.r.id} className={`evento-almox ${String(x.r.tipo)}`}>
                <strong>
                  {x.r.tipo === 'entrada' ? 'Entrada' : x.r.tipo === 'saida' ? 'Saída' : 'Acerto'}: {efeitoMov(x.r) > 0 ? '+' : '−'}
                  {quantidadeAlmox(Math.abs(efeitoMov(x.r)), item.unidade)}
                </strong>
                <span>
                  {[x.r.destino && `para ${String(x.r.destino)}`, x.r.recebedor && `recebeu ${String(x.r.recebedor)}`, x.r.motivo && String(x.r.motivo), x.r.pedido_codigo && `pedido ${String(x.r.pedido_codigo)}`].filter(Boolean).join(' · ')}
                </span>
                <span className="rastro">
                  {dataHoraBR(x.data)}
                  {x.r.feito_por_nome ? ` · ${String(x.r.feito_por_nome)}` : ''} <span className="cod">{String(x.r.codigo ?? '')}</span>
                  {estornados.has(x.r.id) && <span className="selo">desfeito</span>}
                </span>
                {papel.almoxarife && !x.r.estorno_de && !estornados.has(x.r.id) && !x.r.pedido_id && (
                  <button type="button" className="link" onClick={() => void desfazer(x.r)}>
                    Desfazer
                  </button>
                )}
              </li>
            ) : (
              <li key={x.r.id} className="evento-almox edicao">
                <strong>Edição</strong>
                <span>
                  {Object.entries((x.r.mudancas ?? {}) as Record<string, [unknown, unknown]>)
                    .map(([k, [a, d]]) => (k === 'foto' ? 'foto trocada' : `${ROTULO_CAMPO[k] ?? k}: "${String(a ?? '')}" → "${String(d ?? '')}"`))
                    .join(' · ')}
                </span>
                <span className="rastro">
                  {dataHoraBR(x.data)}
                  {x.r.feito_por_nome ? ` · ${String(x.r.feito_por_nome)}` : ''}
                </span>
              </li>
            ),
          )}
          {!linha.length && <li className="dica">Nada registrado ainda.</li>}
        </ol>
      </section>
      )}
    </Tela>
  );
}

/** Viveiros para escolher o destino (o nome é o que fica gravado). */
export function useAlmoxViveiros(): { id: string; nome: string }[] {
  const { db } = useApp();
  return useLiveQuery(async () => (await db.colecao('viveiro').toArray()).filter((v) => !v.excluido && v.ativo !== false).map((v) => ({ id: v.id, nome: String(v.nome ?? '') })), [db]) ?? [];
}

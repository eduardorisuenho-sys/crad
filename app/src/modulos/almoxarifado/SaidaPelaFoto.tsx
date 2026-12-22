/**
 * Saída pela foto: o almoxarife fotografa o que vai sair (vários itens juntos).
 * A IA reconhece os itens cadastrados e conta cada um; o app monta a lista com
 * as quantidades. O almoxarife confere, corrige e aprova: só então sai do estoque.
 */
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { quantidadeAlmox } from '@crads/dominio';
import { BotaoFoto } from '../../componentes/BotaoFoto';
import { Icone } from '../../componentes/Icone';
import { MiniaturaBlob } from '../../componentes/Miniatura';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { comprimirFoto } from '../../plataforma/imagem';
import { CAMPO_DECIMAL, lerNumero } from '../../plataforma/numero';
import { contarPelaFoto } from './api';
import { useAlmox, usePapelAlmox } from './dados';
import { useAlmoxViveiros } from './DetalheItem';
import { FotoItem } from './FotoItem';

interface Linha {
  item_id: string;
  quantidade: string;
  daIa: boolean;
  certeza: string;
  incluir: boolean;
}

export function SaidaPelaFoto() {
  const { sessao, repo, online } = useApp();
  const papel = usePapelAlmox();
  const dados = useAlmox();
  const viveiros = useAlmoxViveiros();
  const navegar = useNavigate();
  const [foto, setFoto] = useState<Blob>();
  const [estado, setEstado] = useState<'' | 'contando' | 'pronto'>('');
  const [aviso, setAviso] = useState('');
  const [naoCadastrados, setNaoCadastrados] = useState<string[]>([]);
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [adicionar, setAdicionar] = useState('');
  const [destino, setDestino] = useState('');
  const [recebedor, setRecebedor] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  if (!papel.almoxarife) return <Tela titulo="Entregar"><p className="mensagem alerta">Só o almoxarife registra saídas.</p></Tela>;
  if (!dados) return <Tela titulo="Entregar"><p className="vazio">Carregando…</p></Tela>;
  const aEntregar = dados.pedidos.filter((p) => p.situacao === 'aprovado' || p.situacao === 'aprovado_parcial');
  const itemDe = (id: string) => dados.itens.find((i) => i.id === id);

  async function escolher(arquivo: File) {
    setErro('');
    setAviso('');
    setNaoCadastrados([]);
    const c = await comprimirFoto(arquivo, 1280, 0.75);
    setFoto(c.miniatura);
    if (!online) {
      setEstado('pronto');
      return setAviso('Sem internet: a IA não pode contar agora. Escolha os itens abaixo.');
    }
    setEstado('contando');
    const r = await contarPelaFoto(sessao, c.foto);
    setEstado('pronto');
    if (!r.ok) return setAviso(`Não deu para contar pela foto agora. Escolha os itens abaixo.${r.mensagem ? ` (${r.mensagem})` : ''}`);
    setLinhas(r.itens.filter((i) => itemDe(i.item_id)).map((i) => ({ item_id: i.item_id, quantidade: String(i.quantidade).replace('.', ','), daIa: true, certeza: i.certeza, incluir: true })));
    setNaoCadastrados(r.nao_cadastrados);
    setAviso(r.itens.length ? 'A IA montou a lista em azul. Confira cada quantidade antes de aprovar: a IA erra ao contar muitos objetos iguais.' : 'A IA não achou itens cadastrados na foto. Escolha os itens abaixo.');
  }

  const mudar = (k: number, m: Partial<Linha>) => setLinhas((ls) => ls.map((l, j) => (j === k ? { ...l, ...m } : l)));

  async function aprovar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    const sair = linhas.filter((l) => l.incluir);
    if (!sair.length) return setErro('Nenhum item na lista.');
    if (!destino.trim()) return setErro('Diga para onde vai o material.');
    for (const l of sair) {
      const it = itemDe(l.item_id)!;
      const q = lerNumero(l.quantidade);
      if (q === null || q <= 0) return setErro(`Confira a quantidade de ${it.nome}.`);
      if (q > it.saldo) return setErro(`${it.nome}: o almoxarifado tem ${quantidadeAlmox(Math.max(0, it.saldo), it.unidade)}.`);
    }
    setSalvando(true);
    try {
      const viv = viveiros.find((v) => v.nome === destino.trim());
      for (const l of sair) {
        const it = itemDe(l.item_id)!;
        await repo.salvar('almox_mov', {
          codigo: await repo.codigoProvisorio('MA'),
          item_id: it.id,
          tipo: 'saida',
          quantidade: lerNumero(l.quantidade),
          item_nome: it.nome,
          unidade: it.unidade,
          motivo: l.daIa ? `Saída pela foto (contada pela IA e conferida por ${papel.nome})` : `Saída pela foto (conferida por ${papel.nome})`,
          destino: destino.trim(),
          destino_viveiro_id: viv?.id ?? null,
          recebedor: recebedor.trim(),
          feito_por_nome: papel.nome,
        });
      }
      navegar('/almoxarifado?aba=saiu', { replace: true });
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  const naLista = new Set(linhas.map((l) => l.item_id));
  const total = linhas.filter((l) => l.incluir);

  return (
    <Tela titulo="Entregar">
      {aEntregar.length > 0 && !foto && (
        <section className="cartao" data-testid="tem-pedido-aprovado">
          <h2>Pedidos prontos</h2>
          {aEntregar.map((p) => (
            <Link key={p.id} className="fazer-almox" to={`/almoxarifado/pedidos/${p.id}`}>
              {String(p.solicitante_nome ?? '')} · {String(p.destino ?? '')} <b aria-hidden="true">›</b>
            </Link>
          ))}
        </section>
      )}
      <section className="cartao foto-item-novo">
        {!foto && <h2>Sem pedido</h2>}
        {foto ? <MiniaturaBlob blob={foto} alt="Foto da saída" tamanho={180} /> : <p className="dica explica">Junte o que vai sair e tire uma foto de tudo. A IA reconhece os itens cadastrados e conta cada um. Você confere e aprova.</p>}
        <BotaoFoto aoEscolher={(f) => void escolher(f)} className={foto ? 'botao-secundario' : 'botao-grande verde'}>
          <Icone nome="camera" /> {foto ? 'Tirar outra foto' : 'Tirar foto do que vai sair'}
        </BotaoFoto>
        {estado === 'contando' && (
          <p className="mensagem identificando" data-testid="ia-contando">
            A IA está reconhecendo e contando os itens…
          </p>
        )}
        {aviso && (
          <p className="mensagem alerta" data-testid="aviso-contar">
            {aviso}
          </p>
        )}
        {naoCadastrados.length > 0 && <p className="dica">Na foto, mas sem cadastro (não entram na saída): {naoCadastrados.join(', ')}.</p>}
      </section>

      {(estado === 'pronto' || linhas.length > 0) && (
        <form className="formulario" onSubmit={aprovar} data-testid="form-saida-foto">
          <ul className="lista" data-testid="lista-saida-foto">
            {linhas.map((l, k) => {
              const it = itemDe(l.item_id);
              if (!it) return null;
              return (
                <li key={l.item_id} className={`item-almox${l.incluir ? '' : ' fora'}`}>
                  <FotoItem item={it.reg} tamanho={56} />
                  <div className="item-almox-texto">
                    <strong>{it.nome}</strong>
                    <span className="dica">Tem {quantidadeAlmox(Math.max(0, it.saldo), it.unidade)}{l.daIa ? ` · IA: certeza ${l.certeza === 'media' ? 'média' : l.certeza}` : ''}</span>
                    <label className="dica">
                      <input type="checkbox" checked={l.incluir} onChange={(e) => mudar(k, { incluir: e.target.checked })} /> Sai
                    </label>
                  </div>
                  <label className="qtd-pedido">
                    <span className="so-leitor">Quantidade de {it.nome}</span>
                    <input {...CAMPO_DECIMAL} className={l.daIa ? 'campo-ia' : undefined} aria-label={`Quantidade de ${it.nome}`} value={l.quantidade} onChange={(e) => mudar(k, { quantidade: e.target.value, daIa: false })} />
                    <small>{it.unidade}</small>
                  </label>
                </li>
              );
            })}
          </ul>
          <label>
            Pôr outro item
            <select
              value={adicionar}
              onChange={(e) => {
                const id = e.target.value;
                setAdicionar('');
                if (id) setLinhas((ls) => [...ls, { item_id: id, quantidade: '', daIa: false, certeza: '', incluir: true }]);
              }}
            >
              <option value="">Escolha um item</option>
              {dados.itens
                .filter((i) => !naLista.has(i.id) && i.saldo > 0)
                .map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.nome} (tem {quantidadeAlmox(i.saldo, i.unidade)})
                  </option>
                ))}
            </select>
          </label>
          <label>
            Para onde vai
            <input list="destinos-saida-foto" value={destino} onChange={(e) => setDestino(e.target.value)} placeholder="Viveiro, setor ou município" />
            <datalist id="destinos-saida-foto">
              {viveiros.map((v) => (
                <option key={v.id} value={v.nome} />
              ))}
            </datalist>
          </label>
          <label>
            Quem recebeu (se já entregou)
            <input value={recebedor} onChange={(e) => setRecebedor(e.target.value)} />
          </label>
          <p className="total-prontas" data-testid="total-saida-foto">
            Total: <b>{total.length}</b> {total.length === 1 ? 'item' : 'itens'}
          </p>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <button className="botao-principal" disabled={salvando}>
            <Icone nome="certo" /> {salvando ? 'Salvando…' : 'Entregar'}
          </button>
          <p className="dica explica">Cada item vira uma saída com código, data, hora, destino e quem aprovou.</p>
        </form>
      )}
    </Tela>
  );
}

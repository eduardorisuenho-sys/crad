/**
 * Painel de gestão do almoxarifado: o que mais sai, o que não sai, para onde
 * vai, o que vai acabar. Tocar num item, destino, categoria ou mês filtra o
 * resto do painel; a própria lista continua inteira, para dar para trocar.
 */
import { buscaItemAlmox, itensComSaldo, listaCompras, quantidadeAlmox, ROTULO_CATEGORIA_ALMOX, semDesfeitos, type DadosAlmox, type FiltrosAlmox, type ItemAlmox, type RelatorioAlmox } from './almox';
import { comprasAprovadas } from './almox-compra';
import { pl } from './plural';
import { numBR } from './transferencia';

type Reg = Record<string, unknown> & { id: string; excluido?: boolean };

export interface FiltrosGestao extends FiltrosAlmox {
  item?: string;
  /** AAAA-MM */
  mes?: string;
}

export interface LinhaRanking {
  chave: string;
  nome: string;
  /** quantas saídas */
  vezes: number;
  quantidade: number;
  unidade: string;
}
export interface ItemParado {
  id: string;
  nome: string;
  saldo: number;
  unidade: string;
  /** dias desde a última saída (ou desde o cadastro, se nunca saiu) */
  dias: number;
  nunca: boolean;
}
export interface PainelAlmox {
  saidas: number;
  /** saídas no período anterior do mesmo tamanho; undefined quando não dá para comparar */
  antes?: number;
  entradas: number;
  itensQueSairam: number;
  comprar: number;
  meses: { chave: string; saidas: number; entradas: number }[];
  itens: LinhaRanking[];
  destinos: LinhaRanking[];
  categorias: LinhaRanking[];
  parados: ItemParado[];
  /** no ritmo das saídas, em quantos dias acaba (só com histórico suficiente) */
  vaoAcabar: { id: string; nome: string; saldo: number; unidade: string; dias: number }[];
}

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const data = (m: Reg) => String(m.criado_no_aparelho_em ?? m.created ?? '').slice(0, 10);
const DIA = 86_400_000;
export const diasEntre = (de: string, ate: string) => Math.max(0, Math.round((Date.parse(ate) - Date.parse(de)) / DIA));
const menosDias = (d: string, n: number) => new Date(Date.parse(d) - n * DIA).toISOString().slice(0, 10);
const semDestino = 'Sem destino';
const SEM_CATEGORIA = 'outro';

/** Mínimo de histórico para prever quando acaba: menos que isso, a conta engana. */
export const DIAS_PARA_PREVER = 14;

export function painelAlmox(dados: DadosAlmox, f: FiltrosGestao = {}): PainelAlmox {
  const todos = itensComSaldo(dados.itens as Reg[], dados.movs as Reg[]);
  const porId = new Map<string, ItemAlmox>(todos.map((i) => [i.id, i]));
  const movs = semDesfeitos(dados.movs as Reg[]).filter((m) => m.tipo === 'saida' || m.tipo === 'entrada');
  const catDe = (id: unknown) => porId.get(String(id))?.categoria || SEM_CATEGORIA;
  const nomeDe = (m: Reg) => porId.get(String(m.item_id))?.nome ?? String(m.item_nome ?? '');
  type Dim = 'item' | 'destino' | 'categoria' | 'mes';
  /** passa nos filtros, menos no da própria lista */
  const passa = (m: Reg, menos?: Dim) => {
    if (menos !== 'item' && f.item && m.item_id !== f.item) return false;
    if (menos !== 'categoria' && f.categoria && catDe(m.item_id) !== f.categoria) return false;
    if (menos !== 'destino' && f.destino && m.tipo === 'saida' && (String(m.destino ?? '').trim() || semDestino) !== f.destino) return false;
    if (menos !== 'mes' && f.mes && data(m).slice(0, 7) !== f.mes) return false;
    if (f.busca && !buscaItemAlmox(porId.get(String(m.item_id)) ?? { nome: nomeDe(m), codigo: '' }, f.busca)) return false;
    return true;
  };
  const noPeriodo = (m: Reg) => (!f.de || data(m) >= f.de) && (!f.ate || data(m) <= f.ate);
  const doPeriodo = movs.filter(noPeriodo);
  const saidasP = doPeriodo.filter((m) => m.tipo === 'saida');

  const ranking = (lista: Reg[], chave: (m: Reg) => string, nome: (m: Reg) => string): LinhaRanking[] => {
    const r = new Map<string, LinhaRanking>();
    for (const m of lista) {
      const k = chave(m);
      const l = r.get(k) ?? { chave: k, nome: nome(m), vezes: 0, quantidade: 0, unidade: String(m.unidade || porId.get(String(m.item_id))?.unidade || 'unidade') };
      l.vezes++;
      l.quantidade = Math.round((l.quantidade + Math.abs(num(m.quantidade))) * 1000) / 1000;
      r.set(k, l);
    }
    return [...r.values()].sort((a, b) => b.vezes - a.vezes || b.quantidade - a.quantidade || a.nome.localeCompare(b.nome, 'pt-BR'));
  };

  const saidas = saidasP.filter((m) => passa(m));
  // o período anterior só entra na conta se já existia almoxarifado naquele tempo todo
  let antes: number | undefined;
  if (f.de && !f.mes) {
    const n = diasEntre(f.de, f.ate ?? dados.hoje) + 1;
    const de = menosDias(f.de, n);
    if (movs.some((m) => data(m) <= de)) antes = movs.filter((m) => m.tipo === 'saida' && data(m) >= de && data(m) < f.de! && passa(m)).length;
  }

  const meses = new Map<string, { chave: string; saidas: number; entradas: number }>();
  for (const m of doPeriodo.filter((x) => passa(x, 'mes'))) {
    const k = data(m).slice(0, 7);
    const l = meses.get(k) ?? { chave: k, saidas: 0, entradas: 0 };
    // entrada não tem destino: com um destino escolhido, só as saídas contam
    if (m.tipo === 'saida') l.saidas++;
    else if (!f.destino) l.entradas++;
    meses.set(k, l);
  }

  // parados: tem no estoque e não saiu no período (o destino não muda isso)
  const ultima = new Map<string, string>();
  const primeira = new Map<string, string>();
  for (const m of movs) {
    const id = String(m.item_id);
    if (m.tipo === 'saida' && data(m) > (ultima.get(id) ?? '')) ultima.set(id, data(m));
    if (!primeira.has(id) || data(m) < primeira.get(id)!) primeira.set(id, data(m));
  }
  const sairam = new Set(saidasP.filter((m) => !f.mes || data(m).slice(0, 7) === f.mes).map((m) => String(m.item_id)));
  const itemOk = (i: ItemAlmox) => (!f.item || i.id === f.item) && (!f.categoria || (i.categoria || SEM_CATEGORIA) === f.categoria) && (!f.busca || buscaItemAlmox(i, f.busca));
  const parados = todos
    .filter((i) => i.saldo > 0 && !sairam.has(i.id) && itemOk(i))
    .map((i) => {
      const u = ultima.get(i.id);
      const desde = u ?? primeira.get(i.id) ?? data(i.reg);
      return { id: i.id, nome: i.nome, saldo: i.saldo, unidade: i.unidade, dias: desde ? diasEntre(desde, dados.hoje) : 0, nunca: !u };
    })
    .sort((a, b) => b.dias - a.dias || a.nome.localeCompare(b.nome, 'pt-BR'));

  // ritmo: o que saiu nos últimos 90 dias, ou desde que o item existe
  const vaoAcabar = todos
    .filter((i) => i.saldo > 0 && itemOk(i))
    .flatMap((i) => {
      const hist = Math.min(90, diasEntre(primeira.get(i.id) ?? dados.hoje, dados.hoje));
      const de = menosDias(dados.hoje, hist);
      const s = movs.filter((m) => m.tipo === 'saida' && m.item_id === i.id && data(m) >= de);
      if (hist < DIAS_PARA_PREVER || s.length < 2) return [];
      const dias = Math.floor(i.saldo / (s.reduce((t, m) => t + Math.abs(num(m.quantidade)), 0) / hist));
      return dias <= 60 ? [{ id: i.id, nome: i.nome, saldo: i.saldo, unidade: i.unidade, dias }] : [];
    })
    .sort((a, b) => a.dias - b.dias);

  return {
    saidas: saidas.length,
    antes,
    entradas: f.destino ? 0 : doPeriodo.filter((m) => m.tipo === 'entrada' && passa(m)).length,
    itensQueSairam: new Set(saidas.map((m) => String(m.item_id))).size,
    comprar: listaCompras(todos.filter(itemOk)).length + (f.item || f.categoria || f.busca ? 0 : comprasAprovadas((dados.compras ?? []) as Reg[]).length),
    meses: [...meses.values()].sort((a, b) => a.chave.localeCompare(b.chave)),
    itens: ranking(saidasP.filter((m) => passa(m, 'item')), (m) => String(m.item_id), nomeDe),
    destinos: ranking(saidasP.filter((m) => passa(m, 'destino')), (m) => String(m.destino ?? '').trim() || semDestino, (m) => String(m.destino ?? '').trim() || semDestino),
    categorias: ranking(saidasP.filter((m) => passa(m, 'categoria')), (m) => catDe(m.item_id), (m) => ROTULO_CATEGORIA_ALMOX[catDe(m.item_id)] ?? 'Outro'),
    parados,
    vaoAcabar,
  };
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const rotuloMesGestao = (m: string) => `${MESES[Number(m.slice(5, 7)) - 1] ?? ''}/${m.slice(2, 4)}`;
export const paradoHa = (p: ItemParado) => (p.nunca ? `nunca saiu · ${numBR(p.dias)} ${pl(p.dias, 'dia')}` : `${numBR(p.dias)} ${pl(p.dias, 'dia')} sem sair`);

/** O painel, com os mesmos filtros, no formato dos outros relatórios (PDF e planilha). */
export function relatorioGestao(dados: DadosAlmox, f: FiltrosGestao = {}): RelatorioAlmox {
  const p = painelAlmox(dados, f);
  // no papel não se troca de filtro: a lista filtrada mostra só o escolhido
  const itens = f.item ? p.itens.filter((i) => i.chave === f.item) : p.itens;
  const destinos = f.destino ? p.destinos.filter((d) => d.chave === f.destino) : p.destinos;
  const categorias = f.categoria ? p.categorias.filter((c) => c.chave === f.categoria) : p.categorias;
  const meses = f.mes ? p.meses.filter((m) => m.chave === f.mes) : p.meses;
  const porVezes = (l: LinhaRanking[]) => l.slice(0, 15).map((x) => ({ rotulo: x.nome, valores: [x.vezes] }));
  const pct = (v: number) => (p.saidas ? `${Math.round((v / p.saidas) * 100)}%` : '—');
  return {
    chave: 'gestao',
    titulo: 'Painel de gestão',
    descricao: 'O que mais sai, o que não sai, para onde vai e o que está para acabar.',
    usaPeriodo: true,
    cartoes: [
      { rotulo: 'Saídas', valor: numBR(p.saidas), detalhe: p.antes === undefined ? `${numBR(p.itensQueSairam)} ${pl(p.itensQueSairam, 'item diferente', 'itens diferentes')}` : `${numBR(p.antes)} no período anterior`, destaque: true },
      { rotulo: 'Entradas', valor: numBR(p.entradas), detalhe: 'compras e outras' },
      { rotulo: 'Parados', valor: numBR(p.parados.length), detalhe: 'têm estoque e não saíram' },
      { rotulo: 'Comprar', valor: numBR(p.comprar), detalhe: 'na lista de compras' },
    ],
    graficos: [
      { titulo: 'Saídas e entradas por mês', series: ['Saídas', 'Entradas'], itens: meses.map((m) => ({ rotulo: rotuloMesGestao(m.chave), valores: [m.saidas, m.entradas] })) },
      { titulo: 'Itens que mais saem (nº de saídas)', series: ['Saídas'], itens: porVezes(itens) },
      { titulo: 'Para onde vai (nº de saídas)', series: ['Saídas'], itens: porVezes(destinos) },
      { titulo: 'Categorias (nº de saídas)', series: ['Saídas'], itens: porVezes(categorias) },
    ],
    tabelas: [
      {
        titulo: 'Itens que mais saem',
        colunas: [
          { titulo: 'Posição', largura: 24 },
          { titulo: 'Item', largura: 110 },
          { titulo: 'Saídas', largura: 26, direita: true },
          { titulo: '% das saídas', largura: 34, direita: true },
          { titulo: 'Quantidade', largura: 56, direita: true },
        ],
        linhas: itens.map((i, k) => [`${k + 1}º`, i.nome, numBR(i.vezes), pct(i.vezes), quantidadeAlmox(i.quantidade, i.unidade)]),
        total: ['Total', `${numBR(itens.length)} ${pl(itens.length, 'item', 'itens')}`, numBR(itens.reduce((s, i) => s + i.vezes, 0)), '', ''],
        vazio: 'Nada saiu neste período.',
      },
      {
        titulo: 'Itens que não saem',
        colunas: [
          { titulo: 'Item', largura: 120 },
          { titulo: 'Tem', largura: 50, direita: true },
          { titulo: 'Parado há', largura: 80 },
        ],
        linhas: p.parados.map((i) => [i.nome, quantidadeAlmox(i.saldo, i.unidade), paradoHa(i)]),
        total: [`Total: ${numBR(p.parados.length)} ${pl(p.parados.length, 'item', 'itens')}`, '', ''],
        vazio: 'Todos os itens com estoque saíram neste período.',
      },
      {
        titulo: 'Vão acabar',
        colunas: [
          { titulo: 'Item', largura: 120 },
          { titulo: 'Tem', largura: 50, direita: true },
          { titulo: 'Acaba em', largura: 80 },
        ],
        linhas: p.vaoAcabar.map((i) => [i.nome, quantidadeAlmox(i.saldo, i.unidade), `cerca de ${numBR(i.dias)} ${pl(i.dias, 'dia')}`]),
        total: [`Total: ${numBR(p.vaoAcabar.length)} ${pl(p.vaoAcabar.length, 'item', 'itens')}`, '', ''],
        vazio: 'Nenhum item previsto para acabar em 60 dias, ou ainda há pouco histórico.',
      },
      {
        titulo: 'Para onde vai',
        colunas: [
          { titulo: 'Destino', largura: 150 },
          { titulo: 'Saídas', largura: 40, direita: true },
          { titulo: '% das saídas', largura: 60, direita: true },
        ],
        linhas: destinos.map((d) => [d.nome, numBR(d.vezes), pct(d.vezes)]),
        total: [`Total: ${numBR(destinos.length)} ${pl(destinos.length, 'destino')}`, numBR(destinos.reduce((s, d) => s + d.vezes, 0)), ''],
        vazio: 'Nada saiu neste período.',
      },
    ],
    resumo: [
      p.saidas ? `${numBR(p.saidas)} ${pl(p.saidas, 'saída')} de ${numBR(p.itensQueSairam)} ${pl(p.itensQueSairam, 'item', 'itens')}.` : 'Nada saiu neste período.',
      ...(itens[0] ? [`Mais sai: ${itens[0].nome} (${numBR(itens[0].vezes)} ${pl(itens[0].vezes, 'vez', 'vezes')}, ${quantidadeAlmox(itens[0].quantidade, itens[0].unidade)}).`] : []),
      ...(destinos[0] ? [`Mais recebe: ${destinos[0].nome}.`] : []),
      ...(p.parados[0] ? [`${numBR(p.parados.length)} ${pl(p.parados.length, 'item parado', 'itens parados')}; há mais tempo: ${p.parados[0].nome} (${paradoHa(p.parados[0])}).`] : []),
      ...(p.vaoAcabar[0] ? [`Acaba primeiro: ${p.vaoAcabar[0].nome}, em cerca de ${numBR(p.vaoAcabar[0].dias)} ${pl(p.vaoAcabar[0].dias, 'dia')}.`] : []),
    ],
  };
}

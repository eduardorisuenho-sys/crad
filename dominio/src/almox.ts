/**
 * Almoxarifado central: saldo de cada item (entradas − saídas ± acertos),
 * situação (tem, perto do mínimo, abaixo do mínimo, acabou), lista de compras
 * e os seis relatórios (estoque, compras, saídas, entradas, pedidos e consumo
 * por destino). A conta usa só o que entrou e o que foi entregue de verdade.
 */
import { normalizarBusca } from './especies/nomes';
import { relatorioPatrimonio } from './patrimonio';
import { pl } from './plural';
import { numBR } from './transferencia';
import { comprasAprovadas } from './almox-compra';

type Reg = Record<string, unknown> & { id: string; excluido?: boolean };

export const ROTULO_CATEGORIA_ALMOX: Record<string, string> = {
  insumo: 'Insumo',
  recipiente: 'Recipiente',
  ferramenta: 'Ferramenta',
  equipamento: 'Equipamento',
  epi: 'EPI',
  limpeza: 'Limpeza',
  escritorio: 'Escritório',
  outro: 'Outro',
};

export const UNIDADES_ALMOX = ['unidade', 'par', 'caixa', 'pacote', 'saco', 'kg', 'g', 'litro', 'ml', 'metro', 'rolo', 'galão', 'frasco', 'jogo'] as const;

export const ROTULO_SITUACAO_PEDIDO_ALMOX: Record<string, string> = {
  enviado: 'Esperando aprovação',
  aprovado: 'Aprovado · a entregar',
  aprovado_parcial: 'Aprovado em parte · a entregar',
  recusado: 'Recusado',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

export type SituacaoItemAlmox = 'tem' | 'perto' | 'abaixo' | 'acabou';
export const ROTULO_SITUACAO_ITEM: Record<SituacaoItemAlmox, string> = {
  tem: 'Tem bastante',
  perto: 'Acabando',
  abaixo: 'Abaixo do mínimo',
  acabou: 'Acabou',
};

const ativos = <T extends Reg>(rs: T[]) => rs.filter((r) => !r.excluido);
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const dia = (v: unknown) => String(v ?? '').slice(0, 10);
const dataBR = (d: string) => (d ? d.slice(0, 10).split('-').reverse().join('/') : '');
const nBR = (v: number) => numBR(v);

/** Quanto a movimentação muda o saldo do item. */
export function efeitoMov(m: Reg): number {
  const q = num(m.quantidade);
  if (m.tipo === 'entrada') return Math.abs(q);
  if (m.tipo === 'saida') return -Math.abs(q);
  return q; // acerto: com sinal
}

/** Saldo de cada item (id do item → quantidade). */
export function saldosAlmox(movs: Reg[]): Map<string, number> {
  const s = new Map<string, number>();
  for (const m of ativos(movs)) {
    const id = String(m.item_id ?? '');
    s.set(id, Math.round(((s.get(id) ?? 0) + efeitoMov(m)) * 1000) / 1000);
  }
  return s;
}

/** Lançamentos que valem: sem os que foram desfeitos nem o acerto que os desfez. */
export function semDesfeitos<T extends Reg>(movs: T[]): T[] {
  const desfeitos = new Set(ativos(movs).map((m) => String(m.estorno_de ?? '')).filter(Boolean));
  return ativos(movs).filter((m) => !m.estorno_de && !desfeitos.has(m.id));
}

/**
 * Quanto saiu de cada item e ainda não foi reposto (id do item → quantidade).
 * Cada saída soma; cada entrada desconta, sem ficar crédito da compra maior.
 */
export function aReporAlmox(movs: Reg[]): Map<string, number> {
  const r = new Map<string, number>();
  const quando = (m: Reg) => String(m.criado_no_aparelho_em ?? m.created ?? '');
  for (const m of semDesfeitos(movs).sort((a, b) => quando(a).localeCompare(quando(b)))) {
    if (m.tipo !== 'saida' && m.tipo !== 'entrada') continue;
    const id = String(m.item_id ?? '');
    r.set(id, Math.max(0, Math.round(((r.get(id) ?? 0) - efeitoMov(m)) * 1000) / 1000));
  }
  return r;
}

/** Saída que já foi mandada, mas ninguém disse quem recebeu. */
export const faltaConfirmarEntrega = (m: Reg): boolean => m.tipo === 'saida' && !m.excluido && !String(m.recebedor ?? '').trim();

export function situacaoItemAlmox(saldo: number, minimo: unknown): SituacaoItemAlmox {
  const min = num(minimo);
  if (saldo <= 0) return 'acabou';
  if (min > 0 && saldo < min) return 'abaixo';
  if (min > 0 && saldo <= min + Math.max(1, Math.ceil(min * 0.2))) return 'perto';
  return 'tem';
}

/** "12 sacos", "1 par", "3,5 kg". */
export function quantidadeAlmox(q: number, unidade: unknown): string {
  const u = String(unidade ?? '').trim() || 'unidade';
  const plurais: Record<string, string> = { unidade: 'unidades', par: 'pares', caixa: 'caixas', pacote: 'pacotes', saco: 'sacos', litro: 'litros', metro: 'metros', rolo: 'rolos', 'galão': 'galões', frasco: 'frascos', jogo: 'jogos' };
  const abreviada = ['kg', 'g', 'ml'].includes(u);
  return `${nBR(q)} ${abreviada || Math.abs(q) === 1 ? u : plurais[u] ?? u}`;
}

/** Soma de quantidades com unidades diferentes: "1.200 unidades, 12 sacos". */
export function somaPorUnidade(lista: { quantidade: number; unidade: unknown }[]): string {
  const m = new Map<string, number>();
  for (const x of lista) {
    const u = String(x.unidade ?? '').trim() || 'unidade';
    m.set(u, (m.get(u) ?? 0) + x.quantidade);
  }
  return [...m.entries()].map(([u, q]) => quantidadeAlmox(q, u)).join(', ') || '0';
}

export interface ItemAlmox {
  id: string;
  codigo: string;
  nome: string;
  descricao: string;
  categoria: string;
  unidade: string;
  minimo: number;
  local: string;
  saldo: number;
  situacao: SituacaoItemAlmox;
  /** quanto saiu e ainda não foi reposto */
  repor: number;
  /** quanto comprar: o que saiu e não foi reposto, ou o que falta para o mínimo (o maior dos dois) */
  comprar: number;
  /** decidiram não comprar mais: não entra na lista de compras */
  naoComprar: boolean;
  ultimo?: { data: string; codigo: string; tipo: string; quantidade: number; por: string; destino: string };
  reg: Reg;
}

/** Itens ativos com saldo, situação e a última movimentação. */
export function itensComSaldo(itens: Reg[], movs: Reg[]): ItemAlmox[] {
  const saldos = saldosAlmox(movs);
  const repor = aReporAlmox(movs);
  const ultimos = new Map<string, Reg>();
  for (const m of ativos(movs)) {
    const id = String(m.item_id ?? '');
    const u = ultimos.get(id);
    if (!u || String(m.criado_no_aparelho_em ?? m.created ?? '') >= String(u.criado_no_aparelho_em ?? u.created ?? '')) ultimos.set(id, m);
  }
  return ativos(itens)
    .filter((i) => i.ativo !== false)
    .map((i) => {
      const saldo = saldos.get(i.id) ?? 0;
      const minimo = num(i.minimo);
      const situacao = situacaoItemAlmox(saldo, minimo);
      const u = ultimos.get(i.id);
      return {
        id: i.id,
        codigo: String(i.codigo ?? ''),
        nome: String(i.nome ?? ''),
        descricao: String(i.descricao ?? ''),
        categoria: String(i.categoria ?? ''),
        unidade: String(i.unidade ?? '') || 'unidade',
        minimo,
        local: String(i.local ?? ''),
        saldo,
        situacao,
        repor: repor.get(i.id) ?? 0,
        comprar: i.nao_comprar ? 0 : Math.max(repor.get(i.id) ?? 0, minimo - saldo, 0),
        naoComprar: !!i.nao_comprar,
        ultimo: u
          ? { data: String(u.criado_no_aparelho_em ?? u.created ?? ''), codigo: String(u.codigo ?? ''), tipo: String(u.tipo ?? ''), quantidade: efeitoMov(u), por: String(u.feito_por_nome ?? ''), destino: String(u.destino ?? '') }
          : undefined,
        reg: i,
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** O que precisa comprar: tudo o que saiu e não foi reposto, o que acabou e o que está abaixo do mínimo. */
export function listaCompras(itens: ItemAlmox[]): ItemAlmox[] {
  const ordem = { acabou: 0, abaixo: 1, perto: 2, tem: 3 };
  return itens.filter((i) => !i.naoComprar && (i.comprar > 0 || i.situacao === 'acabou')).sort((a, b) => ordem[a.situacao] - ordem[b.situacao] || a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Busca sem acento e sem diferença de maiúsculas (nome, código, descrição, local). */
export function buscaItemAlmox(i: { nome: string; codigo: string; descricao?: string; local?: string }, termo: string): boolean {
  const t = normalizarBusca(termo);
  if (!t) return true;
  return normalizarBusca([i.nome, i.codigo, i.descricao ?? '', i.local ?? ''].join(' ')).includes(t);
}

/** Itens do pedido (lidos do JSON, com números). */
export interface ItemPedidoAlmox {
  item_id: string;
  nome: string;
  unidade: string;
  pedida: number;
  aprovada?: number;
  entregue?: number;
}
export function itensDoPedido(p: Reg): ItemPedidoAlmox[] {
  const lista = Array.isArray(p.itens) ? (p.itens as Record<string, unknown>[]) : [];
  return lista.map((i) => ({
    item_id: String(i.item_id ?? ''),
    nome: String(i.nome ?? ''),
    unidade: String(i.unidade ?? '') || 'unidade',
    pedida: num(i.pedida),
    ...(i.aprovada !== undefined && i.aprovada !== null ? { aprovada: num(i.aprovada) } : {}),
    ...(i.entregue !== undefined && i.entregue !== null ? { entregue: num(i.entregue) } : {}),
  }));
}

/**
 * Confere a entrega de um pedido: cada item entregue cabe no aprovado e no
 * saldo do almoxarifado. Devolve as faltas em palavras (vazio = pode entregar).
 */
export function faltasNaEntrega(itens: ItemPedidoAlmox[], entregar: Record<string, number>, saldos: Map<string, number>): string[] {
  const faltas: string[] = [];
  for (const i of itens) {
    const q = num(entregar[i.item_id]);
    if (q < 0) faltas.push(`${i.nome}: quantidade negativa.`);
    if (q > (i.aprovada ?? i.pedida)) faltas.push(`${i.nome}: foram aprovadas ${quantidadeAlmox(i.aprovada ?? i.pedida, i.unidade)}.`);
    const tem = saldos.get(i.item_id) ?? 0;
    if (q > tem) faltas.push(`${i.nome}: o almoxarifado tem ${quantidadeAlmox(Math.max(0, tem), i.unidade)}.`);
  }
  return faltas;
}

// ---------------------------------------------------------------------------
// relatórios

export interface FiltrosAlmox {
  /** AAAA-MM-DD */
  de?: string;
  ate?: string;
  categoria?: string;
  destino?: string;
  busca?: string;
}

export interface DadosAlmox {
  itens: Reg[];
  movs: Reg[];
  pedidos: Reg[];
  /** pedidos de compra de itens que o almoxarifado não tem */
  compras?: Reg[];
  /** patrimônio */
  bens?: Reg[];
  emprestimos?: Reg[];
  ocorrencias?: Reg[];
  hoje: string;
}

export interface ColunaRel {
  titulo: string;
  direita?: boolean;
  /** largura no PDF (mm) */
  largura: number;
}
export interface TabelaRel {
  titulo: string;
  colunas: ColunaRel[];
  linhas: (string | number)[][];
  total: (string | number)[];
  vazio: string;
}
export interface GraficoRel {
  titulo: string;
  series: string[];
  empilhado?: boolean;
  itens: { rotulo: string; valores: number[] }[];
}
export interface CartaoRel {
  rotulo: string;
  valor: string;
  detalhe: string;
  destaque?: boolean;
}
export interface RelatorioAlmox {
  chave: 'gestao' | 'estoque' | 'compras' | 'saidas' | 'entradas' | 'pedidos' | 'consumo' | 'patrimonio' | 'emprestimos' | 'ocorrencias';
  titulo: string;
  descricao: string;
  /** usa o período escolhido? (estoque e compras são a situação de hoje) */
  usaPeriodo: boolean;
  cartoes: CartaoRel[];
  graficos: GraficoRel[];
  tabelas: TabelaRel[];
  resumo: string[];
}

export const RELATORIOS_ALMOX: { chave: RelatorioAlmox['chave']; titulo: string }[] = [
  { chave: 'estoque', titulo: 'Estoque atual' },
  { chave: 'compras', titulo: 'Lista de compras' },
  { chave: 'saidas', titulo: 'Saídas (distribuição)' },
  { chave: 'entradas', titulo: 'Entradas' },
  { chave: 'pedidos', titulo: 'Pedidos ao almoxarifado' },
  { chave: 'consumo', titulo: 'Consumo por destino' },
  { chave: 'patrimonio', titulo: 'Patrimônio' },
  { chave: 'emprestimos', titulo: 'Empréstimos e pendências' },
  { chave: 'ocorrencias', titulo: 'Ocorrências' },
];

const dataMov = (m: Reg) => dia(m.criado_no_aparelho_em ?? m.created);
const noPeriodo = (d: string, f: FiltrosAlmox) => (!f.de || d >= f.de) && (!f.ate || d <= f.ate);
const mesDe = (d: string) => d.slice(0, 7);
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const rotuloMesAlmox = (m: string) => `${MESES[Number(m.slice(5, 7)) - 1] ?? ''}/${m.slice(2, 4)}`;

function contarPor<T>(lista: T[], chave: (x: T) => string, valor: (x: T) => number = () => 1): [string, number][] {
  const m = new Map<string, number>();
  for (const x of lista) m.set(chave(x), (m.get(chave(x)) ?? 0) + valor(x));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

/** Um dos seis relatórios, já filtrado. */
export function relatorioAlmox(chave: RelatorioAlmox['chave'], dados: DadosAlmox, f: FiltrosAlmox = {}): RelatorioAlmox {
  if (chave === 'patrimonio' || chave === 'emprestimos' || chave === 'ocorrencias') return relatorioPatrimonio(chave, { bens: dados.bens ?? [], emprestimos: dados.emprestimos ?? [], ocorrencias: dados.ocorrencias ?? [], hoje: dados.hoje }, f);
  const todosItens = itensComSaldo(dados.itens, dados.movs);
  const porId = new Map(todosItens.map((i) => [i.id, i]));
  const itemOk = (id: unknown) => {
    const i = porId.get(String(id ?? ''));
    if (!i) return !f.categoria && !f.busca;
    return (!f.categoria || i.categoria === f.categoria) && buscaItemAlmox(i, f.busca ?? '');
  };
  const destinoOk = (d: unknown) => !f.destino || normalizarBusca(String(d ?? '')).includes(normalizarBusca(f.destino));
  const itens = todosItens.filter((i) => itemOk(i.id));
  const cat = (c: string) => ROTULO_CATEGORIA_ALMOX[c] ?? 'Sem categoria';
  const movs = ativos(dados.movs).filter((m) => noPeriodo(dataMov(m), f) && itemOk(m.item_id));
  const unidadeDe = (m: Reg) => String(m.unidade ?? porId.get(String(m.item_id))?.unidade ?? 'unidade');
  const nomeDe = (m: Reg) => String(m.item_nome ?? porId.get(String(m.item_id))?.nome ?? '');

  if (chave === 'estoque') {
    const conta = (s: SituacaoItemAlmox) => itens.filter((i) => i.situacao === s).length;
    const cats = contarPor(itens, (i) => cat(i.categoria));
    return {
      chave,
      titulo: 'Estoque atual',
      descricao: `O que tem no almoxarifado em ${dataBR(dados.hoje)}, o que está acabando e o que acabou.`,
      usaPeriodo: false,
      cartoes: [
        { rotulo: 'Itens cadastrados', valor: nBR(itens.length), detalhe: `${nBR(cats.length)} ${pl(cats.length, 'categoria')}`, destaque: true },
        { rotulo: 'Tem bastante', valor: nBR(conta('tem')), detalhe: 'acima do mínimo' },
        { rotulo: 'Acabando', valor: nBR(conta('perto')), detalhe: 'comprar logo' },
        { rotulo: 'Acabou ou abaixo do mínimo', valor: nBR(conta('acabou') + conta('abaixo')), detalhe: `${nBR(listaCompras(itens).length)} na lista de compras` },
      ],
      graficos: [
        {
          titulo: 'Itens por categoria e situação',
          series: ['Tem bastante', 'Acabando', 'Abaixo ou acabou'],
          empilhado: true,
          itens: cats.map(([c]) => {
            const da = itens.filter((i) => cat(i.categoria) === c);
            return { rotulo: c, valores: [da.filter((i) => i.situacao === 'tem').length, da.filter((i) => i.situacao === 'perto').length, da.filter((i) => i.situacao === 'acabou' || i.situacao === 'abaixo').length] };
          }),
        },
      ],
      tabelas: [
        {
          titulo: 'Itens do almoxarifado',
          colunas: [
            { titulo: 'Código', largura: 20 },
            { titulo: 'Item', largura: 70 },
            { titulo: 'Categoria', largura: 28 },
            { titulo: 'Quantidade', largura: 32, direita: true },
            { titulo: 'Mínimo', largura: 18, direita: true },
            { titulo: 'Situação', largura: 46 },
            { titulo: 'Local', largura: 40 },
          ],
          linhas: itens.map((i) => [i.codigo, i.nome, cat(i.categoria), quantidadeAlmox(i.saldo, i.unidade), i.minimo ? nBR(i.minimo) : '—', ROTULO_SITUACAO_ITEM[i.situacao], i.local || '—']),
          total: [`Total: ${nBR(itens.length)} ${pl(itens.length, 'item', 'itens')}`, '', '', somaPorUnidade(itens.map((i) => ({ quantidade: Math.max(0, i.saldo), unidade: i.unidade }))), '', `${nBR(listaCompras(itens).length)} para comprar`, ''],
          vazio: 'Nenhum item com estes filtros.',
        },
      ],
      resumo: [
        `O almoxarifado tem ${nBR(itens.length)} ${pl(itens.length, 'item cadastrado', 'itens cadastrados')}: ${nBR(conta('tem'))} com bastante, ${nBR(conta('perto'))} perto do mínimo e ${nBR(conta('acabou') + conta('abaixo'))} abaixo dele ou sem nada. Na lista de compras: ${nBR(listaCompras(itens).length)}.`,
        ...(cats.length ? [`A categoria com mais itens é ${cats[0][0]} (${nBR(cats[0][1])}).`] : []),
      ],
    };
  }

  if (chave === 'compras') {
    const compras = listaCompras(itens);
    const acabou = compras.filter((i) => i.situacao === 'acabou');
    const abaixo = compras.filter((i) => i.situacao === 'abaixo');
    const novos = f.categoria ? [] : comprasAprovadas(dados.compras ?? []).filter((c) => buscaItemAlmox({ nome: String(c.nome ?? ''), codigo: String(c.codigo ?? ''), descricao: String(c.descricao ?? '') }, f.busca ?? ''));
    const nNovos = `${nBR(novos.length)} ${pl(novos.length, 'item novo', 'itens novos')}`;
    return {
      chave,
      titulo: 'Lista de compras',
      descricao: 'Tudo o que saiu e ainda não foi reposto, o que acabou e o que está abaixo do mínimo. Pronta para mandar a quem compra.',
      usaPeriodo: false,
      cartoes: [
        { rotulo: 'Itens para comprar', valor: nBR(compras.length + novos.length), detalhe: novos.length ? `${nBR(compras.length)} para repor e ${nNovos}` : 'para repor o que saiu', destaque: true },
        { rotulo: 'Acabou', valor: nBR(acabou.length), detalhe: 'sem nada no almoxarifado' },
        { rotulo: 'Abaixo do mínimo', valor: nBR(abaixo.length), detalhe: 'ainda tem um pouco' },
        { rotulo: 'Saiu e não foi reposto', valor: nBR(compras.length - acabou.length - abaixo.length), detalhe: 'ainda tem no almoxarifado' },
      ],
      graficos: [{ titulo: 'O que tem e quanto comprar', series: ['Tem', 'Comprar'], empilhado: true, itens: compras.slice(0, 15).map((i) => ({ rotulo: i.nome, valores: [Math.max(0, i.saldo), i.comprar] })) }],
      tabelas: [
        {
          titulo: 'Comprar',
          colunas: [
            { titulo: 'Código', largura: 22 },
            { titulo: 'Item', largura: 90 },
            { titulo: 'Tem', largura: 36, direita: true },
            { titulo: 'Mínimo', largura: 36, direita: true },
            { titulo: 'Comprar', largura: 40, direita: true },
            { titulo: 'Situação', largura: 30 },
          ],
          linhas: compras.map((i) => [i.codigo, i.nome, quantidadeAlmox(Math.max(0, i.saldo), i.unidade), i.minimo ? quantidadeAlmox(i.minimo, i.unidade) : '—', i.comprar ? quantidadeAlmox(i.comprar, i.unidade) : 'defina o mínimo', i.situacao === 'acabou' ? 'Acabou' : i.situacao === 'abaixo' ? 'Abaixo do mínimo' : 'Repor o que saiu']),
          total: [`Total: ${nBR(compras.length)} ${pl(compras.length, 'item', 'itens')}`, '', '', '', somaPorUnidade(compras.map((i) => ({ quantidade: i.comprar, unidade: i.unidade }))), ''],
          vazio: 'Nada para comprar: o que saiu já foi reposto.',
        },
        {
          titulo: 'Itens novos (aprovados)',
          colunas: [
            { titulo: 'Código', largura: 26 },
            { titulo: 'Item', largura: 56 },
            { titulo: 'Detalhes', largura: 60 },
            { titulo: 'Comprar', largura: 28, direita: true },
            { titulo: 'Quem pediu', largura: 34 },
            { titulo: 'Link', largura: 70 },
          ],
          linhas: novos.map((c) => [String(c.codigo ?? ''), String(c.nome ?? ''), String(c.descricao ?? ''), quantidadeAlmox(num(c.quantidade), c.unidade), String(c.solicitante_nome ?? ''), String(c.link ?? '')]),
          total: [`Total: ${nNovos}`, '', '', somaPorUnidade(novos.map((c) => ({ quantidade: num(c.quantidade), unidade: c.unidade }))), '', ''],
          vazio: 'Nenhum item novo aprovado.',
        },
      ],
      resumo: compras.length || novos.length
        ? [...(novos.length ? [`${nNovos} para comprar: ${novos.slice(0, 5).map((c) => `${String(c.nome)} (${quantidadeAlmox(num(c.quantidade), c.unidade)})`).join('; ')}${novos.length > 5 ? '…' : '.'}`] : []), ...(compras.length ? [`${nBR(compras.length)} ${pl(compras.length, 'item precisa', 'itens precisam')} de compra: ${compras.slice(0, 5).map((i) => (i.situacao === 'acabou' && !i.comprar ? `${i.nome} (acabou)` : i.situacao === 'acabou' ? `${i.nome} (acabou: comprar ${quantidadeAlmox(i.comprar, i.unidade)})` : `${i.nome} (comprar ${quantidadeAlmox(i.comprar, i.unidade)})`)).join('; ')}${compras.length > 5 ? '…' : '.'}`] : [])]
        : ['Nada para comprar: o que saiu já foi reposto e nenhum item está abaixo do mínimo.'],
    };
  }

  if (chave === 'saidas' || chave === 'entradas') {
    const tipo = chave === 'saidas' ? 'saida' : 'entrada';
    const lista = movs.filter((m) => m.tipo === tipo && (tipo === 'entrada' || destinoOk(m.destino))).sort((a, b) => dataMov(b).localeCompare(dataMov(a)));
    const meses = contarPor(lista, (m) => mesDe(dataMov(m))).sort((a, b) => a[0].localeCompare(b[0]));
    const destinos = contarPor(lista, (m) => String(m.destino || 'Sem destino'));
    const porItem = contarPor(lista, (m) => nomeDe(m), (m) => Math.abs(num(m.quantidade)));
    const total = somaPorUnidade(lista.map((m) => ({ quantidade: Math.abs(num(m.quantidade)), unidade: unidadeDe(m) })));
    const saida = tipo === 'saida';
    return {
      chave,
      titulo: saida ? 'Saídas (distribuição)' : 'Entradas',
      descricao: saida ? 'O que saiu do almoxarifado, quanto, para onde e para quem.' : 'O que entrou no almoxarifado, quando e por quem.',
      usaPeriodo: true,
      cartoes: [
        { rotulo: saida ? 'Saídas' : 'Entradas', valor: nBR(lista.length), detalhe: total, destaque: true },
        { rotulo: 'Itens diferentes', valor: nBR(porItem.length), detalhe: porItem[0] ? `mais: ${porItem[0][0]}` : '—' },
        ...(saida ? [{ rotulo: 'Destinos', valor: nBR(destinos.length), detalhe: destinos[0] ? `mais: ${destinos[0][0]}` : '—' }] : []),
      ],
      graficos: [
        { titulo: saida ? 'Saídas por mês' : 'Entradas por mês', series: [saida ? 'Saídas' : 'Entradas'], itens: meses.map(([m, q]) => ({ rotulo: rotuloMesAlmox(m), valores: [q] })) },
        ...(saida ? [{ titulo: 'Saídas por destino', series: ['Saídas'], itens: destinos.slice(0, 12).map(([d, q]) => ({ rotulo: d, valores: [q] })) }] : [{ titulo: 'Entradas por categoria', series: ['Entradas'], itens: contarPor(lista, (m) => cat(porId.get(String(m.item_id))?.categoria ?? '')).map(([c, q]) => ({ rotulo: c, valores: [q] })) }]),
      ],
      tabelas: [
        {
          titulo: saida ? 'Cada saída' : 'Cada entrada',
          colunas: saida
            ? [
                { titulo: 'Data', largura: 20 },
                { titulo: 'Código', largura: 28 },
                { titulo: 'Item', largura: 56 },
                { titulo: 'Quantidade', largura: 28, direita: true },
                { titulo: 'Destino', largura: 44 },
                { titulo: 'Recebeu', largura: 32 },
                { titulo: 'Pedido', largura: 26 },
                { titulo: 'Entregou', largura: 30 },
              ]
            : [
                { titulo: 'Data', largura: 22 },
                { titulo: 'Código', largura: 30 },
                { titulo: 'Item', largura: 80 },
                { titulo: 'Quantidade', largura: 34, direita: true },
                { titulo: 'Origem / motivo', largura: 60 },
                { titulo: 'Registrou', largura: 38 },
              ],
          linhas: lista.map((m) =>
            saida
              ? [dataBR(dataMov(m)), String(m.codigo ?? ''), nomeDe(m), quantidadeAlmox(Math.abs(num(m.quantidade)), unidadeDe(m)), String(m.destino ?? ''), String(m.recebedor ?? ''), String(m.pedido_codigo ?? '—'), String(m.feito_por_nome ?? '')]
              : [dataBR(dataMov(m)), String(m.codigo ?? ''), nomeDe(m), quantidadeAlmox(Math.abs(num(m.quantidade)), unidadeDe(m)), String(m.motivo ?? '—'), String(m.feito_por_nome ?? '')],
          ),
          total: saida ? [`Total: ${nBR(lista.length)} ${pl(lista.length, 'saída')}`, '', '', total, `${nBR(destinos.length)} ${pl(destinos.length, 'destino')}`, '', '', ''] : [`Total: ${nBR(lista.length)} ${pl(lista.length, 'entrada')}`, '', '', total, '', ''],
          vazio: saida ? 'Nenhuma saída neste período.' : 'Nenhuma entrada neste período.',
        },
      ],
      resumo: lista.length
        ? [
            saida
              ? `No período saíram ${total} em ${nBR(lista.length)} ${pl(lista.length, 'saída')}, para ${nBR(destinos.length)} ${pl(destinos.length, 'destino')}.${destinos[0] ? ` Quem mais recebeu: ${destinos[0][0]} (${nBR(destinos[0][1])} ${pl(destinos[0][1], 'saída')}).` : ''}`
              : `No período entraram ${total} em ${nBR(lista.length)} ${pl(lista.length, 'entrada')}.`,
            ...(porItem[0] ? [`O item com mais ${saida ? 'saída' : 'entrada'} foi ${porItem[0][0]}.`] : []),
            ...(meses.length > 1 ? [`O mês com mais movimento foi ${rotuloMesAlmox([...meses].sort((a, b) => b[1] - a[1])[0][0])}.`] : []),
          ]
        : [saida ? 'Nada saiu do almoxarifado neste período.' : 'Nada entrou no almoxarifado neste período.'],
    };
  }

  if (chave === 'pedidos') {
    const lista = ativos(dados.pedidos)
      .filter((p) => noPeriodo(dia(p.enviado_em ?? p.criado_no_aparelho_em ?? p.created), f) && destinoOk(p.destino))
      .filter((p) => (!f.categoria && !f.busca) || itensDoPedido(p).some((i) => itemOk(i.item_id)))
      .sort((a, b) => String(b.codigo ?? '').localeCompare(String(a.codigo ?? '')));
    const soma = (p: Reg, campo: 'pedida' | 'aprovada' | 'entregue') => itensDoPedido(p).reduce((s, i) => s + num(i[campo]), 0);
    const sit = contarPor(lista, (p) => ROTULO_SITUACAO_PEDIDO_ALMOX[String(p.situacao)] ?? String(p.situacao));
    const quem = contarPor(lista, (p) => String(p.solicitante_nome || 'Sem nome'));
    const esperando = lista.filter((p) => p.situacao === 'enviado').length;
    const aEntregar = lista.filter((p) => p.situacao === 'aprovado' || p.situacao === 'aprovado_parcial').length;
    const tempos = lista.filter((p) => p.analisado_em && p.enviado_em).map((p) => (Date.parse(String(p.analisado_em)) - Date.parse(String(p.enviado_em))) / 86_400_000).filter((x) => Number.isFinite(x) && x >= 0);
    const medio = tempos.length ? tempos.reduce((s, x) => s + x, 0) / tempos.length : null;
    const tot = { pedida: lista.reduce((s, p) => s + soma(p, 'pedida'), 0), aprovada: lista.reduce((s, p) => s + soma(p, 'aprovada'), 0), entregue: lista.reduce((s, p) => s + soma(p, 'entregue'), 0) };
    return {
      chave,
      titulo: 'Pedidos ao almoxarifado',
      descricao: 'Pedidos aprovados, em parte, recusados e esperando; quanto foi pedido, aprovado e entregue.',
      usaPeriodo: true,
      cartoes: [
        { rotulo: 'Pedidos', valor: nBR(lista.length), detalhe: `${nBR(quem.length)} ${pl(quem.length, 'pessoa')}`, destaque: true },
        { rotulo: 'Esperando aprovação', valor: nBR(esperando), detalhe: 'do administrador' },
        { rotulo: 'Aprovados a entregar', valor: nBR(aEntregar), detalhe: 'com o almoxarife' },
        { rotulo: 'Tempo até a aprovação', valor: medio === null ? '—' : `${nBR(Math.round(medio * 10) / 10)} ${pl(Math.round(medio), 'dia')}`, detalhe: 'em média' },
      ],
      graficos: [
        { titulo: 'Pedidos por situação', series: ['Pedidos'], itens: sit.map(([s, q]) => ({ rotulo: s, valores: [q] })) },
        { titulo: 'Pedidos por pessoa', series: ['Pedidos'], itens: quem.slice(0, 12).map(([s, q]) => ({ rotulo: s, valores: [q] })) },
      ],
      tabelas: [
        {
          titulo: 'Cada pedido',
          colunas: [
            { titulo: 'Código', largura: 28 },
            { titulo: 'Data', largura: 20 },
            { titulo: 'Quem pediu', largura: 38 },
            { titulo: 'Destino', largura: 40 },
            { titulo: 'Itens', largura: 58 },
            { titulo: 'Pedido', largura: 17, direita: true },
            { titulo: 'Aprovado', largura: 18, direita: true },
            { titulo: 'Entregue', largura: 18, direita: true },
            { titulo: 'Situação', largura: 30 },
          ],
          linhas: lista.map((p) => [
            String(p.codigo ?? ''),
            dataBR(dia(p.enviado_em ?? p.criado_no_aparelho_em ?? p.created)),
            String(p.solicitante_nome ?? ''),
            String(p.destino ?? ''),
            itensDoPedido(p)
              .map((i) => `${i.nome} (${nBR(i.pedida)})`)
              .join('; '),
            nBR(soma(p, 'pedida')),
            p.situacao === 'enviado' ? '—' : nBR(soma(p, 'aprovada')),
            nBR(soma(p, 'entregue')),
            ROTULO_SITUACAO_PEDIDO_ALMOX[String(p.situacao)] ?? String(p.situacao),
          ]),
          total: [`Total: ${nBR(lista.length)} ${pl(lista.length, 'pedido')}`, '', '', '', '', nBR(tot.pedida), nBR(tot.aprovada), nBR(tot.entregue), ''],
          vazio: 'Nenhum pedido neste período.',
        },
      ],
      resumo: lista.length
        ? [
            `${nBR(lista.length)} ${pl(lista.length, 'pedido')} de ${nBR(quem.length)} ${pl(quem.length, 'pessoa')}: ${sit.map(([s, q]) => `${nBR(q)} ${s.toLowerCase()}`).join(', ')}.`,
            ...(esperando ? [`${nBR(esperando)} ${pl(esperando, 'pedido espera', 'pedidos esperam')} a autorização.`] : []),
            ...(aEntregar ? [`${nBR(aEntregar)} ${pl(aEntregar, 'pedido aprovado espera', 'pedidos aprovados esperam')} a entrega.`] : []),
            `Pedido × aprovado × entregue: ${nBR(tot.pedida)} × ${nBR(tot.aprovada)} × ${nBR(tot.entregue)}.`,
          ]
        : ['Nenhum pedido ao almoxarifado neste período.'],
    };
  }

  // consumo por destino: o que saiu, por destino e item, e a média por mês
  const saidas = movs.filter((m) => m.tipo === 'saida' && destinoOk(m.destino));
  const nMeses = Math.max(1, new Set(saidas.map((m) => mesDe(dataMov(m)))).size);
  const chaveDI = (m: Reg) => `${String(m.destino || 'Sem destino')}|${String(m.item_id)}`;
  const grupos = new Map<string, { destino: string; item: string; unidade: string; quantidade: number; saidas: number }>();
  for (const m of saidas) {
    const k = chaveDI(m);
    const g = grupos.get(k) ?? { destino: String(m.destino || 'Sem destino'), item: nomeDe(m), unidade: unidadeDe(m), quantidade: 0, saidas: 0 };
    g.quantidade += Math.abs(num(m.quantidade));
    g.saidas++;
    grupos.set(k, g);
  }
  const linhas = [...grupos.values()].sort((a, b) => a.destino.localeCompare(b.destino, 'pt-BR') || b.quantidade - a.quantidade);
  const destinos = contarPor(saidas, (m) => String(m.destino || 'Sem destino'));
  return {
    chave: 'consumo',
    titulo: 'Consumo por destino',
    descricao: 'Quanto cada viveiro ou setor consumiu no período, item por item, e a média por mês (para planejar as compras).',
    usaPeriodo: true,
    cartoes: [
      { rotulo: 'Destinos', valor: nBR(destinos.length), detalhe: destinos[0] ? `mais: ${destinos[0][0]}` : '—', destaque: true },
      { rotulo: 'Saídas', valor: nBR(saidas.length), detalhe: somaPorUnidade(saidas.map((m) => ({ quantidade: Math.abs(num(m.quantidade)), unidade: unidadeDe(m) }))) },
      { rotulo: 'Meses com saída', valor: nBR(saidas.length ? nMeses : 0), detalhe: 'base da média por mês' },
    ],
    graficos: [{ titulo: 'Saídas por destino', series: ['Saídas'], itens: destinos.slice(0, 12).map(([d, q]) => ({ rotulo: d, valores: [q] })) }],
    tabelas: [
      {
        titulo: 'Destino × item',
        colunas: [
          { titulo: 'Destino', largura: 60 },
          { titulo: 'Item', largura: 80 },
          { titulo: 'Saídas', largura: 20, direita: true },
          { titulo: 'Quantidade', largura: 40, direita: true },
          { titulo: 'Média por mês', largura: 40, direita: true },
        ],
        linhas: linhas.map((g) => [g.destino, g.item, nBR(g.saidas), quantidadeAlmox(g.quantidade, g.unidade), quantidadeAlmox(Math.round((g.quantidade / nMeses) * 10) / 10, g.unidade)]),
        total: [`Total: ${nBR(destinos.length)} ${pl(destinos.length, 'destino')}`, `${nBR(new Set(linhas.map((g) => g.item)).size)} ${pl(new Set(linhas.map((g) => g.item)).size, 'item', 'itens')}`, nBR(saidas.length), somaPorUnidade(linhas), ''],
        vazio: 'Nenhuma saída neste período.',
      },
    ],
    resumo: saidas.length
      ? [
          `${nBR(destinos.length)} ${pl(destinos.length, 'destino recebeu', 'destinos receberam')} material em ${nBR(saidas.length)} ${pl(saidas.length, 'saída')}.`,
          ...(destinos[0] ? [`Quem mais consumiu: ${destinos[0][0]}.`] : []),
          ...(linhas[0] ? [`Maior consumo: ${[...linhas].sort((a, b) => b.quantidade - a.quantidade)[0].item} em ${[...linhas].sort((a, b) => b.quantidade - a.quantidade)[0].destino}.`] : []),
        ]
      : ['Nenhuma saída neste período.'],
  };
}

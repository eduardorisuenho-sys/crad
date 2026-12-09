/**
 * Transferência de sementes e de mudas entre viveiros (para equilibrar os
 * bancos de sementes e o estoque). Caminho: pedida (o viveiro que precisa
 * pede) → enviada (o viveiro que tem manda; o saldo sai na hora) → recebida
 * (o viveiro de destino confere; nasce um lote novo ligado ao de origem).
 * Também pode sair direto do lote, sem pedido. Recusada e cancelada fecham.
 */
import { reservaAtiva } from './doacao';
import { saldoSementes } from './sementes';
import { saldoMudas } from './viveiro';

type Reg = Record<string, unknown> & { id: string; excluido?: boolean };
const ativos = <T extends { excluido?: boolean }>(rs: T[]) => rs.filter((r) => !r.excluido);

export type TipoTransferencia = 'sementes' | 'mudas';
export type SituacaoTransferencia = 'pedida' | 'enviada' | 'recebida' | 'recusada' | 'cancelada';

export const ROTULO_TRANSFERENCIA: Record<SituacaoTransferencia, string> = {
  pedida: 'Pedida: aguardando o envio',
  enviada: 'Enviada: a caminho',
  recebida: 'Feita: já está no outro viveiro',
  recusada: 'Recusada',
  cancelada: 'Cancelada',
};

/** O que há em cada lote de cada viveiro (para ver e pedir). */
export interface LoteEstoque {
  lote_id: string;
  codigo: string;
  viveiro_id: string;
  especie_id: string;
  /** sementes: gramas e unidades */
  g: number;
  unid: number;
  /** mudas: no lote e disponíveis (prontas, sem as reservadas para pedidos) */
  mudas: number;
  disponiveis: number;
  fase: string;
  validade: string;
  /** sementes: lote que ainda não foi pesado nem contado (ex.: coleta de frutos) */
  a_pesar?: boolean;
  /** o que foi coletado, quando ainda falta pesar ("frutos: 3 litros") */
  nota?: string;
}

export interface DadosEstoqueViveiros {
  lotesSementes: Reg[];
  movimentosSementes: Reg[];
  lotesMudas: Reg[];
  movimentosMudas: Reg[];
  reservas: Reg[];
}

/** Lotes com sementes e lotes com mudas, de todos os viveiros. */
export function estoqueDosViveiros(d: DadosEstoqueViveiros, hoje = new Date().toISOString()): { sementes: LoteEstoque[]; mudas: LoteEstoque[] } {
  const porLote = (movs: Reg[], campo: string) => {
    const m = new Map<string, Reg[]>();
    for (const x of ativos(movs)) m.set(String(x[campo]), [...(m.get(String(x[campo])) ?? []), x]);
    return m;
  };
  const movS = porLote(d.movimentosSementes, 'lote_sementes_id');
  const sementes: LoteEstoque[] = [];
  for (const l of ativos(d.lotesSementes)) {
    if (['esgotado', 'descartado'].includes(String(l.situacao))) continue;
    const movs = movS.get(l.id) ?? [];
    const s = saldoSementes(movs as never);
    // sem saldo: se nunca foi pesado nem contado (coleta de frutos, litros…), o lote existe e aparece "a pesar";
    // se o saldo acabou (semeou, descartou), não aparece
    const nuncaPesado = movs.every((m) => !Number(m.quantidade_g ?? 0) && !Number(m.quantidade_unid ?? 0)) && !Number(l.peso_g ?? 0);
    if (s.g <= 0 && s.unid <= 0 && !nuncaPesado) continue;
    const aPesar = s.g <= 0 && s.unid <= 0;
    const nota = aPesar ? (String(l.observacao_origem ?? '').match(/\(([^)]*)\)/)?.[1] ?? '') : '';
    sementes.push({
      lote_id: l.id,
      codigo: String(l.codigo ?? ''),
      viveiro_id: String(l.viveiro_id ?? ''),
      especie_id: String(l.especie_id ?? ''),
      g: s.g,
      unid: s.unid,
      mudas: 0,
      disponiveis: 0,
      fase: '',
      validade: String(l.validade ?? '').slice(0, 10),
      ...(aPesar ? { a_pesar: true, nota } : {}),
    });
  }
  const movM = porLote(d.movimentosMudas, 'lote_mudas_id');
  const reservado = new Map<string, number>();
  for (const r of d.reservas) if (reservaAtiva(r, hoje)) reservado.set(String(r.lote_mudas_id), (reservado.get(String(r.lote_mudas_id)) ?? 0) + Number(r.quantidade ?? 0));
  const mudas: LoteEstoque[] = [];
  for (const l of ativos(d.lotesMudas)) {
    if (l.situacao === 'encerrado') continue;
    const saldo = saldoMudas((movM.get(l.id) ?? []) as never);
    if (saldo <= 0) continue;
    mudas.push({
      lote_id: l.id,
      codigo: String(l.codigo ?? ''),
      viveiro_id: String(l.viveiro_id ?? ''),
      especie_id: String(l.especie_id ?? ''),
      g: 0,
      unid: 0,
      mudas: saldo,
      disponiveis: Math.max(0, saldo - (reservado.get(l.id) ?? 0)),
      fase: String(l.fase_atual ?? ''),
      validade: '',
    });
  }
  return { sementes, mudas };
}

/** Quanto do lote pode sair agora (sementes: o saldo; mudas: o que não está reservado). */
export function podeSair(lote: LoteEstoque, tipo: TipoTransferencia): { g: number; unid: number; mudas: number } {
  return tipo === 'sementes' ? { g: lote.g, unid: lote.unid, mudas: 0 } : { g: 0, unid: 0, mudas: lote.disponiveis };
}

/** Quantidades de um envio ou recebimento: algo, sem passar do que há. */
export function bloqueioQuantidade(tipo: TipoTransferencia, q: { g?: number | null; unid?: number | null; mudas?: number | null }, limite?: { g: number; unid: number; mudas: number }): string | null {
  const g = Number(q.g ?? 0);
  const unid = Number(q.unid ?? 0);
  const mudas = Number(q.mudas ?? 0);
  if ([g, unid, mudas].some((x) => !Number.isFinite(x) || x < 0)) return 'Quantidade inválida.';
  if (tipo === 'sementes') {
    if (g <= 0 && unid <= 0) return 'Diga quantas gramas (ou quantas sementes) vão.';
    if (!Number.isInteger(unid)) return 'O número de sementes é inteiro.';
    if (limite && g > limite.g + 1e-9) return `O lote tem ${numBR(limite.g)} g.`;
    if (limite && limite.unid > 0 && unid > limite.unid) return `O lote tem ${numBR(limite.unid)} sementes.`;
    return null;
  }
  if (mudas <= 0 || !Number.isInteger(mudas)) return 'Diga quantas mudas vão (número inteiro).';
  if (limite && mudas > limite.mudas)
    return limite.mudas > 0 ? `Podem sair ${numBR(limite.mudas)} mudas deste lote (as outras estão reservadas para pedidos).` : 'As mudas deste lote estão reservadas para pedidos.';
  return null;
}

export interface CelulaComparacao {
  g: number;
  unid: number;
  mudas: number;
  lotes: number;
  /** lotes de sementes que ainda faltam pesar ou contar */
  a_pesar: number;
}

export interface LinhaComparacao {
  especie_id: string;
  especie: string;
  /** por viveiro */
  por: Record<string, CelulaComparacao>;
  /** viveiros sem esta espécie (nem semente nem muda) */
  faltam: string[];
}

/** Comparação dos viveiros: espécie × viveiro (sementes e mudas disponíveis) e onde a espécie não está. */
export function compararViveiros(
  estoque: { sementes: LoteEstoque[]; mudas: LoteEstoque[] },
  viveiros: { id: string; nome: string }[],
  nomeEspecie: (id: string) => string,
): { linhas: LinhaComparacao[]; especies_por_viveiro: Record<string, number> } {
  const linhas = new Map<string, LinhaComparacao>();
  const linha = (id: string) => {
    let l = linhas.get(id);
    if (!l) {
      l = { especie_id: id, especie: nomeEspecie(id), por: Object.fromEntries(viveiros.map((v) => [v.id, { g: 0, unid: 0, mudas: 0, lotes: 0, a_pesar: 0 }])), faltam: [] };
      linhas.set(id, l);
    }
    return l;
  };
  for (const s of estoque.sementes) {
    const c = linha(s.especie_id).por[s.viveiro_id];
    if (!c) continue;
    c.g = Math.round((c.g + s.g) * 100) / 100;
    c.unid += s.unid;
    if (s.a_pesar) c.a_pesar++;
    c.lotes++;
  }
  for (const m of estoque.mudas) {
    const c = linha(m.especie_id).por[m.viveiro_id];
    if (!c) continue;
    c.mudas += m.disponiveis;
    c.lotes++;
  }
  for (const l of linhas.values()) l.faltam = viveiros.filter((v) => !l.por[v.id].lotes).map((v) => v.id);
  const ordenadas = [...linhas.values()].sort((a, b) => a.especie.localeCompare(b.especie, 'pt-BR'));
  const especies_por_viveiro = Object.fromEntries(viveiros.map((v) => [v.id, ordenadas.filter((l) => l.por[v.id].lotes > 0).length]));
  return { linhas: ordenadas, especies_por_viveiro };
}

/**
 * Número em português (1.234,5), sem depender do Intl: o servidor (PocketBase)
 * não tem toLocaleString com idioma.
 */
export function numBR(n: number, casas = 2): string {
  const neg = n < 0;
  const [int, dec] = String(Math.round(Math.abs(n) * 10 ** casas) / 10 ** casas).split('.');
  const milhar = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${neg ? '-' : ''}${milhar}${dec ? `,${dec}` : ''}`;
}

export const fmtG = (g: number) => (g >= 1000 ? `${numBR(g / 1000)} kg` : `${numBR(g)} g`);

/** Descrição curta da quantidade ("250 g e 1.200 sementes", "40 mudas"). */
export function descreverQuantidade(t: Record<string, unknown>): string {
  if (t.tipo === 'mudas') return `${numBR(Number(t.quantidade_mudas ?? 0))} mudas`;
  const partes = [Number(t.quantidade_g ?? 0) > 0 ? fmtG(Number(t.quantidade_g)) : '', Number(t.quantidade_unid ?? 0) > 0 ? `${numBR(Number(t.quantidade_unid))} sementes` : ''].filter(Boolean);
  return partes.join(' e ') || '—';
}

/**
 * O que espera o viveiro: pedidos que ele precisa responder (enviar ou
 * recusar) e envios que ele precisa receber.
 */
export function transferenciasPendentes<T extends Reg>(transferencias: T[], viveiroId: string | undefined, tipo?: TipoTransferencia): { enviar: T[]; receber: T[] } {
  const doTipo = ativos(transferencias).filter((t) => !tipo || t.tipo === tipo);
  const meu = (v: unknown) => !viveiroId || v === viveiroId;
  return {
    enviar: doTipo.filter((t) => t.situacao === 'pedida' && meu(t.viveiro_origem_id)),
    receber: doTipo.filter((t) => t.situacao === 'enviada' && meu(t.viveiro_destino_id)),
  };
}

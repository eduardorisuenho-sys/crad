/**
 * Transferência de sementes e de mudas entre viveiros: um viveiro envia e o
 * material já entra no outro, num lote novo ligado ao de origem (sem pedido nem
 * confirmação). Cada lote vai na medida em que foi cadastrado: frutos em
 * unidades ou litros, sementes em kg, g ou unidades.
 */
import { reservaAtiva } from './doacao';
import { saldoSementes } from './sementes';
import { saldoMudas } from './viveiro';

type Reg = Record<string, unknown> & { id: string; excluido?: boolean };
const ativos = <T extends { excluido?: boolean }>(rs: T[]) => rs.filter((r) => !r.excluido);

export type TipoTransferencia = 'sementes' | 'mudas';
export type SituacaoTransferencia = 'pedida' | 'enviada' | 'recebida' | 'recusada' | 'cancelada';

/** Medidas de cadastro (as mesmas da coleta). */
export type UnidadeMaterial = 'g' | 'kg' | 'litros' | 'frutos' | 'unidades';
export type Material = 'fruto' | 'semente';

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
  /** sementes: a medida em que o lote foi cadastrado e quanto há nela (é nessa medida que se transfere) */
  material?: Material;
  unidade?: UnidadeMaterial;
  quantidade?: number;
}

export interface DadosEstoqueViveiros {
  lotesSementes: Reg[];
  movimentosSementes: Reg[];
  /** para os lotes antigos, a medida vem da coleta de origem */
  coletas?: Reg[];
  lotesSementesColeta?: Reg[];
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
  const coletas = new Map(ativos(d.coletas ?? []).map((c) => [c.id, c]));
  const ligacoes = porLote(d.lotesSementesColeta ?? [], 'lote_sementes_id');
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
    const ligs = ligacoes.get(l.id) ?? [];
    const col = ligs.map((x) => coletas.get(String(x.coleta_id))).find(Boolean);
    const medida = medidaDoLote(l, col);
    let quantidade = 0;
    if (aPesar) {
      // ainda sem pesar: o que foi cadastrado (no lote ou nas coletas), menos o que já foi transferido
      const cadastrado = Number(l.material_qtd ?? 0) || ligs.reduce((t, x) => t + Number(x.quantidade ?? coletas.get(String(x.coleta_id))?.quantidade ?? 0), 0);
      const saiu = movs.filter((m) => m.tipo === 'transferencia').reduce((t, m) => t + Number(m.quantidade_material ?? 0), 0);
      quantidade = Math.max(0, Math.round((cadastrado - saiu) * 1000) / 1000);
      if (cadastrado > 0 && quantidade <= 0) continue; // já foi todo para outros viveiros
    }
    const unidade = aPesar ? medida.unidade : medidaDoSaldo(medida, s);
    if (!aPesar) quantidade = unidade === 'kg' ? s.g / 1000 : unidade === 'g' ? s.g : s.unid;
    const nota = aPesar ? (medida.conhecida ? descreverMaterial(medida.material, medida.unidade, quantidade) : (String(l.observacao_origem ?? '').match(/\(([^)]*)\)/)?.[1] ?? '')) : '';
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
      material: aPesar ? medida.material : 'semente',
      unidade,
      quantidade,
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

/**
 * A medida do lote de sementes: a que foi cadastrada (no lote, ou na coleta de
 * origem). Já pesado ou contado, vai em kg/g (se foi cadastrado assim) ou em
 * unidades de sementes; ainda sem pesar, na medida da coleta (frutos, litros…).
 */
export function medidaDoLote(lote: Reg, coleta?: Reg): { material: Material; unidade: UnidadeMaterial; conhecida: boolean } {
  const unidade = String(lote.material_unidade ?? coleta?.unidade ?? '') as UnidadeMaterial;
  const material = String(lote.material ?? coleta?.material ?? 'semente') as Material;
  const conhecida = ['g', 'kg', 'litros', 'frutos', 'unidades'].includes(unidade);
  return { material: material === 'fruto' ? 'fruto' : 'semente', unidade: conhecida ? unidade : 'g', conhecida };
}

/** Medida do lote já pesado ou contado: kg/g se foi cadastrado assim e tem peso; senão a que o saldo tem. */
function medidaDoSaldo(m: { material: Material; unidade: UnidadeMaterial }, s: { g: number; unid: number }): UnidadeMaterial {
  if (m.material === 'semente' && m.unidade === 'unidades' && s.unid > 0) return 'unidades';
  if (s.g > 0) return m.material === 'semente' && m.unidade === 'kg' ? 'kg' : 'g';
  return 'unidades';
}

/** "20 frutos", "3 litros de frutos", "1,5 kg de sementes", "300 sementes". */
export function descreverMaterial(material: Material | string, unidade: UnidadeMaterial | string, quantidade: number, exato = false): string {
  // 100.000 g fica "100 kg" (a não ser quando a pessoa precisa do número na medida do campo)
  if (unidade === 'g' && quantidade >= 1000 && !exato) return descreverMaterial(material, 'kg', quantidade / 1000);
  const n = numBR(quantidade, 3);
  const de = material === 'fruto' ? 'frutos' : 'sementes';
  if (unidade === 'frutos' || (unidade === 'unidades' && material === 'fruto')) return `${n} frutos`;
  if (unidade === 'unidades') return `${n} sementes`;
  if (unidade === 'litros') return `${n} ${quantidade === 1 ? 'litro' : 'litros'} de ${de}`;
  return `${n} ${unidade} de ${de}`;
}

/** Rótulo do campo da quantidade, na medida do lote. */
export function perguntaQuantidade(material: Material | string, unidade: UnidadeMaterial | string): string {
  if (unidade === 'frutos' || (unidade === 'unidades' && material === 'fruto')) return 'Quantos frutos';
  if (unidade === 'unidades') return 'Quantas sementes';
  if (unidade === 'litros') return 'Quantos litros';
  if (unidade === 'kg') return 'Quantos kg';
  return 'Quantos gramas';
}

/** A medida conta coisas inteiras (frutos, sementes)? */
export const medidaInteira = (unidade: UnidadeMaterial | string) => unidade === 'frutos' || unidade === 'unidades';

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

/** Sementes: a quantidade na medida do lote; não passa do que há. */
export function bloqueioMaterial(lote: Pick<LoteEstoque, 'material' | 'unidade' | 'quantidade' | 'a_pesar'>, quantidade: number): string | null {
  const unidade = lote.unidade ?? 'g';
  const tem = Number(lote.quantidade ?? 0);
  if (!Number.isFinite(quantidade) || quantidade <= 0) return `Diga ${perguntaQuantidade(lote.material ?? 'semente', unidade).toLowerCase()} vão.`;
  if (medidaInteira(unidade) && !Number.isInteger(quantidade)) return 'Use um número inteiro.';
  if (tem <= 0) return 'Falta pesar ou contar as sementes deste lote.';
  if (quantidade > tem + 1e-9) return `O lote tem ${descreverMaterial(lote.material ?? 'semente', unidade, tem, true)}.`;
  return null;
}

/** O que sai do lote, para o servidor: gramas, sementes contadas, ou o material ainda sem pesar (na medida da coleta). */
export function quantidadesDoEnvio(lote: Pick<LoteEstoque, 'unidade' | 'a_pesar'>, quantidade: number): { quantidade_g: number; quantidade_unid: number; quantidade_material: number } {
  if (lote.a_pesar) return { quantidade_g: 0, quantidade_unid: 0, quantidade_material: quantidade };
  if (lote.unidade === 'kg') return { quantidade_g: Math.round(quantidade * 1000 * 1000) / 1000, quantidade_unid: 0, quantidade_material: 0 };
  if (lote.unidade === 'g') return { quantidade_g: quantidade, quantidade_unid: 0, quantidade_material: 0 };
  return { quantidade_g: 0, quantidade_unid: quantidade, quantidade_material: 0 };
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
  if (t.unidade && Number(t.quantidade ?? 0) > 0) return descreverMaterial(String(t.material ?? 'semente'), String(t.unidade), Number(t.quantidade));
  const partes = [Number(t.quantidade_g ?? 0) > 0 ? fmtG(Number(t.quantidade_g)) : '', Number(t.quantidade_unid ?? 0) > 0 ? `${numBR(Number(t.quantidade_unid))} sementes` : ''].filter(Boolean);
  return partes.join(' e ') || '—';
}

/**
 * Estoque de mudas e o que há para distribuir, agora: por espécie, por viveiro
 * e por lote. A base de cálculo é sempre o APROVADO (não o pedido): compara o
 * que está pronto no viveiro com o que foi aprovado e ainda não foi retirado,
 * e diz o que sobra ou falta. Calculado dos registros.
 */
import { reservaAtiva } from './doacao';
import { dataPrevistaPronta, saldoMudas } from './viveiro';
import { pl } from './plural';

type Reg = Record<string, unknown> & { id: string; excluido?: boolean };
const ativos = <T extends { excluido?: boolean }>(rs: T[]) => rs.filter((r) => !r.excluido);
const dia = (v: unknown) => String(v ?? '').slice(0, 10);

export interface DadosEstoque {
  viveiros: Reg[];
  especies: Reg[];
  nomesPopulares: Reg[];
  lotesMudas: Reg[];
  movimentos: Reg[];
  reservas: Reg[];
  doacoes: Reg[];
  doacaoItens: Reg[];
}

export interface FiltroEstoque {
  viveiro?: string;
  /** parte do nome da espécie */
  busca?: string;
  /** AAAA-MM-DD (padrão: hoje) */
  hoje?: string;
}

export interface LinhaLote {
  id: string;
  codigo: string;
  especie_id: string;
  especie: string;
  viveiro: string;
  fase: string;
  canteiro: string;
  origem: 'Semeadura' | 'Estoque inicial';
  saldo: number;
  reservadas: number;
  disponiveis: number;
  /** AAAA-MM-DD: quando fica pronta (data marcada ou prevista pela espécie) */
  pronta_em: string;
  /** a data foi marcada no registro (entra sozinho para doação) */
  data_marcada: boolean;
}

export interface LinhaEstoqueEspecie {
  especie_id: string;
  especie: string;
  cientifico: string;
  lotes: number;
  /** todas as mudas no viveiro (prontas + em formação) */
  estoque: number;
  prontas: number;
  reservadas: number;
  /** prontas − reservadas: o que dá para distribuir agora */
  disponiveis: number;
  formacao: number;
  /** quantas das em formação ficam prontas nos próximos 90 dias */
  prontas_90_dias: number;
  /** AAAA-MM-DD: o próximo lote a ficar pronto */
  proxima: string;
  /** aprovadas e ainda não retiradas (já reservadas) */
  aprovadas_retirada: number;
  /** pedidos aprovados com esta espécie, aguardando a retirada */
  pedidos_aprovados: number;
  /** prontas − aprovadas a retirar (negativo = o aprovado passa do que está pronto) */
  sobra_apos_aprovado: number;
}

export interface RelatorioEstoque {
  hoje: string;
  especies: LinhaEstoqueEspecie[];
  porViveiro: { viveiro_id: string; viveiro: string; lotes: number; estoque: number; prontas: number; reservadas: number; disponiveis: number; formacao: number; aprovadas_retirada: number }[];
  lotes: LinhaLote[];
  /** próximos lotes a ficar prontos (em formação, com data) */
  proximos: LinhaLote[];
  totais: { especies: number; especies_disponiveis: number; lotes: number; estoque: number; prontas: number; reservadas: number; disponiveis: number; formacao: number; prontas_90_dias: number; aprovadas_retirada: number; pedidos_aprovados: number; falta: number; especies_em_falta: number; comprometido: number | null };
  resumo: string[];
}

const APROVADOS_A_RETIRAR = ['aprovada', 'aprovada_parcial', 'aguardando_retirada'];
const ROTULO_FASE: Record<string, string> = { semeadura: 'Semeadura', germinacao: 'Germinação', repicagem: 'Repicagem', crescimento: 'Crescimento', rustificacao: 'Rustificação', pronta: 'Pronta para ir ao campo' };
const num = (n: number) => n.toLocaleString('pt-BR');
const dataBR = (d: string) => d.split('-').reverse().join('/');
const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); // hífen e pontuação contam como espaço

function somarDias(d: string, n: number): string {
  const x = new Date(`${d}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
}

export function relatorioEstoque(d: DadosEstoque, f: FiltroEstoque = {}): RelatorioEstoque {
  const hoje = f.hoje ?? new Date().toISOString().slice(0, 10);
  const em90 = somarDias(hoje, 90);
  const especies = new Map(ativos(d.especies).map((e) => [e.id, e]));
  const nomes = new Map<string, string>();
  for (const n of ativos(d.nomesPopulares)) if (!nomes.has(String(n.especie_id))) nomes.set(String(n.especie_id), String(n.nome));
  const nomeDe = (id: string) => nomes.get(id) ?? String(especies.get(id)?.nome_cientifico ?? 'espécie sem nome');
  const viveiros = new Map(d.viveiros.map((v) => [v.id, String(v.nome)]));
  const busca = f.busca?.trim() ? semAcento(f.busca.trim()) : '';
  const daEspecie = (id: string) => !busca || semAcento(`${nomeDe(id)} ${String(especies.get(id)?.nome_cientifico ?? '')}`).includes(busca);
  const doViveiro = (v: unknown) => !f.viveiro || String(v) === f.viveiro;

  const movs = new Map<string, Reg[]>();
  for (const m of ativos(d.movimentos)) movs.set(String(m.lote_mudas_id), [...(movs.get(String(m.lote_mudas_id)) ?? []), m]);
  const reservado = new Map<string, number>();
  for (const r of d.reservas) if (reservaAtiva(r, hoje)) reservado.set(String(r.lote_mudas_id), (reservado.get(String(r.lote_mudas_id)) ?? 0) + Number(r.quantidade ?? 0));

  // ---- lotes (só os que têm mudas)
  const lotes: LinhaLote[] = [];
  for (const l of ativos(d.lotesMudas)) {
    if (l.situacao === 'encerrado' || !doViveiro(l.viveiro_id) || !daEspecie(String(l.especie_id))) continue;
    const saldo = saldoMudas((movs.get(l.id) ?? []) as never);
    if (saldo <= 0) continue;
    const pronta = l.fase_atual === 'pronta';
    const reservadas = pronta ? Math.min(saldo, reservado.get(l.id) ?? 0) : 0;
    const marcada = !pronta && typeof l.pronta_em === 'string' && l.pronta_em !== '';
    const prevista = pronta ? '' : marcada ? dia(l.pronta_em) : dataPrevistaPronta(l.data_semeadura as string, Number(especies.get(String(l.especie_id))?.meses_ate_pronta ?? 0)) ?? '';
    lotes.push({
      id: l.id,
      codigo: String(l.codigo ?? ''),
      especie_id: String(l.especie_id),
      especie: nomeDe(String(l.especie_id)),
      viveiro: viveiros.get(String(l.viveiro_id)) ?? '',
      fase: ROTULO_FASE[String(l.fase_atual)] ?? String(l.fase_atual ?? ''),
      canteiro: String(l.canteiro ?? ''),
      origem: l.origem === 'estoque_inicial' ? 'Estoque inicial' : 'Semeadura',
      saldo,
      reservadas,
      disponiveis: pronta ? saldo - reservadas : 0,
      pronta_em: prevista,
      data_marcada: marcada,
    });
  }

  // ---- aprovado: pedidos aprovados e ainda não retirados (a base de cálculo)
  const aprovado = new Map<string, { mudas: number; pedidos: Set<string> }>();
  const pedidosAprovados = new Set<string>();
  const doacoes = new Map(ativos(d.doacoes).map((x) => [x.id, x]));
  for (const i of ativos(d.doacaoItens)) {
    const x = doacoes.get(String(i.doacao_id));
    if (!x || !doViveiro(x.viveiro_id) || !daEspecie(String(i.especie_id)) || !APROVADOS_A_RETIRAR.includes(String(x.situacao))) continue;
    const q = Math.max(0, Number(i.qtd_aprovada ?? 0) - Number(i.qtd_entregue ?? 0));
    if (!q) continue;
    const p = aprovado.get(String(i.especie_id)) ?? { mudas: 0, pedidos: new Set<string>() };
    p.mudas += q;
    p.pedidos.add(x.id);
    pedidosAprovados.add(x.id);
    aprovado.set(String(i.especie_id), p);
  }

  // ---- por espécie
  const porEspecie = new Map<string, LinhaEstoqueEspecie>();
  const linha = (id: string): LinhaEstoqueEspecie => {
    const e = porEspecie.get(id) ?? {
      especie_id: id,
      especie: nomeDe(id),
      cientifico: String(especies.get(id)?.nome_cientifico ?? ''),
      lotes: 0,
      estoque: 0,
      prontas: 0,
      reservadas: 0,
      disponiveis: 0,
      formacao: 0,
      prontas_90_dias: 0,
      proxima: '',
      aprovadas_retirada: 0,
      pedidos_aprovados: 0,
      sobra_apos_aprovado: 0,
    };
    porEspecie.set(id, e);
    return e;
  };
  for (const l of lotes) {
    const e = linha(l.especie_id);
    e.lotes++;
    e.estoque += l.saldo;
    if (l.fase === ROTULO_FASE.pronta) {
      e.prontas += l.saldo;
      e.reservadas += l.reservadas;
      e.disponiveis += l.disponiveis;
    } else {
      e.formacao += l.saldo;
      if (l.pronta_em && l.pronta_em <= em90) e.prontas_90_dias += l.saldo;
      if (l.pronta_em && (!e.proxima || l.pronta_em < e.proxima)) e.proxima = l.pronta_em;
    }
  }
  for (const [id, p] of aprovado) {
    const e = linha(id);
    e.aprovadas_retirada = p.mudas;
    e.pedidos_aprovados = p.pedidos.size;
  }
  for (const e of porEspecie.values()) e.sobra_apos_aprovado = e.prontas - e.aprovadas_retirada;
  const linhasEspecie = [...porEspecie.values()].sort((a, b) => b.disponiveis - a.disponiveis || b.estoque - a.estoque || a.especie.localeCompare(b.especie, 'pt-BR'));

  // ---- por viveiro
  const pv = new Map<string, RelatorioEstoque['porViveiro'][number]>();
  const vivDe = (id: string) => {
    const v = pv.get(id) ?? { viveiro_id: id, viveiro: viveiros.get(id) ?? '', lotes: 0, estoque: 0, prontas: 0, reservadas: 0, disponiveis: 0, formacao: 0, aprovadas_retirada: 0 };
    pv.set(id, v);
    return v;
  };
  const vivDoLote = new Map(ativos(d.lotesMudas).map((l) => [l.id, String(l.viveiro_id)]));
  for (const l of lotes) {
    const v = vivDe(vivDoLote.get(l.id) ?? '');
    v.lotes++;
    v.estoque += l.saldo;
    if (l.fase === ROTULO_FASE.pronta) {
      v.prontas += l.saldo;
      v.reservadas += l.reservadas;
      v.disponiveis += l.disponiveis;
    } else v.formacao += l.saldo;
  }
  for (const i of ativos(d.doacaoItens)) {
    const x = doacoes.get(String(i.doacao_id));
    if (!x || !doViveiro(x.viveiro_id) || !daEspecie(String(i.especie_id)) || !APROVADOS_A_RETIRAR.includes(String(x.situacao))) continue;
    vivDe(String(x.viveiro_id)).aprovadas_retirada += Math.max(0, Number(i.qtd_aprovada ?? 0) - Number(i.qtd_entregue ?? 0));
  }
  const porViveiro = [...pv.values()].sort((a, b) => b.disponiveis - a.disponiveis || a.viveiro.localeCompare(b.viveiro, 'pt-BR'));

  const soma = (k: keyof LinhaEstoqueEspecie) => linhasEspecie.reduce((s, e) => s + Number(e[k] ?? 0), 0);
  const emFalta = linhasEspecie.filter((e) => e.sobra_apos_aprovado < 0);
  const totais = {
    especies: linhasEspecie.filter((e) => e.estoque > 0).length,
    especies_disponiveis: linhasEspecie.filter((e) => e.disponiveis > 0).length,
    lotes: lotes.length,
    estoque: soma('estoque'),
    prontas: soma('prontas'),
    reservadas: soma('reservadas'),
    disponiveis: soma('disponiveis'),
    formacao: soma('formacao'),
    prontas_90_dias: soma('prontas_90_dias'),
    aprovadas_retirada: soma('aprovadas_retirada'),
    pedidos_aprovados: pedidosAprovados.size,
    falta: emFalta.reduce((s, e) => s - e.sobra_apos_aprovado, 0),
    especies_em_falta: emFalta.length,
    comprometido: 0 as number | null,
  };
  // quanto do que está pronto no viveiro já foi aprovado
  totais.comprometido = totais.prontas > 0 ? Math.round((totais.aprovadas_retirada / totais.prontas) * 1000) / 10 : null;

  const proximos = lotes.filter((l) => l.fase !== ROTULO_FASE.pronta && l.pronta_em).sort((a, b) => a.pronta_em.localeCompare(b.pronta_em) || b.saldo - a.saldo);

  // ---- resumo
  const resumo: string[] = [];
  if (!lotes.length && !totais.aprovadas_retirada) resumo.push('Nenhuma muda no viveiro com estes filtros.');
  else {
    resumo.push(`Hoje (${dataBR(hoje)}) há ${num(totais.estoque)} mudas no viveiro, em ${num(totais.lotes)} ${pl(totais.lotes, 'lote')} de ${num(totais.especies)} ${pl(totais.especies, 'espécie')}: ${num(totais.prontas)} prontas para ir ao campo e ${num(totais.formacao)} em formação.`);
    resumo.push(`No catálogo agora (livres para pedir): ${num(totais.disponiveis)} mudas de ${num(totais.especies_disponiveis)} ${pl(totais.especies_disponiveis, 'espécie')}.`);
    if (totais.aprovadas_retirada) {
      resumo.push(`Aprovado × viveiro: ${num(totais.aprovadas_retirada)} mudas aprovadas a retirar (${num(totais.pedidos_aprovados)} ${pl(totais.pedidos_aprovados, 'pedido')}) para ${num(totais.prontas)} prontas no viveiro: ${num(totais.comprometido ?? 0)}% do que está pronto já está aprovado. As aprovadas já saíram do catálogo.`);
      if (emFalta.length) {
        const piores = [...emFalta].sort((a, b) => a.sobra_apos_aprovado - b.sobra_apos_aprovado).slice(0, 3);
        resumo.push(`Atenção: em ${num(emFalta.length)} ${pl(emFalta.length, 'espécie')} o aprovado passa do que está pronto no viveiro, faltam ${num(totais.falta)} mudas: ${piores.map((e) => `${e.especie} (faltam ${num(-e.sobra_apos_aprovado)})`).join(', ')}. Confira os lotes antes da retirada.`);
      } else resumo.push('O viveiro tem mudas prontas para todo o aprovado, espécie por espécie.');
    } else resumo.push('Nenhuma muda aprovada aguardando a retirada.');
    const top = linhasEspecie.filter((e) => e.disponiveis > 0).slice(0, 3);
    if (top.length) resumo.push(`Mais mudas no catálogo: ${top.map((e) => `${e.especie} (${num(e.disponiveis)})`).join(', ')}.`);
    if (totais.prontas_90_dias) resumo.push(`Nos próximos 90 dias ficam prontas ${num(totais.prontas_90_dias)} mudas${proximos[0] ? `; o próximo lote é ${proximos[0].codigo} (${proximos[0].especie}, ${num(proximos[0].saldo)} mudas) em ${dataBR(proximos[0].pronta_em)}` : ''}.`);
    const semAprovado = linhasEspecie.filter((e) => e.disponiveis > 0 && !e.aprovadas_retirada).length;
    if (semAprovado && totais.aprovadas_retirada) resumo.push(`${num(semAprovado)} ${pl(semAprovado, 'espécie')} com mudas no catálogo ainda sem pedido aprovado.`);
    if (porViveiro.length > 1) resumo.push(`Por viveiro: ${porViveiro.map((v) => `${v.viveiro} ${num(v.prontas)} prontas, ${num(v.aprovadas_retirada)} aprovadas, ${num(v.disponiveis)} no catálogo`).join('; ')}.`);
  }

  return { hoje, especies: linhasEspecie, porViveiro, lotes: lotes.sort((a, b) => a.especie.localeCompare(b.especie, 'pt-BR') || a.codigo.localeCompare(b.codigo)), proximos, totais, resumo };
}

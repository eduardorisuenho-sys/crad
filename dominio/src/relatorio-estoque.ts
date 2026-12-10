/**
 * Estoque de mudas e o que há para distribuir, agora: por espécie, por viveiro
 * e por lote. Junta o estoque (prontas, reservadas, em formação e quando ficam
 * prontas) com a procura (pedidos aguardando análise e aprovados aguardando a
 * retirada), e diz o que sobra ou falta. Calculado dos registros.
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
  /** pedidos aguardando análise */
  pedidas_analise: number;
  pedidos_analise: number;
  /** aprovadas e ainda não retiradas (já reservadas) */
  aprovadas_retirada: number;
  /** disponíveis − pedidas em análise (negativo = falta) */
  saldo_apos_pedidos: number;
}

export interface RelatorioEstoque {
  hoje: string;
  especies: LinhaEstoqueEspecie[];
  porViveiro: { viveiro_id: string; viveiro: string; lotes: number; estoque: number; prontas: number; reservadas: number; disponiveis: number; formacao: number; pedidas_analise: number }[];
  lotes: LinhaLote[];
  /** próximos lotes a ficar prontos (em formação, com data) */
  proximos: LinhaLote[];
  totais: { especies: number; especies_disponiveis: number; lotes: number; estoque: number; prontas: number; reservadas: number; disponiveis: number; formacao: number; prontas_90_dias: number; pedidas_analise: number; pedidos_analise: number; aprovadas_retirada: number; pedidos_aprovados: number; falta: number; especies_em_falta: number; cobertura: number | null };
  resumo: string[];
}

const EM_ANALISE = ['enviada', 'em_analise'];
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

  // ---- procura: pedidos aguardando análise e aprovados ainda não retirados
  const procura = new Map<string, { analise: number; pedidosAnalise: Set<string>; aprovadas: number }>();
  const pedidosAprovados = new Set<string>();
  const pedidosAnalise = new Set<string>();
  const doacoes = new Map(ativos(d.doacoes).map((x) => [x.id, x]));
  for (const i of ativos(d.doacaoItens)) {
    const x = doacoes.get(String(i.doacao_id));
    if (!x || !doViveiro(x.viveiro_id) || !daEspecie(String(i.especie_id))) continue;
    const s = String(x.situacao);
    const p = procura.get(String(i.especie_id)) ?? { analise: 0, pedidosAnalise: new Set<string>(), aprovadas: 0 };
    if (EM_ANALISE.includes(s)) {
      p.analise += Number(i.qtd_pedida ?? 0);
      p.pedidosAnalise.add(x.id);
      pedidosAnalise.add(x.id);
    } else if (APROVADOS_A_RETIRAR.includes(s)) {
      p.aprovadas += Math.max(0, Number(i.qtd_aprovada ?? 0) - Number(i.qtd_entregue ?? 0));
      pedidosAprovados.add(x.id);
    } else continue;
    procura.set(String(i.especie_id), p);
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
      pedidas_analise: 0,
      pedidos_analise: 0,
      aprovadas_retirada: 0,
      saldo_apos_pedidos: 0,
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
  for (const [id, p] of procura) {
    const e = linha(id);
    e.pedidas_analise = p.analise;
    e.pedidos_analise = p.pedidosAnalise.size;
    e.aprovadas_retirada = p.aprovadas;
  }
  for (const e of porEspecie.values()) e.saldo_apos_pedidos = e.disponiveis - e.pedidas_analise;
  const linhasEspecie = [...porEspecie.values()].sort((a, b) => b.disponiveis - a.disponiveis || b.estoque - a.estoque || a.especie.localeCompare(b.especie, 'pt-BR'));

  // ---- por viveiro
  const pv = new Map<string, RelatorioEstoque['porViveiro'][number]>();
  const vivDe = (id: string) => {
    const v = pv.get(id) ?? { viveiro_id: id, viveiro: viveiros.get(id) ?? '', lotes: 0, estoque: 0, prontas: 0, reservadas: 0, disponiveis: 0, formacao: 0, pedidas_analise: 0 };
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
    if (!x || !doViveiro(x.viveiro_id) || !daEspecie(String(i.especie_id)) || !EM_ANALISE.includes(String(x.situacao))) continue;
    vivDe(String(x.viveiro_id)).pedidas_analise += Number(i.qtd_pedida ?? 0);
  }
  const porViveiro = [...pv.values()].sort((a, b) => b.disponiveis - a.disponiveis || a.viveiro.localeCompare(b.viveiro, 'pt-BR'));

  const soma = (k: keyof LinhaEstoqueEspecie) => linhasEspecie.reduce((s, e) => s + Number(e[k] ?? 0), 0);
  const emFalta = linhasEspecie.filter((e) => e.saldo_apos_pedidos < 0);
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
    pedidas_analise: soma('pedidas_analise'),
    pedidos_analise: pedidosAnalise.size,
    aprovadas_retirada: soma('aprovadas_retirada'),
    pedidos_aprovados: pedidosAprovados.size,
    falta: emFalta.reduce((s, e) => s - e.saldo_apos_pedidos, 0),
    especies_em_falta: emFalta.length,
    cobertura: 0 as number | null,
  };
  // quanto do que está em análise o disponível de cada espécie cobre
  const pedidas = totais.pedidas_analise;
  totais.cobertura = pedidas > 0 ? Math.round((linhasEspecie.reduce((s, e) => s + Math.min(e.disponiveis, e.pedidas_analise), 0) / pedidas) * 1000) / 10 : null;

  const proximos = lotes.filter((l) => l.fase !== ROTULO_FASE.pronta && l.pronta_em).sort((a, b) => a.pronta_em.localeCompare(b.pronta_em) || b.saldo - a.saldo);

  // ---- resumo
  const resumo: string[] = [];
  if (!lotes.length && !pedidas) resumo.push('Nenhuma muda no viveiro com estes filtros.');
  else {
    resumo.push(`Hoje (${dataBR(hoje)}) há ${num(totais.estoque)} mudas no viveiro, em ${num(totais.lotes)} ${pl(totais.lotes, 'lote')} de ${num(totais.especies)} ${pl(totais.especies, 'espécie')}: ${num(totais.prontas)} prontas para ir ao campo e ${num(totais.formacao)} em formação.`);
    resumo.push(`No catálogo agora (livres para pedir): ${num(totais.disponiveis)} mudas de ${num(totais.especies_disponiveis)} ${pl(totais.especies_disponiveis, 'espécie')}.`);
    if (totais.reservadas) resumo.push(`Reservadas para pedidos aprovados: ${num(totais.reservadas)} mudas de ${num(totais.pedidos_aprovados)} ${pl(totais.pedidos_aprovados, 'pedido aguardando', 'pedidos aguardando')} a retirada. Elas já saíram do catálogo.`);
    const top = linhasEspecie.filter((e) => e.disponiveis > 0).slice(0, 3);
    if (top.length) resumo.push(`Mais mudas no catálogo: ${top.map((e) => `${e.especie} (${num(e.disponiveis)})`).join(', ')}.`);
    if (pedidas) {
      resumo.push(`Pedidos aguardando análise: ${num(totais.pedidos_analise)}, somando ${num(pedidas)} mudas. O que está no catálogo atende ${num(totais.cobertura ?? 0)}% deles.`);
      if (emFalta.length) {
        const piores = [...emFalta].sort((a, b) => a.saldo_apos_pedidos - b.saldo_apos_pedidos).slice(0, 3);
        resumo.push(`Faltam ${num(totais.falta)} mudas em ${num(emFalta.length)} ${pl(emFalta.length, 'espécie')} para atender os pedidos em análise: ${piores.map((e) => `${e.especie} (faltam ${num(-e.saldo_apos_pedidos)})`).join(', ')}.`);
      } else resumo.push('O que está no catálogo atende todos os pedidos em análise, espécie por espécie.');
    }
    if (totais.prontas_90_dias) resumo.push(`Nos próximos 90 dias ficam prontas ${num(totais.prontas_90_dias)} mudas${proximos[0] ? `; o próximo lote é ${proximos[0].codigo} (${proximos[0].especie}, ${num(proximos[0].saldo)} mudas) em ${dataBR(proximos[0].pronta_em)}` : ''}.`);
    const semProcura = linhasEspecie.filter((e) => e.disponiveis > 0 && !e.pedidas_analise && !e.aprovadas_retirada).length;
    if (semProcura && pedidas) resumo.push(`${num(semProcura)} ${pl(semProcura, 'espécie')} com mudas no catálogo ainda não têm pedido em análise.`);
    if (porViveiro.length > 1) resumo.push(`Por viveiro: ${porViveiro.map((v) => `${v.viveiro} ${num(v.disponiveis)} no catálogo`).join('; ')}.`);
  }

  return { hoje, especies: linhasEspecie, porViveiro, lotes: lotes.sort((a, b) => a.especie.localeCompare(b.especie, 'pt-BR') || a.codigo.localeCompare(b.codigo)), proximos, totais, resumo };
}

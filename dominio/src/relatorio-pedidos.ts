/**
 * Relatório detalhado dos pedidos de mudas: quem pediu, quantas, quais
 * espécies, quando, para onde e o que aconteceu (análise, retirada, plantio).
 * Tudo calculado dos registros, com filtros, totais para gráficos e tabelas e
 * um resumo rápido em frases. Sem CPF, CNPJ, telefone nem e-mail (LGPD).
 */
import { marcadaNoPrograma } from './doacao';
import { sobrevivenciaDoPlantio } from './posplantio';
import { pl } from './plural';

type Reg = Record<string, unknown> & { id: string; excluido?: boolean };
const ativos = <T extends { excluido?: boolean }>(rs: T[]) => rs.filter((r) => !r.excluido);
const dia = (v: unknown) => String(v ?? '').slice(0, 10);

export interface DadosPedidos {
  viveiros: Reg[];
  especies: Reg[];
  nomesPopulares: Reg[];
  municipios: Reg[];
  pessoas: Reg[];
  doacoes: Reg[];
  doacaoItens: Reg[];
  retiradas: Reg[];
  historicoProgramas: Reg[];
  plantios: Reg[];
  plantioItens: Reg[];
  monitoramentos: Reg[];
  monitoramentoItens: Reg[];
  /** fotos (só as do plantio contam) */
  fotos: Reg[];
}

/** Situação do pedido em poucas palavras (agrupa as do sistema). */
export type GrupoSituacao = 'em_analise' | 'aprovado' | 'retirado' | 'recusado' | 'vencido' | 'cancelado';
export const ROTULO_GRUPO: Record<GrupoSituacao, string> = {
  em_analise: 'Aguardando análise',
  aprovado: 'Aprovado, aguardando retirada',
  retirado: 'Retirado',
  recusado: 'Recusado',
  vencido: 'Prazo vencido',
  cancelado: 'Cancelado',
};
export function grupoSituacao(s: unknown): GrupoSituacao {
  const v = String(s ?? '');
  if (v === 'retirada') return 'retirado';
  if (['aprovada', 'aprovada_parcial', 'aguardando_retirada'].includes(v)) return 'aprovado';
  if (v === 'negada') return 'recusado';
  if (v === 'expirada') return 'vencido';
  if (v === 'cancelada' || v === 'rascunho') return 'cancelado';
  return 'em_analise';
}

export interface FiltroPedidos {
  /** AAAA-MM-DD, data do pedido (inclusive) */
  inicio?: string;
  fim?: string;
  viveiro?: string;
  situacao?: GrupoSituacao;
  especie?: string;
  municipio?: string;
  finalidade?: string;
  canal?: 'online' | 'balcao';
  /** só os pedidos deste programa (ex.: Plantando Água) */
  programaId?: string;
  /** parte do nome de quem pediu, da instituição ou do código */
  busca?: string;
}

export interface LinhaPedido {
  id: string;
  codigo: string;
  /** AAAA-MM-DD */
  data: string;
  solicitante: string;
  instituicao: string;
  tipo: 'Pessoa' | 'Instituição';
  canal: 'App' | 'Balcão';
  viveiro: string;
  municipio: string;
  finalidade: string;
  area_ha: number | null;
  situacao: GrupoSituacao;
  /** marcado no Plantando Água */
  programa: boolean;
  /** "Ipê-amarelo 20; Baru 10" (o que foi pedido) */
  especies: string;
  itens: { especie_id: string; especie: string; pedidas: number; aprovadas: number; entregues: number }[];
  pedidas: number;
  aprovadas: number;
  entregues: number;
  /** AAAA-MM-DD */
  retirada: string;
  plantio: 'comprovado' | 'sem fotos' | 'pendente' | '—';
  /** % de mudas vivas no último acompanhamento */
  sobrevivencia: number | null;
}

export interface Agrupado {
  chave: string;
  rotulo: string;
  pedidos: number;
  pedidas: number;
  /** a base de cálculo: o que foi aprovado */
  aprovadas: number;
  entregues: number;
}

export interface RelatorioPedidos {
  linhas: LinhaPedido[];
  totais: { pedidos: number; solicitantes: number; pedidas: number; aprovadas: number; entregues: number; atendimento: number | null; especies: number; municipios: number; area_ha: number };
  porSituacao: Agrupado[];
  porMes: Agrupado[];
  porEspecie: Agrupado[];
  porMunicipio: Agrupado[];
  porFinalidade: Agrupado[];
  porSolicitante: Agrupado[];
  porViveiro: Agrupado[];
  plantio: { retirados: number; comprovados: number; sem_fotos: number; pendentes: number; programa: number };
  /** opções dos filtros (só o que existe nos dados) */
  opcoes: { especies: [string, string][]; municipios: string[]; finalidades: string[]; viveiros: [string, string][] };
  resumo: string[];
}

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : null);
const num = (n: number) => n.toLocaleString('pt-BR');
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const rotuloMes = (am: string) => (/^\d{4}-\d{2}$/.test(am) ? `${MESES[Number(am.slice(5)) - 1]}/${am.slice(2, 4)}` : 'sem data');
const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); // hífen e pontuação contam como espaço

function agrupar(linhas: LinhaPedido[], chave: (l: LinhaPedido) => string, rotulo: (k: string) => string = (k) => k): Agrupado[] {
  const m = new Map<string, Agrupado>();
  for (const l of linhas) {
    const k = chave(l) || '';
    const g = m.get(k) ?? { chave: k, rotulo: rotulo(k) || 'não informado', pedidos: 0, pedidas: 0, aprovadas: 0, entregues: 0 };
    g.pedidos++;
    g.pedidas += l.pedidas;
    g.aprovadas += l.aprovadas;
    g.entregues += l.entregues;
    m.set(k, g);
  }
  return [...m.values()];
}
const maisEntregues = (a: Agrupado, b: Agrupado) => b.entregues - a.entregues || b.aprovadas - a.aprovadas || b.pedidas - a.pedidas || a.rotulo.localeCompare(b.rotulo, 'pt-BR');

export function relatorioPedidos(d: DadosPedidos, f: FiltroPedidos = {}): RelatorioPedidos {
  const nomeEspecie = new Map<string, string>();
  for (const n of ativos(d.nomesPopulares)) if (!nomeEspecie.has(String(n.especie_id))) nomeEspecie.set(String(n.especie_id), String(n.nome));
  for (const e of ativos(d.especies)) if (!nomeEspecie.has(e.id)) nomeEspecie.set(e.id, String(e.nome_cientifico ?? ''));
  const pessoas = new Map(d.pessoas.map((p) => [p.id, p]));
  const municipios = new Map(d.municipios.map((m) => [m.id, String(m.nome)]));
  const viveiros = new Map(d.viveiros.map((v) => [v.id, String(v.nome)]));
  const itensPor = new Map<string, Reg[]>();
  for (const i of ativos(d.doacaoItens)) itensPor.set(String(i.doacao_id), [...(itensPor.get(String(i.doacao_id)) ?? []), i]);
  const retiradaPor = new Map<string, Reg>();
  for (const r of ativos(d.retiradas)) retiradaPor.set(String(r.doacao_id), r);
  const comFoto = new Set(ativos(d.fotos).filter((x) => x.entidade === 'plantio').map((x) => String(x.registro_id)));
  const plantioPor = new Map<string, Reg>();
  for (const p of ativos(d.plantios)) plantioPor.set(String(p.doacao_id), p);

  const todas: LinhaPedido[] = ativos(d.doacoes)
    .filter((x) => x.situacao !== 'rascunho')
    .map((x) => {
      const p = pessoas.get(String(x.solicitante_pessoa_id));
      const itens = (itensPor.get(x.id) ?? []).map((i) => ({
        especie_id: String(i.especie_id),
        especie: nomeEspecie.get(String(i.especie_id)) ?? '',
        pedidas: Number(i.qtd_pedida ?? 0),
        aprovadas: Number(i.qtd_aprovada ?? 0),
        entregues: Number(i.qtd_entregue ?? 0),
      }))
      // da maior quantidade para a menor
      .sort((a, b) => b.pedidas - a.pedidas || a.especie.localeCompare(b.especie, 'pt-BR'));
      const situacao = grupoSituacao(x.situacao);
      const pl = plantioPor.get(x.id);
      const programa = marcadaNoPrograma(d.historicoProgramas, x.id, 'plantandoagua01');
      let sobrevivencia: number | null = null;
      if (pl) {
        const s = sobrevivenciaDoPlantio(
          d.plantioItens.filter((i) => i.plantio_id === pl.id),
          d.monitoramentos.filter((m) => m.plantio_id === pl.id),
          d.monitoramentoItens,
        );
        sobrevivencia = s.taxa ?? null;
      }
      const ret = retiradaPor.get(x.id);
      return {
        id: x.id,
        codigo: String(x.codigo ?? ''),
        data: dia(x.criado_no_aparelho_em ?? x.created),
        solicitante: String(p?.nome ?? ''),
        instituicao: String(x.instituicao || p?.instituicao || ''),
        tipo: p?.tipo === 'juridica' ? 'Instituição' : 'Pessoa',
        canal: x.canal === 'balcao' ? 'Balcão' : 'App',
        viveiro: viveiros.get(String(x.viveiro_id)) ?? '',
        municipio: municipios.get(String(x.municipio_plantio_id)) ?? String(x.local_plantio ?? '').split(' · ')[0] ?? '',
        finalidade: String(x.finalidade ?? ''),
        area_ha: x.area_ha == null || x.area_ha === '' ? null : Number(x.area_ha),
        situacao,
        programa,
        especies: itens.map((i) => `${i.especie} ${i.pedidas}`).join('; '),
        itens,
        pedidas: itens.reduce((s, i) => s + i.pedidas, 0),
        aprovadas: itens.reduce((s, i) => s + i.aprovadas, 0),
        entregues: itens.reduce((s, i) => s + i.entregues, 0),
        retirada: dia(ret?.data),
        plantio: situacao !== 'retirado' ? '—' : pl ? (comFoto.has(pl.id) ? 'comprovado' : 'sem fotos') : 'pendente',
        sobrevivencia,
        _viveiro: String(x.viveiro_id),
        _municipio: String(x.municipio_plantio_id ?? ''),
        _canal: String(x.canal ?? 'online'),
      } as LinhaPedido & { _viveiro: string; _municipio: string; _canal: string };
    });

  // opções dos filtros: tudo o que existe (antes de filtrar)
  const opcoes = {
    especies: [...new Map(todas.flatMap((l) => l.itens.map((i) => [i.especie_id, i.especie] as [string, string]))).entries()].sort((a, b) => a[1].localeCompare(b[1], 'pt-BR')),
    municipios: [...new Set(todas.map((l) => l.municipio).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    finalidades: [...new Set(todas.map((l) => l.finalidade).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    viveiros: [...viveiros.entries()].filter(([id]) => todas.some((l) => (l as unknown as { _viveiro: string })._viveiro === id)),
  };

  const busca = f.busca?.trim() ? semAcento(f.busca.trim()) : '';
  const linhas = todas
    .filter((l) => {
      const x = l as LinhaPedido & { _viveiro: string; _canal: string };
      if (f.inicio && (!l.data || l.data < f.inicio)) return false;
      if (f.fim && (!l.data || l.data > f.fim)) return false;
      if (f.viveiro && x._viveiro !== f.viveiro) return false;
      if (f.situacao && l.situacao !== f.situacao) return false;
      if (f.especie && !l.itens.some((i) => i.especie_id === f.especie)) return false;
      if (f.municipio && l.municipio !== f.municipio) return false;
      if (f.finalidade && l.finalidade !== f.finalidade) return false;
      if (f.canal && x._canal !== f.canal) return false;
      if (f.programaId && !marcadaNoPrograma(d.historicoProgramas, l.id, f.programaId)) return false;
      if (busca && !semAcento(`${l.codigo} ${l.solicitante} ${l.instituicao}`).includes(busca)) return false;
      return true;
    })
    .sort((a, b) => b.data.localeCompare(a.data) || b.codigo.localeCompare(a.codigo));

  const pedidas = linhas.reduce((s, l) => s + l.pedidas, 0);
  const aprovadas = linhas.reduce((s, l) => s + l.aprovadas, 0);
  const entregues = linhas.reduce((s, l) => s + l.entregues, 0);

  // por espécie: conta cada item (um pedido pode ter várias espécies)
  const esp = new Map<string, Agrupado>();
  for (const l of linhas)
    for (const i of l.itens) {
      const g = esp.get(i.especie_id) ?? { chave: i.especie_id, rotulo: i.especie || 'espécie sem nome', pedidos: 0, pedidas: 0, aprovadas: 0, entregues: 0 };
      g.pedidos++;
      g.pedidas += i.pedidas;
      g.aprovadas += i.aprovadas;
      g.entregues += i.entregues;
      esp.set(i.especie_id, g);
    }

  // na ordem do caminho do pedido
  const ordem = Object.keys(ROTULO_GRUPO);
  const porSituacao = agrupar(linhas, (l) => l.situacao, (k) => ROTULO_GRUPO[k as GrupoSituacao]).sort((a, b) => ordem.indexOf(a.chave) - ordem.indexOf(b.chave));
  const porMes = agrupar(linhas, (l) => l.data.slice(0, 7), rotuloMes).sort((a, b) => a.chave.localeCompare(b.chave));
  const porEspecie = [...esp.values()].sort(maisEntregues);
  const porMunicipio = agrupar(linhas, (l) => l.municipio).sort(maisEntregues);
  const porFinalidade = agrupar(linhas, (l) => l.finalidade).sort(maisEntregues);
  const porSolicitante = agrupar(linhas, (l) => [l.solicitante, l.instituicao].filter(Boolean).join(' · ')).sort(maisEntregues);
  const porViveiro = agrupar(linhas, (l) => l.viveiro).sort(maisEntregues);

  const retirados = linhas.filter((l) => l.situacao === 'retirado');
  const plantio = {
    retirados: retirados.length,
    comprovados: retirados.filter((l) => l.plantio === 'comprovado').length,
    sem_fotos: retirados.filter((l) => l.plantio === 'sem fotos' && !l.programa).length,
    pendentes: retirados.filter((l) => l.plantio === 'pendente' && !l.programa).length,
    programa: retirados.filter((l) => l.programa).length,
  };
  const totais = {
    pedidos: linhas.length,
    solicitantes: new Set(linhas.map((l) => semAcento(l.solicitante))).size,
    pedidas,
    aprovadas,
    entregues,
    // a base é o aprovado: quanto do aprovado já foi entregue
    atendimento: pct(entregues, aprovadas),
    especies: esp.size,
    municipios: new Set(linhas.map((l) => l.municipio).filter(Boolean)).size,
    area_ha: Math.round(linhas.reduce((s, l) => s + (l.area_ha ?? 0), 0) * 100) / 100,
  };

  // resumo rápido, em frases curtas
  const resumo: string[] = [];
  if (!linhas.length) resumo.push('Nenhum pedido com estes filtros.');
  else {
    resumo.push(`${num(totais.pedidos)} ${pl(totais.pedidos, 'pedido')} de ${num(totais.solicitantes)} ${pl(totais.solicitantes, 'solicitante')}: ${num(aprovadas)} mudas aprovadas (de ${num(pedidas)} pedidas) e ${num(entregues)} entregues${totais.atendimento != null ? ` (${num(totais.atendimento)}% do aprovado)` : ''}.`);
    const topE = porEspecie.find((e) => e.entregues > 0) ?? porEspecie[0];
    if (topE) resumo.push(`Espécie mais ${topE.entregues > 0 ? `entregue: ${topE.rotulo} (${num(topE.entregues)} mudas)` : topE.aprovadas > 0 ? `aprovada: ${topE.rotulo} (${num(topE.aprovadas)} mudas)` : `pedida: ${topE.rotulo} (${num(topE.pedidas)} mudas, nenhuma aprovada ainda)`}, de ${num(totais.especies)} ${pl(totais.especies, 'espécie')} no total.`);
    const topM = porMunicipio.find((m) => m.chave);
    if (topM) resumo.push(`Município com mais mudas: ${topM.rotulo} (${num(topM.entregues || topM.aprovadas)} ${topM.entregues ? 'entregues' : 'aprovadas'}), de ${num(totais.municipios)} ${pl(totais.municipios, 'município')}.`);
    const topMes = [...porMes].sort((a, b) => b.pedidos - a.pedidos)[0];
    if (topMes && porMes.length > 1) resumo.push(`Mês com mais pedidos: ${topMes.rotulo} (${num(topMes.pedidos)}).`);
    const topS = porSolicitante.find((s) => s.entregues > 0);
    if (topS) resumo.push(`Quem mais recebeu: ${topS.rotulo} (${num(topS.entregues)} mudas em ${num(topS.pedidos)} ${pl(topS.pedidos, 'pedido')}).`);
    const espera = porSituacao.find((s) => s.chave === 'em_analise')?.pedidos ?? 0;
    const aguardando = porSituacao.find((s) => s.chave === 'aprovado')?.pedidos ?? 0;
    if (espera || aguardando) resumo.push(`Para fazer: ${num(espera)} ${pl(espera, 'pedido')} aguardando análise e ${num(aguardando)} ${pl(aguardando, 'aprovado')} aguardando a retirada.`);
    if (plantio.retirados) resumo.push(`Plantio: ${num(plantio.comprovados)} de ${num(plantio.retirados)} ${pl(plantio.retirados, 'pedido')} ${pl(plantio.retirados, 'retirado')} com plantio comprovado por fotos; ${num(plantio.pendentes + plantio.sem_fotos)} ainda sem comprovar${plantio.programa ? ` (${num(plantio.programa)} do Plantando Água não precisam)` : ''}.`);
    const recusados = porSituacao.find((s) => s.chave === 'recusado')?.pedidos ?? 0;
    const vencidos = porSituacao.find((s) => s.chave === 'vencido')?.pedidos ?? 0;
    if (recusados || vencidos) resumo.push(`${num(recusados)} ${pl(recusados, 'pedido')} ${pl(recusados, 'recusado')} e ${num(vencidos)} com o prazo de retirada vencido.`);
    if (totais.area_ha > 0) resumo.push(`Área informada para plantio: ${totais.area_ha.toLocaleString('pt-BR')} ha.`);
  }

  return { linhas, totais, porSituacao, porMes, porEspecie, porMunicipio, porFinalidade, porSolicitante, porViveiro, plantio, opcoes, resumo };
}

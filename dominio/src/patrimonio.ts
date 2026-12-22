/**
 * Patrimônio do almoxarifado (bens com plaqueta): empréstimo com termo de
 * comodato, ocorrências (quebrou, defeito, perdido, furtado), o bloqueio de
 * quem tem pendência e os três relatórios.
 *
 * Regra do bloqueio: quem está com um bem atrasado, quebrado sem devolver, ou
 * perdido/furtado sem a liberação do almoxarifado não leva mais nada, nem
 * material de consumo. Só o EPI continua saindo.
 */
import type { CartaoRel, FiltrosAlmox, RelatorioAlmox, TabelaRel } from './almox';
import { normalizarBusca } from './especies/nomes';

type Reg = Record<string, unknown> & { id: string };

export const ESTADOS_BEM = ['bom', 'defeito', 'quebrado', 'faltando'] as const;
export const ROTULO_ESTADO_BEM: Record<string, string> = { bom: 'Bom', defeito: 'Com defeito', quebrado: 'Quebrado', faltando: 'Faltando peça', perdido: 'Perdido', furtado: 'Furtado ou roubado' };

export const SITUACOES_BEM = ['disponivel', 'emprestado', 'manutencao', 'perdido', 'furtado', 'baixado'] as const;
export const ROTULO_SITUACAO_BEM: Record<string, string> = { disponivel: 'No almoxarifado', emprestado: 'Emprestado', manutencao: 'Em conserto', perdido: 'Perdido', furtado: 'Furtado', baixado: 'Baixado' };

export const TIPOS_OCORRENCIA = ['quebrou', 'defeito', 'perdido', 'furtado'] as const;
export type TipoOcorrencia = (typeof TIPOS_OCORRENCIA)[number];
export const ROTULO_OCORRENCIA: Record<string, string> = { quebrou: 'Quebrou', defeito: 'Com defeito', perdido: 'Perdido', furtado: 'Furtado ou roubado' };

export const TIPOS_EVENTO_BEM = ['entrada', 'emprestimo', 'devolucao', 'prorrogacao', 'local', 'manutencao', 'conserto', 'ocorrencia', 'liberacao', 'achado', 'edicao', 'baixa'] as const;
export const ROTULO_EVENTO_BEM: Record<string, string> = {
  entrada: 'Cadastro',
  emprestimo: 'Empréstimo',
  devolucao: 'Devolução',
  prorrogacao: 'Prazo novo',
  local: 'Mudou de lugar',
  manutencao: 'Foi para conserto',
  conserto: 'Voltou do conserto',
  ocorrencia: 'Problema',
  liberacao: 'Liberação',
  achado: 'Foi achado',
  edicao: 'Dados corrigidos',
  baixa: 'Baixa',
};

/** Perda (perdido, furtado): só o almoxarifado libera a pessoa. */
export const ehPerda = (tipo: unknown) => tipo === 'perdido' || tipo === 'furtado';

/** Só os números da plaqueta, como estão nela ("Pat. 004.512" → "004512"). */
export const numeroPatrimonio = (v: unknown) => String(v ?? '').replace(/\D/g, '').slice(0, 20);
/** Para comparar: 004512 e 4512 são a mesma plaqueta. */
export const chavePatrimonio = (v: unknown) => numeroPatrimonio(v).replace(/^0+(?=\d)/, '');

/** O dia de hoje no Tocantins (UTC−3, sem horário de verão), AAAA-MM-DD. */
export const diaNoTocantins = (agora = Date.now()) => new Date(agora - 3 * 3600_000).toISOString().slice(0, 10);

const dia = (v: unknown) => String(v ?? '').slice(0, 10);
export const diaBR = (v: unknown) => dia(v).split('-').reverse().join('/');
const diasEntre = (de: string, ate: string) => Math.max(0, Math.round((Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / 86_400_000));
export const contarDias = (n: number) => (n === 0 ? 'hoje' : n === 1 ? 'há 1 dia' : `há ${n} dias`);

export interface BemEmprestado {
  bem_id: string;
  patrimonio: string;
  nome: string;
  descricao?: string;
  estado: string;
  /** foto do dia da entrega (pequena, em data URL: aparece no termo mesmo sem internet) */
  foto?: string;
  devolvido_em?: string;
  estado_devolucao?: string;
  observacao?: string;
  foto_devolucao?: string;
  recebido_por_nome?: string;
}

export function bensDoEmprestimo(e: Record<string, unknown>): BemEmprestado[] {
  return (Array.isArray(e.bens) ? (e.bens as Record<string, unknown>[]) : []).map((b) => ({ ...b, bem_id: String(b.bem_id ?? ''), patrimonio: String(b.patrimonio ?? ''), nome: String(b.nome ?? ''), estado: String(b.estado ?? 'bom') }));
}

export interface PendenciaBem {
  tipo: 'atrasado' | 'quebrado' | 'perdido';
  usuario_id: string;
  usuario_nome: string;
  bem_id: string;
  patrimonio: string;
  nome: string;
  foto?: string;
  emprestimo_id: string;
  emprestimo_codigo: string;
  ocorrencia_id?: string;
  ocorrencia_codigo?: string;
  /** desde quando (AAAA-MM-DD) e há quantos dias */
  desde: string;
  dias: number;
  texto: string;
}

export const ROTULO_PENDENCIA: Record<PendenciaBem['tipo'], string> = { atrasado: 'Atrasado', quebrado: 'Quebrado sem devolver', perdido: 'Perdido ou furtado' };

/** Tudo o que está pendente hoje, o mais antigo primeiro. */
export function pendenciasDeBens(emprestimos: Reg[], ocorrencias: Reg[], hoje: string): PendenciaBem[] {
  const out: PendenciaBem[] = [];
  const abertas = ocorrencias.filter((o) => !o.excluido && o.situacao !== 'resolvida');
  const porId = new Map(emprestimos.map((e) => [e.id, e]));
  for (const o of abertas) {
    if (!ehPerda(o.tipo) || !o.usuario_id) continue;
    const e = porId.get(String(o.emprestimo_id ?? ''));
    const desde = dia(o.criado_no_aparelho_em ?? o.registrado_em);
    out.push({
      tipo: 'perdido',
      usuario_id: String(o.usuario_id),
      usuario_nome: String(o.usuario_nome ?? ''),
      bem_id: String(o.bem_id ?? ''),
      patrimonio: String(o.patrimonio ?? ''),
      nome: String(o.bem_nome ?? ''),
      foto: e && bensDoEmprestimo(e).find((b) => b.bem_id === o.bem_id)?.foto,
      emprestimo_id: String(o.emprestimo_id ?? ''),
      emprestimo_codigo: String(e?.codigo ?? ''),
      ocorrencia_id: o.id,
      ocorrencia_codigo: String(o.codigo ?? ''),
      desde,
      dias: diasEntre(desde, hoje),
      texto: `${String(o.bem_nome ?? '')} (Pat. ${String(o.patrimonio ?? '')}): ${o.tipo === 'furtado' ? 'furto ou roubo' : 'perda'} sem a liberação do almoxarifado.`,
    });
  }
  for (const e of emprestimos) {
    if (e.excluido || e.situacao !== 'ativo') continue;
    for (const b of bensDoEmprestimo(e)) {
      if (b.devolvido_em) continue;
      const dele = abertas.filter((o) => o.bem_id === b.bem_id && o.emprestimo_id === e.id);
      if (dele.some((o) => ehPerda(o.tipo))) continue;
      const base = { usuario_id: String(e.comodatario_usuario_id ?? ''), usuario_nome: String(e.comodatario_nome ?? ''), bem_id: b.bem_id, patrimonio: b.patrimonio, nome: b.nome, foto: b.foto, emprestimo_id: e.id, emprestimo_codigo: String(e.codigo ?? '') };
      const oc = dele[0];
      const prazo = dia(e.devolver_ate);
      if (oc) {
        const desde = dia(oc.criado_no_aparelho_em ?? oc.registrado_em);
        out.push({ ...base, tipo: 'quebrado', ocorrencia_id: oc.id, ocorrencia_codigo: String(oc.codigo ?? ''), desde, dias: diasEntre(desde, hoje), texto: `${b.nome} (Pat. ${b.patrimonio}): ${oc.tipo === 'defeito' ? 'com defeito' : 'quebrado'} e ainda não devolvido.` });
      } else if (prazo && prazo < hoje) {
        out.push({ ...base, tipo: 'atrasado', desde: prazo, dias: diasEntre(prazo, hoje), texto: `${b.nome} (Pat. ${b.patrimonio}): era para devolver até ${diaBR(prazo)}.` });
      }
    }
  }
  return out.sort((a, b) => a.desde.localeCompare(b.desde));
}

const nomePessoa = (v: unknown) => normalizarBusca(String(v ?? '')).trim();

/** Pendências de uma pessoa: pela conta e, quando só há o nome escrito (saída sem pedido), pelo nome igual. */
export function pendenciasDaPessoa(pendencias: PendenciaBem[], quem: { id?: string; nome?: string }): PendenciaBem[] {
  const n = nomePessoa(quem.nome);
  return pendencias.filter((p) => (quem.id && p.usuario_id === quem.id) || (!!n && nomePessoa(p.usuario_nome) === n));
}

/** Frase do bloqueio (vazio = pode sair). */
export function mensagemBloqueio(pendencias: PendenciaBem[]): string {
  if (!pendencias.length) return '';
  return `Saída bloqueada para ${pendencias[0].usuario_nome || 'esta pessoa'}. ${pendencias.map((p) => p.texto).join(' ')}`;
}

// ---------------------------------------------------------------------------
// planilha oficial de patrimônio

export interface LinhaPatrimonio {
  patrimonio: string;
  nome: string;
  local: string;
  estado: string;
}

/** Lê a lista oficial: acha as colunas pelo cabeçalho (nas primeiras linhas, porque costuma haver título em cima). */
export function lerListaPatrimonio(linhas: unknown[][]): { bens: LinhaPatrimonio[]; semNumero: number; repetidos: number; erro?: string } {
  const texto = (v: unknown) => String(v ?? '').replace(/\s+/g, ' ').trim();
  const RE_NUM = /patrimonio|plaqueta|tombamento|tombo/;
  const RE_NOME = /^(descricao|nome|bem|bens|material|item|especificacao|denominacao)/;
  let k = -1;
  for (let i = 0; i < Math.min(linhas.length, 25); i++) {
    const c = linhas[i].map((x) => normalizarBusca(texto(x)));
    if (c.some((x) => RE_NUM.test(x)) && c.some((x) => RE_NOME.test(x))) {
      k = i;
      break;
    }
  }
  if (k < 0) return { bens: [], semNumero: 0, repetidos: 0, erro: 'Não achei as colunas. A planilha precisa de uma coluna com o número do patrimônio e outra com a descrição.' };
  const cab = linhas[k].map((x) => normalizarBusca(texto(x)));
  // "Item" costuma ser só a contagem das linhas: vale como nome quando não há coluna melhor
  const nomes = cab.map((x, i) => ({ x, i })).filter(({ x }) => RE_NOME.test(x) && !RE_NUM.test(x));
  const iNome = (nomes.find(({ x }) => !/^item/.test(x)) ?? nomes[0])?.i ?? -1;
  const iNum = cab.findIndex((x, i) => RE_NUM.test(x) && i !== iNome);
  if (iNome < 0 || iNum < 0) return { bens: [], semNumero: 0, repetidos: 0, erro: 'Não achei as colunas. A planilha precisa de uma coluna com o número do patrimônio e outra com a descrição.' };
  const iLocal = cab.findIndex((x) => /^(local|setor|lotacao|localizacao|sala)/.test(x));
  const iEstado = cab.findIndex((x) => /^(estado|conservacao)/.test(x));
  const bens: LinhaPatrimonio[] = [];
  const vistos = new Set<string>();
  let semNumero = 0;
  let repetidos = 0;
  for (const l of linhas.slice(k + 1)) {
    const nome = texto(l[iNome]);
    if (!nome) continue;
    const patrimonio = numeroPatrimonio(l[iNum]);
    if (!patrimonio) {
      semNumero++;
      continue;
    }
    const chave = chavePatrimonio(patrimonio);
    if (vistos.has(chave)) {
      repetidos++;
      continue;
    }
    vistos.add(chave);
    const e = normalizarBusca(texto(l[iEstado]));
    bens.push({ patrimonio, nome: nome.slice(0, 160), local: texto(l[iLocal]).slice(0, 120), estado: /quebrad|inservivel|irrecuperavel/.test(e) ? 'quebrado' : /defeito|ruim|pessimo|antieconomico/.test(e) ? 'defeito' : 'bom' });
  }
  return { bens, semNumero, repetidos };
}

// ---------------------------------------------------------------------------
// relatórios

export interface DadosPatrimonio {
  bens: Reg[];
  emprestimos: Reg[];
  ocorrencias: Reg[];
  /** AAAA-MM-DD */
  hoje: string;
}

const contarPor = <T>(lista: T[], chave: (x: T) => string): [string, number][] => {
  const m = new Map<string, number>();
  for (const x of lista) m.set(chave(x), (m.get(chave(x)) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};
const grafico = (titulo: string, serie: string, pares: [string, number][]) => ({ titulo, series: [serie], itens: pares.slice(0, 12).map(([rotulo, n]) => ({ rotulo, valores: [n] })) });
const pl = (n: number, um: string, varios: string) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;
const cartao = (rotulo: string, n: number, detalhe: string, destaque = false): CartaoRel => ({ rotulo, valor: n.toLocaleString('pt-BR'), detalhe, destaque });

export function relatorioPatrimonio(chave: 'patrimonio' | 'emprestimos' | 'ocorrencias', d: DadosPatrimonio, f: FiltrosAlmox = {}): RelatorioAlmox {
  const busca = normalizarBusca(f.busca ?? '');
  const bate = (...partes: unknown[]) => !busca || normalizarBusca(partes.map((p) => String(p ?? '')).join(' ')).includes(busca);
  const noPeriodo = (x: string) => (!f.de || x >= f.de) && (!f.ate || x <= f.ate);
  const bens = d.bens.filter((b) => !b.excluido && bate(b.patrimonio, b.nome, b.local, b.responsavel_nome) && (!f.categoria || b.categoria === f.categoria));
  const doFiltro = new Set(bens.map((b) => b.id));
  const categoriaDe = new Map(d.bens.map((b) => [b.id, b.categoria]));
  const catOk = (id: string) => !f.categoria || categoriaDe.get(id) === f.categoria;
  const hoje = d.hoje;
  const pend = pendenciasDeBens(d.emprestimos, d.ocorrencias, hoje);

  if (chave === 'patrimonio') {
    const ativos = bens.filter((b) => b.situacao !== 'baixado');
    const emprestados = ativos.filter((b) => b.situacao === 'emprestado');
    const onde = (b: Reg) => String(b.local ?? '') || 'Sem local';
    const linhas = [...bens].sort((a, b) => onde(a).localeCompare(onde(b)) || String(a.nome).localeCompare(String(b.nome)));
    const porLocal = contarPor(ativos, onde);
    const porPessoa = contarPor(emprestados, (b) => String(b.responsavel_nome ?? '') || 'Sem responsável');
    const sit = (s: string) => ativos.filter((b) => b.situacao === s).length;
    const sumidos = sit('perdido') + sit('furtado');
    const tabelas: TabelaRel[] = [
      {
        titulo: 'Bens',
        colunas: [
          { titulo: 'Patrimônio', largura: 26 },
          { titulo: 'Bem', largura: 80 },
          { titulo: 'Onde está', largura: 60 },
          { titulo: 'Com quem', largura: 50 },
          { titulo: 'Situação', largura: 30 },
          { titulo: 'Estado', largura: 24 },
        ],
        linhas: linhas.map((b) => [String(b.patrimonio), String(b.nome), onde(b), String(b.responsavel_nome ?? '') || 'Almoxarifado', ROTULO_SITUACAO_BEM[String(b.situacao)] ?? '', ROTULO_ESTADO_BEM[String(b.estado)] ?? '']),
        total: ['Total', pl(linhas.length, 'bem', 'bens'), '', '', '', ''],
        vazio: 'Nenhum bem com estes filtros.',
      },
      {
        titulo: 'Por responsável',
        colunas: [{ titulo: 'Pessoa', largura: 120 }, { titulo: 'Bens', direita: true, largura: 30 }],
        linhas: porPessoa,
        total: ['Total', emprestados.length],
        vazio: 'Nenhum bem emprestado.',
      },
    ];
    return {
      chave,
      titulo: 'Patrimônio',
      descricao: 'Onde está cada bem com plaqueta e com quem.',
      usaPeriodo: false,
      cartoes: [cartao('Bens', ativos.length, 'sem os baixados', true), cartao('No almoxarifado', sit('disponivel'), 'podem ser emprestados'), cartao('Emprestados', emprestados.length, pl(porPessoa.length, 'pessoa', 'pessoas')), cartao('Em conserto', sit('manutencao'), ''), cartao('Perdidos ou furtados', sumidos, '')],
      graficos: [grafico('Bens por local', 'Bens', porLocal), grafico('Bens por responsável', 'Bens', porPessoa)],
      tabelas,
      resumo: [
        `São ${pl(ativos.length, 'bem', 'bens')}: ${sit('disponivel')} no almoxarifado, ${emprestados.length} com pessoas e ${sit('manutencao')} em conserto.`,
        ...(porLocal[0] ? [`Lugar com mais bens: ${porLocal[0][0]} (${porLocal[0][1]}).`] : []),
        ...(sumidos ? [`${pl(sumidos, 'bem está perdido ou furtado', 'bens estão perdidos ou furtados')}.`] : []),
      ],
    };
  }

  if (chave === 'emprestimos') {
    const linhasBens = d.emprestimos
      .filter((e) => !e.excluido && noPeriodo(dia(e.entregue_em)))
      .flatMap((e) => bensDoEmprestimo(e).map((b) => ({ e, b })))
      .filter(({ e, b }) => bate(e.codigo, e.comodatario_nome, e.local_uso, b.nome, b.patrimonio) && catOk(b.bem_id))
      .sort((x, y) => String(y.e.entregue_em).localeCompare(String(x.e.entregue_em)));
    const pendF = pend.filter((p) => bate(p.emprestimo_codigo, p.usuario_nome, p.nome, p.patrimonio) && catOk(p.bem_id));
    const fora = linhasBens.filter(({ b }) => !b.devolvido_em);
    const pessoas = new Set(pendF.map((p) => p.usuario_id));
    const liberacoes = d.emprestimos.filter((e) => !e.excluido && e.liberacao_motivo && noPeriodo(dia(e.entregue_em)) && bate(e.codigo, e.comodatario_nome));
    const sitDe = ({ e, b }: (typeof linhasBens)[number]) => (b.devolvido_em ? `Devolvido ${diaBR(b.devolvido_em)}` : ROTULO_PENDENCIA[pend.find((p) => p.emprestimo_id === e.id && p.bem_id === b.bem_id)?.tipo as 'atrasado'] ?? 'No prazo');
    return {
      chave,
      titulo: 'Empréstimos e pendências',
      descricao: 'Os empréstimos do período e o que está pendente hoje.',
      usaPeriodo: true,
      cartoes: [cartao('Bens emprestados', linhasBens.length, 'no período', true), cartao('Ainda fora', fora.length, ''), cartao('Atrasados', pendF.filter((p) => p.tipo === 'atrasado').length, 'hoje'), cartao('Quebrados sem devolver', pendF.filter((p) => p.tipo === 'quebrado').length, 'hoje'), cartao('Pessoas bloqueadas', pessoas.size, 'hoje')],
      graficos: [
        grafico('Bens emprestados por pessoa', 'Bens', contarPor(linhasBens, ({ e }) => String(e.comodatario_nome ?? ''))),
        grafico('Bens mais emprestados', 'Vezes', contarPor(linhasBens, ({ b }) => `${b.nome} (${b.patrimonio})`)),
      ],
      tabelas: [
        {
          titulo: 'Pendências de hoje',
          colunas: [
            { titulo: 'Pessoa', largura: 56 },
            { titulo: 'Bem', largura: 80 },
            { titulo: 'Patrimônio', largura: 26 },
            { titulo: 'Pendência', largura: 44 },
            { titulo: 'Desde', largura: 24 },
            { titulo: 'Dias', direita: true, largura: 16 },
          ],
          linhas: pendF.map((p) => [p.usuario_nome, p.nome, p.patrimonio, ROTULO_PENDENCIA[p.tipo], diaBR(p.desde), p.dias]),
          total: ['Total', pl(pendF.length, 'pendência', 'pendências'), '', '', '', ''],
          vazio: 'Nenhuma pendência hoje.',
        },
        {
          titulo: 'Empréstimos',
          colunas: [
            { titulo: 'Termo', largura: 32 },
            { titulo: 'Pessoa', largura: 50 },
            { titulo: 'Bem', largura: 70 },
            { titulo: 'Patrimônio', largura: 26 },
            { titulo: 'Entrega', largura: 24 },
            { titulo: 'Devolver até', largura: 26 },
            { titulo: 'Situação', largura: 42 },
          ],
          linhas: linhasBens.map((x) => [String(x.e.codigo ?? ''), String(x.e.comodatario_nome ?? ''), x.b.nome, x.b.patrimonio, diaBR(x.e.entregue_em), diaBR(x.e.devolver_ate), sitDe(x)]),
          total: ['Total', '', pl(linhasBens.length, 'bem', 'bens'), '', '', '', ''],
          vazio: 'Nenhum empréstimo no período.',
        },
        {
          titulo: 'Liberações do administrador',
          colunas: [{ titulo: 'Termo', largura: 32 }, { titulo: 'Pessoa', largura: 56 }, { titulo: 'Liberou', largura: 56 }, { titulo: 'Motivo', largura: 110 }],
          linhas: liberacoes.map((e) => [String(e.codigo ?? ''), String(e.comodatario_nome ?? ''), String(e.liberado_por_nome ?? ''), String(e.liberacao_motivo)]),
          total: ['Total', liberacoes.length, '', ''],
          vazio: 'Nenhuma liberação no período.',
        },
      ],
      resumo: [
        `${pl(linhasBens.length, 'bem emprestado', 'bens emprestados')} no período; ${fora.length} ainda fora.`,
        pendF.length ? `${pl(pendF.length, 'pendência', 'pendências')} hoje, de ${pl(pessoas.size, 'pessoa', 'pessoas')}. A mais antiga: ${pendF[0].usuario_nome}, ${contarDias(pendF[0].dias)}.` : 'Nenhuma pendência hoje.',
      ],
    };
  }

  const oc = d.ocorrencias
    .filter((o) => !o.excluido && noPeriodo(dia(o.criado_no_aparelho_em)) && bate(o.codigo, o.usuario_nome, o.bem_nome, o.patrimonio) && (!f.categoria || doFiltro.has(String(o.bem_id))))
    .sort((a, b) => String(b.criado_no_aparelho_em).localeCompare(String(a.criado_no_aparelho_em)));
  const n = (...t: string[]) => oc.filter((o) => t.includes(String(o.tipo))).length;
  const abertas = oc.filter((o) => o.situacao !== 'resolvida').length;
  const porBem = contarPor(oc, (o) => `${String(o.bem_nome)} (${String(o.patrimonio)})`);
  return {
    chave,
    titulo: 'Ocorrências',
    descricao: 'O que quebrou, deu defeito, sumiu ou foi furtado.',
    usaPeriodo: true,
    cartoes: [cartao('Ocorrências', oc.length, 'no período', true), cartao('Quebrou ou defeito', n('quebrou', 'defeito'), ''), cartao('Perdidos', n('perdido'), ''), cartao('Furtos ou roubos', n('furtado'), ''), cartao('Em aberto', abertas, '')],
    graficos: [grafico('Por tipo', 'Ocorrências', contarPor(oc, (o) => ROTULO_OCORRENCIA[String(o.tipo)] ?? '')), grafico('Bens com mais ocorrências', 'Ocorrências', porBem)],
    tabelas: [
      {
        titulo: 'Ocorrências',
        colunas: [
          { titulo: 'Código', largura: 32 },
          { titulo: 'Data', largura: 24 },
          { titulo: 'Tipo', largura: 34 },
          { titulo: 'Bem', largura: 64 },
          { titulo: 'Patrimônio', largura: 26 },
          { titulo: 'Com quem estava', largura: 50 },
          { titulo: 'Situação', largura: 28 },
        ],
        linhas: oc.map((o) => [String(o.codigo ?? ''), diaBR(o.criado_no_aparelho_em), ROTULO_OCORRENCIA[String(o.tipo)] ?? '', String(o.bem_nome ?? ''), String(o.patrimonio ?? ''), String(o.usuario_nome ?? '') || 'Almoxarifado', o.situacao === 'resolvida' ? 'Resolvida' : 'Em aberto']),
        total: ['Total', '', '', pl(oc.length, 'ocorrência', 'ocorrências'), '', '', ''],
        vazio: 'Nenhuma ocorrência no período.',
      },
    ],
    resumo: oc.length ? [`${pl(oc.length, 'ocorrência', 'ocorrências')} no período; ${abertas} em aberto.`, ...(porBem[0] && porBem[0][1] > 1 ? [`O bem com mais problemas: ${porBem[0][0]}, ${porBem[0][1]} vezes.`] : [])] : ['Nenhuma ocorrência no período.'],
  };
}

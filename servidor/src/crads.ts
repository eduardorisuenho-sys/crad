/**
 * Lógica do servidor que roda dentro do PocketBase (pb_hooks).
 *
 * Este arquivo é empacotado junto com o domínio em pb_hooks/lib/crads.js.
 * Só usa a API JS do PocketBase ($app, Record…); nada de Node.
 */
import {
  COLECOES,
  saldoMudas,
  saldoSementes,
  numBR,
  bloqueioSaida,
  mensagemSemComprovacao,
  retiradasSemComprovacao,
  TIPOS_COM_ANO,
  colecao,
  disponivelPorLote,
  estoqueDosViveiros,
  bloqueioQuantidade,
  bloqueioMaterial,
  quantidadesDoEnvio,
  descreverMaterial,
  type LoteEstoque,
  podeSair,
  type TipoTransferencia,
  emailRetirada,
  emailTeste,
  emailValido,
  marcadaNoPrograma,
  PROGRAMA_SEM_COMPROVACAO,
  type AssinaturaEmail,
  lotesParaLiberar,
  bloqueiosPedido,
  parametro,
  planejarReservas,
  matrizDe,
  APAGA_JUNTO,
  COLECOES_LIXEIRA,
  dependentesAtivos,
  mensagemDependentes,
  referenciasPara,
  rotuloRegistro,
  temPermissao,
  situacaoAposAnalise,
  SITUACOES_APROVADAS,
  SITUACOES_EM_ANALISE,
  existeColecao,
  fichaPublica,
  montarCatalogo,
  dataDaFoto,
  REGRAS_CATALOGO,
  resumoCatalogo,
  montarTransparencia,
  montarRastreio,
  formatarCodigo,
  montarRecebimento,
  nomesCampos,
  podeEscrever,
  podeLer,
  escreveComoSolicitante,
  proximoCodigoLoteMudas,
  proximoCodigoEstoqueInicial,
  resolverOperacao,
  viveirosVisiveis,
  type Colecao,
  type ContextoUsuario,
  type DadosCatalogo,
  type FaixaCodigo,
  type Operacao,
  type Perfil,
  type PortaServidor,
  type Registro,
  type ResultadoOperacao,
  notificacaoPara,
  loteDaColeta,
  itensDoPedido,
  faltasNaEntrega,
  saldosAlmox,
  quantidadeAlmox,
  CATEGORIAS_ALMOX,
  type PerfilAlmox,
  bensDoEmprestimo,
  cpfValido,
  diaBR,
  diaNoTocantins,
  ehPerda,
  ESTADOS_BEM,
  mensagemBloqueio,
  numeroPatrimonio,
  pendenciasDaPessoa,
  pendenciasDeBens,
  ROTULO_ESTADO_BEM,
  ROTULO_OCORRENCIA,
  ROTULO_SITUACAO_BEM,
} from '../../dominio/src/index';

/* eslint-disable @typescript-eslint/no-explicit-any */
declare const $app: any;
declare const $security: any;
declare const Record: any;
declare const $http: any;
declare const $os: any;
declare const MailerMessage: any;

type App = any;
type RecordPB = any;

const ALFABETO_ID = 'abcdefghijklmnopqrstuvwxyz0123456789';
const CONTROLE = ['versao', 'seq', 'excluido', 'criado_por', 'atualizado_por', 'dispositivo_id', 'criado_no_aparelho_em'];
const ID_CONTADOR = 'contadorglobal1';
const LIMITE_RECEBIMENTO = 500;

const novoId = (): string => $security.randomStringWithAlphabet(15, ALFABETO_ID);

// ---------------------------------------------------------------------------
// leitura e gravação de registros

function buscar(app: App, col: string, id: string): RecordPB | null {
  try {
    return app.findRecordById(col, id);
  } catch {
    return null;
  }
}

/** Converte um Record do PocketBase em objeto simples, só com os campos do esquema. */
export function paraObjeto(col: Colecao, rec: RecordPB): Registro {
  const bruto = JSON.parse(JSON.stringify(rec));
  const o: Registro = { id: bruto.id, versao: bruto.versao ?? 0 };
  for (const k of [...nomesCampos(col), ...CONTROLE, 'created', 'updated']) if (k in bruto) o[k] = bruto[k];
  return o;
}

function proximoSeq(app: App): number {
  let rec = buscar(app, 'sync_contador', ID_CONTADOR);
  if (!rec) {
    rec = new Record(app.findCollectionByNameOrId('sync_contador'));
    rec.set('id', ID_CONTADOR);
    rec.set('valor', 0);
  }
  const valor = (rec.getInt('valor') as number) + 1;
  rec.set('valor', valor);
  app.save(rec);
  return valor;
}

function gravar(app: App, col: Colecao, reg: Registro): RecordPB {
  let rec = buscar(app, col.nome, reg.id);
  if (!rec) {
    rec = new Record(app.findCollectionByNameOrId(col.nome));
    rec.set('id', reg.id);
  }
  const arquivos = new Set(col.campos.filter((c) => c.tipo === 'arquivo').map((c) => c.nome));
  for (const k of [...nomesCampos(col), ...CONTROLE]) {
    if (k === 'seq' || arquivos.has(k) || !(k in reg)) continue;
    const v = reg[k];
    rec.set(k, v === undefined ? null : v);
  }
  rec.set('seq', proximoSeq(app));
  app.save(rec);
  return rec;
}

function auditar(
  app: App,
  dados: {
    colecao: string;
    registro_id: string;
    acao: string;
    antes: unknown;
    depois: unknown;
    usuario_id: string;
    dispositivo_id?: string;
    data_aparelho?: string;
  },
) {
  const rec = new Record(app.findCollectionByNameOrId('auditoria'));
  rec.set('id', novoId());
  for (const [k, v] of Object.entries(dados)) rec.set(k, v ?? null);
  app.save(rec);
}

// ---------------------------------------------------------------------------
// usuário

export function contextoDe(app: App, auth: RecordPB): ContextoUsuario {
  const perfisPorViveiro: Record<string, Perfil[]> = {};
  const vinculos = app.findRecordsByFilter('usuario_viveiro', 'usuario_id = {:u} && excluido = false', '', 0, 0, { u: auth.id });
  for (const v of vinculos) {
    const viv = v.getString('viveiro_id');
    (perfisPorViveiro[viv] ??= []).push(v.getString('perfil') as Perfil);
  }
  return {
    id: auth.id,
    gestorGeral: !!auth.getBool('gestor_geral'),
    solicitante: !!auth.getBool('solicitante'),
    almox: perfilAlmoxDe(auth.getString('almox')),
    almoxAutoriza: !!auth.getBool('almox_autoriza'),
    perfisPorViveiro,
    permissoes: matrizDe(todos(app, 'parametro')),
  };
}

// ---------------------------------------------------------------------------
// códigos

function reservarNumeros(app: App, tipo: string, ano: number, quantidade: number): { inicio: number; fim: number } {
  let seq: RecordPB;
  try {
    seq = app.findFirstRecordByFilter('sequencia_codigo', 'tipo = {:t} && ano = {:a}', { t: tipo, a: ano });
  } catch {
    seq = new Record(app.findCollectionByNameOrId('sequencia_codigo'));
    seq.set('id', novoId());
    seq.set('tipo', tipo);
    seq.set('ano', ano);
    seq.set('proximo', 1);
  }
  const inicio = seq.getInt('proximo') as number;
  seq.set('proximo', inicio + quantidade);
  app.save(seq);
  return { inicio, fim: inicio + quantidade - 1 };
}

function anoDe(reg: Registro): number {
  const s = String(reg.criado_no_aparelho_em ?? '');
  const ano = Number(s.slice(0, 4));
  return ano > 2000 ? ano : new Date().getFullYear();
}

function porta(app: App, dispositivoId: string): PortaServidor {
  return {
    codigoEmUso(col, codigo, excetoId) {
      try {
        app.findFirstRecordByFilter(col, 'codigo = {:c} && id != {:i}', {
          c: codigo,
          i: excetoId,
        });
        return true;
      } catch {
        return false;
      }
    },
    novoCodigo(col, reg) {
      if (col.prefixoCodigo === 'LM' && reg.origem === 'estoque_inicial') {
        const ano = anoDe(reg);
        const existentes = app.findRecordsByFilter('lote_mudas', 'codigo ~ {:p}', '', 0, 0, { p: `LM-${ano}-I-` });
        return proximoCodigoEstoqueInicial(
          ano,
          existentes.map((r: RecordPB) => r.getString('codigo')),
        );
      }
      if (col.prefixoCodigo === 'LM') {
        const ls = buscar(app, 'lote_sementes', String(reg.lote_sementes_id));
        if (!ls) throw new Error('lote de sementes do lote de mudas não encontrado');
        const codLS = ls.getString('codigo');
        const irmaos = app.findRecordsByFilter('lote_mudas', 'codigo ~ {:p}', '', 0, 0, { p: codLS.replace('LS-', 'LM-') + '-' });
        return proximoCodigoLoteMudas(
          codLS,
          irmaos.map((r: RecordPB) => r.getString('codigo')),
        );
      }
      const tipo = col.prefixoCodigo as FaixaCodigo['tipo'];
      const ano = TIPOS_COM_ANO.has(tipo) ? anoDe(reg) : 0;
      return formatarCodigo(tipo, ano, reservarNumeros(app, tipo, ano, 1).inicio);
    },
    faixasDoDispositivo(id) {
      return app.findRecordsByFilter('faixa_codigo', 'dispositivo_id = {:d}', '', 0, 0, { d: id || dispositivoId }).map((r: RecordPB) => ({
        tipo: r.getString('tipo'),
        ano: r.getInt('ano'),
        inicio: r.getInt('inicio'),
        fim: r.getInt('fim'),
        ultimo: r.getInt('inicio') - 1,
      }));
    },
  };
}

// ---------------------------------------------------------------------------
// rotas

/** A resposta nunca mostra um registro (ou o valor em conflito) a quem não pode lê-lo. */
function soOQuePodeLer(ctx: ContextoUsuario, res: ResultadoOperacao): ResultadoOperacao {
  const reg = res.registro as Registro | undefined;
  if (!reg || !existeColecao(res.colecao) || podeLer(ctx, colecao(res.colecao), reg)) return res;
  const aceita = res.status === 'aplicada';
  return {
    ...res,
    registro: aceita ? ({ id: reg.id, versao: reg.versao, seq: reg.seq, excluido: true } as Registro) : undefined,
    conflitos: res.conflitos?.map((c) => ({ ...c, valor_servidor: null })),
  };
}

/** CPF, telefone e e-mail: quem só pede mudas cadastra os da própria pessoa, nunca os de outra. */
function recusaDadosAlheios(app: App, op: Operacao, ctx: ContextoUsuario): string | null {
  if (op.colecao !== 'dados_pessoais' || op.tipo === 'excluir' || ctx.gestorGeral || Object.keys(ctx.perfisPorViveiro).length) return null;
  const id = String((op.dados as Registro)?.pessoa_id ?? '');
  if (!id) return null;
  const pessoa = buscar(app, 'pessoa', id);
  return pessoa && (pessoa.getString('usuario_id') === ctx.id || pessoa.getString('criado_por') === ctx.id) ? null : 'Você só cadastra os seus próprios dados.';
}

/** Espécie ou quantidade nova num pedido: só em análise, e a soma nunca passa do que o viveiro tem. */
function recusaItemPedido(app: App, nomeColecao: string, antes: Registro | null, depois: Registro, ctx: ContextoUsuario): string | null {
  if (nomeColecao !== 'doacao_item') return null;
  const rec = buscar(app, 'doacao', String(depois.doacao_id ?? ''));
  if (!rec) return null;
  const pedido = paraObjeto(colecao('doacao'), rec);
  if (escreveComoSolicitante(ctx, colecao('doacao'), pedido) && pedido.solicitante_usuario_id !== ctx.id) return 'Este pedido é de outra pessoa.';
  const mudou = !antes || ['doacao_id', 'especie_id', 'qtd_pedida'].some((c) => antes[c] !== depois[c]) || (depois.excluido && !antes.excluido);
  if (!mudou) return null;
  // apagar o pedido inteiro leva os itens junto
  if (pedido.excluido && depois.excluido) return null;
  if (!['rascunho', ...SITUACOES_EM_ANALISE].includes(String(pedido.situacao))) return depois.excluido && !escreveComoSolicitante(ctx, colecao('doacao'), pedido) ? null : 'O pedido já foi analisado: as mudas pedidas não mudam mais.';
  if (depois.excluido) return null;
  const outros = app.findRecordsByFilter('doacao_item', 'doacao_id = {:d} && especie_id = {:e} && id != {:i} && excluido = false', '', 0, 0, { d: pedido.id, e: depois.especie_id, i: depois.id });
  const soma = outros.reduce((s: number, r: RecordPB) => s + Number(r.get('qtd_pedida')), Number(depois.qtd_pedida));
  const acima = acimaDoEstoque(app, String(pedido.viveiro_id), [{ ...depois, qtd_pedida: soma }]);
  return acima.length ? `O viveiro não tem mudas para este pedido. ${acima.join(' ')}` : null;
}

/** Dois aparelhos sem internet registraram a mesma retirada: a segunda não baixa o estoque de novo. */
function recusaRetiradaRepetida(app: App, nomeColecao: string, dados: Registro): string | null {
  let pedidoId = '';
  if (nomeColecao === 'retirada') pedidoId = String(dados.doacao_id ?? '');
  else if (nomeColecao === 'doacao_item_lote') pedidoId = buscar(app, 'doacao_item', String(dados.doacao_item_id ?? ''))?.getString('doacao_id') ?? '';
  else if (nomeColecao === 'movimento_estoque_mudas' && dados.tipo === 'saida_doacao' && dados.referencia) pedidoId = app.findRecordsByFilter('doacao', 'codigo = {:c} && excluido = false', '', 1, 0, { c: String(dados.referencia) })[0]?.id ?? '';
  if (!pedidoId) return null;
  const pedido = buscar(app, 'doacao', pedidoId);
  const feita = app.findRecordsByFilter('retirada', 'doacao_id = {:d} && excluido = false', '', 1, 0, { d: pedidoId });
  return pedido?.getString('situacao') === 'retirada' && feita.length ? `A retirada do pedido ${pedido.getString('codigo')} já foi registrada em outro aparelho. As mudas não foram baixadas de novo.` : null;
}

/** POST /api/crads/sync/enviar — aplica as operações da fila do aparelho. */
export function enviar(app: App, auth: RecordPB, corpo: { dispositivo_id?: string; operacoes?: Operacao[] }) {
  const ctx = contextoDe(app, auth);
  const dispositivo = String(corpo.dispositivo_id ?? '');
  const resultados: ResultadoOperacao[] = [];

  if (corpo.operacoes != null && !Array.isArray(corpo.operacoes)) throw new Error('Envio inválido.');
  if ((corpo.operacoes ?? []).length > 500) throw new Error('Envio grande demais: mande em partes.');
  for (const op of corpo.operacoes ?? []) {
    let res: ResultadoOperacao | null = null;
    if (!op || typeof op !== 'object' || !/^[\w-]{1,60}$/.test(String(op.op_id ?? '')) || !/^[a-z0-9]{15}$/.test(String(op.registro_id ?? '')) || !['criar', 'alterar', 'excluir'].includes(op.tipo) || (op.dados != null && typeof op.dados !== 'object')) {
      resultados.push({ op_id: String(op?.op_id ?? ''), colecao: String(op?.colecao ?? ''), registro_id: String(op?.registro_id ?? ''), status: 'rejeitada', motivo: 'Alteração inválida.' });
      continue;
    }
    try {
      app.runInTransaction((tx: App) => {
        // Operação já recebida antes (reenvio): devolve o mesmo resultado.
        try {
          const feita = tx.findFirstRecordByFilter('sync_op', 'op_id = {:o}', {
            o: op.op_id,
          });
          const anterior = JSON.parse(JSON.stringify(feita)).resultado as ResultadoOperacao;
          // o número é de outra operação (ou de outra pessoa): não serve para ver o registro
          if (feita.getString('usuario_id') !== ctx.id || anterior.colecao !== op.colecao || anterior.registro_id !== op.registro_id) {
            res = { op_id: op.op_id, colecao: op.colecao, registro_id: op.registro_id, status: 'rejeitada', motivo: 'Alteração repetida com outro conteúdo.' };
            return;
          }
          const atual = existeColecao(op.colecao) ? buscar(tx, op.colecao, op.registro_id) : null;
          res = {
            ...anterior,
            registro: atual ? paraObjeto(colecao(op.colecao), atual) : anterior.registro,
          };
          return;
        } catch {
          /* operação nova */
        }

        const col = existeColecao(op.colecao) ? colecao(op.colecao) : null;
        const atualRec = col ? buscar(tx, col.nome, op.registro_id) : null;
        const atual = col && atualRec ? paraObjeto(col, atualRec) : null;
        // Pedido novo de quem retirou mudas e ainda não comprovou o plantio (com foto): recusa.
        if (op.colecao === 'doacao' && op.tipo === 'criar' && !atual) {
          const dados = (op.dados ?? {}) as Registro;
          const pendentes = pendenciasPlantio(tx, escreveComoSolicitante(ctx, col!, { ...dados, solicitante_usuario_id: ctx.id }) ? ctx.id : String(dados.solicitante_usuario_id ?? ''), String(dados.solicitante_pessoa_id ?? ''));
          if (pendentes.length) {
            res = {
              op_id: op.op_id,
              colecao: op.colecao,
              registro_id: op.registro_id,
              status: 'rejeitada',
              motivo: mensagemSemComprovacao(pendentes),
            };
            return;
          }
          // ninguém pede mais mudas do que o viveiro tem (o pedido pode ter sido feito sem internet, com o estoque antigo)
          const itens = (corpo.operacoes ?? []).filter((o) => o.colecao === 'doacao_item' && o.tipo === 'criar' && (o.dados as Registro)?.doacao_id === op.registro_id).map((o) => o.dados as Registro);
          const acima = itens.length ? acimaDoEstoque(tx, String(dados.viveiro_id ?? ''), itens) : [];
          if (acima.length) {
            res = {
              op_id: op.op_id,
              colecao: op.colecao,
              registro_id: op.registro_id,
              status: 'rejeitada',
              motivo: `O viveiro não tem mudas para este pedido. ${acima.join(' ')} Faça o pedido de novo.`,
            };
            return;
          }
        }
        // item de um pedido que não foi registrado (recusado acima): não fica solto
        if (op.colecao === 'doacao_item' && op.tipo === 'criar' && !atual && !buscar(tx, 'doacao', String((op.dados as Registro)?.doacao_id ?? ''))) {
          res = {
            op_id: op.op_id,
            colecao: op.colecao,
            registro_id: op.registro_id,
            status: 'rejeitada',
            motivo: 'O pedido destas mudas não foi registrado.',
          };
          return;
        }
        const opSegura: Operacao = {
          ...op,
          dispositivo_id: dispositivo || op.dispositivo_id,
        };
        const d = resolverOperacao(opSegura, atual, ctx, porta(tx, dispositivo));
        // Evento novo (movimento, perda…) de um lote que o servidor não tem (recusado no mesmo envio):
        // recusa, para não ficar órfão. Perda de mudas ou descarte de sementes maior que o saldo do
        // servidor (dois aparelhos sem internet usaram o mesmo lote): a segunda é recusada, o estoque
        // nunca fica negativo, e quem registrou vê o motivo em Avisos.
        if (col && d.gravar && op.tipo === 'criar' && !atual) {
          const motivo = paiAusente(tx, op.colecao, (op.dados ?? {}) as Registro) ?? saidaAcimaDoSaldo(tx, op.colecao, (op.dados ?? {}) as Registro) ?? recusaRetiradaRepetida(tx, op.colecao, (op.dados ?? {}) as Registro) ?? recusaPatrimonio(tx, op.colecao, op.registro_id, (op.dados ?? {}) as Registro, ctx);
          if (motivo) {
            res = { op_id: op.op_id, colecao: op.colecao, registro_id: op.registro_id, status: 'rejeitada', motivo };
            return;
          }
        }

        if (col && d.gravar) {
          const motivo = recusaDadosAlheios(tx, op, ctx) ?? recusaItemPedido(tx, op.colecao, atual, d.gravar, ctx);
          if (motivo) {
            res = { op_id: op.op_id, colecao: op.colecao, registro_id: op.registro_id, status: 'rejeitada', motivo, registro: atual ?? undefined };
            return;
          }
          const salvo = gravar(tx, col, d.gravar);
          d.resultado.registro = paraObjeto(col, salvo);
          if (d.resultado.status === 'aplicada' || d.resultado.status === 'conflito') {
            const certo = aposPatrimonio(tx, op.colecao, atual, d.resultado.registro as Registro, ctx, auth.getString('name'));
            if (certo) d.resultado.registro = paraObjeto(col, buscar(tx, op.colecao, op.registro_id)!);
          }
          // retirada registrada: o e-mail para quem pediu entra na fila (sai quando o termo em PDF chegar)
          // (também quando a retirada é completada ou refeita: o registro já existia)
          if (op.colecao === 'retirada' && d.resultado.status === 'aplicada') enfileirarEmailRetirada(tx, d.resultado.registro as Registro);
          // pedido cancelado (ou negado): as mudas reservadas voltam ao catálogo na hora
          if (op.colecao === 'doacao' && d.resultado.status === 'aplicada' && (op.tipo === 'excluir' || ['cancelada', 'negada'].includes(String((d.resultado.registro as Registro).situacao)))) {
            liberarReservasDoPedido(tx, op.registro_id, ctx.id, op.tipo === 'excluir' ? 'apagado' : String((d.resultado.registro as Registro).situacao));
          }
        }
        if (d.auditoria) {
          auditar(tx, {
            colecao: op.colecao,
            registro_id: op.registro_id,
            acao: d.auditoria.acao,
            antes: d.auditoria.antes,
            depois: d.auditoria.depois,
            usuario_id: ctx.id,
            dispositivo_id: opSegura.dispositivo_id,
            data_aparelho: op.criado_no_aparelho_em,
          });
        }
        if (d.conflitos.length) {
          gravar(tx, colecao('conflito'), {
            id: novoId(),
            versao: 1,
            excluido: false,
            colecao: op.colecao,
            registro_id: op.registro_id,
            campos: d.conflitos,
            usuario_id: ctx.id,
            situacao: 'aberto',
            criado_por: ctx.id,
            atualizado_por: ctx.id,
            dispositivo_id: opSegura.dispositivo_id,
            criado_no_aparelho_em: op.criado_no_aparelho_em,
          });
        }
        // Rejeições não são memorizadas: o aparelho pode corrigir e reenviar.
        if (d.resultado.status !== 'rejeitada') {
          const s = new Record(tx.findCollectionByNameOrId('sync_op'));
          s.set('id', novoId());
          s.set('op_id', op.op_id);
          s.set('usuario_id', ctx.id);
          s.set('resultado', { ...d.resultado, registro: undefined });
          tx.save(s);
        }
        res = d.resultado;
      });
    } catch (err) {
      res = {
        op_id: op.op_id,
        colecao: op.colecao,
        registro_id: op.registro_id,
        status: 'rejeitada',
        motivo: `erro no servidor: ${String(err)}`,
      };
    }
    resultados.push(soOQuePodeLer(ctx, res!));
  }

  registrarDispositivo(app, dispositivo, ctx.id, 'ultimo_envio');
  return { resultados };
}

/** GET /api/crads/sync/receber?desde=N — registros alterados depois do cursor. */
export function receber(app: App, auth: RecordPB, desde: number, limite = LIMITE_RECEBIMENTO, dispositivo = '') {
  const ctx = contextoDe(app, auth);
  const lim = Math.max(1, Math.min(limite, 2000));
  const viveiros = viveirosVisiveis(ctx);
  const filtroViveiro = viveiros === null ? '' : viveiros.length ? '(' + viveiros.map((_, i) => `viveiro_id = {:v${i}}`).join(' || ') + ')' : '';
  const params: Record<string, unknown> = { desde, eu: ctx.id };
  (viveiros ?? []).forEach((v, i) => (params[`v${i}`] = v));

  const porColecao: { colecao: Colecao; registros: Registro[] }[] = [];
  for (const col of COLECOES) {
    let filtro = 'seq > {:desde}';
    if (col.porViveiro && viveiros !== null) {
      const partes: string[] = [];
      if (filtroViveiro) partes.push(filtroViveiro);
      if (ctx.solicitante && col.campoDono) partes.push(`${col.campoDono} = {:eu}`);
      if (!partes.length) continue;
      filtro += ` && (${partes.join(' || ')})`;
    }
    const recs = app.findRecordsByFilter(col.nome, filtro, 'seq', lim + 1, 0, params);
    porColecao.push({
      colecao: col,
      registros: recs.map((r: RecordPB) => paraObjeto(col, r)),
    });
  }
  // Lápides do que foi apagado de vez: o aparelho tira o registro (se ainda tiver).
  const lapides = new Map<string, Registro[]>();
  for (const l of app.findRecordsByFilter('apagado', 'seq > {:desde}', 'seq', lim + 1, 0, { desde })) {
    const nome = String(l.get('colecao'));
    if (!existeColecao(nome)) continue;
    (lapides.get(nome) ?? lapides.set(nome, []).get(nome)!).push({
      id: String(l.get('registro_id')),
      versao: 0,
      seq: l.getInt('seq'),
      excluido: true,
    } as Registro);
  }
  for (const [nome, registros] of lapides) porColecao.push({ colecao: colecao(nome), registros });
  if (dispositivo) registrarDispositivo(app, dispositivo, ctx.id, 'ultimo_recebimento');
  return montarRecebimento(porColecao, ctx, desde, lim);
}

/** POST /api/crads/sync/faixas — reserva faixas de código para o aparelho (pacote de campo). */
export function reservarFaixas(
  app: App,
  auth: RecordPB,
  corpo: {
    dispositivo_id?: string;
    pedidos?: { tipo: string; ano?: number; quantidade?: number }[];
  },
) {
  const ctx = contextoDe(app, auth);
  const dispositivo = String(corpo.dispositivo_id ?? '');
  if (!/^[a-z0-9]{15}$/.test(dispositivo)) throw new Error('dispositivo_id inválido');
  const faixas: FaixaCodigo[] = [];
  app.runInTransaction((tx: App) => {
    for (const p of corpo.pedidos ?? []) {
      if (!['MT', 'LS', 'DO'].includes(p.tipo)) throw new Error(`tipo de código inválido: ${p.tipo}`);
      const tipo = p.tipo as FaixaCodigo['tipo'];
      const ano = TIPOS_COM_ANO.has(tipo) ? Number(p.ano) || new Date().getFullYear() : 0;
      const qtd = Math.max(1, Math.min(Number(p.quantidade) || 20, 200));
      const { inicio, fim } = reservarNumeros(tx, tipo, ano, qtd);
      const rec = new Record(tx.findCollectionByNameOrId('faixa_codigo'));
      rec.set('id', novoId());
      for (const [k, v] of Object.entries({
        dispositivo_id: dispositivo,
        usuario_id: ctx.id,
        tipo,
        ano,
        inicio,
        fim,
      }))
        rec.set(k, v);
      tx.save(rec);
      faixas.push({ tipo, ano, inicio, fim, ultimo: inicio - 1 });
    }
  });
  registrarDispositivo(app, dispositivo, ctx.id, '');
  return { faixas };
}

/** GET /api/crads/eu — quem sou eu, meus perfis e viveiros. */
export function eu(app: App, auth: RecordPB) {
  const ctx = contextoDe(app, auth);
  const viveiros = new Map(todos(app, 'viveiro').map((v) => [v.id, String(v.nome)]));
  const pedidos = app.findRecordsByFilter('pedido_acesso', 'usuario_id = {:u} && excluido = false', '-created', 50, 0, { u: auth.id }).map((r: RecordPB) => ({
    perfil: r.getString('perfil'),
    viveiro: viveiros.get(r.getString('viveiro_id')) ?? '',
    situacao: r.getString('situacao'),
    motivo: r.getString('motivo'),
  }));
  return {
    ...ctx,
    nome: auth.getString('name'),
    email: auth.getString('email'),
    pedidos_acesso: pedidos,
  };
}

/** POST /api/crads/arquivo/{colecao}/{id}/{campo} — envia foto, assinatura ou PDF. */
export function receberArquivo(app: App, auth: RecordPB, nomeCol: string, id: string, campo: string, arquivos: unknown[], dispositivo = '') {
  if (!existeColecao(nomeCol)) throw new Error('coleção desconhecida');
  const col = colecao(nomeCol);
  if (!col.campos.some((c) => c.nome === campo && c.tipo === 'arquivo')) throw new Error('campo de arquivo desconhecido');
  if (!arquivos.length) throw new Error('nenhum arquivo enviado');
  const ctx = contextoDe(app, auth);
  let registro: Registro | null = null;
  app.runInTransaction((tx: App) => {
    const rec = buscar(tx, nomeCol, id);
    if (!rec) throw new Error('registro ainda não sincronizado');
    if (!podeEscrever(ctx, col, paraObjeto(col, rec))) throw new Error('sem permissão');
    rec.set(campo, arquivos[0]);
    rec.set('seq', proximoSeq(tx));
    tx.save(rec);
    auditar(tx, {
      colecao: nomeCol,
      registro_id: id,
      acao: 'arquivo',
      antes: null,
      depois: { campo, arquivo: rec.getString(campo) },
      usuario_id: ctx.id,
      dispositivo_id: dispositivo,
    });
    registro = paraObjeto(col, rec);
  });
  return { registro };
}

/**
 * GET /api/crads/arquivo/{colecao}/{id}/{campo} — baixa uma foto ou arquivo
 * para quem pode ler o registro (ex.: o gestor gerando o relatório do coletor).
 * Devolve o caminho no armazenamento; a rota entrega o arquivo.
 */
export function arquivoParaLer(app: App, auth: RecordPB, nomeCol: string, id: string, campo: string): { chave: string; nome: string } {
  if (!existeColecao(nomeCol)) throw new Error('coleção desconhecida');
  const col = colecao(nomeCol);
  if (!col.campos.some((c) => c.nome === campo && c.tipo === 'arquivo')) throw new Error('campo de arquivo desconhecido');
  const rec = buscar(app, nomeCol, id);
  if (!rec || rec.getBool('excluido')) throw new Error('arquivo não encontrado');
  if (!podeLer(contextoDe(app, auth), col, paraObjeto(col, rec))) throw new Error('sem permissão');
  const nome = rec.getString(campo);
  if (!nome) throw new Error('arquivo não encontrado');
  return { chave: `${rec.baseFilesPath()}/${nome}`, nome };
}

function registrarDispositivo(app: App, id: string, usuarioId: string, campo: string) {
  if (!/^[a-z0-9]{15}$/.test(id)) return;
  try {
    let rec = buscar(app, 'dispositivo', id);
    if (!rec) {
      rec = new Record(app.findCollectionByNameOrId('dispositivo'));
      rec.set('id', id);
    }
    rec.set('usuario_id', usuarioId);
    if (campo) rec.set(campo, new Date().toISOString());
    app.save(rec);
  } catch {
    /* registrar o aparelho nunca deve derrubar a sincronização */
  }
}

// ---------------------------------------------------------------------------
// contas e equipe

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PERFIS_EQUIPE = ['coletor', 'viveirista', 'gestor'];

function controle(usuarioId: string, viveiroId: string) {
  return {
    versao: 1,
    excluido: false,
    criado_por: usuarioId,
    atualizado_por: usuarioId,
    criado_no_aparelho_em: hojeISO(),
    viveiro_id: viveiroId,
  };
}

function usuarioPorEmail(app: App, email: string): RecordPB | null {
  try {
    return app.findAuthRecordByEmail('users', email);
  } catch {
    return null;
  }
}

function novoUsuario(app: App, d: { nome: string; email: string; senha: string; solicitante: boolean }): RecordPB {
  const u = new Record(app.findCollectionByNameOrId('users'));
  u.setEmail(d.email);
  u.setPassword(d.senha);
  u.set('name', d.nome);
  u.set('solicitante', d.solicitante);
  app.save(u);
  return u;
}

function validarConta(d: { nome?: string; email?: string; senha?: string }) {
  const nome = String(d.nome ?? '').trim();
  const email = String(d.email ?? '')
    .trim()
    .toLowerCase();
  const senha = String(d.senha ?? '');
  if (nome.length < 3) throw new Error('Escreva o nome completo.');
  if (!EMAIL_OK.test(email)) throw new Error('E-mail inválido.');
  if (senha.length < 8) throw new Error('A senha precisa ter pelo menos 8 letras ou números.');
  return { nome, email, senha };
}

function viveiroAtivo(app: App, id: string) {
  const v = buscar(app, 'viveiro', id);
  if (!v || v.getBool('excluido') || v.getBool('ativo') === false) throw new Error('Escolha um viveiro.');
  return v;
}

/** GET /api/crads/publico/viveiros — para escolher o viveiro ao criar a conta. */
/**
 * GET /api/crads/publico/logomarca — a logomarca da instituição que usa o app
 * (Ajustes). Pública: aparece também na entrada e no catálogo, antes do login.
 */
export function logomarcaPublica(app: App): { logomarca: unknown } {
  const p = todos(app, 'parametro').find((r) => r.chave === 'logomarca_instituicao' && !r.viveiro_id);
  const v = p?.valor as { imagem?: unknown } | null | undefined;
  return {
    logomarca: v && typeof v.imagem === 'string' && v.imagem.startsWith('data:image/') ? v : null,
  };
}

export function viveirosPublicos(app: App) {
  return todos(app, 'viveiro')
    .filter((v) => v.ativo !== false)
    .map((v) => ({
      id: v.id,
      nome: String(v.nome),
      sigla: String(v.sigla ?? ''),
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/**
 * POST /api/crads/conta — a própria pessoa cria a conta pelo celular.
 * Solicitante entra na hora; coletor e viveirista ficam aguardando o gestor.
 */
/** Viveiros pedidos: uma lista, "todos" (os ativos agora) ou um só (versões antigas do app). Sem repetidos. */
function viveirosPedidos(corpo: { viveiro_id?: string; viveiro_ids?: string[] | 'todos' }, todosPermitidos: () => string[]): string[] {
  const ids = corpo.viveiro_ids === 'todos' ? todosPermitidos() : Array.isArray(corpo.viveiro_ids) ? corpo.viveiro_ids.map(String) : corpo.viveiro_id ? [String(corpo.viveiro_id)] : [];
  const unicos = [...new Set(ids.filter(Boolean))];
  if (!unicos.length) throw new Error('Escolha pelo menos um viveiro.');
  return unicos;
}

export function criarConta(
  app: App,
  corpo: {
    nome?: string;
    email?: string;
    senha?: string;
    perfil?: string;
    viveiro_id?: string;
    viveiro_ids?: string[] | 'todos';
  },
) {
  const d = validarConta(corpo);
  const perfil = String(corpo.perfil ?? 'solicitante');
  // gestor também pede: só um gestor (do viveiro ou geral) aprova, ver exigirPodeDarPerfil
  if (!['solicitante', 'coletor', 'viveirista', 'gestor'].includes(perfil)) throw new Error('Perfil inválido.');
  // Freio contra robôs: cada endereço de internet cria poucas contas por hora (limite
  // do PocketBase, na migração) e o servidor todo no máximo 200 por hora.
  const umaHora = new Date(Date.now() - 3600_000).toISOString().replace('T', ' ');
  if (
    app.findRecordsByFilter('users', 'created >= {:t}', '', 201, 0, {
      t: umaHora,
    }).length > 200
  )
    throw new Error('Muitos cadastros agora. Tente de novo mais tarde.');
  let pendente = false;
  app.runInTransaction((tx: App) => {
    if (usuarioPorEmail(tx, d.email)) throw new Error('Este e-mail já tem conta. Toque em Entrar.');
    const u = novoUsuario(tx, { ...d, solicitante: perfil === 'solicitante' });
    if (perfil !== 'solicitante') {
      // um pedido por viveiro: o gestor de cada viveiro aprova o seu
      for (const viveiroId of viveirosPedidos(corpo, () => viveirosPublicos(tx).map((v) => v.id))) {
        viveiroAtivo(tx, viveiroId);
        const pedido = {
          id: novoId(),
          ...controle(u.id, viveiroId),
          usuario_id: u.id,
          nome: d.nome,
          email: d.email,
          perfil,
          situacao: 'pendente',
        };
        gravar(tx, colecao('pedido_acesso'), pedido);
        auditar(tx, {
          colecao: 'pedido_acesso',
          registro_id: pedido.id,
          acao: 'criar',
          antes: null,
          depois: pedido,
          usuario_id: u.id,
        });
      }
      pendente = true;
    }
  });
  return { ok: true, pendente };
}

/** Viveiros em que o usuário pode cuidar da equipe (null = todos). */
function viveirosDaEquipe(ctx: ContextoUsuario): string[] | null {
  if (ctx.gestorGeral) return null;
  return Object.keys(ctx.perfisPorViveiro).filter((v) => temPermissao(ctx, 'equipe', v));
}

function exigirEquipe(ctx: ContextoUsuario, viveiroId: string) {
  if (!temPermissao(ctx, 'equipe', viveiroId)) throw new Error('Você não tem permissão para cuidar da equipe deste viveiro.');
}

function exigirPodeDarPerfil(ctx: ContextoUsuario, viveiroId: string, perfil: string) {
  if (!PERFIS_EQUIPE.includes(perfil)) throw new Error('Perfil inválido.');
  // Só gestor dá o perfil de gestor (ninguém se promove por tabela de permissões).
  if (perfil === 'gestor' && !ctx.gestorGeral && !(ctx.perfisPorViveiro[viveiroId] ?? []).includes('gestor')) throw new Error('Só um gestor pode cadastrar outro gestor.');
}

/** GET /api/crads/equipe — pessoas e pedidos de acesso dos viveiros do gestor. */
export function equipe(app: App, auth: RecordPB) {
  const ctx = contextoDe(app, auth);
  const meus = viveirosDaEquipe(ctx);
  if (meus && !meus.length) throw new Error('Você não tem permissão para cuidar da equipe.');
  const dentro = (v: unknown) => !meus || meus.includes(String(v));
  const viveiros = todos(app, 'viveiro')
    .filter((v) => dentro(v.id))
    .map((v) => ({ id: v.id, nome: String(v.nome) }));
  const vinculos = todos(app, 'usuario_viveiro').filter((v) => dentro(v.viveiro_id));
  const pedidos = todos(app, 'pedido_acesso').filter((p) => dentro(p.viveiro_id) && p.situacao === 'pendente');
  const pessoas = new Map<
    string,
    {
      usuario_id: string;
      nome: string;
      email: string;
      vinculos: { id: string; viveiro_id: string; perfil: string }[];
    }
  >();
  for (const v of vinculos) {
    const id = String(v.usuario_id);
    let p = pessoas.get(id);
    if (!p) {
      const u = buscar(app, 'users', id);
      p = {
        usuario_id: id,
        nome: u ? u.getString('name') : '',
        email: u ? u.getString('email') : '',
        vinculos: [],
      };
      pessoas.set(id, p);
    }
    p.vinculos.push({
      id: v.id,
      viveiro_id: String(v.viveiro_id),
      perfil: String(v.perfil),
    });
  }
  return {
    viveiros,
    pedidos: pedidos.map((p) => ({
      id: p.id,
      nome: p.nome,
      email: p.email,
      perfil: p.perfil,
      viveiro_id: p.viveiro_id,
      criado: p.created,
    })),
    pessoas: [...pessoas.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
  };
}

function vincular(tx: App, ctx: ContextoUsuario, usuarioId: string, viveiroId: string, perfil: string) {
  const ja = todos(tx, 'usuario_viveiro').some((v) => v.usuario_id === usuarioId && v.viveiro_id === viveiroId && v.perfil === perfil);
  if (ja) return;
  const reg = {
    id: novoId(),
    ...controle(ctx.id, viveiroId),
    usuario_id: usuarioId,
    perfil,
  };
  gravar(tx, colecao('usuario_viveiro'), reg);
  auditar(tx, {
    colecao: 'usuario_viveiro',
    registro_id: reg.id,
    acao: 'criar',
    antes: null,
    depois: reg,
    usuario_id: ctx.id,
  });
}

/** POST /api/crads/equipe/pessoa — o gestor cadastra alguém (ou dá mais um perfil a quem já tem conta). */
export function equipeCadastrar(
  app: App,
  auth: RecordPB,
  corpo: {
    nome?: string;
    email?: string;
    senha?: string;
    viveiro_id?: string;
    viveiro_ids?: string[] | 'todos';
    perfil?: string;
  },
) {
  const ctx = contextoDe(app, auth);
  const perfil = String(corpo.perfil ?? '');
  // "todos" = os viveiros ativos em que quem cadastra cuida da equipe
  const viveiroIds = viveirosPedidos(corpo, () => {
    const meus = viveirosDaEquipe(ctx);
    return viveirosPublicos(app)
      .map((v) => v.id)
      .filter((id) => !meus || meus.includes(id));
  });
  for (const viveiroId of viveiroIds) {
    exigirEquipe(ctx, viveiroId);
    exigirPodeDarPerfil(ctx, viveiroId, perfil);
  }
  let criada = false;
  app.runInTransaction((tx: App) => {
    for (const viveiroId of viveiroIds) viveiroAtivo(tx, viveiroId);
    const email = String(corpo.email ?? '')
      .trim()
      .toLowerCase();
    let u = EMAIL_OK.test(email) ? usuarioPorEmail(tx, email) : null;
    if (!u) {
      u = novoUsuario(tx, { ...validarConta(corpo), solicitante: false });
      criada = true;
    }
    for (const viveiroId of viveiroIds) vincular(tx, ctx, u.id, viveiroId, perfil);
  });
  return { ok: true, conta_nova: criada, viveiros: viveiroIds.length };
}

/** POST /api/crads/equipe/pedido/{id} — aprova ou recusa um pedido de acesso. */
export function equipeResponder(app: App, auth: RecordPB, id: string, corpo: { aprovar?: boolean; motivo?: string; perfil?: string }) {
  const ctx = contextoDe(app, auth);
  app.runInTransaction((tx: App) => {
    const rec = buscar(tx, 'pedido_acesso', id);
    if (!rec || rec.getBool('excluido')) throw new Error('Pedido não encontrado.');
    const pedido = paraObjeto(colecao('pedido_acesso'), rec);
    const viveiroId = String(pedido.viveiro_id);
    exigirEquipe(ctx, viveiroId);
    if (pedido.situacao !== 'pendente') throw new Error('Este pedido já foi respondido.');
    const perfil = String(corpo.perfil || pedido.perfil);
    if (corpo.aprovar) {
      exigirPodeDarPerfil(ctx, viveiroId, perfil);
      vincular(tx, ctx, String(pedido.usuario_id), viveiroId, perfil);
    }
    const novo = {
      ...pedido,
      situacao: corpo.aprovar ? 'aprovado' : 'recusado',
      analisado_por: ctx.id,
      motivo: String(corpo.motivo ?? ''),
      versao: Number(pedido.versao) + 1,
      atualizado_por: ctx.id,
    };
    gravar(tx, colecao('pedido_acesso'), novo);
    auditar(tx, {
      colecao: 'pedido_acesso',
      registro_id: id,
      acao: corpo.aprovar ? 'aprovar' : 'recusar',
      antes: { situacao: 'pendente' },
      depois: { situacao: novo.situacao, perfil },
      usuario_id: ctx.id,
    });
  });
  return { ok: true };
}

/** POST /api/crads/equipe/vinculo/{id}/remover — tira o acesso da pessoa a um viveiro. */
export function equipeRemover(app: App, auth: RecordPB, id: string) {
  const ctx = contextoDe(app, auth);
  app.runInTransaction((tx: App) => {
    const rec = buscar(tx, 'usuario_viveiro', id);
    if (!rec || rec.getBool('excluido')) throw new Error('Acesso não encontrado.');
    const v = paraObjeto(colecao('usuario_viveiro'), rec);
    exigirEquipe(ctx, String(v.viveiro_id));
    if (v.usuario_id === ctx.id) throw new Error('Você não pode tirar o próprio acesso.');
    if (v.perfil === 'gestor') exigirPodeDarPerfil(ctx, String(v.viveiro_id), 'gestor');
    gravar(tx, colecao('usuario_viveiro'), {
      ...v,
      excluido: true,
      versao: Number(v.versao) + 1,
      atualizado_por: ctx.id,
    });
    auditar(tx, {
      colecao: 'usuario_viveiro',
      registro_id: id,
      acao: 'excluir',
      antes: v,
      depois: { excluido: true },
      usuario_id: ctx.id,
    });
  });
  return { ok: true };
}

// ---------------------------------------------------------------------------
// lixeira (só o administrador)

function exigirAdministrador(ctx: ContextoUsuario) {
  if (!ctx.gestorGeral) throw new Error('Só o administrador pode fazer isso.');
}

function nomeUsuario(app: App, id: string): string {
  const u = id ? buscar(app, 'users', id) : null;
  return u ? u.getString('name') || u.getString('email') : '';
}

/** GET /api/crads/lixeira — o que está excluído e pode voltar ou ser apagado de vez. */
export function lixeira(app: App, auth: RecordPB) {
  exigirAdministrador(contextoDe(app, auth));
  const itens: {
    colecao: string;
    tipo: string;
    id: string;
    rotulo: string;
    excluido_em: string;
    por: string;
  }[] = [];
  for (const c of COLECOES_LIXEIRA) {
    const col = colecao(c.nome);
    for (const r of app.findRecordsByFilter(c.nome, 'excluido = true', '-updated', 300, 0)) {
      const o = paraObjeto(col, r);
      itens.push({
        colecao: c.nome,
        tipo: c.rotulo,
        id: o.id,
        rotulo: rotuloRegistro(c.nome, o),
        excluido_em: String(o.updated ?? ''),
        por: nomeUsuario(app, String(o.atualizado_por ?? '')),
      });
    }
  }
  return {
    itens: itens.sort((a, b) => b.excluido_em.localeCompare(a.excluido_em)),
  };
}

function registroDaLixeira(tx: App, nome: string, id: string): { col: Colecao; reg: Registro } {
  if (!COLECOES_LIXEIRA.some((c) => c.nome === nome)) throw new Error('Tipo de cadastro inválido.');
  const rec = buscar(tx, nome, id);
  if (!rec) throw new Error('Registro não encontrado.');
  const col = colecao(nome);
  return { col, reg: paraObjeto(col, rec) };
}

/** POST /api/crads/lixeira/{colecao}/{id}/restaurar */
export function lixeiraRestaurar(app: App, auth: RecordPB, nome: string, id: string) {
  const ctx = contextoDe(app, auth);
  exigirAdministrador(ctx);
  app.runInTransaction((tx: App) => {
    const { col, reg } = registroDaLixeira(tx, nome, id);
    if (!reg.excluido) throw new Error('Este registro não está na lixeira.');
    gravar(tx, col, {
      ...reg,
      excluido: false,
      versao: Number(reg.versao) + 1,
      atualizado_por: ctx.id,
    });
    auditar(tx, {
      colecao: nome,
      registro_id: id,
      acao: 'restaurar',
      antes: { excluido: true },
      depois: { excluido: false },
      usuario_id: ctx.id,
    });
  });
  return { ok: true };
}

/** Apaga de vez e deixa uma lápide, para os aparelhos também tirarem o registro. */
function apagarDeVez(tx: App, nome: string, rec: RecordPB) {
  const l = new Record(tx.findCollectionByNameOrId('apagado'));
  l.set('id', novoId());
  l.set('colecao', nome);
  l.set('registro_id', rec.id);
  l.set('seq', proximoSeq(tx));
  tx.save(l);
  tx.delete(rec);
}

function apagarRegistro(tx: App, nome: string, id: string) {
  const rec = buscar(tx, nome, id);
  if (rec) apagarDeVez(tx, nome, rec);
  // Fotos ligadas pelo registro_id (matriz, plantio, acompanhamento…).
  for (const f of tx.findRecordsByFilter('foto', 'registro_id = {:i}', '', 0, 0, { i: id })) apagarDeVez(tx, 'foto', f);
}

/**
 * POST /api/crads/lixeira/{colecao}/{id}/apagar — apaga de vez (só o que já está
 * na lixeira e sem nada ativo ligado). Leva junto os detalhes do registro.
 */
export function lixeiraApagar(app: App, auth: RecordPB, nome: string, id: string) {
  const ctx = contextoDe(app, auth);
  exigirAdministrador(ctx);
  let rotulo = '';
  app.runInTransaction((tx: App) => {
    const { reg } = registroDaLixeira(tx, nome, id);
    if (!reg.excluido) throw new Error('Exclua primeiro (mande para a lixeira) e depois apague de vez.');
    const deps = dependentesAtivos(nome, id, (c, campo, valor) => tx.findRecordsByFilter(c, `${campo} = {:v}`, '', 0, 0, { v: valor }).map((r: RecordPB) => paraObjeto(colecao(c), r)));
    if (deps.length) throw new Error(mensagemDependentes(deps));
    rotulo = nome === 'pessoa' ? '(dados pessoais apagados)' : rotuloRegistro(nome, reg);
    const filhos: string[] = [];
    for (const junto of APAGA_JUNTO[nome] ?? []) {
      for (const { colecao: c, campo } of referenciasPara(nome).filter((x) => x.colecao.nome === junto)) {
        for (const r of tx.findRecordsByFilter(c.nome, `${campo} = {:v}`, '', 0, 0, { v: id })) {
          filhos.push(r.id);
          // um nível abaixo (ex.: itens do acompanhamento do plantio)
          for (const neto of APAGA_JUNTO[c.nome] ?? [])
            for (const ref of referenciasPara(c.nome).filter((x) => x.colecao.nome === neto)) for (const n of tx.findRecordsByFilter(neto, `${ref.campo} = {:v}`, '', 0, 0, { v: r.id })) apagarDeVez(tx, neto, n);
          apagarRegistro(tx, c.nome, r.id);
        }
      }
    }
    apagarRegistro(tx, nome, id);
    // LGPD: dados de pessoa não ficam nem no histórico.
    if (nome === 'pessoa') {
      for (const rid of [id, ...filhos])
        for (const a of tx.findRecordsByFilter('auditoria', 'registro_id = {:r}', '', 0, 0, { r: rid })) {
          a.set('antes', null);
          a.set('depois', null);
          tx.save(a);
        }
    }
    auditar(tx, {
      colecao: nome,
      registro_id: id,
      acao: 'apagar_definitivo',
      antes: null,
      depois: { rotulo, junto: filhos.length },
      usuario_id: ctx.id,
    });
  });
  return { ok: true, rotulo };
}

/** POST /api/crads/equipe/usuario/{id}/apagar — o administrador apaga a conta de alguém (não a própria nem de outro administrador). */
export function apagarConta(app: App, auth: RecordPB, usuarioId: string) {
  const ctx = contextoDe(app, auth);
  exigirAdministrador(ctx);
  if (usuarioId === ctx.id) throw new Error('Você não pode apagar a própria conta.');
  app.runInTransaction((tx: App) => {
    const u = buscar(tx, 'users', usuarioId);
    if (!u) throw new Error('Conta não encontrada.');
    if (u.getBool('gestor_geral')) throw new Error('Não é possível apagar a conta de outro administrador.');
    for (const nomeCol of ['usuario_viveiro', 'pedido_acesso']) {
      const col = colecao(nomeCol);
      for (const r of tx.findRecordsByFilter(nomeCol, 'usuario_id = {:u}', '', 0, 0, { u: usuarioId })) {
        const o = paraObjeto(col, r);
        // LGPD: o pedido de acesso não guarda mais nome e e-mail de quem saiu (nem no histórico).
        const limpo = nomeCol === 'pedido_acesso' ? { nome: null, email: null } : {};
        gravar(tx, col, {
          ...o,
          ...limpo,
          excluido: true,
          versao: Number(o.versao) + 1,
          atualizado_por: ctx.id,
        });
        if (nomeCol === 'pedido_acesso') {
          for (const a of tx.findRecordsByFilter('auditoria', 'registro_id = {:r}', '', 0, 0, { r: r.id })) {
            a.set('antes', null);
            a.set('depois', null);
            tx.save(a);
          }
        }
      }
    }
    tx.delete(u);
    auditar(tx, {
      colecao: 'users',
      registro_id: usuarioId,
      acao: 'apagar_conta',
      antes: null,
      depois: null,
      usuario_id: ctx.id,
    });
  });
  return { ok: true };
}

/**
 * GET /api/crads/doacao/{id}/contato — telefone de quem pediu, para o viveiro
 * combinar a retirada. Só com o pedido aprovado e para quem entrega mudas
 * naquele viveiro (LGPD: o acesso fica registrado na auditoria).
 */
export function contatoDoacao(app: App, auth: RecordPB, id: string) {
  const ctx = contextoDe(app, auth);
  const rec = buscar(app, 'doacao', id);
  if (!rec || rec.getBool('excluido')) throw new Error('Pedido não encontrado.');
  const doacao = paraObjeto(colecao('doacao'), rec);
  if (!temPermissao(ctx, 'retirada', doacao.viveiro_id)) throw new Error('Você não tem permissão para ver o contato de quem pediu.');
  if (!SITUACOES_APROVADAS.includes(String(doacao.situacao))) throw new Error('O contato aparece depois que o pedido é aprovado.');
  const pessoa = buscar(app, 'pessoa', String(doacao.solicitante_pessoa_id ?? ''));
  const dados = pessoa ? app.findRecordsByFilter('dados_pessoais', 'pessoa_id = {:p} && excluido = false', '-created', 1, 0, { p: pessoa.id })[0] : null;
  const telefone = dados ? String(dados.get('telefone') ?? '') : '';
  auditar(app, {
    colecao: 'doacao',
    registro_id: id,
    acao: 'ver_contato',
    antes: null,
    depois: null,
    usuario_id: ctx.id,
  });
  return { nome: pessoa ? String(pessoa.get('nome') ?? '') : '', telefone };
}

// ---------------------------------------------------------------------------
// doação: análise com reservas (só com internet) e expiração dos prazos

const hojeISO = () => new Date().toISOString();

function lerParametro<T>(app: App, chave: string, viveiroId?: string): T {
  return parametro<T>(todos(app, 'parametro'), chave, viveiroId);
}

/**
 * POST /api/crads/doacao/{id}/analisar — aprova (toda ou em parte) ou nega.
 * Ao aprovar, reserva as mudas dos lotes prontos mais antigos, numa transação:
 * dois aprovadores ao mesmo tempo nunca reservam a mesma muda.
 */
export function analisarDoacao(
  app: App,
  auth: RecordPB,
  id: string,
  corpo: {
    itens?: { item_id: string; qtd_aprovada: number }[];
    justificativa?: string;
  },
) {
  const ctx = contextoDe(app, auth);
  let resultado: unknown = null;
  app.runInTransaction((tx: App) => {
    const docRec = buscar(tx, 'doacao', id);
    if (!docRec) throw new Error('Pedido não encontrado.');
    const doacao = paraObjeto(colecao('doacao'), docRec);
    if (!SITUACOES_EM_ANALISE.includes(String(doacao.situacao))) throw new Error('Este pedido não está aguardando análise.');
    const viveiroId = String(doacao.viveiro_id);
    if (!temPermissao(ctx, 'aprovar_doacao', viveiroId)) throw new Error('Você não tem permissão para aprovar pedidos de mudas.');

    const itens = tx.findRecordsByFilter('doacao_item', 'doacao_id = {:d} && excluido = false', '', 0, 0, { d: id }).map((r: RecordPB) => paraObjeto(colecao('doacao_item'), r));
    const pedidoAprovado = new Map((corpo.itens ?? []).map((i) => [i.item_id, Number(i.qtd_aprovada)]));
    for (const [itemId, q] of pedidoAprovado) {
      const item = itens.find((i: Registro) => i.id === itemId);
      if (!item) throw new Error('Item do pedido não encontrado.');
      if (!Number.isInteger(q) || q < 0 || q > Number(item.qtd_pedida)) throw new Error('Quantidade aprovada inválida.');
    }
    const aprovados = itens.map((i: Registro) => ({
      item: i,
      qtd: pedidoAprovado.get(i.id) ?? 0,
    }));
    const situacao = situacaoAposAnalise(
      aprovados.map((a: { item: Registro; qtd: number }) => ({
        qtd_pedida: Number(a.item.qtd_pedida),
        qtd_aprovada: a.qtd,
      })),
    );
    if (situacao === 'negada' && !String(corpo.justificativa ?? '').trim()) throw new Error('Diga o motivo da recusa.');

    // Disponível de cada lote pronto do viveiro (saldo − reservas ativas).
    const doViveiro = (n: string) => todos(tx, n).filter((r) => r.viveiro_id === viveiroId);
    const lotes = doViveiro('lote_mudas');
    const disp = disponivelPorLote({
      lotesMudas: lotes,
      movimentos: doViveiro('movimento_estoque_mudas'),
      reservas: doViveiro('reserva'),
    });
    const plano = planejarReservas(
      aprovados
        .filter((a: { qtd: number }) => a.qtd > 0)
        .map((a: { item: Registro; qtd: number }) => ({
          doacao_item_id: a.item.id,
          especie_id: String(a.item.especie_id),
          quantidade: a.qtd,
        })),
      lotes
        .filter((l) => disp.has(l.id))
        .map((l) => ({
          id: l.id,
          especie_id: String(l.especie_id),
          data_semeadura: String(l.data_semeadura ?? ''),
          disponivel: disp.get(l.id) ?? 0,
        })),
    );
    if ('erro' in plano) throw new Error(plano.erro);

    const agora = hojeISO();
    const controle = {
      versao: 1,
      excluido: false,
      criado_por: ctx.id,
      atualizado_por: ctx.id,
      criado_no_aparelho_em: agora,
      viveiro_id: viveiroId,
    };
    for (const r of plano.reservas)
      gravar(tx, colecao('reserva'), {
        id: novoId(),
        ...controle,
        ...r,
        situacao: 'ativa',
      });
    for (const a of aprovados)
      gravar(tx, colecao('doacao_item'), {
        ...a.item,
        qtd_aprovada: a.qtd,
        versao: Number(a.item.versao) + 1,
        atualizado_por: ctx.id,
      });
    const novo = {
      ...doacao,
      situacao,
      analisado_por: ctx.id,
      analisado_em: agora,
      justificativa: corpo.justificativa ?? '',
      retirar_ate: null,
      versao: Number(doacao.versao) + 1,
      atualizado_por: ctx.id,
    };
    const salvo = gravar(tx, colecao('doacao'), novo);
    auditar(tx, {
      colecao: 'doacao',
      registro_id: id,
      acao: 'analisar',
      antes: { situacao: doacao.situacao },
      depois: {
        situacao,
        itens: aprovados.map((a: { item: Registro; qtd: number }) => ({
          item: a.item.id,
          aprovada: a.qtd,
        })),
        reservas: plano.reservas,
      },
      usuario_id: ctx.id,
    });
    resultado = {
      doacao: paraObjeto(colecao('doacao'), salvo),
      reservas: plano.reservas,
    };
  });
  return resultado;
}

/** Cancela as reservas ativas de um pedido (cancelado ou recusado): as mudas voltam ao catálogo. */
export function liberarReservasDoPedido(app: App, doacaoId: string, usuarioId: string, motivo: string): number {
  const itens = new Set(app.findRecordsByFilter('doacao_item', 'doacao_id = {:d}', '', 0, 0, { d: doacaoId }).map((i: RecordPB) => i.id));
  if (!itens.size) return 0;
  const ativas = app.findRecordsByFilter('reserva', "situacao = 'ativa' && excluido = false", '', 0, 0).map((r: RecordPB) => paraObjeto(colecao('reserva'), r));
  let n = 0;
  for (const r of ativas) {
    if (!itens.has(String(r.doacao_item_id))) continue;
    gravar(app, colecao('reserva'), { ...r, situacao: 'cancelada', versao: Number(r.versao) + 1 });
    auditar(app, { colecao: 'reserva', registro_id: r.id, acao: 'liberar', antes: { situacao: 'ativa' }, depois: { situacao: 'cancelada', pedido: motivo }, usuario_id: usuarioId });
    n++;
  }
  return n;
}

/**
 * A retirada das mudas não tem prazo. Traz de volta os pedidos que venceram pela regra antiga:
 * se ainda há mudas, voltam aprovados, com elas reservadas; se não há (ou se a pessoa já fez
 * outro pedido depois), voltam para a análise. Tira também a data limite dos aprovados.
 * Pode rodar quantas vezes for: só mexe no que ainda está vencido ou com data.
 */
export function reativarPedidosVencidos(app: App): { aprovados: number; em_analise: number } {
  const n = { aprovados: 0, em_analise: 0 };
  const quando = (d: Registro) => String(d.analisado_em || d.criado_no_aparelho_em || '');
  const vencidos = app
    .findRecordsByFilter('doacao', "situacao = 'expirada' && excluido = false", '', 0, 0)
    .map((r: RecordPB) => paraObjeto(colecao('doacao'), r) as Registro)
    .sort((a: Registro, b: Registro) => quando(a).localeCompare(quando(b)));
  for (const { id } of vencidos) {
    app.runInTransaction((tx: App) => {
      const d = paraObjeto(colecao('doacao'), buscar(tx, 'doacao', id)!) as Registro;
      if (d.situacao !== 'expirada') return;
      const itens = tx.findRecordsByFilter('doacao_item', 'doacao_id = {:d} && excluido = false', '', 0, 0, { d: id }).map((r: RecordPB) => paraObjeto(colecao('doacao_item'), r) as Registro);
      const doViveiro = (c: string) => todos(tx, c).filter((r) => r.viveiro_id === d.viveiro_id);
      const pedeDeNovo =
        !!d.solicitante_usuario_id &&
        todos(tx, 'doacao').some((o) => o.id !== id && o.solicitante_usuario_id === d.solicitante_usuario_id && String(o.criado_no_aparelho_em ?? '') > String(d.criado_no_aparelho_em ?? '') && !['rascunho', 'cancelada', 'negada', 'expirada'].includes(String(o.situacao)));
      const lotes = doViveiro('lote_mudas');
      const disp = disponivelPorLote({ lotesMudas: lotes, movimentos: doViveiro('movimento_estoque_mudas'), reservas: doViveiro('reserva') });
      const aprovados = itens.filter((i: Registro) => Number(i.qtd_aprovada) > 0);
      const plano = planejarReservas(
        aprovados.map((i: Registro) => ({ doacao_item_id: i.id, especie_id: String(i.especie_id), quantidade: Number(i.qtd_aprovada) })),
        lotes.filter((l) => disp.has(l.id)).map((l) => ({ id: l.id, especie_id: String(l.especie_id), data_semeadura: String(l.data_semeadura ?? ''), disponivel: disp.get(l.id) ?? 0 })),
      );
      const volta = !pedeDeNovo && aprovados.length > 0 && !('erro' in plano);
      if (volta && !('erro' in plano)) {
        for (const r of plano.reservas) gravar(tx, colecao('reserva'), { id: novoId(), ...controle('sistema', String(d.viveiro_id)), ...r, situacao: 'ativa' });
      } else {
        for (const i of itens) gravar(tx, colecao('doacao_item'), { ...i, qtd_aprovada: null, versao: Number(i.versao) + 1, atualizado_por: 'sistema' });
      }
      const situacao = volta ? situacaoAposAnalise(itens.map((i: Registro) => ({ qtd_pedida: Number(i.qtd_pedida), qtd_aprovada: Number(i.qtd_aprovada) }))) : 'enviada';
      const analise = volta ? {} : { analisado_por: '', analisado_em: null, justificativa: '', retirada_combinada: null, retirada_obs: '' };
      gravar(tx, colecao('doacao'), { ...d, ...analise, situacao, retirar_ate: null, versao: Number(d.versao) + 1, atualizado_por: 'sistema' });
      auditar(tx, {
        colecao: 'doacao',
        registro_id: id,
        acao: 'reativar',
        antes: { situacao: 'expirada', retirar_ate: d.retirar_ate, itens: itens.map((i: Registro) => ({ item: i.id, aprovada: i.qtd_aprovada })) },
        depois: { situacao, motivo: volta ? 'a retirada não tem mais prazo' : pedeDeNovo ? 'a pessoa fez outro pedido depois' : 'não há mudas suficientes agora' },
        usuario_id: 'sistema',
      });
      if (volta) n.aprovados++;
      else n.em_analise++;
    });
  }
  // Aprovados com data limite: sem ela, também os celulares com a versão antiga do app deixam retirar.
  app.runInTransaction((tx: App) => {
    for (const d of todos(tx, 'doacao')) if (d.retirar_ate && SITUACOES_APROVADAS.includes(String(d.situacao))) gravar(tx, colecao('doacao'), { ...d, retirar_ate: null, versao: Number(d.versao) + 1 });
    for (const r of todos(tx, 'reserva')) if (r.valida_ate && r.situacao === 'ativa') gravar(tx, colecao('reserva'), { ...r, valida_ate: null, versao: Number(r.versao) + 1 });
  });
  return n;
}

/** Tarefas de todo dia: avisos do patrimônio e lotes que ficam prontos (e os pedidos antigos, se algum sobrou). */
export function rotinaDiaria(app: App, hoje = hojeISO()) {
  let reativados = { aprovados: 0, em_analise: 0 };
  try {
    reativados = reativarPedidosVencidos(app);
  } catch (err) {
    console.log('pedidos vencidos: ' + String(err));
  }
  try {
    almoxAvisarPrazos(app, hoje.slice(0, 10));
  } catch (err) {
    console.log('prazos do patrimônio: ' + String(err));
  }
  return { reativados, lotes: liberarLotesProntos(app, hoje) };
}

/**
 * Mudas registradas antes de ficarem prontas: no dia indicado (pronta_em), o
 * lote entra sozinho para doação (fase "pronta"), com registro no histórico do
 * lote e na auditoria. Roda na rotina diária.
 */
export function liberarLotesProntos(app: App, hoje = hojeISO()): number {
  let n = 0;
  app.runInTransaction((tx: App) => {
    const dia = hoje.slice(0, 10);
    const agora = hojeISO();
    for (const l of lotesParaLiberar(todos(tx, 'lote_mudas'), dia) as Registro[]) {
      gravar(tx, colecao('lote_mudas'), {
        ...l,
        fase_atual: 'pronta',
        versao: Number(l.versao) + 1,
        atualizado_por: 'sistema',
      });
      gravar(tx, colecao('evento_lote_mudas'), {
        id: novoId(),
        versao: 1,
        excluido: false,
        criado_por: 'sistema',
        atualizado_por: 'sistema',
        criado_no_aparelho_em: agora,
        viveiro_id: l.viveiro_id,
        lote_mudas_id: l.id,
        tipo: 'mudanca_fase',
        data: dia,
        fase_nova: 'pronta',
        observacao: 'Pronta para ir ao campo na data indicada no registro (liberada automaticamente).',
      });
      auditar(tx, {
        colecao: 'lote_mudas',
        registro_id: l.id,
        acao: 'liberar_para_doacao',
        antes: { fase_atual: l.fase_atual },
        depois: { fase_atual: 'pronta', pronta_em: l.pronta_em },
        usuario_id: 'sistema',
      });
      n++;
    }
  });
  return n;
}

// ---------------------------------------------------------------------------
// catálogo público (sem login)

function todos(app: App, nome: string): Registro[] {
  const col = colecao(nome);
  return app.findRecordsByFilter(nome, 'excluido = false', '', 0, 0).map((r: RecordPB) => paraObjeto(col, r));
}

function dadosCatalogo(app: App): DadosCatalogo {
  return {
    especies: todos(app, 'especie'),
    nomesPopulares: todos(app, 'nome_popular'),
    viveiros: todos(app, 'viveiro'),
    lotesMudas: todos(app, 'lote_mudas'),
    movimentos: todos(app, 'movimento_estoque_mudas'),
    reservas: todos(app, 'reserva'),
    fotos: [...fotosDasMudas(app), ...todos(app, 'especie_foto')],
  };
}

/**
 * Fotos das mudas tiradas no viveiro, no formato das fotos da espécie (as
 * mais recentes primeiro). Vão para o catálogo pela rota pública de fotos.
 */
function fotosDasMudas(app: App): Livre[] {
  const lotes = new Map(todos(app, 'lote_mudas').map((l) => [l.id, l]));
  return todos(app, 'foto')
    .filter((f) => f.entidade === 'lote_mudas' && f.arquivo && lotes.has(String(f.registro_id)))
    .sort((a, b) => String(b.tirada_em ?? b.criado_no_aparelho_em ?? '').localeCompare(String(a.tirada_em ?? a.criado_no_aparelho_em ?? '')))
    .map((f) => ({
      id: f.id,
      especie_id: lotes.get(String(f.registro_id))!.especie_id,
      parte: 'muda',
      arquivo: f.arquivo,
      miniatura: f.miniatura,
      credito: 'Viveiro',
      colecao: 'foto',
      tirada_em: dataDaFoto(f),
    }));
}

/** GET /api/crads/publico/foto/{id}/{arquivo} — foto das mudas de um lote. */
export function fotoMudaPublica(app: App, id: string, arquivo: string): { chave: string; nome: string } {
  const f = buscar(app, 'foto', id);
  if (!f || f.getBool('excluido') || f.getString('entidade') !== 'lote_mudas') throw new Error('foto não encontrada');
  if (![f.getString('arquivo'), f.getString('miniatura')].includes(arquivo) || !arquivo) throw new Error('foto não encontrada');
  const lote = buscar(app, 'lote_mudas', f.getString('registro_id'));
  const especie = lote && !lote.getBool('excluido') ? buscar(app, 'especie', lote.getString('especie_id')) : null;
  if (!especie || especie.getBool('excluido')) throw new Error('foto não encontrada');
  return { chave: `${f.baseFilesPath()}/${arquivo}`, nome: arquivo };
}

/** GET /api/crads/publico/catalogo */
export function catalogoPublico(app: App) {
  // Muita gente abre ao mesmo tempo: enquanto nada muda no servidor (mesmo contador), vale o já montado.
  const chave = `${buscar(app, 'sync_contador', ID_CONTADOR)?.getInt('valor') ?? 0}|${new Date().toISOString().slice(0, 13)}`;
  const guardado = app.store().get('catalogo_publico');
  if (guardado) {
    const g = JSON.parse(String(guardado));
    if (g.chave === chave) return g.catalogo;
  }
  const d = dadosCatalogo(app);
  // resumo só com contagens: explica um catálogo vazio, sem dados pessoais
  const catalogo = {
    itens: montarCatalogo(d),
    gerado_em: new Date().toISOString(),
    regras: REGRAS_CATALOGO,
    resumo: resumoCatalogo(d),
  };
  app.store().set('catalogo_publico', JSON.stringify({ chave, catalogo }));
  return catalogo;
}

type Livre = { id: string; [k: string]: unknown };

function rastreioDe(app: App, lote: Livre, cache: Partial<Record<string, Livre[]>> = {}) {
  const pegar = (n: string) => (cache[n] ??= todos(app, n));
  return montarRastreio(lote, {
    viveiros: pegar('viveiro'),
    lotesSementes: pegar('lote_sementes'),
    ligacoes: pegar('lote_sementes_coleta'),
    coletas: pegar('coleta'),
    matrizes: pegar('matriz'),
    municipios: pegar('municipio'),
  });
}

/** GET /api/crads/publico/especie/{id} — ficha, fotos e lotes prontos com rastreio. */
export function especiePublica(app: App, id: string) {
  const d = dadosCatalogo(app);
  const e = d.especies.find((x) => x.id === id);
  if (!e) throw new Error('Espécie não encontrada no catálogo.');
  const disp = disponivelPorLote(d);
  const viveiros = new Map(d.viveiros.map((v) => [v.id, String(v.nome)]));
  const cache: Partial<Record<string, Livre[]>> = { viveiro: d.viveiros };
  const lotes = d.lotesMudas
    .filter((l) => l.especie_id === id && (disp.get(l.id) ?? 0) > 0)
    .map((l) => ({
      disponivel: disp.get(l.id),
      viveiro: viveiros.get(String(l.viveiro_id)) ?? '',
      rastreio: rastreioDe(app, l, cache),
    }));
  return {
    ficha: fichaPublica(e),
    nomes_populares: d.nomesPopulares.filter((n) => n.especie_id === id).map((n) => String(n.nome)),
    fotos: d.fotos
      .filter((f) => f.especie_id === id && f.arquivo)
      .map((f) => ({
        id: f.id,
        parte: f.parte,
        arquivo: f.arquivo,
        miniatura: f.miniatura,
        credito: f.credito ?? '',
        data: dataDaFoto(f),
        ...(f.colecao ? { colecao: f.colecao } : {}),
      })),
    lotes,
  };
}

/** GET /api/crads/publico/transparencia — totais e mapa dos plantios, sem dados pessoais. */
export function transparencia(app: App) {
  const t = (n: string) => todos(app, n);
  return {
    ...montarTransparencia({
      viveiros: [],
      especies: t('especie'),
      nomesPopulares: t('nome_popular'),
      matrizes: [],
      coletas: [],
      lotesSementes: [],
      ligacoes: [],
      movSementes: [],
      lotesMudas: [],
      eventosMudas: [],
      movMudas: [],
      doacoes: t('doacao'),
      doacaoItens: t('doacao_item'),
      doacaoItemLotes: [],
      historicoProgramas: t('doacao_programa_historico'),
      plantios: t('plantio'),
      plantioItens: t('plantio_item'),
      monitoramentos: t('monitoramento'),
      monitoramentoItens: t('monitoramento_item'),
    }),
    gerado_em: new Date().toISOString(),
  };
}

/** GET /api/crads/publico/rastreio/{codigo} — de onde vieram as mudas de um lote. */
export function rastreioPublico(app: App, codigo: string) {
  let rec: RecordPB;
  try {
    rec = app.findFirstRecordByFilter('lote_mudas', 'codigo = {:c} && excluido = false', { c: codigo.trim().toUpperCase() });
  } catch {
    throw new Error('Lote não encontrado.');
  }
  return rastreioDe(app, paraObjeto(colecao('lote_mudas'), rec));
}

// ---------------------------------------------------------------------------
// alterações feitas pelo superusuário no painel do PocketBase

const NOMES = new Set(COLECOES.map((c) => c.nome));

/** Antes de gravar pelo painel: sobe versão e seq (para chegar aos aparelhos). */
export function antesDeGravarPeloPainel(app: App, rec: RecordPB, criando: boolean) {
  const nome = rec.collection().name;
  if (!NOMES.has(nome)) return;
  if (criando && !rec.id) rec.set('id', novoId());
  rec.set('versao', (rec.getInt('versao') as number) + 1);
  rec.set('seq', proximoSeq(app));
}

export function auditarPainel(app: App, rec: RecordPB, acao: string, quem: string) {
  const nome = rec.collection().name;
  if (!NOMES.has(nome)) return;
  auditar(app, {
    colecao: nome,
    registro_id: rec.id,
    acao: `${acao}_painel`,
    antes: null,
    depois: paraObjeto(colecao(nome), rec),
    usuario_id: quem,
  });
}

export const COLECOES_SINCRONIZADAS = COLECOES.map((c) => c.nome);

// ---------------------------------------------------------------------------
// avisos com o app fechado (Web Push): o PocketBase decide quem recebe; o
// carteiro (servidor/push/push.mjs) criptografa e entrega

/** POST /api/crads/push/inscrever — guarda a inscrição deste celular. */
export function inscreverPush(app: App, auth: RecordPB, corpo: { endpoint?: string; keys?: { p256dh?: string; auth?: string } }) {
  const endpoint = String(corpo.endpoint ?? '');
  if (!/^https:\/\//.test(endpoint) || !corpo.keys?.p256dh || !corpo.keys?.auth) throw new Error('Inscrição inválida.');
  let rec: RecordPB;
  try {
    rec = app.findFirstRecordByFilter('inscricao_push', 'endpoint = {:e}', {
      e: endpoint,
    });
  } catch {
    rec = new Record(app.findCollectionByNameOrId('inscricao_push'));
    rec.set('id', novoId());
  }
  rec.set('usuario_id', auth.id);
  rec.set('endpoint', endpoint);
  rec.set('p256dh', corpo.keys.p256dh);
  rec.set('auth', corpo.keys.auth);
  app.save(rec);
  return { ok: true };
}

/** POST /api/crads/push/sair — o celular deixa de receber (ao sair da conta). */
export function sairPush(app: App, auth: RecordPB, corpo: { endpoint?: string }) {
  for (const r of app.findRecordsByFilter('inscricao_push', 'endpoint = {:e} && usuario_id = {:u}', '', 0, 0, { e: String(corpo.endpoint ?? ''), u: auth.id })) app.delete(r);
  return { ok: true };
}

/**
 * POST /api/crads/push/testar — aviso de teste para os aparelhos de quem pediu, depois de
 * `atraso` segundos (dá tempo de apagar a tela). Diz onde a corrente quebrou, se quebrou:
 * aparelho sem inscrição ou carteiro do servidor parado.
 */
export function testarPush(app: App, auth: RecordPB, corpo: { endpoint?: string; atraso?: number }) {
  const minhas = app.findRecordsByFilter('inscricao_push', 'usuario_id = {:u}', '', 0, 0, { u: auth.id }) as RecordPB[];
  const desteAparelho = minhas.some((i) => i.getString('endpoint') === String(corpo.endpoint ?? ''));
  if (!minhas.length) return { ok: false, motivo: 'sem_inscricao', aparelhos: 0, desteAparelho };
  const atraso = Math.max(0, Math.min(60, Number(corpo.atraso) || 0));
  const envios = minhas.map((i) => ({
    inscricao: {
      endpoint: i.getString('endpoint'),
      keys: { p256dh: i.getString('p256dh'), auth: i.getString('auth') },
    },
    titulo: 'Teste de aviso do CRAD',
    texto: 'Se você ouviu o som, os avisos com o app fechado estão funcionando.',
    rota: '/configuracoes',
  }));
  const url = ($os?.getenv?.('CRADS_PUSH_URL') as string) || 'http://127.0.0.1:8091/enviar';
  try {
    const r = $http.send({
      url,
      method: 'POST',
      body: JSON.stringify({ envios, atraso }),
      headers: { 'content-type': 'application/json' },
      timeout: 5,
    });
    if (r.statusCode !== 200)
      return {
        ok: false,
        motivo: 'carteiro',
        aparelhos: minhas.length,
        desteAparelho,
        detalhe: `carteiro respondeu ${r.statusCode}`,
      };
  } catch (err) {
    return {
      ok: false,
      motivo: 'carteiro',
      aparelhos: minhas.length,
      desteAparelho,
      detalhe: String(err),
    };
  }
  auditar(app, {
    colecao: 'inscricao_push',
    registro_id: auth.id,
    acao: 'teste_aviso',
    antes: null,
    depois: { aparelhos: minhas.length, atraso },
    usuario_id: auth.id,
  });
  return { ok: true, aparelhos: minhas.length, desteAparelho, atraso };
}

/** Quem recebe aviso desta mudança (mesma regra dos avisos com o app aberto). */
export function enviosPush(app: App, nome: string, antesRec: RecordPB | null, depoisRec: RecordPB) {
  if (!existeColecao(nome)) return [];
  const col = colecao(nome);
  const depois = paraObjeto(col, depoisRec);
  const antes = antesRec ? paraObjeto(col, antesRec) : undefined;
  const porUsuario = new Map<string, RecordPB[]>();
  for (const i of app.findRecordsByFilter('inscricao_push', "id != ''", '', 0, 0)) {
    const u = i.getString('usuario_id');
    (porUsuario.get(u) ?? porUsuario.set(u, []).get(u)!).push(i);
  }
  const envios: {
    inscricao: { endpoint: string; keys: { p256dh: string; auth: string } };
    titulo: string;
    texto: string;
    rota: string;
  }[] = [];
  for (const [usuarioId, inscricoes] of porUsuario) {
    const u = buscar(app, 'users', usuarioId);
    if (!u) continue;
    const ctx = contextoDe(app, u);
    // Só avisa de registro que a pessoa pode ver.
    if (!podeLer(ctx, col, depois)) continue;
    const n = notificacaoPara(nome, antes, depois, ctx);
    if (!n) continue;
    for (const i of inscricoes)
      envios.push({
        inscricao: {
          endpoint: i.getString('endpoint'),
          keys: { p256dh: i.getString('p256dh'), auth: i.getString('auth') },
        },
        ...n,
      });
  }
  return envios;
}

// ---------------------------------------------------------------- perfil na tabela de usuários

const NOME_PERFIL: Record<string, string> = {
  coletor: 'Coletor',
  viveirista: 'Viveirista',
  gestor: 'Gestor',
};

/** Texto que diz quem a pessoa é, para a coluna "perfil" dos usuários no painel do servidor
 * (ex.: "Gestor (CRAD Palmas) · Coletor (CRAD Araguaína) · Solicitante · Administrador").
 * Os perfis de verdade ficam em usuario_viveiro; esta coluna é só um espelho, refeito a cada mudança. */
export function textoPerfil(app: App, usuarioId: string, gestorGeral: boolean, solicitante: boolean, almox = '', autoriza = false): string {
  const nomeViveiro = (id: string) => {
    const v = buscar(app, 'viveiro', id);
    return v ? v.getString('nome') : 'viveiro';
  };
  const partes: string[] = [];
  const vinculos = app.findRecordsByFilter('usuario_viveiro', 'usuario_id = {:u} && excluido = false', '', 0, 0, { u: usuarioId }) as RecordPB[];
  for (const v of vinculos) partes.push(`${NOME_PERFIL[v.getString('perfil')] ?? v.getString('perfil')} (${nomeViveiro(v.getString('viveiro_id'))})`);
  const pedidos = app.findRecordsByFilter('pedido_acesso', "usuario_id = {:u} && excluido = false && situacao = 'pendente'", '', 0, 0, { u: usuarioId }) as RecordPB[];
  for (const p of pedidos) partes.push(`${NOME_PERFIL[p.getString('perfil')] ?? p.getString('perfil')} (${nomeViveiro(p.getString('viveiro_id'))}, aguardando aprovação)`);
  partes.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  if (solicitante) partes.push('Solicitante');
  if (almox === 'almoxarife') partes.push('Almoxarife');
  if (almox === 'pede_almox') partes.push('Pede ao almoxarifado');
  if (autoriza) partes.push('Autoriza pedidos do almoxarifado');
  if (gestorGeral) partes.push('Administrador');
  return partes.length ? partes.join(' · ') : 'Sem perfil';
}

export function atualizarPerfil(app: App, usuarioId: string) {
  if (!usuarioId) return;
  let u: RecordPB;
  try {
    u = app.findRecordById('users', usuarioId);
  } catch {
    return;
  }
  const texto = textoPerfil(app, usuarioId, u.getBool('gestor_geral'), u.getBool('solicitante'), u.getString('almox'), u.getBool('almox_autoriza'));
  if (u.getString('perfil') === texto) return;
  u.set('perfil', texto);
  // sem ganchos: não volta a disparar a atualização do próprio usuário
  app.unsafeWithoutHooks().save(u);
}

/** Refaz a coluna de todos (ao ligar o servidor: cobre quem já existia antes dela). */
export function atualizarPerfis(app: App): number {
  const usuarios = app.findRecordsByFilter('users', '', '', 0, 0) as RecordPB[];
  for (const u of usuarios) atualizarPerfil(app, u.id);
  return usuarios.length;
}

// ---------------------------------------------------------------- manual do viveirista

/** Manuais que já vêm com o servidor (PDF em deploy/manuais). Entram uma vez; o gestor pode trocar ou tirar. */
export const MANUAIS_INICIAIS = [
  {
    id: 'manualpequiga03',
    titulo: 'Germinação de Pequi',
    resumo: 'Quebra de dormência dos caroços com ácido giberélico (GA3): preparo, tratamento, semeadura e acompanhamento.',
    assunto: 'germinacao',
    nome_cientifico: 'Caryocar brasiliense',
    fonte: 'PEREIRA, A. V. et al. Quebra da dormência de sementes de pequi. Planaltina, DF: Embrapa Cerrados, 2004 (Boletim de Pesquisa e Desenvolvimento, 136).',
    arquivo: 'germinacao-pequi.pdf',
  },
];

/** Ao ligar: cadastra os manuais iniciais que nunca existiram aqui (excluído ou apagado de vez não volta). */
export function semearManuais(app: App, pasta: string, arquivoDe: (caminho: string) => unknown): number {
  let n = 0;
  for (const m of MANUAIS_INICIAIS) {
    const jaTeve =
      buscar(app, 'manual', m.id) ||
      app.findRecordsByFilter('auditoria', 'registro_id = {:r}', '', 1, 0, {
        r: m.id,
      }).length;
    if (jaTeve) continue;
    app.runInTransaction((tx: App) => {
      const especie = tx.findRecordsByFilter('especie', 'nome_cientifico = {:n} && excluido = false', '', 1, 0, { n: m.nome_cientifico })[0];
      const reg = {
        id: m.id,
        versao: 1,
        excluido: false,
        criado_no_aparelho_em: hojeISO(),
        titulo: m.titulo,
        resumo: m.resumo,
        assunto: m.assunto,
        fonte: m.fonte,
        especie_id: especie ? especie.id : null,
      };
      const rec = gravar(tx, colecao('manual'), reg as Registro);
      rec.set('arquivo', arquivoDe(`${pasta}/${m.arquivo}`));
      tx.save(rec);
      auditar(tx, {
        colecao: 'manual',
        registro_id: m.id,
        acao: 'criar',
        antes: null,
        depois: { titulo: m.titulo, arquivo: m.arquivo },
        usuario_id: '',
      });
    });
    n++;
  }
  return n;
}

// ---------------------------------------------------------------- comprovação do plantio

const soDigitos = (v: unknown) => String(v ?? '').replace(/\D/g, '');

/**
 * Pedidos da mesma pessoa: pela conta, pela ficha ou pelo mesmo CPF/CNPJ (no balcão cada
 * pedido cria uma ficha nova). Só o servidor compara documentos; o aparelho não vê.
 */
/** Itens do pedido acima do que o viveiro tem disponível agora (saldo dos lotes prontos − reservas ativas). */
const NOME_DO_PAI: Record<string, string> = { lote_mudas: 'lote de mudas', lote_sementes: 'lote de sementes', doacao: 'pedido', matriz: 'árvore', coleta: 'coleta', plantio: 'plantio', especie: 'espécie', viveiro: 'viveiro', pessoa: 'pessoa' };

/**
 * Registro novo que aponta para um cadastro obrigatório (o "pai") que o servidor não tem —
 * por exemplo, a entrada de mudas de um lote que foi recusado no mesmo envio. Recusa, para
 * não ficar registro órfão. (O pai excluído, na lixeira, conta como existente.)
 */
export function paiAusente(app: App, nomeColecao: string, dados: Registro): string | null {
  if (!existeColecao(nomeColecao) || colecao(nomeColecao).natureza !== 'evento') return null;
  for (const c of colecao(nomeColecao).campos) {
    if (c.tipo !== 'ref' || !c.obrigatorio || !c.ref || c.ref === 'especie' || !existeColecao(c.ref)) continue;
    const id = String(dados[c.nome] ?? '');
    if (id && !buscar(app, c.ref, id)) return `Não foi registrado porque o ${NOME_DO_PAI[c.ref] ?? 'cadastro'} de origem não está no servidor (foi recusado ou apagado). Confira e registre de novo.`;
  }
  return null;
}

/** A perda (mudas) ou o descarte/teste (sementes) passa do saldo que o servidor tem do lote? Devolve o motivo. */
export function saidaAcimaDoSaldo(app: App, nomeColecao: string, dados: Registro): string | null {
  const doLote = (col: string, campo: string, id: string) => app.findRecordsByFilter(col, `${campo} = {:l} && excluido = false`, '', 0, 0, { l: id }).map((r: RecordPB) => paraObjeto(colecao(col), r));
  if (nomeColecao === 'almox_mov' && (dados.tipo === 'saida' || (dados.tipo === 'acerto' && Number(dados.quantidade) < 0))) {
    const id = String(dados.item_id ?? '');
    const item = buscar(app, 'almox_item', id);
    if (!item) return null;
    const saldo = saldosAlmox(doLote('almox_mov', 'item_id', id) as never).get(id) ?? 0;
    const q = Math.abs(Number(dados.quantidade ?? 0));
    if (q > saldo + 1e-9) return `A ${dados.tipo === 'saida' ? 'saída' : 'baixa'} de ${quantidadeAlmox(q, item.getString('unidade'))} de ${item.getString('nome')} não foi registrada: o almoxarifado tem ${quantidadeAlmox(Math.max(0, saldo), item.getString('unidade'))} (outra pessoa já registrou uma saída). Confira e registre de novo.`;
  }
  if (nomeColecao === 'movimento_estoque_mudas' && ['perda', 'saida_doacao', 'transferencia'].includes(String(dados.tipo))) {
    const id = String(dados.lote_mudas_id ?? '');
    const lote = buscar(app, 'lote_mudas', id);
    if (!lote) return null;
    const saldo = saldoMudas(doLote('movimento_estoque_mudas', 'lote_mudas_id', id) as never);
    const q = Math.abs(Number(dados.quantidade ?? 0));
    if (q > saldo)
      return `${dados.tipo === 'perda' ? 'A perda' : 'A saída'} de ${numBR(q)} mudas no lote ${lote.getString('codigo')} não foi registrada: o lote tem ${numBR(Math.max(0, saldo))} mudas (outra pessoa já registrou uma saída). Confira o lote e registre de novo.`;
  }
  if (nomeColecao === 'movimento_sementes' && (dados.tipo === 'descarte' || dados.tipo === 'teste')) {
    const id = String(dados.lote_sementes_id ?? '');
    const lote = buscar(app, 'lote_sementes', id);
    if (!lote) return null;
    const b = bloqueioSaida(saldoSementes(doLote('movimento_sementes', 'lote_sementes_id', id) as never), { g: Math.abs(Number(dados.quantidade_g ?? 0)), unid: Math.abs(Number(dados.quantidade_unid ?? 0)) });
    if (b) return `O ${dados.tipo === 'teste' ? 'teste' : 'descarte'} no lote ${lote.getString('codigo')} não foi registrado: ${b} (outra pessoa já usou estas sementes). Confira o lote e registre de novo.`;
  }
  return null;
}

function acimaDoEstoque(app: App, viveiroId: string, itens: Registro[]): string[] {
  // só os lotes das espécies pedidas: o servidor não lê o viveiro inteiro a cada pedido
  const ler = (n: string, filtro: string, p: Record<string, unknown>) => app.findRecordsByFilter(n, `${filtro} && excluido = false`, '', 0, 0, p).map((r: RecordPB) => paraObjeto(colecao(n), r)) as Registro[];
  const lotes = [...new Set(itens.map((i) => String(i.especie_id)))].flatMap((e) => ler('lote_mudas', 'viveiro_id = {:v} && especie_id = {:e}', { v: viveiroId, e }));
  const doLote = (n: string) => lotes.flatMap((l) => ler(n, 'lote_mudas_id = {:l}', { l: l.id }));
  const porLote = disponivelPorLote({ lotesMudas: lotes, movimentos: doLote('movimento_estoque_mudas'), reservas: doLote('reserva') });
  const porEspecie = new Map<string, number>();
  for (const l of lotes) if (porLote.has(l.id)) porEspecie.set(String(l.especie_id), (porEspecie.get(String(l.especie_id)) ?? 0) + (porLote.get(l.id) ?? 0));
  const especies = new Set(itens.map((i) => String(i.especie_id)));
  const nomes = new Map<string, string>();
  for (const n of todos(app, 'nome_popular')) if (especies.has(String(n.especie_id)) && !nomes.has(String(n.especie_id))) nomes.set(String(n.especie_id), String(n.nome));
  for (const e of especies)
    if (!nomes.has(e)) {
      const esp = buscar(app, 'especie', e);
      if (esp) nomes.set(e, String(esp.get('nome_cientifico')));
    }
  // a mesma espécie em duas linhas: vale a soma
  const pedidos = [...especies].map((e) => ({
    especie_id: e,
    quantidade: itens.filter((i) => String(i.especie_id) === e).reduce((s, i) => s + (Number(i.qtd_pedida) || 0), 0),
  }));
  return bloqueiosPedido(pedidos, porEspecie, nomes).filter((b) => b.startsWith('Há '));
}

function pedidosDaPessoa(app: App, usuarioId: string, pessoaId: string): Registro[] {
  const pessoas = new Set<string>(pessoaId ? [pessoaId] : []);
  if (usuarioId) for (const p of app.findRecordsByFilter('pessoa', 'usuario_id = {:u} && excluido = false', '', 0, 0, { u: usuarioId })) pessoas.add(p.id);
  const documentos = new Set<string>();
  for (const id of pessoas)
    for (const dp of app.findRecordsByFilter('dados_pessoais', 'pessoa_id = {:p}', '', 0, 0, { p: id })) {
      const doc = soDigitos(dp.getString('documento'));
      if (doc.length >= 11) documentos.add(doc);
    }
  if (documentos.size) for (const dp of todos(app, 'dados_pessoais')) if (documentos.has(soDigitos(dp.documento))) pessoas.add(String(dp.pessoa_id));
  return todos(app, 'doacao').filter((d) => (usuarioId && d.solicitante_usuario_id === usuarioId) || pessoas.has(String(d.solicitante_pessoa_id)));
}

/** Retiradas da pessoa sem plantio comprovado com foto (fora do Plantando Água). */
export function pendenciasPlantio(app: App, usuarioId: string, pessoaId: string): Registro[] {
  const doacoes = pedidosDaPessoa(app, usuarioId, pessoaId);
  if (!doacoes.some((d) => d.situacao === 'retirada')) return [];
  const ids = new Set(doacoes.map((d) => d.id));
  const plantios = todos(app, 'plantio').filter((p) => ids.has(String(p.doacao_id)));
  const dosPlantios = new Set(plantios.map((p) => p.id));
  const fotos = todos(app, 'foto').filter((f) => f.entidade === 'plantio' && dosPlantios.has(String(f.registro_id)));
  const historico = todos(app, 'doacao_programa_historico').filter((h) => ids.has(String(h.doacao_id)));
  return retiradasSemComprovacao(doacoes, plantios, fotos, historico) as Registro[];
}

/**
 * POST /api/crads/doacao/pendencias-plantio — antes de começar um pedido: falta comprovar
 * algum plantio? Sem `documento`, de quem está usando o app; com ele (equipe no balcão),
 * da pessoa com esse CPF/CNPJ. Devolve só os códigos dos pedidos.
 */
export function consultarPendenciasPlantio(app: App, auth: RecordPB, corpo: { documento?: string }) {
  const ctx = contextoDe(app, auth);
  const documento = soDigitos(corpo.documento);
  let pendentes: Registro[];
  if (documento) {
    const equipe = ctx.gestorGeral || Object.values(ctx.perfisPorViveiro).some((ps) => ps.length > 0);
    if (!equipe) throw new Error('Só a equipe consulta pelo documento.');
    const pessoa = todos(app, 'dados_pessoais').find((dp) => soDigitos(dp.documento) === documento);
    pendentes = pessoa ? pendenciasPlantio(app, '', String(pessoa.pessoa_id)) : [];
  } else pendentes = pendenciasPlantio(app, auth.id, '');
  return {
    pendentes: pendentes.map((d) => ({
      id: d.id,
      codigo: String(d.codigo ?? ''),
    })),
    mensagem: pendentes.length ? mensagemSemComprovacao(pendentes) : '',
  };
}

/** Chamado pelos ganchos de gravação: manda os avisos ao carteiro (falha nunca atrapalha a gravação). */
export function avisarPush(app: App, nome: string, antesRec: RecordPB | null, depoisRec: RecordPB) {
  try {
    const envios = enviosPush(app, nome, antesRec, depoisRec);
    if (!envios.length) return 0;
    const url = ($os?.getenv?.('CRADS_PUSH_URL') as string) || 'http://127.0.0.1:8091/enviar';
    const r = $http.send({
      url,
      method: 'POST',
      body: JSON.stringify({ envios }),
      headers: { 'content-type': 'application/json' },
      timeout: 5,
    });
    const mortas: string[] = (r?.json?.mortas as string[]) ?? [];
    for (const e of mortas) for (const rec of app.findRecordsByFilter('inscricao_push', 'endpoint = {:e}', '', 0, 0, { e })) app.delete(rec);
    return envios.length;
  } catch (err) {
    console.log('aviso no celular não enviado: ' + String(err));
    return 0;
  }
}

// ---------------------------------------------------------------------------
// lote de sementes automático: cada coleta vira um lote sozinha

/** Cria o lote da coleta, se ainda não tiver (e se a espécie já for conhecida). Devolve o id do lote ou null. */
export function loteAutomatico(app: App, coletaId: string): string | null {
  let criado: string | null = null;
  app.runInTransaction((tx: App) => {
    const rec = buscar(tx, 'coleta', coletaId);
    if (!rec || rec.getBool('excluido')) return;
    const coleta = paraObjeto(colecao('coleta'), rec);
    if (tx.findRecordsByFilter('lote_sementes_coleta', 'coleta_id = {:c} && excluido = false', '', 1, 0, { c: coletaId }).length) return;
    let especie = String(coleta.especie_id ?? '');
    if (!especie && coleta.matriz_id) especie = buscar(tx, 'matriz', String(coleta.matriz_id))?.getString('especie_id') ?? '';
    if (!especie) return; // matriz ainda sem espécie: o lote nasce quando ela for identificada
    const l = loteDaColeta(coleta as Record<string, unknown>);
    const autor = String(coleta.criado_por ?? '');
    const viveiroId = String(coleta.viveiro_id ?? '');
    const ano = Number(l.data_formacao.slice(0, 4)) || new Date().getFullYear();
    const lote = {
      id: novoId(),
      ...controle(autor, viveiroId),
      codigo: formatarCodigo('LS', ano, reservarNumeros(tx, 'LS', ano, 1).inicio),
      especie_id: especie,
      origem: 'coleta',
      observacao_origem: l.observacao,
      data_formacao: l.data_formacao,
      peso_g: l.peso_g,
      // a medida da coleta: é nela que o lote é transferido
      material: coleta.material === 'fruto' ? 'fruto' : 'semente',
      material_unidade: ['g', 'kg', 'litros', 'frutos', 'unidades'].includes(String(coleta.unidade)) ? coleta.unidade : null,
      material_qtd: Number(coleta.quantidade) || null,
      situacao: 'armazenado',
    };
    gravar(tx, colecao('lote_sementes'), lote);
    gravar(tx, colecao('lote_sementes_coleta'), {
      id: novoId(),
      ...controle(autor, viveiroId),
      lote_sementes_id: lote.id,
      coleta_id: coletaId,
      quantidade: coleta.quantidade ?? null,
    });
    gravar(tx, colecao('movimento_sementes'), {
      id: novoId(),
      ...controle(autor, viveiroId),
      lote_sementes_id: lote.id,
      tipo: 'entrada',
      quantidade_g: l.entrada_g,
      quantidade_unid: l.entrada_unid || null,
      data: l.data_formacao,
      observacao: l.observacao,
    });
    auditar(tx, {
      colecao: 'lote_sementes',
      registro_id: lote.id,
      acao: 'lote_automatico',
      antes: null,
      depois: { coleta: coletaId, codigo: lote.codigo },
      usuario_id: autor,
    });
    criado = lote.id;
  });
  return criado;
}

/** Coletas ainda sem lote (as antigas, ou de matriz que acabou de ser identificada): cria os lotes. */
export function lotesAutomaticosPendentes(app: App, filtro = 'excluido = false'): number {
  let n = 0;
  for (const c of app.findRecordsByFilter('coleta', filtro, 'created', 0, 0)) {
    try {
      if (loteAutomatico(app, c.id)) n++;
    } catch (err) {
      console.log('lote automático não criado para a coleta ' + c.id + ': ' + String(err));
    }
  }
  return n;
}

/** Só quem cuida das espécies pede ao servidor para baixar a lista oficial. */
export function exigirPermissaoEspecies(app: App, auth: RecordPB) {
  if (!temPermissao(contextoDe(app, auth), 'especies')) throw new Error('Só quem cuida das espécies pode atualizar a lista oficial.');
}

// ---------------------------------------------------------------------------
// e-mail para quem pediu, depois da retirada das mudas

/** Quanto tempo esperar o termo em PDF (enviado do aparelho depois do registro) antes de mandar sem ele. */
const ESPERA_TERMO_MS = 6 * 3600_000;
const MAX_TENTATIVAS_EMAIL = 6;
/** Retirada antiga (o e-mail nunca saiu, ex.: Gmail ainda não configurado): não manda mais. */
const VALIDADE_EMAIL_MS = 15 * 24 * 3600_000;

function enfileirarEmailRetirada(app: App, retirada: Registro) {
  if (
    app.findRecordsByFilter('email_fila', 'retirada_id = {:r}', '', 1, 0, {
      r: retirada.id,
    }).length
  )
    return;
  const rec = new Record(app.findCollectionByNameOrId('email_fila'));
  rec.set('id', novoId());
  rec.set('retirada_id', retirada.id);
  rec.set('doacao_id', String(retirada.doacao_id ?? ''));
  rec.set('situacao', 'aguardando');
  rec.set('tentativas', 0);
  app.save(rec);
}

/** Assinatura de uma pessoa da equipe (ou, se ainda não preencheu, o nome dela e o viveiro). */
export function assinaturaDe(app: App, usuarioId: string, viveiro = ''): AssinaturaEmail {
  const u = usuarioId ? buscar(app, 'users', usuarioId) : null;
  const nome = String(u?.getString('name') ?? '').trim() || 'Equipe do CRAD';
  let a: Partial<AssinaturaEmail> = {};
  try {
    a = (JSON.parse(String(u?.getString('assinatura_email') || 'null')) ?? {}) as Partial<AssinaturaEmail>;
  } catch {
    a = {};
  }
  if (a && String(a.nome ?? '').trim())
    return {
      nome: String(a.nome),
      cargo: String(a.cargo ?? ''),
      linhas: String(a.linhas ?? ''),
      site: String(a.site ?? ''),
      telefone: String(a.telefone ?? ''),
    };
  return {
    nome,
    linhas: [viveiro, 'Centro de Recuperação de Áreas Degradadas (CRAD)'].filter(Boolean).join('\n'),
    telefone: String(a?.telefone ?? ''),
  };
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function deBase64(s: string): number[] {
  const limpo = s.replace(/[^A-Za-z0-9+/]/g, '');
  const out: number[] = [];
  for (let i = 0; i + 1 < limpo.length; i += 4) {
    const n = (B64.indexOf(limpo[i]) << 18) | (B64.indexOf(limpo[i + 1]) << 12) | ((B64.indexOf(limpo[i + 2] ?? 'A') & 63) << 6) | (B64.indexOf(limpo[i + 3] ?? 'A') & 63);
    out.push((n >> 16) & 255);
    if (i + 2 < limpo.length) out.push((n >> 8) & 255);
    if (i + 3 < limpo.length) out.push(n & 255);
  }
  return out;
}

/** A logomarca da instituição (Ajustes), em bytes, para ir dentro do e-mail. */
function logomarcaEmBytes(app: App): { bytes: number[]; nome: string } | null {
  const v = logomarcaPublica(app).logomarca as { imagem?: string } | null;
  const m = /^data:image\/(png|jpeg);base64,(.+)$/.exec(String(v?.imagem ?? ''));
  return m
    ? {
        bytes: deBase64(m[2]),
        nome: m[1] === 'jpeg' ? 'logomarca.jpg' : 'logomarca.png',
      }
    : null;
}

function mailerConfigurado(app: App): boolean {
  const st = app.settings();
  return !!st?.smtp?.enabled && !!st?.meta?.senderAddress;
}

/** Monta e envia um e-mail (com a logomarca dentro e anexos do armazenamento de arquivos). */
function mandarEmail(app: App, para: string, conteudo: { assunto: string; html: string; texto: string }, logo: { bytes: number[]; nome: string } | null, anexos: { nome: string; chave: string }[] = []) {
  const st = app.settings();
  const fsys = app.newFilesystem();
  const abertos: any[] = [];
  const temporario = logo ? `crads_email/${novoId()}-${logo.nome}` : '';
  try {
    const msg = new MailerMessage({
      from: {
        address: st.meta.senderAddress,
        name: st.meta.senderName || 'CRAD',
      },
      to: [{ address: para }],
      subject: conteudo.assunto,
      html: logo ? conteudo.html.split('cid:logomarca').join(`cid:${logo.nome}`) : conteudo.html,
      text: conteudo.texto,
    });
    if (logo) {
      fsys.upload(logo.bytes, temporario);
      const r = fsys.getReader(temporario);
      abertos.push(r);
      msg.inlineAttachments = { [logo.nome]: r };
    }
    if (anexos.length) {
      const att: { [nome: string]: any } = {};
      for (const a of anexos) {
        const r = fsys.getReader(a.chave);
        abertos.push(r);
        att[a.nome] = r;
      }
      msg.attachments = att;
    }
    app.newMailClient().send(msg);
  } finally {
    for (const r of abertos) {
      try {
        r.close();
      } catch {
        /* já fechado */
      }
    }
    if (temporario) {
      try {
        fsys.delete(temporario);
      } catch {
        /* nada a apagar */
      }
    }
    fsys.close();
  }
}

/**
 * Manda os e-mails da fila (a cada 5 minutos e quando o termo em PDF chega).
 * Plantando Água não recebe; sem e-mail de quem pediu, fica registrado.
 */
/** `forcar`: pedido pela equipe na ficha (não espera o termo e vale para retirada antiga). */
export function enviarEmailsPendentes(app: App, agora = hojeISO(), soRetirada = '', forcar = false) {
  const r = {
    enviados: 0,
    dispensados: 0,
    sem_email: 0,
    falhas: 0,
    aguardando: 0,
  };
  const fila = app.findRecordsByFilter('email_fila', soRetirada ? "situacao = 'aguardando' && retirada_id = {:r}" : "situacao = 'aguardando'", 'created', 50, 0, { r: soRetirada });
  for (const item of fila) {
    const marcar = (situacao: string, extra: { [k: string]: unknown } = {}) => {
      item.set('situacao', situacao);
      for (const [k, v] of Object.entries(extra)) item.set(k, v);
      app.save(item);
    };
    const ret = buscar(app, 'retirada', item.getString('retirada_id'));
    const doacaoRec = buscar(app, 'doacao', item.getString('doacao_id'));
    if (!ret || ret.getBool('excluido') || !doacaoRec || doacaoRec.getBool('excluido')) {
      marcar('cancelado', { erro: 'A retirada ou o pedido foi apagado.' });
      continue;
    }
    const doacao = paraObjeto(colecao('doacao'), doacaoRec);
    if (marcadaNoPrograma(todos(app, 'doacao_programa_historico'), doacao.id, PROGRAMA_SEM_COMPROVACAO)) {
      marcar('dispensado', {
        erro: 'Plantando Água: não precisa comprovar o plantio.',
      });
      r.dispensados++;
      continue;
    }
    // para quem: a conta de quem pediu pelo app, ou o e-mail anotado no balcão
    let para = '';
    if (doacao.solicitante_usuario_id) para = String(buscar(app, 'users', String(doacao.solicitante_usuario_id))?.getString('email') ?? '');
    if (!emailValido(para) && doacao.solicitante_pessoa_id) {
      const dp = app.findRecordsByFilter('dados_pessoais', 'pessoa_id = {:p} && excluido = false', '', 1, 0, { p: String(doacao.solicitante_pessoa_id) })[0];
      para = String(dp?.getString('email') ?? '').trim();
    }
    if (!emailValido(para)) {
      marcar('sem_email', { erro: 'Quem pediu não tem e-mail registrado.' });
      r.sem_email++;
      continue;
    }
    const termo = ret.getString('termo_pdf');
    const criada = new Date(String(ret.getString('created')).replace(' ', 'T')).getTime();
    if (!forcar && new Date(agora).getTime() - criada > VALIDADE_EMAIL_MS) {
      marcar('cancelado', {
        erro: 'Retirada com mais de 15 dias: o e-mail não foi mandado.',
      });
      continue;
    }
    if (!forcar && !termo && new Date(agora).getTime() - criada < ESPERA_TERMO_MS) {
      r.aguardando++;
      continue;
    }
    if (!mailerConfigurado(app)) {
      item.set('erro', 'O envio de e-mail ainda não está configurado no servidor (Settings → Mail settings).');
      app.save(item);
      r.aguardando++;
      continue;
    }
    try {
      const viveiro = String(buscar(app, 'viveiro', String(doacao.viveiro_id))?.getString('nome') ?? '');
      const nomes = new Map<string, string>();
      for (const n of todos(app, 'nome_popular')) if (!nomes.has(String(n.especie_id))) nomes.set(String(n.especie_id), String(n.nome));
      const itens = todos(app, 'doacao_item')
        .filter((i) => i.doacao_id === doacao.id && Number(i.qtd_entregue ?? 0) > 0)
        .map((i) => ({
          especie: nomes.get(String(i.especie_id)) ?? String(buscar(app, 'especie', String(i.especie_id))?.getString('nome_cientifico') ?? ''),
          quantidade: Number(i.qtd_entregue),
        }));
      const quem = ret.getString('entregue_por') || ret.getString('criado_por');
      const logo = logomarcaEmBytes(app);
      const conteudo = emailRetirada({
        codigo: String(doacao.codigo ?? ''),
        data: String(ret.getString('data') || agora).slice(0, 10),
        viveiro,
        itens,
        local: String(doacao.local_plantio ?? ''),
        recebedor: ret.getString('recebedor_nome'),
        linkApp: String(lerParametro<string>(app, 'endereco_app') ?? ''),
        assinatura: assinaturaDe(app, quem, viveiro),
        comLogomarca: !!logo,
        comTermo: !!termo,
      });
      mandarEmail(
        app,
        para,
        conteudo,
        logo,
        termo
          ? [
              {
                nome: `termo-${String(doacao.codigo ?? 'entrega')}.pdf`,
                chave: `${ret.baseFilesPath()}/${termo}`,
              },
            ]
          : [],
      );
      marcar('enviado', { para, enviado_em: agora, erro: '' });
      auditar(app, {
        colecao: 'doacao',
        registro_id: doacao.id,
        acao: 'enviar_email',
        antes: null,
        depois: { para, assunto: conteudo.assunto, termo_anexado: !!termo },
        usuario_id: 'sistema',
      });
      r.enviados++;
    } catch (err) {
      const tentativas = item.getInt('tentativas') + 1;
      marcar(tentativas >= MAX_TENTATIVAS_EMAIL ? 'falhou' : 'aguardando', {
        tentativas,
        erro: String(err).slice(0, 500),
      });
      r.falhas++;
    }
  }
  return r;
}

const ehEquipe = (ctx: ContextoUsuario) => ctx.gestorGeral || Object.values(ctx.perfisPorViveiro ?? {}).some((ps) => ps.includes('viveirista') || ps.includes('gestor'));

/** GET/POST /api/crads/minha-assinatura — a assinatura dos e-mails de quem está usando. */
export function minhaAssinatura(app: App, auth: RecordPB, nova?: Partial<AssinaturaEmail>): AssinaturaEmail {
  const ctx = contextoDe(app, auth);
  if (!ehEquipe(ctx)) throw new Error('Só a equipe do viveiro tem assinatura nos e-mails.');
  if (nova) {
    const corta = (v: unknown, n: number) =>
      String(v ?? '')
        .trim()
        .slice(0, n);
    const a: AssinaturaEmail = {
      nome: corta(nova.nome, 120),
      cargo: corta(nova.cargo, 160),
      linhas: corta(nova.linhas, 1200),
      site: corta(nova.site, 200),
      telefone: corta(nova.telefone, 40),
    };
    if (!a.nome) throw new Error('Escreva o nome que vai na assinatura.');
    const u = app.findRecordById('users', auth.id);
    u.set('assinatura_email', a);
    app.save(u);
    auditar(app, {
      colecao: 'users',
      registro_id: auth.id,
      acao: 'assinatura_email',
      antes: null,
      depois: a,
      usuario_id: auth.id,
    });
  }
  return assinaturaDe(app, auth.id);
}

/** POST /api/crads/email/testar — manda um e-mail de teste para a própria pessoa (com a assinatura dela). */
export function testarEmail(app: App, auth: RecordPB): { ok: boolean; para: string } {
  const ctx = contextoDe(app, auth);
  if (!ehEquipe(ctx)) throw new Error('Só a equipe do viveiro pode testar o e-mail.');
  if (!mailerConfigurado(app)) throw new Error('O envio de e-mail ainda não está configurado no servidor (Settings → Mail settings).');
  const para = String(auth.getString('email'));
  const logo = logomarcaEmBytes(app);
  mandarEmail(app, para, emailTeste(assinaturaDe(app, auth.id), !!logo), logo);
  return { ok: true, para };
}

/**
 * POST /api/crads/esqueci-senha (sem login) — manda para o e-mail um link para criar uma senha nova.
 * Responde sempre do mesmo jeito, exista ou não a conta (não revela quem tem cadastro).
 * O link abre a página de nova senha do próprio servidor (PocketBase), no endereço por onde o pedido chegou.
 */
export function esqueciSenha(app: App, email: unknown, endereco: string): { ok: boolean; mensagem: string } {
  const mensagem = 'Se este e-mail tem conta no CRAD, chega nele em alguns minutos um link para criar uma senha nova. Olhe também a pasta Spam.';
  const alvo = String(email ?? '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(alvo)) throw new Error('Escreva o e-mail da sua conta.');
  if (!mailerConfigurado(app)) throw new Error('O envio de e-mail ainda não está configurado no servidor. Peça ao gestor do CRAD para trocar a sua senha.');
  let usuario: RecordPB | null = null;
  try {
    usuario = app.findAuthRecordByEmail('users', alvo);
  } catch {
    usuario = null;
  }
  if (!usuario) return { ok: true, mensagem };
  // no máximo um e-mail a cada 2 minutos para a mesma conta (evita encher a caixa de alguém)
  const desde = new Date(Date.now() - 2 * 60_000).toISOString().replace('T', ' ');
  const recentes = app.findRecordsByFilter('auditoria', "colecao = 'users' && registro_id = {:id} && acao = 'pedido_nova_senha' && created > {:t}", '', 1, 0, { id: usuario.id, t: desde });
  if (recentes.length) return { ok: true, mensagem };
  const base = String(endereco || '').replace(/\/$/, '');
  const token = usuario.newPasswordResetToken();
  const link = `${base}/_/#/auth/confirm-password-reset/${token}`;
  const nome = String(usuario.getString('name') || '').trim();
  const texto = `${nome ? `Olá, ${nome}.` : 'Olá.'}\n\nAlguém pediu para criar uma senha nova para a sua conta no app CRAD.\nPara criar a senha nova, abra este link (vale por 30 minutos):\n${link}\n\nSe não foi você, não precisa fazer nada: a sua senha continua a mesma.`;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const html = `<p>${esc(nome ? `Olá, ${nome}.` : 'Olá.')}</p><p>Alguém pediu para criar uma senha nova para a sua conta no app CRAD.</p><p><a href="${esc(link)}" style="display:inline-block;padding:12px 20px;background:#48672f;color:#fff;border-radius:8px;text-decoration:none">Criar senha nova</a></p><p>O link vale por 30 minutos.</p><p>Se não foi você, não precisa fazer nada: a sua senha continua a mesma.</p>`;
  mandarEmail(app, alvo, { assunto: 'CRAD: criar uma senha nova', html, texto }, null);
  auditar(app, { colecao: 'users', registro_id: usuario.id, acao: 'pedido_nova_senha', antes: null, depois: null, usuario_id: usuario.id });
  return { ok: true, mensagem };
}

// ---------------------------------------------------------------------------
// e-mail da retirada, na ficha do pedido (equipe): ver como está e mandar agora

const ROTULO_EMAIL: Record<string, string> = {
  sem_retirada: 'O pedido ainda não tem a retirada registrada no servidor.',
  sem_registro: 'Esta retirada não entrou na fila de e-mail (foi registrada antes da atualização do servidor). Toque em “Enviar o e-mail agora”.',
  aguardando: 'Na fila: sai em até 5 minutos (espera o termo em PDF chegar do aparelho por até 6 horas).',
  enviado: 'E-mail enviado.',
  sem_email: 'Quem pediu não tem e-mail registrado. Escreva o e-mail e toque em “Enviar o e-mail agora”.',
  dispensado: 'Plantando Água: este pedido não recebe o e-mail (não precisa comprovar o plantio).',
  cancelado: 'Não foi mandado.',
  falhou: 'O envio falhou várias vezes.',
};

/** e-mail pela metade (LGPD): quem não é gestor vê só o começo e o domínio */
const mascarar = (e: string) => e.replace(/^(.{2}).*(@.*)$/, '$1***$2');

function retiradaDoPedido(app: App, doacaoId: string): RecordPB | null {
  return app.findRecordsByFilter('retirada', 'doacao_id = {:d} && excluido = false', '-created', 1, 0, { d: doacaoId })[0] ?? null;
}

/** GET /api/crads/doacao/{id}/email — como está o e-mail da retirada deste pedido. */
export function estadoEmailDoacao(app: App, auth: RecordPB, id: string) {
  const ctx = contextoDe(app, auth);
  const rec = buscar(app, 'doacao', id);
  if (!rec || rec.getBool('excluido')) throw new Error('Pedido não encontrado.');
  if (!temPermissao(ctx, 'retirada', rec.getString('viveiro_id'))) throw new Error('Você não tem permissão para ver o e-mail deste pedido.');
  const ret = retiradaDoPedido(app, id);
  const configurado = mailerConfigurado(app);
  if (!ret)
    return {
      situacao: 'sem_retirada',
      texto: ROTULO_EMAIL.sem_retirada,
      configurado,
    };
  const item = app.findRecordsByFilter('email_fila', 'retirada_id = {:r}', '', 1, 0, { r: ret.id })[0];
  if (!item)
    return {
      situacao: 'sem_registro',
      texto: ROTULO_EMAIL.sem_registro,
      configurado,
    };
  const situacao = item.getString('situacao');
  const para = item.getString('para');
  const erro = item.getString('erro');
  return {
    situacao,
    texto: [ROTULO_EMAIL[situacao] ?? situacao, situacao !== 'enviado' && erro ? `Motivo: ${erro}` : ''].filter(Boolean).join(' '),
    para: para ? (ctx.gestorGeral ? para : mascarar(para)) : '',
    enviado_em: item.getString('enviado_em'),
    tentativas: item.getInt('tentativas'),
    configurado,
  };
}

/**
 * POST /api/crads/doacao/{id}/email/enviar — a equipe manda agora (retirada
 * antiga, sem e-mail, ou que falhou). Pode informar o e-mail de quem pediu
 * (fica com o CPF e o telefone, que só o gestor vê). Plantando Água não recebe.
 */
export function enviarEmailDoacaoAgora(app: App, auth: RecordPB, id: string, corpo: { email?: string }) {
  const ctx = contextoDe(app, auth);
  const rec = buscar(app, 'doacao', id);
  if (!rec || rec.getBool('excluido')) throw new Error('Pedido não encontrado.');
  if (!temPermissao(ctx, 'retirada', rec.getString('viveiro_id'))) throw new Error('Você não tem permissão para mandar o e-mail deste pedido.');
  if (marcadaNoPrograma(todos(app, 'doacao_programa_historico'), id, PROGRAMA_SEM_COMPROVACAO)) throw new Error(ROTULO_EMAIL.dispensado);
  if (!mailerConfigurado(app)) throw new Error('O envio de e-mail ainda não está configurado no servidor (Settings → Mail settings).');
  const ret = retiradaDoPedido(app, id);
  if (!ret) throw new Error(ROTULO_EMAIL.sem_retirada);
  const email = String(corpo.email ?? '').trim();
  if (email) {
    if (!emailValido(email)) throw new Error('Confira o e-mail.');
    const pessoaId = rec.getString('solicitante_pessoa_id');
    const dp = app.findRecordsByFilter('dados_pessoais', 'pessoa_id = {:p} && excluido = false', '-created', 1, 0, { p: pessoaId })[0];
    const base = dp
      ? paraObjeto(colecao('dados_pessoais'), dp)
      : {
          id: novoId(),
          versao: 0,
          excluido: false,
          criado_por: ctx.id,
          criado_no_aparelho_em: hojeISO(),
          pessoa_id: pessoaId,
        };
    gravar(app, colecao('dados_pessoais'), {
      ...base,
      email,
      versao: Number(base.versao ?? 0) + 1,
      atualizado_por: ctx.id,
    });
  }
  enfileirarEmailRetirada(app, paraObjeto(colecao('retirada'), ret));
  const item = app.findRecordsByFilter('email_fila', 'retirada_id = {:r}', '', 1, 0, { r: ret.id })[0];
  // de novo: volta para a fila e tenta já
  item.set('situacao', 'aguardando');
  item.set('tentativas', 0);
  item.set('erro', '');
  app.save(item);
  auditar(app, {
    colecao: 'doacao',
    registro_id: id,
    acao: 'reenviar_email',
    antes: null,
    depois: { email_informado: !!email },
    usuario_id: ctx.id,
  });
  enviarEmailsPendentes(app, hojeISO(), ret.id, true);
  return estadoEmailDoacao(app, auth, id);
}

// ---------------------------------------------------------------------------
// transferência de sementes e mudas entre viveiros

const PERMISSAO_TRANSFERENCIA: Record<TipoTransferencia, string> = {
  sementes: 'lotes_sementes',
  mudas: 'producao',
};

function nomeViveiro(app: App, id: string): string {
  return String(buscar(app, 'viveiro', id)?.getString('nome') ?? '');
}

function nomesDasEspecies(app: App): (id: string) => string {
  const nomes = new Map<string, string>();
  for (const n of todos(app, 'nome_popular')) if (!nomes.has(String(n.especie_id))) nomes.set(String(n.especie_id), String(n.nome));
  return (id) => nomes.get(id) ?? String(buscar(app, 'especie', id)?.getString('nome_cientifico') ?? '');
}

function estoqueAgora(app: App) {
  return estoqueDosViveiros(
    {
      lotesSementes: todos(app, 'lote_sementes'),
      movimentosSementes: todos(app, 'movimento_sementes'),
      coletas: todos(app, 'coleta'),
      lotesSementesColeta: todos(app, 'lote_sementes_coleta'),
      lotesMudas: todos(app, 'lote_mudas'),
      movimentosMudas: todos(app, 'movimento_estoque_mudas'),
      reservas: todos(app, 'reserva'),
    },
  );
}

/** GET /api/crads/transferencias/estoques — o que cada viveiro tem (para a equipe ver e pedir). */
export function estoquesParaTransferir(app: App, auth: RecordPB) {
  const ctx = contextoDe(app, auth);
  if (!ehEquipe(ctx)) throw new Error('Só a equipe dos viveiros vê o estoque dos outros viveiros.');
  const nome = nomesDasEspecies(app);
  const e = estoqueAgora(app);
  const comNome = (l: { especie_id: string }) => ({
    ...l,
    especie: nome(l.especie_id),
  });
  return {
    viveiros: todos(app, 'viveiro')
      .filter((v) => v.ativo !== false)
      .map((v) => ({
        id: v.id,
        nome: String(v.nome),
        sigla: String(v.sigla ?? ''),
        telefone: String(v.telefone ?? ''),
      }))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')),
    sementes: e.sementes.map(comNome),
    mudas: e.mudas.map(comNome),
    contatos: contatosDaEquipe(app),
    coletas_sem_lote: coletasSemLote(app),
    bancos: situacaoDosBancos(app, e.sementes),
  };
}

/**
 * Por viveiro: de onde vem o que aparece (ou não) no banco de sementes —
 * coletas, lotes, lotes com saldo e lotes que acabaram. A chave "" junta as
 * coletas e lotes sem viveiro (não aparecem em viveiro nenhum).
 */
function situacaoDosBancos(app: App, comSaldo: { lote_id: string; viveiro_id: string }[]): Record<string, { coletas: number; lotes: number; com_saldo: number; acabaram: number; sem_especie: number; esperando_lote: number }> {
  const out: Record<string, { coletas: number; lotes: number; com_saldo: number; acabaram: number; sem_especie: number; esperando_lote: number }> = {};
  const de = (v: unknown) => (out[String(v ?? '')] ??= { coletas: 0, lotes: 0, com_saldo: 0, acabaram: 0, sem_especie: 0, esperando_lote: 0 });
  const ligadas = new Set(todos(app, 'lote_sementes_coleta').map((l) => String(l.coleta_id)));
  const especieDa = new Map(todos(app, 'matriz').map((m) => [m.id, String(m.especie_id ?? '')]));
  for (const c of todos(app, 'coleta')) {
    const x = de(c.viveiro_id);
    x.coletas++;
    if (ligadas.has(c.id)) continue;
    if (c.especie_id || especieDa.get(String(c.matriz_id ?? ''))) x.esperando_lote++;
    else x.sem_especie++;
  }
  const saldo = new Set(comSaldo.map((l) => l.lote_id));
  for (const l of todos(app, 'lote_sementes')) {
    const x = de(l.viveiro_id);
    x.lotes++;
    if (saldo.has(l.id)) x.com_saldo++;
    else x.acabaram++;
  }
  return out;
}

const ROTULO_PERFIL_CONTATO: Record<string, string> = { gestor: 'gestor', viveirista: 'viveirista', coletor: 'coletor' };

/** Quem trabalha em cada viveiro e deixou o telefone de trabalho (Ajustes → Meus contatos). Só para a equipe. */
function contatosDaEquipe(app: App): { viveiro_id: string; nome: string; perfil: string; telefone: string }[] {
  const out: { viveiro_id: string; nome: string; perfil: string; telefone: string }[] = [];
  const visto = new Set<string>();
  for (const v of app.findRecordsByFilter('usuario_viveiro', 'excluido = false', '', 0, 0)) {
    const perfil = v.getString('perfil');
    if (!ROTULO_PERFIL_CONTATO[perfil]) continue;
    const uid = v.getString('usuario_id');
    const viv = v.getString('viveiro_id');
    if (visto.has(uid + viv)) continue;
    const u = buscar(app, 'users', uid);
    if (!u) continue;
    const a = assinaturaDe(app, uid);
    if (!String(a.telefone ?? '').trim()) continue;
    visto.add(uid + viv);
    out.push({ viveiro_id: viv, nome: String(u.getString('name') || a.nome), perfil: ROTULO_PERFIL_CONTATO[perfil], telefone: String(a.telefone) });
  }
  return out.sort((x, y) => x.nome.localeCompare(y.nome, 'pt-BR'));
}

/** Por viveiro: coletas que não viraram lote de sementes porque a árvore ainda está sem espécie. */
function coletasSemLote(app: App): Record<string, number> {
  const ligadas = new Set(todos(app, 'lote_sementes_coleta').map((l) => String(l.coleta_id)));
  const especieDa = new Map(todos(app, 'matriz').map((m) => [m.id, String(m.especie_id ?? '')]));
  const n: Record<string, number> = {};
  for (const c of todos(app, 'coleta')) {
    if (ligadas.has(c.id)) continue;
    if (c.especie_id || especieDa.get(String(c.matriz_id ?? ''))) continue;
    const v = String(c.viveiro_id ?? '');
    n[v] = (n[v] ?? 0) + 1;
  }
  return n;
}

interface QuantidadesTransf {
  /** sementes: na medida do lote (frutos, litros, kg, g ou unidades) */
  quantidade?: number;
  quantidade_mudas?: number;
}

function loteParaTransferir(app: App, tipo: TipoTransferencia, loteId: string) {
  const lote = (tipo === 'sementes' ? estoqueAgora(app).sementes : estoqueAgora(app).mudas).find((l) => l.lote_id === loteId);
  if (!lote) throw new Error(tipo === 'sementes' ? 'Este lote de sementes não tem saldo (ou não existe).' : 'Este lote de mudas não tem mudas (ou não existe).');
  return lote;
}

const controleDe = (ctx: ContextoUsuario, viveiroId?: string) => ({
  versao: 1,
  excluido: false,
  criado_por: ctx.id,
  atualizado_por: ctx.id,
  criado_no_aparelho_em: hojeISO(),
  ...(viveiroId ? { viveiro_id: viveiroId } : {}),
});

function enviarTransferenciaEm(tx: App, auth: RecordPB, corpo: QuantidadesTransf & { tipo?: TipoTransferencia; lote_origem_id?: string; viveiro_destino_id?: string; quem_leva?: string; observacao?: string }) {
  const ctx = contextoDe(tx, auth);
  const tipo: TipoTransferencia = corpo.tipo === 'mudas' ? 'mudas' : 'sementes';
  const lote = loteParaTransferir(tx, tipo, String(corpo.lote_origem_id ?? ''));
  if (!temPermissao(ctx, PERMISSAO_TRANSFERENCIA[tipo], lote.viveiro_id)) throw new Error('Você não tem permissão para enviar deste viveiro.');
  const destino = String(corpo.viveiro_destino_id ?? '');
  const recDestino = buscar(tx, 'viveiro', destino);
  if (!recDestino || recDestino.getBool('excluido')) throw new Error('Escolha o viveiro de destino.');
  if (destino === lote.viveiro_id) throw new Error('Escolha outro viveiro (o lote já é deste).');
  let q: { quantidade_g: number; quantidade_unid: number; quantidade_material: number; quantidade_mudas: number };
  if (tipo === 'sementes') {
    const n = Number(corpo.quantidade ?? 0);
    const erro = bloqueioMaterial(lote, n);
    if (erro) throw new Error(erro);
    q = { ...quantidadesDoEnvio(lote, n), quantidade_mudas: 0 };
  } else {
    const erro = bloqueioQuantidade('mudas', { mudas: corpo.quantidade_mudas }, podeSair(lote, 'mudas'));
    if (erro) throw new Error(erro);
    q = { quantidade_g: 0, quantidade_unid: 0, quantidade_material: 0, quantidade_mudas: Number(corpo.quantidade_mudas) };
  }
  const medida = tipo === 'sementes' ? { quantidade: Number(corpo.quantidade), unidade: lote.unidade ?? 'g', material: lote.material ?? 'semente' } : {};
  const nomeDestino = nomeViveiro(tx, destino);
  const nomeOrigem = nomeViveiro(tx, lote.viveiro_id);
  const hoje = hojeISO().slice(0, 10);
  let r = {} as Registro;
  {
    if (tipo === 'sementes')
      gravar(tx, colecao('movimento_sementes'), {
        id: novoId(),
        ...controleDe(ctx, lote.viveiro_id),
        lote_sementes_id: lote.lote_id,
        tipo: 'transferencia',
        quantidade_g: q.quantidade_g || null,
        quantidade_unid: q.quantidade_unid || null,
        quantidade_material: q.quantidade_material || null,
        data: hoje,
        observacao: `Enviado para ${nomeDestino}: ${descreverMaterial(lote.material ?? 'semente', lote.unidade ?? 'g', Number(corpo.quantidade))}`,
      } as Registro);
    else
      gravar(tx, colecao('movimento_estoque_mudas'), {
        id: novoId(),
        ...controleDe(ctx, lote.viveiro_id),
        lote_mudas_id: lote.lote_id,
        tipo: 'transferencia',
        quantidade: q.quantidade_mudas,
        data: hoje,
        referencia: `transferência para ${nomeDestino}`,
      } as Registro);
    const novo = criarLoteNoDestino(tx, ctx, { tipo, viveiro_destino_id: destino, especie_id: lote.especie_id, lote_origem_id: lote.lote_id, lote_origem_codigo: lote.codigo }, lote, q, nomeOrigem);
    const agora = hojeISO();
    const t = {
      id: novoId(),
      ...controleDe(ctx),
      tipo,
      situacao: 'recebida',
      viveiro_origem_id: lote.viveiro_id,
      viveiro_destino_id: destino,
      especie_id: lote.especie_id,
      especie_nome: nomesDasEspecies(tx)(lote.especie_id),
      viveiro_origem_nome: nomeOrigem,
      viveiro_destino_nome: nomeDestino,
      lote_origem_id: lote.lote_id,
      lote_origem_codigo: lote.codigo,
      quantidade_g: q.quantidade_g || null,
      quantidade_unid: q.quantidade_unid || null,
      quantidade_mudas: q.quantidade_mudas || null,
      ...medida,
      enviado_por: ctx.id,
      enviado_por_nome: auth.getString('name'),
      enviado_em: agora,
      quem_leva: String(corpo.quem_leva ?? '').trim().slice(0, 200),
      observacao_envio: String(corpo.observacao ?? '').trim().slice(0, 1000),
      recebido_em: agora,
      lote_destino_id: novo.loteId,
      lote_destino_codigo: novo.codigo,
    };
    r = paraObjeto(colecao('transferencia'), gravar(tx, colecao('transferencia'), t as Registro));
    auditar(tx, { colecao: 'transferencia', registro_id: t.id, acao: 'enviar', antes: null, depois: { tipo, lote: lote.codigo, ...q, ...medida, destino, lote_destino: novo.codigo }, usuario_id: ctx.id });
  }
  return r;
}

/**
 * POST /api/crads/transferencias/enviar — um viveiro envia sementes ou mudas a
 * outro, sem pedido: sai do lote e já entra no outro viveiro, num lote novo
 * ligado ao de origem (o outro não precisa aceitar). Sementes vão na medida em
 * que o lote foi cadastrado.
 */
export function enviarTransferencia(app: App, auth: RecordPB, corpo: QuantidadesTransf & { tipo?: TipoTransferencia; lote_origem_id?: string; viveiro_destino_id?: string; quem_leva?: string; observacao?: string }) {
  let r = {} as Registro;
  // confere o saldo e baixa na mesma transação: dois envios ao mesmo tempo não levam as mesmas mudas
  app.runInTransaction((tx: App) => {
    r = enviarTransferenciaEm(tx, auth, corpo);
  });
  return r;
}

/**
 * Nasce o lote no viveiro de destino, ligado ao de origem (validade, germinação
 * e o rastreio até as coletas e árvores seguem junto), na mesma medida do lote
 * de origem, com a entrada das sementes ou mudas.
 */
function criarLoteNoDestino(
  tx: App,
  ctx: ContextoUsuario,
  t: Record<string, unknown>,
  lote: LoteEstoque,
  q: { quantidade_g: number; quantidade_unid: number; quantidade_material: number; quantidade_mudas: number },
  nomeOrigem: string,
) {
  const tipo = t.tipo as TipoTransferencia;
  const destino = String(t.viveiro_destino_id);
  const hoje = hojeISO().slice(0, 10);
  const loteId = novoId();
  let codigo = '';
  if (tipo === 'sementes') {
    const origem = buscar(tx, 'lote_sementes', String(t.lote_origem_id));
    const o = (origem ? paraObjeto(colecao('lote_sementes'), origem) : {}) as Record<string, unknown>;
    const ano = new Date().getFullYear();
    codigo = formatarCodigo('LS', ano, reservarNumeros(tx, 'LS', ano, 1).inicio);
    const aPesar = !!lote.a_pesar;
    const material = aPesar ? (lote.material ?? 'fruto') : 'semente';
    const unidade = lote.unidade ?? 'g';
    gravar(tx, colecao('lote_sementes'), {
      id: loteId,
      ...controleDe(ctx, destino),
      codigo,
      especie_id: t.especie_id,
      origem: 'transferencia',
      lote_origem_id: t.lote_origem_id,
      observacao_origem: `Veio do lote ${String(t.lote_origem_codigo)} do ${nomeOrigem} (transferência).${aPesar ? ' Pesar as sementes limpas e lançar como ajuste.' : ''}`,
      data_formacao: o.data_formacao ?? hoje,
      material,
      material_unidade: unidade,
      material_qtd: aPesar ? q.quantidade_material : null,
      peso_g: q.quantidade_g || null,
      sementes_estimadas: q.quantidade_unid || null,
      umidade_pct: o.umidade_pct ?? null,
      germinacao_teste_pct: o.germinacao_teste_pct ?? null,
      validade: o.validade ?? null,
      situacao: 'armazenado',
    } as Registro);
    gravar(tx, colecao('movimento_sementes'), {
      id: novoId(),
      ...controleDe(ctx, destino),
      lote_sementes_id: loteId,
      tipo: 'entrada',
      quantidade_g: q.quantidade_g || null,
      quantidade_unid: q.quantidade_unid || null,
      data: hoje,
      observacao: `Recebido do ${nomeOrigem} (lote ${String(t.lote_origem_codigo)}): ${descreverMaterial(material, unidade, aPesar ? q.quantidade_material : unidade === 'kg' ? q.quantidade_g / 1000 : unidade === 'g' ? q.quantidade_g : q.quantidade_unid)}`,
    } as Registro);
    // o rastreio segue até as coletas e as árvores do lote de origem
    for (const lig of todos(tx, 'lote_sementes_coleta').filter((x) => x.lote_sementes_id === t.lote_origem_id))
      gravar(tx, colecao('lote_sementes_coleta'), { id: novoId(), ...controleDe(ctx, destino), lote_sementes_id: loteId, coleta_id: lig.coleta_id, quantidade: null } as Registro);
  } else {
    const origem = buscar(tx, 'lote_mudas', String(t.lote_origem_id));
    const o = (origem ? paraObjeto(colecao('lote_mudas'), origem) : {}) as Record<string, unknown>;
    const base: Record<string, unknown> = { especie_id: t.especie_id, lote_sementes_id: o.lote_sementes_id || null, data_semeadura: o.data_semeadura ?? hoje, criado_no_aparelho_em: hojeISO() };
    codigo = porta(tx, '').novoCodigo(colecao('lote_mudas'), (o.lote_sementes_id ? base : { ...base, origem: 'estoque_inicial' }) as unknown as Registro);
    gravar(tx, colecao('lote_mudas'), {
      id: loteId,
      ...controleDe(ctx, destino),
      ...base,
      codigo,
      origem: 'transferencia',
      lote_origem_id: t.lote_origem_id,
      observacao_origem: `Veio do lote ${String(t.lote_origem_codigo)} do ${nomeOrigem} (transferência).`,
      recipiente: o.recipiente ?? null,
      fase_atual: o.fase_atual ?? 'pronta',
      pronta_em: o.fase_atual === 'pronta' ? null : (o.pronta_em ?? null),
      situacao: 'ativo',
    } as Registro);
    gravar(tx, colecao('movimento_estoque_mudas'), {
      id: novoId(),
      ...controleDe(ctx, destino),
      lote_mudas_id: loteId,
      tipo: 'entrada',
      quantidade: q.quantidade_mudas,
      data: hoje,
      referencia: `recebido do ${nomeOrigem} (lote ${String(t.lote_origem_codigo)})`,
    } as Registro);
  }
  return { loteId, codigo };
}

// ---------------------------------------------------------------------------
// almoxarifado central

export function perfilAlmoxDe(v: unknown): PerfilAlmox | '' {
  return v === 'almoxarife' || v === 'pede_almox' ? v : '';
}

function soAdministrador(app: App, auth: RecordPB): ContextoUsuario {
  const ctx = contextoDe(app, auth);
  if (!ctx.gestorGeral) throw new Error('Só o administrador faz isto.');
  return ctx;
}

/** Configurações guardadas só no servidor (nunca vão para os aparelhos): chave da IA, uso do dia. */
function lerConfig(app: App, chave: string): { valor: string; numero: number } {
  try {
    const r = app.findFirstRecordByFilter('config_servidor', 'chave = {:c}', { c: chave });
    return { valor: r.getString('valor'), numero: r.getFloat('numero') };
  } catch {
    return { valor: '', numero: 0 };
  }
}
function gravarConfig(app: App, chave: string, valor: string, numero = 0) {
  let r: RecordPB;
  try {
    r = app.findFirstRecordByFilter('config_servidor', 'chave = {:c}', { c: chave });
  } catch {
    r = new Record(app.findCollectionByNameOrId('config_servidor'));
    r.set('id', novoId());
    r.set('chave', chave);
  }
  r.set('valor', valor);
  r.set('numero', numero);
  app.save(r);
}

const pessoaAlmox = (u: RecordPB, perfis: string[]) => ({
  usuario_id: u.id,
  nome: u.getString('name'),
  email: u.getString('email'),
  perfis,
  almox: perfilAlmoxDe(u.getString('almox')),
  autoriza: !!u.getBool('almox_autoriza'),
});

/**
 * GET /api/crads/almox/pessoas — viveiristas e coletores cadastrados (com ou sem
 * acesso) e mais quem já tem acesso ao almoxarifado. Só o administrador.
 */
export function almoxPessoas(app: App, auth: RecordPB) {
  soAdministrador(app, auth);
  const nomes = new Map((app.findRecordsByFilter('viveiro', "id != ''", '', 0, 0) as RecordPB[]).map((v) => [v.id, v.getString('nome')]));
  const perfis = new Map<string, string[]>();
  for (const v of app.findRecordsByFilter('usuario_viveiro', "excluido = false && (perfil = 'viveirista' || perfil = 'coletor')", '', 0, 0) as RecordPB[]) {
    const u = v.getString('usuario_id');
    const rotulo = `${NOME_PERFIL[v.getString('perfil')]} · ${nomes.get(v.getString('viveiro_id')) ?? 'viveiro'}`;
    const lista = perfis.get(u) ?? perfis.set(u, []).get(u)!;
    if (!lista.includes(rotulo)) lista.push(rotulo);
  }
  const usuarios = (app.findRecordsByFilter('users', "id != ''", 'name', 0, 0) as RecordPB[]).filter((u) => perfis.has(u.id) || !!perfilAlmoxDe(u.getString('almox')) || u.getBool('almox_autoriza'));
  // o administrador já pode tudo: não precisa de botão
  return { pessoas: usuarios.filter((u) => !u.getBool('gestor_geral')).map((u) => pessoaAlmox(u, (perfis.get(u.id) ?? []).sort())) };
}

/** POST /api/crads/almox/pessoas — dá ou tira o acesso de quem já tem conta. O que não vier no corpo fica como está. */
export function almoxDefinirPessoa(app: App, auth: RecordPB, corpo: { email?: string; usuario_id?: string; almox?: string; autoriza?: boolean }) {
  const ctx = soAdministrador(app, auth);
  if (corpo.almox && !perfilAlmoxDe(corpo.almox)) throw new Error('Perfil inválido.');
  const email = String(corpo.email ?? '').trim().toLowerCase();
  const u = corpo.usuario_id ? buscar(app, 'users', String(corpo.usuario_id)) : email ? usuarioPorEmail(app, email) : null;
  if (!u) throw new Error('Não há conta com este e-mail. A pessoa precisa criar a conta no app primeiro (ou ser cadastrada em Equipe).');
  const antes = { almox: u.getString('almox'), autoriza: !!u.getBool('almox_autoriza') };
  const depois = { almox: corpo.almox === undefined ? antes.almox : perfilAlmoxDe(corpo.almox), autoriza: corpo.autoriza === undefined ? antes.autoriza : corpo.autoriza === true };
  u.set('almox', depois.almox);
  u.set('almox_autoriza', depois.autoriza);
  app.save(u);
  auditar(app, { colecao: 'users', registro_id: u.id, acao: 'perfil_almoxarifado', antes, depois, usuario_id: ctx.id });
  try {
    atualizarPerfil(app, u.id);
  } catch {
    /* a coluna do painel é só um espelho */
  }
  return pessoaAlmox(u, []);
}

const LIMITE_IA_PADRAO = 200;
const MODELO_IA_PADRAO = 'gemini-flash-latest';
/** responde em poucos segundos; na dúvida o app pergunta também ao padrão */
const MODELO_IA_RAPIDO = 'gemini-3.5-flash-lite';
const baseGemini = () => (($os?.getenv?.('CRADS_GEMINI_URL') as string) || 'https://generativelanguage.googleapis.com').replace(/\/$/, '');
const hojeDia = () => hojeISO().slice(0, 10);

function usoIaHoje(app: App): number {
  const u = lerConfig(app, 'ia_uso');
  return u.valor === hojeDia() ? u.numero : 0;
}

/** GET /api/crads/almox/ia — a IA está ligada? quanto ainda dá para usar hoje? (a chave nunca sai do servidor) */
export function almoxIaEstado(app: App, auth: RecordPB) {
  const ctx = contextoDe(app, auth);
  const limite = lerConfig(app, 'ia_limite_dia').numero || LIMITE_IA_PADRAO;
  const usos = usoIaHoje(app);
  return {
    configurada: !!lerConfig(app, 'gemini_chave').valor,
    usos_hoje: usos,
    limite_dia: limite,
    restam_hoje: Math.max(0, limite - usos),
    ...(ctx.gestorGeral ? { modelo: lerConfig(app, 'gemini_modelo').valor || MODELO_IA_PADRAO } : {}),
  };
}

/** POST /api/crads/almox/ia — o administrador guarda a chave do Gemini (só no servidor), o modelo e o limite do dia. */
export function almoxIaDefinir(app: App, auth: RecordPB, corpo: { chave?: string; apagar?: boolean; modelo?: string; limite_dia?: number }) {
  const ctx = soAdministrador(app, auth);
  if (corpo.apagar) gravarConfig(app, 'gemini_chave', '');
  else if (corpo.chave !== undefined) {
    // formatos do Google mudam (AIza…, AQ.…): aceita qualquer texto sem espaços; quem confere é o Google
    const chave = String(corpo.chave).replace(/\s+/g, '').replace(/^["'`]+|["'`]+$/g, '');
    if (!/^[\x21-\x7e]{20,400}$/.test(chave)) throw new Error('A chave parece incompleta. Copie de novo do Google AI Studio (use o botão de copiar ao lado da chave).');
    gravarConfig(app, 'gemini_chave', chave);
  }
  if (corpo.modelo !== undefined) {
    const m = String(corpo.modelo).trim();
    if (m && !/^[a-z0-9.\-]{3,60}$/.test(m)) throw new Error('Nome de modelo inválido.');
    gravarConfig(app, 'gemini_modelo', m);
  }
  if (corpo.limite_dia !== undefined) {
    const l = Math.round(Number(corpo.limite_dia));
    if (!(l >= 1 && l <= 5000)) throw new Error('O limite do dia vai de 1 a 5000 fotos.');
    gravarConfig(app, 'ia_limite_dia', '', l);
  }
  auditar(app, { colecao: 'config_servidor', registro_id: 'ia', acao: corpo.apagar ? 'apagar_chave_ia' : 'configurar_ia', antes: null, depois: { chave: corpo.chave !== undefined ? '(trocada)' : undefined, modelo: corpo.modelo, limite_dia: corpo.limite_dia }, usuario_id: ctx.id });
  return almoxIaEstado(app, auth);
}

const PROMPT_IA = `Você ajuda o almoxarifado de um órgão ambiental brasileiro (viveiros de mudas nativas).
Identifique o objeto principal da foto com precisão e detalhe: tipo, material, marca/modelo e medidas quando visíveis na embalagem.
Pode ser qualquer objeto, também os comuns do dia a dia (ex.: isqueiro, caneta, balde, pilha, vassoura). Ignore o chão, a mesa e a mão de quem segura.
Responda só em JSON, em português do Brasil, com:
- nome: nome curto e claro do item, com a medida se houver (ex.: "Substrato para mudas 25 kg", "Luva de raspa cano curto")
- descricao: 1 a 3 frases com detalhes úteis (material, cor, marca, uso)
- categoria: uma de ${CATEGORIAS_ALMOX.join(', ')}
- unidade: como se conta no estoque, uma de unidade, par, caixa, pacote, saco, kg, g, litro, ml, metro, rolo, galão, frasco, jogo
- patrimonio: só os números da plaqueta de patrimônio colada no bem (vazio se não houver plaqueta ou se não der para ler)
- certeza: alta, media ou baixa
Na dúvida, dê o nome comum do objeto com certeza baixa. Só use nome vazio se a foto estiver ilegível ou sem objeto. Não invente marca nem medida que não aparecem.`;

function pedirGemini(chave: string, modelo: string, parts: unknown[], timeout: number, pensarPouco = true): { status: number; json: any } {
  const generationConfig: Record<string, unknown> = { responseMimeType: 'application/json', temperature: 0.2 };
  // os modelos "pensam" antes de responder e isso demora: pede o mínimo que todos aceitam
  if (pensarPouco) generationConfig.thinkingConfig = { thinkingLevel: 'low' };
  const r = $http.send({
    url: `${baseGemini()}/v1beta/models/${encodeURIComponent(modelo)}:generateContent`,
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': chave },
    body: JSON.stringify({ contents: [{ parts }], generationConfig }),
    timeout,
  });
  return { status: r.statusCode, json: r.json };
}

/** Tempo total de uma pergunta à IA (o app espera um pouco mais que isto). */
const PRAZO_IA_S = 45;

type RespostaGemini = { ok: true; d: any; modelo: string } | { ok: false; motivo: string; mensagem: string };

/**
 * Pergunta à IA com reserva: se um modelo demora, falha, saiu do ar ou está sem
 * cota, tenta o seguinte. `boa` diz se a resposta serve; a que não serve fica
 * guardada e só é usada se nenhum outro modelo responder melhor.
 */
function perguntarIA(app: App, chave: string, parts: unknown[], ordem: 'rapido' | 'preciso', boa: (d: any) => boolean = () => true): RespostaGemini {
  const fim = Date.now() + PRAZO_IA_S * 1000;
  const doAdmin = lerConfig(app, 'gemini_modelo').valor;
  const fila = [...new Set([doAdmin, ...(ordem === 'rapido' ? [MODELO_IA_RAPIDO, MODELO_IA_PADRAO] : [MODELO_IA_PADRAO, MODELO_IA_RAPIDO])].filter(Boolean))];
  let reserva: { d: any; modelo: string } | null = null;
  let falha: { motivo: string; mensagem: string } = { motivo: 'erro', mensagem: 'A IA não respondeu agora.' };
  let procurou = false;
  for (let k = 0; k < fila.length; k++) {
    const modelo = fila[k];
    const resta = Math.floor((fim - Date.now()) / 1000);
    if (resta < 4) break;
    try {
      const prazo = Math.min(resta, 20);
      let r = pedirGemini(chave, modelo, parts, prazo);
      if (r.status === 400 && /thinking/i.test(JSON.stringify(r.json ?? ''))) r = pedirGemini(chave, modelo, parts, prazo, false);
      if (r.status === 200) {
        const d = JSON.parse(textoGemini(r.json));
        if (boa(d)) return { ok: true, d, modelo };
        reserva = reserva ?? { d, modelo };
        continue;
      }
      console.log(`IA do almoxarifado: ${modelo} respondeu ${r.status}`);
      if (r.status === 401 || r.status === 403 || (r.status === 400 && /api.?key/i.test(JSON.stringify(r.json ?? '')))) {
        return { ok: false, motivo: 'chave', mensagem: 'A chave da IA não foi aceita pelo Google. Peça ao administrador para conferir.' };
      }
      if (r.status === 429) falha = { motivo: 'limite', mensagem: 'O Google limitou o uso grátis agora. Tente daqui a pouco.' };
      if (r.status === 404 && !procurou) {
        procurou = true;
        const outro = modeloDisponivel(chave);
        if (outro && !fila.includes(outro)) fila.push(outro);
        // o modelo escolhido pelo administrador saiu do ar: volta ao automático
        if (modelo === doAdmin) gravarConfig(app, 'gemini_modelo', '');
      }
    } catch (err) {
      console.log(`IA do almoxarifado: ${modelo}: ${String(err)}`);
    }
  }
  return reserva ? { ok: true, ...reserva } : { ok: false, ...falha };
}

const textoGemini = (json: any) => String(json?.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? '').join('') ?? '').replace(/^```(json)?|```$/g, '').trim();

const PROMPT_LISTA = `Você ajuda o almoxarifado de um órgão ambiental brasileiro (viveiros de mudas nativas).
Para cada item da lista (nomes escritos por pessoas, às vezes curtos ou com erro), responda só em JSON: uma lista na mesma ordem, cada um com
- nome: nome claro em português (corrija a grafia; mantenha medidas e marcas escritas; não invente)
- descricao: 1 frase do que é e para que serve
- categoria: uma de ${CATEGORIAS_ALMOX.join(', ')}
- unidade: como se conta no estoque, uma de unidade, par, caixa, pacote, saco, kg, g, litro, ml, metro, rolo, galão, frasco, jogo
- busca: o nome específico do objeto EM INGLÊS, 1 a 4 palavras, como no título da Wikipédia ou num catálogo de loja; sem verbo, lugar nem pessoa (ex.: enxada = "garden hoe", luva de raspa = "leather work gloves")
Lista:
`;

/** POST /api/crads/almox/classificar — a IA completa uma lista de nomes (categoria, unidade, descrição e termo de busca da foto). Conta 1 uso do dia. */
export function almoxClassificar(app: App, auth: RecordPB, corpo: { nomes?: unknown }) {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, 'almox_cadastrar')) throw new Error('Só o almoxarife cadastra itens.');
  const nomes = (Array.isArray(corpo.nomes) ? corpo.nomes : []).map((n) => String(n ?? '').trim().slice(0, 120)).filter(Boolean).slice(0, 60);
  if (!nomes.length) return { ok: false, motivo: 'vazio', itens: [] };
  const chave = lerConfig(app, 'gemini_chave').valor;
  if (!chave) return { ok: false, motivo: 'sem_chave', mensagem: 'A IA ainda não foi ligada pelo administrador.', itens: [] };
  const limite = lerConfig(app, 'ia_limite_dia').numero || LIMITE_IA_PADRAO;
  const usos = usoIaHoje(app);
  if (usos >= limite) return { ok: false, motivo: 'limite', mensagem: 'O limite da IA de hoje acabou.', itens: [] };
  gravarConfig(app, 'ia_uso', hojeDia(), usos + 1);
  const parts = [{ text: PROMPT_LISTA + nomes.map((n, i) => `${i + 1}. ${n}`).join('\n') }];
  const r = perguntarIA(app, chave, parts, 'rapido');
  if (!r.ok) return { ...r, itens: [] };
  try {
    const d = r.d;
    const lista: any[] = Array.isArray(d) ? d : Array.isArray(d?.itens) ? d.itens : [];
    return {
      ok: true,
      itens: nomes.map((original, i) => {
        const x = lista[i] ?? {};
        const categoria = (CATEGORIAS_ALMOX as readonly string[]).includes(String(x.categoria)) ? String(x.categoria) : 'outro';
        return { original, nome: String(x.nome ?? '').trim().slice(0, 120) || original, descricao: String(x.descricao ?? '').trim().slice(0, 400), categoria, unidade: String(x.unidade ?? 'unidade').trim().toLowerCase().slice(0, 20) || 'unidade', busca: String(x.busca ?? '').trim().slice(0, 60) };
      }),
    };
  } catch (err) {
    console.log('IA da lista do almoxarifado: ' + String(err));
    return { ok: false, motivo: 'erro', mensagem: 'A IA não respondeu agora.', itens: [] };
  }
}

/** Se o modelo escolhido saiu do ar, acha um "flash" que a conta pode usar. */
function modeloDisponivel(chave: string): string {
  const r = $http.send({ url: `${baseGemini()}/v1beta/models?pageSize=200`, method: 'GET', headers: { 'x-goog-api-key': chave }, timeout: 10 });
  const modelos = ((r.json?.models as any[]) ?? []).filter((m) => (m.supportedGenerationMethods ?? []).includes('generateContent')).map((m) => String(m.name ?? '').replace(/^models\//, ''));
  const flash = modelos.filter((m) => m.includes('flash') && !/image|tts|audio|live|preview|exp/.test(m));
  return flash.find((m) => m.includes('lite')) ?? flash[0] ?? '';
}

const PROMPT_LOJA = `Você ajuda o almoxarifado de um órgão ambiental brasileiro a pedir a compra de um item.
A imagem é um print da página de um produto numa loja (Mercado Livre ou outra) ou uma foto do próprio produto.
Responda só em JSON, em português do Brasil, com:
- nome: nome curto e claro do produto anunciado, com a medida (ex.: "Fita adesiva transparente 45 mm x 100 m"). Sem o nome da loja, preço, frete ou propaganda
- descricao: 1 a 3 frases com o que ajuda a comprar o item certo: medida, material, cor, marca, modelo, quantas unidades vêm na embalagem. Sem preço, prazo ou vendedor
- unidade: como se compra, uma de unidade, par, caixa, pacote, saco, kg, g, litro, ml, metro, rolo, galão, frasco, jogo
- foto: a área da foto do produto na imagem, [y do topo, x da esquerda, y de baixo, x da direita], de 0 a 1000. Lista vazia se a imagem inteira já é a foto do produto
- certeza: alta, media ou baixa
Não invente: use só o que está escrito ou visível. Nome vazio se não houver produto na imagem.`;

/** Área da foto do produto no print (0 a 1000), ou nada quando a IA não disse direito. */
function areaDaFoto(v: unknown): number[] | undefined {
  const a = Array.isArray(v) ? v.map(Number) : [];
  return a.length === 4 && a.every((x) => x >= 0 && x <= 1000) && a[2] - a[0] >= 100 && a[3] - a[1] >= 100 ? a : undefined;
}

/** POST /api/crads/almox/identificar — a IA olha a foto e sugere nome, descrição, categoria e unidade. Com `compra`, lê o print do produto na loja. */
export function almoxIdentificar(app: App, auth: RecordPB, corpo: { imagem?: string; tipo?: string; compra?: boolean }) {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, corpo.compra ? 'almox_comprar' : 'almox_cadastrar')) throw new Error(corpo.compra ? 'Você não tem acesso para pedir compras.' : 'Só o almoxarife cadastra itens.');
  const chave = lerConfig(app, 'gemini_chave').valor;
  if (!chave) return { ok: false, motivo: 'sem_chave', mensagem: 'A identificação pela IA ainda não foi ligada pelo administrador.' };
  const limite = lerConfig(app, 'ia_limite_dia').numero || LIMITE_IA_PADRAO;
  const usos = usoIaHoje(app);
  if (usos >= limite) return { ok: false, motivo: 'limite', mensagem: 'O limite de fotos da IA de hoje acabou.' };
  const imagem = String(corpo.imagem ?? '').replace(/^data:[^,]+,/, '');
  const tipo = /^image\/(jpeg|png|webp)$/.test(String(corpo.tipo)) ? String(corpo.tipo) : 'image/jpeg';
  if (imagem.length < 100 || imagem.length > 6_000_000) return { ok: false, motivo: 'foto', mensagem: 'A foto não chegou inteira. Tire de novo.' };
  gravarConfig(app, 'ia_uso', hojeDia(), usos + 1);
  const parts = [{ text: corpo.compra ? PROMPT_LOJA : PROMPT_IA }, { inline_data: { mime_type: tipo, data: imagem } }];
  const r = perguntarIA(app, chave, parts, 'rapido', (d) => !!String(d?.nome ?? '').trim() && d?.certeza !== 'baixa');
  if (!r.ok) return r;
  try {
    const { d, modelo } = r;
    const categoria = (CATEGORIAS_ALMOX as readonly string[]).includes(String(d.categoria)) ? String(d.categoria) : 'outro';
    const nome = String(d.nome ?? '').trim().slice(0, 120);
    if (!nome) return { ok: false, motivo: 'foto', mensagem: 'A IA não reconheceu o item nesta foto.' };
    return { ok: true, modelo, nome, ...(corpo.compra ? { area: areaDaFoto(d.foto) } : {}), patrimonio: numeroPatrimonio(d.patrimonio), descricao: String(d.descricao ?? '').trim().slice(0, 600), categoria, unidade: String(d.unidade ?? 'unidade').trim().toLowerCase().slice(0, 20) || 'unidade', certeza: ['alta', 'media', 'baixa'].includes(String(d.certeza)) ? String(d.certeza) : 'media' };
  } catch (err) {
    console.log('IA do almoxarifado: ' + String(err));
    return { ok: false, motivo: 'erro', mensagem: 'A IA não respondeu agora.' };
  }
}

const PROMPT_CONTAR = `Você ajuda o almoxarifado de um órgão ambiental brasileiro. A foto mostra itens que vão SAIR do almoxarifado.
Compare com a lista de itens cadastrados abaixo e diga quais aparecem na foto e quantos de cada um (conte com cuidado; embalagens fechadas contam como 1 na unidade do item).
Responda só em JSON: {"itens":[{"n": número do item na lista, "quantidade": número, "certeza": "alta"|"media"|"baixa"}], "nao_cadastrados": ["nome curto de objetos da foto que não estão na lista"]}
Não invente: só ponha um item se ele aparece na foto. Itens cadastrados:
`;

/** POST /api/crads/almox/contar — saída pela foto: a IA reconhece quais itens cadastrados estão na foto e conta cada um. O almoxarife confere e aprova. */
export function almoxContar(app: App, auth: RecordPB, corpo: { imagem?: string; tipo?: string }) {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, 'almox_cadastrar')) throw new Error('Só o almoxarife registra saídas.');
  const chave = lerConfig(app, 'gemini_chave').valor;
  if (!chave) return { ok: false, motivo: 'sem_chave', mensagem: 'A identificação pela IA ainda não foi ligada pelo administrador.', itens: [], nao_cadastrados: [] };
  const limite = lerConfig(app, 'ia_limite_dia').numero || LIMITE_IA_PADRAO;
  const usos = usoIaHoje(app);
  if (usos >= limite) return { ok: false, motivo: 'limite', mensagem: 'O limite da IA de hoje acabou.', itens: [], nao_cadastrados: [] };
  const imagem = String(corpo.imagem ?? '').replace(/^data:[^,]+,/, '');
  const tipo = /^image\/(jpeg|png|webp)$/.test(String(corpo.tipo)) ? String(corpo.tipo) : 'image/jpeg';
  if (imagem.length < 100 || imagem.length > 6_000_000) return { ok: false, motivo: 'foto', mensagem: 'A foto não chegou inteira. Tire de novo.', itens: [], nao_cadastrados: [] };
  const cadastrados = (app.findRecordsByFilter('almox_item', 'excluido = false', 'nome', 400, 0) as RecordPB[]).filter((r) => r.get('ativo') !== false);
  if (!cadastrados.length) return { ok: false, motivo: 'vazio', mensagem: 'Ainda não há itens cadastrados.', itens: [], nao_cadastrados: [] };
  const lista = cadastrados.map((r, k) => `${k + 1}. ${r.getString('nome')} (${r.getString('unidade') || 'unidade'})${r.getString('descricao') ? ' — ' + r.getString('descricao').slice(0, 80) : ''}`).join('\n');
  gravarConfig(app, 'ia_uso', hojeDia(), usos + 1);
  const parts = [{ text: PROMPT_CONTAR + lista }, { inline_data: { mime_type: tipo, data: imagem } }];
  const r = perguntarIA(app, chave, parts, 'preciso');
  if (!r.ok) return { ...r, itens: [], nao_cadastrados: [] };
  try {
    const d = r.d;
    const somados = new Map<string, { item_id: string; nome: string; unidade: string; quantidade: number; certeza: string }>();
    for (const x of (Array.isArray(d?.itens) ? d.itens : []) as any[]) {
      const rec = cadastrados[Math.round(Number(x?.n)) - 1];
      const q = Math.max(0, Math.round(Number(x?.quantidade) * 100) / 100);
      if (!rec || !(q > 0)) continue;
      const ant = somados.get(rec.id);
      somados.set(rec.id, { item_id: rec.id, nome: rec.getString('nome'), unidade: rec.getString('unidade') || 'unidade', quantidade: (ant?.quantidade ?? 0) + q, certeza: ['alta', 'media', 'baixa'].includes(String(x?.certeza)) ? String(x.certeza) : 'media' });
    }
    const nao = ((Array.isArray(d?.nao_cadastrados) ? d.nao_cadastrados : []) as unknown[]).map((n) => String(n ?? '').trim().slice(0, 80)).filter(Boolean).slice(0, 10);
    return { ok: true, itens: [...somados.values()], nao_cadastrados: nao };
  } catch (err) {
    console.log('IA (contar saída): ' + String(err));
    return { ok: false, motivo: 'erro', mensagem: 'A IA não respondeu agora.', itens: [], nao_cadastrados: [] };
  }
}

const baseOpenverse = () => (($os?.getenv?.('CRADS_OPENVERSE_URL') as string) || 'https://api.openverse.org').replace(/\/$/, '');
const baseCommons = () => (($os?.getenv?.('CRADS_COMMONS_URL') as string) || 'https://commons.wikimedia.org').replace(/\/$/, '');
const semTags = (t: unknown) => String(t ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

interface ImagemLivre {
  url: string;
  original: string;
  credito: string;
}

function fotoCommons(p: any): ImagemLivre {
  const ii = p.imageinfo?.[0] ?? {};
  const m = ii.extmetadata ?? {};
  return { url: String(ii.thumburl || ''), original: String(ii.descriptionurl || ''), credito: [semTags(m.Artist?.value).slice(0, 60), semTags(m.LicenseShortName?.value), 'Wikimedia Commons'].filter(Boolean).join(' · ') };
}

function imagensCommons(termo: string): ImagemLivre[] {
  try {
    const url = `${baseCommons()}/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=${encodeURIComponent(`${termo} filetype:bitmap`)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=320`;
    const r = $http.send({ url, method: 'GET', headers: { accept: 'application/json', 'user-agent': 'CRAD-almoxarifado/1.0 (app de viveiros)' }, timeout: 6 });
    if (r.statusCode !== 200) return [];
    const paginas = Object.values((r.json?.query?.pages ?? {}) as Record<string, any>).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
    return paginas
      .map(fotoCommons)
      .filter((i) => /^https:\/\//.test(i.url));
  } catch {
    return [];
  }
}

function imagensOpenverse(termo: string): ImagemLivre[] {
  try {
    const r = $http.send({ url: `${baseOpenverse()}/v1/images/?q=${encodeURIComponent(termo)}&page_size=6&mature=false`, method: 'GET', headers: { accept: 'application/json' }, timeout: 6 });
    if (r.statusCode !== 200) return [];
    return ((r.json?.results as any[]) ?? [])
      .slice(0, 6)
      .map((i) => ({
        url: String(i.thumbnail || i.url || ''),
        original: String(i.foreign_landing_url || i.url || ''),
        credito: [i.creator ? String(i.creator) : '', i.license ? `CC ${String(i.license).toUpperCase()}${i.license_version ? ' ' + String(i.license_version) : ''}` : '', 'Openverse'].filter(Boolean).join(' · '),
      }))
      .filter((i) => /^https:\/\//.test(i.url));
  } catch {
    return [];
  }
}

/** Foto principal dos artigos da Wikipédia: cada objeto costuma ter uma, escolhida para mostrar bem o que ele é. */
function imagensWikipedia(termo: string, idioma: 'en' | 'pt'): ImagemLivre[] {
  const cabecalhos = { accept: 'application/json', 'user-agent': 'CRAD-almoxarifado/1.0 (app de viveiros)' };
  try {
    const base = (($os?.getenv?.('CRADS_WIKIPEDIA_URL') as string) || `https://${idioma}.wikipedia.org`).replace(/\/$/, '');
    const r = $http.send({ url: `${base}/w/api.php?action=query&format=json&generator=search&gsrnamespace=0&gsrlimit=4&gsrsearch=${encodeURIComponent(termo)}&prop=pageimages&piprop=name&pilicense=free`, method: 'GET', headers: cabecalhos, timeout: 6 });
    if (r.statusCode !== 200) return [];
    const nomes = Object.values((r.json?.query?.pages ?? {}) as Record<string, any>)
      .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
      .map((p) => String(p.pageimage ?? ''))
      .filter((n) => /\.(jpe?g|png|webp)$/i.test(n));
    if (!nomes.length) return [];
    // o endereço, o autor e a licença vêm do Commons, onde essas fotos ficam
    const f = $http.send({ url: `${baseCommons()}/w/api.php?action=query&format=json&titles=${encodeURIComponent(nomes.map((n) => `File:${n}`).join('|'))}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=320`, method: 'GET', headers: cabecalhos, timeout: 6 });
    if (f.statusCode !== 200) return [];
    const limpo = (t: unknown) => String(t ?? '').replace(/^[^:]+:/, '').replace(/_/g, ' ');
    const ordem = nomes.map(limpo);
    return Object.values((f.json?.query?.pages ?? {}) as Record<string, any>)
      .sort((a, b) => ordem.indexOf(limpo(a.title)) - ordem.indexOf(limpo(b.title)))
      .map(fotoCommons)
      .filter((i) => /^https:\/\//.test(i.url));
  } catch {
    return [];
  }
}

function base64De(b: ArrayLike<number>): string {
  const partes: string[] = [];
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    partes.push(B64[n >> 18] + B64[(n >> 12) & 63] + (i + 1 < b.length ? B64[(n >> 6) & 63] : '=') + (i + 2 < b.length ? B64[n & 63] : '='));
  }
  return partes.join('');
}

/** Baixa a miniatura para a IA olhar. Só dos bancos de fotos conhecidos. */
function baixarMiniatura(url: string): { mime_type: string; data: string } | null {
  if (!/^https:\/\/(upload\.wikimedia\.org|api\.openverse\.org)\//.test(url)) return null;
  const teste = $os?.getenv?.('CRADS_MINIATURAS_URL') as string;
  try {
    const r = $http.send({ url: teste ? url.replace(/^https:\/\/[^/]+/, teste) : url, method: 'GET', headers: { 'user-agent': 'CRAD-almoxarifado/1.0 (app de viveiros)' }, timeout: 5 });
    const bytes = r.body as unknown as ArrayLike<number>;
    if (r.statusCode !== 200 || !bytes?.length || bytes.length > 400_000) return null;
    // o tipo vem dos primeiros bytes, não do que o site diz
    const tipo = bytes[0] === 0xff && bytes[1] === 0xd8 ? 'image/jpeg' : bytes[0] === 0x89 && bytes[1] === 0x50 ? 'image/png' : bytes[0] === 0x52 && bytes[8] === 0x57 ? 'image/webp' : '';
    return tipo ? { mime_type: tipo, data: base64De(bytes) } : null;
  } catch {
    return null;
  }
}

/**
 * A IA olha as fotos candidatas e devolve só as que servem de foto de catálogo,
 * da melhor para a pior. null = não deu para conferir (sem chave, sem cota, falha).
 */
function escolherFotos(app: App, item: string, candidatas: ImagemLivre[]): ImagemLivre[] | null {
  const chave = lerConfig(app, 'gemini_chave').valor;
  const usos = usoIaHoje(app);
  if (!chave || usos >= (lerConfig(app, 'ia_limite_dia').numero || LIMITE_IA_PADRAO)) return null;
  const vistas: ImagemLivre[] = [];
  const parts: unknown[] = [];
  const fim = Date.now() + 15_000;
  for (const c of candidatas) {
    if (Date.now() > fim) break;
    const foto = baixarMiniatura(c.url);
    if (!foto) continue;
    vistas.push(c);
    parts.push({ text: `Foto ${vistas.length}:` }, { inline_data: foto });
  }
  if (!vistas.length) return null;
  parts.push({
    text: `Escolha as fotos que servem para ilustrar o item de almoxarifado "${item}" num catálogo.
Serve: o próprio objeto, reconhecível, em destaque e de preferência inteiro, sozinho e com fundo simples, como foto de loja.
Não serve: pessoa em destaque, paisagem, prédio, animal, vários objetos diferentes juntos, outro objeto parecido, desenho antigo, texto, ou foto em que é preciso procurar o objeto.
Seja exigente: é melhor devolver uma só, ou nenhuma, do que uma foto ruim.
Responda só em JSON: {"boas": [números das fotos que servem, da melhor para a pior]}`,
  });
  gravarConfig(app, 'ia_uso', hojeDia(), usos + 1);
  const r = perguntarIA(app, chave, parts, 'rapido', (d) => Array.isArray(d?.boas));
  if (!r.ok || !Array.isArray(r.d?.boas)) return null;
  return [...new Set((r.d.boas as unknown[]).map((n) => vistas[Math.round(Number(n)) - 1]).filter(Boolean))].slice(0, 6);
}

/**
 * GET /api/crads/almox/imagens?q=&en= — fotos ilustrativas de uso livre para o cadastro por lista.
 * Junta candidatas da Wikipédia, do Wikimedia Commons e do Openverse (com o nome em português e o
 * termo em inglês dado pela IA) e a IA fica só com as que mostram bem o objeto. `conferidas` diz se
 * a IA olhou as fotos; sem ela, vão as candidatas e a pessoa escolhe.
 */
export function almoxImagens(app: App, auth: RecordPB, q: string, en = '') {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, 'almox_cadastrar')) throw new Error('Só o almoxarife cadastra itens.');
  const pt = String(q ?? '').trim().slice(0, 80);
  const ing = String(en ?? '').trim().slice(0, 80);
  if (!pt && !ing) return { imagens: [], conferidas: false };
  const candidatas: ImagemLivre[] = [];
  const juntar = (lista: ImagemLivre[], max: number) => {
    for (const i of lista.slice(0, max)) if (candidatas.length < 14 && !candidatas.some((c) => c.url === i.url)) candidatas.push(i);
  };
  if (ing) juntar(imagensWikipedia(ing, 'en'), 3);
  if (pt) juntar(imagensWikipedia(pt, 'pt'), 2);
  juntar(imagensCommons(ing || pt), 6);
  juntar(imagensOpenverse(ing || pt), 6);
  if (!candidatas.length) return { imagens: [], conferidas: false };
  const boas = escolherFotos(app, ing ? `${pt} (${ing})` : pt, candidatas);
  return boas ? { imagens: boas, conferidas: true } : { imagens: candidatas.slice(0, 6), conferidas: false };
}

function lerPedidoAlmox(tx: App, id: string): Registro {
  const rec = buscar(tx, 'almox_pedido', id);
  if (!rec || rec.getBool('excluido')) throw new Error('Pedido não encontrado.');
  return paraObjeto(colecao('almox_pedido'), rec);
}

/** POST /api/crads/almox/pedido/{id}/analisar — o administrador, ou quem ele escolheu para autorizar, aprova (inteiro ou em parte) ou recusa. */
export function almoxAnalisar(app: App, auth: RecordPB, id: string, corpo: { aprovar?: Record<string, number>; motivo?: string }) {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, 'almox_aprovar')) throw new Error('Você não tem acesso para autorizar pedidos de material.');
  let resultado: Registro | null = null;
  app.runInTransaction((tx: App) => {
    const p = lerPedidoAlmox(tx, id);
    if (p.situacao !== 'enviado') throw new Error('Este pedido não está esperando aprovação.');
    // vale para todos, inclusive o administrador
    if (p.solicitante_usuario_id === ctx.id) throw new Error('Quem pede não autoriza. Outra pessoa precisa autorizar este pedido.');
    const itens = itensDoPedido(p);
    const aprovar = corpo.aprovar ?? {};
    for (const i of itens) {
      const q = Number(aprovar[i.item_id] ?? 0);
      if (!Number.isFinite(q) || q < 0 || q > i.pedida) throw new Error(`Quantidade aprovada inválida para ${i.nome}.`);
    }
    const novos = itens.map((i) => ({ ...i, aprovada: Number(aprovar[i.item_id] ?? 0) }));
    const total = novos.reduce((s, i) => s + i.aprovada, 0);
    const inteiro = novos.every((i) => i.aprovada === i.pedida);
    const situacao = total === 0 ? 'recusado' : inteiro ? 'aprovado' : 'aprovado_parcial';
    if (situacao !== 'aprovado' && !String(corpo.motivo ?? '').trim()) throw new Error(situacao === 'recusado' ? 'Diga o motivo da recusa.' : 'Diga por que foi aprovado só em parte.');
    const novo = { ...p, itens: novos, situacao, motivo: String(corpo.motivo ?? '').trim(), analisado_por: ctx.id, analisado_por_nome: auth.getString('name'), analisado_em: hojeISO(), versao: Number(p.versao) + 1, atualizado_por: ctx.id };
    gravar(tx, colecao('almox_pedido'), novo);
    auditar(tx, { colecao: 'almox_pedido', registro_id: id, acao: 'analisar', antes: p, depois: novo, usuario_id: ctx.id });
    resultado = novo;
  });
  return resultado;
}

/** POST /api/crads/almox/pedido/{id}/entregar — o almoxarife entrega: dá baixa no estoque (nunca fica negativo). */
export function almoxEntregar(app: App, auth: RecordPB, id: string, corpo: { entregar?: Record<string, number>; recebedor?: string }) {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, 'almox_entregar')) throw new Error('Só o almoxarife registra a entrega.');
  const recebedor = String(corpo.recebedor ?? '').trim();
  if (!recebedor) throw new Error('Escreva quem recebeu o material.');
  let resultado: Registro | null = null;
  app.runInTransaction((tx: App) => {
    const p = lerPedidoAlmox(tx, id);
    if (p.situacao !== 'aprovado' && p.situacao !== 'aprovado_parcial') throw new Error('Só pedidos aprovados podem ser entregues.');
    const itens = itensDoPedido(p);
    const entregar = corpo.entregar ?? {};
    const saem = itens.filter((i) => Number(entregar[i.item_id]) > 0).map((i) => i.item_id);
    if (!p.liberado_em) exigirSemPendencia(tx, { id: String(p.solicitante_usuario_id) }, saem);
    // quem recebe no lugar também não pode ter pendência
    if (!p.liberado_em) exigirSemPendencia(tx, { nome: recebedor }, saem);
    const ids = itens.map((i) => i.item_id);
    const movs = todos(tx, 'almox_mov').filter((m) => ids.includes(String(m.item_id)));
    const faltas = faltasNaEntrega(itens, entregar, saldosAlmox(movs as never));
    if (faltas.length) throw new Error(`Não dá para entregar: ${faltas.join(' ')}`);
    if (!itens.some((i) => Number(entregar[i.item_id]) > 0)) throw new Error('Escreva quanto está sendo entregue.');
    const agora = hojeISO();
    const ano = Number(agora.slice(0, 4));
    for (const i of itens) {
      const q = Number(entregar[i.item_id] ?? 0);
      if (!(q > 0)) continue;
      const reg = {
        id: novoId(),
        versao: 1,
        excluido: false,
        criado_por: ctx.id,
        atualizado_por: ctx.id,
        criado_no_aparelho_em: agora,
        codigo: formatarCodigo('MA', ano, reservarNumeros(tx, 'MA', ano, 1).inicio),
        item_id: i.item_id,
        tipo: 'saida',
        quantidade: q,
        item_nome: i.nome,
        unidade: i.unidade,
        destino: String(p.destino ?? ''),
        destino_viveiro_id: p.destino_viveiro_id ?? null,
        recebedor,
        pedido_id: id,
        pedido_codigo: String(p.codigo ?? ''),
        feito_por_nome: auth.getString('name'),
      };
      gravar(tx, colecao('almox_mov'), reg);
      auditar(tx, { colecao: 'almox_mov', registro_id: reg.id, acao: 'criar', antes: null, depois: reg, usuario_id: ctx.id });
    }
    const novo = { ...p, itens: itens.map((i) => ({ ...i, entregue: Number(entregar[i.item_id] ?? 0) })), situacao: 'entregue', recebedor, entregue_por: ctx.id, entregue_por_nome: auth.getString('name'), entregue_em: agora, versao: Number(p.versao) + 1, atualizado_por: ctx.id };
    gravar(tx, colecao('almox_pedido'), novo);
    auditar(tx, { colecao: 'almox_pedido', registro_id: id, acao: 'entregar', antes: p, depois: novo, usuario_id: ctx.id });
    resultado = novo;
  });
  return resultado;
}

/**
 * POST /api/crads/almox/saidas/recebidas — fecha a entrega das saídas sem pedido:
 * diz quem recebeu. Só completa o que está em branco; o resto da saída não muda.
 */
export function almoxConfirmarSaidas(app: App, auth: RecordPB, corpo: { ids?: string[]; recebedor?: string }) {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, 'almox_entregar')) throw new Error('Só o almoxarife registra a entrega.');
  const recebedor = String(corpo.recebedor ?? '').trim().slice(0, 120);
  if (!recebedor) throw new Error('Escreva quem recebeu o material.');
  const ids = Array.isArray(corpo.ids) ? [...new Set(corpo.ids.map(String))].slice(0, 200) : [];
  if (!ids.length) throw new Error('Escolha a saída.');
  app.runInTransaction((tx: App) => {
    exigirSemPendencia(tx, { nome: recebedor }, ids.map((id) => buscar(tx, 'almox_mov', id)?.getString('item_id') ?? ''));
    for (const id of ids) {
      const rec = buscar(tx, 'almox_mov', id);
      const antes = rec && paraObjeto(colecao('almox_mov'), rec);
      if (!antes || antes.excluido || antes.tipo !== 'saida') throw new Error('Saída não encontrada. Sincronize e tente de novo.');
      if (String(antes.recebedor ?? '').trim()) throw new Error(`A saída ${String(antes.codigo ?? '')} já tem quem recebeu: ${String(antes.recebedor)}.`);
      const depois = { ...antes, recebedor, versao: Number(antes.versao) + 1, atualizado_por: ctx.id };
      gravar(tx, colecao('almox_mov'), depois);
      auditar(tx, { colecao: 'almox_mov', registro_id: id, acao: 'entregar', antes, depois, usuario_id: ctx.id });
    }
  });
  return { ok: true, confirmadas: ids.length };
}

// ---------------------------------------------------------------------------
// patrimônio: bens com plaqueta, empréstimo com termo de comodato, ocorrências

function exigirPatrimonio(app: App, auth: RecordPB): ContextoUsuario {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, 'almox_patrimonio')) throw new Error('Só o almoxarife cuida do patrimônio.');
  return ctx;
}

function lerAlmox(tx: App, col: string, id: string, oque: string): Registro {
  const rec = buscar(tx, col, id);
  if (!rec || rec.getBool('excluido')) throw new Error(`${oque}: não encontrado. Sincronize e tente de novo.`);
  return paraObjeto(colecao(col), rec);
}

/** Grava a mudança de um registro que já existe, com a versão nova e a auditoria. */
function mudarAlmox(tx: App, col: string, antes: Registro, mudancas: Record<string, unknown>, acao: string, usuarioId: string): Registro {
  const depois = { ...antes, ...mudancas, versao: Number(antes.versao) + 1, atualizado_por: usuarioId } as Registro;
  gravar(tx, colecao(col), depois);
  auditar(tx, { colecao: col, registro_id: String(antes.id), acao, antes: semImagens(antes), depois: semImagens(depois), usuario_id: usuarioId });
  return depois;
}

function criarAlmox(tx: App, col: string, dados: Record<string, unknown>, acao: string, usuarioId: string): Registro {
  const c = colecao(col);
  const agora = hojeISO();
  const reg = { ...dados, id: String(dados.id ?? novoId()), versao: 1, excluido: false, criado_por: usuarioId, atualizado_por: usuarioId, criado_no_aparelho_em: agora } as unknown as Registro;
  if (c.prefixoCodigo) {
    const tipo = c.prefixoCodigo as FaixaCodigo['tipo'];
    const ano = Number(diaNoTocantins().slice(0, 4));
    reg.codigo = formatarCodigo(tipo, ano, reservarNumeros(tx, tipo, ano, 1).inicio);
  }
  gravar(tx, c, reg);
  auditar(tx, { colecao: col, registro_id: reg.id, acao, antes: null, depois: semImagens(reg), usuario_id: usuarioId });
  return reg;
}

/** A auditoria não guarda fotos, assinatura nem CPF de novo (já estão no registro protegido). */
function semImagens(r: Record<string, unknown>): Record<string, unknown> {
  const o: Record<string, unknown> = { ...r };
  if ('assinatura' in o) o.assinatura = '(assinada)';
  for (const c of ['cpf', 'telefone', 'email']) if (o[c]) o[c] = '(protegido)';
  if (Array.isArray(o.bens)) o.bens = (o.bens as Record<string, unknown>[]).map((b) => ({ ...b, foto: b.foto ? '(foto)' : undefined, foto_devolucao: b.foto_devolucao ? '(foto)' : undefined }));
  return o;
}

function eventoDoBem(tx: App, ctx: { id: string }, nome: string, e: { bem_id: string; tipo: string; texto: string; usuario_nome?: string; emprestimo_id?: string; ocorrencia_id?: string; codigo_ref?: string }) {
  criarAlmox(tx, 'almox_bem_evento', { ...e, feito_por_nome: nome }, 'criar', ctx.id);
}

function pendenciasAgora(app: App) {
  return pendenciasDeBens(todos(app, 'almox_emprestimo') as never, todos(app, 'almox_ocorrencia') as never, diaNoTocantins());
}

const FOTO_PEQUENA = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
function fotoPequena(v: unknown, obrigatoria: string): string {
  const s = String(v ?? '');
  if (!s) {
    if (obrigatoria) throw new Error(obrigatoria);
    return '';
  }
  if (s.length > 120_000 || !FOTO_PEQUENA.test(s)) throw new Error('A foto não chegou inteira. Tire de novo.');
  return s;
}

const DATA_OK = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

/** Registro de patrimônio vindo do aparelho que o servidor não pode aceitar? Devolve o motivo. */
function recusaPatrimonio(tx: App, col: string, id: string, dados: Registro, ctx: ContextoUsuario): string | null {
  if (col === 'almox_bem') {
    const iguais = tx.findRecordsByFilter('almox_bem', 'patrimonio_chave = {:c} && id != {:i} && excluido = false', '', 1, 0, { c: String(dados.patrimonio_chave ?? ''), i: id });
    if (iguais.length) return `O patrimônio ${String(dados.patrimonio)} já está cadastrado: ${iguais[0].getString('nome')}.`;
  }
  if (col === 'almox_ocorrencia') {
    const bem = buscar(tx, 'almox_bem', String(dados.bem_id ?? ''));
    if (!bem) return 'Este bem não está no servidor.';
    if (bem.getString('situacao') === 'baixado') return 'Este bem já foi baixado do patrimônio.';
    // quem não cuida do patrimônio só avisa do bem que está com ele
    if (!temPermissao(ctx, 'almox_patrimonio') && bem.getString('responsavel_usuario_id') !== ctx.id) return 'Só quem está com o bem, ou o almoxarife, avisa o problema.';
  }
  return null;
}

/** Depois de gravar o que veio do aparelho: acerta a ocorrência e o bem, e escreve a linha do tempo. */
function aposPatrimonio(tx: App, col: string, antes: Registro | null, reg: Registro, ctx: ContextoUsuario, nome: string): Registro | null {
  if (col === 'almox_bem') {
    if (!antes) eventoDoBem(tx, ctx, nome, { bem_id: reg.id, tipo: 'entrada', texto: reg.origem === 'lista' ? 'Entrou pela lista oficial.' : 'Entrou no almoxarifado.' });
    else {
      const mudou = ['nome', 'descricao', 'categoria'].filter((c) => String(antes[c] ?? '') !== String(reg[c] ?? ''));
      if (mudou.length) eventoDoBem(tx, ctx, nome, { bem_id: reg.id, tipo: 'edicao', texto: mudou.map((c) => `${{ nome: 'Nome', descricao: 'Descrição', categoria: 'Categoria' }[c]}: ${String(antes[c] || '—')} → ${String(reg[c] || '—')}`).join('; ').slice(0, 900) });
    }
    return null;
  }
  if (col === 'almox_ocorrencia' && !antes) {
    const bem = lerAlmox(tx, 'almox_bem', String(reg.bem_id), 'Bem');
    // com quem está, o termo, o nome e o número vêm do cadastro, não do aparelho
    const certo = { ...reg, patrimonio: bem.patrimonio, bem_nome: bem.nome, emprestimo_id: bem.emprestimo_id ?? '', usuario_id: bem.responsavel_usuario_id ?? '', usuario_nome: bem.responsavel_nome ?? '', registrado_por_nome: nome } as Registro;
    gravar(tx, colecao(col), certo);
    const tipo = String(reg.tipo);
    mudarAlmox(tx, 'almox_bem', bem, ehPerda(tipo) ? { situacao: tipo } : { estado: tipo === 'quebrou' ? 'quebrado' : 'defeito', ...(bem.situacao === 'disponivel' ? { situacao: 'manutencao' } : {}) }, 'ocorrencia', ctx.id);
    eventoDoBem(tx, ctx, nome, { bem_id: bem.id, tipo: 'ocorrencia', texto: `${ROTULO_OCORRENCIA[tipo]}: ${String(reg.relato)}`.slice(0, 900), usuario_nome: String(certo.usuario_nome ?? ''), emprestimo_id: String(certo.emprestimo_id ?? ''), ocorrencia_id: reg.id, codigo_ref: String(reg.codigo ?? '') });
    return certo;
  }
  return null;
}

/** GET /api/crads/almox/comodatarios — quem pode levar um bem (equipe e SEMARH), com os dados do último termo. */
export function almoxComodatarios(app: App, auth: RecordPB) {
  const ctx = exigirPatrimonio(app, auth);
  const viveiros = new Map(todos(app, 'viveiro').map((v) => [v.id, String(v.nome)]));
  const equipe = new Map<string, string>();
  for (const v of app.findRecordsByFilter('usuario_viveiro', 'excluido = false', '', 0, 0) as RecordPB[]) {
    if (!equipe.has(v.getString('usuario_id'))) equipe.set(v.getString('usuario_id'), `${NOME_PERFIL[v.getString('perfil')] ?? ''}|${viveiros.get(v.getString('viveiro_id')) ?? ''}`);
  }
  const ultimos = new Map<string, Registro>();
  for (const c of todos(app, 'almox_comodatario')) {
    const u = String(c.usuario_id);
    if (!ultimos.has(u) || String(c.criado_no_aparelho_em) > String(ultimos.get(u)!.criado_no_aparelho_em)) ultimos.set(u, c);
  }
  const pend = pendenciasAgora(app);
  const pessoas = (app.findRecordsByFilter('users', "id != ''", 'name', 0, 0) as RecordPB[])
    .filter((u) => u.id !== ctx.id && (equipe.has(u.id) || u.getBool('gestor_geral') || !!perfilAlmoxDe(u.getString('almox')) || u.getBool('almox_autoriza')))
    .map((u) => {
      const [funcao, lotacao] = (equipe.get(u.id) ?? '|').split('|');
      const x = ultimos.get(u.id);
      return { usuario_id: u.id, nome: u.getString('name'), email: String(x?.email || u.getString('email')), cpf: String(x?.cpf ?? ''), telefone: String(x?.telefone ?? ''), funcao: String(x?.funcao || funcao), lotacao: String(x?.lotacao || lotacao || 'SEMARH'), bloqueio: mensagemBloqueio(pendenciasDaPessoa(pend, { id: u.id })) };
    });
  return { pessoas };
}

/** POST /api/crads/almox/emprestar — registra o empréstimo com o termo de comodato assinado na tela. */
export function almoxEmprestar(
  app: App,
  auth: RecordPB,
  corpo: { usuario_id?: string; cpf?: string; telefone?: string; email?: string; funcao?: string; lotacao?: string; local_uso?: string; finalidade?: string; devolver_ate?: string; assinatura?: string; liberacao_motivo?: string; bens?: { id?: string; estado?: string; foto?: string }[] },
) {
  const ctx = exigirPatrimonio(app, auth);
  const txt = (v: unknown, max = 160) => String(v ?? '').trim().slice(0, max);
  const pessoa = buscar(app, 'users', String(corpo.usuario_id ?? ''));
  if (!pessoa) throw new Error('Escolha quem vai levar.');
  if (pessoa.id === ctx.id) throw new Error('Quem leva não registra o próprio empréstimo. Outra pessoa precisa registrar.');
  if (!almoxComodatarios(app, auth).pessoas.some((x) => x.usuario_id === pessoa.id)) throw new Error('O empréstimo é só para a SEMARH e a equipe dos viveiros.');
  const cpf = String(corpo.cpf ?? '').replace(/\D/g, '');
  if (!cpfValido(cpf)) throw new Error('Confira o CPF.');
  for (const [v, m] of [[corpo.telefone, 'Escreva o telefone.'], [corpo.funcao, 'Escreva a função.'], [corpo.lotacao, 'Escreva a lotação.'], [corpo.local_uso, 'Diga onde o bem vai ser usado.'], [corpo.finalidade, 'Diga para que vai ser usado.']] as [unknown, string][]) if (!txt(v)) throw new Error(m);
  const hoje = diaNoTocantins();
  const ate = String(corpo.devolver_ate ?? '');
  if (!DATA_OK(ate) || ate < hoje) throw new Error('Escolha a data de devolução (de hoje em diante).');
  const assinatura = String(corpo.assinatura ?? '');
  if (!/^data:image\/png;base64,/.test(assinatura) || !FOTO_PEQUENA.test(assinatura) || assinatura.length > 600_000) throw new Error('Falta a assinatura de quem leva.');
  const pedidos = Array.isArray(corpo.bens) ? corpo.bens : [];
  if (!pedidos.length) throw new Error('Escolha o bem.');
  if (pedidos.length > 10) throw new Error('No máximo 10 bens em cada termo.');
  if (new Set(pedidos.map((b) => b.id)).size !== pedidos.length) throw new Error('O mesmo bem está duas vezes.');
  const motivo = txt(corpo.liberacao_motivo, 500);
  let resultado: Registro | null = null;
  app.runInTransaction((tx: App) => {
    const bloqueio = mensagemBloqueio(pendenciasDaPessoa(pendenciasAgora(tx), { id: pessoa.id }));
    if (bloqueio && !(ctx.gestorGeral && motivo)) throw new Error(`${bloqueio}${ctx.gestorGeral ? ' Para liberar, escreva o motivo.' : ''}`);
    const nomePessoa = pessoa.getString('name');
    const bens = pedidos.map((b) => {
      const reg = lerAlmox(tx, 'almox_bem', String(b.id ?? ''), 'Bem');
      if (reg.situacao !== 'disponivel') throw new Error(`${String(reg.nome)} (Pat. ${String(reg.patrimonio)}) não está no almoxarifado: ${ROTULO_SITUACAO_BEM[String(reg.situacao)] ?? ''}${reg.responsavel_nome ? `, com ${String(reg.responsavel_nome)}` : ''}.`);
      const estado = String(b.estado ?? 'bom');
      if (!(ESTADOS_BEM as readonly string[]).includes(estado) || estado === 'quebrado') throw new Error('Bem quebrado não pode ser emprestado.');
      return { reg, estado, foto: fotoPequena(b.foto, `Tire a foto de hoje: ${String(reg.nome)}.`) };
    });
    const codigoCurto = () => novoId().slice(0, 4).toUpperCase();
    const emp = criarAlmox(
      tx,
      'almox_emprestimo',
      {
        comodatario_usuario_id: pessoa.id,
        comodatario_nome: nomePessoa,
        local_uso: txt(corpo.local_uso),
        finalidade: txt(corpo.finalidade, 300),
        bens: bens.map((b) => ({ bem_id: b.reg.id, patrimonio: b.reg.patrimonio, nome: b.reg.nome, descricao: String(b.reg.descricao ?? '').slice(0, 300), estado: b.estado, foto: b.foto })),
        entregue_em: hojeISO(),
        devolver_ate: ate,
        prorrogacoes: [],
        situacao: 'ativo',
        almoxarife_usuario_id: ctx.id,
        almoxarife_nome: auth.getString('name'),
        verificacao: `${codigoCurto()}-${codigoCurto()}`,
        ...(bloqueio ? { liberacao_motivo: motivo, liberado_por_nome: auth.getString('name') } : {}),
      },
      'emprestar',
      ctx.id,
    );
    criarAlmox(tx, 'almox_comodatario', { usuario_id: pessoa.id, emprestimo_id: emp.id, nome: nomePessoa, cpf, telefone: txt(corpo.telefone, 40), email: txt(corpo.email) || pessoa.getString('email'), funcao: txt(corpo.funcao), lotacao: txt(corpo.lotacao), assinatura: { imagem: assinatura } }, 'emprestar', ctx.id);
    for (const b of bens) {
      mudarAlmox(tx, 'almox_bem', b.reg, { situacao: 'emprestado', estado: b.estado, local: emp.local_uso, responsavel_usuario_id: pessoa.id, responsavel_nome: nomePessoa, emprestimo_id: emp.id }, 'emprestar', ctx.id);
      eventoDoBem(tx, ctx, auth.getString('name'), { bem_id: b.reg.id, tipo: 'emprestimo', texto: `Para ${nomePessoa}, em ${String(emp.local_uso)}. Devolver até ${diaBR(ate)}. Estado: ${ROTULO_ESTADO_BEM[b.estado]}.`, usuario_nome: nomePessoa, emprestimo_id: emp.id, codigo_ref: String(emp.codigo) });
    }
    resultado = emp;
  });
  return resultado;
}

/** Fecha as ocorrências abertas de um bem. */
function resolverOcorrencias(tx: App, bemId: string, resolucao: string, usuarioId: string, nome: string) {
  for (const o of todos(tx, 'almox_ocorrencia')) {
    if (o.bem_id === bemId && o.situacao !== 'resolvida') mudarAlmox(tx, 'almox_ocorrencia', o, { situacao: 'resolvida', resolvido_em: hojeISO(), resolvido_por_nome: nome, resolucao }, 'resolver', usuarioId);
  }
}

/** Marca um bem do termo como devolvido (ou perdido); quando não falta nenhum, o termo é encerrado. */
function fecharBemNoTermo(tx: App, emp: Registro, bemId: string, mudancas: Record<string, unknown>, acao: string, usuarioId: string): Registro {
  const bens = bensDoEmprestimo(emp).map((b) => (b.bem_id === bemId && !b.devolvido_em ? { ...b, devolvido_em: hojeISO(), ...mudancas } : b));
  const acabou = bens.every((b) => b.devolvido_em);
  return mudarAlmox(tx, 'almox_emprestimo', emp, { bens, ...(acabou ? { situacao: 'encerrado', encerrado_em: hojeISO() } : {}) }, acao, usuarioId);
}

/** POST /api/crads/almox/emprestimo/{id}/devolver — o almoxarife recebe o bem de volta, no estado em que veio. */
export function almoxDevolver(app: App, auth: RecordPB, id: string, corpo: { bem_id?: string; estado?: string; observacao?: string; foto?: string; local?: string }) {
  const ctx = exigirPatrimonio(app, auth);
  const estado = String(corpo.estado ?? '');
  if (!(ESTADOS_BEM as readonly string[]).includes(estado)) throw new Error('Diga como o bem voltou.');
  const observacao = String(corpo.observacao ?? '').trim().slice(0, 500);
  if (estado !== 'bom' && !observacao) throw new Error('Escreva o que está errado no bem.');
  const foto = fotoPequena(corpo.foto, estado === 'bom' ? '' : 'Tire a foto do bem.');
  const nome = auth.getString('name');
  let resultado: Registro | null = null;
  app.runInTransaction((tx: App) => {
    const emp = lerAlmox(tx, 'almox_emprestimo', id, 'Empréstimo');
    if (emp.comodatario_usuario_id === ctx.id) throw new Error('Quem está com o bem não registra a própria devolução. Outra pessoa precisa receber.');
    const b = bensDoEmprestimo(emp).find((x) => x.bem_id === corpo.bem_id);
    if (!b) throw new Error('Este bem não está neste termo.');
    if (b.devolvido_em) throw new Error('Este bem já foi devolvido.');
    resultado = fecharBemNoTermo(tx, emp, b.bem_id, { estado_devolucao: estado, observacao, foto_devolucao: foto || undefined, recebido_por_nome: nome }, 'devolver', ctx.id);
    const bem = lerAlmox(tx, 'almox_bem', b.bem_id, 'Bem');
    mudarAlmox(tx, 'almox_bem', bem, { situacao: estado === 'bom' ? 'disponivel' : 'manutencao', estado, local: String(corpo.local ?? '').trim().slice(0, 160) || 'Almoxarifado Central', responsavel_usuario_id: '', responsavel_nome: '', emprestimo_id: '' }, 'devolver', ctx.id);
    eventoDoBem(tx, ctx, nome, { bem_id: b.bem_id, tipo: 'devolucao', texto: `Voltou de ${String(emp.comodatario_nome)}. Estado: ${ROTULO_ESTADO_BEM[estado]}.${observacao ? ` ${observacao}` : ''}`, usuario_nome: String(emp.comodatario_nome), emprestimo_id: id, codigo_ref: String(emp.codigo) });
    resolverOcorrencias(tx, b.bem_id, `Devolvido (${ROTULO_ESTADO_BEM[estado].toLowerCase()}).`, ctx.id, nome);
  });
  return resultado;
}

/** POST /api/crads/almox/emprestimo/{id}/prorrogar — o almoxarife dá um prazo novo, com o motivo. */
export function almoxProrrogar(app: App, auth: RecordPB, id: string, corpo: { ate?: string; motivo?: string }) {
  const ctx = exigirPatrimonio(app, auth);
  const ate = String(corpo.ate ?? '');
  const motivo = String(corpo.motivo ?? '').trim().slice(0, 300);
  if (!motivo) throw new Error('Escreva o motivo do prazo novo.');
  let resultado: Registro | null = null;
  app.runInTransaction((tx: App) => {
    const emp = lerAlmox(tx, 'almox_emprestimo', id, 'Empréstimo');
    if (emp.situacao !== 'ativo') throw new Error('Este empréstimo já foi encerrado.');
    if (emp.comodatario_usuario_id === ctx.id) throw new Error('Quem está com o bem não muda o próprio prazo. Outra pessoa precisa registrar.');
    if (!DATA_OK(ate) || ate < diaNoTocantins() || ate <= String(emp.devolver_ate)) throw new Error('O prazo novo precisa ser depois do atual.');
    const lista = Array.isArray(emp.prorrogacoes) ? (emp.prorrogacoes as unknown[]) : [];
    resultado = mudarAlmox(tx, 'almox_emprestimo', emp, { devolver_ate: ate, prorrogacoes: [...lista, { de: emp.devolver_ate, ate, motivo, por: auth.getString('name'), em: hojeISO() }], lembrete_de: '', atraso_de: '' }, 'prorrogar', ctx.id);
    for (const b of bensDoEmprestimo(emp)) if (!b.devolvido_em) eventoDoBem(tx, ctx, auth.getString('name'), { bem_id: b.bem_id, tipo: 'prorrogacao', texto: `Devolver até ${diaBR(ate)} (era ${diaBR(emp.devolver_ate)}). ${motivo}`, usuario_nome: String(emp.comodatario_nome), emprestimo_id: id, codigo_ref: String(emp.codigo) });
  });
  return resultado;
}

/** POST /api/crads/almox/ocorrencia/{id}/liberar — perda ou furto: o almoxarifado libera a pessoa, com o motivo. */
export function almoxLiberarOcorrencia(app: App, auth: RecordPB, id: string, corpo: { motivo?: string }) {
  const ctx = exigirPatrimonio(app, auth);
  const motivo = String(corpo.motivo ?? '').trim().slice(0, 500);
  if (!motivo) throw new Error('Escreva o motivo da liberação.');
  const nome = auth.getString('name');
  let resultado: Registro | null = null;
  app.runInTransaction((tx: App) => {
    const o = lerAlmox(tx, 'almox_ocorrencia', id, 'Ocorrência');
    if (o.situacao === 'resolvida') throw new Error('Esta ocorrência já foi resolvida.');
    if (!ehPerda(o.tipo)) throw new Error('Bem quebrado ou com defeito: a pessoa é liberada quando devolve o bem.');
    if (o.usuario_id === ctx.id) throw new Error('Ninguém libera a si mesmo. Outra pessoa precisa liberar.');
    if (o.tipo === 'furtado' && !o.boletim) throw new Error('Falta anexar o boletim de ocorrência.');
    resultado = mudarAlmox(tx, 'almox_ocorrencia', o, { situacao: 'resolvida', resolvido_em: hojeISO(), resolvido_por_nome: nome, resolucao: motivo }, 'liberar', ctx.id);
    const bem = lerAlmox(tx, 'almox_bem', String(o.bem_id), 'Bem');
    // o bem continua perdido, mas sai do nome da pessoa e do termo
    if (o.emprestimo_id && bem.emprestimo_id === o.emprestimo_id) {
      const emp = lerAlmox(tx, 'almox_emprestimo', String(o.emprestimo_id), 'Empréstimo');
      fecharBemNoTermo(tx, emp, bem.id, { estado_devolucao: o.tipo, observacao: `Ocorrência ${String(o.codigo)}. ${motivo}`, recebido_por_nome: nome }, 'liberar', ctx.id);
      mudarAlmox(tx, 'almox_bem', bem, { responsavel_usuario_id: '', responsavel_nome: '', emprestimo_id: '' }, 'liberar', ctx.id);
    }
    eventoDoBem(tx, ctx, nome, { bem_id: bem.id, tipo: 'liberacao', texto: o.usuario_nome ? `${String(o.usuario_nome)} pode pegar material de novo. ${motivo}` : `Ocorrência encerrada. ${motivo}`, usuario_nome: String(o.usuario_nome ?? ''), emprestimo_id: String(o.emprestimo_id ?? ''), ocorrencia_id: id, codigo_ref: String(o.codigo) });
  });
  return resultado;
}

/** POST /api/crads/almox/bem/{id}/mudar — outro lugar, conserto, voltou do conserto, foi achado ou baixa (só o administrador). */
export function almoxMudarBem(app: App, auth: RecordPB, id: string, corpo: { acao?: string; texto?: string }) {
  const ctx = exigirPatrimonio(app, auth);
  const texto = String(corpo.texto ?? '').trim().slice(0, 500);
  const acao = String(corpo.acao ?? '');
  const nome = auth.getString('name');
  let resultado: Registro | null = null;
  app.runInTransaction((tx: App) => {
    const bem = lerAlmox(tx, 'almox_bem', id, 'Bem');
    const s = String(bem.situacao);
    if (s === 'baixado') throw new Error('Este bem já foi baixado.');
    if (bem.emprestimo_id) throw new Error(`O bem está com ${String(bem.responsavel_nome)}. Registre a devolução primeiro.`);
    let m: Record<string, unknown>;
    let evento: string;
    if (acao === 'local') {
      if (!texto) throw new Error('Escreva o lugar novo.');
      [m, evento] = [{ local: texto.slice(0, 160) }, `De ${String(bem.local || 'sem local')} para ${texto}.`];
    } else if (acao === 'manutencao') {
      if (s !== 'disponivel') throw new Error('Só o bem que está no almoxarifado vai para conserto.');
      if (!texto) throw new Error('Escreva o que precisa consertar.');
      [m, evento] = [{ situacao: 'manutencao', estado: 'defeito' }, texto];
    } else if (acao === 'conserto') {
      if (s !== 'manutencao') throw new Error('Este bem não está em conserto.');
      [m, evento] = [{ situacao: 'disponivel', estado: 'bom' }, texto || 'Consertado.'];
      resolverOcorrencias(tx, id, 'Consertado.', ctx.id, nome);
    } else if (acao === 'achado') {
      if (!ehPerda(s)) throw new Error('Este bem não está perdido.');
      if (!texto) throw new Error('Escreva onde foi achado.');
      [m, evento] = [{ situacao: 'disponivel', local: 'Almoxarifado Central' }, texto];
      resolverOcorrencias(tx, id, 'Foi achado.', ctx.id, nome);
    } else if (acao === 'baixa') {
      if (!ctx.gestorGeral) throw new Error('Só o administrador dá baixa no patrimônio.');
      if (!texto) throw new Error('Escreva o motivo da baixa.');
      [m, evento] = [{ situacao: 'baixado', baixa_motivo: texto, baixado_em: hojeISO() }, texto];
      resolverOcorrencias(tx, id, 'Bem baixado.', ctx.id, nome);
    } else throw new Error('Mudança desconhecida.');
    resultado = mudarAlmox(tx, 'almox_bem', bem, m, acao, ctx.id);
    eventoDoBem(tx, ctx, nome, { bem_id: id, tipo: acao, texto: evento });
  });
  return resultado;
}

/** POST /api/crads/almox/pedido/{id}/liberar — urgência: o administrador libera a saída deste pedido, com o motivo. A pendência continua. */
export function almoxLiberarPedido(app: App, auth: RecordPB, id: string, corpo: { motivo?: string }) {
  const ctx = soAdministrador(app, auth);
  const motivo = String(corpo.motivo ?? '').trim().slice(0, 500);
  if (!motivo) throw new Error('Escreva o motivo da liberação.');
  let resultado: Registro | null = null;
  app.runInTransaction((tx: App) => {
    const p = lerPedidoAlmox(tx, id);
    if (p.solicitante_usuario_id === ctx.id) throw new Error('Ninguém libera a si mesmo. Outra pessoa precisa liberar.');
    if (['entregue', 'recusado', 'cancelado'].includes(String(p.situacao))) throw new Error('Este pedido já foi concluído.');
    resultado = mudarAlmox(tx, 'almox_pedido', p, { liberacao_motivo: motivo, liberado_por_nome: auth.getString('name'), liberado_em: hojeISO() }, 'liberar', ctx.id);
  });
  return resultado;
}

/** Quem tem pendência de patrimônio não leva material (só EPI). */
function exigirSemPendencia(tx: App, quem: { id?: string; nome?: string }, itemIds: string[]) {
  const pend = pendenciasDaPessoa(pendenciasAgora(tx), quem);
  if (!pend.length || itemIds.every((i) => buscar(tx, 'almox_item', i)?.getString('categoria') === 'epi')) return;
  throw new Error(`${mensagemBloqueio(pend)} Só EPI pode sair.`);
}

/** Todo dia: lembra 2 dias antes do prazo e avisa quando vence (uma vez por prazo). */
export function almoxAvisarPrazos(app: App, hoje = diaNoTocantins()): number {
  let n = 0;
  const em2 = new Date(Date.parse(`${hoje}T00:00:00Z`) + 2 * 86_400_000).toISOString().slice(0, 10);
  for (const e of todos(app, 'almox_emprestimo')) {
    if (e.situacao !== 'ativo') continue;
    const prazo = String(e.devolver_ate ?? '').slice(0, 10);
    const campo = prazo < hoje ? 'atraso_de' : prazo <= em2 ? 'lembrete_de' : '';
    if (!campo || e[campo] === prazo) continue;
    mudarAlmox(app, 'almox_emprestimo', e, { [campo]: prazo }, 'avisar_prazo', 'sistema');
    n++;
  }
  return n;
}

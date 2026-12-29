// Gerado por servidor/scripts/empacotar.ts. Não edite à mão.
"use strict";
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b2) => {
  for (var prop in b2 || (b2 = {}))
    if (__hasOwnProp.call(b2, prop))
      __defNormalProp(a, prop, b2[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b2)) {
      if (__propIsEnum.call(b2, prop))
        __defNormalProp(a, prop, b2[prop]);
    }
  return a;
};
var __spreadProps = (a, b2) => __defProps(a, __getOwnPropDescs(b2));
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/crads.ts
var crads_exports = {};
__export(crads_exports, {
  COLECOES_SINCRONIZADAS: () => COLECOES_SINCRONIZADAS,
  MANUAIS_INICIAIS: () => MANUAIS_INICIAIS,
  almoxAnalisar: () => almoxAnalisar,
  almoxAvisarPrazos: () => almoxAvisarPrazos,
  almoxClassificar: () => almoxClassificar,
  almoxComodatarios: () => almoxComodatarios,
  almoxConfirmarSaidas: () => almoxConfirmarSaidas,
  almoxContar: () => almoxContar,
  almoxDefinirPessoa: () => almoxDefinirPessoa,
  almoxDevolver: () => almoxDevolver,
  almoxEmprestar: () => almoxEmprestar,
  almoxEntregar: () => almoxEntregar,
  almoxIaDefinir: () => almoxIaDefinir,
  almoxIaEstado: () => almoxIaEstado,
  almoxIdentificar: () => almoxIdentificar,
  almoxImagens: () => almoxImagens,
  almoxLiberarOcorrencia: () => almoxLiberarOcorrencia,
  almoxLiberarPedido: () => almoxLiberarPedido,
  almoxMudarBem: () => almoxMudarBem,
  almoxPessoas: () => almoxPessoas,
  almoxProrrogar: () => almoxProrrogar,
  analisarDoacao: () => analisarDoacao,
  antesDeGravarPeloPainel: () => antesDeGravarPeloPainel,
  apagarConta: () => apagarConta,
  arquivoParaLer: () => arquivoParaLer,
  assinaturaDe: () => assinaturaDe,
  atualizarPerfil: () => atualizarPerfil,
  atualizarPerfis: () => atualizarPerfis,
  auditarPainel: () => auditarPainel,
  avisarPush: () => avisarPush,
  catalogoPublico: () => catalogoPublico,
  consultarPendenciasPlantio: () => consultarPendenciasPlantio,
  contatoDoacao: () => contatoDoacao,
  contextoDe: () => contextoDe,
  criarConta: () => criarConta,
  enviar: () => enviar,
  enviarEmailDoacaoAgora: () => enviarEmailDoacaoAgora,
  enviarEmailsPendentes: () => enviarEmailsPendentes,
  enviarTransferencia: () => enviarTransferencia,
  enviosPush: () => enviosPush,
  equipe: () => equipe,
  equipeCadastrar: () => equipeCadastrar,
  equipeRemover: () => equipeRemover,
  equipeResponder: () => equipeResponder,
  especiePublica: () => especiePublica,
  esqueciSenha: () => esqueciSenha,
  estadoEmailDoacao: () => estadoEmailDoacao,
  estoquesParaTransferir: () => estoquesParaTransferir,
  eu: () => eu,
  exigirPermissaoEspecies: () => exigirPermissaoEspecies,
  fotoMudaPublica: () => fotoMudaPublica,
  inscreverPush: () => inscreverPush,
  liberarLotesProntos: () => liberarLotesProntos,
  liberarReservasDoPedido: () => liberarReservasDoPedido,
  lixeira: () => lixeira,
  lixeiraApagar: () => lixeiraApagar,
  lixeiraRestaurar: () => lixeiraRestaurar,
  logomarcaPublica: () => logomarcaPublica,
  loteAutomatico: () => loteAutomatico,
  lotesAutomaticosPendentes: () => lotesAutomaticosPendentes,
  minhaAssinatura: () => minhaAssinatura,
  paiAusente: () => paiAusente,
  paraObjeto: () => paraObjeto,
  pendenciasPlantio: () => pendenciasPlantio,
  perfilAlmoxDe: () => perfilAlmoxDe,
  rastreioPublico: () => rastreioPublico,
  reativarPedidosVencidos: () => reativarPedidosVencidos,
  receber: () => receber,
  receberArquivo: () => receberArquivo,
  reservarFaixas: () => reservarFaixas,
  rotinaDiaria: () => rotinaDiaria,
  saidaAcimaDoSaldo: () => saidaAcimaDoSaldo,
  sairPush: () => sairPush,
  semearManuais: () => semearManuais,
  testarEmail: () => testarEmail,
  testarPush: () => testarPush,
  textoPerfil: () => textoPerfil,
  transparencia: () => transparencia,
  viveirosPublicos: () => viveirosPublicos
});
module.exports = __toCommonJS(crads_exports);

// ../dominio/src/especies/nomes.ts
function normalizarBusca(nome) {
  return nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

// ../dominio/src/patrimonio.ts
var ESTADOS_BEM = ["bom", "defeito", "quebrado", "faltando"];
var ROTULO_ESTADO_BEM = { bom: "Bom", defeito: "Com defeito", quebrado: "Quebrado", faltando: "Faltando pe\xE7a", perdido: "Perdido", furtado: "Furtado ou roubado" };
var SITUACOES_BEM = ["disponivel", "emprestado", "manutencao", "perdido", "furtado", "baixado"];
var ROTULO_SITUACAO_BEM = { disponivel: "No almoxarifado", emprestado: "Emprestado", manutencao: "Em conserto", perdido: "Perdido", furtado: "Furtado", baixado: "Baixado" };
var TIPOS_OCORRENCIA = ["quebrou", "defeito", "perdido", "furtado"];
var ROTULO_OCORRENCIA = { quebrou: "Quebrou", defeito: "Com defeito", perdido: "Perdido", furtado: "Furtado ou roubado" };
var TIPOS_EVENTO_BEM = ["entrada", "emprestimo", "devolucao", "prorrogacao", "local", "manutencao", "conserto", "ocorrencia", "liberacao", "achado", "edicao", "baixa"];
var ehPerda = (tipo) => tipo === "perdido" || tipo === "furtado";
var numeroPatrimonio = (v) => String(v != null ? v : "").replace(/\D/g, "").slice(0, 20);
var chavePatrimonio = (v) => numeroPatrimonio(v).replace(/^0+(?=\d)/, "");
var diaNoTocantins = (agora = Date.now()) => new Date(agora - 3 * 36e5).toISOString().slice(0, 10);
var dia = (v) => String(v != null ? v : "").slice(0, 10);
var diaBR = (v) => dia(v).split("-").reverse().join("/");
var diasEntre = (de, ate) => Math.max(0, Math.round((Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / 864e5));
function bensDoEmprestimo(e) {
  return (Array.isArray(e.bens) ? e.bens : []).map((b2) => {
    var _a, _b, _c, _d;
    return __spreadProps(__spreadValues({}, b2), { bem_id: String((_a = b2.bem_id) != null ? _a : ""), patrimonio: String((_b = b2.patrimonio) != null ? _b : ""), nome: String((_c = b2.nome) != null ? _c : ""), estado: String((_d = b2.estado) != null ? _d : "bom") });
  });
}
function pendenciasDeBens(emprestimos, ocorrencias, hoje) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q;
  const out = [];
  const abertas = ocorrencias.filter((o2) => !o2.excluido && o2.situacao !== "resolvida");
  const porId = new Map(emprestimos.map((e) => [e.id, e]));
  for (const o2 of abertas) {
    if (!ehPerda(o2.tipo) || !o2.usuario_id) continue;
    const e = porId.get(String((_a = o2.emprestimo_id) != null ? _a : ""));
    const desde = dia((_b = o2.criado_no_aparelho_em) != null ? _b : o2.registrado_em);
    out.push({
      tipo: "perdido",
      usuario_id: String(o2.usuario_id),
      usuario_nome: String((_c = o2.usuario_nome) != null ? _c : ""),
      bem_id: String((_d = o2.bem_id) != null ? _d : ""),
      patrimonio: String((_e = o2.patrimonio) != null ? _e : ""),
      nome: String((_f = o2.bem_nome) != null ? _f : ""),
      foto: e && ((_g = bensDoEmprestimo(e).find((b2) => b2.bem_id === o2.bem_id)) == null ? void 0 : _g.foto),
      emprestimo_id: String((_h = o2.emprestimo_id) != null ? _h : ""),
      emprestimo_codigo: String((_i = e == null ? void 0 : e.codigo) != null ? _i : ""),
      ocorrencia_id: o2.id,
      ocorrencia_codigo: String((_j = o2.codigo) != null ? _j : ""),
      desde,
      dias: diasEntre(desde, hoje),
      texto: `${String((_k = o2.bem_nome) != null ? _k : "")} (Pat. ${String((_l = o2.patrimonio) != null ? _l : "")}): ${o2.tipo === "furtado" ? "furto ou roubo" : "perda"} sem a libera\xE7\xE3o do almoxarifado.`
    });
  }
  for (const e of emprestimos) {
    if (e.excluido || e.situacao !== "ativo") continue;
    for (const b2 of bensDoEmprestimo(e)) {
      if (b2.devolvido_em) continue;
      const dele = abertas.filter((o2) => o2.bem_id === b2.bem_id && o2.emprestimo_id === e.id);
      if (dele.some((o2) => ehPerda(o2.tipo))) continue;
      const base = { usuario_id: String((_m = e.comodatario_usuario_id) != null ? _m : ""), usuario_nome: String((_n = e.comodatario_nome) != null ? _n : ""), bem_id: b2.bem_id, patrimonio: b2.patrimonio, nome: b2.nome, foto: b2.foto, emprestimo_id: e.id, emprestimo_codigo: String((_o = e.codigo) != null ? _o : "") };
      const oc = dele[0];
      const prazo = dia(e.devolver_ate);
      if (oc) {
        const desde = dia((_p = oc.criado_no_aparelho_em) != null ? _p : oc.registrado_em);
        out.push(__spreadProps(__spreadValues({}, base), { tipo: "quebrado", ocorrencia_id: oc.id, ocorrencia_codigo: String((_q = oc.codigo) != null ? _q : ""), desde, dias: diasEntre(desde, hoje), texto: `${b2.nome} (Pat. ${b2.patrimonio}): ${oc.tipo === "defeito" ? "com defeito" : "quebrado"} e ainda n\xE3o devolvido.` }));
      } else if (prazo && prazo < hoje) {
        out.push(__spreadProps(__spreadValues({}, base), { tipo: "atrasado", desde: prazo, dias: diasEntre(prazo, hoje), texto: `${b2.nome} (Pat. ${b2.patrimonio}): era para devolver at\xE9 ${diaBR(prazo)}.` }));
      }
    }
  }
  return out.sort((a, b2) => a.desde.localeCompare(b2.desde));
}
var nomePessoa = (v) => normalizarBusca(String(v != null ? v : "")).trim();
function pendenciasDaPessoa(pendencias, quem) {
  const n2 = nomePessoa(quem.nome);
  return pendencias.filter((p) => quem.id && p.usuario_id === quem.id || !!n2 && nomePessoa(p.usuario_nome) === n2);
}
function mensagemBloqueio(pendencias) {
  if (!pendencias.length) return "";
  return `Sa\xEDda bloqueada para ${pendencias[0].usuario_nome || "esta pessoa"}. ${pendencias.map((p) => p.texto).join(" ")}`;
}

// ../dominio/src/termo.ts
var TERMO_COMPROMISSO_PADRAO = `TERMO DE COMPROMISSO E DECLARA\xC7\xC3O

Eu, [NOME], declaro, sob as penas da lei, que as informa\xE7\xF5es prestadas neste formul\xE1rio s\xE3o verdadeiras e completas.

Declaro n\xE3o possuir passivo ambiental registrado junto ao Instituto Natureza do Tocantins (NATURATINS) e que n\xE3o estou utilizando estas mudas para cumprimento de PRAD, Recupera\xE7\xE3o de \xC1reas Degradadas ou qualquer outra modalidade de compensa\xE7\xE3o/penalidade ambiental.

COMPROMETIDO(A), eu me responsabilizo por:

Utilizar as mudas nativas solicitadas ([ESP\xC9CIES E QUANTITATIVO]) EXCLUSIVAMENTE no plantio indicado nas coordenadas [COORDENADAS UTM/DECIMAIS] e \xE1rea de [\xC1REA TOTAL], conforme justificativa e metodologia descritas.

Declaro que o plantio ser\xE1 em \xC1rea de Preserva\xE7\xE3o Permanente (margem de curso d'\xE1gua e/ou entorno de nascente), conforme a Lei n\xBA 12.651/2012.

Realizar o plantio conforme boas pr\xE1ticas silviculturais, garantindo preparo adequado do solo, espa\xE7amento correto e prote\xE7\xE3o inicial das mudas.

Monitorar e manter as mudas por 12 (doze) meses ap\xF3s o plantio, controle de pragas, capina e prote\xE7\xE3o contra inc\xEAndios e pastejo.

Elaborar e enviar RELAT\xD3RIO SIMPLIFICADO DE EXECU\xC7\xC3O em at\xE9 30 dias ap\xF3s o t\xE9rmino dos 12 meses, contendo:

Taxa de sobreviv\xEAncia das mudas (estimativa %);

Registros fotogr\xE1ficos georreferenciados (antes, durante e ap\xF3s 12 meses);

Rela\xE7\xE3o de problemas encontrados e solu\xE7\xF5es adotadas.

O relat\xF3rio dever\xE1 ser enviado para o E-Mail: geprh2023@gmail.com

AUTORIZA\xC7\xD5ES E RESPONSABILIDADES:

Autorizo vistorias t\xE9cnicas para verifica\xE7\xE3o do plantio e sobreviv\xEAncia das mudas.

Assumo total responsabilidade civil e administrativa por descumprimento deste compromisso, sujeitando-me \xE0s san\xE7\xF5es previstas na Lei Federal n\xBA 9.605/1998 (Crimes Ambientais), C\xF3digo Florestal (Lei n\xBA 12.651/2012) e legisla\xE7\xF5es estaduais aplic\xE1veis.

As mudas n\xE3o poder\xE3o ser comercializadas ou destinadas a outros fins.

Declaro estar ciente de que fornecer informa\xE7\xF5es falsas ou n\xE3o cumprir este compromisso configura falsidade ideol\xF3gica (art. 299 do C\xF3digo Penal) e sujeita a perdas de benef\xEDcios futuros.

Palmas/TO, [DATA]`;
var CLAUSULA_APP = "\nDeclaro que o plantio ser\xE1 em \xC1rea de Preserva\xE7\xE3o Permanente (margem de curso d'\xE1gua e/ou entorno de nascente), conforme a Lei n\xBA 12.651/2012.\n";
var TERMOS_ANTERIORES = [
  TERMO_COMPROMISSO_PADRAO.replace(CLAUSULA_APP, ""),
  TERMO_COMPROMISSO_PADRAO.replace(CLAUSULA_APP, "").replace("comercializadas ou destinadas", "comercializadas, doadas ou destinadas")
];

// ../dominio/src/esquema.ts
var t = (nome, obrigatorio = false) => ({ nome, tipo: "texto", obrigatorio });
var n = (nome, obrigatorio = false) => ({ nome, tipo: "numero", obrigatorio });
var b = (nome) => ({ nome, tipo: "bool" });
var d = (nome, obrigatorio = false) => ({ nome, tipo: "data", obrigatorio });
var j = (nome) => ({ nome, tipo: "json" });
var arq = (nome) => ({ nome, tipo: "arquivo" });
var r = (nome, ref, obrigatorio = false) => ({ nome, tipo: "ref", ref, obrigatorio });
var o = (nome, opcoes, obrigatorio = false, multiplo = false) => ({
  nome,
  tipo: "opcao",
  opcoes,
  obrigatorio,
  multiplo
});
var BIOMAS = ["amazonia", "caatinga", "cerrado", "mata_atlantica", "pampa", "pantanal"];
var GRAUS_CERTEZA = ["certo", "provavel", "a_identificar"];
var PARTES_PLANTA = ["arvore", "tronco", "casca", "folha", "ramo", "flor", "fruto", "semente", "muda", "outro"];
var ASSUNTOS_MANUAL = ["germinacao", "producao", "pragas", "plantio", "outro"];
var FENOFASES = ["folha", "flor", "fruto_verde", "fruto_maduro", "sem_folha"];
var RECIPIENTES = ["tubete", "saquinho", "sementeira", "outros"];
var TIPOS_LOCAL_MATRIZ = ["app", "mata", "praca", "propriedade_rural", "beira_estrada", "outro"];
var SITUACOES_VALIDACAO = ["pendente", "aprovada", "reprovada"];
var ORIGENS_ESPECIE = ["nativa", "naturalizada", "cultivada", "exotica", "desconhecida"];
var FASES_MUDA = ["semeadura", "germinacao", "repicagem", "crescimento", "rustificacao", "pronta"];
var SITUACOES_DOACAO = [
  "rascunho",
  "enviada",
  "em_analise",
  "aprovada",
  "aprovada_parcial",
  "negada",
  "aguardando_retirada",
  "retirada",
  "expirada",
  // antiga: a retirada não tem mais prazo; o servidor traz estes pedidos de volta
  "cancelada"
];
var TODOS_EXCETO_SOLICITANTE = ["coletor", "viveirista", "gestor"];
var EQUIPE_VIVEIRO = ["viveirista", "gestor"];
var SO_GESTOR = ["gestor"];
var VEEM_ALMOX = ["almoxarife", "pede_almox", "gestor"];
var CATEGORIAS_ALMOX = ["insumo", "recipiente", "ferramenta", "equipamento", "epi", "limpeza", "escritorio", "outro"];
var SITUACOES_COMPRA_ALMOX = ["enviado", "aprovado", "recusado", "comprado", "cancelado"];
var SITUACOES_PEDIDO_ALMOX = ["enviado", "aprovado", "aprovado_parcial", "recusado", "entregue", "cancelado"];
var COLECOES = [
  // ---- organização --------------------------------------------------------
  {
    nome: "instalacao",
    natureza: "cadastro",
    porViveiro: false,
    campos: [t("nome_orgao", true), t("uf_padrao", true), arq("logotipo"), t("cabecalho_documentos"), t("texto_termo_doacao")],
    leitura: "todos",
    escrita: SO_GESTOR
  },
  {
    nome: "viveiro",
    natureza: "cadastro",
    porViveiro: false,
    campos: [t("sigla", true), t("nome", true), r("municipio_id", "municipio"), t("endereco"), t("telefone"), b("ativo")],
    indices: ["sigla"],
    leitura: "todos",
    escrita: SO_GESTOR
  },
  {
    nome: "municipio",
    natureza: "cadastro",
    porViveiro: false,
    campos: [t("codigo_ibge", true), t("nome", true), t("uf", true), o("biomas", BIOMAS, false, true), j("contorno")],
    indices: ["codigo_ibge", "uf"],
    leitura: "todos",
    escrita: SO_GESTOR
  },
  {
    nome: "usuario_viveiro",
    natureza: "cadastro",
    porViveiro: true,
    campos: [r("usuario_id", "users", true), o("perfil", ["coletor", "viveirista", "gestor"], true)],
    indices: ["usuario_id"],
    leitura: SO_GESTOR,
    escrita: SO_GESTOR
  },
  {
    // Pedido de acesso de quem se cadastrou pelo celular como coletor ou viveirista.
    nome: "pedido_acesso",
    natureza: "cadastro",
    porViveiro: true,
    campos: [r("usuario_id", "users", true), t("nome"), t("email"), o("perfil", ["coletor", "viveirista", "gestor"], true), o("situacao", ["pendente", "aprovado", "recusado"], true), r("analisado_por", "users"), t("motivo")],
    indices: ["usuario_id"],
    leitura: SO_GESTOR,
    escrita: SO_GESTOR
  },
  {
    nome: "pessoa",
    natureza: "cadastro",
    porViveiro: false,
    campos: [t("nome", true), o("tipo", ["fisica", "juridica"]), t("instituicao"), r("municipio_id", "municipio"), r("usuario_id", "users")],
    indices: ["nome", "usuario_id"],
    leitura: "todos",
    escrita: ["coletor", "viveirista", "gestor", "solicitante"],
    campoDono: "usuario_id"
  },
  {
    // LGPD: CPF/CNPJ e telefone ficam aqui e só o gestor lê.
    nome: "dados_pessoais",
    natureza: "cadastro",
    porViveiro: false,
    campos: [r("pessoa_id", "pessoa", true), t("documento"), t("telefone"), t("email")],
    indices: ["pessoa_id"],
    leitura: SO_GESTOR,
    escrita: ["coletor", "viveirista", "gestor", "solicitante"]
  },
  {
    nome: "parametro",
    natureza: "cadastro",
    porViveiro: false,
    campos: [t("chave", true), j("valor"), r("viveiro_id", "viveiro"), t("descricao")],
    indices: ["chave"],
    leitura: "todos",
    escrita: SO_GESTOR
  },
  {
    nome: "meta",
    natureza: "cadastro",
    porViveiro: false,
    campos: [t("indicador", true), n("alvo", true), n("ano"), r("viveiro_id", "viveiro"), r("especie_id", "especie"), r("programa_id", "programa")],
    leitura: "todos",
    escrita: SO_GESTOR
  },
  // ---- espécies e assistente ---------------------------------------------
  {
    nome: "especie",
    natureza: "cadastro",
    porViveiro: false,
    campos: [
      t("nome_cientifico"),
      t("autor"),
      t("familia"),
      t("flora_id"),
      t("forma_vida"),
      b("endemica"),
      t("folha"),
      t("disposicao"),
      t("latex"),
      t("espinhos"),
      t("casca"),
      t("flor"),
      t("fruto"),
      j("meses_flor"),
      // lista de meses 1..12
      j("meses_fruto"),
      n("lorenzi_volume"),
      n("lorenzi_pagina"),
      // [hipótese] dados de sementes e mudas — ajustar pela tabela de sementes e mudas
      n("sementes_por_kg"),
      t("dormencia"),
      t("tratamento_pre_germinativo"),
      n("dias_germinacao"),
      n("meses_ate_pronta"),
      t("grupo_sucessional"),
      o("origem", ORIGENS_ESPECIE),
      b("ficticia"),
      b("publicada"),
      // importação: casos que a equipe precisa conferir (família conflitante, nome ambíguo…)
      b("revisar"),
      t("nota_revisao"),
      o("fonte_cadastro", ["planilha", "flora_funga", "manual"])
    ],
    indices: ["nome_cientifico", "familia", "flora_id"],
    leitura: "todos",
    escrita: SO_GESTOR
  },
  { nome: "sinonimo", natureza: "cadastro", porViveiro: false, campos: [r("especie_id", "especie", true), t("nome", true)], indices: ["especie_id", "nome"], leitura: "todos", escrita: SO_GESTOR },
  { nome: "nome_popular", natureza: "cadastro", porViveiro: false, campos: [r("especie_id", "especie", true), t("nome", true), t("nome_busca"), t("regiao")], indices: ["especie_id", "nome", "nome_busca"], leitura: "todos", escrita: SO_GESTOR },
  {
    nome: "especie_ocorrencia",
    natureza: "cadastro",
    porViveiro: false,
    campos: [r("especie_id", "especie", true), t("uf", true), o("bioma", BIOMAS), o("origem", ["flora_funga", "manual"])],
    indices: ["especie_id", "uf"],
    leitura: "todos",
    escrita: SO_GESTOR
  },
  { nome: "especie_municipio", natureza: "cadastro", porViveiro: false, campos: [r("especie_id", "especie", true), r("municipio_id", "municipio", true)], indices: ["especie_id", "municipio_id"], leitura: "todos", escrita: SO_GESTOR },
  { nome: "especie_confusao", natureza: "cadastro", porViveiro: false, campos: [r("especie_a_id", "especie", true), r("especie_b_id", "especie", true), t("como_diferenciar")], indices: ["especie_a_id", "especie_b_id"], leitura: "todos", escrita: SO_GESTOR },
  {
    nome: "especie_foto",
    natureza: "cadastro",
    porViveiro: false,
    publico: true,
    campos: [r("especie_id", "especie", true), o("parte", PARTES_PLANTA, true), arq("arquivo"), arq("miniatura"), t("credito"), t("licenca"), d("tirada_em")],
    indices: ["especie_id"],
    leitura: "todos",
    escrita: SO_GESTOR
  },
  {
    // Manual do viveirista: material técnico e prático (germinação, produção…) em PDF.
    // Quem entrou no app lê; o gestor inclui, troca e tira.
    nome: "manual",
    natureza: "cadastro",
    porViveiro: false,
    campos: [t("titulo", true), t("resumo"), r("especie_id", "especie"), o("assunto", ASSUNTOS_MANUAL), t("fonte"), arq("arquivo")],
    indices: ["especie_id"],
    leitura: "todos",
    escrita: SO_GESTOR
  },
  { nome: "pergunta", natureza: "cadastro", porViveiro: false, campos: [t("texto", true), t("chave"), o("parte", PARTES_PLANTA), n("ordem"), b("ativa")], indices: ["ordem", "chave"], leitura: "todos", escrita: SO_GESTOR },
  { nome: "opcao", natureza: "cadastro", porViveiro: false, campos: [r("pergunta_id", "pergunta", true), t("rotulo", true), t("chave"), arq("figura"), t("figura_padrao"), n("ordem")], indices: ["pergunta_id", "chave"], leitura: "todos", escrita: SO_GESTOR },
  { nome: "especie_opcao", natureza: "cadastro", porViveiro: false, campos: [r("especie_id", "especie", true), r("opcao_id", "opcao", true)], indices: ["especie_id", "opcao_id"], leitura: "todos", escrita: SO_GESTOR },
  // ---- módulo 1: matrizes -------------------------------------------------
  {
    nome: "matriz",
    natureza: "cadastro",
    porViveiro: true,
    prefixoCodigo: "MT",
    campos: [
      t("codigo", true),
      r("especie_id", "especie"),
      o("grau_certeza", GRAUS_CERTEZA, true),
      o("metodo_identificacao", ["assistente", "manual", "foto_lens"]),
      j("respostas_assistente"),
      r("municipio_id", "municipio"),
      n("lat"),
      n("lon"),
      n("precisao_m"),
      n("altitude"),
      t("descricao_local"),
      r("proprietario_pessoa_id", "pessoa"),
      b("autorizacao_proprietario"),
      o("tipo_local", TIPOS_LOCAL_MATRIZ),
      n("dap_cm"),
      n("cap_cm"),
      n("altura_m"),
      o("estado_fitossanitario", ["bom", "regular", "ruim"]),
      o("situacao", ["ativa", "inativa", "morta"]),
      r("coletor_id", "users"),
      t("observacao"),
      // validação pelo gestor: só matriz aprovada vai para coleta
      o("situacao_validacao", SITUACOES_VALIDACAO),
      r("validado_por", "users"),
      d("validado_em"),
      t("nota_validacao")
    ],
    indices: ["codigo", "especie_id", "municipio_id", "situacao_validacao"],
    leitura: TODOS_EXCETO_SOLICITANTE,
    escrita: ["coletor", "gestor"]
  },
  {
    // Foto genérica (matriz, coleta, lote, retirada, monitoramento…).
    // Cadastro (não evento): foto errada pode ir para a lixeira e voltar.
    nome: "foto",
    natureza: "cadastro",
    porViveiro: true,
    campos: [t("entidade", true), t("registro_id", true), o("parte", PARTES_PLANTA), arq("arquivo"), arq("miniatura"), n("lat"), n("lon"), d("tirada_em")],
    indices: ["registro_id"],
    leitura: "todos",
    escrita: ["coletor", "viveirista", "gestor", "solicitante"],
    campoDono: "criado_por"
  },
  {
    nome: "sugestao_identificacao",
    natureza: "cadastro",
    porViveiro: true,
    campos: [r("matriz_id", "matriz", true), o("fonte", ["plantnet", "inaturalist"]), r("especie_id", "especie"), t("nome_sugerido"), n("pontuacao"), o("situacao", ["pendente", "aceita", "rejeitada"]), r("revisado_por", "users")],
    indices: ["matriz_id"],
    leitura: SO_GESTOR,
    escrita: SO_GESTOR
  },
  {
    // Registro de fenologia a cada visita (calendário de frutificação).
    nome: "fenologia",
    natureza: "evento",
    porViveiro: true,
    campos: [r("matriz_id", "matriz", true), d("data", true), o("fases", FENOFASES, true, true), t("observacao")],
    indices: ["matriz_id", "data"],
    leitura: TODOS_EXCETO_SOLICITANTE,
    escrita: ["coletor", "viveirista", "gestor"]
  },
  { nome: "rota_campo", natureza: "cadastro", porViveiro: true, campos: [r("coletor_id", "users"), d("data"), j("matrizes_planejadas"), t("observacao")], leitura: TODOS_EXCETO_SOLICITANTE, escrita: ["coletor", "gestor"] },
  // ---- módulo 2: coleta e sementes ---------------------------------------
  {
    nome: "coleta",
    natureza: "cadastro",
    porViveiro: true,
    // matriz_id vazio = árvore sem matriz cadastrada (aí a espécie vem em especie_id)
    campos: [r("matriz_id", "matriz"), r("especie_id", "especie"), d("data", true), r("coletor_id", "users"), o("material", ["fruto", "semente"]), n("quantidade"), o("unidade", ["g", "kg", "litros", "frutos", "unidades"]), n("lat"), n("lon"), t("observacao")],
    indices: ["matriz_id", "especie_id", "data"],
    leitura: TODOS_EXCETO_SOLICITANTE,
    escrita: ["coletor", "viveirista", "gestor"]
  },
  {
    nome: "endereco_armazenamento",
    natureza: "cadastro",
    porViveiro: true,
    campos: [t("codigo", true), t("local"), t("estante"), t("prateleira"), t("caixa"), b("ativo")],
    indices: ["codigo"],
    leitura: TODOS_EXCETO_SOLICITANTE,
    escrita: EQUIPE_VIVEIRO
  },
  {
    nome: "lote_sementes",
    natureza: "cadastro",
    porViveiro: true,
    prefixoCodigo: "LS",
    campos: [
      t("codigo", true),
      r("especie_id", "especie", true),
      // estoque_inicial = sementes que já estavam no viveiro antes do app
      o("origem", ["coleta", "estoque_inicial", "transferencia"]),
      t("observacao_origem"),
      // transferência: o lote de outro viveiro de onde vieram as sementes
      r("lote_origem_id", "lote_sementes"),
      // a medida em que o lote foi cadastrado (da coleta): é nela que se transfere;
      // material_qtd = o que foi coletado, enquanto as sementes não são pesadas
      o("material", ["fruto", "semente"]),
      o("material_unidade", ["g", "kg", "litros", "frutos", "unidades"]),
      n("material_qtd"),
      d("data_formacao"),
      n("peso_g"),
      n("sementes_estimadas"),
      n("umidade_pct"),
      n("germinacao_teste_pct"),
      r("endereco_id", "endereco_armazenamento"),
      d("validade"),
      // sem uso nas telas: as sementes não têm vencimento
      o("situacao", ["armazenado", "em_uso", "esgotado", "descartado"]),
      t("observacao")
    ],
    indices: ["codigo", "especie_id"],
    leitura: TODOS_EXCETO_SOLICITANTE,
    escrita: EQUIPE_VIVEIRO
  },
  // Transferência de sementes ou mudas entre viveiros. Quem pode ver: a equipe de todos os
  // viveiros (para pedir); quem grava: só o servidor (as rotas conferem quem pode o quê).
  {
    nome: "transferencia",
    natureza: "cadastro",
    porViveiro: false,
    campos: [
      o("tipo", ["sementes", "mudas"], true),
      o("situacao", ["pedida", "enviada", "recebida", "recusada", "cancelada"], true),
      r("viveiro_origem_id", "viveiro", true),
      r("viveiro_destino_id", "viveiro", true),
      r("especie_id", "especie", true),
      // nomes guardados junto, para os avisos e as listas
      t("especie_nome"),
      t("viveiro_origem_nome"),
      t("viveiro_destino_nome"),
      t("lote_origem_id"),
      t("lote_origem_codigo"),
      n("quantidade_g"),
      n("quantidade_unid"),
      n("quantidade_mudas"),
      // sementes: a quantidade na medida do lote ("20 frutos", "1,5 kg")
      n("quantidade"),
      t("unidade"),
      t("material"),
      n("recebida_g"),
      n("recebida_unid"),
      n("recebida_mudas"),
      t("lote_destino_id"),
      t("lote_destino_codigo"),
      r("pedido_por", "users"),
      t("pedido_por_nome"),
      t("pedido_em"),
      t("mensagem_pedido"),
      r("enviado_por", "users"),
      t("enviado_por_nome"),
      t("enviado_em"),
      t("quem_leva"),
      t("observacao_envio"),
      r("recebido_por", "users"),
      t("recebido_por_nome"),
      t("recebido_em"),
      t("observacao_recebimento"),
      t("motivo_recusa")
    ],
    indices: ["viveiro_origem_id", "viveiro_destino_id", "situacao"],
    leitura: EQUIPE_VIVEIRO,
    escrita: []
  },
  { nome: "lote_sementes_coleta", natureza: "cadastro", porViveiro: true, campos: [r("lote_sementes_id", "lote_sementes", true), r("coleta_id", "coleta", true), n("quantidade")], indices: ["lote_sementes_id", "coleta_id"], leitura: TODOS_EXCETO_SOLICITANTE, escrita: EQUIPE_VIVEIRO },
  {
    nome: "movimento_sementes",
    natureza: "evento",
    porViveiro: true,
    campos: [r("lote_sementes_id", "lote_sementes", true), o("tipo", ["entrada", "semeadura", "teste", "descarte", "mudanca_endereco", "ajuste", "transferencia"], true), n("quantidade_g"), n("quantidade_unid"), n("quantidade_material"), d("data", true), r("lote_mudas_id", "lote_mudas"), r("endereco_id", "endereco_armazenamento"), t("observacao")],
    indices: ["lote_sementes_id"],
    leitura: TODOS_EXCETO_SOLICITANTE,
    escrita: EQUIPE_VIVEIRO
  },
  // ---- módulo 3: viveiro --------------------------------------------------
  {
    nome: "lote_mudas",
    natureza: "cadastro",
    porViveiro: true,
    prefixoCodigo: "LM",
    // origem "estoque_inicial": mudas que já estavam no viveiro antes do app (sem lote de sementes).
    // pronta_em: mudas que ainda não estão prontas entram para doação sozinhas nesta data.
    campos: [t("codigo", true), o("origem", ["semeadura", "estoque_inicial", "transferencia"]), r("lote_origem_id", "lote_mudas"), r("lote_sementes_id", "lote_sementes"), t("observacao_origem"), r("especie_id", "especie", true), d("data_semeadura"), n("sementes_semeadas"), n("sementes_semeadas_g"), o("recipiente", RECIPIENTES), t("canteiro"), o("fase_atual", FASES_MUDA), o("situacao", ["ativo", "encerrado"]), d("pronta_em")],
    indices: ["codigo", "lote_sementes_id", "especie_id", "fase_atual"],
    leitura: TODOS_EXCETO_SOLICITANTE,
    escrita: EQUIPE_VIVEIRO
  },
  {
    nome: "evento_lote_mudas",
    natureza: "evento",
    porViveiro: true,
    campos: [r("lote_mudas_id", "lote_mudas", true), o("tipo", ["semeadura", "contagem_germinacao", "repicagem", "mudanca_fase", "medicao", "perda", "transferencia"], true), d("data", true), n("quantidade"), t("causa"), n("altura_media_cm"), o("fase_nova", FASES_MUDA), t("observacao")],
    indices: ["lote_mudas_id", "tipo"],
    leitura: TODOS_EXCETO_SOLICITANTE,
    escrita: EQUIPE_VIVEIRO
  },
  {
    // Livro-razão do estoque de mudas: o saldo é sempre a soma dos movimentos.
    nome: "movimento_estoque_mudas",
    natureza: "evento",
    porViveiro: true,
    campos: [r("lote_mudas_id", "lote_mudas", true), o("tipo", ["entrada", "perda", "ajuste_inventario", "saida_doacao", "transferencia"], true), n("quantidade", true), d("data", true), t("referencia")],
    indices: ["lote_mudas_id"],
    leitura: TODOS_EXCETO_SOLICITANTE,
    escrita: EQUIPE_VIVEIRO
  },
  { nome: "inventario", natureza: "cadastro", porViveiro: true, campos: [d("data", true), r("responsavel_id", "users"), o("situacao", ["aberto", "fechado"])], leitura: TODOS_EXCETO_SOLICITANTE, escrita: EQUIPE_VIVEIRO },
  { nome: "inventario_item", natureza: "cadastro", porViveiro: true, campos: [r("inventario_id", "inventario", true), r("lote_mudas_id", "lote_mudas", true), n("contado"), n("saldo_sistema")], indices: ["inventario_id"], leitura: TODOS_EXCETO_SOLICITANTE, escrita: EQUIPE_VIVEIRO },
  // ---- módulo 5: doação ---------------------------------------------------
  {
    nome: "doacao",
    natureza: "cadastro",
    porViveiro: true,
    prefixoCodigo: "DO",
    campoDono: "solicitante_usuario_id",
    campos: [
      t("codigo", true),
      r("solicitante_pessoa_id", "pessoa", true),
      r("solicitante_usuario_id", "users"),
      t("instituicao"),
      t("finalidade"),
      r("municipio_plantio_id", "municipio"),
      t("local_plantio"),
      j("geometria_plantio"),
      n("area_ha"),
      o("canal", ["online", "balcao"]),
      arq("oficio"),
      o("situacao", SITUACOES_DOACAO, true),
      r("analisado_por", "users"),
      d("analisado_em"),
      t("justificativa"),
      d("retirar_ate"),
      // sem uso: a retirada não tem prazo
      // retirada combinada entre o viveiro e quem pediu
      d("retirada_combinada"),
      t("retirada_obs"),
      // termo de compromisso aceito por quem pediu (cópia do texto aceito, já preenchido)
      d("termo_aceito_em"),
      t("termo_texto"),
      // ofício gerado pelo app: número (opcional) e logo da instituição de quem pede (opcional)
      t("oficio_numero"),
      j("oficio_logo"),
      // cancelamento: o motivo (quem e quando ficam na auditoria)
      t("cancelado_motivo")
    ],
    indices: ["codigo", "situacao", "solicitante_usuario_id"],
    leitura: "todos",
    escrita: ["viveirista", "gestor", "solicitante"]
  },
  { nome: "doacao_item", natureza: "cadastro", porViveiro: true, campoDono: "solicitante_usuario_id", campos: [r("doacao_id", "doacao", true), r("especie_id", "especie", true), n("qtd_pedida"), n("qtd_aprovada"), n("qtd_entregue"), r("solicitante_usuario_id", "users")], indices: ["doacao_id"], leitura: "todos", escrita: ["viveirista", "gestor", "solicitante"] },
  { nome: "reserva", natureza: "cadastro", porViveiro: true, campos: [r("doacao_item_id", "doacao_item", true), r("lote_mudas_id", "lote_mudas", true), n("quantidade", true), d("valida_ate"), o("situacao", ["ativa", "consumida", "expirada", "cancelada"], true)], indices: ["doacao_item_id", "lote_mudas_id", "situacao"], leitura: TODOS_EXCETO_SOLICITANTE, escrita: EQUIPE_VIVEIRO },
  { nome: "doacao_item_lote", natureza: "evento", porViveiro: true, campos: [r("doacao_item_id", "doacao_item", true), r("lote_mudas_id", "lote_mudas", true), n("quantidade", true)], indices: ["doacao_item_id", "lote_mudas_id"], leitura: TODOS_EXCETO_SOLICITANTE, escrita: EQUIPE_VIVEIRO },
  { nome: "retirada", natureza: "cadastro", porViveiro: true, campos: [r("doacao_id", "doacao", true), d("data", true), t("recebedor_nome"), r("recebedor_pessoa_id", "pessoa"), arq("assinatura"), arq("termo_pdf"), r("entregue_por", "users")], indices: ["doacao_id"], leitura: TODOS_EXCETO_SOLICITANTE, escrita: EQUIPE_VIVEIRO },
  { nome: "programa", natureza: "cadastro", porViveiro: false, campos: [t("nome", true), t("icone"), t("cor"), b("ativo")], leitura: "todos", escrita: SO_GESTOR },
  { nome: "doacao_programa", natureza: "cadastro", porViveiro: true, campos: [r("doacao_id", "doacao", true), r("programa_id", "programa", true), b("ativo")], indices: ["doacao_id", "programa_id"], leitura: TODOS_EXCETO_SOLICITANTE, escrita: EQUIPE_VIVEIRO },
  { nome: "doacao_programa_historico", natureza: "evento", porViveiro: true, campos: [r("doacao_id", "doacao", true), r("programa_id", "programa", true), o("acao", ["marcou", "desmarcou"], true), t("motivo"), t("usuario_nome")], indices: ["doacao_id"], leitura: TODOS_EXCETO_SOLICITANTE, escrita: EQUIPE_VIVEIRO },
  // ---- módulo 6: pós-plantio ---------------------------------------------
  { nome: "plantio", natureza: "cadastro", porViveiro: true, campoDono: "solicitante_usuario_id", campos: [r("doacao_id", "doacao", true), d("data"), j("geometria"), r("municipio_id", "municipio"), t("local"), t("responsavel"), r("solicitante_usuario_id", "users")], indices: ["doacao_id"], leitura: "todos", escrita: ["viveirista", "gestor", "solicitante"] },
  { nome: "plantio_item", natureza: "cadastro", porViveiro: true, campoDono: "solicitante_usuario_id", campos: [r("plantio_id", "plantio", true), r("especie_id", "especie", true), n("quantidade"), r("solicitante_usuario_id", "users")], indices: ["plantio_id"], leitura: "todos", escrita: ["viveirista", "gestor", "solicitante"] },
  { nome: "monitoramento", natureza: "cadastro", porViveiro: true, campoDono: "solicitante_usuario_id", campos: [r("plantio_id", "plantio", true), d("data", true), o("tipo", ["relato", "vistoria"], true), r("validado_por", "users"), t("observacao"), r("solicitante_usuario_id", "users")], indices: ["plantio_id"], leitura: "todos", escrita: ["viveirista", "gestor", "solicitante"] },
  { nome: "monitoramento_item", natureza: "cadastro", porViveiro: true, campoDono: "solicitante_usuario_id", campos: [r("monitoramento_id", "monitoramento", true), r("especie_id", "especie", true), n("plantadas"), n("vivas"), r("solicitante_usuario_id", "users")], indices: ["monitoramento_id"], leitura: "todos", escrita: ["viveirista", "gestor", "solicitante"] },
  // ---- almoxarifado central ------------------------------------------------
  {
    nome: "almox_item",
    natureza: "cadastro",
    porViveiro: false,
    prefixoCodigo: "AL",
    campos: [
      t("codigo"),
      t("nome", true),
      t("nome_busca"),
      t("descricao"),
      o("categoria", CATEGORIAS_ALMOX),
      t("unidade"),
      n("minimo"),
      t("local"),
      arq("foto"),
      arq("miniatura"),
      // foto ilustrativa de banco livre (cadastro por lista), com o crédito do autor
      t("foto_ilustrativa_url"),
      t("foto_credito"),
      // como os dados foram preenchidos: pela IA (e conferidos), à mão ou pela lista
      o("preenchido_por", ["ia", "manual", "lista"]),
      t("cadastrado_por_nome"),
      // não vai mais ser comprado: fica fora da lista de compras (o estoque continua)
      b("nao_comprar"),
      b("ativo")
    ],
    indices: ["codigo", "nome_busca", "categoria"],
    leitura: VEEM_ALMOX,
    escrita: ["almoxarife"]
  },
  {
    // Entrada, saída ou acerto. Nunca muda: correção = novo acerto (estorno_de).
    nome: "almox_mov",
    natureza: "evento",
    porViveiro: false,
    prefixoCodigo: "MA",
    campos: [
      t("codigo"),
      r("item_id", "almox_item", true),
      o("tipo", ["entrada", "saida", "acerto"], true),
      // entrada e saída: positiva; acerto: com sinal (+ sobra, − falta)
      n("quantidade", true),
      t("item_nome"),
      t("unidade"),
      t("motivo"),
      t("destino"),
      r("destino_viveiro_id", "viveiro"),
      t("recebedor"),
      t("pedido_id"),
      t("pedido_codigo"),
      t("estorno_de"),
      t("feito_por_nome")
    ],
    indices: ["item_id", "tipo", "pedido_id", "codigo"],
    leitura: VEEM_ALMOX,
    escrita: ["almoxarife"]
  },
  {
    nome: "almox_pedido",
    natureza: "cadastro",
    porViveiro: false,
    prefixoCodigo: "PA",
    campoDono: "solicitante_usuario_id",
    campos: [
      t("codigo"),
      r("solicitante_usuario_id", "users", true),
      t("solicitante_nome"),
      t("destino", true),
      r("destino_viveiro_id", "viveiro"),
      t("observacao"),
      // [{ item_id, nome, unidade, pedida, aprovada, entregue }]
      j("itens"),
      o("situacao", SITUACOES_PEDIDO_ALMOX, true),
      t("enviado_em"),
      t("motivo"),
      r("analisado_por", "users"),
      t("analisado_por_nome"),
      t("analisado_em"),
      r("entregue_por", "users"),
      t("entregue_por_nome"),
      t("entregue_em"),
      t("recebedor"),
      t("cancelado_em"),
      // saída liberada pelo administrador apesar da pendência de patrimônio (vale só para este pedido)
      t("liberacao_motivo"),
      t("liberado_por_nome"),
      t("liberado_em")
    ],
    indices: ["codigo", "situacao", "solicitante_usuario_id"],
    leitura: VEEM_ALMOX,
    escrita: ["almoxarife", "pede_almox"]
  },
  {
    // Pedido de compra de item que o almoxarifado não tem (com o link do produto).
    nome: "almox_compra",
    natureza: "cadastro",
    porViveiro: false,
    prefixoCodigo: "PC",
    campoDono: "solicitante_usuario_id",
    campos: [
      t("codigo"),
      r("solicitante_usuario_id", "users", true),
      t("solicitante_nome"),
      t("destino"),
      t("nome", true),
      t("descricao"),
      t("link"),
      n("quantidade", true),
      // o que a pessoa pediu (não muda; o administrador ajusta "quantidade")
      n("quantidade_pedida"),
      t("unidade"),
      arq("foto"),
      arq("miniatura"),
      o("situacao", SITUACOES_COMPRA_ALMOX, true),
      t("enviado_em"),
      t("motivo"),
      t("analisado_por_nome"),
      t("analisado_em"),
      // o item do almoxarifado criado (ou reposto) quando a compra chegou
      t("item_id"),
      t("comprado_por_nome"),
      t("comprado_em"),
      t("cancelado_em")
    ],
    indices: ["codigo", "situacao", "solicitante_usuario_id"],
    leitura: [...VEEM_ALMOX, "viveirista", "coletor"],
    escrita: ["almoxarife", "pede_almox", "gestor", "viveirista", "coletor"]
  },
  {
    // Histórico das edições de um item (o que era, o que ficou, quem e quando).
    nome: "almox_edicao",
    natureza: "evento",
    porViveiro: false,
    campos: [r("item_id", "almox_item", true), j("mudancas"), t("feito_por_nome")],
    indices: ["item_id"],
    leitura: VEEM_ALMOX,
    escrita: ["almoxarife"]
  },
  {
    // Bem com plaqueta de patrimônio. Onde está, com quem e a situação só mudam no servidor.
    nome: "almox_bem",
    natureza: "cadastro",
    porViveiro: false,
    campos: [
      // o número como está na plaqueta; a chave (sem zeros à esquerda) não se repete
      t("patrimonio", true),
      t("patrimonio_chave", true),
      t("nome", true),
      t("nome_busca"),
      t("descricao"),
      o("categoria", CATEGORIAS_ALMOX),
      o("estado", ESTADOS_BEM),
      o("situacao", SITUACOES_BEM, true),
      t("local"),
      r("responsavel_usuario_id", "users"),
      t("responsavel_nome"),
      t("emprestimo_id"),
      arq("foto"),
      arq("miniatura"),
      o("origem", ["foto", "lista"]),
      t("cadastrado_por_nome"),
      t("baixa_motivo"),
      t("baixado_em")
    ],
    indices: ["patrimonio_chave", "nome_busca", "situacao"],
    leitura: ["gestor", "almoxarife"],
    escrita: ["almoxarife"]
  },
  {
    // Linha do tempo do bem (só o servidor escreve; nunca muda).
    nome: "almox_bem_evento",
    natureza: "evento",
    porViveiro: false,
    campos: [r("bem_id", "almox_bem", true), o("tipo", TIPOS_EVENTO_BEM, true), t("texto"), t("usuario_nome"), t("emprestimo_id"), t("ocorrencia_id"), t("codigo_ref"), t("feito_por_nome")],
    indices: ["bem_id"],
    leitura: ["gestor", "almoxarife"],
    escrita: []
  },
  {
    // Empréstimo (termo de comodato). Só o servidor grava.
    nome: "almox_emprestimo",
    natureza: "cadastro",
    porViveiro: false,
    prefixoCodigo: "CO",
    campoDono: "comodatario_usuario_id",
    campos: [
      t("codigo"),
      r("comodatario_usuario_id", "users", true),
      t("comodatario_nome"),
      t("local_uso"),
      t("finalidade"),
      // [{ bem_id, patrimonio, nome, estado, foto, devolvido_em, estado_devolucao, observacao, foto_devolucao, recebido_por_nome }]
      j("bens"),
      t("entregue_em"),
      t("devolver_ate"),
      // [{ de, ate, motivo, por, em }]
      j("prorrogacoes"),
      o("situacao", ["ativo", "encerrado"], true),
      t("encerrado_em"),
      r("almoxarife_usuario_id", "users"),
      t("almoxarife_nome"),
      t("verificacao"),
      // saída liberada pelo administrador apesar da pendência
      t("liberacao_motivo"),
      t("liberado_por_nome"),
      // avisos do prazo já mandados (AAAA-MM-DD do prazo a que se referem)
      t("lembrete_de"),
      t("atraso_de")
    ],
    indices: ["codigo", "situacao", "comodatario_usuario_id"],
    leitura: VEEM_ALMOX,
    escrita: []
  },
  {
    // CPF, contato e assinatura do termo: só o almoxarife, o administrador e a própria pessoa (LGPD).
    nome: "almox_comodatario",
    natureza: "cadastro",
    porViveiro: false,
    campoDono: "usuario_id",
    campos: [r("usuario_id", "users", true), r("emprestimo_id", "almox_emprestimo", true), t("nome"), t("cpf"), t("telefone"), t("email"), t("funcao"), t("lotacao"), j("assinatura")],
    indices: ["emprestimo_id", "usuario_id"],
    leitura: ["almoxarife"],
    escrita: []
  },
  {
    // Problema com um bem: quem está com ele avisa (também sem internet).
    nome: "almox_ocorrencia",
    natureza: "cadastro",
    porViveiro: false,
    prefixoCodigo: "OC",
    campoDono: "usuario_id",
    campos: [
      t("codigo"),
      r("bem_id", "almox_bem", true),
      t("patrimonio"),
      t("bem_nome"),
      t("emprestimo_id"),
      // com quem o bem estava (vazio: no almoxarifado)
      r("usuario_id", "users"),
      t("usuario_nome"),
      o("tipo", TIPOS_OCORRENCIA, true),
      t("relato", true),
      t("local"),
      t("registrado_por_nome"),
      arq("foto"),
      arq("miniatura"),
      arq("boletim"),
      o("situacao", ["aberta", "resolvida"], true),
      t("resolvido_em"),
      t("resolvido_por_nome"),
      t("resolucao")
    ],
    indices: ["codigo", "bem_id", "emprestimo_id", "situacao"],
    leitura: VEEM_ALMOX,
    escrita: ["almoxarife"]
  },
  // ---- módulo 7 e controle -----------------------------------------------
  { nome: "publicacao", natureza: "cadastro", porViveiro: false, campos: [t("titulo", true), d("data"), j("conteudo"), b("publicada")], leitura: SO_GESTOR, escrita: SO_GESTOR },
  {
    // Criado pelo servidor quando o mesmo campo mudou no aparelho e no servidor.
    nome: "conflito",
    natureza: "cadastro",
    porViveiro: false,
    campos: [t("colecao", true), t("registro_id", true), j("campos"), r("usuario_id", "users"), o("situacao", ["aberto", "resolvido"], true), r("resolvido_por", "users")],
    indices: ["registro_id", "situacao"],
    leitura: SO_GESTOR,
    escrita: SO_GESTOR
  }
];
var POR_NOME = new Map(COLECOES.map((c) => [c.nome, c]));
function colecao(nome) {
  const c = POR_NOME.get(nome);
  if (!c) throw new Error(`Cole\xE7\xE3o desconhecida: ${nome}`);
  return c;
}
function existeColecao(nome) {
  return POR_NOME.has(nome);
}
function nomesCampos(c) {
  const nomes = c.campos.map((f) => f.nome);
  if (c.porViveiro) nomes.push("viveiro_id");
  return nomes;
}
var PARAMETROS_PADRAO = {
  termo_compromisso: { valor: TERMO_COMPROMISSO_PADRAO, descricao: "Termo de compromisso e declara\xE7\xE3o que quem pede mudas aceita (s\xF3 o administrador muda)" },
  meta_matrizes_por_especie: { valor: 12, descricao: "Meta de \xE1rvores por esp\xE9cie" },
  min_matrizes_por_lote: { valor: 12, descricao: "M\xEDnimo de \xE1rvores num lote de sementes antes do alerta de diversidade" },
  distancia_min_matrizes_m: { valor: 100, descricao: "Dist\xE2ncia m\xEDnima entre \xE1rvores da mesma esp\xE9cie (metros)" },
  endereco_app: { valor: "https://crad.geprh2023.workers.dev", descricao: "Endere\xE7o do app (vai no e-mail para quem retirou as mudas)" },
  perfis_aprovadores: { valor: ["gestor"], descricao: "Perfis que podem aprovar pedidos de mudas" },
  dias_sessao_offline: { valor: 30, descricao: "Dias que o aparelho pode ficar sem entrar na internet antes de pedir login de novo" },
  fotos_obrigatorias_matriz: { valor: ["arvore", "folha"], descricao: "Fotos que o coletor precisa tirar para salvar a \xE1rvore" },
  precisao_gps_maxima_m: { valor: 30, descricao: "Precis\xE3o do GPS (metros) a partir da qual o app aceita o ponto sem perguntar" },
  germinacao_minima_pct: { valor: 50, descricao: "Avisar quando a germina\xE7\xE3o de um lote de mudas ficar abaixo deste percentual" },
  perdas_alerta_pct: { valor: 20, descricao: "Avisar quando as perdas de um lote de mudas passarem deste percentual das mudas que entraram" },
  distancia_max_foto_plantio_m: { valor: 500, descricao: "Fotos do plantio mais longe que isto (metros) ficam marcadas para confer\xEAncia" },
  tamanho_faixa_codigos: { valor: 20, descricao: "Quantos c\xF3digos cada aparelho reserva por tipo no pacote de campo" }
};

// ../dominio/src/codigos.ts
var TIPOS_COM_ANO = /* @__PURE__ */ new Set(["LS", "DO", "MA", "PA", "PC", "CO", "OC"]);
var pad = (n2, tam) => String(n2).padStart(tam, "0");
function codigoMatriz(numero) {
  return `MT-${pad(numero, 4)}`;
}
function codigoLoteSementes(ano, numero) {
  return `LS-${ano}-${pad(numero, 3)}`;
}
function codigoDoacao(ano, numero) {
  return `DO-${ano}-${pad(numero, 3)}`;
}
function codigoAlmox(tipo, ano, numero) {
  return tipo === "AL" ? `AL-${pad(numero, 4)}` : `${tipo}-${ano}-${pad(numero, 4)}`;
}
function formatarCodigo(tipo, ano, numero) {
  if (tipo === "MT") return codigoMatriz(numero);
  if (tipo === "AL" || tipo === "MA" || tipo === "PA" || tipo === "PC" || tipo === "CO" || tipo === "OC") return codigoAlmox(tipo, ano, numero);
  if (tipo === "LS") return codigoLoteSementes(ano, numero);
  return codigoDoacao(ano, numero);
}
function letraDoIndice(indice) {
  let s = "";
  let i = indice;
  do {
    s = String.fromCharCode(65 + i % 26) + s;
    i = Math.floor(i / 26) - 1;
  } while (i >= 0);
  return s;
}
function indiceDaLetra(letra) {
  let i = 0;
  for (const ch of letra) i = i * 26 + (ch.charCodeAt(0) - 64);
  return i - 1;
}
function codigoLoteMudas(codigoLS, indice) {
  const ls = lerCodigo(codigoLS);
  if (!ls || ls.tipo !== "LS") throw new Error(`C\xF3digo de lote de sementes inv\xE1lido: ${codigoLS}`);
  return `LM-${ls.ano}-${pad(ls.numero, 3)}-${letraDoIndice(indice)}`;
}
function proximoCodigoLoteMudas(codigoLS, existentes) {
  const ls = lerCodigo(codigoLS);
  if (!ls || ls.tipo !== "LS") throw new Error(`C\xF3digo de lote de sementes inv\xE1lido: ${codigoLS}`);
  if (ls.provisorio) throw new Error("Lote de sementes com c\xF3digo provis\xF3rio: use um c\xF3digo provis\xF3rio para o lote de mudas.");
  let maior = -1;
  for (const c of existentes) {
    const lm = lerCodigo(c);
    if (lm && lm.tipo === "LM" && !lm.inicial && lm.ano === ls.ano && lm.numero === ls.numero) maior = Math.max(maior, indiceDaLetra(lm.letra));
  }
  return codigoLoteMudas(codigoLS, maior + 1);
}
function codigoEstoqueInicial(ano, numero) {
  return `LM-${ano}-I-${pad(numero, 3)}`;
}
function proximoCodigoEstoqueInicial(ano, existentes) {
  let maior = 0;
  for (const c of existentes) {
    const lm = lerCodigo(c);
    if ((lm == null ? void 0 : lm.inicial) && lm.ano === ano) maior = Math.max(maior, lm.numero);
  }
  return codigoEstoqueInicial(ano, maior + 1);
}
function lerCodigo(codigo) {
  const s = codigo.trim().toUpperCase();
  let m = /^(MT|AL)-(\d{4,})$/.exec(s);
  if (m) return { tipo: m[1], ano: 0, numero: Number(m[2]), provisorio: false };
  m = /^(MA|PA|PC|CO|OC)-(\d{4})-(\d{4,})$/.exec(s);
  if (m) return { tipo: m[1], ano: Number(m[2]), numero: Number(m[3]), provisorio: false };
  m = /^(LS|DO)-(\d{4})-(\d{3,})$/.exec(s);
  if (m) return { tipo: m[1], ano: Number(m[2]), numero: Number(m[3]), provisorio: false };
  m = /^LM-(\d{4})-I-(\d{3,})$/.exec(s);
  if (m) return { tipo: "LM", ano: Number(m[1]), numero: Number(m[2]), provisorio: false, inicial: true };
  m = /^LM-(\d{4})-(\d{3,})-([A-Z]+)$/.exec(s);
  if (m) return { tipo: "LM", ano: Number(m[1]), numero: Number(m[2]), letra: m[3], provisorio: false };
  m = /^(MT|LS|DO|LM|AL|MA|PA|PC|CO|OC)-P-([A-Z0-9]+)-(\d+)$/.exec(s);
  if (m) return { tipo: m[1], ano: 0, numero: Number(m[3]), provisorio: true };
  return null;
}
function ehProvisorio(codigo) {
  var _a;
  return ((_a = lerCodigo(codigo)) == null ? void 0 : _a.provisorio) === true;
}

// ../dominio/src/permissoes.ts
var FUNCIONALIDADES = [
  { chave: "cadastrar_matriz", grupo: "\xC1rvores", rotulo: "Cadastrar \xE1rvore e rota de campo", padrao: ["coletor", "gestor"], escrita: ["matriz", "rota_campo"] },
  { chave: "fenologia", grupo: "\xC1rvores", rotulo: "Registrar flor e fruto", padrao: ["coletor", "viveirista", "gestor"], escrita: ["fenologia"] },
  { chave: "validar_matriz", grupo: "\xC1rvores", rotulo: "Confirmar ou corrigir a esp\xE9cie da \xE1rvore", padrao: ["gestor"] },
  { chave: "registrar_coleta", grupo: "Coleta e sementes", rotulo: "Registrar coleta de sementes", padrao: ["coletor", "viveirista", "gestor"], escrita: ["coleta"] },
  { chave: "lotes_sementes", grupo: "Coleta e sementes", rotulo: "Formar lotes e guardar sementes", padrao: ["viveirista", "gestor"], escrita: ["lote_sementes", "lote_sementes_coleta", "movimento_sementes", "endereco_armazenamento"] },
  { chave: "producao", grupo: "Viveiro", rotulo: "Semear e cuidar das mudas", padrao: ["viveirista", "gestor"], escrita: ["lote_mudas", "evento_lote_mudas", "movimento_estoque_mudas"] },
  { chave: "estoque_inicial", grupo: "Viveiro", rotulo: "Cadastrar mudas que j\xE1 estavam no viveiro", padrao: ["viveirista", "gestor"], escrita: ["lote_mudas", "movimento_estoque_mudas"] },
  { chave: "inventario", grupo: "Viveiro", rotulo: "Fazer invent\xE1rio", padrao: ["viveirista", "gestor"], escrita: ["inventario", "inventario_item", "movimento_estoque_mudas"] },
  { chave: "pedir_mudas", grupo: "Mudas", rotulo: "Pedir mudas", padrao: ["viveirista", "gestor", "solicitante"], escrita: ["doacao", "doacao_item"], solicitantePode: true },
  { chave: "aprovar_doacao", grupo: "Mudas", rotulo: "Aprovar pedidos de mudas", padrao: ["gestor"] },
  { chave: "retirada", grupo: "Mudas", rotulo: "Entregar mudas (retirada)", padrao: ["viveirista", "gestor"], escrita: ["retirada", "reserva", "doacao_item_lote", "movimento_estoque_mudas"] },
  { chave: "plantando_agua", grupo: "Mudas", rotulo: "Marcar Plantando \xC1gua", padrao: ["viveirista", "gestor"], escrita: ["doacao_programa", "doacao_programa_historico"] },
  { chave: "registrar_plantio", grupo: "P\xF3s-plantio", rotulo: "Registrar plantio e acompanhamento", padrao: ["viveirista", "gestor", "solicitante"], escrita: ["plantio", "plantio_item", "monitoramento", "monitoramento_item"], solicitantePode: true },
  { chave: "vistoria", grupo: "P\xF3s-plantio", rotulo: "Fazer vistoria t\xE9cnica", padrao: ["viveirista", "gestor"] },
  { chave: "especies", grupo: "Esp\xE9cies", rotulo: "Editar e importar esp\xE9cies", padrao: ["gestor"], escrita: ["especie", "sinonimo", "nome_popular", "especie_ocorrencia", "especie_municipio", "especie_confusao", "especie_foto", "pergunta", "opcao", "especie_opcao"] },
  { chave: "relatorios", grupo: "Relat\xF3rios", rotulo: "Ver relat\xF3rios e baixar planilhas", padrao: ["gestor"] },
  { chave: "dados_pessoais", grupo: "Relat\xF3rios", rotulo: "Ver CPF e telefone (LGPD)", padrao: ["gestor"], fixa: true },
  { chave: "almox_pedir", grupo: "Almoxarifado", rotulo: "Pedir material ao almoxarifado (v\xEA s\xF3 os pr\xF3prios pedidos)", padrao: ["almoxarife", "pede_almox"], escrita: ["almox_pedido"] },
  { chave: "almox_comprar", grupo: "Almoxarifado", rotulo: "Pedir a compra de item que o almoxarifado n\xE3o tem", padrao: ["coletor", "viveirista", "gestor", "almoxarife", "pede_almox"], escrita: ["almox_compra"] },
  { chave: "almox_comprar_aprovar", grupo: "Almoxarifado", rotulo: "Editar e aprovar pedidos de compra", padrao: [], soAdministrador: true },
  { chave: "almox_cadastrar", grupo: "Almoxarifado", rotulo: "Cadastrar itens, entradas e sa\xEDdas do almoxarifado", padrao: ["almoxarife"], escrita: ["almox_item", "almox_mov", "almox_edicao"] },
  { chave: "almox_entregar", grupo: "Almoxarifado", rotulo: "Entregar o material dos pedidos aprovados", padrao: ["almoxarife"] },
  { chave: "almox_patrimonio", grupo: "Almoxarifado", rotulo: "Cadastrar patrim\xF4nio, emprestar e receber de volta", padrao: ["almoxarife"], escrita: ["almox_bem"] },
  { chave: "almox_ver_tudo", grupo: "Almoxarifado", rotulo: "Ver todo o almoxarifado e os relat\xF3rios (s\xF3 olhar)", padrao: ["gestor", "almoxarife"] },
  { chave: "almox_aprovar", grupo: "Almoxarifado", rotulo: "Autorizar pedidos de material (dado por pessoa, em Pessoas do almoxarifado)", padrao: [], soAdministrador: true },
  { chave: "almox_acesso", grupo: "Almoxarifado", rotulo: "Dar acesso ao almoxarifado e ligar a IA", padrao: [], soAdministrador: true },
  { chave: "viveiros", grupo: "Gest\xE3o", rotulo: "Cadastrar viveiros e munic\xEDpios", padrao: ["gestor"], escrita: ["viveiro", "municipio"] },
  { chave: "equipe", grupo: "Gest\xE3o", rotulo: "Cadastrar equipe e aprovar acessos", padrao: ["gestor"], escrita: ["usuario_viveiro", "pedido_acesso"] },
  { chave: "parametros", grupo: "Gest\xE3o", rotulo: "Ajustar par\xE2metros e metas", padrao: ["gestor"], escrita: ["parametro", "meta", "programa"] },
  { chave: "lixeira", grupo: "Gest\xE3o", rotulo: "Excluir cadastros e apagar de vez (lixeira)", padrao: [], soAdministrador: true },
  { chave: "permissoes", grupo: "Gest\xE3o", rotulo: "Mudar esta tabela de permiss\xF5es", padrao: [], soAdministrador: true }
];
var PERFIS_ALMOX = ["almoxarife", "pede_almox"];
var ORDEM = ["coletor", "viveirista", "gestor", "solicitante", "almoxarife", "pede_almox"];
var ordenar = (ps) => ORDEM.filter((p) => new Set(ps).has(p));
var POR_CHAVE = new Map(FUNCIONALIDADES.map((f) => [f.chave, f]));
function celulaEditavel(f, perfil) {
  if (f.fixa || f.soAdministrador) return false;
  if (f.grupo === "Almoxarifado") return PERFIS_ALMOX.includes(perfil) || f.chave === "almox_comprar" && perfil !== "solicitante" || perfil === "gestor" && f.chave === "almox_ver_tudo";
  if (PERFIS_ALMOX.includes(perfil)) return false;
  if (perfil === "solicitante") return !!f.solicitantePode;
  return true;
}
function matrizPadrao() {
  return Object.fromEntries(FUNCIONALIDADES.map((f) => [f.chave, ordenar(f.padrao)]));
}
function normalizarMatriz(m) {
  const out = {};
  for (const f of FUNCIONALIDADES) {
    const marcados = new Set(Array.isArray(m == null ? void 0 : m[f.chave]) ? m[f.chave] : f.padrao);
    out[f.chave] = ordenar(ORDEM.filter((p) => celulaEditavel(f, p) ? marcados.has(p) : f.padrao.includes(p)));
  }
  return out;
}
function matrizDe(parametros) {
  const p = parametros.find((x) => x.chave === "permissoes" && !x.excluido && !x.viveiro_id);
  const salvo = (p == null ? void 0 : p.valor) && typeof p.valor === "object" ? p.valor : {};
  if (!salvo.aprovar_doacao) {
    const ap = parametros.find((x) => x.chave === "perfis_aprovadores" && !x.excluido && !x.viveiro_id);
    if (Array.isArray(ap == null ? void 0 : ap.valor)) salvo.aprovar_doacao = ap.valor;
  }
  return normalizarMatriz(salvo);
}
function escritaEfetiva(col, m) {
  if (!m) return col.escrita;
  const cobrem = FUNCIONALIDADES.filter((f) => {
    var _a;
    return (_a = f.escrita) == null ? void 0 : _a.includes(col.nome);
  });
  if (!cobrem.length) return col.escrita;
  const dosPadroes = new Set(cobrem.flatMap((f) => f.padrao));
  const fixos = col.escrita.filter((p) => !dosPadroes.has(p));
  return ordenar([...fixos, ...cobrem.flatMap((f) => {
    var _a;
    return (_a = m[f.chave]) != null ? _a : f.padrao;
  })]);
}
function perfisComPermissao(m, chave) {
  var _a, _b, _c;
  return (_c = (_b = (m != null ? m : matrizPadrao())[chave]) != null ? _b : (_a = POR_CHAVE.get(chave)) == null ? void 0 : _a.padrao) != null ? _c : [];
}
function temPermissao(ctx, chave, viveiroId) {
  var _a;
  if (ctx.gestorGeral) return true;
  if (ctx.almoxAutoriza && (chave === "almox_aprovar" || chave === "almox_ver_tudo")) return true;
  const f = POR_CHAVE.get(chave);
  if (!f || f.soAdministrador) return false;
  const permitidos = new Set(perfisComPermissao(ctx.permissoes, chave));
  if (ctx.solicitante && permitidos.has("solicitante")) return true;
  if ((ctx.almox === "almoxarife" || ctx.almox === "pede_almox") && permitidos.has(ctx.almox)) return true;
  if (f.grupo === "Almoxarifado") viveiroId = void 0;
  const listas = typeof viveiroId === "string" && viveiroId ? [(_a = ctx.perfisPorViveiro[viveiroId]) != null ? _a : []] : Object.values(ctx.perfisPorViveiro);
  return listas.some((ps) => ps.some((p) => permitidos.has(p)));
}

// ../dominio/src/acesso.ts
function perfisPara(ctx, viveiroId) {
  var _a;
  const s = /* @__PURE__ */ new Set();
  if (ctx.gestorGeral) s.add("gestor");
  if (ctx.solicitante) s.add("solicitante");
  if (ctx.almox === "almoxarife" || ctx.almox === "pede_almox") s.add(ctx.almox);
  if (typeof viveiroId === "string" && viveiroId) {
    for (const p of (_a = ctx.perfisPorViveiro[viveiroId]) != null ? _a : []) s.add(p);
  } else {
    for (const ps of Object.values(ctx.perfisPorViveiro)) for (const p of ps) s.add(p);
  }
  return s;
}
function viveirosVisiveis(ctx) {
  return ctx.gestorGeral ? null : Object.keys(ctx.perfisPorViveiro);
}
var SO_OS_SEUS = /* @__PURE__ */ new Set(["solicitante", "pede_almox"]);
var soOsSeus = (col, p) => SO_OS_SEUS.has(p) || ehColecaoAlmox(col.nome) && (p === "viveirista" || p === "coletor");
function viaDono(col, perfis, permitidos) {
  for (const p of perfis) if (!soOsSeus(col, p) && permitidos.includes(p)) return false;
  return !!col.campoDono && [...perfis].some((p) => soOsSeus(col, p) && permitidos.includes(p));
}
var ehColecaoAlmox = (nome) => nome.startsWith("almox_");
var ehDono = (ctx, col, reg) => !!col.campoDono && reg[col.campoDono] === ctx.id;
function perfisDaColecao(ctx, col, reg) {
  const s = perfisPara(ctx, col.porViveiro ? reg.viveiro_id : void 0);
  if (!ehColecaoAlmox(col.nome)) {
    s.delete("almoxarife");
    s.delete("pede_almox");
  } else {
    if (ctx.almoxAutoriza) s.add("gestor");
  }
  return s;
}
function podeLer(ctx, col, reg) {
  if (ehColecaoAlmox(col.nome) && (ctx.gestorGeral || ehDono(ctx, col, reg))) return true;
  const perfis = perfisDaColecao(ctx, col, reg);
  if (col.leitura === "todos") {
    if (col.campoDono && perfis.size === 1 && perfis.has("solicitante")) return reg[col.campoDono] === ctx.id;
    if (col.porViveiro && !perfis.size) return false;
    if (col.campoDono && !perfis.size) return reg[col.campoDono] === ctx.id;
    return perfis.size > 0 || !col.porViveiro;
  }
  if (viaDono(col, perfis, col.leitura)) return reg[col.campoDono] === ctx.id;
  for (const p of perfis) if (col.leitura.includes(p)) return true;
  return false;
}
function podeEscrever(ctx, col, reg) {
  if (ctx.gestorGeral) return true;
  if (col.nome === "almox_ocorrencia" && ehDono(ctx, col, reg)) return true;
  const escrita = escritaEfetiva(col, ctx.permissoes);
  const perfis = perfisDaColecao(ctx, col, reg);
  if (viaDono(col, perfis, escrita)) return reg[col.campoDono] === ctx.id;
  for (const p of perfis) if (escrita.includes(p)) return true;
  return false;
}
function escreveComoSolicitante(ctx, col, reg) {
  if (ctx.gestorGeral) return false;
  const perfis = perfisDaColecao(ctx, col, reg);
  return viaDono(col, perfis, escritaEfetiva(col, ctx.permissoes));
}

// ../dominio/src/sync/valores.ts
function vazio(v) {
  return v === null || v === void 0 || v === "" || v === 0 || v === false || Array.isArray(v) && v.length === 0;
}
function iguais(a, b2) {
  if (vazio(a) && vazio(b2)) return true;
  if (a === b2) return true;
  if (typeof a === "object" && typeof b2 === "object" && a && b2) return JSON.stringify(ordenar2(a)) === JSON.stringify(ordenar2(b2));
  return false;
}
function ordenar2(v) {
  if (Array.isArray(v)) return v.map(ordenar2);
  if (v && typeof v === "object") {
    const o2 = {};
    for (const k of Object.keys(v).sort()) o2[k] = ordenar2(v[k]);
    return o2;
  }
  return v;
}

// ../dominio/src/almox-compra.ts
var linkSeguro = (v) => /^https?:\/\/[^\s"'<>]+$/i.test(String(v != null ? v : "").trim()) ? String(v).trim() : "";
var CAMPOS = ["codigo", "solicitante_usuario_id", "solicitante_nome", "destino", "nome", "descricao", "link", "quantidade", "quantidade_pedida", "unidade", "enviado_em", "motivo", "analisado_por_nome", "analisado_em"];
var igual = (a, b2) => (a != null ? a : "") === (b2 != null ? b2 : "");
var PROXIMAS = { enviado: ["aprovado", "recusado", "cancelado"], recusado: ["aprovado"], aprovado: ["comprado", "recusado", "cancelado"], comprado: [], cancelado: [] };
function violacaoCompra(antes, depois, ctx) {
  var _a, _b, _c, _d, _e, _f, _g;
  const sit = String((_a = depois.situacao) != null ? _a : "");
  if (!String((_b = depois.nome) != null ? _b : "").trim()) return "Escreva o nome do item.";
  if (!(Number(depois.quantidade) > 0)) return "Escreva a quantidade.";
  if (String((_c = depois.link) != null ? _c : "").trim() && !linkSeguro(depois.link)) return "O link precisa come\xE7ar com http:// ou https://.";
  if (!antes) {
    if (sit !== "enviado") return "O pedido de compra come\xE7a como enviado.";
    if (!ctx.gestorGeral && depois.solicitante_usuario_id !== ctx.id) return "Cada pessoa faz o pr\xF3prio pedido.";
    return null;
  }
  const de = String((_d = antes.situacao) != null ? _d : "");
  const mudaSituacao = de !== sit;
  const mudaDados = CAMPOS.some((c) => !igual(antes[c], depois[c]));
  if (depois.excluido && !ctx.gestorGeral) return "S\xF3 o administrador exclui o pedido de compra.";
  if (!igual(antes.solicitante_usuario_id, depois.solicitante_usuario_id) || !igual(antes.quantidade_pedida, depois.quantidade_pedida)) return "Quem pediu e a quantidade pedida n\xE3o mudam.";
  if (mudaSituacao && !((_e = PROXIMAS[de]) != null ? _e : []).includes(sit)) return "Este pedido de compra j\xE1 foi conclu\xEDdo.";
  if (mudaSituacao && sit === "comprado" && !depois.item_id) return "Registre a chegada do item no almoxarifado.";
  if (ctx.gestorGeral) {
    if (mudaDados && !mudaSituacao && !((_f = PROXIMAS[de]) == null ? void 0 : _f.length)) return "Este pedido de compra j\xE1 foi conclu\xEDdo.";
    if (mudaSituacao && sit === "recusado" && !String((_g = depois.motivo) != null ? _g : "").trim()) return "Escreva o motivo da recusa.";
    return null;
  }
  if (mudaDados) return "S\xF3 o administrador edita e aprova o pedido de compra.";
  if (!mudaSituacao) return null;
  if (sit === "cancelado" && de === "enviado" && antes.solicitante_usuario_id === ctx.id) return null;
  if (sit === "comprado" && ctx.almox === "almoxarife") return null;
  return "S\xF3 o administrador edita e aprova o pedido de compra.";
}

// ../dominio/src/doacao.ts
var ativos = (rs) => rs.filter((r2) => !r2.excluido);
var SITUACOES_EM_ANALISE = ["enviada", "em_analise"];
var SITUACOES_APROVADAS = ["aprovada", "aprovada_parcial"];
var SITUACOES_CANCELAVEIS = ["rascunho", "enviada", "em_analise", "aprovada", "aprovada_parcial", "aguardando_retirada"];
function reservaAtiva(r2) {
  return !r2.excluido && r2.situacao === "ativa";
}
function bloqueiosPedido(itens, disponivelPorEspecie, nomes) {
  var _a, _b;
  const b2 = [];
  const validos = itens.filter((i) => i.quantidade > 0);
  if (!validos.length) b2.push("Escolha pelo menos uma esp\xE9cie.");
  for (const i of validos) {
    const nome = (_a = nomes == null ? void 0 : nomes.get(i.especie_id)) != null ? _a : i.especie_id;
    if (!Number.isInteger(i.quantidade)) b2.push(`Quantidade de ${nome} deve ser um n\xFAmero inteiro.`);
    const disp = (_b = disponivelPorEspecie.get(i.especie_id)) != null ? _b : 0;
    if (i.quantidade > disp) b2.push(`H\xE1 ${disp} mudas de ${nome} dispon\xEDveis.`);
  }
  return b2;
}
function planejarReservas(itens, lotes) {
  var _a, _b;
  const restante = new Map(lotes.map((l) => [l.id, l.disponivel]));
  const ordenados = [...lotes].sort((a, b2) => a.data_semeadura.localeCompare(b2.data_semeadura) || a.id.localeCompare(b2.id));
  const reservas = [];
  for (const item of itens) {
    let falta = item.quantidade;
    for (const l of ordenados) {
      if (falta <= 0) break;
      if (l.especie_id !== item.especie_id) continue;
      const q = Math.min(falta, (_a = restante.get(l.id)) != null ? _a : 0);
      if (q <= 0) continue;
      reservas.push({ doacao_item_id: item.doacao_item_id, lote_mudas_id: l.id, quantidade: q });
      restante.set(l.id, ((_b = restante.get(l.id)) != null ? _b : 0) - q);
      falta -= q;
    }
    if (falta > 0) return { erro: `Faltam ${falta} mudas prontas para atender o item ${item.doacao_item_id}.` };
  }
  return { reservas };
}
function situacaoAposAnalise(itens) {
  const aprovado = itens.reduce((s, i) => s + i.qtd_aprovada, 0);
  if (!aprovado) return "negada";
  return itens.every((i) => i.qtd_aprovada >= i.qtd_pedida) ? "aprovada" : "aprovada_parcial";
}
function marcadaNoPrograma(historico, doacaoId, programaId) {
  const h = ativos(historico).filter((x) => x.doacao_id === doacaoId && x.programa_id === programaId).sort((a, b2) => {
    var _a, _b, _c, _d;
    return String((_b = (_a = a.criado_no_aparelho_em) != null ? _a : a.created) != null ? _b : "").localeCompare(String((_d = (_c = b2.criado_no_aparelho_em) != null ? _c : b2.created) != null ? _d : ""));
  });
  return h.length ? h[h.length - 1].acao === "marcou" : false;
}
var PROGRAMA_SEM_COMPROVACAO = "plantandoagua01";
function retiradasSemComprovacao(doacoes, plantios, fotos, historicoProgramas) {
  const comFoto = new Set(ativos(fotos).filter((f) => f.entidade === "plantio").map((f) => String(f.registro_id)));
  const comprovadas = new Set(ativos(plantios).filter((p) => comFoto.has(p.id)).map((p) => String(p.doacao_id)));
  return ativos(doacoes).filter((d2) => d2.situacao === "retirada" && !comprovadas.has(d2.id) && !marcadaNoPrograma(historicoProgramas, d2.id, PROGRAMA_SEM_COMPROVACAO));
}
function mensagemSemComprovacao(pendentes) {
  var _a;
  const codigos = pendentes.map((d2) => {
    var _a2;
    return String((_a2 = d2.codigo) != null ? _a2 : "");
  }).filter(Boolean);
  const quais = codigos.length > 1 ? `dos pedidos ${codigos.slice(0, -1).join(", ")} e ${codigos[codigos.length - 1]}` : `do pedido ${(_a = codigos[0]) != null ? _a : "anterior"}`;
  return `Antes de pedir mudas de novo, comprove o plantio ${quais}: em P\xF3s-plantio, registre o plantio com fotos. (Pedidos do Plantando \xC1gua n\xE3o precisam.)`;
}

// ../dominio/src/regras-escrita.ts
var SITUACOES_SO_SERVIDOR = ["aprovada", "aprovada_parcial", "negada", "expirada"];
var CAMPOS_ANALISE = ["analisado_por", "analisado_em", "justificativa", "retirar_ate"];
var mudou = (antes, depois, campo) => (antes ? antes[campo] : void 0) !== depois[campo] && !(antes === null && (depois[campo] === void 0 || depois[campo] === null || depois[campo] === ""));
function soSolicitante(ctx, reg) {
  const p = perfisPara(ctx, reg.viveiro_id);
  return p.has("solicitante") && !p.has("viveirista") && !p.has("gestor") && !p.has("coletor");
}
var PODE_NEGATIVO = /* @__PURE__ */ new Set(["lat", "lon", "altitude", "ordem", "pontuacao", "saldo_sistema"]);
function quantidadeImpossivel(col, antes, depois) {
  if (col.nome === "movimento_estoque_mudas") {
    if (antes || depois.quantidade === void 0 || depois.quantidade === null) return null;
    const q = Number(depois.quantidade);
    if (!Number.isInteger(q) || depois.tipo !== "ajuste_inventario" && q <= 0) return "A quantidade de mudas deve ser um n\xFAmero inteiro maior que zero.";
    return null;
  }
  if (col.nome === "movimento_sementes" && depois.tipo === "ajuste") return null;
  if (col.nome === "almox_mov") return null;
  if (col.nome === "doacao_item" && mudou(antes, depois, "qtd_pedida")) {
    const q = Number(depois.qtd_pedida);
    if (!Number.isInteger(q) || q <= 0) return "A quantidade de mudas do pedido deve ser um n\xFAmero inteiro maior que zero.";
  }
  const negativo = col.campos.find((c) => c.tipo === "numero" && !PODE_NEGATIVO.has(c.nome) && mudou(antes, depois, c.nome) && Number(depois[c.nome]) < 0);
  return negativo ? "A quantidade n\xE3o pode ser negativa." : null;
}
function violacaoRegra(col, antes, depois, ctx) {
  var _a, _b;
  const impossivel = quantidadeImpossivel(col, antes, depois);
  if (impossivel) return impossivel;
  if (col.nome === "matriz" && mudou(antes, depois, "situacao_validacao") && !(antes === null && depois.situacao_validacao === "pendente")) {
    if (!temPermissao(ctx, "validar_matriz", depois.viveiro_id)) return "Voc\xEA n\xE3o tem permiss\xE3o para aprovar \xE1rvores.";
  }
  if (col.nome === "monitoramento" && depois.tipo === "vistoria" && mudou(antes, depois, "tipo")) {
    if (!temPermissao(ctx, "vistoria", depois.viveiro_id)) return "Voc\xEA n\xE3o tem permiss\xE3o para registrar vistoria.";
  }
  if (col.nome === "lote_mudas") {
    if (!antes && depois.origem === "estoque_inicial") {
      if (!temPermissao(ctx, "estoque_inicial", depois.viveiro_id)) return "Voc\xEA n\xE3o tem permiss\xE3o para cadastrar mudas que j\xE1 estavam no viveiro.";
    } else {
      if (!temPermissao(ctx, "producao", depois.viveiro_id)) return "Voc\xEA n\xE3o tem permiss\xE3o para semear e cuidar das mudas.";
      if (!antes && !depois.lote_sementes_id) return "Informe o lote de sementes da semeadura.";
    }
  }
  if (col.nome === "coleta" && !depois.matriz_id && !depois.especie_id) return "Informe a \xE1rvore cadastrada ou, se ela n\xE3o foi cadastrada, a esp\xE9cie.";
  if (col.nome === "movimento_estoque_mudas") {
    const tarefa = !antes && depois.tipo === "entrada" && depois.referencia === "estoque inicial" ? "estoque_inicial" : depois.tipo === "saida_doacao" ? "retirada" : depois.tipo === "ajuste_inventario" ? "inventario" : "producao";
    if (!temPermissao(ctx, tarefa, depois.viveiro_id) && !temPermissao(ctx, "producao", depois.viveiro_id)) return "Voc\xEA n\xE3o tem permiss\xE3o para este movimento de mudas.";
  }
  if (col.nome === "usuario_viveiro" && !ctx.gestorGeral) {
    const envolveGestor = depois.perfil === "gestor" || (antes == null ? void 0 : antes.perfil) === "gestor";
    if (envolveGestor && !((_a = ctx.perfisPorViveiro[String(depois.viveiro_id)]) != null ? _a : []).includes("gestor")) return "S\xF3 um gestor pode cadastrar ou tirar outro gestor.";
    if (depois.usuario_id === ctx.id && (mudou(antes, depois, "perfil") || !antes)) return "Ningu\xE9m muda o pr\xF3prio perfil.";
  }
  if (col.nome === "parametro" && (depois.chave === "permissoes" || (antes == null ? void 0 : antes.chave) === "permissoes") && !ctx.gestorGeral) {
    return "S\xF3 o administrador muda a tabela de permiss\xF5es.";
  }
  if (col.nome === "parametro" && (depois.chave === "termo_compromisso" || (antes == null ? void 0 : antes.chave) === "termo_compromisso") && !ctx.gestorGeral) {
    return "S\xF3 o administrador muda o termo de compromisso.";
  }
  if (col.nome === "doacao") {
    if (!antes && soSolicitante(ctx, depois) && (!depois.termo_aceito_em || !String((_b = depois.termo_texto) != null ? _b : "").trim())) {
      return "Para pedir mudas \xE9 preciso ler e aceitar o termo de compromisso e declara\xE7\xE3o.";
    }
    if (!antes && ["retirada", "cancelada"].includes(String(depois.situacao))) return "O pedido novo come\xE7a em an\xE1lise.";
    if (antes && depois.excluido && !antes.excluido && soSolicitante(ctx, antes) && !["rascunho", "cancelada"].includes(String(antes.situacao))) {
      return "O pedido j\xE1 foi enviado e n\xE3o pode ser apagado. Se desistiu, use \u201CCancelar pedido\u201D.";
    }
    if (mudou(antes, depois, "situacao") && SITUACOES_SO_SERVIDOR.includes(String(depois.situacao))) {
      return "A aprova\xE7\xE3o do pedido \xE9 feita com internet, para reservar as mudas no servidor.";
    }
    if (antes && mudou(antes, depois, "situacao") && depois.situacao === "cancelada" && !SITUACOES_CANCELAVEIS.includes(String(antes.situacao))) {
      return "Este pedido n\xE3o pode mais ser cancelado: as mudas j\xE1 foram retiradas ou o pedido foi recusado.";
    }
    if (soSolicitante(ctx, depois)) {
      if (CAMPOS_ANALISE.some((c) => mudou(antes, depois, c))) return "O solicitante n\xE3o altera a an\xE1lise do pedido.";
      if (mudou(antes, depois, "situacao") && !["rascunho", "enviada", "cancelada"].includes(String(depois.situacao))) return "O solicitante s\xF3 envia ou cancela o pedido.";
      if (antes && !["rascunho", "enviada"].includes(String(antes.situacao)) && depois.situacao !== "cancelada") return "O pedido j\xE1 foi analisado e n\xE3o pode ser mudado pelo solicitante.";
    }
    if (antes && mudou(antes, depois, "situacao") && depois.situacao === "retirada" && !["aprovada", "aprovada_parcial"].includes(String(antes.situacao))) {
      return "S\xF3 pedidos aprovados podem ser retirados.";
    }
    if (antes && mudou(antes, depois, "situacao") && !["retirada", "cancelada"].includes(String(depois.situacao)) && [...SITUACOES_APROVADAS, "retirada", "cancelada", "negada", "expirada"].includes(String(antes.situacao))) {
      return "Este pedido j\xE1 foi analisado e n\xE3o volta para an\xE1lise.";
    }
  }
  if (col.nome === "doacao_item") {
    if (mudou(antes, depois, "qtd_aprovada")) return "A quantidade aprovada \xE9 definida na an\xE1lise do pedido (com internet).";
    if (soSolicitante(ctx, depois) && mudou(antes, depois, "qtd_entregue")) return "A entrega \xE9 registrada pelo viveiro.";
  }
  if (col.nome.startsWith("almox_")) return violacaoAlmox(col, antes, depois, ctx);
  if (col.nome === "reserva") {
    if (!antes) return "Reservas s\xE3o criadas pelo servidor ao aprovar o pedido.";
    if (mudou(antes, depois, "quantidade") || mudou(antes, depois, "lote_mudas_id")) return "A reserva n\xE3o pode ser alterada.";
    if (mudou(antes, depois, "situacao") && !(antes.situacao === "ativa" && ["consumida", "cancelada"].includes(String(depois.situacao)))) {
      return "A reserva s\xF3 pode ser consumida (retirada) ou cancelada.";
    }
  }
  return null;
}
var SITUACOES_ALMOX_SO_SERVIDOR = ["aprovado", "aprovado_parcial", "recusado", "entregue"];
var SITUACOES_ALMOX_CANCELAVEIS = ["enviado", "aprovado", "aprovado_parcial"];
var CAMPOS_ANALISE_ALMOX = ["analisado_por", "analisado_por_nome", "analisado_em", "entregue_por", "entregue_por_nome", "entregue_em", "recebedor", "liberacao_motivo", "liberado_por_nome", "liberado_em"];
var CAMPOS_BEM_SO_SERVIDOR = ["patrimonio", "patrimonio_chave", "situacao", "estado", "local", "responsavel_usuario_id", "responsavel_nome", "emprestimo_id", "baixa_motivo", "baixado_em"];
function violacaoAlmox(col, antes, depois, ctx) {
  var _a, _b, _c, _d, _e;
  if (col.nome === "almox_mov") {
    const q = Number(depois.quantidade);
    if (!Number.isFinite(q) || q === 0) return "Informe a quantidade.";
    if (depois.tipo !== "acerto" && q < 0) return "A quantidade n\xE3o pode ser negativa.";
    if (depois.tipo === "acerto" && !String((_a = depois.motivo) != null ? _a : "").trim()) return "Escreva o motivo do acerto.";
    if (depois.tipo === "saida" && !String((_b = depois.destino) != null ? _b : "").trim()) return "Diga para onde vai o material.";
    return null;
  }
  if (col.nome === "almox_item") {
    if (depois.minimo !== void 0 && depois.minimo !== null && Number(depois.minimo) < 0) return "O m\xEDnimo n\xE3o pode ser negativo.";
    return null;
  }
  if (["almox_emprestimo", "almox_comodatario", "almox_bem_evento"].includes(col.nome)) return "O empr\xE9stimo \xE9 registrado com internet.";
  if (col.nome === "almox_bem") {
    if (!antes) {
      if (!depois.patrimonio_chave || chavePatrimonio(depois.patrimonio) !== depois.patrimonio_chave) return "Escreva o n\xFAmero da plaqueta.";
      if (depois.situacao !== "disponivel" && depois.situacao !== "manutencao") return "O bem novo entra no almoxarifado ou em conserto.";
      if (depois.responsavel_usuario_id || depois.emprestimo_id) return "O empr\xE9stimo \xE9 registrado com internet.";
      return null;
    }
    return CAMPOS_BEM_SO_SERVIDOR.some((c) => mudou(antes, depois, c)) ? "Esta mudan\xE7a do bem \xE9 registrada com internet." : null;
  }
  if (col.nome === "almox_ocorrencia") {
    if (antes) return "A ocorr\xEAncia n\xE3o muda: o almoxarifado resolve.";
    if (depois.situacao !== "aberta") return "A ocorr\xEAncia come\xE7a em aberto.";
    if (!String((_c = depois.relato) != null ? _c : "").trim()) return "Conte o que aconteceu.";
    return null;
  }
  if (col.nome === "almox_compra") return violacaoCompra(antes, depois, ctx);
  if (col.nome !== "almox_pedido") return null;
  if (!antes) {
    if (depois.situacao !== "enviado") return "O pedido ao almoxarifado come\xE7a como enviado.";
    if (!ctx.gestorGeral && depois.solicitante_usuario_id !== ctx.id) return "Cada pessoa faz o pr\xF3prio pedido.";
    const itens = Array.isArray(depois.itens) ? depois.itens : [];
    if (!itens.length || itens.some((i) => !(Number(i.pedida) > 0))) return "Escolha os itens e a quantidade de cada um.";
    return null;
  }
  if (mudou(antes, depois, "situacao") && SITUACOES_ALMOX_SO_SERVIDOR.includes(String(depois.situacao))) {
    return "A aprova\xE7\xE3o e a entrega s\xE3o registradas com internet.";
  }
  if (mudou(antes, depois, "situacao") && depois.situacao === "cancelado" && !SITUACOES_ALMOX_CANCELAVEIS.includes(String(antes.situacao))) {
    return "Este pedido n\xE3o pode mais ser cancelado: j\xE1 foi entregue, recusado ou cancelado.";
  }
  if (mudou(antes, depois, "situacao") && !["cancelado"].includes(String(depois.situacao))) return "Mudan\xE7a de situa\xE7\xE3o n\xE3o permitida.";
  if (CAMPOS_ANALISE_ALMOX.some((c) => mudou(antes, depois, c)) || mudou(antes, depois, "solicitante_usuario_id")) return "A an\xE1lise e a entrega s\xE3o registradas pelo almoxarifado.";
  if (JSON.stringify((_d = antes.itens) != null ? _d : null) !== JSON.stringify((_e = depois.itens) != null ? _e : null) && antes.situacao !== "enviado") return "O pedido j\xE1 foi analisado: os itens n\xE3o mudam mais.";
  if (!ctx.gestorGeral && antes.solicitante_usuario_id !== ctx.id) return "S\xF3 quem fez o pedido pode mud\xE1-lo ou cancel\xE1-lo.";
  return null;
}

// ../dominio/src/sync/resolver.ts
function resultado(op, status, extra = {}) {
  return __spreadValues({ op_id: op.op_id, colecao: op.colecao, registro_id: op.registro_id, status }, extra);
}
function rejeitar(op, motivo, atual) {
  return { gravar: null, resultado: resultado(op, "rejeitada", { motivo, registro: atual != null ? atual : void 0 }), auditoria: null, conflitos: [] };
}
function valorValido(c, v) {
  if (v === null || v === void 0) return true;
  switch (c.tipo) {
    case "texto":
    case "ref":
      return typeof v === "string";
    case "data":
      return v === "" || typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) && !Number.isNaN(Date.parse(v));
    case "numero":
      return typeof v === "number" && Number.isFinite(v);
    case "bool":
      return typeof v === "boolean";
    case "opcao":
      if (c.multiplo) return Array.isArray(v) && v.every((x) => c.opcoes.includes(x));
      return v === "" || c.opcoes.includes(v);
    case "json":
      return true;
    case "arquivo":
      return false;
  }
}
function limparDados(col, dados) {
  const permitidos = new Map(col.campos.map((c) => [c.nome, c]));
  if (col.porViveiro) permitidos.set("viveiro_id", { nome: "viveiro_id", tipo: "ref", ref: "viveiro", obrigatorio: true });
  const limpos = {};
  const erros = [];
  for (const [k, v] of Object.entries(dados)) {
    const c = permitidos.get(k);
    if (!c) continue;
    if (c.tipo === "arquivo") continue;
    if (!valorValido(c, v)) erros.push(`valor inv\xE1lido em ${k}`);
    else limpos[k] = v;
  }
  return { limpos, erros };
}
function faltando(col, reg) {
  const obrig = col.campos.filter((c) => c.obrigatorio && c.tipo !== "arquivo").map((c) => c.nome);
  if (col.porViveiro) obrig.push("viveiro_id");
  return obrig.filter((k) => reg[k] === void 0 || reg[k] === null || reg[k] === "" || Array.isArray(reg[k]) && !reg[k].length);
}
function ajustarCodigo(col, reg, porta2) {
  if (!col.prefixoCodigo || typeof reg.codigo !== "string") return void 0;
  const codigo = reg.codigo;
  if (!ehProvisorio(codigo) && !porta2.codigoEmUso(col.nome, codigo, reg.id)) return void 0;
  const novo = porta2.novoCodigo(col, reg);
  reg.codigo = novo;
  return { de: codigo, para: novo };
}
var foraDoAlcance = (ctx, col, atual) => !podeLer(ctx, col, atual) && atual.criado_por !== ctx.id;
function resolverOperacao(op, atual, ctx, porta2) {
  var _a, _b;
  if (!existeColecao(op.colecao)) return rejeitar(op, `cole\xE7\xE3o desconhecida: ${op.colecao}`);
  const col = colecao(op.colecao);
  if (op.tipo === "excluir") return excluir(op, col, atual, ctx);
  const { limpos, erros } = limparDados(col, (_a = op.dados) != null ? _a : {});
  if (erros.length) return rejeitar(op, erros.join("; "), atual);
  if (op.tipo === "criar" && !atual) return criar(op, col, limpos, ctx, porta2);
  if (!atual) return rejeitar(op, "registro n\xE3o existe no servidor");
  if (atual.excluido) return rejeitar(op, "registro foi exclu\xEDdo", atual);
  if (col.natureza === "evento") {
    if (op.tipo === "criar" && Object.entries(limpos).every(([k, v]) => iguais(atual[k], v))) {
      return { gravar: null, resultado: resultado(op, "aplicada", { registro: atual }), auditoria: null, conflitos: [] };
    }
    return rejeitar(op, "eventos n\xE3o podem ser alterados; registre um novo evento de corre\xE7\xE3o", atual);
  }
  const base = op.tipo === "criar" ? {} : (_b = op.base) != null ? _b : {};
  const baseVersao = op.tipo === "criar" ? -1 : op.base_versao;
  return alterar(op, col, atual, limpos, base, baseVersao, ctx);
}
function criar(op, col, limpos, ctx, porta2) {
  const reg = __spreadProps(__spreadValues({}, limpos), {
    id: op.registro_id,
    versao: 1,
    excluido: false,
    criado_por: ctx.id,
    atualizado_por: ctx.id,
    dispositivo_id: op.dispositivo_id,
    criado_no_aparelho_em: op.criado_no_aparelho_em
  });
  if (col.campoDono && col.campoDono !== "criado_por" && escreveComoSolicitante(ctx, col, __spreadProps(__spreadValues({}, reg), { [col.campoDono]: ctx.id }))) {
    reg[col.campoDono] = ctx.id;
  }
  const falta = faltando(col, reg);
  if (falta.length) return rejeitar(op, `faltam campos obrigat\xF3rios: ${falta.join(", ")}`);
  if (!podeEscrever(ctx, col, reg)) return rejeitar(op, "sem permiss\xE3o para criar este registro");
  const regraCriar = violacaoRegra(col, null, reg, ctx);
  if (regraCriar) return rejeitar(op, regraCriar);
  const codigo_alterado = ajustarCodigo(col, reg, porta2);
  return {
    gravar: reg,
    resultado: resultado(op, "aplicada", { registro: reg, codigo_alterado }),
    auditoria: { acao: "criar", antes: null, depois: __spreadValues(__spreadValues({}, limpos), codigo_alterado ? { codigo: reg.codigo } : {}) },
    conflitos: []
  };
}
function alterar(op, col, atual, limpos, base, baseVersao, ctx) {
  if (!podeEscrever(ctx, col, atual) || foraDoAlcance(ctx, col, atual)) return rejeitar(op, "sem permiss\xE3o para alterar este registro", atual);
  const aplicar = {};
  const conflitos = [];
  const semMudancaNoServidor = atual.versao === baseVersao;
  for (const [campo, novo2] of Object.entries(limpos)) {
    const servidor = atual[campo];
    if (iguais(servidor, novo2)) continue;
    if (semMudancaNoServidor || campo in base && iguais(servidor, base[campo])) {
      aplicar[campo] = novo2;
    } else {
      conflitos.push({ campo, valor_base: base[campo], valor_aparelho: novo2, valor_servidor: servidor });
    }
  }
  if (!Object.keys(aplicar).length) {
    return {
      gravar: null,
      resultado: resultado(op, conflitos.length ? "conflito" : "aplicada", { registro: atual, conflitos: conflitos.length ? conflitos : void 0 }),
      auditoria: null,
      conflitos
    };
  }
  const novo = __spreadProps(__spreadValues(__spreadValues({}, atual), aplicar), { versao: atual.versao + 1, atualizado_por: ctx.id });
  if (col.campoDono && col.campoDono !== "criado_por" && !iguais(atual[col.campoDono], novo[col.campoDono]) && escreveComoSolicitante(ctx, col, atual)) {
    return rejeitar(op, "o solicitante n\xE3o pode trocar o dono do registro", atual);
  }
  if (!podeEscrever(ctx, col, novo)) return rejeitar(op, "sem permiss\xE3o para gravar nesse viveiro", atual);
  const regra = violacaoRegra(col, atual, novo, ctx);
  if (regra) return rejeitar(op, regra, atual);
  const falta = faltando(col, novo);
  if (falta.length) return rejeitar(op, `faltam campos obrigat\xF3rios: ${falta.join(", ")}`, atual);
  if (col.nome === "matriz" && novo.situacao_validacao === "reprovada" && atual.situacao_validacao !== "reprovada") {
    novo.excluido = true;
    aplicar.excluido = true;
  }
  const antes = {};
  for (const k of Object.keys(aplicar)) antes[k] = atual[k];
  return {
    gravar: novo,
    resultado: resultado(op, conflitos.length ? "conflito" : "aplicada", { registro: novo, conflitos: conflitos.length ? conflitos : void 0 }),
    auditoria: { acao: "alterar", antes, depois: aplicar },
    conflitos
  };
}
function excluir(op, col, atual, ctx) {
  if (!atual || atual.excluido) return { gravar: null, resultado: resultado(op, "aplicada", { registro: atual != null ? atual : void 0 }), auditoria: null, conflitos: [] };
  if (col.natureza === "evento") return rejeitar(op, "eventos n\xE3o podem ser exclu\xEDdos; registre um evento de corre\xE7\xE3o", atual);
  if (!podeEscrever(ctx, col, atual) || foraDoAlcance(ctx, col, atual)) return rejeitar(op, "sem permiss\xE3o para excluir este registro", atual);
  const regra = violacaoRegra(col, atual, __spreadProps(__spreadValues({}, atual), { excluido: true }), ctx);
  if (regra) return rejeitar(op, regra, atual);
  if (atual.versao !== op.base_versao) {
    const conflitos = [{ campo: "(exclus\xE3o)", valor_base: op.base_versao, valor_aparelho: "excluir", valor_servidor: atual.versao }];
    return {
      gravar: null,
      resultado: resultado(op, "conflito", { registro: atual, conflitos, motivo: "o registro foi alterado por outra pessoa; a exclus\xE3o n\xE3o foi feita" }),
      auditoria: null,
      conflitos
    };
  }
  const novo = __spreadProps(__spreadValues({}, atual), { excluido: true, versao: atual.versao + 1, atualizado_por: ctx.id });
  return {
    gravar: novo,
    resultado: resultado(op, "aplicada", { registro: novo }),
    auditoria: { acao: "excluir", antes: { excluido: false }, depois: { excluido: true } },
    conflitos: []
  };
}

// ../dominio/src/sync/recebimento.ts
function montarRecebimento(porColecao, ctx, desde, limite) {
  var _a, _b;
  const todos2 = [];
  for (const { colecao: colecao2, registros } of porColecao) {
    for (const reg of registros) if (((_a = reg.seq) != null ? _a : 0) > desde) todos2.push({ col: colecao2, reg });
  }
  todos2.sort((a, b2) => {
    var _a2, _b2;
    return ((_a2 = a.reg.seq) != null ? _a2 : 0) - ((_b2 = b2.reg.seq) != null ? _b2 : 0);
  });
  const lote = todos2.slice(0, limite);
  return {
    registros: lote.map(({ col, reg }) => ({
      colecao: col.nome,
      registro: podeLer(ctx, col, reg) ? reg : { id: reg.id, versao: reg.versao, seq: reg.seq, excluido: true }
    })),
    cursor: lote.length ? (_b = lote[lote.length - 1].reg.seq) != null ? _b : desde : desde,
    mais: todos2.length > limite
  };
}

// ../dominio/src/especies/importar.ts
var COLUNAS_ESPECIE = {
  nome_popular: { rotulo: "Nome popular", aceitos: ["nome popular", "nome polular", "nomes populares", "popular"], tipo: "texto" },
  familia: { rotulo: "Fam\xEDlia", aceitos: ["familia", "familia botanica"], tipo: "texto" },
  nome_cientifico: { rotulo: "Nome cient\xEDfico", aceitos: ["nome cientifico", "cientifico", "especie"], tipo: "texto" },
  autor: { rotulo: "Autor", aceitos: ["autor", "autoria"], tipo: "texto" },
  forma_vida: { rotulo: "Forma de vida", aceitos: ["forma de vida", "habito"], tipo: "texto" },
  folha: { rotulo: "Folha", aceitos: ["folha"], tipo: "texto" },
  disposicao: { rotulo: "Disposi\xE7\xE3o das folhas", aceitos: ["disposicao", "disposicao das folhas"], tipo: "texto" },
  latex: { rotulo: "L\xE1tex ou resina", aceitos: ["latex", "latex ou resina"], tipo: "texto" },
  espinhos: { rotulo: "Espinhos", aceitos: ["espinhos", "espinho"], tipo: "texto" },
  casca: { rotulo: "Casca", aceitos: ["casca"], tipo: "texto" },
  flor: { rotulo: "Flor", aceitos: ["flor", "flores"], tipo: "texto" },
  fruto: { rotulo: "Fruto", aceitos: ["fruto", "frutos"], tipo: "texto" },
  meses_flor: { rotulo: "Meses de flor", aceitos: ["meses de flor", "floracao", "meses flor"], tipo: "meses" },
  meses_fruto: { rotulo: "Meses de fruto", aceitos: ["meses de fruto", "frutificacao", "meses fruto"], tipo: "meses" },
  lorenzi_volume: { rotulo: "Lorenzi volume", aceitos: ["lorenzi volume", "lorenzi vol", "volume lorenzi"], tipo: "numero" },
  lorenzi_pagina: { rotulo: "Lorenzi p\xE1gina", aceitos: ["lorenzi pagina", "lorenzi pag", "pagina lorenzi"], tipo: "numero" },
  sementes_por_kg: { rotulo: "Sementes por kg", aceitos: ["sementes por kg", "sementes kg"], tipo: "numero" },
  dormencia: { rotulo: "Dorm\xEAncia", aceitos: ["dormencia"], tipo: "texto" },
  tratamento_pre_germinativo: { rotulo: "Tratamento pr\xE9-germinativo", aceitos: ["tratamento pre germinativo", "quebra de dormencia", "tratamento"], tipo: "texto" },
  dias_germinacao: { rotulo: "Dias para germinar", aceitos: ["dias para germinar", "dias germinacao", "tempo de germinacao"], tipo: "numero" },
  meses_ate_pronta: { rotulo: "Meses at\xE9 a muda ficar pronta", aceitos: ["meses ate a muda ficar pronta", "meses ate pronta", "tempo no viveiro"], tipo: "numero" },
  grupo_sucessional: { rotulo: "Grupo sucessional", aceitos: ["grupo sucessional", "grupo ecologico"], tipo: "texto" },
  origem: { rotulo: "Origem (nativa/ex\xF3tica)", aceitos: ["origem", "origem nativa exotica", "nativa ou exotica"], tipo: "texto" }
};
var CAMPOS_FICHA = Object.keys(COLUNAS_ESPECIE).filter((c) => !["nome_popular", "nome_cientifico", "familia"].includes(c));

// ../dominio/src/geo.ts
function coordenadaValida(lat, lon) {
  return typeof lat === "number" && typeof lon === "number" && lat > -35 && lat < 6 && lon > -75 && lon < -28;
}

// ../dominio/src/matrizes.ts
function parametro(parametros, chave, viveiroId) {
  var _a;
  const ativos7 = parametros.filter((p2) => p2.chave === chave && !p2.excluido);
  const doViveiro = viveiroId ? ativos7.find((p2) => p2.viveiro_id === viveiroId) : void 0;
  const geral = ativos7.find((p2) => !p2.viveiro_id);
  const p = doViveiro != null ? doViveiro : geral;
  return p && p.valor !== void 0 && p.valor !== null ? p.valor : (_a = PARAMETROS_PADRAO[chave]) == null ? void 0 : _a.valor;
}

// ../dominio/src/sementes.ts
var SINAL = { entrada: 1, semeadura: -1, teste: -1, descarte: -1, ajuste: 1, mudanca_endereco: 0, transferencia: -1 };
function saldoSementes(movimentos) {
  var _a, _b, _c;
  let g = 0;
  let unid = 0;
  let contado = false;
  for (const m of movimentos) {
    if (m.excluido) continue;
    const s = (_a = SINAL[m.tipo]) != null ? _a : 0;
    const qg = Number((_b = m.quantidade_g) != null ? _b : 0);
    const qu = Number((_c = m.quantidade_unid) != null ? _c : 0);
    g += m.tipo === "ajuste" ? qg : s * Math.abs(qg);
    unid += m.tipo === "ajuste" ? qu : s * Math.abs(qu);
    if (s > 0 && qu > 0) contado = true;
  }
  return { g: Math.max(0, Math.round(g * 100) / 100), unid: contado ? Math.max(0, Math.round(unid)) : 0 };
}
function bloqueioSaida(saldo, saida) {
  var _a, _b;
  if (((_a = saida.g) != null ? _a : 0) > saldo.g + 1e-9) return `S\xF3 h\xE1 ${saldo.g} g neste lote.`;
  if (saldo.unid > 0 && ((_b = saida.unid) != null ? _b : 0) > saldo.unid) return `S\xF3 h\xE1 ${saldo.unid} sementes neste lote.`;
  return null;
}
function emGramas(quantidade, unidade) {
  if (quantidade === null || quantidade === void 0) return null;
  if (unidade === "g") return quantidade;
  if (unidade === "kg") return quantidade * 1e3;
  return null;
}
function loteDaColeta(coleta) {
  var _a, _b;
  const g = coleta.material === "semente" ? emGramas(coleta.quantidade, coleta.unidade) : null;
  const unid = coleta.material === "semente" && coleta.unidade === "unidades" && Number(coleta.quantidade) > 0 ? Math.round(Number(coleta.quantidade)) : 0;
  const qtd = coleta.quantidade ? `${String(coleta.quantidade).replace(".", ",")} ${String((_a = coleta.unidade) != null ? _a : "")}`.trim() : "";
  return {
    data_formacao: String((_b = coleta.data) != null ? _b : "").slice(0, 10),
    peso_g: g,
    entrada_g: g != null ? g : 0,
    entrada_unid: unid,
    observacao: g !== null || unid ? "lote autom\xE1tico da coleta" : `lote autom\xE1tico da coleta${qtd ? ` (${coleta.material === "fruto" ? "frutos" : "material"}: ${qtd})` : ""}; pesar as sementes limpas e lan\xE7ar como ajuste`
  };
}

// ../dominio/src/viveiro.ts
function saldoMudas(movs) {
  var _a;
  let s = 0;
  for (const m of movs) {
    if (m.excluido || m._rejeitado) continue;
    const q = Number((_a = m.quantidade) != null ? _a : 0);
    if (m.tipo === "entrada") s += Math.abs(q);
    else if (m.tipo === "ajuste_inventario") s += q;
    else s -= Math.abs(q);
  }
  return s;
}
function disponivel(saldo, reservasAtivas) {
  return Math.max(0, saldo - reservasAtivas.reduce((s, r2) => {
    var _a;
    return s + Number((_a = r2.quantidade) != null ? _a : 0);
  }, 0));
}

// ../dominio/src/catalogo.ts
function dataDaFoto(f) {
  for (const k of ["tirada_em", "criado_no_aparelho_em", "created"]) if (typeof f[k] === "string" && f[k]) return String(f[k]);
  return "";
}
var ativos2 = (rs) => rs.filter((r2) => !r2.excluido);
function agrupar(rs, campo) {
  var _a;
  const m = /* @__PURE__ */ new Map();
  for (const r2 of rs) {
    const k = String(r2[campo]);
    ((_a = m.get(k)) != null ? _a : m.set(k, []).get(k)).push(r2);
  }
  return m;
}
function disponivelPorLote(d2) {
  var _a, _b;
  const movs = agrupar(ativos2(d2.movimentos), "lote_mudas_id");
  const res = agrupar(
    d2.reservas.filter((r2) => reservaAtiva(r2)),
    "lote_mudas_id"
  );
  const m = /* @__PURE__ */ new Map();
  for (const l of ativos2(d2.lotesMudas)) {
    if (l.fase_atual !== "pronta" || l.situacao === "encerrado") continue;
    m.set(l.id, disponivel(saldoMudas((_a = movs.get(l.id)) != null ? _a : []), (_b = res.get(l.id)) != null ? _b : []));
  }
  return m;
}
function montarCatalogo(d2) {
  var _a, _b, _c, _d, _e, _f, _g;
  const disp = disponivelPorLote(d2);
  const especies = new Map(ativos2(d2.especies).map((e) => [e.id, e]));
  const viveiros = new Map(ativos2(d2.viveiros).map((v) => [v.id, v]));
  const populares = agrupar(ativos2(d2.nomesPopulares), "especie_id");
  const fotos = agrupar(
    ativos2(d2.fotos).filter((f) => f.arquivo),
    "especie_id"
  );
  const itens = /* @__PURE__ */ new Map();
  for (const l of ativos2(d2.lotesMudas)) {
    const q = (_a = disp.get(l.id)) != null ? _a : 0;
    if (q <= 0) continue;
    const e = especies.get(String(l.especie_id));
    if (!e) continue;
    let item = itens.get(e.id);
    if (!item) {
      const ordemFoto = ["muda", "arvore", "flor", "fruto", "folha"];
      const fs = [...(_b = fotos.get(e.id)) != null ? _b : []].sort((a, b2) => ordemFoto.indexOf(String(a.parte)) - ordemFoto.indexOf(String(b2.parte)));
      item = {
        especie_id: e.id,
        nome_cientifico: String(e.nome_cientifico),
        familia: String((_c = e.familia) != null ? _c : ""),
        nomes_populares: ((_d = populares.get(e.id)) != null ? _d : []).map((n2) => String(n2.nome)),
        por_viveiro: [],
        total: 0,
        foto: fs[0] ? __spreadValues(__spreadValues({ id: fs[0].id, arquivo: String(fs[0].arquivo), miniatura: String((_e = fs[0].miniatura) != null ? _e : ""), parte: String(fs[0].parte) }, fs[0].colecao ? { colecao: String(fs[0].colecao) } : {}), dataDaFoto(fs[0]) ? { data: dataDaFoto(fs[0]) } : {}) : void 0
      };
      itens.set(e.id, item);
    }
    const vid = String(l.viveiro_id);
    let pv = item.por_viveiro.find((p) => p.viveiro_id === vid);
    if (!pv) {
      pv = { viveiro_id: vid, viveiro: String((_g = (_f = viveiros.get(vid)) == null ? void 0 : _f.nome) != null ? _g : ""), disponivel: 0 };
      item.por_viveiro.push(pv);
    }
    pv.disponivel += q;
    item.total += q;
  }
  return [...itens.values()].sort((a, b2) => {
    var _a2, _b2;
    return ((_a2 = a.nomes_populares[0]) != null ? _a2 : a.nome_cientifico).localeCompare((_b2 = b2.nomes_populares[0]) != null ? _b2 : b2.nome_cientifico, "pt-BR");
  });
}
function montarRastreio(lote, d2) {
  var _a, _b, _c, _d, _e;
  const viveiro = d2.viveiros.find((v) => v.id === lote.viveiro_id);
  const r2 = {
    lote_mudas: __spreadValues({ codigo: String(lote.codigo), viveiro: String((_a = viveiro == null ? void 0 : viveiro.nome) != null ? _a : ""), data_semeadura: String((_b = lote.data_semeadura) != null ? _b : ""), fase: String((_c = lote.fase_atual) != null ? _c : "") }, lote.origem === "estoque_inicial" ? { estoque_inicial: true } : {})
  };
  const ls = d2.lotesSementes.find((l) => l.id === lote.lote_sementes_id && !l.excluido);
  if (!ls) return r2;
  const coletaIds = new Set(ativos2(d2.ligacoes).filter((l) => l.lote_sementes_id === ls.id).map((l) => String(l.coleta_id)));
  const doLote = ativos2(d2.coletas).filter((c) => coletaIds.has(c.id));
  const matrizIds = new Set(doLote.filter((c) => c.matriz_id).map((c) => String(c.matriz_id)));
  const semMatriz = doLote.filter((c) => !c.matriz_id).length;
  const nomesMun = new Map(d2.municipios.map((m) => [m.id, String(m.nome)]));
  const municipios = /* @__PURE__ */ new Set();
  for (const m of d2.matrizes) if (matrizIds.has(m.id) && m.municipio_id) municipios.add((_d = nomesMun.get(String(m.municipio_id))) != null ? _d : "");
  municipios.delete("");
  r2.lote_sementes = __spreadValues(__spreadValues({
    codigo: String(ls.codigo),
    data_formacao: String((_e = ls.data_formacao) != null ? _e : ""),
    matrizes: matrizIds.size,
    municipios: [...municipios].sort()
  }, semMatriz ? { arvores_sem_matriz: semMatriz } : {}), ls.origem === "estoque_inicial" ? { estoque_inicial: true } : {});
  return r2;
}
var CAMPOS_FICHA_PUBLICA = [
  "nome_cientifico",
  "autor",
  "familia",
  "origem",
  "forma_vida",
  "folha",
  "disposicao",
  "latex",
  "espinhos",
  "casca",
  "flor",
  "fruto",
  "meses_flor",
  "meses_fruto",
  "grupo_sucessional",
  "lorenzi_volume",
  "lorenzi_pagina"
];
function fichaPublica(e) {
  const f = { id: e.id };
  for (const c of CAMPOS_FICHA_PUBLICA) if (e[c] !== void 0 && e[c] !== null && e[c] !== "" && e[c] !== 0) f[c] = e[c];
  return f;
}
var REGRAS_CATALOGO = 3;
function resumoCatalogo(d2) {
  var _a, _b, _c, _d, _e;
  const movs = agrupar(ativos2(d2.movimentos), "lote_mudas_id");
  const disp = disponivelPorLote(d2);
  const especies = new Map(ativos2(d2.especies).map((e) => [e.id, e]));
  const r2 = { lotes: 0, no_catalogo: 0, em_formacao: 0, reservadas: 0, sem_entrada: 0, esgotado: 0, sem_especie: 0, fora: [], lotes_servidor: [] };
  for (const l of ativos2(d2.lotesMudas)) {
    if (l.situacao === "encerrado") continue;
    r2.lotes++;
    const doLote = (_a = movs.get(l.id)) != null ? _a : [];
    let s;
    if (!especies.has(String(l.especie_id))) s = "sem_especie";
    else if (!doLote.length) s = "sem_entrada";
    else if (saldoMudas(doLote) <= 0) s = "esgotado";
    else if (l.fase_atual !== "pronta") s = "em_formacao";
    else if (((_b = disp.get(l.id)) != null ? _b : 0) <= 0) s = "reservadas";
    else s = "no_catalogo";
    r2[s]++;
    if (s !== "no_catalogo") r2.fora.push({ codigo: String((_c = l.codigo) != null ? _c : ""), situacao: s });
    r2.lotes_servidor.push({ codigo: String((_d = l.codigo) != null ? _d : ""), situacao: s, especie_id: String((_e = l.especie_id) != null ? _e : "") });
  }
  return r2;
}

// ../dominio/src/posplantio.ts
var ativos3 = (rs) => rs.filter((r2) => !r2.excluido);
function taxaSobrevivencia(plantadas, vivas) {
  if (!plantadas) return null;
  return Math.round(vivas / plantadas * 1e3) / 10;
}
function sobrevivenciaDoPlantio(plantioItens, monitoramentos, monitoramentoItens) {
  var _a, _b, _c;
  const plantadasPor = /* @__PURE__ */ new Map();
  for (const i of ativos3(plantioItens)) plantadasPor.set(String(i.especie_id), ((_a = plantadasPor.get(String(i.especie_id))) != null ? _a : 0) + Number((_b = i.quantidade) != null ? _b : 0));
  const plantadas = [...plantadasPor.values()].reduce((s, q) => s + q, 0);
  const ultimo = ativos3(monitoramentos).sort((a, b2) => String(b2.data).localeCompare(String(a.data)) || Number(b2.tipo === "vistoria") - Number(a.tipo === "vistoria"))[0];
  if (!ultimo) {
    return { monitoramento_id: null, data: null, tipo: null, plantadas, vivas: plantadas, taxa: null, por_especie: [...plantadasPor].map(([especie_id, p]) => ({ especie_id, plantadas: p, vivas: p, taxa: null })) };
  }
  const vivasPor = /* @__PURE__ */ new Map();
  for (const i of ativos3(monitoramentoItens).filter((i2) => i2.monitoramento_id === ultimo.id)) vivasPor.set(String(i.especie_id), Number((_c = i.vivas) != null ? _c : 0));
  const por_especie = [...plantadasPor].map(([especie_id, p]) => {
    var _a2;
    const v = (_a2 = vivasPor.get(especie_id)) != null ? _a2 : 0;
    return { especie_id, plantadas: p, vivas: v, taxa: taxaSobrevivencia(p, v) };
  });
  const vivas = por_especie.reduce((s, e) => s + e.vivas, 0);
  return { monitoramento_id: ultimo.id, data: String(ultimo.data), tipo: String(ultimo.tipo), plantadas, vivas, taxa: taxaSobrevivencia(plantadas, vivas), por_especie };
}
function pontoDoPlantio(geometria) {
  const g = geometria;
  if (!g || g.type !== "Point" || !Array.isArray(g.coordinates)) return null;
  const [lon, lat] = g.coordinates;
  return coordenadaValida(lat, lon) ? { lat, lon } : null;
}

// ../dominio/src/relatorios.ts
var ativos4 = (rs) => rs.filter((r2) => !r2.excluido);
var dia2 = (v) => String(v != null ? v : "").slice(0, 10);
function doacoesDoPrograma(historico, programaId) {
  const ids = new Set(ativos4(historico).filter((h) => h.programa_id === programaId).map((h) => String(h.doacao_id)));
  return new Set([...ids].filter((d2) => marcadaNoPrograma(historico, d2, programaId)));
}
var generalizar = (v) => Math.round(v * 100) / 100;
function montarTransparencia(d2, programaId = "plantandoagua01") {
  var _a, _b, _c;
  const retiradas = ativos4(d2.doacoes).filter((x) => x.situacao === "retirada");
  const ids = new Set(retiradas.map((x) => x.id));
  const itens = ativos4(d2.doacaoItens).filter((i) => ids.has(String(i.doacao_id)));
  const ficticias = new Set(ativos4(d2.especies).filter((e) => e.ficticia).map((e) => e.id));
  const nomes = new Map(ativos4(d2.especies).map((e) => [e.id, String(e.nome_cientifico)]));
  const vistos = /* @__PURE__ */ new Set();
  for (const n2 of ativos4(d2.nomesPopulares)) if (!vistos.has(String(n2.especie_id))) {
    vistos.add(String(n2.especie_id));
    nomes.set(String(n2.especie_id), String(n2.nome));
  }
  const porEspecie = /* @__PURE__ */ new Map();
  for (const i of itens) if (!ficticias.has(String(i.especie_id))) porEspecie.set(String(i.especie_id), ((_a = porEspecie.get(String(i.especie_id))) != null ? _a : 0) + Number((_b = i.qtd_entregue) != null ? _b : 0));
  const programa = doacoesDoPrograma(d2.historicoProgramas, programaId);
  const ano = (r2) => {
    var _a2, _b2;
    return dia2((_b2 = (_a2 = r2.data) != null ? _a2 : r2.criado_no_aparelho_em) != null ? _b2 : r2.created).slice(0, 4) || "sem data";
  };
  const porAno = /* @__PURE__ */ new Map();
  for (const x of retiradas) {
    const q = itens.filter((i) => i.doacao_id === x.id).reduce((s, i) => {
      var _a2;
      return s + Number((_a2 = i.qtd_entregue) != null ? _a2 : 0);
    }, 0);
    porAno.set(ano(x), ((_c = porAno.get(ano(x))) != null ? _c : 0) + q);
  }
  let plantadasComAcomp = 0;
  let vivas = 0;
  const pontos = [];
  for (const p of ativos4(d2.plantios)) {
    const s = sobrevivenciaDoPlantio(
      d2.plantioItens.filter((i) => i.plantio_id === p.id),
      d2.monitoramentos.filter((m) => m.plantio_id === p.id),
      d2.monitoramentoItens
    );
    if (s.taxa !== null) {
      plantadasComAcomp += s.plantadas;
      vivas += s.vivas;
    }
    const pt = pontoDoPlantio(p.geometria);
    if (pt) pontos.push({ lat: generalizar(pt.lat), lon: generalizar(pt.lon), mudas: s.plantadas, ano: ano(p) });
  }
  const mudasDoadas = itens.reduce((s, i) => {
    var _a2;
    return s + Number((_a2 = i.qtd_entregue) != null ? _a2 : 0);
  }, 0);
  return {
    mudas_doadas: mudasDoadas,
    mudas_plantadas: ativos4(d2.plantioItens).reduce((s, i) => {
      var _a2;
      return s + Number((_a2 = i.quantidade) != null ? _a2 : 0);
    }, 0),
    sobrevivencia: taxaSobrevivencia(plantadasComAcomp, vivas),
    doacoes: retiradas.length,
    plantando_agua: {
      doacoes: retiradas.filter((x) => programa.has(x.id)).length,
      mudas_doadas: itens.filter((i) => programa.has(String(i.doacao_id))).reduce((s, i) => {
        var _a2;
        return s + Number((_a2 = i.qtd_entregue) != null ? _a2 : 0);
      }, 0)
    },
    especies_mais_distribuidas: [...porEspecie].sort((a, b2) => b2[1] - a[1]).slice(0, 10).map(([e, mudas]) => {
      var _a2;
      return { especie: (_a2 = nomes.get(e)) != null ? _a2 : "", mudas };
    }),
    plantios: pontos,
    por_ano: [...porAno].sort((a, b2) => a[0].localeCompare(b2[0])).map(([a, m]) => ({ ano: a, mudas_doadas: m }))
  };
}

// ../dominio/src/municipios.ts
var UF_CODIGO = {
  RO: "11",
  AC: "12",
  AM: "13",
  RR: "14",
  PA: "15",
  AP: "16",
  TO: "17",
  MA: "21",
  PI: "22",
  CE: "23",
  RN: "24",
  PB: "25",
  PE: "26",
  AL: "27",
  SE: "28",
  BA: "29",
  MG: "31",
  ES: "32",
  RJ: "33",
  SP: "35",
  PR: "41",
  SC: "42",
  RS: "43",
  MS: "50",
  MT: "51",
  GO: "52",
  DF: "53"
};
var UF_POR_CODIGO = Object.fromEntries(Object.entries(UF_CODIGO).map(([uf, c]) => [c, uf]));

// ../dominio/src/estoque-inicial.ts
function lotesParaLiberar(lotes, hoje) {
  const dia4 = hoje.slice(0, 10);
  return lotes.filter((l) => !l.excluido && l.situacao !== "encerrado" && l.fase_atual !== "pronta" && typeof l.pronta_em === "string" && l.pronta_em !== "" && l.pronta_em.slice(0, 10) <= dia4);
}

// ../dominio/src/lixeira.ts
var COLECOES_LIXEIRA = [
  { nome: "matriz", rotulo: "\xC1rvores" },
  { nome: "coleta", rotulo: "Coletas" },
  { nome: "lote_sementes", rotulo: "Lotes de sementes" },
  { nome: "lote_mudas", rotulo: "Lotes de mudas" },
  { nome: "doacao", rotulo: "Pedidos de mudas" },
  { nome: "plantio", rotulo: "Plantios" },
  { nome: "monitoramento", rotulo: "Acompanhamentos" },
  { nome: "especie", rotulo: "Esp\xE9cies" },
  { nome: "pessoa", rotulo: "Pessoas (solicitantes, propriet\xE1rios)" },
  { nome: "viveiro", rotulo: "Viveiros" }
];
function referenciasPara(nomeColecao) {
  const out = [];
  for (const c of COLECOES) for (const f of c.campos) if (f.tipo === "ref" && f.ref === nomeColecao) out.push({ colecao: c, campo: f.nome });
  if (nomeColecao === "viveiro") {
    for (const c of COLECOES) if (c.porViveiro && !out.some((x) => x.colecao === c && x.campo === "viveiro_id")) out.push({ colecao: c, campo: "viveiro_id" });
  }
  return out;
}
function rotuloRegistro(colecao2, r2) {
  var _a, _b, _c, _d, _e;
  const dia4 = (v) => String(v != null ? v : "").slice(0, 10).split("-").reverse().join("/");
  switch (colecao2) {
    case "especie":
      return String((_a = r2.nome_cientifico) != null ? _a : r2.id);
    case "pessoa":
    case "viveiro":
      return String((_b = r2.nome) != null ? _b : r2.id);
    case "retirada":
      return `Retirada de ${dia4((_c = r2.data) != null ? _c : r2.criado_no_aparelho_em)}`;
    case "coleta":
    case "fenologia":
    case "plantio":
    case "monitoramento":
      return `${colecao2 === "monitoramento" ? "Acompanhamento" : colecao2 === "plantio" ? "Plantio" : colecao2 === "fenologia" ? "Flor e fruto" : "Coleta"} de ${dia4((_d = r2.data) != null ? _d : r2.criado_no_aparelho_em)}`;
    default:
      return String((_e = r2.codigo) != null ? _e : r2.id);
  }
}
var APAGA_JUNTO = {
  matriz: ["fenologia"],
  lote_sementes: ["lote_sementes_coleta", "movimento_sementes"],
  lote_mudas: ["movimento_estoque_mudas", "evento_lote_mudas", "inventario_item", "reserva"],
  doacao: ["doacao_item", "doacao_programa", "doacao_programa_historico", "retirada"],
  doacao_item: ["reserva", "doacao_item_lote"],
  plantio: ["plantio_item", "monitoramento"],
  monitoramento: ["monitoramento_item"],
  especie: ["nome_popular", "sinonimo", "especie_ocorrencia", "especie_municipio", "especie_opcao", "especie_foto", "especie_confusao"],
  pessoa: ["dados_pessoais"]
};
var SEMPRE_BLOQUEIA = {
  reserva: (r2) => r2.situacao === "ativa"
};
function dependentesAtivos(nomeColecao, id, registrosDe) {
  var _a, _b;
  const contagem = /* @__PURE__ */ new Map();
  const junto = new Set((_a = APAGA_JUNTO[nomeColecao]) != null ? _a : []);
  for (const { colecao: colecao2, campo } of referenciasPara(nomeColecao)) {
    const sempre = SEMPRE_BLOQUEIA[colecao2.nome];
    if (junto.has(colecao2.nome) && !sempre) continue;
    const ativos7 = registrosDe(colecao2.nome, campo, id).filter((r2) => !r2.excluido && (!sempre || sempre(r2)));
    if (ativos7.length) contagem.set(colecao2.nome, [...(_b = contagem.get(colecao2.nome)) != null ? _b : [], ...ativos7]);
  }
  return [...contagem].map(([colecao2, regs]) => ({ colecao: colecao2, quantidade: regs.length, exemplos: regs.slice(0, 3).map((r2) => rotuloRegistro(colecao2, r2)) }));
}
function mensagemDependentes(d2) {
  const nome = (c) => c.replace(/_/g, " ").replace("lote mudas", "lote de mudas").replace("lote sementes", "lote de sementes").replace("inventario item", "item de invent\xE1rio").replace("doacao item lote", "entrega de mudas").replace("doacao item", "item de pedido").replace("doacao", "pedido");
  const exemplos = (x) => {
    var _a;
    return ((_a = x.exemplos) == null ? void 0 : _a.length) && x.exemplos.some((e) => e && !/^[a-z0-9]{15}$/.test(e)) ? `: ${x.exemplos.join(", ")}${x.quantidade > x.exemplos.length ? "\u2026" : ""}` : "";
  };
  return `Ainda h\xE1 registros ligados a este: ${d2.map((x) => `${x.quantidade} em ${nome(x.colecao)}${exemplos(x)}`).join("; ")}. Exclua ou corrija esses antes.`;
}

// ../dominio/src/transferencia.ts
var ativos5 = (rs) => rs.filter((r2) => !r2.excluido);
function estoqueDosViveiros(d2) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t, _u;
  const porLote = (movs, campo) => {
    var _a2;
    const m = /* @__PURE__ */ new Map();
    for (const x of ativos5(movs)) m.set(String(x[campo]), [...(_a2 = m.get(String(x[campo]))) != null ? _a2 : [], x]);
    return m;
  };
  const movS = porLote(d2.movimentosSementes, "lote_sementes_id");
  const coletas = new Map(ativos5((_a = d2.coletas) != null ? _a : []).map((c) => [c.id, c]));
  const ligacoes = porLote((_b = d2.lotesSementesColeta) != null ? _b : [], "lote_sementes_id");
  const sementes = [];
  for (const l of ativos5(d2.lotesSementes)) {
    if (["esgotado", "descartado"].includes(String(l.situacao))) continue;
    const movs = (_c = movS.get(l.id)) != null ? _c : [];
    const s = saldoSementes(movs);
    const nuncaPesado = movs.every((m) => {
      var _a2, _b2;
      return !Number((_a2 = m.quantidade_g) != null ? _a2 : 0) && !Number((_b2 = m.quantidade_unid) != null ? _b2 : 0);
    }) && !Number((_d = l.peso_g) != null ? _d : 0);
    if (s.g <= 0 && s.unid <= 0 && !nuncaPesado) continue;
    const aPesar = s.g <= 0 && s.unid <= 0;
    const ligs = (_e = ligacoes.get(l.id)) != null ? _e : [];
    const col = ligs.map((x) => coletas.get(String(x.coleta_id))).find(Boolean);
    const medida = medidaDoLote(l, col);
    let quantidade = 0;
    if (aPesar) {
      const cadastrado = Number((_f = l.material_qtd) != null ? _f : 0) || ligs.reduce((t2, x) => {
        var _a2, _b2, _c2;
        return t2 + Number((_c2 = (_b2 = x.quantidade) != null ? _b2 : (_a2 = coletas.get(String(x.coleta_id))) == null ? void 0 : _a2.quantidade) != null ? _c2 : 0);
      }, 0);
      const saiu = movs.filter((m) => m.tipo === "transferencia").reduce((t2, m) => {
        var _a2;
        return t2 + Number((_a2 = m.quantidade_material) != null ? _a2 : 0);
      }, 0);
      quantidade = Math.max(0, Math.round((cadastrado - saiu) * 1e3) / 1e3);
      if (cadastrado > 0 && quantidade <= 0) continue;
    }
    const unidade = aPesar ? medida.unidade : medidaDoSaldo(medida, s);
    if (!aPesar) quantidade = unidade === "kg" ? s.g / 1e3 : unidade === "g" ? s.g : s.unid;
    const nota = aPesar ? medida.conhecida ? descreverMaterial(medida.material, medida.unidade, quantidade) : (_i = (_h = String((_g = l.observacao_origem) != null ? _g : "").match(/\(([^)]*)\)/)) == null ? void 0 : _h[1]) != null ? _i : "" : "";
    sementes.push(__spreadProps(__spreadValues({
      lote_id: l.id,
      codigo: String((_j = l.codigo) != null ? _j : ""),
      viveiro_id: String((_k = l.viveiro_id) != null ? _k : ""),
      especie_id: String((_l = l.especie_id) != null ? _l : ""),
      g: s.g,
      unid: s.unid,
      mudas: 0,
      disponiveis: 0,
      fase: "",
      validade: String((_m = l.validade) != null ? _m : "").slice(0, 10)
    }, aPesar ? { a_pesar: true, nota } : {}), {
      material: aPesar ? medida.material : "semente",
      unidade,
      quantidade
    }));
  }
  const movM = porLote(d2.movimentosMudas, "lote_mudas_id");
  const reservado = /* @__PURE__ */ new Map();
  for (const r2 of d2.reservas) if (reservaAtiva(r2)) reservado.set(String(r2.lote_mudas_id), ((_n = reservado.get(String(r2.lote_mudas_id))) != null ? _n : 0) + Number((_o = r2.quantidade) != null ? _o : 0));
  const mudas = [];
  for (const l of ativos5(d2.lotesMudas)) {
    if (l.situacao === "encerrado") continue;
    const saldo = saldoMudas((_p = movM.get(l.id)) != null ? _p : []);
    if (saldo <= 0) continue;
    mudas.push({
      lote_id: l.id,
      codigo: String((_q = l.codigo) != null ? _q : ""),
      viveiro_id: String((_r = l.viveiro_id) != null ? _r : ""),
      especie_id: String((_s = l.especie_id) != null ? _s : ""),
      g: 0,
      unid: 0,
      mudas: saldo,
      disponiveis: Math.max(0, saldo - ((_t = reservado.get(l.id)) != null ? _t : 0)),
      fase: String((_u = l.fase_atual) != null ? _u : ""),
      validade: ""
    });
  }
  return { sementes, mudas };
}
function medidaDoLote(lote, coleta) {
  var _a, _b, _c, _d;
  const unidade = String((_b = (_a = lote.material_unidade) != null ? _a : coleta == null ? void 0 : coleta.unidade) != null ? _b : "");
  const material = String((_d = (_c = lote.material) != null ? _c : coleta == null ? void 0 : coleta.material) != null ? _d : "semente");
  const conhecida = ["g", "kg", "litros", "frutos", "unidades"].includes(unidade);
  return { material: material === "fruto" ? "fruto" : "semente", unidade: conhecida ? unidade : "g", conhecida };
}
function medidaDoSaldo(m, s) {
  if (m.material === "semente" && m.unidade === "unidades" && s.unid > 0) return "unidades";
  if (s.g > 0) return m.material === "semente" && m.unidade === "kg" ? "kg" : "g";
  return "unidades";
}
function descreverMaterial(material, unidade, quantidade, exato = false) {
  if (unidade === "g" && quantidade >= 1e3 && !exato) return descreverMaterial(material, "kg", quantidade / 1e3);
  const n2 = numBR(quantidade, 3);
  const de = material === "fruto" ? "frutos" : "sementes";
  if (unidade === "frutos" || unidade === "unidades" && material === "fruto") return `${n2} frutos`;
  if (unidade === "unidades") return `${n2} sementes`;
  if (unidade === "litros") return `${n2} ${quantidade === 1 ? "litro" : "litros"} de ${de}`;
  return `${n2} ${unidade} de ${de}`;
}
function perguntaQuantidade(material, unidade) {
  if (unidade === "frutos" || unidade === "unidades" && material === "fruto") return "Quantos frutos";
  if (unidade === "unidades") return "Quantas sementes";
  if (unidade === "litros") return "Quantos litros";
  if (unidade === "kg") return "Quantos kg";
  return "Quantos gramas";
}
var medidaInteira = (unidade) => unidade === "frutos" || unidade === "unidades";
function podeSair(lote, tipo) {
  return tipo === "sementes" ? { g: lote.g, unid: lote.unid, mudas: 0 } : { g: 0, unid: 0, mudas: lote.disponiveis };
}
function bloqueioQuantidade(tipo, q, limite) {
  var _a, _b, _c;
  const g = Number((_a = q.g) != null ? _a : 0);
  const unid = Number((_b = q.unid) != null ? _b : 0);
  const mudas = Number((_c = q.mudas) != null ? _c : 0);
  if ([g, unid, mudas].some((x) => !Number.isFinite(x) || x < 0)) return "Quantidade inv\xE1lida.";
  if (tipo === "sementes") {
    if (g <= 0 && unid <= 0) return "Diga quantas gramas (ou quantas sementes) v\xE3o.";
    if (!Number.isInteger(unid)) return "O n\xFAmero de sementes \xE9 inteiro.";
    if (limite && g > limite.g + 1e-9) return `O lote tem ${numBR(limite.g)} g.`;
    if (limite && limite.unid > 0 && unid > limite.unid) return `O lote tem ${numBR(limite.unid)} sementes.`;
    return null;
  }
  if (mudas <= 0 || !Number.isInteger(mudas)) return "Diga quantas mudas v\xE3o (n\xFAmero inteiro).";
  if (limite && mudas > limite.mudas)
    return limite.mudas > 0 ? `Podem sair ${numBR(limite.mudas)} mudas deste lote (as outras est\xE3o reservadas para pedidos).` : "As mudas deste lote est\xE3o reservadas para pedidos.";
  return null;
}
function bloqueioMaterial(lote, quantidade) {
  var _a, _b, _c, _d;
  const unidade = (_a = lote.unidade) != null ? _a : "g";
  const tem = Number((_b = lote.quantidade) != null ? _b : 0);
  if (!Number.isFinite(quantidade) || quantidade <= 0) return `Diga ${perguntaQuantidade((_c = lote.material) != null ? _c : "semente", unidade).toLowerCase()} v\xE3o.`;
  if (medidaInteira(unidade) && !Number.isInteger(quantidade)) return "Use um n\xFAmero inteiro.";
  if (tem <= 0) return "Falta pesar ou contar as sementes deste lote.";
  if (quantidade > tem + 1e-9) return `O lote tem ${descreverMaterial((_d = lote.material) != null ? _d : "semente", unidade, tem, true)}.`;
  return null;
}
function quantidadesDoEnvio(lote, quantidade) {
  if (lote.a_pesar) return { quantidade_g: 0, quantidade_unid: 0, quantidade_material: quantidade };
  if (lote.unidade === "kg") return { quantidade_g: Math.round(quantidade * 1e3 * 1e3) / 1e3, quantidade_unid: 0, quantidade_material: 0 };
  if (lote.unidade === "g") return { quantidade_g: quantidade, quantidade_unid: 0, quantidade_material: 0 };
  return { quantidade_g: 0, quantidade_unid: quantidade, quantidade_material: 0 };
}
function numBR(n2, casas = 2) {
  const neg = n2 < 0;
  const [int, dec] = String(Math.round(Math.abs(n2) * 10 ** casas) / 10 ** casas).split(".");
  const milhar = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${neg ? "-" : ""}${milhar}${dec ? `,${dec}` : ""}`;
}
var fmtG = (g) => g >= 1e3 ? `${numBR(g / 1e3)} kg` : `${numBR(g)} g`;
function descreverQuantidade(t2) {
  var _a, _b, _c, _d, _e;
  if (t2.tipo === "mudas") return `${numBR(Number((_a = t2.quantidade_mudas) != null ? _a : 0))} mudas`;
  if (t2.unidade && Number((_b = t2.quantidade) != null ? _b : 0) > 0) return descreverMaterial(String((_c = t2.material) != null ? _c : "semente"), String(t2.unidade), Number(t2.quantidade));
  const partes = [Number((_d = t2.quantidade_g) != null ? _d : 0) > 0 ? fmtG(Number(t2.quantidade_g)) : "", Number((_e = t2.quantidade_unid) != null ? _e : 0) > 0 ? `${numBR(Number(t2.quantidade_unid))} sementes` : ""].filter(Boolean);
  return partes.join(" e ") || "\u2014";
}

// ../dominio/src/notificacoes.ts
var EM_ANALISE = ["enviada", "em_analise"];
var APROVADA = ["aprovada", "aprovada_parcial"];
var dia3 = (v) => String(v != null ? v : "").slice(0, 10).split("-").reverse().join("/");
var mudou2 = (antes, depois, campo) => (antes ? antes[campo] : void 0) !== depois[campo];
function notificacaoPara(colecao2, antes, depois, ctx) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t, _u;
  if (depois.excluido && colecao2 !== "matriz") return null;
  if (depois.atualizado_por === ctx.id || !antes && depois.criado_por === ctx.id) return null;
  const id = String((_a = depois.id) != null ? _a : "");
  const codigo = String((_b = depois.codigo) != null ? _b : "");
  if (colecao2 === "doacao") {
    const meu = depois.solicitante_usuario_id === ctx.id;
    const rota = `/doacao/${id}`;
    if (meu && (antes == null ? void 0 : antes.situacao) === "expirada") {
      if (APROVADA.includes(String(depois.situacao))) return { titulo: "Seu pedido voltou a valer", texto: `Pedido ${codigo}: as mudas est\xE3o reservadas de novo, sem prazo. Espere o contato do viveiro para combinar o dia da retirada.`, rota, tipo: "bom" };
      if (EM_ANALISE.includes(String(depois.situacao))) return { titulo: "Seu pedido voltou para an\xE1lise", texto: `Pedido ${codigo}: o viveiro vai analisar de novo.`, rota, tipo: "bom" };
    }
    if (EM_ANALISE.includes(String(depois.situacao)) && (!antes || !EM_ANALISE.includes(String(antes.situacao))) && !meu && temPermissao(ctx, "aprovar_doacao", depois.viveiro_id)) {
      return { titulo: "Novo pedido de mudas", texto: `O pedido ${codigo} est\xE1 aguardando an\xE1lise.`, rota, tipo: "atencao" };
    }
    if (mudou2(antes, depois, "situacao") && APROVADA.includes(String(depois.situacao))) {
      if (meu) return { titulo: "Seu pedido de mudas foi aprovado!", texto: `Pedido ${codigo}: espere o contato do viveiro para combinar o dia da retirada. N\xE3o v\xE1 ao viveiro antes disso.`, rota, tipo: "bom" };
      if (temPermissao(ctx, "retirada", depois.viveiro_id)) return { titulo: "Pedido aprovado", texto: `O pedido ${codigo} foi aprovado: combine a retirada com quem pediu.`, rota, tipo: "bom" };
    }
    if (meu && mudou2(antes, depois, "situacao") && depois.situacao === "negada") {
      return { titulo: "Seu pedido de mudas n\xE3o foi aprovado", texto: `Pedido ${codigo}. Veja o motivo no pedido.`, rota, tipo: "atencao" };
    }
    if (meu && depois.retirada_combinada && mudou2(antes, depois, "retirada_combinada")) {
      return { titulo: "Retirada combinada", texto: `Busque as mudas do pedido ${codigo} em ${dia3(depois.retirada_combinada)}.`, rota, tipo: "bom" };
    }
    if (antes && mudou2(antes, depois, "situacao")) {
      if (meu && depois.situacao === "retirada") return { titulo: "Mudas entregues", texto: `Pedido ${codigo}: depois de plantar as mudas em APP, registre o plantio com fotos em P\xF3s-plantio (pedidos do Plantando \xC1gua n\xE3o precisam).`, rota, tipo: "bom" };
      if (depois.situacao === "cancelada") {
        if (meu) return { titulo: "Pedido cancelado", texto: `O pedido ${codigo} foi cancelado pelo viveiro. Veja o motivo no pedido.`, rota, tipo: "atencao" };
        if (temPermissao(ctx, "aprovar_doacao", depois.viveiro_id)) return { titulo: "Pedido cancelado", texto: `Quem pediu cancelou o pedido ${codigo}.${APROVADA.includes(String(antes.situacao)) || antes.situacao === "aguardando_retirada" ? " As mudas reservadas voltaram para o cat\xE1logo." : ""}`, rota, tipo: "atencao" };
      }
    }
    return null;
  }
  if (colecao2 === "almox_pedido") {
    const meu = depois.solicitante_usuario_id === ctx.id;
    const rota = `/almoxarifado/pedidos/${id}`;
    const sit = String((_c = depois.situacao) != null ? _c : "");
    const novo = !antes || mudou2(antes, depois, "situacao");
    if (!novo) return null;
    if (sit === "enviado" && !meu && temPermissao(ctx, "almox_aprovar")) return { titulo: "Novo pedido ao almoxarifado", texto: `${String((_d = depois.solicitante_nome) != null ? _d : "Algu\xE9m")} pediu material (${codigo}) para ${String((_e = depois.destino) != null ? _e : "")}. Aprove ou recuse.`, rota, tipo: "atencao" };
    if (sit === "aprovado" || sit === "aprovado_parcial") {
      if (meu) return { titulo: "Seu pedido ao almoxarifado foi aprovado", texto: `Pedido ${codigo}${sit === "aprovado_parcial" ? " (aprovado em parte)" : ""}: o almoxarifado vai separar o material.`, rota, tipo: "bom" };
      if (ctx.almox === "almoxarife") return { titulo: "Pedido aprovado: separe o material", texto: `Pedido ${codigo} de ${String((_f = depois.solicitante_nome) != null ? _f : "")}, para ${String((_g = depois.destino) != null ? _g : "")}.`, rota, tipo: "bom" };
    }
    if (meu && sit === "recusado") return { titulo: "Seu pedido ao almoxarifado foi recusado", texto: `Pedido ${codigo}. Veja o motivo no pedido.`, rota, tipo: "atencao" };
    if (meu && sit === "entregue") return { titulo: "Material entregue", texto: `O pedido ${codigo} foi entregue.`, rota, tipo: "bom" };
    if (!meu && sit === "cancelado" && (temPermissao(ctx, "almox_aprovar") || ctx.almox === "almoxarife")) return { titulo: "Pedido ao almoxarifado cancelado", texto: `${String((_h = depois.solicitante_nome) != null ? _h : "Quem pediu")} cancelou o pedido ${codigo}.`, rota, tipo: "atencao" };
    return null;
  }
  if (colecao2 === "almox_compra") {
    if (antes && !mudou2(antes, depois, "situacao")) return null;
    const meu = depois.solicitante_usuario_id === ctx.id;
    const rota = `/almoxarifado/compras/${id}`;
    const nome = String((_i = depois.nome) != null ? _i : "item");
    const sit = String((_j = depois.situacao) != null ? _j : "");
    if (sit === "enviado" && !meu && ctx.gestorGeral) return { titulo: "Pedido de compra", texto: `${String((_k = depois.solicitante_nome) != null ? _k : "Algu\xE9m")} pediu: ${nome}.`, rota, tipo: "atencao" };
    if (sit === "aprovado" && meu) return { titulo: "Compra aprovada", texto: `${nome} entrou na lista de compras.`, rota, tipo: "bom" };
    if (sit === "recusado" && meu) return { titulo: "Compra recusada", texto: `${nome}. ${String((_l = depois.motivo) != null ? _l : "")}`.trim(), rota, tipo: "atencao" };
    if (sit === "comprado" && meu) return { titulo: "O item chegou", texto: `${nome} j\xE1 est\xE1 no almoxarifado.`, rota, tipo: "bom" };
    return null;
  }
  if (colecao2 === "almox_emprestimo") {
    const meu = depois.comodatario_usuario_id === ctx.id;
    const rota = `/almoxarifado/emprestimos/${id}`;
    const bens = bensDoEmprestimo(depois);
    const nomes = bens.filter((b2) => !b2.devolvido_em).map((b2) => b2.nome).join(", ") || bens.map((b2) => b2.nome).join(", ");
    const prazo = diaBR(depois.devolver_ate);
    if (!antes) return meu ? { titulo: "Bem emprestado a voc\xEA", texto: `${nomes}. Devolva at\xE9 ${prazo}.`, rota, tipo: "bom" } : null;
    if (mudou2(antes, depois, "atraso_de") && depois.atraso_de) {
      if (meu) return { titulo: "Prazo vencido", texto: `Devolva ${nomes} ao almoxarifado. Era at\xE9 ${prazo}.`, rota, tipo: "atencao" };
      if (temPermissao(ctx, "almox_patrimonio")) return { titulo: "Devolu\xE7\xE3o atrasada", texto: `${String((_m = depois.comodatario_nome) != null ? _m : "")} n\xE3o devolveu ${nomes}.`, rota, tipo: "atencao" };
      return null;
    }
    if (!meu) return null;
    if (mudou2(antes, depois, "devolver_ate")) return { titulo: "Prazo novo", texto: `${nomes}: devolva at\xE9 ${prazo}.`, rota, tipo: "bom" };
    if (mudou2(antes, depois, "lembrete_de") && depois.lembrete_de) return { titulo: "Est\xE1 perto de devolver", texto: `${nomes}: devolva at\xE9 ${prazo}.`, rota, tipo: "atencao" };
    if (mudou2(antes, depois, "situacao") && depois.situacao === "encerrado") return { titulo: "Empr\xE9stimo encerrado", texto: `O termo ${codigo} foi encerrado.`, rota, tipo: "bom" };
    return null;
  }
  if (colecao2 === "almox_ocorrencia") {
    const rota = `/almoxarifado/ocorrencias/${id}`;
    const bem = `${String((_n = depois.bem_nome) != null ? _n : "")} (Pat. ${String((_o = depois.patrimonio) != null ? _o : "")})`;
    if (!antes) return depois.criado_por !== ctx.id && temPermissao(ctx, "almox_patrimonio") ? { titulo: `${(_p = ROTULO_OCORRENCIA[String(depois.tipo)]) != null ? _p : "Problema"}: ${bem}`, texto: String(depois.usuario_nome ? `Estava com ${String(depois.usuario_nome)}.` : "Estava no almoxarifado."), rota, tipo: "atencao" } : null;
    if (depois.usuario_id === ctx.id && mudou2(antes, depois, "situacao") && depois.situacao === "resolvida") return { titulo: "Ocorr\xEAncia resolvida", texto: bem, rota, tipo: "bom" };
    return null;
  }
  if (colecao2 === "plantio" && !antes && temPermissao(ctx, "vistoria", depois.viveiro_id)) {
    return { titulo: "Plantio registrado", texto: "Quem recebeu as mudas registrou o plantio. Confira as fotos.", rota: `/pos-plantio/${id}`, tipo: "bom" };
  }
  if (colecao2 === "lote_mudas" && antes && mudou2(antes, depois, "fase_atual") && depois.fase_atual === "pronta" && temPermissao(ctx, "producao", depois.viveiro_id)) {
    return { titulo: "Lote pronto para ir ao campo", texto: `O lote ${codigo} ficou pronto e j\xE1 est\xE1 no cat\xE1logo.`, rota: `/viveiro/lotes/${id}`, tipo: "bom" };
  }
  if (colecao2 === "transferencia") {
    const perm = depois.tipo === "mudas" ? "producao" : "lotes_sementes";
    const oque = `${descreverQuantidade(depois)} de ${String((_q = depois.especie_nome) != null ? _q : depois.tipo === "mudas" ? "mudas" : "sementes")}`;
    const rota = `/transferencias/${id}`;
    if (mudou2(antes, depois, "situacao") && depois.situacao === "recebida" && temPermissao(ctx, perm, depois.viveiro_destino_id) && !temPermissao(ctx, perm, depois.viveiro_origem_id)) return { titulo: depois.tipo === "mudas" ? "Chegaram mudas de outro viveiro" : "Chegaram sementes de outro viveiro", texto: `${String((_r = depois.viveiro_origem_nome) != null ? _r : "Outro viveiro")} enviou ${oque}. J\xE1 est\xE3o no lote ${String((_s = depois.lote_destino_codigo) != null ? _s : "novo")} deste viveiro.`, rota, tipo: "bom" };
    return null;
  }
  if (colecao2 === "pedido_acesso" && !antes && depois.situacao === "pendente" && temPermissao(ctx, "equipe", depois.viveiro_id)) {
    return { titulo: "Novo pedido de acesso", texto: `${String((_t = depois.nome) != null ? _t : "Algu\xE9m")} quer entrar na equipe como ${String((_u = depois.perfil) != null ? _u : "")}.`, rota: "/equipe", tipo: "atencao" };
  }
  return null;
}

// ../dominio/src/email.ts
var TEXTO_EMAIL_RETIRADA = [
  "Prezado(a) Senhor(a),",
  "Informamos que a retirada das mudas foi conclu\xEDda com \xEAxito. Aproveitamos para solicitar o encaminhamento do relat\xF3rio fotogr\xE1fico referente ao plantio das mudas, a fim de possibilitar o devido registro e acompanhamento das atividades realizadas.",
  "Agradecemos pela colabora\xE7\xE3o e permanecemos \xE0 disposi\xE7\xE3o para eventuais esclarecimentos.",
  "Atenciosamente,"
];
var escapar = (s) => String(s != null ? s : "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var dataBR = (d2) => d2.slice(0, 10).split("-").reverse().join("/");
function link(site) {
  const texto = site.trim().replace(/^https?:\/\//, "");
  return { texto, url: /^https?:\/\//.test(site.trim()) ? site.trim() : `https://${texto}` };
}
function linhasAssinatura(a) {
  var _a;
  return String((_a = a.linhas) != null ? _a : "").split("\n").map((l) => l.trim()).filter(Boolean);
}
function assinaturaHtml(a, comLogomarca) {
  var _a, _b;
  const site = ((_a = a.site) == null ? void 0 : _a.trim()) ? link(a.site) : null;
  const textos = [
    `<div style="font-size:16px;font-weight:bold;color:#33618d">${escapar(a.nome)}</div>`,
    ((_b = a.cargo) == null ? void 0 : _b.trim()) ? `<div style="font-style:italic;font-weight:bold;color:#555;margin-bottom:10px">${escapar(a.cargo)}</div>` : "",
    ...linhasAssinatura(a).map((l) => `<div>${escapar(l)}</div>`),
    site ? `<div style="margin-top:8px"><a href="${escapar(site.url)}" style="color:#259ad4">${escapar(site.texto)}</a></div>` : ""
  ].join("");
  const logo = comLogomarca ? `<td style="padding-right:16px;vertical-align:top"><img src="cid:logomarca" alt="Logomarca" style="max-width:140px;max-height:160px"></td>` : "";
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;font-size:13px;color:#333;margin-top:24px"><tr>${logo}<td style="vertical-align:top">${textos}</td></tr></table>`;
}
function assinaturaTexto(a) {
  return [a.nome, a.cargo, ...linhasAssinatura(a), a.site].filter((l) => String(l != null ? l : "").trim()).join("\n");
}
function emailRetirada(d2) {
  const assunto = `CRAD \xB7 Retirada das mudas conclu\xEDda \xB7 Pedido ${d2.codigo}`;
  const total = d2.itens.reduce((s, i) => s + i.quantidade, 0);
  const detalhes = [
    ["Pedido", d2.codigo],
    ["Data da retirada", dataBR(d2.data)],
    ["Viveiro", d2.viveiro],
    ...d2.local ? [["Local do plantio", d2.local]] : [],
    ...d2.recebedor ? [["Quem recebeu", d2.recebedor]] : []
  ];
  const comoFazer = `No app CRAD, abra P\xF3s-plantio, toque no pedido ${d2.codigo} e registre o plantio com fotos.`;
  const lembreteApp = "Lembramos que as mudas devem ser plantadas em \xC1rea de Preserva\xE7\xE3o Permanente (beira de rio, c\xF3rrego, lago ou represa, nascente ou vereda), como declarado no termo de compromisso.";
  const [saudacao, corpo, agradecimento, despedida] = TEXTO_EMAIL_RETIRADA;
  const p = (t2) => `<p style="margin:0 0 12px">${t2}</p>`;
  const html = [
    `<div style="font-family:Arial,sans-serif;font-size:14px;color:#333;max-width:640px">`,
    p(escapar(saudacao)),
    p(escapar(corpo)),
    `<table role="presentation" cellpadding="4" cellspacing="0" style="border-collapse:collapse;margin:8px 0 12px;font-size:13px">`,
    ...detalhes.map(([k, v]) => `<tr><td style="color:#33618d;font-weight:bold;padding-right:12px">${escapar(k)}</td><td>${escapar(v)}</td></tr>`),
    `</table>`,
    `<table role="presentation" cellpadding="6" cellspacing="0" style="border-collapse:collapse;margin:0 0 12px;font-size:13px">`,
    `<tr style="background:#eef3f8"><th align="left">Esp\xE9cie</th><th align="right">Mudas entregues</th></tr>`,
    ...d2.itens.map((i) => `<tr><td>${escapar(i.especie)}</td><td align="right">${i.quantidade}</td></tr>`),
    `<tr><td><b>Total</b></td><td align="right"><b>${total}</b></td></tr>`,
    `</table>`,
    p(escapar(lembreteApp)),
    p(`<b>Como enviar as fotos do plantio:</b> ${escapar(comoFazer)} <a href="${escapar(d2.linkApp)}" style="color:#259ad4">Abrir o app CRAD</a>`),
    d2.comTermo ? p("Segue anexo o termo de entrega das mudas.") : "",
    p(escapar(agradecimento)),
    p(escapar(despedida)),
    assinaturaHtml(d2.assinatura, !!d2.comLogomarca),
    `</div>`
  ].join("\n");
  const texto = [
    saudacao,
    "",
    corpo,
    "",
    ...detalhes.map(([k, v]) => `${k}: ${v}`),
    "",
    "Mudas entregues:",
    ...d2.itens.map((i) => `- ${i.especie}: ${i.quantidade}`),
    `Total: ${total}`,
    "",
    lembreteApp,
    "",
    `Como enviar as fotos do plantio: ${comoFazer} ${d2.linkApp}`,
    ...d2.comTermo ? ["", "Segue anexo o termo de entrega das mudas."] : [],
    "",
    agradecimento,
    "",
    despedida,
    "",
    assinaturaTexto(d2.assinatura)
  ].join("\n");
  return { assunto, html, texto };
}
function emailTeste(assinatura, comLogomarca) {
  const msg = "Este \xE9 um e-mail de teste do app CRAD. Se chegou, os e-mails para quem pede mudas est\xE3o funcionando.";
  return {
    assunto: "CRAD \xB7 E-mail de teste",
    html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#333"><p>${escapar(msg)}</p>${assinaturaHtml(assinatura, comLogomarca)}</div>`,
    texto: `${msg}

${assinaturaTexto(assinatura)}`
  };
}
var emailValido = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e != null ? e : "").trim());

// ../dominio/src/pedido-campos.ts
var digitos = (s) => s.replace(/\D/g, "");
function cpfValido(cpf) {
  const d2 = digitos(cpf);
  if (d2.length !== 11 || /^(\d)\1{10}$/.test(d2)) return false;
  for (const t2 of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < t2; i++) soma += Number(d2[i]) * (t2 + 1 - i);
    if (soma * 10 % 11 % 10 !== Number(d2[t2])) return false;
  }
  return true;
}

// ../dominio/src/almox.ts
var ativos6 = (rs) => rs.filter((r2) => !r2.excluido);
var num = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
var nBR = (v) => numBR(v);
function efeitoMov(m) {
  const q = num(m.quantidade);
  if (m.tipo === "entrada") return Math.abs(q);
  if (m.tipo === "saida") return -Math.abs(q);
  return q;
}
function saldosAlmox(movs) {
  var _a, _b;
  const s = /* @__PURE__ */ new Map();
  for (const m of ativos6(movs)) {
    const id = String((_a = m.item_id) != null ? _a : "");
    s.set(id, Math.round((((_b = s.get(id)) != null ? _b : 0) + efeitoMov(m)) * 1e3) / 1e3);
  }
  return s;
}
function quantidadeAlmox(q, unidade) {
  var _a;
  const u = String(unidade != null ? unidade : "").trim() || "unidade";
  const plurais = { unidade: "unidades", par: "pares", caixa: "caixas", pacote: "pacotes", saco: "sacos", litro: "litros", metro: "metros", rolo: "rolos", "gal\xE3o": "gal\xF5es", frasco: "frascos", jogo: "jogos" };
  const abreviada = ["kg", "g", "ml"].includes(u);
  return `${nBR(q)} ${abreviada || Math.abs(q) === 1 ? u : (_a = plurais[u]) != null ? _a : u}`;
}
function itensDoPedido(p) {
  const lista = Array.isArray(p.itens) ? p.itens : [];
  return lista.map((i) => {
    var _a, _b, _c;
    return __spreadValues(__spreadValues({
      item_id: String((_a = i.item_id) != null ? _a : ""),
      nome: String((_b = i.nome) != null ? _b : ""),
      unidade: String((_c = i.unidade) != null ? _c : "") || "unidade",
      pedida: num(i.pedida)
    }, i.aprovada !== void 0 && i.aprovada !== null ? { aprovada: num(i.aprovada) } : {}), i.entregue !== void 0 && i.entregue !== null ? { entregue: num(i.entregue) } : {});
  });
}
function faltasNaEntrega(itens, entregar, saldos) {
  var _a, _b, _c;
  const faltas = [];
  for (const i of itens) {
    const q = num(entregar[i.item_id]);
    if (q < 0) faltas.push(`${i.nome}: quantidade negativa.`);
    if (q > ((_a = i.aprovada) != null ? _a : i.pedida)) faltas.push(`${i.nome}: foram aprovadas ${quantidadeAlmox((_b = i.aprovada) != null ? _b : i.pedida, i.unidade)}.`);
    const tem = (_c = saldos.get(i.item_id)) != null ? _c : 0;
    if (q > tem) faltas.push(`${i.nome}: o almoxarifado tem ${quantidadeAlmox(Math.max(0, tem), i.unidade)}.`);
  }
  return faltas;
}

// src/crads.ts
var ALFABETO_ID = "abcdefghijklmnopqrstuvwxyz0123456789";
var CONTROLE = ["versao", "seq", "excluido", "criado_por", "atualizado_por", "dispositivo_id", "criado_no_aparelho_em"];
var ID_CONTADOR = "contadorglobal1";
var LIMITE_RECEBIMENTO = 500;
var novoId = () => $security.randomStringWithAlphabet(15, ALFABETO_ID);
function buscar(app, col, id) {
  try {
    return app.findRecordById(col, id);
  } catch (e) {
    return null;
  }
}
function paraObjeto(col, rec) {
  var _a;
  const bruto = JSON.parse(JSON.stringify(rec));
  const o2 = { id: bruto.id, versao: (_a = bruto.versao) != null ? _a : 0 };
  for (const k of [...nomesCampos(col), ...CONTROLE, "created", "updated"]) if (k in bruto) o2[k] = bruto[k];
  return o2;
}
function proximoSeq(app) {
  let rec = buscar(app, "sync_contador", ID_CONTADOR);
  if (!rec) {
    rec = new Record(app.findCollectionByNameOrId("sync_contador"));
    rec.set("id", ID_CONTADOR);
    rec.set("valor", 0);
  }
  const valor = rec.getInt("valor") + 1;
  rec.set("valor", valor);
  app.save(rec);
  return valor;
}
function gravar(app, col, reg) {
  let rec = buscar(app, col.nome, reg.id);
  if (!rec) {
    rec = new Record(app.findCollectionByNameOrId(col.nome));
    rec.set("id", reg.id);
  }
  const arquivos = new Set(col.campos.filter((c) => c.tipo === "arquivo").map((c) => c.nome));
  for (const k of [...nomesCampos(col), ...CONTROLE]) {
    if (k === "seq" || arquivos.has(k) || !(k in reg)) continue;
    const v = reg[k];
    rec.set(k, v === void 0 ? null : v);
  }
  rec.set("seq", proximoSeq(app));
  app.save(rec);
  return rec;
}
function auditar(app, dados) {
  const rec = new Record(app.findCollectionByNameOrId("auditoria"));
  rec.set("id", novoId());
  for (const [k, v] of Object.entries(dados)) rec.set(k, v != null ? v : null);
  app.save(rec);
}
function contextoDe(app, auth) {
  var _a;
  const perfisPorViveiro = {};
  const vinculos = app.findRecordsByFilter("usuario_viveiro", "usuario_id = {:u} && excluido = false", "", 0, 0, { u: auth.id });
  for (const v of vinculos) {
    const viv = v.getString("viveiro_id");
    ((_a = perfisPorViveiro[viv]) != null ? _a : perfisPorViveiro[viv] = []).push(v.getString("perfil"));
  }
  return {
    id: auth.id,
    gestorGeral: !!auth.getBool("gestor_geral"),
    solicitante: !!auth.getBool("solicitante"),
    almox: perfilAlmoxDe(auth.getString("almox")),
    almoxAutoriza: !!auth.getBool("almox_autoriza"),
    perfisPorViveiro,
    permissoes: matrizDe(todos(app, "parametro"))
  };
}
function reservarNumeros(app, tipo, ano, quantidade) {
  let seq;
  try {
    seq = app.findFirstRecordByFilter("sequencia_codigo", "tipo = {:t} && ano = {:a}", { t: tipo, a: ano });
  } catch (e) {
    seq = new Record(app.findCollectionByNameOrId("sequencia_codigo"));
    seq.set("id", novoId());
    seq.set("tipo", tipo);
    seq.set("ano", ano);
    seq.set("proximo", 1);
  }
  const inicio = seq.getInt("proximo");
  seq.set("proximo", inicio + quantidade);
  app.save(seq);
  return { inicio, fim: inicio + quantidade - 1 };
}
function anoDe(reg) {
  var _a;
  const s = String((_a = reg.criado_no_aparelho_em) != null ? _a : "");
  const ano = Number(s.slice(0, 4));
  return ano > 2e3 ? ano : (/* @__PURE__ */ new Date()).getFullYear();
}
function porta(app, dispositivoId) {
  return {
    codigoEmUso(col, codigo, excetoId) {
      try {
        app.findFirstRecordByFilter(col, "codigo = {:c} && id != {:i}", {
          c: codigo,
          i: excetoId
        });
        return true;
      } catch (e) {
        return false;
      }
    },
    novoCodigo(col, reg) {
      if (col.prefixoCodigo === "LM" && reg.origem === "estoque_inicial") {
        const ano2 = anoDe(reg);
        const existentes = app.findRecordsByFilter("lote_mudas", "codigo ~ {:p}", "", 0, 0, { p: `LM-${ano2}-I-` });
        return proximoCodigoEstoqueInicial(
          ano2,
          existentes.map((r2) => r2.getString("codigo"))
        );
      }
      if (col.prefixoCodigo === "LM") {
        const ls = buscar(app, "lote_sementes", String(reg.lote_sementes_id));
        if (!ls) throw new Error("lote de sementes do lote de mudas n\xE3o encontrado");
        const codLS = ls.getString("codigo");
        const irmaos = app.findRecordsByFilter("lote_mudas", "codigo ~ {:p}", "", 0, 0, { p: codLS.replace("LS-", "LM-") + "-" });
        return proximoCodigoLoteMudas(
          codLS,
          irmaos.map((r2) => r2.getString("codigo"))
        );
      }
      const tipo = col.prefixoCodigo;
      const ano = TIPOS_COM_ANO.has(tipo) ? anoDe(reg) : 0;
      return formatarCodigo(tipo, ano, reservarNumeros(app, tipo, ano, 1).inicio);
    },
    faixasDoDispositivo(id) {
      return app.findRecordsByFilter("faixa_codigo", "dispositivo_id = {:d}", "", 0, 0, { d: id || dispositivoId }).map((r2) => ({
        tipo: r2.getString("tipo"),
        ano: r2.getInt("ano"),
        inicio: r2.getInt("inicio"),
        fim: r2.getInt("fim"),
        ultimo: r2.getInt("inicio") - 1
      }));
    }
  };
}
function soOQuePodeLer(ctx, res) {
  var _a;
  const reg = res.registro;
  if (!reg || !existeColecao(res.colecao) || podeLer(ctx, colecao(res.colecao), reg)) return res;
  const aceita = res.status === "aplicada";
  return __spreadProps(__spreadValues({}, res), {
    registro: aceita ? { id: reg.id, versao: reg.versao, seq: reg.seq, excluido: true } : void 0,
    conflitos: (_a = res.conflitos) == null ? void 0 : _a.map((c) => __spreadProps(__spreadValues({}, c), { valor_servidor: null }))
  });
}
function recusaDadosAlheios(app, op, ctx) {
  var _a, _b;
  if (op.colecao !== "dados_pessoais" || op.tipo === "excluir" || ctx.gestorGeral || Object.keys(ctx.perfisPorViveiro).length) return null;
  const id = String((_b = (_a = op.dados) == null ? void 0 : _a.pessoa_id) != null ? _b : "");
  if (!id) return null;
  const pessoa = buscar(app, "pessoa", id);
  return pessoa && (pessoa.getString("usuario_id") === ctx.id || pessoa.getString("criado_por") === ctx.id) ? null : "Voc\xEA s\xF3 cadastra os seus pr\xF3prios dados.";
}
function recusaItemPedido(app, nomeColecao, antes, depois, ctx) {
  var _a;
  if (nomeColecao !== "doacao_item") return null;
  const rec = buscar(app, "doacao", String((_a = depois.doacao_id) != null ? _a : ""));
  if (!rec) return null;
  const pedido = paraObjeto(colecao("doacao"), rec);
  if (escreveComoSolicitante(ctx, colecao("doacao"), pedido) && pedido.solicitante_usuario_id !== ctx.id) return "Este pedido \xE9 de outra pessoa.";
  const mudou3 = !antes || ["doacao_id", "especie_id", "qtd_pedida"].some((c) => antes[c] !== depois[c]) || depois.excluido && !antes.excluido;
  if (!mudou3) return null;
  if (pedido.excluido && depois.excluido) return null;
  if (!["rascunho", ...SITUACOES_EM_ANALISE].includes(String(pedido.situacao))) return depois.excluido && !escreveComoSolicitante(ctx, colecao("doacao"), pedido) ? null : "O pedido j\xE1 foi analisado: as mudas pedidas n\xE3o mudam mais.";
  if (depois.excluido) return null;
  const outros = app.findRecordsByFilter("doacao_item", "doacao_id = {:d} && especie_id = {:e} && id != {:i} && excluido = false", "", 0, 0, { d: pedido.id, e: depois.especie_id, i: depois.id });
  const soma = outros.reduce((s, r2) => s + Number(r2.get("qtd_pedida")), Number(depois.qtd_pedida));
  const acima = acimaDoEstoque(app, String(pedido.viveiro_id), [__spreadProps(__spreadValues({}, depois), { qtd_pedida: soma })]);
  return acima.length ? `O viveiro n\xE3o tem mudas para este pedido. ${acima.join(" ")}` : null;
}
function recusaRetiradaRepetida(app, nomeColecao, dados) {
  var _a, _b, _c, _d, _e, _f;
  let pedidoId = "";
  if (nomeColecao === "retirada") pedidoId = String((_a = dados.doacao_id) != null ? _a : "");
  else if (nomeColecao === "doacao_item_lote") pedidoId = (_d = (_c = buscar(app, "doacao_item", String((_b = dados.doacao_item_id) != null ? _b : ""))) == null ? void 0 : _c.getString("doacao_id")) != null ? _d : "";
  else if (nomeColecao === "movimento_estoque_mudas" && dados.tipo === "saida_doacao" && dados.referencia) pedidoId = (_f = (_e = app.findRecordsByFilter("doacao", "codigo = {:c} && excluido = false", "", 1, 0, { c: String(dados.referencia) })[0]) == null ? void 0 : _e.id) != null ? _f : "";
  if (!pedidoId) return null;
  const pedido = buscar(app, "doacao", pedidoId);
  const feita = app.findRecordsByFilter("retirada", "doacao_id = {:d} && excluido = false", "", 1, 0, { d: pedidoId });
  return (pedido == null ? void 0 : pedido.getString("situacao")) === "retirada" && feita.length ? `A retirada do pedido ${pedido.getString("codigo")} j\xE1 foi registrada em outro aparelho. As mudas n\xE3o foram baixadas de novo.` : null;
}
function enviar(app, auth, corpo) {
  var _a, _b, _c, _d, _e, _f, _g, _h;
  const ctx = contextoDe(app, auth);
  const dispositivo = String((_a = corpo.dispositivo_id) != null ? _a : "");
  const resultados = [];
  if (corpo.operacoes != null && !Array.isArray(corpo.operacoes)) throw new Error("Envio inv\xE1lido.");
  if (((_b = corpo.operacoes) != null ? _b : []).length > 500) throw new Error("Envio grande demais: mande em partes.");
  for (const op of (_c = corpo.operacoes) != null ? _c : []) {
    let res = null;
    if (!op || typeof op !== "object" || !/^[\w-]{1,60}$/.test(String((_d = op.op_id) != null ? _d : "")) || !/^[a-z0-9]{15}$/.test(String((_e = op.registro_id) != null ? _e : "")) || !["criar", "alterar", "excluir"].includes(op.tipo) || op.dados != null && typeof op.dados !== "object") {
      resultados.push({ op_id: String((_f = op == null ? void 0 : op.op_id) != null ? _f : ""), colecao: String((_g = op == null ? void 0 : op.colecao) != null ? _g : ""), registro_id: String((_h = op == null ? void 0 : op.registro_id) != null ? _h : ""), status: "rejeitada", motivo: "Altera\xE7\xE3o inv\xE1lida." });
      continue;
    }
    try {
      app.runInTransaction((tx) => {
        var _a2, _b2, _c2, _d2, _e2, _f2, _g2, _h2, _i, _j, _k, _l, _m, _n, _o;
        try {
          const feita = tx.findFirstRecordByFilter("sync_op", "op_id = {:o}", {
            o: op.op_id
          });
          const anterior = JSON.parse(JSON.stringify(feita)).resultado;
          if (feita.getString("usuario_id") !== ctx.id || anterior.colecao !== op.colecao || anterior.registro_id !== op.registro_id) {
            res = { op_id: op.op_id, colecao: op.colecao, registro_id: op.registro_id, status: "rejeitada", motivo: "Altera\xE7\xE3o repetida com outro conte\xFAdo." };
            return;
          }
          const atual2 = existeColecao(op.colecao) ? buscar(tx, op.colecao, op.registro_id) : null;
          res = __spreadProps(__spreadValues({}, anterior), {
            registro: atual2 ? paraObjeto(colecao(op.colecao), atual2) : anterior.registro
          });
          return;
        } catch (e) {
        }
        const col = existeColecao(op.colecao) ? colecao(op.colecao) : null;
        const atualRec = col ? buscar(tx, col.nome, op.registro_id) : null;
        const atual = col && atualRec ? paraObjeto(col, atualRec) : null;
        if (op.colecao === "doacao" && op.tipo === "criar" && !atual) {
          const dados = (_a2 = op.dados) != null ? _a2 : {};
          const pendentes = pendenciasPlantio(tx, escreveComoSolicitante(ctx, col, __spreadProps(__spreadValues({}, dados), { solicitante_usuario_id: ctx.id })) ? ctx.id : String((_b2 = dados.solicitante_usuario_id) != null ? _b2 : ""), String((_c2 = dados.solicitante_pessoa_id) != null ? _c2 : ""));
          if (pendentes.length) {
            res = {
              op_id: op.op_id,
              colecao: op.colecao,
              registro_id: op.registro_id,
              status: "rejeitada",
              motivo: mensagemSemComprovacao(pendentes)
            };
            return;
          }
          const itens = ((_d2 = corpo.operacoes) != null ? _d2 : []).filter((o2) => {
            var _a3;
            return o2.colecao === "doacao_item" && o2.tipo === "criar" && ((_a3 = o2.dados) == null ? void 0 : _a3.doacao_id) === op.registro_id;
          }).map((o2) => o2.dados);
          const acima = itens.length ? acimaDoEstoque(tx, String((_e2 = dados.viveiro_id) != null ? _e2 : ""), itens) : [];
          if (acima.length) {
            res = {
              op_id: op.op_id,
              colecao: op.colecao,
              registro_id: op.registro_id,
              status: "rejeitada",
              motivo: `O viveiro n\xE3o tem mudas para este pedido. ${acima.join(" ")} Fa\xE7a o pedido de novo.`
            };
            return;
          }
        }
        if (op.colecao === "doacao_item" && op.tipo === "criar" && !atual && !buscar(tx, "doacao", String((_g2 = (_f2 = op.dados) == null ? void 0 : _f2.doacao_id) != null ? _g2 : ""))) {
          res = {
            op_id: op.op_id,
            colecao: op.colecao,
            registro_id: op.registro_id,
            status: "rejeitada",
            motivo: "O pedido destas mudas n\xE3o foi registrado."
          };
          return;
        }
        const opSegura = __spreadProps(__spreadValues({}, op), {
          dispositivo_id: dispositivo || op.dispositivo_id
        });
        const d2 = resolverOperacao(opSegura, atual, ctx, porta(tx, dispositivo));
        if (col && d2.gravar && op.tipo === "criar" && !atual) {
          const motivo = (_n = (_l = (_j = paiAusente(tx, op.colecao, (_h2 = op.dados) != null ? _h2 : {})) != null ? _j : saidaAcimaDoSaldo(tx, op.colecao, (_i = op.dados) != null ? _i : {})) != null ? _l : recusaRetiradaRepetida(tx, op.colecao, (_k = op.dados) != null ? _k : {})) != null ? _n : recusaPatrimonio(tx, op.colecao, op.registro_id, (_m = op.dados) != null ? _m : {}, ctx);
          if (motivo) {
            res = { op_id: op.op_id, colecao: op.colecao, registro_id: op.registro_id, status: "rejeitada", motivo };
            return;
          }
        }
        if (col && d2.gravar) {
          const motivo = (_o = recusaDadosAlheios(tx, op, ctx)) != null ? _o : recusaItemPedido(tx, op.colecao, atual, d2.gravar, ctx);
          if (motivo) {
            res = { op_id: op.op_id, colecao: op.colecao, registro_id: op.registro_id, status: "rejeitada", motivo, registro: atual != null ? atual : void 0 };
            return;
          }
          const salvo = gravar(tx, col, d2.gravar);
          d2.resultado.registro = paraObjeto(col, salvo);
          if (d2.resultado.status === "aplicada" || d2.resultado.status === "conflito") {
            const certo = aposPatrimonio(tx, op.colecao, atual, d2.resultado.registro, ctx, auth.getString("name"));
            if (certo) d2.resultado.registro = paraObjeto(col, buscar(tx, op.colecao, op.registro_id));
          }
          if (op.colecao === "retirada" && d2.resultado.status === "aplicada") enfileirarEmailRetirada(tx, d2.resultado.registro);
          if (op.colecao === "doacao" && d2.resultado.status === "aplicada" && (op.tipo === "excluir" || ["cancelada", "negada"].includes(String(d2.resultado.registro.situacao)))) {
            liberarReservasDoPedido(tx, op.registro_id, ctx.id, op.tipo === "excluir" ? "apagado" : String(d2.resultado.registro.situacao));
          }
        }
        if (d2.auditoria) {
          auditar(tx, {
            colecao: op.colecao,
            registro_id: op.registro_id,
            acao: d2.auditoria.acao,
            antes: d2.auditoria.antes,
            depois: d2.auditoria.depois,
            usuario_id: ctx.id,
            dispositivo_id: opSegura.dispositivo_id,
            data_aparelho: op.criado_no_aparelho_em
          });
        }
        if (d2.conflitos.length) {
          gravar(tx, colecao("conflito"), {
            id: novoId(),
            versao: 1,
            excluido: false,
            colecao: op.colecao,
            registro_id: op.registro_id,
            campos: d2.conflitos,
            usuario_id: ctx.id,
            situacao: "aberto",
            criado_por: ctx.id,
            atualizado_por: ctx.id,
            dispositivo_id: opSegura.dispositivo_id,
            criado_no_aparelho_em: op.criado_no_aparelho_em
          });
        }
        if (d2.resultado.status !== "rejeitada") {
          const s = new Record(tx.findCollectionByNameOrId("sync_op"));
          s.set("id", novoId());
          s.set("op_id", op.op_id);
          s.set("usuario_id", ctx.id);
          s.set("resultado", __spreadProps(__spreadValues({}, d2.resultado), { registro: void 0 }));
          tx.save(s);
        }
        res = d2.resultado;
      });
    } catch (err) {
      res = {
        op_id: op.op_id,
        colecao: op.colecao,
        registro_id: op.registro_id,
        status: "rejeitada",
        motivo: `erro no servidor: ${String(err)}`
      };
    }
    resultados.push(soOQuePodeLer(ctx, res));
  }
  registrarDispositivo(app, dispositivo, ctx.id, "ultimo_envio");
  return { resultados };
}
function receber(app, auth, desde, limite = LIMITE_RECEBIMENTO, dispositivo = "") {
  var _a;
  const ctx = contextoDe(app, auth);
  const lim = Math.max(1, Math.min(limite, 2e3));
  const viveiros = viveirosVisiveis(ctx);
  const filtroViveiro = viveiros === null ? "" : viveiros.length ? "(" + viveiros.map((_, i) => `viveiro_id = {:v${i}}`).join(" || ") + ")" : "";
  const params = { desde, eu: ctx.id };
  (viveiros != null ? viveiros : []).forEach((v, i) => params[`v${i}`] = v);
  const porColecao = [];
  for (const col of COLECOES) {
    let filtro = "seq > {:desde}";
    if (col.porViveiro && viveiros !== null) {
      const partes = [];
      if (filtroViveiro) partes.push(filtroViveiro);
      if (ctx.solicitante && col.campoDono) partes.push(`${col.campoDono} = {:eu}`);
      if (!partes.length) continue;
      filtro += ` && (${partes.join(" || ")})`;
    }
    const recs = app.findRecordsByFilter(col.nome, filtro, "seq", lim + 1, 0, params);
    porColecao.push({
      colecao: col,
      registros: recs.map((r2) => paraObjeto(col, r2))
    });
  }
  const lapides = /* @__PURE__ */ new Map();
  for (const l of app.findRecordsByFilter("apagado", "seq > {:desde}", "seq", lim + 1, 0, { desde })) {
    const nome = String(l.get("colecao"));
    if (!existeColecao(nome)) continue;
    ((_a = lapides.get(nome)) != null ? _a : lapides.set(nome, []).get(nome)).push({
      id: String(l.get("registro_id")),
      versao: 0,
      seq: l.getInt("seq"),
      excluido: true
    });
  }
  for (const [nome, registros] of lapides) porColecao.push({ colecao: colecao(nome), registros });
  if (dispositivo) registrarDispositivo(app, dispositivo, ctx.id, "ultimo_recebimento");
  return montarRecebimento(porColecao, ctx, desde, lim);
}
function reservarFaixas(app, auth, corpo) {
  var _a;
  const ctx = contextoDe(app, auth);
  const dispositivo = String((_a = corpo.dispositivo_id) != null ? _a : "");
  if (!/^[a-z0-9]{15}$/.test(dispositivo)) throw new Error("dispositivo_id inv\xE1lido");
  const faixas = [];
  app.runInTransaction((tx) => {
    var _a2;
    for (const p of (_a2 = corpo.pedidos) != null ? _a2 : []) {
      if (!["MT", "LS", "DO"].includes(p.tipo)) throw new Error(`tipo de c\xF3digo inv\xE1lido: ${p.tipo}`);
      const tipo = p.tipo;
      const ano = TIPOS_COM_ANO.has(tipo) ? Number(p.ano) || (/* @__PURE__ */ new Date()).getFullYear() : 0;
      const qtd = Math.max(1, Math.min(Number(p.quantidade) || 20, 200));
      const { inicio, fim } = reservarNumeros(tx, tipo, ano, qtd);
      const rec = new Record(tx.findCollectionByNameOrId("faixa_codigo"));
      rec.set("id", novoId());
      for (const [k, v] of Object.entries({
        dispositivo_id: dispositivo,
        usuario_id: ctx.id,
        tipo,
        ano,
        inicio,
        fim
      }))
        rec.set(k, v);
      tx.save(rec);
      faixas.push({ tipo, ano, inicio, fim, ultimo: inicio - 1 });
    }
  });
  registrarDispositivo(app, dispositivo, ctx.id, "");
  return { faixas };
}
function eu(app, auth) {
  const ctx = contextoDe(app, auth);
  const viveiros = new Map(todos(app, "viveiro").map((v) => [v.id, String(v.nome)]));
  const pedidos = app.findRecordsByFilter("pedido_acesso", "usuario_id = {:u} && excluido = false", "-created", 50, 0, { u: auth.id }).map((r2) => {
    var _a;
    return {
      perfil: r2.getString("perfil"),
      viveiro: (_a = viveiros.get(r2.getString("viveiro_id"))) != null ? _a : "",
      situacao: r2.getString("situacao"),
      motivo: r2.getString("motivo")
    };
  });
  return __spreadProps(__spreadValues({}, ctx), {
    nome: auth.getString("name"),
    email: auth.getString("email"),
    pedidos_acesso: pedidos
  });
}
function receberArquivo(app, auth, nomeCol, id, campo, arquivos, dispositivo = "") {
  if (!existeColecao(nomeCol)) throw new Error("cole\xE7\xE3o desconhecida");
  const col = colecao(nomeCol);
  if (!col.campos.some((c) => c.nome === campo && c.tipo === "arquivo")) throw new Error("campo de arquivo desconhecido");
  if (!arquivos.length) throw new Error("nenhum arquivo enviado");
  const ctx = contextoDe(app, auth);
  let registro = null;
  app.runInTransaction((tx) => {
    const rec = buscar(tx, nomeCol, id);
    if (!rec) throw new Error("registro ainda n\xE3o sincronizado");
    if (!podeEscrever(ctx, col, paraObjeto(col, rec))) throw new Error("sem permiss\xE3o");
    rec.set(campo, arquivos[0]);
    rec.set("seq", proximoSeq(tx));
    tx.save(rec);
    auditar(tx, {
      colecao: nomeCol,
      registro_id: id,
      acao: "arquivo",
      antes: null,
      depois: { campo, arquivo: rec.getString(campo) },
      usuario_id: ctx.id,
      dispositivo_id: dispositivo
    });
    registro = paraObjeto(col, rec);
  });
  return { registro };
}
function arquivoParaLer(app, auth, nomeCol, id, campo) {
  if (!existeColecao(nomeCol)) throw new Error("cole\xE7\xE3o desconhecida");
  const col = colecao(nomeCol);
  if (!col.campos.some((c) => c.nome === campo && c.tipo === "arquivo")) throw new Error("campo de arquivo desconhecido");
  const rec = buscar(app, nomeCol, id);
  if (!rec || rec.getBool("excluido")) throw new Error("arquivo n\xE3o encontrado");
  if (!podeLer(contextoDe(app, auth), col, paraObjeto(col, rec))) throw new Error("sem permiss\xE3o");
  const nome = rec.getString(campo);
  if (!nome) throw new Error("arquivo n\xE3o encontrado");
  return { chave: `${rec.baseFilesPath()}/${nome}`, nome };
}
function registrarDispositivo(app, id, usuarioId, campo) {
  if (!/^[a-z0-9]{15}$/.test(id)) return;
  try {
    let rec = buscar(app, "dispositivo", id);
    if (!rec) {
      rec = new Record(app.findCollectionByNameOrId("dispositivo"));
      rec.set("id", id);
    }
    rec.set("usuario_id", usuarioId);
    if (campo) rec.set(campo, (/* @__PURE__ */ new Date()).toISOString());
    app.save(rec);
  } catch (e) {
  }
}
var EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PERFIS_EQUIPE = ["coletor", "viveirista", "gestor"];
function controle(usuarioId, viveiroId) {
  return {
    versao: 1,
    excluido: false,
    criado_por: usuarioId,
    atualizado_por: usuarioId,
    criado_no_aparelho_em: hojeISO(),
    viveiro_id: viveiroId
  };
}
function usuarioPorEmail(app, email) {
  try {
    return app.findAuthRecordByEmail("users", email);
  } catch (e) {
    return null;
  }
}
function novoUsuario(app, d2) {
  const u = new Record(app.findCollectionByNameOrId("users"));
  u.setEmail(d2.email);
  u.setPassword(d2.senha);
  u.set("name", d2.nome);
  u.set("solicitante", d2.solicitante);
  app.save(u);
  return u;
}
function validarConta(d2) {
  var _a, _b, _c;
  const nome = String((_a = d2.nome) != null ? _a : "").trim();
  const email = String((_b = d2.email) != null ? _b : "").trim().toLowerCase();
  const senha = String((_c = d2.senha) != null ? _c : "");
  if (nome.length < 3) throw new Error("Escreva o nome completo.");
  if (!EMAIL_OK.test(email)) throw new Error("E-mail inv\xE1lido.");
  if (senha.length < 8) throw new Error("A senha precisa ter pelo menos 8 letras ou n\xFAmeros.");
  return { nome, email, senha };
}
function viveiroAtivo(app, id) {
  const v = buscar(app, "viveiro", id);
  if (!v || v.getBool("excluido") || v.getBool("ativo") === false) throw new Error("Escolha um viveiro.");
  return v;
}
function logomarcaPublica(app) {
  const p = todos(app, "parametro").find((r2) => r2.chave === "logomarca_instituicao" && !r2.viveiro_id);
  const v = p == null ? void 0 : p.valor;
  return {
    logomarca: v && typeof v.imagem === "string" && v.imagem.startsWith("data:image/") ? v : null
  };
}
function viveirosPublicos(app) {
  return todos(app, "viveiro").filter((v) => v.ativo !== false).map((v) => {
    var _a;
    return {
      id: v.id,
      nome: String(v.nome),
      sigla: String((_a = v.sigla) != null ? _a : "")
    };
  }).sort((a, b2) => a.nome.localeCompare(b2.nome, "pt-BR"));
}
function viveirosPedidos(corpo, todosPermitidos) {
  const ids = corpo.viveiro_ids === "todos" ? todosPermitidos() : Array.isArray(corpo.viveiro_ids) ? corpo.viveiro_ids.map(String) : corpo.viveiro_id ? [String(corpo.viveiro_id)] : [];
  const unicos = [...new Set(ids.filter(Boolean))];
  if (!unicos.length) throw new Error("Escolha pelo menos um viveiro.");
  return unicos;
}
function criarConta(app, corpo) {
  var _a;
  const d2 = validarConta(corpo);
  const perfil = String((_a = corpo.perfil) != null ? _a : "solicitante");
  if (!["solicitante", "coletor", "viveirista", "gestor"].includes(perfil)) throw new Error("Perfil inv\xE1lido.");
  const umaHora = new Date(Date.now() - 36e5).toISOString().replace("T", " ");
  if (app.findRecordsByFilter("users", "created >= {:t}", "", 201, 0, {
    t: umaHora
  }).length > 200)
    throw new Error("Muitos cadastros agora. Tente de novo mais tarde.");
  let pendente = false;
  app.runInTransaction((tx) => {
    if (usuarioPorEmail(tx, d2.email)) throw new Error("Este e-mail j\xE1 tem conta. Toque em Entrar.");
    const u = novoUsuario(tx, __spreadProps(__spreadValues({}, d2), { solicitante: perfil === "solicitante" }));
    if (perfil !== "solicitante") {
      for (const viveiroId of viveirosPedidos(corpo, () => viveirosPublicos(tx).map((v) => v.id))) {
        viveiroAtivo(tx, viveiroId);
        const pedido = __spreadProps(__spreadValues({
          id: novoId()
        }, controle(u.id, viveiroId)), {
          usuario_id: u.id,
          nome: d2.nome,
          email: d2.email,
          perfil,
          situacao: "pendente"
        });
        gravar(tx, colecao("pedido_acesso"), pedido);
        auditar(tx, {
          colecao: "pedido_acesso",
          registro_id: pedido.id,
          acao: "criar",
          antes: null,
          depois: pedido,
          usuario_id: u.id
        });
      }
      pendente = true;
    }
  });
  return { ok: true, pendente };
}
function viveirosDaEquipe(ctx) {
  if (ctx.gestorGeral) return null;
  return Object.keys(ctx.perfisPorViveiro).filter((v) => temPermissao(ctx, "equipe", v));
}
function exigirEquipe(ctx, viveiroId) {
  if (!temPermissao(ctx, "equipe", viveiroId)) throw new Error("Voc\xEA n\xE3o tem permiss\xE3o para cuidar da equipe deste viveiro.");
}
function exigirPodeDarPerfil(ctx, viveiroId, perfil) {
  var _a;
  if (!PERFIS_EQUIPE.includes(perfil)) throw new Error("Perfil inv\xE1lido.");
  if (perfil === "gestor" && !ctx.gestorGeral && !((_a = ctx.perfisPorViveiro[viveiroId]) != null ? _a : []).includes("gestor")) throw new Error("S\xF3 um gestor pode cadastrar outro gestor.");
}
function equipe(app, auth) {
  const ctx = contextoDe(app, auth);
  const meus = viveirosDaEquipe(ctx);
  if (meus && !meus.length) throw new Error("Voc\xEA n\xE3o tem permiss\xE3o para cuidar da equipe.");
  const dentro = (v) => !meus || meus.includes(String(v));
  const viveiros = todos(app, "viveiro").filter((v) => dentro(v.id)).map((v) => ({ id: v.id, nome: String(v.nome) }));
  const vinculos = todos(app, "usuario_viveiro").filter((v) => dentro(v.viveiro_id));
  const pedidos = todos(app, "pedido_acesso").filter((p) => dentro(p.viveiro_id) && p.situacao === "pendente");
  const pessoas = /* @__PURE__ */ new Map();
  for (const v of vinculos) {
    const id = String(v.usuario_id);
    let p = pessoas.get(id);
    if (!p) {
      const u = buscar(app, "users", id);
      p = {
        usuario_id: id,
        nome: u ? u.getString("name") : "",
        email: u ? u.getString("email") : "",
        vinculos: []
      };
      pessoas.set(id, p);
    }
    p.vinculos.push({
      id: v.id,
      viveiro_id: String(v.viveiro_id),
      perfil: String(v.perfil)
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
      criado: p.created
    })),
    pessoas: [...pessoas.values()].sort((a, b2) => a.nome.localeCompare(b2.nome, "pt-BR"))
  };
}
function vincular(tx, ctx, usuarioId, viveiroId, perfil) {
  const ja = todos(tx, "usuario_viveiro").some((v) => v.usuario_id === usuarioId && v.viveiro_id === viveiroId && v.perfil === perfil);
  if (ja) return;
  const reg = __spreadProps(__spreadValues({
    id: novoId()
  }, controle(ctx.id, viveiroId)), {
    usuario_id: usuarioId,
    perfil
  });
  gravar(tx, colecao("usuario_viveiro"), reg);
  auditar(tx, {
    colecao: "usuario_viveiro",
    registro_id: reg.id,
    acao: "criar",
    antes: null,
    depois: reg,
    usuario_id: ctx.id
  });
}
function equipeCadastrar(app, auth, corpo) {
  var _a;
  const ctx = contextoDe(app, auth);
  const perfil = String((_a = corpo.perfil) != null ? _a : "");
  const viveiroIds = viveirosPedidos(corpo, () => {
    const meus = viveirosDaEquipe(ctx);
    return viveirosPublicos(app).map((v) => v.id).filter((id) => !meus || meus.includes(id));
  });
  for (const viveiroId of viveiroIds) {
    exigirEquipe(ctx, viveiroId);
    exigirPodeDarPerfil(ctx, viveiroId, perfil);
  }
  let criada = false;
  app.runInTransaction((tx) => {
    var _a2;
    for (const viveiroId of viveiroIds) viveiroAtivo(tx, viveiroId);
    const email = String((_a2 = corpo.email) != null ? _a2 : "").trim().toLowerCase();
    let u = EMAIL_OK.test(email) ? usuarioPorEmail(tx, email) : null;
    if (!u) {
      u = novoUsuario(tx, __spreadProps(__spreadValues({}, validarConta(corpo)), { solicitante: false }));
      criada = true;
    }
    for (const viveiroId of viveiroIds) vincular(tx, ctx, u.id, viveiroId, perfil);
  });
  return { ok: true, conta_nova: criada, viveiros: viveiroIds.length };
}
function equipeResponder(app, auth, id, corpo) {
  const ctx = contextoDe(app, auth);
  app.runInTransaction((tx) => {
    var _a;
    const rec = buscar(tx, "pedido_acesso", id);
    if (!rec || rec.getBool("excluido")) throw new Error("Pedido n\xE3o encontrado.");
    const pedido = paraObjeto(colecao("pedido_acesso"), rec);
    const viveiroId = String(pedido.viveiro_id);
    exigirEquipe(ctx, viveiroId);
    if (pedido.situacao !== "pendente") throw new Error("Este pedido j\xE1 foi respondido.");
    const perfil = String(corpo.perfil || pedido.perfil);
    if (corpo.aprovar) {
      exigirPodeDarPerfil(ctx, viveiroId, perfil);
      vincular(tx, ctx, String(pedido.usuario_id), viveiroId, perfil);
    }
    const novo = __spreadProps(__spreadValues({}, pedido), {
      situacao: corpo.aprovar ? "aprovado" : "recusado",
      analisado_por: ctx.id,
      motivo: String((_a = corpo.motivo) != null ? _a : ""),
      versao: Number(pedido.versao) + 1,
      atualizado_por: ctx.id
    });
    gravar(tx, colecao("pedido_acesso"), novo);
    auditar(tx, {
      colecao: "pedido_acesso",
      registro_id: id,
      acao: corpo.aprovar ? "aprovar" : "recusar",
      antes: { situacao: "pendente" },
      depois: { situacao: novo.situacao, perfil },
      usuario_id: ctx.id
    });
  });
  return { ok: true };
}
function equipeRemover(app, auth, id) {
  const ctx = contextoDe(app, auth);
  app.runInTransaction((tx) => {
    const rec = buscar(tx, "usuario_viveiro", id);
    if (!rec || rec.getBool("excluido")) throw new Error("Acesso n\xE3o encontrado.");
    const v = paraObjeto(colecao("usuario_viveiro"), rec);
    exigirEquipe(ctx, String(v.viveiro_id));
    if (v.usuario_id === ctx.id) throw new Error("Voc\xEA n\xE3o pode tirar o pr\xF3prio acesso.");
    if (v.perfil === "gestor") exigirPodeDarPerfil(ctx, String(v.viveiro_id), "gestor");
    gravar(tx, colecao("usuario_viveiro"), __spreadProps(__spreadValues({}, v), {
      excluido: true,
      versao: Number(v.versao) + 1,
      atualizado_por: ctx.id
    }));
    auditar(tx, {
      colecao: "usuario_viveiro",
      registro_id: id,
      acao: "excluir",
      antes: v,
      depois: { excluido: true },
      usuario_id: ctx.id
    });
  });
  return { ok: true };
}
function exigirAdministrador(ctx) {
  if (!ctx.gestorGeral) throw new Error("S\xF3 o administrador pode fazer isso.");
}
function nomeUsuario(app, id) {
  const u = id ? buscar(app, "users", id) : null;
  return u ? u.getString("name") || u.getString("email") : "";
}
function lixeira(app, auth) {
  var _a, _b;
  exigirAdministrador(contextoDe(app, auth));
  const itens = [];
  for (const c of COLECOES_LIXEIRA) {
    const col = colecao(c.nome);
    for (const r2 of app.findRecordsByFilter(c.nome, "excluido = true", "-updated", 300, 0)) {
      const o2 = paraObjeto(col, r2);
      itens.push({
        colecao: c.nome,
        tipo: c.rotulo,
        id: o2.id,
        rotulo: rotuloRegistro(c.nome, o2),
        excluido_em: String((_a = o2.updated) != null ? _a : ""),
        por: nomeUsuario(app, String((_b = o2.atualizado_por) != null ? _b : ""))
      });
    }
  }
  return {
    itens: itens.sort((a, b2) => b2.excluido_em.localeCompare(a.excluido_em))
  };
}
function registroDaLixeira(tx, nome, id) {
  if (!COLECOES_LIXEIRA.some((c) => c.nome === nome)) throw new Error("Tipo de cadastro inv\xE1lido.");
  const rec = buscar(tx, nome, id);
  if (!rec) throw new Error("Registro n\xE3o encontrado.");
  const col = colecao(nome);
  return { col, reg: paraObjeto(col, rec) };
}
function lixeiraRestaurar(app, auth, nome, id) {
  const ctx = contextoDe(app, auth);
  exigirAdministrador(ctx);
  app.runInTransaction((tx) => {
    const { col, reg } = registroDaLixeira(tx, nome, id);
    if (!reg.excluido) throw new Error("Este registro n\xE3o est\xE1 na lixeira.");
    gravar(tx, col, __spreadProps(__spreadValues({}, reg), {
      excluido: false,
      versao: Number(reg.versao) + 1,
      atualizado_por: ctx.id
    }));
    auditar(tx, {
      colecao: nome,
      registro_id: id,
      acao: "restaurar",
      antes: { excluido: true },
      depois: { excluido: false },
      usuario_id: ctx.id
    });
  });
  return { ok: true };
}
function apagarDeVez(tx, nome, rec) {
  const l = new Record(tx.findCollectionByNameOrId("apagado"));
  l.set("id", novoId());
  l.set("colecao", nome);
  l.set("registro_id", rec.id);
  l.set("seq", proximoSeq(tx));
  tx.save(l);
  tx.delete(rec);
}
function apagarRegistro(tx, nome, id) {
  const rec = buscar(tx, nome, id);
  if (rec) apagarDeVez(tx, nome, rec);
  for (const f of tx.findRecordsByFilter("foto", "registro_id = {:i}", "", 0, 0, { i: id })) apagarDeVez(tx, "foto", f);
}
function lixeiraApagar(app, auth, nome, id) {
  const ctx = contextoDe(app, auth);
  exigirAdministrador(ctx);
  let rotulo = "";
  app.runInTransaction((tx) => {
    var _a, _b;
    const { reg } = registroDaLixeira(tx, nome, id);
    if (!reg.excluido) throw new Error("Exclua primeiro (mande para a lixeira) e depois apague de vez.");
    const deps = dependentesAtivos(nome, id, (c, campo, valor) => tx.findRecordsByFilter(c, `${campo} = {:v}`, "", 0, 0, { v: valor }).map((r2) => paraObjeto(colecao(c), r2)));
    if (deps.length) throw new Error(mensagemDependentes(deps));
    rotulo = nome === "pessoa" ? "(dados pessoais apagados)" : rotuloRegistro(nome, reg);
    const filhos = [];
    for (const junto of (_a = APAGA_JUNTO[nome]) != null ? _a : []) {
      for (const { colecao: c, campo } of referenciasPara(nome).filter((x) => x.colecao.nome === junto)) {
        for (const r2 of tx.findRecordsByFilter(c.nome, `${campo} = {:v}`, "", 0, 0, { v: id })) {
          filhos.push(r2.id);
          for (const neto of (_b = APAGA_JUNTO[c.nome]) != null ? _b : [])
            for (const ref of referenciasPara(c.nome).filter((x) => x.colecao.nome === neto)) for (const n2 of tx.findRecordsByFilter(neto, `${ref.campo} = {:v}`, "", 0, 0, { v: r2.id })) apagarDeVez(tx, neto, n2);
          apagarRegistro(tx, c.nome, r2.id);
        }
      }
    }
    apagarRegistro(tx, nome, id);
    if (nome === "pessoa") {
      for (const rid of [id, ...filhos])
        for (const a of tx.findRecordsByFilter("auditoria", "registro_id = {:r}", "", 0, 0, { r: rid })) {
          a.set("antes", null);
          a.set("depois", null);
          tx.save(a);
        }
    }
    auditar(tx, {
      colecao: nome,
      registro_id: id,
      acao: "apagar_definitivo",
      antes: null,
      depois: { rotulo, junto: filhos.length },
      usuario_id: ctx.id
    });
  });
  return { ok: true, rotulo };
}
function apagarConta(app, auth, usuarioId) {
  const ctx = contextoDe(app, auth);
  exigirAdministrador(ctx);
  if (usuarioId === ctx.id) throw new Error("Voc\xEA n\xE3o pode apagar a pr\xF3pria conta.");
  app.runInTransaction((tx) => {
    const u = buscar(tx, "users", usuarioId);
    if (!u) throw new Error("Conta n\xE3o encontrada.");
    if (u.getBool("gestor_geral")) throw new Error("N\xE3o \xE9 poss\xEDvel apagar a conta de outro administrador.");
    for (const nomeCol of ["usuario_viveiro", "pedido_acesso"]) {
      const col = colecao(nomeCol);
      for (const r2 of tx.findRecordsByFilter(nomeCol, "usuario_id = {:u}", "", 0, 0, { u: usuarioId })) {
        const o2 = paraObjeto(col, r2);
        const limpo = nomeCol === "pedido_acesso" ? { nome: null, email: null } : {};
        gravar(tx, col, __spreadProps(__spreadValues(__spreadValues({}, o2), limpo), {
          excluido: true,
          versao: Number(o2.versao) + 1,
          atualizado_por: ctx.id
        }));
        if (nomeCol === "pedido_acesso") {
          for (const a of tx.findRecordsByFilter("auditoria", "registro_id = {:r}", "", 0, 0, { r: r2.id })) {
            a.set("antes", null);
            a.set("depois", null);
            tx.save(a);
          }
        }
      }
    }
    tx.delete(u);
    auditar(tx, {
      colecao: "users",
      registro_id: usuarioId,
      acao: "apagar_conta",
      antes: null,
      depois: null,
      usuario_id: ctx.id
    });
  });
  return { ok: true };
}
function contatoDoacao(app, auth, id) {
  var _a, _b, _c;
  const ctx = contextoDe(app, auth);
  const rec = buscar(app, "doacao", id);
  if (!rec || rec.getBool("excluido")) throw new Error("Pedido n\xE3o encontrado.");
  const doacao = paraObjeto(colecao("doacao"), rec);
  if (!temPermissao(ctx, "retirada", doacao.viveiro_id)) throw new Error("Voc\xEA n\xE3o tem permiss\xE3o para ver o contato de quem pediu.");
  if (!SITUACOES_APROVADAS.includes(String(doacao.situacao))) throw new Error("O contato aparece depois que o pedido \xE9 aprovado.");
  const pessoa = buscar(app, "pessoa", String((_a = doacao.solicitante_pessoa_id) != null ? _a : ""));
  const dados = pessoa ? app.findRecordsByFilter("dados_pessoais", "pessoa_id = {:p} && excluido = false", "-created", 1, 0, { p: pessoa.id })[0] : null;
  const telefone = dados ? String((_b = dados.get("telefone")) != null ? _b : "") : "";
  auditar(app, {
    colecao: "doacao",
    registro_id: id,
    acao: "ver_contato",
    antes: null,
    depois: null,
    usuario_id: ctx.id
  });
  return { nome: pessoa ? String((_c = pessoa.get("nome")) != null ? _c : "") : "", telefone };
}
var hojeISO = () => (/* @__PURE__ */ new Date()).toISOString();
function lerParametro(app, chave, viveiroId) {
  return parametro(todos(app, "parametro"), chave, viveiroId);
}
function analisarDoacao(app, auth, id, corpo) {
  const ctx = contextoDe(app, auth);
  let resultado2 = null;
  app.runInTransaction((tx) => {
    var _a, _b, _c;
    const docRec = buscar(tx, "doacao", id);
    if (!docRec) throw new Error("Pedido n\xE3o encontrado.");
    const doacao = paraObjeto(colecao("doacao"), docRec);
    if (!SITUACOES_EM_ANALISE.includes(String(doacao.situacao))) throw new Error("Este pedido n\xE3o est\xE1 aguardando an\xE1lise.");
    const viveiroId = String(doacao.viveiro_id);
    if (!temPermissao(ctx, "aprovar_doacao", viveiroId)) throw new Error("Voc\xEA n\xE3o tem permiss\xE3o para aprovar pedidos de mudas.");
    const itens = tx.findRecordsByFilter("doacao_item", "doacao_id = {:d} && excluido = false", "", 0, 0, { d: id }).map((r2) => paraObjeto(colecao("doacao_item"), r2));
    const pedidoAprovado = new Map(((_a = corpo.itens) != null ? _a : []).map((i) => [i.item_id, Number(i.qtd_aprovada)]));
    for (const [itemId, q] of pedidoAprovado) {
      const item = itens.find((i) => i.id === itemId);
      if (!item) throw new Error("Item do pedido n\xE3o encontrado.");
      if (!Number.isInteger(q) || q < 0 || q > Number(item.qtd_pedida)) throw new Error("Quantidade aprovada inv\xE1lida.");
    }
    const aprovados = itens.map((i) => {
      var _a2;
      return {
        item: i,
        qtd: (_a2 = pedidoAprovado.get(i.id)) != null ? _a2 : 0
      };
    });
    const situacao = situacaoAposAnalise(
      aprovados.map((a) => ({
        qtd_pedida: Number(a.item.qtd_pedida),
        qtd_aprovada: a.qtd
      }))
    );
    if (situacao === "negada" && !String((_b = corpo.justificativa) != null ? _b : "").trim()) throw new Error("Diga o motivo da recusa.");
    const doViveiro = (n2) => todos(tx, n2).filter((r2) => r2.viveiro_id === viveiroId);
    const lotes = doViveiro("lote_mudas");
    const disp = disponivelPorLote({
      lotesMudas: lotes,
      movimentos: doViveiro("movimento_estoque_mudas"),
      reservas: doViveiro("reserva")
    });
    const plano = planejarReservas(
      aprovados.filter((a) => a.qtd > 0).map((a) => ({
        doacao_item_id: a.item.id,
        especie_id: String(a.item.especie_id),
        quantidade: a.qtd
      })),
      lotes.filter((l) => disp.has(l.id)).map((l) => {
        var _a2, _b2;
        return {
          id: l.id,
          especie_id: String(l.especie_id),
          data_semeadura: String((_a2 = l.data_semeadura) != null ? _a2 : ""),
          disponivel: (_b2 = disp.get(l.id)) != null ? _b2 : 0
        };
      })
    );
    if ("erro" in plano) throw new Error(plano.erro);
    const agora = hojeISO();
    const controle2 = {
      versao: 1,
      excluido: false,
      criado_por: ctx.id,
      atualizado_por: ctx.id,
      criado_no_aparelho_em: agora,
      viveiro_id: viveiroId
    };
    for (const r2 of plano.reservas)
      gravar(tx, colecao("reserva"), __spreadProps(__spreadValues(__spreadValues({
        id: novoId()
      }, controle2), r2), {
        situacao: "ativa"
      }));
    for (const a of aprovados)
      gravar(tx, colecao("doacao_item"), __spreadProps(__spreadValues({}, a.item), {
        qtd_aprovada: a.qtd,
        versao: Number(a.item.versao) + 1,
        atualizado_por: ctx.id
      }));
    const novo = __spreadProps(__spreadValues({}, doacao), {
      situacao,
      analisado_por: ctx.id,
      analisado_em: agora,
      justificativa: (_c = corpo.justificativa) != null ? _c : "",
      retirar_ate: null,
      versao: Number(doacao.versao) + 1,
      atualizado_por: ctx.id
    });
    const salvo = gravar(tx, colecao("doacao"), novo);
    auditar(tx, {
      colecao: "doacao",
      registro_id: id,
      acao: "analisar",
      antes: { situacao: doacao.situacao },
      depois: {
        situacao,
        itens: aprovados.map((a) => ({
          item: a.item.id,
          aprovada: a.qtd
        })),
        reservas: plano.reservas
      },
      usuario_id: ctx.id
    });
    resultado2 = {
      doacao: paraObjeto(colecao("doacao"), salvo),
      reservas: plano.reservas
    };
  });
  return resultado2;
}
function liberarReservasDoPedido(app, doacaoId, usuarioId, motivo) {
  const itens = new Set(app.findRecordsByFilter("doacao_item", "doacao_id = {:d}", "", 0, 0, { d: doacaoId }).map((i) => i.id));
  if (!itens.size) return 0;
  const ativas = app.findRecordsByFilter("reserva", "situacao = 'ativa' && excluido = false", "", 0, 0).map((r2) => paraObjeto(colecao("reserva"), r2));
  let n2 = 0;
  for (const r2 of ativas) {
    if (!itens.has(String(r2.doacao_item_id))) continue;
    gravar(app, colecao("reserva"), __spreadProps(__spreadValues({}, r2), { situacao: "cancelada", versao: Number(r2.versao) + 1 }));
    auditar(app, { colecao: "reserva", registro_id: r2.id, acao: "liberar", antes: { situacao: "ativa" }, depois: { situacao: "cancelada", pedido: motivo }, usuario_id: usuarioId });
    n2++;
  }
  return n2;
}
function reativarPedidosVencidos(app) {
  const n2 = { aprovados: 0, em_analise: 0 };
  const quando = (d2) => String(d2.analisado_em || d2.criado_no_aparelho_em || "");
  const vencidos = app.findRecordsByFilter("doacao", "situacao = 'expirada' && excluido = false", "", 0, 0).map((r2) => paraObjeto(colecao("doacao"), r2)).sort((a, b2) => quando(a).localeCompare(quando(b2)));
  for (const { id } of vencidos) {
    app.runInTransaction((tx) => {
      const d2 = paraObjeto(colecao("doacao"), buscar(tx, "doacao", id));
      if (d2.situacao !== "expirada") return;
      const itens = tx.findRecordsByFilter("doacao_item", "doacao_id = {:d} && excluido = false", "", 0, 0, { d: id }).map((r2) => paraObjeto(colecao("doacao_item"), r2));
      const doViveiro = (c) => todos(tx, c).filter((r2) => r2.viveiro_id === d2.viveiro_id);
      const pedeDeNovo = !!d2.solicitante_usuario_id && todos(tx, "doacao").some((o2) => {
        var _a, _b;
        return o2.id !== id && o2.solicitante_usuario_id === d2.solicitante_usuario_id && String((_a = o2.criado_no_aparelho_em) != null ? _a : "") > String((_b = d2.criado_no_aparelho_em) != null ? _b : "") && !["rascunho", "cancelada", "negada", "expirada"].includes(String(o2.situacao));
      });
      const lotes = doViveiro("lote_mudas");
      const disp = disponivelPorLote({ lotesMudas: lotes, movimentos: doViveiro("movimento_estoque_mudas"), reservas: doViveiro("reserva") });
      const aprovados = itens.filter((i) => Number(i.qtd_aprovada) > 0);
      const plano = planejarReservas(
        aprovados.map((i) => ({ doacao_item_id: i.id, especie_id: String(i.especie_id), quantidade: Number(i.qtd_aprovada) })),
        lotes.filter((l) => disp.has(l.id)).map((l) => {
          var _a, _b;
          return { id: l.id, especie_id: String(l.especie_id), data_semeadura: String((_a = l.data_semeadura) != null ? _a : ""), disponivel: (_b = disp.get(l.id)) != null ? _b : 0 };
        })
      );
      const volta = !pedeDeNovo && aprovados.length > 0 && !("erro" in plano);
      if (volta && !("erro" in plano)) {
        for (const r2 of plano.reservas) gravar(tx, colecao("reserva"), __spreadProps(__spreadValues(__spreadValues({ id: novoId() }, controle("sistema", String(d2.viveiro_id))), r2), { situacao: "ativa" }));
      } else {
        for (const i of itens) gravar(tx, colecao("doacao_item"), __spreadProps(__spreadValues({}, i), { qtd_aprovada: null, versao: Number(i.versao) + 1, atualizado_por: "sistema" }));
      }
      const situacao = volta ? situacaoAposAnalise(itens.map((i) => ({ qtd_pedida: Number(i.qtd_pedida), qtd_aprovada: Number(i.qtd_aprovada) }))) : "enviada";
      const analise = volta ? {} : { analisado_por: "", analisado_em: null, justificativa: "", retirada_combinada: null, retirada_obs: "" };
      gravar(tx, colecao("doacao"), __spreadProps(__spreadValues(__spreadValues({}, d2), analise), { situacao, retirar_ate: null, versao: Number(d2.versao) + 1, atualizado_por: "sistema" }));
      auditar(tx, {
        colecao: "doacao",
        registro_id: id,
        acao: "reativar",
        antes: { situacao: "expirada", retirar_ate: d2.retirar_ate, itens: itens.map((i) => ({ item: i.id, aprovada: i.qtd_aprovada })) },
        depois: { situacao, motivo: volta ? "a retirada n\xE3o tem mais prazo" : pedeDeNovo ? "a pessoa fez outro pedido depois" : "n\xE3o h\xE1 mudas suficientes agora" },
        usuario_id: "sistema"
      });
      if (volta) n2.aprovados++;
      else n2.em_analise++;
    });
  }
  app.runInTransaction((tx) => {
    for (const d2 of todos(tx, "doacao")) if (d2.retirar_ate && SITUACOES_APROVADAS.includes(String(d2.situacao))) gravar(tx, colecao("doacao"), __spreadProps(__spreadValues({}, d2), { retirar_ate: null, versao: Number(d2.versao) + 1 }));
    for (const r2 of todos(tx, "reserva")) if (r2.valida_ate && r2.situacao === "ativa") gravar(tx, colecao("reserva"), __spreadProps(__spreadValues({}, r2), { valida_ate: null, versao: Number(r2.versao) + 1 }));
  });
  return n2;
}
function rotinaDiaria(app, hoje = hojeISO()) {
  let reativados = { aprovados: 0, em_analise: 0 };
  try {
    reativados = reativarPedidosVencidos(app);
  } catch (err) {
    console.log("pedidos vencidos: " + String(err));
  }
  try {
    almoxAvisarPrazos(app, hoje.slice(0, 10));
  } catch (err) {
    console.log("prazos do patrim\xF4nio: " + String(err));
  }
  return { reativados, lotes: liberarLotesProntos(app, hoje) };
}
function liberarLotesProntos(app, hoje = hojeISO()) {
  let n2 = 0;
  app.runInTransaction((tx) => {
    const dia4 = hoje.slice(0, 10);
    const agora = hojeISO();
    for (const l of lotesParaLiberar(todos(tx, "lote_mudas"), dia4)) {
      gravar(tx, colecao("lote_mudas"), __spreadProps(__spreadValues({}, l), {
        fase_atual: "pronta",
        versao: Number(l.versao) + 1,
        atualizado_por: "sistema"
      }));
      gravar(tx, colecao("evento_lote_mudas"), {
        id: novoId(),
        versao: 1,
        excluido: false,
        criado_por: "sistema",
        atualizado_por: "sistema",
        criado_no_aparelho_em: agora,
        viveiro_id: l.viveiro_id,
        lote_mudas_id: l.id,
        tipo: "mudanca_fase",
        data: dia4,
        fase_nova: "pronta",
        observacao: "Pronta para ir ao campo na data indicada no registro (liberada automaticamente)."
      });
      auditar(tx, {
        colecao: "lote_mudas",
        registro_id: l.id,
        acao: "liberar_para_doacao",
        antes: { fase_atual: l.fase_atual },
        depois: { fase_atual: "pronta", pronta_em: l.pronta_em },
        usuario_id: "sistema"
      });
      n2++;
    }
  });
  return n2;
}
function todos(app, nome) {
  const col = colecao(nome);
  return app.findRecordsByFilter(nome, "excluido = false", "", 0, 0).map((r2) => paraObjeto(col, r2));
}
function dadosCatalogo(app) {
  return {
    especies: todos(app, "especie"),
    nomesPopulares: todos(app, "nome_popular"),
    viveiros: todos(app, "viveiro"),
    lotesMudas: todos(app, "lote_mudas"),
    movimentos: todos(app, "movimento_estoque_mudas"),
    reservas: todos(app, "reserva"),
    fotos: [...fotosDasMudas(app), ...todos(app, "especie_foto")]
  };
}
function fotosDasMudas(app) {
  const lotes = new Map(todos(app, "lote_mudas").map((l) => [l.id, l]));
  return todos(app, "foto").filter((f) => f.entidade === "lote_mudas" && f.arquivo && lotes.has(String(f.registro_id))).sort((a, b2) => {
    var _a, _b, _c, _d;
    return String((_b = (_a = b2.tirada_em) != null ? _a : b2.criado_no_aparelho_em) != null ? _b : "").localeCompare(String((_d = (_c = a.tirada_em) != null ? _c : a.criado_no_aparelho_em) != null ? _d : ""));
  }).map((f) => ({
    id: f.id,
    especie_id: lotes.get(String(f.registro_id)).especie_id,
    parte: "muda",
    arquivo: f.arquivo,
    miniatura: f.miniatura,
    credito: "Viveiro",
    colecao: "foto",
    tirada_em: dataDaFoto(f)
  }));
}
function fotoMudaPublica(app, id, arquivo) {
  const f = buscar(app, "foto", id);
  if (!f || f.getBool("excluido") || f.getString("entidade") !== "lote_mudas") throw new Error("foto n\xE3o encontrada");
  if (![f.getString("arquivo"), f.getString("miniatura")].includes(arquivo) || !arquivo) throw new Error("foto n\xE3o encontrada");
  const lote = buscar(app, "lote_mudas", f.getString("registro_id"));
  const especie = lote && !lote.getBool("excluido") ? buscar(app, "especie", lote.getString("especie_id")) : null;
  if (!especie || especie.getBool("excluido")) throw new Error("foto n\xE3o encontrada");
  return { chave: `${f.baseFilesPath()}/${arquivo}`, nome: arquivo };
}
function catalogoPublico(app) {
  var _a, _b;
  const chave = `${(_b = (_a = buscar(app, "sync_contador", ID_CONTADOR)) == null ? void 0 : _a.getInt("valor")) != null ? _b : 0}|${(/* @__PURE__ */ new Date()).toISOString().slice(0, 13)}`;
  const guardado = app.store().get("catalogo_publico");
  if (guardado) {
    const g = JSON.parse(String(guardado));
    if (g.chave === chave) return g.catalogo;
  }
  const d2 = dadosCatalogo(app);
  const catalogo = {
    itens: montarCatalogo(d2),
    gerado_em: (/* @__PURE__ */ new Date()).toISOString(),
    regras: REGRAS_CATALOGO,
    resumo: resumoCatalogo(d2)
  };
  app.store().set("catalogo_publico", JSON.stringify({ chave, catalogo }));
  return catalogo;
}
function rastreioDe(app, lote, cache = {}) {
  const pegar = (n2) => {
    var _a;
    return (_a = cache[n2]) != null ? _a : cache[n2] = todos(app, n2);
  };
  return montarRastreio(lote, {
    viveiros: pegar("viveiro"),
    lotesSementes: pegar("lote_sementes"),
    ligacoes: pegar("lote_sementes_coleta"),
    coletas: pegar("coleta"),
    matrizes: pegar("matriz"),
    municipios: pegar("municipio")
  });
}
function especiePublica(app, id) {
  const d2 = dadosCatalogo(app);
  const e = d2.especies.find((x) => x.id === id);
  if (!e) throw new Error("Esp\xE9cie n\xE3o encontrada no cat\xE1logo.");
  const disp = disponivelPorLote(d2);
  const viveiros = new Map(d2.viveiros.map((v) => [v.id, String(v.nome)]));
  const cache = { viveiro: d2.viveiros };
  const lotes = d2.lotesMudas.filter((l) => {
    var _a;
    return l.especie_id === id && ((_a = disp.get(l.id)) != null ? _a : 0) > 0;
  }).map((l) => {
    var _a;
    return {
      disponivel: disp.get(l.id),
      viveiro: (_a = viveiros.get(String(l.viveiro_id))) != null ? _a : "",
      rastreio: rastreioDe(app, l, cache)
    };
  });
  return {
    ficha: fichaPublica(e),
    nomes_populares: d2.nomesPopulares.filter((n2) => n2.especie_id === id).map((n2) => String(n2.nome)),
    fotos: d2.fotos.filter((f) => f.especie_id === id && f.arquivo).map((f) => {
      var _a;
      return __spreadValues({
        id: f.id,
        parte: f.parte,
        arquivo: f.arquivo,
        miniatura: f.miniatura,
        credito: (_a = f.credito) != null ? _a : "",
        data: dataDaFoto(f)
      }, f.colecao ? { colecao: f.colecao } : {});
    }),
    lotes
  };
}
function transparencia(app) {
  const t2 = (n2) => todos(app, n2);
  return __spreadProps(__spreadValues({}, montarTransparencia({
    viveiros: [],
    especies: t2("especie"),
    nomesPopulares: t2("nome_popular"),
    matrizes: [],
    coletas: [],
    lotesSementes: [],
    ligacoes: [],
    movSementes: [],
    lotesMudas: [],
    eventosMudas: [],
    movMudas: [],
    doacoes: t2("doacao"),
    doacaoItens: t2("doacao_item"),
    doacaoItemLotes: [],
    historicoProgramas: t2("doacao_programa_historico"),
    plantios: t2("plantio"),
    plantioItens: t2("plantio_item"),
    monitoramentos: t2("monitoramento"),
    monitoramentoItens: t2("monitoramento_item")
  })), {
    gerado_em: (/* @__PURE__ */ new Date()).toISOString()
  });
}
function rastreioPublico(app, codigo) {
  let rec;
  try {
    rec = app.findFirstRecordByFilter("lote_mudas", "codigo = {:c} && excluido = false", { c: codigo.trim().toUpperCase() });
  } catch (e) {
    throw new Error("Lote n\xE3o encontrado.");
  }
  return rastreioDe(app, paraObjeto(colecao("lote_mudas"), rec));
}
var NOMES = new Set(COLECOES.map((c) => c.nome));
function antesDeGravarPeloPainel(app, rec, criando) {
  const nome = rec.collection().name;
  if (!NOMES.has(nome)) return;
  if (criando && !rec.id) rec.set("id", novoId());
  rec.set("versao", rec.getInt("versao") + 1);
  rec.set("seq", proximoSeq(app));
}
function auditarPainel(app, rec, acao, quem) {
  const nome = rec.collection().name;
  if (!NOMES.has(nome)) return;
  auditar(app, {
    colecao: nome,
    registro_id: rec.id,
    acao: `${acao}_painel`,
    antes: null,
    depois: paraObjeto(colecao(nome), rec),
    usuario_id: quem
  });
}
var COLECOES_SINCRONIZADAS = COLECOES.map((c) => c.nome);
function inscreverPush(app, auth, corpo) {
  var _a, _b, _c;
  const endpoint = String((_a = corpo.endpoint) != null ? _a : "");
  if (!/^https:\/\//.test(endpoint) || !((_b = corpo.keys) == null ? void 0 : _b.p256dh) || !((_c = corpo.keys) == null ? void 0 : _c.auth)) throw new Error("Inscri\xE7\xE3o inv\xE1lida.");
  let rec;
  try {
    rec = app.findFirstRecordByFilter("inscricao_push", "endpoint = {:e}", {
      e: endpoint
    });
  } catch (e) {
    rec = new Record(app.findCollectionByNameOrId("inscricao_push"));
    rec.set("id", novoId());
  }
  rec.set("usuario_id", auth.id);
  rec.set("endpoint", endpoint);
  rec.set("p256dh", corpo.keys.p256dh);
  rec.set("auth", corpo.keys.auth);
  app.save(rec);
  return { ok: true };
}
function sairPush(app, auth, corpo) {
  var _a;
  for (const r2 of app.findRecordsByFilter("inscricao_push", "endpoint = {:e} && usuario_id = {:u}", "", 0, 0, { e: String((_a = corpo.endpoint) != null ? _a : ""), u: auth.id })) app.delete(r2);
  return { ok: true };
}
function testarPush(app, auth, corpo) {
  var _a;
  const minhas = app.findRecordsByFilter("inscricao_push", "usuario_id = {:u}", "", 0, 0, { u: auth.id });
  const desteAparelho = minhas.some((i) => {
    var _a2;
    return i.getString("endpoint") === String((_a2 = corpo.endpoint) != null ? _a2 : "");
  });
  if (!minhas.length) return { ok: false, motivo: "sem_inscricao", aparelhos: 0, desteAparelho };
  const atraso = Math.max(0, Math.min(60, Number(corpo.atraso) || 0));
  const envios = minhas.map((i) => ({
    inscricao: {
      endpoint: i.getString("endpoint"),
      keys: { p256dh: i.getString("p256dh"), auth: i.getString("auth") }
    },
    titulo: "Teste de aviso do CRAD",
    texto: "Se voc\xEA ouviu o som, os avisos com o app fechado est\xE3o funcionando.",
    rota: "/configuracoes"
  }));
  const url = ((_a = $os == null ? void 0 : $os.getenv) == null ? void 0 : _a.call($os, "CRADS_PUSH_URL")) || "http://127.0.0.1:8091/enviar";
  try {
    const r2 = $http.send({
      url,
      method: "POST",
      body: JSON.stringify({ envios, atraso }),
      headers: { "content-type": "application/json" },
      timeout: 5
    });
    if (r2.statusCode !== 200)
      return {
        ok: false,
        motivo: "carteiro",
        aparelhos: minhas.length,
        desteAparelho,
        detalhe: `carteiro respondeu ${r2.statusCode}`
      };
  } catch (err) {
    return {
      ok: false,
      motivo: "carteiro",
      aparelhos: minhas.length,
      desteAparelho,
      detalhe: String(err)
    };
  }
  auditar(app, {
    colecao: "inscricao_push",
    registro_id: auth.id,
    acao: "teste_aviso",
    antes: null,
    depois: { aparelhos: minhas.length, atraso },
    usuario_id: auth.id
  });
  return { ok: true, aparelhos: minhas.length, desteAparelho, atraso };
}
function enviosPush(app, nome, antesRec, depoisRec) {
  var _a;
  if (!existeColecao(nome)) return [];
  const col = colecao(nome);
  const depois = paraObjeto(col, depoisRec);
  const antes = antesRec ? paraObjeto(col, antesRec) : void 0;
  const porUsuario = /* @__PURE__ */ new Map();
  for (const i of app.findRecordsByFilter("inscricao_push", "id != ''", "", 0, 0)) {
    const u = i.getString("usuario_id");
    ((_a = porUsuario.get(u)) != null ? _a : porUsuario.set(u, []).get(u)).push(i);
  }
  const envios = [];
  for (const [usuarioId, inscricoes] of porUsuario) {
    const u = buscar(app, "users", usuarioId);
    if (!u) continue;
    const ctx = contextoDe(app, u);
    if (!podeLer(ctx, col, depois)) continue;
    const n2 = notificacaoPara(nome, antes, depois, ctx);
    if (!n2) continue;
    for (const i of inscricoes)
      envios.push(__spreadValues({
        inscricao: {
          endpoint: i.getString("endpoint"),
          keys: { p256dh: i.getString("p256dh"), auth: i.getString("auth") }
        }
      }, n2));
  }
  return envios;
}
var NOME_PERFIL = {
  coletor: "Coletor",
  viveirista: "Viveirista",
  gestor: "Gestor"
};
function textoPerfil(app, usuarioId, gestorGeral, solicitante, almox = "", autoriza = false) {
  var _a, _b;
  const nomeViveiro2 = (id) => {
    const v = buscar(app, "viveiro", id);
    return v ? v.getString("nome") : "viveiro";
  };
  const partes = [];
  const vinculos = app.findRecordsByFilter("usuario_viveiro", "usuario_id = {:u} && excluido = false", "", 0, 0, { u: usuarioId });
  for (const v of vinculos) partes.push(`${(_a = NOME_PERFIL[v.getString("perfil")]) != null ? _a : v.getString("perfil")} (${nomeViveiro2(v.getString("viveiro_id"))})`);
  const pedidos = app.findRecordsByFilter("pedido_acesso", "usuario_id = {:u} && excluido = false && situacao = 'pendente'", "", 0, 0, { u: usuarioId });
  for (const p of pedidos) partes.push(`${(_b = NOME_PERFIL[p.getString("perfil")]) != null ? _b : p.getString("perfil")} (${nomeViveiro2(p.getString("viveiro_id"))}, aguardando aprova\xE7\xE3o)`);
  partes.sort((a, b2) => a.localeCompare(b2, "pt-BR"));
  if (solicitante) partes.push("Solicitante");
  if (almox === "almoxarife") partes.push("Almoxarife");
  if (almox === "pede_almox") partes.push("Pede ao almoxarifado");
  if (autoriza) partes.push("Autoriza pedidos do almoxarifado");
  if (gestorGeral) partes.push("Administrador");
  return partes.length ? partes.join(" \xB7 ") : "Sem perfil";
}
function atualizarPerfil(app, usuarioId) {
  if (!usuarioId) return;
  let u;
  try {
    u = app.findRecordById("users", usuarioId);
  } catch (e) {
    return;
  }
  const texto = textoPerfil(app, usuarioId, u.getBool("gestor_geral"), u.getBool("solicitante"), u.getString("almox"), u.getBool("almox_autoriza"));
  if (u.getString("perfil") === texto) return;
  u.set("perfil", texto);
  app.unsafeWithoutHooks().save(u);
}
function atualizarPerfis(app) {
  const usuarios = app.findRecordsByFilter("users", "", "", 0, 0);
  for (const u of usuarios) atualizarPerfil(app, u.id);
  return usuarios.length;
}
var MANUAIS_INICIAIS = [
  {
    id: "manualpequiga03",
    titulo: "Germina\xE7\xE3o de Pequi",
    resumo: "Quebra de dorm\xEAncia dos caro\xE7os com \xE1cido giber\xE9lico (GA3): preparo, tratamento, semeadura e acompanhamento.",
    assunto: "germinacao",
    nome_cientifico: "Caryocar brasiliense",
    fonte: "PEREIRA, A. V. et al. Quebra da dorm\xEAncia de sementes de pequi. Planaltina, DF: Embrapa Cerrados, 2004 (Boletim de Pesquisa e Desenvolvimento, 136).",
    arquivo: "germinacao-pequi.pdf"
  }
];
function semearManuais(app, pasta, arquivoDe) {
  let n2 = 0;
  for (const m of MANUAIS_INICIAIS) {
    const jaTeve = buscar(app, "manual", m.id) || app.findRecordsByFilter("auditoria", "registro_id = {:r}", "", 1, 0, {
      r: m.id
    }).length;
    if (jaTeve) continue;
    app.runInTransaction((tx) => {
      const especie = tx.findRecordsByFilter("especie", "nome_cientifico = {:n} && excluido = false", "", 1, 0, { n: m.nome_cientifico })[0];
      const reg = {
        id: m.id,
        versao: 1,
        excluido: false,
        criado_no_aparelho_em: hojeISO(),
        titulo: m.titulo,
        resumo: m.resumo,
        assunto: m.assunto,
        fonte: m.fonte,
        especie_id: especie ? especie.id : null
      };
      const rec = gravar(tx, colecao("manual"), reg);
      rec.set("arquivo", arquivoDe(`${pasta}/${m.arquivo}`));
      tx.save(rec);
      auditar(tx, {
        colecao: "manual",
        registro_id: m.id,
        acao: "criar",
        antes: null,
        depois: { titulo: m.titulo, arquivo: m.arquivo },
        usuario_id: ""
      });
    });
    n2++;
  }
  return n2;
}
var soDigitos = (v) => String(v != null ? v : "").replace(/\D/g, "");
var NOME_DO_PAI = { lote_mudas: "lote de mudas", lote_sementes: "lote de sementes", doacao: "pedido", matriz: "\xE1rvore", coleta: "coleta", plantio: "plantio", especie: "esp\xE9cie", viveiro: "viveiro", pessoa: "pessoa" };
function paiAusente(app, nomeColecao, dados) {
  var _a, _b;
  if (!existeColecao(nomeColecao) || colecao(nomeColecao).natureza !== "evento") return null;
  for (const c of colecao(nomeColecao).campos) {
    if (c.tipo !== "ref" || !c.obrigatorio || !c.ref || c.ref === "especie" || !existeColecao(c.ref)) continue;
    const id = String((_a = dados[c.nome]) != null ? _a : "");
    if (id && !buscar(app, c.ref, id)) return `N\xE3o foi registrado porque o ${(_b = NOME_DO_PAI[c.ref]) != null ? _b : "cadastro"} de origem n\xE3o est\xE1 no servidor (foi recusado ou apagado). Confira e registre de novo.`;
  }
  return null;
}
function saidaAcimaDoSaldo(app, nomeColecao, dados) {
  var _a, _b, _c, _d, _e, _f, _g, _h;
  const doLote = (col, campo, id) => app.findRecordsByFilter(col, `${campo} = {:l} && excluido = false`, "", 0, 0, { l: id }).map((r2) => paraObjeto(colecao(col), r2));
  if (nomeColecao === "almox_mov" && (dados.tipo === "saida" || dados.tipo === "acerto" && Number(dados.quantidade) < 0)) {
    const id = String((_a = dados.item_id) != null ? _a : "");
    const item = buscar(app, "almox_item", id);
    if (!item) return null;
    const saldo = (_b = saldosAlmox(doLote("almox_mov", "item_id", id)).get(id)) != null ? _b : 0;
    const q = Math.abs(Number((_c = dados.quantidade) != null ? _c : 0));
    if (q > saldo + 1e-9) return `A ${dados.tipo === "saida" ? "sa\xEDda" : "baixa"} de ${quantidadeAlmox(q, item.getString("unidade"))} de ${item.getString("nome")} n\xE3o foi registrada: o almoxarifado tem ${quantidadeAlmox(Math.max(0, saldo), item.getString("unidade"))} (outra pessoa j\xE1 registrou uma sa\xEDda). Confira e registre de novo.`;
  }
  if (nomeColecao === "movimento_estoque_mudas" && ["perda", "saida_doacao", "transferencia"].includes(String(dados.tipo))) {
    const id = String((_d = dados.lote_mudas_id) != null ? _d : "");
    const lote = buscar(app, "lote_mudas", id);
    if (!lote) return null;
    const saldo = saldoMudas(doLote("movimento_estoque_mudas", "lote_mudas_id", id));
    const q = Math.abs(Number((_e = dados.quantidade) != null ? _e : 0));
    if (q > saldo)
      return `${dados.tipo === "perda" ? "A perda" : "A sa\xEDda"} de ${numBR(q)} mudas no lote ${lote.getString("codigo")} n\xE3o foi registrada: o lote tem ${numBR(Math.max(0, saldo))} mudas (outra pessoa j\xE1 registrou uma sa\xEDda). Confira o lote e registre de novo.`;
  }
  if (nomeColecao === "movimento_sementes" && (dados.tipo === "descarte" || dados.tipo === "teste")) {
    const id = String((_f = dados.lote_sementes_id) != null ? _f : "");
    const lote = buscar(app, "lote_sementes", id);
    if (!lote) return null;
    const b2 = bloqueioSaida(saldoSementes(doLote("movimento_sementes", "lote_sementes_id", id)), { g: Math.abs(Number((_g = dados.quantidade_g) != null ? _g : 0)), unid: Math.abs(Number((_h = dados.quantidade_unid) != null ? _h : 0)) });
    if (b2) return `O ${dados.tipo === "teste" ? "teste" : "descarte"} no lote ${lote.getString("codigo")} n\xE3o foi registrado: ${b2} (outra pessoa j\xE1 usou estas sementes). Confira o lote e registre de novo.`;
  }
  return null;
}
function acimaDoEstoque(app, viveiroId, itens) {
  var _a, _b;
  const ler = (n2, filtro, p) => app.findRecordsByFilter(n2, `${filtro} && excluido = false`, "", 0, 0, p).map((r2) => paraObjeto(colecao(n2), r2));
  const lotes = [...new Set(itens.map((i) => String(i.especie_id)))].flatMap((e) => ler("lote_mudas", "viveiro_id = {:v} && especie_id = {:e}", { v: viveiroId, e }));
  const doLote = (n2) => lotes.flatMap((l) => ler(n2, "lote_mudas_id = {:l}", { l: l.id }));
  const porLote = disponivelPorLote({ lotesMudas: lotes, movimentos: doLote("movimento_estoque_mudas"), reservas: doLote("reserva") });
  const porEspecie = /* @__PURE__ */ new Map();
  for (const l of lotes) if (porLote.has(l.id)) porEspecie.set(String(l.especie_id), ((_a = porEspecie.get(String(l.especie_id))) != null ? _a : 0) + ((_b = porLote.get(l.id)) != null ? _b : 0));
  const especies = new Set(itens.map((i) => String(i.especie_id)));
  const nomes = /* @__PURE__ */ new Map();
  for (const n2 of todos(app, "nome_popular")) if (especies.has(String(n2.especie_id)) && !nomes.has(String(n2.especie_id))) nomes.set(String(n2.especie_id), String(n2.nome));
  for (const e of especies)
    if (!nomes.has(e)) {
      const esp = buscar(app, "especie", e);
      if (esp) nomes.set(e, String(esp.get("nome_cientifico")));
    }
  const pedidos = [...especies].map((e) => ({
    especie_id: e,
    quantidade: itens.filter((i) => String(i.especie_id) === e).reduce((s, i) => s + (Number(i.qtd_pedida) || 0), 0)
  }));
  return bloqueiosPedido(pedidos, porEspecie, nomes).filter((b2) => b2.startsWith("H\xE1 "));
}
function pedidosDaPessoa(app, usuarioId, pessoaId) {
  const pessoas = new Set(pessoaId ? [pessoaId] : []);
  if (usuarioId) for (const p of app.findRecordsByFilter("pessoa", "usuario_id = {:u} && excluido = false", "", 0, 0, { u: usuarioId })) pessoas.add(p.id);
  const documentos = /* @__PURE__ */ new Set();
  for (const id of pessoas)
    for (const dp of app.findRecordsByFilter("dados_pessoais", "pessoa_id = {:p}", "", 0, 0, { p: id })) {
      const doc = soDigitos(dp.getString("documento"));
      if (doc.length >= 11) documentos.add(doc);
    }
  if (documentos.size) {
    for (const dp of todos(app, "dados_pessoais")) if (documentos.has(soDigitos(dp.documento))) pessoas.add(String(dp.pessoa_id));
  }
  return todos(app, "doacao").filter((d2) => usuarioId && d2.solicitante_usuario_id === usuarioId || pessoas.has(String(d2.solicitante_pessoa_id)));
}
function pendenciasPlantio(app, usuarioId, pessoaId) {
  const doacoes = pedidosDaPessoa(app, usuarioId, pessoaId);
  if (!doacoes.some((d2) => d2.situacao === "retirada")) return [];
  const ids = new Set(doacoes.map((d2) => d2.id));
  const plantios = todos(app, "plantio").filter((p) => ids.has(String(p.doacao_id)));
  const dosPlantios = new Set(plantios.map((p) => p.id));
  const fotos = todos(app, "foto").filter((f) => f.entidade === "plantio" && dosPlantios.has(String(f.registro_id)));
  const historico = todos(app, "doacao_programa_historico").filter((h) => ids.has(String(h.doacao_id)));
  return retiradasSemComprovacao(doacoes, plantios, fotos, historico);
}
function consultarPendenciasPlantio(app, auth, corpo) {
  const ctx = contextoDe(app, auth);
  const documento = soDigitos(corpo.documento);
  let pendentes;
  if (documento) {
    const equipe2 = ctx.gestorGeral || Object.values(ctx.perfisPorViveiro).some((ps) => ps.length > 0);
    if (!equipe2) throw new Error("S\xF3 a equipe consulta pelo documento.");
    const pessoa = todos(app, "dados_pessoais").find((dp) => soDigitos(dp.documento) === documento);
    pendentes = pessoa ? pendenciasPlantio(app, "", String(pessoa.pessoa_id)) : [];
  } else pendentes = pendenciasPlantio(app, auth.id, "");
  return {
    pendentes: pendentes.map((d2) => {
      var _a;
      return {
        id: d2.id,
        codigo: String((_a = d2.codigo) != null ? _a : "")
      };
    }),
    mensagem: pendentes.length ? mensagemSemComprovacao(pendentes) : ""
  };
}
function avisarPush(app, nome, antesRec, depoisRec) {
  var _a, _b, _c;
  try {
    const envios = enviosPush(app, nome, antesRec, depoisRec);
    if (!envios.length) return 0;
    const url = ((_a = $os == null ? void 0 : $os.getenv) == null ? void 0 : _a.call($os, "CRADS_PUSH_URL")) || "http://127.0.0.1:8091/enviar";
    const r2 = $http.send({
      url,
      method: "POST",
      body: JSON.stringify({ envios }),
      headers: { "content-type": "application/json" },
      timeout: 5
    });
    const mortas = (_c = (_b = r2 == null ? void 0 : r2.json) == null ? void 0 : _b.mortas) != null ? _c : [];
    for (const e of mortas) for (const rec of app.findRecordsByFilter("inscricao_push", "endpoint = {:e}", "", 0, 0, { e })) app.delete(rec);
    return envios.length;
  } catch (err) {
    console.log("aviso no celular n\xE3o enviado: " + String(err));
    return 0;
  }
}
function loteAutomatico(app, coletaId) {
  let criado = null;
  app.runInTransaction((tx) => {
    var _a, _b, _c, _d, _e, _f;
    const rec = buscar(tx, "coleta", coletaId);
    if (!rec || rec.getBool("excluido")) return;
    const coleta = paraObjeto(colecao("coleta"), rec);
    if (tx.findRecordsByFilter("lote_sementes_coleta", "coleta_id = {:c} && excluido = false", "", 1, 0, { c: coletaId }).length) return;
    let especie = String((_a = coleta.especie_id) != null ? _a : "");
    if (!especie && coleta.matriz_id) especie = (_c = (_b = buscar(tx, "matriz", String(coleta.matriz_id))) == null ? void 0 : _b.getString("especie_id")) != null ? _c : "";
    if (!especie) return;
    const l = loteDaColeta(coleta);
    const autor = String((_d = coleta.criado_por) != null ? _d : "");
    const viveiroId = String((_e = coleta.viveiro_id) != null ? _e : "");
    const ano = Number(l.data_formacao.slice(0, 4)) || (/* @__PURE__ */ new Date()).getFullYear();
    const lote = __spreadProps(__spreadValues({
      id: novoId()
    }, controle(autor, viveiroId)), {
      codigo: formatarCodigo("LS", ano, reservarNumeros(tx, "LS", ano, 1).inicio),
      especie_id: especie,
      origem: "coleta",
      observacao_origem: l.observacao,
      data_formacao: l.data_formacao,
      peso_g: l.peso_g,
      // a medida da coleta: é nela que o lote é transferido
      material: coleta.material === "fruto" ? "fruto" : "semente",
      material_unidade: ["g", "kg", "litros", "frutos", "unidades"].includes(String(coleta.unidade)) ? coleta.unidade : null,
      material_qtd: Number(coleta.quantidade) || null,
      situacao: "armazenado"
    });
    gravar(tx, colecao("lote_sementes"), lote);
    gravar(tx, colecao("lote_sementes_coleta"), __spreadProps(__spreadValues({
      id: novoId()
    }, controle(autor, viveiroId)), {
      lote_sementes_id: lote.id,
      coleta_id: coletaId,
      quantidade: (_f = coleta.quantidade) != null ? _f : null
    }));
    gravar(tx, colecao("movimento_sementes"), __spreadProps(__spreadValues({
      id: novoId()
    }, controle(autor, viveiroId)), {
      lote_sementes_id: lote.id,
      tipo: "entrada",
      quantidade_g: l.entrada_g,
      quantidade_unid: l.entrada_unid || null,
      data: l.data_formacao,
      observacao: l.observacao
    }));
    auditar(tx, {
      colecao: "lote_sementes",
      registro_id: lote.id,
      acao: "lote_automatico",
      antes: null,
      depois: { coleta: coletaId, codigo: lote.codigo },
      usuario_id: autor
    });
    criado = lote.id;
  });
  return criado;
}
function lotesAutomaticosPendentes(app, filtro = "excluido = false") {
  let n2 = 0;
  for (const c of app.findRecordsByFilter("coleta", filtro, "created", 0, 0)) {
    try {
      if (loteAutomatico(app, c.id)) n2++;
    } catch (err) {
      console.log("lote autom\xE1tico n\xE3o criado para a coleta " + c.id + ": " + String(err));
    }
  }
  return n2;
}
function exigirPermissaoEspecies(app, auth) {
  if (!temPermissao(contextoDe(app, auth), "especies")) throw new Error("S\xF3 quem cuida das esp\xE9cies pode atualizar a lista oficial.");
}
var ESPERA_TERMO_MS = 6 * 36e5;
var MAX_TENTATIVAS_EMAIL = 6;
var VALIDADE_EMAIL_MS = 15 * 24 * 36e5;
function enfileirarEmailRetirada(app, retirada) {
  var _a;
  if (app.findRecordsByFilter("email_fila", "retirada_id = {:r}", "", 1, 0, {
    r: retirada.id
  }).length)
    return;
  const rec = new Record(app.findCollectionByNameOrId("email_fila"));
  rec.set("id", novoId());
  rec.set("retirada_id", retirada.id);
  rec.set("doacao_id", String((_a = retirada.doacao_id) != null ? _a : ""));
  rec.set("situacao", "aguardando");
  rec.set("tentativas", 0);
  app.save(rec);
}
function assinaturaDe(app, usuarioId, viveiro = "") {
  var _a, _b, _c, _d, _e, _f, _g, _h;
  const u = usuarioId ? buscar(app, "users", usuarioId) : null;
  const nome = String((_a = u == null ? void 0 : u.getString("name")) != null ? _a : "").trim() || "Equipe do CRAD";
  let a = {};
  try {
    a = (_b = JSON.parse(String((u == null ? void 0 : u.getString("assinatura_email")) || "null"))) != null ? _b : {};
  } catch (e) {
    a = {};
  }
  if (a && String((_c = a.nome) != null ? _c : "").trim())
    return {
      nome: String(a.nome),
      cargo: String((_d = a.cargo) != null ? _d : ""),
      linhas: String((_e = a.linhas) != null ? _e : ""),
      site: String((_f = a.site) != null ? _f : ""),
      telefone: String((_g = a.telefone) != null ? _g : "")
    };
  return {
    nome,
    linhas: [viveiro, "Centro de Recupera\xE7\xE3o de \xC1reas Degradadas (CRAD)"].filter(Boolean).join("\n"),
    telefone: String((_h = a == null ? void 0 : a.telefone) != null ? _h : "")
  };
}
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function deBase64(s) {
  var _a, _b;
  const limpo = s.replace(/[^A-Za-z0-9+/]/g, "");
  const out = [];
  for (let i = 0; i + 1 < limpo.length; i += 4) {
    const n2 = B64.indexOf(limpo[i]) << 18 | B64.indexOf(limpo[i + 1]) << 12 | (B64.indexOf((_a = limpo[i + 2]) != null ? _a : "A") & 63) << 6 | B64.indexOf((_b = limpo[i + 3]) != null ? _b : "A") & 63;
    out.push(n2 >> 16 & 255);
    if (i + 2 < limpo.length) out.push(n2 >> 8 & 255);
    if (i + 3 < limpo.length) out.push(n2 & 255);
  }
  return out;
}
function logomarcaEmBytes(app) {
  var _a;
  const v = logomarcaPublica(app).logomarca;
  const m = /^data:image\/(png|jpeg);base64,(.+)$/.exec(String((_a = v == null ? void 0 : v.imagem) != null ? _a : ""));
  return m ? {
    bytes: deBase64(m[2]),
    nome: m[1] === "jpeg" ? "logomarca.jpg" : "logomarca.png"
  } : null;
}
function mailerConfigurado(app) {
  var _a, _b;
  const st = app.settings();
  return !!((_a = st == null ? void 0 : st.smtp) == null ? void 0 : _a.enabled) && !!((_b = st == null ? void 0 : st.meta) == null ? void 0 : _b.senderAddress);
}
function mandarEmail(app, para, conteudo, logo, anexos = []) {
  const st = app.settings();
  const fsys = app.newFilesystem();
  const abertos = [];
  const temporario = logo ? `crads_email/${novoId()}-${logo.nome}` : "";
  try {
    const msg = new MailerMessage({
      from: {
        address: st.meta.senderAddress,
        name: st.meta.senderName || "CRAD"
      },
      to: [{ address: para }],
      subject: conteudo.assunto,
      html: logo ? conteudo.html.split("cid:logomarca").join(`cid:${logo.nome}`) : conteudo.html,
      text: conteudo.texto
    });
    if (logo) {
      fsys.upload(logo.bytes, temporario);
      const r2 = fsys.getReader(temporario);
      abertos.push(r2);
      msg.inlineAttachments = { [logo.nome]: r2 };
    }
    if (anexos.length) {
      const att = {};
      for (const a of anexos) {
        const r2 = fsys.getReader(a.chave);
        abertos.push(r2);
        att[a.nome] = r2;
      }
      msg.attachments = att;
    }
    app.newMailClient().send(msg);
  } finally {
    for (const r2 of abertos) {
      try {
        r2.close();
      } catch (e) {
      }
    }
    if (temporario) {
      try {
        fsys.delete(temporario);
      } catch (e) {
      }
    }
    fsys.close();
  }
}
function enviarEmailsPendentes(app, agora = hojeISO(), soRetirada = "", forcar = false) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i;
  const r2 = {
    enviados: 0,
    dispensados: 0,
    sem_email: 0,
    falhas: 0,
    aguardando: 0
  };
  const fila = app.findRecordsByFilter("email_fila", soRetirada ? "situacao = 'aguardando' && retirada_id = {:r}" : "situacao = 'aguardando'", "created", 50, 0, { r: soRetirada });
  for (const item of fila) {
    const marcar = (situacao, extra = {}) => {
      item.set("situacao", situacao);
      for (const [k, v] of Object.entries(extra)) item.set(k, v);
      app.save(item);
    };
    const ret = buscar(app, "retirada", item.getString("retirada_id"));
    const doacaoRec = buscar(app, "doacao", item.getString("doacao_id"));
    if (!ret || ret.getBool("excluido") || !doacaoRec || doacaoRec.getBool("excluido")) {
      marcar("cancelado", { erro: "A retirada ou o pedido foi apagado." });
      continue;
    }
    const doacao = paraObjeto(colecao("doacao"), doacaoRec);
    if (marcadaNoPrograma(todos(app, "doacao_programa_historico"), doacao.id, PROGRAMA_SEM_COMPROVACAO)) {
      marcar("dispensado", {
        erro: "Plantando \xC1gua: n\xE3o precisa comprovar o plantio."
      });
      r2.dispensados++;
      continue;
    }
    let para = "";
    if (doacao.solicitante_usuario_id) para = String((_b = (_a = buscar(app, "users", String(doacao.solicitante_usuario_id))) == null ? void 0 : _a.getString("email")) != null ? _b : "");
    if (!emailValido(para) && doacao.solicitante_pessoa_id) {
      const dp = app.findRecordsByFilter("dados_pessoais", "pessoa_id = {:p} && excluido = false", "", 1, 0, { p: String(doacao.solicitante_pessoa_id) })[0];
      para = String((_c = dp == null ? void 0 : dp.getString("email")) != null ? _c : "").trim();
    }
    if (!emailValido(para)) {
      marcar("sem_email", { erro: "Quem pediu n\xE3o tem e-mail registrado." });
      r2.sem_email++;
      continue;
    }
    const termo = ret.getString("termo_pdf");
    const criada = new Date(String(ret.getString("created")).replace(" ", "T")).getTime();
    if (!forcar && new Date(agora).getTime() - criada > VALIDADE_EMAIL_MS) {
      marcar("cancelado", {
        erro: "Retirada com mais de 15 dias: o e-mail n\xE3o foi mandado."
      });
      continue;
    }
    if (!forcar && !termo && new Date(agora).getTime() - criada < ESPERA_TERMO_MS) {
      r2.aguardando++;
      continue;
    }
    if (!mailerConfigurado(app)) {
      item.set("erro", "O envio de e-mail ainda n\xE3o est\xE1 configurado no servidor (Settings \u2192 Mail settings).");
      app.save(item);
      r2.aguardando++;
      continue;
    }
    try {
      const viveiro = String((_e = (_d = buscar(app, "viveiro", String(doacao.viveiro_id))) == null ? void 0 : _d.getString("nome")) != null ? _e : "");
      const nomes = /* @__PURE__ */ new Map();
      for (const n2 of todos(app, "nome_popular")) if (!nomes.has(String(n2.especie_id))) nomes.set(String(n2.especie_id), String(n2.nome));
      const itens = todos(app, "doacao_item").filter((i) => {
        var _a2;
        return i.doacao_id === doacao.id && Number((_a2 = i.qtd_entregue) != null ? _a2 : 0) > 0;
      }).map((i) => {
        var _a2, _b2, _c2;
        return {
          especie: (_c2 = nomes.get(String(i.especie_id))) != null ? _c2 : String((_b2 = (_a2 = buscar(app, "especie", String(i.especie_id))) == null ? void 0 : _a2.getString("nome_cientifico")) != null ? _b2 : ""),
          quantidade: Number(i.qtd_entregue)
        };
      });
      const quem = ret.getString("entregue_por") || ret.getString("criado_por");
      const logo = logomarcaEmBytes(app);
      const conteudo = emailRetirada({
        codigo: String((_f = doacao.codigo) != null ? _f : ""),
        data: String(ret.getString("data") || agora).slice(0, 10),
        viveiro,
        itens,
        local: String((_g = doacao.local_plantio) != null ? _g : ""),
        recebedor: ret.getString("recebedor_nome"),
        linkApp: String((_h = lerParametro(app, "endereco_app")) != null ? _h : ""),
        assinatura: assinaturaDe(app, quem, viveiro),
        comLogomarca: !!logo,
        comTermo: !!termo
      });
      mandarEmail(
        app,
        para,
        conteudo,
        logo,
        termo ? [
          {
            nome: `termo-${String((_i = doacao.codigo) != null ? _i : "entrega")}.pdf`,
            chave: `${ret.baseFilesPath()}/${termo}`
          }
        ] : []
      );
      marcar("enviado", { para, enviado_em: agora, erro: "" });
      auditar(app, {
        colecao: "doacao",
        registro_id: doacao.id,
        acao: "enviar_email",
        antes: null,
        depois: { para, assunto: conteudo.assunto, termo_anexado: !!termo },
        usuario_id: "sistema"
      });
      r2.enviados++;
    } catch (err) {
      const tentativas = item.getInt("tentativas") + 1;
      marcar(tentativas >= MAX_TENTATIVAS_EMAIL ? "falhou" : "aguardando", {
        tentativas,
        erro: String(err).slice(0, 500)
      });
      r2.falhas++;
    }
  }
  return r2;
}
var ehEquipe = (ctx) => {
  var _a;
  return ctx.gestorGeral || Object.values((_a = ctx.perfisPorViveiro) != null ? _a : {}).some((ps) => ps.includes("viveirista") || ps.includes("gestor"));
};
function minhaAssinatura(app, auth, nova) {
  const ctx = contextoDe(app, auth);
  if (!ehEquipe(ctx)) throw new Error("S\xF3 a equipe do viveiro tem assinatura nos e-mails.");
  if (nova) {
    const corta = (v, n2) => String(v != null ? v : "").trim().slice(0, n2);
    const a = {
      nome: corta(nova.nome, 120),
      cargo: corta(nova.cargo, 160),
      linhas: corta(nova.linhas, 1200),
      site: corta(nova.site, 200),
      telefone: corta(nova.telefone, 40)
    };
    if (!a.nome) throw new Error("Escreva o nome que vai na assinatura.");
    const u = app.findRecordById("users", auth.id);
    u.set("assinatura_email", a);
    app.save(u);
    auditar(app, {
      colecao: "users",
      registro_id: auth.id,
      acao: "assinatura_email",
      antes: null,
      depois: a,
      usuario_id: auth.id
    });
  }
  return assinaturaDe(app, auth.id);
}
function testarEmail(app, auth) {
  const ctx = contextoDe(app, auth);
  if (!ehEquipe(ctx)) throw new Error("S\xF3 a equipe do viveiro pode testar o e-mail.");
  if (!mailerConfigurado(app)) throw new Error("O envio de e-mail ainda n\xE3o est\xE1 configurado no servidor (Settings \u2192 Mail settings).");
  const para = String(auth.getString("email"));
  const logo = logomarcaEmBytes(app);
  mandarEmail(app, para, emailTeste(assinaturaDe(app, auth.id), !!logo), logo);
  return { ok: true, para };
}
function esqueciSenha(app, email, endereco) {
  const mensagem = "Se este e-mail tem conta no CRAD, chega nele em alguns minutos um link para criar uma senha nova. Olhe tamb\xE9m a pasta Spam.";
  const alvo = String(email != null ? email : "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(alvo)) throw new Error("Escreva o e-mail da sua conta.");
  if (!mailerConfigurado(app)) throw new Error("O envio de e-mail ainda n\xE3o est\xE1 configurado no servidor. Pe\xE7a ao gestor do CRAD para trocar a sua senha.");
  let usuario = null;
  try {
    usuario = app.findAuthRecordByEmail("users", alvo);
  } catch (e) {
    usuario = null;
  }
  if (!usuario) return { ok: true, mensagem };
  const desde = new Date(Date.now() - 2 * 6e4).toISOString().replace("T", " ");
  const recentes = app.findRecordsByFilter("auditoria", "colecao = 'users' && registro_id = {:id} && acao = 'pedido_nova_senha' && created > {:t}", "", 1, 0, { id: usuario.id, t: desde });
  if (recentes.length) return { ok: true, mensagem };
  const base = String(endereco || "").replace(/\/$/, "");
  const token = usuario.newPasswordResetToken();
  const link2 = `${base}/_/#/auth/confirm-password-reset/${token}`;
  const nome = String(usuario.getString("name") || "").trim();
  const texto = `${nome ? `Ol\xE1, ${nome}.` : "Ol\xE1."}

Algu\xE9m pediu para criar uma senha nova para a sua conta no app CRAD.
Para criar a senha nova, abra este link (vale por 30 minutos):
${link2}

Se n\xE3o foi voc\xEA, n\xE3o precisa fazer nada: a sua senha continua a mesma.`;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const html = `<p>${esc(nome ? `Ol\xE1, ${nome}.` : "Ol\xE1.")}</p><p>Algu\xE9m pediu para criar uma senha nova para a sua conta no app CRAD.</p><p><a href="${esc(link2)}" style="display:inline-block;padding:12px 20px;background:#48672f;color:#fff;border-radius:8px;text-decoration:none">Criar senha nova</a></p><p>O link vale por 30 minutos.</p><p>Se n\xE3o foi voc\xEA, n\xE3o precisa fazer nada: a sua senha continua a mesma.</p>`;
  mandarEmail(app, alvo, { assunto: "CRAD: criar uma senha nova", html, texto }, null);
  auditar(app, { colecao: "users", registro_id: usuario.id, acao: "pedido_nova_senha", antes: null, depois: null, usuario_id: usuario.id });
  return { ok: true, mensagem };
}
var ROTULO_EMAIL = {
  sem_retirada: "O pedido ainda n\xE3o tem a retirada registrada no servidor.",
  sem_registro: "Esta retirada n\xE3o entrou na fila de e-mail (foi registrada antes da atualiza\xE7\xE3o do servidor). Toque em \u201CEnviar o e-mail agora\u201D.",
  aguardando: "Na fila: sai em at\xE9 5 minutos (espera o termo em PDF chegar do aparelho por at\xE9 6 horas).",
  enviado: "E-mail enviado.",
  sem_email: "Quem pediu n\xE3o tem e-mail registrado. Escreva o e-mail e toque em \u201CEnviar o e-mail agora\u201D.",
  dispensado: "Plantando \xC1gua: este pedido n\xE3o recebe o e-mail (n\xE3o precisa comprovar o plantio).",
  cancelado: "N\xE3o foi mandado.",
  falhou: "O envio falhou v\xE1rias vezes."
};
var mascarar = (e) => e.replace(/^(.{2}).*(@.*)$/, "$1***$2");
function retiradaDoPedido(app, doacaoId) {
  var _a;
  return (_a = app.findRecordsByFilter("retirada", "doacao_id = {:d} && excluido = false", "-created", 1, 0, { d: doacaoId })[0]) != null ? _a : null;
}
function estadoEmailDoacao(app, auth, id) {
  var _a;
  const ctx = contextoDe(app, auth);
  const rec = buscar(app, "doacao", id);
  if (!rec || rec.getBool("excluido")) throw new Error("Pedido n\xE3o encontrado.");
  if (!temPermissao(ctx, "retirada", rec.getString("viveiro_id"))) throw new Error("Voc\xEA n\xE3o tem permiss\xE3o para ver o e-mail deste pedido.");
  const ret = retiradaDoPedido(app, id);
  const configurado = mailerConfigurado(app);
  if (!ret)
    return {
      situacao: "sem_retirada",
      texto: ROTULO_EMAIL.sem_retirada,
      configurado
    };
  const item = app.findRecordsByFilter("email_fila", "retirada_id = {:r}", "", 1, 0, { r: ret.id })[0];
  if (!item)
    return {
      situacao: "sem_registro",
      texto: ROTULO_EMAIL.sem_registro,
      configurado
    };
  const situacao = item.getString("situacao");
  const para = item.getString("para");
  const erro = item.getString("erro");
  return {
    situacao,
    texto: [(_a = ROTULO_EMAIL[situacao]) != null ? _a : situacao, situacao !== "enviado" && erro ? `Motivo: ${erro}` : ""].filter(Boolean).join(" "),
    para: para ? ctx.gestorGeral ? para : mascarar(para) : "",
    enviado_em: item.getString("enviado_em"),
    tentativas: item.getInt("tentativas"),
    configurado
  };
}
function enviarEmailDoacaoAgora(app, auth, id, corpo) {
  var _a, _b;
  const ctx = contextoDe(app, auth);
  const rec = buscar(app, "doacao", id);
  if (!rec || rec.getBool("excluido")) throw new Error("Pedido n\xE3o encontrado.");
  if (!temPermissao(ctx, "retirada", rec.getString("viveiro_id"))) throw new Error("Voc\xEA n\xE3o tem permiss\xE3o para mandar o e-mail deste pedido.");
  if (marcadaNoPrograma(todos(app, "doacao_programa_historico"), id, PROGRAMA_SEM_COMPROVACAO)) throw new Error(ROTULO_EMAIL.dispensado);
  if (!mailerConfigurado(app)) throw new Error("O envio de e-mail ainda n\xE3o est\xE1 configurado no servidor (Settings \u2192 Mail settings).");
  const ret = retiradaDoPedido(app, id);
  if (!ret) throw new Error(ROTULO_EMAIL.sem_retirada);
  const email = String((_a = corpo.email) != null ? _a : "").trim();
  if (email) {
    if (!emailValido(email)) throw new Error("Confira o e-mail.");
    const pessoaId = rec.getString("solicitante_pessoa_id");
    const dp = app.findRecordsByFilter("dados_pessoais", "pessoa_id = {:p} && excluido = false", "-created", 1, 0, { p: pessoaId })[0];
    const base = dp ? paraObjeto(colecao("dados_pessoais"), dp) : {
      id: novoId(),
      versao: 0,
      excluido: false,
      criado_por: ctx.id,
      criado_no_aparelho_em: hojeISO(),
      pessoa_id: pessoaId
    };
    gravar(app, colecao("dados_pessoais"), __spreadProps(__spreadValues({}, base), {
      email,
      versao: Number((_b = base.versao) != null ? _b : 0) + 1,
      atualizado_por: ctx.id
    }));
  }
  enfileirarEmailRetirada(app, paraObjeto(colecao("retirada"), ret));
  const item = app.findRecordsByFilter("email_fila", "retirada_id = {:r}", "", 1, 0, { r: ret.id })[0];
  item.set("situacao", "aguardando");
  item.set("tentativas", 0);
  item.set("erro", "");
  app.save(item);
  auditar(app, {
    colecao: "doacao",
    registro_id: id,
    acao: "reenviar_email",
    antes: null,
    depois: { email_informado: !!email },
    usuario_id: ctx.id
  });
  enviarEmailsPendentes(app, hojeISO(), ret.id, true);
  return estadoEmailDoacao(app, auth, id);
}
var PERMISSAO_TRANSFERENCIA = {
  sementes: "lotes_sementes",
  mudas: "producao"
};
function nomeViveiro(app, id) {
  var _a, _b;
  return String((_b = (_a = buscar(app, "viveiro", id)) == null ? void 0 : _a.getString("nome")) != null ? _b : "");
}
function nomesDasEspecies(app) {
  const nomes = /* @__PURE__ */ new Map();
  for (const n2 of todos(app, "nome_popular")) if (!nomes.has(String(n2.especie_id))) nomes.set(String(n2.especie_id), String(n2.nome));
  return (id) => {
    var _a, _b, _c;
    return (_c = nomes.get(id)) != null ? _c : String((_b = (_a = buscar(app, "especie", id)) == null ? void 0 : _a.getString("nome_cientifico")) != null ? _b : "");
  };
}
function estoqueAgora(app) {
  return estoqueDosViveiros(
    {
      lotesSementes: todos(app, "lote_sementes"),
      movimentosSementes: todos(app, "movimento_sementes"),
      coletas: todos(app, "coleta"),
      lotesSementesColeta: todos(app, "lote_sementes_coleta"),
      lotesMudas: todos(app, "lote_mudas"),
      movimentosMudas: todos(app, "movimento_estoque_mudas"),
      reservas: todos(app, "reserva")
    }
  );
}
function estoquesParaTransferir(app, auth) {
  const ctx = contextoDe(app, auth);
  if (!ehEquipe(ctx)) throw new Error("S\xF3 a equipe dos viveiros v\xEA o estoque dos outros viveiros.");
  const nome = nomesDasEspecies(app);
  const e = estoqueAgora(app);
  const comNome = (l) => __spreadProps(__spreadValues({}, l), {
    especie: nome(l.especie_id)
  });
  return {
    viveiros: todos(app, "viveiro").filter((v) => v.ativo !== false).map((v) => {
      var _a, _b;
      return {
        id: v.id,
        nome: String(v.nome),
        sigla: String((_a = v.sigla) != null ? _a : ""),
        telefone: String((_b = v.telefone) != null ? _b : "")
      };
    }).sort((a, b2) => a.nome.localeCompare(b2.nome, "pt-BR")),
    sementes: e.sementes.map(comNome),
    mudas: e.mudas.map(comNome),
    contatos: contatosDaEquipe(app),
    coletas_sem_lote: coletasSemLote(app),
    bancos: situacaoDosBancos(app, e.sementes)
  };
}
function situacaoDosBancos(app, comSaldo) {
  var _a;
  const out = {};
  const de = (v) => {
    var _a2, _b;
    return (_b = out[_a2 = String(v != null ? v : "")]) != null ? _b : out[_a2] = { coletas: 0, lotes: 0, com_saldo: 0, acabaram: 0, sem_especie: 0, esperando_lote: 0 };
  };
  const ligadas = new Set(todos(app, "lote_sementes_coleta").map((l) => String(l.coleta_id)));
  const especieDa = new Map(todos(app, "matriz").map((m) => {
    var _a2;
    return [m.id, String((_a2 = m.especie_id) != null ? _a2 : "")];
  }));
  for (const c of todos(app, "coleta")) {
    const x = de(c.viveiro_id);
    x.coletas++;
    if (ligadas.has(c.id)) continue;
    if (c.especie_id || especieDa.get(String((_a = c.matriz_id) != null ? _a : ""))) x.esperando_lote++;
    else x.sem_especie++;
  }
  const saldo = new Set(comSaldo.map((l) => l.lote_id));
  for (const l of todos(app, "lote_sementes")) {
    const x = de(l.viveiro_id);
    x.lotes++;
    if (saldo.has(l.id)) x.com_saldo++;
    else x.acabaram++;
  }
  return out;
}
var ROTULO_PERFIL_CONTATO = { gestor: "gestor", viveirista: "viveirista", coletor: "coletor" };
function contatosDaEquipe(app) {
  var _a;
  const out = [];
  const visto = /* @__PURE__ */ new Set();
  for (const v of app.findRecordsByFilter("usuario_viveiro", "excluido = false", "", 0, 0)) {
    const perfil = v.getString("perfil");
    if (!ROTULO_PERFIL_CONTATO[perfil]) continue;
    const uid = v.getString("usuario_id");
    const viv = v.getString("viveiro_id");
    if (visto.has(uid + viv)) continue;
    const u = buscar(app, "users", uid);
    if (!u) continue;
    const a = assinaturaDe(app, uid);
    if (!String((_a = a.telefone) != null ? _a : "").trim()) continue;
    visto.add(uid + viv);
    out.push({ viveiro_id: viv, nome: String(u.getString("name") || a.nome), perfil: ROTULO_PERFIL_CONTATO[perfil], telefone: String(a.telefone) });
  }
  return out.sort((x, y) => x.nome.localeCompare(y.nome, "pt-BR"));
}
function coletasSemLote(app) {
  var _a, _b, _c;
  const ligadas = new Set(todos(app, "lote_sementes_coleta").map((l) => String(l.coleta_id)));
  const especieDa = new Map(todos(app, "matriz").map((m) => {
    var _a2;
    return [m.id, String((_a2 = m.especie_id) != null ? _a2 : "")];
  }));
  const n2 = {};
  for (const c of todos(app, "coleta")) {
    if (ligadas.has(c.id)) continue;
    if (c.especie_id || especieDa.get(String((_a = c.matriz_id) != null ? _a : ""))) continue;
    const v = String((_b = c.viveiro_id) != null ? _b : "");
    n2[v] = ((_c = n2[v]) != null ? _c : 0) + 1;
  }
  return n2;
}
function loteParaTransferir(app, tipo, loteId) {
  const lote = (tipo === "sementes" ? estoqueAgora(app).sementes : estoqueAgora(app).mudas).find((l) => l.lote_id === loteId);
  if (!lote) throw new Error(tipo === "sementes" ? "Este lote de sementes n\xE3o tem saldo (ou n\xE3o existe)." : "Este lote de mudas n\xE3o tem mudas (ou n\xE3o existe).");
  return lote;
}
var controleDe = (ctx, viveiroId) => __spreadValues({
  versao: 1,
  excluido: false,
  criado_por: ctx.id,
  atualizado_por: ctx.id,
  criado_no_aparelho_em: hojeISO()
}, viveiroId ? { viveiro_id: viveiroId } : {});
function enviarTransferenciaEm(tx, auth, corpo) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i;
  const ctx = contextoDe(tx, auth);
  const tipo = corpo.tipo === "mudas" ? "mudas" : "sementes";
  const lote = loteParaTransferir(tx, tipo, String((_a = corpo.lote_origem_id) != null ? _a : ""));
  if (!temPermissao(ctx, PERMISSAO_TRANSFERENCIA[tipo], lote.viveiro_id)) throw new Error("Voc\xEA n\xE3o tem permiss\xE3o para enviar deste viveiro.");
  const destino = String((_b = corpo.viveiro_destino_id) != null ? _b : "");
  const recDestino = buscar(tx, "viveiro", destino);
  if (!recDestino || recDestino.getBool("excluido")) throw new Error("Escolha o viveiro de destino.");
  if (destino === lote.viveiro_id) throw new Error("Escolha outro viveiro (o lote j\xE1 \xE9 deste).");
  let q;
  if (tipo === "sementes") {
    const n2 = Number((_c = corpo.quantidade) != null ? _c : 0);
    const erro = bloqueioMaterial(lote, n2);
    if (erro) throw new Error(erro);
    q = __spreadProps(__spreadValues({}, quantidadesDoEnvio(lote, n2)), { quantidade_mudas: 0 });
  } else {
    const erro = bloqueioQuantidade("mudas", { mudas: corpo.quantidade_mudas }, podeSair(lote, "mudas"));
    if (erro) throw new Error(erro);
    q = { quantidade_g: 0, quantidade_unid: 0, quantidade_material: 0, quantidade_mudas: Number(corpo.quantidade_mudas) };
  }
  const medida = tipo === "sementes" ? { quantidade: Number(corpo.quantidade), unidade: (_d = lote.unidade) != null ? _d : "g", material: (_e = lote.material) != null ? _e : "semente" } : {};
  const nomeDestino = nomeViveiro(tx, destino);
  const nomeOrigem = nomeViveiro(tx, lote.viveiro_id);
  const hoje = hojeISO().slice(0, 10);
  let r2 = {};
  {
    if (tipo === "sementes")
      gravar(tx, colecao("movimento_sementes"), __spreadProps(__spreadValues({
        id: novoId()
      }, controleDe(ctx, lote.viveiro_id)), {
        lote_sementes_id: lote.lote_id,
        tipo: "transferencia",
        quantidade_g: q.quantidade_g || null,
        quantidade_unid: q.quantidade_unid || null,
        quantidade_material: q.quantidade_material || null,
        data: hoje,
        observacao: `Enviado para ${nomeDestino}: ${descreverMaterial((_f = lote.material) != null ? _f : "semente", (_g = lote.unidade) != null ? _g : "g", Number(corpo.quantidade))}`
      }));
    else
      gravar(tx, colecao("movimento_estoque_mudas"), __spreadProps(__spreadValues({
        id: novoId()
      }, controleDe(ctx, lote.viveiro_id)), {
        lote_mudas_id: lote.lote_id,
        tipo: "transferencia",
        quantidade: q.quantidade_mudas,
        data: hoje,
        referencia: `transfer\xEAncia para ${nomeDestino}`
      }));
    const novo = criarLoteNoDestino(tx, ctx, { tipo, viveiro_destino_id: destino, especie_id: lote.especie_id, lote_origem_id: lote.lote_id, lote_origem_codigo: lote.codigo }, lote, q, nomeOrigem);
    const agora = hojeISO();
    const t2 = __spreadProps(__spreadValues(__spreadProps(__spreadValues({
      id: novoId()
    }, controleDe(ctx)), {
      tipo,
      situacao: "recebida",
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
      quantidade_mudas: q.quantidade_mudas || null
    }), medida), {
      enviado_por: ctx.id,
      enviado_por_nome: auth.getString("name"),
      enviado_em: agora,
      quem_leva: String((_h = corpo.quem_leva) != null ? _h : "").trim().slice(0, 200),
      observacao_envio: String((_i = corpo.observacao) != null ? _i : "").trim().slice(0, 1e3),
      recebido_em: agora,
      lote_destino_id: novo.loteId,
      lote_destino_codigo: novo.codigo
    });
    r2 = paraObjeto(colecao("transferencia"), gravar(tx, colecao("transferencia"), t2));
    auditar(tx, { colecao: "transferencia", registro_id: t2.id, acao: "enviar", antes: null, depois: __spreadProps(__spreadValues(__spreadValues({ tipo, lote: lote.codigo }, q), medida), { destino, lote_destino: novo.codigo }), usuario_id: ctx.id });
  }
  return r2;
}
function enviarTransferencia(app, auth, corpo) {
  let r2 = {};
  app.runInTransaction((tx) => {
    r2 = enviarTransferenciaEm(tx, auth, corpo);
  });
  return r2;
}
function criarLoteNoDestino(tx, ctx, t2, lote, q, nomeOrigem) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
  const tipo = t2.tipo;
  const destino = String(t2.viveiro_destino_id);
  const hoje = hojeISO().slice(0, 10);
  const loteId = novoId();
  let codigo = "";
  if (tipo === "sementes") {
    const origem = buscar(tx, "lote_sementes", String(t2.lote_origem_id));
    const o2 = origem ? paraObjeto(colecao("lote_sementes"), origem) : {};
    const ano = (/* @__PURE__ */ new Date()).getFullYear();
    codigo = formatarCodigo("LS", ano, reservarNumeros(tx, "LS", ano, 1).inicio);
    const aPesar = !!lote.a_pesar;
    const material = aPesar ? (_a = lote.material) != null ? _a : "fruto" : "semente";
    const unidade = (_b = lote.unidade) != null ? _b : "g";
    gravar(tx, colecao("lote_sementes"), __spreadProps(__spreadValues({
      id: loteId
    }, controleDe(ctx, destino)), {
      codigo,
      especie_id: t2.especie_id,
      origem: "transferencia",
      lote_origem_id: t2.lote_origem_id,
      observacao_origem: `Veio do lote ${String(t2.lote_origem_codigo)} do ${nomeOrigem} (transfer\xEAncia).${aPesar ? " Pesar as sementes limpas e lan\xE7ar como ajuste." : ""}`,
      data_formacao: (_c = o2.data_formacao) != null ? _c : hoje,
      material,
      material_unidade: unidade,
      material_qtd: aPesar ? q.quantidade_material : null,
      peso_g: q.quantidade_g || null,
      sementes_estimadas: q.quantidade_unid || null,
      umidade_pct: (_d = o2.umidade_pct) != null ? _d : null,
      germinacao_teste_pct: (_e = o2.germinacao_teste_pct) != null ? _e : null,
      validade: (_f = o2.validade) != null ? _f : null,
      situacao: "armazenado"
    }));
    gravar(tx, colecao("movimento_sementes"), __spreadProps(__spreadValues({
      id: novoId()
    }, controleDe(ctx, destino)), {
      lote_sementes_id: loteId,
      tipo: "entrada",
      quantidade_g: q.quantidade_g || null,
      quantidade_unid: q.quantidade_unid || null,
      data: hoje,
      observacao: `Recebido do ${nomeOrigem} (lote ${String(t2.lote_origem_codigo)}): ${descreverMaterial(material, unidade, aPesar ? q.quantidade_material : unidade === "kg" ? q.quantidade_g / 1e3 : unidade === "g" ? q.quantidade_g : q.quantidade_unid)}`
    }));
    for (const lig of todos(tx, "lote_sementes_coleta").filter((x) => x.lote_sementes_id === t2.lote_origem_id))
      gravar(tx, colecao("lote_sementes_coleta"), __spreadProps(__spreadValues({ id: novoId() }, controleDe(ctx, destino)), { lote_sementes_id: loteId, coleta_id: lig.coleta_id, quantidade: null }));
  } else {
    const origem = buscar(tx, "lote_mudas", String(t2.lote_origem_id));
    const o2 = origem ? paraObjeto(colecao("lote_mudas"), origem) : {};
    const base = { especie_id: t2.especie_id, lote_sementes_id: o2.lote_sementes_id || null, data_semeadura: (_g = o2.data_semeadura) != null ? _g : hoje, criado_no_aparelho_em: hojeISO() };
    codigo = porta(tx, "").novoCodigo(colecao("lote_mudas"), o2.lote_sementes_id ? base : __spreadProps(__spreadValues({}, base), { origem: "estoque_inicial" }));
    gravar(tx, colecao("lote_mudas"), __spreadProps(__spreadValues(__spreadValues({
      id: loteId
    }, controleDe(ctx, destino)), base), {
      codigo,
      origem: "transferencia",
      lote_origem_id: t2.lote_origem_id,
      observacao_origem: `Veio do lote ${String(t2.lote_origem_codigo)} do ${nomeOrigem} (transfer\xEAncia).`,
      recipiente: (_h = o2.recipiente) != null ? _h : null,
      fase_atual: (_i = o2.fase_atual) != null ? _i : "pronta",
      pronta_em: o2.fase_atual === "pronta" ? null : (_j = o2.pronta_em) != null ? _j : null,
      situacao: "ativo"
    }));
    gravar(tx, colecao("movimento_estoque_mudas"), __spreadProps(__spreadValues({
      id: novoId()
    }, controleDe(ctx, destino)), {
      lote_mudas_id: loteId,
      tipo: "entrada",
      quantidade: q.quantidade_mudas,
      data: hoje,
      referencia: `recebido do ${nomeOrigem} (lote ${String(t2.lote_origem_codigo)})`
    }));
  }
  return { loteId, codigo };
}
function perfilAlmoxDe(v) {
  return v === "almoxarife" || v === "pede_almox" ? v : "";
}
function soAdministrador(app, auth) {
  const ctx = contextoDe(app, auth);
  if (!ctx.gestorGeral) throw new Error("S\xF3 o administrador faz isto.");
  return ctx;
}
function lerConfig(app, chave) {
  try {
    const r2 = app.findFirstRecordByFilter("config_servidor", "chave = {:c}", { c: chave });
    return { valor: r2.getString("valor"), numero: r2.getFloat("numero") };
  } catch (e) {
    return { valor: "", numero: 0 };
  }
}
function gravarConfig(app, chave, valor, numero = 0) {
  let r2;
  try {
    r2 = app.findFirstRecordByFilter("config_servidor", "chave = {:c}", { c: chave });
  } catch (e) {
    r2 = new Record(app.findCollectionByNameOrId("config_servidor"));
    r2.set("id", novoId());
    r2.set("chave", chave);
  }
  r2.set("valor", valor);
  r2.set("numero", numero);
  app.save(r2);
}
var pessoaAlmox = (u, perfis) => ({
  usuario_id: u.id,
  nome: u.getString("name"),
  email: u.getString("email"),
  perfis,
  almox: perfilAlmoxDe(u.getString("almox")),
  autoriza: !!u.getBool("almox_autoriza")
});
function almoxPessoas(app, auth) {
  var _a, _b;
  soAdministrador(app, auth);
  const nomes = new Map(app.findRecordsByFilter("viveiro", "id != ''", "", 0, 0).map((v) => [v.id, v.getString("nome")]));
  const perfis = /* @__PURE__ */ new Map();
  for (const v of app.findRecordsByFilter("usuario_viveiro", "excluido = false && (perfil = 'viveirista' || perfil = 'coletor')", "", 0, 0)) {
    const u = v.getString("usuario_id");
    const rotulo = `${NOME_PERFIL[v.getString("perfil")]} \xB7 ${(_a = nomes.get(v.getString("viveiro_id"))) != null ? _a : "viveiro"}`;
    const lista = (_b = perfis.get(u)) != null ? _b : perfis.set(u, []).get(u);
    if (!lista.includes(rotulo)) lista.push(rotulo);
  }
  const usuarios = app.findRecordsByFilter("users", "id != ''", "name", 0, 0).filter((u) => perfis.has(u.id) || !!perfilAlmoxDe(u.getString("almox")) || u.getBool("almox_autoriza"));
  return { pessoas: usuarios.filter((u) => !u.getBool("gestor_geral")).map((u) => {
    var _a2;
    return pessoaAlmox(u, ((_a2 = perfis.get(u.id)) != null ? _a2 : []).sort());
  }) };
}
function almoxDefinirPessoa(app, auth, corpo) {
  var _a;
  const ctx = soAdministrador(app, auth);
  if (corpo.almox && !perfilAlmoxDe(corpo.almox)) throw new Error("Perfil inv\xE1lido.");
  const email = String((_a = corpo.email) != null ? _a : "").trim().toLowerCase();
  const u = corpo.usuario_id ? buscar(app, "users", String(corpo.usuario_id)) : email ? usuarioPorEmail(app, email) : null;
  if (!u) throw new Error("N\xE3o h\xE1 conta com este e-mail. A pessoa precisa criar a conta no app primeiro (ou ser cadastrada em Equipe).");
  const antes = { almox: u.getString("almox"), autoriza: !!u.getBool("almox_autoriza") };
  const depois = { almox: corpo.almox === void 0 ? antes.almox : perfilAlmoxDe(corpo.almox), autoriza: corpo.autoriza === void 0 ? antes.autoriza : corpo.autoriza === true };
  u.set("almox", depois.almox);
  u.set("almox_autoriza", depois.autoriza);
  app.save(u);
  auditar(app, { colecao: "users", registro_id: u.id, acao: "perfil_almoxarifado", antes, depois, usuario_id: ctx.id });
  try {
    atualizarPerfil(app, u.id);
  } catch (e) {
  }
  return pessoaAlmox(u, []);
}
var LIMITE_IA_PADRAO = 200;
var MODELO_IA_PADRAO = "gemini-flash-latest";
var MODELO_IA_RAPIDO = "gemini-3.5-flash-lite";
var baseGemini = () => {
  var _a;
  return (((_a = $os == null ? void 0 : $os.getenv) == null ? void 0 : _a.call($os, "CRADS_GEMINI_URL")) || "https://generativelanguage.googleapis.com").replace(/\/$/, "");
};
var hojeDia = () => hojeISO().slice(0, 10);
function usoIaHoje(app) {
  const u = lerConfig(app, "ia_uso");
  return u.valor === hojeDia() ? u.numero : 0;
}
function almoxIaEstado(app, auth) {
  const ctx = contextoDe(app, auth);
  const limite = lerConfig(app, "ia_limite_dia").numero || LIMITE_IA_PADRAO;
  const usos = usoIaHoje(app);
  return __spreadValues({
    configurada: !!lerConfig(app, "gemini_chave").valor,
    usos_hoje: usos,
    limite_dia: limite,
    restam_hoje: Math.max(0, limite - usos)
  }, ctx.gestorGeral ? { modelo: lerConfig(app, "gemini_modelo").valor || MODELO_IA_PADRAO } : {});
}
function almoxIaDefinir(app, auth, corpo) {
  const ctx = soAdministrador(app, auth);
  if (corpo.apagar) gravarConfig(app, "gemini_chave", "");
  else if (corpo.chave !== void 0) {
    const chave = String(corpo.chave).replace(/\s+/g, "").replace(/^["'`]+|["'`]+$/g, "");
    if (!/^[\x21-\x7e]{20,400}$/.test(chave)) throw new Error("A chave parece incompleta. Copie de novo do Google AI Studio (use o bot\xE3o de copiar ao lado da chave).");
    gravarConfig(app, "gemini_chave", chave);
  }
  if (corpo.modelo !== void 0) {
    const m = String(corpo.modelo).trim();
    if (m && !/^[a-z0-9.\-]{3,60}$/.test(m)) throw new Error("Nome de modelo inv\xE1lido.");
    gravarConfig(app, "gemini_modelo", m);
  }
  if (corpo.limite_dia !== void 0) {
    const l = Math.round(Number(corpo.limite_dia));
    if (!(l >= 1 && l <= 5e3)) throw new Error("O limite do dia vai de 1 a 5000 fotos.");
    gravarConfig(app, "ia_limite_dia", "", l);
  }
  auditar(app, { colecao: "config_servidor", registro_id: "ia", acao: corpo.apagar ? "apagar_chave_ia" : "configurar_ia", antes: null, depois: { chave: corpo.chave !== void 0 ? "(trocada)" : void 0, modelo: corpo.modelo, limite_dia: corpo.limite_dia }, usuario_id: ctx.id });
  return almoxIaEstado(app, auth);
}
var PROMPT_IA = `Voc\xEA ajuda o almoxarifado de um \xF3rg\xE3o ambiental brasileiro (viveiros de mudas nativas).
Identifique o objeto principal da foto com precis\xE3o e detalhe: tipo, material, marca/modelo e medidas quando vis\xEDveis na embalagem.
Pode ser qualquer objeto, tamb\xE9m os comuns do dia a dia (ex.: isqueiro, caneta, balde, pilha, vassoura). Ignore o ch\xE3o, a mesa e a m\xE3o de quem segura.
Responda s\xF3 em JSON, em portugu\xEAs do Brasil, com:
- nome: nome curto e claro do item, com a medida se houver (ex.: "Substrato para mudas 25 kg", "Luva de raspa cano curto")
- descricao: 1 a 3 frases com detalhes \xFAteis (material, cor, marca, uso)
- categoria: uma de ${CATEGORIAS_ALMOX.join(", ")}
- unidade: como se conta no estoque, uma de unidade, par, caixa, pacote, saco, kg, g, litro, ml, metro, rolo, gal\xE3o, frasco, jogo
- patrimonio: s\xF3 os n\xFAmeros da plaqueta de patrim\xF4nio colada no bem (vazio se n\xE3o houver plaqueta ou se n\xE3o der para ler)
- certeza: alta, media ou baixa
Na d\xFAvida, d\xEA o nome comum do objeto com certeza baixa. S\xF3 use nome vazio se a foto estiver ileg\xEDvel ou sem objeto. N\xE3o invente marca nem medida que n\xE3o aparecem.`;
function pedirGemini(chave, modelo, parts, timeout, pensarPouco = true) {
  const generationConfig = { responseMimeType: "application/json", temperature: 0.2 };
  if (pensarPouco) generationConfig.thinkingConfig = { thinkingLevel: "low" };
  const r2 = $http.send({
    url: `${baseGemini()}/v1beta/models/${encodeURIComponent(modelo)}:generateContent`,
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": chave },
    body: JSON.stringify({ contents: [{ parts }], generationConfig }),
    timeout
  });
  return { status: r2.statusCode, json: r2.json };
}
var PRAZO_IA_S = 45;
function perguntarIA(app, chave, parts, ordem, boa = () => true) {
  var _a, _b;
  const fim = Date.now() + PRAZO_IA_S * 1e3;
  const doAdmin = lerConfig(app, "gemini_modelo").valor;
  const fila = [...new Set([doAdmin, ...ordem === "rapido" ? [MODELO_IA_RAPIDO, MODELO_IA_PADRAO] : [MODELO_IA_PADRAO, MODELO_IA_RAPIDO]].filter(Boolean))];
  let reserva = null;
  let falha = { motivo: "erro", mensagem: "A IA n\xE3o respondeu agora." };
  let procurou = false;
  for (let k = 0; k < fila.length; k++) {
    const modelo = fila[k];
    const resta = Math.floor((fim - Date.now()) / 1e3);
    if (resta < 4) break;
    try {
      const prazo = Math.min(resta, 20);
      let r2 = pedirGemini(chave, modelo, parts, prazo);
      if (r2.status === 400 && /thinking/i.test(JSON.stringify((_a = r2.json) != null ? _a : ""))) r2 = pedirGemini(chave, modelo, parts, prazo, false);
      if (r2.status === 200) {
        const d2 = JSON.parse(textoGemini(r2.json));
        if (boa(d2)) return { ok: true, d: d2, modelo };
        reserva = reserva != null ? reserva : { d: d2, modelo };
        continue;
      }
      console.log(`IA do almoxarifado: ${modelo} respondeu ${r2.status}`);
      if (r2.status === 401 || r2.status === 403 || r2.status === 400 && /api.?key/i.test(JSON.stringify((_b = r2.json) != null ? _b : ""))) {
        return { ok: false, motivo: "chave", mensagem: "A chave da IA n\xE3o foi aceita pelo Google. Pe\xE7a ao administrador para conferir." };
      }
      if (r2.status === 429) falha = { motivo: "limite", mensagem: "O Google limitou o uso gr\xE1tis agora. Tente daqui a pouco." };
      if (r2.status === 404 && !procurou) {
        procurou = true;
        const outro = modeloDisponivel(chave);
        if (outro && !fila.includes(outro)) fila.push(outro);
        if (modelo === doAdmin) gravarConfig(app, "gemini_modelo", "");
      }
    } catch (err) {
      console.log(`IA do almoxarifado: ${modelo}: ${String(err)}`);
    }
  }
  return reserva ? __spreadValues({ ok: true }, reserva) : __spreadValues({ ok: false }, falha);
}
var textoGemini = (json) => {
  var _a, _b, _c, _d, _e;
  return String((_e = (_d = (_c = (_b = (_a = json == null ? void 0 : json.candidates) == null ? void 0 : _a[0]) == null ? void 0 : _b.content) == null ? void 0 : _c.parts) == null ? void 0 : _d.map((p) => {
    var _a2;
    return (_a2 = p.text) != null ? _a2 : "";
  }).join("")) != null ? _e : "").replace(/^```(json)?|```$/g, "").trim();
};
var PROMPT_LISTA = `Voc\xEA ajuda o almoxarifado de um \xF3rg\xE3o ambiental brasileiro (viveiros de mudas nativas).
Para cada item da lista (nomes escritos por pessoas, \xE0s vezes curtos ou com erro), responda s\xF3 em JSON: uma lista na mesma ordem, cada um com
- nome: nome claro em portugu\xEAs (corrija a grafia; mantenha medidas e marcas escritas; n\xE3o invente)
- descricao: 1 frase do que \xE9 e para que serve
- categoria: uma de ${CATEGORIAS_ALMOX.join(", ")}
- unidade: como se conta no estoque, uma de unidade, par, caixa, pacote, saco, kg, g, litro, ml, metro, rolo, gal\xE3o, frasco, jogo
- busca: o nome espec\xEDfico do objeto EM INGL\xCAS, 1 a 4 palavras, como no t\xEDtulo da Wikip\xE9dia ou num cat\xE1logo de loja; sem verbo, lugar nem pessoa (ex.: enxada = "garden hoe", luva de raspa = "leather work gloves")
Lista:
`;
function almoxClassificar(app, auth, corpo) {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, "almox_cadastrar")) throw new Error("S\xF3 o almoxarife cadastra itens.");
  const nomes = (Array.isArray(corpo.nomes) ? corpo.nomes : []).map((n2) => String(n2 != null ? n2 : "").trim().slice(0, 120)).filter(Boolean).slice(0, 60);
  if (!nomes.length) return { ok: false, motivo: "vazio", itens: [] };
  const chave = lerConfig(app, "gemini_chave").valor;
  if (!chave) return { ok: false, motivo: "sem_chave", mensagem: "A IA ainda n\xE3o foi ligada pelo administrador.", itens: [] };
  const limite = lerConfig(app, "ia_limite_dia").numero || LIMITE_IA_PADRAO;
  const usos = usoIaHoje(app);
  if (usos >= limite) return { ok: false, motivo: "limite", mensagem: "O limite da IA de hoje acabou.", itens: [] };
  gravarConfig(app, "ia_uso", hojeDia(), usos + 1);
  const parts = [{ text: PROMPT_LISTA + nomes.map((n2, i) => `${i + 1}. ${n2}`).join("\n") }];
  const r2 = perguntarIA(app, chave, parts, "rapido");
  if (!r2.ok) return __spreadProps(__spreadValues({}, r2), { itens: [] });
  try {
    const d2 = r2.d;
    const lista = Array.isArray(d2) ? d2 : Array.isArray(d2 == null ? void 0 : d2.itens) ? d2.itens : [];
    return {
      ok: true,
      itens: nomes.map((original, i) => {
        var _a, _b, _c, _d, _e;
        const x = (_a = lista[i]) != null ? _a : {};
        const categoria = CATEGORIAS_ALMOX.includes(String(x.categoria)) ? String(x.categoria) : "outro";
        return { original, nome: String((_b = x.nome) != null ? _b : "").trim().slice(0, 120) || original, descricao: String((_c = x.descricao) != null ? _c : "").trim().slice(0, 400), categoria, unidade: String((_d = x.unidade) != null ? _d : "unidade").trim().toLowerCase().slice(0, 20) || "unidade", busca: String((_e = x.busca) != null ? _e : "").trim().slice(0, 60) };
      })
    };
  } catch (err) {
    console.log("IA da lista do almoxarifado: " + String(err));
    return { ok: false, motivo: "erro", mensagem: "A IA n\xE3o respondeu agora.", itens: [] };
  }
}
function modeloDisponivel(chave) {
  var _a, _b, _c, _d;
  const r2 = $http.send({ url: `${baseGemini()}/v1beta/models?pageSize=200`, method: "GET", headers: { "x-goog-api-key": chave }, timeout: 10 });
  const modelos = ((_b = (_a = r2.json) == null ? void 0 : _a.models) != null ? _b : []).filter((m) => {
    var _a2;
    return ((_a2 = m.supportedGenerationMethods) != null ? _a2 : []).includes("generateContent");
  }).map((m) => {
    var _a2;
    return String((_a2 = m.name) != null ? _a2 : "").replace(/^models\//, "");
  });
  const flash = modelos.filter((m) => m.includes("flash") && !/image|tts|audio|live|preview|exp/.test(m));
  return (_d = (_c = flash.find((m) => m.includes("lite"))) != null ? _c : flash[0]) != null ? _d : "";
}
var PROMPT_LOJA = `Voc\xEA ajuda o almoxarifado de um \xF3rg\xE3o ambiental brasileiro a pedir a compra de um item.
A imagem \xE9 um print da p\xE1gina de um produto numa loja (Mercado Livre ou outra) ou uma foto do pr\xF3prio produto.
Responda s\xF3 em JSON, em portugu\xEAs do Brasil, com:
- nome: nome curto e claro do produto anunciado, com a medida (ex.: "Fita adesiva transparente 45 mm x 100 m"). Sem o nome da loja, pre\xE7o, frete ou propaganda
- descricao: 1 a 3 frases com o que ajuda a comprar o item certo: medida, material, cor, marca, modelo, quantas unidades v\xEAm na embalagem. Sem pre\xE7o, prazo ou vendedor
- unidade: como se compra, uma de unidade, par, caixa, pacote, saco, kg, g, litro, ml, metro, rolo, gal\xE3o, frasco, jogo
- foto: a \xE1rea da foto do produto na imagem, [y do topo, x da esquerda, y de baixo, x da direita], de 0 a 1000. Lista vazia se a imagem inteira j\xE1 \xE9 a foto do produto
- certeza: alta, media ou baixa
N\xE3o invente: use s\xF3 o que est\xE1 escrito ou vis\xEDvel. Nome vazio se n\xE3o houver produto na imagem.`;
function areaDaFoto(v) {
  const a = Array.isArray(v) ? v.map(Number) : [];
  return a.length === 4 && a.every((x) => x >= 0 && x <= 1e3) && a[2] - a[0] >= 100 && a[3] - a[1] >= 100 ? a : void 0;
}
function almoxIdentificar(app, auth, corpo) {
  var _a, _b, _c, _d;
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, corpo.compra ? "almox_comprar" : "almox_cadastrar")) throw new Error(corpo.compra ? "Voc\xEA n\xE3o tem acesso para pedir compras." : "S\xF3 o almoxarife cadastra itens.");
  const chave = lerConfig(app, "gemini_chave").valor;
  if (!chave) return { ok: false, motivo: "sem_chave", mensagem: "A identifica\xE7\xE3o pela IA ainda n\xE3o foi ligada pelo administrador." };
  const limite = lerConfig(app, "ia_limite_dia").numero || LIMITE_IA_PADRAO;
  const usos = usoIaHoje(app);
  if (usos >= limite) return { ok: false, motivo: "limite", mensagem: "O limite de fotos da IA de hoje acabou." };
  const imagem = String((_a = corpo.imagem) != null ? _a : "").replace(/^data:[^,]+,/, "");
  const tipo = /^image\/(jpeg|png|webp)$/.test(String(corpo.tipo)) ? String(corpo.tipo) : "image/jpeg";
  if (imagem.length < 100 || imagem.length > 6e6) return { ok: false, motivo: "foto", mensagem: "A foto n\xE3o chegou inteira. Tire de novo." };
  gravarConfig(app, "ia_uso", hojeDia(), usos + 1);
  const parts = [{ text: corpo.compra ? PROMPT_LOJA : PROMPT_IA }, { inline_data: { mime_type: tipo, data: imagem } }];
  const r2 = perguntarIA(app, chave, parts, "rapido", (d2) => {
    var _a2;
    return !!String((_a2 = d2 == null ? void 0 : d2.nome) != null ? _a2 : "").trim() && (d2 == null ? void 0 : d2.certeza) !== "baixa";
  });
  if (!r2.ok) return r2;
  try {
    const { d: d2, modelo } = r2;
    const categoria = CATEGORIAS_ALMOX.includes(String(d2.categoria)) ? String(d2.categoria) : "outro";
    const nome = String((_b = d2.nome) != null ? _b : "").trim().slice(0, 120);
    if (!nome) return { ok: false, motivo: "foto", mensagem: "A IA n\xE3o reconheceu o item nesta foto." };
    return __spreadProps(__spreadValues({ ok: true, modelo, nome }, corpo.compra ? { area: areaDaFoto(d2.foto) } : {}), { patrimonio: numeroPatrimonio(d2.patrimonio), descricao: String((_c = d2.descricao) != null ? _c : "").trim().slice(0, 600), categoria, unidade: String((_d = d2.unidade) != null ? _d : "unidade").trim().toLowerCase().slice(0, 20) || "unidade", certeza: ["alta", "media", "baixa"].includes(String(d2.certeza)) ? String(d2.certeza) : "media" });
  } catch (err) {
    console.log("IA do almoxarifado: " + String(err));
    return { ok: false, motivo: "erro", mensagem: "A IA n\xE3o respondeu agora." };
  }
}
var PROMPT_CONTAR = `Voc\xEA ajuda o almoxarifado de um \xF3rg\xE3o ambiental brasileiro. A foto mostra itens que v\xE3o SAIR do almoxarifado.
Compare com a lista de itens cadastrados abaixo e diga quais aparecem na foto e quantos de cada um (conte com cuidado; embalagens fechadas contam como 1 na unidade do item).
Responda s\xF3 em JSON: {"itens":[{"n": n\xFAmero do item na lista, "quantidade": n\xFAmero, "certeza": "alta"|"media"|"baixa"}], "nao_cadastrados": ["nome curto de objetos da foto que n\xE3o est\xE3o na lista"]}
N\xE3o invente: s\xF3 ponha um item se ele aparece na foto. Itens cadastrados:
`;
function almoxContar(app, auth, corpo) {
  var _a, _b;
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, "almox_cadastrar")) throw new Error("S\xF3 o almoxarife registra sa\xEDdas.");
  const chave = lerConfig(app, "gemini_chave").valor;
  if (!chave) return { ok: false, motivo: "sem_chave", mensagem: "A identifica\xE7\xE3o pela IA ainda n\xE3o foi ligada pelo administrador.", itens: [], nao_cadastrados: [] };
  const limite = lerConfig(app, "ia_limite_dia").numero || LIMITE_IA_PADRAO;
  const usos = usoIaHoje(app);
  if (usos >= limite) return { ok: false, motivo: "limite", mensagem: "O limite da IA de hoje acabou.", itens: [], nao_cadastrados: [] };
  const imagem = String((_a = corpo.imagem) != null ? _a : "").replace(/^data:[^,]+,/, "");
  const tipo = /^image\/(jpeg|png|webp)$/.test(String(corpo.tipo)) ? String(corpo.tipo) : "image/jpeg";
  if (imagem.length < 100 || imagem.length > 6e6) return { ok: false, motivo: "foto", mensagem: "A foto n\xE3o chegou inteira. Tire de novo.", itens: [], nao_cadastrados: [] };
  const cadastrados = app.findRecordsByFilter("almox_item", "excluido = false", "nome", 400, 0).filter((r3) => r3.get("ativo") !== false);
  if (!cadastrados.length) return { ok: false, motivo: "vazio", mensagem: "Ainda n\xE3o h\xE1 itens cadastrados.", itens: [], nao_cadastrados: [] };
  const lista = cadastrados.map((r3, k) => `${k + 1}. ${r3.getString("nome")} (${r3.getString("unidade") || "unidade"})${r3.getString("descricao") ? " \u2014 " + r3.getString("descricao").slice(0, 80) : ""}`).join("\n");
  gravarConfig(app, "ia_uso", hojeDia(), usos + 1);
  const parts = [{ text: PROMPT_CONTAR + lista }, { inline_data: { mime_type: tipo, data: imagem } }];
  const r2 = perguntarIA(app, chave, parts, "preciso");
  if (!r2.ok) return __spreadProps(__spreadValues({}, r2), { itens: [], nao_cadastrados: [] });
  try {
    const d2 = r2.d;
    const somados = /* @__PURE__ */ new Map();
    for (const x of Array.isArray(d2 == null ? void 0 : d2.itens) ? d2.itens : []) {
      const rec = cadastrados[Math.round(Number(x == null ? void 0 : x.n)) - 1];
      const q = Math.max(0, Math.round(Number(x == null ? void 0 : x.quantidade) * 100) / 100);
      if (!rec || !(q > 0)) continue;
      const ant = somados.get(rec.id);
      somados.set(rec.id, { item_id: rec.id, nome: rec.getString("nome"), unidade: rec.getString("unidade") || "unidade", quantidade: ((_b = ant == null ? void 0 : ant.quantidade) != null ? _b : 0) + q, certeza: ["alta", "media", "baixa"].includes(String(x == null ? void 0 : x.certeza)) ? String(x.certeza) : "media" });
    }
    const nao = (Array.isArray(d2 == null ? void 0 : d2.nao_cadastrados) ? d2.nao_cadastrados : []).map((n2) => String(n2 != null ? n2 : "").trim().slice(0, 80)).filter(Boolean).slice(0, 10);
    return { ok: true, itens: [...somados.values()], nao_cadastrados: nao };
  } catch (err) {
    console.log("IA (contar sa\xEDda): " + String(err));
    return { ok: false, motivo: "erro", mensagem: "A IA n\xE3o respondeu agora.", itens: [], nao_cadastrados: [] };
  }
}
var baseOpenverse = () => {
  var _a;
  return (((_a = $os == null ? void 0 : $os.getenv) == null ? void 0 : _a.call($os, "CRADS_OPENVERSE_URL")) || "https://api.openverse.org").replace(/\/$/, "");
};
var baseCommons = () => {
  var _a;
  return (((_a = $os == null ? void 0 : $os.getenv) == null ? void 0 : _a.call($os, "CRADS_COMMONS_URL")) || "https://commons.wikimedia.org").replace(/\/$/, "");
};
var semTags = (t2) => String(t2 != null ? t2 : "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
function fotoCommons(p) {
  var _a, _b, _c, _d, _e;
  const ii = (_b = (_a = p.imageinfo) == null ? void 0 : _a[0]) != null ? _b : {};
  const m = (_c = ii.extmetadata) != null ? _c : {};
  return { url: String(ii.thumburl || ""), original: String(ii.descriptionurl || ""), credito: [semTags((_d = m.Artist) == null ? void 0 : _d.value).slice(0, 60), semTags((_e = m.LicenseShortName) == null ? void 0 : _e.value), "Wikimedia Commons"].filter(Boolean).join(" \xB7 ") };
}
function imagensCommons(termo) {
  var _a, _b, _c;
  try {
    const url = `${baseCommons()}/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=${encodeURIComponent(`${termo} filetype:bitmap`)}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=320`;
    const r2 = $http.send({ url, method: "GET", headers: { accept: "application/json", "user-agent": "CRAD-almoxarifado/1.0 (app de viveiros)" }, timeout: 6 });
    if (r2.statusCode !== 200) return [];
    const paginas = Object.values((_c = (_b = (_a = r2.json) == null ? void 0 : _a.query) == null ? void 0 : _b.pages) != null ? _c : {}).sort((a, b2) => {
      var _a2, _b2;
      return ((_a2 = a.index) != null ? _a2 : 0) - ((_b2 = b2.index) != null ? _b2 : 0);
    });
    return paginas.map(fotoCommons).filter((i) => /^https:\/\//.test(i.url));
  } catch (e) {
    return [];
  }
}
function imagensOpenverse(termo) {
  var _a, _b;
  try {
    const r2 = $http.send({ url: `${baseOpenverse()}/v1/images/?q=${encodeURIComponent(termo)}&page_size=6&mature=false`, method: "GET", headers: { accept: "application/json" }, timeout: 6 });
    if (r2.statusCode !== 200) return [];
    return ((_b = (_a = r2.json) == null ? void 0 : _a.results) != null ? _b : []).slice(0, 6).map((i) => ({
      url: String(i.thumbnail || i.url || ""),
      original: String(i.foreign_landing_url || i.url || ""),
      credito: [i.creator ? String(i.creator) : "", i.license ? `CC ${String(i.license).toUpperCase()}${i.license_version ? " " + String(i.license_version) : ""}` : "", "Openverse"].filter(Boolean).join(" \xB7 ")
    })).filter((i) => /^https:\/\//.test(i.url));
  } catch (e) {
    return [];
  }
}
function imagensWikipedia(termo, idioma) {
  var _a, _b, _c, _d, _e, _f, _g;
  const cabecalhos = { accept: "application/json", "user-agent": "CRAD-almoxarifado/1.0 (app de viveiros)" };
  try {
    const base = (((_a = $os == null ? void 0 : $os.getenv) == null ? void 0 : _a.call($os, "CRADS_WIKIPEDIA_URL")) || `https://${idioma}.wikipedia.org`).replace(/\/$/, "");
    const r2 = $http.send({ url: `${base}/w/api.php?action=query&format=json&generator=search&gsrnamespace=0&gsrlimit=4&gsrsearch=${encodeURIComponent(termo)}&prop=pageimages&piprop=name&pilicense=free`, method: "GET", headers: cabecalhos, timeout: 6 });
    if (r2.statusCode !== 200) return [];
    const nomes = Object.values((_d = (_c = (_b = r2.json) == null ? void 0 : _b.query) == null ? void 0 : _c.pages) != null ? _d : {}).sort((a, b2) => {
      var _a2, _b2;
      return ((_a2 = a.index) != null ? _a2 : 0) - ((_b2 = b2.index) != null ? _b2 : 0);
    }).map((p) => {
      var _a2;
      return String((_a2 = p.pageimage) != null ? _a2 : "");
    }).filter((n2) => /\.(jpe?g|png|webp)$/i.test(n2));
    if (!nomes.length) return [];
    const f = $http.send({ url: `${baseCommons()}/w/api.php?action=query&format=json&titles=${encodeURIComponent(nomes.map((n2) => `File:${n2}`).join("|"))}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=320`, method: "GET", headers: cabecalhos, timeout: 6 });
    if (f.statusCode !== 200) return [];
    const limpo = (t2) => String(t2 != null ? t2 : "").replace(/^[^:]+:/, "").replace(/_/g, " ");
    const ordem = nomes.map(limpo);
    return Object.values((_g = (_f = (_e = f.json) == null ? void 0 : _e.query) == null ? void 0 : _f.pages) != null ? _g : {}).sort((a, b2) => ordem.indexOf(limpo(a.title)) - ordem.indexOf(limpo(b2.title))).map(fotoCommons).filter((i) => /^https:\/\//.test(i.url));
  } catch (e) {
    return [];
  }
}
function base64De(b2) {
  var _a, _b;
  const partes = [];
  for (let i = 0; i < b2.length; i += 3) {
    const n2 = b2[i] << 16 | ((_a = b2[i + 1]) != null ? _a : 0) << 8 | ((_b = b2[i + 2]) != null ? _b : 0);
    partes.push(B64[n2 >> 18] + B64[n2 >> 12 & 63] + (i + 1 < b2.length ? B64[n2 >> 6 & 63] : "=") + (i + 2 < b2.length ? B64[n2 & 63] : "="));
  }
  return partes.join("");
}
function baixarMiniatura(url) {
  var _a;
  if (!/^https:\/\/(upload\.wikimedia\.org|api\.openverse\.org)\//.test(url)) return null;
  const teste = (_a = $os == null ? void 0 : $os.getenv) == null ? void 0 : _a.call($os, "CRADS_MINIATURAS_URL");
  try {
    const r2 = $http.send({ url: teste ? url.replace(/^https:\/\/[^/]+/, teste) : url, method: "GET", headers: { "user-agent": "CRAD-almoxarifado/1.0 (app de viveiros)" }, timeout: 5 });
    const bytes = r2.body;
    if (r2.statusCode !== 200 || !(bytes == null ? void 0 : bytes.length) || bytes.length > 4e5) return null;
    const tipo = bytes[0] === 255 && bytes[1] === 216 ? "image/jpeg" : bytes[0] === 137 && bytes[1] === 80 ? "image/png" : bytes[0] === 82 && bytes[8] === 87 ? "image/webp" : "";
    return tipo ? { mime_type: tipo, data: base64De(bytes) } : null;
  } catch (e) {
    return null;
  }
}
function escolherFotos(app, item, candidatas) {
  var _a;
  const chave = lerConfig(app, "gemini_chave").valor;
  const usos = usoIaHoje(app);
  if (!chave || usos >= (lerConfig(app, "ia_limite_dia").numero || LIMITE_IA_PADRAO)) return null;
  const vistas = [];
  const parts = [];
  const fim = Date.now() + 15e3;
  for (const c of candidatas) {
    if (Date.now() > fim) break;
    const foto = baixarMiniatura(c.url);
    if (!foto) continue;
    vistas.push(c);
    parts.push({ text: `Foto ${vistas.length}:` }, { inline_data: foto });
  }
  if (!vistas.length) return null;
  parts.push({
    text: `Escolha as fotos que servem para ilustrar o item de almoxarifado "${item}" num cat\xE1logo.
Serve: o pr\xF3prio objeto, reconhec\xEDvel, em destaque e de prefer\xEAncia inteiro, sozinho e com fundo simples, como foto de loja.
N\xE3o serve: pessoa em destaque, paisagem, pr\xE9dio, animal, v\xE1rios objetos diferentes juntos, outro objeto parecido, desenho antigo, texto, ou foto em que \xE9 preciso procurar o objeto.
Seja exigente: \xE9 melhor devolver uma s\xF3, ou nenhuma, do que uma foto ruim.
Responda s\xF3 em JSON: {"boas": [n\xFAmeros das fotos que servem, da melhor para a pior]}`
  });
  gravarConfig(app, "ia_uso", hojeDia(), usos + 1);
  const r2 = perguntarIA(app, chave, parts, "rapido", (d2) => Array.isArray(d2 == null ? void 0 : d2.boas));
  if (!r2.ok || !Array.isArray((_a = r2.d) == null ? void 0 : _a.boas)) return null;
  return [...new Set(r2.d.boas.map((n2) => vistas[Math.round(Number(n2)) - 1]).filter(Boolean))].slice(0, 6);
}
function almoxImagens(app, auth, q, en = "") {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, "almox_cadastrar")) throw new Error("S\xF3 o almoxarife cadastra itens.");
  const pt = String(q != null ? q : "").trim().slice(0, 80);
  const ing = String(en != null ? en : "").trim().slice(0, 80);
  if (!pt && !ing) return { imagens: [], conferidas: false };
  const candidatas = [];
  const juntar = (lista, max) => {
    for (const i of lista.slice(0, max)) if (candidatas.length < 14 && !candidatas.some((c) => c.url === i.url)) candidatas.push(i);
  };
  if (ing) juntar(imagensWikipedia(ing, "en"), 3);
  if (pt) juntar(imagensWikipedia(pt, "pt"), 2);
  juntar(imagensCommons(ing || pt), 6);
  juntar(imagensOpenverse(ing || pt), 6);
  if (!candidatas.length) return { imagens: [], conferidas: false };
  const boas = escolherFotos(app, ing ? `${pt} (${ing})` : pt, candidatas);
  return boas ? { imagens: boas, conferidas: true } : { imagens: candidatas.slice(0, 6), conferidas: false };
}
function lerPedidoAlmox(tx, id) {
  const rec = buscar(tx, "almox_pedido", id);
  if (!rec || rec.getBool("excluido")) throw new Error("Pedido n\xE3o encontrado.");
  return paraObjeto(colecao("almox_pedido"), rec);
}
function almoxAnalisar(app, auth, id, corpo) {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, "almox_aprovar")) throw new Error("Voc\xEA n\xE3o tem acesso para autorizar pedidos de material.");
  let resultado2 = null;
  app.runInTransaction((tx) => {
    var _a, _b, _c, _d;
    const p = lerPedidoAlmox(tx, id);
    if (p.situacao !== "enviado") throw new Error("Este pedido n\xE3o est\xE1 esperando aprova\xE7\xE3o.");
    if (p.solicitante_usuario_id === ctx.id) throw new Error("Quem pede n\xE3o autoriza. Outra pessoa precisa autorizar este pedido.");
    const itens = itensDoPedido(p);
    const aprovar = (_a = corpo.aprovar) != null ? _a : {};
    for (const i of itens) {
      const q = Number((_b = aprovar[i.item_id]) != null ? _b : 0);
      if (!Number.isFinite(q) || q < 0 || q > i.pedida) throw new Error(`Quantidade aprovada inv\xE1lida para ${i.nome}.`);
    }
    const novos = itens.map((i) => {
      var _a2;
      return __spreadProps(__spreadValues({}, i), { aprovada: Number((_a2 = aprovar[i.item_id]) != null ? _a2 : 0) });
    });
    const total = novos.reduce((s, i) => s + i.aprovada, 0);
    const inteiro = novos.every((i) => i.aprovada === i.pedida);
    const situacao = total === 0 ? "recusado" : inteiro ? "aprovado" : "aprovado_parcial";
    if (situacao !== "aprovado" && !String((_c = corpo.motivo) != null ? _c : "").trim()) throw new Error(situacao === "recusado" ? "Diga o motivo da recusa." : "Diga por que foi aprovado s\xF3 em parte.");
    const novo = __spreadProps(__spreadValues({}, p), { itens: novos, situacao, motivo: String((_d = corpo.motivo) != null ? _d : "").trim(), analisado_por: ctx.id, analisado_por_nome: auth.getString("name"), analisado_em: hojeISO(), versao: Number(p.versao) + 1, atualizado_por: ctx.id });
    gravar(tx, colecao("almox_pedido"), novo);
    auditar(tx, { colecao: "almox_pedido", registro_id: id, acao: "analisar", antes: p, depois: novo, usuario_id: ctx.id });
    resultado2 = novo;
  });
  return resultado2;
}
function almoxEntregar(app, auth, id, corpo) {
  var _a;
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, "almox_entregar")) throw new Error("S\xF3 o almoxarife registra a entrega.");
  const recebedor = String((_a = corpo.recebedor) != null ? _a : "").trim();
  if (!recebedor) throw new Error("Escreva quem recebeu o material.");
  let resultado2 = null;
  app.runInTransaction((tx) => {
    var _a2, _b, _c, _d, _e;
    const p = lerPedidoAlmox(tx, id);
    if (p.situacao !== "aprovado" && p.situacao !== "aprovado_parcial") throw new Error("S\xF3 pedidos aprovados podem ser entregues.");
    const itens = itensDoPedido(p);
    const entregar = (_a2 = corpo.entregar) != null ? _a2 : {};
    const saem = itens.filter((i) => Number(entregar[i.item_id]) > 0).map((i) => i.item_id);
    if (!p.liberado_em) exigirSemPendencia(tx, { id: String(p.solicitante_usuario_id) }, saem);
    if (!p.liberado_em) exigirSemPendencia(tx, { nome: recebedor }, saem);
    const ids = itens.map((i) => i.item_id);
    const movs = todos(tx, "almox_mov").filter((m) => ids.includes(String(m.item_id)));
    const faltas = faltasNaEntrega(itens, entregar, saldosAlmox(movs));
    if (faltas.length) throw new Error(`N\xE3o d\xE1 para entregar: ${faltas.join(" ")}`);
    if (!itens.some((i) => Number(entregar[i.item_id]) > 0)) throw new Error("Escreva quanto est\xE1 sendo entregue.");
    const agora = hojeISO();
    const ano = Number(agora.slice(0, 4));
    for (const i of itens) {
      const q = Number((_b = entregar[i.item_id]) != null ? _b : 0);
      if (!(q > 0)) continue;
      const reg = {
        id: novoId(),
        versao: 1,
        excluido: false,
        criado_por: ctx.id,
        atualizado_por: ctx.id,
        criado_no_aparelho_em: agora,
        codigo: formatarCodigo("MA", ano, reservarNumeros(tx, "MA", ano, 1).inicio),
        item_id: i.item_id,
        tipo: "saida",
        quantidade: q,
        item_nome: i.nome,
        unidade: i.unidade,
        destino: String((_c = p.destino) != null ? _c : ""),
        destino_viveiro_id: (_d = p.destino_viveiro_id) != null ? _d : null,
        recebedor,
        pedido_id: id,
        pedido_codigo: String((_e = p.codigo) != null ? _e : ""),
        feito_por_nome: auth.getString("name")
      };
      gravar(tx, colecao("almox_mov"), reg);
      auditar(tx, { colecao: "almox_mov", registro_id: reg.id, acao: "criar", antes: null, depois: reg, usuario_id: ctx.id });
    }
    const novo = __spreadProps(__spreadValues({}, p), { itens: itens.map((i) => {
      var _a3;
      return __spreadProps(__spreadValues({}, i), { entregue: Number((_a3 = entregar[i.item_id]) != null ? _a3 : 0) });
    }), situacao: "entregue", recebedor, entregue_por: ctx.id, entregue_por_nome: auth.getString("name"), entregue_em: agora, versao: Number(p.versao) + 1, atualizado_por: ctx.id });
    gravar(tx, colecao("almox_pedido"), novo);
    auditar(tx, { colecao: "almox_pedido", registro_id: id, acao: "entregar", antes: p, depois: novo, usuario_id: ctx.id });
    resultado2 = novo;
  });
  return resultado2;
}
function almoxConfirmarSaidas(app, auth, corpo) {
  var _a;
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, "almox_entregar")) throw new Error("S\xF3 o almoxarife registra a entrega.");
  const recebedor = String((_a = corpo.recebedor) != null ? _a : "").trim().slice(0, 120);
  if (!recebedor) throw new Error("Escreva quem recebeu o material.");
  const ids = Array.isArray(corpo.ids) ? [...new Set(corpo.ids.map(String))].slice(0, 200) : [];
  if (!ids.length) throw new Error("Escolha a sa\xEDda.");
  app.runInTransaction((tx) => {
    var _a2, _b;
    exigirSemPendencia(tx, { nome: recebedor }, ids.map((id) => {
      var _a3, _b2;
      return (_b2 = (_a3 = buscar(tx, "almox_mov", id)) == null ? void 0 : _a3.getString("item_id")) != null ? _b2 : "";
    }));
    for (const id of ids) {
      const rec = buscar(tx, "almox_mov", id);
      const antes = rec && paraObjeto(colecao("almox_mov"), rec);
      if (!antes || antes.excluido || antes.tipo !== "saida") throw new Error("Sa\xEDda n\xE3o encontrada. Sincronize e tente de novo.");
      if (String((_a2 = antes.recebedor) != null ? _a2 : "").trim()) throw new Error(`A sa\xEDda ${String((_b = antes.codigo) != null ? _b : "")} j\xE1 tem quem recebeu: ${String(antes.recebedor)}.`);
      const depois = __spreadProps(__spreadValues({}, antes), { recebedor, versao: Number(antes.versao) + 1, atualizado_por: ctx.id });
      gravar(tx, colecao("almox_mov"), depois);
      auditar(tx, { colecao: "almox_mov", registro_id: id, acao: "entregar", antes, depois, usuario_id: ctx.id });
    }
  });
  return { ok: true, confirmadas: ids.length };
}
function exigirPatrimonio(app, auth) {
  const ctx = contextoDe(app, auth);
  if (!temPermissao(ctx, "almox_patrimonio")) throw new Error("S\xF3 o almoxarife cuida do patrim\xF4nio.");
  return ctx;
}
function lerAlmox(tx, col, id, oque) {
  const rec = buscar(tx, col, id);
  if (!rec || rec.getBool("excluido")) throw new Error(`${oque}: n\xE3o encontrado. Sincronize e tente de novo.`);
  return paraObjeto(colecao(col), rec);
}
function mudarAlmox(tx, col, antes, mudancas, acao, usuarioId) {
  const depois = __spreadProps(__spreadValues(__spreadValues({}, antes), mudancas), { versao: Number(antes.versao) + 1, atualizado_por: usuarioId });
  gravar(tx, colecao(col), depois);
  auditar(tx, { colecao: col, registro_id: String(antes.id), acao, antes: semImagens(antes), depois: semImagens(depois), usuario_id: usuarioId });
  return depois;
}
function criarAlmox(tx, col, dados, acao, usuarioId) {
  var _a;
  const c = colecao(col);
  const agora = hojeISO();
  const reg = __spreadProps(__spreadValues({}, dados), { id: String((_a = dados.id) != null ? _a : novoId()), versao: 1, excluido: false, criado_por: usuarioId, atualizado_por: usuarioId, criado_no_aparelho_em: agora });
  if (c.prefixoCodigo) {
    const tipo = c.prefixoCodigo;
    const ano = Number(diaNoTocantins().slice(0, 4));
    reg.codigo = formatarCodigo(tipo, ano, reservarNumeros(tx, tipo, ano, 1).inicio);
  }
  gravar(tx, c, reg);
  auditar(tx, { colecao: col, registro_id: reg.id, acao, antes: null, depois: semImagens(reg), usuario_id: usuarioId });
  return reg;
}
function semImagens(r2) {
  const o2 = __spreadValues({}, r2);
  if ("assinatura" in o2) o2.assinatura = "(assinada)";
  for (const c of ["cpf", "telefone", "email"]) if (o2[c]) o2[c] = "(protegido)";
  if (Array.isArray(o2.bens)) o2.bens = o2.bens.map((b2) => __spreadProps(__spreadValues({}, b2), { foto: b2.foto ? "(foto)" : void 0, foto_devolucao: b2.foto_devolucao ? "(foto)" : void 0 }));
  return o2;
}
function eventoDoBem(tx, ctx, nome, e) {
  criarAlmox(tx, "almox_bem_evento", __spreadProps(__spreadValues({}, e), { feito_por_nome: nome }), "criar", ctx.id);
}
function pendenciasAgora(app) {
  return pendenciasDeBens(todos(app, "almox_emprestimo"), todos(app, "almox_ocorrencia"), diaNoTocantins());
}
var FOTO_PEQUENA = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
function fotoPequena(v, obrigatoria) {
  const s = String(v != null ? v : "");
  if (!s) {
    if (obrigatoria) throw new Error(obrigatoria);
    return "";
  }
  if (s.length > 12e4 || !FOTO_PEQUENA.test(s)) throw new Error("A foto n\xE3o chegou inteira. Tire de novo.");
  return s;
}
var DATA_OK = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
function recusaPatrimonio(tx, col, id, dados, ctx) {
  var _a, _b;
  if (col === "almox_bem") {
    const iguais2 = tx.findRecordsByFilter("almox_bem", "patrimonio_chave = {:c} && id != {:i} && excluido = false", "", 1, 0, { c: String((_a = dados.patrimonio_chave) != null ? _a : ""), i: id });
    if (iguais2.length) return `O patrim\xF4nio ${String(dados.patrimonio)} j\xE1 est\xE1 cadastrado: ${iguais2[0].getString("nome")}.`;
  }
  if (col === "almox_ocorrencia") {
    const bem = buscar(tx, "almox_bem", String((_b = dados.bem_id) != null ? _b : ""));
    if (!bem) return "Este bem n\xE3o est\xE1 no servidor.";
    if (bem.getString("situacao") === "baixado") return "Este bem j\xE1 foi baixado do patrim\xF4nio.";
    if (!temPermissao(ctx, "almox_patrimonio") && bem.getString("responsavel_usuario_id") !== ctx.id) return "S\xF3 quem est\xE1 com o bem, ou o almoxarife, avisa o problema.";
  }
  return null;
}
function aposPatrimonio(tx, col, antes, reg, ctx, nome) {
  var _a, _b, _c, _d, _e, _f;
  if (col === "almox_bem") {
    if (!antes) eventoDoBem(tx, ctx, nome, { bem_id: reg.id, tipo: "entrada", texto: reg.origem === "lista" ? "Entrou pela lista oficial." : "Entrou no almoxarifado." });
    else {
      const mudou3 = ["nome", "descricao", "categoria"].filter((c) => {
        var _a2, _b2;
        return String((_a2 = antes[c]) != null ? _a2 : "") !== String((_b2 = reg[c]) != null ? _b2 : "");
      });
      if (mudou3.length) eventoDoBem(tx, ctx, nome, { bem_id: reg.id, tipo: "edicao", texto: mudou3.map((c) => `${{ nome: "Nome", descricao: "Descri\xE7\xE3o", categoria: "Categoria" }[c]}: ${String(antes[c] || "\u2014")} \u2192 ${String(reg[c] || "\u2014")}`).join("; ").slice(0, 900) });
    }
    return null;
  }
  if (col === "almox_ocorrencia" && !antes) {
    const bem = lerAlmox(tx, "almox_bem", String(reg.bem_id), "Bem");
    const certo = __spreadProps(__spreadValues({}, reg), { patrimonio: bem.patrimonio, bem_nome: bem.nome, emprestimo_id: (_a = bem.emprestimo_id) != null ? _a : "", usuario_id: (_b = bem.responsavel_usuario_id) != null ? _b : "", usuario_nome: (_c = bem.responsavel_nome) != null ? _c : "", registrado_por_nome: nome });
    gravar(tx, colecao(col), certo);
    const tipo = String(reg.tipo);
    mudarAlmox(tx, "almox_bem", bem, ehPerda(tipo) ? { situacao: tipo } : __spreadValues({ estado: tipo === "quebrou" ? "quebrado" : "defeito" }, bem.situacao === "disponivel" ? { situacao: "manutencao" } : {}), "ocorrencia", ctx.id);
    eventoDoBem(tx, ctx, nome, { bem_id: bem.id, tipo: "ocorrencia", texto: `${ROTULO_OCORRENCIA[tipo]}: ${String(reg.relato)}`.slice(0, 900), usuario_nome: String((_d = certo.usuario_nome) != null ? _d : ""), emprestimo_id: String((_e = certo.emprestimo_id) != null ? _e : ""), ocorrencia_id: reg.id, codigo_ref: String((_f = reg.codigo) != null ? _f : "") });
    return certo;
  }
  return null;
}
function almoxComodatarios(app, auth) {
  var _a, _b;
  const ctx = exigirPatrimonio(app, auth);
  const viveiros = new Map(todos(app, "viveiro").map((v) => [v.id, String(v.nome)]));
  const equipe2 = /* @__PURE__ */ new Map();
  for (const v of app.findRecordsByFilter("usuario_viveiro", "excluido = false", "", 0, 0)) {
    if (!equipe2.has(v.getString("usuario_id"))) equipe2.set(v.getString("usuario_id"), `${(_a = NOME_PERFIL[v.getString("perfil")]) != null ? _a : ""}|${(_b = viveiros.get(v.getString("viveiro_id"))) != null ? _b : ""}`);
  }
  const ultimos = /* @__PURE__ */ new Map();
  for (const c of todos(app, "almox_comodatario")) {
    const u = String(c.usuario_id);
    if (!ultimos.has(u) || String(c.criado_no_aparelho_em) > String(ultimos.get(u).criado_no_aparelho_em)) ultimos.set(u, c);
  }
  const pend = pendenciasAgora(app);
  const pessoas = app.findRecordsByFilter("users", "id != ''", "name", 0, 0).filter((u) => u.id !== ctx.id && (equipe2.has(u.id) || u.getBool("gestor_geral") || !!perfilAlmoxDe(u.getString("almox")) || u.getBool("almox_autoriza"))).map((u) => {
    var _a2, _b2, _c;
    const [funcao, lotacao] = ((_a2 = equipe2.get(u.id)) != null ? _a2 : "|").split("|");
    const x = ultimos.get(u.id);
    return { usuario_id: u.id, nome: u.getString("name"), email: String((x == null ? void 0 : x.email) || u.getString("email")), cpf: String((_b2 = x == null ? void 0 : x.cpf) != null ? _b2 : ""), telefone: String((_c = x == null ? void 0 : x.telefone) != null ? _c : ""), funcao: String((x == null ? void 0 : x.funcao) || funcao), lotacao: String((x == null ? void 0 : x.lotacao) || lotacao || "SEMARH"), bloqueio: mensagemBloqueio(pendenciasDaPessoa(pend, { id: u.id })) };
  });
  return { pessoas };
}
function almoxEmprestar(app, auth, corpo) {
  var _a, _b, _c, _d;
  const ctx = exigirPatrimonio(app, auth);
  const txt = (v, max = 160) => String(v != null ? v : "").trim().slice(0, max);
  const pessoa = buscar(app, "users", String((_a = corpo.usuario_id) != null ? _a : ""));
  if (!pessoa) throw new Error("Escolha quem vai levar.");
  if (pessoa.id === ctx.id) throw new Error("Quem leva n\xE3o registra o pr\xF3prio empr\xE9stimo. Outra pessoa precisa registrar.");
  if (!almoxComodatarios(app, auth).pessoas.some((x) => x.usuario_id === pessoa.id)) throw new Error("O empr\xE9stimo \xE9 s\xF3 para a SEMARH e a equipe dos viveiros.");
  const cpf = String((_b = corpo.cpf) != null ? _b : "").replace(/\D/g, "");
  if (!cpfValido(cpf)) throw new Error("Confira o CPF.");
  for (const [v, m] of [[corpo.telefone, "Escreva o telefone."], [corpo.funcao, "Escreva a fun\xE7\xE3o."], [corpo.lotacao, "Escreva a lota\xE7\xE3o."], [corpo.local_uso, "Diga onde o bem vai ser usado."], [corpo.finalidade, "Diga para que vai ser usado."]]) if (!txt(v)) throw new Error(m);
  const hoje = diaNoTocantins();
  const ate = String((_c = corpo.devolver_ate) != null ? _c : "");
  if (!DATA_OK(ate) || ate < hoje) throw new Error("Escolha a data de devolu\xE7\xE3o (de hoje em diante).");
  const assinatura = String((_d = corpo.assinatura) != null ? _d : "");
  if (!/^data:image\/png;base64,/.test(assinatura) || !FOTO_PEQUENA.test(assinatura) || assinatura.length > 6e5) throw new Error("Falta a assinatura de quem leva.");
  const pedidos = Array.isArray(corpo.bens) ? corpo.bens : [];
  if (!pedidos.length) throw new Error("Escolha o bem.");
  if (pedidos.length > 10) throw new Error("No m\xE1ximo 10 bens em cada termo.");
  if (new Set(pedidos.map((b2) => b2.id)).size !== pedidos.length) throw new Error("O mesmo bem est\xE1 duas vezes.");
  const motivo = txt(corpo.liberacao_motivo, 500);
  let resultado2 = null;
  app.runInTransaction((tx) => {
    const bloqueio = mensagemBloqueio(pendenciasDaPessoa(pendenciasAgora(tx), { id: pessoa.id }));
    if (bloqueio && !(ctx.gestorGeral && motivo)) throw new Error(`${bloqueio}${ctx.gestorGeral ? " Para liberar, escreva o motivo." : ""}`);
    const nomePessoa2 = pessoa.getString("name");
    const bens = pedidos.map((b2) => {
      var _a2, _b2, _c2;
      const reg = lerAlmox(tx, "almox_bem", String((_a2 = b2.id) != null ? _a2 : ""), "Bem");
      if (reg.situacao !== "disponivel") throw new Error(`${String(reg.nome)} (Pat. ${String(reg.patrimonio)}) n\xE3o est\xE1 no almoxarifado: ${(_b2 = ROTULO_SITUACAO_BEM[String(reg.situacao)]) != null ? _b2 : ""}${reg.responsavel_nome ? `, com ${String(reg.responsavel_nome)}` : ""}.`);
      const estado = String((_c2 = b2.estado) != null ? _c2 : "bom");
      if (!ESTADOS_BEM.includes(estado) || estado === "quebrado") throw new Error("Bem quebrado n\xE3o pode ser emprestado.");
      return { reg, estado, foto: fotoPequena(b2.foto, `Tire a foto de hoje: ${String(reg.nome)}.`) };
    });
    const codigoCurto = () => novoId().slice(0, 4).toUpperCase();
    const emp = criarAlmox(
      tx,
      "almox_emprestimo",
      __spreadValues({
        comodatario_usuario_id: pessoa.id,
        comodatario_nome: nomePessoa2,
        local_uso: txt(corpo.local_uso),
        finalidade: txt(corpo.finalidade, 300),
        bens: bens.map((b2) => {
          var _a2;
          return { bem_id: b2.reg.id, patrimonio: b2.reg.patrimonio, nome: b2.reg.nome, descricao: String((_a2 = b2.reg.descricao) != null ? _a2 : "").slice(0, 300), estado: b2.estado, foto: b2.foto };
        }),
        entregue_em: hojeISO(),
        devolver_ate: ate,
        prorrogacoes: [],
        situacao: "ativo",
        almoxarife_usuario_id: ctx.id,
        almoxarife_nome: auth.getString("name"),
        verificacao: `${codigoCurto()}-${codigoCurto()}`
      }, bloqueio ? { liberacao_motivo: motivo, liberado_por_nome: auth.getString("name") } : {}),
      "emprestar",
      ctx.id
    );
    criarAlmox(tx, "almox_comodatario", { usuario_id: pessoa.id, emprestimo_id: emp.id, nome: nomePessoa2, cpf, telefone: txt(corpo.telefone, 40), email: txt(corpo.email) || pessoa.getString("email"), funcao: txt(corpo.funcao), lotacao: txt(corpo.lotacao), assinatura: { imagem: assinatura } }, "emprestar", ctx.id);
    for (const b2 of bens) {
      mudarAlmox(tx, "almox_bem", b2.reg, { situacao: "emprestado", estado: b2.estado, local: emp.local_uso, responsavel_usuario_id: pessoa.id, responsavel_nome: nomePessoa2, emprestimo_id: emp.id }, "emprestar", ctx.id);
      eventoDoBem(tx, ctx, auth.getString("name"), { bem_id: b2.reg.id, tipo: "emprestimo", texto: `Para ${nomePessoa2}, em ${String(emp.local_uso)}. Devolver at\xE9 ${diaBR(ate)}. Estado: ${ROTULO_ESTADO_BEM[b2.estado]}.`, usuario_nome: nomePessoa2, emprestimo_id: emp.id, codigo_ref: String(emp.codigo) });
    }
    resultado2 = emp;
  });
  return resultado2;
}
function resolverOcorrencias(tx, bemId, resolucao, usuarioId, nome) {
  for (const o2 of todos(tx, "almox_ocorrencia")) {
    if (o2.bem_id === bemId && o2.situacao !== "resolvida") mudarAlmox(tx, "almox_ocorrencia", o2, { situacao: "resolvida", resolvido_em: hojeISO(), resolvido_por_nome: nome, resolucao }, "resolver", usuarioId);
  }
}
function fecharBemNoTermo(tx, emp, bemId, mudancas, acao, usuarioId) {
  const bens = bensDoEmprestimo(emp).map((b2) => b2.bem_id === bemId && !b2.devolvido_em ? __spreadValues(__spreadProps(__spreadValues({}, b2), { devolvido_em: hojeISO() }), mudancas) : b2);
  const acabou = bens.every((b2) => b2.devolvido_em);
  return mudarAlmox(tx, "almox_emprestimo", emp, __spreadValues({ bens }, acabou ? { situacao: "encerrado", encerrado_em: hojeISO() } : {}), acao, usuarioId);
}
function almoxDevolver(app, auth, id, corpo) {
  var _a, _b;
  const ctx = exigirPatrimonio(app, auth);
  const estado = String((_a = corpo.estado) != null ? _a : "");
  if (!ESTADOS_BEM.includes(estado)) throw new Error("Diga como o bem voltou.");
  const observacao = String((_b = corpo.observacao) != null ? _b : "").trim().slice(0, 500);
  if (estado !== "bom" && !observacao) throw new Error("Escreva o que est\xE1 errado no bem.");
  const foto = fotoPequena(corpo.foto, estado === "bom" ? "" : "Tire a foto do bem.");
  const nome = auth.getString("name");
  let resultado2 = null;
  app.runInTransaction((tx) => {
    var _a2;
    const emp = lerAlmox(tx, "almox_emprestimo", id, "Empr\xE9stimo");
    if (emp.comodatario_usuario_id === ctx.id) throw new Error("Quem est\xE1 com o bem n\xE3o registra a pr\xF3pria devolu\xE7\xE3o. Outra pessoa precisa receber.");
    const b2 = bensDoEmprestimo(emp).find((x) => x.bem_id === corpo.bem_id);
    if (!b2) throw new Error("Este bem n\xE3o est\xE1 neste termo.");
    if (b2.devolvido_em) throw new Error("Este bem j\xE1 foi devolvido.");
    resultado2 = fecharBemNoTermo(tx, emp, b2.bem_id, { estado_devolucao: estado, observacao, foto_devolucao: foto || void 0, recebido_por_nome: nome }, "devolver", ctx.id);
    const bem = lerAlmox(tx, "almox_bem", b2.bem_id, "Bem");
    mudarAlmox(tx, "almox_bem", bem, { situacao: estado === "bom" ? "disponivel" : "manutencao", estado, local: String((_a2 = corpo.local) != null ? _a2 : "").trim().slice(0, 160) || "Almoxarifado Central", responsavel_usuario_id: "", responsavel_nome: "", emprestimo_id: "" }, "devolver", ctx.id);
    eventoDoBem(tx, ctx, nome, { bem_id: b2.bem_id, tipo: "devolucao", texto: `Voltou de ${String(emp.comodatario_nome)}. Estado: ${ROTULO_ESTADO_BEM[estado]}.${observacao ? ` ${observacao}` : ""}`, usuario_nome: String(emp.comodatario_nome), emprestimo_id: id, codigo_ref: String(emp.codigo) });
    resolverOcorrencias(tx, b2.bem_id, `Devolvido (${ROTULO_ESTADO_BEM[estado].toLowerCase()}).`, ctx.id, nome);
  });
  return resultado2;
}
function almoxProrrogar(app, auth, id, corpo) {
  var _a, _b;
  const ctx = exigirPatrimonio(app, auth);
  const ate = String((_a = corpo.ate) != null ? _a : "");
  const motivo = String((_b = corpo.motivo) != null ? _b : "").trim().slice(0, 300);
  if (!motivo) throw new Error("Escreva o motivo do prazo novo.");
  let resultado2 = null;
  app.runInTransaction((tx) => {
    const emp = lerAlmox(tx, "almox_emprestimo", id, "Empr\xE9stimo");
    if (emp.situacao !== "ativo") throw new Error("Este empr\xE9stimo j\xE1 foi encerrado.");
    if (emp.comodatario_usuario_id === ctx.id) throw new Error("Quem est\xE1 com o bem n\xE3o muda o pr\xF3prio prazo. Outra pessoa precisa registrar.");
    if (!DATA_OK(ate) || ate < diaNoTocantins() || ate <= String(emp.devolver_ate)) throw new Error("O prazo novo precisa ser depois do atual.");
    const lista = Array.isArray(emp.prorrogacoes) ? emp.prorrogacoes : [];
    resultado2 = mudarAlmox(tx, "almox_emprestimo", emp, { devolver_ate: ate, prorrogacoes: [...lista, { de: emp.devolver_ate, ate, motivo, por: auth.getString("name"), em: hojeISO() }], lembrete_de: "", atraso_de: "" }, "prorrogar", ctx.id);
    for (const b2 of bensDoEmprestimo(emp)) if (!b2.devolvido_em) eventoDoBem(tx, ctx, auth.getString("name"), { bem_id: b2.bem_id, tipo: "prorrogacao", texto: `Devolver at\xE9 ${diaBR(ate)} (era ${diaBR(emp.devolver_ate)}). ${motivo}`, usuario_nome: String(emp.comodatario_nome), emprestimo_id: id, codigo_ref: String(emp.codigo) });
  });
  return resultado2;
}
function almoxLiberarOcorrencia(app, auth, id, corpo) {
  var _a;
  const ctx = exigirPatrimonio(app, auth);
  const motivo = String((_a = corpo.motivo) != null ? _a : "").trim().slice(0, 500);
  if (!motivo) throw new Error("Escreva o motivo da libera\xE7\xE3o.");
  const nome = auth.getString("name");
  let resultado2 = null;
  app.runInTransaction((tx) => {
    var _a2, _b;
    const o2 = lerAlmox(tx, "almox_ocorrencia", id, "Ocorr\xEAncia");
    if (o2.situacao === "resolvida") throw new Error("Esta ocorr\xEAncia j\xE1 foi resolvida.");
    if (!ehPerda(o2.tipo)) throw new Error("Bem quebrado ou com defeito: a pessoa \xE9 liberada quando devolve o bem.");
    if (o2.usuario_id === ctx.id) throw new Error("Ningu\xE9m libera a si mesmo. Outra pessoa precisa liberar.");
    if (o2.tipo === "furtado" && !o2.boletim) throw new Error("Falta anexar o boletim de ocorr\xEAncia.");
    resultado2 = mudarAlmox(tx, "almox_ocorrencia", o2, { situacao: "resolvida", resolvido_em: hojeISO(), resolvido_por_nome: nome, resolucao: motivo }, "liberar", ctx.id);
    const bem = lerAlmox(tx, "almox_bem", String(o2.bem_id), "Bem");
    if (o2.emprestimo_id && bem.emprestimo_id === o2.emprestimo_id) {
      const emp = lerAlmox(tx, "almox_emprestimo", String(o2.emprestimo_id), "Empr\xE9stimo");
      fecharBemNoTermo(tx, emp, bem.id, { estado_devolucao: o2.tipo, observacao: `Ocorr\xEAncia ${String(o2.codigo)}. ${motivo}`, recebido_por_nome: nome }, "liberar", ctx.id);
      mudarAlmox(tx, "almox_bem", bem, { responsavel_usuario_id: "", responsavel_nome: "", emprestimo_id: "" }, "liberar", ctx.id);
    }
    eventoDoBem(tx, ctx, nome, { bem_id: bem.id, tipo: "liberacao", texto: o2.usuario_nome ? `${String(o2.usuario_nome)} pode pegar material de novo. ${motivo}` : `Ocorr\xEAncia encerrada. ${motivo}`, usuario_nome: String((_a2 = o2.usuario_nome) != null ? _a2 : ""), emprestimo_id: String((_b = o2.emprestimo_id) != null ? _b : ""), ocorrencia_id: id, codigo_ref: String(o2.codigo) });
  });
  return resultado2;
}
function almoxMudarBem(app, auth, id, corpo) {
  var _a, _b;
  const ctx = exigirPatrimonio(app, auth);
  const texto = String((_a = corpo.texto) != null ? _a : "").trim().slice(0, 500);
  const acao = String((_b = corpo.acao) != null ? _b : "");
  const nome = auth.getString("name");
  let resultado2 = null;
  app.runInTransaction((tx) => {
    const bem = lerAlmox(tx, "almox_bem", id, "Bem");
    const s = String(bem.situacao);
    if (s === "baixado") throw new Error("Este bem j\xE1 foi baixado.");
    if (bem.emprestimo_id) throw new Error(`O bem est\xE1 com ${String(bem.responsavel_nome)}. Registre a devolu\xE7\xE3o primeiro.`);
    let m;
    let evento;
    if (acao === "local") {
      if (!texto) throw new Error("Escreva o lugar novo.");
      [m, evento] = [{ local: texto.slice(0, 160) }, `De ${String(bem.local || "sem local")} para ${texto}.`];
    } else if (acao === "manutencao") {
      if (s !== "disponivel") throw new Error("S\xF3 o bem que est\xE1 no almoxarifado vai para conserto.");
      if (!texto) throw new Error("Escreva o que precisa consertar.");
      [m, evento] = [{ situacao: "manutencao", estado: "defeito" }, texto];
    } else if (acao === "conserto") {
      if (s !== "manutencao") throw new Error("Este bem n\xE3o est\xE1 em conserto.");
      [m, evento] = [{ situacao: "disponivel", estado: "bom" }, texto || "Consertado."];
      resolverOcorrencias(tx, id, "Consertado.", ctx.id, nome);
    } else if (acao === "achado") {
      if (!ehPerda(s)) throw new Error("Este bem n\xE3o est\xE1 perdido.");
      if (!texto) throw new Error("Escreva onde foi achado.");
      [m, evento] = [{ situacao: "disponivel", local: "Almoxarifado Central" }, texto];
      resolverOcorrencias(tx, id, "Foi achado.", ctx.id, nome);
    } else if (acao === "baixa") {
      if (!ctx.gestorGeral) throw new Error("S\xF3 o administrador d\xE1 baixa no patrim\xF4nio.");
      if (!texto) throw new Error("Escreva o motivo da baixa.");
      [m, evento] = [{ situacao: "baixado", baixa_motivo: texto, baixado_em: hojeISO() }, texto];
      resolverOcorrencias(tx, id, "Bem baixado.", ctx.id, nome);
    } else throw new Error("Mudan\xE7a desconhecida.");
    resultado2 = mudarAlmox(tx, "almox_bem", bem, m, acao, ctx.id);
    eventoDoBem(tx, ctx, nome, { bem_id: id, tipo: acao, texto: evento });
  });
  return resultado2;
}
function almoxLiberarPedido(app, auth, id, corpo) {
  var _a;
  const ctx = soAdministrador(app, auth);
  const motivo = String((_a = corpo.motivo) != null ? _a : "").trim().slice(0, 500);
  if (!motivo) throw new Error("Escreva o motivo da libera\xE7\xE3o.");
  let resultado2 = null;
  app.runInTransaction((tx) => {
    const p = lerPedidoAlmox(tx, id);
    if (p.solicitante_usuario_id === ctx.id) throw new Error("Ningu\xE9m libera a si mesmo. Outra pessoa precisa liberar.");
    if (["entregue", "recusado", "cancelado"].includes(String(p.situacao))) throw new Error("Este pedido j\xE1 foi conclu\xEDdo.");
    resultado2 = mudarAlmox(tx, "almox_pedido", p, { liberacao_motivo: motivo, liberado_por_nome: auth.getString("name"), liberado_em: hojeISO() }, "liberar", ctx.id);
  });
  return resultado2;
}
function exigirSemPendencia(tx, quem, itemIds) {
  const pend = pendenciasDaPessoa(pendenciasAgora(tx), quem);
  if (!pend.length || itemIds.every((i) => {
    var _a;
    return ((_a = buscar(tx, "almox_item", i)) == null ? void 0 : _a.getString("categoria")) === "epi";
  })) return;
  throw new Error(`${mensagemBloqueio(pend)} S\xF3 EPI pode sair.`);
}
function almoxAvisarPrazos(app, hoje = diaNoTocantins()) {
  var _a;
  let n2 = 0;
  const em2 = new Date(Date.parse(`${hoje}T00:00:00Z`) + 2 * 864e5).toISOString().slice(0, 10);
  for (const e of todos(app, "almox_emprestimo")) {
    if (e.situacao !== "ativo") continue;
    const prazo = String((_a = e.devolver_ate) != null ? _a : "").slice(0, 10);
    const campo = prazo < hoje ? "atraso_de" : prazo <= em2 ? "lembrete_de" : "";
    if (!campo || e[campo] === prazo) continue;
    mudarAlmox(app, "almox_emprestimo", e, { [campo]: prazo }, "avisar_prazo", "sistema");
    n2++;
  }
  return n2;
}

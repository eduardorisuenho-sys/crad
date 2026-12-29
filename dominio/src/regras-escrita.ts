/**
 * Regras de negócio aplicadas a toda gravação que vem dos aparelhos
 * (além das permissões por perfil). Algumas mudanças só o servidor faz:
 * aprovar pedido, criar reserva, expirar prazo.
 */
import { chavePatrimonio } from './patrimonio';
import { violacaoCompra } from './almox-compra';
import { perfisPara, type ContextoUsuario } from './acesso';
import type { Colecao } from './esquema';
import { temPermissao } from './permissoes';
import { SITUACOES_APROVADAS, SITUACOES_CANCELAVEIS } from './doacao';

type Reg = Record<string, unknown>;

/** Situações da doação que só o servidor define (análise e prazo). */
export const SITUACOES_SO_SERVIDOR = ['aprovada', 'aprovada_parcial', 'negada', 'expirada'];
const CAMPOS_ANALISE = ['analisado_por', 'analisado_em', 'justificativa', 'retirar_ate'];

const mudou = (antes: Reg | null, depois: Reg, campo: string) => (antes ? antes[campo] : undefined) !== depois[campo] && !(antes === null && (depois[campo] === undefined || depois[campo] === null || depois[campo] === ''));

function soSolicitante(ctx: ContextoUsuario, reg: Reg): boolean {
  const p = perfisPara(ctx, reg.viveiro_id);
  return p.has('solicitante') && !p.has('viveirista') && !p.has('gestor') && !p.has('coletor');
}

/** Números que podem ser negativos (coordenadas, ordem, saldo contado). Os movimentos têm regra própria. */
const PODE_NEGATIVO = new Set(['lat', 'lon', 'altitude', 'ordem', 'pontuacao', 'saldo_sistema']);

/** Quantidade que não existe no mundo real: negativa, zero ou quebrada onde não pode. */
function quantidadeImpossivel(col: Colecao, antes: Reg | null, depois: Reg): string | null {
  if (col.nome === 'movimento_estoque_mudas') {
    if (antes || depois.quantidade === undefined || depois.quantidade === null) return null; // falta: outro aviso
    const q = Number(depois.quantidade);
    if (!Number.isInteger(q) || (depois.tipo !== 'ajuste_inventario' && q <= 0)) return 'A quantidade de mudas deve ser um número inteiro maior que zero.';
    return null;
  }
  if (col.nome === 'movimento_sementes' && depois.tipo === 'ajuste') return null;
  if (col.nome === 'almox_mov') return null;
  if (col.nome === 'doacao_item' && mudou(antes, depois, 'qtd_pedida')) {
    const q = Number(depois.qtd_pedida);
    if (!Number.isInteger(q) || q <= 0) return 'A quantidade de mudas do pedido deve ser um número inteiro maior que zero.';
  }
  const negativo = col.campos.find((c) => c.tipo === 'numero' && !PODE_NEGATIVO.has(c.nome) && mudou(antes, depois, c.nome) && Number(depois[c.nome]) < 0);
  return negativo ? 'A quantidade não pode ser negativa.' : null;
}

/** Devolve o motivo da recusa, ou null se a gravação pode seguir. */
export function violacaoRegra(col: Colecao, antes: Reg | null, depois: Reg, ctx: ContextoUsuario): string | null {
  const impossivel = quantidadeImpossivel(col, antes, depois);
  if (impossivel) return impossivel;
  // Permissões por funcionalidade que não dependem só da coleção.
  if (col.nome === 'matriz' && mudou(antes, depois, 'situacao_validacao') && !(antes === null && depois.situacao_validacao === 'pendente')) {
    if (!temPermissao(ctx, 'validar_matriz', depois.viveiro_id)) return 'Você não tem permissão para aprovar árvores.';
  }
  if (col.nome === 'monitoramento' && depois.tipo === 'vistoria' && mudou(antes, depois, 'tipo')) {
    if (!temPermissao(ctx, 'vistoria', depois.viveiro_id)) return 'Você não tem permissão para registrar vistoria.';
  }
  if (col.nome === 'lote_mudas') {
    if (!antes && depois.origem === 'estoque_inicial') {
      if (!temPermissao(ctx, 'estoque_inicial', depois.viveiro_id)) return 'Você não tem permissão para cadastrar mudas que já estavam no viveiro.';
    } else {
      // Semear, cuidar e mudar o lote é da produção (o estoque inicial só cadastra).
      if (!temPermissao(ctx, 'producao', depois.viveiro_id)) return 'Você não tem permissão para semear e cuidar das mudas.';
      if (!antes && !depois.lote_sementes_id) return 'Informe o lote de sementes da semeadura.';
    }
  }
  if (col.nome === 'coleta' && !depois.matriz_id && !depois.especie_id) return 'Informe a árvore cadastrada ou, se ela não foi cadastrada, a espécie.';
  if (col.nome === 'movimento_estoque_mudas') {
    // Cada movimento pede a permissão da tarefa que o gera.
    const tarefa = !antes && depois.tipo === 'entrada' && depois.referencia === 'estoque inicial' ? 'estoque_inicial' : depois.tipo === 'saida_doacao' ? 'retirada' : depois.tipo === 'ajuste_inventario' ? 'inventario' : 'producao';
    if (!temPermissao(ctx, tarefa, depois.viveiro_id) && !temPermissao(ctx, 'producao', depois.viveiro_id)) return 'Você não tem permissão para este movimento de mudas.';
  }
  if (col.nome === 'usuario_viveiro' && !ctx.gestorGeral) {
    // Igual às rotas da equipe: só um gestor do viveiro dá ou tira o perfil de gestor.
    const envolveGestor = depois.perfil === 'gestor' || antes?.perfil === 'gestor';
    if (envolveGestor && !(ctx.perfisPorViveiro[String(depois.viveiro_id)] ?? []).includes('gestor')) return 'Só um gestor pode cadastrar ou tirar outro gestor.';
    if (depois.usuario_id === ctx.id && (mudou(antes, depois, 'perfil') || !antes)) return 'Ninguém muda o próprio perfil.';
  }
  if (col.nome === 'parametro' && (depois.chave === 'permissoes' || antes?.chave === 'permissoes') && !ctx.gestorGeral) {
    return 'Só o administrador muda a tabela de permissões.';
  }
  if (col.nome === 'parametro' && (depois.chave === 'termo_compromisso' || antes?.chave === 'termo_compromisso') && !ctx.gestorGeral) {
    return 'Só o administrador muda o termo de compromisso.';
  }
  if (col.nome === 'doacao') {
    // quem pede mudas pelo app precisa aceitar o termo de compromisso
    if (!antes && soSolicitante(ctx, depois) && (!depois.termo_aceito_em || !String(depois.termo_texto ?? '').trim())) {
      return 'Para pedir mudas é preciso ler e aceitar o termo de compromisso e declaração.';
    }
    if (!antes && ['retirada', 'cancelada'].includes(String(depois.situacao))) return 'O pedido novo começa em análise.';
    if (antes && depois.excluido && !antes.excluido && soSolicitante(ctx, antes) && !['rascunho', 'cancelada'].includes(String(antes.situacao))) {
      return 'O pedido já foi enviado e não pode ser apagado. Se desistiu, use “Cancelar pedido”.';
    }
    if (mudou(antes, depois, 'situacao') && SITUACOES_SO_SERVIDOR.includes(String(depois.situacao))) {
      return 'A aprovação do pedido é feita com internet, para reservar as mudas no servidor.';
    }
    if (antes && mudou(antes, depois, 'situacao') && depois.situacao === 'cancelada' && !SITUACOES_CANCELAVEIS.includes(String(antes.situacao))) {
      return 'Este pedido não pode mais ser cancelado: as mudas já foram retiradas ou o pedido foi recusado.';
    }
    if (soSolicitante(ctx, depois)) {
      if (CAMPOS_ANALISE.some((c) => mudou(antes, depois, c))) return 'O solicitante não altera a análise do pedido.';
      if (mudou(antes, depois, 'situacao') && !['rascunho', 'enviada', 'cancelada'].includes(String(depois.situacao))) return 'O solicitante só envia ou cancela o pedido.';
      if (antes && !['rascunho', 'enviada'].includes(String(antes.situacao)) && depois.situacao !== 'cancelada') return 'O pedido já foi analisado e não pode ser mudado pelo solicitante.';
    }
    if (antes && mudou(antes, depois, 'situacao') && depois.situacao === 'retirada' && !['aprovada', 'aprovada_parcial'].includes(String(antes.situacao))) {
      return 'Só pedidos aprovados podem ser retirados.';
    }
    // aprovado só vai para retirado ou cancelado; retirado, cancelado e recusado não voltam atrás
    if (antes && mudou(antes, depois, 'situacao') && !['retirada', 'cancelada'].includes(String(depois.situacao)) && [...SITUACOES_APROVADAS, 'retirada', 'cancelada', 'negada', 'expirada'].includes(String(antes.situacao))) {
      return 'Este pedido já foi analisado e não volta para análise.';
    }
  }
  if (col.nome === 'doacao_item') {
    if (mudou(antes, depois, 'qtd_aprovada')) return 'A quantidade aprovada é definida na análise do pedido (com internet).';
    if (soSolicitante(ctx, depois) && mudou(antes, depois, 'qtd_entregue')) return 'A entrega é registrada pelo viveiro.';
  }
  if (col.nome.startsWith('almox_')) return violacaoAlmox(col, antes, depois, ctx);
  if (col.nome === 'reserva') {
    if (!antes) return 'Reservas são criadas pelo servidor ao aprovar o pedido.';
    if (mudou(antes, depois, 'quantidade') || mudou(antes, depois, 'lote_mudas_id')) return 'A reserva não pode ser alterada.';
    if (mudou(antes, depois, 'situacao') && !(antes.situacao === 'ativa' && ['consumida', 'cancelada'].includes(String(depois.situacao)))) {
      return 'A reserva só pode ser consumida (retirada) ou cancelada.';
    }
  }
  return null;
}

/** Situações do pedido ao almoxarifado que só o servidor grava (análise e entrega, com internet). */
export const SITUACOES_ALMOX_SO_SERVIDOR = ['aprovado', 'aprovado_parcial', 'recusado', 'entregue'];
export const SITUACOES_ALMOX_CANCELAVEIS = ['enviado', 'aprovado', 'aprovado_parcial'];
const CAMPOS_ANALISE_ALMOX = ['analisado_por', 'analisado_por_nome', 'analisado_em', 'entregue_por', 'entregue_por_nome', 'entregue_em', 'recebedor', 'liberacao_motivo', 'liberado_por_nome', 'liberado_em'];
/** Onde o bem está, com quem e em que situação: só o servidor muda (empréstimo, devolução, ocorrência, baixa). */
const CAMPOS_BEM_SO_SERVIDOR = ['patrimonio', 'patrimonio_chave', 'situacao', 'estado', 'local', 'responsavel_usuario_id', 'responsavel_nome', 'emprestimo_id', 'baixa_motivo', 'baixado_em'];

function violacaoAlmox(col: Colecao, antes: Reg | null, depois: Reg, ctx: ContextoUsuario): string | null {
  if (col.nome === 'almox_mov') {
    const q = Number(depois.quantidade);
    if (!Number.isFinite(q) || q === 0) return 'Informe a quantidade.';
    if (depois.tipo !== 'acerto' && q < 0) return 'A quantidade não pode ser negativa.';
    if (depois.tipo === 'acerto' && !String(depois.motivo ?? '').trim()) return 'Escreva o motivo do acerto.';
    if (depois.tipo === 'saida' && !String(depois.destino ?? '').trim()) return 'Diga para onde vai o material.';
    return null;
  }
  if (col.nome === 'almox_item') {
    if (depois.minimo !== undefined && depois.minimo !== null && Number(depois.minimo) < 0) return 'O mínimo não pode ser negativo.';
    return null;
  }
  if (['almox_emprestimo', 'almox_comodatario', 'almox_bem_evento'].includes(col.nome)) return 'O empréstimo é registrado com internet.';
  if (col.nome === 'almox_bem') {
    if (!antes) {
      if (!depois.patrimonio_chave || chavePatrimonio(depois.patrimonio) !== depois.patrimonio_chave) return 'Escreva o número da plaqueta.';
      if (depois.situacao !== 'disponivel' && depois.situacao !== 'manutencao') return 'O bem novo entra no almoxarifado ou em conserto.';
      if (depois.responsavel_usuario_id || depois.emprestimo_id) return 'O empréstimo é registrado com internet.';
      return null;
    }
    return CAMPOS_BEM_SO_SERVIDOR.some((c) => mudou(antes, depois, c)) ? 'Esta mudança do bem é registrada com internet.' : null;
  }
  if (col.nome === 'almox_ocorrencia') {
    if (antes) return 'A ocorrência não muda: o almoxarifado resolve.';
    if (depois.situacao !== 'aberta') return 'A ocorrência começa em aberto.';
    if (!String(depois.relato ?? '').trim()) return 'Conte o que aconteceu.';
    return null;
  }
  if (col.nome === 'almox_compra') return violacaoCompra(antes as never, depois as never, ctx);
  if (col.nome !== 'almox_pedido') return null;
  if (!antes) {
    if (depois.situacao !== 'enviado') return 'O pedido ao almoxarifado começa como enviado.';
    if (!ctx.gestorGeral && depois.solicitante_usuario_id !== ctx.id) return 'Cada pessoa faz o próprio pedido.';
    const itens = Array.isArray(depois.itens) ? (depois.itens as Reg[]) : [];
    if (!itens.length || itens.some((i) => !(Number(i.pedida) > 0))) return 'Escolha os itens e a quantidade de cada um.';
    return null;
  }
  if (mudou(antes, depois, 'situacao') && SITUACOES_ALMOX_SO_SERVIDOR.includes(String(depois.situacao))) {
    return 'A aprovação e a entrega são registradas com internet.';
  }
  if (mudou(antes, depois, 'situacao') && depois.situacao === 'cancelado' && !SITUACOES_ALMOX_CANCELAVEIS.includes(String(antes.situacao))) {
    return 'Este pedido não pode mais ser cancelado: já foi entregue, recusado ou cancelado.';
  }
  if (mudou(antes, depois, 'situacao') && !['cancelado'].includes(String(depois.situacao))) return 'Mudança de situação não permitida.';
  if (CAMPOS_ANALISE_ALMOX.some((c) => mudou(antes, depois, c)) || mudou(antes, depois, 'solicitante_usuario_id')) return 'A análise e a entrega são registradas pelo almoxarifado.';
  if (JSON.stringify(antes.itens ?? null) !== JSON.stringify(depois.itens ?? null) && antes.situacao !== 'enviado') return 'O pedido já foi analisado: os itens não mudam mais.';
  if (!ctx.gestorGeral && antes.solicitante_usuario_id !== ctx.id) return 'Só quem fez o pedido pode mudá-lo ou cancelá-lo.';
  return null;
}

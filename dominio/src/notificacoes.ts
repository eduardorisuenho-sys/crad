/**
 * Notificações: quando chega do servidor uma novidade que interessa à pessoa
 * (pedido novo, aprovação, recusa, retirada combinada, mudas entregues,
 * pedido cancelado, plantio registrado, lote pronto, mudas ou
 * sementes de outro viveiro, pedido de acesso), o app toca um som, vibra e
 * mostra um aviso. Aqui só a regra de quem é avisado do quê.
 */
import { bensDoEmprestimo, diaBR, ROTULO_OCORRENCIA } from './patrimonio';
import { descreverQuantidade } from './transferencia';
import type { ContextoUsuario } from './acesso';
import { temPermissao } from './permissoes';

type Reg = Record<string, unknown>;

export interface Notificacao {
  titulo: string;
  texto: string;
  /** tela que abre ao tocar no aviso */
  rota: string;
  /** boa notícia (som "plim", vibração curta) ou atenção (dois toques graves, vibração longa) */
  tipo: 'bom' | 'atencao';
}

const EM_ANALISE = ['enviada', 'em_analise'];
const APROVADA = ['aprovada', 'aprovada_parcial'];
const dia = (v: unknown) => String(v ?? '').slice(0, 10).split('-').reverse().join('/');
const mudou = (antes: Reg | undefined, depois: Reg, campo: string) => (antes ? antes[campo] : undefined) !== depois[campo];

/** Notificação para a pessoa, ou null. `antes` é o que o aparelho tinha (undefined = registro novo). */
export function notificacaoPara(colecao: string, antes: Reg | undefined, depois: Reg, ctx: ContextoUsuario): Notificacao | null {
  if (depois.excluido && colecao !== 'matriz') return null;
  // O que a própria pessoa fez não vira aviso para ela.
  if (depois.atualizado_por === ctx.id || (!antes && depois.criado_por === ctx.id)) return null;
  const id = String(depois.id ?? '');
  const codigo = String(depois.codigo ?? '');

  if (colecao === 'doacao') {
    const meu = depois.solicitante_usuario_id === ctx.id;
    const rota = `/doacao/${id}`;
    // pedidos que tinham vencido pelo prazo antigo e voltaram a valer
    if (meu && antes?.situacao === 'expirada') {
      if (APROVADA.includes(String(depois.situacao))) return { titulo: 'Seu pedido voltou a valer', texto: `Pedido ${codigo}: as mudas estão reservadas de novo, sem prazo. Espere o contato do viveiro para combinar o dia da retirada.`, rota, tipo: 'bom' };
      if (EM_ANALISE.includes(String(depois.situacao))) return { titulo: 'Seu pedido voltou para análise', texto: `Pedido ${codigo}: o viveiro vai analisar de novo.`, rota, tipo: 'bom' };
    }
    if (EM_ANALISE.includes(String(depois.situacao)) && (!antes || !EM_ANALISE.includes(String(antes.situacao))) && !meu && temPermissao(ctx, 'aprovar_doacao', depois.viveiro_id)) {
      return { titulo: 'Novo pedido de mudas', texto: `O pedido ${codigo} está aguardando análise.`, rota, tipo: 'atencao' };
    }
    if (mudou(antes, depois, 'situacao') && APROVADA.includes(String(depois.situacao))) {
      if (meu) return { titulo: 'Seu pedido de mudas foi aprovado!', texto: `Pedido ${codigo}: espere o contato do viveiro para combinar o dia da retirada. Não vá ao viveiro antes disso.`, rota, tipo: 'bom' };
      if (temPermissao(ctx, 'retirada', depois.viveiro_id)) return { titulo: 'Pedido aprovado', texto: `O pedido ${codigo} foi aprovado: combine a retirada com quem pediu.`, rota, tipo: 'bom' };
    }
    if (meu && mudou(antes, depois, 'situacao') && depois.situacao === 'negada') {
      return { titulo: 'Seu pedido de mudas não foi aprovado', texto: `Pedido ${codigo}. Veja o motivo no pedido.`, rota, tipo: 'atencao' };
    }
    if (meu && depois.retirada_combinada && mudou(antes, depois, 'retirada_combinada')) {
      return { titulo: 'Retirada combinada', texto: `Busque as mudas do pedido ${codigo} em ${dia(depois.retirada_combinada)}.`, rota, tipo: 'bom' };
    }
    if (antes && mudou(antes, depois, 'situacao')) {
      if (meu && depois.situacao === 'retirada') return { titulo: 'Mudas entregues', texto: `Pedido ${codigo}: depois de plantar as mudas em APP, registre o plantio com fotos em Pós-plantio (pedidos do Plantando Água não precisam).`, rota, tipo: 'bom' };
      if (depois.situacao === 'cancelada') {
        if (meu) return { titulo: 'Pedido cancelado', texto: `O pedido ${codigo} foi cancelado pelo viveiro. Veja o motivo no pedido.`, rota, tipo: 'atencao' };
        if (temPermissao(ctx, 'aprovar_doacao', depois.viveiro_id)) return { titulo: 'Pedido cancelado', texto: `Quem pediu cancelou o pedido ${codigo}.${APROVADA.includes(String(antes.situacao)) || antes.situacao === 'aguardando_retirada' ? ' As mudas reservadas voltaram para o catálogo.' : ''}`, rota, tipo: 'atencao' };
      }
    }
    return null;
  }

  if (colecao === 'almox_pedido') {
    const meu = depois.solicitante_usuario_id === ctx.id;
    const rota = `/almoxarifado/pedidos/${id}`;
    const sit = String(depois.situacao ?? '');
    const novo = !antes || mudou(antes, depois, 'situacao');
    if (!novo) return null;
    if (sit === 'enviado' && !meu && temPermissao(ctx, 'almox_aprovar')) return { titulo: 'Novo pedido ao almoxarifado', texto: `${String(depois.solicitante_nome ?? 'Alguém')} pediu material (${codigo}) para ${String(depois.destino ?? '')}. Aprove ou recuse.`, rota, tipo: 'atencao' };
    if (sit === 'aprovado' || sit === 'aprovado_parcial') {
      if (meu) return { titulo: 'Seu pedido ao almoxarifado foi aprovado', texto: `Pedido ${codigo}${sit === 'aprovado_parcial' ? ' (aprovado em parte)' : ''}: o almoxarifado vai separar o material.`, rota, tipo: 'bom' };
      if (ctx.almox === 'almoxarife') return { titulo: 'Pedido aprovado: separe o material', texto: `Pedido ${codigo} de ${String(depois.solicitante_nome ?? '')}, para ${String(depois.destino ?? '')}.`, rota, tipo: 'bom' };
    }
    if (meu && sit === 'recusado') return { titulo: 'Seu pedido ao almoxarifado foi recusado', texto: `Pedido ${codigo}. Veja o motivo no pedido.`, rota, tipo: 'atencao' };
    if (meu && sit === 'entregue') return { titulo: 'Material entregue', texto: `O pedido ${codigo} foi entregue.`, rota, tipo: 'bom' };
    if (!meu && sit === 'cancelado' && (temPermissao(ctx, 'almox_aprovar') || ctx.almox === 'almoxarife')) return { titulo: 'Pedido ao almoxarifado cancelado', texto: `${String(depois.solicitante_nome ?? 'Quem pediu')} cancelou o pedido ${codigo}.`, rota, tipo: 'atencao' };
    return null;
  }

  if (colecao === 'almox_compra') {
    if (antes && !mudou(antes, depois, 'situacao')) return null;
    const meu = depois.solicitante_usuario_id === ctx.id;
    const rota = `/almoxarifado/compras/${id}`;
    const nome = String(depois.nome ?? 'item');
    const sit = String(depois.situacao ?? '');
    if (sit === 'enviado' && !meu && ctx.gestorGeral) return { titulo: 'Pedido de compra', texto: `${String(depois.solicitante_nome ?? 'Alguém')} pediu: ${nome}.`, rota, tipo: 'atencao' };
    if (sit === 'aprovado' && meu) return { titulo: 'Compra aprovada', texto: `${nome} entrou na lista de compras.`, rota, tipo: 'bom' };
    if (sit === 'recusado' && meu) return { titulo: 'Compra recusada', texto: `${nome}. ${String(depois.motivo ?? '')}`.trim(), rota, tipo: 'atencao' };
    if (sit === 'comprado' && meu) return { titulo: 'O item chegou', texto: `${nome} já está no almoxarifado.`, rota, tipo: 'bom' };
    return null;
  }

  if (colecao === 'almox_emprestimo') {
    const meu = depois.comodatario_usuario_id === ctx.id;
    const rota = `/almoxarifado/emprestimos/${id}`;
    const bens = bensDoEmprestimo(depois);
    const nomes = bens.filter((b) => !b.devolvido_em).map((b) => b.nome).join(', ') || bens.map((b) => b.nome).join(', ');
    const prazo = diaBR(depois.devolver_ate);
    if (!antes) return meu ? { titulo: 'Bem emprestado a você', texto: `${nomes}. Devolva até ${prazo}.`, rota, tipo: 'bom' } : null;
    if (mudou(antes, depois, 'atraso_de') && depois.atraso_de) {
      if (meu) return { titulo: 'Prazo vencido', texto: `Devolva ${nomes} ao almoxarifado. Era até ${prazo}.`, rota, tipo: 'atencao' };
      if (temPermissao(ctx, 'almox_patrimonio')) return { titulo: 'Devolução atrasada', texto: `${String(depois.comodatario_nome ?? '')} não devolveu ${nomes}.`, rota, tipo: 'atencao' };
      return null;
    }
    if (!meu) return null;
    if (mudou(antes, depois, 'devolver_ate')) return { titulo: 'Prazo novo', texto: `${nomes}: devolva até ${prazo}.`, rota, tipo: 'bom' };
    if (mudou(antes, depois, 'lembrete_de') && depois.lembrete_de) return { titulo: 'Está perto de devolver', texto: `${nomes}: devolva até ${prazo}.`, rota, tipo: 'atencao' };
    if (mudou(antes, depois, 'situacao') && depois.situacao === 'encerrado') return { titulo: 'Empréstimo encerrado', texto: `O termo ${codigo} foi encerrado.`, rota, tipo: 'bom' };
    return null;
  }

  if (colecao === 'almox_ocorrencia') {
    const rota = `/almoxarifado/ocorrencias/${id}`;
    const bem = `${String(depois.bem_nome ?? '')} (Pat. ${String(depois.patrimonio ?? '')})`;
    if (!antes) return depois.criado_por !== ctx.id && temPermissao(ctx, 'almox_patrimonio') ? { titulo: `${ROTULO_OCORRENCIA[String(depois.tipo)] ?? 'Problema'}: ${bem}`, texto: String(depois.usuario_nome ? `Estava com ${String(depois.usuario_nome)}.` : 'Estava no almoxarifado.'), rota, tipo: 'atencao' } : null;
    if (depois.usuario_id === ctx.id && mudou(antes, depois, 'situacao') && depois.situacao === 'resolvida') return { titulo: 'Ocorrência resolvida', texto: bem, rota, tipo: 'bom' };
    return null;
  }

  if (colecao === 'plantio' && !antes && temPermissao(ctx, 'vistoria', depois.viveiro_id)) {
    return { titulo: 'Plantio registrado', texto: 'Quem recebeu as mudas registrou o plantio. Confira as fotos.', rota: `/pos-plantio/${id}`, tipo: 'bom' };
  }

  if (colecao === 'lote_mudas' && antes && mudou(antes, depois, 'fase_atual') && depois.fase_atual === 'pronta' && temPermissao(ctx, 'producao', depois.viveiro_id)) {
    return { titulo: 'Lote pronto para ir ao campo', texto: `O lote ${codigo} ficou pronto e já está no catálogo.`, rota: `/viveiro/lotes/${id}`, tipo: 'bom' };
  }

  if (colecao === 'transferencia') {
    const perm = depois.tipo === 'mudas' ? 'producao' : 'lotes_sementes';
    const oque = `${descreverQuantidade(depois)} de ${String(depois.especie_nome ?? (depois.tipo === 'mudas' ? 'mudas' : 'sementes'))}`;
    const rota = `/transferencias/${id}`;
    // o envio já entra no outro viveiro: avisa quem recebeu (quem enviou foi quem fez)
    if (mudou(antes, depois, 'situacao') && depois.situacao === 'recebida' && temPermissao(ctx, perm, depois.viveiro_destino_id) && !temPermissao(ctx, perm, depois.viveiro_origem_id)) return { titulo: depois.tipo === 'mudas' ? 'Chegaram mudas de outro viveiro' : 'Chegaram sementes de outro viveiro', texto: `${String(depois.viveiro_origem_nome ?? 'Outro viveiro')} enviou ${oque}. Já estão no lote ${String(depois.lote_destino_codigo ?? 'novo')} deste viveiro.`, rota, tipo: 'bom' };
    return null;
  }

  if (colecao === 'pedido_acesso' && !antes && depois.situacao === 'pendente' && temPermissao(ctx, 'equipe', depois.viveiro_id)) {
    return { titulo: 'Novo pedido de acesso', texto: `${String(depois.nome ?? 'Alguém')} quer entrar na equipe como ${String(depois.perfil ?? '')}.`, rota: '/equipe', tipo: 'atencao' };
  }

  return null;
}

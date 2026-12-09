/**
 * Notificações: quando chega do servidor uma novidade que interessa à pessoa
 * (pedido de mudas novo, aprovação, retirada combinada, pedido de acesso),
 * o app toca um som e mostra um aviso. Aqui só a regra de quem é avisado do quê.
 */
import { descreverQuantidade } from './transferencia';
import type { ContextoUsuario } from './acesso';
import { temPermissao } from './permissoes';

type Reg = Record<string, unknown>;

export interface Notificacao {
  titulo: string;
  texto: string;
  /** tela que abre ao tocar no aviso */
  rota: string;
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
    if (EM_ANALISE.includes(String(depois.situacao)) && (!antes || !EM_ANALISE.includes(String(antes.situacao))) && !meu && temPermissao(ctx, 'aprovar_doacao', depois.viveiro_id)) {
      return { titulo: 'Novo pedido de mudas', texto: `O pedido ${codigo} está aguardando análise.`, rota };
    }
    if (mudou(antes, depois, 'situacao') && APROVADA.includes(String(depois.situacao))) {
      if (meu) return { titulo: 'Seu pedido de mudas foi aprovado!', texto: `Pedido ${codigo}: fale com o viveiro para combinar o dia da retirada.`, rota };
      if (temPermissao(ctx, 'retirada', depois.viveiro_id)) return { titulo: 'Pedido aprovado', texto: `O pedido ${codigo} foi aprovado: combine a retirada com quem pediu.`, rota };
    }
    if (meu && mudou(antes, depois, 'situacao') && depois.situacao === 'negada') {
      return { titulo: 'Seu pedido de mudas não foi aprovado', texto: `Pedido ${codigo}. Veja o motivo no pedido.`, rota };
    }
    if (meu && depois.retirada_combinada && mudou(antes, depois, 'retirada_combinada')) {
      return { titulo: 'Retirada combinada', texto: `Busque as mudas do pedido ${codigo} em ${dia(depois.retirada_combinada)}.`, rota };
    }
    return null;
  }

  if (colecao === 'transferencia') {
    const perm = depois.tipo === 'mudas' ? 'producao' : 'lotes_sementes';
    const oque = `${descreverQuantidade(depois)} de ${String(depois.especie_nome ?? (depois.tipo === 'mudas' ? 'mudas' : 'sementes'))}`;
    const rota = `/transferencias/${id}`;
    if (!antes && depois.situacao === 'pedida' && temPermissao(ctx, perm, depois.viveiro_origem_id)) return { titulo: 'Pedido de transferência', texto: `${String(depois.viveiro_destino_nome ?? 'Outro viveiro')} pede ${oque}.`, rota };
    if (mudou(antes, depois, 'situacao') && depois.situacao === 'enviada' && temPermissao(ctx, perm, depois.viveiro_destino_id)) return { titulo: depois.tipo === 'mudas' ? 'Mudas a caminho' : 'Sementes a caminho', texto: `${String(depois.viveiro_origem_nome ?? 'Outro viveiro')} enviou ${oque}. Confira quando chegar.`, rota };
    if (mudou(antes, depois, 'situacao') && depois.situacao === 'recusada' && temPermissao(ctx, perm, depois.viveiro_destino_id)) return { titulo: 'Pedido de transferência recusado', texto: `${String(depois.viveiro_origem_nome ?? 'O viveiro')} não pôde enviar ${oque}. Veja o motivo.`, rota };
    // o envio já entra no outro viveiro: avisa quem recebeu (quem enviou foi quem fez)
    if (mudou(antes, depois, 'situacao') && depois.situacao === 'recebida' && temPermissao(ctx, perm, depois.viveiro_destino_id) && !temPermissao(ctx, perm, depois.viveiro_origem_id)) return { titulo: depois.tipo === 'mudas' ? 'Chegaram mudas de outro viveiro' : 'Chegaram sementes de outro viveiro', texto: `${String(depois.viveiro_origem_nome ?? 'Outro viveiro')} enviou ${oque}. Já estão no lote ${String(depois.lote_destino_codigo ?? 'novo')} deste viveiro.`, rota };
    return null;
  }

  if (colecao === 'pedido_acesso' && !antes && depois.situacao === 'pendente' && temPermissao(ctx, 'equipe', depois.viveiro_id)) {
    return { titulo: 'Novo pedido de acesso', texto: `${String(depois.nome ?? 'Alguém')} quer entrar na equipe como ${String(depois.perfil ?? '')}.`, rota: '/equipe' };
  }

  return null;
}

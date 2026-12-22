/**
 * Pedido de compra de item que o almoxarifado não tem: a pessoa cola o link do
 * produto, diz o que é e quanto precisa. Só o administrador edita e aprova;
 * aprovado, entra na lista de compras; quando chega, vira item do almoxarifado.
 */
type Reg = Record<string, unknown> & { id: string; excluido?: boolean };

export const ROTULO_SITUACAO_COMPRA: Record<string, string> = {
  enviado: 'Esperando aprovação',
  aprovado: 'Para comprar',
  recusado: 'Recusado',
  comprado: 'Chegou',
  cancelado: 'Cancelado',
};

/** Endereço de site que dá para abrir com segurança (só http e https). */
export const linkSeguro = (v: unknown): string => (/^https?:\/\/[^\s"'<>]+$/i.test(String(v ?? '').trim()) ? String(v).trim() : '');

/** Nome do produto escrito no próprio endereço (Mercado Livre e outras lojas), sem abrir a página. */
export function nomeDoLink(link: string): string {
  const caminho = link.replace(/^https?:\/\/[^/]+/i, '').replace(/[?#].*$/, '');
  let melhor: string[] = [];
  for (const parte of caminho.split('/')) {
    let p = parte;
    try {
      p = decodeURIComponent(parte);
    } catch {
      // endereço com % solto: usa como está
    }
    const palavras = p
      .replace(/_[A-Z]{2}.*$/, '')
      .replace(/\.(html?|php|aspx?)$/i, '')
      .replace(/^ML[A-Z]-?\d+-?/i, '')
      .split(/[-_+\s]+/)
      .filter(Boolean);
    if (palavras.filter((x) => /[a-zà-ú]{2,}/i.test(x)).length > melhor.filter((x) => /[a-zà-ú]{2,}/i.test(x)).length) melhor = palavras;
  }
  if (melhor.length < 2) return '';
  const nome = melhor.join(' ').toLowerCase().slice(0, 120);
  return nome.charAt(0).toUpperCase() + nome.slice(1);
}

/** O que a pessoa colou: só o link, ou o texto do "Compartilhar" (nome do produto e link). */
export function lerLinkColado(texto: string): { link: string; nome: string } {
  const link = /https?:\/\/[^\s"'<>]+/i.exec(texto)?.[0] ?? '';
  if (!link) return { link: '', nome: '' };
  // o endereço do Mercado Livre vem com um rastreio enorme depois do "?" ou "#": o produto abre sem ele
  const limpo = /^https?:\/\/([^/]+\.)?mercadoli[vb]re\./i.test(link) ? link.replace(/[?#].*$/, '') : link;
  const resto = texto.replace(link, ' ').replace(/\s+/g, ' ').trim().replace(/[\s:|–-]+$/, '');
  return { link: limpo, nome: nomeDoLink(link) || (resto.length >= 3 ? resto.slice(0, 120) : '') };
}

const quando = (c: Reg) => String(c.enviado_em ?? c.criado_no_aparelho_em ?? '');
/** Aprovados e ainda não comprados, do mais antigo ao mais novo. */
export const comprasAprovadas = <T extends Reg>(cs: T[]): T[] => cs.filter((c) => !c.excluido && c.situacao === 'aprovado').sort((a, b) => quando(a).localeCompare(quando(b)));

const CAMPOS = ['codigo', 'solicitante_usuario_id', 'solicitante_nome', 'destino', 'nome', 'descricao', 'link', 'quantidade', 'quantidade_pedida', 'unidade', 'enviado_em', 'motivo', 'analisado_por_nome', 'analisado_em'];
const igual = (a: unknown, b: unknown) => (a ?? '') === (b ?? '');
const PROXIMAS: Record<string, string[]> = { enviado: ['aprovado', 'recusado', 'cancelado'], recusado: ['aprovado'], aprovado: ['comprado', 'recusado', 'cancelado'], comprado: [], cancelado: [] };

/** Quem pede só pode cancelar antes da análise; o almoxarife só diz que chegou; o administrador edita e aprova. */
export function violacaoCompra(antes: Reg | null, depois: Reg, ctx: { id: string; gestorGeral: boolean; almox?: string }): string | null {
  const sit = String(depois.situacao ?? '');
  if (!String(depois.nome ?? '').trim()) return 'Escreva o nome do item.';
  if (!(Number(depois.quantidade) > 0)) return 'Escreva a quantidade.';
  if (String(depois.link ?? '').trim() && !linkSeguro(depois.link)) return 'O link precisa começar com http:// ou https://.';
  if (!antes) {
    if (sit !== 'enviado') return 'O pedido de compra começa como enviado.';
    if (!ctx.gestorGeral && depois.solicitante_usuario_id !== ctx.id) return 'Cada pessoa faz o próprio pedido.';
    return null;
  }
  const de = String(antes.situacao ?? '');
  const mudaSituacao = de !== sit;
  const mudaDados = CAMPOS.some((c) => !igual(antes[c], depois[c]));
  if (depois.excluido && !ctx.gestorGeral) return 'Só o administrador exclui o pedido de compra.';
  if (!igual(antes.solicitante_usuario_id, depois.solicitante_usuario_id) || !igual(antes.quantidade_pedida, depois.quantidade_pedida)) return 'Quem pediu e a quantidade pedida não mudam.';
  if (mudaSituacao && !(PROXIMAS[de] ?? []).includes(sit)) return 'Este pedido de compra já foi concluído.';
  if (mudaSituacao && sit === 'comprado' && !depois.item_id) return 'Registre a chegada do item no almoxarifado.';
  if (ctx.gestorGeral) {
    if (mudaDados && !mudaSituacao && !PROXIMAS[de]?.length) return 'Este pedido de compra já foi concluído.';
    if (mudaSituacao && sit === 'recusado' && !String(depois.motivo ?? '').trim()) return 'Escreva o motivo da recusa.';
    return null;
  }
  if (mudaDados) return 'Só o administrador edita e aprova o pedido de compra.';
  if (!mudaSituacao) return null;
  if (sit === 'cancelado' && de === 'enviado' && antes.solicitante_usuario_id === ctx.id) return null;
  if (sit === 'comprado' && ctx.almox === 'almoxarife') return null;
  return 'Só o administrador edita e aprova o pedido de compra.';
}

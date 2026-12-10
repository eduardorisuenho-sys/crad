/** Chamadas ao servidor da transferência entre viveiros (precisam de internet). */
import type { LoteEstoque, TipoTransferencia } from '@crads/dominio';
import type { Sessao } from '../../dados/sessao';

export interface ViveiroResumo {
  id: string;
  nome: string;
  sigla: string;
  telefone: string;
}

export interface Estoques {
  viveiros: ViveiroResumo[];
  sementes: (LoteEstoque & { especie: string })[];
  mudas: (LoteEstoque & { especie: string })[];
  /** a equipe de cada viveiro que deixou o telefone de trabalho em Ajustes */
  contatos?: { viveiro_id: string; nome: string; perfil: string; telefone: string }[];
  /** por viveiro: coletas que não viraram lote (árvore sem espécie) */
  coletas_sem_lote?: Record<string, number>;
  /** por viveiro ("" = sem viveiro): coletas, lotes, com saldo, que acabaram, sem espécie, esperando lote */
  bancos?: Record<string, { coletas: number; lotes: number; com_saldo: number; acabaram: number; sem_especie: number; esperando_lote: number }>;
}

async function chamar<T>(sessao: Sessao | null, caminho: string, corpo?: unknown): Promise<T> {
  if (!sessao) throw new Error('Entre no app primeiro.');
  let r: Response;
  try {
    r = await fetch(`${sessao.servidor.replace(/\/$/, '')}/api/crads/transferencias/${caminho}`, {
      method: corpo === undefined ? 'GET' : 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: sessao.token,
      },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  } catch {
    throw new Error('Sem internet. A transferência precisa de conexão.');
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(String((d as { message?: string }).message ?? 'O servidor não respondeu.'));
  return d as T;
}

export const lerEstoques = (s: Sessao | null) => chamar<Estoques>(s, 'estoques');

/** Envia do lote para outro viveiro: sementes na medida do lote (`quantidade`), mudas em `quantidade_mudas`. */
export const enviar = (
  s: Sessao | null,
  c: { tipo: TipoTransferencia; lote_origem_id: string; viveiro_destino_id: string; quantidade?: number; quantidade_mudas?: number; quem_leva?: string; observacao?: string },
) => chamar<{ id: string }>(s, 'enviar', c);

/** Link para falar com o outro viveiro pelo WhatsApp (só números; Brasil). */
export function whatsapp(telefone: string): string | null {
  const d = telefone.replace(/\D/g, '');
  if (d.length < 10) return null;
  return `https://wa.me/${d.startsWith('55') ? d : `55${d}`}`;
}

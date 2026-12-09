/** Chamadas ao servidor da transferência entre viveiros (precisam de internet). */
import type { LoteEstoque, TipoTransferencia } from "@crads/dominio";
import type { Sessao } from "../../dados/sessao";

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
}

async function chamar<T>(
  sessao: Sessao | null,
  caminho: string,
  corpo?: unknown,
): Promise<T> {
  if (!sessao) throw new Error("Entre no app primeiro.");
  let r: Response;
  try {
    r = await fetch(
      `${sessao.servidor.replace(/\/$/, "")}/api/crads/transferencias/${caminho}`,
      {
        method: corpo === undefined ? "GET" : "POST",
        headers: {
          "content-type": "application/json",
          authorization: sessao.token,
        },
        body: corpo === undefined ? undefined : JSON.stringify(corpo),
      },
    );
  } catch {
    throw new Error("Sem internet. A transferência precisa de conexão.");
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok)
    throw new Error(
      String(
        (d as { message?: string }).message ?? "O servidor não respondeu.",
      ),
    );
  return d as T;
}

export const lerEstoques = (s: Sessao | null) =>
  chamar<Estoques>(s, "estoques");

export interface Quantidades {
  quantidade_g?: number;
  quantidade_unid?: number;
  quantidade_mudas?: number;
}

export const pedir = (
  s: Sessao | null,
  c: Quantidades & {
    tipo: TipoTransferencia;
    lote_origem_id: string;
    viveiro_destino_id: string;
    mensagem?: string;
  },
) => chamar<{ id: string }>(s, "pedir", c);
export const enviar = (
  s: Sessao | null,
  c: Quantidades & {
    transferencia_id?: string;
    tipo?: TipoTransferencia;
    lote_origem_id?: string;
    viveiro_destino_id?: string;
    quem_leva?: string;
    observacao?: string;
  },
) => chamar<{ id: string }>(s, "enviar", c);
export const recusar = (s: Sessao | null, id: string, motivo: string) =>
  chamar<{ id: string }>(s, `${id}/recusar`, { motivo });
export const cancelar = (s: Sessao | null, id: string) =>
  chamar<{ id: string }>(s, `${id}/cancelar`, {});
export const receber = (
  s: Sessao | null,
  id: string,
  c: {
    recebida_g?: number;
    recebida_unid?: number;
    recebida_mudas?: number;
    observacao?: string;
  },
) =>
  chamar<{ id: string; lote_destino_id: string; lote_destino_codigo: string }>(
    s,
    `${id}/receber`,
    c,
  );

/** Link para falar com o outro viveiro pelo WhatsApp (só números; Brasil). */
export function whatsapp(telefone: string): string | null {
  const d = telefone.replace(/\D/g, "");
  if (d.length < 10) return null;
  return `https://wa.me/${d.startsWith("55") ? d : `55${d}`}`;
}

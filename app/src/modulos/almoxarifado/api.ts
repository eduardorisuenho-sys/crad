/** Chamadas ao servidor do almoxarifado (IA, imagens livres, pessoas, aprovar e entregar): precisam de internet. */
import type { Sessao } from '../../dados/sessao';

export async function chamarAlmox<T>(sessao: Sessao | null, caminho: string, corpo?: unknown): Promise<T> {
  if (!sessao) throw new Error('Entre no app primeiro.');
  let r: Response;
  try {
    r = await fetch(`${sessao.servidor.replace(/\/$/, '')}/api/crads/almox/${caminho}`, {
      method: corpo === undefined ? 'GET' : 'POST',
      headers: { 'content-type': 'application/json', authorization: sessao.token },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  } catch {
    throw new Error('Sem internet. Tente de novo quando o sinal voltar.');
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(String((d as { message?: string }).message ?? 'O servidor não respondeu.'));
  return d as T;
}

export interface RespostaIA {
  ok: boolean;
  motivo?: string;
  mensagem?: string;
  nome?: string;
  descricao?: string;
  categoria?: string;
  unidade?: string;
  certeza?: string;
}

/** Foto em base64 (já reduzida) para a IA. Desiste em 15 s. */
export async function identificarPelaFoto(sessao: Sessao | null, foto: Blob): Promise<RespostaIA> {
  const base64 = await new Promise<string>((ok, falha) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(String(leitor.result).replace(/^data:[^,]+,/, ''));
    leitor.onerror = () => falha(new Error('foto'));
    leitor.readAsDataURL(foto);
  });
  const tempo = new Promise<RespostaIA>((ok) => setTimeout(() => ok({ ok: false, motivo: 'tempo', mensagem: 'A IA demorou demais.' }), 15_000));
  try {
    return await Promise.race([chamarAlmox<RespostaIA>(sessao, 'identificar', { imagem: base64, tipo: foto.type || 'image/jpeg' }), tempo]);
  } catch (e) {
    return { ok: false, motivo: 'erro', mensagem: e instanceof Error ? e.message : 'A IA não respondeu.' };
  }
}

export interface ImagemLivre {
  url: string;
  original: string;
  credito: string;
}

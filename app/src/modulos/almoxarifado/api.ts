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
  // resposta padrão do servidor quando ainda não tem esta função
  if (r.status === 404 && /requested resource/i.test(String((d as { message?: string }).message ?? ''))) throw new Error('O servidor precisa ser atualizado. Avise o administrador.');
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
  /** número lido na plaqueta (vazio: sem plaqueta) */
  patrimonio?: string;
  /** print de loja: onde está a foto do produto [topo, esquerda, baixo, direita], de 0 a 1000 */
  area?: number[];
}

/** Foto em base64 (já reduzida) para a IA. O servidor tenta mais de um modelo; aqui desiste em 55 s. */
export async function identificarPelaFoto(sessao: Sessao | null, foto: Blob, compra = false): Promise<RespostaIA> {
  const base64 = await new Promise<string>((ok, falha) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(String(leitor.result).replace(/^data:[^,]+,/, ''));
    leitor.onerror = () => falha(new Error('foto'));
    leitor.readAsDataURL(foto);
  });
  const tempo = new Promise<RespostaIA>((ok) => setTimeout(() => ok({ ok: false, motivo: 'tempo', mensagem: 'A IA demorou demais.' }), 55_000));
  try {
    return await Promise.race([chamarAlmox<RespostaIA>(sessao, 'identificar', { imagem: base64, tipo: foto.type || 'image/jpeg', ...(compra ? { compra } : {}) }), tempo]);
  } catch (e) {
    return { ok: false, motivo: 'erro', mensagem: e instanceof Error ? e.message : 'A IA não respondeu.' };
  }
}

export interface ImagemLivre {
  url: string;
  original: string;
  credito: string;
}

export interface ItemContado {
  item_id: string;
  nome: string;
  unidade: string;
  quantidade: number;
  certeza: string;
}

/** Saída pela foto: a IA diz quais itens cadastrados estão na foto e quantos. Desiste em 55 s. */
export async function contarPelaFoto(sessao: Sessao | null, foto: Blob): Promise<{ ok: boolean; mensagem?: string; itens: ItemContado[]; nao_cadastrados: string[] }> {
  const base64 = await new Promise<string>((ok, falha) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(String(leitor.result).replace(/^data:[^,]+,/, ''));
    leitor.onerror = () => falha(new Error('foto'));
    leitor.readAsDataURL(foto);
  });
  const tempo = new Promise<never>((_, falha) => setTimeout(() => falha(new Error('A IA demorou demais.')), 55_000));
  try {
    return await Promise.race([chamarAlmox<{ ok: boolean; mensagem?: string; itens: ItemContado[]; nao_cadastrados: string[] }>(sessao, 'contar', { imagem: base64, tipo: foto.type || 'image/jpeg' }), tempo]);
  } catch (e) {
    return { ok: false, mensagem: e instanceof Error ? e.message : 'A IA não respondeu.', itens: [], nao_cadastrados: [] };
  }
}

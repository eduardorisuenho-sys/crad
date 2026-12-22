/**
 * Fotos: primeiro a cópia guardada no aparelho; se não houver e tiver internet,
 * baixa do servidor (miniatura, ou a foto inteira) e guarda para a próxima vez.
 */
import type { BancoCrads } from './db';
import type { Sessao } from './sessao';

/** Uma busca por foto: quem pede enquanto ela baixa espera a mesma resposta. Sem a foto no servidor, não insiste. */
const buscas = new Map<string, Promise<Blob | undefined>>();

export async function fotoGuardadaOuBaixada(db: BancoCrads, sessao: Sessao | null, fotoId: string, colecao = 'foto'): Promise<Blob | undefined> {
  const local = await db._miniaturas.get(fotoId);
  if (local) return local.blob;
  if (!sessao || (typeof navigator !== 'undefined' && !navigator.onLine)) return undefined;
  const emCurso = buscas.get(fotoId);
  if (emCurso) return emCurso;
  const busca = baixar(db, sessao, fotoId, colecao).catch(() => {
    buscas.delete(fotoId); // a internet caiu no meio: na próxima vez tenta de novo
    return undefined;
  });
  buscas.set(fotoId, busca);
  return busca;
}

async function baixar(db: BancoCrads, sessao: Sessao, fotoId: string, colecao: string): Promise<Blob | undefined> {
  for (const campo of ['miniatura', 'arquivo']) {
    const r = await fetch(`${sessao.servidor.replace(/\/$/, '')}/api/crads/arquivo/${colecao}/${fotoId}/${campo}`, { headers: { authorization: sessao.token } });
    if (!r.ok) continue;
    const blob = await r.blob();
    await db._miniaturas.put({ id: fotoId, blob });
    return blob;
  }
  return undefined;
}

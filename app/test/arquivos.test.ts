import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fotoGuardadaOuBaixada } from '../src/dados/arquivos';
import type { BancoCrads } from '../src/dados/db';
import type { Sessao } from '../src/dados/sessao';

const sessao = { servidor: 'https://exemplo.local/', token: 't' } as Sessao;
const banco = () => {
  const m = new Map<string, { id: string; blob: Blob }>();
  return { _miniaturas: { get: async (id: string) => m.get(id), put: async (x: { id: string; blob: Blob }) => void m.set(x.id, x) } } as unknown as BancoCrads;
};
beforeEach(() => vi.stubGlobal('navigator', { onLine: true }));
afterEach(() => vi.unstubAllGlobals());

describe('foto guardada ou baixada', () => {
  it('dois pedidos da mesma foto ao mesmo tempo: uma busca só, e os dois recebem a foto', async () => {
    const f = vi.fn(async () => new Response(new Blob(['foto'])));
    vi.stubGlobal('fetch', f);
    const db = banco();
    const [a, b] = await Promise.all([fotoGuardadaOuBaixada(db, sessao, 'f1'), fotoGuardadaOuBaixada(db, sessao, 'f1')]);
    expect(a?.size).toBe(4);
    expect(b?.size).toBe(4);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('internet que cai no meio: tenta de novo depois; foto que o servidor não tem: não insiste', async () => {
    const f = vi.fn().mockRejectedValueOnce(new Error('rede')).mockImplementation(async () => new Response(new Blob(['foto'])));
    vi.stubGlobal('fetch', f);
    const db = banco();
    expect(await fotoGuardadaOuBaixada(db, sessao, 'f2')).toBeUndefined();
    expect((await fotoGuardadaOuBaixada(db, sessao, 'f2'))?.size).toBe(4);
    const nao = vi.fn(async () => new Response('', { status: 404 }));
    vi.stubGlobal('fetch', nao);
    await fotoGuardadaOuBaixada(db, sessao, 'f3');
    await fotoGuardadaOuBaixada(db, sessao, 'f3');
    expect(nao).toHaveBeenCalledTimes(2); // miniatura e foto, uma vez cada
  });
});

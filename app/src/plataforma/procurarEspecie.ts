/**
 * Procura o nome científico pelo nome popular em várias fontes (precisa de
 * internet): a lista oficial Flora e Funga do Brasil do Tocantins (que o
 * servidor do CRAD baixa do JBRJ), o GBIF e a Wikipédia. Tolera erro de
 * digitação e tenta outras grafias. Devolve opções; quem escolhe é a pessoa.
 */
import { especiesDaFlora, FORMAS_VIDA_PADRAO, juntarCandidatos, lerDwca, lerGbif, procurarNaFlora, variantesGrafia, type CandidatoEspecie, type EntradaFlora } from '@crads/dominio';
import type { BancoCrads } from '../dados/db';
import { buscarNaWikipedia } from './wikipedia';

const UMA_SEMANA = 7 * 86_400_000;
const GBIF = 'https://api.gbif.org/v1/species/search';

type Buscar = (url: string) => Promise<Response>;

/**
 * Nomes populares da lista oficial do Tocantins (árvores, arbustos e
 * palmeiras). Fica guardada no aparelho por uma semana; sem o arquivo no
 * servidor, a busca segue com as outras fontes.
 */
export async function indiceFlora(db: BancoCrads, servidor: string, buscar: Buscar = fetch, agora = Date.now()): Promise<EntradaFlora[]> {
  const guardado = await db.lerMeta<{ em: number; entradas: EntradaFlora[] } | null>('indice_flora_to', null);
  if (guardado && agora - guardado.em < UMA_SEMANA) return guardado.entradas;
  try {
    const r = await buscar(`${servidor.replace(/\/$/, '')}/flora/flora-TO.zip`);
    if (!r.ok) return guardado?.entradas ?? [];
    const flora = especiesDaFlora(lerDwca(new Uint8Array(await r.arrayBuffer())), { uf: 'TO', formasVida: FORMAS_VIDA_PADRAO });
    const entradas = flora.filter((e) => e.nomesPopulares.length).map((e) => ({ nome_cientifico: e.nome_cientifico, familia: e.familia, nomes_populares: e.nomesPopulares }));
    await db.gravarMeta('indice_flora_to', { em: agora, entradas });
    return entradas;
  } catch {
    return guardado?.entradas ?? [];
  }
}

/** GBIF: o nome como foi escrito e, se não achar, outras grafias parecidas. */
export async function procurarNoGbif(nome: string, buscar: Buscar = fetch): Promise<CandidatoEspecie[]> {
  const uma = async (q: string) => {
    const r = await buscar(`${GBIF}?${new URLSearchParams({ q, qField: 'VERNACULAR', limit: '20' })}`);
    if (!r.ok) throw new Error(`GBIF ${r.status}`);
    return lerGbif(nome, await r.json());
  };
  const direto = await uma(nome);
  if (direto.length) return direto;
  const outras = await Promise.all(variantesGrafia(nome, 6).map((v) => uma(v).catch(() => [] as CandidatoEspecie[])));
  return outras.flat();
}

export async function procurarNaWikipediaComoCandidato(nome: string): Promise<CandidatoEspecie[]> {
  const w = await buscarNaWikipedia(nome);
  return w && !w.genero ? [{ nome_cientifico: w.nome_cientifico, familia: w.familia, nomes_populares: [nome], nome_achado: nome, fontes: ['wikipedia'], no_tocantins: false, pontos: 85, url: w.url }] : [];
}

export interface ResultadoProcura {
  candidatos: CandidatoEspecie[];
  /** fontes que não responderam (sem internet, fora do ar) */
  falharam: string[];
  /** a lista oficial do Tocantins estava disponível */
  comFlora: boolean;
}

/** Procura em todas as fontes ao mesmo tempo e junta. */
export async function procurarNomeCientifico(db: BancoCrads, servidor: string, nomes: string[]): Promise<ResultadoProcura> {
  const lista = nomes.map((n) => n.trim()).filter(Boolean);
  const falharam: string[] = [];
  const flora = await indiceFlora(db, servidor);
  const deCada = await Promise.all(
    lista.map(async (nome) => {
      const [gbif, wiki] = await Promise.all([
        procurarNoGbif(nome).catch(() => (falharam.push('GBIF'), [] as CandidatoEspecie[])),
        procurarNaWikipediaComoCandidato(nome).catch(() => (falharam.push('Wikipédia'), [] as CandidatoEspecie[])),
      ]);
      return [procurarNaFlora(nome, flora), gbif, wiki];
    }),
  );
  return { candidatos: juntarCandidatos(deCada.flat(), flora), falharam: [...new Set(falharam)], comFlora: flora.length > 0 };
}

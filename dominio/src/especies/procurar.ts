/**
 * Procurar o nome científico pelo nome popular, em várias fontes abertas:
 * a lista oficial Flora e Funga do Brasil (JBRJ) do Tocantins, o GBIF (nomes
 * populares de muitas listas) e a Wikipédia. Tolera erro de digitação e
 * grafias regionais ("bortao" acha "bordão-de-velho"). Nada é inventado: cada
 * resposta diz de onde veio e quem escolhe é a pessoa.
 */
import { distancia, normalizarBusca } from './nomes';

export type FonteNome = 'flora' | 'gbif' | 'wikipedia';
export const ROTULO_FONTE: Record<FonteNome, string> = {
  flora: 'Lista oficial Flora e Funga do Brasil (Tocantins)',
  gbif: 'GBIF (nomes populares de várias listas)',
  wikipedia: 'Wikipédia',
};

export interface CandidatoEspecie {
  nome_cientifico: string;
  familia: string;
  /** nomes populares em português, sem repetir */
  nomes_populares: string[];
  /** o nome popular que bateu com a busca */
  nome_achado: string;
  fontes: FonteNome[];
  /** está na lista oficial do Tocantins (ocorre no estado) */
  no_tocantins: boolean;
  /** 100 = nome igual; menos = parecido (erro de digitação) */
  pontos: number;
  /** página ou registro usado (para conferir) */
  url?: string;
}

/** Uma espécie da lista oficial, só o que a busca precisa. */
export interface EntradaFlora {
  nome_cientifico: string;
  familia: string;
  nomes_populares: string[];
}

const PAREADOS: [string, string][] = [
  ['t', 'd'], ['d', 't'], ['b', 'p'], ['p', 'b'], ['v', 'b'], ['b', 'v'], ['c', 's'], ['s', 'c'], ['s', 'z'], ['z', 's'],
  ['x', 'ch'], ['ch', 'x'], ['u', 'o'], ['o', 'u'], ['i', 'e'], ['e', 'i'], ['l', 'u'], ['n', 'm'], ['m', 'n'], ['g', 'j'], ['j', 'g'],
  ['ss', 's'], ['rr', 'r'], ['qu', 'c'], ['lh', 'li'], ['nh', 'ni'],
];

/**
 * Outras grafias do mesmo nome, para quando a fonte não acha o que foi digitado:
 * troca uma letra que se confunde no falar (t/d, b/p, o/u, s/z…), tira ou põe
 * um "r" e o hífen. Poucas, para não sobrecarregar as fontes.
 */
export function variantesGrafia(nome: string, maximo = 8): string[] {
  const base = normalizarBusca(nome);
  if (base.length < 3) return [];
  const saida = new Set<string>();
  for (const [a, b] of PAREADOS) {
    let i = base.indexOf(a);
    while (i >= 0) {
      saida.add(base.slice(0, i) + b + base.slice(i + a.length));
      i = base.indexOf(a, i + 1);
    }
  }
  // "r" que some ou aparece antes de consoante ("botao" ↔ "bortao")
  for (let i = 1; i < base.length - 1; i++) {
    if (base[i] === 'r') saida.add(base.slice(0, i) + base.slice(i + 1));
    else if (/[aeiou]/.test(base[i - 1]) && /[bcdfgjklmnpqstvxz]/.test(base[i])) saida.add(base.slice(0, i) + 'r' + base.slice(i));
  }
  saida.delete(base);
  // as mais prováveis primeiro: as que mudam só o meio da palavra
  return [...saida].sort((x, y) => Math.abs(x.length - base.length) - Math.abs(y.length - base.length)).slice(0, maximo);
}

/** O quanto um nome popular bate com o que foi digitado (0 = não bate). */
export function pontosNome(consulta: string, nome: string): number {
  const q = normalizarBusca(consulta);
  const n = normalizarBusca(nome);
  if (!q || !n) return 0;
  if (n === q) return 100;
  const palavrasN = n.split(' ');
  const palavrasQ = q.split(' ');
  if (n.startsWith(`${q} `)) return 90; // "bordao" → "bordao de velho"
  if (palavrasQ.every((pq) => palavrasN.includes(pq))) return 85;
  const tol = q.length <= 4 ? 1 : 2;
  // cada palavra digitada parecida com uma palavra do nome (erro de digitação)
  let soma = 0;
  for (const pq of palavrasQ) {
    const d = Math.min(...palavrasN.map((pn) => distancia(pq, pn)));
    if (pq.length < 3 || d > tol) return 0;
    soma += d;
  }
  return Math.max(10, 70 - soma * 12 - (palavrasN.length - palavrasQ.length));
}

/** Na lista oficial do Tocantins: espécies com nome popular igual ou parecido. */
export function procurarNaFlora(consulta: string, flora: EntradaFlora[], limite = 8): CandidatoEspecie[] {
  const saida: CandidatoEspecie[] = [];
  for (const e of flora) {
    let melhor = 0;
    let achado = '';
    for (const n of e.nomes_populares) {
      const p = pontosNome(consulta, n);
      if (p > melhor) {
        melhor = p;
        achado = n;
      }
    }
    if (melhor) saida.push({ nome_cientifico: e.nome_cientifico, familia: e.familia, nomes_populares: unicos(e.nomes_populares), nome_achado: achado, fontes: ['flora'], no_tocantins: true, pontos: melhor });
  }
  return saida.sort((a, b) => b.pontos - a.pontos || a.nome_cientifico.localeCompare(b.nome_cientifico)).slice(0, limite);
}

/** Sem repetir (sem diferença de acento, maiúsculas e hífen). */
export function unicos(nomes: string[]): string[] {
  const vistos = new Map<string, string>();
  for (const n of nomes) {
    const limpo = n.trim();
    if (!limpo) continue;
    const k = normalizarBusca(limpo);
    if (!vistos.has(k)) vistos.set(k, limpo.charAt(0).toUpperCase() + limpo.slice(1));
  }
  return [...vistos.values()];
}

const PORTUGUES = new Set(['por', 'pt', 'pt-br', 'portuguese', '']);
/** nomes em escrita latina (tira chinês, russo etc. que vêm sem idioma) */
const latino = (s: string) => /^[\p{Script=Latin}\s'’.\-()]+$/u.test(s);

interface ResultadoGbif {
  key?: number;
  canonicalName?: string;
  scientificName?: string;
  rank?: string;
  taxonomicStatus?: string;
  kingdom?: string;
  family?: string;
  accepted?: string;
  vernacularNames?: { vernacularName?: string; language?: string }[];
}

/**
 * Lê a resposta da busca de nomes populares do GBIF: só plantas e espécies,
 * junta o que vem de várias listas e guarda os nomes em português.
 */
export function lerGbif(consulta: string, resposta: unknown): CandidatoEspecie[] {
  const resultados = ((resposta as { results?: ResultadoGbif[] })?.results ?? []).filter((r) => String(r.kingdom ?? '').toLowerCase() === 'plantae' && ['SPECIES', 'VARIETY', 'SUBSPECIES'].includes(String(r.rank ?? '')));
  const porNome = new Map<string, CandidatoEspecie>();
  for (const r of resultados) {
    // sinônimo: vale o nome aceito
    const nomeAceito = r.taxonomicStatus && r.taxonomicStatus !== 'ACCEPTED' && r.accepted ? r.accepted.split(' ').slice(0, 2).join(' ') : r.canonicalName;
    if (!nomeAceito) continue;
    const nomes = (r.vernacularNames ?? []).filter((v) => PORTUGUES.has(String(v.language ?? '').toLowerCase()) && v.vernacularName && latino(v.vernacularName)).flatMap((v) => String(v.vernacularName).split(/\s*[,;]\s*/));
    let achado = '';
    let pontos = 0;
    for (const n of nomes) {
      const p = pontosNome(consulta, n);
      if (p > pontos) {
        pontos = p;
        achado = n;
      }
    }
    if (!pontos) continue; // o GBIF achou por outro motivo: não vale
    const k = normalizarBusca(nomeAceito);
    const atual = porNome.get(k);
    if (atual) {
      atual.nomes_populares = unicos([...atual.nomes_populares, ...nomes]);
      if (pontos > atual.pontos) Object.assign(atual, { pontos, nome_achado: achado });
      if (!atual.familia && r.family) atual.familia = r.family;
    } else
      porNome.set(k, {
        nome_cientifico: nomeAceito,
        familia: String(r.family ?? ''),
        nomes_populares: unicos(nomes),
        nome_achado: achado,
        fontes: ['gbif'],
        no_tocantins: false,
        pontos,
        url: r.key ? `https://www.gbif.org/species/${r.key}` : undefined,
      });
  }
  return [...porNome.values()];
}

/**
 * Junta as respostas das fontes: a mesma espécie vira uma linha só, com todas
 * as fontes e nomes. Primeiro o que está na lista oficial do Tocantins e o
 * nome mais parecido.
 */
export function juntarCandidatos(listas: CandidatoEspecie[][], flora: EntradaFlora[] = [], limite = 15): CandidatoEspecie[] {
  const noTO = new Map(flora.map((e) => [normalizarBusca(e.nome_cientifico), e]));
  const por = new Map<string, CandidatoEspecie>();
  for (const c of listas.flat()) {
    const k = normalizarBusca(c.nome_cientifico);
    const atual = por.get(k);
    if (!atual) {
      const doTO = noTO.get(k);
      por.set(k, { ...c, no_tocantins: c.no_tocantins || !!doTO, familia: c.familia || doTO?.familia || '', nomes_populares: unicos([...c.nomes_populares, ...(doTO?.nomes_populares ?? [])]), fontes: [...c.fontes] });
      continue;
    }
    atual.fontes = [...new Set([...atual.fontes, ...c.fontes])];
    atual.nomes_populares = unicos([...atual.nomes_populares, ...c.nomes_populares]);
    atual.familia ||= c.familia;
    atual.no_tocantins ||= c.no_tocantins;
    atual.url ||= c.url;
    if (c.pontos > atual.pontos) Object.assign(atual, { pontos: c.pontos, nome_achado: c.nome_achado });
  }
  return [...por.values()]
    .sort((a, b) => Number(b.no_tocantins) - Number(a.no_tocantins) || b.pontos - a.pontos || b.fontes.length - a.fontes.length || a.nome_cientifico.localeCompare(b.nome_cientifico))
    .slice(0, limite);
}

/**
 * Para completar sozinho (sem a pessoa escolher): só quando há uma resposta
 * clara — nome igual e uma espécie só (ou uma só no Tocantins).
 */
export function respostaUnica(candidatos: CandidatoEspecie[]): CandidatoEspecie | null {
  const iguais = candidatos.filter((c) => c.pontos >= 85);
  const doTO = iguais.filter((c) => c.no_tocantins);
  if (doTO.length === 1) return doTO[0];
  if (!doTO.length && iguais.length === 1) return iguais[0];
  return null;
}

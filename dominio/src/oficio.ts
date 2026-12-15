/**
 * Ofício de solicitação de mudas: gerado pelo app a partir do pedido, no
 * padrão de ofício (preto, A4). O destinatário (secretário da SEMARH) é
 * editado pelo administrador em Ajustes.
 */

export const CHAVE_SECRETARIO = 'oficio_secretario';

export interface Secretario {
  nome: string;
  cargo: string;
}

export const SECRETARIO_PADRAO: Secretario = {
  nome: 'Marcello de Lima Lelis',
  cargo: 'Secretário do Meio Ambiente e Recursos Hídricos do Tocantins – SEMARH',
};

/** O secretário em vigor (parâmetro de Ajustes), ou o padrão. */
export function secretarioEmVigor(v: unknown): Secretario {
  const s = v as Partial<Secretario> | null | undefined;
  const nome = typeof s?.nome === 'string' ? s.nome.trim() : '';
  const cargo = typeof s?.cargo === 'string' ? s.cargo.trim() : '';
  return { nome: nome || SECRETARIO_PADRAO.nome, cargo: cargo || SECRETARIO_PADRAO.cargo };
}

/** "Senhor Secretário" ou "Senhora Secretária", pelo cargo escrito. */
export function vocativo(cargo: string): { tratamento: string; vocativo: string } {
  return /^\s*secret[áa]ria\b/i.test(cargo) ? { tratamento: 'Ilma. Senhora', vocativo: 'Senhora Secretária' } : { tratamento: 'Ilmo. Senhor', vocativo: 'Senhor Secretário' };
}

const UNIDADES = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const CENTENAS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];

function ate999(n: number, feminino = false): string {
  if (n === 100) return 'cem';
  if (feminino)
    return ate999(n)
      .replace(/\bum$/, 'uma')
      .replace(/\bdois$/, 'duas')
      .replace(/entos\b/g, 'entas');
  const c = Math.floor(n / 100);
  const r = n % 100;
  const partes: string[] = [];
  if (c) partes.push(CENTENAS[c]);
  if (r) {
    if (r < 20) partes.push(UNIDADES[r]);
    else {
      const d = Math.floor(r / 10);
      const u = r % 10;
      partes.push(u ? `${DEZENAS[d]} e ${UNIDADES[u]}` : DEZENAS[d]);
    }
  }
  return partes.join(' e ');
}

/** Número inteiro por extenso (0 a 999.999.999), como se escreve em ofício. `feminino`: "duas mudas". */
export function numeroPorExtenso(n: number, feminino = false): string {
  n = Math.floor(Math.abs(n));
  if (n === 0) return 'zero';
  if (n > 999_999_999) return n.toLocaleString('pt-BR');
  const milhoes = Math.floor(n / 1_000_000);
  const milhares = Math.floor((n % 1_000_000) / 1000);
  const resto = n % 1000;
  const grupos: string[] = [];
  if (milhoes) grupos.push(milhoes === 1 ? 'um milhão' : `${ate999(milhoes)} milhões`);
  if (milhares) grupos.push(milhares === 1 ? 'mil' : `${ate999(milhares, feminino)} mil`);
  if (resto) grupos.push(ate999(resto, feminino));
  // "e" antes do último grupo quando ele é menor que 100 ou centena redonda (mil e cem, mil e vinte)
  if (grupos.length > 1 && resto && (resto < 100 || resto % 100 === 0)) {
    const ultimo = grupos.pop()!;
    return `${grupos.join(', ')} e ${ultimo}`;
  }
  return grupos.join(grupos.length > 1 && !resto ? ' e ' : ' ');
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** "Palmas – TO, 15 de dezembro de 2026." (data no fuso de quem gera). */
export function localEData(municipio: string | undefined, uf: string, data: Date): string {
  const dia = `${data.getDate()} de ${MESES[data.getMonth()]} de ${data.getFullYear()}`;
  return `${municipio ? `${municipio} – ${uf}, ` : ''}${dia}.`;
}

export interface DadosOficio {
  /** quem pede (pessoa) */
  solicitante: string;
  instituicao?: string;
  viveiro?: string;
  total: number;
  /** finalidades de APP (texto livre, separado por vírgula) */
  app?: string;
  local?: string;
}

/** Primeiro parágrafo do ofício, preenchido com o pedido. */
export function paragrafoPedido(d: DadosOficio): string {
  const inst = d.instituicao && !/^particular$/i.test(d.instituicao.trim()) ? d.instituicao.trim() : '';
  const quem = inst ? `A instituição ${inst}, por meio de ${d.solicitante},` : `Eu, ${d.solicitante},`;
  const verbo = inst ? 'vem respeitosamente solicitar' : 'venho respeitosamente solicitar';
  const mudas = `${d.total} (${numeroPorExtenso(d.total, true)}) ${d.total === 1 ? 'muda nativa' : 'mudas nativas'}`;
  const app = d.app ? `para plantio em Área de Preservação Permanente (${d.app.toLowerCase()})` : 'para plantio em Área de Preservação Permanente';
  return `${quem} ${verbo} ao Centro de Recuperação de Áreas Degradadas (CRAD)${d.viveiro ? ` – ${d.viveiro}` : ''} o fornecimento de ${mudas}, ${d.total === 1 ? 'relacionada' : 'relacionadas'} abaixo, ${app}${d.local ? `, no local: ${d.local}` : ''}.`;
}

export function paragrafoCompromisso(comInstituicao: boolean): string {
  return comInstituicao
    ? 'Declaramos que o plantio será realizado em Área de Preservação Permanente, conforme a Lei nº 12.651/2012, e nos comprometemos a plantar e cuidar das mudas no local informado e a comprovar o plantio com fotos pelo aplicativo CRAD. Estamos cientes de que a quantidade fornecida depende da análise da SEMARH e do estoque disponível no momento da aprovação.'
    : 'Declaro que o plantio será realizado em Área de Preservação Permanente, conforme a Lei nº 12.651/2012, e me comprometo a plantar e cuidar das mudas no local informado e a comprovar o plantio com fotos pelo aplicativo CRAD. Estou ciente de que a quantidade fornecida depende da análise da SEMARH e do estoque disponível no momento da aprovação.';
}

export function paragrafoFecho(comInstituicao: boolean): string {
  return comInstituicao
    ? 'Certos de podermos contar com o apoio desta Secretaria, reiteramos nossos votos de estima e consideração.'
    : 'Certo(a) de poder contar com o apoio desta Secretaria, renovo meus votos de estima e consideração.';
}

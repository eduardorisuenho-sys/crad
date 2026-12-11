/** Escolhe a forma da palavra pelo número: pl(1, 'árvore', 'árvores') → 'árvore'. Evita o "árvore(s)" nas telas. */
export function pl(n: number | null | undefined, singular: string, plural: string = singular + 's'): string {
  return Math.abs(Number(n) || 0) === 1 ? singular : plural;
}

/** "canteiro 9" ou "Canteiro A" já trazem a palavra: não repete. */
export function rotuloCanteiro(c: unknown): string {
  const t = String(c ?? '').trim();
  if (!t) return '';
  return /^canteiro\b/i.test(t) ? t : `canteiro ${t}`;
}

const numPt = (n: number) => (Math.round(n * 100) / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 });

/**
 * Soma quantidades de medidas diferentes, sem misturar: gramas e quilos viram um peso só
 * ("1,5 kg"), e cada outra medida fica separada ("1,5 kg · 3 litros · 40 frutos").
 */
export function somarMedidas(itens: { quantidade: unknown; unidade: unknown }[]): string {
  let g = 0;
  const outras = new Map<string, number>();
  for (const i of itens) {
    const q = Number(i.quantidade ?? 0);
    if (!(q > 0)) continue;
    const u = String(i.unidade ?? '').trim();
    if (u === 'g') g += q;
    else if (u === 'kg') g += q * 1000;
    else if (u) outras.set(u, (outras.get(u) ?? 0) + q);
  }
  const partes: string[] = [];
  if (g > 0) partes.push(g >= 1000 ? `${numPt(g / 1000)} kg` : `${numPt(g)} g`);
  const nomes: Record<string, [string, string]> = { litros: ['litro', 'litros'], frutos: ['fruto', 'frutos'], unidades: ['unidade', 'unidades'], sementes: ['semente', 'sementes'], mudas: ['muda', 'mudas'] };
  for (const [u, q] of outras) {
    const [s, p] = nomes[u] ?? [u, u];
    partes.push(`${numPt(q)} ${pl(q, s, p)}`);
  }
  return partes.join(' · ');
}

/** "12 mudas", "1 pedido": número com a palavra no plural certo. */
export function contar(n: number, singular: string, plural: string = singular + 's'): string {
  return `${numPt(n)} ${pl(n, singular, plural)}`;
}

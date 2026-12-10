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

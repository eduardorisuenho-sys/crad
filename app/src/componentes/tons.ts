/**
 * Tom de cada módulo (só tons claros das cores da logomarca). O tom aparece no
 * botão redondo da tela inicial e acompanha a pessoa dentro do módulo (faixa
 * do topo e botões grandes), para reconhecer o módulo pela cor.
 */
export type Tom = 'mudas' | 'posplantio' | 'catalogo' | 'viveiro' | 'sementes' | 'arvores' | 'consulta' | 'admin';

const PREFIXOS: [string, Tom][] = [
  ['/doacao', 'mudas'],
  ['/pos-plantio', 'posplantio'],
  ['/catalogo', 'catalogo'],
  ['/viveiro-atual', 'admin'],
  ['/viveiros', 'admin'],
  ['/viveiro', 'viveiro'],
  ['/manuais', 'viveiro'],
  ['/transferencias', 'viveiro'],
  ['/coleta', 'sementes'],
  ['/matrizes', 'arvores'],
  ['/almoxarifado', 'consulta'],
  ['/relatorios', 'consulta'],
  ['/rastreio', 'consulta'],
  ['/transparencia', 'consulta'],
  ['/identificar', 'consulta'],
  ['/especies', 'consulta'],
  ['/municipios', 'consulta'],
  ['/equipe', 'admin'],
  ['/permissoes', 'admin'],
  ['/lixeira', 'admin'],
];

export function tomDaRota(caminho: string): Tom | null {
  for (const [p, tom] of PREFIXOS) if (caminho === p || caminho.startsWith(`${p}/`)) return tom;
  return null;
}

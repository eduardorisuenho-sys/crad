/** Linha de total no fim de uma lista: "Total: 5 pedidos · 3.178 mudas". Some quando a lista está vazia. */
export function TotalDaLista({ partes, testid = 'total-lista', rotulo = 'Total' }: { partes: (string | false | null | undefined)[]; testid?: string; rotulo?: string }) {
  const texto = partes.filter((p): p is string => !!p && !/^0 /.test(p)).join(' · ');
  if (!texto) return null;
  return (
    <p className="total-prontas" data-testid={testid}>
      {rotulo}: <b>{texto}</b>
    </p>
  );
}

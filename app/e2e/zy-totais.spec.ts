/** Toda lista com quantidades termina com o total, e o total é a soma do que a lista mostra. */
import { expect, test, type Page } from '@playwright/test';
import { entrarComoGestora } from './apoio';

const numero = (t: string) => Number(t.replace(/\./g, '').replace(',', '.'));
async function somaDe(page: Page, seletor: string, re: RegExp) {
  const textos = await page.locator(seletor).allInnerTexts();
  return textos.reduce((s, t) => s + numero(re.exec(t)?.[1] ?? '0'), 0);
}
const totalBR = (n: number) => n.toLocaleString('pt-BR');

test('listas terminam com o total, igual à soma dos itens', async ({ page }) => {
  await entrarComoGestora(page);
  await expect(page.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 20_000 });

  // pedidos (todos)
  await page.goto('/doacao');
  await page.getByRole('button', { name: 'Todos', exact: true }).click();
  await expect(page.getByTestId('total-lista')).toBeVisible();
  const pedidos = await page.locator('ul.lista .item-lista').count();
  expect(pedidos).toBeGreaterThan(0);
  const mudasPedidos = await somaDe(page, 'ul.lista .item-lista small', /([\d.]+) (?:mudas )?pedidas/);
  await expect(page.getByTestId('total-lista')).toHaveText(`Total: ${totalBR(pedidos)} ${pedidos === 1 ? 'pedido' : 'pedidos'} · ${totalBR(mudasPedidos)} ${mudasPedidos === 1 ? 'muda pedida' : 'mudas pedidas'}`);
  // pedidos aprovados: a conta usa o que foi aprovado
  const aprovados = await page.locator('ul.lista .item-lista small', { hasText: 'aprovadas' }).count();
  const mudasAprovadas = await somaDe(page, 'ul.lista .item-lista small', /([\d.]+) aprovadas/);
  if (aprovados) await expect(page.getByTestId('total-aprovados')).toHaveText(`Aprovados: ${totalBR(aprovados)} ${aprovados === 1 ? 'pedido' : 'pedidos'}${mudasAprovadas ? ` · ${totalBR(mudasAprovadas)} ${mudasAprovadas === 1 ? 'muda aprovada' : 'mudas aprovadas'}` : ''}`);

  // catálogo
  await page.goto('/catalogo');
  await expect(page.locator('.cartao-especie').first()).toBeVisible();
  const especies = await page.locator('.cartao-especie').count();
  const mudasCatalogo = await somaDe(page, '.cartao-especie .selo', /([\d.]+) mudas/);
  await expect(page.getByTestId('total-lista')).toHaveText(`Total: ${totalBR(especies)} ${especies === 1 ? 'espécie' : 'espécies'} · ${totalBR(mudasCatalogo)} ${mudasCatalogo === 1 ? 'muda pronta' : 'mudas prontas'}`);

  // árvores
  await page.goto('/matrizes');
  await expect(page.getByTestId('total-lista')).toBeVisible();
  const arvores = await page.locator('ul.lista .item-lista').count();
  await expect(page.getByTestId('total-lista')).toContainText(`Total: ${totalBR(arvores)} ${arvores === 1 ? 'árvore' : 'árvores'}`);
});

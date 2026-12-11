import { expect, test } from '@playwright/test';
import { entrarComoGestora, PB } from './apoio';

test('tons por módulo: cada botão da tela inicial tem seu tom claro, e o tom segue dentro do módulo', async ({ page }) => {
  await entrarComoGestora(page);
  const fundo = (nome: string) => page.getByRole('link', { name: new RegExp(`^${nome}(?!s)`) }).locator('.circulo').evaluate((e) => getComputedStyle(e).backgroundColor);
  // tons claros das cores da logomarca (nenhuma cor nova)
  expect(await fundo('Mudas')).toBe('rgb(218, 225, 213)');
  expect(await fundo('Viveiro')).toBe('rgb(211, 235, 246)');
  expect(await fundo('Sementes')).toBe('rgb(233, 245, 251)');
  expect(await fundo('Árvores')).toBe('rgb(204, 216, 227)');
  expect(await fundo('Catálogo')).toBe('rgb(216, 229, 227)');
  // tons diferentes entre si
  const tons = await Promise.all(['Mudas', 'Pós-plantio', 'Catálogo', 'Viveiro', 'Sementes', 'Árvores', 'Relatórios'].map(fundo));
  expect(new Set(tons).size).toBe(tons.length);

  // dentro de Mudas: o topo fica no mesmo tom
  await page.getByRole('link', { name: /^Mudas/ }).click();
  await expect(page.locator('.tela')).toHaveAttribute('data-tom', 'mudas');
  expect(await page.locator('.topo').evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(218, 225, 213)');
  await page.goto('/viveiro');
  await expect(page.locator('.tela')).toHaveAttribute('data-tom', 'viveiro');
  expect(await page.locator('.topo').evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(211, 235, 246)');
});

test('mensagens da tela tocam e vibram: atenção (erro) com vibração longa; só quando respondem a uma ação', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { vibracoes: unknown[] }).vibracoes = [];
    Object.defineProperty(navigator, 'vibrate', { value: (p: unknown) => ((window as unknown as { vibracoes: unknown[] }).vibracoes.push(p), true), configurable: true });
  });
  await page.goto('/');
  await page.evaluate((url) => localStorage.setItem('crads_servidor', url), PB());
  // abrir a tela não toca nada
  expect(await page.evaluate(() => document.documentElement.dataset.ultimoToque)).toBeUndefined();
  await page.getByTestId('esqueci-senha').click();
  await expect(page.getByRole('alert')).toContainText('Escreva o e-mail da sua conta');
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.ultimoToque)).toBe('atencao');
  expect(await page.evaluate(() => (window as unknown as { vibracoes: unknown[] }).vibracoes.at(-1))).toEqual([300, 120, 300, 120, 300]);
});

test('Ajustes: som e vibração ligam separados; os dois toques podem ser ouvidos', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { vibracoes: unknown[] }).vibracoes = [];
    Object.defineProperty(navigator, 'vibrate', { value: (p: unknown) => ((window as unknown as { vibracoes: unknown[] }).vibracoes.push(p), true), configurable: true });
  });
  await entrarComoGestora(page);
  await page.goto('/configuracoes');
  const vibracoes = () => page.evaluate(() => (window as unknown as { vibracoes: unknown[] }).vibracoes.length);
  await page.getByRole('button', { name: 'Ouvir: boa notícia' }).click();
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.ultimoToque)).toBe('bom');
  expect(await page.evaluate(() => (window as unknown as { vibracoes: unknown[] }).vibracoes.at(-1))).toEqual([120, 60, 120]);
  // som desligado: ainda vibra
  await page.getByLabel('Tocar som nos avisos').uncheck();
  const antes = await vibracoes();
  await page.getByRole('button', { name: 'Ouvir: atenção' }).click();
  expect(await vibracoes()).toBe(antes + 1);
  // vibração desligada: não vibra
  await page.getByLabel('Vibrar nos avisos').uncheck();
  const depois = await vibracoes();
  await page.getByRole('button', { name: 'Ouvir: atenção' }).click();
  expect(await vibracoes()).toBe(depois);
  expect(await page.evaluate(() => localStorage.getItem('crads_vibrar'))).toBe('0');
});

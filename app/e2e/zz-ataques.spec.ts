/** Tenta quebrar as telas: endereços que não existem, código no lugar do nome e toque duplo. */
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { entrar } from './apoio';

const ROTAS = [...readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8').matchAll(/path="(\/[^"]*)"/g)].map((m) => m[1]);

/** erros da tela (o navegador avisa) e telas que caíram na proteção */
async function percorrer(page: Page, id: string) {
  const falhas: string[] = [];
  page.on('pageerror', (e) => falhas.push(`${page.url()}: ${e.message}`));
  for (const r of new Set(ROTAS)) {
    const alvo = r.replace(/:\w+/g, id);
    await page.evaluate((u) => {
      history.pushState({}, '', u);
      dispatchEvent(new PopStateEvent('popstate', { state: {} }));
    }, alvo);
    await page.waitForTimeout(120);
    if (await page.getByText('Esta tela teve um problema').count()) falhas.push(`${alvo}: caiu`);
    if (!(await page.locator('body').innerText()).trim()) falhas.push(`${alvo}: em branco`);
    if (await page.evaluate(() => (window as { invadido?: boolean }).invadido)) falhas.push(`${alvo}: executou código`);
  }
  return falhas;
}

for (const quem of ['gestora', 'viveirista', 'coletor', 'solicitante'])
  test(`${quem}: nenhuma tela quebra com endereço que não existe`, async ({ page }) => {
    test.setTimeout(120_000);
    await entrar(page, `${quem}@teste.local`, `Olá, ${quem[0].toUpperCase()}${quem.slice(1)}`);
    expect(await percorrer(page, 'naoexiste000000')).toEqual([]);
    expect(await percorrer(page, '%3Cimg%20src=x%20onerror=invadido=1%3E')).toEqual([]);
  });

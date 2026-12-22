import { expect, test } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'no-preference' } });

test('abertura em tela cheia: toca ao abrir e ao atualizar, para na logomarca oficial e dá lugar ao app', async ({ page }) => {
  await page.goto('/');
  const abertura = page.getByTestId('abertura');
  await expect(abertura).toBeVisible();
  // a abertura cobre a tela, e a logomarca ocupa metade da altura, sem passar da borda
  const tela = page.viewportSize()!;
  expect((await abertura.boundingBox())!.height).toBeGreaterThanOrEqual(tela.height);
  const logo = (await abertura.locator('.logo-crad').boundingBox())!;
  expect(Math.abs(logo.height - tela.height / 2)).toBeLessThan(3);
  expect(logo.x + logo.width).toBeLessThanOrEqual(tela.width);
  await expect(abertura.locator('[data-n="verde"]')).toHaveAttribute('opacity', '1', { timeout: 15_000 });
  await expect(abertura).toHaveCount(0);
  await expect(page.getByLabel('E-mail')).toBeVisible();
  // atualizar a tela toca de novo
  await page.reload();
  await expect(abertura).toBeVisible();
  await abertura.click();
  await expect(abertura).toHaveCount(0);
});

test('abertura: um toque pula; link direto e "reduzir movimento" não mostram', async ({ page, browser }) => {
  await page.goto('/');
  await page.getByTestId('abertura').click();
  await expect(page.getByTestId('abertura')).toHaveCount(0, { timeout: 2_000 });
  await page.getByLabel('E-mail').fill('a@b.c');

  const outra = await (await browser.newContext()).newPage();
  await outra.goto('/catalogo');
  await expect(outra.getByRole('heading').first()).toBeVisible();
  await expect(outra.getByTestId('abertura')).toHaveCount(0);

  // ir a outra tela e voltar ao início, sem recarregar, não repete
  await page.getByRole('button', { name: /Baixar o app/ }).click();
  await expect(page).toHaveURL(/\/instalar$/);
  await page.goBack();
  await expect(page.getByLabel('E-mail')).toBeVisible();
  await expect(page.getByTestId('abertura')).toHaveCount(0);

  const calma = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  await calma.goto('/');
  await expect(calma.getByLabel('E-mail')).toBeVisible();
  await expect(calma.getByTestId('abertura')).toHaveCount(0);
});

test('app instalado no Android: a tela do sistema mostra só a gota, e a tela do celular fica com a logomarca', async ({ request }) => {
  const { icons } = (await (await request.get('/manifest.webmanifest')).json()) as { icons: { src: string; sizes: string; purpose?: string }[] };
  const mascaras = icons.filter((i) => i.purpose === 'maskable').map((i) => ({ src: i.src, lado: Number(i.sizes.split('x')[0]) }));
  // Mesma escolha do Chrome (manifest_icon_selector.cc), na ordem da lista.
  const escolhe = (ideal: number) => {
    let melhor = '', dif = -Infinity;
    for (const m of mascaras) {
      const d = m.lado - ideal;
      if (d < 0 && dif > 0) continue;
      if (dif === -Infinity || (d > 0 && dif < 0) || Math.abs(d) <= Math.abs(dif)) [melhor, dif] = [m.src, d];
    }
    return melhor;
  };
  for (const densidade of [1.75, 1.875, 2, 2.125, 2.25, 2.5, 2.625, 2.75, 2.8125, 3, 3.375, 3.5, 3.75, 4]) {
    expect(escolhe(Math.round(83 * densidade)), `ícone ${densidade}`).toContain('/mascara-');
    expect(escolhe(Math.round(128 * densidade)), `abertura ${densidade}`).toContain('/abertura-');
  }
  for (const i of icons) {
    const png = await (await request.get(i.src)).body();
    expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.src).toBe(i.sizes);
  }
});

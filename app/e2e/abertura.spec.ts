import { expect, test } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'no-preference' } });

test('abertura em tela cheia: toca uma vez, para na logomarca oficial e dá lugar ao app', async ({ page }) => {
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
  // recarregar não repete
  await page.reload();
  await expect(page.getByLabel('E-mail')).toBeVisible();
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

  const calma = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  await calma.goto('/');
  await expect(calma.getByLabel('E-mail')).toBeVisible();
  await expect(calma.getByTestId('abertura')).toHaveCount(0);
});

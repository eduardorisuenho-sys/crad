import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { type Page } from '@playwright/test';
import { entrarComoGestora, entrarComoViveirista, lerDoServidor } from './apoio';

/** A tela não pode ficar mais larga que o celular (senão o navegador diminui tudo). */
const cabeNoCelular = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

test('almoxarifado: cadastro sem IA, saída, pedido aprovado pelo administrador e entregue, com totais e relatório', async ({ browser }) => {
  test.setTimeout(180_000);
  const sufixo = Date.now().toString(36);
  const nome = `Luva de raspa ${sufixo}`;

  // ---- administradora (também almoxarife): cadastra à mão, sem foto e sem IA
  const cg = await browser.newContext();
  const g = await cg.newPage();
  await entrarComoGestora(g);
  await g.locator('.grade-blocos').getByRole('link', { name: /^Almoxarifado/ }).click();
  await g.getByTestId('cadastrar-item').click();
  // sem foto não salva
  await g.getByLabel('Quantidade').fill('10');
  await g.getByLabel('Nome do item').fill(nome);
  await g.getByRole('button', { name: 'Salvar item' }).click();
  await expect(g.getByRole('alert')).toContainText('Todo item precisa de foto');
  await g.locator('input[type=file]').first().setInputFiles(fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url)));
  await expect(g.getByTestId('aviso-ia')).toBeVisible();
  await g.getByLabel('Nome do item').fill(nome);
  await g.getByLabel('Categoria').selectOption('epi');
  await g.getByLabel('Unidade', { exact: true }).fill('par');
  await g.getByLabel('Mínimo (opcional)').fill('6');
  await g.getByRole('button', { name: 'Salvar item' }).click();
  await expect(g.getByTestId('saldo-item')).toContainText('10 pares');
  await cabeNoCelular(g);

  // ---- saída sem pedido: precisa do destino
  await g.getByRole('button', { name: 'Saída' }).click();
  await g.getByTestId('form-saida').getByLabel('Quantidade').fill('3');
  await g.getByLabel('Para onde vai').fill('Viveiro Teste');
  await g.getByRole('button', { name: 'Registrar' }).click();
  await expect(g.getByText('Saída registrada.')).toBeVisible();
  await expect(g.getByTestId('saldo-item')).toContainText('7 pares');
  // não deixa sair mais do que tem
  await g.getByRole('button', { name: 'Saída' }).click();
  await g.getByTestId('form-saida').getByLabel('Quantidade').fill('50');
  await g.getByLabel('Para onde vai').fill('Viveiro Teste');
  await g.getByRole('button', { name: 'Registrar' }).click();
  await expect(g.getByRole('alert')).toBeVisible();
  await expect(g.getByTestId('saldo-item')).toContainText('7 pares');
  await expect(g.getByTestId('linha-tempo-item')).toContainText('Saída');

  // ---- dá acesso de "pode pedir" ao viveirista
  await g.goto('/almoxarifado/pessoas');
  await g.getByLabel('E-mail da pessoa').fill('viveirista@teste.local');
  await g.getByText('Pode pedir material').click();
  await g.getByRole('button', { name: 'Dar acesso' }).click();
  await expect(g.getByTestId('lista-pessoas-almox')).toContainText('viveirista@teste.local');

  // ---- viveirista pede 4 pares
  const cv = await browser.newContext();
  const v = await cv.newPage();
  await entrarComoViveirista(v);
  await v.locator('.grade-blocos').getByRole('link', { name: /^Almoxarifado/ }).click();
  await expect(v.getByTestId('cadastrar-item')).toHaveCount(0);
  await v.getByTestId('pedir-material').click();
  await v.getByLabel(`Quantidade de ${nome}`).fill('4');
  await cabeNoCelular(v);
  await v.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(v.getByTestId('situacao-pedido-almox')).toHaveText('Esperando aprovação');
  await expect.poll(async () => (await lerDoServidor('almox_pedido')).filter((p) => String(JSON.stringify(p.itens)).includes(nome)).length, { timeout: 20_000 }).toBe(1);

  // ---- administradora aprova 4 e entrega
  await g.goto('/configuracoes');
  await g.getByRole('button', { name: 'Sincronizar agora' }).click();
  await g.goto('/almoxarifado?aba=pedidos');
  await g.getByTestId('lista-pedidos-almox').getByRole('link').filter({ hasText: 'Viveirista' }).first().click();
  await g.getByRole('button', { name: 'Aprovar' }).click();
  await expect(g.getByTestId('situacao-pedido-almox')).toContainText('Aprovado');
  await g.getByLabel('Quem recebeu').fill('Viveirista Teste');
  await cabeNoCelular(g);
  await g.getByRole('button', { name: 'Entregue' }).click();
  await expect(g.getByTestId('situacao-pedido-almox')).toHaveText('Entregue');
  await expect(g.getByTestId('itens-pedido-almox').locator('tfoot')).toContainText('4');

  // ---- saldo 3 (abaixo do mínimo 6): vai para "Comprar"; "Saiu" soma as duas saídas
  await g.goto('/almoxarifado?aba=comprar');
  await expect(g.getByTestId('lista-comprar')).toContainText(nome);
  await g.goto('/almoxarifado?aba=saiu');
  await expect(g.getByTestId('lista-saiu')).toContainText(nome);
  await expect(g.getByTestId('total-saiu')).toContainText('pares');
  await cabeNoCelular(g);

  // ---- relatório: estoque atual com total e resumo rápido
  await g.goto('/almoxarifado/relatorios');
  await expect(g.getByTestId('tabela-almox').first()).toContainText(nome);
  await expect(g.getByTestId('tabela-almox').first().locator('tfoot')).toContainText('Total');
  await expect(g.getByTestId('resumo-almox')).toBeVisible();
  await cabeNoCelular(g);
  await g.getByRole('tab', { name: 'Saídas (distribuição)' }).click();
  await expect(g.getByTestId('tabela-almox').first()).toContainText('Viveiro Teste');

  await cg.close();
  await cv.close();
});

test('almoxarifado: com foto e sem a chave da IA, o app avisa e a pessoa preenche à mão; a foto fica no item', async ({ page }) => {
  test.setTimeout(120_000);
  const nome = `Enxada ${Date.now().toString(36)}`;
  await entrarComoGestora(page);
  await page.goto('/almoxarifado/novo');
  await page.locator('input[type=file]').first().setInputFiles(fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url)));
  await expect(page.getByTestId('aviso-ia')).toContainText('Preencha você mesmo');
  await page.getByLabel('Quantidade').fill('2');
  await page.getByLabel('Nome do item').fill(nome);
  await page.getByRole('button', { name: 'Salvar item' }).click();
  await expect(page.getByTestId('saldo-item')).toContainText('2 unidades');
  await expect(page.locator('img').first()).toBeVisible();
  await expect.poll(async () => (await lerDoServidor('almox_item')).find((i) => i.nome === nome)?.preenchido_por, { timeout: 20_000 }).toBe('manual');
});

test('almoxarifado: planilha Excel vira lista; sem IA, todo item precisa de foto (tirada ou anexada)', async ({ page }) => {
  test.setTimeout(120_000);
  const { escreverXlsx } = await import('../../dominio/src/index');
  const { writeFileSync, mkdtempSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { tmpdir } = await import('node:os');
  const sufixo = Date.now().toString(36);
  const arq = join(mkdtempSync(join(tmpdir(), 'almox-')), 'lista.xlsx');
  writeFileSync(arq, escreverXlsx([{ nome: 'Itens', linhas: [['Item', 'Quantidade', 'Unidade'], [`Pá de bico ${sufixo}`, 3, 'unidade'], [`Regador ${sufixo}`, 2, '']] }]));
  await entrarComoGestora(page);
  await page.goto('/almoxarifado/lista');
  await page.getByTestId('anexar-planilha-almox').locator('input').setInputFiles(arq);
  await expect(page.getByTestId('linha-lista-almox')).toHaveCount(2);
  await expect(page.getByLabel(`Quantidade de Pá de bico ${sufixo}`)).toHaveValue('3');
  await expect(page.getByText('Procurando fotos…')).toHaveCount(0, { timeout: 60_000 });
  // no ambiente de teste não há fotos livres da internet: cada item fica sem foto até a pessoa tirar ou anexar
  await expect(page.getByTestId('linha-lista-almox').first()).toContainText('Falta a foto');
  await page.getByRole('button', { name: 'Salvar 2 itens' }).click();
  await expect(page.getByRole('alert')).toContainText('Todo item precisa de foto');
  for (const l of await page.getByTestId('linha-lista-almox').all()) await l.locator('input[type=file]').first().setInputFiles(fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url)));
  await expect(page.getByText('Foto sua')).toHaveCount(2);
  await page.getByRole('button', { name: 'Salvar 2 itens' }).click();
  await expect(page.getByTestId('lista-tem')).toContainText(`Pá de bico ${sufixo}`);
  await expect(page.getByTestId('lista-tem')).toContainText(`Regador ${sufixo}`);
  await expect.poll(async () => (await lerDoServidor('almox_item')).filter((i) => String(i.nome).endsWith(sufixo) && i.miniatura).length, { timeout: 20_000 }).toBe(2);
});

test('almoxarifado: saída pela foto; sem a IA o almoxarife escolhe os itens, confere e aprova', async ({ page }) => {
  test.setTimeout(120_000);
  const nome = `Tesoura de poda ${Date.now().toString(36)}`;
  const foto = fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url));
  await entrarComoGestora(page);
  await page.goto('/almoxarifado/novo');
  await page.locator('input[type=file]').first().setInputFiles(foto);
  await expect(page.getByTestId('aviso-ia')).toBeVisible();
  await page.getByLabel('Quantidade').fill('5');
  await page.getByLabel('Nome do item').fill(nome);
  await page.getByRole('button', { name: 'Salvar item' }).click();
  await expect(page.getByTestId('saldo-item')).toContainText('5 unidades');

  await page.goto('/almoxarifado');
  await page.getByTestId('saida-foto').click();
  await page.locator('input[type=file]').first().setInputFiles(foto);
  await expect(page.getByTestId('aviso-contar')).toContainText('Escolha os itens abaixo');
  await page.getByLabel('Pôr outro item').selectOption({ label: `${nome} (tem 5 unidades)` });
  await page.getByLabel(`Quantidade de ${nome}`).fill('9');
  await page.getByLabel('Para onde vai').fill('Viveiro Teste');
  await page.getByRole('button', { name: 'Aprovar a saída' }).click();
  await expect(page.getByRole('alert')).toContainText('o almoxarifado tem 5 unidades');
  await page.getByLabel(`Quantidade de ${nome}`).fill('2');
  await expect(page.getByTestId('total-saida-foto')).toContainText('1 item');
  await expect.poll(async () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Aprovar a saída' }).click();
  await expect(page.getByTestId('lista-saiu')).toContainText(nome);
  await expect(page.getByTestId('lista-saiu')).toContainText('Viveiro Teste');
});

test('almoxarifado: com a IA, a saída pela foto já vem montada (em azul) e o almoxarife só confere', async ({ page }) => {
  test.setTimeout(120_000);
  const nome = `Regador 10 L ${Date.now().toString(36)}`;
  const foto = fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url));
  await entrarComoGestora(page);
  await page.goto('/almoxarifado/novo');
  await page.locator('input[type=file]').first().setInputFiles(foto);
  await expect(page.getByTestId('aviso-ia')).toBeVisible();
  await page.getByLabel('Quantidade').fill('8');
  await page.getByLabel('Nome do item').fill(nome);
  await page.getByRole('button', { name: 'Salvar item' }).click();
  await expect(page.getByTestId('saldo-item')).toContainText('8 unidades');
  const id = new URL(page.url()).pathname.split('/').pop()!;
  // a resposta da IA é simulada aqui (o servidor de teste não fala com o Google)
  await page.route('**/api/crads/almox/contar', (r) => r.fulfill({ json: { ok: true, itens: [{ item_id: id, nome, unidade: 'unidade', quantidade: 3, certeza: 'alta' }], nao_cadastrados: ['Carrinho de mão'] } }));
  await page.goto('/almoxarifado/saida-foto');
  await page.locator('input[type=file]').first().setInputFiles(foto);
  await expect(page.getByTestId('aviso-contar')).toContainText('Confira cada quantidade');
  await expect(page.getByLabel(`Quantidade de ${nome}`)).toHaveValue('3');
  await expect(page.getByLabel(`Quantidade de ${nome}`)).toHaveClass(/campo-ia/);
  await expect(page.getByText('Carrinho de mão')).toBeVisible();
  await page.getByLabel('Para onde vai').fill('Viveiro Teste');
  await page.getByRole('button', { name: 'Aprovar a saída' }).click();
  await expect(page.getByTestId('lista-saiu')).toContainText(nome);
  await page.goto(`/almoxarifado/itens/${id}`);
  await expect(page.getByTestId('saldo-item')).toContainText('5 unidades');
  await expect(page.getByTestId('linha-tempo-item')).toContainText('contada pela IA');
});

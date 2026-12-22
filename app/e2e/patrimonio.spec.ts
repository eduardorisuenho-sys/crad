/** Patrimônio, de ponta a ponta: plaqueta, empréstimo com termo assinado, problema, bloqueio, liberação, devolução, lista oficial e relatórios. */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { entrarComoGestora, entrarComoViveirista, lerDoServidor } from './apoio';

test.use({ actionTimeout: 15_000 });
const FOTO = fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url));
const cabeNoCelular = async (p: Page) => expect(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
const sincronizar = async (p: Page) => {
  await p.goto('/configuracoes');
  await p.getByRole('button', { name: 'Sincronizar agora' }).click();
  await expect(p.locator('.barra-sync.ok')).toBeVisible();
};
const assinar = async (p: Page) => {
  const c = p.locator('.assinatura canvas');
  await c.scrollIntoViewIfNeeded();
  const b = (await c.boundingBox())!;
  await p.mouse.move(b.x + 30, b.y + 90);
  await p.mouse.down();
  await p.mouse.move(b.x + 110, b.y + 40, { steps: 6 });
  await p.mouse.move(b.x + 190, b.y + 110, { steps: 6 });
  await p.mouse.up();
};
const textoPdf = async (p: Page, clicar: () => Promise<void>) => {
  const [d] = await Promise.all([p.waitForEvent('download'), clicar()]);
  return execFileSync('pdftotext', ['-layout', await d.path(), '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');
};

test('patrimônio: cadastrar, emprestar com termo, avisar que quebrou, bloquear, liberar e receber de volta', async ({ browser }) => {
  test.setTimeout(240_000);
  const num = String(Date.now()).slice(-7);
  const n1 = `00${num}`;
  const nome = `Roçadeira ${num}`;
  const nome2 = `Trena ${num}`;
  const item = `Adubo ${num}`;

  const g = await (await browser.newContext()).newPage();
  await entrarComoGestora(g);
  const v = await (await browser.newContext()).newPage();
  await entrarComoViveirista(v);
  await g.goto('/almoxarifado/pessoas');
  const linha = g.getByTestId('pessoa-almox').filter({ hasText: 'viveirista@teste.local' });
  const pedir = linha.getByRole('button', { name: /Pedir material/ });
  await expect(pedir).toBeVisible();
  if ((await pedir.getAttribute('aria-pressed')) !== 'true') await pedir.click();
  await expect(pedir).toHaveAttribute('aria-pressed', 'true');

  // ---- cadastrar dois bens; sem IA, a pessoa escreve
  await g.goto('/almoxarifado');
  await cabeNoCelular(g);
  await g.getByTestId('patrimonio').click();
  for (const [n, nm] of [[n1, nome], [`9${num}`, nome2]]) {
    await g.goto('/almoxarifado/patrimonio');
    await g.getByTestId('cadastrar-bem').click();
    await g.getByLabel('Número da plaqueta').fill(n);
    await g.getByLabel('Nome do bem').fill(nm);
    await g.getByRole('button', { name: 'Salvar bem' }).click();
    await expect(g.getByRole('alert')).toContainText('Tire a foto');
    await g.locator('input[type=file]').first().setInputFiles(FOTO);
    await expect(g.getByTestId('aviso-ia')).toBeVisible();
    await expect(g.getByLabel('Nome do bem')).toHaveValue(nm); // a IA não apaga o que a pessoa escreveu
    await g.getByRole('button', { name: 'Salvar bem' }).click();
    await expect(g.getByTestId('ficha-bem')).toContainText('No almoxarifado');
  }
  // a mesma plaqueta, com ou sem os zeros, é o mesmo bem
  await g.goto('/almoxarifado/bens/novo');
  await g.getByLabel('Número da plaqueta').fill(num);
  await expect(g.getByText('Já cadastrado:')).toContainText(nome);
  await sincronizar(g);

  // ---- emprestar: foto de hoje, CPF e assinatura
  await g.goto('/almoxarifado/patrimonio');
  await g.getByLabel('Procurar bem').fill(num);
  await expect(g.getByTestId('total-bens')).toContainText('2 bens');
  await g.getByTestId('linha-bem').filter({ hasText: nome }).click();
  await g.getByRole('link', { name: 'Emprestar' }).click();
  const f = g.getByTestId('form-emprestar');
  await f.getByLabel('Pessoa').selectOption({ label: 'Viveirista Teste' });
  await f.getByLabel('CPF').fill('529.982.247-25');
  await f.getByLabel('Telefone').fill('63 99999-1234');
  await f.getByLabel('Função').fill('Viveirista');
  await f.getByLabel('Lotação').fill('CRAD Palmas');
  await f.getByLabel('Onde vai ser usado').fill('Viveiro de Palmas');
  await f.getByLabel('Para quê').fill('roçada dos canteiros');
  await f.getByRole('button', { name: '15 dias' }).click();
  await f.getByRole('button', { name: 'Emprestar', exact: true }).click();
  await expect(g.getByRole('alert')).toContainText('Tire a foto de hoje');
  await f.getByTestId('bem-escolhido').locator('input[type=file]').first().setInputFiles(FOTO);
  await expect(f.getByText('Outra foto')).toBeVisible();
  await f.getByRole('button', { name: 'Emprestar', exact: true }).click();
  await expect(g.getByRole('alert')).toContainText('Falta a assinatura');
  await assinar(g);
  await cabeNoCelular(g);
  await f.getByRole('button', { name: 'Emprestar', exact: true }).click();
  await expect(g.getByText('Empréstimo registrado')).toBeVisible();
  const urlTermo = g.url().split('?')[0];
  await cabeNoCelular(g);

  const termo = await textoPdf(g, () => g.getByRole('button', { name: 'Termo de comodato (PDF)' }).click());
  for (const t of ['TERMO DE COMODATO DE BENS', 'CPF 529.982.247-25', n1, nome, 'Viveiro de Palmas', 'Código Civil, arts. 579 a 585', 'boletim de ocorrência', 'Ainda não devolvido', 'Página 1 de']) expect(termo).toContain(t);
  expect(termo).toMatch(/Nº CO-\d{4}-\d{4} · Palmas – TO/);

  // ---- quem está com o bem vê só o que é dele, e avisa que quebrou
  await sincronizar(v);
  await v.goto('/almoxarifado');
  await expect(v.getByTestId('patrimonio')).toHaveCount(0);
  await v.getByTestId('comigo').click();
  await v.getByTestId('linha-emprestimo').filter({ hasText: nome }).click();
  await expect(v.getByRole('button', { name: 'Receber de volta' })).toHaveCount(0);
  await v.getByRole('link', { name: 'Avisar problema' }).click();
  await v.getByRole('button', { name: 'Quebrou' }).click();
  await v.getByLabel('Como aconteceu').fill('O eixo da lâmina quebrou');
  await v.getByRole('button', { name: 'Registrar o problema' }).click();
  await expect(v.getByRole('alert')).toContainText('Tire a foto do problema');
  await v.getByTestId('form-problema').locator('input[type=file]').first().setInputFiles(FOTO);
  await expect(v.getByAltText('Foto do problema')).toBeVisible();
  await cabeNoCelular(v);
  await v.getByRole('button', { name: 'Registrar o problema' }).click();
  await expect(v.getByTestId('ficha-ocorrencia')).toContainText('Em aberto');
  await expect.poll(async () => (await lerDoServidor('almox_ocorrencia')).filter((o) => o.patrimonio === n1).length, { timeout: 20_000 }).toBe(1);

  // ---- bloqueado: o pedido de material espera a devolução; o administrador libera em urgência
  await g.goto('/almoxarifado/novo');
  await g.locator('input[type=file]').first().setInputFiles(FOTO);
  await expect(g.getByTestId('aviso-ia')).toBeVisible();
  await g.getByLabel('Quantidade').fill('10');
  await g.getByLabel('Nome do item').fill(item);
  await g.getByLabel('Categoria').selectOption('insumo');
  await g.getByLabel('Unidade', { exact: true }).fill('saco');
  await g.getByRole('button', { name: 'Salvar item' }).click();
  await expect(g.getByTestId('saldo-item')).toContainText('10 sacos');
  await sincronizar(g);
  await sincronizar(v);
  await v.goto('/almoxarifado/pedir');
  await expect(v.getByTestId('bloqueio')).toContainText('só EPI');
  await v.getByLabel(`Quantidade de ${item}`).fill('2');
  await v.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(v.getByTestId('situacao-pedido-almox')).toHaveText('Esperando aprovação');
  await expect(v.getByTestId('bloqueio')).toContainText('Resolva com o almoxarifado');
  await expect.poll(async () => (await lerDoServidor('almox_pedido')).some((p) => JSON.stringify(p.itens).includes(item)), { timeout: 20_000 }).toBe(true);
  const idPedido = v.url().split('/').pop()!.split('?')[0];
  await sincronizar(g);
  await g.goto(`/almoxarifado/pedidos/${idPedido}`);
  await expect(g.getByTestId('bloqueio')).toContainText('quebrado e ainda não devolvido');
  await g.getByRole('button', { name: 'Aprovar' }).click();
  await expect(g.getByTestId('situacao-pedido-almox')).toContainText('Aprovado');
  await g.getByRole('button', { name: 'Entregue' }).click();
  await expect(g.getByRole('alert')).toContainText('Saída bloqueada');
  await g.getByLabel('Liberar só este pedido: por quê?').fill('Plantio amanhã');
  await g.getByRole('button', { name: 'Liberar este pedido' }).click();
  await expect(g.getByText('Pedido liberado.')).toBeVisible();
  await g.getByRole('button', { name: 'Entregue' }).click();
  await expect(g.getByTestId('situacao-pedido-almox')).toHaveText('Entregue');

  // ---- pendências e devolução
  await g.goto('/almoxarifado/pendencias');
  await expect(g.getByTestId('pessoas-bloqueadas')).toContainText('Viveirista');
  await expect(g.getByTestId('lista-pendencias')).toContainText(nome);
  await cabeNoCelular(g);
  const pend = await textoPdf(g, () => g.getByRole('button', { name: 'Relatório em PDF' }).click());
  expect(pend).toContain(nome);
  expect(pend).not.toContain('529.982');
  await g.goto(urlTermo);
  await g.getByRole('button', { name: 'Receber de volta' }).click();
  const r = g.getByTestId('receber-bem');
  await r.getByRole('button', { name: 'Quebrado' }).click();
  await r.getByLabel('O que está errado').fill('Eixo partido');
  await r.locator('input[type=file]').first().setInputFiles(FOTO);
  await expect(r.getByAltText('Foto da devolução')).toBeVisible();
  await r.getByRole('button', { name: 'Recebido' }).click();
  await expect(g.getByTestId('situacao-emprestimo')).toHaveText('Encerrado');
  expect(await textoPdf(g, () => g.getByRole('button', { name: 'Termo de comodato (PDF)' }).click())).toContain('Eixo partido');

  // a ficha guarda a linha do tempo; volta do conserto
  await g.goto('/almoxarifado/patrimonio');
  await g.getByLabel('Procurar bem').fill(n1);
  await g.getByTestId('linha-bem').filter({ hasText: nome }).click();
  await expect(g.getByTestId('linha-tempo-bem').locator('li')).toHaveCount(4);
  await g.getByRole('button', { name: 'Voltou do conserto' }).click();
  await g.getByTestId('mudar-bem').getByRole('button', { name: 'Salvar' }).click();
  await expect(g.getByTestId('ficha-bem')).toContainText('No almoxarifado');
  await cabeNoCelular(g);

  // livre de novo
  await sincronizar(v);
  await v.goto('/almoxarifado/comigo');
  await expect(v.getByText('Nenhum bem com você.')).toBeVisible();
  await expect(v.getByTestId('bloqueio')).toHaveCount(0);

  // ---- relatórios
  await g.goto('/almoxarifado/relatorios');
  await g.getByRole('tab', { name: 'Tabelas' }).click();
  for (const [rel, t] of [['Patrimônio', nome2], ['Empréstimos e pendências', nome], ['Ocorrências', nome]] as const) {
    await g.getByRole('tab', { name: rel, exact: true }).click();
    await expect(g.locator('main')).toContainText(t);
    await cabeNoCelular(g);
  }
});

test('patrimônio: a lista oficial entra uma vez só, sem os bens que já existem', async ({ page }) => {
  const n = String(Date.now()).slice(-6);
  await entrarComoGestora(page);
  await page.goto('/almoxarifado/bens/lista');
  const csv = (linhas: string[]) => ({ name: 'patrimonio.csv', mimeType: 'text/csv', buffer: Buffer.from(['Nº Patrimônio;Descrição;Setor;Estado', ...linhas].join('\n')) });
  await page.getByTestId('planilha-patrimonio').setInputFiles(csv([`71${n};Mesa ${n};Sala 1;Bom`, `72${n};Cadeira ${n};Sala 1;Bom`, ';Sem número;;']));
  await expect(page.getByTestId('previa-patrimonio')).toContainText('2 bens novos');
  await expect(page.getByTestId('previa-patrimonio')).toContainText('1 sem número');
  await page.getByRole('button', { name: 'Cadastrar 2' }).click();
  await expect(page.getByTestId('lista-gravada')).toContainText('2 bens cadastrados');
  await page.getByTestId('planilha-patrimonio').setInputFiles(csv([`0071${n};Mesa ${n};Sala 1;Bom`, `73${n};Armário ${n};Sala 1;Ruim`]));
  await expect(page.getByTestId('previa-patrimonio')).toContainText('1 bem novo');
  await expect(page.getByTestId('previa-patrimonio')).toContainText('1 já cadastrados');
  await page.goto('/almoxarifado/patrimonio?ver=semfoto');
  await page.getByLabel('Procurar bem').fill(`Mesa ${n}`);
  await page.getByTestId('linha-bem').click();
  await page.locator('input[type=file]').first().setInputFiles(FOTO);
  await expect(page.getByText('Foto guardada.')).toBeVisible();
  await expect.poll(async () => (await lerDoServidor('almox_bem')).filter((b) => String(b.nome).endsWith(n)).length, { timeout: 20_000 }).toBe(2);
});

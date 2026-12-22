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
  await expect(g.getByText('Saída registrada. Falta')).toBeVisible();
  await expect(g.getByTestId('saldo-item')).toContainText('7 pares');
  // não deixa sair mais do que tem
  await g.getByRole('button', { name: 'Saída' }).click();
  await g.getByTestId('form-saida').getByLabel('Quantidade').fill('50');
  await g.getByLabel('Para onde vai').fill('Viveiro Teste');
  await g.getByRole('button', { name: 'Registrar' }).click();
  await expect(g.getByRole('alert')).toBeVisible();
  await expect(g.getByTestId('saldo-item')).toContainText('7 pares');
  await expect(g.getByTestId('linha-tempo-item')).toContainText('Saída');

  // ---- o viveirista já usa o app, ainda sem o almoxarifado
  const cv = await browser.newContext();
  const v = await cv.newPage();
  await entrarComoViveirista(v);
  await v.locator('.grade-blocos').getByRole('link', { name: /^Almoxarifado/ }).click();
  // só pede compra: não vê o estoque nem pede material
  await expect(v.getByRole('link', { name: 'Pedir compra' })).toBeVisible();
  await expect(v.getByTestId('pedir-material')).toHaveCount(0);
  await expect(v.getByRole('tab')).toHaveCount(1);

  // ---- ele aparece na lista de viveiristas e coletores; um toque dá o acesso
  await g.goto('/almoxarifado/pessoas');
  const linha = g.getByTestId('pessoa-almox').filter({ hasText: 'viveirista@teste.local' });
  await expect(linha).toContainText('Viveirista ·');
  await cabeNoCelular(g);
  await linha.getByRole('button', { name: /Pedir material/ }).click();
  await expect(linha.getByRole('button', { name: /Pedir material/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(linha.getByRole('button', { name: /Almoxarife/ })).toHaveAttribute('aria-pressed', 'false');
  await linha.getByRole('button', { name: /Autorizar pedido/ }).click();
  await expect(linha.getByRole('button', { name: /Autorizar pedido/ })).toHaveAttribute('aria-pressed', 'true');
  await linha.getByRole('button', { name: /Autorizar pedido/ }).click();
  await expect(linha.getByRole('button', { name: /Autorizar pedido/ })).toHaveAttribute('aria-pressed', 'false');
  // no aparelho dele, os itens cadastrados antes do acesso também chegam
  await v.goto('/configuracoes');
  await v.getByRole('button', { name: 'Sincronizar agora' }).click();
  await v.goto('/');

  // ---- viveirista pede 4 pares
  await v.locator('.grade-blocos').getByRole('link', { name: /^Almoxarifado/ }).click();
  await expect(v.getByTestId('cadastrar-item')).toHaveCount(0);
  // quem pede vê só o necessário: os itens e os próprios pedidos (sem Comprar, Saiu e relatórios)
  await expect(v.getByRole('tab')).toHaveText(['Itens (' + (await v.getByRole('tab').first().textContent())!.replace(/\D/g, '') + ')', /Meus pedidos/, /Novos/]);
  await expect(v.getByRole('link', { name: 'Relatórios' })).toHaveCount(0);
  await v.goto('/almoxarifado/relatorios');
  await expect(v.getByText('Os relatórios são do almoxarife')).toBeVisible();
  await v.goto('/almoxarifado');
  await v.getByTestId('pedir-material').click();
  await v.getByLabel(`Quantidade de ${nome}`).fill('4');
  await cabeNoCelular(v);
  await v.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(v.getByTestId('situacao-pedido-almox')).toHaveText('Esperando aprovação');
  await expect.poll(async () => (await lerDoServidor('almox_pedido')).filter((p) => String(JSON.stringify(p.itens)).includes(nome)).length, { timeout: 20_000 }).toBe(1);

  // ---- a tabela de permissões tem as linhas do almoxarifado
  await g.goto('/permissoes');
  await expect(g.getByTestId('permissoes')).toContainText('Pedir material ao almoxarifado');
  await expect(g.getByTestId('permissoes')).toContainText('Ver todo o almoxarifado e os relatórios (só olhar)');

  // ---- administradora aprova 4 e entrega
  await g.goto('/configuracoes');
  await g.getByRole('button', { name: 'Sincronizar agora' }).click();
  await g.goto('/almoxarifado?aba=pedidos');
  await g.getByTestId('lista-pedidos-almox').getByRole('link').filter({ hasText: 'Viveirista' }).first().click();
  await g.getByRole('button', { name: 'Aprovar' }).click();
  await expect(g.getByTestId('situacao-pedido-almox')).toContainText('Aprovado');
  await expect(g.getByTestId('passos-pedido').locator('.feito')).toHaveCount(2);
  await expect(g.getByLabel('Quem recebeu')).toHaveValue(/Viveirista/); // já vem quem pediu
  await cabeNoCelular(g);
  await g.getByRole('button', { name: 'Entregue' }).click();
  await expect(g.getByTestId('situacao-pedido-almox')).toHaveText('Entregue');
  await expect(g.getByTestId('passos-pedido').locator('.feito')).toHaveCount(3);
  await expect(g.getByTestId('itens-pedido-almox').locator('tfoot')).toContainText('4');

  // ---- saldo 3 (abaixo do mínimo 6): vai para "Comprar"; "Saiu" soma as duas saídas
  await g.goto('/almoxarifado?aba=comprar');
  await expect(g.getByTestId('lista-comprar')).toContainText(nome);
  await g.goto('/almoxarifado?aba=saiu');
  await expect(g.getByTestId('lista-saiu')).toContainText(nome);
  await expect(g.getByTestId('total-saiu')).toContainText('pares');
  // a saída sem pedido ainda não tem quem recebeu: fecha aqui
  const falta = g.getByTestId('confirmar-saida').filter({ hasText: nome });
  await cabeNoCelular(g);
  await falta.getByLabel(/Quem recebeu/).fill('Ana');
  await falta.getByRole('button', { name: 'Entregue' }).click();
  await expect(falta).toHaveCount(0);
  await expect(g.getByTestId('lista-saiu').locator('li').filter({ hasText: nome }).getByText('✓ Entregue')).toHaveCount(2);
  // saíram 3 + 4: comprar 7; ao dar a entrada, sai da lista
  await g.getByRole('tab', { name: /Comprar/ }).click();
  const compra = g.getByTestId('lista-comprar').getByRole('listitem').filter({ hasText: nome });
  await expect(compra).toContainText('7 pares');
  await cabeNoCelular(g);
  // "não comprar mais" tira da lista; dá para voltar, e fica no histórico
  await compra.getByTestId('item-almox').click();
  g.once('dialog', (d) => void d.accept());
  await g.getByRole('button', { name: 'Não comprar mais' }).click();
  await expect(g.getByTestId('nao-comprar')).toBeVisible();
  await expect(g.getByTestId('comprar-item')).toHaveCount(0);
  await expect(g.getByTestId('linha-tempo-item')).toContainText('Não comprar mais');
  await cabeNoCelular(g);
  await g.goto('/almoxarifado?aba=comprar');
  await expect(g.getByRole('tab', { name: /Comprar/ })).toHaveAttribute('aria-selected', 'true');
  await expect(compra).toHaveCount(0);
  await g.goBack();
  await g.getByRole('button', { name: 'Voltar a comprar' }).click();
  await expect(g.getByTestId('comprar-item')).toBeVisible();
  await g.goto('/almoxarifado?aba=comprar');
  await compra.getByRole('link', { name: /^Comprei/ }).click();
  await expect(g.getByTestId('form-entrada').getByLabel('Quantidade')).toHaveValue('7');
  await g.getByRole('button', { name: 'Registrar' }).click();
  // gravou uma vez só: recarregar a tela não traz a mesma entrada preenchida de novo
  await expect(g.getByText('Entrada registrada.')).toBeVisible();
  await g.reload();
  await expect(g.getByTestId('saldo-item')).toBeVisible();
  await expect(g.getByTestId('form-entrada')).toHaveCount(0);
  await expect(g.getByTestId('saldo-item')).toContainText('10 pares');
  await expect(g.getByTestId('comprar-item')).toHaveCount(0);
  await g.goto('/almoxarifado?aba=saiu');
  await cabeNoCelular(g);

  // ---- relatório: estoque atual com total e resumo rápido
  await g.goto('/almoxarifado/relatorios');
  // painel: tocar num item filtra tudo; tocar de novo volta
  const sai = g.getByTestId('mais-saem').getByRole('button', { name: new RegExp(nome) });
  await expect(sai).toContainText('7 pares');
  await sai.click();
  await expect(sai).toHaveAttribute('aria-pressed', 'true');
  await expect(g.getByTestId('filtros-painel')).toContainText(nome);
  await expect(g.getByTestId('num-saidas')).toHaveText('2');
  await expect(g.getByTestId('para-onde').getByRole('button')).toHaveCount(1);
  await cabeNoCelular(g);
  const baixado = g.waitForEvent('download');
  await g.getByRole('button', { name: 'PDF' }).click();
  expect((await baixado).suggestedFilename()).toMatch(/^almoxarifado-gestao-.*\.pdf$/);
  await sai.click();
  await expect(g.getByTestId('filtros-painel')).toHaveCount(0);
  await g.getByRole('tab', { name: 'Tabelas' }).click();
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
  await expect(page.getByText('Procurando e conferindo as fotos…')).toHaveCount(0, { timeout: 60_000 });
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
  await page.getByRole('button', { name: 'Entregar' }).click();
  await expect(page.getByRole('alert')).toContainText('o almoxarifado tem 5 unidades');
  await page.getByLabel(`Quantidade de ${nome}`).fill('2');
  await expect(page.getByTestId('total-saida-foto')).toContainText('1 item');
  await expect.poll(async () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Entregar' }).click();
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
  await page.getByRole('button', { name: 'Entregar' }).click();
  await expect(page.getByTestId('lista-saiu')).toContainText(nome);
  await page.goto(`/almoxarifado/itens/${id}`);
  await expect(page.getByTestId('saldo-item')).toContainText('5 unidades');
  await expect(page.getByTestId('linha-tempo-item')).toContainText('contada pela IA');
});

test('almoxarifado: se a IA falhar, "Identificar de novo" usa a mesma foto', async ({ page }) => {
  let vezes = 0;
  await entrarComoGestora(page);
  await page.route('**/api/crads/almox/identificar', (r) =>
    r.fulfill({ json: ++vezes === 1 ? { ok: false, motivo: 'erro', mensagem: 'A IA não respondeu agora.' } : { ok: true, nome: 'Isqueiro', descricao: 'Isqueiro de plástico rosa.', categoria: 'outro', unidade: 'unidade', certeza: 'alta' } }),
  );
  await page.goto('/almoxarifado/novo');
  await page.locator('input[type=file]').first().setInputFiles(fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url)));
  await expect(page.getByTestId('aviso-ia')).toContainText('Não deu para identificar');
  await page.getByTestId('ia-de-novo').click();
  await expect(page.getByLabel('Nome do item')).toHaveValue('Isqueiro');
  await expect(page.getByTestId('ia-de-novo')).toHaveCount(0);
});

test('almoxarifado: quem o administrador escolhe também autoriza pedidos', async ({ browser }) => {
  test.setTimeout(120_000);
  const nome = `Balde ${Date.now().toString(36)}`;
  const g = await (await browser.newContext()).newPage();
  await entrarComoGestora(g);
  await g.goto('/almoxarifado/novo');
  await g.locator('input[type=file]').first().setInputFiles(fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url)));
  await expect(g.getByTestId('aviso-ia')).toBeVisible();
  await g.getByLabel('Quantidade').fill('5');
  await g.getByLabel('Nome do item').fill(nome);
  await g.getByRole('button', { name: 'Salvar item' }).click();
  await expect(g.getByTestId('saldo-item')).toContainText('5 unidades');
  await g.goto('/almoxarifado/pedir');
  await g.getByLabel(`Quantidade de ${nome}`).fill('2');
  await g.getByLabel(/Para onde/).fill('Viveiro Teste');
  await g.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(g.getByTestId('situacao-pedido-almox')).toHaveText('Esperando aprovação');
  // quem pede não autoriza, nem o administrador
  await expect(g.getByTestId('outro-autoriza')).toBeVisible();
  await expect(g.getByRole('button', { name: /^Aprovar/ })).toHaveCount(0);
  const rota = new URL(g.url()).pathname;
  await expect.poll(async () => (await lerDoServidor('almox_pedido')).filter((p) => JSON.stringify(p.itens).includes(nome)).length, { timeout: 20_000 }).toBe(1);

  await g.goto('/almoxarifado/pessoas');
  const linha = g.getByTestId('pessoa-almox').filter({ hasText: 'viveirista@teste.local' });
  const autorizar = linha.getByRole('button', { name: /Autorizar pedido/ });
  await autorizar.click();
  await expect(autorizar).toHaveAttribute('aria-pressed', 'true');

  const v = await (await browser.newContext()).newPage();
  await entrarComoViveirista(v);
  await v.goto(rota);
  await expect(v.getByTestId('situacao-pedido-almox')).toHaveText('Esperando aprovação');
  await v.getByRole('button', { name: /^Aprovar/ }).click();
  await expect(v.getByTestId('situacao-pedido-almox')).toContainText('Aprovado');
  // autorizar não dá o estoque: não entrega nem cadastra
  await expect(v.getByRole('button', { name: /Entreg/ })).toHaveCount(0);

  await autorizar.click();
  await expect(autorizar).toHaveAttribute('aria-pressed', 'false');
});

test('almoxarifado: na lista, a foto conferida pela IA já vem escolhida; a não conferida espera a pessoa', async ({ page }) => {
  const px = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  await entrarComoGestora(page);
  await page.route('**/api/crads/almox/imagens?**', (r) => {
    const conferidas = r.request().url().includes('Enxada');
    return r.fulfill({ json: { conferidas, imagens: [{ url: px, original: '', credito: 'CC0' }] } });
  });
  await page.goto('/almoxarifado/lista');
  await page.getByTestId('texto-lista-almox').fill('Enxada\nAncinho');
  await page.getByRole('button', { name: 'Continuar' }).click();
  const linhas = page.getByTestId('linha-lista-almox');
  await expect(linhas.nth(0).getByRole('radio')).toHaveAttribute('aria-checked', 'true');
  await expect(linhas.nth(1).getByRole('radio')).toHaveAttribute('aria-checked', 'false');
  await expect(linhas.nth(1)).toContainText('Falta a foto');
  await linhas.nth(1).getByRole('radio').click();
  await expect(linhas.nth(1)).not.toContainText('Falta a foto');
  await cabeNoCelular(page);
});

test('almoxarifado: pedir a compra de item que não existe, com o link; o administrador ajusta e aprova; chega e vira item', async ({ browser }) => {
  test.setTimeout(120_000);
  const sufixo = Date.now().toString(36);
  const nome = `Colher de pedreiro ${sufixo}`;
  const v = await (await browser.newContext()).newPage();
  await entrarComoViveirista(v);
  await v.locator('.grade-blocos').getByRole('link', { name: /^Almoxarifado/ }).click();
  await v.getByRole('tab', { name: /Novos/ }).click();
  await v.getByRole('link', { name: 'Pedir compra' }).click();
  // link curto do Mercado Livre não traz o nome: o app pede o print e preenche o resto
  await v.getByLabel('Link do produto').fill('https://meli.la/2KHRLEH');
  await expect(v.getByTestId('link-sem-nome')).toContainText('Tire um print');
  await cabeNoCelular(v);
  await v.route('**/almox/identificar', (r) => {
    expect(r.request().postDataJSON().compra).toBe(true);
    return r.fulfill({ json: { ok: true, nome: 'Fita adesiva 45 mm', descricao: 'Caixa com 10 rolos', unidade: 'caixa', area: [100, 100, 600, 900] } });
  });
  await v.getByTestId('print-compra').locator('input[type=file]').last().setInputFiles(fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url)));
  await expect(v.getByLabel('Nome do item')).toHaveValue('Fita adesiva 45 mm');
  await expect(v.getByLabel('Detalhes')).toHaveValue('Caixa com 10 rolos');
  await expect(v.getByLabel('Unidade')).toHaveValue('caixa');
  await v.unroute('**/almox/identificar');
  await v.reload();
  // colar o link comprido já escreve o nome
  await v.getByLabel('Link do produto').fill(`https://produto.mercadolivre.com.br/MLB-3412345678-colher-de-pedreiro-${sufixo}-_JM`);
  await expect(v.getByLabel('Nome do item')).toHaveValue(nome);
  await v.getByLabel('Detalhes').fill('Nº 8, cabo de madeira');
  await v.getByLabel('Quantidade').fill('5');
  await v.locator('input[type=file]').first().setInputFiles(fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url)));
  await expect(v.getByAltText('Foto do produto')).toBeVisible();
  await cabeNoCelular(v);
  await v.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(v.getByTestId('situacao-compra')).toHaveText('Esperando aprovação');
  await expect(v.getByRole('link', { name: 'Ver na loja' })).toBeVisible();
  // quem pediu não edita nem aprova
  await expect(v.getByTestId('editar-compra')).toHaveCount(0);
  await expect(v.getByText('Tudo enviado')).toBeVisible();

  const g = await (await browser.newContext()).newPage();
  await entrarComoGestora(g);
  await g.locator('.grade-blocos').getByRole('link', { name: /^Almoxarifado/ }).click();
  await g.getByTestId('almox-compras-esperando').click();
  await cabeNoCelular(g);
  await g.getByTestId('linha-compra-nova').filter({ hasText: nome }).click();
  await g.getByTestId('editar-compra').getByLabel('Quantidade').fill('3');
  await g.getByRole('button', { name: 'Aprovar' }).click();
  await expect(g.getByTestId('situacao-compra')).toHaveText('Para comprar');
  await expect(g.getByTestId('qtd-compra')).toHaveText('3 unidades');
  await expect(g.getByText('Pediu 5 unidades')).toBeVisible();

  // está na lista de compras; "Comprei" cadastra o item com os dados do pedido
  await g.goto('/almoxarifado?aba=comprar');
  await expect(g.getByTestId('comprar-novos')).toContainText(nome);
  await cabeNoCelular(g);
  await g.getByRole('link', { name: `Comprei ${nome}` }).click();
  await expect(g.getByLabel('Nome do item')).toHaveValue(nome);
  await expect(g.getByLabel('Quantidade')).toHaveValue('3');
  await g.locator('input[type=file]').first().setInputFiles(fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url)));
  await expect(g.getByTestId('aviso-ia')).toBeVisible();
  await g.getByRole('button', { name: 'Salvar item' }).click();
  await expect(g.getByTestId('saldo-item')).toContainText('3 unidades');
  await expect(g.getByTestId('linha-tempo-item')).toContainText('pedida por');
  await g.goto('/almoxarifado?aba=comprar');
  await expect(g.getByRole('tab', { name: /Comprar/ })).toHaveAttribute('aria-selected', 'true');
  await expect(g.getByText(nome)).toHaveCount(0);
  await expect(g.getByText('Tudo enviado')).toBeVisible();

  await v.goto('/configuracoes');
  await v.getByRole('button', { name: 'Sincronizar agora' }).click();
  await v.goto('/almoxarifado?aba=novos');
  await expect(v.getByTestId('linha-compra-nova').filter({ hasText: nome })).toContainText('Chegou');
});

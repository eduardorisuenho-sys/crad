/**
 * Transferência entre viveiros, sem pedido: o viveiro envia e o material já
 * entra num lote novo do outro, ligado ao de origem e na mesma medida em que o
 * lote foi cadastrado (gramas, frutos…). Mudas: envio direto da ficha.
 */
import { expect, test } from '@playwright/test';
import { criarUsuario } from '../../servidor/test/servidor';
import { entrar, entrarComoViveirista, lerDoServidor, PB } from './apoio';

const V1 = 'vivteste0000001'; // "Viveiro Teste" (do viveirista@teste.local)
const V2 = 'vivtransf000002';
const admin = () => ({
  authorization: process.env.CRADS_PB_ADMIN!,
  'content-type': 'application/json',
});
const criar = async (col: string, dados: object) => {
  const r = await fetch(`${PB()}/api/collections/${col}/records`, {
    method: 'POST',
    headers: admin(),
    body: JSON.stringify(dados),
  });
  const j = (await r.json()) as { id: string };
  if (!r.ok) throw new Error(`${col}: ${JSON.stringify(j)}`);
  return j;
};
const apagar = (col: string, id: string) =>
  fetch(`${PB()}/api/collections/${col}/records/${id}`, {
    method: 'PATCH',
    headers: admin(),
    body: JSON.stringify({ excluido: true }),
  });
const criados: [string, string][] = [];
let especie = '';
test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  await criar('viveiro', {
    id: V2,
    sigla: 'TRF',
    nome: 'Viveiro Distante',
    ativo: true,
    telefone: '63999990000',
  });
  const s = { url: PB(), admin: process.env.CRADS_PB_ADMIN! } as Parameters<typeof criarUsuario>[0];
  const outro = await criarUsuario(s, 'viveirista2@teste.local', {
    name: 'Viveirista Distante',
  });
  criados.push([
    'usuario_viveiro',
    (
      await criar('usuario_viveiro', {
        usuario_id: outro.id,
        perfil: 'viveirista',
        viveiro_id: V2,
      })
    ).id,
  ]);
  const e = await criar('especie', {
    nome_cientifico: 'Transferia longinqua',
    familia: 'Testaceae',
    publicada: true,
  });
  especie = e.id;
  await criar('nome_popular', {
    especie_id: e.id,
    nome: 'Árvore-de-longe',
    nome_busca: 'arvore de longe',
  });
  const ls = await criar('lote_sementes', {
    codigo: 'LS-2026-T91',
    especie_id: e.id,
    origem: 'estoque_inicial',
    viveiro_id: V2,
    versao: 1,
    situacao: 'armazenado',
    material: 'semente',
    material_unidade: 'g',
  });
  const m = await criar('movimento_sementes', {
    lote_sementes_id: ls.id,
    tipo: 'entrada',
    quantidade_g: 2000,
    data: '2026-11-01',
    viveiro_id: V2,
    versao: 1,
  });
  const lm = await criar('lote_mudas', {
    codigo: 'LM-2026-T-91',
    origem: 'estoque_inicial',
    especie_id: e.id,
    fase_atual: 'pronta',
    situacao: 'ativo',
    viveiro_id: V2,
    versao: 1,
  });
  const mm = await criar('movimento_estoque_mudas', {
    lote_mudas_id: lm.id,
    tipo: 'entrada',
    quantidade: 50,
    data: '2026-11-01',
    viveiro_id: V2,
    versao: 1,
  });
  criados.push(['lote_sementes', ls.id], ['movimento_sementes', m.id], ['lote_mudas', lm.id], ['movimento_estoque_mudas', mm.id]);
  // aqui (viveiro do viveirista): coleta de frutos ainda sem pesar
  const ef = await criar('especie', { nome_cientifico: 'Transferia fructifera', familia: 'Testaceae', publicada: true });
  await criar('nome_popular', { especie_id: ef.id, nome: 'Árvore-de-frutos', nome_busca: 'arvore de frutos' });
  const lf = await criar('lote_sementes', { codigo: 'LS-2026-T92', especie_id: ef.id, origem: 'coleta', viveiro_id: V1, versao: 1, situacao: 'armazenado', observacao_origem: 'lote automático da coleta (frutos: 3 litros); pesar as sementes limpas e lançar como ajuste' });
  const mf = await criar('movimento_sementes', { lote_sementes_id: lf.id, tipo: 'entrada', quantidade_g: 0, data: '2026-11-01', viveiro_id: V1, versao: 1 });
  criados.push(['lote_sementes', lf.id], ['movimento_sementes', mf.id]);
  // aqui: frutos contados (40), ainda sem pesar — vão em frutos
  const lc = await criar('lote_sementes', { codigo: 'LS-2026-T93', especie_id: ef.id, origem: 'coleta', viveiro_id: V1, versao: 1, situacao: 'armazenado', material: 'fruto', material_unidade: 'frutos', material_qtd: 40 });
  const mc = await criar('movimento_sementes', { lote_sementes_id: lc.id, tipo: 'entrada', data: '2026-11-01', viveiro_id: V1, versao: 1 });
  criados.push(['lote_sementes', lc.id], ['movimento_sementes', mc.id]);
});

test.afterAll(async () => {
  for (const l of await lerDoServidor('lote_sementes')) if (l.especie_id === especie) await apagar('lote_sementes', String(l.id));
  for (const l of await lerDoServidor('lote_mudas')) if (l.especie_id === especie) await apagar('lote_mudas', String(l.id));
  for (const [col, id] of criados) await apagar(col, id);
  await fetch(`${PB()}/api/collections/viveiro/records/${V2}`, {
    method: 'PATCH',
    headers: admin(),
    body: JSON.stringify({ excluido: true, ativo: false }),
  });
});

test('sementes em gramas: o outro viveiro vê o estoque, envia sem pedido e já entra aqui', async ({ page, browser }) => {
  // aqui: compara com o outro viveiro (com o contato), e não há "Pedir"
  await entrarComoViveirista(page);
  await page.goto('/coleta');
  await expect(page.getByTestId('botao-transferencias-sementes')).toContainText('Transferir para outro viveiro');
  await page.getByTestId('botao-transferencias-sementes').click();
  // a tela de transferências mostra só o que sai daqui; os outros viveiros ficam em "Comparar viveiros"
  await expect(page.getByTestId('enviar-daqui')).toBeVisible();
  await expect(page.getByText('Sementes dos outros viveiros')).toHaveCount(0);
  await page.getByRole('link', { name: /Comparar viveiros/ }).click();
  const outro = page.getByTestId('banco-TRF');
  await expect(outro).toContainText(/\d+ lotes? (tem|têm) sementes e (aparece|aparecem) nas transferências./);
  await expect(outro.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /wa\.me\/5563999990000/);
  await expect(page.getByTestId('tabela-comparar')).toContainText('2 kg');
  await page.goBack();
  await expect(page.getByRole('link', { name: 'Pedir' })).toHaveCount(0);

  // o outro viveirista envia, em gramas (a medida do lote)
  const c2 = await browser.newContext();
  const p2 = await c2.newPage();
  await entrar(p2, 'viveirista2@teste.local', 'Olá, Viveirista');
  await p2.goto('/transferencias?tipo=sementes');
  await p2.getByTestId('enviar-daqui').locator('li', { hasText: 'LS-2026-T91' }).getByRole('link', { name: 'Enviar' }).click();
  const form = p2.getByTestId('nova-transferencia');
  await form.getByLabel('Para qual viveiro').selectOption({ label: 'Viveiro Teste' });
  await form.getByLabel('Quantos gramas').fill('600');
  await form.getByLabel('Quem leva (opcional)').fill('Motorista da SEMARH');
  await form.getByRole('button', { name: 'Registrar o envio' }).click();
  await expect(p2.getByTestId('situacao-transferencia')).toContainText('já está no outro viveiro');
  await expect(p2.getByTestId('resumo-transferencia')).toContainText('600 g de sementes');
  const idT = p2.url().split('/transferencias/')[1].split('?')[0];
  await c2.close();

  // já entrou aqui, sem confirmar
  await page.goto(`/transferencias/${idT}`);
  await page.getByRole('link', { name: /Abrir o lote novo/ }).click();
  await expect(page.getByTestId('saldo')).toContainText('600 g', { timeout: 20_000 });
  await expect(page.getByTestId('veio-de')).toContainText('LS-2026-T91');
  const t = (await lerDoServidor('transferencia')).find((x) => x.id === idT)!;
  expect(t).toMatchObject({ situacao: 'recebida', quantidade: 600, unidade: 'g', quantidade_g: 600, viveiro_destino_id: V1 });
});

test('frutos: vão em frutos, antes de pesar; o lote sem quantidade pede "Pesar primeiro"; comparar', async ({ page }) => {
  await entrarComoViveirista(page);
  await page.goto('/transferencias?tipo=sementes');
  const daqui = page.getByTestId('enviar-daqui');
  const semQtd = daqui.locator('li', { hasText: 'LS-2026-T92' });
  await expect(semQtd).toContainText('falta pesar ou contar as sementes (frutos: 3 litros)');
  await expect(semQtd.getByRole('link', { name: 'Pesar primeiro' })).toBeVisible();
  const frutos = daqui.locator('li', { hasText: 'LS-2026-T93' });
  await expect(frutos).toContainText('40 frutos (ainda sem pesar)');

  // comparar: aqui a espécie de longe não está; a de frutos aparece "a pesar"
  await page.getByRole('link', { name: /Comparar viveiros/ }).click();
  const tabela = page.getByTestId('tabela-comparar');
  await expect(tabela.locator('tr', { hasText: 'Árvore-de-frutos' })).toContainText('lotes a pesar');
  await page.goBack();

  await frutos.getByRole('link', { name: 'Enviar' }).click();
  const form = page.getByTestId('nova-transferencia');
  await expect(form).toContainText('No lote: 40 frutos (ainda sem pesar).');
  await form.getByLabel('Para qual viveiro').selectOption({ label: 'Viveiro Distante' });
  await form.getByLabel('Quantos frutos').fill('50');
  await form.getByRole('button', { name: 'Registrar o envio' }).click();
  await expect(form.getByRole('alert')).toHaveText('O lote tem 40 frutos.');
  await form.getByLabel('Quantos frutos').fill('15');
  await form.getByRole('button', { name: 'Registrar o envio' }).click();
  await expect(page.getByTestId('resumo-transferencia')).toContainText('15 frutos de Árvore-de-frutos');
  const idT = page.url().split('/transferencias/')[1].split('?')[0];
  const t = (await lerDoServidor('transferencia')).find((x) => x.id === idT)!;
  expect(t).toMatchObject({ quantidade: 15, unidade: 'frutos', material: 'fruto' });
  const novo = (await lerDoServidor('lote_sementes')).find((l) => l.id === t.lote_destino_id)!;
  expect(novo).toMatchObject({ viveiro_id: V2, material: 'fruto', material_unidade: 'frutos', material_qtd: 15 });
  await page.goto('/transferencias?tipo=sementes');
  await expect(page.getByTestId('enviar-daqui').locator('li', { hasText: 'LS-2026-T93' })).toContainText('25 frutos', { timeout: 20_000 });
  for (const l of await lerDoServidor('lote_sementes')) if (l.lote_origem_id === t.lote_origem_id) await apagar('lote_sementes', String(l.id));
});

test('mudas: o viveiro envia direto da ficha do lote e já entra no outro', async ({ page, browser }) => {
  await entrar(page, 'viveirista2@teste.local', 'Olá, Viveirista');
  const lm = (await lerDoServidor('lote_mudas')).find((l) => l.codigo === 'LM-2026-T-91')!;
  await page.goto(`/viveiro/lotes/${String(lm.id)}`);
  await page.getByRole('link', { name: /Enviar para outro viveiro/ }).click();
  const form = page.getByTestId('nova-transferencia');
  await form.getByLabel('Para qual viveiro').selectOption({ label: 'Viveiro Teste' });
  await form.getByLabel('Quantas mudas').fill('20');
  await form.getByRole('button', { name: 'Registrar o envio' }).click();
  await expect(page.getByTestId('situacao-transferencia')).toContainText('já está no outro viveiro');
  const idT = page.url().split('/transferencias/')[1].split('?')[0];

  const c1 = await browser.newContext();
  const p1 = await c1.newPage();
  await entrarComoViveirista(p1);
  await p1.goto(`/transferencias/${idT}`);
  await p1.getByRole('link', { name: /Abrir o lote novo/ }).click();
  await expect(p1.getByTestId('saldo-mudas')).toHaveText('20', { timeout: 20_000 });
  await c1.close();

  const t = (await lerDoServidor('transferencia')).find((x) => x.id === idT)!;
  const novo = (await lerDoServidor('lote_mudas')).find((l) => l.id === t.lote_destino_id)!;
  expect(novo.viveiro_id).toBe(V1);
  expect(novo.lote_origem_id).toBe(lm.id);
});

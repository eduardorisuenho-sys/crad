/**
 * Transferência entre viveiros: o viveirista de um viveiro vê o banco de
 * sementes do outro, pede; o outro envia e já nasce um lote novo no viveiro
 * de quem pediu, ligado ao de origem (sem confirmar). Mudas: envio direto.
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

test('sementes: um viveiro vê o banco do outro, pede, o outro envia e já entra num lote novo de quem pediu', async ({ page, browser }) => {
  await entrarComoViveirista(page);
  await page.goto('/coleta');
  await page.getByTestId('botao-transferencias-sementes').click();
  await expect(page).toHaveURL(/\/transferencias\?tipo=sementes/);

  // vê o que o outro viveiro tem, com o contato
  const outro = page.getByTestId('estoque-TRF');
  await expect(outro).toContainText('Viveiro Distante');
  await expect(outro).toContainText('Árvore-de-longe');
  await expect(outro).toContainText('2 kg');
  await expect(outro.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /wa\.me\/5563999990000/);

  // as sementes daqui aparecem todas, até a coleta de frutos que ainda falta pesar
  const daqui = page.getByTestId('enviar-daqui');
  const aPesar = daqui.locator('li', { hasText: 'LS-2026-T92' });
  await expect(aPesar).toContainText('falta pesar ou contar as sementes (frutos: 3 litros)');
  await expect(aPesar.getByRole('link', { name: 'Pesar primeiro' })).toBeVisible();

  // comparar: aqui a espécie não está; a de frutos aparece "a pesar"
  await page.getByRole('link', { name: /Comparar viveiros/ }).click();
  const tabela = page.getByTestId('tabela-comparar');
  await expect(tabela.locator('tr', { hasText: 'Árvore-de-longe' })).toContainText('falta');
  await expect(tabela.locator('tr', { hasText: 'Árvore-de-frutos' })).toContainText('lote a pesar');
  await expect(page.getByText('Sugestões')).toHaveCount(0);
  await page.goBack();

  await outro.locator('.item-lista, li', { hasText: 'LS-2026-T91' }).getByRole('link', { name: /Pedir/ }).click();
  const form = page.getByTestId('nova-transferencia');
  await form.getByLabel('Quanto vai').fill('0,6');
  await expect(form.getByLabel('Medida')).toHaveValue('kg');
  await form.getByLabel(/Mensagem para o outro viveiro/).fill('Para o banco daqui ter esta espécie.');
  await form.getByRole('button', { name: 'Fazer o pedido' }).click();
  await expect(page.getByTestId('situacao-transferencia')).toContainText(/Pedid/);
  const idT = page.url().split('/transferencias/')[1].split('?')[0];

  // o outro viveirista vê a pendência e registra o envio
  const c2 = await browser.newContext();
  const p2 = await c2.newPage();
  await entrar(p2, 'viveirista2@teste.local', 'Olá, Viveirista');
  await p2.goto('/transferencias?tipo=sementes');
  const aFazer = p2.getByTestId('transferencias-a-fazer');
  await expect(aFazer).toContainText('Árvore-de-longe', { timeout: 20_000 });
  await aFazer.getByRole('link').first().click();
  await expect(p2.getByTestId('resumo-transferencia')).toContainText('600 g');
  await expect(p2.getByTestId('resumo-transferencia')).toContainText('Para o banco daqui ter esta espécie.');
  const responder = p2.getByTestId('responder-pedido');
  await responder.getByLabel('Quem leva (opcional)').fill('Motorista da SEMARH');
  await responder.getByRole('button', { name: 'Registrar o envio' }).click();
  await expect(p2.getByTestId('situacao-transferencia')).toContainText('já está no outro viveiro');
  await c2.close();

  // saiu do lote de origem
  const movs = (await lerDoServidor('movimento_sementes')).filter((m) => m.tipo === 'transferencia');
  expect(movs.some((m) => m.quantidade_g === 600)).toBe(true);

  // e já entrou aqui, sem precisar confirmar
  await page.goto(`/transferencias/${idT}`);
  await expect(page.getByTestId('situacao-transferencia')).toContainText('já está no outro viveiro', { timeout: 20_000 });
  await expect(page.getByTestId('receber-transferencia')).toHaveCount(0);
  await page.getByRole('link', { name: /Abrir o lote novo/ }).click();
  await expect(page.getByTestId('saldo')).toContainText('600 g', {
    timeout: 20_000,
  });
  await expect(page.getByTestId('veio-de')).toContainText('LS-2026-T91');

  const t = (await lerDoServidor('transferencia')).find((x) => x.id === idT)!;
  expect(t.situacao).toBe('recebida');
  expect(t.recebida_g).toBe(600);
  const novo = (await lerDoServidor('lote_sementes')).find((l) => l.id === t.lote_destino_id)!;
  expect(novo.viveiro_id).toBe(V1);
  expect(novo.origem).toBe('transferencia');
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

  // o outro viveiro já tem o lote, sem confirmar nada
  const c1 = await browser.newContext();
  const p1 = await c1.newPage();
  await entrarComoViveirista(p1);
  await p1.goto(`/transferencias/${idT}`);
  await p1.getByRole('link', { name: /Abrir o lote novo/ }).click();
  await expect(p1.getByTestId('saldo-mudas')).toHaveText('20', {
    timeout: 20_000,
  });
  await c1.close();

  const t = (await lerDoServidor('transferencia')).find((x) => x.id === idT)!;
  const novo = (await lerDoServidor('lote_mudas')).find((l) => l.id === t.lote_destino_id)!;
  expect(novo.viveiro_id).toBe(V1);
  expect(novo.lote_origem_id).toBe(lm.id);
});

test('sementes sem pedido: na tela de transferências, escolhe o lote daqui, a medida (g) e envia', async ({ page }) => {
  await entrar(page, 'viveirista2@teste.local', 'Olá, Viveirista');
  await page.goto('/coleta');
  await expect(page.getByTestId('botao-transferencias-sementes')).toContainText('Transferir para outro viveiro');
  await page.getByTestId('botao-transferencias-sementes').click();
  const daqui = page.getByTestId('enviar-daqui');
  await expect(daqui).toContainText('1,4 kg', { timeout: 20_000 });
  await daqui.locator('li', { hasText: 'LS-2026-T91' }).getByRole('link', { name: 'Enviar' }).click();
  const form = page.getByTestId('nova-transferencia');
  await form.getByLabel('Para qual viveiro').selectOption({ label: 'Viveiro Teste' });
  await form.getByLabel('Medida').selectOption('g');
  await form.getByLabel('Quanto vai').fill('2000');
  await form.getByRole('button', { name: 'Registrar o envio' }).click();
  await expect(form.getByRole('alert')).toContainText('O lote tem');
  await form.getByLabel('Quanto vai').fill('250');
  await form.getByRole('button', { name: 'Registrar o envio' }).click();
  await expect(page.getByTestId('situacao-transferencia')).toContainText('já está no outro viveiro');
  await expect(page.getByTestId('resumo-transferencia')).toContainText('250 g');
  const idT = page.url().split('/transferencias/')[1].split('?')[0];
  const t = (await lerDoServidor('transferencia')).find((x) => x.id === idT)!;
  expect(t).toMatchObject({ situacao: 'recebida', quantidade_g: 250, viveiro_destino_id: V1 });
  expect(t.pedido_em ?? '').toBeFalsy();
});

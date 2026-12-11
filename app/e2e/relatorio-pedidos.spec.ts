import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { lerXlsx } from '../../dominio/src/index';
import { entrarComoGestora, PB } from './apoio';

const admin = () => ({ authorization: process.env.CRADS_PB_ADMIN!, 'content-type': 'application/json' });
const criar = async (col: string, dados: object) => (await (await fetch(`${PB()}/api/collections/${col}/records`, { method: 'POST', headers: admin(), body: JSON.stringify(dados) })).json()) as { id: string };
const V = 'vivteste0000001';
const criados: [string, string][] = [];
const guardar = async (col: string, dados: object) => {
  const r = await criar(col, { versao: 1, ...dados });
  criados.push([col, r.id]);
  return r;
};

test.beforeAll(async () => {
  const esp = async (nome: string) => {
    const e = await guardar('especie', { nome_cientifico: `Relatoria ${nome.toLowerCase()}`, familia: 'Testaceae' });
    await guardar('nome_popular', { especie_id: e.id, nome, nome_busca: nome.toLowerCase() });
    return e.id;
  };
  const a = await esp('Árvore-do-relatório');
  const b = await esp('Árvore-rara-do-relatório');
  const ana = await guardar('pessoa', { nome: 'Ana Relatório Souza', tipo: 'fisica', instituicao: 'particular' });
  const escola = await guardar('pessoa', { nome: 'Escola Relatório Girassol', tipo: 'juridica', instituicao: 'Escola Relatório Girassol' });
  const d1 = await guardar('doacao', { codigo: 'DO-2026-951', solicitante_pessoa_id: ana.id, viveiro_id: V, finalidade: 'Beira de rio ou nascente', local_plantio: 'Palmas · Sítio Relatório', area_ha: 2, canal: 'online', situacao: 'retirada', criado_no_aparelho_em: new Date().toISOString() });
  await guardar('doacao_item', { doacao_id: d1.id, especie_id: a, qtd_pedida: 30, qtd_aprovada: 30, qtd_entregue: 25, viveiro_id: V });
  await guardar('doacao_item', { doacao_id: d1.id, especie_id: b, qtd_pedida: 4, qtd_aprovada: 4, qtd_entregue: 4, viveiro_id: V });
  await guardar('retirada', { doacao_id: d1.id, data: new Date().toLocaleDateString('sv-SE'), recebedor_nome: 'Ana', viveiro_id: V });
  const d2 = await guardar('doacao', { codigo: 'DO-2026-952', solicitante_pessoa_id: escola.id, viveiro_id: V, finalidade: 'Escola ou quintal', local_plantio: 'Gurupi · Escola', canal: 'balcao', situacao: 'enviada', criado_no_aparelho_em: new Date().toISOString() });
  await guardar('doacao_item', { doacao_id: d2.id, especie_id: a, qtd_pedida: 12, viveiro_id: V });
});
// os outros testes contam os pedidos: estes saem no fim
test.afterAll(async () => {
  for (const [col, id] of criados.reverse()) await fetch(`${PB()}/api/collections/${col}/records/${id}`, { method: 'PATCH', headers: admin(), body: JSON.stringify({ excluido: true }) });
});

test('relatório dos pedidos: quem pediu, quantas, espécies e datas, com filtros, gráficos, tabelas, planilha e resumo rápido', async ({ page }) => {
  await entrarComoGestora(page);
  await expect(page.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 20_000 });
  await page.goto('/relatorios');
  // o painel também termina com um resumo rápido
  await expect(page.getByTestId('resumo-painel')).toContainText(/\d+ pedidos? de \d+/);
  await page.getByTestId('abrir-relatorio-pedidos').click();
  await expect(page.getByRole('heading', { name: 'Pedidos de mudas' })).toBeVisible();

  // busca pelas pessoas deste teste
  await page.getByTestId('filtros-pedidos').getByLabel('Buscar').fill('relatório');
  const tabela = page.getByTestId('tabela-pedidos');
  await expect(tabela.locator('tbody tr')).toHaveCount(2);
  const linhaAna = tabela.locator('tr', { hasText: 'DO-2026-951' });
  await expect(linhaAna).toContainText('Ana Relatório Souza');
  await expect(linhaAna).toContainText('Árvore-do-relatório 30; Árvore-rara-do-relatório 4');
  await expect(linhaAna).toContainText('Retirado');
  await expect(linhaAna).toContainText('falta registrar');
  await expect(linhaAna).toContainText(new Date().toLocaleDateString('pt-BR'));
  await expect(tabela.locator('tfoot')).toContainText('46');
  await expect(page.getByTestId('totais-pedidos')).toContainText('2 solicitantes');
  // a base de cálculo é o aprovado
  await expect(page.getByTestId('totais-pedidos').locator('li', { hasText: 'Mudas aprovadas' })).toContainText('34');
  await expect(page.getByTestId('totais-pedidos').locator('li', { hasText: 'Mudas entregues' })).toContainText('85,3% do aprovado');

  // gráficos e tabelas
  await expect(page.getByTestId('graficos-pedidos')).toContainText('Mudas por mês do pedido');
  await expect(page.getByTestId('graficos-pedidos').locator('figure', { hasText: 'Mudas entregues por espécie' })).toContainText('Árvore-do-relatório');
  await expect(page.getByTestId('tabela-especies').locator('tr', { hasText: 'Árvore-do-relatório' }).first()).toContainText('42');
  await expect(page.getByTestId('tabela-solicitantes')).toContainText('Escola Relatório Girassol');
  // linha Total no fim das tabelas: a soma de cada coluna
  const num = (t: string) => Number(t.replace(/\./g, '').replace(',', '.')) || 0;
  for (const id of ['tabela-especies', 'tabela-solicitantes', 'tabela-municipios']) {
    const t = page.getByTestId(id);
    await expect(t.locator('tfoot th')).toHaveText('Total');
    for (const col of [3, 4, 5]) {
      const soma = (await t.locator(`tbody tr td:nth-child(${col})`).allTextContents()).reduce((s, x) => s + num(x), 0);
      expect(num(await t.locator(`tfoot tr > :nth-child(${col})`).innerText()), `${id} coluna ${col}`).toBe(soma);
    }
  }

  if (process.env.CRADS_FOTO_RELATORIO) await page.screenshot({ path: process.env.CRADS_FOTO_RELATORIO, fullPage: true });
  // filtros: espécie, situação e onde pediu
  const filtros = page.getByTestId('filtros-pedidos');
  await filtros.getByText('Mais filtros').click();
  await filtros.getByLabel('Espécie', { exact: true }).selectOption({ label: 'Árvore-rara-do-relatório' });
  await expect(tabela.locator('tbody tr')).toHaveCount(1);
  await filtros.getByLabel('Espécie', { exact: true }).selectOption('');
  await filtros.getByLabel('Situação', { exact: true }).selectOption({ label: 'Aguardando análise' });
  await expect(tabela.locator('tbody tr')).toHaveCount(1);
  await expect(tabela).toContainText('DO-2026-952');
  await filtros.getByLabel('Situação', { exact: true }).selectOption('');
  await filtros.getByLabel('Onde pediu', { exact: true }).selectOption('balcao');
  await expect(tabela.locator('tbody tr')).toHaveCount(1);
  await expect(page.getByTestId('recorte-pedidos')).toHaveText('Este ano · Balcão · “relatório”');
  await filtros.getByLabel('Onde pediu', { exact: true }).selectOption('');

  // planilha com os filtros
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Planilha' }).click()]);
  const abas = lerXlsx(new Uint8Array(await readFile((await d.path())!)));
  const pedidos = abas.find((a) => a.nome === 'Pedidos')!.linhas;
  expect(pedidos.slice(1, -1).map((l) => l[0]).sort()).toEqual(['DO-2026-951', 'DO-2026-952']);
  expect(pedidos.at(-1)![0]).toBe('Total');
  expect(abas.find((a) => a.nome === 'Espécies de cada pedido')!.linhas).toHaveLength(5);
  // PDF também sai
  const [pdf] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'PDF', exact: true }).click()]);
  expect(pdf.suggestedFilename()).toMatch(/^crad-pedidos-\d{4}-\d{2}-\d{2}\.pdf$/);

  // resumo rápido no fim
  const resumo = page.getByTestId('resumo-pedidos');
  await expect(resumo).toContainText('2 pedidos de 2 solicitantes: 34 mudas aprovadas (de 46 pedidas) e 29 entregues (85,3% do aprovado)');
  await expect(resumo).toContainText('Espécie mais entregue: Árvore-do-relatório (25 mudas)');
  await expect(resumo).toContainText('Para fazer: 1 pedido aguardando análise');
  expect(await resumo.evaluate((s) => s.parentElement?.lastElementChild === s || s.nextElementSibling?.tagName === 'svg')).toBe(true);
});

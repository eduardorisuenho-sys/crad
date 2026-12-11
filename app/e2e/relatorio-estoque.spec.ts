import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { lerXlsx, somarMeses } from '../../dominio/src/index';
import { entrarComoGestora, PB } from './apoio';

const admin = () => ({ authorization: process.env.CRADS_PB_ADMIN!, 'content-type': 'application/json' });
const V = 'vivteste0000001';
const criados: [string, string][] = [];
const guardar = async (col: string, dados: object) => {
  const r = (await (await fetch(`${PB()}/api/collections/${col}/records`, { method: 'POST', headers: admin(), body: JSON.stringify({ versao: 1, ...dados }) })).json()) as { id: string };
  criados.push([col, r.id]);
  return r;
};
const hoje = new Date().toLocaleDateString('sv-SE');
const daquiA2Meses = somarMeses(hoje, 2);

test.beforeAll(async () => {
  const esp = await guardar('especie', { nome_cientifico: 'Estocaria contada', familia: 'Testaceae' });
  await guardar('nome_popular', { especie_id: esp.id, nome: 'Árvore-do-estoque-contado', nome_busca: 'arvore do estoque contado' });
  // 120 prontas (30 reservadas para um pedido aprovado) e 50 em formação, prontas daqui a 2 meses
  const pronto = await guardar('lote_mudas', { codigo: 'LM-2026-I-961', especie_id: esp.id, fase_atual: 'pronta', origem: 'estoque_inicial', situacao: 'ativo', canteiro: 'C9', viveiro_id: V });
  await guardar('movimento_estoque_mudas', { lote_mudas_id: pronto.id, tipo: 'entrada', quantidade: 120, data: '2026-03-01', viveiro_id: V });
  const formando = await guardar('lote_mudas', { codigo: 'LM-2026-I-962', especie_id: esp.id, fase_atual: 'crescimento', origem: 'estoque_inicial', situacao: 'ativo', pronta_em: daquiA2Meses, viveiro_id: V });
  await guardar('movimento_estoque_mudas', { lote_mudas_id: formando.id, tipo: 'entrada', quantidade: 50, data: '2026-03-01', viveiro_id: V });
  const pessoa = await guardar('pessoa', { nome: 'Quem Pediu Estoque', tipo: 'fisica' });
  const aprovado = await guardar('doacao', { codigo: 'DO-2026-961', solicitante_pessoa_id: pessoa.id, viveiro_id: V, situacao: 'aprovada' });
  const item = await guardar('doacao_item', { doacao_id: aprovado.id, especie_id: esp.id, qtd_pedida: 30, qtd_aprovada: 30, viveiro_id: V });
  await guardar('reserva', { doacao_item_id: item.id, lote_mudas_id: pronto.id, especie_id: esp.id, quantidade: 30, situacao: 'ativa', valida_ate: somarMeses(hoje, 1), viveiro_id: V });
  // pedidos aguardando análise: 140 mudas. Não entram na conta: a base é o aprovado.
  for (const [codigo, q] of [['DO-2026-962', 100], ['DO-2026-963', 40]] as const) {
    const d = await guardar('doacao', { codigo, solicitante_pessoa_id: pessoa.id, viveiro_id: V, situacao: 'enviada' });
    await guardar('doacao_item', { doacao_id: d.id, especie_id: esp.id, qtd_pedida: q, viveiro_id: V });
  }
});
test.afterAll(async () => {
  for (const [col, id] of criados.reverse()) await fetch(`${PB()}/api/collections/${col}/records/${id}`, { method: 'PATCH', headers: admin(), body: JSON.stringify({ excluido: true }) });
});

test('estoque e disponibilidade: prontas, reservadas, em formação, pedidas e o que dá para distribuir; PDF, planilha e resumo atual', async ({ page }) => {
  await entrarComoGestora(page);
  await expect(page.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 20_000 });
  await page.goto('/relatorios');
  await page.getByTestId('abrir-relatorio-estoque').click();
  await expect(page.getByRole('heading', { name: 'Estoque e disponibilidade' })).toBeVisible();
  await page.getByLabel('Buscar espécie').fill('estoque contado');

  const linha = page.getByTestId('tabela-estoque').locator('tbody tr');
  await expect(linha).toHaveCount(1);
  // espécie, lotes, no viveiro, prontas, aprovadas a retirar, pronto − aprovado, no catálogo, em formação, próxima pronta
  await expect(linha.locator('td')).toHaveText(['Árvore-do-estoque-contado Estocaria contada', '2', '170', '120', '30', '90', '90', '50', daquiA2Meses.split('-').reverse().join('/')]);
  const totais = page.getByTestId('totais-estoque');
  await expect(totais.locator('li', { hasText: 'No catálogo (livres para pedir)' }).locator('strong')).toHaveText('90');
  await expect(totais.locator('li', { hasText: 'Aprovadas a retirar' }).locator('strong')).toHaveText('30');
  await expect(totais.locator('li', { hasText: 'Aprovadas a retirar' })).toContainText('1 pedido aprovado · fora do catálogo');
  await expect(totais.locator('li', { hasText: 'Prontas para ir ao campo' })).toContainText('30 aprovadas + 90 no catálogo');
  await expect(totais.locator('li', { hasText: 'Aprovado × pronto' }).locator('strong')).toHaveText('25%');
  // os pedidos ainda em análise (140) não entram na conta
  await expect(totais).not.toContainText('140');
  await expect(page.getByTestId('graficos-estoque')).toContainText('Árvore-do-estoque-contado');
  await expect(page.getByTestId('proximos-prontos')).toContainText('LM-2026-I-962');
  // linhas Total no fim das tabelas e da lista
  await expect(page.getByTestId('tabela-lotes').locator('tfoot td')).toHaveText(['170', '30', '90', '']);
  await expect(page.getByTestId('tabela-lotes').locator('tfoot th')).toHaveText('Total (2 lotes)');
  await expect(page.getByTestId('total-proximos')).toHaveText('Total: 1 lote · 50 mudas');

  // resumo atual no fim
  const resumo = page.getByTestId('resumo-estoque');
  await expect(resumo).toContainText('No catálogo agora (livres para pedir): 90 mudas de 1 espécie.');
  await expect(resumo).toContainText('Aprovado × viveiro: 30 mudas aprovadas a retirar (1 pedido) para 120 prontas no viveiro: 25% do que está pronto já está aprovado. As aprovadas já saíram do catálogo.');
  await expect(resumo).toContainText('O viveiro tem mudas prontas para todo o aprovado, espécie por espécie.');

  // PDF e planilha
  const [pdf] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'PDF', exact: true }).click()]);
  expect(pdf.suggestedFilename()).toBe(`crad-estoque-${hoje}.pdf`);
  expect((await readFile((await pdf.path())!)).subarray(0, 5).toString()).toBe('%PDF-');
  const [xlsx] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Planilha' }).click()]);
  const abas = lerXlsx(new Uint8Array(await readFile((await xlsx.path())!)));
  expect(abas.map((a) => a.nome)).toEqual(['Resumo', 'Por espécie', 'Por viveiro', 'Lotes', 'Próximos a ficar prontos']);
  expect(abas[1].linhas[1].slice(0, 9)).toEqual(['Árvore-do-estoque-contado', 'Estocaria contada', 2, 170, 120, 30, 1, 90, 90]);
});

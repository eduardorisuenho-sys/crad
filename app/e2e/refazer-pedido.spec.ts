/**
 * Cancelar pedido aprovado e "Pedir em outro viveiro": o viveiro antigo sai
 * da lista, as mudas se escolhem de novo no viveiro novo (o resto vem
 * preenchido) e, ao enviar, o antigo é
 * cancelado e as mudas reservadas para ele voltam ao catálogo.
 */
import { expect, test } from '@playwright/test';
import { dispensarComprovacaoDoSolicitante, entrarComoSolicitante, lerDoServidor, noCatalogo, PB } from './apoio';

const V1 = 'vivteste0000001'; // "Viveiro Teste"
const V3 = 'vivrefaz0000003';
const NOME = 'Árvore-de-troca';
const admin = () => ({ authorization: process.env.CRADS_PB_ADMIN!, 'content-type': 'application/json' });
const criados: [string, string][] = [];
async function criar(col: string, dados: object) {
  const r = await fetch(`${PB()}/api/collections/${col}/records`, { method: 'POST', headers: admin(), body: JSON.stringify(dados) });
  const j = (await r.json()) as { id: string };
  if (!r.ok) throw new Error(`${col}: ${JSON.stringify(j)}`);
  criados.push([col, j.id]);
  return j;
}
const apagar = (col: string, id: string, extra: object = {}) => fetch(`${PB()}/api/collections/${col}/records/${id}`, { method: 'PATCH', headers: admin(), body: JSON.stringify({ excluido: true, ...extra }) });

let desfazer: () => Promise<void> = async () => {};
let pedidoId = '';
const hoje = new Date().toISOString().slice(0, 10);
const depois = new Date(Date.now() + 20 * 86400_000).toISOString().slice(0, 10);

test.beforeAll(async () => {
  desfazer = await dispensarComprovacaoDoSolicitante();
  const viv = await fetch(`${PB()}/api/collections/viveiro/records`, { method: 'POST', headers: admin(), body: JSON.stringify({ id: V3, sigla: 'ARG', nome: 'Viveiro Araguaia', ativo: true }) });
  if (!viv.ok) throw new Error(await viv.text());
  const e = await criar('especie', { nome_cientifico: 'Permutaria testensis', familia: 'Testaceae', publicada: true });
  await criar('nome_popular', { especie_id: e.id, nome: NOME, nome_busca: 'arvore de troca' });
  const lotes: Record<string, string> = {};
  for (const [v, qtd, cod] of [[V1, 30, 'LM-2026-R-81'], [V3, 40, 'LM-2026-R-82']] as const) {
    const lm = await criar('lote_mudas', { codigo: cod, origem: 'estoque_inicial', especie_id: e.id, fase_atual: 'pronta', situacao: 'ativo', viveiro_id: v, versao: 1 });
    await criar('movimento_estoque_mudas', { lote_mudas_id: lm.id, tipo: 'entrada', quantidade: qtd, data: hoje, viveiro_id: v, versao: 1 });
    lotes[v] = lm.id;
  }
  // pedido do solicitante em "Viveiro Teste", já aprovado, com 10 mudas reservadas
  const [usuario] = (await lerDoServidor('users')).filter((u) => u.email === 'solicitante@teste.local');
  const p = await criar('pessoa', { nome: 'Solicitante Teste', tipo: 'fisica', instituicao: 'particular', usuario_id: usuario.id, versao: 1 });
  const d = await criar('doacao', {
    codigo: 'DO-2026-R81',
    viveiro_id: V1,
    solicitante_pessoa_id: p.id,
    solicitante_usuario_id: usuario.id,
    instituicao: 'particular',
    finalidade: 'Margem de rio ou córrego',
    local_plantio: 'Palmas · Sítio Teste',
    area_ha: 1,
    canal: 'online',
    situacao: 'aprovada',
    retirar_ate: depois,
    termo_aceito_em: new Date().toISOString(),
    termo_texto: 'Termo aceito',
    versao: 1,
  });
  pedidoId = d.id;
  const it = await criar('doacao_item', { doacao_id: d.id, especie_id: e.id, qtd_pedida: 10, qtd_aprovada: 10, viveiro_id: V1, solicitante_usuario_id: usuario.id, versao: 1 });
  await criar('reserva', { doacao_item_id: it.id, lote_mudas_id: lotes[V1], quantidade: 10, valida_ate: depois, situacao: 'ativa', viveiro_id: V1, versao: 1 });
});

test.afterAll(async () => {
  for (const d of await lerDoServidor('doacao')) if (String(d.local_plantio ?? '').includes('Sítio Teste') && d.id !== pedidoId) await apagar('doacao', String(d.id));
  for (const [col, id] of criados.reverse()) await apagar(col, id);
  await apagar('viveiro', V3, { ativo: false });
  await desfazer();
});

test('pedido aprovado: "Pedir em outro viveiro" refaz o pedido (as mudas se escolhem de novo, no viveiro novo); o antigo é cancelado e as reservas voltam ao catálogo', async ({ page }) => {
  expect(await noCatalogo(NOME)).toBe(60); // 30 − 10 reservadas + 40
  await entrarComoSolicitante(page);
  await expect(page.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 15_000 });
  await page.goto(`/doacao/${pedidoId}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pedido DO-2026-R81');
  await expect(page.getByRole('button', { name: 'Cancelar pedido' })).toBeVisible();
  await page.getByTestId('pedir-outro-viveiro').click();

  await page.getByTestId('aviso-app').getByRole('button', { name: 'Vou plantar em APP' }).click();
  // o viveiro antigo sai da lista: sobra o outro, e vai direto para as mudas dele, sem a seleção antiga
  await expect(page.getByTestId('aviso-refazer')).toContainText('Pedido novo no lugar do DO-2026-R81 (Viveiro Teste)');
  await expect(page.getByLabel(`Quantidade de ${NOME}`)).toHaveValue('');
  await page.getByLabel(`Quantidade de ${NOME}`).fill('10');
  await page.getByRole('button', { name: 'Continuar (10 mudas)' }).click();
  await expect(page.getByLabel('Município')).toHaveValue('Palmas');
  await expect(page.getByLabel('Endereço ou como chegar')).toHaveValue('Sítio Teste');
  await expect(page.getByRole('button', { name: 'Margem de rio ou córrego' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByLabel('Nome completo')).toHaveValue('Solicitante Teste');
  await page.getByLabel('CPF').fill('529.982.247-25');
  await page.getByLabel('Telefone').fill('63 90000-0003');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByTestId('termo').getByLabel('Li e aceito o termo de compromisso e declaração').check();
  await page.getByRole('button', { name: 'Enviar pedido' }).click();
  await expect(page.getByText('Pedido registrado')).toBeVisible();
  await expect(page.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 15_000 });

  // o novo é de "Viveiro Araguaia"; o antigo foi cancelado, com o motivo, e as 10 mudas voltaram
  const novo = (await lerDoServidor('doacao')).find((d) => d.viveiro_id === V3 && String(d.local_plantio).includes('Sítio Teste'));
  expect(novo?.situacao).toBe('enviada');
  await expect.poll(async () => (await lerDoServidor('doacao')).find((d) => d.id === pedidoId)?.situacao, { timeout: 20_000 }).toBe('cancelada');
  expect((await lerDoServidor('doacao')).find((d) => d.id === pedidoId)?.cancelado_motivo).toBe('Pedido refeito em outro viveiro: Viveiro Araguaia');
  await expect.poll(() => noCatalogo(NOME), { timeout: 20_000 }).toBe(70);
  await page.goto(`/doacao/${pedidoId}`);
  await expect(page.getByTestId('motivo-cancelamento')).toContainText('Pedido refeito em outro viveiro');
  await expect(page.getByRole('button', { name: 'Cancelar pedido' })).toHaveCount(0);

  // cancelar com o motivo (o pedido novo, ainda em análise)
  await page.goto(`/doacao/${novo!.id}`);
  await page.getByRole('button', { name: 'Cancelar pedido' }).click();
  const cancelar = page.getByTestId('cancelar-pedido');
  await cancelar.getByRole('button', { name: 'Cancelar o pedido' }).click();
  await expect(cancelar.getByText('Escolha o motivo.')).toBeVisible();
  await cancelar.getByRole('button', { name: 'Não preciso mais das mudas' }).click();
  await cancelar.getByRole('button', { name: 'Cancelar o pedido' }).click();
  await expect(page.getByTestId('motivo-cancelamento')).toContainText('Não preciso mais das mudas');
  await expect.poll(async () => (await lerDoServidor('doacao')).find((d) => d.id === novo!.id)?.situacao, { timeout: 20_000 }).toBe('cancelada');
});

import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { dispensarComprovacaoDoSolicitante, abrirModulo, entrarComoGestora, entrarComoSolicitante, entrarComoViveirista, lerDoServidor, noCatalogo, PB } from './apoio';

// o solicitante já tem retiradas sem plantio comprovado; aqui o assunto é o pedido
let desfazer: () => Promise<void> = async () => {};
test.beforeAll(async () => void (desfazer = await dispensarComprovacaoDoSolicitante()));
test.afterAll(() => desfazer());

const ESPECIE = 'Árvore-da-doação';
const LOGO = process.env.CRADS_LOGO_OFICIO ?? fileURLToPath(new URL('./fixtures/foto.jpg', import.meta.url));
const textoPdf = (arquivo: string) => execFileSync('pdftotext', ['-layout', arquivo, '-'], { encoding: 'utf8' }).replace(/\s+/g, ' ');

test('pedido do solicitante, Plantando Água, aprovação com reserva e retirada sem internet com assinatura e termo', async ({ browser }) => {
  // ---- 1. solicitante pede mudas
  const cs = await browser.newContext({ acceptDownloads: true });
  const s = await cs.newPage();
  await entrarComoSolicitante(s);
  await abrirModulo(s, 'Mudas');
  await s.getByRole('link', { name: 'Pedir mudas' }).click();
  // primeiro o aviso: as mudas são para plantar em APP (beira de rio, nascente…)
  const aviso = s.getByTestId('aviso-app');
  await expect(aviso).toContainText('As mudas do CRAD são para plantar em Área de Preservação Permanente (APP)');
  await expect(aviso.getByRole('img', { name: /beira do rio/ })).toBeVisible();
  if (process.env.CRADS_FOTO_AVISO) await s.screenshot({ path: process.env.CRADS_FOTO_AVISO, fullPage: true });
  await aviso.getByRole('button', { name: 'Vou plantar em APP' }).click();
  // um viveiro só no catálogo: vai direto para as mudas
  await s.getByLabel(`Quantidade de ${ESPECIE}`).fill('200');
  await s.getByRole('button', { name: /Continuar/ }).click();
  await expect(s.getByText(`Há 100 mudas de ${ESPECIE} disponíveis.`)).toBeVisible();
  await s.getByLabel(`Quantidade de ${ESPECIE}`).fill('30');
  await s.getByRole('button', { name: 'Continuar (30 mudas)' }).click();
  // só Área de Preservação Permanente; sem escolher, não passa; pode marcar mais de uma
  await s.getByLabel('Município').fill('Palmas');
  await s.getByLabel('Endereço ou como chegar').fill('Sítio Boa Vista');
  await s.getByLabel('Área aproximada (hectares)').fill('0,5');
  await s.getByRole('button', { name: 'Continuar' }).click();
  await expect(s.getByTestId('faltas')).toContainText('Escolha em qual Área de Preservação Permanente vai plantar (beira de rio, nascente…).');
  await expect(s.getByTestId('finalidade').getByRole('button')).toHaveText(['Margem de rio ou córrego', "Nascente ou olho d'água", 'Lago ou represa', 'Vereda']);
  await s.getByRole('button', { name: 'Margem de rio ou córrego' }).click();
  await s.getByRole('button', { name: "Nascente ou olho d'água" }).click();
  await s.getByLabel('Município').fill('Palmas');
  await s.getByLabel('Endereço ou como chegar').fill('Sítio Boa Vista');
  await s.getByLabel('Área aproximada (hectares)').fill('0,5');
  await s.getByRole('button', { name: 'Continuar' }).click();
  await s.getByLabel(/Instituição/).fill('particular');
  await s.getByLabel('CPF').fill('529.982.247-25');
  await s.getByLabel('Telefone').fill('63 90000-0003');
  // pelo app, o e-mail é o da conta (o aviso da retirada e o termo de entrega vão para ele)
  await expect(s.getByTestId('email-da-conta')).toContainText('solicitante@teste.local');
  await expect(s.getByText(/Ofício/)).toHaveCount(0); // não precisa anexar ofício
  // todos os campos são obrigatórios: CPF errado não passa
  await s.getByLabel('CPF').fill('111.111.111-11');
  await s.getByRole('button', { name: 'Continuar' }).click();
  await expect(s.getByTestId('faltas')).toContainText('CPF incompleto ou com número errado.');
  await s.getByLabel('CPF').fill('529.982.247-25');
  await s.getByRole('button', { name: 'Continuar' }).click();
  // termo de compromisso: sem aceitar, não envia; o texto vem preenchido com o pedido
  const termo = s.getByTestId('termo');
  await expect(s.getByRole('button', { name: 'Enviar pedido' })).toBeDisabled();
  await termo.getByRole('button', { name: 'Ler o termo' }).click();
  const texto = termo.getByTestId('texto-termo');
  await expect(texto).toContainText('TERMO DE COMPROMISSO E DECLARAÇÃO');
  await expect(texto).toContainText('Eu, Solicitante Teste, declaro');
  await expect(texto).toContainText(`(${ESPECIE}: 30; total 30 mudas)`);
  await expect(texto).toContainText('NATURATINS');
  await expect(texto).toContainText("Declaro que o plantio será em Área de Preservação Permanente (margem de curso d'água e/ou entorno de nascente), conforme a Lei nº 12.651/2012.");
  // ofício: número e logo da instituição (opcionais)
  const camposOficio = s.getByTestId('oficio-campos');
  await camposOficio.getByLabel('Número do ofício (opcional)').fill('045/2026');
  await camposOficio.getByRole('button', { name: 'Anexar a logo' }).locator('input').setInputFiles(LOGO);
  await expect(camposOficio.getByTestId('logo-oficio').getByRole('img', { name: 'Logo da instituição' })).toBeVisible();
  if (process.env.CRADS_FOTO_TERMO) await s.screenshot({ path: process.env.CRADS_FOTO_TERMO, fullPage: true });
  // antes de enviar: quem pede sabe que deve esperar o contato do viveiro
  await expect(s.getByTestId('aviso-esperar-contato')).toContainText('Agora espere o contato do viveiro');
  await expect(s.getByTestId('aviso-esperar-contato')).toContainText('Não vá ao viveiro antes desse contato.');
  await termo.getByLabel('Li e aceito o termo de compromisso e declaração').check();
  await s.getByRole('button', { name: 'Enviar pedido' }).dblclick(); // toque duplo não pede duas vezes
  await expect(s.getByText('Pedido registrado')).toBeVisible();
  await expect(s.getByTestId('aviso-esperar-contato')).toContainText('Depois de enviar o pedido, o viveirista vai entrar em contato com você');
  // em destaque: enviar o ofício à SEMARH com a solicitação em anexo
  const oficio = s.getByTestId('aviso-oficio');
  await expect(oficio).toContainText('Próximo passo: envie o ofício à SEMARH');
  await expect(oficio.getByRole('link', { name: 'protocolo@semarh.to.gov.br' })).toHaveAttribute('href', /^mailto:protocolo@semarh\.to\.gov\.br\?subject=Solicita/);
  // o próprio app gera o ofício em PDF, preenchido com o pedido
  const pdfSolicitacao = s.waitForEvent('download');
  await s.getByRole('button', { name: 'Baixar o ofício em PDF' }).click();
  const baixado = await pdfSolicitacao;
  expect(baixado.suggestedFilename()).toMatch(/^oficio-DO-.*\.pdf$/);
  const oficioTexto = textoPdf((await baixado.path())!);
  if (process.env.CRADS_PDF_OFICIO) await baixado.saveAs(process.env.CRADS_PDF_OFICIO);
  expect(oficioTexto).toContain('Ofício nº 045/2026');
  expect(oficioTexto).toMatch(/Palmas – TO, \d{1,2} de [a-zç]+ de \d{4}\./);
  expect(oficioTexto).toContain('MARCELLO DE LIMA LELIS');
  expect(oficioTexto).toContain('Senhor Secretário,');
  expect(oficioTexto).toContain('30 (trinta) mudas nativas');
  expect(oficioTexto).toContain('margem de rio ou córrego');
  expect(oficioTexto).toMatch(new RegExp(`${ESPECIE}.*30 Total 30`));
  expect(oficioTexto).toContain('Lei nº 12.651/2012');
  expect(oficioTexto).toContain('Solicitante Teste');
  await expect(s.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 15_000 });
  const codigo = (await s.getByRole('heading', { level: 1 }).innerText()).replace('Pedido ', '').trim();
  // o termo aceito fica no pedido e no servidor
  await expect(s.getByTestId('termo-aceito')).toContainText('Termo de compromisso aceito em');
  await expect.poll(async () => String((await lerDoServidor('doacao')).find((d) => d.codigo === codigo)?.termo_texto ?? ''), { timeout: 20_000 }).toContain(`${ESPECIE}: 30`);
  // o número e a logo do ofício ficam no pedido
  const noServidor = (await lerDoServidor('doacao')).find((d) => d.codigo === codigo);
  expect((await lerDoServidor('doacao')).filter((d) => String(d.termo_texto ?? '').includes(`${ESPECIE}: 30`))).toHaveLength(1);
  expect(noServidor?.oficio_numero).toBe('045/2026');
  expect(String((noServidor?.oficio_logo as { imagem?: string } | null)?.imagem ?? '')).toMatch(/^data:image\/(png|jpeg);base64,/);
  expect(codigo).toMatch(/^DO-\d{4}-\d{3}$/);
  // enquanto aguarda análise, o aviso continua na ficha do pedido
  await s.goto(s.url().split('?')[0]);
  await expect(s.getByTestId('aviso-oficio')).toBeVisible();
  await cs.close();

  // ---- 2. gestora marca no Plantando Água e aprova em parte (com internet)
  const cg = await browser.newContext({ acceptDownloads: true });
  const g = await cg.newPage();
  await entrarComoGestora(g);
  await expect(g.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 15_000 });
  // Ajustes: o administrador muda o secretário da SEMARH (destinatário do ofício)
  await g.getByRole('link', { name: 'Ajustes' }).click();
  const secretario = g.getByTestId('editar-secretario');
  await secretario.locator('summary').click();
  await expect(secretario.getByLabel('Nome do secretário')).toHaveValue('Marcello de Lima Lelis');
  await secretario.getByLabel('Nome do secretário').fill('Ana Exemplo Souza');
  await secretario.getByLabel('Cargo').fill('Secretária do Meio Ambiente e Recursos Hídricos do Tocantins – SEMARH');
  await secretario.getByRole('button', { name: 'Salvar secretário' }).click();
  await expect(secretario.getByText('Salvo. Os ofícios baixados a partir de agora saem com este nome.')).toBeVisible();
  // tela inicial: número vermelho de pendências no botão "Doação de mudas"
  await g.goto('/');
  await expect(g.getByTestId('pendencias-doacao')).toHaveText(/^\d+\+?$/);
  const antes = Number(await g.getByTestId('pendencias-doacao').innerText());
  // leitor de tela ouve o número no nome do botão; o total vai no título (e no ícone do app, onde houver)
  await expect(g.locator('.grade-blocos').getByRole('link', { name: /^Mudas, \d+ pendências?$/ })).toBeVisible();
  await expect(g).toHaveTitle(/^\(\d+\+?\) CRAD$/);
  if (process.env.CRADS_FOTO_PENDENCIAS) await g.locator('.grade-blocos').screenshot({ path: process.env.CRADS_FOTO_PENDENCIAS });
  await g.goto('/doacao');
  // na lista, o pedido que espera a gestora vem marcado
  await expect(g.locator('.item-lista', { hasText: codigo }).getByTestId('precisa-de-voce')).toBeVisible();
  await g.locator('.item-lista', { hasText: codigo }).click();
  // abriu a pendência: ela sai do número vermelho (se era a única, o número some)
  await expect(g.getByTestId('plantando-agua')).toBeVisible();
  await g.goto('/');
  await expect.poll(async () => ((await g.getByTestId('pendencias-doacao').count()) ? Number(await g.getByTestId('pendencias-doacao').innerText()) : 0)).toBe(antes - 1);
  await g.goBack();
  await g.getByTestId('plantando-agua').click();
  await expect(g.getByTestId('plantando-agua')).toHaveAttribute('aria-pressed', 'true');
  await g.getByRole('button', { name: 'Analisar pedido' }).click();
  // compara o viveiro com o que está sendo aprovado
  const analise = g.getByTestId('analise-especie').filter({ hasText: ESPECIE });
  await expect(analise).toContainText(/No viveiro: [\d.]+ prontas · [\d.]+ já aprovadas para outros pedidos · [\d.]+ livres/);
  await g.getByLabel(`Aprovar de ${ESPECIE}`).fill('25');
  await expect(analise.getByTestId('analise-comparacao')).toContainText(/Aprovando 25: ficam [\d.]+ livres no viveiro\./);
  await g.getByRole('button', { name: 'Aprovar e reservar' }).dblclick();
  await expect(g.getByText('Pedido aprovado e mudas reservadas.')).toBeVisible();
  // a mensagem de sucesso toca o toque de boa notícia
  await expect.poll(() => g.evaluate(() => document.documentElement.dataset.ultimoToque)).toBe('bom');
  await expect(g.getByTestId('resumo-pedido')).toContainText('aprovado em parte');
  // aprovado: o aviso do ofício sai da ficha
  await expect(g.getByTestId('aviso-oficio')).toHaveCount(0);
  // o ofício continua na ficha, agora para a secretária nova
  const oficioGestora = g.waitForEvent('download');
  await g.getByRole('button', { name: 'Ofício de solicitação (PDF)' }).click();
  const textoGestora = textoPdf((await (await oficioGestora).path())!);
  expect(textoGestora).toContain('ANA EXEMPLO SOUZA');
  expect(textoGestora).toContain('Ilma. Senhora');
  expect(textoGestora).toContain('Senhora Secretária,');
  expect(textoGestora).toContain('Ofício nº 045/2026');
  // volta ao original
  await g.goto('/');
  await g.getByRole('link', { name: 'Ajustes' }).click();
  await g.getByTestId('editar-secretario').locator('summary').click();
  await g.getByTestId('editar-secretario').getByRole('button', { name: 'Voltar ao nome original' }).click();
  await expect(g.getByTestId('editar-secretario').getByLabel('Nome do secretário')).toHaveValue('Marcello de Lima Lelis');
  expect(await noCatalogo(ESPECIE)).toBe(75);
  await cg.close();

  // ---- 3. viveirista registra a retirada sem internet
  const cv = await browser.newContext({ acceptDownloads: true });
  const v = await cv.newPage();
  await entrarComoViveirista(v);
  await expect(v.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 15_000 });
  await cv.setOffline(true);
  await v.goto('/doacao');
  await v.getByRole('button', { name: 'Aguardando retirada' }).click();
  await v.locator('.item-lista', { hasText: codigo }).click();
  await expect(v.getByTestId('plantando-agua')).toHaveAttribute('aria-pressed', 'true');
  await v.getByRole('link', { name: 'As mudas saíram (dar baixa)' }).click();
  await v.getByLabel(`Entregues de ${ESPECIE}`).fill('30');
  await v.getByLabel('Nome').fill('Recebedor Teste');
  // assina com o "dedo"
  const tela = v.getByLabel('Área para assinar');
  const caixa = (await tela.boundingBox())!;
  const toque = (tipo: string, x: number, y: number) =>
    tela.dispatchEvent(tipo, { pointerId: 1, pointerType: 'touch', isPrimary: true, bubbles: true, clientX: caixa.x + x, clientY: caixa.y + y });
  await toque('pointerdown', 20, 100);
  for (const [x, y] of [[60, 70], [120, 40], [170, 90], [220, 120]]) await toque('pointermove', x, y);
  await toque('pointerup', 220, 120);
  await expect(v.getByText('Assinado')).toBeVisible();
  await v.getByRole('button', { name: 'Confirmar: as mudas saíram do viveiro' }).click();
  await expect(v.getByText(/aprovadas 25 mudas.*não dá para entregar 30/)).toBeVisible();
  await v.getByLabel(`Entregues de ${ESPECIE}`).fill('20');
  const download = v.waitForEvent('download');
  await v.getByRole('button', { name: 'Confirmar: as mudas saíram do viveiro' }).dblclick();
  expect((await download).suggestedFilename()).toBe(`termo-${codigo}.pdf`);
  if (process.env.CRADS_SALVAR_TERMO) await (await download).saveAs(process.env.CRADS_SALVAR_TERMO);
  await expect(v.getByTestId('resumo-pedido')).toContainText('retirado');
  await expect(v.getByTestId('itens-pedido')).toContainText('20');

  await cv.setOffline(false);
  await expect(v.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 20_000 });
  const [doacao] = (await lerDoServidor('doacao')).filter((d) => d.codigo === codigo);
  expect(doacao.situacao).toBe('retirada');
  const saidas = (await lerDoServidor('movimento_estoque_mudas')).filter((m) => m.referencia === codigo);
  expect(saidas).toEqual([expect.objectContaining({ tipo: 'saida_doacao', quantidade: 20 })]);
  const [ret] = (await lerDoServidor('retirada')).filter((r) => r.doacao_id === doacao.id);
  expect(ret).toMatchObject({ recebedor_nome: 'Recebedor Teste' });
  expect(String(ret.assinatura)).toMatch(/\.png$/);
  expect(String(ret.termo_pdf)).toMatch(/\.pdf$/);
  const hist = (await lerDoServidor('doacao_programa_historico')).filter((h) => h.doacao_id === doacao.id);
  expect(hist).toEqual([expect.objectContaining({ acao: 'marcou', usuario_nome: 'Gestora Teste' })]);
  // 100 − 20 entregues; as 5 reservadas e não levadas voltam ao catálogo
  expect(await noCatalogo(ESPECIE)).toBe(80);
  await cv.close();
});

test('o administrador muda o texto do termo e os próximos pedidos usam o novo', async ({ browser }) => {
  const cg = await browser.newContext();
  const g = await cg.newPage();
  await entrarComoGestora(g);
  await g.goto('/configuracoes');
  const editar = g.getByTestId('editar-termo');
  await editar.getByText('Termo de compromisso dos pedidos').click();
  await expect(editar.getByLabel('Texto do termo')).toHaveValue(/^TERMO DE COMPROMISSO E DECLARAÇÃO/);
  await editar.getByLabel('Texto do termo').fill('TERMO DO CRAD\n\nEu, [NOME], vou plantar [ESPÉCIES E QUANTITATIVO].');
  await editar.getByRole('button', { name: 'Salvar termo' }).click();
  await expect(editar).toContainText('Termo salvo');
  await expect(g.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 20_000 });
  await expect.poll(async () => String((await lerDoServidor('parametro')).find((p) => p.chave === 'termo_compromisso')?.valor ?? ''), { timeout: 20_000 }).toMatch(/^TERMO DO CRAD/);

  // quem pede vê o termo novo, já preenchido
  const cs = await browser.newContext();
  const s = await cs.newPage();
  await entrarComoSolicitante(s);
  await s.goto('/doacao/novo');
  // primeiro o aviso: as mudas são para plantar em APP
  await s.getByTestId('aviso-app').getByRole('button').click();
  await s.getByLabel(`Quantidade de ${ESPECIE}`).fill('2');
  await s.getByRole('button', { name: /Continuar/ }).click();
  await s.getByRole('button', { name: "Nascente ou olho d'água" }).click();
  await s.getByLabel('Município').fill('Palmas');
  await s.getByLabel('Endereço ou como chegar').fill('Sítio Boa Vista');
  await s.getByLabel('Área aproximada (hectares)').fill('0,5');
  await s.getByRole('button', { name: 'Continuar' }).click();
  await s.getByLabel(/Instituição/).fill('particular');
  await s.getByLabel('CPF').fill('529.982.247-25');
  await s.getByLabel('Telefone').fill('63 90000-0003');
  await s.getByRole('button', { name: 'Continuar' }).click();
  await s.getByTestId('termo').getByRole('button', { name: 'Ler o termo' }).click();
  await expect(s.getByTestId('texto-termo')).toHaveText(`TERMO DO CRAD\n\nEu, Solicitante Teste, vou plantar ${ESPECIE}: 2; total 2 mudas.`);
  await cs.close();

  // volta ao texto original (os outros testes usam o original)
  await editar.getByRole('button', { name: 'Voltar ao texto original' }).click();
  await expect(editar.getByLabel('Texto do termo')).toHaveValue(/^TERMO DE COMPROMISSO E DECLARAÇÃO/);
  await expect(g.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 20_000 });
  await expect.poll(async () => String((await lerDoServidor('parametro')).find((p) => p.chave === 'termo_compromisso')?.valor ?? ''), { timeout: 20_000 }).toMatch(/^TERMO DE COMPROMISSO/);
  await cg.close();
});

test('pedido com várias espécies mostra o total de mudas (pedidas, aprovadas, entregues) e na análise', async ({ page }) => {
  const admin = { 'content-type': 'application/json', authorization: process.env.CRADS_PB_ADMIN! };
  const criar = async (col: string, dados: object) => (await (await fetch(`${PB()}/api/collections/${col}/records`, { method: 'POST', headers: admin, body: JSON.stringify(dados) })).json()) as { id: string };
  const especies = (await lerDoServidor('especie')).filter((e) => !e.excluido).slice(0, 2);
  const pessoa = await criar('pessoa', { nome: 'Pede Duas Espécies' });
  const d = await criar('doacao', { codigo: 'DO-2026-977', solicitante_pessoa_id: pessoa.id, situacao: 'enviada', viveiro_id: 'vivteste0000001', termo_aceito_em: '2026-11-18', termo_texto: 'Termo aceito' });
  await criar('doacao_item', { doacao_id: d.id, especie_id: especies[0].id, qtd_pedida: 12, viveiro_id: 'vivteste0000001' });
  await criar('doacao_item', { doacao_id: d.id, especie_id: especies[1].id, qtd_pedida: 8, viveiro_id: 'vivteste0000001' });
  await entrarComoGestora(page);
  await expect(page.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 20_000 });
  await page.goto(`/doacao/${d.id}`);
  await expect(page.getByTestId('total-pedido')).toHaveText(/^Total\s*20\s*—\s*0$/);
  await page.getByRole('button', { name: 'Analisar pedido' }).click();
  await expect(page.getByTestId('total-analise')).toContainText('Total: pediu 20');
  await expect(page.getByTestId('total-analise')).toContainText('livres no viveiro');
  // o pedido é só deste teste: não fica contando como pendência nos outros
  await fetch(`${PB()}/api/collections/doacao/records/${d.id}`, { method: 'PATCH', headers: admin, body: JSON.stringify({ excluido: true }) });
});

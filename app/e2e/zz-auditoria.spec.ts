/**
 * Auditoria automática (roda por último, com os dados dos outros testes):
 * com cada perfil, abre todas as telas e confere em cada uma
 *  - erros de JavaScript e no console;
 *  - página mais larga que o celular (rolagem para o lado);
 *  - botões e links sem nome (leitor de tela, e "botão que ninguém sabe o que faz");
 *  - botões pequenos demais para o dedo (menos de 40 px de altura);
 *  - links internos que não levam a tela nenhuma (o app joga para o início);
 *  - telas sem caminho de volta (nem "voltar", nem link para o início).
 * Também guarda os textos de cada tela para a revisão de linguagem.
 * O resultado vai para test-results/auditoria.json; o teste falha nos erros graves.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { entrarComoColetor, entrarComoGestora, entrarComoSolicitante, entrarComoViveirista, lerDoServidor } from './apoio';

const ESTATICAS = [
  '/', '/ajuda', '/ajuda/3', '/manuais', '/avisos', '/catalogo', '/coleta', '/coleta/nova', '/coleta/relatorio', '/coleta/rota',
  '/configuracoes', '/doacao', '/doacao/novo', '/equipe', '/especies', '/especies/importar', '/identificar', '/instalar', '/lixeira', '/matrizes', '/matrizes/nova',
  '/municipios', '/permissoes', '/pos-plantio', '/relatorios', '/relatorios/rastreio', '/relatorios/pedidos', '/relatorios/estoque', '/transparencia', '/viveiro', '/viveiro-atual', '/viveiro/estoque-inicial',
  '/viveiro/inventario', '/viveiro/semeadura', '/viveiros', '/transferencias', '/transferencias?tipo=mudas', '/transferencias/comparar', '/ler-qr',
  '/almoxarifado', '/almoxarifado?aba=comprar', '/almoxarifado?aba=saiu', '/almoxarifado?aba=pedidos', '/almoxarifado?aba=novos', '/almoxarifado/compras/nova', '/almoxarifado/novo', '/almoxarifado/lista', '/almoxarifado/pedir', '/almoxarifado/relatorios', '/almoxarifado/pessoas', '/almoxarifado/ia', '/almoxarifado/saida-foto',
  '/almoxarifado/patrimonio', '/almoxarifado/bens/novo', '/almoxarifado/bens/lista', '/almoxarifado/emprestar', '/almoxarifado/pendencias', '/almoxarifado/comigo',
];

// as rotas do app (App.tsx); um link para fora delas cai no início
const ROTAS = [
  /^\/$/, /^\/catalogo(\/[^/]+)?$/, /^\/rastreio\/[^/]+$/, /^\/instalar$/, /^\/ajuda(\/\d+)?$/, /^\/criar-conta$/, /^\/transparencia$/, /^\/viveiro-atual$/, /^\/viveiros$/,
  /^\/especies(\/importar|\/[^/]+)?$/, /^\/identificar$/, /^\/matrizes(\/nova|\/[^/]+)?$/, /^\/ler-qr$/, /^\/coleta(\/nova|\/relatorio|\/rota|\/lotes\/[^/]+|\/[^/]+)?$/,
  /^\/viveiro(\/semeadura|\/lotes\/[^/]+|\/estoque-inicial|\/inventario)?$/, /^\/manuais$/, /^\/doacao(\/novo|\/[^/]+|\/[^/]+\/retirada)?$/,
  /^\/pos-plantio(\/novo\/[^/]+|\/[^/]+|\/[^/]+\/acompanhamento)?$/, /^\/municipios$/, /^\/equipe$/, /^\/permissoes$/, /^\/lixeira$/,
  /^\/relatorios(\/rastreio|\/pedidos|\/estoque)?$/, /^\/transferencias(\/nova|\/comparar|\/[^/]+)?$/, /^\/avisos$/, /^\/configuracoes$/,
  /^\/almoxarifado(\/novo|\/compras\/[^/]+|\/lista|\/pedir|\/relatorios|\/pessoas|\/ia|\/saida-foto|\/patrimonio|\/emprestar|\/pendencias|\/comigo|\/problema|\/bens\/[^/]+|\/emprestimos\/[^/]+|\/ocorrencias\/[^/]+|\/historico\/[^/]+|\/itens\/[^/]+|\/pedidos\/[^/]+)?$/,
];

async function comIds(): Promise<string[]> {
  const um = async (col: string) => (await lerDoServidor(col)).find((r) => !r.excluido) as { id: string; codigo?: string } | undefined;
  const [m, ls, lm, d, e, p, c, t, bem, emp, oc] = await Promise.all(['matriz', 'lote_sementes', 'lote_mudas', 'doacao', 'especie', 'plantio', 'coleta', 'transferencia', 'almox_bem', 'almox_emprestimo', 'almox_ocorrencia'].map(um));
  return [
    m && `/matrizes/${m.id}`, ls && `/coleta/lotes/${ls.id}`, c && `/coleta/${c.id}`, lm && `/viveiro/lotes/${lm.id}`, lm && `/rastreio/${lm.codigo}`,
    d && `/doacao/${d.id}`, d && `/doacao/${d.id}/retirada`, d && `/pos-plantio/novo/${d.id}`, e && `/especies/${e.id}`, e && `/catalogo/${e.id}`,
    p && `/pos-plantio/${p.id}`, p && `/pos-plantio/${p.id}/acompanhamento`, t && `/transferencias/${t.id}`,
    bem && `/almoxarifado/bens/${bem.id}`, emp && `/almoxarifado/emprestimos/${emp.id}`, emp && `/almoxarifado/historico/${(emp as unknown as { comodatario_usuario_id: string }).comodatario_usuario_id}`, oc && `/almoxarifado/ocorrencias/${oc.id}`, bem && `/almoxarifado/problema?bem=${bem.id}`,
    ls && `/transferencias/nova?tipo=sementes&lote=${ls.id}`,
  ].filter(Boolean) as string[];
}

interface Achado { perfil: string; tela: string; tipo: string; detalhe: string }
const achados: Achado[] = [];
const textos: Record<string, string> = {};
const links = new Set<string>();

async function examinar(page: Page, perfil: string, rota: string) {
  const erros: string[] = [];
  const ouvirErro = (e: Error) => erros.push(e.message);
  const ouvirConsole = (m: { type(): string; text(): string }) => {
    // falhas de rede de propósito (sem internet, servidor recusa) não contam
    if (m.type() === 'error' && !/Failed to load resource|net::ERR|status of 4\d\d/.test(m.text())) erros.push(m.text());
  };
  page.on('pageerror', ouvirErro);
  page.on('console', ouvirConsole);
  await page.goto(rota);
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    const visivel = (el: Element) => {
      const b = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
    };
    const nome = (el: Element) => (el.getAttribute('aria-label') || (el as HTMLElement).innerText || el.getAttribute('title') || el.querySelector('img')?.getAttribute('alt') || '').trim();
    const comandos = [...document.querySelectorAll('button, a[href], [role=button]')].filter((el) => visivel(el) && !el.closest('details:not([open])'));
    return {
      largura: document.documentElement.scrollWidth,
      tela: window.innerWidth,
      semNome: comandos.filter((el) => !nome(el)).map((el) => el.outerHTML.slice(0, 120)),
      pequenos: comandos
        .filter((el) => el.tagName === 'BUTTON' && !el.closest('.chip, .filtros, .contador, table, .acoes-tabela, summary') && el.getBoundingClientRect().height < 40)
        .map((el) => `${nome(el)} (${Math.round(el.getBoundingClientRect().height)} px)`),
      hrefs: [...document.querySelectorAll('a[href]')].map((a) => (a as HTMLAnchorElement).getAttribute('href') || '').filter((h) => h.startsWith('/')),
      temVoltar: !!document.querySelector('.botao-voltar, a[href="/"]'),
      titulo: document.querySelector('h1')?.textContent?.trim() ?? '',
      texto: (document.querySelector('#raiz') as HTMLElement | null)?.innerText ?? '',
    };
  });
  page.off('pageerror', ouvirErro);
  page.off('console', ouvirConsole);
  const a = (tipo: string, detalhe: string) => achados.push({ perfil, tela: rota, tipo, detalhe });
  for (const e of erros) a('erro de JavaScript', e);
  if (r.largura > r.tela + 1) a('rolagem para o lado', `${r.largura}px numa tela de ${r.tela}px`);
  for (const s of r.semNome) a('comando sem nome', s);
  for (const s of r.pequenos) a('botão pequeno', s);
  if (!r.temVoltar && rota !== '/' && !rota.startsWith('/catalogo') && !rota.startsWith('/rastreio') && r.titulo !== 'Sem acesso') a('sem caminho de volta', r.titulo);
  if (r.texto.trim().length < 10) a('tela em branco', '');
  for (const h of r.hrefs) links.add(h.split('#')[0]);
  textos[`${perfil} ${rota} — ${r.titulo}`] = r.texto;
}

const PERFIS = [
  ['gestora', entrarComoGestora],
  ['viveirista', entrarComoViveirista],
  ['coletor', entrarComoColetor],
  ['solicitante', entrarComoSolicitante],
] as const;

test.describe.configure({ mode: 'serial' });

for (const [perfil, entrar] of PERFIS) {
  test(`auditoria das telas: ${perfil}`, async ({ browser }) => {
    test.setTimeout(240_000);
    const ctx = await browser.newContext({ permissions: ['geolocation'], geolocation: { latitude: -10.18, longitude: -48.33 } });
    const page = await ctx.newPage();
    await entrar(page);
    for (const rota of [...ESTATICAS, ...(await comIds())]) await examinar(page, perfil, rota);
    await ctx.close();
  });
}

test('auditoria: nenhum link interno leva a uma tela que não existe', async () => {
  const mortos = [...links].filter((h) => !/\.[a-z0-9]{2,4}$/i.test(h.split('?')[0]) && !ROTAS.some((r) => r.test(h.split('?')[0])));
  for (const h of mortos) achados.push({ perfil: '-', tela: h, tipo: 'link sem tela', detalhe: '' });
  mkdirSync('test-results', { recursive: true });
  writeFileSync('test-results/auditoria.json', JSON.stringify({ achados, links: [...links].sort(), textos }, null, 1));
  const graves = achados.filter((x) => ['erro de JavaScript', 'tela em branco', 'link sem tela', 'rolagem para o lado'].includes(x.tipo));
  expect(graves, graves.map((g) => `${g.tipo} · ${g.perfil} · ${g.tela} · ${g.detalhe}`).join('\n')).toEqual([]);
});

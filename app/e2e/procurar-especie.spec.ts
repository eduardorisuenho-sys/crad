import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { entrarComoGestora, lerDoServidor } from './apoio';

// resposta de verdade do GBIF para "bordao" (guardada; o teste não sai para a internet)
const gbifBordao = readFileSync(new URL('../../dominio/test/fixtures/gbif-bordao.json', import.meta.url), 'utf8');

test('nova espécie: "bortao" (com erro) acha "bordão-de-velho" na lista oficial e no GBIF; a pessoa escolhe e os outros nomes entram', async ({ page, context }) => {
  const { strToU8, zipSync } = await import('fflate');
  // lista oficial FICTÍCIA no formato do JBRJ, com dois nomes populares
  const meta = `<?xml version="1.0"?><archive xmlns="http://rs.tdwg.org/dwc/text/">
  <core fieldsTerminatedBy="\\t" ignoreHeaderLines="1" rowType="http://rs.tdwg.org/dwc/terms/Taxon"><files><location>taxon.txt</location></files><id index="0"/>
  <field index="1" term="http://rs.tdwg.org/dwc/terms/scientificName"/><field index="2" term="http://rs.tdwg.org/dwc/terms/family"/>
  <field index="3" term="http://rs.tdwg.org/dwc/terms/taxonRank"/><field index="4" term="http://rs.tdwg.org/dwc/terms/taxonomicStatus"/></core>
  <extension fieldsTerminatedBy="\\t" ignoreHeaderLines="1" rowType="http://rs.gbif.org/terms/1.0/VernacularName"><files><location>v.txt</location></files><coreid index="0"/>
  <field index="1" term="http://rs.tdwg.org/dwc/terms/vernacularName"/><field index="2" term="http://purl.org/dc/terms/language"/></extension>
  <extension fieldsTerminatedBy="\\t" ignoreHeaderLines="1" rowType="http://rs.gbif.org/terms/1.0/Distribution"><files><location>d.txt</location></files><coreid index="0"/>
  <field index="1" term="http://rs.tdwg.org/dwc/terms/locationID"/></extension>
  <extension fieldsTerminatedBy="\\t" ignoreHeaderLines="1" rowType="http://rs.gbif.org/terms/1.0/SpeciesProfile"><files><location>p.txt</location></files><coreid index="0"/>
  <field index="1" term="http://rs.gbif.org/terms/1.0/lifeForm"/></extension></archive>`;
  const zip = zipSync({
    'meta.xml': strToU8(meta),
    'taxon.txt': strToU8('id\tn\tf\tr\ts\n88\tOficialia bordonis\tTestaceae\tESPECIE\tNOME_ACEITO\n'),
    'v.txt': strToU8('id\tv\tl\n88\tbordão-de-velho\tPORTUGUES\n88\tsete-cascas-oficial\tPORTUGUES\n'),
    'd.txt': strToU8('id\tl\n88\tBR-TO\n'),
    'p.txt': strToU8('id\tf\n88\t{"lifeForm":["Árvore"]}\n'),
  });
  await context.route('**/flora/flora-TO.zip', (r) => r.fulfill({ status: 200, contentType: 'application/zip', body: Buffer.from(zip) }));
  const consultas: string[] = [];
  await context.route('https://api.gbif.org/**', (r) => {
    const q = new URL(r.request().url()).searchParams.get('q') ?? '';
    consultas.push(q);
    return r.fulfill({ contentType: 'application/json', body: q === 'bordao' ? gbifBordao : JSON.stringify({ results: [] }) });
  });
  await context.route('https://pt.wikipedia.org/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ query: { pages: {} } }) }));

  await entrarComoGestora(page);
  await expect(page.getByTestId('barra-sync')).toContainText('Tudo enviado', { timeout: 15_000 });
  await page.goto('/especies/nova');

  // nome que já existe no app: avisa antes de cadastrar de novo
  await page.getByTestId('nomes-populares').getByLabel('Novo nome popular').fill('arvore da doacao');
  await expect(page.getByTestId('ja-existe')).toContainText('Árvore-da-doação');

  await page.getByTestId('nomes-populares').getByLabel('Novo nome popular').fill('bortao');
  const procurar = page.getByTestId('procurar-nome-cientifico');
  await procurar.getByRole('button', { name: 'Procurar “bortao”' }).click();
  const candidatos = procurar.getByTestId('candidatos').locator('li');
  // o da lista oficial do Tocantins vem primeiro; o GBIF (outra grafia, "bordao") traz outras opções
  await expect(candidatos.first()).toContainText('Oficialia bordonis');
  await expect(candidatos.first()).toContainText('ocorre no Tocantins');
  await expect(candidatos.first()).toContainText('Achado como “bordão-de-velho” (nome parecido)');
  await expect(procurar).toContainText('Mais de uma espécie com esse nome');
  await expect(procurar.getByTestId('candidatos')).toContainText('Samanea inopinata');
  expect(consultas).toContain('bordao');

  await candidatos.first().getByRole('button', { name: 'É esta' }).click();
  await expect(page.getByLabel('Nome científico')).toHaveValue('Oficialia bordonis');
  await expect(page.getByLabel('Família')).toHaveValue('Testaceae');
  await expect(page.getByTestId('nomes-populares')).toContainText('Bordão-de-velho');
  await expect(page.getByTestId('nomes-populares')).toContainText('Sete-cascas-oficial');
  await page.getByRole('button', { name: 'Salvar ficha' }).click();
  await expect(page).toHaveURL(/\/especies\/[a-z0-9]{10,}/);
  await expect.poll(async () => (await lerDoServidor('especie')).find((e) => e.nome_cientifico === 'Oficialia bordonis')?.familia, { timeout: 20_000 }).toBe('Testaceae');
  const esp = (await lerDoServidor('especie')).find((e) => e.nome_cientifico === 'Oficialia bordonis')!;
  await expect.poll(async () => (await lerDoServidor('nome_popular')).filter((n) => n.especie_id === esp.id).map((n) => n.nome).sort(), { timeout: 20_000 }).toEqual(['Bordão-de-velho', 'Sete-cascas-oficial', 'bortao']);
  // escolhida pela pessoa: não fica marcada para revisar
  expect(esp.revisar).toBeFalsy();
});

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { juntarCandidatos, lerGbif, pontosNome, procurarNaFlora, respostaUnica, variantesGrafia, type EntradaFlora } from '../src/especies/procurar';

const gbif = (n: string) => JSON.parse(readFileSync(new URL(`./fixtures/gbif-${n}.json`, import.meta.url), 'utf8'));
// lista oficial: espécies fictícias, só para o teste (nada de dado botânico inventado)
const flora: EntradaFlora[] = [
  { nome_cientifico: 'Ficticia bordonis', familia: 'Testaceae', nomes_populares: ['bordão-de-velho', 'sete-cascas', 'burdão'] },
  { nome_cientifico: 'Ficticia botanica', familia: 'Testaceae', nomes_populares: ['botão-de-ouro'] },
  { nome_cientifico: 'Ficticia alia', familia: 'Outraceae', nomes_populares: ['ipê-de-mentira'] },
];

describe('procurar o nome científico pelo nome popular', () => {
  it('grafias parecidas: t/d, o/u, r que some ou aparece', () => {
    expect(variantesGrafia('bortao')).toContain('bordao');
    expect(variantesGrafia('botao', 40)).toContain('bortao');
    expect(variantesGrafia('ab')).toEqual([]);
  });

  it('nome igual, começo do nome composto e erro de digitação', () => {
    expect(pontosNome('bordão-de-velho', 'Bordão de velho')).toBe(100);
    expect(pontosNome('bordao', 'bordão-de-velho')).toBe(90);
    expect(pontosNome('bortao', 'bordão-de-velho')).toBeGreaterThan(30);
    expect(pontosNome('botao', 'bordão-de-velho')).toBeGreaterThan(0);
    expect(pontosNome('jatoba', 'bordão-de-velho')).toBe(0);
  });

  it('lista oficial do Tocantins: acha com erro de digitação, o mais parecido primeiro', () => {
    const r = procurarNaFlora('bortao', flora);
    expect(r[0]).toMatchObject({ nome_cientifico: 'Ficticia bordonis', no_tocantins: true, fontes: ['flora'] });
    expect(r[0].nomes_populares).toEqual(['Bordão-de-velho', 'Sete-cascas', 'Burdão']);
    expect(procurarNaFlora('ipe de mentira', flora).map((c) => c.nome_cientifico)).toEqual(['Ficticia alia']);
  });

  it('GBIF (resposta real): só plantas, uma linha por espécie, nomes em português', () => {
    const r = lerGbif('sete cascas', gbif('sete-cascas'));
    const nomes = r.map((c) => c.nome_cientifico);
    expect(nomes).toEqual(expect.arrayContaining(['Samanea tubulosa', 'Astronium fraxinifolium', 'Handroanthus spongiosus']));
    expect(new Set(nomes).size).toBe(nomes.length);
    const samanea = r.find((c) => c.nome_cientifico === 'Samanea tubulosa')!;
    expect(samanea).toMatchObject({ familia: 'Fabaceae', fontes: ['gbif'], pontos: 100 });
    expect(samanea.nomes_populares).toEqual(expect.arrayContaining(['Bordão-de-velho', 'Sete-cascas']));
    // nada em chinês ou outra escrita
    expect(r.flatMap((c) => c.nomes_populares).every((n) => /^[\p{Script=Latin}\s'’.\-()]+$/u.test(n))).toBe(true);
    expect(lerGbif('bortao', gbif('bortao'))).toEqual([]);
  });

  it('junta as fontes: o que está no Tocantins vem primeiro; resposta única só quando é clara', () => {
    const doGbif = lerGbif('bordao', gbif('bordao'));
    const tudo = juntarCandidatos([procurarNaFlora('bordao', flora), doGbif], flora);
    expect(tudo[0]).toMatchObject({ nome_cientifico: 'Ficticia bordonis', no_tocantins: true });
    expect(tudo.length).toBeGreaterThan(1);
    // "sete cascas" no GBIF: várias espécies, nenhuma do Tocantins → não escolhe sozinho
    expect(respostaUnica(juntarCandidatos([lerGbif('sete cascas', gbif('sete-cascas'))]))).toBeNull();
    // uma só no Tocantins com o nome igual → escolhe
    expect(respostaUnica(tudo)?.nome_cientifico).toBe('Ficticia bordonis');
  });
});

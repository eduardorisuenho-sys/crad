import { describe, expect, it } from 'vitest';
import { bloqueioQuantidade, descreverQuantidade, compararViveiros, estoqueDosViveiros, podeSair, quantidadesDoEnvio, bloqueioMaterial, perguntaQuantidade } from '../src/transferencia';
import { saldoSementes } from '../src/sementes';

const d = {
  lotesSementes: [
    {
      id: 's1',
      codigo: 'LS-2026-001',
      viveiro_id: 'ara',
      especie_id: 'baru',
      validade: '2027-06-30',
    },
    { id: 's2', codigo: 'LS-2026-002', viveiro_id: 'pal', especie_id: 'ipe' },
    {
      id: 's3',
      codigo: 'LS-2026-003',
      viveiro_id: 'pal',
      especie_id: 'baru',
      situacao: 'esgotado',
    },
    // coleta de frutos, ainda sem pesar: aparece "a pesar"
    { id: 's4', codigo: 'LS-2026-004', viveiro_id: 'pal', especie_id: 'jat', observacao_origem: 'lote automático da coleta (frutos: 3 litros); pesar as sementes limpas e lançar como ajuste' },
    // semeado todo: não aparece
    { id: 's5', codigo: 'LS-2026-005', viveiro_id: 'gur', especie_id: 'baru', peso_g: 100 },
  ],
  movimentosSementes: [
    {
      id: 'a',
      lote_sementes_id: 's1',
      tipo: 'entrada',
      quantidade_g: 2300,
      quantidade_unid: 900,
    },
    {
      id: 'b',
      lote_sementes_id: 's1',
      tipo: 'transferencia',
      quantidade_g: 300,
      quantidade_unid: 100,
    },
    { id: 'c', lote_sementes_id: 's2', tipo: 'entrada', quantidade_g: 500 },
    { id: 'e', lote_sementes_id: 's3', tipo: 'entrada', quantidade_g: 50 },
    { id: 'f', lote_sementes_id: 's4', tipo: 'entrada', quantidade_g: 0 },
    { id: 'g', lote_sementes_id: 's5', tipo: 'entrada', quantidade_g: 100 },
    { id: 'h', lote_sementes_id: 's5', tipo: 'semeadura', quantidade_g: 100 },
  ],
  lotesMudas: [
    {
      id: 'm1',
      codigo: 'LM-2026-001-A',
      viveiro_id: 'gur',
      especie_id: 'ipe',
      fase_atual: 'pronta',
    },
    {
      id: 'm2',
      codigo: 'LM-2026-002-A',
      viveiro_id: 'gur',
      especie_id: 'jat',
      fase_atual: 'crescimento',
      situacao: 'encerrado',
    },
  ],
  movimentosMudas: [
    { id: 'x', lote_mudas_id: 'm1', tipo: 'entrada', quantidade: 100 },
    { id: 'y', lote_mudas_id: 'm2', tipo: 'entrada', quantidade: 9 },
  ],
  reservas: [{ id: 'r', lote_mudas_id: 'm1', quantidade: 30, situacao: 'ativa' }],
};
const viveiros = [
  { id: 'ara', nome: 'CRAD ARAGUATINS' },
  { id: 'pal', nome: 'CRAD PALMAS' },
  { id: 'gur', nome: 'CRAD GURUPI' },
];
const nomes: Record<string, string> = {
  baru: 'Baru',
  ipe: 'Ipê-amarelo',
  jat: 'Jatobá',
};

describe('transferência entre viveiros', () => {
  it('a transferência tira do saldo de sementes do lote de origem', () => {
    expect(saldoSementes(d.movimentosSementes.filter((m) => m.lote_sementes_id === 's1') as never)).toEqual({ g: 2000, unid: 800 });
  });

  it('estoque de todos os viveiros: lote esgotado e encerrado ficam de fora; mudas reservadas não podem sair', () => {
    const e = estoqueDosViveiros(d, '2026-12-09');
    expect(e.sementes.map((s) => [s.codigo, s.viveiro_id, s.g, s.unid])).toEqual([
      ['LS-2026-001', 'ara', 2000, 800],
      ['LS-2026-002', 'pal', 500, 0],
      ['LS-2026-004', 'pal', 0, 0],
    ]);
    expect(e.sementes[2]).toMatchObject({ a_pesar: true, nota: 'frutos: 3 litros' });
    expect(e.sementes[0].a_pesar).toBeUndefined();
    expect(e.mudas).toEqual([
      expect.objectContaining({
        codigo: 'LM-2026-001-A',
        mudas: 100,
        disponiveis: 70,
      }),
    ]);
    expect(podeSair(e.mudas[0], 'mudas')).toEqual({ g: 0, unid: 0, mudas: 70 });
  });

  it('quantidade: algo, inteiro e sem passar do que há', () => {
    const lim = { g: 2000, unid: 800, mudas: 70 };
    expect(bloqueioQuantidade('sementes', { g: 0, unid: 0 }, lim)).toBe('Diga quantas gramas (ou quantas sementes) vão.');
    expect(bloqueioQuantidade('sementes', { g: 2500 }, lim)).toBe('O lote tem 2.000 g.');
    expect(bloqueioQuantidade('sementes', { g: 300, unid: 100 }, lim)).toBeNull();
    expect(bloqueioQuantidade('mudas', { mudas: 71 }, lim)).toBe('Podem sair 70 mudas deste lote (as outras estão reservadas para pedidos).');
    expect(bloqueioQuantidade('mudas', { mudas: 2.5 }, lim)).toBe('Diga quantas mudas vão (número inteiro).');
    expect(bloqueioQuantidade('mudas', { mudas: 40 }, lim)).toBeNull();
  });

  it('comparação dos viveiros: espécie × viveiro e onde a espécie não está (lote a pesar conta)', () => {
    const r = compararViveiros(estoqueDosViveiros(d, '2026-12-09'), viveiros, (id) => nomes[id]);
    const baru = r.linhas.find((l) => l.especie === 'Baru')!;
    expect(baru.por.ara).toEqual({ g: 2000, unid: 800, mudas: 0, lotes: 1, a_pesar: 0 });
    expect(baru.faltam).toEqual(['pal', 'gur']);
    const jat = r.linhas.find((l) => l.especie_id === 'jat')!;
    expect(jat.por.pal).toMatchObject({ lotes: 1, a_pesar: 1, g: 0 });
    expect(jat.faltam).toEqual(['ara', 'gur']);
    expect(r.especies_por_viveiro).toEqual({ ara: 1, pal: 2, gur: 1 });
  });

  it('cada lote vai na medida em que foi cadastrado: frutos, litros, kg, g ou unidades', () => {
    const dados = {
      lotesSementes: [
        { id: 'k', codigo: 'LS-1', viveiro_id: 'pal', especie_id: 'baru', material: 'semente', material_unidade: 'kg', peso_g: 1500 },
        { id: 'f', codigo: 'LS-2', viveiro_id: 'pal', especie_id: 'baru', material: 'fruto', material_unidade: 'frutos', material_qtd: 40 },
        { id: 'l', codigo: 'LS-3', viveiro_id: 'pal', especie_id: 'baru' }, // antigo: a medida vem da coleta
        { id: 'u', codigo: 'LS-4', viveiro_id: 'pal', especie_id: 'baru', material: 'semente', material_unidade: 'unidades' },
        { id: 'z', codigo: 'LS-5', viveiro_id: 'pal', especie_id: 'baru', material: 'fruto', material_unidade: 'frutos', material_qtd: 10 },
      ],
      movimentosSementes: [
        { id: '1', lote_sementes_id: 'k', tipo: 'entrada', quantidade_g: 1500 },
        { id: '2', lote_sementes_id: 'f', tipo: 'entrada', quantidade_g: 0 },
        { id: '3', lote_sementes_id: 'f', tipo: 'transferencia', quantidade_material: 15 },
        { id: '4', lote_sementes_id: 'l', tipo: 'entrada', quantidade_g: 0 },
        { id: '5', lote_sementes_id: 'u', tipo: 'entrada', quantidade_unid: 300 },
        { id: '6', lote_sementes_id: 'z', tipo: 'entrada' },
        { id: '7', lote_sementes_id: 'z', tipo: 'transferencia', quantidade_material: 10 },
      ],
      coletas: [{ id: 'c', material: 'fruto', unidade: 'litros', quantidade: 3 }],
      lotesSementesColeta: [{ id: 'x', lote_sementes_id: 'l', coleta_id: 'c', quantidade: 3 }],
      lotesMudas: [],
      movimentosMudas: [],
      reservas: [],
    };
    const e = estoqueDosViveiros(dados, '2026-12-09').sementes;
    const por = (c: string) => e.find((x) => x.codigo === c)!;
    expect(por('LS-1')).toMatchObject({ unidade: 'kg', quantidade: 1.5, material: 'semente' });
    expect(por('LS-2')).toMatchObject({ unidade: 'frutos', quantidade: 25, material: 'fruto', a_pesar: true, nota: '25 frutos' });
    expect(por('LS-3')).toMatchObject({ unidade: 'litros', quantidade: 3, a_pesar: true, nota: '3 litros de frutos' });
    expect(por('LS-4')).toMatchObject({ unidade: 'unidades', quantidade: 300 });
    expect(e.find((x) => x.codigo === 'LS-5')).toBeUndefined(); // todo já transferido
    expect(perguntaQuantidade('fruto', 'frutos')).toBe('Quantos frutos');
    expect(perguntaQuantidade('semente', 'kg')).toBe('Quantos kg');
    expect(bloqueioMaterial(por('LS-2'), 30)).toBe('O lote tem 25 frutos.');
    expect(bloqueioMaterial(por('LS-2'), 2.5)).toBe('Use um número inteiro.');
    expect(bloqueioMaterial(por('LS-1'), 1.2)).toBeNull();
    expect(quantidadesDoEnvio(por('LS-1'), 1.2)).toEqual({ quantidade_g: 1200, quantidade_unid: 0, quantidade_material: 0 });
    expect(quantidadesDoEnvio(por('LS-2'), 20)).toEqual({ quantidade_g: 0, quantidade_unid: 0, quantidade_material: 20 });
    expect(quantidadesDoEnvio(por('LS-4'), 100)).toEqual({ quantidade_g: 0, quantidade_unid: 100, quantidade_material: 0 });
    expect(descreverQuantidade({ tipo: 'sementes', quantidade: 2, unidade: 'litros', material: 'fruto' })).toBe('2 litros de frutos');
    expect(descreverQuantidade({ tipo: 'sementes', quantidade_g: 1500, quantidade_unid: 300 })).toBe('1,5 kg e 300 sementes');
    expect(descreverQuantidade({ tipo: 'mudas', quantidade_mudas: 40 })).toBe('40 mudas');
  });
});

describe('avisos da transferência', () => {
  it('chegou: avisa o viveiro que recebeu, não quem enviou', async () => {
    const { notificacaoPara } = await import('../src/notificacoes');
    const vivA = { id: 'a', gestorGeral: false, solicitante: false, perfisPorViveiro: { ara: ['viveirista' as const] } };
    const vivP = { id: 'p', gestorGeral: false, solicitante: false, perfisPorViveiro: { pal: ['viveirista' as const] } };
    const feita = {
      id: 't1',
      tipo: 'sementes',
      situacao: 'recebida',
      viveiro_origem_id: 'ara',
      viveiro_destino_id: 'pal',
      viveiro_origem_nome: 'CRAD ARAGUATINS',
      viveiro_destino_nome: 'CRAD PALMAS',
      especie_nome: 'Baru',
      quantidade: 20,
      unidade: 'frutos',
      material: 'fruto',
      lote_destino_codigo: 'LS-2026-010',
      criado_por: 'a',
      atualizado_por: 'a',
    };
    expect(notificacaoPara('transferencia', undefined, feita, vivP)).toEqual({
      titulo: 'Chegaram sementes de outro viveiro',
      texto: 'CRAD ARAGUATINS enviou 20 frutos de Baru. Já estão no lote LS-2026-010 deste viveiro.',
      rota: '/transferencias/t1',
      tipo: 'bom',
    });
    expect(notificacaoPara('transferencia', undefined, { ...feita, tipo: 'mudas', quantidade: null, quantidade_mudas: 40 }, vivP)?.titulo).toBe('Chegaram mudas de outro viveiro');
    expect(notificacaoPara('transferencia', undefined, feita, vivA)).toBeNull();
  });
});

describe('descreverMaterial em quilos', () => {
  it('mostra kg a partir de 1.000 g, a não ser no número exato', async () => {
    const { descreverMaterial } = await import('../src/transferencia');
    expect(descreverMaterial('semente', 'g', 100000)).toBe('100 kg de sementes');
    expect(descreverMaterial('semente', 'g', 250)).toBe('250 g de sementes');
    expect(descreverMaterial('semente', 'g', 2000, true)).toBe('2.000 g de sementes');
  });
});

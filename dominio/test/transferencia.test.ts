import { describe, expect, it } from 'vitest';
import { bloqueioQuantidade, descreverQuantidade, compararViveiros, estoqueDosViveiros, podeSair, transferenciasPendentes } from '../src/transferencia';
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

  it('pendências: pedidos para o meu viveiro enviar e envios para receber', () => {
    const t = [
      {
        id: '1',
        tipo: 'sementes',
        situacao: 'pedida',
        viveiro_origem_id: 'ara',
        viveiro_destino_id: 'gur',
      },
      {
        id: '2',
        tipo: 'mudas',
        situacao: 'enviada',
        viveiro_origem_id: 'pal',
        viveiro_destino_id: 'ara',
      },
      {
        id: '3',
        tipo: 'sementes',
        situacao: 'recebida',
        viveiro_origem_id: 'ara',
        viveiro_destino_id: 'pal',
      },
    ];
    const p = transferenciasPendentes(t, 'ara');
    expect(p.enviar.map((x) => x.id)).toEqual(['1']);
    expect(p.receber.map((x) => x.id)).toEqual(['2']);
    expect(transferenciasPendentes(t, 'ara', 'sementes').receber).toEqual([]);
    expect(
      descreverQuantidade({
        tipo: 'sementes',
        quantidade_g: 1500,
        quantidade_unid: 300,
      }),
    ).toBe('1,5 kg e 300 sementes');
    expect(descreverQuantidade({ tipo: 'mudas', quantidade_mudas: 40 })).toBe('40 mudas');
  });
});

describe('avisos da transferência', () => {
  it('pedido para quem tem; a caminho e recusa para quem pediu; chegou para quem recebeu', async () => {
    const { notificacaoPara } = await import('../src/notificacoes');
    const vivA = {
      id: 'a',
      gestorGeral: false,
      solicitante: false,
      perfisPorViveiro: { ara: ['viveirista' as const] },
    };
    const vivP = {
      id: 'p',
      gestorGeral: false,
      solicitante: false,
      perfisPorViveiro: { pal: ['viveirista' as const] },
    };
    const base = {
      id: 't1',
      tipo: 'sementes',
      viveiro_origem_id: 'ara',
      viveiro_destino_id: 'pal',
      viveiro_origem_nome: 'CRAD ARAGUATINS',
      viveiro_destino_nome: 'CRAD PALMAS',
      especie_nome: 'Baru',
      quantidade_g: 300,
      criado_por: 'p',
      atualizado_por: 'p',
    };
    const pedida = { ...base, situacao: 'pedida' };
    expect(notificacaoPara('transferencia', undefined, pedida, vivA)).toEqual({
      titulo: 'Pedido de transferência',
      texto: 'CRAD PALMAS pede 300 g de Baru.',
      rota: '/transferencias/t1',
    });
    expect(notificacaoPara('transferencia', undefined, pedida, vivP)).toBeNull();
    const enviada = { ...pedida, situacao: 'enviada', atualizado_por: 'a' };
    expect(notificacaoPara('transferencia', pedida, enviada, vivP)?.titulo).toBe('Sementes a caminho');
    expect(notificacaoPara('transferencia', pedida, { ...enviada, situacao: 'recusada' }, vivP)?.titulo).toBe('Pedido de transferência recusado');
    // o envio já entra no destino: avisa quem recebeu, não quem enviou
    const recebida = {
      ...pedida,
      situacao: 'recebida',
      atualizado_por: 'a',
      lote_destino_codigo: 'LS-2026-010',
    };
    expect(notificacaoPara('transferencia', pedida, recebida, vivP)).toEqual({
      titulo: 'Chegaram sementes de outro viveiro',
      texto: 'CRAD ARAGUATINS enviou 300 g de Baru. Já estão no lote LS-2026-010 deste viveiro.',
      rota: '/transferencias/t1',
    });
    expect(
      notificacaoPara(
        'transferencia',
        undefined,
        {
          ...recebida,
          criado_por: 'a',
          tipo: 'mudas',
          quantidade_g: null,
          quantidade_mudas: 40,
        },
        vivP,
      )?.titulo,
    ).toBe('Chegaram mudas de outro viveiro');
    expect(notificacaoPara('transferencia', pedida, recebida, vivA)).toBeNull();
  });
});

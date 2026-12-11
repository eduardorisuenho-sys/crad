import { describe, expect, it } from 'vitest';
import { relatorioEstoque, type DadosEstoque } from '../src/relatorio-estoque';

const entrada = (id: string, lote: string, q: number) => ({ id, lote_mudas_id: lote, tipo: 'entrada', quantidade: q });
const d: DadosEstoque = {
  viveiros: [{ id: 'pal', nome: 'CRAD PALMAS' }, { id: 'gur', nome: 'CRAD GURUPI' }],
  especies: [{ id: 'ipe', nome_cientifico: 'Handroanthus albus', meses_ate_pronta: 6 }, { id: 'baru', nome_cientifico: 'Dipteryx alata' }, { id: 'jat', nome_cientifico: 'Hymenaea courbaril' }],
  nomesPopulares: [{ id: 'n1', especie_id: 'ipe', nome: 'Ipê-amarelo' }, { id: 'n2', especie_id: 'baru', nome: 'Baru' }, { id: 'n3', especie_id: 'jat', nome: 'Jatobá' }],
  lotesMudas: [
    { id: 'l1', codigo: 'LM-1', especie_id: 'ipe', viveiro_id: 'pal', fase_atual: 'pronta', canteiro: 'C1' },
    { id: 'l2', codigo: 'LM-2', especie_id: 'ipe', viveiro_id: 'gur', fase_atual: 'pronta', origem: 'estoque_inicial' },
    { id: 'l3', codigo: 'LM-3', especie_id: 'ipe', viveiro_id: 'pal', fase_atual: 'crescimento', data_semeadura: '2026-08-01' },
    { id: 'l4', codigo: 'LM-4', especie_id: 'baru', viveiro_id: 'pal', fase_atual: 'pronta' },
    { id: 'l5', codigo: 'LM-5', especie_id: 'jat', viveiro_id: 'pal', fase_atual: 'crescimento', pronta_em: '2027-06-01' },
    { id: 'l6', codigo: 'LM-6', especie_id: 'jat', viveiro_id: 'pal', fase_atual: 'pronta', situacao: 'encerrado' },
    { id: 'l7', codigo: 'LM-7', especie_id: 'baru', viveiro_id: 'pal', fase_atual: 'pronta' },
  ],
  movimentos: [
    entrada('m1', 'l1', 100), { id: 'm1b', lote_mudas_id: 'l1', tipo: 'saida_doacao', quantidade: 10 },
    entrada('m2', 'l2', 40), entrada('m3', 'l3', 60), entrada('m4', 'l4', 15), entrada('m5', 'l5', 80), entrada('m6', 'l6', 50),
    entrada('m7', 'l7', 5), { id: 'm7b', lote_mudas_id: 'l7', tipo: 'perda', quantidade: 5 },
  ],
  reservas: [
    { id: 'r1', lote_mudas_id: 'l1', quantidade: 20, situacao: 'ativa', valida_ate: '2026-12-31' },
    { id: 'r2', lote_mudas_id: 'l1', quantidade: 99, situacao: 'expirada' },
  ],
  doacoes: [
    { id: 'd1', viveiro_id: 'pal', situacao: 'enviada' },
    { id: 'd2', viveiro_id: 'pal', situacao: 'em_analise' },
    { id: 'd3', viveiro_id: 'pal', situacao: 'aprovada' },
    { id: 'd4', viveiro_id: 'pal', situacao: 'retirada' },
  ],
  doacaoItens: [
    { id: 'i1', doacao_id: 'd1', especie_id: 'ipe', qtd_pedida: 30 },
    { id: 'i2', doacao_id: 'd1', especie_id: 'baru', qtd_pedida: 25 },
    { id: 'i3', doacao_id: 'd2', especie_id: 'ipe', qtd_pedida: 50 },
    { id: 'i4', doacao_id: 'd3', especie_id: 'ipe', qtd_pedida: 20, qtd_aprovada: 20, qtd_entregue: 0 },
    { id: 'i5', doacao_id: 'd4', especie_id: 'ipe', qtd_pedida: 10, qtd_aprovada: 10, qtd_entregue: 10 },
    // aprovado acima do que está pronto (ex.: mudas morreram depois da aprovação)
    { id: 'i6', doacao_id: 'd3', especie_id: 'baru', qtd_pedida: 30, qtd_aprovada: 25, qtd_entregue: 0 },
  ],
};

describe('estoque de mudas e o que há para distribuir', () => {
  const r = relatorioEstoque(d, { hoje: '2026-11-30' });

  it('por espécie: estoque, prontas, reservadas, disponíveis, em formação e o aprovado (não o pedido)', () => {
    const ipe = r.especies.find((e) => e.especie === 'Ipê-amarelo')!;
    // os pedidos em análise (30 + 50) não entram na conta; só o aprovado a retirar
    expect(ipe).toMatchObject({ lotes: 3, estoque: 190, prontas: 130, reservadas: 20, disponiveis: 110, formacao: 60, prontas_90_dias: 60, proxima: '2027-02-01', aprovadas_retirada: 20, pedidos_aprovados: 1, sobra_apos_aprovado: 110 });
    expect(r.especies.find((e) => e.especie === 'Baru')).toMatchObject({ estoque: 15, prontas: 15, aprovadas_retirada: 25, sobra_apos_aprovado: -10 });
    expect(r.especies.find((e) => e.especie === 'Jatobá')).toMatchObject({ estoque: 80, prontas: 0, formacao: 80, proxima: '2027-06-01' });
    // mais disponíveis primeiro
    expect(r.especies.map((e) => e.especie)).toEqual(['Ipê-amarelo', 'Baru', 'Jatobá']);
  });

  it('lotes: encerrado e sem mudas ficam de fora; data marcada ou prevista pela espécie', () => {
    expect(r.lotes.map((l) => l.codigo)).toEqual(['LM-4', 'LM-1', 'LM-2', 'LM-3', 'LM-5']);
    expect(r.lotes.find((l) => l.codigo === 'LM-5')).toMatchObject({ pronta_em: '2027-06-01', data_marcada: true, disponiveis: 0 });
    expect(r.lotes.find((l) => l.codigo === 'LM-2')).toMatchObject({ origem: 'Estoque inicial', viveiro: 'CRAD GURUPI' });
    expect(r.proximos.map((l) => l.codigo)).toEqual(['LM-3', 'LM-5']);
  });

  it('totais, por viveiro e filtros', () => {
    expect(r.totais).toMatchObject({ estoque: 285, prontas: 145, reservadas: 20, disponiveis: 125, formacao: 140, aprovadas_retirada: 45, pedidos_aprovados: 1, falta: 10, especies_em_falta: 1, comprometido: 31 });
    expect(r.porViveiro.map((v) => [v.viveiro, v.prontas, v.aprovadas_retirada, v.disponiveis])).toEqual([['CRAD PALMAS', 105, 45, 85], ['CRAD GURUPI', 40, 0, 40]]);
    expect(relatorioEstoque(d, { hoje: '2026-11-30', viveiro: 'gur' }).totais).toMatchObject({ estoque: 40, disponiveis: 40, aprovadas_retirada: 0, comprometido: 0 });
    expect(relatorioEstoque(d, { hoje: '2026-11-30', busca: 'dipteryx' }).especies.map((e) => e.especie)).toEqual(['Baru']);
    // hífen conta como espaço
    expect(relatorioEstoque(d, { hoje: '2026-11-30', busca: 'ipe amarelo' }).especies.map((e) => e.especie)).toEqual(['Ipê-amarelo']);
    // nos próximos 90 dias
    expect(relatorioEstoque(d, { hoje: '2026-10-01' }).totais.prontas_90_dias).toBe(0);
    expect(relatorioEstoque(d, { hoje: '2027-03-15' }).totais.prontas_90_dias).toBe(140);
  });

  it('resumo atual em frases', () => {
    expect(r.resumo).toEqual([
      'Hoje (30/11/2026) há 285 mudas no viveiro, em 5 lotes de 3 espécies: 145 prontas para ir ao campo e 140 em formação.',
      'No catálogo agora (livres para pedir): 125 mudas de 2 espécies.',
      'Aprovado × viveiro: 45 mudas aprovadas a retirar (1 pedido) para 145 prontas no viveiro: 31% do que está pronto já está aprovado. As aprovadas já saíram do catálogo.',
      'Atenção: em 1 espécie o aprovado passa do que está pronto no viveiro, faltam 10 mudas: Baru (faltam 10). Confira os lotes antes da retirada.',
      'Mais mudas no catálogo: Ipê-amarelo (110), Baru (15).',
      'Nos próximos 90 dias ficam prontas 60 mudas; o próximo lote é LM-3 (Ipê-amarelo, 60 mudas) em 01/02/2027.',
      'Por viveiro: CRAD PALMAS 105 prontas, 45 aprovadas, 85 no catálogo; CRAD GURUPI 40 prontas, 0 aprovadas, 40 no catálogo.',
    ]);
    expect(relatorioEstoque({ ...d, lotesMudas: [], doacaoItens: [] }).resumo).toEqual(['Nenhuma muda no viveiro com estes filtros.']);
  });
});

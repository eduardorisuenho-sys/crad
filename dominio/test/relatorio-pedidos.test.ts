import { describe, expect, it } from 'vitest';
import { grupoSituacao, relatorioPedidos, rotuloMes, type DadosPedidos } from '../src/relatorio-pedidos';

const d: DadosPedidos = {
  viveiros: [{ id: 'pal', nome: 'CRAD PALMAS' }, { id: 'gur', nome: 'CRAD GURUPI' }],
  especies: [{ id: 'ipe', nome_cientifico: 'Handroanthus albus' }, { id: 'baru', nome_cientifico: 'Dipteryx alata' }, { id: 'sem', nome_cientifico: 'Especia sem nome' }],
  nomesPopulares: [{ id: 'n1', especie_id: 'ipe', nome: 'Ipê-amarelo' }, { id: 'n2', especie_id: 'baru', nome: 'Baru' }],
  municipios: [{ id: 'm1', nome: 'Palmas' }, { id: 'm2', nome: 'Gurupi' }],
  pessoas: [
    { id: 'p1', nome: 'Maria da Silva', tipo: 'fisica', instituicao: 'particular' },
    { id: 'p2', nome: 'Escola Girassol', tipo: 'juridica', instituicao: 'Escola Girassol' },
    { id: 'p3', nome: 'Maria da Silva', tipo: 'fisica' },
  ],
  doacoes: [
    { id: 'd1', codigo: 'DO-2026-001', solicitante_pessoa_id: 'p1', viveiro_id: 'pal', municipio_plantio_id: 'm1', finalidade: 'Beira de rio ou nascente', area_ha: 0.5, canal: 'online', situacao: 'retirada', criado_no_aparelho_em: '2026-03-10T10:00:00Z' },
    { id: 'd2', codigo: 'DO-2026-002', solicitante_pessoa_id: 'p2', viveiro_id: 'gur', municipio_plantio_id: 'm2', finalidade: 'Escola ou quintal', area_ha: 1, canal: 'balcao', situacao: 'retirada', criado_no_aparelho_em: '2026-04-02T10:00:00Z' },
    { id: 'd3', codigo: 'DO-2026-003', solicitante_pessoa_id: 'p3', viveiro_id: 'pal', municipio_plantio_id: 'm1', finalidade: 'Beira de rio ou nascente', canal: 'online', situacao: 'enviada', criado_no_aparelho_em: '2026-04-20T10:00:00Z' },
    { id: 'd4', codigo: 'DO-2026-004', solicitante_pessoa_id: 'p2', viveiro_id: 'gur', canal: 'online', situacao: 'negada', criado_no_aparelho_em: '2026-04-25T10:00:00Z' },
    { id: 'd5', codigo: 'DO-2026-005', solicitante_pessoa_id: 'p1', viveiro_id: 'pal', situacao: 'aprovada', criado_no_aparelho_em: '2026-05-01T10:00:00Z' },
    { id: 'apagado', codigo: 'DO-2026-006', solicitante_pessoa_id: 'p1', viveiro_id: 'pal', situacao: 'enviada', excluido: true },
  ],
  doacaoItens: [
    { id: 'i1', doacao_id: 'd1', especie_id: 'ipe', qtd_pedida: 30, qtd_aprovada: 25, qtd_entregue: 20 },
    { id: 'i2', doacao_id: 'd1', especie_id: 'baru', qtd_pedida: 10, qtd_aprovada: 10, qtd_entregue: 10 },
    { id: 'i3', doacao_id: 'd2', especie_id: 'ipe', qtd_pedida: 50, qtd_aprovada: 50, qtd_entregue: 50 },
    { id: 'i4', doacao_id: 'd3', especie_id: 'baru', qtd_pedida: 15 },
    { id: 'i5', doacao_id: 'd4', especie_id: 'sem', qtd_pedida: 5, qtd_aprovada: 0 },
    { id: 'i6', doacao_id: 'd5', especie_id: 'ipe', qtd_pedida: 8, qtd_aprovada: 8 },
  ],
  retiradas: [{ id: 'r1', doacao_id: 'd1', data: '2026-03-20' }, { id: 'r2', doacao_id: 'd2', data: '2026-04-10' }],
  historicoProgramas: [{ id: 'h', doacao_id: 'd2', programa_id: 'plantandoagua01', acao: 'marcou' }],
  plantios: [{ id: 'pl1', doacao_id: 'd1' }],
  plantioItens: [{ id: 'pi1', plantio_id: 'pl1', especie_id: 'ipe', quantidade: 20 }],
  monitoramentos: [{ id: 'mo1', plantio_id: 'pl1', data: '2026-06-01', tipo: 'relato' }],
  monitoramentoItens: [{ id: 'mi1', monitoramento_id: 'mo1', especie_id: 'ipe', plantadas: 20, vivas: 18 }],
  fotos: [{ id: 'f1', entidade: 'plantio', registro_id: 'pl1' }],
};

describe('relatório dos pedidos de mudas', () => {
  const r = relatorioPedidos(d);

  it('cada pedido: quem pediu, espécies, quantidades, datas e o que aconteceu', () => {
    expect(r.linhas.map((l) => l.codigo)).toEqual(['DO-2026-005', 'DO-2026-004', 'DO-2026-003', 'DO-2026-002', 'DO-2026-001']);
    expect(r.linhas.find((l) => l.codigo === 'DO-2026-001')).toMatchObject({
      data: '2026-03-10',
      solicitante: 'Maria da Silva',
      instituicao: 'particular',
      tipo: 'Pessoa',
      canal: 'App',
      viveiro: 'CRAD PALMAS',
      municipio: 'Palmas',
      especies: 'Ipê-amarelo 30; Baru 10',
      pedidas: 40,
      aprovadas: 35,
      entregues: 30,
      retirada: '2026-03-20',
      situacao: 'retirado',
      plantio: 'comprovado',
      sobrevivencia: 90,
    });
    expect(r.linhas.find((l) => l.codigo === 'DO-2026-002')).toMatchObject({ tipo: 'Instituição', canal: 'Balcão', programa: true, plantio: 'pendente' });
  });

  it('totais e agrupamentos (para os gráficos e as tabelas)', () => {
    expect(r.totais).toMatchObject({ pedidos: 5, solicitantes: 2, pedidas: 118, aprovadas: 93, entregues: 80, atendimento: 67.8, especies: 3, municipios: 2, area_ha: 1.5 });
    expect(r.porEspecie[0]).toMatchObject({ rotulo: 'Ipê-amarelo', pedidos: 3, pedidas: 88, aprovadas: 83, entregues: 70 });
    expect(r.porEspecie.find((e) => e.chave === 'sem')?.rotulo).toBe('Especia sem nome');
    expect(r.porMes.map((m) => [m.rotulo, m.pedidos])).toEqual([['mar/26', 1], ['abr/26', 3], ['mai/26', 1]]);
    expect(r.porMunicipio[0]).toMatchObject({ rotulo: 'Gurupi', entregues: 50 });
    expect(r.porSituacao.map((s) => [s.rotulo, s.pedidos])).toEqual([['Aguardando análise', 1], ['Aprovado, aguardando retirada', 1], ['Retirado', 2], ['Recusado', 1]]);
    expect(r.porSolicitante[0]).toMatchObject({ rotulo: 'Escola Girassol · Escola Girassol', pedidos: 2, entregues: 50 });
    expect(r.plantio).toEqual({ retirados: 2, comprovados: 1, sem_fotos: 0, pendentes: 0, programa: 1 });
  });

  it('filtros: período, viveiro, situação, espécie, município, finalidade, canal, programa e busca', () => {
    expect(relatorioPedidos(d, { inicio: '2026-04-01', fim: '2026-04-30' }).linhas.map((l) => l.codigo)).toEqual(['DO-2026-004', 'DO-2026-003', 'DO-2026-002']);
    expect(relatorioPedidos(d, { viveiro: 'gur' }).totais.pedidos).toBe(2);
    expect(relatorioPedidos(d, { situacao: 'retirado' }).totais.entregues).toBe(80);
    expect(relatorioPedidos(d, { especie: 'baru' }).linhas.map((l) => l.codigo)).toEqual(['DO-2026-003', 'DO-2026-001']);
    expect(relatorioPedidos(d, { municipio: 'Palmas' }).totais.pedidos).toBe(2);
    expect(relatorioPedidos(d, { finalidade: 'Escola ou quintal' }).totais.pedidos).toBe(1);
    expect(relatorioPedidos(d, { canal: 'balcao' }).linhas.map((l) => l.codigo)).toEqual(['DO-2026-002']);
    expect(relatorioPedidos(d, { programaId: 'plantandoagua01' }).linhas.map((l) => l.codigo)).toEqual(['DO-2026-002']);
    expect(relatorioPedidos(d, { busca: 'girassol' }).totais.pedidos).toBe(2);
    expect(relatorioPedidos(d, { busca: 'do-2026-003' }).totais.pedidos).toBe(1);
    // opções vêm de todos os pedidos (não somem quando se filtra)
    expect(relatorioPedidos(d, { viveiro: 'gur' }).opcoes.municipios).toEqual(['Gurupi', 'Palmas']);
  });

  it('resumo rápido em frases', () => {
    expect(r.resumo).toEqual([
      '5 pedido(s) de 2 solicitante(s): 118 mudas pedidas e 80 entregues (67,8% do que foi pedido).',
      'Espécie mais entregue: Ipê-amarelo (70 mudas), de 3 espécie(s) no total.',
      'Município com mais mudas: Gurupi (50 entregues), de 2 município(s).',
      'Mês com mais pedidos: abr/26 (3).',
      'Quem mais recebeu: Escola Girassol · Escola Girassol (50 mudas em 2 pedido(s)).',
      'Para fazer: 1 pedido(s) aguardando análise e 1 aprovado(s) aguardando a retirada.',
      'Plantio: 1 de 2 pedido(s) retirado(s) com plantio comprovado por fotos; 0 ainda sem comprovar (1 do Plantando Água não precisam).',
      '1 pedido(s) recusado(s) e 0 com o prazo de retirada vencido.',
      'Área informada para plantio: 1,5 ha.',
    ]);
    expect(relatorioPedidos(d, { busca: 'ninguém' }).resumo).toEqual(['Nenhum pedido com estes filtros.']);
  });

  it('rótulos', () => {
    expect(rotuloMes('2026-11')).toBe('nov/26');
    expect(grupoSituacao('aprovada_parcial')).toBe('aprovado');
    expect(grupoSituacao('expirada')).toBe('vencido');
  });
});

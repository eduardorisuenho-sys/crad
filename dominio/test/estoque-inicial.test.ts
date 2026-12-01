import { describe, expect, it } from 'vitest';
import { colecao } from '../src/esquema';
import { codigoEstoqueInicial, lerCodigo, proximoCodigoEstoqueInicial, proximoCodigoLoteMudas } from '../src/codigos';
import { bloqueiosEstoqueInicial, lotesParaLiberar, somarMeses, lerFase, modeloPlanilhaEstoque, planejarEstoqueInicial } from '../src/estoque-inicial';
import { matrizPadrao, normalizarMatriz } from '../src/permissoes';
import { violacaoRegra } from '../src/regras-escrita';
import { montarRastreio } from '../src/catalogo';
import type { ContextoUsuario } from '../src/acesso';

// Espécies de teste (fictícias).
const especies = [
  { id: 'e1', nome_cientifico: 'Ficticia alfa' },
  { id: 'e2', nome_cientifico: 'Ficticia beta' },
];
const populares = [{ id: 'n1', especie_id: 'e1', nome: 'Árvore-alfa' }];
const ctx = (perfis: string[], extra: Partial<ContextoUsuario> = {}): ContextoUsuario => ({ id: 'u', gestorGeral: false, solicitante: false, perfisPorViveiro: { v1: perfis as never }, permissoes: matrizPadrao(), ...extra });

describe('estoque inicial (mudas que já estavam no viveiro)', () => {
  it('código próprio LM-AAAA-I-NNN, sem misturar com os lotes de semeadura', () => {
    expect(codigoEstoqueInicial(2026, 7)).toBe('LM-2026-I-007');
    expect(lerCodigo('lm-2026-i-007')).toMatchObject({ tipo: 'LM', ano: 2026, numero: 7, inicial: true });
    expect(proximoCodigoEstoqueInicial(2026, ['LM-2026-I-001', 'LM-2026-I-004', 'LM-2025-I-009', 'LM-2026-004-A'])).toBe('LM-2026-I-005');
    expect(proximoCodigoLoteMudas('LS-2026-001', ['LM-2026-I-001', 'LM-2026-001-A'])).toBe('LM-2026-001-B');
  });

  it('lê a planilha: nome científico ou popular, linha de exemplo ignorada, tudo entra pronto para doação', () => {
    const linhas = [
      ['Espécie', 'Quantidade', 'Canteiro', 'Observação'],
      ...modeloPlanilhaEstoque().slice(1),
      ['arvore alfa', '1.200', 'C3', ''],
      ['FICTICIA BETA', 40, '', 'sacos grandes'],
      ['Desconhecida', 5, '', ''],
      ['Ficticia alfa', 'muitas', '', ''],
      ['', '', '', ''],
    ];
    const r = planejarEstoqueInicial(linhas, especies, populares);
    expect(r.itens).toEqual([
      { especie_id: 'e1', quantidade: 1200, fase: 'pronta', canteiro: 'C3', observacao: undefined, linha: 4 },
      { especie_id: 'e2', quantidade: 40, fase: 'pronta', canteiro: undefined, observacao: 'sacos grandes', linha: 5 },
    ]);
    expect(r.erros).toHaveLength(2);
    expect(r.erros[0]).toMatch(/Linha 6: espécie "Desconhecida" não encontrada/);
    expect(r.erros[1]).toMatch(/Linha 7: quantidade inválida/);
    // planilha antiga com a coluna Fase: a coluna é ignorada
    expect(planejarEstoqueInicial([['Espécie', 'Quantidade', 'Fase'], ['Ficticia alfa', 3, 'Crescimento']], especies, []).itens[0].fase).toBe('pronta');
    expect(planejarEstoqueInicial([['Nome', 'Qtd']], especies, []).erros).toEqual([]);
    expect(planejarEstoqueInicial([['A', 'B']], especies, []).erros[0]).toMatch(/colunas/);
  });

  it('fase e bloqueios', () => {
    expect(lerFase('')).toBe('pronta');
    expect(lerFase('Germinação')).toBe('germinacao');
    expect(lerFase('xx')).toBeNull();
    expect(bloqueiosEstoqueInicial([{ quantidade: 0, fase: 'pronta' }])).toEqual(['Informe a quantidade de pelo menos uma espécie.']);
    expect(bloqueiosEstoqueInicial([{ quantidade: 2.5, fase: 'pronta' }])).toContain('Use números inteiros nas quantidades.');
  });

  it('regras: semeadura exige lote de sementes; estoque inicial exige permissão', () => {
    const lote = { id: 'l', viveiro_id: 'v1', especie_id: 'e1', codigo: 'LM-P-AB-1' };
    expect(violacaoRegra(colecao('lote_mudas'), null, lote, ctx(['viveirista']))).toMatch(/lote de sementes/);
    expect(violacaoRegra(colecao('lote_mudas'), null, { ...lote, origem: 'estoque_inicial' }, ctx(['viveirista']))).toBeNull();
    expect(violacaoRegra(colecao('lote_mudas'), null, { ...lote, origem: 'estoque_inicial' }, ctx(['coletor']))).toMatch(/já estavam no viveiro/);
    const semPermissao = ctx(['viveirista'], { permissoes: normalizarMatriz({ estoque_inicial: ['gestor'] }) });
    expect(violacaoRegra(colecao('lote_mudas'), null, { ...lote, origem: 'estoque_inicial' }, semPermissao)).toMatch(/já estavam no viveiro/);
  });

  it('rastreio público diz que a origem não foi registrada (sem inventar árvores)', () => {
    const r = montarRastreio({ id: 'l', codigo: 'LM-2026-I-001', viveiro_id: 'v', fase_atual: 'pronta', origem: 'estoque_inicial' }, { viveiros: [{ id: 'v', nome: 'Viveiro Um' }], lotesSementes: [], ligacoes: [], coletas: [], matrizes: [], municipios: [] });
    expect(r.lote_mudas.estoque_inicial).toBe(true);
    expect(r.lote_sementes).toBeUndefined();
  });
});

describe('mudas que ainda não estão prontas: entram sozinhas para doação na data indicada', () => {
  it('planilha: coluna "Pronta em" vazia (já prontas), com o dia ou "N meses"', () => {
    const hoje = '2026-12-01';
    const linhas = [
      ['Espécie', 'Quantidade', 'Pronta em'],
      ['arvore alfa', 10, ''],
      ['arvore alfa', 20, '15/03/2027'],
      ['arvore alfa', 30, '3 meses'],
      ['arvore alfa', 40, 46447], // data do Excel: 01/03/2027
      ['arvore alfa', 50, '01/11/2026'],
      ['arvore alfa', 60, 'logo'],
    ];
    const r = planejarEstoqueInicial(linhas, especies, populares, hoje);
    expect(r.itens.map((i) => [i.quantidade, i.fase, i.pronta_em])).toEqual([
      [10, 'pronta', undefined],
      [20, 'crescimento', '2027-03-15'],
      [30, 'crescimento', '2027-03-01'],
      [40, 'crescimento', '2027-03-01'],
    ]);
    expect(r.erros).toEqual(['Linha 6: a data em que ficam prontas precisa ser depois de hoje (deixe vazio se já estão prontas).', 'Linha 7: "logo" não é uma data (use dd/mm/aaaa ou "3 meses").']);
    expect(bloqueiosEstoqueInicial(r.itens, hoje)).toEqual([]);
  });

  it('quem registra diz quando ficam prontas (depois de hoje)', () => {
    const hoje = '2026-11-23';
    expect(bloqueiosEstoqueInicial([{ quantidade: 10, fase: 'crescimento' }], hoje)).toEqual(['Diga quando as mudas ficam prontas para ir ao campo.']);
    expect(bloqueiosEstoqueInicial([{ quantidade: 10, fase: 'crescimento', pronta_em: '2026-11-23' }], hoje)[0]).toMatch(/^A data em que ficam prontas precisa ser depois de hoje/);
    expect(bloqueiosEstoqueInicial([{ quantidade: 10, fase: 'crescimento', pronta_em: '2027-02-23' }], hoje)).toEqual([]);
    expect(bloqueiosEstoqueInicial([{ quantidade: 10, fase: 'pronta' }], hoje)).toEqual([]);
  });

  it('daqui a N meses (fim de mês não pula para o outro mês)', () => {
    expect(somarMeses('2026-11-23', 3)).toBe('2027-02-23');
    expect(somarMeses('2026-11-30', 3)).toBe('2027-02-28');
    expect(somarMeses('2026-12-15', 1)).toBe('2027-01-15');
  });

  it('libera só os lotes que chegaram à data, ainda não prontos e ativos', () => {
    const lotes = [
      { id: 'chegou', fase_atual: 'crescimento', situacao: 'ativo', pronta_em: '2027-02-23 00:00:00.000Z' },
      { id: 'antes', fase_atual: 'crescimento', situacao: 'ativo', pronta_em: '2027-01-10' },
      { id: 'depois', fase_atual: 'crescimento', situacao: 'ativo', pronta_em: '2027-02-24' },
      { id: 'ja-pronta', fase_atual: 'pronta', situacao: 'ativo', pronta_em: '2027-01-01' },
      { id: 'sem-data', fase_atual: 'crescimento', situacao: 'ativo' },
      { id: 'encerrado', fase_atual: 'crescimento', situacao: 'encerrado', pronta_em: '2027-01-01' },
      { id: 'apagado', fase_atual: 'crescimento', situacao: 'ativo', pronta_em: '2027-01-01', excluido: true },
    ];
    expect(lotesParaLiberar(lotes, '2027-02-23').map((l) => l.id)).toEqual(['chegou', 'antes']);
  });
});

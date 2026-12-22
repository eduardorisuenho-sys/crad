import { describe, expect, it } from 'vitest';
import { podeEscrever, podeLer } from '../src/acesso';
import { aReporAlmox, faltasNaEntrega, itensComSaldo, itensDoPedido, listaCompras, quantidadeAlmox, relatorioAlmox, saldosAlmox, situacaoItemAlmox, somaPorUnidade } from '../src/almox';
import { codigoAlmox, formatarCodigo, lerCodigo } from '../src/codigos';
import { colecao } from '../src/esquema';
import { notificacaoPara } from '../src/notificacoes';
import { violacaoRegra } from '../src/regras-escrita';
import { celulaEditavel, FUNCIONALIDADES, normalizarMatriz, temPermissao } from '../src/permissoes';
import type { ContextoUsuario } from '../src/acesso';
import { gestorGeral, VIV_PALMAS, viveiristaPalmas } from './apoio';

const almoxarife: ContextoUsuario = { id: 'usralmoxarife01', gestorGeral: false, solicitante: false, perfisPorViveiro: {}, almox: 'almoxarife' };
const pede: ContextoUsuario = { id: 'usrpedealmox001', gestorGeral: false, solicitante: false, perfisPorViveiro: {}, almox: 'pede_almox' };
const gestorPalmas: ContextoUsuario = { id: 'usrgestorpalmas', gestorGeral: false, solicitante: false, perfisPorViveiro: { [VIV_PALMAS]: ['gestor'] } };

const item = (id: string, nome: string, minimo: number, unidade = 'unidade', categoria = 'insumo') => ({ id, nome, minimo, unidade, categoria, codigo: `AL-000${id.slice(-1)}`, ativo: true });
const mov = (item_id: string, tipo: string, quantidade: number, extra: Record<string, unknown> = {}) => ({ id: `m${Math.random()}`, item_id, tipo, quantidade, criado_no_aparelho_em: '2026-12-05T10:00:00Z', ...extra });

describe('almoxarifado: saldo e situação', () => {
  it('saldo = entradas − saídas ± acertos', () => {
    const s = saldosAlmox([mov('i1', 'entrada', 10), mov('i1', 'saida', 3), mov('i1', 'acerto', -2), mov('i2', 'entrada', 5), { ...mov('i2', 'entrada', 99), excluido: true }]);
    expect(s.get('i1')).toBe(5);
    expect(s.get('i2')).toBe(5);
  });

  it('situação pelo mínimo', () => {
    expect(situacaoItemAlmox(0, 10)).toBe('acabou');
    expect(situacaoItemAlmox(4, 10)).toBe('abaixo');
    expect(situacaoItemAlmox(11, 10)).toBe('perto');
    expect(situacaoItemAlmox(50, 10)).toBe('tem');
    expect(situacaoItemAlmox(3, 0)).toBe('tem');
  });

  it('lista de compras: acabou e abaixo do mínimo, com quanto comprar', () => {
    const itens = itensComSaldo([item('i1', 'Luva de raspa', 10, 'par', 'epi'), item('i2', 'Tubete', 100), item('i3', 'Enxada', 2, 'unidade', 'ferramenta')], [mov('i1', 'entrada', 6), mov('i3', 'entrada', 8)]);
    const c = listaCompras(itens);
    expect(c.map((i) => i.nome)).toEqual(['Tubete', 'Luva de raspa']);
    expect(c[1].comprar).toBe(4);
    expect(quantidadeAlmox(4, 'par')).toBe('4 pares');
    expect(somaPorUnidade([{ quantidade: 2, unidade: 'saco' }, { quantidade: 3, unidade: 'saco' }, { quantidade: 1, unidade: 'par' }])).toBe('5 sacos, 1 par');
  });

  it('o que sai entra na lista de compras até ser reposto, mesmo sem mínimo', () => {
    const em = (h: string) => ({ criado_no_aparelho_em: `2026-12-22T${h}:00Z` });
    const saida = { ...mov('i1', 'saida', 1, em('09:00')), id: 'sai1' };
    const base = [mov('i1', 'entrada', 10, em('08:00')), saida, mov('i1', 'saida', 2, em('10:00'))];
    const comprar = (movs: typeof base) => listaCompras(itensComSaldo([item('i1', 'Isqueiro', 0)], movs)).map((i) => i.comprar);
    expect(comprar(base.slice(0, 1))).toEqual([]);
    expect(comprar(base)).toEqual([3]);
    expect(comprar([...base, mov('i1', 'entrada', 1, em('11:00'))])).toEqual([2]);
    // comprou a mais: sai da lista e não fica crédito para a próxima saída
    const reposto = [...base, mov('i1', 'entrada', 20, em('11:00'))];
    expect(comprar(reposto)).toEqual([]);
    expect(comprar([...reposto, mov('i1', 'saida', 1, em('12:00'))])).toEqual([1]);
    // saída desfeita não conta; acerto de contagem não é saída
    expect(aReporAlmox([...base, mov('i1', 'acerto', 1, { ...em('12:00'), estorno_de: 'sai1' }), mov('i1', 'acerto', -4, em('13:00'))]).get('i1')).toBe(2);
    // com mínimo, vale o maior: 12 − 7 = 5
    expect(listaCompras(itensComSaldo([item('i1', 'Isqueiro', 12)], base))[0].comprar).toBe(5);
  });

  it('entrega não passa do aprovado nem do saldo', () => {
    const itens = itensDoPedido({ id: 'p', itens: [{ item_id: 'i1', nome: 'Luva', unidade: 'par', pedida: 10, aprovada: 6 }] });
    expect(faltasNaEntrega(itens, { i1: 6 }, new Map([['i1', 20]]))).toEqual([]);
    expect(faltasNaEntrega(itens, { i1: 7 }, new Map([['i1', 20]]))[0]).toContain('foram aprovadas 6 pares');
    expect(faltasNaEntrega(itens, { i1: 6 }, new Map([['i1', 2]]))[0]).toContain('o almoxarifado tem 2 pares');
  });
});

describe('almoxarifado: códigos', () => {
  it('AL-0027, MA-2026-0154, PA-2026-0031 e provisórios', () => {
    expect(codigoAlmox('AL', 0, 27)).toBe('AL-0027');
    expect(formatarCodigo('MA', 2026, 154)).toBe('MA-2026-0154');
    expect(formatarCodigo('PA', 2026, 31)).toBe('PA-2026-0031');
    expect(lerCodigo('PA-2026-0031')).toMatchObject({ tipo: 'PA', ano: 2026, numero: 31, provisorio: false });
    expect(lerCodigo('AL-0027')).toMatchObject({ tipo: 'AL', numero: 27 });
    expect(lerCodigo('MA-P-AB12-3')?.provisorio).toBe(true);
  });
});

describe('almoxarifado: quem vê e quem grava', () => {
  const pedidoMeu = { id: 'p1', solicitante_usuario_id: pede.id };
  const pedidoOutro = { id: 'p2', solicitante_usuario_id: 'outro0000000000' };

  it('quem pede vê só os próprios pedidos e não grava itens', () => {
    expect(podeLer(pede, colecao('almox_pedido'), pedidoMeu)).toBe(true);
    expect(podeLer(pede, colecao('almox_pedido'), pedidoOutro)).toBe(false);
    expect(podeLer(pede, colecao('almox_item'), { id: 'i' })).toBe(true);
    expect(podeEscrever(pede, colecao('almox_item'), { id: 'i' })).toBe(false);
    expect(podeEscrever(pede, colecao('almox_mov'), { id: 'm' })).toBe(false);
  });

  it('almoxarife grava itens e movimentações e vê todos os pedidos', () => {
    expect(podeEscrever(almoxarife, colecao('almox_item'), { id: 'i' })).toBe(true);
    expect(podeEscrever(almoxarife, colecao('almox_mov'), { id: 'm' })).toBe(true);
    expect(podeLer(almoxarife, colecao('almox_pedido'), pedidoOutro)).toBe(true);
  });

  it('gestor vê tudo e não muda nada; viveirista só entra com o acesso dado a ele', () => {
    expect(podeLer(gestorPalmas, colecao('almox_item'), { id: 'i' })).toBe(true);
    expect(podeEscrever(gestorPalmas, colecao('almox_item'), { id: 'i' })).toBe(false);
    expect(podeLer(gestorPalmas, colecao('almox_pedido'), { id: 'p', solicitante_usuario_id: 'outro' })).toBe(true);
    expect(podeEscrever(gestorPalmas, colecao('almox_pedido'), { id: 'p', solicitante_usuario_id: gestorPalmas.id })).toBe(false);
    expect(podeLer(viveiristaPalmas, colecao('almox_item'), { id: 'i' })).toBe(false);
    const comAcesso: ContextoUsuario = { ...viveiristaPalmas, almox: 'pede_almox' };
    expect(podeLer(comAcesso, colecao('almox_item'), { id: 'i' })).toBe(true);
    expect(podeEscrever(comAcesso, colecao('almox_item'), { id: 'i' })).toBe(false);
    expect(podeLer(comAcesso, colecao('almox_pedido'), { id: 'p', solicitante_usuario_id: 'outro' })).toBe(false);
    expect(podeEscrever(comAcesso, colecao('almox_pedido'), { id: 'p', solicitante_usuario_id: comAcesso.id })).toBe(true);
    // o viveirista continua vendo os pedidos de mudas do viveiro inteiro (fora do almoxarifado nada muda)
    expect(podeLer(viveiristaPalmas, colecao('doacao'), { id: 'd', viveiro_id: VIV_PALMAS, solicitante_usuario_id: 'x' })).toBe(true);
  });

  it('tabela de permissões: linhas do almoxarifado, administrador muda; gestor só olha por padrão', () => {
    expect(temPermissao(gestorPalmas, 'almox_ver_tudo')).toBe(true);
    expect(temPermissao(gestorPalmas, 'almox_cadastrar')).toBe(false);
    expect(temPermissao(gestorPalmas, 'almox_aprovar')).toBe(false);
    expect(temPermissao(viveiristaPalmas, 'almox_pedir')).toBe(false);
    expect(temPermissao(viveiristaPalmas, 'almox_ver_tudo')).toBe(false);
    expect(temPermissao(almoxarife, 'almox_cadastrar')).toBe(true);
    expect(temPermissao(almoxarife, 'almox_entregar')).toBe(true);
    expect(temPermissao(pede, 'almox_pedir')).toBe(true);
    expect(temPermissao(pede, 'almox_cadastrar')).toBe(false);
    // o gestor só olha: nem a tabela dá a ele o poder de mexer no estoque
    const m = normalizarMatriz({ almox_cadastrar: ['almoxarife', 'gestor'] });
    expect(temPermissao({ ...gestorPalmas, permissoes: m }, 'almox_cadastrar')).toBe(false);
    // perfis do almoxarifado não ganham nada fora dele
    expect(celulaEditavel(FUNCIONALIDADES.find((f) => f.chave === 'producao')!, 'almoxarife')).toBe(false);
    expect(celulaEditavel(FUNCIONALIDADES.find((f) => f.chave === 'almox_pedir')!, 'coletor')).toBe(false);
  });

  it('quem autoriza pedidos: vê tudo, autoriza, é avisado, mas não mexe no estoque nem no resto do app', () => {
    const autoriza: ContextoUsuario = { id: 'usrautoriza0001', gestorGeral: false, solicitante: false, perfisPorViveiro: {}, almox: '', almoxAutoriza: true };
    expect(temPermissao(autoriza, 'almox_aprovar')).toBe(true);
    expect(temPermissao(autoriza, 'almox_cadastrar')).toBe(false);
    expect(temPermissao(autoriza, 'aprovar_doacao')).toBe(false);
    expect(podeLer(autoriza, colecao('almox_pedido'), { id: 'p', solicitante_usuario_id: 'outro' })).toBe(true);
    expect(podeEscrever(autoriza, colecao('almox_item'), { id: 'i' })).toBe(false);
    expect(podeLer(autoriza, colecao('dados_pessoais'), { id: 'z' })).toBe(false);
    expect(podeLer(autoriza, colecao('matriz'), { id: 'm', viveiro_id: VIV_PALMAS })).toBe(false);
    expect(notificacaoPara('almox_pedido', undefined, { id: 'p', codigo: 'PA-1', situacao: 'enviado', solicitante_usuario_id: 'outro' }, autoriza)?.titulo).toBe('Novo pedido ao almoxarifado');
  });

  it('o perfil do almoxarifado não abre o resto do app (LGPD)', () => {
    expect(podeLer(pede, colecao('doacao'), { id: 'd', viveiro_id: VIV_PALMAS, solicitante_usuario_id: 'x' })).toBe(false);
    expect(podeLer(almoxarife, colecao('dados_pessoais'), { id: 'z' })).toBe(false);
    expect(podeLer(pede, colecao('matriz'), { id: 'm', viveiro_id: VIV_PALMAS })).toBe(false);
  });
});

describe('almoxarifado: regras do pedido', () => {
  const col = colecao('almox_pedido');
  const novo = { id: 'p', solicitante_usuario_id: pede.id, destino: 'CRAD Palmas', situacao: 'enviado', itens: [{ item_id: 'i1', nome: 'Luva', unidade: 'par', pedida: 2 }] };

  it('cada um faz o próprio pedido, com itens', () => {
    expect(violacaoRegra(col, null, novo, pede)).toBeNull();
    expect(violacaoRegra(col, null, { ...novo, solicitante_usuario_id: 'outro' }, pede)).toContain('próprio pedido');
    expect(violacaoRegra(col, null, { ...novo, itens: [] }, pede)).toContain('Escolha os itens');
    expect(violacaoRegra(col, null, { ...novo, situacao: 'aprovado' }, pede)).toContain('começa como enviado');
  });

  it('aprovar e entregar só com internet (rota do servidor); cancelar só o dono e antes da entrega', () => {
    expect(violacaoRegra(col, novo, { ...novo, situacao: 'aprovado' }, gestorGeral)).toContain('com internet');
    expect(violacaoRegra(col, novo, { ...novo, situacao: 'cancelado' }, pede)).toBeNull();
    expect(violacaoRegra(col, { ...novo, situacao: 'aprovado' }, { ...novo, situacao: 'cancelado', itens: [...novo.itens] }, pede)).toBeNull();
    expect(violacaoRegra(col, { ...novo, situacao: 'entregue' }, { ...novo, situacao: 'cancelado' }, pede)).toContain('não pode mais ser cancelado');
    expect(violacaoRegra(col, novo, { ...novo, situacao: 'cancelado' }, almoxarife)).toContain('Só quem fez o pedido');
    expect(violacaoRegra(col, { ...novo, situacao: 'aprovado' }, { ...novo, situacao: 'aprovado', itens: [{ ...novo.itens[0], pedida: 9 }] }, pede)).toContain('não mudam mais');
  });

  it('movimentação: quantidade, motivo do acerto e destino da saída', () => {
    const m = colecao('almox_mov');
    expect(violacaoRegra(m, null, { item_id: 'i', tipo: 'entrada', quantidade: 0 }, almoxarife)).toContain('quantidade');
    expect(violacaoRegra(m, null, { item_id: 'i', tipo: 'acerto', quantidade: -2 }, almoxarife)).toContain('motivo');
    expect(violacaoRegra(m, null, { item_id: 'i', tipo: 'saida', quantidade: 2 }, almoxarife)).toContain('para onde');
    expect(violacaoRegra(m, null, { item_id: 'i', tipo: 'saida', quantidade: 2, destino: 'CRAD Palmas' }, almoxarife)).toBeNull();
  });
});

describe('almoxarifado: avisos', () => {
  const p = { id: 'p1', codigo: 'PA-2026-0001', solicitante_usuario_id: pede.id, solicitante_nome: 'Ana', destino: 'CRAD Palmas', situacao: 'enviado', criado_por: pede.id, atualizado_por: pede.id };
  it('pedido novo avisa o administrador; aprovado avisa quem pediu e o almoxarife', () => {
    expect(notificacaoPara('almox_pedido', undefined, p, gestorGeral)?.titulo).toBe('Novo pedido ao almoxarifado');
    expect(notificacaoPara('almox_pedido', undefined, p, almoxarife)).toBeNull();
    const aprovado = { ...p, situacao: 'aprovado', atualizado_por: gestorGeral.id };
    expect(notificacaoPara('almox_pedido', p, aprovado, pede)?.tipo).toBe('bom');
    expect(notificacaoPara('almox_pedido', p, aprovado, almoxarife)?.titulo).toContain('separe o material');
    expect(notificacaoPara('almox_pedido', aprovado, { ...aprovado, situacao: 'entregue', atualizado_por: almoxarife.id }, pede)?.titulo).toBe('Material entregue');
    expect(notificacaoPara('almox_pedido', p, { ...p, situacao: 'recusado', atualizado_por: gestorGeral.id }, pede)?.tipo).toBe('atencao');
  });
});

describe('almoxarifado: relatórios', () => {
  const dados = {
    hoje: '2026-12-20',
    itens: [item('i1', 'Luva de raspa', 10, 'par', 'epi'), item('i2', 'Tubete 290', 500)],
    movs: [
      mov('i1', 'entrada', 20, { codigo: 'MA-2026-0001', criado_no_aparelho_em: '2026-11-03T10:00:00Z' }),
      mov('i2', 'entrada', 1200, { codigo: 'MA-2026-0002', criado_no_aparelho_em: '2026-11-03T10:00:00Z' }),
      mov('i2', 'saida', 1200, { codigo: 'MA-2026-0003', destino: 'CRAD Palmas', criado_no_aparelho_em: '2026-12-05T10:00:00Z' }),
      mov('i1', 'saida', 5, { codigo: 'MA-2026-0004', destino: 'CRAD Gurupi', criado_no_aparelho_em: '2026-12-06T10:00:00Z' }),
    ],
    pedidos: [
      { id: 'p1', codigo: 'PA-2026-0001', solicitante_nome: 'Ana', destino: 'CRAD Palmas', situacao: 'entregue', enviado_em: '2026-12-01T10:00:00Z', analisado_em: '2026-12-02T10:00:00Z', itens: [{ item_id: 'i2', nome: 'Tubete 290', pedida: 1500, aprovada: 1200, entregue: 1200 }] },
      { id: 'p2', codigo: 'PA-2026-0002', solicitante_nome: 'Bia', destino: 'CRAD Gurupi', situacao: 'enviado', enviado_em: '2026-12-10T10:00:00Z', itens: [{ item_id: 'i1', nome: 'Luva de raspa', pedida: 4 }] },
    ],
  };

  it('estoque e compras com total', () => {
    const e = relatorioAlmox('estoque', dados);
    expect(e.tabelas[0].linhas).toHaveLength(2);
    expect(String(e.tabelas[0].total[0])).toBe('Total: 2 itens');
    const c = relatorioAlmox('compras', dados);
    expect(c.tabelas[0].linhas.map((l) => l[1])).toEqual(['Tubete 290', 'Luva de raspa']);
    expect(c.resumo[0]).toContain('Tubete 290 (acabou: comprar');
  });

  it('saídas, entradas e consumo filtram por período e destino', () => {
    const s = relatorioAlmox('saidas', dados, { de: '2026-12-01', ate: '2026-12-31' });
    expect(s.tabelas[0].linhas).toHaveLength(2);
    expect(s.tabelas[0].total[3]).toBe('5 pares, 1.200 unidades');
    expect(relatorioAlmox('saidas', dados, { destino: 'palmas' }).tabelas[0].linhas).toHaveLength(1);
    expect(relatorioAlmox('entradas', dados, { de: '2026-12-01' }).tabelas[0].linhas).toHaveLength(0);
    const consumo = relatorioAlmox('consumo', dados);
    expect(consumo.tabelas[0].linhas.map((l) => l[0])).toEqual(['CRAD Gurupi', 'CRAD Palmas']);
  });

  it('pedidos: pedido × aprovado × entregue e o que espera o administrador', () => {
    const p = relatorioAlmox('pedidos', dados);
    expect(p.tabelas[0].total.slice(5, 8)).toEqual(['1.504', '1.200', '1.200']);
    expect(p.resumo.join(' ')).toContain('1 pedido espera a autorização');
    expect(p.cartoes[3].valor).toBe('1 dia');
  });
});

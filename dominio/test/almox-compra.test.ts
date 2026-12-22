import { describe, expect, it } from 'vitest';
import { podeEscrever, podeLer, type ContextoUsuario } from '../src/acesso';
import { itensComSaldo, listaCompras, relatorioAlmox } from '../src/almox';
import { lerLinkColado, linkSeguro, nomeDoLink } from '../src/almox-compra';
import { painelAlmox } from '../src/almox-gestao';
import { colecao } from '../src/esquema';
import { notificacaoPara } from '../src/notificacoes';
import { pendenciasAlmox } from '../src/pendencias';
import { celulaEditavel, FUNCIONALIDADES, normalizarMatriz, temPermissao } from '../src/permissoes';
import { violacaoRegra } from '../src/regras-escrita';
import { gestorGeral, VIV_PALMAS, viveiristaPalmas } from './apoio';

const col = colecao('almox_compra');
const com = (id: string, perfis: ('gestor' | 'coletor')[]): ContextoUsuario => ({ id, gestorGeral: false, solicitante: false, perfisPorViveiro: { [VIV_PALMAS]: perfis } });
const gestor = com('usrgestorpalmas', ['gestor']);
const coletor = com('usrcoletor00001', ['coletor']);
const almoxarife: ContextoUsuario = { id: 'usralmoxarife01', gestorGeral: false, solicitante: false, perfisPorViveiro: {}, almox: 'almoxarife' };
const solicitante: ContextoUsuario = { id: 'usrsolicita0001', gestorGeral: false, solicitante: true, perfisPorViveiro: {} };
const pedido = (dono: string, extra: Record<string, unknown> = {}) => ({ id: 'c1', codigo: 'PC-2026-0001', solicitante_usuario_id: dono, solicitante_nome: 'João', nome: 'Colher de pedreiro', descricao: 'Nº 8', link: 'https://loja.com/x', quantidade: 5, quantidade_pedida: 5, unidade: 'unidade', situacao: 'enviado', enviado_em: '2026-12-20', ...extra });

describe('link do produto', () => {
  it('tira o nome do endereço do Mercado Livre, sem abrir a página', () => {
    expect(nomeDoLink('https://produto.mercadolivre.com.br/MLB-3412345678-colher-de-pedreiro-tramontina-8-cabo-madeira-_JM#polycard_client=search')).toBe('Colher de pedreiro tramontina 8 cabo madeira');
    expect(nomeDoLink('https://www.mercadolivre.com.br/colher-pedreiro-canto-reto-9/p/MLB19912345?pdp_filters=item_id')).toBe('Colher pedreiro canto reto 9');
    expect(nomeDoLink('https://mercadolivre.com/sec/1aB2cD3')).toBe('');
    expect(nomeDoLink('https://loja.com/p%C3%A1-de-bico%')).toBe('P%c3%a1 de bico%');
  });
  it('aceita o texto do "Compartilhar" e recusa endereço perigoso', () => {
    expect(lerLinkColado('Colher de Pedreiro 8 Pol https://mercadolivre.com/sec/1aB2cD3')).toEqual({ link: 'https://mercadolivre.com/sec/1aB2cD3', nome: 'Colher de Pedreiro 8 Pol' });
    expect(lerLinkColado('https://www.mercadolivre.com.br/colher-pedreiro/p/MLB1?pdp=2#x').link).toBe('https://www.mercadolivre.com.br/colher-pedreiro/p/MLB1');
    expect(lerLinkColado('https://loja.com/produto?id=7').link).toBe('https://loja.com/produto?id=7');
    expect(lerLinkColado('colher')).toEqual({ link: '', nome: '' });
    expect(linkSeguro('javascript:alert(1)')).toBe('');
    expect(linkSeguro('https://a.com/" onclick="x')).toBe('');
  });
});

describe('pedido de compra: quem pode o quê', () => {
  it('viveirista, coletor e gestor pedem; o solicitante de mudas não', () => {
    for (const c of [viveiristaPalmas, coletor, gestor, almoxarife]) {
      expect(temPermissao(c, 'almox_comprar')).toBe(true);
      expect(podeEscrever(c, col, pedido(c.id))).toBe(true);
      expect(violacaoRegra(col, null, pedido(c.id), c)).toBeNull();
    }
    expect(temPermissao(solicitante, 'almox_comprar')).toBe(false);
    expect(podeEscrever(solicitante, col, pedido(solicitante.id))).toBe(false);
    expect(violacaoRegra(col, null, pedido('outro'), coletor)).toMatch(/próprio pedido/);
    expect(violacaoRegra(col, null, pedido(coletor.id, { situacao: 'aprovado' }), coletor)).toMatch(/começa como enviado/);
    expect(violacaoRegra(col, null, pedido(coletor.id, { quantidade: 0 }), coletor)).toMatch(/quantidade/);
    expect(violacaoRegra(col, null, pedido(coletor.id, { link: 'javascript:alert(1)' }), coletor)).toMatch(/link/);
  });
  it('viveirista e coletor veem só os próprios; gestor e almoxarife veem todos', () => {
    expect(podeLer(coletor, col, pedido(coletor.id))).toBe(true);
    expect(podeLer(coletor, col, pedido('outro'))).toBe(false);
    expect(podeLer(viveiristaPalmas, col, pedido('outro'))).toBe(false);
    expect(podeLer(gestor, col, pedido('outro'))).toBe(true);
    expect(podeLer(almoxarife, col, pedido('outro'))).toBe(true);
    expect(podeLer(solicitante, col, pedido('outro'))).toBe(false);
  });
  it('só o administrador edita e aprova; a quantidade pedida fica guardada', () => {
    const antes = pedido(gestor.id);
    for (const c of [gestor, almoxarife, { ...gestor, almoxAutoriza: true }]) {
      expect(violacaoRegra(col, antes, { ...antes, situacao: 'aprovado' }, c)).toMatch(/Só o administrador/);
      expect(violacaoRegra(col, antes, { ...antes, quantidade: 9 }, c)).toMatch(/Só o administrador/);
    }
    expect(violacaoRegra(col, antes, { ...antes, nome: 'Colher nº 9', quantidade: 3, situacao: 'aprovado' }, gestorGeral)).toBeNull();
    expect(violacaoRegra(col, antes, { ...antes, quantidade_pedida: 3 }, gestorGeral)).toMatch(/não mudam/);
    expect(violacaoRegra(col, antes, { ...antes, situacao: 'recusado' }, gestorGeral)).toMatch(/motivo/);
    expect(violacaoRegra(col, antes, { ...antes, excluido: true }, gestor)).toMatch(/exclui/);
  });
  it('quem pediu cancela antes da análise; o almoxarife só registra a chegada do aprovado', () => {
    const enviado = pedido(coletor.id);
    const aprovado = pedido(coletor.id, { situacao: 'aprovado' });
    expect(violacaoRegra(col, enviado, { ...enviado, situacao: 'cancelado' }, coletor)).toBeNull();
    expect(violacaoRegra(col, aprovado, { ...aprovado, situacao: 'cancelado' }, coletor)).toMatch(/Só o administrador/);
    expect(violacaoRegra(col, aprovado, { ...aprovado, situacao: 'comprado', item_id: 'i1' }, almoxarife)).toBeNull();
    expect(violacaoRegra(col, aprovado, { ...aprovado, situacao: 'comprado' }, almoxarife)).toMatch(/chegada/);
    expect(violacaoRegra(col, enviado, { ...enviado, situacao: 'comprado', item_id: 'i1' }, almoxarife)).toMatch(/já foi concluído/);
    const chegou = { ...aprovado, situacao: 'comprado', item_id: 'i1' };
    expect(violacaoRegra(col, chegou, { ...chegou, quantidade: 1 }, gestorGeral)).toMatch(/já foi concluído/);
  });
  it('tabela de permissões: dá para tirar de um perfil, nunca dar ao solicitante; aprovar é só do administrador', () => {
    const f = FUNCIONALIDADES.find((x) => x.chave === 'almox_comprar')!;
    expect(celulaEditavel(f, 'coletor')).toBe(true);
    expect(celulaEditavel(f, 'solicitante')).toBe(false);
    const semColetor = { ...coletor, permissoes: normalizarMatriz({ almox_comprar: ['viveirista', 'solicitante'] }) };
    expect(temPermissao(semColetor, 'almox_comprar')).toBe(false);
    expect(podeEscrever(semColetor, col, pedido(coletor.id))).toBe(false);
    expect(temPermissao({ ...gestor, almoxAutoriza: true }, 'almox_comprar_aprovar')).toBe(false);
  });
});

it('"não comprar mais" tira o item da lista de compras, sem mexer no estoque', () => {
  const movs = [{ id: 'm1', item_id: 'i1', tipo: 'entrada', quantidade: 5 }, { id: 'm2', item_id: 'i1', tipo: 'saida', quantidade: 5, destino: 'x' }];
  const lista = (nao: boolean) => itensComSaldo([{ id: 'i1', nome: 'Isqueiro', minimo: 2, nao_comprar: nao }], movs);
  expect(listaCompras(lista(false))).toHaveLength(1);
  expect(listaCompras(lista(true))).toHaveLength(0);
  expect(lista(true)[0]).toMatchObject({ saldo: 0, comprar: 0, situacao: 'acabou' });
});

describe('pedido de compra: avisos e lista de compras', () => {
  it('avisa o administrador do pedido e quem pediu da resposta', () => {
    const p = pedido(coletor.id);
    expect(notificacaoPara('almox_compra', undefined, p, gestorGeral)?.texto).toBe('João pediu: Colher de pedreiro.');
    expect(notificacaoPara('almox_compra', undefined, p, almoxarife)).toBeNull();
    expect(notificacaoPara('almox_compra', p, { ...p, situacao: 'aprovado' }, coletor)?.titulo).toBe('Compra aprovada');
    expect(notificacaoPara('almox_compra', { ...p, situacao: 'aprovado' }, { ...p, situacao: 'comprado' }, coletor)?.titulo).toBe('O item chegou');
    expect(pendenciasAlmox([], { autoriza: true, almoxarife: true, admin: true }, [p])).toEqual(['almox_compra:c1:analisar']);
    expect(pendenciasAlmox([], { autoriza: true, almoxarife: true }, [p])).toEqual([]);
    const material = [{ id: 'p1', situacao: 'enviado', solicitante_usuario_id: 'u1' }];
    expect(pendenciasAlmox(material, { autoriza: true, almoxarife: false, usuarioId: 'u1' })).toEqual([]);
    expect(pendenciasAlmox(material, { autoriza: true, almoxarife: false, usuarioId: 'u2' })).toEqual(['almox_pedido:p1:analisar']);
  });
  it('só o aprovado entra na lista de compras e no painel, com o link', () => {
    const base = { itens: [], movs: [], pedidos: [], hoje: '2026-12-22' };
    const compras = [pedido('a', { situacao: 'aprovado' }), pedido('b', { id: 'c2' }), pedido('c', { id: 'c3', situacao: 'comprado' })];
    const r = relatorioAlmox('compras', { ...base, compras });
    expect(r.cartoes[0]).toMatchObject({ valor: '1', detalhe: '0 para repor e 1 item novo' });
    expect(r.tabelas[1].linhas).toEqual([['PC-2026-0001', 'Colher de pedreiro', 'Nº 8', '5 unidades', 'João', 'https://loja.com/x']]);
    expect(r.resumo[0]).toBe('1 item novo para comprar: Colher de pedreiro (5 unidades).');
    expect(painelAlmox({ ...base, compras }).comprar).toBe(1);
  });
});

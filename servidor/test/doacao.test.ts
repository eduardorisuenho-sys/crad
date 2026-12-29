import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { gerarId, type Operacao } from '../../dominio/src/index';
import { chamar, criarUsuario, subirServidor, temPocketBase, type ServidorTeste } from './servidor';

const VIV = 'vivdoacao000001';
const op = (p: Partial<Operacao> & Pick<Operacao, 'colecao' | 'tipo'>): Operacao => ({
  op_id: gerarId(),
  registro_id: gerarId(),
  dados: {},
  base: {},
  base_versao: 0,
  criado_no_aparelho_em: new Date().toISOString(),
  dispositivo_id: 'aparelho0000010',
  ...p,
});

describe.skipIf(!temPocketBase)('doação: análise com reservas no servidor', () => {
  let s: ServidorTeste;
  let gestor: { id: string; token: string };
  let viveirista: { id: string; token: string };
  let solicitante: { id: string; token: string };
  const especie = gerarId();
  const loteVelho = gerarId();
  const loteNovo = gerarId();
  const enviar = (t: string, ops: Operacao[]) => chamar(s, t, 'POST', '/api/crads/sync/enviar', { dispositivo_id: 'aparelho0000010', operacoes: ops });
  const catalogo = async () => (await chamar(s, '', 'GET', '/api/crads/publico/catalogo')).dados.itens[0]?.total ?? 0;

  async function novoPedido(qtd: number, esperado = ['aplicada', 'aplicada', 'aplicada']) {
    const doacao = gerarId();
    const item = gerarId();
    const pessoa = gerarId();
    const r = await enviar(solicitante.token, [
      op({ colecao: 'pessoa', registro_id: pessoa, tipo: 'criar', dados: { nome: 'Solicitante Teste' } }),
      op({ colecao: 'doacao', registro_id: doacao, tipo: 'criar', dados: { codigo: `DO-P-TEST-${qtd}`, solicitante_pessoa_id: pessoa, situacao: 'enviada', viveiro_id: VIV, finalidade: 'teste', termo_aceito_em: '2026-10-16', termo_texto: 'Termo de compromisso aceito' } }),
      op({ colecao: 'doacao_item', registro_id: item, tipo: 'criar', dados: { doacao_id: doacao, especie_id: especie, qtd_pedida: qtd, viveiro_id: VIV } }),
    ]);
    expect(r.dados.resultados.map((x: { status: string }) => x.status)).toEqual(esperado);
    return { doacao, item, resultados: r.dados.resultados as { status: string; motivo?: string }[] };
  }

  beforeAll(async () => {
    s = await subirServidor();
    gestor = await criarUsuario(s, 'gestor@doacao.local', { gestor_geral: true });
    viveirista = await criarUsuario(s, 'viveirista@doacao.local');
    solicitante = await criarUsuario(s, 'solicitante@doacao.local', { solicitante: true });
    const r = await enviar(gestor.token, [
      op({ colecao: 'viveiro', registro_id: VIV, tipo: 'criar', dados: { sigla: 'DOA', nome: 'Viveiro Doação', ativo: true } }),
      op({ colecao: 'usuario_viveiro', tipo: 'criar', dados: { usuario_id: viveirista.id, perfil: 'viveirista', viveiro_id: VIV } }),
      op({ colecao: 'especie', registro_id: especie, tipo: 'criar', dados: { nome_cientifico: 'Doacia teste', publicada: true } }),
      op({ colecao: 'lote_mudas', registro_id: loteNovo, tipo: 'criar', dados: { codigo: 'LM-2026-002-A', lote_sementes_id: 'x', especie_id: especie, data_semeadura: '2026-05-01', fase_atual: 'pronta', viveiro_id: VIV } }),
      op({ colecao: 'lote_mudas', registro_id: loteVelho, tipo: 'criar', dados: { codigo: 'LM-2026-001-A', lote_sementes_id: 'x', especie_id: especie, data_semeadura: '2026-01-01', fase_atual: 'pronta', viveiro_id: VIV } }),
      op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: loteVelho, tipo: 'entrada', quantidade: 30, data: '2026-03-01', viveiro_id: VIV } }),
      op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: loteNovo, tipo: 'entrada', quantidade: 100, data: '2026-07-01', viveiro_id: VIV } }),
    ]);
    expect(r.dados.resultados.every((x: { status: string }) => x.status === 'aplicada')).toBe(true);
  }, 30_000);
  afterAll(() => s?.parar());

  it('o programa Plantando Água já vem cadastrado e chega aos aparelhos', async () => {
    const r = await chamar(s, viveirista.token, 'GET', '/api/crads/sync/receber?desde=0');
    expect(r.dados.registros.find((x: { colecao: string }) => x.colecao === 'programa').registro).toMatchObject({ id: 'plantandoagua01', nome: 'Plantando Água', versao: 1 });
  });

  it('só quem está nos perfis aprovadores analisa; aprovar reserva dos lotes mais antigos e tira do catálogo', async () => {
    const p = await novoPedido(50);
    expect(await catalogo()).toBe(130);
    const negado = await chamar(s, viveirista.token, 'POST', `/api/crads/doacao/${p.doacao}/analisar`, { itens: [{ item_id: p.item, qtd_aprovada: 50 }] });
    expect(negado).toMatchObject({ status: 400, dados: { message: expect.stringMatching(/permissão para aprovar/) } });
    const r = await chamar(s, gestor.token, 'POST', `/api/crads/doacao/${p.doacao}/analisar`, { itens: [{ item_id: p.item, qtd_aprovada: 40 }], justificativa: 'parte do estoque vai para outro pedido' });
    expect(r.status).toBe(200);
    expect(r.dados.doacao).toMatchObject({ situacao: 'aprovada_parcial', analisado_por: gestor.id });
    expect(r.dados.doacao.retirar_ate).toBeFalsy();
    expect(r.dados.reservas).toEqual([
      { doacao_item_id: p.item, lote_mudas_id: loteVelho, quantidade: 30 },
      { doacao_item_id: p.item, lote_mudas_id: loteNovo, quantidade: 10 },
    ]);
    expect(await catalogo()).toBe(90);
    // analisar de novo não é possível
    expect((await chamar(s, gestor.token, 'POST', `/api/crads/doacao/${p.doacao}/analisar`, { itens: [] })).status).toBe(400);
  });

  it('não pede nem reserva mais do que existe; não há limite por espécie', async () => {
    // pedido acima do estoque (feito sem internet, com o estoque antigo): recusado no envio
    const acima = await novoPedido(95, ['aplicada', 'rejeitada', 'rejeitada']);
    expect(acima.resultados[1].motivo).toBe('O viveiro não tem mudas para este pedido. Há 90 mudas de Doacia teste disponíveis. Faça o pedido de novo.');
    // tudo o que há (90, acima das antigas 30 por espécie) pode ser pedido
    const p = await novoPedido(90);
    // o estoque baixou depois do pedido: a análise também não reserva o que não existe
    await enviar(gestor.token, [op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: loteNovo, tipo: 'perda', quantidade: 5, data: '2026-08-01', viveiro_id: VIV } })]);
    const r = await chamar(s, gestor.token, 'POST', `/api/crads/doacao/${p.doacao}/analisar`, { itens: [{ item_id: p.item, qtd_aprovada: 90 }] });
    expect(r).toMatchObject({ status: 400, dados: { message: expect.stringMatching(/Faltam 5 mudas/) } });
    await enviar(gestor.token, [op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: loteNovo, tipo: 'entrada', quantidade: 5, data: '2026-08-02', viveiro_id: VIV } })]);
    expect(await catalogo()).toBe(90);
  });

  it('recusa exige motivo', async () => {
    const p = await novoPedido(1);
    expect((await chamar(s, gestor.token, 'POST', `/api/crads/doacao/${p.doacao}/analisar`, { itens: [{ item_id: p.item, qtd_aprovada: 0 }] })).status).toBe(400);
    const r = await chamar(s, gestor.token, 'POST', `/api/crads/doacao/${p.doacao}/analisar`, { itens: [{ item_id: p.item, qtd_aprovada: 0 }], justificativa: 'fora da área atendida' });
    expect(r.dados.doacao.situacao).toBe('negada');
  });

  it('aprovado sai do catálogo na hora; se a pessoa cancela, as mudas reservadas voltam na hora', async () => {
    expect(await catalogo()).toBe(90);
    const p = await novoPedido(20);
    // pedido só enviado (em análise) ainda não reserva
    expect(await catalogo()).toBe(90);
    expect((await chamar(s, gestor.token, 'POST', `/api/crads/doacao/${p.doacao}/analisar`, { itens: [{ item_id: p.item, qtd_aprovada: 20 }] })).status).toBe(200);
    expect(await catalogo()).toBe(70);
    const atual = (await chamar(s, s.admin, 'GET', `/api/collections/doacao/records/${p.doacao}`)).dados;
    const r = await enviar(solicitante.token, [op({ colecao: 'doacao', registro_id: p.doacao, tipo: 'alterar', base_versao: atual.versao, base: { situacao: atual.situacao }, dados: { situacao: 'cancelada' } })]);
    expect(r.dados.resultados[0].status, JSON.stringify(r.dados)).toBe('aplicada');
    expect(await catalogo()).toBe(90);
    const reservas = (await chamar(s, s.admin, 'GET', `/api/collections/reserva/records?perPage=200`)).dados.items.filter((x: { situacao: string }) => x.situacao === 'cancelada');
    expect(reservas.length).toBeGreaterThan(0);
  });

  it('a retirada não tem prazo: a rotina do dia não vence nada, nem anos depois', async () => {
    const r = await chamar(s, s.admin, 'POST', '/api/crads/manutencao/rotina', { hoje: '2099-01-01' });
    expect(r.dados).toEqual({ reativados: { aprovados: 0, em_analise: 0 }, lotes: 0 });
    expect(await catalogo()).toBe(90);
  });

  it('pedidos vencidos pela regra antiga voltam: aprovados se há mudas; para análise se não há ou se a pessoa pediu de novo', async () => {
    const ler = async (col: string, id: string) => (await chamar(s, s.admin, 'GET', `/api/collections/${col}/records/${id}`)).dados;
    const mudar = (col: string, id: string, dados: object) => chamar(s, s.admin, 'PATCH', `/api/collections/${col}/records/${id}`, dados);
    const vencer = async (qtd: number, dono: string | null, criado: string) => {
      const p = await novoPedido(qtd);
      expect((await chamar(s, gestor.token, 'POST', `/api/crads/doacao/${p.doacao}/analisar`, { itens: [{ item_id: p.item, qtd_aprovada: qtd }] })).status).toBe(200);
      await mudar('doacao', p.doacao, { situacao: 'expirada', retirar_ate: '2026-01-31', solicitante_usuario_id: dono ?? '', criado_no_aparelho_em: criado });
      for (const r of (await chamar(s, s.admin, 'GET', `/api/collections/reserva/records?perPage=200`)).dados.items.filter((x: { doacao_item_id: string }) => x.doacao_item_id === p.item)) await mudar('reserva', r.id, { situacao: 'expirada', valida_ate: '2026-01-31' });
      return p;
    };
    const cabe = await vencer(60, null, '2026-01-01T10:00:00Z');
    const naoCabe = await vencer(50, null, '2026-01-02T10:00:00Z');
    const refeito = await vencer(5, solicitante.id, '2026-01-03T10:00:00Z');
    const novo = await novoPedido(1);
    await mudar('doacao', novo.doacao, { solicitante_usuario_id: solicitante.id });
    expect(await catalogo()).toBe(90);

    const r = await chamar(s, s.admin, 'POST', '/api/crads/manutencao/rotina', {});
    expect(r.dados.reativados).toEqual({ aprovados: 1, em_analise: 2 });
    expect(await ler('doacao', cabe.doacao)).toMatchObject({ situacao: 'aprovada', retirar_ate: '' });
    expect(await catalogo()).toBe(30);
    for (const p of [naoCabe, refeito]) {
      expect(await ler('doacao', p.doacao)).toMatchObject({ situacao: 'enviada', analisado_por: '' });
      expect(Number((await ler('doacao_item', p.item)).qtd_aprovada)).toBe(0);
    }
    // rodar de novo (o servidor faz isso ao ligar) não reserva em dobro nem regrava o pedido
    const versao = (await ler('doacao', cabe.doacao)).versao;
    expect((await chamar(s, s.admin, 'POST', '/api/crads/manutencao/rotina', {})).dados.reativados).toEqual({ aprovados: 0, em_analise: 0 });
    expect(await catalogo()).toBe(30);
    expect((await ler('doacao', cabe.doacao)).versao).toBe(versao);
    // o que voltou aprovado pode ser entregue; o que voltou para análise pode ser aprovado em parte
    expect((await chamar(s, gestor.token, 'POST', `/api/crads/doacao/${naoCabe.doacao}/analisar`, { itens: [{ item_id: naoCabe.item, qtd_aprovada: 30 }] })).dados.doacao.situacao).toBe('aprovada_parcial');
    expect(await catalogo()).toBe(0);
  });
});

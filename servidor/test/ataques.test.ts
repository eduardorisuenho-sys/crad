/**
 * Ataques: tentativas de quebrar o servidor por fora do app (dados de outra pessoa, regras puladas,
 * estoque impossível, entradas malucas). Cada teste diz o que o servidor tem de fazer.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { gerarId, type Operacao } from '../../dominio/src/index';
import { chamar, criarUsuario, subirServidor, temPocketBase, type ServidorTeste } from './servidor';

const A = 'vivataque000001';
const B = 'vivataque000002';
type U = { id: string; token: string };
const op = (p: Partial<Operacao> & Pick<Operacao, 'colecao' | 'tipo'>): Operacao => ({
  op_id: gerarId(), registro_id: gerarId(), dados: {}, base: {}, base_versao: 0, criado_no_aparelho_em: new Date().toISOString(), dispositivo_id: 'aparelho0000099', ...p,
});

describe.skipIf(!temPocketBase)('ataques ao servidor', () => {
  let s: ServidorTeste;
  let admin: U, gestorA: U, viveirista: U, sol: U, intruso: U;
  const especie = gerarId();
  const lote = gerarId();
  const enviar = async (u: U, ops: unknown[]) => (await chamar(s, u.token, 'POST', '/api/crads/sync/enviar', { dispositivo_id: 'aparelho0000099', operacoes: ops })).dados.resultados as { status: string; motivo?: string; registro?: Record<string, unknown> }[];
  const ler = async (col: string, id: string) => (await chamar(s, s.admin, 'GET', `/api/collections/${col}/records/${id}`)).dados;
  const catalogo = async () => (await chamar(s, '', 'GET', '/api/crads/publico/catalogo')).dados.itens.find((i: { especie_id?: string; id?: string }) => (i.especie_id ?? i.id) === especie)?.total ?? 0;
  const saldo = async (l: string) => {
    const m = (await chamar(s, s.admin, 'GET', `/api/collections/movimento_estoque_mudas/records?perPage=500&filter=${encodeURIComponent(`lote_mudas_id='${l}'`)}`)).dados.items as { tipo: string; quantidade: number }[];
    return m.reduce((t, x) => t + (['perda', 'saida_doacao', 'transferencia'].includes(x.tipo) ? -x.quantidade : x.quantidade), 0);
  };
  const pedidoOps = (qtd: number, extra: Record<string, unknown> = {}, documento = '') => {
    const pessoa = gerarId(), doacao = gerarId(), item = gerarId(), dp = gerarId();
    return {
      doacao, item, pessoa, dp,
      ops: [
        op({ colecao: 'pessoa', registro_id: pessoa, tipo: 'criar', dados: { nome: 'Fulano' } }),
        ...(documento ? [op({ colecao: 'dados_pessoais', registro_id: dp, tipo: 'criar', dados: { pessoa_id: pessoa, documento, telefone: '63999990000' } })] : []),
        op({ colecao: 'doacao', registro_id: doacao, tipo: 'criar', dados: { codigo: `DO-P-${doacao.slice(0, 6)}`, solicitante_pessoa_id: pessoa, situacao: 'enviada', viveiro_id: A, finalidade: 'x', termo_aceito_em: '2026-10-16', termo_texto: 'aceito', ...extra } }),
        op({ colecao: 'doacao_item', registro_id: item, tipo: 'criar', dados: { doacao_id: doacao, especie_id: especie, qtd_pedida: qtd, viveiro_id: A } }),
      ],
    };
  };
  const aprovar = (p: { doacao: string; item: string }, q: number) => chamar(s, admin.token, 'POST', `/api/crads/doacao/${p.doacao}/analisar`, { itens: [{ item_id: p.item, qtd_aprovada: q }] });

  beforeAll(async () => {
    s = await subirServidor();
    admin = await criarUsuario(s, 'admin@ataque.local', { gestor_geral: true });
    gestorA = await criarUsuario(s, 'gestora@ataque.local');
    viveirista = await criarUsuario(s, 'viveirista@ataque.local');
    sol = await criarUsuario(s, 'sol@ataque.local', { solicitante: true });
    intruso = await criarUsuario(s, 'intruso@ataque.local', { solicitante: true });
    const r = await enviar(admin, [
      op({ colecao: 'viveiro', registro_id: A, tipo: 'criar', dados: { sigla: 'A', nome: 'A', ativo: true } }),
      op({ colecao: 'viveiro', registro_id: B, tipo: 'criar', dados: { sigla: 'B', nome: 'B', ativo: true } }),
      op({ colecao: 'usuario_viveiro', tipo: 'criar', dados: { usuario_id: viveirista.id, perfil: 'viveirista', viveiro_id: A } }),
      op({ colecao: 'usuario_viveiro', tipo: 'criar', dados: { usuario_id: gestorA.id, perfil: 'gestor', viveiro_id: A } }),
      op({ colecao: 'especie', registro_id: especie, tipo: 'criar', dados: { nome_cientifico: 'Ataquia teste', publicada: true } }),
      op({ colecao: 'lote_mudas', registro_id: lote, tipo: 'criar', dados: { codigo: 'LM-2026-900-A', lote_sementes_id: 'x', especie_id: especie, data_semeadura: '2026-01-01', fase_atual: 'pronta', viveiro_id: A } }),
      op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: lote, tipo: 'entrada', quantidade: 1000, data: '2026-03-01', viveiro_id: A } }),
    ]);
    expect(r.every((x) => x.status === 'aplicada'), JSON.stringify(r)).toBe(true);
  }, 30_000);
  afterAll(() => s?.parar());

  it('sem login, toda rota que não é pública responde 401', async () => {
    const hooks = readFileSync(new URL('../pb_hooks/crads.pb.js', import.meta.url), 'utf8');
    const rotas = [...hooks.matchAll(/routerAdd\("(GET|POST)", "([^"]+)"/g)].map((m) => [m[1], m[2]] as const);
    const publicas = /\/saude$|\/publico\/(?!transparencia)|\/conta$|\/esqueci-senha$/;
    const abertas: string[] = [];
    for (const [m, r] of rotas.filter(([, r]) => !publicas.test(r))) {
      const st = (await chamar(s, '', m, r.replace(/\{[^}]+\}/g, 'x'), m === 'POST' ? {} : undefined)).status;
      if (st !== 401 && st !== 403) abertas.push(`${m} ${r} ${st}`);
    }
    expect(abertas).toEqual([]);
  });

  it('CPF e telefone: outra conta não lê nem muda, nem pela resposta de erro ou de conflito', async () => {
    const p = pedidoOps(1, {}, '52998224725');
    expect((await enviar(sol, p.ops)).map((x) => x.status)).toEqual(['aplicada', 'aplicada', 'aplicada', 'aplicada']);
    for (const u of [intruso, viveirista]) {
      // o id aparece na sincronização (registro que a pessoa não lê chega vazio)
      const rec = (await chamar(s, u.token, 'GET', '/api/crads/sync/receber?desde=0&limite=2000')).dados;
      expect(JSON.stringify(rec)).not.toContain('52998224725');
      const alvo = { colecao: 'dados_pessoais', registro_id: p.dp } as const;
      const r = [
        ...(await enviar(u, [op({ ...alvo, tipo: 'alterar', dados: { telefone: '000' }, base: {}, base_versao: 0 })])),
        ...(await enviar(u, [op({ ...alvo, tipo: 'alterar', dados: { telefone: '000' }, base: {}, base_versao: 1 })])),
        ...(await enviar(u, [op({ ...alvo, tipo: 'criar', dados: { pessoa_id: p.pessoa, telefone: '000' } })])),
        ...(await enviar(u, [op({ ...alvo, tipo: 'excluir', base_versao: 99 })])),
        ...(await enviar(u, [op({ ...alvo, tipo: 'excluir', base_versao: 1 })])),
      ];
      expect(JSON.stringify(r)).not.toMatch(/52998224725|63999990000/);
    }
    expect(await ler('dados_pessoais', p.dp)).toMatchObject({ documento: '52998224725', telefone: '63999990000', excluido: false });
  });

  it('repetir o código de uma operação antiga não serve para ler registro alheio', async () => {
    const p = pedidoOps(1, {}, '11144477735');
    await enviar(sol, p.ops);
    const minha = op({ colecao: 'pessoa', tipo: 'criar', dados: { nome: 'eu' } });
    expect((await enviar(intruso, [minha]))[0].status).toBe('aplicada');
    const r = await enviar(intruso, [{ ...minha, colecao: 'dados_pessoais', registro_id: p.dp }, { ...minha, colecao: 'doacao', registro_id: p.doacao }]);
    expect(JSON.stringify(r)).not.toMatch(/11144477735|aceito/);
  });

  it('solicitante não vê pedido, equipe, lixeira, contato nem almoxarifado dos outros', async () => {
    const p = pedidoOps(1);
    await enviar(sol, p.ops);
    for (const [m, r] of [['GET', `/api/crads/doacao/${p.doacao}/contato`], ['GET', `/api/crads/doacao/${p.doacao}/email`], ['GET', '/api/crads/equipe'], ['GET', '/api/crads/lixeira'], ['GET', '/api/crads/almox/pessoas'], ['GET', '/api/crads/almox/comodatarios'], ['GET', '/api/crads/transferencias/estoques'], ['POST', `/api/crads/doacao/${p.doacao}/analisar`]] as const) {
      expect((await chamar(s, intruso.token, m, r, m === 'POST' ? { itens: [] } : undefined)).status, r).toBeGreaterThanOrEqual(400);
    }
    const rec = JSON.stringify((await chamar(s, intruso.token, 'GET', '/api/crads/sync/receber?desde=0&limite=2000')).dados.registros.filter((x: { registro: { excluido: boolean } }) => !x.registro.excluido));
    expect(rec).not.toContain(p.doacao);
    const r = await enviar(intruso, [op({ colecao: 'doacao', registro_id: p.doacao, tipo: 'alterar', dados: { situacao: 'cancelada' }, base_versao: 1 })]);
    expect(r[0].status).toBe('rejeitada');
    expect(r[0].registro ?? null).toBeNull();
  });

  it('ninguém se promove: conta, perfil, tabela de permissões e outro viveiro', async () => {
    for (const u of [intruso, viveirista, gestorA]) {
      expect((await chamar(s, u.token, 'PATCH', `/api/collections/users/records/${u.id}`, { gestor_geral: true, almox: 'almoxarife' })).status).toBeGreaterThanOrEqual(400);
      const r = await enviar(u, [
        op({ colecao: 'usuario_viveiro', tipo: 'criar', dados: { usuario_id: u.id, perfil: 'gestor', viveiro_id: B } }),
        op({ colecao: 'parametro', tipo: 'criar', dados: { chave: 'permissoes', valor: {} } }),
      ]);
      expect(r.map((x) => x.status)).toEqual(['rejeitada', 'rejeitada']);
      expect((await chamar(s, u.token, 'POST', '/api/crads/equipe/pessoa', { nome: 'Zé Ninguém', email: `z${u.id}@x.local`, senha: '12345678', perfil: 'gestor', viveiro_id: B })).status).toBe(400);
    }
    // viveirista não passa um lote do viveiro dele para outro mudando o campo
    const r = await enviar(viveirista, [op({ colecao: 'lote_mudas', registro_id: lote, tipo: 'alterar', dados: { viveiro_id: B }, base_versao: 1 })]);
    expect(r[0].status).toBe('rejeitada');
    const conta = await chamar(s, '', 'POST', '/api/crads/conta', { nome: 'Esperto da Silva', email: 'esperto@x.local', senha: '12345678', perfil: 'solicitante', gestor_geral: true, almox: 'almoxarife' });
    expect(conta.status).toBe(200);
    const u = (await chamar(s, s.admin, 'GET', `/api/collections/users/records?filter=${encodeURIComponent("email='esperto@x.local'")}`)).dados.items[0];
    expect(u).toMatchObject({ gestor_geral: false, almox: '' });
  });

  it('comprovação do plantio: não dá para escapar omitindo quem é nem apagando o pedido retirado', async () => {
    const u = await criarUsuario(s, 'devedor@ataque.local', { solicitante: true });
    const p = pedidoOps(2);
    await enviar(u, p.ops);
    await chamar(s, s.admin, 'PATCH', `/api/collections/doacao/records/${p.doacao}`, { situacao: 'retirada' });
    // o app manda solicitante_usuario_id; quem ataca não manda
    expect((await enviar(u, pedidoOps(1).ops)).map((x) => x.status)).not.toContain(undefined);
    const semQuem = pedidoOps(1);
    const r = await enviar(u, semQuem.ops);
    expect(r[1], JSON.stringify(r)).toMatchObject({ status: 'rejeitada', motivo: expect.stringMatching(/comprove o plantio/) });
    const v = (await ler('doacao', p.doacao)).versao;
    expect((await enviar(u, [op({ colecao: 'doacao', registro_id: p.doacao, tipo: 'excluir', base_versao: v })]))[0].status).toBe('rejeitada');
  });

  it('pedido aprovado: apagar não deixa as mudas presas', async () => {
    const antes = await catalogo();
    const p = pedidoOps(10);
    await enviar(sol, p.ops);
    expect((await aprovar(p, 10)).status).toBe(200);
    expect(await catalogo()).toBe(antes - 10);
    const v = (await ler('doacao', p.doacao)).versao;
    const r = await enviar(admin, [op({ colecao: 'doacao', registro_id: p.doacao, tipo: 'excluir', base_versao: v })]);
    expect(r[0].status).toBe('aplicada');
    expect(await catalogo()).toBe(antes);
  });

  it('quantidade impossível no pedido é recusada: negativa, zero, quebrada, acima do estoque em partes', async () => {
    for (const q of [-5, 0, 1.5, 1e12]) expect((await enviar(sol, pedidoOps(q).ops)).at(-1)!.status, String(q)).toBe('rejeitada');
    // mesma espécie repetida: cada linha cabe, a soma não
    const p = pedidoOps(900);
    const r = await enviar(sol, [...p.ops, op({ colecao: 'doacao_item', tipo: 'criar', dados: { doacao_id: p.doacao, especie_id: especie, qtd_pedida: 900, viveiro_id: A } })]);
    expect(r.map((x) => x.status)).toEqual(['aplicada', 'rejeitada', 'rejeitada', 'rejeitada']);
    // aumentar depois de enviado
    const q = pedidoOps(1);
    await enviar(sol, q.ops);
    expect((await enviar(sol, [op({ colecao: 'doacao_item', registro_id: q.item, tipo: 'alterar', dados: { qtd_pedida: -3 }, base_versao: 1 })]))[0].status).toBe('rejeitada');
  });

  it('estoque: movimento com quantidade negativa, zero ou sem fim é recusado', async () => {
    const antes = await saldo(lote);
    for (const [tipo, q] of [['perda', -500], ['entrada', -500], ['saida_doacao', -10], ['transferencia', -10], ['entrada', 0], ['entrada', 1.5]] as const) {
      const r = await enviar(viveirista, [op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: lote, tipo, quantidade: q, data: '2026-08-01', viveiro_id: A } })]);
      expect(r[0].status, `${tipo} ${q}`).toBe('rejeitada');
    }
    expect(await saldo(lote)).toBe(antes);
  });

  it('a mesma retirada em dois aparelhos sem internet baixa o estoque uma vez só', async () => {
    const p = pedidoOps(7);
    await enviar(sol, p.ops);
    expect((await aprovar(p, 7)).status).toBe(200);
    const antes = await saldo(lote);
    const reserva = (await chamar(s, s.admin, 'GET', `/api/collections/reserva/records?filter=${encodeURIComponent(`doacao_item_id='${p.item}'`)}`)).dados.items[0];
    const v = (await ler('doacao', p.doacao)).versao;
    const cod = (await ler('doacao', p.doacao)).codigo;
    const retirar = () => [
      op({ colecao: 'doacao_item_lote', tipo: 'criar', dados: { doacao_item_id: p.item, lote_mudas_id: lote, quantidade: 7, viveiro_id: A } }),
      op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: lote, tipo: 'saida_doacao', quantidade: 7, data: '2026-08-01', referencia: cod, viveiro_id: A } }),
      op({ colecao: 'reserva', registro_id: reserva.id, tipo: 'alterar', dados: { situacao: 'consumida' }, base: { situacao: 'ativa' }, base_versao: reserva.versao }),
      op({ colecao: 'doacao', registro_id: p.doacao, tipo: 'alterar', dados: { situacao: 'retirada' }, base: { situacao: 'aprovada' }, base_versao: v }),
      op({ colecao: 'retirada', tipo: 'criar', dados: { doacao_id: p.doacao, data: '2026-08-01', recebedor_nome: 'Fulano', viveiro_id: A } }),
    ];
    expect((await enviar(viveirista, retirar())).every((x) => x.status === 'aplicada')).toBe(true);
    const segunda = await enviar(viveirista, retirar());
    expect(segunda[1]).toMatchObject({ status: 'rejeitada', motivo: expect.stringMatching(/já foi registrada em outro aparelho/) });
    expect(segunda.at(-1)!.status).toBe('rejeitada');
    expect(await saldo(lote)).toBe(antes - 7);
  });

  it('pedido já retirado não volta para análise pelo aparelho, e pedido não nasce retirado', async () => {
    const p = pedidoOps(3);
    await enviar(sol, p.ops);
    await chamar(s, s.admin, 'PATCH', `/api/collections/doacao/records/${p.doacao}`, { situacao: 'retirada' });
    const v = (await ler('doacao', p.doacao)).versao;
    expect((await enviar(viveirista, [op({ colecao: 'doacao', registro_id: p.doacao, tipo: 'alterar', dados: { situacao: 'enviada' }, base_versao: v })]))[0].status).toBe('rejeitada');
    expect((await enviar(viveirista, pedidoOps(1, { situacao: 'retirada' }).ops))[1].status).toBe('rejeitada');
  });

  it('transferência: vários envios ao mesmo tempo nunca passam do saldo; viveiro apagado não recebe', async () => {
    const l = gerarId();
    await enviar(admin, [
      op({ colecao: 'lote_mudas', registro_id: l, tipo: 'criar', dados: { codigo: 'LM-2026-901-A', origem: 'estoque_inicial', especie_id: especie, data_semeadura: '2026-01-01', fase_atual: 'pronta', viveiro_id: A } }),
      op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: l, tipo: 'entrada', quantidade: 10, data: '2026-03-01', viveiro_id: A } }),
    ]);
    const mandar = (q: number, d = B) => chamar(s, viveirista.token, 'POST', '/api/crads/transferencias/enviar', { tipo: 'mudas', lote_origem_id: l, viveiro_destino_id: d, quantidade_mudas: q });
    const morto = gerarId();
    await enviar(admin, [op({ colecao: 'viveiro', registro_id: morto, tipo: 'criar', dados: { sigla: 'M', nome: 'M', ativo: true } })]);
    await enviar(admin, [op({ colecao: 'viveiro', registro_id: morto, tipo: 'excluir', base_versao: 1 })]);
    expect((await mandar(1, morto)).status).toBe(400);
    for (const q of [-1, 0, 1.5, 11]) expect((await mandar(q)).status, String(q)).toBe(400);
    const rs = await Promise.all(Array.from({ length: 8 }, () => mandar(10)));
    expect(rs.filter((r) => r.status === 200), JSON.stringify(rs[0])).toHaveLength(1);
    expect(await saldo(l)).toBe(0);
  });

  it('aprovações ao mesmo tempo não reservam mais mudas do que existem, e a mesma não vale duas vezes', async () => {
    const livres = 40;
    const esp = gerarId();
    const l = gerarId();
    await enviar(admin, [
      op({ colecao: 'especie', registro_id: esp, tipo: 'criar', dados: { nome_cientifico: 'Corrida teste', publicada: true } }),
      op({ colecao: 'lote_mudas', registro_id: l, tipo: 'criar', dados: { codigo: 'LM-2026-902-A', origem: 'estoque_inicial', especie_id: esp, data_semeadura: '2026-01-01', fase_atual: 'pronta', viveiro_id: A } }),
      op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: l, tipo: 'entrada', quantidade: livres, data: '2026-03-01', viveiro_id: A } }),
    ]);
    const catalogo = async () => (await chamar(s, '', 'GET', '/api/crads/publico/catalogo')).dados.itens.find((i: { especie_id?: string; id?: string }) => (i.especie_id ?? i.id) === esp)?.total ?? 0;
    const ps = [1, 2, 3].map(() => {
      const p = pedidoOps(livres);
      (p.ops.at(-1)!.dados as Record<string, unknown>).especie_id = esp;
      return p;
    });
    const pede = await criarUsuario(s, 'corrida@ataque.local', { solicitante: true });
    for (const p of ps) expect((await enviar(pede, p.ops)).every((x) => x.status === 'aplicada')).toBe(true);
    const rs = await Promise.all([...ps, ps[0]].map((p) => aprovar(p, livres)));
    expect(rs.filter((r) => r.status === 200)).toHaveLength(1);
    expect(await catalogo()).toBe(0);
    for (const p of ps) {
      const d = await ler('doacao', p.doacao);
      await enviar(admin, [op({ colecao: 'doacao', registro_id: p.doacao, tipo: 'alterar', dados: { situacao: 'cancelada' }, base_versao: d.versao })]);
    }
    expect(await catalogo()).toBe(livres);
  });

  it('almoxarifado: quem não é almoxarife não mexe no estoque, e a saída nunca passa do que há', async () => {
    const item = gerarId();
    expect((await enviar(admin, [op({ colecao: 'almox_item', registro_id: item, tipo: 'criar', dados: { nome: 'Pá', unidade: 'unidade', categoria: 'ferramenta' } }), op({ colecao: 'almox_mov', tipo: 'criar', dados: { item_id: item, tipo: 'entrada', quantidade: 5 } })])).map((x) => x.status)).toEqual(['aplicada', 'aplicada']);
    const mov = (tipo: string, quantidade: number) => op({ colecao: 'almox_mov', tipo: 'criar', dados: { item_id: item, tipo, quantidade, destino: 'x' } });
    for (const u of [sol, viveirista, gestorA]) expect((await enviar(u, [mov('entrada', 1)]))[0].status).toBe('rejeitada');
    expect((await enviar(admin, [mov('saida', 6), mov('saida', -1), mov('entrada', -1), mov('entrada', 0)])).map((x) => x.status)).toEqual(['rejeitada', 'rejeitada', 'rejeitada', 'rejeitada']);
    const ao_mesmo_tempo = await Promise.all(Array.from({ length: 6 }, () => enviar(admin, [mov('saida', 5)])));
    expect(ao_mesmo_tempo.filter((r) => r[0].status === 'aplicada')).toHaveLength(1);
  });

  it('arquivo: ninguém troca nem baixa o de outra pessoa; página da internet disfarçada de foto não abre no navegador', async () => {
    const f = gerarId();
    const p = pedidoOps(1);
    const sol = await criarUsuario(s, 'fotos@ataque.local', { solicitante: true });
    await enviar(sol, [...p.ops, op({ colecao: 'foto', registro_id: f, tipo: 'criar', dados: { entidade: 'doacao', registro_id: p.doacao, viveiro_id: A } })]);
    const mandar = (u: U) => {
      const fd = new FormData();
      fd.append('arquivo', new Blob(['<script>alert(1)</script>'], { type: 'text/html' }), 'x.html');
      return fetch(`${s.url}/api/crads/arquivo/foto/${f}/arquivo`, { method: 'POST', headers: { Authorization: u.token }, body: fd });
    };
    expect((await mandar(intruso)).status).toBeGreaterThanOrEqual(400);
    const baixar = (u: U) => fetch(`${s.url}/api/crads/arquivo/foto/${f}/arquivo`, { headers: { Authorization: u.token } });
    if ((await mandar(sol)).status === 200) {
      const r = await baixar(sol);
      expect(r.headers.get('content-security-policy') ?? '').toMatch(/sandbox/);
    }
    expect((await baixar(intruso)).status).toBeGreaterThanOrEqual(400);
  });

  it('entradas malucas não derrubam o servidor', async () => {
    for (const corpo of [{}, { operacoes: null }, { operacoes: 'x' }, { operacoes: [null] }, { operacoes: [1, 'a', [], {}] }, [], { operacoes: [{ colecao: '__proto__', tipo: 'criar' }] }, { operacoes: [op({ colecao: 'pessoa', tipo: 'criar', registro_id: '../../x', dados: { nome: 'x' } })] }, { operacoes: [op({ colecao: 'pessoa', tipo: 'apagar' as never })] }]) {
      const r = await chamar(s, sol.token, 'POST', '/api/crads/sync/enviar', corpo);
      expect([200, 400], JSON.stringify(corpo).slice(0, 80)).toContain(r.status);
      if (r.status === 200) for (const x of r.dados.resultados) expect(x.status).toBe('rejeitada');
    }
    for (const q of ['desde=abc', 'desde=-1&limite=-5', 'desde=1e99', 'limite=99999999', "desde=1' OR 1=1"]) expect((await chamar(s, sol.token, 'GET', `/api/crads/sync/receber?${q}`)).status, q).toBe(200);
    for (const u of ['/api/crads/publico/rastreio/%27%20OR%201%3D1', '/api/crads/publico/especie/..%2F..%2F', '/api/crads/publico/foto/x/..%2F..%2Fdata.db', '/api/crads/arquivo/users/x/password']) expect((await chamar(s, sol.token, 'GET', u)).status, u).toBeGreaterThanOrEqual(400);
    // texto gigante e data que não existe
    const r = await enviar(sol, [op({ colecao: 'pessoa', tipo: 'criar', dados: { nome: 'x'.repeat(2_000_000) } })]);
    expect(r[0].status).toBe('rejeitada');
    const d = await enviar(viveirista, [op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: lote, tipo: 'entrada', quantidade: 1, data: 'ontem', viveiro_id: A } })]);
    expect(d[0].status).toBe('rejeitada');
    expect((await chamar(s, '', 'GET', '/api/crads/saude')).status).toBe(200);
  });

  it('senha: tentar adivinhar muitas vezes seguidas é barrado', async () => {
    const st: number[] = [];
    for (let i = 0; i < 80; i++) st.push((await chamar(s, '', 'POST', '/api/collections/users/auth-with-password', { identity: 'admin@ataque.local', password: `chute-${i}` })).status);
    expect(st).toContain(429);
  });
});

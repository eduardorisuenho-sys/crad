import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { gerarId, type Operacao } from '../../dominio/src/index';
import { chamar, criarUsuario, subirServidor, temPocketBase, type ServidorTeste } from './servidor';

const ARA = 'vivtransfara001';
const PAL = 'vivtransfpal001';
const ESP = 'especietransf01';
const op = (p: Partial<Operacao> & Pick<Operacao, 'colecao' | 'tipo'>): Operacao => ({
  op_id: gerarId(),
  registro_id: gerarId(),
  dados: {},
  base: {},
  base_versao: 0,
  criado_no_aparelho_em: '2026-12-09T10:00:00.000Z',
  dispositivo_id: 'aparelho0000066',
  ...p,
});

describe.skipIf(!temPocketBase)('transferência de sementes e mudas entre viveiros', () => {
  let s: ServidorTeste;
  let gestor: { id: string; token: string };
  let vivA: { id: string; token: string };
  let vivP: { id: string; token: string };
  let coletor: { id: string; token: string };
  let loteS = '';
  let loteM = '';
  let coleta = '';
  const criar = async (col: string, dados: object) =>
    (
      await chamar(s, s.admin, 'POST', `/api/collections/${col}/records`, {
        versao: 1,
        ...dados,
      })
    ).dados as { id: string };
  const lista = async (col: string, filtro: string) => (await chamar(s, s.admin, 'GET', `/api/collections/${col}/records?perPage=200&filter=${encodeURIComponent(filtro)}`)).dados.items;
  const estoques = (t: string) => chamar(s, t, 'GET', '/api/crads/transferencias/estoques');
  const post = (t: string, caminho: string, corpo: object = {}) => chamar(s, t, 'POST', `/api/crads/transferencias/${caminho}`, corpo);

  beforeAll(async () => {
    s = await subirServidor();
    gestor = await criarUsuario(s, 'gestor@transf.local', {
      gestor_geral: true,
      name: 'Gestora',
    });
    vivA = await criarUsuario(s, 'ara@transf.local', {
      name: 'Viveirista Araguatins',
    });
    vivP = await criarUsuario(s, 'pal@transf.local', {
      name: 'Viveirista Palmas',
    });
    coletor = await criarUsuario(s, 'coletor@transf.local', {
      name: 'Coletor',
    });
    await chamar(s, gestor.token, 'POST', '/api/crads/sync/enviar', {
      dispositivo_id: 'aparelho0000066',
      operacoes: [
        op({
          colecao: 'viveiro',
          registro_id: ARA,
          tipo: 'criar',
          dados: {
            sigla: 'ARA',
            nome: 'CRAD ARAGUATINS',
            ativo: true,
            telefone: '(63) 3474-0000',
          },
        }),
        op({
          colecao: 'viveiro',
          registro_id: PAL,
          tipo: 'criar',
          dados: { sigla: 'PAL', nome: 'CRAD PALMAS', ativo: true },
        }),
        op({
          colecao: 'usuario_viveiro',
          tipo: 'criar',
          dados: {
            usuario_id: vivA.id,
            perfil: 'viveirista',
            viveiro_id: ARA,
          },
        }),
        op({
          colecao: 'usuario_viveiro',
          tipo: 'criar',
          dados: {
            usuario_id: vivP.id,
            perfil: 'viveirista',
            viveiro_id: PAL,
          },
        }),
        op({
          colecao: 'usuario_viveiro',
          tipo: 'criar',
          dados: {
            usuario_id: coletor.id,
            perfil: 'coletor',
            viveiro_id: PAL,
          },
        }),
        op({
          colecao: 'especie',
          registro_id: ESP,
          tipo: 'criar',
          dados: { nome_cientifico: 'Transferia teste', publicada: true },
        }),
        op({
          colecao: 'nome_popular',
          tipo: 'criar',
          dados: {
            especie_id: ESP,
            nome: 'Árvore-que-viaja',
            nome_busca: 'arvore que viaja',
          },
        }),
      ],
    });
    coleta = (
      await criar('coleta', {
        especie_id: ESP,
        data: '2026-08-01',
        viveiro_id: ARA,
      })
    ).id;
    loteS = (
      await criar('lote_sementes', {
        codigo: 'LS-2026-501',
        especie_id: ESP,
        origem: 'coleta',
        data_formacao: '2026-08-02',
        validade: '2027-08-01',
        germinacao_teste_pct: 80,
        viveiro_id: ARA,
      })
    ).id;
    await criar('lote_sementes_coleta', {
      lote_sementes_id: loteS,
      coleta_id: coleta,
      viveiro_id: ARA,
    });
    await criar('movimento_sementes', {
      lote_sementes_id: loteS,
      tipo: 'entrada',
      quantidade_g: 2000,
      quantidade_unid: 800,
      data: '2026-08-02',
      viveiro_id: ARA,
    });
    loteM = (
      await criar('lote_mudas', {
        codigo: 'LM-2026-501-A',
        especie_id: ESP,
        lote_sementes_id: loteS,
        data_semeadura: '2026-08-10',
        fase_atual: 'pronta',
        situacao: 'ativo',
        viveiro_id: ARA,
      })
    ).id;
    await criar('movimento_estoque_mudas', {
      lote_mudas_id: loteM,
      tipo: 'entrada',
      quantidade: 100,
      data: '2026-09-01',
      viveiro_id: ARA,
    });
    await criar('reserva', {
      lote_mudas_id: loteM,
      quantidade: 30,
      situacao: 'ativa',
      especie_id: ESP,
      viveiro_id: ARA,
    });
  }, 30_000);
  afterAll(() => s?.parar());

  it('quem está em Palmas vê o que Araguatins tem (com o telefone); coletor não vê', async () => {
    const e = (await estoques(vivP.token)).dados;
    expect(e.viveiros.find((v: { id: string }) => v.id === ARA)).toMatchObject({ nome: 'CRAD ARAGUATINS', telefone: '(63) 3474-0000' });
    // o lote automático da coleta (ainda sem pesar) também aparece, marcado "a pesar"
    expect(e.sementes.filter((l: { a_pesar?: boolean }) => l.a_pesar)).toEqual([expect.objectContaining({ viveiro_id: ARA, g: 0, unid: 0 })]);
    expect(e.sementes.filter((l: { a_pesar?: boolean }) => !l.a_pesar)).toEqual([
      expect.objectContaining({
        lote_id: loteS,
        viveiro_id: ARA,
        especie: 'Árvore-que-viaja',
        g: 2000,
        unid: 800,
      }),
    ]);
    expect(e.mudas).toEqual([
      expect.objectContaining({
        lote_id: loteM,
        mudas: 100,
        disponiveis: 70,
      }),
    ]);
    expect((await estoques(coletor.token)).status).toBe(403);
  });

  it('mostra o telefone de quem trabalha no viveiro e as coletas que não viraram lote (árvore sem espécie)', async () => {
    const r = await chamar(s, vivA.token, 'POST', '/api/crads/minha-assinatura', { nome: 'Viveirista Araguatins', telefone: '(63) 98888-1111' });
    expect(r.status, JSON.stringify(r.dados)).toBe(200);
    const m = await criar('matriz', { codigo: 'MT-2026-0991', viveiro_id: ARA });
    await criar('coleta', { matriz_id: m.id, data: '2026-09-02', viveiro_id: ARA, material: 'semente', quantidade: 50, unidade: 'g' });
    const e = (await estoques(vivP.token)).dados;
    expect(e.contatos).toEqual([expect.objectContaining({ viveiro_id: ARA, nome: 'Viveirista Araguatins', perfil: 'viveirista', telefone: '(63) 98888-1111' })]);
    expect(e.coletas_sem_lote[ARA]).toBe(1);
    // o porquê do banco de sementes de cada viveiro
    expect(e.bancos[ARA]).toMatchObject({ sem_especie: 1 });
    expect(e.bancos[ARA].coletas).toBeGreaterThanOrEqual(2);
    expect(e.bancos[ARA].com_saldo).toBeGreaterThanOrEqual(1);
  });

  it('sementes em gramas: sai do saldo de Araguatins e já entra em Palmas (lote novo, ligado à origem), sem pedido', async () => {
    expect((await post(vivP.token, 'enviar', { tipo: 'sementes', lote_origem_id: loteS, viveiro_destino_id: PAL, quantidade: 300 })).dados.message).toMatch(/permissão para enviar/);
    expect((await post(vivA.token, 'enviar', { tipo: 'sementes', lote_origem_id: loteS, viveiro_destino_id: PAL, quantidade: 5000 })).dados.message).toBe('O lote tem 2.000 g de sementes.');
    const feita = (await post(vivA.token, 'enviar', { tipo: 'sementes', lote_origem_id: loteS, viveiro_destino_id: PAL, quantidade: 300, quem_leva: 'Motorista da SEMARH' })).dados;
    expect(feita).toMatchObject({
      situacao: 'recebida',
      enviado_por_nome: 'Viveirista Araguatins',
      quem_leva: 'Motorista da SEMARH',
      quantidade: 300,
      unidade: 'g',
      quantidade_g: 300,
      lote_destino_codigo: expect.stringMatching(/^LS-\d{4}-\d{3}$/),
    });
    expect((await estoques(vivP.token)).dados.sementes.find((l: { lote_id: string }) => l.lote_id === loteS)).toMatchObject({ g: 1700, unid: 800 });
    expect(await lista('movimento_sementes', `lote_sementes_id='${loteS}' && tipo='transferencia'`)).toEqual([expect.objectContaining({ quantidade_g: 300, viveiro_id: ARA })]);
    const novo = (await chamar(s, s.admin, 'GET', `/api/collections/lote_sementes/records/${feita.lote_destino_id}`)).dados;
    expect(novo).toMatchObject({ viveiro_id: PAL, especie_id: ESP, origem: 'transferencia', lote_origem_id: loteS, material_unidade: 'g', validade: expect.stringContaining('2027-08-01'), germinacao_teste_pct: 80 });
    expect(novo.observacao_origem).toBe('Veio do lote LS-2026-501 do CRAD ARAGUATINS (transferência).');
    expect(await lista('lote_sementes_coleta', `lote_sementes_id='${feita.lote_destino_id}'`)).toEqual([expect.objectContaining({ coleta_id: coleta, viveiro_id: PAL })]);
    expect((await estoques(vivP.token)).dados.sementes.find((l: { lote_id: string }) => l.lote_id === feita.lote_destino_id)).toMatchObject({ viveiro_id: PAL, g: 300, unidade: 'g', quantidade: 300 });
    expect((await lista('auditoria', `colecao='transferencia' && registro_id='${feita.id}'`)).map((a: { acao: string }) => a.acao)).toEqual(['enviar']);
    // pedir não existe mais
    expect((await post(vivP.token, 'pedir', { tipo: 'sementes', lote_origem_id: loteS, viveiro_destino_id: PAL, quantidade: 1 })).status).toBe(404);
  });

  it('frutos e litros: vai na medida da coleta, antes de pesar; o lote novo também fica a pesar', async () => {
    // coleta de frutos em litros: o lote automático guarda a medida
    const c = (await criar('coleta', { especie_id: ESP, data: '2026-09-01', viveiro_id: ARA, material: 'fruto', quantidade: 3, unidade: 'litros' })).id;
    const lig = (await lista('lote_sementes_coleta', `coleta_id='${c}'`))[0];
    const lt = (await chamar(s, s.admin, 'GET', `/api/collections/lote_sementes/records/${lig.lote_sementes_id}`)).dados;
    expect(lt).toMatchObject({ material: 'fruto', material_unidade: 'litros', material_qtd: 3 });
    expect((await estoques(vivA.token)).dados.sementes.find((l: { lote_id: string }) => l.lote_id === lt.id)).toMatchObject({ a_pesar: true, unidade: 'litros', quantidade: 3, nota: '3 litros de frutos' });

    // frutos contados
    const lf = (await criar('lote_sementes', { codigo: 'LS-2026-502', especie_id: ESP, origem: 'coleta', viveiro_id: ARA, material: 'fruto', material_unidade: 'frutos', material_qtd: 40 })).id;
    await criar('movimento_sementes', { lote_sementes_id: lf, tipo: 'entrada', data: '2026-09-02', viveiro_id: ARA });
    const enviar = (quantidade: number) => post(vivA.token, 'enviar', { tipo: 'sementes', lote_origem_id: lf, viveiro_destino_id: PAL, quantidade });
    expect((await enviar(50)).dados.message).toBe('O lote tem 40 frutos.');
    expect((await enviar(2.5)).dados.message).toBe('Use um número inteiro.');
    const t = (await enviar(15)).dados;
    expect(t).toMatchObject({ situacao: 'recebida', quantidade: 15, unidade: 'frutos', material: 'fruto' });
    const e = (await estoques(vivP.token)).dados.sementes;
    expect(e.find((l: { lote_id: string }) => l.lote_id === lf)).toMatchObject({ quantidade: 25, unidade: 'frutos' });
    expect(e.find((l: { lote_id: string }) => l.lote_id === t.lote_destino_id)).toMatchObject({ viveiro_id: PAL, a_pesar: true, quantidade: 15, unidade: 'frutos', nota: '15 frutos' });
    // os 25 que sobraram também podem ir: depois o lote some da lista
    await enviar(25);
    expect((await estoques(vivP.token)).dados.sementes.find((l: { lote_id: string }) => l.lote_id === lf)).toBeUndefined();
  });

  it('mudas: as reservadas não saem; já entra no outro viveiro', async () => {
    expect(
      (
        await post(vivA.token, 'enviar', {
          tipo: 'mudas',
          lote_origem_id: loteM,
          viveiro_destino_id: PAL,
          quantidade_mudas: 71,
        })
      ).dados.message,
    ).toMatch(/Podem sair 70 mudas/);
    const t = (
      await post(vivA.token, 'enviar', {
        tipo: 'mudas',
        lote_origem_id: loteM,
        viveiro_destino_id: PAL,
        quantidade_mudas: 40,
      })
    ).dados;
    const r = t;
    expect(r).toMatchObject({
      situacao: 'recebida',
      quantidade_mudas: 40,
      lote_destino_codigo: 'LM-2026-501-B',
    });
    const novo = (await chamar(s, s.admin, 'GET', `/api/collections/lote_mudas/records/${r.lote_destino_id}`)).dados;
    expect(novo).toMatchObject({
      viveiro_id: PAL,
      origem: 'transferencia',
      lote_origem_id: loteM,
      lote_sementes_id: loteS,
      fase_atual: 'pronta',
    });
    const e = (await estoques(vivP.token)).dados.mudas;
    expect(e.find((l: { lote_id: string }) => l.lote_id === loteM)).toMatchObject({ mudas: 60, disponiveis: 30 });
    expect(e.find((l: { lote_id: string }) => l.lote_id === r.lote_destino_id)).toMatchObject({ mudas: 40 });
  });

  it('a transferência vai para os aparelhos da equipe dos dois viveiros (e não para o coletor)', async () => {
    const receber = (t: string) => chamar(s, t, 'GET', '/api/crads/sync/receber?desde=0&limite=2000');
    const deTransf = (d: { registros?: { colecao: string; registro?: { excluido?: boolean } }[] }) => (d.registros ?? []).filter((x) => x.colecao === 'transferencia' && !x.registro?.excluido).length;
    expect(deTransf((await receber(vivA.token)).dados)).toBeGreaterThan(0);
    expect(deTransf((await receber(vivP.token)).dados)).toBeGreaterThan(0);
    expect(deTransf((await receber(coletor.token)).dados)).toBe(0);
  });
});

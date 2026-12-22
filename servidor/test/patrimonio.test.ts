/**
 * Patrimônio no servidor de verdade: plaqueta sem repetir, empréstimo com termo,
 * CPF protegido, ocorrência avisada por quem está com o bem, bloqueio da saída
 * (menos EPI), liberação e devolução.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { diaNoTocantins, gerarId, type Operacao } from '../../dominio/src/index';
import { chamar, criarUsuario, subirServidor, temPocketBase, type ServidorTeste } from './servidor';

const op = (p: Partial<Operacao> & Pick<Operacao, 'colecao' | 'tipo'>): Operacao => ({ op_id: gerarId(), registro_id: gerarId(), dados: {}, base: {}, base_versao: 0, criado_no_aparelho_em: new Date().toISOString(), dispositivo_id: 'aparelhopatri01', ...p });
const FOTO = 'data:image/jpeg;base64,' + 'A'.repeat(200);
const ASSINATURA = 'data:image/png;base64,' + 'B'.repeat(200);
const CPF = '52998224725';
const daqui = (n: number) => new Date(Date.parse(diaNoTocantins()) + n * 86_400_000).toISOString().slice(0, 10);

describe.skipIf(!temPocketBase)('patrimônio (servidor real)', () => {
  let s: ServidorTeste;
  type U = { id: string; token: string };
  let admin: U, almox: U, ana: U, fora: U;
  const rocadeira = gerarId();
  const bomba = gerarId();
  const trena = gerarId();
  let termo = '';

  const enviar = async (u: U, ops: Operacao[]) => (await chamar(s, u.token, 'POST', '/api/crads/sync/enviar', { dispositivo_id: 'aparelhopatri01', operacoes: ops })).dados.resultados as { status: string; motivo?: string; registro?: Record<string, unknown> }[];
  const receber = async (u: U, col: string) => ((await chamar(s, u.token, 'GET', '/api/crads/sync/receber?desde=0&limite=2000')).dados.registros as { colecao: string; registro: Record<string, unknown> }[]).filter((r) => r.colecao === col && !r.registro.excluido).map((r) => r.registro);
  const almoxApi = async (u: U, rota: string, corpo?: unknown) => await chamar(s, u.token, corpo === undefined ? 'GET' : 'POST', `/api/crads/almox/${rota}`, corpo as never);
  const novoBem = (id: string, nome: string, patrimonio: string) => op({ colecao: 'almox_bem', registro_id: id, tipo: 'criar', dados: { patrimonio, patrimonio_chave: patrimonio.replace(/^0+/, ''), nome, estado: 'bom', situacao: 'disponivel', local: 'Almoxarifado Central', categoria: 'ferramenta', origem: 'foto' } });
  const corpo = (m = {}) => ({ usuario_id: ana.id, cpf: CPF, telefone: '63 99999-0000', funcao: 'Viveirista', lotacao: 'CRAD Palmas', local_uso: 'Viveiro de Palmas', finalidade: 'Roçada', devolver_ate: daqui(10), assinatura: ASSINATURA, bens: [{ id: rocadeira, estado: 'bom', foto: FOTO }], ...m });
  const bemAgora = async (id: string) => (await receber(almox, 'almox_bem')).find((b) => b.id === id)!;
  const avisar = (u: U, bem: string, tipo: string, id = gerarId()) => op({ colecao: 'almox_ocorrencia', registro_id: id, tipo: 'criar', dados: { codigo: `OC-P-PATR-${id.slice(0, 3).replace(/\D/g, '1')}`, bem_id: bem, tipo, relato: 'Caiu do caminhão', situacao: 'aberta', usuario_id: u.id, bem_nome: 'inventado' } });

  beforeAll(async () => {
    s = await subirServidor({});
    admin = await criarUsuario(s, 'admin@pat.local', { gestor_geral: true });
    almox = await criarUsuario(s, 'almox@pat.local');
    ana = await criarUsuario(s, 'ana@pat.local');
    fora = await criarUsuario(s, 'fora@pat.local', { solicitante: true });
    await almoxApi(admin, 'pessoas', { email: 'almox@pat.local', almox: 'almoxarife' });
    await almoxApi(admin, 'pessoas', { email: 'ana@pat.local', almox: 'pede_almox' });
  }, 30_000);
  afterAll(() => s?.parar());

  it('cadastro: a mesma plaqueta não entra duas vezes; a linha do tempo começa', async () => {
    expect((await enviar(almox, [novoBem(rocadeira, 'Roçadeira', '004512'), novoBem(bomba, 'Motobomba', '4513'), novoBem(trena, 'Trena', '77')])).map((r) => r.status)).toEqual(['aplicada', 'aplicada', 'aplicada']);
    expect((await enviar(almox, [novoBem(gerarId(), 'Outra', '4512')]))[0]).toMatchObject({ status: 'rejeitada', motivo: 'O patrimônio 4512 já está cadastrado: Roçadeira.' });
    expect((await enviar(ana, [novoBem(gerarId(), 'X', '99')]))[0].status).toBe('rejeitada');
    expect((await receber(almox, 'almox_bem_evento')).filter((e) => e.bem_id === rocadeira)).toMatchObject([{ tipo: 'entrada' }]);
    expect(await receber(ana, 'almox_bem')).toHaveLength(0);
  });

  it('empréstimo: confere tudo, gera o termo CO e guarda o CPF só para quem pode', async () => {
    const m = async (u: U, x = {}) => (await almoxApi(u, 'emprestar', corpo(x))).dados.message as string;
    expect(await m(ana)).toMatch(/almoxarife/);
    expect(await m(almox, { cpf: '111' })).toMatch(/CPF/);
    expect(await m(almox, { devolver_ate: daqui(-1) })).toMatch(/data de devolução/);
    expect(await m(almox, { assinatura: '' })).toMatch(/assinatura/);
    expect(await m(almox, { bens: [{ id: rocadeira, estado: 'bom' }] })).toMatch(/foto de hoje/);
    expect(await m(almox, { usuario_id: fora.id })).toMatch(/só para a SEMARH/);
    expect(await m(almox, { usuario_id: almox.id })).toMatch(/próprio empréstimo/);
    const pessoas = (await almoxApi(almox, 'comodatarios')).dados.pessoas as { usuario_id: string }[];
    expect(pessoas.map((p) => p.usuario_id).sort()).toEqual([admin.id, ana.id].sort());

    const r = await almoxApi(almox, 'emprestar', corpo());
    expect(r.dados.codigo, JSON.stringify(r.dados)).toMatch(/^CO-\d{4}-0001$/);
    termo = r.dados.id;
    expect(await bemAgora(rocadeira)).toMatchObject({ situacao: 'emprestado', responsavel_usuario_id: ana.id, local: 'Viveiro de Palmas', emprestimo_id: termo });
    expect(await m(almox)).toMatch(/não está no almoxarifado: Emprestado/);
    // CPF: almoxarife, administrador e a própria pessoa
    expect((await receber(almox, 'almox_comodatario'))[0]).toMatchObject({ cpf: CPF, assinatura: { imagem: ASSINATURA } });
    expect(await receber(ana, 'almox_comodatario')).toHaveLength(1);
    expect(await receber(admin, 'almox_comodatario')).toHaveLength(1);
    expect(await receber(fora, 'almox_comodatario')).toHaveLength(0);
    expect(JSON.stringify(await receber(ana, 'almox_emprestimo'))).not.toContain(CPF);
    // o aparelho não muda o empréstimo nem a situação do bem
    expect((await enviar(admin, [op({ colecao: 'almox_emprestimo', registro_id: termo, tipo: 'alterar', dados: { devolver_ate: daqui(99) }, base_versao: 1 })]))[0].status).toBe('rejeitada');
    expect((await enviar(almox, [op({ colecao: 'almox_bem', registro_id: rocadeira, tipo: 'alterar', dados: { situacao: 'disponivel' }, base: { situacao: 'emprestado' }, base_versao: 2 })]))[0].status).toBe('rejeitada');
  });

  it('quebrou: quem está com o bem avisa; tudo fica bloqueado, menos EPI; devolver libera', async () => {
    // só quem está com o bem (ou o almoxarife) avisa
    expect((await enviar(ana, [avisar(ana, bomba, 'quebrou')]))[0]).toMatchObject({ status: 'rejeitada', motivo: expect.stringMatching(/quem está com o bem/) });
    const [r] = await enviar(ana, [avisar(ana, rocadeira, 'quebrou')]);
    expect(r).toMatchObject({ status: 'aplicada', registro: { bem_nome: 'Roçadeira', patrimonio: '004512', emprestimo_id: termo, usuario_id: ana.id, codigo: expect.stringMatching(/^OC-\d{4}-\d{4}$/) } });
    expect(await bemAgora(rocadeira)).toMatchObject({ estado: 'quebrado', situacao: 'emprestado' });

    // outro bem: bloqueado; o administrador libera com o motivo
    const outroBem = corpo({ bens: [{ id: trena, estado: 'bom', foto: FOTO }] });
    expect((await almoxApi(almox, 'emprestar', outroBem)).dados.message).toMatch(/Saída bloqueada .*Roçadeira \(Pat\. 004512\): quebrado/);
    expect((await almoxApi(almox, 'emprestar', { ...outroBem, liberacao_motivo: 'Urgente' })).status).toBe(400);
    expect((await almoxApi(admin, 'emprestar', outroBem)).dados.message).toMatch(/escreva o motivo/);
    expect((await almoxApi(admin, 'emprestar', { ...outroBem, liberacao_motivo: 'Urgente' })).dados).toMatchObject({ liberacao_motivo: 'Urgente' });

    // material: adubo não sai, luva (EPI) sai
    const [adubo, luva, pAdubo, pLuva] = [gerarId(), gerarId(), gerarId(), gerarId()];
    const item = (id: string, nome: string, categoria: string) => [op({ colecao: 'almox_item', registro_id: id, tipo: 'criar', dados: { codigo: `AL-P-PATR-${nome.length}`, nome, unidade: 'unidade', categoria } }), op({ colecao: 'almox_mov', tipo: 'criar', dados: { item_id: id, tipo: 'entrada', quantidade: 10 } })];
    await enviar(almox, [...item(adubo, 'Adubo', 'insumo'), ...item(luva, 'Luva', 'epi')]);
    const pedir = (id: string, it: string) => op({ colecao: 'almox_pedido', registro_id: id, tipo: 'criar', dados: { codigo: `PA-P-PATR-${it === adubo ? 1 : 2}`, solicitante_usuario_id: ana.id, solicitante_nome: 'Ana', destino: 'Palmas', situacao: 'enviado', itens: [{ item_id: it, nome: 'x', unidade: 'unidade', pedida: 1 }] } });
    expect((await enviar(ana, [pedir(pAdubo, adubo), pedir(pLuva, luva)])).map((x) => x.status)).toEqual(['aplicada', 'aplicada']);
    for (const [p, i] of [[pAdubo, adubo], [pLuva, luva]]) await almoxApi(admin, `pedido/${p}/analisar`, { aprovar: { [i]: 1 } });
    const entregar = (p: string, i: string) => almoxApi(almox, `pedido/${p}/entregar`, { entregar: { [i]: 1 }, recebedor: 'Beto' });
    expect((await entregar(pLuva, luva)).dados.situacao).toBe('entregue');
    expect((await entregar(pAdubo, adubo)).dados.message).toMatch(/Saída bloqueada .*Só EPI/);
    expect((await almoxApi(almox, `pedido/${pAdubo}/liberar`, { motivo: 'x' })).status).toBe(400);
    expect((await almoxApi(admin, `pedido/${pAdubo}/liberar`, { motivo: '' })).status).toBe(400);
    expect((await almoxApi(admin, `pedido/${pAdubo}/liberar`, { motivo: 'Plantio amanhã' })).dados.liberacao_motivo).toBe('Plantio amanhã');
    expect((await entregar(pAdubo, adubo)).dados.situacao).toBe('entregue');
    // saída sem pedido, com o nome da pessoa: também bloqueia
    const nomeAna = String((await receber(almox, 'almox_emprestimo')).find((e) => e.id === termo)!.comodatario_nome);
    const saida = gerarId();
    await enviar(almox, [op({ colecao: 'almox_mov', registro_id: saida, tipo: 'criar', dados: { item_id: adubo, tipo: 'saida', quantidade: 1, destino: 'Palmas' } })]);
    expect((await almoxApi(almox, 'saidas/recebidas', { ids: [saida], recebedor: nomeAna })).dados.message).toMatch(/Saída bloqueada/);

    // devolução: bem quebrado precisa da foto e do que está errado; resolve a ocorrência e encerra o termo
    const dev = (m = {}) => almoxApi(almox, `emprestimo/${termo}/devolver`, { bem_id: rocadeira, estado: 'quebrado', observacao: 'Lâmina quebrada', foto: FOTO, ...m });
    expect((await almoxApi(ana, `emprestimo/${termo}/devolver`, { bem_id: rocadeira, estado: 'bom' })).status).toBe(400);
    expect((await dev({ foto: '' })).dados.message).toMatch(/foto/);
    expect((await dev()).dados.situacao).toBe('encerrado');
    expect((await dev()).dados.message).toMatch(/já foi devolvido/);
    expect(await bemAgora(rocadeira)).toMatchObject({ situacao: 'manutencao', estado: 'quebrado', responsavel_usuario_id: '', emprestimo_id: '' });
    expect((await receber(ana, 'almox_ocorrencia'))[0]).toMatchObject({ situacao: 'resolvida' });
    expect((await almoxApi(almox, 'saidas/recebidas', { ids: [saida], recebedor: nomeAna })).dados.ok).toBe(true);
    expect((await receber(almox, 'almox_bem_evento')).filter((e) => e.bem_id === rocadeira).map((e) => e.tipo)).toEqual(['entrada', 'emprestimo', 'ocorrencia', 'devolucao']);
  });

  it('furto: precisa do boletim e da liberação do almoxarifado; o bem continua fora', async () => {
    const id = gerarId();
    expect((await enviar(ana, [avisar(ana, trena, 'furtado', id)]))[0].status).toBe('aplicada');
    expect(await bemAgora(trena)).toMatchObject({ situacao: 'furtado' });
    const liberar = (u: U, motivo = 'BO conferido') => almoxApi(u, `ocorrencia/${id}/liberar`, { motivo });
    expect((await liberar(ana)).status).toBe(400);
    expect((await liberar(almox, '')).dados.message).toMatch(/motivo/);
    expect((await liberar(almox)).dados.message).toMatch(/boletim/);
    const fd = new FormData();
    fd.append('boletim', new Blob([Buffer.from('%PDF-1.4 bo')], { type: 'application/pdf' }), 'bo.pdf');
    const up = await fetch(`${s.url}/api/crads/arquivo/almox_ocorrencia/${id}/boletim`, { method: 'POST', headers: { authorization: ana.token }, body: fd });
    expect(up.status, await up.text()).toBe(200);
    expect((await liberar(almox)).dados.situacao).toBe('resolvida');
    expect(await bemAgora(trena)).toMatchObject({ situacao: 'furtado', responsavel_usuario_id: '' });
    expect((await receber(ana, 'almox_emprestimo')).every((e) => e.situacao === 'encerrado')).toBe(true);
    // livre de novo
    expect((await almoxApi(almox, 'emprestar', corpo({ bens: [{ id: bomba, estado: 'bom', foto: FOTO }], devolver_ate: daqui(1) }))).status).toBe(200);
    expect((await almoxApi(almox, `bem/${trena}/mudar`, { acao: 'achado', texto: 'Na caixa do trator' })).dados.situacao).toBe('disponivel');
  });

  it('prazo: aviso uma vez por prazo, prazo novo e mudanças do bem; baixa só do administrador', async () => {
    const e = (await receber(almox, 'almox_emprestimo')).find((x) => x.situacao === 'ativo')!;
    const rodar = (hoje: string) => chamar(s, s.admin, 'POST', '/api/crads/manutencao/expirar', { hoje });
    const agora = async () => (await receber(ana, 'almox_emprestimo')).find((x) => x.id === e.id)!;
    await rodar(diaNoTocantins());
    expect(await agora()).toMatchObject({ lembrete_de: daqui(1), atraso_de: '' });
    await rodar(daqui(2));
    const v = Number((await agora()).versao);
    await rodar(daqui(3));
    expect(await agora()).toMatchObject({ atraso_de: daqui(1), versao: v });
    expect((await almoxApi(almox, `emprestimo/${e.id}/prorrogar`, { ate: daqui(1), motivo: 'x' })).status).toBe(400);
    expect((await almoxApi(almox, `emprestimo/${e.id}/prorrogar`, { ate: daqui(20), motivo: 'Serviço continua' })).dados).toMatchObject({ devolver_ate: daqui(20), atraso_de: '' });
    expect((await almoxApi(almox, `bem/${bomba}/mudar`, { acao: 'baixa', texto: 'x' })).dados.message).toMatch(/Registre a devolução/);
    expect((await almoxApi(almox, `bem/${rocadeira}/mudar`, { acao: 'baixa', texto: 'Sem conserto' })).dados.message).toMatch(/administrador/);
    expect((await almoxApi(almox, `bem/${rocadeira}/mudar`, { acao: 'conserto' })).dados).toMatchObject({ situacao: 'disponivel', estado: 'bom' });
    expect((await almoxApi(admin, `bem/${rocadeira}/mudar`, { acao: 'baixa', texto: 'Sem conserto' })).dados.situacao).toBe('baixado');
    expect((await enviar(almox, [avisar(almox, rocadeira, 'quebrou')]))[0].status).toBe('rejeitada');
  });
});

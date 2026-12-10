import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { gerarId, type Operacao } from '../../dominio/src/index';
import { chamar, criarUsuario, subirServidor, temPocketBase, type ServidorTeste } from './servidor';
import { subirSmtpFalso, textoDoEmail } from './smtp-falso';

const VIV = 'vivemail0000001';
const ESP = 'especieemail001';
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const op = (p: Partial<Operacao> & Pick<Operacao, 'colecao' | 'tipo'>): Operacao => ({
  op_id: gerarId(),
  registro_id: gerarId(),
  dados: {},
  base: {},
  base_versao: 0,
  criado_no_aparelho_em: '2026-11-30T10:00:00.000Z',
  dispositivo_id: 'aparelho0000055',
  ...p,
});

describe.skipIf(!temPocketBase)('e-mail para quem pediu, depois da retirada', () => {
  let s: ServidorTeste;
  let smtp: Awaited<ReturnType<typeof subirSmtpFalso>>;
  let gestor: { id: string; token: string };
  let viveirista: { id: string; token: string };
  let sol: { id: string; token: string };
  const enviar = (t: string, ops: Operacao[]) => chamar(s, t, 'POST', '/api/crads/sync/enviar', { dispositivo_id: 'aparelho0000055', operacoes: ops });
  const criar = async (col: string, dados: object) => (await chamar(s, s.admin, 'POST', `/api/collections/${col}/records`, dados)).dados as { id: string };
  const fila = async (retirada: string) => (await chamar(s, s.admin, 'GET', `/api/collections/email_fila/records?filter=${encodeURIComponent(`retirada_id='${retirada}'`)}`)).dados.items[0];
  const rodar = (agora?: string) => chamar(s, s.admin, 'POST', '/api/crads/manutencao/emails', agora ? { agora } : {});

  /** um pedido aprovado (20 mudas entregues) e a retirada registrada pelo viveirista */
  async function retirar(codigo: string, quem: { usuario?: string; pessoa: string }) {
    const d = await criar('doacao', { codigo, solicitante_pessoa_id: quem.pessoa, solicitante_usuario_id: quem.usuario ?? '', situacao: 'aprovada', viveiro_id: VIV, local_plantio: 'Palmas · Sítio Boa Vista', versao: 1 });
    await criar('doacao_item', { doacao_id: d.id, especie_id: ESP, qtd_pedida: 20, qtd_aprovada: 20, qtd_entregue: 20, viveiro_id: VIV, versao: 1 });
    const retirada = gerarId();
    const r = await enviar(viveirista.token, [op({ colecao: 'retirada', registro_id: retirada, tipo: 'criar', dados: { doacao_id: d.id, data: '2026-11-30', recebedor_nome: 'Maria da Silva', entregue_por: viveirista.id, viveiro_id: VIV } })]);
    expect(r.dados.resultados[0].status, JSON.stringify(r.dados)).toBe('aplicada');
    return { doacao: d.id, retirada };
  }
  async function anexarTermo(retirada: string) {
    const form = new FormData();
    form.append('termo_pdf', new Blob(['%PDF-1.4 termo de entrega'], { type: 'application/pdf' }), 'termo.pdf');
    const r = await fetch(`${s.url}/api/crads/arquivo/retirada/${retirada}/termo_pdf`, { method: 'POST', headers: { authorization: viveirista.token }, body: form });
    expect(r.status, await r.clone().text()).toBe(200);
  }

  beforeAll(async () => {
    s = await subirServidor();
    smtp = await subirSmtpFalso();
    gestor = await criarUsuario(s, 'gestor@email.local', { gestor_geral: true, name: 'Gestora' });
    viveirista = await criarUsuario(s, 'viveirista@email.local', { name: 'Vivi Viveirista' });
    sol = await criarUsuario(s, 'maria@exemplo.com.br', { solicitante: true, name: 'Maria' });
    await enviar(gestor.token, [
      op({ colecao: 'viveiro', registro_id: VIV, tipo: 'criar', dados: { sigla: 'EML', nome: 'CRAD PALMAS', ativo: true } }),
      op({ colecao: 'usuario_viveiro', tipo: 'criar', dados: { usuario_id: viveirista.id, perfil: 'viveirista', viveiro_id: VIV } }),
      op({ colecao: 'especie', registro_id: ESP, tipo: 'criar', dados: { nome_cientifico: 'Handroanthus albus', publicada: true } }),
      op({ colecao: 'nome_popular', tipo: 'criar', dados: { especie_id: ESP, nome: 'Ipê-amarelo', nome_busca: 'ipe amarelo' } }),
      op({ colecao: 'parametro', tipo: 'criar', dados: { chave: 'logomarca_instituicao', valor: { imagem: PNG, largura: 1, altura: 1 } } }),
    ]);
  }, 30_000);
  afterAll(async () => {
    await s?.parar();
    await smtp?.parar();
  });

  it('sem o e-mail configurado no servidor: a retirada espera na fila, e o teste diz o que falta', async () => {
    const { retirada } = await retirar('DO-2026-701', { usuario: sol.id, pessoa: (await criar('pessoa', { nome: 'Maria' })).id });
    await rodar(new Date(Date.now() + 7 * 3600_000).toISOString());
    expect(await fila(retirada)).toMatchObject({ situacao: 'aguardando', erro: expect.stringContaining('não está configurado') });
    expect((await chamar(s, viveirista.token, 'POST', '/api/crads/email/testar', {})).dados.message).toMatch(/não está configurado/);

    // agora o administrador configura o Gmail (aqui, o servidor de mentira)
    const cfg = await chamar(s, s.admin, 'PATCH', '/api/settings', { meta: { senderName: 'CRAD · SEMARH', senderAddress: 'geprh2023@gmail.com' }, smtp: { enabled: true, host: '127.0.0.1', port: smtp.porta, tls: false } });
    expect(cfg.status, JSON.stringify(cfg.dados)).toBe(200);
    await rodar(new Date(Date.now() + 7 * 3600_000).toISOString());
    expect((await fila(retirada)).situacao).toBe('enviado');
    smtp.mensagens.length = 0;
  });

  it('a assinatura é de quem registrou a retirada (cada um preenche a sua)', async () => {
    expect((await chamar(s, viveirista.token, 'GET', '/api/crads/minha-assinatura')).dados.assinatura).toMatchObject({ nome: 'Vivi Viveirista' });
    const nova = { nome: 'Vivi Viveirista', cargo: 'Técnica do viveiro', linhas: 'Gerência de Revitalização de Bacias Hidrográficas\nSecretaria do Meio Ambiente e Recursos Hídricos do Estado do Tocantins (SEMARH)', site: 'www.to.gov.br/semarh' };
    expect((await chamar(s, viveirista.token, 'POST', '/api/crads/minha-assinatura', nova)).dados.assinatura).toEqual({ ...nova, telefone: '' });
    expect((await chamar(s, sol.token, 'GET', '/api/crads/minha-assinatura')).status).toBe(403);
    // e-mail de teste para a própria pessoa
    expect((await chamar(s, viveirista.token, 'POST', '/api/crads/email/testar', {})).dados).toEqual({ ok: true, para: 'viveirista@email.local' });
    expect(smtp.mensagens.pop()!.para).toEqual(['viveirista@email.local']);
  });

  it('pedido pelo app: e-mail para a conta de quem pediu, com os detalhes, a assinatura, a logomarca e o termo anexado', async () => {
    const { doacao, retirada } = await retirar('DO-2026-702', { usuario: sol.id, pessoa: (await criar('pessoa', { nome: 'Maria' })).id });
    // o termo em PDF ainda não chegou do aparelho: espera
    await rodar();
    expect((await fila(retirada)).situacao).toBe('aguardando');
    expect(smtp.mensagens).toHaveLength(0);
    // chegou o termo: o e-mail sai na hora
    await anexarTermo(retirada);
    await expect.poll(() => smtp.mensagens.length).toBe(1);
    const m = smtp.mensagens[0];
    expect(m.para).toEqual(['maria@exemplo.com.br']);
    expect(m.de).toContain('geprh2023@gmail.com');
    const texto = textoDoEmail(m.bruto);
    expect(texto).toContain('Prezado(a) Senhor(a),');
    expect(texto).toContain('Informamos que a retirada das mudas foi concluída com êxito.');
    expect(texto).toContain('Ipê-amarelo: 20');
    expect(texto).toContain('No app CRAD, abra Pós-plantio, toque no pedido DO-2026-702');
    expect(texto).toContain('Técnica do viveiro');
    expect(m.bruto).toMatch(/filename="?termo-DO-2026-702\.pdf/);
    expect(m.bruto).toMatch(/Content-ID: <logomarca\.png>/i);
    expect(texto).toContain('cid:logomarca.png');
    expect(await fila(retirada)).toMatchObject({ situacao: 'enviado', para: 'maria@exemplo.com.br' });
    const aud = (await chamar(s, s.admin, 'GET', `/api/collections/auditoria/records?filter=${encodeURIComponent(`acao='enviar_email' && registro_id='${doacao}'`)}`)).dados.items;
    expect(aud).toEqual([expect.objectContaining({ usuario_id: 'sistema' })]);
    // não manda de novo
    await rodar(new Date(Date.now() + 7 * 3600_000).toISOString());
    expect(smtp.mensagens).toHaveLength(1);
  });

  it('pedido no balcão: vai para o e-mail anotado (sem e-mail, fica registrado)', async () => {
    const pessoa = await criar('pessoa', { nome: 'João do Balcão' });
    await criar('dados_pessoais', { pessoa_id: pessoa.id, documento: '52998224725', email: 'joao@exemplo.com' });
    const { retirada } = await retirar('DO-2026-703', { pessoa: pessoa.id });
    await anexarTermo(retirada);
    await expect.poll(() => smtp.mensagens.map((m) => m.para[0])).toContain('joao@exemplo.com');

    const semEmail = await criar('pessoa', { nome: 'Sem E-mail' });
    const r2 = await retirar('DO-2026-704', { pessoa: semEmail.id });
    await anexarTermo(r2.retirada);
    await expect.poll(async () => (await fila(r2.retirada)).situacao).toBe('sem_email');
  });

  it('Plantando Água: não manda e-mail', async () => {
    const pessoa = await criar('pessoa', { nome: 'Maria' });
    const d = await criar('doacao', { codigo: 'DO-2026-705', solicitante_pessoa_id: pessoa.id, solicitante_usuario_id: sol.id, situacao: 'aprovada', viveiro_id: VIV, versao: 1 });
    await criar('doacao_programa_historico', { doacao_id: d.id, programa_id: 'plantandoagua01', acao: 'marcou', viveiro_id: VIV });
    const retirada = gerarId();
    await enviar(viveirista.token, [op({ colecao: 'retirada', registro_id: retirada, tipo: 'criar', dados: { doacao_id: d.id, data: '2026-11-30', recebedor_nome: 'Maria', viveiro_id: VIV } })]);
    const antes = smtp.mensagens.length;
    await anexarTermo(retirada);
    await expect.poll(async () => (await fila(retirada)).situacao).toBe('dispensado');
    expect(smtp.mensagens.length).toBe(antes);
  });

  it('retirada com mais de 15 dias sem e-mail: não manda mais (não chega atrasado)', async () => {
    const { retirada } = await retirar('DO-2026-707', { usuario: sol.id, pessoa: (await criar('pessoa', { nome: 'Maria' })).id });
    const antes = smtp.mensagens.length;
    await rodar(new Date(Date.now() + 16 * 24 * 3600_000).toISOString());
    expect((await fila(retirada)).situacao).toBe('cancelado');
    expect(smtp.mensagens.length).toBe(antes);
  });

  it('o Gmail falhou: tenta de novo depois; sem o termo por 6 horas, manda sem anexo', async () => {
    const { retirada } = await retirar('DO-2026-706', { usuario: sol.id, pessoa: (await criar('pessoa', { nome: 'Maria' })).id });
    const depois = new Date(Date.now() + 7 * 3600_000).toISOString();
    smtp.falhar(1);
    await rodar(depois);
    expect(await fila(retirada)).toMatchObject({ situacao: 'aguardando', tentativas: 1 });
    await rodar(depois);
    expect((await fila(retirada)).situacao).toBe('enviado');
    const m = smtp.mensagens[smtp.mensagens.length - 1];
    expect(m.bruto).not.toMatch(/termo-DO-2026-706\.pdf/);
    expect(textoDoEmail(m.bruto)).not.toContain('Segue anexo');
  });

  it('na ficha do pedido: a equipe vê como está o e-mail e manda agora (retirada antiga, fora da fila)', async () => {
    // retirada gravada direto, como as de antes da atualização do servidor: não entrou na fila
    const pessoa = await criar('pessoa', { nome: 'Maria' });
    const d = await criar('doacao', { codigo: 'DO-2026-708', solicitante_pessoa_id: pessoa.id, solicitante_usuario_id: sol.id, situacao: 'retirada', viveiro_id: VIV, versao: 1 });
    await criar('doacao_item', { doacao_id: d.id, especie_id: ESP, qtd_pedida: 3, qtd_aprovada: 3, qtd_entregue: 3, viveiro_id: VIV, versao: 1 });
    await criar('retirada', { doacao_id: d.id, data: '2026-10-01', recebedor_nome: 'Maria', viveiro_id: VIV, versao: 1 });
    const estado = (await chamar(s, viveirista.token, 'GET', `/api/crads/doacao/${d.id}/email`)).dados;
    expect(estado).toMatchObject({ situacao: 'sem_registro', configurado: true });
    expect(estado.texto).toMatch(/não entrou na fila/);
    // quem pediu não vê
    expect((await chamar(s, sol.token, 'GET', `/api/crads/doacao/${d.id}/email`)).status).toBe(400);
    const antes = smtp.mensagens.length;
    const r = (await chamar(s, viveirista.token, 'POST', `/api/crads/doacao/${d.id}/email/enviar`, {})).dados;
    expect(r).toMatchObject({ situacao: 'enviado', para: 'ma***@exemplo.com.br' });
    expect(smtp.mensagens.length).toBe(antes + 1);
    expect(textoDoEmail(smtp.mensagens[smtp.mensagens.length - 1].bruto)).toContain('Pedido: DO-2026-708');
  });

  it('sem e-mail: a equipe escreve o e-mail na ficha e manda; Plantando Água não recebe', async () => {
    const pessoa = await criar('pessoa', { nome: 'Sem E-mail Ainda' });
    const { doacao, retirada } = await retirar('DO-2026-709', { pessoa: pessoa.id });
    await anexarTermo(retirada);
    await expect.poll(async () => (await fila(retirada)).situacao).toBe('sem_email');
    expect((await chamar(s, viveirista.token, 'GET', `/api/crads/doacao/${doacao}/email`)).dados.texto).toMatch(/^Quem pediu não tem e-mail registrado/);
    expect((await chamar(s, viveirista.token, 'POST', `/api/crads/doacao/${doacao}/email/enviar`, { email: 'errado@' })).dados.message).toBe('Confira o e-mail.');
    const r = (await chamar(s, gestor.token, 'POST', `/api/crads/doacao/${doacao}/email/enviar`, { email: 'ana@exemplo.org' })).dados;
    expect(r).toMatchObject({ situacao: 'enviado', para: 'ana@exemplo.org' });
    expect(smtp.mensagens[smtp.mensagens.length - 1].para).toEqual(['ana@exemplo.org']);
    const dp = (await chamar(s, s.admin, 'GET', `/api/collections/dados_pessoais/records?filter=${encodeURIComponent(`pessoa_id='${pessoa.id}'`)}`)).dados.items;
    expect(dp[0].email).toBe('ana@exemplo.org');

    const p2 = await criar('pessoa', { nome: 'Maria' });
    const d2 = await criar('doacao', { codigo: 'DO-2026-710', solicitante_pessoa_id: p2.id, solicitante_usuario_id: sol.id, situacao: 'retirada', viveiro_id: VIV, versao: 1 });
    await criar('doacao_programa_historico', { doacao_id: d2.id, programa_id: 'plantandoagua01', acao: 'marcou', viveiro_id: VIV });
    await criar('retirada', { doacao_id: d2.id, data: '2026-11-30', viveiro_id: VIV, versao: 1 });
    expect((await chamar(s, viveirista.token, 'POST', `/api/crads/doacao/${d2.id}/email/enviar`, {})).dados.message).toMatch(/^Plantando Água/);
  });

  it('retirada completada depois (o registro já existia): também entra na fila', async () => {
    const pessoa = await criar('pessoa', { nome: 'Maria' });
    const d = await criar('doacao', { codigo: 'DO-2026-711', solicitante_pessoa_id: pessoa.id, solicitante_usuario_id: sol.id, situacao: 'aprovada', viveiro_id: VIV, versao: 1 });
    const ret = await criar('retirada', { doacao_id: d.id, data: '2026-11-30', viveiro_id: VIV, versao: 1 });
    expect(await fila(ret.id)).toBeUndefined();
    const r = await enviar(viveirista.token, [op({ colecao: 'retirada', registro_id: ret.id, tipo: 'alterar', base_versao: 1, base: { recebedor_nome: '' }, dados: { recebedor_nome: 'Maria da Silva' } })]);
    expect(r.dados.resultados[0].status, JSON.stringify(r.dados)).toBe('aplicada');
    expect((await fila(ret.id)).situacao).toBe('aguardando');
  });
});

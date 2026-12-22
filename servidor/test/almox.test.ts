/**
 * Almoxarifado central: perfis dados pelo administrador, chave da IA só no
 * servidor, identificação pela foto (Gemini falso), imagens livres (Openverse
 * falso), pedido → aprovação (só o administrador) → entrega com baixa no
 * estoque, e o saldo que nunca fica negativo.
 */
import { createServer, type Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { gerarId, type Operacao } from '../../dominio/src/index';
import { chamar, criarUsuario, subirServidor, temPocketBase, type ServidorTeste } from './servidor';

const op = (p: Partial<Operacao> & Pick<Operacao, 'colecao' | 'tipo'>): Operacao => ({
  op_id: gerarId(),
  registro_id: gerarId(),
  dados: {},
  base: {},
  base_versao: 0,
  criado_no_aparelho_em: new Date().toISOString(),
  dispositivo_id: 'aparelhoalmox01',
  ...p,
});

// Serviços de fora, falsos: Gemini (com um modelo que "saiu do ar") e Openverse.
/** muda o comportamento do modelo rápido falso: normal, na dúvida, sem responder, ou sem aceitar "thinking" */
let modoRapido: 'normal' | 'duvida' | 'mudo' | 'sem_thinking' = 'normal';
const recebidos: { url: string; chave: string; corpo: string }[] = [];
let falso: Server;
let portaFalso = 0;
function subirFalso(): Promise<void> {
  falso = createServer((req, res) => {
    let corpo = '';
    req.on('data', (d) => (corpo += d));
    req.on('end', () => {
      recebidos.push({ url: req.url ?? '', chave: String(req.headers['x-goog-api-key'] ?? ''), corpo });
      res.setHeader('content-type', 'application/json');
      if (req.url?.startsWith('/v1beta/models/gemini-3.5-flash-lite:') && modoRapido !== 'normal') {
        if (modoRapido === 'mudo') return; // nunca responde: o servidor desiste e passa ao outro modelo
        if (modoRapido === 'sem_thinking' && corpo.includes('thinkingConfig')) {
          res.statusCode = 400;
          return res.end('{"error":{"code":400,"message":"Thinking level is not supported for this model."}}');
        }
        const certeza = modoRapido === 'duvida' ? 'baixa' : 'alta';
        return res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ nome: 'Isqueiro', descricao: '', categoria: 'outro', unidade: 'unidade', certeza }) }] } }] }));
      }
      if (req.url?.startsWith('/v1beta/models/modelo-velho:')) {
        res.statusCode = 404;
        return res.end('{"error":{"code":404}}');
      }
      if (req.url?.startsWith('/v1beta/models?')) return res.end(JSON.stringify({ models: [{ name: 'models/gemini-9-flash-image', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-9-flash-lite', supportedGenerationMethods: ['generateContent'] }] }));
      if (req.url?.includes(':generateContent') && corpo.includes('Lista:')) {
        const lista = [{ nome: 'Pá de bico', descricao: 'Ferramenta para cavar.', categoria: 'ferramenta', unidade: 'unidade', busca: 'garden shovel' }, { nome: 'Luva de raspa', descricao: 'Proteção das mãos.', categoria: 'epi', unidade: 'par', busca: 'leather work gloves' }];
        return res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(lista) }] } }] }));
      }
      if (req.url?.includes(':generateContent') && corpo.includes('vão SAIR')) {
        const n = /(\d+)\. Luva de raspa/.exec(corpo)?.[1];
        const r = { itens: [{ n: Number(n), quantidade: 3, certeza: 'alta' }, { n: 999, quantidade: 2 }], nao_cadastrados: ['Carrinho de mão'] };
        return res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(r) }] } }] }));
      }
      if (req.url?.includes(':generateContent') && corpo.includes('num catálogo')) {
        // só a foto da enxada (bytes ff d8 01) serve; a da fazenda (ff d8 02) não
        const fotos = (JSON.parse(corpo).contents[0].parts as { inline_data?: { data: string } }[]).filter((x) => x.inline_data).map((x) => Buffer.from(x.inline_data!.data, 'base64'));
        const boas = fotos.flatMap((b, i) => (b.equals(Buffer.from([0xff, 0xd8, 1, 9])) ? [i + 1] : []));
        return res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ boas }) }] } }] }));
      }
      if (req.url === '/fazenda.jpg') return res.end(Buffer.from([0xff, 0xd8, 2, 9, 7]));
      if (req.url === '/enxada.jpg') return res.end(Buffer.from([0xff, 0xd8, 1, 9]));
      if (req.url?.startsWith('/w/api.php') && req.url.includes('pageimages')) return res.end(JSON.stringify(req.url.includes('garden%20hoe') ? { query: { pages: { '1': { index: 1, pageimage: 'Enxada_boa.jpg' } } } } : {}));
      if (req.url?.startsWith('/w/api.php') && req.url.includes('titles=')) return res.end(JSON.stringify({ query: { pages: { '1': { title: 'File:Enxada boa.jpg', imageinfo: [{ thumburl: 'https://upload.wikimedia.org/enxada.jpg', extmetadata: { LicenseShortName: { value: 'CC0' } } }] } } } }));
      if (req.url?.startsWith('/w/api.php') && req.url.includes('garden%20hoe')) return res.end(JSON.stringify({ query: { pages: { '2': { index: 1, imageinfo: [{ thumburl: 'https://upload.wikimedia.org/fazenda.jpg' }] } } } }));
      if (req.url?.startsWith('/w/api.php')) {
        const termo = decodeURIComponent(/gsrsearch=([^&]*)/.exec(req.url)?.[1] ?? '');
        if (!termo.startsWith('garden shovel')) return res.end('{}');
        return res.end(JSON.stringify({ query: { pages: { '9': { index: 1, imageinfo: [{ thumburl: 'https://upload.exemplo.org/pa.jpg', descriptionurl: 'https://commons.exemplo.org/pa', extmetadata: { Artist: { value: '<a href="x">Beltrano</a>' }, LicenseShortName: { value: 'CC BY-SA 4.0' } } }] } } } }));
      }
      if (req.url?.includes(':generateContent')) {
        if (corpo.includes('print da página')) return res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ nome: 'Fita adesiva 45 mm x 100 m', descricao: 'Transparente, caixa com 10 rolos.', unidade: 'caixa', foto: [150, 50, 600, 950], certeza: 'alta' }) }] } }] }));
        const resposta = { nome: 'Substrato para mudas florestais 25 kg', descricao: 'Saco plástico com casca de pinus e vermiculita.', categoria: 'insumo', unidade: 'saco', certeza: 'alta' };
        return res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(resposta) }] } }] }));
      }
      if (req.url?.startsWith('/v1/images/')) return res.end(JSON.stringify({ results: [{ thumbnail: 'https://exemplo.org/luva.jpg', foreign_landing_url: 'https://exemplo.org/p', creator: 'Fulano', license: 'by', license_version: '4.0' }] }));
      res.statusCode = 404;
      res.end('{}');
    });
  });
  return new Promise((ok) => falso.listen(0, '127.0.0.1', () => ((portaFalso = (falso.address() as { port: number }).port), ok())));
}

describe.skipIf(!temPocketBase)('almoxarifado central no servidor', () => {
  let s: ServidorTeste;
  let admin: { id: string; token: string };
  let almox: { id: string; token: string };
  let pede: { id: string; token: string };
  let outro: { id: string; token: string };
  const item = gerarId();
  const pedido = gerarId();
  const enviar = (t: string, ops: Operacao[]) => chamar(s, t, 'POST', '/api/crads/sync/enviar', { dispositivo_id: 'aparelhoalmox01', operacoes: ops });
  const receber = async (t: string, colecao: string) => ((await chamar(s, t, 'GET', '/api/crads/sync/receber?desde=0&limite=5000')).dados.registros as { colecao: string; registro: Record<string, unknown> }[]).filter((r) => r.colecao === colecao).map((r) => r.registro);

  beforeAll(async () => {
    await subirFalso();
    s = await subirServidor({ CRADS_GEMINI_URL: `http://127.0.0.1:${portaFalso}`, CRADS_OPENVERSE_URL: `http://127.0.0.1:${portaFalso}`, CRADS_COMMONS_URL: `http://127.0.0.1:${portaFalso}`, CRADS_WIKIPEDIA_URL: `http://127.0.0.1:${portaFalso}`, CRADS_MINIATURAS_URL: `http://127.0.0.1:${portaFalso}` });
    admin = await criarUsuario(s, 'admin@almox.local', { gestor_geral: true });
    almox = await criarUsuario(s, 'almoxarife@almox.local');
    pede = await criarUsuario(s, 'pede@almox.local');
    outro = await criarUsuario(s, 'outro@almox.local');
  }, 30_000);
  afterAll(() => {
    s?.parar();
    falso?.close();
  });

  it('só o administrador dá o perfil do almoxarifado (pelo e-mail de quem já tem conta)', async () => {
    expect((await chamar(s, almox.token, 'POST', '/api/crads/almox/pessoas', { email: 'almoxarife@almox.local', almox: 'almoxarife' })).status).toBe(400);
    expect((await chamar(s, admin.token, 'POST', '/api/crads/almox/pessoas', { email: 'almoxarife@almox.local', almox: 'almoxarife' })).dados.almox).toBe('almoxarife');
    expect((await chamar(s, admin.token, 'POST', '/api/crads/almox/pessoas', { email: 'pede@almox.local', almox: 'pede_almox' })).status).toBe(200);
    expect((await chamar(s, admin.token, 'POST', '/api/crads/almox/pessoas', { email: 'ninguem@almox.local', almox: 'pede_almox' })).dados.message).toMatch(/Não há conta/);
    const lista = (await chamar(s, admin.token, 'GET', '/api/crads/almox/pessoas')).dados.pessoas;
    expect(lista.map((p: { email: string; almox: string }) => `${p.email}:${p.almox}`).sort()).toEqual(['almoxarife@almox.local:almoxarife', 'pede@almox.local:pede_almox']);
    // ligar "autorizar" não mexe no resto do acesso, e desligar também não
    expect((await chamar(s, admin.token, 'POST', '/api/crads/almox/pessoas', { email: 'pede@almox.local', autoriza: true })).dados).toMatchObject({ almox: 'pede_almox', autoriza: true });
    expect((await chamar(s, pede.token, 'GET', '/api/crads/eu')).dados.almoxAutoriza).toBe(true);
    expect((await chamar(s, pede.token, 'POST', '/api/crads/almox/pessoas', { email: 'outro@almox.local', autoriza: true })).status).toBe(400);
    expect((await chamar(s, admin.token, 'POST', '/api/crads/almox/pessoas', { email: 'pede@almox.local', autoriza: false })).dados).toMatchObject({ almox: 'pede_almox', autoriza: false });
    expect((await chamar(s, almox.token, 'GET', '/api/crads/eu')).dados.almox).toBe('almoxarife');
  });

  it('a chave da IA fica só no servidor; sem chave, o cadastro segue à mão', async () => {
    const semChave = await chamar(s, almox.token, 'POST', '/api/crads/almox/identificar', { imagem: 'x'.repeat(200), tipo: 'image/jpeg' });
    expect(semChave.dados).toMatchObject({ ok: false, motivo: 'sem_chave' });
    expect((await chamar(s, almox.token, 'POST', '/api/crads/almox/ia', { chave: 'AIzaFALSA-chave-de-teste-123456' })).status).toBe(400);
    // formatos novos do Google (com ponto) e chave colada com espaços/quebra de linha também valem; curta demais não
    expect((await chamar(s, admin.token, 'POST', '/api/crads/almox/ia', { chave: 'AQ.Ab8RN6Lx-formato.novo_de/teste+123456' })).status).toBe(200);
    expect((await chamar(s, admin.token, 'POST', '/api/crads/almox/ia', { chave: 'curta' })).status).toBe(400);
    const def = await chamar(s, admin.token, 'POST', '/api/crads/almox/ia', { chave: ' AIzaFALSA-chave-de-teste-123456\n', modelo: 'modelo-velho', limite_dia: 2 });
    expect(def.dados).toMatchObject({ configurada: true, limite_dia: 2, restam_hoje: 2 });
    expect(JSON.stringify(def.dados)).not.toContain('AIzaFALSA');
    const estado = await chamar(s, almox.token, 'GET', '/api/crads/almox/ia');
    expect(JSON.stringify(estado.dados)).not.toContain('AIzaFALSA');
    expect(estado.dados.modelo).toBeUndefined();
    // a chave não vai na sincronização para ninguém
    const tudo = JSON.stringify((await chamar(s, admin.token, 'GET', '/api/crads/sync/receber?desde=0&limite=5000')).dados);
    expect(tudo).not.toContain('AIzaFALSA');
  });

  it('a IA identifica pela foto; o modelo que saiu do ar é trocado sozinho; o limite do dia vale', async () => {
    expect((await chamar(s, pede.token, 'POST', '/api/crads/almox/identificar', { imagem: 'x'.repeat(200) })).status).toBe(400);
    const r = await chamar(s, almox.token, 'POST', '/api/crads/almox/identificar', { imagem: 'data:image/jpeg;base64,' + 'A'.repeat(500), tipo: 'image/jpeg' });
    expect(r.dados).toMatchObject({ ok: true, nome: 'Substrato para mudas florestais 25 kg', categoria: 'insumo', unidade: 'saco', modelo: 'gemini-3.5-flash-lite' });
    const chamada = recebidos.find((x) => x.url.startsWith('/v1beta/models/gemini-3.5-flash-lite:generateContent'));
    expect(chamada?.chave).toBe('AIzaFALSA-chave-de-teste-123456');
    expect(JSON.parse(chamada!.corpo).contents[0].parts[1].inline_data.data).toBe('A'.repeat(500));
    expect((await chamar(s, almox.token, 'POST', '/api/crads/almox/identificar', { imagem: 'A'.repeat(500) })).dados.ok).toBe(true);
    expect((await chamar(s, almox.token, 'POST', '/api/crads/almox/identificar', { imagem: 'A'.repeat(500) })).dados).toMatchObject({ ok: false, motivo: 'limite' });
  });

  it('imagens ilustrativas de uso livre (Openverse), com o crédito', async () => {
    const r = await chamar(s, almox.token, 'GET', '/api/crads/almox/imagens?q=luva');
    expect(r.dados.imagens[0]).toMatchObject({ url: 'https://exemplo.org/luva.jpg', credito: 'Fulano · CC BY 4.0 · Openverse' });
    // com o termo em inglês da IA: primeiro o Wikimedia Commons, depois o Openverse
    const r2 = await chamar(s, almox.token, 'GET', '/api/crads/almox/imagens?q=p%C3%A1&en=garden%20shovel');
    expect(r2.dados.imagens.map((i: { url: string }) => i.url)).toEqual(['https://upload.exemplo.org/pa.jpg', 'https://exemplo.org/luva.jpg']);
    expect(r2.dados.conferidas).toBe(false); // estas não puderam ser baixadas para a IA olhar
    expect(r2.dados.imagens[0].credito).toBe('Beltrano · CC BY-SA 4.0 · Wikimedia Commons');
  });

  it('a IA completa a lista (planilha): nome corrigido, categoria, unidade e termo de busca da foto', async () => {
    expect((await chamar(s, almox.token, 'POST', '/api/crads/almox/classificar', { nomes: ['pa'] })).status).toBe(200);
    await chamar(s, admin.token, 'POST', '/api/crads/almox/ia', { limite_dia: 50 });
    const r = await chamar(s, almox.token, 'POST', '/api/crads/almox/classificar', { nomes: ['pa', 'luva raspa'] });
    expect(r.dados.ok).toBe(true);
    expect(r.dados.itens).toEqual([
      { original: 'pa', nome: 'Pá de bico', descricao: 'Ferramenta para cavar.', categoria: 'ferramenta', unidade: 'unidade', busca: 'garden shovel' },
      { original: 'luva raspa', nome: 'Luva de raspa', descricao: 'Proteção das mãos.', categoria: 'epi', unidade: 'par', busca: 'leather work gloves' },
    ]);
    expect((await chamar(s, pede.token, 'POST', '/api/crads/almox/classificar', { nomes: ['pa'] })).status).toBe(400);
  });

  it('a IA olha as fotos e deixa só as que mostram bem o objeto', async () => {
    const r = await chamar(s, almox.token, 'GET', '/api/crads/almox/imagens?q=enxada&en=garden%20hoe');
    expect(r.dados).toEqual({ conferidas: true, imagens: [{ url: 'https://upload.wikimedia.org/enxada.jpg', original: '', credito: 'CC0 · Wikimedia Commons' }] });
  });

  it('a IA que demora, tem dúvida ou não aceita uma opção não deixa a pessoa sem resposta', async () => {
    // pedido de compra: quem pede compra lê o print da loja (e só isso); solicitante de mudas não
    const print = (t: string, compra = true) => chamar(s, t, 'POST', '/api/crads/almox/identificar', { imagem: 'A'.repeat(500), compra });
    expect((await print(pede.token)).dados).toMatchObject({ ok: true, nome: 'Fita adesiva 45 mm x 100 m', unidade: 'caixa', area: [150, 50, 600, 950] });
    expect((await print(pede.token, false)).status).toBe(400);
    expect((await print(outro.token)).status).toBe(400);
    const pedir = async () => (await chamar(s, almox.token, 'POST', '/api/crads/almox/identificar', { imagem: 'A'.repeat(500) })).dados;
    try {
      modoRapido = 'sem_thinking';
      expect(await pedir()).toMatchObject({ ok: true, nome: 'Isqueiro', modelo: 'gemini-3.5-flash-lite' });
      modoRapido = 'duvida';
      expect(await pedir()).toMatchObject({ ok: true, certeza: 'alta', modelo: 'gemini-flash-latest' });
      modoRapido = 'mudo';
      expect(await pedir()).toMatchObject({ ok: true, modelo: 'gemini-flash-latest' });
    } finally {
      modoRapido = 'normal';
    }
  }, 60_000);

  it('cadastro, entrada, pedido, aprovação só do administrador e entrega com baixa', async () => {
    const r1 = await enviar(almox.token, [
      op({ colecao: 'almox_item', registro_id: item, tipo: 'criar', dados: { codigo: 'AL-P-ALMO-1', nome: 'Luva de raspa', unidade: 'par', categoria: 'epi', minimo: 5, preenchido_por: 'manual', ativo: true } }),
      op({ colecao: 'almox_mov', tipo: 'criar', dados: { codigo: 'MA-P-ALMO-1', item_id: item, tipo: 'entrada', quantidade: 10, item_nome: 'Luva de raspa', unidade: 'par' } }),
    ]);
    expect(r1.dados.resultados.map((x: { status: string }) => x.status)).toEqual(['aplicada', 'aplicada']);
    const [it1] = await receber(almox.token, 'almox_item');
    expect(it1.codigo).toBe('AL-0001');
    const [m1] = await receber(almox.token, 'almox_mov');
    expect(String(m1.codigo)).toMatch(/^MA-\d{4}-0001$/);
    // quem pede não grava item nem movimentação
    expect((await enviar(pede.token, [op({ colecao: 'almox_mov', tipo: 'criar', dados: { item_id: item, tipo: 'entrada', quantidade: 1 } })])).dados.resultados[0].status).toBe('rejeitada');
    // quem não tem perfil não vê o almoxarifado
    expect((await receber(outro.token, 'almox_item')).filter((r) => !r.excluido || r.nome)).toHaveLength(0);

    const r2 = await enviar(pede.token, [op({ colecao: 'almox_pedido', registro_id: pedido, tipo: 'criar', dados: { codigo: 'PA-P-ALMO-1', solicitante_usuario_id: pede.id, solicitante_nome: 'Pede', destino: 'CRAD Palmas', situacao: 'enviado', enviado_em: new Date().toISOString(), itens: [{ item_id: item, nome: 'Luva de raspa', unidade: 'par', pedida: 8 }] } })]);
    expect(r2.dados.resultados[0].status, JSON.stringify(r2.dados)).toBe('aplicada');
    const [p1] = await receber(pede.token, 'almox_pedido');
    expect(String(p1.codigo)).toMatch(/^PA-\d{4}-0001$/);
    // o almoxarife não aprova; o administrador aprova em parte (com o motivo)
    expect((await chamar(s, almox.token, 'POST', `/api/crads/almox/pedido/${pedido}/analisar`, { aprovar: { [item]: 8 } })).status).toBe(400);
    // quem pede não autoriza: nem com o acesso de autorizar, nem sendo administrador
    await chamar(s, admin.token, 'POST', '/api/crads/almox/pessoas', { email: 'pede@almox.local', autoriza: true });
    expect((await chamar(s, pede.token, 'POST', `/api/crads/almox/pedido/${pedido}/analisar`, { aprovar: { [item]: 8 } })).dados.message).toMatch(/Quem pede não autoriza/);
    await chamar(s, admin.token, 'POST', '/api/crads/almox/pessoas', { email: 'pede@almox.local', autoriza: false });
    const doAdmin = gerarId();
    expect((await enviar(admin.token, [op({ colecao: 'almox_pedido', registro_id: doAdmin, tipo: 'criar', dados: { codigo: 'PA-P-ADMI-1', solicitante_usuario_id: admin.id, solicitante_nome: 'Admin', destino: 'CRAD Palmas', situacao: 'enviado', itens: [{ item_id: item, nome: 'Luva de raspa', unidade: 'par', pedida: 1 }] } })])).dados.resultados[0].status).toBe('aplicada');
    expect((await chamar(s, admin.token, 'POST', `/api/crads/almox/pedido/${doAdmin}/analisar`, { aprovar: { [item]: 1 } })).dados.message).toMatch(/Quem pede não autoriza/);
    expect((await chamar(s, admin.token, 'POST', `/api/crads/almox/pedido/${pedido}/analisar`, { aprovar: { [item]: 6 } })).dados.message).toMatch(/em parte/);
    const ap = await chamar(s, admin.token, 'POST', `/api/crads/almox/pedido/${pedido}/analisar`, { aprovar: { [item]: 6 }, motivo: 'Estoque curto' });
    expect(ap.dados.situacao).toBe('aprovado_parcial');

    // saída avulsa de 5 (sobram 5), depois a entrega de 6 não passa do saldo
    expect((await enviar(almox.token, [op({ colecao: 'almox_mov', tipo: 'criar', dados: { item_id: item, tipo: 'saida', quantidade: 5, destino: 'CRAD Gurupi' } })])).dados.resultados[0].status).toBe('aplicada');
    expect((await chamar(s, almox.token, 'POST', `/api/crads/almox/pedido/${pedido}/entregar`, { entregar: { [item]: 6 } })).dados.message).toMatch(/quem recebeu/);
    expect((await chamar(s, almox.token, 'POST', `/api/crads/almox/pedido/${pedido}/entregar`, { entregar: { [item]: 6 }, recebedor: 'João' })).dados.message).toMatch(/o almoxarifado tem 5 pares/);
    const ent = await chamar(s, almox.token, 'POST', `/api/crads/almox/pedido/${pedido}/entregar`, { entregar: { [item]: 5 }, recebedor: 'João' });
    expect(ent.dados).toMatchObject({ situacao: 'entregue', recebedor: 'João' });
    const saidas = (await receber(almox.token, 'almox_mov')).filter((m) => m.tipo === 'saida' && m.pedido_id === pedido);
    expect(saidas).toMatchObject([{ quantidade: 5, destino: 'CRAD Palmas', recebedor: 'João', item_nome: 'Luva de raspa' }]);
    // estoque zerado: outra saída é recusada (dois aparelhos sem internet)
    const recusa = await enviar(almox.token, [op({ colecao: 'almox_mov', tipo: 'criar', dados: { item_id: item, tipo: 'saida', quantidade: 1, destino: 'X' } })]);
    expect(recusa.dados.resultados[0]).toMatchObject({ status: 'rejeitada', motivo: expect.stringMatching(/o almoxarifado tem 0 pares/) });
    // saída pela foto: a IA reconhece o item cadastrado e conta; o que não existe na lista vem à parte
    const contado = await chamar(s, almox.token, 'POST', '/api/crads/almox/contar', { imagem: 'A'.repeat(500) });
    expect(contado.dados).toMatchObject({ ok: true, itens: [{ item_id: item, nome: 'Luva de raspa', unidade: 'par', quantidade: 3, certeza: 'alta' }], nao_cadastrados: ['Carrinho de mão'] });
    expect((await chamar(s, pede.token, 'POST', '/api/crads/almox/contar', { imagem: 'A'.repeat(500) })).status).toBe(400);
    // saída sem pedido: depois se diz quem recebeu, uma vez só, e fica na auditoria
    const semPedido = (await receber(almox.token, 'almox_mov')).find((m) => m.tipo === 'saida' && !m.pedido_id)!;
    const confirmar = (token: string, corpo: unknown) => chamar(s, token, 'POST', '/api/crads/almox/saidas/recebidas', corpo as never);
    expect((await confirmar(pede.token, { ids: [semPedido.id], recebedor: 'Ana' })).status).toBe(400);
    expect((await confirmar(almox.token, { ids: [semPedido.id] })).dados.message).toMatch(/quem recebeu/);
    expect((await confirmar(almox.token, { ids: [semPedido.id], recebedor: 'Ana' })).dados).toEqual({ ok: true, confirmadas: 1 });
    expect((await receber(almox.token, 'almox_mov')).find((m) => m.id === semPedido.id)).toMatchObject({ recebedor: 'Ana', quantidade: 5, destino: 'CRAD Gurupi' });
    expect((await confirmar(almox.token, { ids: [semPedido.id], recebedor: 'Outra' })).dados.message).toMatch(/já tem quem recebeu: Ana/);
    // pedido entregue não pode ser cancelado
    expect((await enviar(pede.token, [op({ colecao: 'almox_pedido', registro_id: pedido, tipo: 'alterar', dados: { situacao: 'cancelado' }, base_versao: 3 })])).dados.resultados[0].status).toBe('rejeitada');
  });

  it('pedido de compra: quem pede não aprova; o administrador ajusta e aprova; o almoxarife registra a chegada', async () => {
    const compra = gerarId();
    const dados = { codigo: 'PC-P-ALMO-1', solicitante_usuario_id: pede.id, solicitante_nome: 'Pede', nome: 'Colher de pedreiro', link: 'https://loja.com/colher', quantidade: 5, quantidade_pedida: 5, unidade: 'unidade', situacao: 'enviado' };
    const status = async (token: string, o: Partial<Operacao>) => (await enviar(token, [op({ colecao: 'almox_compra', registro_id: compra, tipo: 'alterar', ...o })])).dados.resultados[0].status;
    // sem nenhum perfil não pede
    expect((await enviar(outro.token, [op({ colecao: 'almox_compra', tipo: 'criar', dados: { ...dados, solicitante_usuario_id: outro.id } })])).dados.resultados[0].status).toBe('rejeitada');
    expect(await status(pede.token, { tipo: 'criar', dados })).toBe('aplicada');
    expect((await receber(pede.token, 'almox_compra'))[0].codigo).toMatch(/^PC-\d{4}-0001$/);
    expect((await receber(outro.token, 'almox_compra')).filter((r) => r.nome)).toHaveLength(0);
    expect(await status(pede.token, { dados: { situacao: 'aprovado' }, base_versao: 1 })).toBe('rejeitada');
    expect(await status(almox.token, { dados: { quantidade: 1 }, base_versao: 1 })).toBe('rejeitada');
    expect(await status(admin.token, { dados: { situacao: 'aprovado', quantidade: 3 }, base: { situacao: 'enviado', quantidade: 5 }, base_versao: 1 })).toBe('aplicada');
    expect(await status(almox.token, { dados: { situacao: 'comprado', item_id: item }, base: { situacao: 'aprovado' }, base_versao: 2 })).toBe('aplicada');
    expect((await receber(pede.token, 'almox_compra'))[0]).toMatchObject({ situacao: 'comprado', quantidade: 3, quantidade_pedida: 5 });
  });
});

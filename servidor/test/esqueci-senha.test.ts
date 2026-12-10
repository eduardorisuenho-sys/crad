import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chamar, criarUsuario, subirServidor, temPocketBase, type ServidorTeste } from './servidor';
import { subirSmtpFalso, textoDoEmail } from './smtp-falso';

describe.skipIf(!temPocketBase)('esqueci a senha', () => {
  let s: ServidorTeste;
  let smtp: Awaited<ReturnType<typeof subirSmtpFalso>>;
  const pedir = (email: string) => chamar(s, '', 'POST', '/api/crads/esqueci-senha', { email });

  beforeAll(async () => {
    s = await subirServidor();
    smtp = await subirSmtpFalso();
    await criarUsuario(s, 'ana@email.local', { name: 'Ana Coletora' });
  }, 30_000);
  afterAll(async () => {
    await s?.parar();
    await smtp?.parar();
  });

  it('sem e-mail configurado no servidor, diz para pedir ao gestor', async () => {
    const r = await pedir('ana@email.local');
    expect(r.status).toBe(400);
    expect(r.dados.message).toMatch(/Peça ao gestor/);
  });

  it('manda o link, a pessoa cria a senha nova e entra com ela; não revela quem tem conta; não repete em 2 minutos', async () => {
    const cfg = await chamar(s, s.admin, 'PATCH', '/api/settings', { meta: { senderName: 'CRAD · SEMARH', senderAddress: 'geprh2023@gmail.com' }, smtp: { enabled: true, host: '127.0.0.1', port: smtp.porta, tls: false } });
    expect(cfg.status).toBe(200);
    expect((await pedir('nao@email.local')).dados.message ?? '').toBe('');
    expect(smtp.mensagens).toHaveLength(0);

    const r = await pedir('  ANA@email.local ');
    expect(r.status).toBe(200);
    expect(r.dados.mensagem).toMatch(/Se este e-mail tem conta/);
    await expect.poll(() => smtp.mensagens.length).toBe(1);
    const m = smtp.mensagens[0];
    expect(m.para).toEqual(['ana@email.local']);
    const texto = textoDoEmail(m.bruto);
    expect(texto).toContain('Olá, Ana Coletora.');
    const token = /confirm-password-reset\/([\w.-]+)/.exec(texto)?.[1];
    expect(token).toBeTruthy();

    expect((await pedir('ana@email.local')).status).toBe(200);
    await new Promise((ok) => setTimeout(ok, 500));
    expect(smtp.mensagens).toHaveLength(1);

    const conf = await chamar(s, '', 'POST', '/api/collections/users/confirm-password-reset', { token, password: 'senhanova123', passwordConfirm: 'senhanova123' });
    expect(conf.status, JSON.stringify(conf.dados)).toBe(204);
    const login = await chamar(s, '', 'POST', '/api/collections/users/auth-with-password', { identity: 'ana@email.local', password: 'senhanova123' });
    expect(login.status).toBe(200);
  });

  it('e-mail mal escrito é recusado', async () => {
    expect((await pedir('ana')).dados.message).toMatch(/Escreva o e-mail/);
  });
});

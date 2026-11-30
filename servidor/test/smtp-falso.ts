/** Servidor de e-mail de mentira para os testes: guarda cada mensagem recebida (nada sai para a internet). */
import { createServer, type AddressInfo } from 'node:net';

export interface MensagemRecebida {
  de: string;
  para: string[];
  bruto: string;
}

export async function subirSmtpFalso(): Promise<{ porta: number; mensagens: MensagemRecebida[]; falhar: (n: number) => void; parar: () => Promise<void> }> {
  const mensagens: MensagemRecebida[] = [];
  let falhas = 0;
  const srv = createServer((sock) => {
    let atual: MensagemRecebida = { de: '', para: [], bruto: '' };
    let dados = false;
    let buf = '';
    sock.write('220 falso ESMTP\r\n');
    sock.on('data', (chunk) => {
      buf += chunk.toString('latin1');
      for (;;) {
        if (dados) {
          const fim = buf.indexOf('\r\n.\r\n');
          if (fim < 0) return;
          atual.bruto = buf.slice(0, fim);
          buf = buf.slice(fim + 5);
          dados = false;
          if (falhas > 0) {
            falhas--;
            sock.write('451 tente de novo\r\n');
          } else {
            mensagens.push(atual);
            sock.write('250 ok\r\n');
          }
          atual = { de: '', para: [], bruto: '' };
          continue;
        }
        const i = buf.indexOf('\r\n');
        if (i < 0) return;
        const linha = buf.slice(0, i);
        buf = buf.slice(i + 2);
        const cmd = linha.slice(0, 4).toUpperCase();
        if (cmd === 'EHLO' || cmd === 'HELO') sock.write('250-falso\r\n250 8BITMIME\r\n');
        else if (cmd === 'MAIL') (atual.de = linha), sock.write('250 ok\r\n');
        else if (cmd === 'RCPT') atual.para.push(/<([^>]+)>/.exec(linha)?.[1] ?? ''), sock.write('250 ok\r\n');
        else if (cmd === 'DATA') (dados = true), sock.write('354 manda\r\n');
        else if (cmd === 'QUIT') sock.end('221 tchau\r\n');
        else sock.write('250 ok\r\n');
      }
    });
    sock.on('error', () => undefined);
  });
  await new Promise<void>((ok) => srv.listen(0, '127.0.0.1', ok));
  return {
    porta: (srv.address() as AddressInfo).port,
    mensagens,
    falhar: (n) => (falhas = n),
    parar: () => new Promise((ok) => srv.close(() => ok())),
  };
}

/** Texto de uma parte do e-mail (tira quoted-printable e base64). */
export function textoDoEmail(bruto: string): string {
  const partes = bruto.split(/\r?\n--[^\r\n]+/);
  return partes
    .map((p) => {
      const [cab, ...corpo] = p.split(/\r?\n\r?\n/);
      const c = corpo.join('\n\n');
      if (/content-transfer-encoding:\s*base64/i.test(cab) && /content-type:\s*text\//i.test(cab)) return Buffer.from(c.replace(/\s+/g, ''), 'base64').toString('utf8');
      if (/content-transfer-encoding:\s*quoted-printable/i.test(cab))
        return Buffer.from(c.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))), 'latin1').toString('utf8');
      return p;
    })
    .join('\n');
}

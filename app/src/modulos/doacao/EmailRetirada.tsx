/**
 * Ficha do pedido retirado (equipe): o e-mail que vai para quem pediu depois
 * da retirada saiu? Se não, o motivo e o botão para mandar agora (com o
 * e-mail, quando a pessoa não tinha). Precisa de internet.
 */
import { useCallback, useEffect, useState } from 'react';
import { Icone } from '../../componentes/Icone';
import { useApp } from '../../contexto';

interface Estado {
  situacao: string;
  texto: string;
  para?: string;
  enviado_em?: string;
  configurado?: boolean;
}

export function EmailRetirada({ doacaoId }: { doacaoId: string }) {
  const { sessao, online } = useApp();
  const [estado, setEstado] = useState<Estado | null>(null);
  const [erro, setErro] = useState('');
  const [email, setEmail] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const url = `${String(sessao?.servidor ?? '').replace(/\/$/, '')}/api/crads/doacao/${doacaoId}/email`;
  const pedir = useCallback(
    async (caminho: string, corpo?: unknown) => {
      const r = await fetch(caminho, { method: corpo === undefined ? 'GET' : 'POST', headers: { 'content-type': 'application/json', authorization: sessao?.token ?? '' }, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(String(d.message ?? 'Não foi possível falar com o servidor.'));
      return d as Estado;
    },
    [sessao?.token],
  );

  useEffect(() => {
    if (!online || !sessao) return;
    pedir(url)
      .then(setEstado)
      .catch((e) => setErro(e.message));
  }, [url, online, sessao?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!online) return null;
  const podeMandar = estado && !['enviado', 'dispensado', 'sem_retirada'].includes(estado.situacao);
  const precisaEmail = estado?.situacao === 'sem_email';
  return (
    <section className="cartao" data-testid="email-retirada">
      <h2>E-mail para quem pediu</h2>
      {!estado && !erro && <p className="vazio">Conferindo…</p>}
      {estado && (
        <p className={estado.situacao === 'enviado' ? 'mensagem' : 'mensagem alerta'} data-testid="situacao-email">
          <Icone nome={estado.situacao === 'enviado' ? 'certo' : 'aviso'} tamanho={20} /> {estado.texto}
          {estado.situacao === 'enviado' && estado.para ? ` Para ${estado.para}${estado.enviado_em ? `, em ${new Date(estado.enviado_em).toLocaleString('pt-BR')}` : ''}.` : ''}
        </p>
      )}
      {estado && estado.configurado === false && <p className="dica">O envio de e-mail ainda não está ligado no servidor (Settings → Mail settings).</p>}
      {podeMandar && (
        <form
          className="formulario"
          onSubmit={async (e) => {
            e.preventDefault();
            setOcupado(true);
            setErro('');
            try {
              setEstado(await pedir(`${url}/enviar`, email.trim() ? { email: email.trim() } : {}));
              setEmail('');
            } catch (x) {
              setErro((x as Error).message);
            }
            setOcupado(false);
          }}
        >
          {precisaEmail && (
            <label>
              E-mail de quem pediu
              <input type="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              <small className="dica">Fica guardado com o CPF e o telefone (só o gestor vê).</small>
            </label>
          )}
          <button className="botao-secundario" disabled={ocupado}>
            <Icone nome="compartilhar" /> {ocupado ? 'Enviando…' : 'Enviar o e-mail agora'}
          </button>
        </form>
      )}
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
    </section>
  );
}

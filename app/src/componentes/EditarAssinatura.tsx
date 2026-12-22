/**
 * Equipe do viveiro: a assinatura que vai no fim do e-mail para quem pediu
 * mudas (o e-mail sai depois da retirada, assinado por quem registrou a
 * retirada). Precisa de internet para salvar.
 */
import { useEffect, useState } from 'react';
import { linhasAssinatura, type AssinaturaEmail } from '@crads/dominio';
import { useApp } from '../contexto';
import { useLogomarca } from '../plataforma/logomarca';
import { Icone } from './Icone';

export function EditarAssinatura() {
  const { sessao, online } = useApp();
  const logo = useLogomarca();
  const [a, setA] = useState<AssinaturaEmail | null>(null);
  const [msg, setMsg] = useState('');
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const url = (c: string) => `${String(sessao?.servidor ?? '').replace(/\/$/, '')}${c}`;
  const pedir = async (caminho: string, corpo?: unknown) => {
    const r = await fetch(url(caminho), { method: corpo === undefined ? 'GET' : 'POST', headers: { 'content-type': 'application/json', authorization: sessao?.token ?? '' }, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(String(d.message ?? 'Não foi possível falar com o servidor.'));
    return d;
  };

  useEffect(() => {
    if (!sessao || !online) return;
    pedir('/api/crads/minha-assinatura')
      .then((d) => setA(d.assinatura))
      .catch((e) => setErro(e.message));
  }, [sessao?.id, online]); // eslint-disable-line react-hooks/exhaustive-deps

  async function acao(f: () => Promise<string>) {
    setOcupado(true);
    setErro('');
    setMsg('');
    try {
      setMsg(await f());
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e));
    }
    setOcupado(false);
  }

  const campo = (k: keyof AssinaturaEmail) => ({ value: String(a?.[k] ?? ''), onChange: (e: { target: { value: string } }) => setA({ ...(a ?? { nome: '' }), [k]: e.target.value }) });

  return (
    <details className="cartao" data-testid="editar-assinatura">
      <summary>Minha assinatura e telefone</summary>
      <p className="dica explica">Depois da retirada das mudas, quem pediu recebe um e-mail com o termo de entrega e o pedido das fotos do plantio. O e-mail vai assinado por quem registrou a retirada.</p>
      {!online && <p className="mensagem alerta">Conecte-se à internet para ver e mudar a sua assinatura.</p>}
      {a && (
        <form
          className="formulario"
          onSubmit={(e) => {
            e.preventDefault();
            void acao(async () => {
              const d = await pedir('/api/crads/minha-assinatura', a);
              setA(d.assinatura);
              return 'Assinatura salva.';
            });
          }}
        >
          <label>
            Nome
            <input required {...campo('nome')} />
          </label>
          <label>
            Cargo
            <input {...campo('cargo')} placeholder="Ex.: Gerente de Revitalização de Bacias Hidrográficas" />
          </label>
          <label>
            Setor, secretaria e endereço (uma informação por linha)
            <textarea rows={6} {...campo('linhas')} />
          </label>
          <label>
            Site
            <input {...campo('site')} placeholder="Ex.: www.to.gov.br/semarh" />
          </label>
          <label>
            Telefone ou WhatsApp de trabalho
            <input type="tel" inputMode="tel" {...campo('telefone')} placeholder="(63) 99999-0000" />
            <small className="dica">Só a equipe dos outros viveiros vê, para combinar transferências. Não vai no e-mail.</small>
          </label>
          {/* como fica no fim do e-mail */}
          <div className="previa-assinatura" data-testid="previa-assinatura">
            {logo && <img src={logo.imagem} alt="Logomarca da instituição" />}
            <div>
              <strong>{a.nome}</strong>
              {a.cargo && <em>{a.cargo}</em>}
              {linhasAssinatura(a).map((l) => (
                <span key={l}>{l}</span>
              ))}
              {a.site && <span className="link">{a.site}</span>}
            </div>
          </div>
          {msg && <p className="mensagem">{msg}</p>}
          {erro && <p className="erro" role="alert">{erro}</p>}
          <div className="acoes">
            <button className="botao-principal" disabled={ocupado}>
              <Icone nome="certo" /> Salvar assinatura
            </button>
            <button
              type="button"
              className="botao-secundario"
              disabled={ocupado}
              onClick={() => void acao(async () => `E-mail de teste enviado para ${(await pedir('/api/crads/email/testar', {})).para}.`)}
            >
              <Icone nome="compartilhar" /> Enviar e-mail de teste para mim
            </button>
          </div>
        </form>
      )}
      {!a && erro && <p className="erro" role="alert">{erro}</p>}
    </details>
  );
}

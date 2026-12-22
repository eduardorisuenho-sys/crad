/**
 * Administrador: chave grátis do Gemini para identificar itens pela foto.
 * A chave vai só para o servidor (nunca fica no celular nem volta para a tela).
 */
import { useEffect, useState, type FormEvent } from 'react';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { chamarAlmox } from './api';
import { usePapelAlmox } from './dados';

interface EstadoIA {
  configurada: boolean;
  usos_hoje: number;
  limite_dia: number;
  restam_hoje: number;
  modelo?: string;
}

export function ConfigIA() {
  const { sessao, online } = useApp();
  const papel = usePapelAlmox();
  const [estado, setEstado] = useState<EstadoIA | null>(null);
  const [chave, setChave] = useState('');
  const [limite, setLimite] = useState('');
  const [modelo, setModelo] = useState('');
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    if (!online) return;
    chamarAlmox<EstadoIA>(sessao, 'ia')
      .then((e) => {
        setEstado(e);
        setLimite(String(e.limite_dia));
        setModelo(e.modelo ?? '');
      })
      .catch((e: unknown) => setErro(e instanceof Error ? e.message : 'Não foi possível carregar.'));
  }, [sessao, online]);

  if (!papel.admin) return <Tela titulo="Identificação pela foto"><p className="mensagem alerta">Só o administrador configura a IA.</p></Tela>;

  async function enviar(corpo: Record<string, unknown>, ok: string) {
    setErro('');
    setMsg('');
    setOcupado(true);
    try {
      const e = await chamarAlmox<EstadoIA>(sessao, 'ia', corpo);
      setEstado(e);
      setChave('');
      setMsg(ok);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.');
    } finally {
      setOcupado(false);
    }
  }

  function salvar(e: FormEvent) {
    e.preventDefault();
    const corpo: Record<string, unknown> = { limite_dia: Number(limite) };
    if (chave.trim()) corpo.chave = chave.trim();
    if (modelo.trim() !== (estado?.modelo ?? '')) corpo.modelo = modelo.trim();
    void enviar(corpo, 'Salvo.');
  }

  return (
    <Tela titulo="Identificação pela foto">
      {!online && <p className="mensagem alerta">Precisa de internet.</p>}
      {estado && (
        <section className="cartao" data-testid="estado-ia">
          <p>
            <span className={`selo${estado.configurada ? ' ok' : ' perto'}`}>{estado.configurada ? '✓ Ligada' : '! Desligada: falta a chave'}</span>
          </p>
          <p>
            Hoje: <b>{estado.usos_hoje}</b> de <b>{estado.limite_dia}</b> fotos (restam {estado.restam_hoje}).
          </p>
          <p className="dica explica">Sem a chave, ou quando o limite do dia acaba, o cadastro continua: a pessoa preenche à mão.</p>
        </section>
      )}

      <form className="cartao formulario" onSubmit={salvar} data-testid="form-ia">
        <h2>Chave do Gemini (grátis)</h2>
        <ol className="passos">
          <li>
            Entre em <b>aistudio.google.com</b> com a conta Google da SEMARH.
          </li>
          <li>
            Toque em <b>Get API key</b> e depois em <b>Create API key</b>.
          </li>
          <li>Copie a chave e cole aqui embaixo. Não mande a chave por WhatsApp, e-mail ou chat.</li>
        </ol>
        <p className="mensagem alerta">No plano grátis, o Google pode usar as fotos para melhorar os produtos dele. Fotografe só o objeto, sem pessoas nem documentos.</p>
        <label>
          {estado?.configurada ? 'Trocar a chave (deixe em branco para manter)' : 'Chave'}
          <input type="password" value={chave} onChange={(e) => setChave(e.target.value)} autoComplete="off" spellCheck={false} />
        </label>
        <label>
          Limite de fotos por dia
          <input inputMode="numeric" value={limite} onChange={(e) => setLimite(e.target.value.replace(/\D/g, ''))} />
        </label>
        <details>
          <summary>Avançado</summary>
          <label>
            Modelo
            <input value={modelo} onChange={(e) => setModelo(e.target.value)} spellCheck={false} />
          </label>
          <p className="dica explica">Se o Google trocar o nome do modelo, o servidor procura outro sozinho.</p>
        </details>
        <button className="botao-principal" disabled={ocupado || !online}>
          <Icone nome="certo" /> Salvar
        </button>
        {estado?.configurada && (
          <button type="button" className="botao-secundario" disabled={ocupado || !online} onClick={() => confirm('Apagar a chave? A identificação pela foto fica desligada.') && void enviar({ apagar: true }, 'Chave apagada.')}>
            Apagar a chave
          </button>
        )}
      </form>
      {msg && <p className="mensagem">{msg}</p>}
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
    </Tela>
  );
}

/** Administrador: quem é almoxarife e quem pode pedir material ao almoxarifado. */
import { useEffect, useState, type FormEvent } from 'react';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { chamarAlmox } from './api';
import { usePapelAlmox } from './dados';

interface Pessoa {
  usuario_id: string;
  nome: string;
  email: string;
  almox: string;
}
const ROTULO: Record<string, string> = { almoxarife: 'Almoxarife', pede_almox: 'Pode pedir material' };

export function PessoasAlmox() {
  const { sessao, online } = useApp();
  const papel = usePapelAlmox();
  const [pessoas, setPessoas] = useState<Pessoa[] | null>(null);
  const [email, setEmail] = useState('');
  const [perfil, setPerfil] = useState('pede_almox');
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function carregar() {
    try {
      setPessoas((await chamarAlmox<{ pessoas: Pessoa[] }>(sessao, 'pessoas')).pessoas);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível carregar.');
    }
  }
  useEffect(() => {
    if (papel.admin && online) void carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [papel.admin, online]);

  if (!papel.admin) return <Tela titulo="Pessoas do almoxarifado"><p className="mensagem alerta">Só o administrador escolhe as pessoas do almoxarifado.</p></Tela>;

  async function definir(corpo: { email?: string; usuario_id?: string; almox: string }, ok: string) {
    setErro('');
    setMsg('');
    setOcupado(true);
    try {
      await chamarAlmox(sessao, 'pessoas', corpo);
      setMsg(ok);
      setEmail('');
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível.');
    } finally {
      setOcupado(false);
    }
  }

  function adicionar(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return setErro('Escreva o e-mail da pessoa.');
    void definir({ email: email.trim(), almox: perfil }, 'Pronto. Peça para a pessoa tocar em "Atualizar" ou sair e entrar de novo no app.');
  }

  return (
    <Tela titulo="Pessoas do almoxarifado">
      {!online && <p className="mensagem alerta">Precisa de internet para ver e mudar as pessoas.</p>}
      <form className="cartao formulario" onSubmit={adicionar} data-testid="form-pessoa-almox">
        <h2>Dar acesso</h2>
        <p className="dica">Só para a equipe da SEMARH e os viveiristas. A pessoa precisa já ter conta no app.</p>
        <label>
          E-mail da pessoa
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
        </label>
        <fieldset className="chips">
          <legend>O que ela faz</legend>
          {Object.entries(ROTULO).map(([k, r]) => (
            <label key={k} className={`chip${perfil === k ? ' ativo' : ''}`}>
              <input type="radio" name="perfil-almox" value={k} checked={perfil === k} onChange={() => setPerfil(k)} /> {r}
            </label>
          ))}
        </fieldset>
        <p className="dica">O almoxarife cadastra itens, dá entrada e entrega. Quem pode pedir só vê o que tem e faz pedidos. Quem aprova os pedidos é sempre o administrador.</p>
        <button className="botao-principal" disabled={ocupado || !online}>
          <Icone nome="certo" /> Dar acesso
        </button>
      </form>
      {msg && <p className="mensagem">{msg}</p>}
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      <section className="cartao">
        <h2>Quem tem acesso</h2>
        {pessoas === null ? (
          <p className="vazio">{online ? 'Carregando…' : 'Sem internet.'}</p>
        ) : (
          <ul className="lista" data-testid="lista-pessoas-almox">
            {pessoas.map((p) => (
              <li key={p.usuario_id} className="item-lista">
                <Icone nome="pessoas" />
                <div>
                  <strong>{p.nome || p.email}</strong>
                  <span className="dica">
                    {p.email} · <span className="selo">{ROTULO[p.almox] ?? p.almox}</span>
                  </span>
                </div>
                <button className="botao-secundario pequeno" disabled={ocupado} onClick={() => confirm(`Tirar o acesso de ${p.nome || p.email} ao almoxarifado?`) && void definir({ usuario_id: p.usuario_id, almox: '' }, 'Acesso retirado.')}>
                  Tirar
                </button>
              </li>
            ))}
            {!pessoas.length && <li className="vazio">Ninguém ainda.</li>}
          </ul>
        )}
        {pessoas && (
          <p className="total-prontas">
            Total: <b>{pessoas.length}</b> {pessoas.length === 1 ? 'pessoa' : 'pessoas'}
          </p>
        )}
      </section>
    </Tela>
  );
}

import { useState, type FormEvent } from 'react';
import { RodapeLogomarca } from '../componentes/RodapeLogomarca';
import { Link } from 'react-router-dom';
import { Icone } from '../componentes/Icone';
import { BotaoInstalar } from '../componentes/BotaoInstalar';
import { useApp } from '../contexto';
import { descobrirServidor, entrar, pedirSenhaNova } from '../dados/sessao';
import { LogoAnimado } from '../componentes/LogoAnimado';

export function Entrar() {
  const { db, definirSessao } = useApp();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState('');

  async function esqueci() {
    setErro('');
    setAviso('');
    if (!email.trim()) {
      setErro('Escreva o e-mail da sua conta no campo E-mail e toque de novo em "Esqueci a senha".');
      return;
    }
    setEnviando(true);
    try {
      setAviso(await pedirSenhaNova(await descobrirServidor(), email.trim()));
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  async function aoEnviar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      // o app acha o servidor sozinho (não precisa digitar endereço)
      definirSessao(await entrar(db, await descobrirServidor(), email.trim(), senha));
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="tela tela-entrar">
      <div className="marca">
        <LogoAnimado />
        <strong className="so-leitor">CRAD</strong>
        <small>Centro de Recuperação de Áreas Degradadas</small>
      </div>
      <form onSubmit={aoEnviar} className="formulario">
        <label>
          E-mail
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Senha
          <input type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        </label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        {aviso && (
          <p className="mensagem" role="status" data-testid="aviso-senha">
            {aviso}
          </p>
        )}
        <button className="botao-principal" disabled={enviando}>
          {enviando ? 'Aguarde…' : 'Entrar'}
        </button>
        <button type="button" className="link" onClick={esqueci} disabled={enviando} data-testid="esqueci-senha">
          Esqueci a senha
        </button>
        <BotaoInstalar />
        <Link to="/criar-conta" className="botao-secundario">
          Criar conta
        </Link>
        <Link to="/catalogo" className="botao-secundario">
          Ver o catálogo de mudas (sem login)
        </Link>
        <Link to="/ajuda" className="botao-secundario">
          <Icone nome="video" /> Vídeos de ajuda
        </Link>
      </form>
      <RodapeLogomarca />
    </div>
  );
}

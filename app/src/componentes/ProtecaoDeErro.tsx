/**
 * Se uma tela quebrar (erro no desenho), o app não fica em branco: mostra o
 * que aconteceu e deixa voltar. Os dados ficam no aparelho, nada se perde.
 * Ao mudar de tela, a proteção recomeça.
 */
import { Component, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

class Protecao extends Component<{ children: ReactNode }, { erro: Error | null }> {
  state = { erro: null as Error | null };

  static getDerivedStateFromError(erro: Error) {
    return { erro };
  }

  componentDidCatch(erro: Error) {
    console.error('Tela com erro:', erro);
  }

  render() {
    if (!this.state.erro) return this.props.children;
    return (
      <main className="tela" style={{ padding: 16 }} data-testid="tela-com-erro">
        <section className="cartao">
          <h1>Esta tela teve um problema</h1>
          <p>O que você já salvou está guardado no aparelho e não se perdeu.</p>
          <p className="dica">Detalhe para o suporte: {this.state.erro.message}</p>
          <div className="lista-grande">
            <a href="/" className="botao-principal">
              Voltar ao início
            </a>
            <button type="button" className="botao-secundario" onClick={() => location.reload()}>
              Tentar de novo
            </button>
          </div>
        </section>
      </main>
    );
  }
}

export function ProtecaoDeErro({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <Protecao key={pathname}>{children}</Protecao>;
}

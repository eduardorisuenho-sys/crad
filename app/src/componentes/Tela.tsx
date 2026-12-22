/**
 * Moldura de toda tela: título grande, botão voltar e a faixa de sincronização.
 * As explicações (className "explica") ficam escondidas; o botão "?" só existe
 * nas telas que têm alguma e mostra ou esconde todas.
 */
import { RodapeLogomarca } from './RodapeLogomarca';
import { useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { tomDaRota } from './tons';
import { BarraSync } from './BarraSync';
import { Icone } from './Icone';

export function Tela({ titulo, children, voltar = true, voltarPara, acima }: { titulo: string; children: ReactNode; voltar?: boolean; voltarPara?: string; acima?: ReactNode }) {
  const navegar = useNavigate();
  const tom = tomDaRota(useLocation().pathname);
  const [explicar, setExplicar] = useState(false);
  return (
    <div className={['tela', tom && `tom-${tom}`, explicar && 'com-explicacao'].filter(Boolean).join(' ')} data-tom={tom ?? undefined}>
      {acima}
      <header className="topo">
        {voltar ? (
          <button className="botao-voltar" onClick={() => (voltarPara ? navegar(voltarPara) : navegar(-1))} aria-label="Voltar">
            <Icone nome="voltar" />
          </button>
        ) : (
          <span className="topo-espaco" />
        )}
        <h1>{titulo}</h1>
        <button type="button" className="botao-explicar" aria-label="Explicar esta tela" aria-pressed={explicar} onClick={() => setExplicar(!explicar)}>
          ?
        </button>
      </header>
      <BarraSync />
      <main className="conteudo">
        {children}
        <RodapeLogomarca />
        <svg className="ondas" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 22 C 80 4, 160 36, 240 18 S 360 8, 400 16 V40 H0Z" fill="var(--azul)" />
          <path d="M0 30 C 90 16, 170 40, 250 26 S 360 22, 400 28 V40 H0Z" fill="var(--azul-escuro)" />
        </svg>
      </main>
    </div>
  );
}

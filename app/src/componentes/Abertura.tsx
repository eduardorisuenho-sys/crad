/**
 * Abertura em tela cheia: a logomarca animada, grande, enquanto o app carrega por trás.
 * Toca toda vez que o app carrega na tela inicial (ao abrir e ao atualizar) e um toque pula;
 * trocar de tela dentro do app não repete.
 * Não aparece com "reduzir movimento" nem quando a pessoa chega por um link direto (QR code,
 * aviso): ali ela já sabe aonde quer ir.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FIM, criarLogo } from './logo/animacao';

const SAIDA_MS = 400;

function deveMostrar(): boolean {
  if (!['/', '/instalar'].includes(window.location.pathname)) return false;
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function Abertura() {
  const [fase, setFase] = useState<'tocando' | 'saindo' | 'fim'>(() => (deveMostrar() ? 'tocando' : 'fim'));
  const alvo = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (fase !== 'tocando' || !alvo.current) return;
    const quadro = criarLogo(alvo.current);
    quadro(0);
    let t = 0;
    let antes = 0;
    let id = requestAnimationFrame(function passo(agora) {
      // aparelho ocupado carregando o app: a animação espera em vez de pular pedaços
      if (antes) t = Math.min(FIM, t + Math.min(0.05, (agora - antes) / 1000));
      antes = agora;
      quadro(t);
      if (t < FIM) id = requestAnimationFrame(passo);
      else setFase('saindo');
    });
    return () => cancelAnimationFrame(id);
  }, [fase]);

  useEffect(() => {
    if (fase !== 'saindo') return;
    const id = window.setTimeout(() => setFase('fim'), SAIDA_MS);
    return () => window.clearTimeout(id);
  }, [fase]);

  if (fase === 'fim') return null;
  return (
    <button type="button" className={`abertura ${fase}`} aria-label="CRAD. Pular a abertura" onClick={() => setFase('saindo')} data-testid="abertura">
      <span className="abertura-marca">
        <span ref={alvo} className="logo-crad" aria-hidden="true" />
        <span className="abertura-nome">Centro de Recuperação de Áreas Degradadas</span>
      </span>
      <span className="abertura-pular">Toque para pular</span>
    </button>
  );
}

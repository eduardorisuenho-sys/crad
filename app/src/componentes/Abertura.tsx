/**
 * Abertura em tela cheia: a logomarca animada, grande, enquanto o app carrega por trás.
 * Toca uma vez a cada abertura do app (não ao recarregar nem ao voltar) e um toque pula.
 * Não aparece com "reduzir movimento" nem quando a pessoa chega por um link direto (QR code,
 * aviso): ali ela já sabe aonde quer ir.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FIM, criarLogo } from './logo/animacao';

const CHAVE = 'crad_abertura';
const SAIDA_MS = 400;

function deveMostrar(): boolean {
  if (!['/', '/instalar'].includes(window.location.pathname)) return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !sessionStorage.getItem(CHAVE);
  } catch {
    return true;
  }
}

export function Abertura() {
  const [fase, setFase] = useState<'tocando' | 'saindo' | 'fim'>(() => (deveMostrar() ? 'tocando' : 'fim'));
  const alvo = useRef<HTMLDivElement>(null);

  // qualquer entrada conta como aberto: a animação não aparece depois, no meio do uso
  useEffect(() => {
    try {
      sessionStorage.setItem(CHAVE, '1');
    } catch {
      /* sem espaço no aparelho: só toca de novo na próxima carga */
    }
  }, []);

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

/**
 * Logomarca com a animação de abertura, desenhada em vetor (nítida em qualquer tela). Roda uma
 * vez a cada abertura do app e para na logomarca oficial; ao voltar para a tela no mesmo uso, já
 * aparece parada. Com "reduzir movimento" ligado no aparelho, aparece sempre parada.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FIM, criarLogo } from './logo/animacao';

let jaTocouNestaAbertura = false;

function reduzirMovimento(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function LogoAnimado({ classe = '' }: { classe?: string }) {
  const [animar] = useState(() => !jaTocouNestaAbertura && !reduzirMovimento());
  const [parado, setParado] = useState(!animar);
  const alvo = useRef<HTMLDivElement>(null);
  const quadro = useRef<(t: number) => void>(() => {});

  // antes de aparecer na tela: a logomarca parada não pisca vazia
  useLayoutEffect(() => {
    quadro.current = criarLogo(alvo.current!);
    quadro.current(animar ? 0 : FIM);
  }, [animar]);

  useEffect(() => {
    if (!animar) return;
    jaTocouNestaAbertura = true;
    let inicio = 0;
    let id = requestAnimationFrame(function passo(agora) {
      inicio ||= agora;
      const t = Math.min(FIM, (agora - inicio) / 1000);
      quadro.current(t);
      if (t < FIM) id = requestAnimationFrame(passo);
      else setParado(true);
    });
    return () => cancelAnimationFrame(id);
  }, [animar]);

  return <div ref={alvo} className={`logo-animado ${classe}`.trim()} aria-hidden="true" data-testid={parado ? 'logo-parado' : 'logo-animado'} />;
}

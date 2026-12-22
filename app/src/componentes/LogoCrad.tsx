/** Logomarca oficial em vetor (nítida em qualquer tela), parada. A animação fica na Abertura. */
import { useLayoutEffect, useRef } from 'react';
import { FIM, criarLogo } from './logo/animacao';

export function LogoCrad() {
  const alvo = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => criarLogo(alvo.current!)(FIM), []);
  return <div ref={alvo} className="logo-crad" aria-hidden="true" data-testid="logo-parado" />;
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ProvedorApp } from './contexto';
import { Abertura } from './componentes/Abertura';
import './estilo.css';
// Guarda o aviso de instalação do navegador desde o primeiro instante.
import './plataforma/instalacao';

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <ProvedorApp>
      <App />
    </ProvedorApp>
    <Abertura />
  </StrictMode>,
);

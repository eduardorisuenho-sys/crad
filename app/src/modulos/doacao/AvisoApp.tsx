/**
 * Antes do pedido: as mudas do CRAD são para plantar em Área de Preservação
 * Permanente (beira de rio, córrego, lago, nascente, vereda). Os CRADs são da
 * Gerência de Revitalização de Bacias Hidrográficas. A pessoa declara; o app
 * confia (o termo de compromisso traz a declaração).
 */
import { Icone } from '../../componentes/Icone';

/** Desenho simples: nascente, rio e árvores nas margens. */
function DesenhoApp() {
  return (
    <svg className="desenho-app" viewBox="0 0 320 150" role="img" aria-label="Árvores plantadas na beira do rio e em volta da nascente">
      <rect x="0" y="0" width="320" height="150" rx="14" fill="#eef6fb" />
      {/* nascente */}
      <ellipse cx="54" cy="52" rx="20" ry="9" fill="#259ad4" />
      {/* rio */}
      <path d="M70 56 C 120 70, 130 100, 190 100 S 280 112, 320 104 L320 132 C 270 140, 210 128, 180 126 S 110 110, 64 64 Z" fill="#259ad4" />
      {/* árvores na margem */}
      {[
        [22, 86],
        [96, 40],
        [118, 120],
        [160, 74],
        [212, 84],
        [246, 142],
        [270, 78],
        [300, 86],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x="-2" y="-2" width="4" height="12" fill="#6b4a2b" />
          <circle cx="0" cy="-8" r="10" fill="#48672f" />
        </g>
      ))}
    </svg>
  );
}

export function AvisoApp({ equipe, aoContinuar }: { equipe: boolean; aoContinuar: () => void }) {
  return (
    <div className="assistente" data-testid="aviso-app">
      <h2 className="pergunta">Mudas para beira de rio e nascente</h2>
      <DesenhoApp />
      <p>
        As mudas do CRAD são para plantar em <strong>Área de Preservação Permanente (APP)</strong>: na <strong>beira de rio, córrego, lago ou represa</strong>, em volta de <strong>nascente ou olho d'água</strong>, ou em <strong>vereda</strong>.
      </p>
      <p className="dica">Os CRADs são da Gerência de Revitalização de Bacias Hidrográficas: o plantio protege a água.</p>
      <p className="dica">{equipe ? 'Leia para quem está pedindo. Ao pedir, a pessoa declara que vai plantar em APP.' : 'Ao pedir, você declara que vai plantar em APP.'}</p>
      <button type="button" className="botao-principal" onClick={aoContinuar}>
        <Icone nome="certo" /> {equipe ? 'A pessoa vai plantar em APP' : 'Entendi: vou plantar em APP'}
      </button>
    </div>
  );
}

/**
 * Depois de registrar o pedido (e enquanto aguarda análise): quem pede baixa
 * o ofício gerado pelo app, assina e envia à SEMARH. O gestor
 * analisa e autoriza (ou não) pelo app.
 */
import type { ReactNode } from 'react';

export const EMAIL_PROTOCOLO = 'protocolo@semarh.to.gov.br';

export function AvisoOficio({ codigo, children }: { codigo: string; children?: ReactNode }) {
  const assunto = encodeURIComponent(`Solicitação de mudas – Pedido ${codigo}`);
  return (
    <div className="aviso-oficio" data-testid="aviso-oficio">
      <h2>Próximo passo: envie o ofício à SEMARH</h2>
      <p>
        O aplicativo já preparou o ofício de solicitação de mudas, endereçado ao Secretário do Meio Ambiente e Recursos Hídricos. Baixe o ofício em PDF, assine e envie para o e-mail{' '}
        <a href={`mailto:${EMAIL_PROTOCOLO}?subject=${assunto}`}>
          <strong>{EMAIL_PROTOCOLO}</strong>
        </a>
        .
      </p>
      <p>O botão “Baixar o ofício em PDF” está logo abaixo.</p>
      <p>O gestor da Secretaria analisará o ofício e a solicitação e registrará pelo aplicativo se o pedido foi autorizado ou não. Você será avisado pelo aplicativo.</p>
      {children}
    </div>
  );
}

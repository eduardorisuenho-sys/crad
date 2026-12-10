import { Icone } from '../../componentes/Icone';
import { whatsapp } from './api';

/** Uma linha de contato: quem é, o número, Ligar e WhatsApp. */
export function Contato({ rotulo, telefone }: { rotulo: string; telefone: string }) {
  const zap = whatsapp(telefone);
  return (
    <p className="acoes-contato">
      <small>
        {rotulo}: <strong>{telefone}</strong>
      </small>
      <a href={`tel:${telefone.replace(/\D/g, '')}`} className="botao-secundario">
        <Icone nome="telefone" /> Ligar
      </a>
      {zap && (
        <a href={zap} target="_blank" rel="noopener noreferrer" className="botao-secundario">
          <Icone nome="compartilhar" /> WhatsApp
        </a>
      )}
    </p>
  );
}

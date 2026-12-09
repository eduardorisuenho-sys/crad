/** Entrada das transferências nos módulos Sementes e Viveiro. */
import { Link } from 'react-router-dom';
import type { TipoTransferencia } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';

export function BotaoTransferencias({ tipo }: { tipo: TipoTransferencia }) {
  return (
    <Link to={`/transferencias?tipo=${tipo}`} className="botao-grande" data-testid={`botao-transferencias-${tipo}`}>
      <Icone nome="compartilhar" tamanho={36} />
      <span>
        Transferir para outro viveiro
        <small className="dica-botao">{tipo === 'sementes' ? 'Enviar sementes daqui para outro viveiro, na medida em que foram cadastradas' : 'Enviar mudas daqui para outro viveiro'}</small>
      </span>
    </Link>
  );
}

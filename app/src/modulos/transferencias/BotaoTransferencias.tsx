/** Entrada das transferências nos módulos Sementes e Viveiro, com o número do que espera o viveiro. */
import { useLiveQuery } from "dexie-react-hooks";
import { Link } from "react-router-dom";
import {
  transferenciasPendentes,
  type TipoTransferencia,
} from "@crads/dominio";
import { Contador } from "../../componentes/Contador";
import { Icone } from "../../componentes/Icone";
import { useApp } from "../../contexto";

export function BotaoTransferencias({ tipo }: { tipo: TipoTransferencia }) {
  const { db, viveiroId } = useApp();
  const n = useLiveQuery(async () => {
    const p = transferenciasPendentes(
      await db.colecao("transferencia").toArray(),
      viveiroId,
      tipo,
    );
    return p.enviar.length + p.receber.length;
  }, [db, viveiroId, tipo]);
  return (
    <Link
      to={`/transferencias?tipo=${tipo}`}
      className="botao-grande"
      data-testid={`botao-transferencias-${tipo}`}
    >
      <span className="circulo-pequeno">
        <Icone nome="compartilhar" tamanho={36} />
        <Contador valor={n ?? 0} testId={`pendencias-transferencias-${tipo}`} />
      </span>
      <span>
        Transferências entre viveiros
        <small className="dica-botao">
          {tipo === "sementes"
            ? "Pedir ou enviar sementes para outro viveiro"
            : "Pedir ou enviar mudas para outro viveiro"}
        </small>
      </span>
    </Link>
  );
}

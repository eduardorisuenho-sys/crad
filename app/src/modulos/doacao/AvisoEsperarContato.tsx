/**
 * Orientação para quem pede mudas: depois do pedido, a pessoa espera o
 * contato do viveiro (ligação ou mensagem) para combinar a retirada.
 * Não vai ao viveiro antes disso.
 */
import { Icone } from "../../componentes/Icone";

export function AvisoEsperarContato({
  fase,
}: {
  fase: "pedido" | "analise" | "aprovado";
}) {
  return (
    <div
      className="aviso-esperar"
      data-testid="aviso-esperar-contato"
      role="note"
    >
      <h2>
        <Icone nome="telefone" tamanho={22} /> Agora espere o contato do viveiro
      </h2>
      {fase === "aprovado" ? (
        <p>
          Seu pedido foi aprovado. O viveirista vai entrar em contato com você,
          por ligação ou mensagem, para combinar o dia e a hora de buscar as
          mudas.
        </p>
      ) : (
        <p>
          {fase === "pedido"
            ? "Depois de enviar o pedido, "
            : "Seu pedido está em análise. Depois da análise, "}
          o viveirista vai entrar em contato com você, por ligação ou mensagem,
          para combinar o dia e a hora de buscar as mudas.
        </p>
      )}
      <ul>
        <li>
          <b>Não vá ao viveiro antes desse contato.</b>
        </li>
        <li>Deixe o telefone ligado e confira os avisos do app.</li>
      </ul>
    </div>
  );
}

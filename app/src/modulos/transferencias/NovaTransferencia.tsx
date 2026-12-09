/**
 * Pedir sementes ou mudas a outro viveiro, ou enviar do meu lote para outro
 * viveiro (sem pedido). Precisa de internet: o servidor confere o saldo.
 */
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  bloqueioQuantidade,
  fmtG,
  numBR,
  podeSair,
  type TipoTransferencia,
} from "@crads/dominio";
import { Icone } from "../../componentes/Icone";
import { Tela } from "../../componentes/Tela";
import { useApp } from "../../contexto";
import { CAMPO_DECIMAL, lerNumero } from "../../plataforma/numero";
import { enviar, lerEstoques, pedir, type Estoques } from "./api";

export function NovaTransferencia() {
  const { sessao, online, viveiroId, sincronizar } = useApp();
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const modo = params.get("modo") === "enviar" ? "enviar" : "pedir";
  const tipo: TipoTransferencia =
    params.get("tipo") === "mudas" ? "mudas" : "sementes";
  const loteId = params.get("lote") ?? "";
  const [estoques, setEstoques] = useState<Estoques | null>(null);
  const [erro, setErro] = useState("");
  const [g, setG] = useState("");
  const [unid, setUnid] = useState("");
  const [mudas, setMudas] = useState("");
  const [destino, setDestino] = useState("");
  const [texto, setTexto] = useState("");
  const [quemLeva, setQuemLeva] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!online) return;
    lerEstoques(sessao)
      .then(setEstoques)
      .catch((e) => setErro(e.message));
  }, [online, sessao?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const lote = estoques
    ? (tipo === "sementes" ? estoques.sementes : estoques.mudas).find(
        (l) => l.lote_id === loteId,
      )
    : undefined;
  const viveiroDoLote = estoques?.viveiros.find(
    (v) => v.id === lote?.viveiro_id,
  );
  const limite = lote ? podeSair(lote, tipo) : undefined;
  const titulo =
    modo === "pedir"
      ? tipo === "sementes"
        ? "Pedir sementes"
        : "Pedir mudas"
      : tipo === "sementes"
        ? "Enviar sementes"
        : "Enviar mudas";

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    const q =
      tipo === "sementes"
        ? {
            quantidade_g: lerNumero(g) ?? 0,
            quantidade_unid: Number(unid) || 0,
          }
        : { quantidade_mudas: Number(mudas) || 0 };
    const b = bloqueioQuantidade(
      tipo,
      { g: q.quantidade_g, unid: q.quantidade_unid, mudas: q.quantidade_mudas },
      limite,
    );
    if (b) return setErro(b);
    if (modo === "enviar" && !destino)
      return setErro("Escolha para qual viveiro vai.");
    setEnviando(true);
    try {
      const t =
        modo === "pedir"
          ? await pedir(sessao, {
              tipo,
              lote_origem_id: loteId,
              viveiro_destino_id: viveiroId!,
              mensagem: texto,
              ...q,
            })
          : await enviar(sessao, {
              tipo,
              lote_origem_id: loteId,
              viveiro_destino_id: destino,
              quem_leva: quemLeva,
              observacao: texto,
              ...q,
            });
      await sincronizar();
      navegar(
        `/transferencias/${t.id}?${modo === "pedir" ? "pedida" : "enviada"}=1`,
        { replace: true },
      );
    } catch (x) {
      setErro((x as Error).message);
    }
    setEnviando(false);
  }

  return (
    <Tela titulo={titulo}>
      {!online && <p className="mensagem alerta">Precisa de internet.</p>}
      {online && !estoques && !erro && <p className="vazio">Carregando…</p>}
      {estoques && !lote && (
        <p className="mensagem alerta">
          Este lote não tem mais saldo para transferir.
        </p>
      )}
      {lote && (
        <form
          className="formulario"
          onSubmit={salvar}
          data-testid="nova-transferencia"
        >
          <section className="cartao">
            <h2>{lote.especie}</h2>
            <p>
              Lote {lote.codigo} · {viveiroDoLote?.nome}
            </p>
            <p className="dica">
              {tipo === "sementes"
                ? `No lote: ${[lote.g > 0 ? fmtG(lote.g) : "", lote.unid > 0 ? `${numBR(lote.unid)} sementes` : ""].filter(Boolean).join(" e ")}.`
                : `Podem sair ${numBR(lote.disponiveis)} mudas (as reservadas para pedidos ficam).`}
            </p>
          </section>
          {modo === "enviar" && (
            <label>
              Para qual viveiro
              <select
                required
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
              >
                <option value="">Escolha</option>
                {estoques!.viveiros
                  .filter((v) => v.id !== lote.viveiro_id)
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nome}
                    </option>
                  ))}
              </select>
            </label>
          )}
          {tipo === "sementes" ? (
            <>
              <label>
                Quantas gramas
                <input
                  {...CAMPO_DECIMAL}
                  value={g}
                  onChange={(e) => setG(e.target.value)}
                />
              </label>
              <label>
                Quantas sementes (se contou)
                <input
                  inputMode="numeric"
                  value={unid}
                  onChange={(e) => setUnid(e.target.value.replace(/\D/g, ""))}
                />
              </label>
            </>
          ) : (
            <label>
              Quantas mudas
              <input
                inputMode="numeric"
                required
                value={mudas}
                onChange={(e) => setMudas(e.target.value.replace(/\D/g, ""))}
              />
            </label>
          )}
          {modo === "enviar" && (
            <label>
              Quem leva (opcional)
              <input
                value={quemLeva}
                onChange={(e) => setQuemLeva(e.target.value)}
                placeholder="Ex.: motorista da SEMARH"
              />
            </label>
          )}
          <label>
            {modo === "pedir"
              ? "Mensagem para o outro viveiro (opcional)"
              : "Observação (opcional)"}
            <textarea
              rows={3}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={
                modo === "pedir"
                  ? "Ex.: para o banco daqui ter esta espécie."
                  : ""
              }
            />
          </label>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <button className="botao-principal" disabled={enviando || !online}>
            <Icone nome="certo" />{" "}
            {enviando
              ? "Enviando…"
              : modo === "pedir"
                ? "Fazer o pedido"
                : "Registrar o envio"}
          </button>
          {modo === "enviar" && (
            <p className="dica">
              O saldo sai deste lote e já entra num lote novo do outro viveiro.
              O outro viveiro não precisa confirmar.
            </p>
          )}
        </form>
      )}
      {!lote && erro && <p className="erro">{erro}</p>}
    </Tela>
  );
}

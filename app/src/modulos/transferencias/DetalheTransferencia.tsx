/**
 * Uma transferência: o caminho (pedida → feita; o envio já entra no outro viveiro), as mensagens, o
 * telefone do outro viveiro e o que o meu viveiro pode fazer agora (enviar,
 * recusar, cancelar ou receber). As ações precisam de internet.
 */
import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  descreverQuantidade,
  fmtG,
  ROTULO_TRANSFERENCIA,
  type SituacaoTransferencia,
  type TipoTransferencia,
} from "@crads/dominio";
import { Icone } from "../../componentes/Icone";
import { Tela } from "../../componentes/Tela";
import { useApp } from "../../contexto";
import { CAMPO_DECIMAL, lerNumero } from "../../plataforma/numero";
import {
  cancelar,
  enviar,
  lerEstoques,
  receber,
  recusar,
  whatsapp,
  type ViveiroResumo,
} from "./api";

const quando = (v: unknown) =>
  v
    ? new Date(String(v)).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "";

export function DetalheTransferencia() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { db, sessao, online, pode, sincronizar } = useApp();
  const t = useLiveQuery(() => db.colecao("transferencia").get(id!), [id]);
  const [viveiros, setViveiros] = useState<ViveiroResumo[]>([]);
  const [erro, setErro] = useState("");
  const [msg, setMsg] = useState(
    params.get("pedida")
      ? "Pedido feito. O outro viveiro foi avisado."
      : params.get("enviada")
        ? "Enviado. Já entrou num lote novo do outro viveiro, que foi avisado."
        : "",
  );
  const [ocupado, setOcupado] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [recusando, setRecusando] = useState(false);
  const [g, setG] = useState("");
  const [unid, setUnid] = useState("");
  const [mudas, setMudas] = useState("");
  const [quemLeva, setQuemLeva] = useState("");
  const [obs, setObs] = useState("");

  useEffect(() => {
    if (online)
      lerEstoques(sessao)
        .then((e) => setViveiros(e.viveiros))
        .catch(() => undefined);
  }, [online, sessao?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // acabou de pedir/enviar: o registro chega na próxima sincronização
  useEffect(() => {
    if (t === undefined && online) void sincronizar();
  }, [t === undefined]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!t) return;
    setG(
      Number(t.quantidade_g ?? 0)
        ? String(t.quantidade_g).replace(".", ",")
        : "",
    );
    setUnid(Number(t.quantidade_unid ?? 0) ? String(t.quantidade_unid) : "");
    setMudas(Number(t.quantidade_mudas ?? 0) ? String(t.quantidade_mudas) : "");
  }, [t?.id, t?.situacao]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!t)
    return (
      <Tela titulo="Transferência">
        {t === undefined ? <p className="vazio">Carregando…</p> : null}
      </Tela>
    );
  const tipo = t.tipo as TipoTransferencia;
  const perm = tipo === "mudas" ? "producao" : "lotes_sementes";
  const souOrigem = pode(perm, t.viveiro_origem_id);
  const souDestino = pode(perm, t.viveiro_destino_id);
  const situacao = t.situacao as SituacaoTransferencia;
  const outro = viveiros.find(
    (v) =>
      v.id ===
      (souOrigem && !souDestino ? t.viveiro_destino_id : t.viveiro_origem_id),
  );
  const zap = outro ? whatsapp(outro.telefone) : null;
  const quant = () =>
    tipo === "sementes"
      ? { g: lerNumero(g) ?? 0, unid: Number(unid) || 0 }
      : { mudas: Number(mudas) || 0 };

  async function fazer(f: () => Promise<unknown>, ok: string) {
    setOcupado(true);
    setErro("");
    setMsg("");
    try {
      await f();
      await sincronizar();
      setMsg(ok);
      setRecusando(false);
    } catch (x) {
      setErro((x as Error).message);
    }
    setOcupado(false);
  }

  const camposQuantidade = (
    <>
      {tipo === "sementes" ? (
        <>
          <label>
            Gramas
            <input
              {...CAMPO_DECIMAL}
              value={g}
              onChange={(e) => setG(e.target.value)}
            />
          </label>
          <label>
            Sementes (se contou)
            <input
              inputMode="numeric"
              value={unid}
              onChange={(e) => setUnid(e.target.value.replace(/\D/g, ""))}
            />
          </label>
        </>
      ) : (
        <label>
          Mudas
          <input
            inputMode="numeric"
            value={mudas}
            onChange={(e) => setMudas(e.target.value.replace(/\D/g, ""))}
          />
        </label>
      )}
    </>
  );

  return (
    <Tela
      titulo={
        tipo === "mudas"
          ? "Transferência de mudas"
          : "Transferência de sementes"
      }
    >
      {msg && <p className="mensagem">{msg}</p>}
      <section className="cartao" data-testid="resumo-transferencia">
        <h2>
          {descreverQuantidade(t)} de {String(t.especie_nome ?? "")}
        </h2>
        <p>
          <strong>{String(t.viveiro_origem_nome ?? "")}</strong> →{" "}
          <strong>{String(t.viveiro_destino_nome ?? "")}</strong>
        </p>
        <p
          className={`selo ${situacao === "recebida" ? "ok" : ""}`}
          data-testid="situacao-transferencia"
        >
          {ROTULO_TRANSFERENCIA[situacao] ?? situacao}
        </p>
        <ol className="historico">
          {Boolean(t.pedido_em) && (
            <li>
              Pedido por {String(t.pedido_por_nome ?? "")} em{" "}
              {quando(t.pedido_em)}
              {t.mensagem_pedido ? `: “${String(t.mensagem_pedido)}”` : ""}
            </li>
          )}
          {situacao === "recusada" && (
            <li>Recusado: “{String(t.motivo_recusa ?? "")}”</li>
          )}
          {situacao === "cancelada" && <li>Cancelado por quem pediu.</li>}
          {Boolean(t.enviado_em) && (
            <li>
              Enviado por {String(t.enviado_por_nome ?? "")} em{" "}
              {quando(t.enviado_em)} (lote {String(t.lote_origem_codigo ?? "")})
              {t.quem_leva ? ` · quem leva: ${String(t.quem_leva)}` : ""}
              {t.observacao_envio ? ` · “${String(t.observacao_envio)}”` : ""}
            </li>
          )}
          {Boolean(t.recebido_em) && !t.recebido_por_nome && (
            <li>
              Entrou no {String(t.viveiro_destino_nome ?? "")} em{" "}
              {quando(t.recebido_em)} (lote{" "}
              {String(t.lote_destino_codigo ?? "")})
            </li>
          )}
          {Boolean(t.recebido_em) && Boolean(t.recebido_por_nome) && (
            <li>
              Recebido por {String(t.recebido_por_nome ?? "")} em{" "}
              {quando(t.recebido_em)}:{" "}
              {descreverQuantidade({
                tipo,
                quantidade_g: t.recebida_g,
                quantidade_unid: t.recebida_unid,
                quantidade_mudas: t.recebida_mudas,
              })}
              {Number(t.recebida_g ?? 0) < Number(t.quantidade_g ?? 0)
                ? ` (chegaram ${fmtG(Number(t.quantidade_g) - Number(t.recebida_g ?? 0))} a menos)`
                : ""}
              {tipo === "mudas" &&
              Number(t.recebida_mudas ?? 0) < Number(t.quantidade_mudas ?? 0)
                ? ` (chegaram ${Number(t.quantidade_mudas) - Number(t.recebida_mudas ?? 0)} a menos)`
                : ""}
              {t.observacao_recebimento
                ? ` · “${String(t.observacao_recebimento)}”`
                : ""}
            </li>
          )}
        </ol>
        {Boolean(t.lote_destino_id) && (
          <Link
            to={
              tipo === "mudas"
                ? `/viveiro/lotes/${String(t.lote_destino_id)}`
                : `/coleta/lotes/${String(t.lote_destino_id)}`
            }
            className="botao-secundario"
          >
            Abrir o lote novo {String(t.lote_destino_codigo ?? "")}
          </Link>
        )}
      </section>

      {outro && (
        <section className="cartao" data-testid="contato-viveiro">
          <h2>Conversar com {outro.nome}</h2>
          {outro.telefone ? (
            <div className="acoes">
              <a
                href={`tel:${outro.telefone.replace(/\D/g, "")}`}
                className="botao-secundario"
              >
                <Icone nome="telefone" /> Ligar {outro.telefone}
              </a>
              {zap && (
                <a
                  href={zap}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="botao-secundario"
                >
                  <Icone nome="compartilhar" /> WhatsApp
                </a>
              )}
            </div>
          ) : (
            <p className="dica">
              O telefone deste viveiro não está cadastrado (o gestor coloca em
              Viveiros).
            </p>
          )}
        </section>
      )}

      {!online && ["pedida", "enviada"].includes(situacao) && (
        <p className="mensagem alerta">Conecte-se à internet para responder.</p>
      )}

      {online && situacao === "pedida" && souOrigem && (
        <section className="cartao" data-testid="responder-pedido">
          <h2>Responder o pedido</h2>
          {!recusando ? (
            <form
              className="formulario"
              onSubmit={(e) => {
                e.preventDefault();
                const q = quant();
                void fazer(
                  () =>
                    enviar(sessao, {
                      transferencia_id: t.id,
                      quantidade_g: q.g,
                      quantidade_unid: q.unid,
                      quantidade_mudas: q.mudas,
                      quem_leva: quemLeva,
                      observacao: obs,
                    }),
                  "Enviado. Já entrou num lote novo do outro viveiro, que foi avisado.",
                );
              }}
            >
              <p className="dica">
                Confira a quantidade (dá para mandar menos) e registre o envio
                quando as {tipo === "mudas" ? "mudas" : "sementes"} saírem.
              </p>
              {camposQuantidade}
              <label>
                Quem leva (opcional)
                <input
                  value={quemLeva}
                  onChange={(e) => setQuemLeva(e.target.value)}
                />
              </label>
              <label>
                Observação (opcional)
                <textarea
                  rows={2}
                  value={obs}
                  onChange={(e) => setObs(e.target.value)}
                />
              </label>
              <button className="botao-principal" disabled={ocupado}>
                <Icone nome="certo" /> Registrar o envio
              </button>
              <button
                type="button"
                className="botao-secundario"
                onClick={() => setRecusando(true)}
              >
                Não dá para enviar
              </button>
            </form>
          ) : (
            <form
              className="formulario"
              onSubmit={(e) => {
                e.preventDefault();
                void fazer(
                  () => recusar(sessao, t.id, motivo),
                  "Pedido recusado. O outro viveiro foi avisado.",
                );
              }}
            >
              <label>
                Por quê?
                <textarea
                  rows={2}
                  required
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                />
              </label>
              <button className="botao-principal" disabled={ocupado}>
                Recusar o pedido
              </button>
              <button
                type="button"
                className="botao-secundario"
                onClick={() => setRecusando(false)}
              >
                Voltar
              </button>
            </form>
          )}
        </section>
      )}

      {online && situacao === "pedida" && souDestino && !souOrigem && (
        <button
          className="botao-secundario"
          disabled={ocupado}
          onClick={() =>
            confirm("Cancelar este pedido?") &&
            void fazer(() => cancelar(sessao, t.id), "Pedido cancelado.")
          }
        >
          Cancelar o pedido
        </button>
      )}

      {online && situacao === "enviada" && souDestino && (
        <section className="cartao" data-testid="receber-transferencia">
          <h2>Chegou?</h2>
          <form
            className="formulario"
            onSubmit={(e) => {
              e.preventDefault();
              const q = quant();
              void fazer(
                () =>
                  receber(sessao, t.id, {
                    recebida_g: q.g,
                    recebida_unid: q.unid,
                    recebida_mudas: q.mudas,
                    observacao: obs,
                  }),
                `Recebido. ${tipo === "mudas" ? "As mudas entraram" : "As sementes entraram"} num lote novo deste viveiro.`,
              );
            }}
          >
            <p className="dica">
              Confira o que chegou. Se chegou menos, escreva a quantidade certa:
              a diferença fica anotada.
            </p>
            {camposQuantidade}
            <label>
              Observação (opcional)
              <textarea
                rows={2}
                value={obs}
                onChange={(e) => setObs(e.target.value)}
                placeholder="Ex.: um saco rasgou."
              />
            </label>
            <button className="botao-principal" disabled={ocupado}>
              <Icone nome="certo" /> Confirmar o recebimento
            </button>
          </form>
        </section>
      )}

      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      <Link to={`/transferencias?tipo=${tipo}`} className="botao-secundario">
        Todas as transferências
      </Link>
    </Tela>
  );
}

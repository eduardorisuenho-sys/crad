/** Módulo 5: pedidos de mudas (solicitante vê os seus; equipe vê os do viveiro). */
import { AvisoEsperarContato } from "./AvisoEsperarContato";
import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Link } from "react-router-dom";
import {
  SITUACOES_APROVADAS,
  SITUACOES_EM_ANALISE,
  contar,
  type Registro,
} from "@crads/dominio";
import { Icone } from "../../componentes/Icone";
import { Tela } from "../../componentes/Tela";
import { useApp } from "../../contexto";
import { usePedidosQueEsperam } from "../../dados/usePendencias";
import { IconeAgua } from "./BotaoPlantandoAgua";
import { doacoesNoPrograma, ROTULO_SITUACAO } from "./dados";
import { TotalDaLista } from "../../componentes/TotalDaLista";

/** Pedidos que já passaram pela aprovação (a conta usa o que foi aprovado). */
const COM_APROVACAO = [
  ...SITUACOES_APROVADAS,
  "aguardando_retirada",
  "retirada",
];

type Filtro = "analisar" | "retirar" | "retirados" | "todos" | "programa";

export function InicioDoacao() {
  const { db, perfis, sessao, viveiroId } = useApp();
  const equipe = perfis.includes("viveirista") || perfis.includes("gestor");
  const [filtro, setFiltro] = useState<Filtro>(equipe ? "analisar" : "todos");
  const pedidos = useLiveQuery(async () => {
    const todos = (await db.colecao("doacao").toArray()).filter(
      (d) => !d.excluido,
    );
    return (
      equipe
        ? todos.filter((d) => !viveiroId || d.viveiro_id === viveiroId)
        : todos.filter(
            (d) => d.solicitante_usuario_id === sessao?.id || d.versao === 0,
          )
    ).sort((a, b) =>
      String(b.criado_no_aparelho_em).localeCompare(
        String(a.criado_no_aparelho_em),
      ),
    );
  }, [db, viveiroId, equipe]);
  const totais = useLiveQuery(async () => {
    const m = new Map<string, { pedida: number; aprovada: number }>();
    for (const i of await db.colecao("doacao_item").toArray()) {
      if (i.excluido) continue;
      const t = m.get(String(i.doacao_id)) ?? { pedida: 0, aprovada: 0 };
      t.pedida += Number(i.qtd_pedida ?? 0);
      t.aprovada += Number(i.qtd_aprovada ?? 0);
      m.set(String(i.doacao_id), t);
    }
    return m;
  }, [db]);
  const programa = useLiveQuery(() => doacoesNoPrograma(db), [db]);
  const esperam = usePedidosQueEsperam();
  const pessoas = useLiveQuery(
    async () =>
      new Map(
        (await db.colecao("pessoa").toArray()).map((p) => [
          p.id,
          String(p.nome),
        ]),
      ),
    [db],
  );

  const lista = useMemo(
    () =>
      (pedidos ?? []).filter((d) => {
        const s = String(d.situacao);
        if (filtro === "analisar") return SITUACOES_EM_ANALISE.includes(s);
        if (filtro === "retirar") return SITUACOES_APROVADAS.includes(s);
        if (filtro === "retirados") return s === "retirada";
        if (filtro === "programa") return programa?.has(d.id);
        return true;
      }),
    [pedidos, filtro, programa],
  );
  const aprovado = (d: Registro) => COM_APROVACAO.includes(String(d.situacao));
  const aprovados = lista.filter(aprovado);
  const somaPedidas = lista.reduce(
    (s, d) => s + (totais?.get(d.id)?.pedida ?? 0),
    0,
  );
  const somaAprovadas = aprovados.reduce(
    (s, d) => s + (totais?.get(d.id)?.aprovada ?? 0),
    0,
  );
  const esperando =
    !equipe &&
    (pedidos ?? []).some(
      (d) =>
        SITUACOES_EM_ANALISE.includes(String(d.situacao)) ||
        ((SITUACOES_APROVADAS.includes(String(d.situacao)) ||
          d.situacao === "aguardando_retirada") &&
          !d.retirada_combinada),
    );

  return (
    <Tela titulo={equipe ? "Mudas" : "Meus pedidos de mudas"}>
      <Link to="/doacao/novo" className="botao-principal">
        <Icone nome="doacao" />{" "}
        {equipe ? "Registrar pedido no balcão" : "Pedir mudas"}
      </Link>
      {esperando && <AvisoEsperarContato fase="analise" />}
      {equipe && (
        <div className="filtros" role="group" aria-label="Situação">
          {(
            [
              ["analisar", "Para analisar"],
              ["retirar", "Aguardando retirada"],
              ["retirados", "Retirados"],
              ["programa", "Plantando Água"],
              ["todos", "Todos"],
            ] as const
          ).map(([id, rot]) => (
            <button
              key={id}
              className={`chip ${filtro === id ? "ativo" : ""}`}
              onClick={() => setFiltro(id)}
            >
              {rot}
            </button>
          ))}
        </div>
      )}
      <ul className="lista">
        {lista.map((d) => (
          <li key={d.id}>
            <Link to={`/doacao/${d.id}`} className="item-lista">
              <Icone nome="doacao" />
              <div>
                <strong>{String(d.codigo)}</strong>
                <small>
                  {pessoas?.get(String(d.solicitante_pessoa_id)) ?? ""} ·{" "}
                  {aprovado(d)
                    ? `${totais?.get(d.id)?.aprovada ?? 0} aprovadas (de ${totais?.get(d.id)?.pedida ?? 0} pedidas)`
                    : `${totais?.get(d.id)?.pedida ?? 0} mudas pedidas`}
                </small>
                {/* embaixo do código: não espreme o texto quando há vários selos */}
                {esperam.has(d.id) && (
                  <span
                    className="selo selo-pendente"
                    data-testid="precisa-de-voce"
                  >
                    Precisa de você
                  </span>
                )}
              </div>
              {programa?.has(d.id) && (
                <span className="selo-agua" title="Plantando Água">
                  <IconeAgua tamanho={20} />
                </span>
              )}
              <span
                className={`selo ${d.situacao === "retirada" || SITUACOES_APROVADAS.includes(String(d.situacao)) ? "ok" : ""}`}
              >
                {ROTULO_SITUACAO[String(d.situacao)] ?? String(d.situacao)}
              </span>
            </Link>
          </li>
        ))}
        {!lista.length && <li className="vazio">Nenhum pedido aqui.</li>}
      </ul>
      <TotalDaLista
        partes={[
          contar(lista.length, "pedido"),
          contar(somaPedidas, "muda pedida", "mudas pedidas"),
        ]}
      />
      <TotalDaLista
        testid="total-aprovados"
        rotulo="Aprovados"
        partes={[
          contar(aprovados.length, "pedido"),
          contar(somaAprovadas, "muda aprovada", "mudas aprovadas"),
        ]}
      />
    </Tela>
  );
}

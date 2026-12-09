/**
 * Equilíbrio dos bancos de sementes (e das mudas): espécie × viveiro, o que
 * falta em cada um e quem pode mandar. Planilha e PDF. Precisa de internet
 * (o estoque de todos os viveiros vem do servidor).
 */
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  equilibrioBancos,
  escreverXlsx,
  fmtG,
  normalizarBusca,
  numBR,
} from "@crads/dominio";
import { Icone } from "../../componentes/Icone";
import { Tela } from "../../componentes/Tela";
import { useApp } from "../../contexto";
import { CORES, novoRelatorio } from "../../plataforma/pdfRelatorio";
import { baixar } from "../relatorios/dados";
import { lerEstoques, type Estoques } from "./api";

export function Equilibrio() {
  const { sessao, online } = useApp();
  const [estoques, setEstoques] = useState<Estoques | null>(null);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [soFaltas, setSoFaltas] = useState(false);

  useEffect(() => {
    if (!online) return;
    lerEstoques(sessao)
      .then(setEstoques)
      .catch((e) => setErro(e.message));
  }, [online, sessao?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const r = useMemo(() => {
    if (!estoques) return null;
    const nomes = new Map(
      [...estoques.sementes, ...estoques.mudas].map((l) => [
        l.especie_id,
        l.especie,
      ]),
    );
    return equilibrioBancos(
      estoques,
      estoques.viveiros,
      (id) => nomes.get(id) ?? "",
    );
  }, [estoques]);

  const linhas = (r?.linhas ?? []).filter(
    (l) =>
      (!busca || normalizarBusca(l.especie).includes(normalizarBusca(busca))) &&
      (!soFaltas || l.faltam.length),
  );
  const viveiros = estoques?.viveiros ?? [];
  const celula = (c: { g: number; mudas: number }) =>
    [c.g > 0 ? fmtG(c.g) : "", c.mudas > 0 ? `${numBR(c.mudas)} mudas` : ""]
      .filter(Boolean)
      .join(" · ");

  function planilha() {
    const cab = [
      "Espécie",
      ...viveiros.flatMap((v) => [
        `${v.nome}: sementes (g)`,
        `${v.nome}: mudas disponíveis`,
      ]),
      "Viveiros sem a espécie",
    ];
    const corpo = (r?.linhas ?? []).map((l) => [
      l.especie,
      ...viveiros.flatMap((v) => [l.por[v.id].g, l.por[v.id].mudas]),
      l.faltam.map((id) => viveiros.find((v) => v.id === id)?.nome).join(", "),
    ]);
    const bytes = escreverXlsx([
      { nome: "Espécie por viveiro", linhas: [cab, ...corpo] },
      {
        nome: "Sugestões",
        linhas: [["Sugestão"], ...(r?.sugestoes ?? []).map((s) => [s])],
      },
    ]);
    baixar(
      new Blob([bytes as BlobPart], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      `crad-equilibrio-bancos-${new Date().toLocaleDateString("sv-SE")}.xlsx`,
    );
  }

  async function pdf() {
    if (!r) return;
    const doc = await novoRelatorio({
      titulo: "Equilíbrio dos bancos de sementes e mudas",
      subtitulo: `Situação em ${new Date().toLocaleDateString("pt-BR")} · todos os viveiros`,
      orgao: "Secretaria do Meio Ambiente e Recursos Hídricos do Tocantins",
      paisagem: true,
    });
    doc.secao("Espécies em cada viveiro");
    doc.numeros(
      viveiros.map((v) => ({
        rotulo: v.nome,
        valor: numBR(r.especies_por_viveiro[v.id] ?? 0),
        detalhe: "espécies com sementes ou mudas",
      })),
    );
    doc.barras({
      titulo: "Espécies com sementes ou mudas, por viveiro",
      series: [{ nome: "Espécies", cor: CORES.verde }],
      itens: viveiros.map((v) => ({
        rotulo: v.nome,
        valores: [r.especies_por_viveiro[v.id] ?? 0],
      })),
    });
    doc.secao(
      "Espécie por viveiro",
      "Gramas de sementes em estoque e mudas disponíveis (sem as reservadas). Vazio = o viveiro não tem a espécie.",
    );
    doc.tabela(
      [
        { titulo: "Espécie", largura: 50 },
        ...viveiros.map((v) => ({ titulo: v.nome, largura: 34 })),
        { titulo: "Falta em", largura: 40 },
      ],
      r.linhas.map((l) => [
        l.especie,
        ...viveiros.map((v) => celula(l.por[v.id]) || "—"),
        l.faltam
          .map((id) => viveiros.find((v) => v.id === id)?.nome)
          .join(", "),
      ]),
    );
    doc.resumo(
      "Sugestões de transferência",
      r.sugestoes.length
        ? r.sugestoes
        : ["Todos os viveiros têm todas as espécies que estão no estoque."],
    );
    baixar(
      doc.fim(),
      `crad-equilibrio-bancos-${new Date().toLocaleDateString("sv-SE")}.pdf`,
    );
  }

  return (
    <Tela titulo="Equilíbrio dos bancos">
      <p className="dica">
        Para todos os bancos terem as mesmas espécies: o que cada viveiro tem de
        sementes e de mudas, o que falta em cada um e quem pode mandar.
      </p>
      {!online && (
        <p className="mensagem alerta">
          Conecte-se à internet para ver o estoque de todos os viveiros.
        </p>
      )}
      {erro && <p className="erro">{erro}</p>}
      {online && !r && !erro && <p className="vazio">Carregando…</p>}
      {r && (
        <>
          <ul className="indicadores" data-testid="especies-por-viveiro">
            {viveiros.map((v) => (
              <li key={v.id}>
                <small>{v.nome}</small>
                <strong>{numBR(r.especies_por_viveiro[v.id] ?? 0)}</strong>
                <span>espécies</span>
              </li>
            ))}
          </ul>
          <section className="cartao" data-testid="sugestoes-equilibrio">
            <h2>Sugestões</h2>
            <ul className="resumo-rapido">
              {r.sugestoes.map((s) => (
                <li key={s}>{s}</li>
              ))}
              {!r.sugestoes.length && (
                <li>Todos os viveiros têm todas as espécies do estoque.</li>
              )}
            </ul>
            <Link to="/transferencias" className="botao-secundario">
              Pedir a outro viveiro
            </Link>
          </section>
          <section className="cartao">
            <h2>Espécie por viveiro</h2>
            <div className="filtros-pedidos">
              <label className="busca-pedidos">
                Espécie
                <input
                  type="search"
                  aria-label="Procurar espécie"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                />
              </label>
            </div>
            <label className="linha-check">
              <input
                type="checkbox"
                checked={soFaltas}
                onChange={(e) => setSoFaltas(e.target.checked)}
              />{" "}
              Só as espécies que faltam em algum viveiro
            </label>
            <p className="dica so-celular">
              Arraste a tabela para o lado para ver todos os viveiros.
            </p>
            <div className="rolagem">
              <table
                className="tabela tabela-pedidos"
                data-testid="tabela-equilibrio"
              >
                <thead>
                  <tr>
                    <th className="texto">Espécie</th>
                    {viveiros.map((v) => (
                      <th key={v.id} className="texto">
                        {v.nome}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {linhas.map((l) => (
                    <tr key={l.especie_id}>
                      <td className="texto">{l.especie}</td>
                      {viveiros.map((v) => {
                        const t = celula(l.por[v.id]);
                        return (
                          <td
                            key={v.id}
                            className={`texto ${t ? "" : "estoque-falta"}`}
                          >
                            {t || "falta"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {!linhas.length && (
                    <tr>
                      <td colSpan={viveiros.length + 1} className="texto">
                        Nada com estes filtros.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
          <section className="cartao">
            <h2>Baixar</h2>
            <div className="acoes">
              <button className="botao-secundario" onClick={() => void pdf()}>
                <Icone nome="baixar" /> PDF
              </button>
              <button className="botao-secundario" onClick={planilha}>
                <Icone nome="baixar" /> Planilha
              </button>
            </div>
          </section>
        </>
      )}
    </Tela>
  );
}

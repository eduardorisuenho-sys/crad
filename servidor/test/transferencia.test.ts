import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { gerarId, type Operacao } from "../../dominio/src/index";
import {
  chamar,
  criarUsuario,
  subirServidor,
  temPocketBase,
  type ServidorTeste,
} from "./servidor";

const ARA = "vivtransfara001";
const PAL = "vivtransfpal001";
const ESP = "especietransf01";
const op = (
  p: Partial<Operacao> & Pick<Operacao, "colecao" | "tipo">,
): Operacao => ({
  op_id: gerarId(),
  registro_id: gerarId(),
  dados: {},
  base: {},
  base_versao: 0,
  criado_no_aparelho_em: "2026-12-09T10:00:00.000Z",
  dispositivo_id: "aparelho0000066",
  ...p,
});

describe.skipIf(!temPocketBase)(
  "transferência de sementes e mudas entre viveiros",
  () => {
    let s: ServidorTeste;
    let gestor: { id: string; token: string };
    let vivA: { id: string; token: string };
    let vivP: { id: string; token: string };
    let coletor: { id: string; token: string };
    let loteS = "";
    let loteM = "";
    let coleta = "";
    const criar = async (col: string, dados: object) =>
      (
        await chamar(s, s.admin, "POST", `/api/collections/${col}/records`, {
          versao: 1,
          ...dados,
        })
      ).dados as { id: string };
    const lista = async (col: string, filtro: string) =>
      (
        await chamar(
          s,
          s.admin,
          "GET",
          `/api/collections/${col}/records?perPage=200&filter=${encodeURIComponent(filtro)}`,
        )
      ).dados.items;
    const estoques = (t: string) =>
      chamar(s, t, "GET", "/api/crads/transferencias/estoques");
    const post = (t: string, caminho: string, corpo: object = {}) =>
      chamar(s, t, "POST", `/api/crads/transferencias/${caminho}`, corpo);

    beforeAll(async () => {
      s = await subirServidor();
      gestor = await criarUsuario(s, "gestor@transf.local", {
        gestor_geral: true,
        name: "Gestora",
      });
      vivA = await criarUsuario(s, "ara@transf.local", {
        name: "Viveirista Araguatins",
      });
      vivP = await criarUsuario(s, "pal@transf.local", {
        name: "Viveirista Palmas",
      });
      coletor = await criarUsuario(s, "coletor@transf.local", {
        name: "Coletor",
      });
      await chamar(s, gestor.token, "POST", "/api/crads/sync/enviar", {
        dispositivo_id: "aparelho0000066",
        operacoes: [
          op({
            colecao: "viveiro",
            registro_id: ARA,
            tipo: "criar",
            dados: {
              sigla: "ARA",
              nome: "CRAD ARAGUATINS",
              ativo: true,
              telefone: "(63) 3474-0000",
            },
          }),
          op({
            colecao: "viveiro",
            registro_id: PAL,
            tipo: "criar",
            dados: { sigla: "PAL", nome: "CRAD PALMAS", ativo: true },
          }),
          op({
            colecao: "usuario_viveiro",
            tipo: "criar",
            dados: {
              usuario_id: vivA.id,
              perfil: "viveirista",
              viveiro_id: ARA,
            },
          }),
          op({
            colecao: "usuario_viveiro",
            tipo: "criar",
            dados: {
              usuario_id: vivP.id,
              perfil: "viveirista",
              viveiro_id: PAL,
            },
          }),
          op({
            colecao: "usuario_viveiro",
            tipo: "criar",
            dados: {
              usuario_id: coletor.id,
              perfil: "coletor",
              viveiro_id: PAL,
            },
          }),
          op({
            colecao: "especie",
            registro_id: ESP,
            tipo: "criar",
            dados: { nome_cientifico: "Transferia teste", publicada: true },
          }),
          op({
            colecao: "nome_popular",
            tipo: "criar",
            dados: {
              especie_id: ESP,
              nome: "Árvore-que-viaja",
              nome_busca: "arvore que viaja",
            },
          }),
        ],
      });
      coleta = (
        await criar("coleta", {
          especie_id: ESP,
          data: "2026-08-01",
          viveiro_id: ARA,
        })
      ).id;
      loteS = (
        await criar("lote_sementes", {
          codigo: "LS-2026-501",
          especie_id: ESP,
          origem: "coleta",
          data_formacao: "2026-08-02",
          validade: "2027-08-01",
          germinacao_teste_pct: 80,
          viveiro_id: ARA,
        })
      ).id;
      await criar("lote_sementes_coleta", {
        lote_sementes_id: loteS,
        coleta_id: coleta,
        viveiro_id: ARA,
      });
      await criar("movimento_sementes", {
        lote_sementes_id: loteS,
        tipo: "entrada",
        quantidade_g: 2000,
        quantidade_unid: 800,
        data: "2026-08-02",
        viveiro_id: ARA,
      });
      loteM = (
        await criar("lote_mudas", {
          codigo: "LM-2026-501-A",
          especie_id: ESP,
          lote_sementes_id: loteS,
          data_semeadura: "2026-08-10",
          fase_atual: "pronta",
          situacao: "ativo",
          viveiro_id: ARA,
        })
      ).id;
      await criar("movimento_estoque_mudas", {
        lote_mudas_id: loteM,
        tipo: "entrada",
        quantidade: 100,
        data: "2026-09-01",
        viveiro_id: ARA,
      });
      await criar("reserva", {
        lote_mudas_id: loteM,
        quantidade: 30,
        situacao: "ativa",
        especie_id: ESP,
        viveiro_id: ARA,
      });
    }, 30_000);
    afterAll(() => s?.parar());

    it("quem está em Palmas vê o que Araguatins tem (com o telefone); coletor não vê", async () => {
      const e = (await estoques(vivP.token)).dados;
      expect(
        e.viveiros.find((v: { id: string }) => v.id === ARA),
      ).toMatchObject({ nome: "CRAD ARAGUATINS", telefone: "(63) 3474-0000" });
      expect(e.sementes).toEqual([
        expect.objectContaining({
          lote_id: loteS,
          viveiro_id: ARA,
          especie: "Árvore-que-viaja",
          g: 2000,
          unid: 800,
        }),
      ]);
      expect(e.mudas).toEqual([
        expect.objectContaining({
          lote_id: loteM,
          mudas: 100,
          disponiveis: 70,
        }),
      ]);
      expect((await estoques(coletor.token)).status).toBe(403);
    });

    it("sementes: Palmas pede, Araguatins envia: sai do saldo e já entra em Palmas (lote novo, ligado à origem)", async () => {
      // pedir: só para o próprio viveiro; não mais do que há
      expect(
        (
          await post(vivA.token, "pedir", {
            tipo: "sementes",
            lote_origem_id: loteS,
            viveiro_destino_id: PAL,
            quantidade_g: 300,
          })
        ).dados.message,
      ).toMatch(/permissão/);
      expect(
        (
          await post(vivP.token, "pedir", {
            tipo: "sementes",
            lote_origem_id: loteS,
            viveiro_destino_id: PAL,
            quantidade_g: 5000,
          })
        ).dados.message,
      ).toBe("O lote tem 2.000 g.");
      const pedido = (
        await post(vivP.token, "pedir", {
          tipo: "sementes",
          lote_origem_id: loteS,
          viveiro_destino_id: PAL,
          quantidade_g: 300,
          quantidade_unid: 100,
          mensagem: "Para o banco de Palmas ter a espécie.",
        })
      ).dados;
      expect(pedido).toMatchObject({
        situacao: "pedida",
        viveiro_origem_id: ARA,
        viveiro_destino_id: PAL,
        lote_origem_codigo: "LS-2026-501",
        pedido_por_nome: "Viveirista Palmas",
      });

      // responder: só Araguatins; recusa precisa de motivo
      expect(
        (
          await post(vivP.token, "enviar", {
            transferencia_id: pedido.id,
            quantidade_g: 300,
          })
        ).dados.message,
      ).toMatch(/permissão para enviar/);
      expect(
        (await post(vivA.token, `${pedido.id}/recusar`, {})).dados.message,
      ).toMatch(/motivo/);
      const recebida = (
        await post(vivA.token, "enviar", {
          transferencia_id: pedido.id,
          quantidade_g: 300,
          quantidade_unid: 100,
          quem_leva: "Motorista da SEMARH",
        })
      ).dados;
      // um passo só: já entra em Palmas, sem Palmas precisar aceitar
      expect(recebida).toMatchObject({
        situacao: "recebida",
        enviado_por_nome: "Viveirista Araguatins",
        quem_leva: "Motorista da SEMARH",
        recebida_g: 300,
        recebida_unid: 100,
        lote_destino_codigo: expect.stringMatching(/^LS-\d{4}-\d{3}$/),
      });
      expect(
        (await estoques(vivP.token)).dados.sementes.find(
          (l: { lote_id: string }) => l.lote_id === loteS,
        ),
      ).toMatchObject({ g: 1700, unid: 700 });
      const saida = await lista(
        "movimento_sementes",
        `lote_sementes_id='${loteS}' && tipo='transferencia'`,
      );
      expect(saida).toEqual([
        expect.objectContaining({
          quantidade_g: 300,
          quantidade_unid: 100,
          viveiro_id: ARA,
        }),
      ]);
      const novo = (
        await chamar(
          s,
          s.admin,
          "GET",
          `/api/collections/lote_sementes/records/${recebida.lote_destino_id}`,
        )
      ).dados;
      expect(novo).toMatchObject({
        viveiro_id: PAL,
        especie_id: ESP,
        origem: "transferencia",
        lote_origem_id: loteS,
        validade: expect.stringContaining("2027-08-01"),
        germinacao_teste_pct: 80,
      });
      expect(novo.observacao_origem).toBe(
        "Veio do lote LS-2026-501 do CRAD ARAGUATINS (transferência).",
      );
      expect(
        await lista(
          "lote_sementes_coleta",
          `lote_sementes_id='${recebida.lote_destino_id}'`,
        ),
      ).toEqual([
        expect.objectContaining({ coleta_id: coleta, viveiro_id: PAL }),
      ]);
      expect(
        (await estoques(vivP.token)).dados.sementes.find(
          (l: { lote_id: string }) => l.lote_id === recebida.lote_destino_id,
        ),
      ).toMatchObject({ viveiro_id: PAL, g: 300, unid: 100 });
      expect(
        (await post(vivP.token, `${pedido.id}/receber`, {})).dados.message,
      ).toBe("Esta transferência já foi recebida.");
      expect(
        (
          await post(vivA.token, "enviar", {
            transferencia_id: pedido.id,
            quantidade_g: 1,
          })
        ).dados.message,
      ).toBe("Este pedido já foi respondido.");
      expect(
        (
          await lista(
            "auditoria",
            `colecao='transferencia' && registro_id='${pedido.id}'`,
          )
        )
          .map((a: { acao: string }) => a.acao)
          .sort(),
      ).toEqual(["enviar", "pedir"]);
    });

    it("recusar (com motivo) e cancelar (quem pediu, antes do envio)", async () => {
      const p1 = (
        await post(vivP.token, "pedir", {
          tipo: "sementes",
          lote_origem_id: loteS,
          viveiro_destino_id: PAL,
          quantidade_g: 10,
        })
      ).dados;
      expect(
        (
          await post(vivA.token, `${p1.id}/recusar`, {
            motivo: "Vamos semear tudo este mês.",
          })
        ).dados,
      ).toMatchObject({
        situacao: "recusada",
        motivo_recusa: "Vamos semear tudo este mês.",
      });
      const p2 = (
        await post(vivP.token, "pedir", {
          tipo: "sementes",
          lote_origem_id: loteS,
          viveiro_destino_id: PAL,
          quantidade_g: 10,
        })
      ).dados;
      expect(
        (await post(vivA.token, `${p2.id}/cancelar`)).dados.message,
      ).toMatch(/Só o viveiro que pediu/);
      expect((await post(vivP.token, `${p2.id}/cancelar`)).dados).toMatchObject(
        { situacao: "cancelada" },
      );
    });

    it("mudas, direto do lote (sem pedido): as reservadas não saem; já entra no outro viveiro", async () => {
      expect(
        (
          await post(vivA.token, "enviar", {
            tipo: "mudas",
            lote_origem_id: loteM,
            viveiro_destino_id: PAL,
            quantidade_mudas: 71,
          })
        ).dados.message,
      ).toMatch(/Podem sair 70 mudas/);
      const t = (
        await post(vivA.token, "enviar", {
          tipo: "mudas",
          lote_origem_id: loteM,
          viveiro_destino_id: PAL,
          quantidade_mudas: 40,
        })
      ).dados;
      const r = t;
      expect(r).toMatchObject({
        situacao: "recebida",
        recebida_mudas: 40,
        lote_destino_codigo: "LM-2026-501-B",
      });
      const novo = (
        await chamar(
          s,
          s.admin,
          "GET",
          `/api/collections/lote_mudas/records/${r.lote_destino_id}`,
        )
      ).dados;
      expect(novo).toMatchObject({
        viveiro_id: PAL,
        origem: "transferencia",
        lote_origem_id: loteM,
        lote_sementes_id: loteS,
        fase_atual: "pronta",
      });
      const e = (await estoques(vivP.token)).dados.mudas;
      expect(
        e.find((l: { lote_id: string }) => l.lote_id === loteM),
      ).toMatchObject({ mudas: 60, disponiveis: 30 });
      expect(
        e.find((l: { lote_id: string }) => l.lote_id === r.lote_destino_id),
      ).toMatchObject({ mudas: 40 });
    });

    it("a transferência vai para os aparelhos da equipe dos dois viveiros (e não para o coletor)", async () => {
      const receber = (t: string) =>
        chamar(s, t, "GET", "/api/crads/sync/receber?desde=0&limite=2000");
      const deTransf = (d: {
        registros?: { colecao: string; registro?: { excluido?: boolean } }[];
      }) =>
        (d.registros ?? []).filter(
          (x) => x.colecao === "transferencia" && !x.registro?.excluido,
        ).length;
      expect(deTransf((await receber(vivA.token)).dados)).toBeGreaterThan(0);
      expect(deTransf((await receber(vivP.token)).dados)).toBeGreaterThan(0);
      expect(deTransf((await receber(coletor.token)).dados)).toBe(0);
    });
  },
);

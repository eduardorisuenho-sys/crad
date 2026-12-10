/**
 * Dois aparelhos sem internet registram saídas do mesmo lote. Quando os dois
 * sincronizam, o servidor aceita a primeira e recusa a que passaria do saldo:
 * o estoque nunca fica negativo, e quem registrou vê o motivo em Avisos.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { gerarId, type Operacao } from '../../dominio/src/index';
import { chamar, criarUsuario, subirServidor, temPocketBase, type ServidorTeste } from './servidor';

const VIV = 'vivconcorrente1';
const ESP = 'especieconcorr1';
const op = (p: Partial<Operacao> & Pick<Operacao, 'colecao' | 'tipo'>): Operacao => ({
  op_id: gerarId(),
  registro_id: gerarId(),
  dados: {},
  base: {},
  base_versao: 0,
  criado_no_aparelho_em: new Date().toISOString(),
  dispositivo_id: 'aparelho0000088',
  ...p,
});

describe.skipIf(!temPocketBase)('saídas do mesmo lote em dois aparelhos sem internet', () => {
  let s: ServidorTeste;
  let gestor: { id: string; token: string };
  let viv: { id: string; token: string };
  const loteM = gerarId();
  const loteS = gerarId();
  const enviar = (t: string, dispositivo: string, ops: Operacao[]) => chamar(s, t, 'POST', '/api/crads/sync/enviar', { dispositivo_id: dispositivo, operacoes: ops.map((o) => ({ ...o, dispositivo_id: dispositivo })) });

  beforeAll(async () => {
    s = await subirServidor();
    gestor = await criarUsuario(s, 'gestor@concorrente.local', { gestor_geral: true });
    viv = await criarUsuario(s, 'viv@concorrente.local');
    const r = await enviar(gestor.token, 'aparelho0000088', [
      op({ colecao: 'viveiro', registro_id: VIV, tipo: 'criar', dados: { sigla: 'CON', nome: 'Viveiro Concorrente', ativo: true } }),
      op({ colecao: 'usuario_viveiro', tipo: 'criar', dados: { usuario_id: viv.id, perfil: 'viveirista', viveiro_id: VIV } }),
      op({ colecao: 'especie', registro_id: ESP, tipo: 'criar', dados: { nome_cientifico: 'Concorrentia teste', publicada: true } }),
      op({ colecao: 'lote_mudas', registro_id: loteM, tipo: 'criar', dados: { codigo: 'LM-2026-777-A', especie_id: ESP, origem: 'estoque_inicial', fase_atual: 'pronta', situacao: 'ativo', viveiro_id: VIV } }),
      op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: loteM, tipo: 'entrada', quantidade: 100, data: '2026-12-01', viveiro_id: VIV } }),
      op({ colecao: 'lote_sementes', registro_id: loteS, tipo: 'criar', dados: { codigo: 'LS-2026-777', especie_id: ESP, origem: 'estoque_inicial', situacao: 'armazenado', viveiro_id: VIV } }),
      op({ colecao: 'movimento_sementes', tipo: 'criar', dados: { lote_sementes_id: loteS, tipo: 'entrada', quantidade_g: 500, data: '2026-12-01', viveiro_id: VIV } }),
    ]);
    expect(r.dados.resultados.every((x: { status: string }) => x.status === 'aplicada'), JSON.stringify(r.dados)).toBe(true);
  }, 30_000);
  afterAll(() => s?.parar());

  it('perda de mudas: a primeira entra, a segunda (que passaria do saldo) é recusada com o motivo', async () => {
    const perda = (q: number) => op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: loteM, tipo: 'perda', quantidade: q, data: '2026-12-02', viveiro_id: VIV } });
    const a = await enviar(viv.token, 'aparelhoAAAA001', [perda(70)]);
    expect(a.dados.resultados[0].status).toBe('aplicada');
    const b = await enviar(viv.token, 'aparelhoBBBB001', [perda(60)]);
    expect(b.dados.resultados[0]).toMatchObject({ status: 'rejeitada', motivo: expect.stringMatching(/A perda de 60 mudas no lote LM-2026-777-A não foi registrada: o lote tem 30 mudas/) });
    // dentro do saldo continua valendo
    expect((await enviar(viv.token, 'aparelhoBBBB001', [perda(30)])).dados.resultados[0].status).toBe('aplicada');
  });

  it('registro de um lote que o servidor recusou também é recusado (não fica órfão)', async () => {
    const lote = gerarId();
    const r = await enviar(viv.token, 'aparelhoAAAA001', [
      // lote de mudas de semeadura sem o lote de sementes: o servidor recusa
      op({ colecao: 'lote_mudas', registro_id: lote, tipo: 'criar', dados: { codigo: 'LM-2026-778-A', especie_id: ESP, fase_atual: 'semeadura', situacao: 'ativo', viveiro_id: VIV } }),
      op({ colecao: 'movimento_estoque_mudas', tipo: 'criar', dados: { lote_mudas_id: lote, tipo: 'entrada', quantidade: 50, data: '2026-12-02', viveiro_id: VIV } }),
    ]);
    expect(r.dados.resultados.map((x: { status: string }) => x.status)).toEqual(['rejeitada', 'rejeitada']);
    expect(r.dados.resultados[1].motivo).toMatch(/lote de mudas de origem não está no servidor/);
  });

  it('descarte de sementes acima do saldo é recusado; a entrada e o descarte dentro do saldo valem', async () => {
    const descarte = (g: number) => op({ colecao: 'movimento_sementes', tipo: 'criar', dados: { lote_sementes_id: loteS, tipo: 'descarte', quantidade_g: g, data: '2026-12-02', viveiro_id: VIV } });
    expect((await enviar(viv.token, 'aparelhoAAAA001', [descarte(400)])).dados.resultados[0].status).toBe('aplicada');
    const b = await enviar(viv.token, 'aparelhoBBBB001', [descarte(300)]);
    expect(b.dados.resultados[0]).toMatchObject({ status: 'rejeitada', motivo: expect.stringMatching(/descarte no lote LS-2026-777 não foi registrado: Só há 100 g/) });
  });
});

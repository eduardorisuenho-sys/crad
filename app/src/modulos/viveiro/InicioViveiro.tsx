/** Módulo 3: lotes de mudas (prontas para doação ou em formação), com saldo e germinação. */
import { BotaoTransferencias } from '../transferencias/BotaoTransferencias';
import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { alertasLoteMudas, atrasado, dataPrevistaPronta, parametro, taxaGerminacao, contar } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { escolherFoto, FotoDaLista, PARTES_MUDAS, useFotosDe } from '../../componentes/FotoDaLista';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { nomesEspecies } from '../coleta/dados';
import { lotesDeMudas, RECIPIENTES } from './dados';
import { mostrarNumero } from '../../plataforma/numero';
import { TotalDaLista } from '../../componentes/TotalDaLista';

export function InicioViveiro() {
  const { repo, db, viveiroId, pode } = useApp();
  const parametrosViveiro = useLiveQuery(() => db.colecao('parametro').toArray(), [db]);
  // '' = todas; 'pronta' = prontas; 'formacao' = ainda crescendo; 'semeadas' = semeadas, esperando germinar
  const [fase, setFase] = useState<'' | 'pronta' | 'formacao' | 'semeadas'>('');
  const lotes = useLiveQuery(() => lotesDeMudas(repo), [repo, viveiroId]) ?? [];
  const nomes = useLiveQuery(() => nomesEspecies(db), [db]);
  const especies = useLiveQuery(async () => new Map((await db.colecao('especie').toArray()).map((e) => [e.id, e])), [db]);
  // lote zerado (todas as mudas já saíram) some do viveiro; fica só no histórico e nos relatórios.
  // O lote recém-semeado (ainda sem muda contada) aparece, como "semeado, esperando germinar".
  const ativos = lotes.filter((l) => l.lote.situacao !== 'encerrado' && (l.saldo > 0 || l.recusado || l.aguardando));
  const semeadas = ativos.filter((l) => l.aguardando && l.saldo <= 0);
  const dataBR = (d: unknown) => String(d ?? '').slice(0, 10).split('-').reverse().join('/');
  const hoje = new Date().toISOString();

  const pronta = (l: { lote: Record<string, unknown> }) => l.lote.fase_atual === 'pronta';
  const totalProntas = ativos.filter(pronta).reduce((s, l) => s + l.saldo, 0);
  const totalFormacao = ativos.filter((l) => !pronta(l)).reduce((s, l) => s + l.saldo, 0);
  const prontasPorEspecie = useMemo(() => {
    const m = new Map<string, number>();
    for (const l of ativos) if (l.lote.fase_atual === 'pronta') m.set(String(l.lote.especie_id), (m.get(String(l.lote.especie_id)) ?? 0) + l.saldo);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [ativos]);
  const lista = ativos.filter((l) => (fase === 'semeadas' ? semeadas.includes(l) : !fase || (!semeadas.includes(l) && (fase === 'pronta') === pronta(l))));
  // foto das mudas no começo de cada lote: a do próprio lote ou, sem ela, a de outro lote da
  // mesma espécie (como no catálogo)
  const fotos = useFotosDe(ativos.map((l) => l.lote.id));
  const lotesDaEspecie = (especie: unknown) => ativos.filter((l) => l.lote.especie_id === especie).map((l) => l.lote.id);

  // limites dos alertas (Ajustes do gestor)
  const limites = { germinacaoMinimaPct: parametro<number>(parametrosViveiro ?? [], 'germinacao_minima_pct', viveiroId ?? undefined), perdasAlertaPct: parametro<number>(parametrosViveiro ?? [], 'perdas_alerta_pct', viveiroId ?? undefined) };
  return (
    <Tela titulo="Viveiro">
      {/* a ação do dia a dia primeiro (verde); as de vez em quando depois; o manual por último */}
      <div className="lista-grande">
        {pode('producao') && (
          <Link to="/viveiro/semeadura" className="botao-grande verde">
            <Icone nome="muda" tamanho={36} />
            <span>Nova semeadura</span>
          </Link>
        )}
        {pode('estoque_inicial') && (
          <Link to="/viveiro/estoque-inicial" className="botao-grande">
            <Icone nome="mais" tamanho={36} />
            <span>
              Registrar mudas<small className="dica-botao">Mudas que já estão no viveiro</small>
            </span>
          </Link>
        )}
        {pode('inventario') && (
          <Link to="/viveiro/inventario" className="botao-grande">
            <Icone nome="catalogo" tamanho={36} />
            <span>Inventário</span>
          </Link>
        )}
        {pode('producao') && <BotaoTransferencias tipo="mudas" />}
        <Link to="/manuais" className="botao-grande" data-testid="manual-viveirista">
          <Icone nome="catalogo" tamanho={36} />
          <span>
            Manual do viveirista<small className="dica-botao">Germinação de sementes e produção de mudas</small>
          </span>
        </Link>
      </div>
      <div className="filtros" role="group" aria-label="Situação">
        <button className={`chip ${!fase ? 'ativo' : ''}`} onClick={() => setFase('')}>
          Todas
        </button>
        <button className={`chip ${fase === 'pronta' ? 'ativo' : ''}`} onClick={() => setFase('pronta')}>
          Prontas para ir ao campo ({totalProntas})
        </button>
        {totalFormacao > 0 && (
          <button className={`chip ${fase === 'formacao' ? 'ativo' : ''}`} onClick={() => setFase('formacao')}>
            Em formação ({totalFormacao})
          </button>
        )}
        {semeadas.length > 0 && (
          <button className={`chip ${fase === 'semeadas' ? 'ativo' : ''}`} onClick={() => setFase('semeadas')} data-testid="filtro-semeadas">
            Semeadas, esperando germinar ({semeadas.length})
          </button>
        )}
      </div>
      <ul className="lista">
        {lista.map(({ lote, saldo, germinadas, recusado, aguardando, entradas, perdas }) => {
          const previsao = dataPrevistaPronta(lote.data_semeadura as string, especies?.get(String(lote.especie_id))?.meses_ate_pronta as number);
          const taxa = taxaGerminacao(lote.sementes_semeadas as number, germinadas);
          return (
            <li key={lote.id}>
              <Link to={`/viveiro/lotes/${lote.id}`} className="item-lista">
                <FotoDaLista foto={escolherFoto(fotos, [lote.id, ...lotesDaEspecie(lote.especie_id)], PARTES_MUDAS)} icone="muda" alt={`Mudas do lote ${String(lote.codigo)}`} />
                <div>
                  <strong>
                    {String(lote.codigo)} · {nomes?.get(String(lote.especie_id)) ?? ''}
                  </strong>
                  <small>
                    {aguardando && saldo <= 0 ? (
                      <>
                        Semeado em {dataBR(lote.data_semeadura)}
                        {Number(lote.sementes_semeadas ?? 0) > 0 ? ` · ${mostrarNumero(Number(lote.sementes_semeadas))} sementes` : ''}
                        {lote.recipiente ? ` · ${RECIPIENTES.find((r) => r.valor === lote.recipiente)?.rotulo ?? String(lote.recipiente)}` : ''} · esperando germinar
                      </>
                    ) : (
                      <>
                    {lote.fase_atual === 'pronta' ? 'Pronta para ir ao campo' : lote.pronta_em ? `Pronta para ir ao campo em ${String(lote.pronta_em).slice(0, 10).split('-').reverse().join('/')}` : 'Em formação'} · {saldo} mudas{taxa !== null ? ` · germinação ${mostrarNumero(taxa)}%` : ''}
                      </>
                    )}
                  </small>
                </div>
                {atrasado(previsao, lote.fase_atual as string, hoje) && <span className="selo">atrasado</span>}
                {alertasLoteMudas({ taxa, perdas, entradas }, limites).map((a) => (
                  <span key={a} className="selo alerta" data-testid="alerta-lote">
                    {a}
                  </span>
                ))}
                {recusado ? (
                  <span className="selo selo-recusado" data-testid="recusado">recusado pelo servidor: veja Avisos</span>
                ) : (
                  lote.versao === 0 && <span className="selo">não enviado</span>
                )}
              </Link>
            </li>
          );
        })}
        {!lista.length && <li className="vazio">Nenhum lote de mudas aqui.</li>}
      </ul>
      <TotalDaLista
        partes={[
          contar(lista.length, 'lote'),
          contar(lista.reduce((s, l) => s + Math.max(0, l.saldo), 0), 'muda'),
          contar(lista.filter((l) => l.aguardando && l.saldo <= 0).reduce((s, l) => s + Number(l.lote.sementes_semeadas ?? 0), 0), 'semente semeada', 'sementes semeadas'),
        ]}
      />
      {prontasPorEspecie.length > 0 && (
        <section className="cartao">
          <h2>Mudas prontas por espécie</h2>
          <ul className="historico">
            {prontasPorEspecie.map(([id, n]) => (
              <li key={id}>
                {nomes?.get(id) ?? id}: <b>{n}</b>
              </li>
            ))}
          </ul>
          <p className="total-prontas" data-testid="total-prontas">
            Total: <b>{prontasPorEspecie.reduce((s, [, n]) => s + n, 0).toLocaleString('pt-BR')}</b>
          </p>
        </section>
      )}
    </Tela>
  );
}

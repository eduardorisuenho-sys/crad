/**
 * Estoque de mudas e o que há para distribuir agora: por espécie, por viveiro
 * e por lote, junto com a procura (pedidos aguardando análise). Gráficos,
 * tabelas, planilha, PDF e o resumo atual no fim. Sem internet.
 */
import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { relatorioEstoque, pl } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { TotalDaLista } from '../../componentes/TotalDaLista';
import { useApp } from '../../contexto';
import { mostrarNumero } from '../../plataforma/numero';
import { baixar, carregarDadosEstoque } from './dados';
import { pdfEstoque, planilhaEstoque } from './exportarEstoque';
import { BarrasMulti } from './Graficos';

const dataBR = (d: string) => (d ? d.split('-').reverse().join('/') : '—');
const ORGAO = 'Secretaria do Meio Ambiente e Recursos Hídricos do Tocantins';

export function RelatorioEstoque() {
  const { db } = useApp();
  const dados = useLiveQuery(() => carregarDadosEstoque(db), [db]);
  const [viveiro, setViveiro] = useState('');
  const [busca, setBusca] = useState('');
  const [gerando, setGerando] = useState('');
  const [todosLotes, setTodosLotes] = useState(false);
  const r = useMemo(() => (dados ? relatorioEstoque(dados, { viveiro: viveiro || undefined, busca }) : null), [dados, viveiro, busca]);
  if (!dados || !r) return <Tela titulo="Estoque e disponibilidade"><p className="vazio">Calculando…</p></Tela>;

  const viveiros = dados.viveiros.filter((v) => !v.excluido && dados.lotesMudas.some((l) => l.viveiro_id === v.id));
  const recorte = [viveiro ? String(viveiros.find((v) => v.id === viveiro)?.nome ?? '') : 'Todos os viveiros', busca && `“${busca}”`].filter(Boolean).join(' · ');
  const t = r.totais;

  async function exportar(tipo: 'pdf' | 'xlsx') {
    setGerando(tipo);
    try {
      const nome = `crad-estoque-${r!.hoje}`;
      if (tipo === 'xlsx') baixar(planilhaEstoque(r!, recorte), `${nome}.xlsx`);
      else baixar(await pdfEstoque(r!, recorte, ORGAO), `${nome}.pdf`);
    } finally {
      setGerando('');
    }
  }

  const cartoes: [string, string, string, boolean?][] = [
    ['No catálogo (livres para pedir)', mostrarNumero(t.disponiveis), `${mostrarNumero(t.especies_disponiveis)} ${pl(t.especies_disponiveis, 'espécie')}`, true],
    ['Reservadas (pedidos aprovados)', mostrarNumero(t.reservadas), `${mostrarNumero(t.pedidos_aprovados)} ${pl(t.pedidos_aprovados, 'pedido aguardando', 'pedidos aguardando')} a retirada · fora do catálogo`],
    ['Mudas no viveiro', mostrarNumero(t.estoque), `${mostrarNumero(t.lotes)} ${pl(t.lotes, 'lote')}, ${mostrarNumero(t.especies)} ${pl(t.especies, 'espécie')}`],
    ['Prontas para ir ao campo', mostrarNumero(t.prontas), `${mostrarNumero(t.disponiveis)} no catálogo + ${mostrarNumero(t.reservadas)} reservadas`],
    ['Em formação', mostrarNumero(t.formacao), `${mostrarNumero(t.prontas_90_dias)} prontas em 90 dias`],
    ['Pedidas (aguardando análise)', mostrarNumero(t.pedidas_analise), `${mostrarNumero(t.pedidos_analise)} ${pl(t.pedidos_analise, 'pedido')}`],
    ['O catálogo atende', t.cobertura == null ? '—' : `${mostrarNumero(t.cobertura)}%`, t.falta ? `faltam ${mostrarNumero(t.falta)} em ${mostrarNumero(t.especies_em_falta)} ${pl(t.especies_em_falta, 'espécie')}` : 'dos pedidos em análise'],
  ];
  const lotes = todosLotes ? r.lotes : r.lotes.slice(0, 30);

  return (
    <Tela titulo="Estoque e disponibilidade">
      <p className="dica">Quantas mudas há no viveiro, quantas estão no catálogo (livres para pedir), quantas estão reservadas para pedidos aprovados (já fora do catálogo) e quantas estão em formação, comparado com os pedidos que aguardam análise. Situação em {dataBR(r.hoje)}.</p>

      <section className="cartao" data-testid="filtros-estoque">
        <h2>Filtros</h2>
        <div className="filtros-pedidos">
          <label className="busca-pedidos">
            Espécie
            <input type="search" aria-label="Buscar espécie" placeholder="Nome popular ou científico" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          {viveiros.length > 1 && (
            <label>
              Viveiro
              <select aria-label="Viveiro" value={viveiro} onChange={(e) => setViveiro(e.target.value)}>
                <option value="">Todos</option>
                {viveiros.map((v) => (
                  <option key={v.id} value={v.id}>
                    {String(v.nome)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <p className="dica" data-testid="recorte-estoque">
          {recorte}
        </p>
      </section>

      <ul className="indicadores" data-testid="totais-estoque">
        {cartoes.map(([rotulo, valor, detalhe, destaque]) => (
          <li key={rotulo} className={destaque ? 'destaque' : ''}>
            <small>{rotulo}</small>
            <strong>{valor}</strong>
            <span>{detalhe}</span>
          </li>
        ))}
      </ul>

      <section className="cartao graficos-pedidos" data-testid="graficos-estoque">
        <BarrasMulti
          titulo="Mudas no viveiro por espécie (as 15 com mais mudas no catálogo)"
          series={['No catálogo', 'Reservadas', 'Em formação']}
          empilhado
          itens={r.especies
            .filter((e) => e.estoque > 0)
            .slice(0, 15)
            .map((e) => ({ rotulo: e.especie, valores: [e.disponiveis, e.reservadas, e.formacao] }))}
        />
        <BarrasMulti
          titulo="Pedidas (aguardando análise) × no catálogo"
          series={['No catálogo', 'Pedidas']}
          itens={r.especies
            .filter((e) => e.pedidas_analise > 0)
            .sort((a, b) => b.pedidas_analise - a.pedidas_analise)
            .slice(0, 15)
            .map((e) => ({ rotulo: e.especie, valores: [e.disponiveis, e.pedidas_analise] }))}
        />
        {r.porViveiro.length > 1 && (
          <BarrasMulti titulo="Por viveiro" series={['No catálogo', 'Reservadas', 'Em formação']} empilhado itens={r.porViveiro.map((v) => ({ rotulo: v.viveiro, valores: [v.disponiveis, v.reservadas, v.formacao] }))} />
        )}
      </section>

      <section className="cartao">
        <h2>Por espécie ({mostrarNumero(r.especies.length)})</h2>
        <p className="dica so-celular">Arraste a tabela para o lado para ver todas as colunas.</p>
        <div className="rolagem">
          <table className="tabela tabela-pedidos" data-testid="tabela-estoque">
            <thead>
              <tr>
                <th className="texto">Espécie</th>
                <th>Lotes</th>
                <th>No viveiro</th>
                <th>Prontas</th>
                <th>Reservadas</th>
                <th>No catálogo</th>
                <th>Em formação</th>
                <th>Próxima pronta</th>
                <th>Pedidas (análise)</th>
                <th>Sobra / falta</th>
              </tr>
            </thead>
            <tbody>
              {r.especies.map((e) => (
                <tr key={e.especie_id}>
                  <td className="texto">
                    {e.especie}
                    {e.cientifico && e.cientifico !== e.especie && (
                      <small className="dica">
                        {' '}
                        <i>{e.cientifico}</i>
                      </small>
                    )}
                  </td>
                  <td>{mostrarNumero(e.lotes)}</td>
                  <td>{mostrarNumero(e.estoque)}</td>
                  <td>{mostrarNumero(e.prontas)}</td>
                  <td>{mostrarNumero(e.reservadas)}</td>
                  <td>
                    <strong>{mostrarNumero(e.disponiveis)}</strong>
                  </td>
                  <td>{mostrarNumero(e.formacao)}</td>
                  <td>{dataBR(e.proxima)}</td>
                  <td>{mostrarNumero(e.pedidas_analise)}</td>
                  <td className={e.saldo_apos_pedidos < 0 ? 'estoque-falta' : ''}>{e.saldo_apos_pedidos < 0 ? `faltam ${mostrarNumero(-e.saldo_apos_pedidos)}` : mostrarNumero(e.saldo_apos_pedidos)}</td>
                </tr>
              ))}
              {!r.especies.length && (
                <tr>
                  <td colSpan={10} className="texto">
                    Nenhuma muda com estes filtros.
                  </td>
                </tr>
              )}
            </tbody>
            {r.especies.length > 0 && (
              <tfoot>
                <tr>
                  <th>Total</th>
                  <td>{mostrarNumero(t.lotes)}</td>
                  <td>{mostrarNumero(t.estoque)}</td>
                  <td>{mostrarNumero(t.prontas)}</td>
                  <td>{mostrarNumero(t.reservadas)}</td>
                  <td>{mostrarNumero(t.disponiveis)}</td>
                  <td>{mostrarNumero(t.formacao)}</td>
                  <td />
                  <td>{mostrarNumero(t.pedidas_analise)}</td>
                  <td className={t.falta ? 'estoque-falta' : ''}>{t.falta ? `faltam ${mostrarNumero(t.falta)}` : ''}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      {r.porViveiro.length > 1 && (
        <section className="cartao">
          <h2>Por viveiro</h2>
          <div className="rolagem">
            <table className="tabela" data-testid="tabela-estoque-viveiros">
              <thead>
                <tr>
                  <th>Viveiro</th>
                  <th>No viveiro</th>
                  <th>Prontas</th>
                  <th>Reservadas</th>
                  <th>No catálogo</th>
                  <th>Em formação</th>
                  <th>Pedidas (análise)</th>
                </tr>
              </thead>
              <tbody>
                {r.porViveiro.map((v) => (
                  <tr key={v.viveiro_id}>
                    <td>{v.viveiro}</td>
                    <td>{mostrarNumero(v.estoque)}</td>
                    <td>{mostrarNumero(v.prontas)}</td>
                    <td>{mostrarNumero(v.reservadas)}</td>
                    <td>{mostrarNumero(v.disponiveis)}</td>
                    <td>{mostrarNumero(v.formacao)}</td>
                    <td>{mostrarNumero(v.pedidas_analise)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th>Total</th>
                  {(['estoque', 'prontas', 'reservadas', 'disponiveis', 'formacao', 'pedidas_analise'] as const).map((k) => (
                    <td key={k}>{mostrarNumero(r.porViveiro.reduce((s, v) => s + v[k], 0))}</td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}

      {r.proximos.length > 0 && (
        <section className="cartao">
          <h2>Próximos lotes a ficar prontos</h2>
          <ul className="lista" data-testid="proximos-prontos">
            {r.proximos.slice(0, 10).map((l) => (
              <li key={l.id}>
                <Link to={`/viveiro/lotes/${l.id}`} className="item-lista">
                  <Icone nome="muda" />
                  <div>
                    <strong>
                      {dataBR(l.pronta_em)} · {l.especie} · {mostrarNumero(l.saldo)} mudas
                    </strong>
                    <small>
                      {l.codigo} · {l.viveiro} · {l.data_marcada ? 'data marcada: entra sozinho' : 'previsão pelo tempo da espécie'}
                    </small>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <TotalDaLista
            testid="total-proximos"
            partes={[`${mostrarNumero(r.proximos.length)} ${pl(r.proximos.length, 'lote')}`, `${mostrarNumero(r.proximos.reduce((s, l) => s + l.saldo, 0))} mudas`]}
          />
          {r.proximos.length > 10 && <p className="dica">A lista mostra os 10 primeiros; o total conta todos.</p>}
        </section>
      )}

      <section className="cartao">
        <h2>Lotes com mudas ({mostrarNumero(r.lotes.length)})</h2>
        <div className="rolagem">
          <table className="tabela tabela-pedidos" data-testid="tabela-lotes">
            <thead>
              <tr>
                <th className="texto">Lote</th>
                <th className="texto">Espécie</th>
                <th className="texto">Viveiro</th>
                <th className="texto">Fase</th>
                <th>Mudas</th>
                <th>Reservadas</th>
                <th>No catálogo</th>
                <th>Fica pronto</th>
              </tr>
            </thead>
            <tbody>
              {lotes.map((l) => (
                <tr key={l.id}>
                  <td className="texto">
                    <Link to={`/viveiro/lotes/${l.id}`}>{l.codigo}</Link>
                  </td>
                  <td className="texto">{l.especie}</td>
                  <td className="texto">{l.viveiro}</td>
                  <td className="texto">{l.fase}</td>
                  <td>{mostrarNumero(l.saldo)}</td>
                  <td>{mostrarNumero(l.reservadas)}</td>
                  <td>{mostrarNumero(l.disponiveis)}</td>
                  <td>{dataBR(l.pronta_em)}</td>
                </tr>
              ))}
            </tbody>
            {r.lotes.length > 0 && (
              <tfoot>
                <tr>
                  <th className="texto" colSpan={4}>
                    Total ({mostrarNumero(r.lotes.length)} {pl(r.lotes.length, 'lote')})
                  </th>
                  <td>{mostrarNumero(r.lotes.reduce((s, l) => s + l.saldo, 0))}</td>
                  <td>{mostrarNumero(r.lotes.reduce((s, l) => s + l.reservadas, 0))}</td>
                  <td>{mostrarNumero(r.lotes.reduce((s, l) => s + l.disponiveis, 0))}</td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        {r.lotes.length > 30 && (
          <button className="botao-secundario" onClick={() => setTodosLotes(!todosLotes)}>
            {todosLotes ? 'Mostrar menos' : `Mostrar todos (${mostrarNumero(r.lotes.length)})`}
          </button>
        )}
      </section>

      <section className="cartao">
        <h2>Baixar este relatório</h2>
        <p className="dica">PDF com gráficos e tabelas, para imprimir ou mandar; planilha com uma aba por tabela (por espécie, por viveiro, lotes e próximos a ficar prontos).</p>
        <div className="acoes">
          <button className="botao-secundario" onClick={() => void exportar('pdf')} disabled={!!gerando}>
            <Icone nome="baixar" /> {gerando === 'pdf' ? 'Gerando…' : 'PDF'}
          </button>
          <button className="botao-secundario" onClick={() => void exportar('xlsx')} disabled={!!gerando}>
            <Icone nome="baixar" /> {gerando === 'xlsx' ? 'Gerando…' : 'Planilha'}
          </button>
        </div>
      </section>

      <section className="cartao" data-testid="resumo-estoque">
        <h2>Resumo atual</h2>
        <p className="dica">{recorte}</p>
        <ul className="resumo-rapido">
          {r.resumo.map((frase) => (
            <li key={frase}>{frase}</li>
          ))}
        </ul>
      </section>
    </Tela>
  );
}

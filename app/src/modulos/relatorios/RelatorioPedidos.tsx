/**
 * Relatório detalhado dos pedidos de mudas: quem pediu, quantas, quais
 * espécies, quando, para onde e o que aconteceu. Filtros, gráficos, tabelas,
 * planilha e PDF, e o resumo rápido no fim. Funciona sem internet (dados do
 * aparelho). Sem CPF, CNPJ, telefone nem e-mail.
 */
import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { relatorioPedidos, ROTULO_GRUPO, type FiltroPedidos, type GrupoSituacao, type RelatorioPedidos as Relatorio, pl } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { mostrarNumero } from '../../plataforma/numero';
import { IconeAgua } from '../doacao/BotaoPlantandoAgua';
import { baixar, carregarDadosPedidos } from './dados';
import { pdfPedidos, planilhaPedidos } from './exportarPedidos';
import { Barras, Colunas } from './Graficos';

type Periodo = 'ano' | 'anterior' | '12meses' | 'tudo' | 'datas';
const ROTULO_PERIODO: Record<Periodo, string> = { ano: 'Este ano', anterior: 'Ano passado', '12meses': 'Últimos 12 meses', tudo: 'Tudo', datas: 'Escolher datas' };
const hoje = () => new Date().toLocaleDateString('sv-SE');
const dataBR = (d: string) => (d ? d.split('-').reverse().join('/') : '—');
const POR_PAGINA = 50;

function datasDo(p: Periodo, de: string, ate: string): { inicio?: string; fim?: string } {
  const ano = new Date().getFullYear();
  if (p === 'ano') return { inicio: `${ano}-01-01`, fim: `${ano}-12-31` };
  if (p === 'anterior') return { inicio: `${ano - 1}-01-01`, fim: `${ano - 1}-12-31` };
  if (p === '12meses') {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return { inicio: d.toLocaleDateString('sv-SE'), fim: hoje() };
  }
  if (p === 'datas') return { inicio: de || undefined, fim: ate || undefined };
  return {};
}

const ROTULO_PLANTIO: Record<string, string> = { comprovado: 'com fotos', 'sem fotos': 'sem fotos', pendente: 'falta registrar', '—': '—' };

export function RelatorioPedidos() {
  const { db } = useApp();
  const dados = useLiveQuery(() => carregarDadosPedidos(db), [db]);
  const [periodo, setPeriodo] = useState<Periodo>('ano');
  const [de, setDe] = useState('');
  const [ate, setAte] = useState('');
  const [f, setF] = useState<Omit<FiltroPedidos, 'inicio' | 'fim'>>({});
  const [pagina, setPagina] = useState(1);
  const [gerando, setGerando] = useState('');
  const [maisFiltros, setMaisFiltros] = useState(false);

  const filtro: FiltroPedidos = { ...datasDo(periodo, de, ate), ...f };
  const r = useMemo(() => (dados ? relatorioPedidos(dados, filtro) : null), [dados, periodo, de, ate, f]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!dados || !r) return <Tela titulo="Pedidos de mudas"><p className="vazio">Calculando…</p></Tela>;

  const mudar = (k: keyof typeof f, v: string | undefined) => {
    setPagina(1);
    setF({ ...f, [k]: v || undefined });
  };
  const quantosFiltros = (['viveiro', 'situacao', 'especie', 'municipio', 'finalidade', 'canal'] as const).filter((k) => f[k]).length;
  const algumFiltro = periodo !== 'tudo' || Object.values(f).some(Boolean);
  const recorte = [
    periodo === 'datas' ? `${dataBR(de)} a ${dataBR(ate)}` : ROTULO_PERIODO[periodo],
    f.viveiro && r.opcoes.viveiros.find(([id]) => id === f.viveiro)?.[1],
    f.situacao && ROTULO_GRUPO[f.situacao],
    f.especie && r.opcoes.especies.find(([id]) => id === f.especie)?.[1],
    f.municipio,
    f.finalidade,
    f.canal && (f.canal === 'balcao' ? 'Balcão' : 'App'),
    f.programaId && 'Plantando Água',
    f.busca && `“${f.busca}”`,
  ]
    .filter(Boolean)
    .join(' · ');

  async function exportar(tipo: 'pdf' | 'xlsx') {
    setGerando(tipo);
    try {
      const nome = `crad-pedidos-${hoje()}`;
      if (tipo === 'xlsx') baixar(planilhaPedidos(r!, recorte), `${nome}.xlsx`);
      else baixar(await pdfPedidos(r!, recorte), `${nome}.pdf`);
    } finally {
      setGerando('');
    }
  }

  const t = r.totais;
  const cartoes: [string, string, string?][] = [
    ['Pedidos', mostrarNumero(t.pedidos), `${mostrarNumero(t.solicitantes)} ${pl(t.solicitantes, 'solicitante')}`],
    ['Mudas pedidas', mostrarNumero(t.pedidas), `${mostrarNumero(t.aprovadas)} aprovadas`],
    ['Mudas entregues', mostrarNumero(t.entregues), t.atendimento == null ? '' : `${mostrarNumero(t.atendimento)}% do pedido`],
    ['Espécies', mostrarNumero(t.especies), `${mostrarNumero(t.municipios)} ${pl(t.municipios, 'município')}`],
    ['Plantio comprovado', `${mostrarNumero(r.plantio.comprovados)} de ${mostrarNumero(r.plantio.retirados)}`, 'pedidos retirados, com fotos'],
    ['Área para plantio', `${mostrarNumero(t.area_ha)} ha`, 'informada nos pedidos'],
  ];
  const top = <T,>(xs: T[], n = 10) => xs.slice(0, n);
  const visiveis = r.linhas.slice(0, pagina * POR_PAGINA);

  return (
    <Tela titulo="Pedidos de mudas">
      <p className="dica">Quem pediu, quantas mudas, quais espécies, quando e o que aconteceu com cada pedido. Os dados são os do aparelho (já sincronizados). CPF, telefone e e-mail não aparecem.</p>

      {/* ---- filtros */}
      <section className="cartao" data-testid="filtros-pedidos">
        <h2>Filtros</h2>
        <div className="filtros" role="group" aria-label="Período">
          {(Object.keys(ROTULO_PERIODO) as Periodo[]).map((p) => (
            <button key={p} className={`chip ${periodo === p ? 'ativo' : ''}`} aria-pressed={periodo === p} onClick={() => (setPagina(1), setPeriodo(p))}>
              {ROTULO_PERIODO[p]}
            </button>
          ))}
        </div>
        {periodo === 'datas' && (
          <div className="filtros-pedidos">
            <label>
              De
              <input type="date" aria-label="De" value={de} onChange={(e) => setDe(e.target.value)} />
            </label>
            <label>
              Até
              <input type="date" aria-label="Até" value={ate} onChange={(e) => setAte(e.target.value)} />
            </label>
          </div>
        )}
        <div className="filtros-pedidos">
          <label className="busca-pedidos">
            Buscar
            <input type="search" aria-label="Buscar" placeholder="Nome, instituição ou código" value={f.busca ?? ''} onChange={(e) => mudar('busca', e.target.value)} />
          </label>
        </div>
        <details className="mais-filtros" open={maisFiltros} onToggle={(e) => setMaisFiltros(e.currentTarget.open)}>
          <summary>Mais filtros{quantosFiltros ? ` (${quantosFiltros} em uso)` : ''}</summary>
          <div className="filtros-pedidos">
          {r.opcoes.viveiros.length > 1 && (
            <label>
              Viveiro
              <select aria-label="Viveiro" value={f.viveiro ?? ''} onChange={(e) => mudar('viveiro', e.target.value)}>
                <option value="">Todos</option>
                {r.opcoes.viveiros.map(([id, nome]) => (
                  <option key={id} value={id}>
                    {nome}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Situação
            <select aria-label="Situação" value={f.situacao ?? ''} onChange={(e) => mudar('situacao', e.target.value as GrupoSituacao)}>
              <option value="">Todas</option>
              {Object.entries(ROTULO_GRUPO).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Espécie
            <select aria-label="Espécie" value={f.especie ?? ''} onChange={(e) => mudar('especie', e.target.value)}>
              <option value="">Todas</option>
              {r.opcoes.especies.map(([id, nome]) => (
                <option key={id} value={id}>
                  {nome}
                </option>
              ))}
            </select>
          </label>
          <label>
            Município
            <select aria-label="Município" value={f.municipio ?? ''} onChange={(e) => mudar('municipio', e.target.value)}>
              <option value="">Todos</option>
              {r.opcoes.municipios.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label>
            Finalidade
            <select aria-label="Finalidade" value={f.finalidade ?? ''} onChange={(e) => mudar('finalidade', e.target.value)}>
              <option value="">Todas</option>
              {r.opcoes.finalidades.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label>
            Onde pediu
            <select aria-label="Onde pediu" value={f.canal ?? ''} onChange={(e) => mudar('canal', e.target.value)}>
              <option value="">App e balcão</option>
              <option value="online">Pelo app</option>
              <option value="balcao">No balcão</option>
            </select>
          </label>
          </div>
        </details>
        <button className={`botao-programa ${f.programaId ? 'ativo' : ''}`} aria-pressed={!!f.programaId} onClick={() => mudar('programaId', f.programaId ? undefined : 'plantandoagua01')}>
          <IconeAgua tamanho={28} />
          <span>
            <strong>Só Plantando Água</strong>
            <small>{f.programaId ? 'Mostrando só os pedidos do programa' : 'Toque para ver só o programa'}</small>
          </span>
        </button>
        {algumFiltro && (
          <button
            className="botao-secundario"
            onClick={() => {
              setF({});
              setPeriodo('tudo');
              setPagina(1);
            }}
          >
            Limpar os filtros
          </button>
        )}
        <p className="dica" data-testid="recorte-pedidos">
          {recorte}
        </p>
      </section>

      {/* ---- números */}
      <ul className="indicadores" data-testid="totais-pedidos">
        {cartoes.map(([rotulo, valor, detalhe]) => (
          <li key={rotulo}>
            <small>{rotulo}</small>
            <strong>{valor}</strong>
            {detalhe && <span>{detalhe}</span>}
          </li>
        ))}
      </ul>

      {/* ---- gráficos */}
      <section className="cartao graficos-pedidos" data-testid="graficos-pedidos">
        <Colunas titulo="Mudas por mês do pedido" series={['Pedidas', 'Entregues']} itens={r.porMes.map((m) => ({ rotulo: m.rotulo, valores: [m.pedidas, m.entregues] }))} />
        <Barras titulo="Situação dos pedidos (pedidos)" itens={r.porSituacao.map((s) => ({ rotulo: s.rotulo, valor: s.pedidos }))} />
        <Barras titulo="Mudas entregues por espécie (as 10 mais)" itens={top(r.porEspecie.filter((e) => e.entregues > 0)).map((e) => ({ rotulo: e.rotulo, valor: e.entregues }))} />
        <Barras titulo="Mudas pedidas por espécie (as 10 mais)" itens={top([...r.porEspecie].sort((a, b) => b.pedidas - a.pedidas)).map((e) => ({ rotulo: e.rotulo, valor: e.pedidas }))} />
        <Barras titulo="Mudas entregues por município (os 10 mais)" itens={top(r.porMunicipio.filter((m) => m.entregues > 0)).map((m) => ({ rotulo: m.rotulo, valor: m.entregues }))} />
        <Barras titulo="Pedidos por finalidade" itens={r.porFinalidade.map((m) => ({ rotulo: m.rotulo, valor: m.pedidos }))} />
        {r.porViveiro.length > 1 && <Barras titulo="Mudas entregues por viveiro" itens={r.porViveiro.map((m) => ({ rotulo: m.rotulo, valor: m.entregues }))} />}
        <Barras
          titulo="Plantio dos pedidos retirados"
          itens={[
            { rotulo: 'Comprovado com fotos', valor: r.plantio.comprovados },
            { rotulo: 'Registrado sem fotos', valor: r.plantio.sem_fotos },
            { rotulo: 'Falta registrar', valor: r.plantio.pendentes },
            { rotulo: 'Plantando Água (não precisa)', valor: r.plantio.programa },
          ].filter((i) => i.valor)}
        />
      </section>

      {/* ---- tabelas */}
      <section className="cartao">
        <h2>Pedidos ({mostrarNumero(r.linhas.length)})</h2>
        <p className="dica so-celular">Arraste a tabela para o lado para ver todas as colunas.</p>
        <div className="rolagem">
          <table className="tabela tabela-pedidos" data-testid="tabela-pedidos">
            <thead>
              <tr>
                <th className="texto">Pedido</th>
                <th className="texto">Data</th>
                <th className="texto">Quem pediu</th>
                <th className="texto">Instituição</th>
                <th className="texto">Município</th>
                <th className="texto">Espécies (pedidas)</th>
                <th>Pedidas</th>
                <th>Aprovadas</th>
                <th>Entregues</th>
                <th className="texto">Situação</th>
                <th className="texto">Retirada</th>
                <th className="texto">Plantio</th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((l) => (
                <tr key={l.id}>
                  <td className="texto">
                    <Link to={`/doacao/${l.id}`}>{l.codigo}</Link>
                    {l.programa && <span className="so-leitor"> (Plantando Água)</span>}
                    {l.programa && <IconeAgua tamanho={14} />}
                  </td>
                  <td className="texto">{dataBR(l.data)}</td>
                  <td className="texto">{l.solicitante}</td>
                  <td className="texto">{l.instituicao}</td>
                  <td className="texto">{l.municipio}</td>
                  <td className="especies">{l.especies}</td>
                  <td>{mostrarNumero(l.pedidas)}</td>
                  <td>{mostrarNumero(l.aprovadas)}</td>
                  <td>{mostrarNumero(l.entregues)}</td>
                  <td className="texto">{ROTULO_GRUPO[l.situacao]}</td>
                  <td className="texto">{dataBR(l.retirada)}</td>
                  <td className="texto">
                    {ROTULO_PLANTIO[l.plantio]}
                    {l.sobrevivencia != null ? ` · ${mostrarNumero(l.sobrevivencia)}% vivas` : ''}
                  </td>
                </tr>
              ))}
              {!r.linhas.length && (
                <tr>
                  <td colSpan={12} className="texto">
                    Nenhum pedido com estes filtros.
                  </td>
                </tr>
              )}
            </tbody>
            {r.linhas.length > 0 && (
              <tfoot>
                <tr>
                  <th colSpan={6}>Total</th>
                  <td>{mostrarNumero(t.pedidas)}</td>
                  <td>{mostrarNumero(t.aprovadas)}</td>
                  <td>{mostrarNumero(t.entregues)}</td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        {visiveis.length < r.linhas.length && (
          <button className="botao-secundario" onClick={() => setPagina(pagina + 1)}>
            Mostrar mais {mostrarNumero(Math.min(POR_PAGINA, r.linhas.length - visiveis.length))} pedidos
          </button>
        )}
      </section>

      <TabelaGrupo titulo="Por espécie" testId="tabela-especies" primeira="Espécie" linhas={r.porEspecie} comAprovadas totalPedidos={r.totais.pedidos} />
      <TabelaGrupo titulo="Por quem pediu" testId="tabela-solicitantes" primeira="Quem pediu" linhas={r.porSolicitante} totalPedidos={r.totais.pedidos} />
      <TabelaGrupo titulo="Por município" testId="tabela-municipios" primeira="Município" linhas={r.porMunicipio} totalPedidos={r.totais.pedidos} />

      {/* ---- baixar */}
      <section className="cartao">
        <h2>Baixar este relatório</h2>
        <p className="dica">Com os filtros escolhidos. A planilha traz uma aba para cada tabela e uma linha por espécie de cada pedido.</p>
        <div className="acoes">
          <button className="botao-secundario" onClick={() => void exportar('xlsx')} disabled={!!gerando}>
            <Icone nome="baixar" /> {gerando === 'xlsx' ? 'Gerando…' : 'Planilha'}
          </button>
          <button className="botao-secundario" onClick={() => void exportar('pdf')} disabled={!!gerando}>
            <Icone nome="baixar" /> {gerando === 'pdf' ? 'Gerando…' : 'PDF'}
          </button>
        </div>
      </section>

      {/* ---- resumo rápido (no fim) */}
      <section className="cartao" data-testid="resumo-pedidos">
        <h2>Resumo rápido</h2>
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

function TabelaGrupo({ titulo, primeira, linhas, testId, comAprovadas = false, totalPedidos }: { titulo: string; primeira: string; linhas: Relatorio['porEspecie'] | Relatorio['porMunicipio']; testId: string; comAprovadas?: boolean; totalPedidos?: number }) {
  const [todas, setTodas] = useState(false);
  // Soma de todas as linhas (não só as visíveis).
  const soma = { pedidas: 0, aprovadas: 0, entregues: 0 };
  for (const g of linhas) {
    soma.pedidas += g.pedidas;
    soma.aprovadas += (g as { aprovadas?: number }).aprovadas ?? 0;
    soma.entregues += g.entregues;
  }
  const mostrar = todas ? linhas : linhas.slice(0, 15);
  if (!linhas.length) return null;
  return (
    <section className="cartao">
      <h2>{titulo}</h2>
      <div className="rolagem">
        <table className="tabela" data-testid={testId}>
          <thead>
            <tr>
              <th>{primeira}</th>
              <th>Pedidos</th>
              <th>Pedidas</th>
              {comAprovadas && <th>Aprovadas</th>}
              <th>Entregues</th>
              <th>% entregue</th>
            </tr>
          </thead>
          <tbody>
            {mostrar.map((g) => (
              <tr key={g.chave}>
                <td>{g.rotulo}</td>
                <td>{mostrarNumero(g.pedidos)}</td>
                <td>{mostrarNumero(g.pedidas)}</td>
                {comAprovadas && <td>{mostrarNumero((g as { aprovadas?: number }).aprovadas ?? 0)}</td>}
                <td>{mostrarNumero(g.entregues)}</td>
                <td>{g.pedidas ? `${mostrarNumero(Math.round((g.entregues / g.pedidas) * 1000) / 10)}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th>Total</th>
              <td>{totalPedidos == null ? '' : mostrarNumero(totalPedidos)}</td>
              <td>{mostrarNumero(soma.pedidas)}</td>
              {comAprovadas && <td>{mostrarNumero(soma.aprovadas)}</td>}
              <td>{mostrarNumero(soma.entregues)}</td>
              <td>{soma.pedidas ? `${mostrarNumero(Math.round((soma.entregues / soma.pedidas) * 1000) / 10)}%` : '—'}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      {linhas.length > 15 && (
        <button className="botao-secundario" onClick={() => setTodas(!todas)}>
          {todas ? 'Mostrar menos' : `Mostrar todos (${mostrarNumero(linhas.length)})`}
        </button>
      )}
    </section>
  );
}

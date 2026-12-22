/** Módulo 7: painel do gestor com indicadores, filtros e exportações. */
import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { doacoesDoPrograma, escreverCsv, indicadores, relatorioPedidos, type FiltroRelatorio, pl } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { IconeAgua } from '../doacao/BotaoPlantandoAgua';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { mostrarNumero } from '../../plataforma/numero';
import { baixar, carregarDadosPedidos, carregarDadosRelatorio } from './dados';
import { csvIndicadores, kml, pdfIndicadores, planilha, tabelas } from './exportacoes';
import { Barras } from './Graficos';

const PROGRAMA = 'plantandoagua01';
type Periodo = 'ano' | 'anterior' | 'tudo';

function datas(p: Periodo): Pick<FiltroRelatorio, 'inicio' | 'fim'> {
  const ano = new Date().getFullYear();
  if (p === 'ano') return { inicio: `${ano}-01-01`, fim: `${ano}-12-31` };
  if (p === 'anterior') return { inicio: `${ano - 1}-01-01`, fim: `${ano - 1}-12-31` };
  return {};
}
const ROTULO_PERIODO: Record<Periodo, string> = { ano: 'Este ano', anterior: 'Ano passado', tudo: 'Tudo' };

export function PainelRelatorios() {
  const { db } = useApp();
  const dados = useLiveQuery(() => carregarDadosRelatorio(db), [db]);
  const [periodo, setPeriodo] = useState<Periodo>('ano');
  const [viveiro, setViveiro] = useState('');
  const [soPrograma, setSoPrograma] = useState(false);
  const [gerando, setGerando] = useState('');
  const dadosPedidos = useLiveQuery(() => carregarDadosPedidos(db), [db]);

  const filtro: FiltroRelatorio = { ...datas(periodo), viveiros: viveiro ? [viveiro] : null, programaId: soPrograma ? PROGRAMA : undefined };
  const r = useMemo(() => (dados ? indicadores(dados, filtro) : null), [dados, periodo, viveiro, soPrograma]); // eslint-disable-line react-hooks/exhaustive-deps
  const porViveiro = useMemo(
    () => (dados && !viveiro ? dados.viveiros.map((v) => ({ v, r: indicadores(dados, { ...filtro, viveiros: [v.id] }) })) : []),
    [dados, periodo, viveiro, soPrograma], // eslint-disable-line react-hooks/exhaustive-deps
  );
  // resumo rápido (no fim): o essencial do recorte em frases
  const resumo = useMemo(() => {
    if (!r || !dadosPedidos) return [];
    const p = relatorioPedidos(dadosPedidos, { ...datas(periodo), viveiro: viveiro || undefined, programaId: soPrograma ? PROGRAMA : undefined });
    const n = (v: number) => mostrarNumero(v);
    return [
      `${n(r.matrizes.total)} ${pl(r.matrizes.total, 'árvore')} (${n(r.matrizes.ativas)} ativas, ${n(r.matrizes.especies)} espécies) e ${n(r.coletas.total)} ${pl(r.coletas.total, 'coleta')}, ${n(r.coletas.kg)} kg de sementes.`,
      `No viveiro: ${n(r.mudas.prontas)} mudas prontas para ir ao campo${r.mudas.taxa_germinacao == null ? '' : `; germinação de ${n(r.mudas.taxa_germinacao)}%`}${r.mudas.perdas ? `; ${n(r.mudas.perdas)} perdidas` : ''}.`,
      ...p.resumo,
      ...(r.plantio.plantios ? [`Pós-plantio: ${n(r.plantio.plantadas)} mudas plantadas em ${n(r.plantio.plantios)} ${pl(r.plantio.plantios, 'plantio')}${r.plantio.sobrevivencia == null ? '' : `, ${n(r.plantio.sobrevivencia)}% vivas no último acompanhamento`}.`] : []),
    ];
  }, [r, dadosPedidos, periodo, viveiro, soPrograma]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!dados || !r) return <Tela titulo="Relatórios"><p className="vazio">Calculando…</p></Tela>;

  const nomeViveiro = viveiro ? String(dados.viveiros.find((v) => v.id === viveiro)?.nome ?? '') : 'Todos os viveiros';
  const recorte = `${ROTULO_PERIODO[periodo]} · ${nomeViveiro}${soPrograma ? ' · Plantando Água' : ''}`;
  const programa = soPrograma ? doacoesDoPrograma(dados.historicoProgramas, PROGRAMA) : undefined;
  const sufixo = `${periodo}${viveiro ? '-' + viveiro : ''}${soPrograma ? '-plantando-agua' : ''}`;

  async function exportar(tipo: 'pdf' | 'xlsx' | 'csv' | 'kml') {
    setGerando(tipo);
    try {
      if (tipo === 'pdf') baixar(await pdfIndicadores('Relatório do CRAD', recorte, r!, 'Secretaria do Meio Ambiente e Recursos Hídricos do Tocantins'), `crad-relatorio-${sufixo}.pdf`);
      if (tipo === 'xlsx') baixar(planilha(dados!, filtro, r!, programa), `crad-relatorio-${sufixo}.xlsx`);
      if (tipo === 'csv') {
        const [, , , doacoes] = tabelas(dados!, filtro, programa);
        baixar(csvIndicadores(r!), `crad-indicadores-${sufixo}.csv`);
        baixar(new Blob([escreverCsv(doacoes.linhas)], { type: 'text/csv;charset=utf-8' }), `crad-doacoes-${sufixo}.csv`);
      }
      if (tipo === 'kml') baixar(new Blob([kml(dados!, filtro, programa)], { type: 'application/vnd.google-earth.kml+xml' }), `crad-mapa-${sufixo}.kml`);
    } finally {
      setGerando('');
    }
  }

  const cartoes: [string, string | number, string?][] = [
    ['Árvores', r.matrizes.total, `${r.matrizes.ativas} ativas · ${r.matrizes.especies} espécies`],
    ['Coletas', r.coletas.total, `${mostrarNumero(r.coletas.kg)} kg`],
    ['Sementes em estoque', `${mostrarNumero(Math.round(r.sementes.estoque_g) / 1000)} kg`, `${r.sementes.lotes} lotes`],
    ['Mudas prontas', r.mudas.prontas, `germinação ${r.mudas.taxa_germinacao == null ? '—' : mostrarNumero(r.mudas.taxa_germinacao) + '%'}${r.mudas.estoque_inicial ? ` · ${r.mudas.estoque_inicial} do estoque inicial` : ''}`],
    ['Mudas entregues', r.doacoes.mudas_entregues, `${r.doacoes.pedidos} pedidos · ${r.doacoes.em_analise} em análise`],
    ['Plantando Água', r.doacoes.programa, 'pedidos marcados'],
    ['Mudas plantadas', r.plantio.plantadas, `${r.plantio.plantios} plantios`],
    ['Sobrevivência', r.plantio.sobrevivencia == null ? '—' : `${mostrarNumero(r.plantio.sobrevivencia)}%`, 'pelo último acompanhamento'],
  ];

  return (
    <Tela titulo="Relatórios">
      <Link to="/relatorios/pedidos" className="botao-grande" data-testid="abrir-relatorio-pedidos">
        <Icone nome="doacao" tamanho={36} />
        <span>
          Pedidos de mudas em detalhe
          <small className="dica-botao">Quem pediu, quantas, espécies, datas, gráficos e filtros</small>
        </span>
      </Link>
      <Link to="/relatorios/estoque" className="botao-grande" data-testid="abrir-relatorio-estoque">
        <Icone nome="muda" tamanho={36} />
        <span>
          Estoque e disponibilidade
          <small className="dica-botao">Mudas no viveiro, prontas, reservadas, em formação e o que dá para distribuir</small>
        </span>
      </Link>
      <div className="filtros" role="group" aria-label="Período">
        {(Object.keys(ROTULO_PERIODO) as Periodo[]).map((p) => (
          <button key={p} className={`chip ${periodo === p ? 'ativo' : ''}`} onClick={() => setPeriodo(p)}>
            {ROTULO_PERIODO[p]}
          </button>
        ))}
      </div>
      {dados.viveiros.length > 1 && (
        <div className="filtros" role="group" aria-label="Viveiro">
          <button className={`chip ${!viveiro ? 'ativo' : ''}`} onClick={() => setViveiro('')}>
            Todos somados
          </button>
          {dados.viveiros.map((v) => (
            <button key={v.id} className={`chip ${viveiro === v.id ? 'ativo' : ''}`} onClick={() => setViveiro(v.id)}>
              {String(v.nome)}
            </button>
          ))}
        </div>
      )}
      <button className={`botao-programa ${soPrograma ? 'ativo' : ''}`} onClick={() => setSoPrograma(!soPrograma)} aria-pressed={soPrograma}>
        <IconeAgua tamanho={32} />
        <span>
          <strong>Só Plantando Água</strong>
          <small>{soPrograma ? 'Mostrando só os pedidos do programa' : 'Toque para ver só o programa'}</small>
        </span>
      </button>

      <p className="dica" data-testid="recorte">{recorte}</p>
      <ul className="indicadores" data-testid="indicadores">
        {cartoes.map(([rotulo, valor, detalhe]) => (
          <li key={rotulo}>
            <small>{rotulo}</small>
            <strong>{valor}</strong>
            {detalhe && <span>{detalhe}</span>}
          </li>
        ))}
      </ul>

      <section className="cartao">
        <Barras
          titulo="Mudas no viveiro (agora)"
          itens={[
            { rotulo: 'Prontas para ir ao campo', valor: r.mudas.por_fase.pronta ?? 0 },
            { rotulo: 'Em formação', valor: Object.entries(r.mudas.por_fase).reduce((s, [f, n]) => s + (f === 'pronta' ? 0 : n), 0) },
          ].filter((i) => i.valor)}
        />
      </section>

      {porViveiro.length > 1 && (
        <section className="cartao">
          <h2>Por viveiro</h2>
          <div className="rolagem">
            <table className="tabela" data-testid="por-viveiro">
              <thead>
                <tr>
                  <th>Viveiro</th>
                  <th>Árvores</th>
                  <th>Prontas</th>
                  <th>Entregues</th>
                  <th>Plantadas</th>
                </tr>
              </thead>
              <tbody>
                {porViveiro.map(({ v, r: x }) => (
                  <tr key={v.id}>
                    <td>{String(v.nome)}</td>
                    <td>{mostrarNumero(x.matrizes.total)}</td>
                    <td>{mostrarNumero(x.mudas.prontas)}</td>
                    <td>{mostrarNumero(x.doacoes.mudas_entregues)}</td>
                    <td>{mostrarNumero(x.plantio.plantadas)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th>Total</th>
                  <td>{mostrarNumero(porViveiro.reduce((s, { r: x }) => s + x.matrizes.total, 0))}</td>
                  <td>{mostrarNumero(porViveiro.reduce((s, { r: x }) => s + x.mudas.prontas, 0))}</td>
                  <td>{mostrarNumero(porViveiro.reduce((s, { r: x }) => s + x.doacoes.mudas_entregues, 0))}</td>
                  <td>{mostrarNumero(porViveiro.reduce((s, { r: x }) => s + x.plantio.plantadas, 0))}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}

      <section className="cartao">
        <h2>Baixar</h2>
        <p className="dica explica">Os arquivos são feitos no aparelho, com os dados já sincronizados. CPF e telefone não saem nos arquivos.</p>
        <div className="acoes">
          {(['pdf', 'xlsx', 'csv', 'kml'] as const).map((t) => (
            <button key={t} className="botao-secundario" onClick={() => void exportar(t)} disabled={!!gerando}>
              {gerando === t ? 'Gerando…' : { pdf: 'PDF', xlsx: 'Planilha', csv: 'CSV', kml: 'Mapa (KML)' }[t]}
            </button>
          ))}
        </div>
      </section>

      <div className="lista-grande">
        <Link to="/coleta/relatorio" className="botao-grande">
          <Icone nome="semente" /> Relatório de serviço do coletor
        </Link>
        <Link to="/relatorios/rastreio" className="botao-grande">
          <Icone nome="lupa" /> Rastrear um código
        </Link>
        <Link to="/transparencia" className="botao-grande">
          <Icone nome="compartilhar" /> Resultados das entregas (transparência)
        </Link>
      </div>

      <section className="cartao" data-testid="resumo-painel">
        <h2>Resumo rápido</h2>
        <p className="dica">{recorte}</p>
        <ul className="resumo-rapido">
          {resumo.map((frase) => (
            <li key={frase}>{frase}</li>
          ))}
        </ul>
      </section>
    </Tela>
  );
}

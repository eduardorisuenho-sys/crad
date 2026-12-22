/** Relatórios do almoxarifado no padrão do CRAD: filtros, números, gráficos, tabelas com Total, resumo rápido, PDF e planilha. */
import { useMemo, useState } from 'react';
import { CATEGORIAS_ALMOX, diaNoTocantins, escreverXlsx, relatorioAlmox, RELATORIOS_ALMOX, ROTULO_CATEGORIA_ALMOX, type FiltrosAlmox, type RelatorioAlmox } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { CORES, novoRelatorio } from '../../plataforma/pdfRelatorio';
import { BarrasMulti } from '../relatorios/Graficos';
import { baixar } from '../relatorios/dados';
import { useAlmox, usePapelAlmox } from './dados';
import { usePatrimonio } from './dadosPatrimonio';
import { PainelGestao } from './PainelGestao';

const ORGAO = 'Secretaria do Meio Ambiente e Recursos Hídricos do Tocantins';
const CORES_SERIES = [CORES.azul, CORES.verde, CORES.azulEscuro, CORES.formacao];
const hojeISO = () => new Date().toISOString().slice(0, 10);
const dataBR = (d?: string) => (d ? d.split('-').reverse().join('/') : '');

function periodoPadrao(chave: string): Pick<FiltrosAlmox, 'de' | 'ate'> {
  const h = hojeISO();
  if (chave === 'mes') return { de: `${h.slice(0, 7)}-01`, ate: h };
  if (chave === 'ano') return { de: `${h.slice(0, 4)}-01-01`, ate: h };
  if (chave === '12m') {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return { de: d.toISOString().slice(0, 10), ate: h };
  }
  return {};
}

function recorteDe(r: RelatorioAlmox, f: FiltrosAlmox) {
  const partes: string[] = [];
  if (r.usaPeriodo) partes.push(f.de || f.ate ? `${dataBR(f.de) || 'início'} a ${dataBR(f.ate) || 'hoje'}` : 'Todo o período');
  if (f.categoria) partes.push(ROTULO_CATEGORIA_ALMOX[f.categoria] ?? f.categoria);
  if (f.destino) partes.push(`Destino: ${f.destino}`);
  if (f.busca) partes.push(`Busca: ${f.busca}`);
  return partes.join(' · ') || 'Todos os itens';
}

export async function pdfAlmox(r: RelatorioAlmox, recorte: string): Promise<Blob> {
  const doc = await novoRelatorio({ titulo: `Almoxarifado · ${r.titulo}`, subtitulo: `${recorte} · gerado em ${new Date().toLocaleDateString('pt-BR')}`, orgao: ORGAO, paisagem: true });
  doc.secao('Números', r.descricao);
  doc.numeros(r.cartoes);
  for (const g of r.graficos) {
    if (!g.itens.length) continue;
    doc.secao(g.titulo, undefined, 60);
    doc.barras({ titulo: g.titulo, itens: g.itens, series: g.series.map((nome, k) => ({ nome, cor: CORES_SERIES[k % CORES_SERIES.length] })), empilhado: g.empilhado });
  }
  for (const t of r.tabelas) {
    doc.secao(t.titulo);
    doc.tabela(t.colunas, t.linhas.length ? t.linhas : [[t.vazio, ...t.colunas.slice(1).map(() => '')]], t.total);
  }
  doc.resumo('Resumo rápido', r.resumo);
  return doc.fim();
}

export function planilhaAlmox(r: RelatorioAlmox, recorte: string): Blob {
  const abas = [
    { nome: 'Resumo', linhas: [[`Almoxarifado · ${r.titulo}`], ['Filtros', recorte], ['Gerado em', new Date().toLocaleDateString('pt-BR')], [], ...r.cartoes.map((c) => [c.rotulo, c.valor, c.detalhe]), [], ...r.resumo.map((f) => [f])] },
    ...r.tabelas.map((t) => ({ nome: t.titulo.slice(0, 31), linhas: [t.colunas.map((c) => c.titulo), ...t.linhas, t.total] })),
  ];
  return new Blob([escreverXlsx(abas) as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export function RelatoriosAlmox() {
  const papel = usePapelAlmox();
  const [tabelas, setTabelas] = useState(false);
  if (!papel.veTudo) return <Tela titulo="Relatórios do almoxarifado"><p className="mensagem alerta">Os relatórios são do almoxarife, do grupo gestor e do administrador.</p></Tela>;
  return (
    <Tela titulo="Relatórios">
      <div className="abas-almox" role="tablist" aria-label="Relatórios">
        <button type="button" role="tab" aria-selected={!tabelas} onClick={() => setTabelas(false)}>
          Painel
        </button>
        <button type="button" role="tab" aria-selected={tabelas} onClick={() => setTabelas(true)}>
          Tabelas
        </button>
      </div>
      {tabelas ? <ConteudoRelatoriosAlmox /> : <PainelGestao />}
    </Tela>
  );
}

function ConteudoRelatoriosAlmox() {
  const dados = useAlmox();
  const patrimonio = usePatrimonio();
  const [chave, setChave] = useState<RelatorioAlmox['chave']>('estoque');
  const [periodo, setPeriodo] = useState('ano');
  const [faixa, setFaixa] = useState<Pick<FiltrosAlmox, 'de' | 'ate'>>(periodoPadrao('ano'));
  const [categoria, setCategoria] = useState('');
  const [destino, setDestino] = useState('');
  const [busca, setBusca] = useState('');
  const [gerando, setGerando] = useState('');

  const filtros: FiltrosAlmox = { ...faixa, categoria, destino, busca };
  const r = useMemo(
    () => (dados ? relatorioAlmox(chave, { itens: dados.itens.map((i) => i.reg), movs: dados.movs, pedidos: dados.pedidos, compras: dados.compras, bens: patrimonio?.bens, emprestimos: patrimonio?.emprestimos, ocorrencias: patrimonio?.ocorrencias, hoje: diaNoTocantins() }, filtros) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dados, patrimonio, chave, faixa.de, faixa.ate, categoria, destino, busca],
  );
  const destinos = useMemo(() => [...new Set((dados?.movs ?? []).map((m) => String(m.destino ?? '')).filter(Boolean))].sort(), [dados]);

  if (!dados || !r) return <p className="vazio">Carregando…</p>;
  const recorte = recorteDe(r, filtros);

  async function exportar(tipo: 'pdf' | 'xlsx') {
    setGerando(tipo);
    try {
      const nome = `almoxarifado-${r!.chave}-${hojeISO()}`;
      if (tipo === 'xlsx') baixar(planilhaAlmox(r!, recorte), `${nome}.xlsx`);
      else baixar(await pdfAlmox(r!, recorte), `${nome}.pdf`);
    } finally {
      setGerando('');
    }
  }

  return (
    <>
      <div className="chips" role="tablist" aria-label="Relatório">
        {RELATORIOS_ALMOX.map((x) => (
          <button key={x.chave} role="tab" aria-selected={chave === x.chave} className={`chip${chave === x.chave ? ' ativo' : ''}`} onClick={() => setChave(x.chave)}>
            {x.titulo}
          </button>
        ))}
      </div>

      <section className="cartao formulario filtros-almox">
        {r.usaPeriodo && (
          <label>
            Período
            <select
              value={periodo}
              onChange={(e) => {
                setPeriodo(e.target.value);
                if (e.target.value !== 'datas') setFaixa(periodoPadrao(e.target.value));
              }}
            >
              <option value="mes">Este mês</option>
              <option value="ano">Este ano</option>
              <option value="12m">Últimos 12 meses</option>
              <option value="tudo">Tudo</option>
              <option value="datas">Escolher datas</option>
            </select>
          </label>
        )}
        {r.usaPeriodo && periodo === 'datas' && (
          <div className="duas-colunas">
            <label>
              De
              <input type="date" value={faixa.de ?? ''} onChange={(e) => setFaixa({ ...faixa, de: e.target.value })} />
            </label>
            <label>
              Até
              <input type="date" value={faixa.ate ?? ''} onChange={(e) => setFaixa({ ...faixa, ate: e.target.value })} />
            </label>
          </div>
        )}
        <div className="duas-colunas">
          <label>
            Categoria
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="">Todas</option>
              {CATEGORIAS_ALMOX.map((c) => (
                <option key={c} value={c}>
                  {ROTULO_CATEGORIA_ALMOX[c]}
                </option>
              ))}
            </select>
          </label>
          {r.usaPeriodo && chave !== 'emprestimos' && chave !== 'ocorrencias' && (
            <label>
              Destino
              <select value={destino} onChange={(e) => setDestino(e.target.value)}>
                <option value="">Todos</option>
                {destinos.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        <label>
          Procurar
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={['patrimonio', 'emprestimos', 'ocorrencias'].includes(chave) ? 'Número, bem ou pessoa' : 'Nome do item'} />
        </label>
        <p className="dica" data-testid="recorte-almox">{recorte}</p>
      </section>

      <p className="dica explica">{r.descricao}</p>
      <ul className="indicadores" data-testid="cartoes-almox">
        {r.cartoes.map((c) => (
          <li key={c.rotulo} className={c.destaque ? 'destaque' : ''}>
            <small>{c.rotulo}</small>
            <strong>{c.valor}</strong>
            <span>{c.detalhe}</span>
          </li>
        ))}
      </ul>

      {r.graficos.map((g) => (
        <section key={g.titulo} className="cartao">
          <BarrasMulti titulo={g.titulo} series={g.series} itens={g.itens} empilhado={g.empilhado} />
        </section>
      ))}

      {r.tabelas.map((t) => (
        <section key={t.titulo} className="cartao">
          <h2>{t.titulo}</h2>
          <div className="rolagem">
          <table className="tabela" data-testid="tabela-almox">
            <thead>
              <tr>
                {t.colunas.map((c) => (
                  <th key={c.titulo} className={c.direita ? '' : 'texto'}>
                    {c.titulo}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.linhas.map((l, k) => (
                <tr key={k}>
                  {l.map((v, j) => (
                    <td key={j} className={t.colunas[j]?.direita ? '' : 'texto'}>
                      {typeof v === 'number' ? v.toLocaleString('pt-BR') : v}
                    </td>
                  ))}
                </tr>
              ))}
              {!t.linhas.length && (
                <tr>
                  <td colSpan={t.colunas.length} className="texto dica">
                    {t.vazio}
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                {t.total.map((v, j) => (j === 0 ? <th key={j}>{v}</th> : <td key={j}>{typeof v === 'number' ? v.toLocaleString('pt-BR') : v}</td>))}
              </tr>
            </tfoot>
          </table>
          </div>
        </section>
      ))}

      <section className="cartao" data-testid="resumo-almox">
        <h2>Resumo rápido</h2>
        <ul className="resumo-rapido">
          {r.resumo.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>

      <div className="botoes-almox">
        <button className="botao-secundario" disabled={!!gerando} onClick={() => void exportar('pdf')}>
          <Icone nome="baixar" /> {gerando === 'pdf' ? 'Gerando…' : 'Baixar em PDF'}
        </button>
        <button className="botao-secundario" disabled={!!gerando} onClick={() => void exportar('xlsx')}>
          <Icone nome="baixar" /> {gerando === 'xlsx' ? 'Gerando…' : 'Baixar planilha'}
        </button>
      </div>
    </>
  );
}

/**
 * Painel de gestão: período num toque e listas que filtram umas às outras.
 * Tocar num item, destino, categoria ou mês filtra tudo; tocar de novo desfaz.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { painelAlmox, paradoHa, quantidadeAlmox, relatorioGestao, ROTULO_CATEGORIA_ALMOX, rotuloMesGestao, type FiltrosGestao, type LinhaRanking } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Colunas } from '../relatorios/Graficos';
import { baixar } from '../relatorios/dados';
import { useAlmox } from './dados';
import { pdfAlmox, planilhaAlmox } from './RelatoriosAlmox';

const PERIODOS = [
  ['30', '30 dias'],
  ['90', '90 dias'],
  ['365', '1 ano'],
  ['', 'Tudo'],
] as const;
// mesmo relógio (UTC) das datas gravadas: a saída feita à noite não fica de fora
const iso = (d: Date) => d.toISOString().slice(0, 10);
const MOSTRAR = 5;

/** Lista com "Ver todos" quando passa de cinco. */
function Lista<T>({ itens, desenhar, className = 'ranking', vazio }: { itens: T[]; desenhar: (i: T, k: number) => ReactNode; className?: string; vazio: string }) {
  const [todos, setTodos] = useState(false);
  if (!itens.length) return <p className="vazio">{vazio}</p>;
  return (
    <>
      <ul className={className}>{(todos ? itens : itens.slice(0, MOSTRAR)).map(desenhar)}</ul>
      {itens.length > MOSTRAR && (
        <button type="button" className="link" onClick={() => setTodos(!todos)}>
          {todos ? 'Ver menos' : `Ver todos (${itens.length})`}
        </button>
      )}
    </>
  );
}

function Ranking({ linhas, escolhido, aoEscolher, medida = 'vezes', comQuantidade = false }: { linhas: LinhaRanking[]; escolhido?: string; aoEscolher: (chave: string) => void; medida?: 'vezes' | 'quantidade'; comQuantidade?: boolean }) {
  const ordem = medida === 'quantidade' ? [...linhas].sort((a, b) => b.quantidade - a.quantidade) : linhas;
  // o escolhido nunca some atrás do "Ver todos"
  const lista = escolhido ? [...ordem.filter((l) => l.chave === escolhido), ...ordem.filter((l) => l.chave !== escolhido)] : ordem;
  const max = Math.max(1, ...linhas.map((l) => l[medida]));
  return (
    <Lista
      itens={lista}
      vazio="Nada saiu."
      className={`ranking${escolhido ? ' com-escolha' : ''}`}
      desenhar={(l) => (
        <li key={l.chave}>
          <button type="button" aria-pressed={escolhido === l.chave} onClick={() => aoEscolher(l.chave)}>
            <span className="nome">{l.nome}</span>
            <span>
              {comQuantidade && medida === 'vezes' && <small>{quantidadeAlmox(l.quantidade, l.unidade)} · </small>}
              <b>{medida === 'vezes' ? `${l.vezes}×` : quantidadeAlmox(l.quantidade, l.unidade)}</b>
            </span>
            <span className="trilho">
              <i style={{ width: `${(l[medida] / max) * 100}%` }} />
            </span>
          </button>
        </li>
      )}
    />
  );
}

export function PainelGestao() {
  const dados = useAlmox();
  const [dias, setDias] = useState('365');
  const [f, setF] = useState<FiltrosGestao>({});
  const [medida, setMedida] = useState<'vezes' | 'quantidade'>('vezes');
  const [gerando, setGerando] = useState('');
  const hoje = iso(new Date());

  const base = useMemo(() => dados && { itens: dados.itens.map((i) => i.reg), movs: dados.movs, pedidos: dados.pedidos, compras: dados.compras, hoje }, [dados, hoje]);
  const filtros = useMemo<FiltrosGestao>(() => {
    if (!dias) return f;
    const d = new Date();
    d.setDate(d.getDate() - Number(dias) + 1);
    return { ...f, de: iso(d), ate: hoje };
  }, [f, dias, hoje]);
  const p = useMemo(() => base && painelAlmox(base, filtros), [base, filtros]);
  if (!dados || !base || !p) return <p className="vazio">Carregando…</p>;

  const alternar = (k: 'item' | 'destino' | 'categoria' | 'mes') => (v: string) => setF((x) => ({ ...x, [k]: x[k] === v ? undefined : v }));
  const itemEscolhido = dados.itens.find((i) => i.id === f.item);
  const escolhas = [
    ['item', f.item && (itemEscolhido?.nome ?? p.itens.find((i) => i.chave === f.item)?.nome ?? 'Item')],
    ['destino', f.destino],
    ['categoria', f.categoria && ROTULO_CATEGORIA_ALMOX[f.categoria]],
    ['mes', f.mes && rotuloMesGestao(f.mes)],
  ].filter((x): x is ['item' | 'destino' | 'categoria' | 'mes', string] => !!x[1]);
  const mesAtivo = p.meses.findIndex((m) => m.chave === f.mes);
  const dif = p.antes === undefined ? 0 : p.saidas - p.antes;

  async function exportar(tipo: 'pdf' | 'xlsx') {
    setGerando(tipo);
    try {
      const r = relatorioGestao(base!, filtros);
      const recorte = [PERIODOS.find(([d]) => d === dias)![1], ...escolhas.map(([, n]) => n)].join(' · ');
      const nome = `almoxarifado-gestao-${hoje}`;
      if (tipo === 'xlsx') baixar(planilhaAlmox(r, recorte), `${nome}.xlsx`);
      else baixar(await pdfAlmox(r, recorte), `${nome}.pdf`);
    } finally {
      setGerando('');
    }
  }

  return (
    <>
      <div className="chips" role="group" aria-label="Período">
        {PERIODOS.map(([d, rotulo]) => (
          <button
            key={rotulo}
            type="button"
            className={`chip${dias === d ? ' ativo' : ''}`}
            aria-pressed={dias === d}
            onClick={() => {
              setDias(d);
              setF((x) => ({ ...x, mes: undefined }));
            }}
          >
            {rotulo}
          </button>
        ))}
      </div>
      <p className="dica explica">Toque num item, destino, categoria ou mês para filtrar tudo. Toque de novo para voltar.</p>

      {escolhas.length > 0 && (
        <div className="chips" data-testid="filtros-painel">
          {escolhas.map(([k, nome]) => (
            <button key={k} type="button" className="chip ativo" aria-label={`Tirar o filtro ${nome}`} onClick={() => setF((x) => ({ ...x, [k]: undefined }))}>
              {nome} ✕
            </button>
          ))}
        </div>
      )}

      <div className="numeros-painel">
        <div>
          <small>Saídas</small>
          <strong data-testid="num-saidas">{p.saidas}</strong>
          {p.antes !== undefined && <small>{dif === 0 ? 'igual a antes' : `${dif > 0 ? '▲' : '▼'} ${Math.abs(dif)} que antes`}</small>}
        </div>
        <div>
          <small>Entradas</small>
          <strong>{p.entradas}</strong>
        </div>
        <a href="#parados" onClick={(e) => { e.preventDefault(); document.getElementById('parados')?.scrollIntoView({ behavior: 'smooth' }); }}>
          <small>Parados</small>
          <strong>{p.parados.length}</strong>
        </a>
        <Link to="/almoxarifado?aba=comprar">
          <small>Comprar</small>
          <strong>{p.comprar}</strong>
        </Link>
      </div>

      {itemEscolhido && (
        <Link className="fazer-almox" to={`/almoxarifado/itens/${itemEscolhido.id}`}>
          Tem {quantidadeAlmox(Math.max(0, itemEscolhido.saldo), itemEscolhido.unidade)} · abrir item <b aria-hidden="true">›</b>
        </Link>
      )}

      <section className="cartao" data-testid="mais-saem">
        <div className="titulo-ranking">
          <h2>Mais saem</h2>
          <div className="chips" role="group" aria-label="Ordenar por">
            {(['vezes', 'quantidade'] as const).map((m) => (
              <button key={m} type="button" className={`chip${medida === m ? ' ativo' : ''}`} aria-pressed={medida === m} onClick={() => setMedida(m)}>
                {m === 'vezes' ? 'Vezes' : 'Quantidade'}
              </button>
            ))}
          </div>
        </div>
        <Ranking linhas={p.itens} escolhido={f.item} aoEscolher={alternar('item')} medida={medida} comQuantidade />
      </section>

      <section className="cartao" id="parados" data-testid="nao-saem">
        <h2>Não saem</h2>
        <Lista
          itens={p.parados}
          vazio="Nenhum item parado."
          desenhar={(i) => (
            <li key={i.id}>
              <Link to={`/almoxarifado/itens/${i.id}`}>
                <span className="nome">{i.nome}</span>
                <b>{quantidadeAlmox(i.saldo, i.unidade)}</b>
                <small>{paradoHa(i)}</small>
              </Link>
            </li>
          )}
        />
      </section>

      {p.vaoAcabar.length > 0 && (
        <section className="cartao" data-testid="vao-acabar">
          <h2>Vão acabar</h2>
          <p className="dica explica">No ritmo das saídas dos últimos 90 dias.</p>
          <Lista
            itens={p.vaoAcabar}
            vazio=""
            desenhar={(i) => (
              <li key={i.id}>
                <Link to={`/almoxarifado/itens/${i.id}`}>
                  <span className="nome">{i.nome}</span>
                  <b>{i.dias === 1 ? '1 dia' : `${i.dias} dias`}</b>
                  <small>tem {quantidadeAlmox(i.saldo, i.unidade)}</small>
                </Link>
              </li>
            )}
          />
        </section>
      )}

      <section className="cartao" data-testid="para-onde">
        <h2>Para onde vai</h2>
        <Ranking linhas={p.destinos} escolhido={f.destino} aoEscolher={alternar('destino')} />
      </section>

      <section className="cartao">
        <Colunas titulo="Por mês" series={['Saídas', 'Entradas']} itens={p.meses.map((m) => ({ rotulo: rotuloMesGestao(m.chave), valores: [m.saidas, m.entradas] }))} aoTocar={(i) => alternar('mes')(p.meses[i].chave)} ativo={mesAtivo < 0 ? undefined : mesAtivo} />
      </section>

      <section className="cartao">
        <h2>Categorias</h2>
        <Ranking linhas={p.categorias} escolhido={f.categoria} aoEscolher={alternar('categoria')} />
      </section>

      <div className="duas-colunas">
        <button type="button" className="botao-secundario" disabled={!!gerando} onClick={() => void exportar('pdf')}>
          <Icone nome="baixar" /> {gerando === 'pdf' ? 'Gerando…' : 'PDF'}
        </button>
        <button type="button" className="botao-secundario" disabled={!!gerando} onClick={() => void exportar('xlsx')}>
          <Icone nome="baixar" /> {gerando === 'xlsx' ? 'Gerando…' : 'Planilha'}
        </button>
      </div>
    </>
  );
}

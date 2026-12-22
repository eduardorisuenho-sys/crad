/**
 * Patrimônio: a lista dos bens com plaqueta, a ficha de cada um (onde está, com
 * quem e a linha do tempo) e as mudanças que não são empréstimo.
 */
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CATEGORIAS_ALMOX, contar, ehPerda, normalizarBusca, ROTULO_CATEGORIA_ALMOX, ROTULO_ESTADO_BEM, ROTULO_EVENTO_BEM, ROTULO_SITUACAO_BEM, type Registro } from '@crads/dominio';
import { BotaoFoto } from '../../componentes/BotaoFoto';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { TotalDaLista } from '../../componentes/TotalDaLista';
import { useApp } from '../../contexto';
import { comprimirFoto } from '../../plataforma/imagem';
import { dataHoraBR, usePapelAlmox } from './dados';
import { buscaBem, CLASSE_BEM, useAcaoAlmox, usePatrimonio } from './dadosPatrimonio';
import { FotoItem } from './FotoItem';

const FILTROS = [
  ['', 'Todos'],
  ['disponivel', 'Aqui'],
  ['emprestado', 'Emprestados'],
  ['manutencao', 'Conserto'],
  ['fora', 'Perdidos'],
  ['semfoto', 'Sem foto'],
] as const;

export const Selo = ({ b }: { b: Registro }) => <span className={`selo${CLASSE_BEM[String(b.situacao)] ?? ''}`}>{ROTULO_SITUACAO_BEM[String(b.situacao)]}</span>;

export function LinhaBem({ b }: { b: Registro }) {
  return (
    <li>
      <Link to={`/almoxarifado/bens/${b.id}`} className="item-almox" data-testid="linha-bem">
        <FotoItem item={b} colecao="almox_bem" />
        <div className="item-almox-texto">
          <strong>{String(b.nome)}</strong>
          <b>Pat. {String(b.patrimonio)}</b>
          <span className="dica">{[b.responsavel_nome && `Com ${String(b.responsavel_nome)}`, b.local].filter(Boolean).join(' · ')}</span>
          <Selo b={b} />
        </div>
      </Link>
    </li>
  );
}

const semFoto = (b: Registro) => !b.foto && !b.miniatura;

export function Patrimonio() {
  const papel = usePapelAlmox();
  const dados = usePatrimonio();
  const [params, setParams] = useSearchParams();
  const [busca, setBusca] = useState('');
  const [quantos, setQuantos] = useState(50);
  if (!papel.veTudo) return <Tela titulo="Patrimônio"><p className="mensagem alerta">O patrimônio é do almoxarife, do grupo gestor e do administrador.</p></Tela>;
  if (!dados) return <Tela titulo="Patrimônio"><p className="vazio">Carregando…</p></Tela>;
  const filtro = params.get('ver') ?? '';
  const n = normalizarBusca(busca);
  const passa = (b: Registro) => (filtro === '' ? b.situacao !== 'baixado' || !!n : filtro === 'fora' ? ehPerda(b.situacao) : filtro === 'semfoto' ? semFoto(b) && b.situacao !== 'baixado' : b.situacao === filtro);
  const bens = dados.bens.filter((b) => passa(b) && buscaBem(b, busca)).sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  const abertas = dados.ocorrencias.filter((o) => o.situacao !== 'resolvida').length;
  const bloqueadas = new Set(dados.pendencias.map((p) => p.usuario_id)).size;

  return (
    <Tela titulo="Patrimônio" voltarPara="/almoxarifado">
      {papel.patrimonio && (
        <div className="botoes-almox">
          <Link className="verde" to="/almoxarifado/emprestar" data-testid="emprestar">
            <Icone nome="certo" tamanho={30} /> Emprestar
          </Link>
          <Link to="/almoxarifado/bens/novo" data-testid="cadastrar-bem">
            <Icone nome="camera" tamanho={30} /> Cadastrar bem
          </Link>
        </div>
      )}
      <Link className={`fazer-almox${dados.pendencias.length || abertas ? ' atencao' : ''}`} to="/almoxarifado/pendencias" data-testid="ver-pendencias">
        {dados.pendencias.length || abertas ? [dados.pendencias.length && contar(dados.pendencias.length, 'pendência'), abertas && contar(abertas, 'problema para resolver', 'problemas para resolver'), bloqueadas && contar(bloqueadas, 'pessoa bloqueada', 'pessoas bloqueadas')].filter(Boolean).join(' · ') : 'Nenhuma pendência'} <b aria-hidden="true">›</b>
      </Link>
      <label className="busca-almox">
        <span className="so-leitor">Procurar bem</span>
        <input type="search" placeholder="Número, nome, lugar ou pessoa" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </label>
      <div className="chips" role="tablist" aria-label="Mostrar">
        {FILTROS.map(([k, r]) => (
          <button key={k} type="button" role="tab" aria-selected={filtro === k} className={`chip${filtro === k ? ' ativo' : ''}`} onClick={() => setParams(k ? { ver: k } : {}, { replace: true })}>
            {r}
          </button>
        ))}
      </div>
      {bens.length ? (
        <ul className="lista" data-testid="lista-bens">
          {bens.slice(0, quantos).map((b) => (
            <LinhaBem key={b.id} b={b} />
          ))}
        </ul>
      ) : (
        <p className="vazio">{dados.bens.length ? 'Nenhum bem aqui.' : 'Nenhum bem cadastrado ainda.'}</p>
      )}
      {bens.length > quantos && (
        <button type="button" className="botao-secundario" onClick={() => setQuantos(quantos + 100)}>
          Mostrar mais
        </button>
      )}
      <TotalDaLista partes={[contar(bens.length, 'bem', 'bens')]} testid="total-bens" />
      {papel.patrimonio && (
        <Link className="botao-secundario" to="/almoxarifado/bens/lista">
          <Icone nome="catalogo" /> Trazer a lista oficial (planilha)
        </Link>
      )}
    </Tela>
  );
}

type Acao = 'local' | 'manutencao' | 'conserto' | 'achado' | 'baixa';
const PERGUNTA: Record<Acao, { botao: string; campo: string; ok: string; obrigatorio: boolean }> = {
  local: { botao: 'Mudar de lugar', campo: 'Lugar novo', ok: 'Lugar mudado.', obrigatorio: true },
  manutencao: { botao: 'Mandar para conserto', campo: 'O que precisa consertar', ok: 'Está em conserto.', obrigatorio: true },
  conserto: { botao: 'Voltou do conserto', campo: 'O que foi feito (opcional)', ok: 'Pode ser emprestado de novo.', obrigatorio: false },
  achado: { botao: 'Foi achado', campo: 'Onde foi achado', ok: 'Voltou para o almoxarifado.', obrigatorio: true },
  baixa: { botao: 'Dar baixa', campo: 'Motivo da baixa', ok: 'Bem baixado.', obrigatorio: true },
};

export function DetalheBem() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { db, repo, online } = useApp();
  const papel = usePapelAlmox();
  const dados = usePatrimonio();
  const eventos = useLiveQuery(() => db.colecao('almox_bem_evento').where('bem_id').equals(id).toArray(), [db, id]);
  const { acao, ocupado, erro, setErro } = useAcaoAlmox();
  const [aberta, setAberta] = useState<Acao | 'editar' | null>(null);
  const [texto, setTexto] = useState('');
  const [msg, setMsg] = useState(params.get('novo') ? 'Bem cadastrado.' : '');
  const [ed, setEd] = useState({ nome: '', descricao: '', categoria: '' });

  if (!dados) return <Tela titulo="Bem"><p className="vazio">Carregando…</p></Tela>;
  const b = dados.bens.find((x) => x.id === id);
  if (!b) return <Tela titulo="Bem"><p className="vazio">Bem não encontrado.</p></Tela>;
  const s = String(b.situacao);
  const emprestimos = dados.emprestimos.filter((e) => e.id === b.emprestimo_id);
  const problemas = dados.ocorrencias.filter((o) => o.bem_id === id && o.situacao !== 'resolvida');
  const podeMudar = papel.patrimonio && s !== 'baixado' && !b.emprestimo_id;
  const acoes: Acao[] = podeMudar ? [...(s === 'manutencao' ? (['conserto'] as const) : []), ...(ehPerda(s) ? (['achado'] as const) : (['local'] as const)), ...(s === 'disponivel' ? (['manutencao'] as const) : []), ...(papel.admin ? (['baixa'] as const) : [])] : [];
  const linha = [...(eventos ?? [])].sort((x, y) => String(y.criado_no_aparelho_em).localeCompare(String(x.criado_no_aparelho_em)));

  async function mudar(a: Acao) {
    if (PERGUNTA[a].obrigatorio && !texto.trim()) return setErro(`Escreva: ${PERGUNTA[a].campo.toLowerCase()}.`);
    if (a === 'baixa' && !confirm('Dar baixa neste bem? Isso não tem volta.')) return;
    if (await acao(`bem/${id}/mudar`, { acao: a, texto })) {
      setMsg(PERGUNTA[a].ok);
      setAberta(null);
      setTexto('');
    }
  }
  async function trocarFoto(f: File) {
    const c = await comprimirFoto(f, 1024, 0.7);
    await db._miniaturas.put({ id, blob: c.miniatura });
    await repo.anexarArquivo('almox_bem', id, 'foto', c.foto, 'bem.jpg');
    await repo.anexarArquivo('almox_bem', id, 'miniatura', c.miniatura, 'bem-mini.jpg');
    setMsg('Foto guardada.');
  }
  async function salvarDados() {
    if (!ed.nome.trim()) return setErro('Escreva o nome do bem.');
    await repo.salvar('almox_bem', { nome: ed.nome.trim(), nome_busca: normalizarBusca(ed.nome), descricao: ed.descricao.trim(), categoria: ed.categoria }, id);
    setAberta(null);
    setMsg('Dados corrigidos.');
  }

  return (
    <Tela titulo={`Pat. ${String(b.patrimonio)}`}>
      {msg && <p className="mensagem">{msg}</p>}
      <section className="cartao ficha-bem" data-testid="ficha-bem">
        <FotoItem item={b} colecao="almox_bem" tamanho={120} />
        <div>
          <h2>{String(b.nome)}</h2>
          <p>
            <Selo b={b} /> <span className="selo">{ROTULO_ESTADO_BEM[String(b.estado)] ?? ''}</span>
          </p>
          <p>
            {Boolean(b.responsavel_nome) && (
              <>
                <b>Com {String(b.responsavel_nome)}</b>
                <br />
              </>
            )}
            {String(b.local ?? '')}
          </p>
          {Boolean(b.descricao) && <p className="dica">{String(b.descricao)}</p>}
          {Boolean(b.baixa_motivo) && <p className="dica">Baixa: {String(b.baixa_motivo)}</p>}
        </div>
      </section>

      {s === 'disponivel' && papel.patrimonio && (
        <Link className="botao-principal" to={`/almoxarifado/emprestar?bem=${id}`}>
          <Icone nome="certo" /> Emprestar
        </Link>
      )}
      {emprestimos.map((e) => (
        <Link key={e.id} className="botao-secundario" to={`/almoxarifado/emprestimos/${e.id}`}>
          <Icone nome="relatorio" /> Ver o empréstimo {String(e.codigo ?? '')}
        </Link>
      ))}
      {problemas.map((o) => (
        <Link key={o.id} className="fazer-almox atencao" to={`/almoxarifado/ocorrencias/${o.id}`}>
          Problema em aberto <b aria-hidden="true">›</b>
        </Link>
      ))}

      {papel.patrimonio && s !== 'baixado' && (
        <>
          <BotaoFoto className="botao-secundario" aoEscolher={(f) => void trocarFoto(f)}>
            <Icone nome="camera" /> {semFoto(b) ? 'Tirar a foto' : 'Trocar a foto'}
          </BotaoFoto>
          <div className="acoes-bem">
            {!b.emprestimo_id && !ehPerda(s) && (
              <Link className="botao-secundario" to={`/almoxarifado/problema?bem=${id}`}>
                Avisar problema
              </Link>
            )}
            {acoes.map((a) => (
              <button key={a} type="button" className="botao-secundario" aria-expanded={aberta === a} onClick={() => { setAberta(aberta === a ? null : a); setTexto(''); setErro(''); }}>
                {PERGUNTA[a].botao}
              </button>
            ))}
            <button type="button" className="botao-secundario" aria-expanded={aberta === 'editar'} onClick={() => { setEd({ nome: String(b.nome), descricao: String(b.descricao ?? ''), categoria: String(b.categoria ?? '') }); setErro(''); setAberta(aberta === 'editar' ? null : 'editar'); }}>
              Corrigir dados
            </button>
          </div>
        </>
      )}
      {aberta && aberta !== 'editar' && (
        <section className="cartao formulario" data-testid="mudar-bem">
          <label>
            {PERGUNTA[aberta].campo}
            <input value={texto} onChange={(e) => setTexto(e.target.value)} />
          </label>
          {!online && <p className="mensagem alerta">Precisa de internet.</p>}
          <button className="botao-principal" disabled={ocupado || !online} onClick={() => void mudar(aberta)}>
            <Icone nome="certo" /> {ocupado ? 'Salvando…' : 'Salvar'}
          </button>
        </section>
      )}
      {aberta === 'editar' && (
        <section className="cartao formulario">
          <label>
            Nome do bem
            <input value={ed.nome} onChange={(e) => setEd({ ...ed, nome: e.target.value })} />
          </label>
          <label>
            Descrição
            <textarea className="texto-curto" rows={3} value={ed.descricao} onChange={(e) => setEd({ ...ed, descricao: e.target.value })} />
          </label>
          <label>
            Categoria
            <select value={ed.categoria} onChange={(e) => setEd({ ...ed, categoria: e.target.value })}>
              {CATEGORIAS_ALMOX.map((c) => (
                <option key={c} value={c}>
                  {ROTULO_CATEGORIA_ALMOX[c]}
                </option>
              ))}
            </select>
          </label>
          <button className="botao-principal" onClick={() => void salvarDados()}>
            <Icone nome="certo" /> Salvar
          </button>
        </section>
      )}
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}

      <section className="cartao">
        <h2>Linha do tempo</h2>
        {linha.length ? (
          <ol className="linha-tempo" data-testid="linha-tempo-bem">
            {linha.map((x) => (
              <li key={x.id} className={`evento-almox${x.tipo === 'entrada' || x.tipo === 'devolucao' ? ' entrada' : ''}`}>
                <b>{ROTULO_EVENTO_BEM[String(x.tipo)]}</b>
                <span>{String(x.texto ?? '')}</span>
                <span className="rastro">{[dataHoraBR(x.criado_no_aparelho_em), x.feito_por_nome, x.codigo_ref].filter(Boolean).map(String).join(' · ')}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="dica">Aparece quando o celular sincronizar.</p>
        )}
      </section>
    </Tela>
  );
}

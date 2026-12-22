/**
 * Empréstimo de bens com plaqueta: registrar com o termo de comodato assinado na
 * tela, receber de volta, dar prazo novo, e o que está com cada pessoa.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { bensDoEmprestimo, contar, contarDias, cpfValido, diaBR, diaNoTocantins, ESTADOS_BEM, normalizarBusca, pendenciasDaPessoa, ROTULO_ESTADO_BEM, ROTULO_OCORRENCIA, ROTULO_PENDENCIA, type BemEmprestado, type Registro } from '@crads/dominio';
import { Assinatura } from '../../componentes/Assinatura';
import { BotaoFoto } from '../../componentes/BotaoFoto';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { TotalDaLista } from '../../componentes/TotalDaLista';
import { useApp } from '../../contexto';
import { useMarcarVisto } from '../../dados/usePendencias';
import { comprimirFoto } from '../../plataforma/imagem';
import { abrirPdf } from '../doacao/pdf';
import { chamarAlmox } from './api';
import { dataHoraBR, usePapelAlmox } from './dados';
import { buscaBem, emDataUrl, useAcaoAlmox, usePatrimonio } from './dadosPatrimonio';
import { FotoItem } from './FotoItem';

interface Pessoa {
  usuario_id: string;
  nome: string;
  email: string;
  cpf: string;
  telefone: string;
  funcao: string;
  lotacao: string;
  bloqueio: string;
}
interface Escolhido {
  id: string;
  estado: string;
  foto: string;
}

const fotoDoDia = async (f: File) => emDataUrl((await comprimirFoto(f)).miniatura);
const daqui = (n: number) => new Date(Date.parse(`${diaNoTocantins()}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

export function Emprestar() {
  const { sessao, online, viveiroId } = useApp();
  const papel = usePapelAlmox();
  const dados = usePatrimonio();
  const navegar = useNavigate();
  const [params] = useSearchParams();
  const inicial = params.get('bem');
  const [bens, setBens] = useState<Escolhido[]>(inicial ? [{ id: inicial, estado: '', foto: '' }] : []);
  const [busca, setBusca] = useState('');
  const [pessoas, setPessoas] = useState<Pessoa[] | null>(null);
  const [quem, setQuem] = useState('');
  const [v, setV] = useState({ cpf: '', telefone: '', email: '', funcao: '', lotacao: '', local_uso: '', finalidade: '', devolver_ate: '', liberacao_motivo: '' });
  const [assinatura, setAssinatura] = useState<Blob | null>(null);
  const { acao, ocupado, erro, setErro } = useAcaoAlmox();

  useEffect(() => {
    if (!online || !papel.patrimonio) return;
    chamarAlmox<{ pessoas: Pessoa[] }>(sessao, 'comodatarios').then((r) => setPessoas(r.pessoas)).catch((e: Error) => setErro(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, viveiroId]);

  if (!papel.patrimonio) return <Tela titulo="Emprestar"><p className="mensagem alerta">Só o almoxarife empresta bens.</p></Tela>;
  if (!dados) return <Tela titulo="Emprestar"><p className="vazio">Carregando…</p></Tela>;
  const mudar = (c: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [c]: e.target.value });
  const doBem = (id: string) => dados.bens.find((b) => b.id === id);
  const n = normalizarBusca(busca);
  const achados = n ? dados.bens.filter((b) => b.situacao === 'disponivel' && !bens.some((x) => x.id === b.id) && buscaBem(b, busca)).slice(0, 8) : [];
  const pessoa = pessoas?.find((p) => p.usuario_id === quem);

  function escolherPessoa(id: string) {
    setQuem(id);
    const p = pessoas?.find((x) => x.usuario_id === id);
    if (p) setV({ ...v, cpf: p.cpf, telefone: p.telefone, email: p.email, funcao: p.funcao, lotacao: p.lotacao, local_uso: v.local_uso || p.lotacao });
  }

  async function registrar(e: FormEvent) {
    e.preventDefault();
    if (!bens.length) return setErro('Escolha o bem.');
    const semFoto = bens.find((b) => !b.foto);
    if (semFoto) return setErro(`Tire a foto de hoje: ${String(doBem(semFoto.id)?.nome ?? 'bem')}.`);
    if (!pessoa) return setErro('Escolha quem vai levar.');
    if (!cpfValido(v.cpf)) return setErro('Confira o CPF.');
    if (!v.devolver_ate) return setErro('Escolha até quando devolver.');
    if (pessoa.bloqueio && !v.liberacao_motivo.trim()) return setErro('Escreva o motivo para liberar.');
    if (!assinatura) return setErro('Falta a assinatura de quem leva.');
    const r = await acao('emprestar', { ...v, usuario_id: quem, assinatura: await emDataUrl(assinatura), bens: bens.map((b) => ({ ...b, estado: b.estado || estadoDe(b.id) })) });
    if (r) navegar(`/almoxarifado/emprestimos/${r.id}?novo=1`, { replace: true });
  }
  const estadoDe = (id: string) => {
    const s = String(doBem(id)?.estado ?? 'bom');
    return s === 'quebrado' ? 'defeito' : s;
  };
  const travado = !!pessoa?.bloqueio && !papel.admin;

  return (
    <Tela titulo="Emprestar">
      {!online && <p className="mensagem alerta">Para emprestar precisa de internet.</p>}
      <form className="formulario" onSubmit={(e) => void registrar(e)} data-testid="form-emprestar">
        <section className="cartao formulario">
          <h2>1. O que vai sair</h2>
          {bens.map((x) => {
            const b = doBem(x.id);
            if (!b) return null;
            const trocar = (m: Partial<Escolhido>) => setBens((bs) => bs.map((y) => (y.id === x.id ? { ...y, ...m } : y)));
            return (
              <div key={x.id} className="bem-escolhido" data-testid="bem-escolhido">
                {x.foto ? <img className="miniatura" src={x.foto} alt={`Foto de hoje: ${String(b.nome)}`} width={72} height={72} /> : <FotoItem item={b} colecao="almox_bem" />}
                <div>
                  <strong>{String(b.nome)}</strong>
                  <span>Pat. {String(b.patrimonio)}</span>
                  <select aria-label={`Estado de ${String(b.nome)}`} value={x.estado || estadoDe(x.id)} onChange={(e) => trocar({ estado: e.target.value })}>
                    {ESTADOS_BEM.filter((s) => s !== 'quebrado').map((s) => (
                      <option key={s} value={s}>
                        {ROTULO_ESTADO_BEM[s]}
                      </option>
                    ))}
                  </select>
                  <BotaoFoto soCamera className={x.foto ? 'botao-secundario pequeno' : 'botao-principal pequeno'} aoEscolher={(f) => void fotoDoDia(f).then((foto) => trocar({ foto }))}>
                    <Icone nome="camera" /> {x.foto ? 'Outra foto' : 'Foto de hoje'}
                  </BotaoFoto>
                </div>
                <button type="button" className="link" aria-label={`Tirar ${String(b.nome)}`} onClick={() => setBens(bens.filter((y) => y.id !== x.id))}>
                  Tirar
                </button>
              </div>
            );
          })}
          <label className="busca-almox">
            {bens.length ? 'Mais um bem (opcional)' : 'Número da plaqueta ou nome'}
            <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          {achados.map((b) => (
            <button key={b.id} type="button" className="botao-secundario" onClick={() => { setBens([...bens, { id: b.id, estado: '', foto: '' }]); setBusca(''); }}>
              {String(b.patrimonio)} · {String(b.nome)}
            </button>
          ))}
          {n && !achados.length && <p className="dica">Nenhum bem livre com esta busca.</p>}
        </section>

        <section className="cartao formulario">
          <h2>2. Quem leva</h2>
          <label>
            Pessoa
            <select required value={quem} onChange={(e) => escolherPessoa(e.target.value)}>
              <option value="">{pessoas ? 'Escolha' : online ? 'Carregando…' : 'Sem internet'}</option>
              {(pessoas ?? []).map((p) => (
                <option key={p.usuario_id} value={p.usuario_id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </label>
          {pessoa?.bloqueio && (
            <div className="bloqueio" role="alert" data-testid="bloqueio">
              <b>
                <Icone nome="aviso" /> Saída bloqueada
              </b>
              <p>{pessoa.bloqueio.replace(/^Saída bloqueada para [^.]*\. /, '')}</p>
              {papel.admin ? (
                <label>
                  Liberar assim mesmo: por quê?
                  <input value={v.liberacao_motivo} onChange={mudar('liberacao_motivo')} />
                </label>
              ) : (
                <p>Em urgência, só o administrador libera.</p>
              )}
            </div>
          )}
          {pessoa && !travado && (
            <>
              <label>
                CPF
                <input required inputMode="numeric" value={v.cpf} onChange={mudar('cpf')} autoComplete="off" />
              </label>
              <label>
                Telefone
                <input required inputMode="tel" value={v.telefone} onChange={mudar('telefone')} autoComplete="off" />
              </label>
              <div className="duas-colunas">
                <label>
                  Função
                  <input required value={v.funcao} onChange={mudar('funcao')} />
                </label>
                <label>
                  Lotação
                  <input required value={v.lotacao} onChange={mudar('lotacao')} />
                </label>
              </div>
              <p className="dica">CPF e telefone: só o almoxarife, o administrador e a própria pessoa veem.</p>
            </>
          )}
        </section>

        {pessoa && !travado && (
          <>
            <section className="cartao formulario">
              <h2>3. Uso e prazo</h2>
              <label>
                Onde vai ser usado
                <input required value={v.local_uso} onChange={mudar('local_uso')} />
              </label>
              <label>
                Para quê
                <input required value={v.finalidade} onChange={mudar('finalidade')} placeholder="Ex.: roçada dos canteiros" />
              </label>
              <label>
                Devolver até
                <input required type="date" min={diaNoTocantins()} value={v.devolver_ate} onChange={mudar('devolver_ate')} />
              </label>
              <div className="chips">
                {[7, 15, 30].map((d) => (
                  <button key={d} type="button" className={`chip${v.devolver_ate === daqui(d) ? ' ativo' : ''}`} onClick={() => setV({ ...v, devolver_ate: daqui(d) })}>
                    {d} dias
                  </button>
                ))}
              </div>
            </section>
            <section className="cartao formulario">
              <h2>4. Assinatura de quem leva</h2>
              <p>
                <b>{pessoa.nome}</b> recebe {contar(bens.length, 'bem', 'bens')} em comodato e devolve até <b>{v.devolver_ate ? diaBR(v.devolver_ate) : '…'}</b>. Cuida do bem, não passa para outra pessoa e avisa pelo app, em até 24 horas, se quebrar, perder ou for furtado.
              </p>
              <Assinatura cor="#000000" aoMudar={setAssinatura} />
            </section>
          </>
        )}
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        {!travado && (
          <button className="botao-principal" disabled={ocupado || !online}>
            <Icone nome="certo" /> {ocupado ? 'Registrando…' : 'Emprestar'}
          </button>
        )}
      </form>
    </Tela>
  );
}

function Receber({ e, b, aoFim }: { e: Registro; b: BemEmprestado; aoFim: () => void }) {
  const { online } = useApp();
  const { acao, ocupado, erro, setErro } = useAcaoAlmox();
  const [estado, setEstado] = useState('');
  const [obs, setObs] = useState('');
  const [foto, setFoto] = useState('');
  async function receber() {
    if (!estado) return setErro('Diga como o bem voltou.');
    if (estado !== 'bom' && !obs.trim()) return setErro('Escreva o que está errado no bem.');
    if (estado !== 'bom' && !foto) return setErro('Tire a foto do bem.');
    if (await acao(`emprestimo/${e.id}/devolver`, { bem_id: b.bem_id, estado, observacao: obs, foto })) aoFim();
  }
  return (
    <div className="formulario" data-testid="receber-bem">
      <b>Como voltou?</b>
      <div className="grade-opcoes">
        {ESTADOS_BEM.map((s) => (
          <button key={s} type="button" className={`chip${estado === s ? ' ativo' : ''}`} aria-pressed={estado === s} onClick={() => setEstado(s)}>
            {ROTULO_ESTADO_BEM[s]}
          </button>
        ))}
      </div>
      {estado && (
        <>
          <label>
            {estado === 'bom' ? 'Observação (opcional)' : 'O que está errado'}
            <input value={obs} onChange={(x) => setObs(x.target.value)} />
          </label>
          {foto && <img className="miniatura" src={foto} alt="Foto da devolução" width={96} height={96} />}
          <BotaoFoto soCamera className="botao-secundario" aoEscolher={(f) => void fotoDoDia(f).then(setFoto)}>
            <Icone nome="camera" /> {estado === 'bom' ? 'Foto (opcional)' : 'Foto do bem'}
          </BotaoFoto>
        </>
      )}
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      <button type="button" className="botao-principal" disabled={ocupado || !online} onClick={() => void receber()}>
        <Icone nome="certo" /> {ocupado ? 'Salvando…' : 'Recebido'}
      </button>
    </div>
  );
}

export function DetalheEmprestimo() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { db, online } = useApp();
  const papel = usePapelAlmox();
  const dados = usePatrimonio();
  const pessoa = useLiveQuery(() => db.colecao('almox_comodatario').where('emprestimo_id').equals(id).first(), [db, id]);
  const { acao, ocupado, erro, setErro } = useAcaoAlmox();
  const [recebendo, setRecebendo] = useState('');
  const [prazo, setPrazo] = useState(false);
  const [ate, setAte] = useState('');
  const [motivo, setMotivo] = useState('');
  const [msg, setMsg] = useState(params.get('novo') ? 'Empréstimo registrado. A pessoa recebe o aviso no app.' : '');
  useMarcarVisto(`almox_emprestimo:${id}:`);

  if (!dados) return <Tela titulo="Empréstimo"><p className="vazio">Carregando…</p></Tela>;
  const e = dados.emprestimos.find((x) => x.id === id);
  if (!e) return <Tela titulo="Empréstimo"><p className="vazio">Empréstimo não encontrado.</p></Tela>;
  const bens = bensDoEmprestimo(e);
  const meu = e.comodatario_usuario_id === papel.id;
  const pend = dados.pendencias.filter((p) => p.emprestimo_id === id);
  const cuida = papel.patrimonio && !meu; // ninguém recebe nem prorroga o próprio
  const pro = (Array.isArray(e.prorrogacoes) ? e.prorrogacoes : []) as { de: string; ate: string; motivo: string; por: string; em: string }[];

  async function prorrogar() {
    if (!ate) return setErro('Escolha a data nova.');
    if (!motivo.trim()) return setErro('Escreva o motivo do prazo novo.');
    if (await acao(`emprestimo/${id}/prorrogar`, { ate, motivo })) {
      setPrazo(false);
      setMsg('Prazo novo registrado.');
    }
  }

  return (
    <Tela titulo={`Termo ${String(e.codigo ?? '')}`}>
      {msg && <p className="mensagem">{msg}</p>}
      <section className="cartao">
        <p>
          <span className={`selo${e.situacao === 'ativo' ? (pend.length ? ' comprar' : ' perto') : ' ok'}`} data-testid="situacao-emprestimo">
            {e.situacao === 'ativo' ? (pend[0] ? ROTULO_PENDENCIA[pend[0].tipo] : 'No prazo') : 'Encerrado'}
          </span>
        </p>
        <p>
          {meu ? <b>Com você</b> : papel.veTudo ? <Link to={`/almoxarifado/historico/${String(e.comodatario_usuario_id)}`}>{String(e.comodatario_nome)}</Link> : <b>{String(e.comodatario_nome)}</b>} · {String(e.local_uso ?? '')}
        </p>
        <p>
          Devolver até <b>{diaBR(e.devolver_ate)}</b>
        </p>
        <ul className="rastro-pedido">
          <li>
            Entregue em {dataHoraBR(e.entregue_em)} por {String(e.almoxarife_nome ?? '')}
          </li>
          {pro.map((p) => (
            <li key={p.em}>
              Prazo novo: {diaBR(p.ate)}. {p.motivo} ({p.por})
            </li>
          ))}
          {Boolean(e.liberacao_motivo) && (
            <li>
              Liberado por {String(e.liberado_por_nome)}: {String(e.liberacao_motivo)}
            </li>
          )}
          {Boolean(e.encerrado_em) && <li>Encerrado em {dataHoraBR(e.encerrado_em)}</li>}
        </ul>
      </section>

      {bens.map((b) => {
        const p = pend.find((x) => x.bem_id === b.bem_id);
        return (
          <section key={b.bem_id} className="cartao" data-testid="bem-do-termo">
            <div className="bem-escolhido">
              {b.foto && <img className="miniatura" src={b.foto} alt={`Foto da entrega: ${b.nome}`} width={72} height={72} />}
              <div>
                <strong>{b.nome}</strong>
                <span>Pat. {b.patrimonio}</span>
                <span className="dica">Saiu: {ROTULO_ESTADO_BEM[b.estado]}</span>
                {b.devolvido_em && (
                  <span className="dica">
                    {b.estado_devolucao === 'perdido' || b.estado_devolucao === 'furtado' ? '' : 'Voltou: '}
                    {ROTULO_ESTADO_BEM[b.estado_devolucao ?? ''] ?? ''} · {dataHoraBR(b.devolvido_em)} · {b.recebido_por_nome}
                    {b.observacao ? ` · ${b.observacao}` : ''}
                  </span>
                )}
                {p && <span className="selo comprar">{p.tipo === 'atrasado' ? `Atrasado ${contarDias(p.dias)}` : ROTULO_PENDENCIA[p.tipo]}</span>}
              </div>
            </div>
            {!b.devolvido_em && (
              <div className="acoes-bem">
                {cuida && (
                  <button type="button" className="botao-principal" aria-expanded={recebendo === b.bem_id} onClick={() => setRecebendo(recebendo === b.bem_id ? '' : b.bem_id)}>
                    Receber de volta
                  </button>
                )}
                {(meu || papel.patrimonio) && p?.tipo !== 'perdido' && (
                  <Link className="botao-secundario" to={`/almoxarifado/problema?bem=${b.bem_id}&termo=${id}`}>
                    <Icone nome="aviso" /> Avisar problema
                  </Link>
                )}
                {p?.ocorrencia_id && (
                  <Link className="botao-secundario" to={`/almoxarifado/ocorrencias/${p.ocorrencia_id}`}>
                    Ver a ocorrência
                  </Link>
                )}
              </div>
            )}
            {recebendo === b.bem_id && !b.devolvido_em && (
              <Receber
                e={e}
                b={b}
                aoFim={() => {
                  setRecebendo('');
                  setMsg('Devolução registrada.');
                }}
              />
            )}
          </section>
        );
      })}

      <button className="botao-secundario" onClick={() => void termo(e, pessoa)}>
        <Icone nome="baixar" /> Termo de comodato (PDF)
      </button>
      {cuida && e.situacao === 'ativo' && (
        <button type="button" className="botao-secundario" aria-expanded={prazo} onClick={() => setPrazo(!prazo)}>
          Dar prazo novo
        </button>
      )}
      {prazo && (
        <section className="cartao formulario" data-testid="prazo-novo">
          <label>
            Devolver até
            <input type="date" min={diaNoTocantins()} value={ate} onChange={(x) => setAte(x.target.value)} />
          </label>
          <label>
            Motivo
            <input value={motivo} onChange={(x) => setMotivo(x.target.value)} />
          </label>
          <button type="button" className="botao-principal" disabled={ocupado || !online} onClick={() => void prorrogar()}>
            <Icone nome="certo" /> Salvar
          </button>
        </section>
      )}
      {!online && cuida && <p className="mensagem alerta">Para receber ou mudar o prazo precisa de internet.</p>}
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
    </Tela>
  );
}

async function termo(e: Registro, pessoa: Registro | undefined) {
  const { termoComodato } = await import('./pdfComodato');
  abrirPdf(await termoComodato(e, pessoa), `termo-${String(e.codigo ?? 'comodato')}.pdf`);
}

function LinhaEmprestimo({ e, pend }: { e: Registro; pend: string }) {
  const bens = bensDoEmprestimo(e);
  return (
    <li>
      <Link to={`/almoxarifado/emprestimos/${e.id}`} className="item-almox" data-testid="linha-emprestimo">
        {bens[0]?.foto ? <img className="miniatura" src={bens[0].foto} alt="" width={72} height={72} /> : null}
        <div className="item-almox-texto">
          <strong>{bens.map((b) => b.nome).join(', ')}</strong>
          <span>{bens.map((b) => `Pat. ${b.patrimonio}`).join(', ')}</span>
          <span className="dica">{e.situacao === 'ativo' ? `Devolver até ${diaBR(e.devolver_ate)}` : `Encerrado em ${diaBR(e.encerrado_em)}`}</span>
          {(pend || e.situacao === 'ativo') && <span className={`selo${pend ? ' comprar' : ' perto'}`}>{pend || 'No prazo'}</span>}
        </div>
      </Link>
    </li>
  );
}

/** O que está com uma pessoa (e o histórico). Sem id na rota: "Comigo". */
export function BensDaPessoa() {
  const { id } = useParams();
  const papel = usePapelAlmox();
  const dados = usePatrimonio();
  const quem = id ?? papel.id;
  const titulo = id ? 'Histórico da pessoa' : 'Comigo';
  if (!dados) return <Tela titulo={titulo}><p className="vazio">Carregando…</p></Tela>;
  const dela = dados.emprestimos.filter((e) => e.comodatario_usuario_id === quem).sort((a, b) => String(b.entregue_em).localeCompare(String(a.entregue_em)));
  const ativos = dela.filter((e) => e.situacao === 'ativo');
  const antigos = dela.filter((e) => e.situacao !== 'ativo');
  const pend = pendenciasDaPessoa(dados.pendencias, { id: quem });
  const problemas = dados.ocorrencias.filter((o) => o.usuario_id === quem).sort((a, b) => String(b.criado_no_aparelho_em).localeCompare(String(a.criado_no_aparelho_em)));
  const rotulo = (e: Registro) => {
    const p = pend.find((x) => x.emprestimo_id === e.id);
    return p ? ROTULO_PENDENCIA[p.tipo] : '';
  };
  const bensFora = ativos.flatMap((e) => bensDoEmprestimo(e).filter((b) => !b.devolvido_em)).length;
  return (
    <Tela titulo={titulo}>
      {id && dela[0] && <h2>{String(dela[0].comodatario_nome)}</h2>}
      {pend.length > 0 && (
        <div className="bloqueio" data-testid="bloqueio">
          <b>
            <Icone nome="aviso" /> Saída bloqueada
          </b>
          {pend.map((p) => (
            <p key={`${p.bem_id}${p.tipo}`}>{p.texto}</p>
          ))}
          {!id && <p>{pend.some((p) => p.tipo !== 'perdido') ? 'Devolva ao almoxarifado para liberar.' : 'O almoxarifado precisa liberar.'}</p>}
        </div>
      )}
      {ativos.length ? (
        <ul className="lista" data-testid="lista-comigo">
          {ativos.map((e) => (
            <LinhaEmprestimo key={e.id} e={e} pend={rotulo(e)} />
          ))}
        </ul>
      ) : (
        <p className="vazio">{id ? 'Nenhum bem com esta pessoa.' : 'Nenhum bem com você.'}</p>
      )}
      <TotalDaLista partes={[contar(bensFora, 'bem', 'bens')]} testid="total-comigo" />
      {problemas.length > 0 && (
        <section className="cartao">
          <h2>Ocorrências</h2>
          <ul className="rastro-pedido">
            {problemas.map((o) => (
              <li key={o.id}>
                <Link to={`/almoxarifado/ocorrencias/${o.id}`}>
                  {diaBR(o.criado_no_aparelho_em)} · {ROTULO_OCORRENCIA[String(o.tipo)]} · {String(o.bem_nome)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {antigos.length > 0 && (
        <details className="mais-almox">
          <summary>Já devolvidos ({antigos.length})</summary>
          <ul className="lista">
            {antigos.map((e) => (
              <LinhaEmprestimo key={e.id} e={e} pend="" />
            ))}
          </ul>
        </details>
      )}
    </Tela>
  );
}

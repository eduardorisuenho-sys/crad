/** Problemas com bens: avisar (também sem internet), ver, liberar a pessoa e a tela de pendências. */
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { bensDoEmprestimo, contar, contarDias, diaNoTocantins, ehPerda, relatorioPatrimonio, ROTULO_OCORRENCIA, ROTULO_PENDENCIA, TIPOS_OCORRENCIA, type TipoOcorrencia } from '@crads/dominio';
import { useLiveQuery } from 'dexie-react-hooks';
import { BotaoFoto } from '../../componentes/BotaoFoto';
import { Icone } from '../../componentes/Icone';
import { MiniaturaBlob } from '../../componentes/Miniatura';
import { Tela } from '../../componentes/Tela';
import { TotalDaLista } from '../../componentes/TotalDaLista';
import { useApp } from '../../contexto';
import { useMarcarVisto } from '../../dados/usePendencias';
import { comprimirFoto } from '../../plataforma/imagem';
import { baixar } from '../relatorios/dados';
import { dataHoraBR, usePapelAlmox } from './dados';
import { useAcaoAlmox, usePatrimonio } from './dadosPatrimonio';
import { FotoItem } from './FotoItem';

type Fotos = { foto: Blob; miniatura: Blob };

/** Boletim de ocorrência: foto ou PDF. */
function EscolherBoletim({ aoEscolher, pronto }: { aoEscolher: (b: Blob, nome: string) => void; pronto: boolean }) {
  return (
    <label className="botao-secundario" role="button">
      <Icone nome="relatorio" /> {pronto ? 'Boletim anexado ✓' : 'Anexar o boletim (foto ou PDF)'}
      <input
        type="file"
        hidden
        accept="image/*,application/pdf"
        data-testid="boletim"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          if (f.type === 'application/pdf') aoEscolher(f, 'boletim.pdf');
          else void comprimirFoto(f, 1600, 0.75).then((c) => aoEscolher(c.foto, 'boletim.jpg'));
        }}
      />
    </label>
  );
}

export function AvisarProblema() {
  const { db, repo, sincronizar } = useApp();
  const papel = usePapelAlmox();
  const dados = usePatrimonio();
  const navegar = useNavigate();
  const [params] = useSearchParams();
  const bemId = params.get('bem') ?? '';
  const [tipo, setTipo] = useState<TipoOcorrencia | ''>('');
  const [foto, setFoto] = useState<Fotos | null>(null);
  const [boletim, setBoletim] = useState<{ blob: Blob; nome: string } | null>(null);
  const [relato, setRelato] = useState('');
  const [local, setLocal] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  if (!dados) return <Tela titulo="Avisar problema"><p className="vazio">Carregando…</p></Tela>;
  const e = dados.emprestimos.find((x) => x.situacao === 'ativo' && bensDoEmprestimo(x).some((b) => b.bem_id === bemId && !b.devolvido_em));
  const b = e && bensDoEmprestimo(e).find((x) => x.bem_id === bemId);
  const cadastro = dados.bens.find((x) => x.id === bemId);
  if (!b && !cadastro) return <Tela titulo="Avisar problema"><p className="vazio">Bem não encontrado.</p></Tela>;
  if (!papel.patrimonio && e?.comodatario_usuario_id !== papel.id) return <Tela titulo="Avisar problema"><p className="mensagem alerta">Só quem está com o bem, ou o almoxarife, avisa o problema.</p></Tela>;
  const nome = b?.nome ?? String(cadastro?.nome);
  const patrimonio = b?.patrimonio ?? String(cadastro?.patrimonio);

  async function registrar(ev: FormEvent) {
    ev.preventDefault();
    setErro('');
    if (!tipo) return setErro('Escolha o que aconteceu.');
    if (!ehPerda(tipo) && !foto) return setErro('Tire a foto do problema.');
    if (!relato.trim()) return setErro('Conte como aconteceu.');
    setSalvando(true);
    try {
      const o = await repo.salvar('almox_ocorrencia', {
        codigo: await repo.codigoProvisorio('OC'),
        bem_id: bemId,
        patrimonio,
        bem_nome: nome,
        emprestimo_id: e?.id ?? '',
        usuario_id: e ? String(e.comodatario_usuario_id) : '',
        usuario_nome: e ? String(e.comodatario_nome ?? '') : '',
        tipo,
        relato: relato.trim(),
        local: local.trim(),
        registrado_por_nome: papel.nome,
        situacao: 'aberta',
      });
      if (foto) {
        await db._miniaturas.put({ id: o.id, blob: foto.miniatura });
        await repo.anexarArquivo('almox_ocorrencia', o.id, 'foto', foto.foto, 'problema.jpg');
        await repo.anexarArquivo('almox_ocorrencia', o.id, 'miniatura', foto.miniatura, 'problema-mini.jpg');
      }
      if (boletim) await repo.anexarArquivo('almox_ocorrencia', o.id, 'boletim', boletim.blob, boletim.nome);
      void sincronizar();
      navegar(`/almoxarifado/ocorrencias/${o.id}?novo=1`, { replace: true });
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Tela titulo="Avisar problema">
      <section className="cartao bem-escolhido">
        {b?.foto ? <img className="miniatura" src={b.foto} alt="" width={72} height={72} /> : cadastro && <FotoItem item={cadastro} colecao="almox_bem" />}
        <div>
          <strong>{nome}</strong>
          <span>Pat. {patrimonio}</span>
          {e && <span className="dica">{e.comodatario_usuario_id === papel.id ? 'Com você' : `Com ${String(e.comodatario_nome)}`}</span>}
        </div>
      </section>
      <form className="formulario" onSubmit={(ev) => void registrar(ev)} data-testid="form-problema">
        <b>O que aconteceu?</b>
        <div className="grade-opcoes">
          {TIPOS_OCORRENCIA.map((t) => (
            <button key={t} type="button" className={`chip${tipo === t ? ' ativo' : ''}`} aria-pressed={tipo === t} onClick={() => setTipo(t)}>
              {ROTULO_OCORRENCIA[t]}
            </button>
          ))}
        </div>
        {tipo && (
          <>
            {foto && <MiniaturaBlob blob={foto.miniatura} alt="Foto do problema" tamanho={120} />}
            <BotaoFoto className="botao-secundario" aoEscolher={(f) => void comprimirFoto(f).then(setFoto)}>
              <Icone nome="camera" /> {ehPerda(tipo) ? 'Foto do lugar (se tiver)' : 'Foto do problema'}
            </BotaoFoto>
            {tipo === 'furtado' && (
              <>
                <EscolherBoletim pronto={!!boletim} aoEscolher={(blob, n) => setBoletim({ blob, nome: n })} />
                {!boletim && <p className="dica">Ainda não tem o boletim? Avise agora e anexe depois.</p>}
              </>
            )}
            <label>
              Como aconteceu
              <textarea required className="texto-curto" rows={3} value={relato} onChange={(ev) => setRelato(ev.target.value)} />
            </label>
            <label>
              Onde (opcional)
              <input value={local} onChange={(ev) => setLocal(ev.target.value)} />
            </label>
            {e && <p className="mensagem alerta">{ehPerda(tipo) ? 'A pessoa só volta a pegar material quando o almoxarifado liberar.' : 'Devolva o bem ao almoxarifado para poder pegar outro material.'}</p>}
          </>
        )}
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <button className="botao-principal" disabled={salvando}>
          <Icone nome="aviso" /> {salvando ? 'Salvando…' : 'Registrar o problema'}
        </button>
      </form>
    </Tela>
  );
}

export function DetalheOcorrencia() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { db, repo, sessao, online } = useApp();
  const papel = usePapelAlmox();
  const dados = usePatrimonio();
  const naFila = useLiveQuery(() => db._arquivos.where('registro_id').equals(id).filter((a) => a.campo === 'boletim').count(), [db, id]);
  const { acao, ocupado, erro, setErro } = useAcaoAlmox();
  const [motivo, setMotivo] = useState('');
  const [msg, setMsg] = useState(params.get('novo') ? 'Problema registrado. O almoxarifado é avisado.' : '');
  useMarcarVisto(`almox_ocorrencia:${id}:`);
  if (!dados) return <Tela titulo="Ocorrência"><p className="vazio">Carregando…</p></Tela>;
  const o = dados.ocorrencias.find((x) => x.id === id);
  if (!o) return <Tela titulo="Ocorrência"><p className="vazio">Ocorrência não encontrada.</p></Tela>;
  const aberta = o.situacao !== 'resolvida';
  const perda = ehPerda(o.tipo);
  const temBoletim = !!o.boletim || !!naFila;
  const minha = o.usuario_id === papel.id;
  const e = dados.emprestimos.find((x) => x.id === o.emprestimo_id);

  async function verBoletim() {
    try {
      const r = await fetch(`${sessao!.servidor.replace(/\/$/, '')}/api/crads/arquivo/almox_ocorrencia/${id}/boletim`, { headers: { authorization: sessao!.token } });
      if (!r.ok) throw new Error();
      const blob = await r.blob();
      baixar(blob, `boletim-${String(o!.codigo)}.${blob.type.includes('pdf') ? 'pdf' : 'jpg'}`);
    } catch {
      setErro('Não foi possível abrir o boletim. Confira a internet.');
    }
  }
  async function liberar() {
    if (!motivo.trim()) return setErro('Escreva o motivo da liberação.');
    if (await acao(`ocorrencia/${id}/liberar`, { motivo })) setMsg(o!.usuario_nome ? `${String(o!.usuario_nome)} pode pegar material de novo.` : 'Ocorrência encerrada.');
  }

  return (
    <Tela titulo={`Ocorrência ${String(o.codigo ?? '')}`}>
      {msg && <p className="mensagem">{msg}</p>}
      <section className="cartao" data-testid="ficha-ocorrencia">
        <p>
          <span className={`selo${aberta ? ' comprar' : ' ok'}`}>{aberta ? 'Em aberto' : 'Resolvida'}</span> <b>{ROTULO_OCORRENCIA[String(o.tipo)]}</b>
        </p>
        <p>
          {papel.veTudo ? <Link to={`/almoxarifado/bens/${String(o.bem_id)}`}>{String(o.bem_nome)}</Link> : <b>{String(o.bem_nome)}</b>} · Pat. {String(o.patrimonio)}
        </p>
        {(Boolean(o.foto) || Boolean(o.miniatura) || params.get('novo')) && <FotoItem item={o} colecao="almox_ocorrencia" tamanho={160} />}
        <p>{String(o.relato)}</p>
        <ul className="rastro-pedido">
          <li>{o.usuario_nome ? `Estava com ${String(o.usuario_nome)}` : 'Estava no almoxarifado'}</li>
          {Boolean(o.local) && <li>Onde: {String(o.local)}</li>}
          <li>
            Avisado em {dataHoraBR(o.criado_no_aparelho_em)} por {String(o.registrado_por_nome ?? '')}
          </li>
          {!aberta && (
            <li>
              Resolvida em {dataHoraBR(o.resolvido_em)} por {String(o.resolvido_por_nome)}: {String(o.resolucao)}
            </li>
          )}
        </ul>
      </section>
      {o.boletim ? (
        <button type="button" className="botao-secundario" onClick={() => void verBoletim()}>
          <Icone nome="baixar" /> Ver o boletim
        </button>
      ) : (
        o.tipo === 'furtado' && aberta && (minha || papel.patrimonio) && <EscolherBoletim pronto={temBoletim} aoEscolher={(b, n) => void repo.anexarArquivo('almox_ocorrencia', id, 'boletim', b, n).then(() => setMsg('Boletim anexado.'))} />
      )}
      {aberta && e && (
        <Link className={papel.patrimonio && !perda ? 'botao-principal' : 'botao-secundario'} to={`/almoxarifado/emprestimos/${e.id}`}>
          {papel.patrimonio && !minha ? (perda ? 'O bem apareceu: receber de volta' : 'Receber de volta') : 'Ver o empréstimo'}
        </Link>
      )}
      {aberta && perda && papel.patrimonio && !minha && (
        <section className="cartao formulario" data-testid="liberar-pessoa">
          <h2>{o.usuario_nome ? 'Liberar a pessoa' : 'Encerrar'}</h2>
          {o.tipo === 'furtado' && !temBoletim && <p className="mensagem alerta">Falta o boletim de ocorrência.</p>}
          <label>
            Motivo
            <input value={motivo} onChange={(x) => setMotivo(x.target.value)} />
          </label>
          <button type="button" className="botao-principal" disabled={ocupado || !online} onClick={() => void liberar()}>
            <Icone nome="certo" /> {o.usuario_nome ? 'Liberar' : 'Encerrar'}
          </button>
        </section>
      )}
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
    </Tela>
  );
}

export function PendenciasBens() {
  const papel = usePapelAlmox();
  const dados = usePatrimonio();
  const [gerando, setGerando] = useState(false);
  if (!papel.veTudo) return <Tela titulo="Pendências"><p className="mensagem alerta">As pendências são do almoxarife, do grupo gestor e do administrador.</p></Tela>;
  if (!dados) return <Tela titulo="Pendências"><p className="vazio">Carregando…</p></Tela>;
  const pend = dados.pendencias;
  const n = (t: string) => pend.filter((p) => p.tipo === t).length;
  const pessoas = new Map(pend.map((p) => [p.usuario_id, p.usuario_nome]));
  // problema de bem que estava no almoxarifado: não bloqueia ninguém, mas espera solução
  const nas = new Set(pend.map((p) => p.ocorrencia_id));
  const soltas = dados.ocorrencias.filter((o) => o.situacao !== 'resolvida' && !nas.has(o.id));

  async function pdf() {
    setGerando(true);
    try {
      const { pdfAlmox } = await import('./RelatoriosAlmox');
      baixar(await pdfAlmox(relatorioPatrimonio('emprestimos', { ...dados!, hoje: diaNoTocantins() }), 'Pendências de hoje e todos os empréstimos'), `pendencias-patrimonio-${diaNoTocantins()}.pdf`);
    } finally {
      setGerando(false);
    }
  }

  return (
    <Tela titulo="Pendências">
      <ul className="indicadores tres" data-testid="cartoes-pendencias">
        {(
          [
            [n('atrasado'), 'atrasados'],
            [n('quebrado'), 'quebrados sem devolver'],
            [n('perdido'), 'perdidos ou furtados'],
          ] as const
        ).map(([q, r]) => (
          <li key={r}>
            <strong className={q ? 'erro-texto' : undefined}>{q}</strong>
            <span>{r}</span>
          </li>
        ))}
      </ul>
      {pessoas.size > 0 && (
        <div className="bloqueio" data-testid="pessoas-bloqueadas">
          <b>
            <Icone nome="aviso" /> Saída bloqueada
          </b>
          {[...pessoas].map(([u, nome]) => (
            <p key={u}>
              <Link to={`/almoxarifado/historico/${u}`}>{nome}</Link>
            </p>
          ))}
          <p className="dica explica">Não leva bem nem material (só EPI) até devolver. Perda ou furto: até o almoxarifado liberar.</p>
        </div>
      )}
      {pend.length + soltas.length ? (
        <ul className="lista" data-testid="lista-pendencias">
          {pend.map((p) => (
            <li key={`${p.emprestimo_id}${p.bem_id}${p.tipo}`}>
              <Link className="item-almox" to={p.ocorrencia_id ? `/almoxarifado/ocorrencias/${p.ocorrencia_id}` : `/almoxarifado/emprestimos/${p.emprestimo_id}`}>
                {p.foto && <img className="miniatura" src={p.foto} alt="" width={72} height={72} />}
                <div className="item-almox-texto">
                  <strong>{p.nome}</strong>
                  <span>Pat. {p.patrimonio}</span>
                  <span className="dica">Com {p.usuario_nome}</span>
                  <span className="selo comprar">
                    {ROTULO_PENDENCIA[p.tipo]} · {contarDias(p.dias)}
                  </span>
                  <span className="rastro">{[p.emprestimo_codigo, p.ocorrencia_codigo].filter(Boolean).join(' · ')}</span>
                </div>
              </Link>
            </li>
          ))}
          {soltas.map((o) => (
            <li key={o.id}>
              <Link className="item-almox" to={`/almoxarifado/ocorrencias/${o.id}`}>
                <FotoItem item={o} colecao="almox_ocorrencia" />
                <div className="item-almox-texto">
                  <strong>{String(o.bem_nome)}</strong>
                  <span>Pat. {String(o.patrimonio)}</span>
                  <span className="dica">No almoxarifado</span>
                  <span className="selo comprar">{ROTULO_OCORRENCIA[String(o.tipo)]}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="vazio">Nenhuma pendência.</p>
      )}
      <TotalDaLista partes={[contar(pend.length + soltas.length, 'pendência'), pessoas.size ? contar(pessoas.size, 'pessoa bloqueada', 'pessoas bloqueadas') : '']} testid="total-pendencias" />
      <button className="botao-secundario" disabled={gerando} onClick={() => void pdf()}>
        <Icone nome="baixar" /> {gerando ? 'Gerando…' : 'Relatório em PDF'}
      </button>
    </Tela>
  );
}

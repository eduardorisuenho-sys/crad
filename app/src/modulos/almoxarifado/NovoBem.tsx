/** Cadastrar um bem com plaqueta (a IA lê o número e o nome na foto) ou trazer a lista oficial de patrimônio. */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CATEGORIAS_ALMOX, chavePatrimonio, contar, ESTADOS_BEM, lerCsv, lerListaPatrimonio, lerXlsx, normalizarBusca, numeroPatrimonio, ROTULO_CATEGORIA_ALMOX, ROTULO_ESTADO_BEM, type LinhaPatrimonio } from '@crads/dominio';
import { BotaoFoto } from '../../componentes/BotaoFoto';
import { Icone } from '../../componentes/Icone';
import { MiniaturaBlob } from '../../componentes/Miniatura';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { comprimirFoto } from '../../plataforma/imagem';
import { identificarPelaFoto } from './api';
import { usePapelAlmox } from './dados';
import { usePatrimonio } from './dadosPatrimonio';

const LOCAL_PADRAO = 'Almoxarifado Central';
type Campo = 'patrimonio' | 'nome' | 'descricao' | 'categoria' | 'local' | 'estado';

export function NovoBem() {
  const { db, repo, sessao, online } = useApp();
  const papel = usePapelAlmox();
  const dados = usePatrimonio();
  const navegar = useNavigate();
  const vindo = useLocation().state as { foto?: Blob } | null;
  const [foto, setFoto] = useState<{ foto: Blob; miniatura: Blob } | null>(null);
  const [v, setV] = useState<Record<Campo, string>>({ patrimonio: '', nome: '', descricao: '', categoria: '', local: LOCAL_PADRAO, estado: 'bom' });
  const tocados = useRef(new Set<string>());
  const [daIa, setDaIa] = useState<Set<string>>(new Set());
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');
  const [lendo, setLendo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const vez = useRef(0);

  const mudar = (c: Campo, valor: string) => {
    tocados.current.add(c);
    setDaIa((s) => new Set([...s].filter((x) => x !== c)));
    setV((x) => ({ ...x, [c]: valor }));
  };

  async function escolher(f: Blob) {
    setErro('');
    const c = await comprimirFoto(f, 1280, 0.75);
    setFoto({ foto: c.foto, miniatura: c.miniatura });
    if (!online) return setAviso('Sem internet: escreva os dados você mesmo.');
    const minha = ++vez.current;
    setLendo(true);
    setAviso('');
    const r = await identificarPelaFoto(sessao, c.foto);
    if (minha !== vez.current) return;
    setLendo(false);
    if (!r.ok) return setAviso(`Não deu para ler a foto agora. Escreva você mesmo.${r.mensagem ? ` (${r.mensagem})` : ''}`);
    const novos: Partial<Record<Campo, string>> = {};
    for (const k of ['patrimonio', 'nome', 'descricao', 'categoria'] as const) {
      const valor = String(r[k] ?? '');
      if (valor && !tocados.current.has(k) && (k !== 'categoria' || (CATEGORIAS_ALMOX as readonly string[]).includes(valor))) novos[k] = valor;
    }
    setV((x) => ({ ...x, ...novos }));
    setDaIa(new Set(Object.keys(novos)));
    setAviso(r.patrimonio ? 'Confira o número com a plaqueta.' : 'Não deu para ler a plaqueta. Escreva o número.');
  }
  // veio do cadastro de item: a foto já foi tirada
  useEffect(() => {
    if (vindo?.foto) void escolher(vindo.foto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chave = chavePatrimonio(v.patrimonio);
  const repetido = chave ? dados?.bens.find((b) => b.patrimonio_chave === chave) : undefined;

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    if (!foto) return setErro('Tire a foto do bem.');
    if (!chave) return setErro('Escreva o número da plaqueta.');
    if (repetido) return setErro(`Este número já está cadastrado: ${String(repetido.nome)}.`);
    if (!v.nome.trim()) return setErro('Escreva o nome do bem.');
    setSalvando(true);
    try {
      const b = await repo.salvar('almox_bem', {
        patrimonio: numeroPatrimonio(v.patrimonio),
        patrimonio_chave: chave,
        nome: v.nome.trim(),
        nome_busca: normalizarBusca(v.nome),
        descricao: v.descricao.trim(),
        categoria: v.categoria || 'outro',
        estado: v.estado,
        situacao: v.estado === 'quebrado' ? 'manutencao' : 'disponivel',
        local: v.local.trim() || LOCAL_PADRAO,
        origem: 'foto',
        cadastrado_por_nome: papel.nome,
      });
      await db._miniaturas.put({ id: b.id, blob: foto.miniatura });
      await repo.anexarArquivo('almox_bem', b.id, 'foto', foto.foto, 'bem.jpg');
      await repo.anexarArquivo('almox_bem', b.id, 'miniatura', foto.miniatura, 'bem-mini.jpg');
      navegar(`/almoxarifado/bens/${b.id}?novo=1`, { replace: true });
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  if (!papel.patrimonio) return <Tela titulo="Cadastrar bem"><p className="mensagem alerta">Só o almoxarife cadastra bens.</p></Tela>;
  const classe = (c: Campo) => (daIa.has(c) ? 'campo-ia' : undefined);
  return (
    <Tela titulo="Cadastrar bem">
      <section className="cartao foto-item-novo">
        {foto ? <MiniaturaBlob blob={foto.miniatura} alt="Foto do bem" tamanho={140} /> : <p className="dica">Mostre o bem com a plaqueta. Sem pessoas nem documentos: a foto vai para a IA do Google.</p>}
        <BotaoFoto aoEscolher={(f) => void escolher(f)} className={foto ? 'botao-secundario' : 'botao-grande verde'}>
          <Icone nome="camera" /> {foto ? 'Tirar outra foto' : 'Tirar foto do bem'}
        </BotaoFoto>
        {lendo && <p className="mensagem">Lendo a plaqueta…</p>}
        {aviso && (
          <p className="mensagem alerta" data-testid="aviso-ia">
            {aviso}
          </p>
        )}
      </section>
      <form className="formulario" onSubmit={salvar} data-testid="form-bem">
        <label>
          Número da plaqueta
          <input className={`numero-plaqueta ${classe('patrimonio') ?? ''}`} required inputMode="numeric" value={v.patrimonio} onChange={(e) => mudar('patrimonio', e.target.value)} placeholder="Ex.: 004512" />
        </label>
        {repetido && (
          <p className="mensagem alerta">
            Já cadastrado: <Link to={`/almoxarifado/bens/${repetido.id}`}>{String(repetido.nome)}</Link>
          </p>
        )}
        <label>
          Nome do bem
          <input className={classe('nome')} required value={v.nome} onChange={(e) => mudar('nome', e.target.value)} placeholder="Ex.: Roçadeira a gasolina" />
        </label>
        <label>
          Descrição (opcional)
          <textarea className={`texto-curto ${classe('descricao') ?? ''}`} rows={2} value={v.descricao} onChange={(e) => mudar('descricao', e.target.value)} />
        </label>
        <div className="duas-colunas">
          <label>
            Categoria
            <select className={classe('categoria')} value={v.categoria} onChange={(e) => mudar('categoria', e.target.value)}>
              <option value="">Escolha</option>
              {CATEGORIAS_ALMOX.map((c) => (
                <option key={c} value={c}>
                  {ROTULO_CATEGORIA_ALMOX[c]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Estado
            <select value={v.estado} onChange={(e) => mudar('estado', e.target.value)}>
              {ESTADOS_BEM.map((s) => (
                <option key={s} value={s}>
                  {ROTULO_ESTADO_BEM[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Onde está
          <input value={v.local} onChange={(e) => mudar('local', e.target.value)} />
        </label>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <button className="botao-principal" disabled={salvando}>
          <Icone nome="certo" /> {salvando ? 'Salvando…' : 'Salvar bem'}
        </button>
      </form>
    </Tela>
  );
}

export function ListaOficial() {
  const { repo } = useApp();
  const papel = usePapelAlmox();
  const dados = usePatrimonio();
  const [lida, setLida] = useState<ReturnType<typeof lerListaPatrimonio> | null>(null);
  const [erro, setErro] = useState('');
  const [feitos, setFeitos] = useState(0);
  const [estado, setEstado] = useState<'' | 'gravando' | 'pronto'>('');
  if (!papel.patrimonio) return <Tela titulo="Lista oficial"><p className="mensagem alerta">Só o almoxarife cadastra bens.</p></Tela>;

  const jaTem = new Set((dados?.bens ?? []).map((b) => String(b.patrimonio_chave)));
  const novos = estado ? [] : (lida?.bens ?? []).filter((b) => !jaTem.has(chavePatrimonio(b.patrimonio)));

  async function ler(f: File) {
    setErro('');
    setEstado('');
    setLida(null);
    try {
      const abas = /\.csv$/i.test(f.name) ? lerCsv(await f.text()) : lerXlsx(new Uint8Array(await f.arrayBuffer()));
      const lidas = abas.map((a) => lerListaPatrimonio(a.linhas)).sort((a, b) => b.bens.length - a.bens.length)[0];
      if (!lidas || lidas.erro || !lidas.bens.length) return setErro(lidas?.erro ?? 'A planilha está vazia.');
      setLida(lidas);
    } catch {
      setErro('Não consegui abrir. Use Excel (.xlsx) ou CSV.');
    }
  }
  async function gravar(bens: LinhaPatrimonio[]) {
    setEstado('gravando');
    setFeitos(0);
    try {
      for (const b of bens) {
        await repo.salvar('almox_bem', { patrimonio: b.patrimonio, patrimonio_chave: chavePatrimonio(b.patrimonio), nome: b.nome, nome_busca: normalizarBusca(b.nome), categoria: 'outro', estado: b.estado, situacao: b.estado === 'quebrado' ? 'manutencao' : 'disponivel', local: b.local || LOCAL_PADRAO, origem: 'lista', cadastrado_por_nome: papel.nome });
        setFeitos((n) => n + 1);
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Parou no meio. Anexe a planilha de novo: só entram os que faltam.');
    }
    setEstado('pronto');
  }

  return (
    <Tela titulo="Lista oficial">
      <section className="cartao formulario">
        <p>
          A planilha precisa de duas colunas: <b>número do patrimônio</b> e <b>descrição</b>. Local e estado são opcionais.
        </p>
        <label className="botao-secundario" role="button">
          <Icone nome="baixar" /> Escolher a planilha
          <input
            type="file"
            hidden
            accept=".xlsx,.csv"
            data-testid="planilha-patrimonio"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void ler(f);
            }}
          />
        </label>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
      </section>
      {lida && !estado && (
        <section className="cartao" data-testid="previa-patrimonio">
          <h2>{contar(novos.length, 'bem novo', 'bens novos')}</h2>
          <p className="dica">
            {[lida.bens.length - novos.length && `${lida.bens.length - novos.length} já cadastrados`, lida.repetidos && contar(lida.repetidos, 'número repetido na planilha', 'números repetidos na planilha'), lida.semNumero && `${lida.semNumero} sem número (ficam de fora)`].filter(Boolean).join(' · ')}
          </p>
          <ul className="rastro-pedido">
            {novos.slice(0, 8).map((b) => (
              <li key={b.patrimonio}>
                <b>{b.patrimonio}</b> · {b.nome}
              </li>
            ))}
            {novos.length > 8 && <li>e mais {novos.length - 8}</li>}
          </ul>
          <button className="botao-principal" disabled={!novos.length || !dados} onClick={() => void gravar(novos)}>
            <Icone nome="certo" /> Cadastrar {novos.length}
          </button>
        </section>
      )}
      {estado && (
        <>
          <p className="mensagem" data-testid="lista-gravada">
            {estado === 'gravando' ? `Cadastrando… ${feitos}` : `${contar(feitos, 'bem cadastrado', 'bens cadastrados')}. Falta a foto de cada um.`}
          </p>
          {estado === 'pronto' && (
            <Link className="botao-principal" to="/almoxarifado/patrimonio?ver=semfoto">
              Ver os que faltam foto
            </Link>
          )}
        </>
      )}
    </Tela>
  );
}

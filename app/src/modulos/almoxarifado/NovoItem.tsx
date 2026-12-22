/**
 * Cadastrar item pela foto: a IA começa sozinha logo depois da foto e preenche
 * nome, descrição, categoria e unidade (em azul, para conferir). A pessoa só põe
 * a quantidade. Se a IA não conseguir (sem internet, limite do dia, foto ruim,
 * mais de 15 s), os campos ficam para preencher à mão. Tudo pode ser editado a
 * qualquer momento, e a IA nunca troca o que a pessoa já escreveu.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CATEGORIAS_ALMOX, normalizarBusca, ROTULO_CATEGORIA_ALMOX, UNIDADES_ALMOX } from '@crads/dominio';
import { BotaoFoto } from '../../componentes/BotaoFoto';
import { Icone } from '../../componentes/Icone';
import { MiniaturaBlob } from '../../componentes/Miniatura';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { CAMPO_DECIMAL, lerNumero } from '../../plataforma/numero';
import { comprimirFoto } from '../../plataforma/imagem';
import { identificarPelaFoto } from './api';
import { useAlmox, usePapelAlmox } from './dados';

type Campo = 'nome' | 'descricao' | 'categoria' | 'unidade';
type Estado = 'sem_foto' | 'identificando' | 'ia_ok' | 'manual';

export function NovoItem() {
  const { db, repo, sessao, online } = useApp();
  const papel = usePapelAlmox();
  const dados = useAlmox();
  const navegar = useNavigate();
  const [foto, setFoto] = useState<{ foto: Blob; miniatura: Blob } | null>(null);
  const [estado, setEstado] = useState<Estado>('sem_foto');
  const [aviso, setAviso] = useState('');
  const [plaqueta, setPlaqueta] = useState('');
  const [v, setV] = useState({ nome: '', descricao: '', categoria: '', unidade: 'unidade', quantidade: '', minimo: '', local: '' });
  // o que a pessoa já mexeu (a IA não troca) e o que veio da IA (fica azul até a pessoa editar)
  const tocados = useRef(new Set<string>());
  const [daIa, setDaIa] = useState<Set<Campo>>(new Set());
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const vez = useRef(0);
  // compra aprovada que chegou: os dados do pedido já vêm escritos
  const [params] = useSearchParams();
  const compra = dados?.compras.find((c) => c.id === params.get('compra') && c.situacao === 'aprovado');
  const compraId = compra?.id;
  useEffect(() => {
    if (!compra) return;
    for (const c of ['nome', 'descricao', 'unidade', 'quantidade']) tocados.current.add(c);
    setV((x) => ({ ...x, nome: String(compra.nome ?? ''), descricao: String(compra.descricao ?? ''), unidade: String(compra.unidade ?? '') || 'unidade', quantidade: String(compra.quantidade ?? '').replace('.', ',') }));
    // só quando abre: depois a pessoa pode mudar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compraId]);

  const mudar = (campo: keyof typeof v, valor: string) => {
    tocados.current.add(campo);
    setDaIa((s) => {
      const n = new Set(s);
      n.delete(campo as Campo);
      return n;
    });
    setV((x) => ({ ...x, [campo]: valor }));
  };

  async function escolher(arquivo: File) {
    setErro('');
    const c = await comprimirFoto(arquivo, 1024, 0.7);
    setFoto({ foto: c.foto, miniatura: c.miniatura });
    await identificar(c.foto);
  }

  async function identificar(imagem: Blob) {
    const minha = ++vez.current;
    if (!online) {
      setEstado('manual');
      setAviso('Sem internet: a IA não pode identificar agora. Preencha você mesmo.');
      return;
    }
    setEstado('identificando');
    setAviso('');
    const r = await identificarPelaFoto(sessao, imagem);
    if (minha !== vez.current) return; // outra foto foi escolhida no meio
    if (!r.ok) {
      setEstado('manual');
      setAviso(`Não deu para identificar agora. Preencha você mesmo.${r.mensagem ? ` (${r.mensagem})` : ''}`);
      return;
    }
    const preenchidos = new Set<Campo>();
    setV((x) => {
      const n = { ...x };
      for (const c of ['nome', 'descricao', 'categoria', 'unidade'] as Campo[]) {
        const valor = String(r[c] ?? '');
        if (!valor || tocados.current.has(c)) continue;
        if (c === 'categoria' && !(CATEGORIAS_ALMOX as readonly string[]).includes(valor)) continue;
        n[c] = valor;
        preenchidos.add(c);
      }
      return n;
    });
    setDaIa(preenchidos);
    setPlaqueta(String(r.patrimonio ?? ''));
    setEstado('ia_ok');
    setAviso(r.certeza === 'baixa' ? 'A IA não tem certeza: confira com atenção.' : 'A IA preencheu os campos em azul. Confira e corrija se precisar.');
  }

  const repetido = v.nome.trim() && dados?.itens.find((i) => normalizarBusca(i.nome) === normalizarBusca(v.nome));

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    const q = lerNumero(v.quantidade);
    const minimo = v.minimo.trim() ? lerNumero(v.minimo) : 0;
    if (!foto) return setErro('Todo item precisa de foto: tire ou anexe a foto do item.');
    if (!v.nome.trim()) return setErro('Escreva o nome do item.');
    if (q === null || q < 0) return setErro('Escreva a quantidade (0 se ainda não tem).');
    if (minimo === null || minimo < 0) return setErro('Confira o mínimo.');
    if (compra && !q) return setErro('Escreva quanto chegou.');
    setSalvando(true);
    try {
      const preenchido = estado === 'ia_ok' ? 'ia' : 'manual';
      const item = await repo.salvar('almox_item', {
        codigo: await repo.codigoProvisorio('AL'),
        nome: v.nome.trim(),
        nome_busca: normalizarBusca(v.nome),
        descricao: v.descricao.trim(),
        categoria: v.categoria || 'outro',
        unidade: v.unidade || 'unidade',
        minimo,
        local: v.local.trim(),
        preenchido_por: preenchido,
        cadastrado_por_nome: papel.nome,
        ativo: true,
      });
      if (foto) {
        await db._miniaturas.put({ id: item.id, blob: foto.miniatura });
        await repo.anexarArquivo('almox_item', item.id, 'foto', foto.foto, 'item.jpg');
        await repo.anexarArquivo('almox_item', item.id, 'miniatura', foto.miniatura, 'item-mini.jpg');
      }
      if (q > 0)
        await repo.salvar('almox_mov', {
          codigo: await repo.codigoProvisorio('MA'),
          item_id: item.id,
          tipo: 'entrada',
          quantidade: q,
          item_nome: v.nome.trim(),
          unidade: v.unidade || 'unidade',
          motivo: compra ? `Compra ${String(compra.codigo ?? '')}, pedida por ${String(compra.solicitante_nome ?? '')}` : preenchido === 'ia' ? `Cadastro do item (IA, conferido por ${papel.nome})` : `Cadastro do item (preenchido por ${papel.nome})`,
          feito_por_nome: papel.nome,
        });
      if (compra) await repo.salvar('almox_compra', { situacao: 'comprado', item_id: item.id, comprado_em: new Date().toISOString(), comprado_por_nome: papel.nome }, compra.id);
      navegar(`/almoxarifado/itens/${item.id}?novo=1`, { replace: true });
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  if (!papel.almoxarife) return <Tela titulo="Cadastrar item"><p className="mensagem alerta">Só o almoxarife cadastra itens.</p></Tela>;
  const classe = (c: Campo) => (daIa.has(c) ? 'campo-ia' : undefined);

  return (
    <Tela titulo="Cadastrar item">
      <section className="cartao foto-item-novo">
        {foto ? <MiniaturaBlob blob={foto.miniatura} alt="Foto do item" tamanho={140} /> : <p className="dica">Fotografe só o objeto, sem pessoas nem documentos. A foto vai para a IA do Google identificar o item.</p>}
        <BotaoFoto aoEscolher={(f) => void escolher(f)} className={foto ? 'botao-secundario' : 'botao-grande verde'}>
          <Icone nome="camera" /> {foto ? 'Tirar outra foto' : 'Tirar foto do item'}
        </BotaoFoto>
        {estado === 'identificando' && (
          <p className="mensagem identificando" data-testid="ia-identificando">
            Identificando o item… Você já pode escrever a quantidade.
          </p>
        )}
        {aviso && (
          <p className={estado === 'manual' ? 'mensagem alerta' : 'mensagem'} data-testid="aviso-ia">
            {aviso}
          </p>
        )}
        {foto && plaqueta && papel.patrimonio && (
          <button type="button" className="fazer-almox" onClick={() => navegar('/almoxarifado/bens/novo', { state: { foto: foto.foto } })}>
            Tem plaqueta {plaqueta}: cadastrar como patrimônio <b aria-hidden="true">›</b>
          </button>
        )}
        {foto && estado === 'manual' && online && (
          <button type="button" className="botao-secundario" onClick={() => void identificar(foto.foto)} data-testid="ia-de-novo">
            <Icone nome="sincronizar" /> Identificar de novo
          </button>
        )}
      </section>

      <form className="formulario" onSubmit={salvar} data-testid="form-item">
        <label className="campo-quantidade">
          Quantidade
          <input {...CAMPO_DECIMAL} required value={v.quantidade} onChange={(e) => mudar('quantidade', e.target.value)} placeholder="Ex.: 12" aria-label="Quantidade" />
        </label>
        <label>
          Nome do item
          <input className={classe('nome')} required value={v.nome} onChange={(e) => mudar('nome', e.target.value)} placeholder="Ex.: Substrato para mudas 25 kg" />
        </label>
        {repetido && (
          <p className="mensagem alerta">
            Já existe um item com este nome: <Link to={`/almoxarifado/itens/${repetido.id}${compra ? `?comprei=${v.quantidade}&compra=${compra.id}` : ''}`}>{repetido.nome}</Link>. Para pôr mais quantidade, abra o item e registre uma entrada.
          </p>
        )}
        <label>
          Descrição (opcional)
          <textarea className={`texto-curto ${classe('descricao') ?? ''}`} rows={3} value={v.descricao} onChange={(e) => mudar('descricao', e.target.value)} />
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
            Unidade
            <input className={classe('unidade')} list="unidades-almox" value={v.unidade} onChange={(e) => mudar('unidade', e.target.value)} />
            <datalist id="unidades-almox">
              {UNIDADES_ALMOX.map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </label>
        </div>
        <div className="duas-colunas">
          <label>
            Mínimo (opcional)
            <input {...CAMPO_DECIMAL} value={v.minimo} onChange={(e) => mudar('minimo', e.target.value)} placeholder="Avisa para comprar" />
          </label>
          <label>
            Local (opcional)
            <input value={v.local} onChange={(e) => mudar('local', e.target.value)} placeholder="Ex.: Prateleira 2" />
          </label>
        </div>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <button className="botao-principal" disabled={salvando}>
          <Icone nome="certo" /> {salvando ? 'Salvando…' : 'Salvar item'}
        </button>
        <p className="dica explica">Fica registrado: o código do item, o código da entrada, a data, a hora e quem cadastrou.</p>
      </form>
    </Tela>
  );
}

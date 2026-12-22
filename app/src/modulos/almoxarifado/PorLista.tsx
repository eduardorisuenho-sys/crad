/**
 * Cadastro por lista: a pessoa escreve um item por linha ou anexa uma planilha
 * (Excel ou CSV). A IA completa nome, descrição, categoria, unidade e o termo
 * de busca da foto; o app busca fotos de uso livre (Wikimedia Commons e
 * Openverse). Todo item precisa de foto: a ilustrativa escolhida ou uma tirada
 * ou anexada pela pessoa.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIAS_ALMOX, lerCsv, lerXlsx, normalizarBusca, ROTULO_CATEGORIA_ALMOX, UNIDADES_ALMOX, type Aba } from '@crads/dominio';
import { BotaoFoto } from '../../componentes/BotaoFoto';
import { Icone } from '../../componentes/Icone';
import { MiniaturaBlob } from '../../componentes/Miniatura';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { comprimirFoto } from '../../plataforma/imagem';
import { CAMPO_DECIMAL, lerNumero } from '../../plataforma/numero';
import { chamarAlmox, type ImagemLivre } from './api';
import { useAlmox, usePapelAlmox } from './dados';

interface Linha {
  nome: string;
  descricao: string;
  categoria: string;
  unidade: string;
  quantidade: string;
  busca: string;
  imagens: ImagemLivre[];
  /** índice da foto ilustrativa escolhida (-1: nenhuma) */
  escolhida: number;
  propria?: { foto: Blob; miniatura: Blob };
  /** a IA olhou as fotos e deixou só as que mostram bem o objeto */
  conferidas: boolean;
  buscando: boolean;
  /** campos preenchidos pela IA (em azul até a pessoa mexer) */
  daIa: string[];
}

interface Entrada {
  nome: string;
  quantidade: string;
  unidade: string;
}

interface Classificado {
  original: string;
  nome: string;
  descricao: string;
  categoria: string;
  unidade: string;
  busca: string;
}

const texto = (v: unknown) => String(v ?? '').trim();

/** Lê a planilha: acha as colunas pelo cabeçalho (item/nome/material, quantidade, unidade); sem cabeçalho, A = item, B = quantidade, C = unidade. */
export function linhasDaPlanilha(abas: Aba[]): Entrada[] {
  const aba = abas.find((a) => a.linhas.some((l) => l.some((c) => texto(c)))) ?? abas[0];
  if (!aba) return [];
  const linhas = aba.linhas.filter((l) => l.some((c) => texto(c)));
  if (!linhas.length) return [];
  const cab = linhas[0].map((c) => normalizarBusca(texto(c)));
  const achar = (re: RegExp) => cab.findIndex((c) => re.test(c));
  let iNome = achar(/^(item|itens|nome|material|produto|descricao|descricao do item|especificacao)/);
  const iQtd = achar(/^(quant|qtd|qtde)/);
  const iUn = achar(/^(unid|un\b|medida)/);
  const temCabecalho = iNome >= 0 || iQtd >= 0;
  if (iNome < 0) iNome = 0;
  const corpo = temCabecalho ? linhas.slice(1) : linhas;
  return corpo
    .map((l) => ({ nome: texto(l[iNome]), quantidade: texto(l[iQtd >= 0 ? iQtd : temCabecalho ? -1 : 1]), unidade: texto(l[iUn >= 0 ? iUn : temCabecalho ? -1 : 2]).toLowerCase() }))
    .filter((e) => e.nome)
    .slice(0, 60);
}

export function PorLista() {
  const { sessao, repo, db, online } = useApp();
  const papel = usePapelAlmox();
  const dados = useAlmox();
  const navegar = useNavigate();
  const [textoLista, setTextoLista] = useState('');
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [etapa, setEtapa] = useState<'entrada' | 'preparando' | 'conferir'>('entrada');
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  if (!papel.almoxarife) return <Tela titulo="Cadastrar por lista"><p className="mensagem alerta">Só o almoxarife cadastra itens.</p></Tela>;

  const existe = (nome: string) => dados?.itens.some((i) => normalizarBusca(i.nome) === normalizarBusca(nome));
  const mudar = (k: number, m: Partial<Linha>) => setLinhas((ls) => ls.map((l, j) => (j === k ? { ...l, ...m, daIa: l.daIa.filter((c) => !(c in m)) } : l)));

  async function buscarFotos(k: number, nome: string, busca: string) {
    let imagens: ImagemLivre[] = [];
    let conferidas = false;
    setLinhas((ls) => ls.map((l, j) => (j === k ? { ...l, buscando: true } : l)));
    try {
      const r = await chamarAlmox<{ imagens: ImagemLivre[]; conferidas?: boolean }>(sessao, `imagens?q=${encodeURIComponent(nome)}&en=${encodeURIComponent(busca)}`);
      imagens = r.imagens.slice(0, 6);
      conferidas = !!r.conferidas;
    } catch {
      /* sem foto ilustrativa: a pessoa tira ou anexa */
    }
    setLinhas((ls) => ls.map((l, j) => (j === k ? { ...l, imagens, conferidas, escolhida: l.propria || !conferidas || !imagens.length ? -1 : 0, buscando: false } : l)));
  }

  async function preparar(entradas: Entrada[]) {
    setErro('');
    setAviso('');
    const unicas = entradas.filter((e, i) => entradas.findIndex((x) => normalizarBusca(x.nome) === normalizarBusca(e.nome)) === i).slice(0, 60);
    if (!unicas.length) return setErro('Escreva pelo menos um item (um por linha) ou anexe a planilha.');
    setEtapa('preparando');
    let ia: Classificado[] = [];
    if (online) {
      try {
        const r = await chamarAlmox<{ ok: boolean; itens: Classificado[]; mensagem?: string }>(sessao, 'classificar', { nomes: unicas.map((e) => e.nome) });
        if (r.ok) ia = r.itens;
        else setAviso(`A IA não completou a lista agora${r.mensagem ? ` (${r.mensagem})` : ''}. Confira categoria e unidade de cada item.`);
      } catch {
        setAviso('A IA não completou a lista agora. Confira categoria e unidade de cada item.');
      }
    } else setAviso('Sem internet: sem IA e sem fotos ilustrativas. Tire ou anexe a foto de cada item.');
    const novas: Linha[] = unicas.map((e, i) => {
      const c = ia[i];
      const unidadePlanilha = (UNIDADES_ALMOX as readonly string[]).includes(e.unidade) ? e.unidade : '';
      return {
        nome: c?.nome || e.nome,
        descricao: c?.descricao ?? '',
        categoria: c?.categoria ?? 'outro',
        unidade: unidadePlanilha || c?.unidade || 'unidade',
        quantidade: e.quantidade,
        busca: c?.busca ?? '',
        imagens: [],
        escolhida: -1,
        conferidas: false,
        buscando: online,
        daIa: c ? ['nome', 'descricao', 'categoria', ...(unidadePlanilha ? [] : ['unidade'])].filter((k) => k !== 'nome' || c.nome !== e.nome) : [],
      };
    });
    setLinhas(novas);
    setEtapa('conferir');
    if (!online) return;
    // duas de cada vez: os bancos de fotos e a IA grátis recusam muitos pedidos juntos
    let proxima = 0;
    const trabalhar = async () => {
      while (proxima < novas.length) {
        const k = proxima++;
        await buscarFotos(k, novas[k].nome, novas[k].busca);
      }
    };
    await Promise.all([trabalhar(), trabalhar()]);
  }

  async function lerArquivo(arquivo: File) {
    setErro('');
    try {
      const bytes = new Uint8Array(await arquivo.arrayBuffer());
      const abas = /\.csv$/i.test(arquivo.name) ? lerCsv(new TextDecoder().decode(bytes)) : lerXlsx(bytes);
      const entradas = linhasDaPlanilha(abas);
      if (!entradas.length) return setErro('Não achei itens na planilha. Ponha um item por linha na coluna "Item" (e, se quiser, "Quantidade" e "Unidade").');
      await preparar(entradas);
    } catch (e) {
      setEtapa('entrada');
      setErro(e instanceof Error ? e.message : 'Não foi possível ler a planilha.');
    }
  }

  async function fotoPropria(k: number, arquivo: File) {
    const c = await comprimirFoto(arquivo, 1024, 0.7);
    mudar(k, { propria: { foto: c.foto, miniatura: c.miniatura }, escolhida: -1 });
  }

  async function salvar() {
    setErro('');
    const validas = linhas.filter((l) => l.nome.trim());
    if (validas.some((l) => l.buscando)) return setErro('Espere as fotos terminarem de carregar.');
    const semFoto = validas.filter((l) => !l.propria && !(l.escolhida >= 0 && l.imagens[l.escolhida]));
    if (semFoto.length) return setErro(`Todo item precisa de foto. Escolha uma foto ilustrativa ou tire/anexe a foto de: ${semFoto.map((l) => l.nome).join(', ')}.`);
    const qtdRuim = validas.find((l) => l.quantidade.trim() && (lerNumero(l.quantidade) ?? -1) < 0);
    if (qtdRuim) return setErro(`Confira a quantidade de ${qtdRuim.nome}.`);
    setSalvando(true);
    try {
      for (const l of validas) {
        const img = !l.propria && l.escolhida >= 0 ? l.imagens[l.escolhida] : undefined;
        const item = await repo.salvar('almox_item', {
          codigo: await repo.codigoProvisorio('AL'),
          nome: l.nome.trim(),
          nome_busca: normalizarBusca(l.nome),
          descricao: l.descricao.trim(),
          categoria: l.categoria || 'outro',
          unidade: l.unidade || 'unidade',
          minimo: 0,
          local: '',
          foto_ilustrativa_url: img?.url ?? '',
          foto_credito: img?.credito ?? '',
          preenchido_por: 'lista',
          cadastrado_por_nome: papel.nome,
          ativo: true,
        });
        if (l.propria) {
          await db._miniaturas.put({ id: item.id, blob: l.propria.miniatura });
          await repo.anexarArquivo('almox_item', item.id, 'foto', l.propria.foto, 'item.jpg');
          await repo.anexarArquivo('almox_item', item.id, 'miniatura', l.propria.miniatura, 'item-mini.jpg');
        }
        const q = lerNumero(l.quantidade) ?? 0;
        if (q > 0)
          await repo.salvar('almox_mov', {
            codigo: await repo.codigoProvisorio('MA'),
            item_id: item.id,
            tipo: 'entrada',
            quantidade: q,
            item_nome: l.nome.trim(),
            unidade: l.unidade || 'unidade',
            motivo: `Cadastro por lista (${papel.nome})`,
            feito_por_nome: papel.nome,
          });
      }
      navegar('/almoxarifado?aba=tem', { replace: true });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  const ia = (l: Linha, campo: string) => (l.daIa.includes(campo) ? 'campo-ia' : undefined);

  return (
    <Tela titulo="Cadastrar por lista">
      {etapa === 'entrada' && (
        <>
          <section className="cartao formulario">
            <h2>Anexar planilha</h2>
            <p className="dica explica">Excel (.xlsx) ou CSV. Um item por linha, na coluna "Item". As colunas "Quantidade" e "Unidade" são opcionais.</p>
            <label className="botao-grande verde" role="button" data-testid="anexar-planilha-almox">
              <Icone nome="baixar" /> Anexar planilha (Excel ou CSV)
              <input type="file" accept=".xlsx,.xlsm,.csv" hidden onChange={(e) => e.target.files?.[0] && void lerArquivo(e.target.files[0])} />
            </label>
          </section>
          <section className="cartao formulario">
            <h2>Ou escreva a lista</h2>
            <label>
              Um item por linha
              <textarea className="texto-curto" rows={6} value={textoLista} onChange={(e) => setTextoLista(e.target.value)} placeholder={'Enxada\nLuva de raspa\nSubstrato 25 kg'} data-testid="texto-lista-almox" />
            </label>
            <button className="botao-principal" onClick={() => void preparar(textoLista.split('\n').map((nome) => ({ nome: nome.trim(), quantidade: '', unidade: '' })).filter((e) => e.nome))}>
              <Icone nome="lupa" /> Continuar
            </button>
          </section>
          <p className="dica explica">A IA completa categoria, unidade e descrição, e o app procura fotos de uso livre para cada item. Todo item precisa de foto: escolha uma ilustrativa ou tire/anexe a sua.</p>
        </>
      )}

      {etapa === 'preparando' && (
        <p className="mensagem identificando" data-testid="preparando-lista">
          A IA está completando a lista…
        </p>
      )}

      {etapa === 'conferir' && (
        <>
          {aviso && <p className="mensagem alerta">{aviso}</p>}
          <ul className="lista" data-testid="linhas-lista-almox">
            {linhas.map((l, k) => (
              <li key={k} className="cartao formulario linha-lista-almox" data-testid="linha-lista-almox">
                <label>
                  Item
                  <input className={ia(l, 'nome')} value={l.nome} onChange={(e) => mudar(k, { nome: e.target.value, busca: '' })} />
                </label>
                {existe(l.nome) && <p className="mensagem alerta">Já existe um item com este nome. Ele será cadastrado de novo.</p>}

                <div className="foto-escolhida-almox">
                  {l.propria ? (
                    <MiniaturaBlob blob={l.propria.miniatura} alt={`Foto de ${l.nome}`} tamanho={88} />
                  ) : l.escolhida >= 0 && l.imagens[l.escolhida] ? (
                    <span className="foto-ilustrativa">
                      <img className="miniatura" src={l.imagens[l.escolhida].url} alt={`Foto ilustrativa de ${l.nome}`} width={88} height={88} />
                      <small>ilustrativa</small>
                    </span>
                  ) : (
                    <span className="miniatura vazia icone-item" style={{ width: 88, height: 88 }} aria-hidden="true">
                      <Icone nome="caixa" tamanho={40} />
                    </span>
                  )}
                  <div className="foto-escolhida-texto">
                    {l.propria ? <strong>Foto sua</strong> : l.escolhida >= 0 && l.imagens[l.escolhida] ? <small className="dica">{l.imagens[l.escolhida].credito}</small> : <strong className="erro-texto">Falta a foto</strong>}
                    <BotaoFoto aoEscolher={(f) => void fotoPropria(k, f)} className="botao-secundario pequeno">
                      <Icone nome="camera" /> Tirar foto
                    </BotaoFoto>
                  </div>
                </div>

                {l.buscando && <p className="dica">Procurando e conferindo as fotos…</p>}
                {!l.buscando && l.imagens.length > 0 && (
                  <>
                    <small className="dica">{l.conferidas ? 'Ou escolha uma foto ilustrativa:' : 'Fotos ainda não conferidas pela IA. Toque em uma só se ela mostrar bem o item:'}</small>
                    <div className="fotos-lista-almox" role="radiogroup" aria-label={`Foto de ${l.nome}`}>
                      {l.imagens.map((img, j) => (
                        <button key={img.url} type="button" role="radio" aria-checked={!l.propria && l.escolhida === j} className={`foto-opcao${!l.propria && l.escolhida === j ? ' ativo' : ''}`} onClick={() => mudar(k, { escolhida: j, propria: undefined })}>
                          <img
                            src={img.url}
                            alt={`Opção ${j + 1}`}
                            loading="lazy"
                            onError={() => setLinhas((ls) => ls.map((x, i) => (i === k ? { ...x, imagens: x.imagens.filter((m) => m.url !== img.url), escolhida: x.escolhida === j ? (x.imagens.length > 1 ? 0 : -1) : x.escolhida > j ? x.escolhida - 1 : x.escolhida } : x)))}
                          />
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {!l.buscando && online && !l.imagens.length && !l.propria && <p className="dica">Não achei foto boa deste item. Tire ou anexe a foto.</p>}
                {!l.buscando && online && (
                  <button type="button" className="botao-secundario pequeno" onClick={() => void buscarFotos(k, l.nome, l.busca)}>
                    <Icone nome="lupa" /> Buscar fotos de novo
                  </button>
                )}

                <label>
                  Descrição (opcional)
                  <input className={ia(l, 'descricao')} value={l.descricao} onChange={(e) => mudar(k, { descricao: e.target.value })} />
                </label>
                <div className="duas-colunas">
                  <label>
                    Quantidade
                    <input {...CAMPO_DECIMAL} className="campo-quantidade" value={l.quantidade} onChange={(e) => mudar(k, { quantidade: e.target.value })} aria-label={`Quantidade de ${l.nome}`} />
                  </label>
                  <label>
                    Unidade
                    <select className={ia(l, 'unidade')} value={l.unidade} onChange={(e) => mudar(k, { unidade: e.target.value })}>
                      {[...new Set([l.unidade, ...UNIDADES_ALMOX])].map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  Categoria
                  <select className={ia(l, 'categoria')} value={l.categoria} onChange={(e) => mudar(k, { categoria: e.target.value })}>
                    {CATEGORIAS_ALMOX.map((c) => (
                      <option key={c} value={c}>
                        {ROTULO_CATEGORIA_ALMOX[c]}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" className="botao-secundario" onClick={() => setLinhas((ls) => ls.filter((_, j) => j !== k))}>
                  Tirar da lista
                </button>
              </li>
            ))}
          </ul>
          <p className="total-prontas">
            Total: <b>{linhas.length}</b> {linhas.length === 1 ? 'item' : 'itens'} · com foto: <b>{linhas.filter((l) => l.propria || (l.escolhida >= 0 && l.imagens[l.escolhida])).length}</b>
          </p>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <button className="botao-principal" disabled={salvando || !linhas.length} onClick={() => void salvar()}>
            <Icone nome="certo" /> {salvando ? 'Salvando…' : `Salvar ${linhas.length} ${linhas.length === 1 ? 'item' : 'itens'}`}
          </button>
          <button
            className="botao-secundario"
            onClick={() => {
              setLinhas([]);
              setEtapa('entrada');
            }}
          >
            Voltar à lista
          </button>
        </>
      )}
      {erro && etapa !== 'conferir' && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
    </Tela>
  );
}

/**
 * Cadastro por lista: a pessoa escreve um item por linha; o app busca fotos de uso
 * livre (Openverse) para cada um. Escolhe a foto, a unidade e a quantidade e salva
 * tudo de uma vez. A foto fica marcada como "ilustrativa".
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { normalizarBusca, UNIDADES_ALMOX } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { CAMPO_DECIMAL, lerNumero } from '../../plataforma/numero';
import { chamarAlmox, type ImagemLivre } from './api';
import { useAlmox, usePapelAlmox } from './dados';

interface Linha {
  nome: string;
  imagens: ImagemLivre[];
  escolhida: number;
  unidade: string;
  quantidade: string;
  buscando: boolean;
}

export function PorLista() {
  const { sessao, repo, online } = useApp();
  const papel = usePapelAlmox();
  const dados = useAlmox();
  const navegar = useNavigate();
  const [texto, setTexto] = useState('');
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  if (!papel.almoxarife) return <Tela titulo="Cadastrar por lista"><p className="mensagem alerta">Só o almoxarife cadastra itens.</p></Tela>;

  const existe = (nome: string) => dados?.itens.some((i) => normalizarBusca(i.nome) === normalizarBusca(nome));

  async function buscarFotos() {
    setErro('');
    const nomes = [...new Set(texto.split('\n').map((l) => l.trim()).filter(Boolean))].slice(0, 30);
    if (!nomes.length) return setErro('Escreva pelo menos um item (um por linha).');
    const novas: Linha[] = nomes.map((nome) => ({ nome, imagens: [], escolhida: online ? 0 : -1, unidade: 'unidade', quantidade: '', buscando: online }));
    setLinhas(novas);
    if (!online) return;
    await Promise.all(
      nomes.map(async (nome, k) => {
        let imagens: ImagemLivre[] = [];
        try {
          imagens = (await chamarAlmox<{ imagens: ImagemLivre[] }>(sessao, `imagens?q=${encodeURIComponent(nome)}`)).imagens.slice(0, 4);
        } catch {
          /* sem foto: segue sem */
        }
        setLinhas((ls) => ls.map((l, j) => (j === k ? { ...l, imagens, escolhida: imagens.length ? 0 : -1, buscando: false } : l)));
      }),
    );
  }

  const mudar = (k: number, m: Partial<Linha>) => setLinhas((ls) => ls.map((l, j) => (j === k ? { ...l, ...m } : l)));

  async function salvar() {
    setErro('');
    const validas = linhas.filter((l) => l.nome.trim());
    if (validas.some((l) => l.buscando)) return setErro('Espere as fotos terminarem de carregar.');
    setSalvando(true);
    try {
      for (const l of validas) {
        const img = l.escolhida >= 0 ? l.imagens[l.escolhida] : undefined;
        const item = await repo.salvar('almox_item', {
          codigo: await repo.codigoProvisorio('AL'),
          nome: l.nome.trim(),
          nome_busca: normalizarBusca(l.nome),
          descricao: '',
          categoria: 'outro',
          unidade: l.unidade,
          minimo: 0,
          local: '',
          foto_ilustrativa_url: img?.url ?? '',
          foto_credito: img?.credito ?? '',
          preenchido_por: 'lista',
          cadastrado_por_nome: papel.nome,
          ativo: true,
        });
        const q = lerNumero(l.quantidade) ?? 0;
        if (q > 0)
          await repo.salvar('almox_mov', {
            codigo: await repo.codigoProvisorio('MA'),
            item_id: item.id,
            tipo: 'entrada',
            quantidade: q,
            item_nome: l.nome.trim(),
            unidade: l.unidade,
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

  return (
    <Tela titulo="Cadastrar por lista">
      {!linhas.length ? (
        <section className="cartao formulario">
          <label>
            Um item por linha
            <textarea rows={8} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={'Enxada\nLuva de raspa\nSubstrato 25 kg'} data-testid="texto-lista-almox" />
          </label>
          <p className="dica">O app procura fotos de uso livre na internet para cada item. Depois é só escolher a foto e pôr a quantidade.</p>
          {!online && <p className="mensagem alerta">Sem internet: os itens entram sem foto. Dá para pôr a foto depois, na ficha do item.</p>}
          <button className="botao-principal" onClick={() => void buscarFotos()}>
            <Icone nome="lupa" /> {online ? 'Buscar fotos' : 'Continuar sem fotos'}
          </button>
        </section>
      ) : (
        <>
          <ul className="lista" data-testid="linhas-lista-almox">
            {linhas.map((l, k) => (
              <li key={k} className="cartao formulario linha-lista-almox">
                <label>
                  Item
                  <input value={l.nome} onChange={(e) => mudar(k, { nome: e.target.value })} />
                </label>
                {existe(l.nome) && <p className="mensagem alerta">Já existe um item com este nome. Ele será cadastrado de novo.</p>}
                {l.buscando && <p className="dica">Procurando fotos…</p>}
                {!l.buscando && l.imagens.length > 0 && (
                  <div className="fotos-lista-almox" role="radiogroup" aria-label={`Foto de ${l.nome}`}>
                    {l.imagens.map((img, j) => (
                      <button key={img.url} type="button" role="radio" aria-checked={l.escolhida === j} className={`foto-opcao${l.escolhida === j ? ' ativo' : ''}`} onClick={() => mudar(k, { escolhida: j })}>
                        <img src={img.url} alt={`Opção ${j + 1}`} loading="lazy" />
                      </button>
                    ))}
                    <button type="button" role="radio" aria-checked={l.escolhida === -1} className={`foto-opcao sem${l.escolhida === -1 ? ' ativo' : ''}`} onClick={() => mudar(k, { escolhida: -1 })}>
                      Sem foto
                    </button>
                  </div>
                )}
                {!l.buscando && online && !l.imagens.length && <p className="dica">Nenhuma foto livre encontrada. Dá para tirar a foto depois.</p>}
                {l.escolhida >= 0 && l.imagens[l.escolhida] && <small className="dica">Foto ilustrativa · {l.imagens[l.escolhida].credito}</small>}
                <div className="duas-colunas">
                  <label>
                    Quantidade
                    <input {...CAMPO_DECIMAL} className="campo-quantidade" value={l.quantidade} onChange={(e) => mudar(k, { quantidade: e.target.value })} aria-label={`Quantidade de ${l.nome}`} />
                  </label>
                  <label>
                    Unidade
                    <select value={l.unidade} onChange={(e) => mudar(k, { unidade: e.target.value })}>
                      {UNIDADES_ALMOX.map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <button type="button" className="botao-secundario" onClick={() => setLinhas((ls) => ls.filter((_, j) => j !== k))}>
                  Tirar da lista
                </button>
              </li>
            ))}
          </ul>
          <p className="total-prontas">
            Total: <b>{linhas.length}</b> {linhas.length === 1 ? 'item' : 'itens'}
          </p>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <button className="botao-principal" disabled={salvando || !linhas.length} onClick={() => void salvar()}>
            <Icone nome="certo" /> {salvando ? 'Salvando…' : `Salvar ${linhas.length} ${linhas.length === 1 ? 'item' : 'itens'}`}
          </button>
          <button className="botao-secundario" onClick={() => setLinhas([])}>
            Voltar à lista
          </button>
        </>
      )}
      {erro && !linhas.length && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
    </Tela>
  );
}

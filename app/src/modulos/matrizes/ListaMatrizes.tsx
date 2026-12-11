/** Matrizes do viveiro: busca, fila do gestor e metas por espécie. */
import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { metasPorEspecie, normalizarBusca, parametro, contar } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { escolherFoto, FotoDaLista, PARTES_MATRIZ, useFotosDe } from '../../componentes/FotoDaLista';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { TotalDaLista } from '../../componentes/TotalDaLista';

type Filtro = 'todas' | 'minhas' | 'metas';
export const ROTULO_CERTEZA: Record<string, string> = { certo: 'certo', provavel: 'provável', a_identificar: 'a identificar' };

export function ListaMatrizes() {
  const { db, repo, pode, sessao, viveiroId } = useApp();
  const [filtro, setFiltro] = useState<Filtro>(pode('validar_matriz') ? 'todas' : 'minhas');
  const [busca, setBusca] = useState('');
  const matrizes = useLiveQuery(() => repo.listar('matriz'), [repo, viveiroId]) ?? [];
  const nomes = useLiveQuery(async () => {
    const m = new Map<string, string>();
    for (const e of await db.colecao('especie').toArray()) m.set(e.id, String(e.nome_cientifico));
    for (const n of await db.colecao('nome_popular').toArray()) if (!n.excluido) m.set(`p:${n.especie_id}`, m.get(`p:${n.especie_id}`) ?? String(n.nome));
    return m;
  }, [db]);
  const parametros = useLiveQuery(() => db.colecao('parametro').toArray(), [db]) ?? [];
  const meta = parametro<number>(parametros, 'meta_matrizes_por_especie', viveiroId);

  const nome = (id?: unknown) => (id ? nomes?.get(`p:${id}`) ?? nomes?.get(String(id)) ?? '' : '');
  const lista = useMemo(() => {
    let l = [...matrizes].sort((a, b) => String(b.codigo).localeCompare(String(a.codigo)));
    if (filtro === 'minhas') l = l.filter((m) => m.criado_por === sessao?.id || m.versao === 0);
    if (busca) {
      const q = normalizarBusca(busca);
      l = l.filter((m) => normalizarBusca(`${m.codigo} ${nome(m.especie_id)} ${nomes?.get(String(m.especie_id)) ?? ''}`).includes(q));
    }
    return l;
  }, [matrizes, filtro, busca, nomes]); // eslint-disable-line react-hooks/exhaustive-deps
  const metas = useMemo(() => metasPorEspecie(matrizes as never, meta), [matrizes, meta]);

  // foto do tronco no começo de cada matriz (sem foto, o desenho)
  const fotos = useFotosDe(lista.map((m) => m.id));
  return (
    <Tela titulo="Árvores">
      <div className="acoes">
        {pode('cadastrar_matriz') && (
          <Link to="/matrizes/nova" className="botao-principal">
            <Icone nome="mais" /> Cadastrar árvore
          </Link>
        )}
        <Link to="/ler-qr" className="botao-secundario" aria-label="Ler QR code">
          <Icone nome="catalogo" /> Ler QR
        </Link>
      </div>
      <div className="filtros">
        <button className={`chip ${filtro === 'minhas' ? 'ativo' : ''}`} onClick={() => setFiltro('minhas')}>
          Minhas
        </button>
        <button className={`chip ${filtro === 'todas' ? 'ativo' : ''}`} onClick={() => setFiltro('todas')}>
          Todas ({matrizes.length})
        </button>
        <button className={`chip ${filtro === 'metas' ? 'ativo' : ''}`} onClick={() => setFiltro('metas')}>
          Metas
        </button>
      </div>

      {filtro === 'metas' ? (
        <>
        <ul className="lista">
          <li className="dica">Meta: {meta} árvores por espécie.</li>
          {metas.map((m) => (
            <li key={m.especie_id} className="item-lista">
              <div>
                <strong>{nome(m.especie_id)}</strong>
                <progress max={m.meta} value={m.matrizes} aria-label={`${m.matrizes} de ${m.meta}`} />
              </div>
              <span className={m.faltam ? 'selo' : 'selo ok'}>
                {m.matrizes}/{m.meta}
              </span>
            </li>
          ))}
          {!metas.length && <li className="vazio">Nenhuma árvore com espécie definida.</li>}
        </ul>
        <TotalDaLista partes={[contar(metas.length, 'espécie'), contar(metas.reduce((s, m) => s + Number(m.matrizes ?? 0), 0), 'árvore'), contar(metas.filter((m) => !m.faltam).length, 'espécie com a meta cumprida', 'espécies com a meta cumprida')]} />
        </>
      ) : (
        <>
          <input className="campo-busca" type="search" placeholder="Código ou espécie" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar árvore" />
          <ul className="lista">
            {lista.map((m) => (
              <li key={m.id}>
                <Link to={`/matrizes/${m.id}`} className="item-lista">
                  <FotoDaLista foto={escolherFoto(fotos, [m.id], PARTES_MATRIZ)} icone="arvore" alt={`Tronco da árvore ${String(m.codigo)}`} />
                  <div>
                    <strong>{String(m.codigo)}</strong>
                    <small>{m.especie_id ? nome(m.especie_id) : 'a identificar'}</small>
                  </div>
                  {m.grau_certeza !== 'certo' && <span className="selo">{ROTULO_CERTEZA[String(m.grau_certeza)]}</span>}
                </Link>
              </li>
            ))}
            {!lista.length && <li className="vazio">Nenhuma árvore aqui.</li>}
          </ul>
          <TotalDaLista partes={[contar(lista.length, 'árvore'), contar(new Set(lista.map((m) => m.especie_id).filter(Boolean)).size, 'espécie')]} />
        </>
      )}
    </Tela>
  );
}

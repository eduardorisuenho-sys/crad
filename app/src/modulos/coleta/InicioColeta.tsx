/**
 * Módulo 2: coleta em campo. Cada coleta vira um lote de sementes sozinha
 * (no servidor); tocar na coleta abre a ficha dela (editar, excluir) com o
 * caminho para o lote (pesar, semear, teste de germinação, descarte, etiqueta).
 */
import { BotaoTransferencias } from '../transferencias/BotaoTransferencias';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useSearchParams } from 'react-router-dom';
import { Icone } from '../../componentes/Icone';
import { escolherFoto, FotoDaLista, PARTES_COLETA, useFotosDe } from '../../componentes/FotoDaLista';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { mostrarNumero } from '../../plataforma/numero';
import { nomesEspecies } from './dados';
import { TotalDaLista } from '../../componentes/TotalDaLista';
import { contar, somarMedidas } from '@crads/dominio';

export function InicioColeta() {
  const { repo, db, perfis, sessao, pode, viveiroId } = useApp();
  const equipeViveiro = perfis.includes('viveirista') || perfis.includes('gestor');
  const coletas = useLiveQuery(async () => (await repo.listar('coleta')).sort((a, b) => String(b.data).localeCompare(String(a.data))), [repo, viveiroId]) ?? [];
  const matrizes = useLiveQuery(async () => new Map((await repo.listar('matriz')).map((m) => [m.id, m])), [repo, viveiroId]);
  const nomes = useLiveQuery(() => nomesEspecies(db), [db]);
  const [params] = useSearchParams();
  // o viveiro vê as coletas de todos (para pesar e semear); o coletor, as suas
  const minhas = coletas.filter((c) => equipeViveiro || c.coletor_id === sessao?.id || c.versao === 0).slice(0, 10);
  // foto da semente (da coleta ou, sem ela, da matriz) no começo de cada coleta
  const fotos = useFotosDe(minhas.flatMap((c) => [c.id, String(c.matriz_id ?? '')]).filter(Boolean));
  const loteDe = useLiveQuery(async () => {
    const lotes = new Set((await repo.listar('lote_sementes')).map((l) => l.id));
    const ligs = (await db.colecao('lote_sementes_coleta').toArray()).filter((l) => !l.excluido && lotes.has(String(l.lote_sementes_id)));
    return new Map(ligs.map((l) => [String(l.coleta_id), String(l.lote_sementes_id)]));
  }, [repo, db, viveiroId]);

  return (
    <Tela titulo="Sementes">
      {params.get('salva') && <p className="mensagem">Coleta salva. Quando chegar ao servidor, ela vira um lote de sementes sozinha.</p>}
      <div className="lista-grande">
        {pode('registrar_coleta') && (
          <Link to="/coleta/nova" className="botao-grande verde">
            <Icone nome="semente" tamanho={40} />
            <span>Registrar coleta</span>
          </Link>
        )}
        {pode('lotes_sementes') && <BotaoTransferencias tipo="sementes" />}
        <Link to="/coleta/rota" className="botao-grande">
          <Icone nome="plantio" tamanho={40} />
          <span>Rota de coleta</span>
        </Link>
      </div>
      {minhas.length > 0 && (
        <section className="cartao">
          <h2>{equipeViveiro ? 'Últimas coletas' : 'Minhas últimas coletas'}</h2>
          <ul className="lista">
            {minhas.map((c) => {
              const m = matrizes?.get(String(c.matriz_id));
              const lote = loteDe?.get(c.id);
              const conteudo = (
                <>
                  <FotoDaLista foto={escolherFoto(fotos, [c.id, c.matriz_id], PARTES_COLETA)} icone="semente" alt="Semente da coleta" />
                  <div>
                    <strong>
                      {c.matriz_id ? String(m?.codigo ?? '') : 'Sem árvore cadastrada'} · {nomes?.get(String(m?.especie_id ?? c.especie_id)) ?? ''}
                    </strong>
                    <small>
                      {new Date(String(c.data)).toLocaleDateString('pt-BR')} · {mostrarNumero(c.quantidade)} {String(c.unidade ?? '')}
                    </small>
                  </div>
                  {c.versao === 0 && <span className="selo">não enviado</span>}
                </>
              );
              return (
                <li key={c.id}>
                  <Link to={`/coleta/${c.id}`} className="item-lista">
                    {conteudo}
                    {lote && <span className="selo">lote</span>}
                    {!lote && c.versao !== 0 && !(m?.especie_id ?? c.especie_id) && <span className="selo alerta">sem espécie: ainda não virou lote</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
          <TotalDaLista partes={[contar(minhas.length, 'coleta'), somarMedidas(minhas.map((c) => ({ quantidade: c.quantidade, unidade: c.unidade })))]} />
          {minhas.some((c) => !loteDe?.get(c.id) && c.versao !== 0 && !(matrizes?.get(String(c.matriz_id))?.especie_id ?? c.especie_id)) && (
            <p className="dica">Coleta de árvore sem espécie não vira lote de sementes. Abra a árvore em Árvores e diga a espécie: o lote nasce sozinho.</p>
          )}
        </section>
      )}
      {!pode('relatorios') && (
        <p className="link-centro">
          <Link to="/coleta/relatorio">Relatório do meu serviço (PDF)</Link>
        </p>
      )}
    </Tela>
  );
}

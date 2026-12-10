/**
 * Transferências entre viveiros: enviar daqui para outro viveiro (sem pedido),
 * ver o que os outros viveiros têm (com o telefone para conversar), comparar e
 * o histórico.
 */
import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useSearchParams } from 'react-router-dom';
import { descreverMaterial, descreverQuantidade, fmtG, normalizarBusca, numBR, ROTULO_TRANSFERENCIA, type Registro, type SituacaoTransferencia, type TipoTransferencia } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { lerEstoques, whatsapp, type Estoques } from './api';

/** Quanto o lote de sementes tem; o lote ainda sem peso aparece "a pesar", com o que foi coletado. */
const quantoTem = (l: { g: number; unid: number; a_pesar?: boolean; nota?: string; material?: string; unidade?: string; quantidade?: number }) =>
  l.a_pesar
    ? Number(l.quantidade ?? 0) > 0
      ? `${descreverMaterial(l.material ?? 'fruto', l.unidade ?? 'frutos', Number(l.quantidade))} (${semPesar(l)})`
      : `falta pesar ou contar as sementes${l.nota ? ` (${l.nota})` : ''}`
    : l.unidade
      ? descreverMaterial('semente', l.unidade, Number(l.quantidade ?? 0))
      : [l.g > 0 ? fmtG(l.g) : '', l.unid > 0 ? `${numBR(l.unid)} sementes` : ''].filter(Boolean).join(' · ');

/** frutos e litros ainda vão ser pesados; sementes em g/kg têm só o peso anotado na coleta */
const semPesar = (l: { material?: string; unidade?: string }) => (l.material !== 'fruto' && (l.unidade === 'g' || l.unidade === 'kg') ? 'peso anotado na coleta' : 'ainda sem pesar');

const dataBR = (d: unknown) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '');

export function ItemTransferencia({ t, viveiroId }: { t: Registro; viveiroId?: string }) {
  const sai = t.viveiro_origem_id === viveiroId;
  return (
    <li>
      <Link to={`/transferencias/${t.id}`} className="item-lista">
        <Icone nome={t.tipo === 'mudas' ? 'muda' : 'semente'} />
        <div>
          <strong>
            {descreverQuantidade(t)} de {String(t.especie_nome ?? '')}
          </strong>
          <small>
            {sai ? `Para ${String(t.viveiro_destino_nome ?? '')}` : `De ${String(t.viveiro_origem_nome ?? '')}`} · {ROTULO_TRANSFERENCIA[t.situacao as SituacaoTransferencia] ?? String(t.situacao)} ·{' '}
            {dataBR(t.recebido_em || t.enviado_em || t.pedido_em || t.criado_no_aparelho_em)}
          </small>
        </div>
      </Link>
    </li>
  );
}

export function Transferencias() {
  const { db, sessao, online, viveiroId, pode } = useApp();
  const [params, setParams] = useSearchParams();
  const tipo: TipoTransferencia = params.get('tipo') === 'mudas' ? 'mudas' : 'sementes';
  const [estoques, setEstoques] = useState<Estoques | null>(null);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [buscaDaqui, setBuscaDaqui] = useState('');
  const todas = useLiveQuery(async () => (await db.colecao('transferencia').toArray()).filter((t) => !t.excluido), [db]) ?? [];
  const meu = viveiroId;

  useEffect(() => {
    if (!online) return;
    setErro('');
    lerEstoques(sessao)
      .then(setEstoques)
      .catch((e) => setErro(e.message));
  }, [online, sessao?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const historico = todas
    .filter((t) => t.tipo === tipo && (!meu || t.viveiro_origem_id === meu || t.viveiro_destino_id === meu))
    .sort((a, b) => String(b.atualizado_em ?? b.criado_no_aparelho_em ?? '').localeCompare(String(a.atualizado_em ?? a.criado_no_aparelho_em ?? '')));
  const perm = tipo === 'mudas' ? 'producao' : 'lotes_sementes';
  // os lotes deste viveiro que têm o que mandar
  const daqui = useMemo(() => {
    if (!estoques || !meu) return [];
    const q = normalizarBusca(buscaDaqui);
    return (tipo === 'sementes' ? estoques.sementes : estoques.mudas)
      .filter((l) => l.viveiro_id === meu && (tipo === 'sementes' || l.disponiveis > 0) && (!q || normalizarBusca(l.especie).includes(q)))
      .sort((a, b) => a.especie.localeCompare(b.especie, 'pt-BR'));
  }, [estoques, buscaDaqui, tipo, meu]);
  const outros = useMemo(() => {
    if (!estoques) return [];
    const q = normalizarBusca(busca);
    const lotes = (tipo === 'sementes' ? estoques.sementes : estoques.mudas).filter(
      (l) => l.viveiro_id !== meu && (!q || normalizarBusca(l.especie).includes(q)) && (tipo === 'sementes' || l.disponiveis > 0),
    );
    return estoques.viveiros
      .filter((v) => v.id !== meu)
      .map((v) => ({
        v,
        lotes: lotes.filter((l) => l.viveiro_id === v.id).sort((a, b) => a.especie.localeCompare(b.especie, 'pt-BR')),
      }))
      .filter((x) => x.lotes.length || !q);
  }, [estoques, busca, tipo, meu]);

  return (
    <Tela titulo="Transferências entre viveiros">
      <div className="filtros" role="group" aria-label="Sementes ou mudas">
        {(['sementes', 'mudas'] as const).map((t) => (
          <button key={t} className={`chip ${tipo === t ? 'ativo' : ''}`} aria-pressed={tipo === t} onClick={() => setParams({ tipo: t }, { replace: true })}>
            {t === 'sementes' ? 'Sementes' : 'Mudas'}
          </button>
        ))}
      </div>
      <p className="dica">Um viveiro envia para o outro e o material já entra lá, na mesma medida em que foi cadastrado (frutos, litros, kg, g ou unidades), sem pedido nem confirmação. Precisa de internet.</p>
      {!meu && (
        <p className="mensagem alerta">
          Escolha primeiro o seu viveiro. <Link to="/viveiro-atual">Escolher viveiro</Link>
        </p>
      )}


      {meu && pode(perm, meu) && (
        <section className="cartao" data-testid="enviar-daqui">
          <h2>{tipo === 'sementes' ? 'Enviar sementes daqui para outro viveiro' : 'Enviar mudas daqui para outro viveiro'}</h2>
          <p className="dica">Escolha o lote. Sai daqui e já entra no outro viveiro.</p>
          {!online && <p className="dica">Conecte-se à internet para enviar.</p>}
          {online && !estoques && !erro && <p className="vazio">Carregando…</p>}
          {estoques && (
            <input className="campo-busca" type="search" placeholder="Procurar espécie" aria-label="Procurar espécie neste viveiro" value={buscaDaqui} onChange={(e) => setBuscaDaqui(e.target.value)} />
          )}
          {estoques && !daqui.length && <p className="vazio">{tipo === 'sementes' ? 'Sem sementes em estoque neste viveiro.' : 'Sem mudas disponíveis neste viveiro.'}</p>}
          <ul className="lista">
            {daqui.map((l) => (
              <li key={l.lote_id} className="item-lista">
                <div>
                  <strong>{l.especie}</strong>
                  <small>
                    {l.codigo} ·{' '}
                    {tipo === 'sementes' ? quantoTem(l) : `${numBR(l.disponiveis)} mudas disponíveis`}
                  </small>
                </div>
                {l.a_pesar && !(Number(l.quantidade ?? 0) > 0) ? (
                  <Link to={`/coleta/lotes/${l.lote_id}`} className="botao-secundario">
                    Pesar primeiro
                  </Link>
                ) : (
                  <Link to={`/transferencias/nova?tipo=${tipo}&lote=${l.lote_id}`} className="botao-secundario">
                    Enviar
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="cartao" data-testid="estoque-outros">
        <h2>{tipo === 'sementes' ? 'Sementes dos outros viveiros' : 'Mudas dos outros viveiros'}</h2>
        <p className="dica">Veja o que cada viveiro tem e converse com eles.</p>
        {!online && <p className="dica">Conecte-se à internet para ver o estoque dos outros viveiros.</p>}
        {erro && <p className="erro">{erro}</p>}
        {online && !estoques && !erro && <p className="vazio">Carregando…</p>}
        {estoques && (
          <input className="campo-busca" type="search" placeholder="Procurar espécie" aria-label="Procurar espécie nos outros viveiros" value={busca} onChange={(e) => setBusca(e.target.value)} />
        )}
        {outros.map(({ v, lotes }) => {
          const equipe = (estoques?.contatos ?? []).filter((c) => c.viveiro_id === v.id);
          const semLote = estoques?.coletas_sem_lote?.[v.id] ?? 0;
          return (
            <div key={v.id} className="cartao viveiro-estoque" data-testid={`estoque-${v.sigla || v.id}`}>
              <h3>{v.nome}</h3>
              {v.telefone && <Contato rotulo="Viveiro" telefone={v.telefone} />}
              {equipe.map((c) => (
                <Contato key={c.nome + c.telefone} rotulo={`${c.nome} (${c.perfil})`} telefone={c.telefone} />
              ))}
              {!v.telefone && !equipe.length && <p className="dica">Ninguém deste viveiro deixou telefone. Cada pessoa da equipe pode pôr o seu em Ajustes → Minha assinatura e telefone.</p>}
              {!lotes.length && <p className="vazio">{tipo === 'sementes' ? 'Sem sementes em estoque.' : 'Sem mudas disponíveis.'}</p>}
              {tipo === 'sementes' && semLote > 0 && (
                <p className="dica" data-testid="coletas-sem-lote">
                  {semLote === 1 ? '1 coleta ainda não virou lote' : `${semLote} coletas ainda não viraram lote`}: a árvore está sem espécie. Quando alguém disser a espécie em Árvores, o lote aparece aqui.
                </p>
              )}
              <ul className="lista">
                {lotes.map((l) => (
                  <li key={l.lote_id} className="item-lista">
                    <div>
                      <strong>{l.especie}</strong>
                      <small>
                        {l.codigo} ·{' '}
                        {tipo === 'sementes' ? quantoTem(l) : `${numBR(l.disponiveis)} mudas disponíveis`}
                        {l.validade ? ` · validade ${dataBR(l.validade)}` : ''}
                      </small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      <Link to="/transferencias/comparar" className="botao-grande">
        <Icone nome="relatorio" tamanho={36} />
        <span>
          Comparar viveiros
          <small className="dica-botao">Espécie por viveiro: quanto cada um tem de sementes e mudas</small>
        </span>
      </Link>

      <section className="cartao">
        <h2>Histórico</h2>
        <ul className="lista" data-testid="historico-transferencias">
          {historico.map((t) => (
            <ItemTransferencia key={t.id} t={t} viveiroId={meu} />
          ))}
          {!historico.length && <li className="vazio">Nenhuma transferência ainda.</li>}
        </ul>
      </section>
    </Tela>
  );
}

/** Uma linha de contato: quem é, o número, Ligar e WhatsApp. */
function Contato({ rotulo, telefone }: { rotulo: string; telefone: string }) {
  const zap = whatsapp(telefone);
  return (
    <p className="acoes-contato">
      <small>
        {rotulo}: <strong>{telefone}</strong>
      </small>
      <a href={`tel:${telefone.replace(/\D/g, '')}`} className="botao-secundario">
        <Icone nome="telefone" /> Ligar
      </a>
      {zap && (
        <a href={zap} target="_blank" rel="noopener noreferrer" className="botao-secundario">
          <Icone nome="compartilhar" /> WhatsApp
        </a>
      )}
    </p>
  );
}

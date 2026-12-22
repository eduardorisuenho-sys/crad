/**
 * Transferências entre viveiros: enviar daqui para outro viveiro (sem pedido),
 * comparar os viveiros (com o telefone para conversar) e
 * o histórico.
 */
import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useSearchParams } from 'react-router-dom';
import { descreverMaterial, descreverQuantidade, fmtG, normalizarBusca, numBR, ROTULO_TRANSFERENCIA, type Registro, type SituacaoTransferencia, type TipoTransferencia, contar, somarMedidas } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { lerEstoques, type Estoques } from './api';
import { TotalDaLista } from '../../componentes/TotalDaLista';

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

  return (
    <Tela titulo="Transferências entre viveiros">
      <div className="filtros" role="group" aria-label="Sementes ou mudas">
        {(['sementes', 'mudas'] as const).map((t) => (
          <button key={t} className={`chip ${tipo === t ? 'ativo' : ''}`} aria-pressed={tipo === t} onClick={() => setParams({ tipo: t }, { replace: true })}>
            {t === 'sementes' ? 'Sementes' : 'Mudas'}
          </button>
        ))}
      </div>
      <p className="dica explica">Um viveiro envia para o outro e o material já entra lá, na mesma medida em que foi cadastrado (frutos, litros, kg, g ou unidades), sem pedido nem confirmação. Precisa de internet.</p>
      {!meu && (
        <p className="mensagem alerta">
          Escolha primeiro o seu viveiro. <Link to="/viveiro-atual">Escolher viveiro</Link>
        </p>
      )}


      {meu && pode(perm, meu) && (
        <section className="cartao" data-testid="enviar-daqui">
          <h2>{tipo === 'sementes' ? 'Enviar sementes daqui para outro viveiro' : 'Enviar mudas daqui para outro viveiro'}</h2>
          <p className="dica explica">Escolha o lote. Sai daqui e já entra no outro viveiro.</p>
          {!online && <p className="dica">Conecte-se à internet para enviar.</p>}
          {erro && <p className="erro">{erro}</p>}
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
          <TotalDaLista
            partes={[
              contar(daqui.length, 'lote'),
              tipo === 'mudas'
                ? contar(daqui.reduce((s, l) => s + Number(l.disponiveis ?? 0), 0), 'muda disponível', 'mudas disponíveis')
                : somarMedidas(daqui.flatMap((l): { quantidade: unknown; unidade: unknown }[] => (l.unidade ? [{ quantidade: l.quantidade, unidade: l.unidade }] : [{ quantidade: l.g, unidade: 'g' }, { quantidade: l.unid, unidade: 'sementes' }]))),
            ]}
          />
        </section>
      )}

      <Link to="/transferencias/comparar" className="botao-grande">
        <Icone nome="relatorio" tamanho={36} />
        <span>
          Comparar viveiros
          <small className="dica-botao">O que cada viveiro tem, os telefones e por que um viveiro aparece vazio</small>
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
        <TotalDaLista
          partes={[
            contar(historico.length, 'transferência', 'transferências'),
            tipo === 'mudas'
              ? contar(historico.reduce((s, t) => s + Number(t.quantidade_mudas ?? 0), 0), 'muda')
              : somarMedidas(historico.flatMap((t) => (t.unidade && Number(t.quantidade ?? 0) > 0 ? [{ quantidade: t.quantidade, unidade: t.unidade }] : [{ quantidade: t.quantidade_g, unidade: 'g' }, { quantidade: t.quantidade_unid, unidade: 'sementes' }]))),
          ]}
          testid="total-historico"
        />
      </section>
    </Tela>
  );
}

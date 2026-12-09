/**
 * Uma transferência feita: o que foi, de onde para onde, quem enviou, o lote
 * novo no outro viveiro e o telefone para conversar.
 */
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { descreverQuantidade, ROTULO_TRANSFERENCIA, type SituacaoTransferencia, type TipoTransferencia } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { lerEstoques, whatsapp, type ViveiroResumo } from './api';

const quando = (v: unknown) => (v ? new Date(String(v)).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '');

export function DetalheTransferencia() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { db, sessao, online, pode, sincronizar } = useApp();
  const t = useLiveQuery(() => db.colecao('transferencia').get(id!), [id]);
  const [viveiros, setViveiros] = useState<ViveiroResumo[]>([]);

  useEffect(() => {
    if (online)
      lerEstoques(sessao)
        .then((e) => setViveiros(e.viveiros))
        .catch(() => undefined);
  }, [online, sessao?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // acabou de enviar: o registro chega na próxima sincronização
  useEffect(() => {
    if (t === undefined && online) void sincronizar();
  }, [t === undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!t) return <Tela titulo="Transferência">{t === undefined ? <p className="vazio">Carregando…</p> : null}</Tela>;
  const tipo = t.tipo as TipoTransferencia;
  const perm = tipo === 'mudas' ? 'producao' : 'lotes_sementes';
  const souOrigem = pode(perm, t.viveiro_origem_id);
  const souDestino = pode(perm, t.viveiro_destino_id);
  const situacao = t.situacao as SituacaoTransferencia;
  const outro = viveiros.find((v) => v.id === (souOrigem && !souDestino ? t.viveiro_destino_id : t.viveiro_origem_id));
  const zap = outro ? whatsapp(outro.telefone) : null;

  return (
    <Tela titulo={tipo === 'mudas' ? 'Transferência de mudas' : 'Transferência de sementes'}>
      {params.get('enviada') && <p className="mensagem">Enviado. Já entrou num lote novo do outro viveiro, que foi avisado.</p>}
      <section className="cartao" data-testid="resumo-transferencia">
        <h2>
          {descreverQuantidade(t)} de {String(t.especie_nome ?? '')}
        </h2>
        <p>
          <strong>{String(t.viveiro_origem_nome ?? '')}</strong> → <strong>{String(t.viveiro_destino_nome ?? '')}</strong>
        </p>
        <p className={`selo ${situacao === 'recebida' ? 'ok' : ''}`} data-testid="situacao-transferencia">
          {ROTULO_TRANSFERENCIA[situacao] ?? situacao}
        </p>
        <ol className="historico">
          {Boolean(t.enviado_em) && (
            <li>
              Enviado por {String(t.enviado_por_nome ?? '')} em {quando(t.enviado_em)} (lote {String(t.lote_origem_codigo ?? '')}){t.quem_leva ? ` · quem leva: ${String(t.quem_leva)}` : ''}
              {t.observacao_envio ? ` · “${String(t.observacao_envio)}”` : ''}
            </li>
          )}
          {Boolean(t.recebido_em) && (
            <li>
              Entrou no {String(t.viveiro_destino_nome ?? '')} em {quando(t.recebido_em)} (lote {String(t.lote_destino_codigo ?? '')})
            </li>
          )}
        </ol>
        {Boolean(t.lote_destino_id) && (
          <Link to={tipo === 'mudas' ? `/viveiro/lotes/${String(t.lote_destino_id)}` : `/coleta/lotes/${String(t.lote_destino_id)}`} className="botao-secundario">
            Abrir o lote novo {String(t.lote_destino_codigo ?? '')}
          </Link>
        )}
      </section>

      {outro && (
        <section className="cartao" data-testid="contato-viveiro">
          <h2>Conversar com {outro.nome}</h2>
          {outro.telefone ? (
            <div className="acoes">
              <a href={`tel:${outro.telefone.replace(/\D/g, '')}`} className="botao-secundario">
                <Icone nome="telefone" /> Ligar {outro.telefone}
              </a>
              {zap && (
                <a href={zap} target="_blank" rel="noopener noreferrer" className="botao-secundario">
                  <Icone nome="compartilhar" /> WhatsApp
                </a>
              )}
            </div>
          ) : (
            <p className="dica">O telefone deste viveiro não está cadastrado (o gestor coloca em Viveiros).</p>
          )}
        </section>
      )}

      <Link to={`/transferencias?tipo=${tipo}`} className="botao-secundario">
        Todas as transferências
      </Link>
    </Tela>
  );
}

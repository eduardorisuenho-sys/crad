/** Ficha do pedido: itens, análise (com internet), Plantando Água, retirada e PDFs. */
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { bloqueioRetirada, CHAVE_SECRETARIO, secretarioEmVigor, SITUACOES_APROVADAS, SITUACOES_CANCELAVEIS, SITUACOES_EM_ANALISE } from '@crads/dominio';
import { CancelarPedido } from './CancelarPedido';
import { ehLogomarca } from '../../plataforma/logomarca';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { nomesEspecies } from '../coleta/dados';
import { BotaoPlantandoAgua } from './BotaoPlantandoAgua';
import { CombinarRetirada } from './CombinarRetirada';
import { EmailRetirada } from './EmailRetirada';
import { BotaoPdf } from '../../componentes/BotaoPdf';
import { gerarFichasPdf } from '../catalogo/fichasPdf';
import { servidorPublico } from '../catalogo/api';
import { AvisoOficio } from './AvisoOficio';
import { AvisoEsperarContato } from './AvisoEsperarContato';
import { mostrarNumero } from '../../plataforma/numero';
import { disponivelLocal, doacoesNoPrograma, estoqueParaAnalise, itensDoPedido, ROTULO_SITUACAO } from './dados';
import { abrirPdf, relatorioPedido, termoDoacao, type DadosPdf } from './pdf';
import { useMarcarVisto } from '../../dados/usePendencias';

const data = (s: unknown) => (s ? new Date(String(s).slice(0, 10) + 'T12:00').toLocaleDateString('pt-BR') : '');

export function DetalhePedido() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { db, perfis, pode, sessao, sincronizar, online } = useApp();
  // abrir esta tela tira a pendência do número vermelho
  useMarcarVisto(id && `doacao:${id}:`);
  const doacao = useLiveQuery(() => db.colecao('doacao').get(id!), [id]);
  const itens = useLiveQuery(() => itensDoPedido(db, id!), [id]) ?? [];
  const nomes = useLiveQuery(() => nomesEspecies(db), [db]);
  const pessoa = useLiveQuery(() => (doacao ? db.colecao('pessoa').get(String(doacao.solicitante_pessoa_id)) : undefined), [doacao?.solicitante_pessoa_id]);
  const municipio = useLiveQuery(() => (doacao?.municipio_plantio_id ? db.colecao('municipio').get(String(doacao.municipio_plantio_id)) : undefined), [doacao?.municipio_plantio_id]);
  const viveiro = useLiveQuery(() => (doacao ? db.colecao('viveiro').get(String(doacao.viveiro_id)) : undefined), [doacao?.viveiro_id]);
  const disp = useLiveQuery(() => (doacao ? disponivelLocal(db, String(doacao.viveiro_id)) : undefined), [doacao?.viveiro_id]);
  const estoque = useLiveQuery(() => (doacao ? estoqueParaAnalise(db, String(doacao.viveiro_id)) : undefined), [doacao?.viveiro_id]);
  const instalacao = useLiveQuery(async () => (await db.colecao('instalacao').toArray())[0], [db]);
  const noPrograma = useLiveQuery(() => doacoesNoPrograma(db), [db]);
  // "Pedir em outro viveiro" só aparece se há mais de um viveiro ativo
  const viveirosComMudas = useLiveQuery(async () => (await db.colecao('viveiro').toArray()).filter((v) => !v.excluido && v.ativo !== false).length, [db]);
  // ofício: o secretário (Ajustes) e os nomes científicos da tabela
  const secretario = useLiveQuery(async () => secretarioEmVigor((await db.colecao('parametro').toArray()).find((p) => p.chave === CHAVE_SECRETARIO && !p.viveiro_id && !p.excluido)?.valor), [db]);
  const cientificos = useLiveQuery(async () => {
    const m = new Map<string, string>();
    for (const e of await db.colecao('especie').toArray()) if (e.nome_cientifico) m.set(e.id, String(e.nome_cientifico));
    return m;
  }, [db]);
  // o que de fato saiu do estoque para cada item (vale mais que o número digitado)
  const baixado = useLiveQuery(async () => {
    const m = new Map<string, number>();
    for (const l of await db.colecao('doacao_item_lote').toArray()) if (!l.excluido) m.set(String(l.doacao_item_id), (m.get(String(l.doacao_item_id)) ?? 0) + Number(l.quantidade ?? 0));
    return m;
  }, [db]);
  const entregue = (i: { id: string; qtd_entregue?: unknown }) => Math.max(Number(i.qtd_entregue ?? 0), baixado?.get(i.id) ?? 0);
  const retirada = useLiveQuery(async () => (doacao ? (await db.colecao('retirada').where('doacao_id').equals(doacao.id).toArray()).find((r) => !r.excluido) : undefined), [doacao?.id]);

  const plantio = useLiveQuery(async () => (doacao ? (await db.colecao('plantio').toArray()).find((p) => p.doacao_id === doacao.id && !p.excluido) : undefined), [doacao?.id]);
  const [analisando, setAnalisando] = useState(false);
  const [aprovadas, setAprovadas] = useState<Record<string, string>>({});
  const [justificativa, setJustificativa] = useState('');
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!doacao) return <Tela titulo="Pedido">{null}</Tela>;
  const equipe = perfis.includes('viveirista') || perfis.includes('gestor');
  const situacao = String(doacao.situacao);
  const podeAnalisar = pode('aprovar_doacao', doacao.viveiro_id) && SITUACOES_EM_ANALISE.includes(situacao) && doacao.versao !== 0;
  const bloqueio = bloqueioRetirada({ situacao: doacao.situacao, retirar_ate: doacao.retirar_ate }, new Date().toISOString());

  function dadosPdf(): DadosPdf {
    return {
      orgao: String(instalacao?.nome_orgao ?? 'Secretaria do Meio Ambiente e Recursos Hídricos do Tocantins'),
      codigo: String(doacao!.codigo),
      viveiro: String(viveiro?.nome ?? ''),
      solicitante: String(pessoa?.nome ?? ''),
      instituicao: String(doacao!.instituicao ?? ''),
      finalidade: String(doacao!.finalidade ?? ''),
      local: String(doacao!.local_plantio ?? ''),
      // o local já costuma trazer o município digitado: não repete
      municipio: municipio && !String(doacao!.local_plantio ?? '').includes(String(municipio.nome)) ? String(municipio.nome) : '',
      area_ha: (doacao!.area_ha as number) || null,
      data: new Date().toLocaleDateString('pt-BR'),
      programa: noPrograma?.has(doacao!.id) ? 'Plantando Água' : undefined,
      textoTermo: instalacao?.texto_termo_doacao ? String(instalacao.texto_termo_doacao) : undefined,
      termoCompromisso: doacao!.termo_texto ? String(doacao!.termo_texto) : undefined,
      oficioNumero: doacao!.oficio_numero ? String(doacao!.oficio_numero) : undefined,
      oficioLogo: ehLogomarca(doacao!.oficio_logo) ? doacao!.oficio_logo : null,
      dataPedido: new Date(String(doacao!.criado_no_aparelho_em ?? doacao!.created ?? new Date().toISOString())),
      secretario: secretario ?? secretarioEmVigor(null),
      uf: String(instalacao?.uf_padrao ?? 'TO'),
      // o município escolhido; sem ele, o que foi digitado antes do local ("Palmas · Sítio…")
      municipioNome: municipio ? String(municipio.nome) : String(doacao!.local_plantio ?? '').includes(' · ') ? String(doacao!.local_plantio).split(' · ')[0] : undefined,
      cientificos: itens.map((i) => cientificos?.get(String(i.especie_id))),
      termoAceitoEm: doacao!.termo_aceito_em ? String(doacao!.termo_aceito_em) : undefined,
      itens: itens.map((i) => ({
        especie: nomes?.get(String(i.especie_id)) ?? '',
        pedida: Number(i.qtd_pedida ?? 0),
        aprovada: SITUACOES_EM_ANALISE.includes(situacao) ? undefined : Number(i.qtd_aprovada ?? 0),
        entregue: situacao === 'retirada' ? entregue(i) : undefined,
      })),
    };
  }

  async function analisar(aprovar: boolean) {
    setErro('');
    setEnviando(true);
    try {
      const corpo = {
        itens: itens.map((i) => ({ item_id: i.id, qtd_aprovada: aprovar ? Number(aprovadas[i.id] ?? Math.min(Number(i.qtd_pedida), disp?.get(String(i.especie_id)) ?? 0)) : 0 })),
        justificativa,
      };
      const r = await fetch(`${sessao!.servidor}/api/crads/doacao/${id}/analisar`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: sessao!.token },
        body: JSON.stringify(corpo),
      }).catch(() => null);
      if (!r) throw new Error('Sem internet. A análise precisa de conexão para reservar as mudas.');
      const j = await r.json();
      if (!r.ok) throw new Error(j.message ?? 'Não foi possível salvar a análise.');
      await sincronizar();
      setAnalisando(false);
      setMsg(aprovar ? 'Pedido aprovado e mudas reservadas.' : 'Pedido recusado.');
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  const botaoSolicitacao = (
    <button className="botao-principal" onClick={async () => abrirPdf(await relatorioPedido(dadosPdf()), `oficio-${String(doacao.codigo)}.pdf`)}>
      <Icone nome="baixar" /> Baixar o ofício em PDF
    </button>
  );

  return (
    <Tela titulo={`Pedido ${String(doacao.codigo)}`}>
      {params.get('novo') && (
        <section className="cartao" data-testid="pedido-registrado">
          <p className="mensagem">Pedido registrado.{doacao.versao === 0 ? ' Ele vai para análise quando houver sinal.' : ''}</p>
          <AvisoOficio codigo={String(doacao.codigo)}>{botaoSolicitacao}</AvisoOficio>
        </section>
      )}
      {!equipe && (SITUACOES_EM_ANALISE.includes(situacao) || ['rascunho'].includes(situacao)) && <AvisoEsperarContato fase={params.get('novo') ? 'pedido' : 'analise'} />}
      {!equipe && (SITUACOES_APROVADAS.includes(situacao) || situacao === 'aguardando_retirada') && !doacao.retirada_combinada && <AvisoEsperarContato fase="aprovado" />}
      {!params.get('novo') && situacao === 'enviada' && (
        <section className="cartao">
          <AvisoOficio codigo={String(doacao.codigo)}>{botaoSolicitacao}</AvisoOficio>
        </section>
      )}
      {params.get('retirado') && (
        <p className="mensagem">
          {params.get('sempdf') ? 'Retirada registrada: as mudas saíram do estoque. O termo não pôde ser gerado agora; baixe em “Termo de entrega (PDF)”.' : 'Retirada registrada: as mudas saíram do estoque e o termo foi gerado.'}
        </p>
      )}
      {situacao === 'retirada' && baixado && itens.length > 0 && itens.every((i) => !entregue(i)) && pode('retirada', doacao.viveiro_id) && (
        <section className="cartao" data-testid="retirada-vazia">
          <p className="mensagem alerta">Este pedido está como retirado, mas nenhuma muda saiu do estoque.</p>
          <Link to={`/doacao/${id}/retirada`} className="botao-principal">
            <Icone nome="doacao" /> Completar a retirada (dar baixa)
          </Link>
        </section>
      )}
      {msg && <p className="mensagem">{msg}</p>}
      <dl className="ficha" data-testid="resumo-pedido">
        <dt>Situação</dt>
        <dd>
          {ROTULO_SITUACAO[situacao] ?? situacao}
          {doacao.retirar_ate && SITUACOES_APROVADAS.includes(situacao) ? ` · retirar até ${data(doacao.retirar_ate)}` : ''}
        </dd>
        {doacao.justificativa ? (
          <>
            <dt>Observação da análise</dt>
            <dd>{String(doacao.justificativa)}</dd>
          </>
        ) : null}
        <dt>Solicitante</dt>
        <dd>
          {String(pessoa?.nome ?? '')}
          {doacao.instituicao ? ` · ${String(doacao.instituicao)}` : ''}
        </dd>
        <dt>Plantio</dt>
        <dd>{[doacao.finalidade, doacao.local_plantio].filter(Boolean).map(String).join(' · ')}</dd>
        <dt>Viveiro</dt>
        <dd>{String(viveiro?.nome ?? '')}</dd>
      </dl>

      <section className="cartao">
        <h2>Mudas</h2>
        <table className="tabela" data-testid="itens-pedido">
          <thead>
            <tr>
              <th>Espécie</th>
              <th>Pedidas</th>
              <th>Aprovadas</th>
              <th>Entregues</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((i) => (
              <tr key={i.id}>
                <td>{nomes?.get(String(i.especie_id)) ?? ''}</td>
                <td>{String(i.qtd_pedida ?? 0)}</td>
                <td>{SITUACOES_EM_ANALISE.includes(situacao) ? '—' : String(i.qtd_aprovada ?? 0)}</td>
                <td>{entregue(i)}</td>
              </tr>
            ))}
          </tbody>
          {itens.length > 1 && (
            <tfoot>
              <tr data-testid="total-pedido">
                <th scope="row">Total</th>
                <td>{itens.reduce((t, i) => t + Number(i.qtd_pedida ?? 0), 0).toLocaleString('pt-BR')}</td>
                <td>{SITUACOES_EM_ANALISE.includes(situacao) ? '—' : itens.reduce((t, i) => t + Number(i.qtd_aprovada ?? 0), 0).toLocaleString('pt-BR')}</td>
                <td>{itens.reduce((t, i) => t + entregue(i), 0).toLocaleString('pt-BR')}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </section>

      {doacao.termo_texto ? (
        <details className="cartao" data-testid="termo-aceito">
          <summary>Termo de compromisso aceito em {new Date(String(doacao.termo_aceito_em)).toLocaleDateString('pt-BR')}</summary>
          <div className="texto-termo">{String(doacao.termo_texto)}</div>
        </details>
      ) : null}

      {pode('plantando_agua', doacao.viveiro_id) && <BotaoPlantandoAgua doacao={doacao} editavel={situacao !== 'cancelada'} />}

      {podeAnalisar && !analisando && (
        <button className="botao-principal" onClick={() => setAnalisando(true)}>
          <Icone nome="certo" /> Analisar pedido
        </button>
      )}
      {analisando && (
        <section className="cartao formulario">
          <h2>Análise</h2>
          {!online && <p className="mensagem alerta">A análise precisa de internet para reservar as mudas.</p>}
          {itens.map((i) => {
            const d = disp?.get(String(i.especie_id)) ?? 0;
            const e = estoque?.get(String(i.especie_id)) ?? { prontas: 0, aprovadas: 0, livres: 0 };
            const sugerido = Math.min(Number(i.qtd_pedida), d);
            const aprovando = Number(aprovadas[i.id] ?? sugerido) || 0;
            return (
              <label key={i.id} data-testid="analise-especie">
                <span>
                  <b>{nomes?.get(String(i.especie_id)) ?? ''}</b> · pediu {String(i.qtd_pedida)}
                </span>
                <small className="dica">
                  No viveiro: {mostrarNumero(e.prontas)} prontas · {mostrarNumero(e.aprovadas)} já aprovadas para outros pedidos · <b>{mostrarNumero(d)} livres</b>
                </small>
                <small className={aprovando > d ? 'erro' : 'dica'} data-testid="analise-comparacao">
                  {aprovando > d ? `Aprovando ${mostrarNumero(aprovando)}: passa do que está livre no viveiro (${mostrarNumero(d)}).` : `Aprovando ${mostrarNumero(aprovando)}: ficam ${mostrarNumero(d - aprovando)} livres no viveiro.`}
                </small>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max={Math.min(Number(i.qtd_pedida), d)}
                  aria-label={`Aprovar de ${nomes?.get(String(i.especie_id)) ?? ''}`}
                  value={aprovadas[i.id] ?? String(sugerido)}
                  onChange={(e) => setAprovadas({ ...aprovadas, [i.id]: e.target.value })}
                />
              </label>
            );
          })}
          {(() => {
            const vaiAprovar = itens.reduce((t, i) => t + (Number(aprovadas[i.id] ?? Math.min(Number(i.qtd_pedida), disp?.get(String(i.especie_id)) ?? 0)) || 0), 0);
            const livres = itens.reduce((t, i) => t + (disp?.get(String(i.especie_id)) ?? 0), 0);
            return (
              <p className="total-prontas" data-testid="total-analise">
                Total: pediu <b>{mostrarNumero(itens.reduce((t, i) => t + Number(i.qtd_pedida ?? 0), 0))}</b> · vai aprovar <b>{mostrarNumero(vaiAprovar)}</b> · livres no viveiro <b>{mostrarNumero(livres)}</b> · ficam <b>{mostrarNumero(livres - vaiAprovar)}</b>
              </p>
            );
          })()}
          <label>
            Observação (obrigatória para recusar)
            <input value={justificativa} onChange={(e) => setJustificativa(e.target.value)} />
          </label>
          {erro && <p className="erro">{erro}</p>}
          <div className="acoes">
            <button className="botao-secundario" disabled={enviando} onClick={() => void analisar(false)}>
              Recusar
            </button>
            <button className="botao-principal" disabled={enviando} onClick={() => void analisar(true)}>
              Aprovar e reservar
            </button>
          </div>
        </section>
      )}

      {SITUACOES_APROVADAS.includes(situacao) && doacao.versao !== 0 && <CombinarRetirada doacao={doacao} viveiro={viveiro} />}

      {pode('retirada', doacao.viveiro_id) && SITUACOES_APROVADAS.includes(situacao) && (
        <>
          {bloqueio ? (
            <p className="mensagem alerta">{bloqueio}</p>
          ) : (
            <Link to={`/doacao/${id}/retirada`} className="botao-principal">
              <Icone nome="doacao" /> As mudas saíram (dar baixa)
            </Link>
          )}
        </>
      )}

      <div className="acoes">
        {!params.get('novo') && situacao !== 'enviada' && (
          <button className="botao-secundario" onClick={async () => abrirPdf(await relatorioPedido(dadosPdf()), `oficio-${String(doacao.codigo)}.pdf`)}>
            <Icone nome="baixar" /> Ofício de solicitação (PDF)
          </button>
        )}
        <BotaoPdf
          rotulo="Fichas das espécies com fotos (PDF)"
          nome={`especies-${String(doacao.codigo)}.pdf`}
          gerar={async (progresso) => {
            // sem a ficha pública (sem internet): os nomes guardados no aparelho
            const populares = (await db.colecao('nome_popular').toArray()).filter((n) => !n.excluido);
            const reserva = async (id: string) => {
              const e = await db.colecao('especie').get(id);
              return { nome_cientifico: String(e?.nome_cientifico ?? nomes?.get(id) ?? ''), familia: String(e?.familia ?? ''), nomes_populares: populares.filter((n) => n.especie_id === id).map((n) => String(n.nome)) };
            };
            const reservas = new Map(await Promise.all(itens.map(async (i) => [String(i.especie_id), await reserva(String(i.especie_id))] as const)));
            return gerarFichasPdf(
              servidorPublico(sessao?.servidor),
              `Espécies do pedido ${String(doacao.codigo)}`,
              `${String(viveiro?.nome ?? '')} · ${new Date().toLocaleDateString('pt-BR')}`,
              itens.map((i) => {
                const partes = [`Pedidas: ${Number(i.qtd_pedida ?? 0)}`];
                if (!SITUACOES_EM_ANALISE.includes(situacao)) partes.push(`Aprovadas: ${Number(i.qtd_aprovada ?? 0)}`);
                if (situacao === 'retirada') partes.push(`Entregues: ${entregue(i)}`);
                return { especie_id: String(i.especie_id), destaque: partes.join(' · '), reserva: reservas.get(String(i.especie_id)) };
              }),
              progresso,
            );
          }}
        />
        {situacao === 'retirada' && (
          <button
            className="botao-secundario"
            onClick={async () => {
              const ass = retirada ? (await db._arquivos.where('registro_id').equals(retirada.id).toArray()).find((a) => a.campo === 'assinatura')?.blob : null;
              abrirPdf(await termoDoacao({ ...dadosPdf(), recebedor: String(retirada?.recebedor_nome ?? ''), assinatura: ass ?? null, entreguePor: sessao?.nome }), `termo-${String(doacao.codigo)}.pdf`);
            }}
          >
            Termo de entrega (PDF)
          </button>
        )}
      </div>

      {situacao === 'retirada' && pode('retirada', doacao.viveiro_id) && doacao.versao !== 0 && <EmailRetirada doacaoId={doacao.id} />}

      {situacao === 'retirada' && (
        <Link to={plantio ? `/pos-plantio/${plantio.id}` : `/pos-plantio/novo/${doacao.id}`} className="botao-secundario">
          <Icone nome="plantio" /> Pós-plantio
        </Link>
      )}

      {/* cancelar: quem pediu ou quem aprova, em análise ou aprovado (as reservas voltam ao catálogo) */}
      {SITUACOES_CANCELAVEIS.includes(situacao) && (!equipe || pode('aprovar_doacao', doacao.viveiro_id)) && (
        <>
          {!equipe && (viveirosComMudas ?? 0) > 1 && (
            <Link to={`/doacao/novo?refazer=${doacao.id}`} className="botao-secundario" data-testid="pedir-outro-viveiro">
              <Icone nome="viveiro" /> Pedir em outro viveiro
            </Link>
          )}
          <CancelarPedido doacaoId={doacao.id} aprovado={!SITUACOES_EM_ANALISE.includes(situacao)} equipe={equipe} />
        </>
      )}
      {situacao === 'cancelada' && doacao.cancelado_motivo ? (
        <p className="dica" data-testid="motivo-cancelamento">
          Cancelado: {String(doacao.cancelado_motivo)}
        </p>
      ) : null}
    </Tela>
  );
}

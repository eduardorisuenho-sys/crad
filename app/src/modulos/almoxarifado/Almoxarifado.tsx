/**
 * Almoxarifado central: abas Tem (o que há), Comprar (o que saiu e não foi reposto), Saiu
 * (para onde foi) e Pedidos. Cada item com foto à esquerda e a descrição ao
 * lado; a última movimentação com data, quem fez e o código.
 */
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { bensDoEmprestimo, buscaItemAlmox, comprasAprovadas, contar, faltaConfirmarEntrega, listaCompras, quantidadeAlmox, ROTULO_SITUACAO_ITEM, ROTULO_SITUACAO_PEDIDO_ALMOX, semDesfeitos, somaPorUnidade, itensDoPedido, type ItemAlmox, type Registro } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { TotalDaLista } from '../../componentes/TotalDaLista';
import { useApp } from '../../contexto';
import { chamarAlmox } from './api';
import { CLASSE_SITUACAO, dataHoraBR, useAlmox, usePapelAlmox } from './dados';
import { usePatrimonio } from './dadosPatrimonio';
import { FotoItem } from './FotoItem';
import { LinhaCompra } from './Compras';

type Aba = 'tem' | 'comprar' | 'saiu' | 'pedidos' | 'novos';

function LinhaItem({ i, comprar = false, podeEntrada = false }: { i: ItemAlmox; comprar?: boolean; podeEntrada?: boolean }) {
  return (
    <li className={comprar ? 'linha-compra' : undefined}>
      <Link to={`/almoxarifado/itens/${i.id}`} className="item-almox" data-testid="item-almox">
        <FotoItem item={i.reg} />
        <div className="item-almox-texto">
          <strong>{i.nome}</strong>
          {comprar && <b>{i.comprar ? quantidadeAlmox(i.comprar, i.unidade) : 'Acabou'}</b>}
          {comprar ? <span className="dica">Tem {quantidadeAlmox(Math.max(0, i.saldo), i.unidade)}</span> : i.local && <span className="dica">{i.local}</span>}
          {!comprar && i.situacao !== 'tem' && <span className={`selo selo-almox ${CLASSE_SITUACAO[i.situacao]}`}>{ROTULO_SITUACAO_ITEM[i.situacao]}</span>}
        </div>
        {!comprar && (
          <div className="item-almox-qtd">
            <b>{quantidadeAlmox(Math.max(0, i.saldo), i.unidade)}</b>
          </div>
        )}
      </Link>
      {comprar && podeEntrada && (
        <Link className="botao-secundario pequeno" aria-label={`Comprei ${i.nome}`} to={`/almoxarifado/itens/${i.id}?comprei=${i.comprar ? String(i.comprar).replace('.', ',') : ''}`}>
          Comprei
        </Link>
      )}
    </li>
  );
}

/** Uma remessa sem pedido (mesmo destino e mesmo dia) que ainda não tem quem recebeu. */
function ConfirmarSaida({ movs }: { movs: Registro[] }) {
  const { sessao, online, sincronizar } = useApp();
  const [recebedor, setRecebedor] = useState('');
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const destino = String(movs[0].destino ?? '');

  async function confirmar(e: FormEvent) {
    e.preventDefault();
    if (!recebedor.trim()) return setErro('Escreva quem recebeu o material.');
    setErro('');
    setOcupado(true);
    try {
      await sincronizar(); // a saída pode ainda estar só neste celular
      await chamarAlmox(sessao, 'saidas/recebidas', { ids: movs.map((m) => m.id), recebedor });
      await sincronizar();
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : 'Não foi possível.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form className="formulario confirmar-saida" onSubmit={(e) => void confirmar(e)} data-testid="confirmar-saida">
      <p>
        <b>{destino}</b> · {dataHoraBR(movs[0].criado_no_aparelho_em).slice(0, 5)}
        <br />
        {movs.map((m) => `${quantidadeAlmox(Number(m.quantidade), m.unidade)} · ${String(m.item_nome ?? '')}`).join('; ')}
      </p>
      <label>
        <span className="so-leitor">Quem recebeu em {destino}</span>
        <input value={recebedor} onChange={(e) => setRecebedor(e.target.value)} placeholder="Nome" />
      </label>
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      <button className="botao-principal" disabled={ocupado || !online}>
        <Icone nome="certo" /> {ocupado ? 'Salvando…' : 'Entregue'}
      </button>
    </form>
  );
}

export function Almoxarifado() {
  const dados = useAlmox();
  const papel = usePapelAlmox();
  const { online } = useApp();
  const patrimonio = usePatrimonio();
  const [params, setParams] = useSearchParams();
  const aba = (params.get('aba') as Aba) || (papel.veTudo || papel.pede ? 'tem' : 'novos');
  const [busca, setBusca] = useState('');
  if (!dados) return <Tela titulo="Almoxarifado"><p className="vazio">Carregando…</p></Tela>;

  const itens = dados.itens.filter((i) => buscaItemAlmox(i, busca));
  const comigo = (patrimonio?.emprestimos ?? []).filter((e) => e.comodatario_usuario_id === papel.id);
  const bensComigo = comigo.filter((e) => e.situacao === 'ativo').flatMap((e) => bensDoEmprestimo(e).filter((b) => !b.devolvido_em)).length;
  const bloqueado = (patrimonio?.pendencias ?? []).some((p) => p.usuario_id === papel.id);
  const problemas = papel.patrimonio ? new Set([...(patrimonio?.ocorrencias ?? []).filter((o) => o.situacao !== 'resolvida').map((o) => o.id), ...(patrimonio?.pendencias ?? []).filter((p) => p.tipo === 'atrasado').map((p) => `${p.emprestimo_id}${p.bem_id}`)]).size : 0;
  const compras = listaCompras(itens);
  const novos = [...dados.compras].filter((c) => papel.veTudo || c.solicitante_usuario_id === papel.id).sort((a, b) => Number(b.situacao === 'enviado') - Number(a.situacao === 'enviado') || String(b.enviado_em ?? '').localeCompare(String(a.enviado_em ?? '')));
  const novosAprovados = comprasAprovadas(dados.compras).filter((c) => buscaItemAlmox({ nome: String(c.nome ?? ''), codigo: String(c.codigo ?? ''), descricao: String(c.descricao ?? '') }, busca));
  const comprasEsperando = dados.compras.filter((c) => c.situacao === 'enviado').length;
  const saidas = dados.movs.filter((m) => m.tipo === 'saida').sort((a, b) => String(b.criado_no_aparelho_em ?? '').localeCompare(String(a.criado_no_aparelho_em ?? '')));
  const valem = new Set(semDesfeitos(saidas.concat(dados.movs.filter((m) => m.estorno_de))).filter((m) => m.tipo === 'saida').map((m) => m.id));
  const remessas = new Map<string, Registro[]>();
  for (const m of saidas) {
    if (!valem.has(m.id) || !faltaConfirmarEntrega(m)) continue;
    const chave = `${String(m.destino)}|${dataHoraBR(m.criado_no_aparelho_em).slice(0, 10)}`;
    remessas.set(chave, [...(remessas.get(chave) ?? []), m]);
  }
  const meus = papel.veTudo ? dados.pedidos : dados.pedidos.filter((p) => p.solicitante_usuario_id === papel.id);
  // primeiro o que ainda falta fazer; depois os concluídos
  const ordemPedido = (p: Registro) => (['enviado', 'aprovado', 'aprovado_parcial'].includes(String(p.situacao)) ? 0 : 1);
  const pedidos = [...meus].sort((a, b) => ordemPedido(a) - ordemPedido(b) || String(b.enviado_em ?? b.criado_no_aparelho_em ?? '').localeCompare(String(a.enviado_em ?? a.criado_no_aparelho_em ?? '')));
  const esperando = dados.pedidos.filter((p) => p.situacao === 'enviado').length;
  // quem pede não autoriza o próprio pedido
  const paraAutorizar = dados.pedidos.filter((p) => p.situacao === 'enviado' && p.solicitante_usuario_id !== papel.id).length;
  const aEntregar = dados.pedidos.filter((p) => p.situacao === 'aprovado' || p.situacao === 'aprovado_parcial').length;
  // quem só pede vê o necessário: os itens (para escolher) e os próprios pedidos
  const abas: [Aba, string, number][] = papel.veTudo
    ? [
        ['tem', 'Tem', itens.length],
        ['pedidos', 'Pedidos', pedidos.length],
        ['saiu', 'Saiu', saidas.length],
        ['comprar', 'Comprar', compras.length + novosAprovados.length],
        ['novos', 'Novos', novos.length],
      ]
    : [
        ...(papel.pede ? ([['tem', 'Itens', itens.length], ['pedidos', 'Meus pedidos', pedidos.length]] as [Aba, string, number][]) : []),
        ['novos', 'Novos', novos.length],
      ];
  if (!abas.some(([c]) => c === aba)) return <Navigate to="/almoxarifado" replace />;

  return (
    <Tela titulo="Almoxarifado" voltarPara="/">
      <div className="botoes-almox">
        {papel.almoxarife && (
          <Link className="verde" to="/almoxarifado/novo" data-testid="cadastrar-item">
            <Icone nome="camera" tamanho={30} /> Cadastrar
          </Link>
        )}
        {papel.almoxarife && (
          <Link to="/almoxarifado/saida-foto" data-testid="saida-foto">
            <Icone nome="certo" tamanho={30} /> Entregar
          </Link>
        )}
        {papel.pede && (
          <Link to="/almoxarifado/pedir" data-testid="pedir-material">
            <Icone nome="doacao" tamanho={30} /> Pedir
          </Link>
        )}
        {papel.veTudo && (
          <Link to="/almoxarifado/patrimonio" data-testid="patrimonio">
            <Icone nome="cadeado" tamanho={30} /> Patrimônio
          </Link>
        )}
      </div>

      {comigo.length > 0 && (
        <Link className={`fazer-almox${bloqueado ? ' atencao' : ''}`} to="/almoxarifado/comigo" data-testid="comigo">
          {bensComigo ? `${contar(bensComigo, 'bem', 'bens')} com você` : 'Bens que você já devolveu'}
          {bloqueado ? ' · saída bloqueada' : ''} <b aria-hidden="true">›</b>
        </Link>
      )}
      {problemas > 0 && (
        <Link className="fazer-almox atencao" to="/almoxarifado/pendencias" data-testid="almox-problemas">
          {contar(problemas, 'bem com pendência', 'bens com pendência')} <b aria-hidden="true">›</b>
        </Link>
      )}

      {papel.autoriza && paraAutorizar > 0 && (
        <Link className="fazer-almox" to="/almoxarifado?aba=pedidos" data-testid="almox-esperando">
          {contar(paraAutorizar, 'pedido', 'pedidos')} para autorizar <b aria-hidden="true">›</b>
        </Link>
      )}
      {papel.entrega && aEntregar > 0 && (
        <Link className="fazer-almox" to="/almoxarifado?aba=pedidos" data-testid="almox-a-entregar">
          {contar(aEntregar, 'pedido', 'pedidos')} para entregar <b aria-hidden="true">›</b>
        </Link>
      )}

      {papel.admin && comprasEsperando > 0 && (
        <Link className="fazer-almox" to="/almoxarifado?aba=novos" data-testid="almox-compras-esperando">
          {contar(comprasEsperando, 'compra', 'compras')} para aprovar <b aria-hidden="true">›</b>
        </Link>
      )}

      <ul className={`chips abas-almox${abas.length > 4 ? ' cinco' : ''}`} role="tablist">
        {abas.map(([chave, rotulo, n]) => (
          <li key={chave}>
            <button type="button" role="tab" aria-selected={aba === chave} className={`chip${aba === chave ? ' ativo' : ''}`} onClick={() => setParams({ aba: chave }, { replace: true })}>
              {rotulo} <small>({n})</small>
            </button>
          </li>
        ))}
      </ul>

      {(aba === 'tem' || aba === 'comprar') && (
        <label className="busca-almox">
          <span className="so-leitor">Procurar item</span>
          <input type="search" placeholder="Procurar item" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
      )}

      {aba === 'tem' && (
        <>
          {itens.length ? (
            <ul className="lista" data-testid="lista-tem">
              {itens.map((i) => (
                <LinhaItem key={i.id} i={i} />
              ))}
            </ul>
          ) : (
            <p className="vazio">{dados.itens.length ? 'Nenhum item com esta busca.' : papel.almoxarife ? 'Nenhum item ainda. Toque em Cadastrar.' : 'Nenhum item cadastrado ainda.'}</p>
          )}
          <TotalDaLista partes={[contar(itens.length, 'item', 'itens'), papel.veTudo ? `${compras.length + novosAprovados.length} para comprar` : '']} testid="total-tem" />
        </>
      )}

      {aba === 'comprar' && (
        <>
          <p className="dica explica">O que sai entra aqui sozinho. Ao dar a entrada, some da lista.</p>
          {novosAprovados.length > 0 && (
            <ul className="lista" data-testid="comprar-novos">
              {novosAprovados.map((c) => (
                <LinhaCompra key={c.id} c={c} podeEntrada={papel.almoxarife} />
              ))}
            </ul>
          )}
          {compras.length ? (
            <ul className="lista" data-testid="lista-comprar">
              {compras.map((i) => (
                <LinhaItem key={i.id} i={i} comprar podeEntrada={papel.almoxarife} />
              ))}
            </ul>
          ) : (
            !novosAprovados.length && <p className="vazio">Nada para comprar.</p>
          )}
          <TotalDaLista partes={[contar(compras.length + novosAprovados.length, 'item', 'itens'), compras.length + novosAprovados.length ? somaPorUnidade([...compras.map((i) => ({ quantidade: i.comprar, unidade: i.unidade })), ...novosAprovados.map((c) => ({ quantidade: Number(c.quantidade), unidade: c.unidade }))]) : '']} testid="total-comprar" />
        </>
      )}

      {aba === 'novos' && (
        <>
          <p className="dica explica">Item que o almoxarifado não tem: cole o link do produto e diga quanto precisa. Aprovado, vai para a lista de compras.</p>
          {papel.pedeCompra && (
            <Link className="botao-principal" to="/almoxarifado/compras/nova">
              <Icone nome="mais" /> Pedir compra
            </Link>
          )}
          {novos.length ? (
            <ul className="lista" data-testid="lista-novos">
              {novos.map((c) => (
                <LinhaCompra key={c.id} c={c} situacao />
              ))}
            </ul>
          ) : (
            <p className="vazio">Nenhum pedido de compra.</p>
          )}
          <TotalDaLista partes={[contar(novos.length, 'pedido de compra', 'pedidos de compra'), novos.length ? somaPorUnidade(novos.filter((c) => !['recusado', 'cancelado'].includes(String(c.situacao))).map((c) => ({ quantidade: Number(c.quantidade), unidade: c.unidade }))) : '']} testid="total-novos" />
        </>
      )}

      {aba === 'saiu' && (
        <>
          {remessas.size > 0 && (
            <section className="cartao" data-testid="falta-confirmar">
              <h2>Quem recebeu?</h2>
              {papel.entrega ? [...remessas].map(([k, movs]) => <ConfirmarSaida key={k} movs={movs} />) : <p className="dica">{contar(remessas.size, 'entrega espera', 'entregas esperam')} o almoxarife confirmar.</p>}
              {papel.entrega && !online && <p className="mensagem alerta">Precisa de internet para confirmar.</p>}
            </section>
          )}
          {saidas.length ? (
            <ul className="lista" data-testid="lista-saiu">
              {saidas.map((m) => (
                <li key={m.id}>
                  <details className="item-lista saida-almox">
                    <summary>
                      <div>
                        <strong>
                          {quantidadeAlmox(Number(m.quantidade), m.unidade)} · {String(m.item_nome ?? '')}
                        </strong>
                        <span>
                          {String(m.destino ?? '')} · {dataHoraBR(m.criado_no_aparelho_em).slice(0, 5)}
                        </span>
                      </div>
                      <span className={`selo${!valem.has(m.id) ? '' : faltaConfirmarEntrega(m) ? ' perto' : ' ok'}`}>{!valem.has(m.id) ? 'Desfeita' : faltaConfirmarEntrega(m) ? 'Falta confirmar' : '✓ Entregue'}</span>
                    </summary>
                    <span className="rastro">
                      {[dataHoraBR(m.criado_no_aparelho_em), m.recebedor && `recebeu ${String(m.recebedor)}`, m.feito_por_nome && `entregou ${String(m.feito_por_nome)}`, m.pedido_codigo && `pedido ${String(m.pedido_codigo)}`, String(m.codigo ?? '')].filter(Boolean).join(' · ')}
                    </span>
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <p className="vazio">Nada saiu do almoxarifado ainda.</p>
          )}
          <TotalDaLista partes={[contar(valem.size, 'saída'), valem.size ? somaPorUnidade(saidas.filter((m) => valem.has(m.id)).map((m) => ({ quantidade: Number(m.quantidade), unidade: m.unidade }))) : '']} testid="total-saiu" />
        </>
      )}

      {aba === 'pedidos' && (
        <>
          {pedidos.length ? (
            <ul className="lista" data-testid="lista-pedidos-almox">
              {pedidos.map((p) => {
                const itensP = itensDoPedido(p);
                return (
                  <li key={p.id}>
                    <Link to={`/almoxarifado/pedidos/${p.id}`} className="item-lista">
                      <div>
                        <strong>
                          {String(p.solicitante_nome ?? '')} · {String(p.destino ?? '')}
                        </strong>
                        <span>
                          {itensP.map((i) => `${i.nome} (${quantidadeAlmox(i.aprovada ?? i.pedida, i.unidade)})`).join('; ')}
                        </span>
                        <span className="rastro">
                          {dataHoraBR(p.enviado_em ?? p.criado_no_aparelho_em)} · {String(p.codigo ?? '')}
                        </span>
                      </div>
                      <span className={`selo${p.situacao === 'entregue' ? ' ok' : p.situacao === 'enviado' ? ' perto' : ''}`}>{ROTULO_SITUACAO_PEDIDO_ALMOX[String(p.situacao)] ?? String(p.situacao)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="vazio">Nenhum pedido ainda.</p>
          )}
          <TotalDaLista partes={[contar(pedidos.length, 'pedido'), esperando ? `${esperando} esperando aprovação` : '', aEntregar ? `${aEntregar} a entregar` : '']} testid="total-pedidos-almox" />
        </>
      )}

      {papel.veTudo && (
        <Link className="botao-secundario" to="/almoxarifado/relatorios">
          <Icone nome="relatorio" /> Relatórios
        </Link>
      )}
      {(papel.almoxarife || papel.admin) && (
        <details className="mais-almox">
          <summary>Mais opções</summary>
          {papel.almoxarife && (
            <Link className="botao-secundario" to="/almoxarifado/lista">
              <Icone nome="catalogo" /> Cadastrar por lista ou planilha
            </Link>
          )}
          {papel.admin && (
            <>
              <Link className="botao-secundario" to="/almoxarifado/pessoas">
                <Icone nome="pessoas" /> Pessoas
              </Link>
              <Link className="botao-secundario" to="/almoxarifado/ia">
                <Icone nome="configuracoes" /> IA das fotos
              </Link>
            </>
          )}
        </details>
      )}
    </Tela>
  );
}

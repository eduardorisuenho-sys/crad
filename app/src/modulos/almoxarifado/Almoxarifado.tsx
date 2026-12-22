/**
 * Almoxarifado central: abas Tem (o que há), Comprar (abaixo do mínimo), Saiu
 * (para onde foi) e Pedidos. Cada item com foto à esquerda e a descrição ao
 * lado; a última movimentação com data, quem fez e o código.
 */
import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { buscaItemAlmox, contar, listaCompras, quantidadeAlmox, ROTULO_CATEGORIA_ALMOX, ROTULO_SITUACAO_ITEM, ROTULO_SITUACAO_PEDIDO_ALMOX, somaPorUnidade, itensDoPedido, type ItemAlmox } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { TotalDaLista } from '../../componentes/TotalDaLista';
import { CLASSE_SITUACAO, dataHoraBR, useAlmox, usePapelAlmox } from './dados';
import { FotoItem } from './FotoItem';

type Aba = 'tem' | 'comprar' | 'saiu' | 'pedidos';

function LinhaItem({ i, comprar = false }: { i: ItemAlmox; comprar?: boolean }) {
  const u = i.ultimo;
  return (
    <li>
      <Link to={`/almoxarifado/itens/${i.id}`} className="item-almox" data-testid="item-almox">
        <FotoItem item={i.reg} />
        <div className="item-almox-texto">
          <strong>{i.nome}</strong>
          {i.descricao && <span className="item-almox-desc">{i.descricao}</span>}
          <span className="dica">
            {[i.codigo, ROTULO_CATEGORIA_ALMOX[i.categoria], i.local].filter(Boolean).join(' · ')}
          </span>
          <span className={`selo selo-almox ${CLASSE_SITUACAO[i.situacao]}`}>{ROTULO_SITUACAO_ITEM[i.situacao]}</span>
          {u && (
            <span className="rastro">
              Último: {u.tipo === 'entrada' ? 'entrada' : u.tipo === 'saida' ? `saída${u.destino ? ` para ${u.destino}` : ''}` : 'acerto'} de {quantidadeAlmox(Math.abs(u.quantidade), i.unidade)} · {dataHoraBR(u.data)}
              {u.por ? ` · ${u.por}` : ''} <span className="cod">{u.codigo}</span>
            </span>
          )}
        </div>
        <div className="item-almox-qtd">
          <b>{comprar ? quantidadeAlmox(i.comprar, i.unidade) : quantidadeAlmox(Math.max(0, i.saldo), i.unidade)}</b>
          <small>{comprar ? `comprar · tem ${quantidadeAlmox(Math.max(0, i.saldo), i.unidade)}` : i.minimo ? `mínimo ${quantidadeAlmox(i.minimo, i.unidade)}` : 'sem mínimo'}</small>
        </div>
      </Link>
    </li>
  );
}

export function Almoxarifado() {
  const dados = useAlmox();
  const papel = usePapelAlmox();
  const [params, setParams] = useSearchParams();
  const aba = (params.get('aba') as Aba) || 'tem';
  const [busca, setBusca] = useState('');
  if (!dados) return <Tela titulo="Almoxarifado"><p className="vazio">Carregando…</p></Tela>;

  const itens = dados.itens.filter((i) => buscaItemAlmox(i, busca));
  const compras = listaCompras(itens);
  const saidas = dados.movs.filter((m) => m.tipo === 'saida').sort((a, b) => String(b.criado_no_aparelho_em ?? '').localeCompare(String(a.criado_no_aparelho_em ?? '')));
  const meus = papel.veTudo ? dados.pedidos : dados.pedidos.filter((p) => p.solicitante_usuario_id === papel.id);
  const pedidos = [...meus].sort((a, b) => String(b.enviado_em ?? b.criado_no_aparelho_em ?? '').localeCompare(String(a.enviado_em ?? a.criado_no_aparelho_em ?? '')));
  const esperando = dados.pedidos.filter((p) => p.situacao === 'enviado').length;
  const aEntregar = dados.pedidos.filter((p) => p.situacao === 'aprovado' || p.situacao === 'aprovado_parcial').length;
  // quem só pede vê o necessário: os itens (para escolher) e os próprios pedidos
  const abas: [Aba, string, number][] = papel.veTudo
    ? [
        ['tem', 'Tem', itens.length],
        ['comprar', 'Comprar', compras.length],
        ['saiu', 'Saiu', saidas.length],
        ['pedidos', 'Pedidos', pedidos.length],
      ]
    : [
        ['tem', 'Itens', itens.length],
        ['pedidos', 'Meus pedidos', pedidos.length],
      ];
  if (!abas.some(([c]) => c === aba)) return <Navigate to="/almoxarifado" replace />;

  return (
    <Tela titulo="Almoxarifado" voltarPara="/">
      <div className="botoes-almox">
        {papel.almoxarife && (
          <Link className="botao-grande verde" to="/almoxarifado/novo" data-testid="cadastrar-item">
            <Icone nome="camera" /> Cadastrar item com foto
          </Link>
        )}
        {papel.almoxarife && (
          <Link className="botao-grande" to="/almoxarifado/saida-foto" data-testid="saida-foto">
            <Icone nome="camera" /> Saída pela foto
          </Link>
        )}
        {papel.almoxarife && (
          <Link className="botao-secundario" to="/almoxarifado/lista">
            <Icone nome="catalogo" /> Cadastrar por lista
          </Link>
        )}
        {papel.pede && (
          <Link className="botao-secundario" to="/almoxarifado/pedir" data-testid="pedir-material">
            <Icone nome="doacao" /> Pedir material
          </Link>
        )}
        {papel.veTudo && (
          <Link className="botao-secundario" to="/almoxarifado/relatorios">
            <Icone nome="relatorio" /> Relatórios do almoxarifado
          </Link>
        )}
        {papel.admin && (
          <>
            <Link className="botao-secundario" to="/almoxarifado/pessoas">
              <Icone nome="pessoas" /> Pessoas do almoxarifado
            </Link>
            <Link className="botao-secundario" to="/almoxarifado/ia">
              <Icone nome="configuracoes" /> Identificação pela foto (IA)
            </Link>
          </>
        )}
      </div>

      {papel.autoriza && esperando > 0 && (
        <p className="mensagem alerta" data-testid="almox-esperando">
          {contar(esperando, 'pedido espera', 'pedidos esperam')} a sua aprovação. Veja em Pedidos.
        </p>
      )}
      {papel.entrega && aEntregar > 0 && (
        <p className="mensagem" data-testid="almox-a-entregar">
          {contar(aEntregar, 'pedido aprovado espera', 'pedidos aprovados esperam')} a entrega.
        </p>
      )}

      <ul className="chips abas-almox" role="tablist">
        {abas.map(([chave, rotulo, n]) => (
          <li key={chave}>
            <button type="button" role="tab" aria-selected={aba === chave} className={`chip${aba === chave ? ' ativo' : ''}`} onClick={() => setParams({ aba: chave }, { replace: true })}>
              {rotulo} ({n})
            </button>
          </li>
        ))}
      </ul>

      {(aba === 'tem' || aba === 'comprar') && (
        <label className="busca-almox">
          <span className="so-leitor">Procurar item</span>
          <input type="search" placeholder="Procurar item (nome, código, local)" value={busca} onChange={(e) => setBusca(e.target.value)} />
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
            <p className="vazio">{dados.itens.length ? 'Nenhum item com esta busca.' : papel.almoxarife ? 'Nenhum item ainda. Toque em "Cadastrar item com foto".' : 'Nenhum item cadastrado ainda.'}</p>
          )}
          <TotalDaLista partes={[contar(itens.length, 'item', 'itens'), `${itens.filter((i) => i.situacao === 'acabou' || i.situacao === 'abaixo').length} para comprar`]} testid="total-tem" />
        </>
      )}

      {aba === 'comprar' && (
        <>
          <p className="dica">Tudo o que acabou ou está abaixo do mínimo, e quanto comprar para voltar ao mínimo.</p>
          {compras.length ? (
            <ul className="lista" data-testid="lista-comprar">
              {compras.map((i) => (
                <LinhaItem key={i.id} i={i} comprar />
              ))}
            </ul>
          ) : (
            <p className="vazio">Nada para comprar.</p>
          )}
          <TotalDaLista partes={[contar(compras.length, 'item', 'itens'), compras.length ? somaPorUnidade(compras.map((i) => ({ quantidade: i.comprar, unidade: i.unidade }))) : '']} testid="total-comprar" />
        </>
      )}

      {aba === 'saiu' && (
        <>
          {saidas.length ? (
            <ul className="lista" data-testid="lista-saiu">
              {saidas.map((m) => (
                <li key={m.id} className="item-lista saida-almox">
                  <div>
                    <strong>
                      {quantidadeAlmox(Number(m.quantidade), m.unidade)} · {String(m.item_nome ?? '')}
                    </strong>
                    <span>
                      Para <b>{String(m.destino ?? '')}</b>
                      {m.recebedor ? ` · recebeu ${String(m.recebedor)}` : ''}
                    </span>
                    <span className="rastro">
                      {dataHoraBR(m.criado_no_aparelho_em)}
                      {m.feito_por_nome ? ` · entregou ${String(m.feito_por_nome)}` : ''}
                      {m.pedido_codigo ? ` · pedido ${String(m.pedido_codigo)}` : ''} <span className="cod">{String(m.codigo ?? '')}</span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="vazio">Nada saiu do almoxarifado ainda.</p>
          )}
          <TotalDaLista partes={[contar(saidas.length, 'saída'), saidas.length ? somaPorUnidade(saidas.map((m) => ({ quantidade: Number(m.quantidade), unidade: m.unidade }))) : '']} testid="total-saiu" />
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
                          {String(p.codigo ?? '')} · {String(p.solicitante_nome ?? '')}
                        </strong>
                        <span>
                          Para {String(p.destino ?? '')} · {itensP.map((i) => `${i.nome} (${quantidadeAlmox(i.aprovada ?? i.pedida, i.unidade)})`).join('; ')}
                        </span>
                        <span className="rastro">{dataHoraBR(p.enviado_em ?? p.criado_no_aparelho_em)}</span>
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
    </Tela>
  );
}

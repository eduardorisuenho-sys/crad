/**
 * Pedido ao almoxarifado: o administrador (ou quem ele escolheu) autoriza (inteiro ou em parte) ou recusa;
 * o almoxarife entrega (dá baixa no estoque); quem pediu pode cancelar antes da
 * entrega. Aprovar e entregar precisam de internet (o servidor confere o saldo).
 */
import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { itensDoPedido, pendenciasDaPessoa, quantidadeAlmox, ROTULO_SITUACAO_PEDIDO_ALMOX, SITUACOES_ALMOX_CANCELAVEIS } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { CAMPO_DECIMAL, lerNumero, mostrarNumero } from '../../plataforma/numero';
import { chamarAlmox } from './api';
import { dataHoraBR, useAlmox, usePapelAlmox } from './dados';
import { usePatrimonio } from './dadosPatrimonio';

export function DetalhePedidoAlmox() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { db, sessao, repo, online, sincronizar } = useApp();
  const dados = useAlmox();
  const papel = usePapelAlmox();
  const patrimonio = usePatrimonio();
  const [motivoLiberar, setMotivoLiberar] = useState('');
  const [qtd, setQtd] = useState<Record<string, string>>({});
  const [motivo, setMotivo] = useState('');
  // quase sempre quem pediu é quem recebe: já vem escrito e dá para trocar
  const [quemRecebeu, setRecebedor] = useState<string | null>(null);
  const [erro, setErro] = useState('');
  const [msg, setMsg] = useState(params.get('novo') ? 'Pedido enviado. Você recebe um aviso.' : '');
  const [ocupado, setOcupado] = useState(false);

  if (!dados) return <Tela titulo="Pedido"><p className="vazio">Carregando…</p></Tela>;
  const p = dados.pedidos.find((x) => x.id === id);
  if (!p) return <Tela titulo="Pedido"><p className="vazio">Pedido não encontrado.</p></Tela>;
  const itens = itensDoPedido(p);
  const saldoDe = (itemId: string) => dados.itens.find((i) => i.id === itemId)?.saldo ?? 0;
  const sit = String(p.situacao);
  const recebedor = quemRecebeu ?? String(p.solicitante_nome ?? '');
  const aEntregar = sit === 'aprovado' || sit === 'aprovado_parcial';
  const meu = p.solicitante_usuario_id === papel.id;
  const autoriza = papel.autoriza && !meu; // quem pede não autoriza
  // quem está com bem atrasado, quebrado ou perdido só leva EPI
  const soEpi = itens.every((i) => dados.itens.find((x) => x.id === i.item_id)?.categoria === 'epi');
  const pend = (sit === 'enviado' || aEntregar) && !soEpi ? pendenciasDaPessoa(patrimonio?.pendencias ?? [], { id: String(p.solicitante_usuario_id) }) : [];
  const valor = (itemId: string, padrao: number) => (qtd[itemId] !== undefined ? qtd[itemId] : mostrarNumero(padrao));

  async function acao(caminho: string, corpo: unknown, ok: string) {
    setErro('');
    setOcupado(true);
    try {
      const novo = await chamarAlmox<{ versao?: number }>(sessao, caminho, corpo);
      await sincronizar();
      // se já havia uma sincronização em andamento, ela começou antes desta mudança: baixa de novo
      const local = await db.colecao('almox_pedido').get(id);
      if (Number(local?.versao ?? 0) < Number(novo?.versao ?? 0)) await sincronizar();
      setMsg(ok);
      setQtd({});
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível.');
    } finally {
      setOcupado(false);
    }
  }
  const mapa = (padrao: (i: (typeof itens)[number]) => number) => Object.fromEntries(itens.map((i) => [i.item_id, lerNumero(valor(i.item_id, padrao(i))) ?? 0]));

  async function cancelar() {
    if (!confirm('Cancelar este pedido?')) return;
    await repo.salvar('almox_pedido', { situacao: 'cancelado', cancelado_em: new Date().toISOString() }, id);
    setMsg('Pedido cancelado.');
  }

  return (
    <Tela titulo={`Pedido ${String(p.codigo ?? '')}`}>
      {!['recusado', 'cancelado'].includes(sit) && (
        <ol className="passos-almox" data-testid="passos-pedido" aria-label="Andamento do pedido">
          {(['Pedido', 'Autorizado', 'Entregue'] as const).map((rotulo, k) => {
            const feitos = sit === 'entregue' ? 3 : aEntregar ? 2 : 1;
            return (
              <li key={rotulo} className={k < feitos ? 'feito' : k === feitos ? 'agora' : ''} aria-current={k === feitos ? 'step' : undefined}>
                <b>{k < feitos ? '✓' : k + 1}</b> {rotulo}
              </li>
            );
          })}
        </ol>
      )}
      <section className="cartao">
        <p>
          <span className={`selo${sit === 'entregue' ? ' ok' : sit === 'enviado' ? ' perto' : ''}`} data-testid="situacao-pedido-almox">
            {ROTULO_SITUACAO_PEDIDO_ALMOX[sit] ?? sit}
          </span>
        </p>
        <p>
          <b>{String(p.solicitante_nome ?? '')}</b> pediu para <b>{String(p.destino ?? '')}</b>
        </p>
        {Boolean(p.observacao) && <p className="dica">{String(p.observacao)}</p>}
        <ul className="rastro-pedido">
          <li>Enviado em {dataHoraBR(p.enviado_em ?? p.criado_no_aparelho_em)}</li>
          {Boolean(p.analisado_em) && (
            <li>
              {sit === 'recusado' ? 'Recusado' : 'Aprovado'} em {dataHoraBR(p.analisado_em)} por {String(p.analisado_por_nome ?? '')}
              {p.motivo ? ` · ${String(p.motivo)}` : ''}
            </li>
          )}
          {Boolean(p.entregue_em) && (
            <li>
              Entregue em {dataHoraBR(p.entregue_em)} por {String(p.entregue_por_nome ?? '')} · recebeu {String(p.recebedor ?? '')}
            </li>
          )}
          {Boolean(p.liberado_em) && (
            <li>
              Liberado em {dataHoraBR(p.liberado_em)} por {String(p.liberado_por_nome ?? '')}: {String(p.liberacao_motivo ?? '')}
            </li>
          )}
          {Boolean(p.cancelado_em) && <li>Cancelado em {dataHoraBR(p.cancelado_em)}</li>}
        </ul>
      </section>

      {msg && <p className="mensagem">{msg}</p>}
      {pend.length > 0 && !p.liberado_em && (
        <div className="bloqueio formulario" data-testid="bloqueio">
          <b>
            <Icone nome="aviso" /> Saída bloqueada
          </b>
          {pend.map((x) => (
            <p key={`${x.bem_id}${x.tipo}`}>{x.texto}</p>
          ))}
          {papel.admin && !meu ? (
            <>
              <label>
                Liberar só este pedido: por quê?
                <input value={motivoLiberar} onChange={(e) => setMotivoLiberar(e.target.value)} />
              </label>
              <button type="button" className="botao-secundario" disabled={ocupado || !online} onClick={() => (motivoLiberar.trim() ? void acao(`pedido/${id}/liberar`, { motivo: motivoLiberar }, 'Pedido liberado.') : setErro('Escreva o motivo da liberação.'))}>
                Liberar este pedido
              </button>
            </>
          ) : (
            <p>{meu ? 'Resolva com o almoxarifado para receber.' : 'Em urgência, só o administrador libera.'}</p>
          )}
        </div>
      )}

      <section className="cartao">
        <h2>Itens</h2>
        <div className="rolagem">
        <table className="tabela" data-testid="itens-pedido-almox">
          <thead>
            <tr>
              <th className="texto">Item</th>
              <th>Pedido</th>
              <th>Aprovado</th>
              <th>Entregue</th>
              {(sit === 'enviado' && autoriza) || ((sit === 'aprovado' || sit === 'aprovado_parcial') && papel.entrega) ? <th>{sit === 'enviado' ? 'Aprovar' : 'Entregar'}</th> : null}
            </tr>
          </thead>
          <tbody>
            {itens.map((i) => (
              <tr key={i.item_id}>
                <td className="texto">
                  {i.nome}
                  {papel.veTudo && <small className="dica"> · tem {quantidadeAlmox(Math.max(0, saldoDe(i.item_id)), i.unidade)}</small>}
                </td>
                <td>{quantidadeAlmox(i.pedida, i.unidade)}</td>
                <td>{i.aprovada === undefined ? '—' : quantidadeAlmox(i.aprovada, i.unidade)}</td>
                <td>{i.entregue === undefined ? '—' : quantidadeAlmox(i.entregue, i.unidade)}</td>
                {sit === 'enviado' && autoriza && (
                  <td>
                    <input {...CAMPO_DECIMAL} className="qtd-tabela" aria-label={`Aprovar ${i.nome}`} value={valor(i.item_id, Math.min(i.pedida, Math.max(0, saldoDe(i.item_id))))} onChange={(e) => setQtd({ ...qtd, [i.item_id]: e.target.value })} />
                  </td>
                )}
                {(sit === 'aprovado' || sit === 'aprovado_parcial') && papel.entrega && (
                  <td>
                    <input {...CAMPO_DECIMAL} className="qtd-tabela" aria-label={`Entregar ${i.nome}`} value={valor(i.item_id, i.aprovada ?? i.pedida)} onChange={(e) => setQtd({ ...qtd, [i.item_id]: e.target.value })} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th>Total</th>
              <td>{itens.reduce((s, i) => s + i.pedida, 0).toLocaleString('pt-BR')}</td>
              <td>{sit === 'enviado' ? '—' : itens.reduce((s, i) => s + (i.aprovada ?? 0), 0).toLocaleString('pt-BR')}</td>
              <td>{itens.reduce((s, i) => s + (i.entregue ?? 0), 0).toLocaleString('pt-BR')}</td>
              {(sit === 'enviado' && autoriza) || ((sit === 'aprovado' || sit === 'aprovado_parcial') && papel.entrega) ? <td /> : null}
            </tr>
          </tfoot>
        </table>
        </div>
      </section>

      {sit === 'enviado' && autoriza && (
        <section className="cartao formulario" data-testid="analisar-pedido-almox">
          <h2>Aprovar o pedido</h2>
          <p className="dica explica">A quantidade já vem limitada ao que o almoxarifado tem. Aprovar em parte ou recusar pede o motivo.</p>
          <label>
            Motivo (quando aprovar em parte ou recusar)
            <input value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          </label>
          {!online && <p className="mensagem alerta">Precisa de internet para aprovar.</p>}
          <button className="botao-principal" disabled={ocupado || !online} onClick={() => void acao(`pedido/${id}/analisar`, { aprovar: mapa((i) => Math.min(i.pedida, Math.max(0, saldoDe(i.item_id)))), motivo }, 'Pedido autorizado.')}>
            <Icone nome="certo" /> Aprovar
          </button>
          <button className="botao-secundario" disabled={ocupado || !online} onClick={() => (motivo.trim() ? void acao(`pedido/${id}/analisar`, { aprovar: {}, motivo }, 'Pedido recusado.') : setErro('Escreva o motivo da recusa.'))}>
            Recusar o pedido
          </button>
        </section>
      )}

      {(sit === 'aprovado' || sit === 'aprovado_parcial') && papel.entrega && (
        <section className="cartao formulario" data-testid="entregar-pedido-almox">
          <h2>Entregar</h2>
          <p className="dica explica">Toque em "Entregue" quando a pessoa receber o material. O app tira do estoque sozinho: não precisa registrar outra saída.</p>
          <label>
            Quem recebeu
            <input required value={recebedor} onChange={(e) => setRecebedor(e.target.value)} placeholder="Nome de quem levou o material" />
          </label>
          {!online && <p className="mensagem alerta">Precisa de internet para entregar.</p>}
          <button className="botao-principal" disabled={ocupado || !online} onClick={() => void acao(`pedido/${id}/entregar`, { entregar: mapa((i) => i.aprovada ?? i.pedida), recebedor }, 'Pedido concluído.')}>
            <Icone nome="certo" /> Entregue
          </button>
        </section>
      )}

      {sit === 'enviado' && meu && papel.autoriza && <p className="mensagem alerta" data-testid="outro-autoriza">Quem pede não autoriza. Outra pessoa precisa autorizar.</p>}
      {meu && SITUACOES_ALMOX_CANCELAVEIS.includes(sit) && (
        <button className="botao-secundario" onClick={() => void cancelar()}>
          Cancelar o pedido
        </button>
      )}
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
    </Tela>
  );
}

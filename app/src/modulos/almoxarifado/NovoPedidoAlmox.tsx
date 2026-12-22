/** Pedir material ao almoxarifado: escolhe os itens pela foto, a quantidade e o destino. Quem autoriza analisa. */
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { buscaItemAlmox, quantidadeAlmox } from '@crads/dominio';
import { Icone } from '../../componentes/Icone';
import { Tela } from '../../componentes/Tela';
import { useApp } from '../../contexto';
import { CAMPO_DECIMAL, lerNumero } from '../../plataforma/numero';
import { useAlmox, usePapelAlmox } from './dados';
import { useAlmoxViveiros } from './DetalheItem';
import { usePatrimonio } from './dadosPatrimonio';
import { FotoItem } from './FotoItem';

export function NovoPedidoAlmox() {
  const { repo, viveiroId } = useApp();
  const dados = useAlmox();
  const papel = usePapelAlmox();
  const pend = (usePatrimonio()?.pendencias ?? []).filter((p) => p.usuario_id === papel.id);
  const viveiros = useAlmoxViveiros();
  const navegar = useNavigate();
  const [busca, setBusca] = useState('');
  const [qtd, setQtd] = useState<Record<string, string>>({});
  const [destino, setDestino] = useState('');
  const [obs, setObs] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const meuViveiro = viveiros.find((v) => v.id === viveiroId);
  const destinoFinal = destino || meuViveiro?.nome || '';

  if (!papel.pede) return <Tela titulo="Pedir material"><p className="mensagem alerta">Peça ao administrador o acesso ao almoxarifado.</p></Tela>;
  if (!dados) return <Tela titulo="Pedir material"><p className="vazio">Carregando…</p></Tela>;
  const itens = dados.itens.filter((i) => buscaItemAlmox(i, busca));
  const escolhidos = dados.itens.filter((i) => (lerNumero(qtd[i.id] ?? '') ?? 0) > 0);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    if (!escolhidos.length) return setErro('Escolha pelo menos um item e a quantidade.');
    if (!destinoFinal.trim()) return setErro('Diga para onde vai o material.');
    setEnviando(true);
    try {
      const viv = viveiros.find((v) => v.nome === destinoFinal);
      const p = await repo.salvar('almox_pedido', {
        codigo: await repo.codigoProvisorio('PA'),
        solicitante_usuario_id: papel.id,
        solicitante_nome: papel.nome,
        destino: destinoFinal.trim(),
        destino_viveiro_id: viv?.id ?? null,
        observacao: obs.trim(),
        situacao: 'enviado',
        enviado_em: new Date().toISOString(),
        itens: escolhidos.map((i) => ({ item_id: i.id, nome: i.nome, unidade: i.unidade, pedida: lerNumero(qtd[i.id]) ?? 0 })),
      });
      navegar(`/almoxarifado/pedidos/${p.id}?novo=1`, { replace: true });
    } catch (e2) {
      setErro(e2 instanceof Error ? e2.message : 'Não foi possível enviar.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela titulo="Pedir material">
      {pend.length > 0 && (
        <div className="bloqueio" data-testid="bloqueio">
          <b>Saída bloqueada: só EPI</b>
          {pend.map((p) => (
            <p key={`${p.bem_id}${p.tipo}`}>{p.texto}</p>
          ))}
          <Link to="/almoxarifado/comigo">Ver o que está com você</Link>
        </div>
      )}
      <form className="formulario" onSubmit={enviar} data-testid="form-pedido-almox">
        <p className="dica explica">Escolha os itens e escreva quanto precisa. Depois da autorização, o almoxarifado entrega.</p>
        <label className="busca-almox">
          <span className="so-leitor">Procurar item</span>
          <input type="search" placeholder="Procurar item" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <ul className="lista">
          {itens.map((i) => (
            <li key={i.id} className="item-almox escolher" data-testid="escolher-item-almox">
              <FotoItem item={i.reg} tamanho={56} />
              <div className="item-almox-texto">
                <strong>{i.nome}</strong>
                <span className="dica">Tem {quantidadeAlmox(Math.max(0, i.saldo), i.unidade)}</span>
              </div>
              <label className="qtd-pedido">
                <span className="so-leitor">Quantidade de {i.nome}</span>
                <input {...CAMPO_DECIMAL} placeholder="0" value={qtd[i.id] ?? ''} onChange={(e) => setQtd({ ...qtd, [i.id]: e.target.value })} aria-label={`Quantidade de ${i.nome}`} />
                <small>{i.unidade}</small>
              </label>
            </li>
          ))}
          {!itens.length && <li className="vazio">Nenhum item.</li>}
        </ul>
        {papel.pedeCompra && (
          <Link className="fazer-almox" to="/almoxarifado/compras/nova">
            Não achou? Peça a compra <b aria-hidden="true">›</b>
          </Link>
        )}
        <label>
          Para onde vai
          <input list="destinos-pedido" value={destinoFinal} onChange={(e) => setDestino(e.target.value)} placeholder="Viveiro, setor ou município" required />
          <datalist id="destinos-pedido">
            {viveiros.map((v) => (
              <option key={v.id} value={v.nome} />
            ))}
          </datalist>
        </label>
        <label>
          Observação (opcional)
          <textarea className="texto-curto" rows={2} value={obs} onChange={(e) => setObs(e.target.value)} />
        </label>
        {escolhidos.length > 0 && (
          <p className="total-prontas" data-testid="resumo-pedido-almox">
            Pedido: <b>{escolhidos.map((i) => `${i.nome} (${quantidadeAlmox(lerNumero(qtd[i.id]) ?? 0, i.unidade)})`).join('; ')}</b>
          </p>
        )}
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <button className="botao-principal" disabled={enviando}>
          <Icone nome="certo" /> {enviando ? 'Enviando…' : 'Enviar pedido'}
        </button>
      </form>
    </Tela>
  );
}

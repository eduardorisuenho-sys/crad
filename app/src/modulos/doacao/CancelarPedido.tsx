/**
 * Cancelar o pedido (em análise ou aprovado): quem pediu ou o gestor. O motivo
 * fica no pedido; quem e quando, na auditoria. Se havia mudas reservadas, o
 * servidor as devolve ao catálogo na hora em que o cancelamento chega.
 */
import { useState } from 'react';
import { Icone } from '../../componentes/Icone';
import { useApp } from '../../contexto';

const MOTIVOS = ['Vou pedir em outro viveiro', 'Não preciso mais das mudas', 'Outro motivo'];

export function CancelarPedido({ doacaoId, aprovado, equipe }: { doacaoId: string; aprovado: boolean; equipe: boolean }) {
  const { repo } = useApp();
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [outro, setOutro] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  if (!aberto)
    return (
      <button type="button" className="botao-secundario" onClick={() => setAberto(true)}>
        <Icone nome="lixo" /> Cancelar pedido
      </button>
    );

  async function cancelar() {
    const texto = motivo === 'Outro motivo' ? outro.trim() : motivo;
    if (!texto) return setErro(motivo === 'Outro motivo' ? 'Escreva o motivo.' : 'Escolha o motivo.');
    setSalvando(true);
    try {
      await repo.salvar('doacao', { situacao: 'cancelada', cancelado_motivo: texto }, doacaoId);
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e));
    }
    setSalvando(false);
  }

  return (
    <section className="cartao" data-testid="cancelar-pedido">
      <h2>Cancelar o pedido?</h2>
      {aprovado && <p className="dica">As mudas reservadas para este pedido voltam ao catálogo do viveiro assim que o cancelamento chegar ao servidor.</p>}
      <fieldset className="meses">
        <legend>Por quê?</legend>
        {(equipe ? MOTIVOS.slice(1) : MOTIVOS).map((m) => (
          <button key={m} type="button" className={`chip ${motivo === m ? 'ativo' : ''}`} aria-pressed={motivo === m} onClick={() => (setMotivo(m), setErro(''))}>
            {m}
          </button>
        ))}
      </fieldset>
      {motivo === 'Outro motivo' && (
        <label className="formulario">
          Motivo
          <input value={outro} onChange={(e) => setOutro(e.target.value)} />
        </label>
      )}
      {erro && <p className="erro">{erro}</p>}
      <div className="acoes">
        <button type="button" className="botao-principal" disabled={salvando} onClick={() => void cancelar()}>
          <Icone nome="certo" /> Cancelar o pedido
        </button>
        <button type="button" className="botao-secundario" onClick={() => setAberto(false)}>
          <Icone nome="voltar" /> Não cancelar
        </button>
      </div>
    </section>
  );
}

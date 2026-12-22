/**
 * Administrador: nome e cargo do secretário da SEMARH, destinatário do ofício
 * de solicitação de mudas que o app prepara. Vale para todos os ofícios
 * baixados a partir de agora.
 */
import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CHAVE_SECRETARIO, SECRETARIO_PADRAO, secretarioEmVigor } from '@crads/dominio';
import { useApp } from '../contexto';
import { Icone } from './Icone';

export function EditarSecretario() {
  const { db, repo } = useApp();
  const atual = useLiveQuery(async () => (await db.colecao('parametro').toArray()).find((p) => p.chave === CHAVE_SECRETARIO && !p.viveiro_id && !p.excluido) ?? null, [db]);
  const [nome, setNome] = useState<string | null>(null);
  const [cargo, setCargo] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const emVigor = secretarioEmVigor(atual?.valor);
  useEffect(() => {
    if (atual === undefined || nome !== null) return;
    setNome(emVigor.nome);
    setCargo(emVigor.cargo);
  }, [atual, nome, emVigor.nome, emVigor.cargo]);

  async function salvar(valor: { nome: string; cargo: string }) {
    setMsg('');
    if (!valor.nome.trim() || !valor.cargo.trim()) return setMsg('Escreva o nome e o cargo.');
    await repo.salvar('parametro', { chave: CHAVE_SECRETARIO, valor: { nome: valor.nome.trim(), cargo: valor.cargo.trim() }, descricao: 'Secretário da SEMARH (destinatário do ofício)' }, atual?.id);
    setNome(valor.nome.trim());
    setCargo(valor.cargo.trim());
    setMsg('Salvo. Os ofícios baixados a partir de agora saem com este nome.');
  }

  return (
    <details className="cartao" data-testid="editar-secretario">
      <summary>Secretário da SEMARH (ofício)</summary>
      <p className="dica explica">O ofício de solicitação de mudas que o app prepara é endereçado a esta pessoa.</p>
      <label className="formulario">
        Nome do secretário
        <input value={nome ?? emVigor.nome} onChange={(e) => setNome(e.target.value)} />
      </label>
      <label className="formulario">
        Cargo
        <input value={cargo ?? emVigor.cargo} onChange={(e) => setCargo(e.target.value)} />
      </label>
      {msg && <p className="mensagem">{msg}</p>}
      <div className="acoes">
        <button type="button" className="botao-principal" onClick={() => void salvar({ nome: nome ?? emVigor.nome, cargo: cargo ?? emVigor.cargo })}>
          <Icone nome="certo" /> Salvar secretário
        </button>
        <button type="button" className="botao-secundario" onClick={() => void salvar(SECRETARIO_PADRAO)}>
          Voltar ao nome original
        </button>
      </div>
    </details>
  );
}

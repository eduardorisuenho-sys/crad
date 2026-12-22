/** Patrimônio guardado no aparelho, e as ações que passam pelo servidor. */
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { chavePatrimonio, diaNoTocantins, normalizarBusca, pendenciasDeBens, type PendenciaBem, type Registro } from '@crads/dominio';
import { useApp } from '../../contexto';
import { chamarAlmox } from './api';

export interface DadosPatrimonioApp {
  bens: Registro[];
  emprestimos: Registro[];
  ocorrencias: Registro[];
  pendencias: PendenciaBem[];
}

export function usePatrimonio(): DadosPatrimonioApp | undefined {
  const { db } = useApp();
  return useLiveQuery(async () => {
    const [bens, emprestimos, ocorrencias] = await Promise.all(['almox_bem', 'almox_emprestimo', 'almox_ocorrencia'].map(async (c) => (await db.colecao(c).toArray()).filter((r) => !r.excluido)));
    return { bens, emprestimos, ocorrencias, pendencias: pendenciasDeBens(emprestimos, ocorrencias, diaNoTocantins()) };
  }, [db]);
}

/** Chama o servidor, sincroniza e só então libera a tela (com a mudança já no aparelho). */
export function useAcaoAlmox() {
  const { sessao, sincronizar } = useApp();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  async function acao<T = Registro>(caminho: string, corpo: unknown): Promise<T | null> {
    setErro('');
    setOcupado(true);
    try {
      await sincronizar(); // o que foi registrado neste celular vai primeiro
      const r = await chamarAlmox<T>(sessao, caminho, corpo);
      await sincronizar();
      return r;
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível.');
      return null;
    } finally {
      setOcupado(false);
    }
  }
  return { acao, ocupado, erro, setErro };
}

export const emDataUrl = (b: Blob) =>
  new Promise<string>((ok, falha) => {
    const l = new FileReader();
    l.onload = () => ok(String(l.result));
    l.onerror = () => falha(new Error('Não foi possível ler a foto.'));
    l.readAsDataURL(b);
  });

export const CLASSE_BEM: Record<string, string> = { disponivel: ' ok', emprestado: ' perto', manutencao: '', perdido: ' comprar', furtado: ' comprar', baixado: '' };

/** Procura pela plaqueta (só quando a busca é um número) ou por nome, lugar e pessoa. */
export function buscaBem(b: Registro, busca: string): boolean {
  const n = normalizarBusca(busca);
  if (!n) return true;
  if (/^(pat\.?)?[\s\d./-]*\d[\s\d./-]*$/i.test(busca.trim()) && String(b.patrimonio_chave).includes(chavePatrimonio(busca))) return true;
  return normalizarBusca(`${String(b.nome)} ${String(b.local ?? '')} ${String(b.responsavel_nome ?? '')}`).includes(n);
}

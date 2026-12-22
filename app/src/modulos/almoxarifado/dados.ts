/** Dados do almoxarifado guardados no aparelho (funcionam sem internet). */
import { useLiveQuery } from 'dexie-react-hooks';
import { itensComSaldo, type ItemAlmox, type Registro } from '@crads/dominio';
import { useApp } from '../../contexto';

const ativos = (rs: Registro[]) => rs.filter((r) => !r.excluido);

export interface DadosAlmoxApp {
  itens: ItemAlmox[];
  movs: Registro[];
  pedidos: Registro[];
  edicoes: Registro[];
  /** pedidos de compra de itens que o almoxarifado não tem */
  compras: Registro[];
}

export function useAlmox(): DadosAlmoxApp | undefined {
  const { db } = useApp();
  return useLiveQuery(async () => {
    const [itens, movs, pedidos, edicoes, compras] = await Promise.all(['almox_item', 'almox_mov', 'almox_pedido', 'almox_edicao', 'almox_compra'].map(async (c) => ativos(await db.colecao(c).toArray())));
    return { itens: itensComSaldo(itens, movs), movs, pedidos, edicoes, compras };
  }, [db]);
}

/** Quem pode o quê no almoxarifado (o administrador pode tudo; o gestor só olha). */
export function usePapelAlmox() {
  const { sessao, pode } = useApp();
  const admin = !!sessao?.gestorGeral;
  // o almoxarifado é central: as permissões valem em qualquer viveiro (tabela "Permissões")
  const almoxarife = admin || pode('almox_cadastrar', '');
  const entrega = admin || pode('almox_entregar', '');
  const autoriza = admin || pode('almox_aprovar', '');
  /** cadastra bens, empresta e recebe de volta */
  const patrimonio = admin || pode('almox_patrimonio', '');
  const pede = admin || pode('almox_pedir', '');
  /** pede a compra de item que o almoxarifado não tem (aprovar e editar: só o administrador) */
  const pedeCompra = admin || pode('almox_comprar', '');
  /** vê o almoxarifado inteiro (estoque, compras, saídas, todos os pedidos e relatórios) */
  const veTudo = admin || almoxarife || patrimonio || entrega || pode('almox_ver_tudo', '');
  return { admin, almoxarife, patrimonio, entrega, autoriza, pede, pedeCompra, veTudo, id: sessao?.id ?? '', nome: sessao?.nome ?? '' };
}

export const dataHoraBR = (v: unknown) => {
  const s = String(v ?? '');
  if (!s) return '';
  const d = new Date(s.replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? s.slice(0, 10).split('-').reverse().join('/') : `${d.toLocaleDateString('pt-BR')} ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
};

export const CLASSE_SITUACAO: Record<string, string> = { tem: 'ok', perto: 'perto', abaixo: 'comprar', acabou: 'comprar' };

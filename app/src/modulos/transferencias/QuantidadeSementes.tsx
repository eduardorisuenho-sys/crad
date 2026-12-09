/** Quantidade de sementes numa medida só, à escolha: quilos, gramas ou unidades. */
import { numBR } from '@crads/dominio';
import { CAMPO_DECIMAL, lerNumero } from '../../plataforma/numero';

export type UnidadeSementes = 'kg' | 'g' | 'unidades';

export const ROTULO_UNIDADE: Record<UnidadeSementes, string> = { kg: 'kg (quilos)', g: 'g (gramas)', unidades: 'unidades (sementes)' };

/** O que vai para o servidor: gramas ou número de sementes. */
export function paraQuantidade(valor: string, unidade: UnidadeSementes): { g: number; unid: number } {
  const n = lerNumero(valor) ?? 0;
  if (unidade === 'unidades') return { g: 0, unid: Math.round(n) };
  return { g: unidade === 'kg' ? Math.round(n * 1000 * 1000) / 1000 : n, unid: 0 };
}

/** A medida mais natural para mostrar uma quantidade já registrada. */
export function deQuantidade(g: number, unid: number): { valor: string; unidade: UnidadeSementes } {
  if (g > 0) return g >= 1000 ? { valor: numBR(g / 1000, 3).replace(/\./g, ''), unidade: 'kg' } : { valor: numBR(g, 3).replace(/\./g, ''), unidade: 'g' };
  if (unid > 0) return { valor: String(unid), unidade: 'unidades' };
  return { valor: '', unidade: 'kg' };
}

export function CampoQuantidadeSementes({
  valor,
  unidade,
  aoMudarValor,
  aoMudarUnidade,
  rotulo = 'Quanto vai',
}: {
  valor: string;
  unidade: UnidadeSementes;
  aoMudarValor: (v: string) => void;
  aoMudarUnidade: (u: UnidadeSementes) => void;
  rotulo?: string;
}) {
  return (
    <div className="campo-com-unidade">
      <label>
        {rotulo}
        <input {...CAMPO_DECIMAL} required value={valor} onChange={(e) => aoMudarValor(e.target.value)} />
      </label>
      <label>
        Medida
        <select value={unidade} onChange={(e) => aoMudarUnidade(e.target.value as UnidadeSementes)}>
          {(Object.keys(ROTULO_UNIDADE) as UnidadeSementes[]).map((u) => (
            <option key={u} value={u}>
              {ROTULO_UNIDADE[u]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

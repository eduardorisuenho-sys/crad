import { describe, expect, it } from 'vitest';
import { painelAlmox, relatorioGestao } from '../src/almox-gestao';

const item = (id: string, nome: string, categoria: string) => ({ id, nome, categoria, unidade: 'unidade', codigo: id, minimo: 0, ativo: true });
let n = 0;
const mov = (item_id: string, tipo: string, quantidade: number, dia: string, extra: Record<string, unknown> = {}) => ({ id: `m${n++}`, item_id, tipo, quantidade, unidade: 'unidade', criado_no_aparelho_em: `${dia}T12:00:00Z`, ...extra });
const errada = mov('luva', 'saida', 9, '2026-12-11', { destino: 'Gurupi' });
const dados = {
  hoje: '2026-12-20',
  pedidos: [],
  itens: [item('luva', 'Luva', 'epi'), item('tubo', 'Tubete', 'recipiente'), item('pa', 'Pá', 'ferramenta'), item('foice', 'Foice', 'ferramenta')],
  movs: [
    mov('luva', 'entrada', 50, '2026-10-01'),
    mov('tubo', 'entrada', 1000, '2026-10-01'),
    mov('pa', 'entrada', 3, '2026-10-01'),
    mov('foice', 'entrada', 2, '2026-12-15'),
    mov('pa', 'saida', 1, '2026-10-25', { destino: 'Palmas' }),
    mov('luva', 'saida', 10, '2026-12-01', { destino: 'Palmas' }),
    mov('luva', 'saida', 20, '2026-12-10', { destino: 'Gurupi' }),
    mov('tubo', 'saida', 400, '2026-12-10', { destino: 'Palmas' }),
    errada,
    mov('luva', 'acerto', 9, '2026-12-11', { estorno_de: errada.id }),
  ],
};
const mes = { de: '2026-11-21', ate: '2026-12-20' };

describe('painel de gestão do almoxarifado', () => {
  it('o que mais sai (vezes e quantidade), sem contar o lançamento desfeito', () => {
    const p = painelAlmox(dados, mes);
    expect(p.itens.map((i) => [i.nome, i.vezes, i.quantidade])).toEqual([['Luva', 2, 30], ['Tubete', 1, 400]]);
    expect(p).toMatchObject({ saidas: 3, entradas: 1, itensQueSairam: 2, antes: 1 });
    expect(p.destinos.map((d) => [d.nome, d.vezes])).toEqual([['Palmas', 2], ['Gurupi', 1]]);
  });

  it('o que não sai: tem estoque e não saiu no período; diz há quantos dias e se nunca saiu', () => {
    expect(painelAlmox(dados, mes).parados).toEqual([
      { id: 'pa', nome: 'Pá', saldo: 2, unidade: 'unidade', dias: 56, nunca: false },
      { id: 'foice', nome: 'Foice', saldo: 2, unidade: 'unidade', dias: 5, nunca: true },
    ]);
    // olhando tudo, a pá já saiu: só a foice nunca saiu
    expect(painelAlmox(dados).parados.map((i) => i.nome)).toEqual(['Foice']);
  });

  it('tocar num destino filtra o resto, mas a lista de destinos continua inteira', () => {
    const p = painelAlmox(dados, { ...mes, destino: 'Gurupi' });
    expect(p.saidas).toBe(1);
    expect(p.itens.map((i) => i.nome)).toEqual(['Luva']);
    expect(p.destinos).toHaveLength(2);
    const i = painelAlmox(dados, { ...mes, item: 'tubo' });
    expect(i.destinos.map((d) => d.nome)).toEqual(['Palmas']);
    expect(i.itens).toHaveLength(2);
    const m = painelAlmox(dados, { mes: '2026-10' });
    expect(m.itens.map((x) => x.nome)).toEqual(['Pá']);
    expect(m.meses.map((x) => [x.chave, x.saidas])).toEqual([['2026-10', 1], ['2026-12', 3]]);
  });

  it('vai acabar: pelo ritmo das saídas, só com histórico suficiente', () => {
    // luva: 30 em 80 dias; restam 20 → 53 dias. Tubete e pá têm uma saída só: não dá para prever.
    expect(painelAlmox(dados, mes).vaoAcabar).toEqual([{ id: 'luva', nome: 'Luva', saldo: 20, unidade: 'unidade', dias: 53 }]);
    expect(painelAlmox({ ...dados, hoje: '2026-10-10' }).vaoAcabar).toEqual([]);
  });

  it('não compara com antes quando o almoxarifado ainda não existia', () => {
    expect(painelAlmox(dados, { de: '2026-01-01', ate: '2026-12-20' }).antes).toBeUndefined();
  });

  it('PDF e planilha levam os mesmos filtros', () => {
    const r = relatorioGestao(dados, { ...mes, destino: 'Gurupi' });
    expect(r.tabelas[0].linhas).toEqual([['1º', 'Luva', '1', '100%', '20 unidades']]);
    expect(r.tabelas[3].linhas).toHaveLength(1);
    expect(r.resumo[0]).toBe('1 saída de 1 item.');
    expect(relatorioGestao({ ...dados, movs: [] }).resumo).toEqual(['Nada saiu neste período.']);
  });
});

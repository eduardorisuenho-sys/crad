import { describe, expect, it } from 'vitest';
import { pl, rotuloCanteiro } from '../src';

describe('plural e canteiro', () => {
  it('escolhe singular só para 1', () => {
    expect(pl(1, 'árvore')).toBe('árvore');
    expect(pl(0, 'árvore')).toBe('árvores');
    expect(pl(3, 'pedido retirado', 'pedidos retirados')).toBe('pedidos retirados');
    expect(pl(undefined, 'lote')).toBe('lotes');
  });
  it('não repete a palavra canteiro', () => {
    expect(rotuloCanteiro('9')).toBe('canteiro 9');
    expect(rotuloCanteiro('canteiro 9')).toBe('canteiro 9');
    expect(rotuloCanteiro('Canteiro A')).toBe('Canteiro A');
    expect(rotuloCanteiro('')).toBe('');
  });
});

describe('somar medidas', () => {
  it('junta g e kg num peso só e separa as outras medidas', async () => {
    const { somarMedidas, contar } = await import('../src');
    expect(somarMedidas([{ quantidade: 500, unidade: 'g' }, { quantidade: 1, unidade: 'kg' }, { quantidade: 3, unidade: 'litros' }, { quantidade: 1, unidade: 'frutos' }, { quantidade: 0, unidade: 'g' }])).toBe('1,5 kg · 3 litros · 1 fruto');
    expect(somarMedidas([{ quantidade: 250, unidade: 'g' }])).toBe('250 g');
    expect(somarMedidas([])).toBe('');
    expect(contar(3178, 'muda')).toBe('3.178 mudas');
    expect(contar(1, 'pedido')).toBe('1 pedido');
  });
});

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

import { describe, expect, it } from 'vitest';
import { relatorioPedidos } from '@crads/dominio';
import { abasPedidos } from '../src/modulos/relatorios/exportarPedidos';

const vazio = { viveiros: [], especies: [], nomesPopulares: [], municipios: [], pessoas: [], doacoes: [], doacaoItens: [], retiradas: [], historicoProgramas: [], plantios: [], plantioItens: [], monitoramentos: [], monitoramentoItens: [], fotos: [] };

describe('planilha do relatório de pedidos', () => {
  it('uma aba por tabela, uma linha por espécie de cada pedido, e o resumo', () => {
    const r = relatorioPedidos({
      ...vazio,
      nomesPopulares: [{ id: 'n', especie_id: 'ipe', nome: 'Ipê-amarelo' }, { id: 'n2', especie_id: 'baru', nome: 'Baru' }],
      pessoas: [{ id: 'p', nome: 'Maria da Silva', tipo: 'fisica' }],
      doacoes: [{ id: 'd', codigo: 'DO-2026-010', solicitante_pessoa_id: 'p', situacao: 'enviada', criado_no_aparelho_em: '2026-11-02T10:00:00Z' }],
      doacaoItens: [{ id: 'i', doacao_id: 'd', especie_id: 'ipe', qtd_pedida: 12 }, { id: 'i2', doacao_id: 'd', especie_id: 'baru', qtd_pedida: 3 }],
    });
    const abas = abasPedidos(r, 'Tudo');
    expect(abas.map((a) => a.nome)).toEqual(['Resumo', 'Pedidos', 'Espécies de cada pedido', 'Por espécie', 'Por mês', 'Por município', 'Por quem pediu', 'Por finalidade', 'Por situação']);
    const pedidos = abas[1].linhas;
    expect(pedidos[1].slice(0, 3)).toEqual(['DO-2026-010', '02/11/2026', 'Maria da Silva']);
    expect(pedidos[1][10]).toBe('Ipê-amarelo 12; Baru 3');
    expect(abas[2].linhas.slice(1, -1).map((l) => [l[4], l[5]])).toEqual([['Ipê-amarelo', 12], ['Baru', 3]]);
    // linha Total no fim de cada tabela
    expect(pedidos.at(-1)?.[0]).toBe('Total');
    expect(pedidos.at(-1)?.[11]).toBe(15);
    expect(abas[2].linhas.at(-1)?.slice(0, 6)).toEqual(['Total', '', '', '', '', 15]);
    expect(abas[3].linhas.at(-1)?.slice(0, 3)).toEqual(['Total', 1, 15]);
    for (const a of abas.slice(1)) expect(a.linhas.at(-1)?.[0], a.nome).toBe('Total');
    expect(abas[0].linhas[3]).toEqual(['1 pedido de 1 solicitante: 15 mudas pedidas e 0 entregues (0% do que foi pedido).']);
    // nada de CPF, telefone ou e-mail
    expect(JSON.stringify(abas)).not.toMatch(/cpf|telefone|e-mail/i);
  });
});

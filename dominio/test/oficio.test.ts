import { describe, expect, it } from 'vitest';
import { localEData, numeroPorExtenso, paragrafoPedido, secretarioEmVigor, SECRETARIO_PADRAO, vocativo } from '../src/oficio';

describe('ofício de solicitação de mudas', () => {
  it('número por extenso', () => {
    expect(numeroPorExtenso(1)).toBe('um');
    expect(numeroPorExtenso(16)).toBe('dezesseis');
    expect(numeroPorExtenso(21)).toBe('vinte e um');
    expect(numeroPorExtenso(100)).toBe('cem');
    expect(numeroPorExtenso(101)).toBe('cento e um');
    expect(numeroPorExtenso(250)).toBe('duzentos e cinquenta');
    expect(numeroPorExtenso(1000)).toBe('mil');
    expect(numeroPorExtenso(1020)).toBe('mil e vinte');
    expect(numeroPorExtenso(1100)).toBe('mil e cem');
    expect(numeroPorExtenso(1250)).toBe('mil duzentos e cinquenta');
    expect(numeroPorExtenso(2000)).toBe('dois mil');
    expect(numeroPorExtenso(16680)).toBe('dezesseis mil seiscentos e oitenta');
    expect(numeroPorExtenso(1_000_000)).toBe('um milhão');
    expect(numeroPorExtenso(1, true)).toBe('uma');
    expect(numeroPorExtenso(2, true)).toBe('duas');
    expect(numeroPorExtenso(222, true)).toBe('duzentas e vinte e duas');
    expect(numeroPorExtenso(2001, true)).toBe('duas mil e uma');
    expect(numeroPorExtenso(12, true)).toBe('doze');
  });

  it('secretário: o de Ajustes, ou o padrão; tratamento pelo cargo', () => {
    expect(secretarioEmVigor(null)).toEqual(SECRETARIO_PADRAO);
    expect(secretarioEmVigor({ nome: ' Ana Souza ', cargo: '' })).toEqual({ nome: 'Ana Souza', cargo: SECRETARIO_PADRAO.cargo });
    expect(vocativo('Secretária do Meio Ambiente').vocativo).toBe('Senhora Secretária');
    expect(vocativo(SECRETARIO_PADRAO.cargo)).toEqual({ tratamento: 'Ilmo. Senhor', vocativo: 'Senhor Secretário' });
  });

  it('local e data por extenso', () => {
    expect(localEData('Palmas', 'TO', new Date(2026, 11, 15))).toBe('Palmas – TO, 15 de dezembro de 2026.');
    expect(localEData(undefined, 'TO', new Date(2026, 0, 2))).toBe('2 de janeiro de 2026.');
  });

  it('texto do pedido: instituição ou pessoa, total por extenso, APP e local', () => {
    expect(paragrafoPedido({ solicitante: 'Maria Silva', instituicao: 'Prefeitura de Exemplo', viveiro: 'CRAD PALMAS', total: 100, app: 'Margem de rio ou córrego, Nascente ou olho d’água', local: 'Córrego Exemplo' })).toBe(
      'A instituição Prefeitura de Exemplo, por meio de Maria Silva, vem respeitosamente solicitar ao Centro de Recuperação de Áreas Degradadas (CRAD) – CRAD PALMAS o fornecimento de 100 (cem) mudas nativas, relacionadas abaixo, para plantio em Área de Preservação Permanente (margem de rio ou córrego, nascente ou olho d’água), no local: Córrego Exemplo.',
    );
    expect(paragrafoPedido({ solicitante: 'João', instituicao: 'particular', total: 1 })).toBe(
      'Eu, João, venho respeitosamente solicitar ao Centro de Recuperação de Áreas Degradadas (CRAD) o fornecimento de 1 (uma) muda nativa, relacionada abaixo, para plantio em Área de Preservação Permanente.',
    );
  });
});

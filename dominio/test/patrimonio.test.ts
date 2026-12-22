import { describe, expect, it } from 'vitest';
import { chavePatrimonio, colecao, diaNoTocantins, ehProvisorio, formatarCodigo, lerListaPatrimonio, mensagemBloqueio, notificacaoPara, numeroPatrimonio, pendenciasDaPessoa, pendenciasDeBens, pendenciasPatrimonio, podeEscrever, podeLer, relatorioAlmox, violacaoRegra } from '../src/index';
import { coletorPalmas, gestorGeral, viveiristaPalmas, VIV_PALMAS } from './apoio';

const HOJE = '2026-12-22';
const bem = (id: string, nome: string, patrimonio: string, m = {}) => ({ id, nome, patrimonio, patrimonio_chave: chavePatrimonio(patrimonio), estado: 'bom', situacao: 'disponivel', categoria: 'ferramenta', local: 'Almoxarifado Central', ...m });
const emp = (id: string, quem: string, ate: string, bens: object[], m = {}) => ({ id, codigo: `CO-2026-000${id}`, comodatario_usuario_id: quem, comodatario_nome: quem === 'u1' ? 'Ana Lima' : 'Beto Sá', entregue_em: '2026-12-01T10:00:00Z', devolver_ate: ate, situacao: 'ativo', bens, ...m });
const b = (bem_id: string, m = {}) => ({ bem_id, patrimonio: '004512', nome: 'Roçadeira', estado: 'bom', ...m });
const oc = (id: string, tipo: string, bem_id: string, emprestimo_id: string, m = {}) => ({ id, codigo: `OC-2026-000${id}`, tipo, bem_id, emprestimo_id, usuario_id: 'u1', usuario_nome: 'Ana Lima', bem_nome: 'Roçadeira', patrimonio: '004512', situacao: 'aberta', criado_no_aparelho_em: '2026-12-20T10:00:00Z', ...m });
const almoxarife = { id: 'almox', gestorGeral: false, solicitante: false, perfisPorViveiro: {}, almox: 'almoxarife' as const };
const gestorViv = { id: 'gviv', gestorGeral: false, solicitante: false, perfisPorViveiro: { [VIV_PALMAS]: ['gestor' as const] } };

describe('patrimônio', () => {
  it('o número da plaqueta: só dígitos, e os zeros da frente não criam outro bem', () => {
    expect(numeroPatrimonio('Pat. 004.512')).toBe('004512');
    expect(chavePatrimonio('004512')).toBe(chavePatrimonio('4512'));
    expect(chavePatrimonio('000')).toBe('0');
    expect(formatarCodigo('CO', 2026, 7)).toBe('CO-2026-0007');
    expect(ehProvisorio('OC-P-AB12-3')).toBe(true);
    // 22h30 de 22/12 no Tocantins já é dia 23 em UTC
    expect(diaNoTocantins(Date.parse('2026-12-23T01:30:00Z'))).toBe(HOJE);
  });

  it('pendências: atrasado (só depois do prazo), quebrado sem devolver, perdido até a liberação', () => {
    expect(pendenciasDeBens([emp('1', 'u1', HOJE, [b('b1')])], [], HOJE)).toEqual([]);
    expect(pendenciasDeBens([emp('1', 'u1', '2026-12-19', [b('b1')])], [], HOJE)).toMatchObject([{ tipo: 'atrasado', dias: 3, usuario_nome: 'Ana Lima' }]);
    // devolvido não conta mais, mesmo com o outro bem do termo ainda fora
    expect(pendenciasDeBens([emp('1', 'u1', '2026-12-19', [b('b1', { devolvido_em: '2026-12-18' }), b('b2')])], [], HOJE)).toMatchObject([{ bem_id: 'b2' }]);
    // quebrado no prazo já bloqueia, e atrasado + quebrado é uma pendência só
    expect(pendenciasDeBens([emp('1', 'u1', '2026-12-10', [b('b1')])], [oc('1', 'quebrou', 'b1', '1')], HOJE)).toMatchObject([{ tipo: 'quebrado', dias: 2, ocorrencia_codigo: 'OC-2026-0001' }]);
    // perdido: fica até a ocorrência ser resolvida, mesmo com o termo encerrado
    const perdido = oc('2', 'furtado', 'b1', '1');
    expect(pendenciasDeBens([emp('1', 'u1', '2026-12-10', [b('b1')], { situacao: 'encerrado' })], [perdido], HOJE)).toMatchObject([{ tipo: 'perdido' }]);
    expect(pendenciasDeBens([], [{ ...perdido, situacao: 'resolvida' }], HOJE)).toEqual([]);
    // problema de um bem que estava no almoxarifado não bloqueia ninguém
    expect(pendenciasDeBens([], [oc('3', 'perdido', 'b9', '', { usuario_id: '', usuario_nome: '' })], HOJE)).toEqual([]);
  });

  it('bloqueio por pessoa: pela conta ou pelo nome igual', () => {
    const p = pendenciasDeBens([emp('1', 'u1', '2026-12-19', [b('b1')])], [], HOJE);
    expect(pendenciasDaPessoa(p, { id: 'u1' })).toHaveLength(1);
    expect(pendenciasDaPessoa(p, { nome: ' ana  LIMA ' })).toHaveLength(1);
    expect(pendenciasDaPessoa(p, { nome: 'Ana' })).toHaveLength(0);
    expect(pendenciasDaPessoa(p, { nome: '' })).toHaveLength(0);
    expect(mensagemBloqueio(p)).toBe('Saída bloqueada para Ana Lima. Roçadeira (Pat. 004512): era para devolver até 19/12/2026.');
    expect(mensagemBloqueio([])).toBe('');
  });

  it('quem vê: almoxarife e gestor veem os bens; o CPF só o almoxarife, o administrador e a própria pessoa', () => {
    const bemC = colecao('almox_bem');
    const cpf = colecao('almox_comodatario');
    const empC = colecao('almox_emprestimo');
    const dela = { usuario_id: viveiristaPalmas.id };
    expect([almoxarife, gestorViv, gestorGeral].map((c) => podeLer(c, bemC, {}))).toEqual([true, true, true]);
    expect([viveiristaPalmas, coletorPalmas].map((c) => podeLer(c, bemC, {}))).toEqual([false, false]);
    expect([almoxarife, gestorGeral, viveiristaPalmas].map((c) => podeLer(c, cpf, dela))).toEqual([true, true, true]);
    expect([gestorViv, coletorPalmas].map((c) => podeLer(c, cpf, dela))).toEqual([false, false]);
    expect([viveiristaPalmas, coletorPalmas, gestorViv].map((c) => podeLer(c, empC, { comodatario_usuario_id: viveiristaPalmas.id }))).toEqual([true, false, true]);
    // quem está com o bem avisa o problema; o gestor só olha
    const ocC = colecao('almox_ocorrencia');
    expect(podeEscrever(viveiristaPalmas, ocC, dela)).toBe(true);
    expect(podeEscrever(coletorPalmas, ocC, dela)).toBe(false);
    expect(podeEscrever(gestorViv, ocC, dela)).toBe(false);
    expect(podeEscrever(gestorViv, bemC, {})).toBe(false);
  });

  it('regras: o empréstimo e a situação do bem só mudam no servidor', () => {
    const c = colecao('almox_bem');
    const novo = bem('b1', 'Roçadeira', '004512');
    expect(violacaoRegra(c, null, novo, almoxarife)).toBeNull();
    expect(violacaoRegra(c, null, { ...novo, patrimonio_chave: '99' }, almoxarife)).toMatch(/plaqueta/);
    expect(violacaoRegra(c, null, { ...novo, situacao: 'emprestado' }, almoxarife)).toBeTruthy();
    expect(violacaoRegra(c, novo, { ...novo, nome: 'Roçadeira Stihl' }, almoxarife)).toBeNull();
    expect(violacaoRegra(c, novo, { ...novo, situacao: 'baixado' }, gestorGeral)).toMatch(/internet/);
    expect(violacaoRegra(colecao('almox_emprestimo'), null, { id: 'x' }, gestorGeral)).toMatch(/internet/);
    const o = colecao('almox_ocorrencia');
    expect(violacaoRegra(o, null, { tipo: 'quebrou', relato: 'Caiu', situacao: 'aberta' }, viveiristaPalmas)).toBeNull();
    expect(violacaoRegra(o, null, { tipo: 'quebrou', relato: ' ', situacao: 'aberta' }, viveiristaPalmas)).toMatch(/aconteceu/);
    expect(violacaoRegra(o, { situacao: 'aberta' }, { situacao: 'resolvida' }, viveiristaPalmas)).toBeTruthy();
  });

  it('avisos: empréstimo, prazo vencido (pessoa e almoxarife), problema', () => {
    const e = emp('1', viveiristaPalmas.id, '2026-12-19', [b('b1')]);
    expect(notificacaoPara('almox_emprestimo', undefined, e as never, viveiristaPalmas)?.texto).toBe('Roçadeira. Devolva até 19/12/2026.');
    expect(notificacaoPara('almox_emprestimo', undefined, e as never, almoxarife)).toBeNull();
    const venceu = { ...e, atraso_de: '2026-12-19' };
    expect(notificacaoPara('almox_emprestimo', e as never, venceu as never, viveiristaPalmas)?.titulo).toBe('Prazo vencido');
    expect(notificacaoPara('almox_emprestimo', e as never, venceu as never, almoxarife)?.titulo).toBe('Devolução atrasada');
    // prazo novo: limpa o atraso e avisa só do prazo
    expect(notificacaoPara('almox_emprestimo', venceu as never, { ...venceu, atraso_de: '', devolver_ate: '2027-01-10' } as never, viveiristaPalmas)?.titulo).toBe('Prazo novo');
    const o = { ...oc('1', 'quebrou', 'b1', '1'), criado_por: viveiristaPalmas.id };
    expect(notificacaoPara('almox_ocorrencia', undefined, o as never, almoxarife)?.titulo).toBe('Quebrou: Roçadeira (Pat. 004512)');
    expect(notificacaoPara('almox_ocorrencia', undefined, o as never, viveiristaPalmas)).toBeNull();
  });

  it('número vermelho: o almoxarife vê ocorrências e atrasos; a pessoa, só o que é dela', () => {
    const es = [emp('1', 'u1', '2026-12-19', [b('b1')]), emp('2', 'u2', '2026-12-19', [b('b2')])];
    const os = [oc('1', 'quebrou', 'b1', '1')];
    expect(pendenciasPatrimonio(es as never, os as never, { patrimonio: true, usuarioId: 'almox' }, HOJE).sort()).toEqual(['almox_emprestimo:2:atrasado', 'almox_ocorrencia:1:aberta']);
    expect(pendenciasPatrimonio(es as never, os as never, { patrimonio: false, usuarioId: 'u1' }, HOJE)).toEqual(['almox_emprestimo:1:quebrado']);
    expect(pendenciasPatrimonio(es as never, os as never, { patrimonio: false, usuarioId: 'u3' }, HOJE)).toEqual([]);
  });

  it('lista oficial: acha as colunas mesmo com título em cima; pula sem número e repetidos', () => {
    const r = lerListaPatrimonio([['ESTADO DO TOCANTINS'], [], ['Item', 'Nº Patrimônio', 'Descrição do bem', 'Setor', 'Estado de conservação'], [1, '004.512', 'Roçadeira  Stihl', 'CRAD Palmas', 'Bom'], [2, 4513, 'Motobomba', '', 'Inservível'], [3, '', 'Mesa', '', ''], [4, '4512', 'Roçadeira', '', '']]);
    expect(r).toEqual({ bens: [{ patrimonio: '004512', nome: 'Roçadeira Stihl', local: 'CRAD Palmas', estado: 'bom' }, { patrimonio: '4513', nome: 'Motobomba', local: '', estado: 'quebrado' }], semNumero: 1, repetidos: 1 });
    expect(lerListaPatrimonio([['Tombamento', 'Descrição'], ['77', 'Trena']]).bens).toHaveLength(1);
    expect(lerListaPatrimonio([['a', 'b'], ['1', '2']]).erro).toMatch(/colunas/);
  });

  it('três relatórios, com totais e sem CPF', () => {
    const dados = {
      itens: [], movs: [], pedidos: [], hoje: HOJE,
      bens: [bem('b1', 'Roçadeira', '004512', { situacao: 'emprestado', responsavel_nome: 'Ana Lima', local: 'Viveiro Palmas' }), bem('b2', 'Motobomba', '4513'), bem('b3', 'Trena', '77', { situacao: 'baixado' })],
      emprestimos: [emp('1', 'u1', '2026-12-19', [b('b1')])],
      ocorrencias: [oc('1', 'defeito', 'b2', '', { usuario_id: '', usuario_nome: '', bem_nome: 'Motobomba', patrimonio: '4513' })],
    };
    const p = relatorioAlmox('patrimonio', dados);
    expect(p.cartoes[0]).toMatchObject({ rotulo: 'Bens', valor: '2' });
    expect(p.tabelas[0].total[1]).toBe('3 bens');
    expect(p.tabelas[1].linhas).toEqual([['Ana Lima', 1]]);
    const e = relatorioAlmox('emprestimos', dados);
    expect(e.tabelas[0].linhas[0]).toEqual(['Ana Lima', 'Roçadeira', '004512', 'Atrasado', '19/12/2026', 3]);
    expect(e.resumo[1]).toBe('1 pendência hoje, de 1 pessoa. A mais antiga: Ana Lima, há 3 dias.');
    expect(relatorioAlmox('emprestimos', dados, { de: '2027-01-01' }).tabelas[1].linhas).toEqual([]);
    const o = relatorioAlmox('ocorrencias', dados);
    expect(o.tabelas[0].linhas[0].slice(2)).toEqual(['Com defeito', 'Motobomba', '4513', 'Almoxarifado', 'Em aberto']);
    // cada tabela: o total tem uma célula por coluna
    for (const r of [p, e, o]) for (const t of r.tabelas) for (const l of [...t.linhas, t.total]) expect(l).toHaveLength(t.colunas.length);
  });
});

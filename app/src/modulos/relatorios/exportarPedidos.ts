/** Planilha e PDF do relatório de pedidos de mudas (com os filtros escolhidos). */
import { escreverXlsx, ROTULO_GRUPO, type RelatorioPedidos, pl } from '@crads/dominio';
import { CORES, novoRelatorio } from '../../plataforma/pdfRelatorio';

const PLANTIO: Record<string, string> = { comprovado: 'com fotos', 'sem fotos': 'sem fotos', pendente: 'falta registrar', '—': '' };
const dataBR = (d: string) => (d ? d.split('-').reverse().join('/') : '');
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : null);

const somar = <T,>(lista: T[], f: (x: T) => number) => lista.reduce((s, x) => s + f(x), 0);

export function abasPedidos(r: RelatorioPedidos, recorte: string) {
  const grupo = (nome: string, primeira: string, linhas: RelatorioPedidos['porMunicipio']) => ({
    nome,
    linhas: [[primeira, 'Pedidos', 'Mudas pedidas', 'Mudas entregues', '% entregue'], ...linhas.map((g) => [g.rotulo, g.pedidos, g.pedidas, g.entregues, pct(g.entregues, g.pedidas)]), ['Total', r.totais.pedidos, somar(linhas, (g) => g.pedidas), somar(linhas, (g) => g.entregues), pct(somar(linhas, (g) => g.entregues), somar(linhas, (g) => g.pedidas))]],
  });
  return [
    { nome: 'Resumo', linhas: [['Relatório de pedidos de mudas'], ['Filtros', recorte], [], ...r.resumo.map((f) => [f])] },
    {
      nome: 'Pedidos',
      linhas: [
        ['Pedido', 'Data do pedido', 'Quem pediu', 'Tipo', 'Instituição', 'Onde pediu', 'Viveiro', 'Município', 'Finalidade', 'Área (ha)', 'Espécies (pedidas)', 'Mudas pedidas', 'Aprovadas', 'Entregues', 'Situação', 'Data da retirada', 'Plantando Água', 'Plantio', 'Sobrevivência (%)'],
        ...r.linhas.map((l) => [l.codigo, dataBR(l.data), l.solicitante, l.tipo, l.instituicao, l.canal, l.viveiro, l.municipio, l.finalidade, l.area_ha, l.especies, l.pedidas, l.aprovadas, l.entregues, ROTULO_GRUPO[l.situacao], dataBR(l.retirada), l.programa ? 'sim' : 'não', PLANTIO[l.plantio], l.sobrevivencia]),
        ['Total', '', '', '', '', '', '', '', '', somar(r.linhas, (l) => Number(l.area_ha) || 0), '', r.totais.pedidas, r.totais.aprovadas, r.totais.entregues, '', '', '', '', ''],
      ],
    },
    {
      // uma linha por espécie de cada pedido (para tabela dinâmica)
      nome: 'Espécies de cada pedido',
      linhas: [['Pedido', 'Data do pedido', 'Quem pediu', 'Município', 'Espécie', 'Pedidas', 'Aprovadas', 'Entregues', 'Situação'], ...r.linhas.flatMap((l) => l.itens.map((i) => [l.codigo, dataBR(l.data), l.solicitante, l.municipio, i.especie, i.pedidas, i.aprovadas, i.entregues, ROTULO_GRUPO[l.situacao]])), ['Total', '', '', '', '', r.totais.pedidas, r.totais.aprovadas, r.totais.entregues, '']],
    },
    {
      nome: 'Por espécie',
      linhas: [['Espécie', 'Pedidos', 'Mudas pedidas', 'Aprovadas', 'Mudas entregues', '% entregue'], ...r.porEspecie.map((g) => [g.rotulo, g.pedidos, g.pedidas, g.aprovadas, g.entregues, pct(g.entregues, g.pedidas)]), ['Total', r.totais.pedidos, r.totais.pedidas, r.totais.aprovadas, r.totais.entregues, pct(r.totais.entregues, r.totais.pedidas)]],
    },
    grupo('Por mês', 'Mês', r.porMes),
    grupo('Por município', 'Município', r.porMunicipio),
    grupo('Por quem pediu', 'Quem pediu', r.porSolicitante),
    grupo('Por finalidade', 'Finalidade', r.porFinalidade),
    grupo('Por situação', 'Situação', r.porSituacao),
  ];
}

export function planilhaPedidos(r: RelatorioPedidos, recorte: string): Blob {
  return new Blob([escreverXlsx(abasPedidos(r, recorte)) as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export async function pdfPedidos(r: RelatorioPedidos, recorte: string, orgao = 'Secretaria do Meio Ambiente e Recursos Hídricos do Tocantins'): Promise<Blob> {
  const t = r.totais;
  const n = (v: number) => v.toLocaleString('pt-BR');
  const doc = await novoRelatorio({ titulo: 'Relatório de pedidos de mudas', subtitulo: recorte, orgao, paisagem: true });

  doc.secao('Números');
  doc.numeros([
    { rotulo: 'Pedidos', valor: n(t.pedidos), detalhe: `${n(t.solicitantes)} ${pl(t.solicitantes, 'solicitante')}` },
    { rotulo: 'Mudas pedidas', valor: n(t.pedidas), detalhe: `${n(t.aprovadas)} aprovadas` },
    { rotulo: 'Mudas entregues', valor: n(t.entregues), detalhe: t.atendimento == null ? '' : `${n(t.atendimento)}% do pedido`, destaque: true },
    { rotulo: 'Espécies', valor: n(t.especies), detalhe: `${n(t.municipios)} ${pl(t.municipios, 'município')}` },
    { rotulo: 'Plantio comprovado', valor: `${n(r.plantio.comprovados)} de ${n(r.plantio.retirados)}`, detalhe: 'pedidos retirados, com fotos' },
    { rotulo: 'Área para plantio', valor: `${n(t.area_ha)} ha`, detalhe: 'informada nos pedidos' },
  ]);

  doc.secao('Gráficos');
  doc.barras({
    titulo: 'Mudas pedidas e entregues por mês do pedido',
    series: [
      { nome: 'Pedidas', cor: CORES.azul },
      { nome: 'Entregues', cor: CORES.verde },
    ],
    itens: r.porMes.map((m) => ({ rotulo: m.rotulo, valores: [m.pedidas, m.entregues] })),
    larguraRotulo: 30,
  });
  doc.barras({ titulo: 'Situação dos pedidos (pedidos)', series: [{ nome: 'Pedidos', cor: CORES.azulEscuro }], itens: r.porSituacao.map((g) => ({ rotulo: g.rotulo, valores: [g.pedidos] })) });
  doc.barras({
    titulo: 'Espécies mais pedidas: pedidas e entregues (as 15 mais)',
    series: [
      { nome: 'Pedidas', cor: CORES.azul },
      { nome: 'Entregues', cor: CORES.verde },
    ],
    itens: [...r.porEspecie].sort((a, b) => b.pedidas - a.pedidas).slice(0, 15).map((g) => ({ rotulo: g.rotulo, valores: [g.pedidas, g.entregues] })),
  });
  doc.barras({ titulo: 'Mudas entregues por município (os 15 mais)', series: [{ nome: 'Entregues', cor: CORES.verde }], itens: r.porMunicipio.filter((g) => g.entregues > 0).slice(0, 15).map((g) => ({ rotulo: g.rotulo, valores: [g.entregues] })) });
  doc.barras({ titulo: 'Pedidos por finalidade', series: [{ nome: 'Pedidos', cor: CORES.azulEscuro }], itens: r.porFinalidade.map((g) => ({ rotulo: g.rotulo, valores: [g.pedidos] })) });

  const pctTxt = (a: number, b: number) => (b ? `${n(pct(a, b)!)}%` : '—');
  doc.secao('Por espécie');
  doc.tabela(
    [
      { titulo: 'Espécie', largura: 80 },
      { titulo: 'Pedidos', largura: 20, direita: true },
      { titulo: 'Pedidas', largura: 24, direita: true },
      { titulo: 'Aprovadas', largura: 24, direita: true },
      { titulo: 'Entregues', largura: 24, direita: true },
      { titulo: '% entregue', largura: 22, direita: true },
    ],
    r.porEspecie.map((g) => [g.rotulo, g.pedidos, g.pedidas, g.aprovadas, g.entregues, pctTxt(g.entregues, g.pedidas)]),
    ['Total', t.pedidos, t.pedidas, t.aprovadas, t.entregues, pctTxt(t.entregues, t.pedidas)],
  );
  doc.secao('Por município');
  doc.tabela(
    [
      { titulo: 'Município', largura: 80 },
      { titulo: 'Pedidos', largura: 20, direita: true },
      { titulo: 'Pedidas', largura: 24, direita: true },
      { titulo: 'Entregues', largura: 24, direita: true },
      { titulo: '% entregue', largura: 22, direita: true },
    ],
    r.porMunicipio.map((g) => [g.rotulo, g.pedidos, g.pedidas, g.entregues, pctTxt(g.entregues, g.pedidas)]),
    ['Total', t.pedidos, somar(r.porMunicipio, (g) => g.pedidas), somar(r.porMunicipio, (g) => g.entregues), pctTxt(somar(r.porMunicipio, (g) => g.entregues), somar(r.porMunicipio, (g) => g.pedidas))],
  );
  doc.secao('Por quem pediu');
  doc.tabela(
    [
      { titulo: 'Quem pediu', largura: 100 },
      { titulo: 'Pedidos', largura: 20, direita: true },
      { titulo: 'Pedidas', largura: 24, direita: true },
      { titulo: 'Entregues', largura: 24, direita: true },
    ],
    r.porSolicitante.map((g) => [g.rotulo, g.pedidos, g.pedidas, g.entregues]),
    ['Total', t.pedidos, somar(r.porSolicitante, (g) => g.pedidas), somar(r.porSolicitante, (g) => g.entregues)],
  );
  doc.secao(`Pedidos (${n(r.linhas.length)})`);
  doc.tabela(
    [
      { titulo: 'Pedido', largura: 24 },
      { titulo: 'Data', largura: 18 },
      { titulo: 'Quem pediu', largura: 44 },
      { titulo: 'Município', largura: 26 },
      { titulo: 'Espécies (pedidas)', largura: 62 },
      { titulo: 'Pedidas', largura: 16, direita: true },
      { titulo: 'Entregues', largura: 18, direita: true },
      { titulo: 'Situação', largura: 30 },
      { titulo: 'Retirada', largura: 18 },
      { titulo: 'Plantio', largura: 18 },
    ],
    r.linhas.map((l) => [l.codigo, dataBR(l.data), [l.solicitante, l.instituicao].filter(Boolean).join(' · '), l.municipio, l.especies, l.pedidas, l.entregues, ROTULO_GRUPO[l.situacao], dataBR(l.retirada), PLANTIO[l.plantio]]),
    ['Total', '', '', '', '', t.pedidas, t.entregues, '', '', ''],
  );
  doc.resumo('Resumo rápido', r.resumo);
  return doc.fim();
}

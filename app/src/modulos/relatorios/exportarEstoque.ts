/** Planilha e PDF profissional do estoque de mudas e do que há para distribuir. */
import { escreverXlsx, type RelatorioEstoque, pl } from '@crads/dominio';
import { CORES, novoRelatorio } from '../../plataforma/pdfRelatorio';

const dataBR = (d: string) => (d ? d.split('-').reverse().join('/') : '');
const n = (v: number) => v.toLocaleString('pt-BR');
const somar = <T,>(lista: T[], f: (x: T) => number) => lista.reduce((s, x) => s + f(x), 0);

export function abasEstoque(r: RelatorioEstoque, recorte: string) {
  return [
    { nome: 'Resumo', linhas: [['Estoque de mudas e disponibilidade para distribuir'], ['Data', dataBR(r.hoje)], ['Filtros', recorte], [], ...r.resumo.map((f) => [f])] },
    {
      nome: 'Por espécie',
      linhas: [
        ['Espécie', 'Nome científico', 'Lotes', 'No viveiro', 'Prontas', 'Reservadas (pedidos aprovados)', 'No catálogo (livres para pedir)', 'Em formação', 'Ficam prontas em 90 dias', 'Próximo lote pronto', 'Pedidas (aguardando análise)', 'Pedidos em análise', 'Aprovadas a retirar', 'Sobra (+) ou falta (−) após os pedidos'],
        ...r.especies.map((e) => [e.especie, e.cientifico, e.lotes, e.estoque, e.prontas, e.reservadas, e.disponiveis, e.formacao, e.prontas_90_dias, dataBR(e.proxima), e.pedidas_analise, e.pedidos_analise, e.aprovadas_retirada, e.saldo_apos_pedidos]),
        ['Total', '', r.totais.lotes, r.totais.estoque, r.totais.prontas, r.totais.reservadas, r.totais.disponiveis, r.totais.formacao, r.totais.prontas_90_dias, '', r.totais.pedidas_analise, r.totais.pedidos_analise, r.totais.aprovadas_retirada, r.totais.disponiveis - r.totais.pedidas_analise],
      ],
    },
    {
      nome: 'Por viveiro',
      linhas: [['Viveiro', 'Lotes', 'No viveiro', 'Prontas', 'Reservadas', 'No catálogo', 'Em formação', 'Pedidas (aguardando análise)'], ...r.porViveiro.map((v) => [v.viveiro, v.lotes, v.estoque, v.prontas, v.reservadas, v.disponiveis, v.formacao, v.pedidas_analise]), totalViveiros(r)],
    },
    {
      nome: 'Lotes',
      linhas: [['Lote', 'Espécie', 'Viveiro', 'Fase', 'Origem', 'Canteiro', 'Mudas no lote', 'Reservadas', 'No catálogo', 'Fica pronto em', 'Data'], ...r.lotes.map((l) => [l.codigo, l.especie, l.viveiro, l.fase, l.origem, l.canteiro, l.saldo, l.reservadas, l.disponiveis, dataBR(l.pronta_em), l.pronta_em ? (l.data_marcada ? 'marcada (entra sozinho)' : 'prevista pela espécie') : '']), ['Total', '', '', '', '', '', somar(r.lotes, (l) => l.saldo), somar(r.lotes, (l) => l.reservadas), somar(r.lotes, (l) => l.disponiveis), '', '']],
    },
    {
      nome: 'Próximos a ficar prontos',
      linhas: [['Data', 'Lote', 'Espécie', 'Viveiro', 'Mudas', 'Data'], ...r.proximos.map((l) => [dataBR(l.pronta_em), l.codigo, l.especie, l.viveiro, l.saldo, l.data_marcada ? 'marcada' : 'prevista']), ['Total', `${r.proximos.length} ${pl(r.proximos.length, 'lote')}`, '', '', somar(r.proximos, (l) => l.saldo), '']],
    },
  ];
}

function totalViveiros(r: RelatorioEstoque) {
  const v = r.porViveiro;
  return ['Total', somar(v, (x) => x.lotes), somar(v, (x) => x.estoque), somar(v, (x) => x.prontas), somar(v, (x) => x.reservadas), somar(v, (x) => x.disponiveis), somar(v, (x) => x.formacao), somar(v, (x) => x.pedidas_analise)];
}

export function planilhaEstoque(r: RelatorioEstoque, recorte: string): Blob {
  return new Blob([escreverXlsx(abasEstoque(r, recorte)) as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export async function pdfEstoque(r: RelatorioEstoque, recorte: string, orgao: string): Promise<Blob> {
  const t = r.totais;
  const doc = await novoRelatorio({ titulo: 'Estoque de mudas e disponibilidade para distribuir', subtitulo: `Situação em ${dataBR(r.hoje)} · ${recorte}`, orgao, paisagem: true });

  doc.secao('Números de hoje');
  doc.numeros([
    { rotulo: 'No catálogo (livres para pedir)', valor: n(t.disponiveis), detalhe: `${n(t.especies_disponiveis)} ${pl(t.especies_disponiveis, 'espécie')}`, destaque: true },
    { rotulo: 'Reservadas (pedidos aprovados)', valor: n(t.reservadas), detalhe: `${n(t.pedidos_aprovados)} ${pl(t.pedidos_aprovados, 'pedido aguardando', 'pedidos aguardando')} a retirada · fora do catálogo` },
    { rotulo: 'Mudas no viveiro', valor: n(t.estoque), detalhe: `${n(t.lotes)} ${pl(t.lotes, 'lote')}, ${n(t.especies)} ${pl(t.especies, 'espécie')}` },
    { rotulo: 'Prontas para ir ao campo', valor: n(t.prontas), detalhe: `${n(t.disponiveis)} no catálogo + ${n(t.reservadas)} reservadas` },
    { rotulo: 'Em formação', valor: n(t.formacao), detalhe: `${n(t.prontas_90_dias)} prontas em 90 dias` },
    { rotulo: 'Pedidas (aguardando análise)', valor: n(t.pedidas_analise), detalhe: `${n(t.pedidos_analise)} ${pl(t.pedidos_analise, 'pedido')}` },
    { rotulo: 'O catálogo atende', valor: t.cobertura == null ? '—' : `${n(t.cobertura)}%`, detalhe: t.falta ? `faltam ${n(t.falta)} em ${n(t.especies_em_falta)} ${pl(t.especies_em_falta, 'espécie')}` : 'dos pedidos em análise' },
  ]);

  const top = r.especies.filter((e) => e.estoque > 0).slice(0, 15);
  doc.secao('Mudas no viveiro por espécie', 'Cada barra soma as mudas da espécie: no catálogo (livres para pedir), já reservadas para pedidos aprovados (fora do catálogo) e ainda em formação (as 15 com mais mudas disponíveis).');
  doc.barras({
    titulo: 'Mudas no viveiro (no catálogo + reservadas + em formação)',
    series: [
      { nome: 'No catálogo', cor: CORES.verde },
      { nome: 'Reservadas', cor: CORES.azul },
      { nome: 'Em formação', cor: CORES.formacao },
    ],
    empilhado: true,
    itens: top.map((e) => ({ rotulo: e.especie, valores: [e.disponiveis, e.reservadas, e.formacao] })),
  });

  const procura = r.especies.filter((e) => e.pedidas_analise > 0).sort((a, b) => b.pedidas_analise - a.pedidas_analise).slice(0, 15);
  if (procura.length) {
    doc.secao('Pedidos em análise × disponível', 'Para cada espécie pedida: quanto foi pedido nos pedidos aguardando análise e quanto há disponível hoje.');
    doc.barras({
      titulo: 'Pedidas (aguardando análise) e no catálogo',
      series: [
        { nome: 'Pedidas', cor: CORES.azul },
        { nome: 'No catálogo', cor: CORES.verde },
      ],
      itens: procura.map((e) => ({ rotulo: e.especie, valores: [e.pedidas_analise, e.disponiveis] })),
    });
  }

  doc.secao('Detalhe por espécie');
  doc.tabela(
    [
      { titulo: 'Espécie', largura: 46 },
      { titulo: 'Lotes', largura: 12, direita: true },
      { titulo: 'No viveiro', largura: 20, direita: true },
      { titulo: 'Prontas', largura: 18, direita: true },
      { titulo: 'Reservadas', largura: 20, direita: true },
      { titulo: 'No catálogo', largura: 21, direita: true },
      { titulo: 'Em formação', largura: 21, direita: true },
      { titulo: 'Próxima pronta', largura: 22, direita: true },
      { titulo: 'Pedidas (análise)', largura: 25, direita: true },
      { titulo: 'Sobra / falta', largura: 22, direita: true },
    ],
    r.especies.map((e) => [e.especie, e.lotes, e.estoque, e.prontas, e.reservadas, e.disponiveis, e.formacao, dataBR(e.proxima), e.pedidas_analise, e.saldo_apos_pedidos < 0 ? `faltam ${n(-e.saldo_apos_pedidos)}` : n(e.saldo_apos_pedidos)]),
    ['Total', t.lotes, t.estoque, t.prontas, t.reservadas, t.disponiveis, t.formacao, '', t.pedidas_analise, t.falta ? `faltam ${n(t.falta)}` : ''],
  );

  if (r.porViveiro.length > 1) {
    doc.secao('Por viveiro');
    doc.tabela(
      [
        { titulo: 'Viveiro', largura: 50 },
        { titulo: 'Lotes', largura: 16, direita: true },
        { titulo: 'No viveiro', largura: 24, direita: true },
        { titulo: 'Prontas', largura: 22, direita: true },
        { titulo: 'Reservadas', largura: 22, direita: true },
        { titulo: 'No catálogo', largura: 24, direita: true },
        { titulo: 'Em formação', largura: 24, direita: true },
        { titulo: 'Pedidas (análise)', largura: 28, direita: true },
      ],
      r.porViveiro.map((v) => [v.viveiro, v.lotes, v.estoque, v.prontas, v.reservadas, v.disponiveis, v.formacao, v.pedidas_analise]),
      totalViveiros(r),
    );
  }

  if (r.proximos.length) {
    doc.secao('Próximos lotes a ficar prontos', 'Lotes em formação com data: marcada no registro (entra sozinho para ir ao campo) ou prevista pelo tempo da espécie.');
    doc.tabela(
      [
        { titulo: 'Data', largura: 22 },
        { titulo: 'Lote', largura: 30 },
        { titulo: 'Espécie', largura: 60 },
        { titulo: 'Viveiro', largura: 46 },
        { titulo: 'Mudas', largura: 20, direita: true },
        { titulo: 'Data', largura: 30 },
      ],
      r.proximos.slice(0, 40).map((l) => [dataBR(l.pronta_em), l.codigo, l.especie, l.viveiro, l.saldo, l.data_marcada ? 'marcada' : 'prevista']),
      ['Total', `${n(r.proximos.length)} ${pl(r.proximos.length, 'lote')}`, '', '', somar(r.proximos, (l) => l.saldo), ''],
    );
  }

  doc.secao('Lotes com mudas');
  doc.tabela(
    [
      { titulo: 'Lote', largura: 28 },
      { titulo: 'Espécie', largura: 50 },
      { titulo: 'Viveiro', largura: 36 },
      { titulo: 'Fase', largura: 34 },
      { titulo: 'Canteiro', largura: 22 },
      { titulo: 'Mudas', largura: 16, direita: true },
      { titulo: 'Reservadas', largura: 20, direita: true },
      { titulo: 'No catálogo', largura: 21, direita: true },
      { titulo: 'Fica pronto', largura: 20, direita: true },
    ],
    r.lotes.map((l) => [l.codigo, l.especie, l.viveiro, l.fase, l.canteiro, l.saldo, l.reservadas, l.disponiveis, dataBR(l.pronta_em)]),
    [`Total (${n(r.lotes.length)} ${pl(r.lotes.length, 'lote')})`, '', '', '', '', somar(r.lotes, (l) => l.saldo), somar(r.lotes, (l) => l.reservadas), somar(r.lotes, (l) => l.disponiveis), ''],
  );

  doc.resumo('Resumo atual', r.resumo);
  return doc.fim();
}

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
        ['Espécie', 'Nome científico', 'Lotes', 'No viveiro', 'Prontas', 'Aprovadas a retirar (reservadas)', 'Pedidos aprovados', 'Pronto − aprovado (negativo = falta)', 'No catálogo (livres para pedir)', 'Em formação', 'Ficam prontas em 90 dias', 'Próximo lote pronto'],
        ...r.especies.map((e) => [e.especie, e.cientifico, e.lotes, e.estoque, e.prontas, e.aprovadas_retirada, e.pedidos_aprovados, e.sobra_apos_aprovado, e.disponiveis, e.formacao, e.prontas_90_dias, dataBR(e.proxima)]),
        ['Total', '', r.totais.lotes, r.totais.estoque, r.totais.prontas, r.totais.aprovadas_retirada, r.totais.pedidos_aprovados, r.totais.prontas - r.totais.aprovadas_retirada, r.totais.disponiveis, r.totais.formacao, r.totais.prontas_90_dias, ''],
      ],
    },
    {
      nome: 'Por viveiro',
      linhas: [['Viveiro', 'Lotes', 'No viveiro', 'Prontas', 'Aprovadas a retirar', 'No catálogo', 'Em formação'], ...r.porViveiro.map((v) => [v.viveiro, v.lotes, v.estoque, v.prontas, v.aprovadas_retirada, v.disponiveis, v.formacao]), totalViveiros(r)],
    },
    {
      nome: 'Lotes',
      linhas: [['Lote', 'Espécie', 'Viveiro', 'Fase', 'Origem', 'Canteiro', 'Mudas no lote', 'Reservadas (aprovadas)', 'No catálogo', 'Fica pronto em', 'Data'], ...r.lotes.map((l) => [l.codigo, l.especie, l.viveiro, l.fase, l.origem, l.canteiro, l.saldo, l.reservadas, l.disponiveis, dataBR(l.pronta_em), l.pronta_em ? (l.data_marcada ? 'marcada (entra sozinho)' : 'prevista pela espécie') : '']), ['Total', '', '', '', '', '', somar(r.lotes, (l) => l.saldo), somar(r.lotes, (l) => l.reservadas), somar(r.lotes, (l) => l.disponiveis), '', '']],
    },
    {
      nome: 'Próximos a ficar prontos',
      linhas: [['Data', 'Lote', 'Espécie', 'Viveiro', 'Mudas', 'Data'], ...r.proximos.map((l) => [dataBR(l.pronta_em), l.codigo, l.especie, l.viveiro, l.saldo, l.data_marcada ? 'marcada' : 'prevista']), ['Total', `${r.proximos.length} ${pl(r.proximos.length, 'lote')}`, '', '', somar(r.proximos, (l) => l.saldo), '']],
    },
  ];
}

function totalViveiros(r: RelatorioEstoque) {
  const v = r.porViveiro;
  return ['Total', somar(v, (x) => x.lotes), somar(v, (x) => x.estoque), somar(v, (x) => x.prontas), somar(v, (x) => x.aprovadas_retirada), somar(v, (x) => x.disponiveis), somar(v, (x) => x.formacao)];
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
    { rotulo: 'Aprovadas a retirar (reservadas)', valor: n(t.aprovadas_retirada), detalhe: `${n(t.pedidos_aprovados)} ${pl(t.pedidos_aprovados, 'pedido aprovado', 'pedidos aprovados')} · fora do catálogo` },
    { rotulo: 'Mudas no viveiro', valor: n(t.estoque), detalhe: `${n(t.lotes)} ${pl(t.lotes, 'lote')}, ${n(t.especies)} ${pl(t.especies, 'espécie')}` },
    { rotulo: 'Prontas para ir ao campo', valor: n(t.prontas), detalhe: `${n(t.reservadas)} aprovadas + ${n(t.disponiveis)} no catálogo` },
    { rotulo: 'Em formação', valor: n(t.formacao), detalhe: `${n(t.prontas_90_dias)} prontas em 90 dias` },
    { rotulo: 'Aprovado × pronto', valor: t.comprometido == null ? '—' : `${n(t.comprometido)}%`, detalhe: t.falta ? `faltam ${n(t.falta)} em ${n(t.especies_em_falta)} ${pl(t.especies_em_falta, 'espécie')}` : 'do que está pronto já foi aprovado' },
  ]);

  const top = r.especies.filter((e) => e.estoque > 0).slice(0, 15);
  doc.secao('Mudas no viveiro por espécie', 'Cada barra soma as mudas da espécie: no catálogo (livres para pedir), já aprovadas e reservadas (fora do catálogo) e ainda em formação (as 15 com mais mudas disponíveis).');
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

  const aprovadas = r.especies.filter((e) => e.aprovadas_retirada > 0).sort((a, b) => b.aprovadas_retirada - a.aprovadas_retirada).slice(0, 15);
  if (aprovadas.length) {
    doc.secao('Pronto no viveiro × aprovado', 'Para cada espécie aprovada: quantas mudas estão prontas no viveiro e quantas foram aprovadas e aguardam a retirada.');
    doc.barras({
      titulo: 'Prontas no viveiro e aprovadas a retirar',
      series: [
        { nome: 'Prontas', cor: CORES.verde },
        { nome: 'Aprovadas', cor: CORES.azul },
      ],
      itens: aprovadas.map((e) => ({ rotulo: e.especie, valores: [e.prontas, e.aprovadas_retirada] })),
    });
  }

  doc.secao('Detalhe por espécie');
  doc.tabela(
    [
      { titulo: 'Espécie', largura: 46 },
      { titulo: 'Lotes', largura: 12, direita: true },
      { titulo: 'No viveiro', largura: 20, direita: true },
      { titulo: 'Prontas', largura: 18, direita: true },
      { titulo: 'Aprovadas', largura: 20, direita: true },
      { titulo: 'Pronto − aprovado', largura: 26, direita: true },
      { titulo: 'No catálogo', largura: 21, direita: true },
      { titulo: 'Em formação', largura: 21, direita: true },
      { titulo: 'Próxima pronta', largura: 22, direita: true },
    ],
    r.especies.map((e) => [e.especie, e.lotes, e.estoque, e.prontas, e.aprovadas_retirada, e.sobra_apos_aprovado < 0 ? `faltam ${n(-e.sobra_apos_aprovado)}` : n(e.sobra_apos_aprovado), e.disponiveis, e.formacao, dataBR(e.proxima)]),
    ['Total', t.lotes, t.estoque, t.prontas, t.aprovadas_retirada, t.falta ? `faltam ${n(t.falta)}` : n(t.prontas - t.aprovadas_retirada), t.disponiveis, t.formacao, ''],
  );

  if (r.porViveiro.length > 1) {
    doc.secao('Por viveiro');
    doc.tabela(
      [
        { titulo: 'Viveiro', largura: 50 },
        { titulo: 'Lotes', largura: 16, direita: true },
        { titulo: 'No viveiro', largura: 24, direita: true },
        { titulo: 'Prontas', largura: 22, direita: true },
        { titulo: 'Aprovadas', largura: 22, direita: true },
        { titulo: 'No catálogo', largura: 24, direita: true },
        { titulo: 'Em formação', largura: 24, direita: true },
      ],
      r.porViveiro.map((v) => [v.viveiro, v.lotes, v.estoque, v.prontas, v.aprovadas_retirada, v.disponiveis, v.formacao]),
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
      { titulo: 'Reservadas (aprovadas)', largura: 20, direita: true },
      { titulo: 'No catálogo', largura: 21, direita: true },
      { titulo: 'Fica pronto', largura: 20, direita: true },
    ],
    r.lotes.map((l) => [l.codigo, l.especie, l.viveiro, l.fase, l.canteiro, l.saldo, l.reservadas, l.disponiveis, dataBR(l.pronta_em)]),
    [`Total (${n(r.lotes.length)} ${pl(r.lotes.length, 'lote')})`, '', '', '', '', somar(r.lotes, (l) => l.saldo), somar(r.lotes, (l) => l.reservadas), somar(r.lotes, (l) => l.disponiveis), ''],
  );

  doc.resumo('Resumo atual', r.resumo);
  return doc.fim();
}

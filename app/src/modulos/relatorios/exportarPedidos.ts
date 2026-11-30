/** Planilha e PDF do relatório de pedidos de mudas (com os filtros escolhidos). */
import { escreverXlsx, ROTULO_GRUPO, type RelatorioPedidos } from '@crads/dominio';
import { logomarcaNoPdf } from '../../plataforma/logomarca';

const dataBR = (d: string) => (d ? d.split('-').reverse().join('/') : '');
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : null);

export function abasPedidos(r: RelatorioPedidos, recorte: string) {
  const grupo = (nome: string, primeira: string, linhas: RelatorioPedidos['porMunicipio']) => ({
    nome,
    linhas: [[primeira, 'Pedidos', 'Mudas pedidas', 'Mudas entregues', '% entregue'], ...linhas.map((g) => [g.rotulo, g.pedidos, g.pedidas, g.entregues, pct(g.entregues, g.pedidas)])],
  });
  return [
    { nome: 'Resumo', linhas: [['Relatório de pedidos de mudas'], ['Filtros', recorte], [], ...r.resumo.map((f) => [f])] },
    {
      nome: 'Pedidos',
      linhas: [
        ['Pedido', 'Data do pedido', 'Quem pediu', 'Tipo', 'Instituição', 'Onde pediu', 'Viveiro', 'Município', 'Finalidade', 'Área (ha)', 'Espécies (pedidas)', 'Mudas pedidas', 'Aprovadas', 'Entregues', 'Situação', 'Data da retirada', 'Plantando Água', 'Plantio', 'Sobrevivência (%)'],
        ...r.linhas.map((l) => [l.codigo, dataBR(l.data), l.solicitante, l.tipo, l.instituicao, l.canal, l.viveiro, l.municipio, l.finalidade, l.area_ha, l.especies, l.pedidas, l.aprovadas, l.entregues, ROTULO_GRUPO[l.situacao], dataBR(l.retirada), l.programa ? 'sim' : 'não', l.plantio, l.sobrevivencia]),
      ],
    },
    {
      // uma linha por espécie de cada pedido (para tabela dinâmica)
      nome: 'Espécies de cada pedido',
      linhas: [['Pedido', 'Data do pedido', 'Quem pediu', 'Município', 'Espécie', 'Pedidas', 'Aprovadas', 'Entregues', 'Situação'], ...r.linhas.flatMap((l) => l.itens.map((i) => [l.codigo, dataBR(l.data), l.solicitante, l.municipio, i.especie, i.pedidas, i.aprovadas, i.entregues, ROTULO_GRUPO[l.situacao]]))],
    },
    {
      nome: 'Por espécie',
      linhas: [['Espécie', 'Pedidos', 'Mudas pedidas', 'Aprovadas', 'Mudas entregues', '% entregue'], ...r.porEspecie.map((g) => [g.rotulo, g.pedidos, g.pedidas, g.aprovadas, g.entregues, pct(g.entregues, g.pedidas)])],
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

async function logoCrad(): Promise<string | null> {
  try {
    const b = await (await fetch('/marca/logo-completa.png')).blob();
    return await new Promise<string>((ok) => {
      const fr = new FileReader();
      fr.onload = () => ok(String(fr.result));
      fr.readAsDataURL(b);
    });
  } catch {
    return null;
  }
}

export async function pdfPedidos(r: RelatorioPedidos, recorte: string): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  const L = 297;
  const VERDE: [number, number, number] = [72, 103, 47];
  const AZUL: [number, number, number] = [51, 97, 141];
  const img = await logoCrad();
  let y = 0;
  const cabecalho = () => {
    if (img) pdf.addImage(img, 'PNG', 15, 8, 14, 20);
    pdf.setTextColor(...VERDE);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(15);
    pdf.text('Relatório de pedidos de mudas', 33, 15);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(...AZUL);
    pdf.text(pdf.splitTextToSize(recorte, 190), 33, 21);
    logomarcaNoPdf(pdf, { direita: L - 15, y: 8, larguraMax: 40, alturaMax: 20 });
    pdf.setDrawColor(...AZUL);
    pdf.line(15, 31, L - 15, 31);
    y = 39;
  };
  const novaPagina = (precisa: number) => {
    if (y + precisa <= 195) return;
    pdf.addPage();
    cabecalho();
  };
  const titulo = (t: string) => {
    novaPagina(16);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.setTextColor(...VERDE);
    pdf.text(t, 15, y);
    y += 6;
  };
  /** tabela simples: larguras em mm; colunas numéricas alinhadas à direita */
  const tabela = (cab: string[], larguras: number[], linhas: (string | number)[][], numericas: number[]) => {
    const xs = larguras.map((_, i) => 15 + larguras.slice(0, i).reduce((s, w) => s + w, 0));
    const linha = (cols: (string | number)[], negrito: boolean) => {
      pdf.setFont('helvetica', negrito ? 'bold' : 'normal');
      const partes = cols.map((c, i) => pdf.splitTextToSize(String(c ?? ''), larguras[i] - 2) as string[]);
      const h = Math.max(...partes.map((p) => p.length)) * 3.8 + 1.5;
      novaPagina(h);
      partes.forEach((p, i) => {
        if (numericas.includes(i)) pdf.text(p, xs[i] + larguras[i] - 1, y, { align: 'right' });
        else pdf.text(p, xs[i] + 1, y);
      });
      y += h;
      pdf.setDrawColor(225, 231, 238);
      pdf.line(15, y - 3, 15 + larguras.reduce((s, w) => s + w, 0), y - 3);
    };
    pdf.setFontSize(8.5);
    pdf.setTextColor(...AZUL);
    linha(cab, true);
    pdf.setTextColor(40, 40, 40);
    for (const l of linhas) linha(l, false);
    y += 4;
  };
  const n = (v: number) => v.toLocaleString('pt-BR');

  cabecalho();
  const t = r.totais;
  titulo('Números');
  tabela(
    ['Pedidos', 'Solicitantes', 'Mudas pedidas', 'Aprovadas', 'Entregues', '% do pedido', 'Espécies', 'Municípios', 'Plantio comprovado'],
    [26, 28, 30, 26, 26, 26, 24, 26, 40],
    [[n(t.pedidos), n(t.solicitantes), n(t.pedidas), n(t.aprovadas), n(t.entregues), t.atendimento == null ? '—' : `${n(t.atendimento)}%`, n(t.especies), n(t.municipios), `${n(r.plantio.comprovados)} de ${n(r.plantio.retirados)}`]],
    [0, 1, 2, 3, 4, 5, 6, 7],
  );
  titulo('Por espécie');
  tabela(['Espécie', 'Pedidos', 'Pedidas', 'Aprovadas', 'Entregues', '% entregue'], [90, 25, 28, 28, 28, 28], r.porEspecie.map((g) => [g.rotulo, n(g.pedidos), n(g.pedidas), n(g.aprovadas), n(g.entregues), g.pedidas ? `${n(pct(g.entregues, g.pedidas)!)}%` : '—']), [1, 2, 3, 4, 5]);
  titulo('Por município');
  tabela(['Município', 'Pedidos', 'Pedidas', 'Entregues'], [90, 25, 28, 28], r.porMunicipio.map((g) => [g.rotulo, n(g.pedidos), n(g.pedidas), n(g.entregues)]), [1, 2, 3]);
  titulo(`Pedidos (${n(r.linhas.length)})`);
  tabela(
    ['Pedido', 'Data', 'Quem pediu', 'Município', 'Espécies (pedidas)', 'Pedidas', 'Entregues', 'Situação', 'Retirada', 'Plantio'],
    [24, 18, 44, 26, 64, 16, 18, 30, 18, 19],
    r.linhas.map((l) => [l.codigo, dataBR(l.data), [l.solicitante, l.instituicao].filter(Boolean).join(' · '), l.municipio, l.especies, n(l.pedidas), n(l.entregues), ROTULO_GRUPO[l.situacao], dataBR(l.retirada), l.plantio]),
    [5, 6],
  );
  titulo('Resumo rápido');
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(40, 40, 40);
  for (const frase of r.resumo) {
    const partes = pdf.splitTextToSize(`• ${frase}`, L - 30) as string[];
    novaPagina(partes.length * 5 + 2);
    pdf.text(partes, 15, y);
    y += partes.length * 5 + 2;
  }
  const paginas = pdf.getNumberOfPages();
  for (let p = 1; p <= paginas; p++) {
    pdf.setPage(p);
    pdf.setFontSize(8);
    pdf.setTextColor(120, 120, 120);
    pdf.text(`Gerado pelo app do CRAD em ${new Date().toLocaleString('pt-BR')} · sem CPF, telefone ou e-mail`, 15, 203);
    pdf.text(`${p}/${paginas}`, L - 15, 203, { align: 'right' });
  }
  return pdf.output('blob');
}

import { localEData, paragrafoCompromisso, paragrafoFecho, paragrafoPedido, vocativo, type Secretario } from '@crads/dominio';
import { logomarcaNoPdf, type Logomarca } from '../../plataforma/logomarca';
import { FINALIDADES, finalidadesDe } from './dados';
/**
 * PDFs do Módulo 5, gerados no próprio aparelho (funcionam sem internet):
 * ofício de solicitação de mudas (preenchido com o pedido, padrão de ofício)
 * e termo de doação (na retirada).
 * O texto do termo vem da configuração da instalação; o modelo oficial da
 * secretaria entra aí quando for enviado.
 */
export interface LinhaPdf {
  especie: string;
  pedida: number;
  aprovada?: number;
  entregue?: number;
}

export interface DadosPdf {
  orgao: string;
  codigo: string;
  viveiro: string;
  solicitante: string;
  instituicao?: string;
  documento?: string;
  finalidade?: string;
  local?: string;
  municipio?: string;
  area_ha?: number | null;
  data: string;
  itens: LinhaPdf[];
  programa?: string;
  textoTermo?: string;
  recebedor?: string;
  assinatura?: Blob | null;
  entreguePor?: string;
  /** ofício: número (opcional), logo da instituição de quem pede, data do pedido e destinatário */
  oficioNumero?: string;
  oficioLogo?: Logomarca | null;
  dataPedido?: Date;
  secretario?: Secretario;
  uf?: string;
  /** só o município (sem o local), para "Município – TO, data" e o rodapé */
  municipioNome?: string;
  /** nomes científicos, para a tabela do ofício */
  cientificos?: (string | undefined)[];
  /** termo de compromisso aceito (texto já preenchido) e quando */
  termoCompromisso?: string;
  termoAceitoEm?: string;
}

export const TEXTO_TERMO_PADRAO =
  'Declaro ter recebido as mudas nativas relacionadas acima, fornecidas pelo Centro de Recuperação de Áreas Degradadas (CRAD), e me comprometo a plantá-las no local informado, cuidar delas e informar o plantio e o acompanhamento quando solicitado.';

async function dataUrl(blob: Blob): Promise<string> {
  return new Promise((ok) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.readAsDataURL(blob);
  });
}

async function logo(): Promise<string | null> {
  try {
    const r = await fetch('/marca/logo-completa.png');
    return r.ok ? dataUrl(await r.blob()) : null;
  } catch {
    return null;
  }
}

const AZUL_ESCURO: [number, number, number] = [51, 97, 141];
const VERDE: [number, number, number] = [72, 103, 47];

async function documento(titulo: string, d: DadosPdf) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const img = await logo();
  if (img) pdf.addImage(img, 'PNG', 15, 10, 18, 26);
  pdf.setTextColor(...VERDE);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.text(titulo, 38, 18);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...AZUL_ESCURO);
  pdf.text(d.orgao, 38, 24);
  pdf.text(`Centro de Recuperação de Áreas Degradadas · ${d.viveiro}`, 38, 29);
  // logomarca da instituição (Ajustes) no canto direito; código e data logo abaixo dela
  const comLogo = logomarcaNoPdf(pdf, { y: 8, larguraMax: 36, alturaMax: 14 }) > 0;
  const yCodigo = comLogo ? 28 : 18;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.text(d.codigo, 195, yCodigo, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(d.data, 195, yCodigo + 5, { align: 'right' });
  pdf.setDrawColor(...AZUL_ESCURO);
  pdf.line(15, 40, 195, 40);

  let y = 48;
  const linha = (rotulo: string, valor?: string | number | null) => {
    if (valor === undefined || valor === null || valor === '') return;
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${rotulo}:`, 15, y);
    pdf.setFont('helvetica', 'normal');
    const partes = pdf.splitTextToSize(String(valor), 140);
    pdf.text(partes, 55, y);
    y += 6 * partes.length;
  };
  linha('Solicitante', d.solicitante);
  linha('Instituição', d.instituicao);
  linha('Documento', d.documento);
  linha('Finalidade', d.finalidade);
  linha('Município', d.municipio);
  linha('Local do plantio', d.local);
  linha('Área (ha)', d.area_ha);
  linha('Programa', d.programa);

  y += 4;
  const comAprov = d.itens.some((i) => i.aprovada !== undefined);
  const comEntrega = d.itens.some((i) => i.entregue !== undefined);
  pdf.setFillColor(235, 239, 244);
  pdf.rect(15, y - 5, 180, 8, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.text('Espécie', 17, y);
  pdf.text('Pedidas', 120, y, { align: 'right' });
  if (comAprov) pdf.text('Aprovadas', 155, y, { align: 'right' });
  if (comEntrega) pdf.text('Entregues', 193, y, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  y += 8;
  for (const i of d.itens) {
    pdf.text(i.especie, 17, y);
    pdf.text(String(i.pedida), 120, y, { align: 'right' });
    if (comAprov) pdf.text(String(i.aprovada ?? 0), 155, y, { align: 'right' });
    if (comEntrega) pdf.text(String(i.entregue ?? 0), 193, y, { align: 'right' });
    y += 7;
  }
  pdf.setFont('helvetica', 'bold');
  pdf.text('Total', 17, y);
  pdf.text(String(d.itens.reduce((s, i) => s + i.pedida, 0)), 120, y, { align: 'right' });
  if (comAprov) pdf.text(String(d.itens.reduce((s, i) => s + (i.aprovada ?? 0), 0)), 155, y, { align: 'right' });
  if (comEntrega) pdf.text(String(d.itens.reduce((s, i) => s + (i.entregue ?? 0), 0)), 193, y, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  return { pdf, y: y + 10 };
}

/** Texto da solicitação (vale como o pedido formal; não precisa de ofício). */
export function textoSolicitacao(d: Pick<DadosPdf, 'solicitante' | 'instituicao' | 'finalidade' | 'municipio' | 'local' | 'viveiro'>): string {
  const quem = d.instituicao ? `${d.solicitante}, representando ${d.instituicao},` : `${d.solicitante}`;
  const onde = [d.local, d.municipio].filter(Boolean).join(', ');
  return (
    `Eu, ${quem} solicito ao Centro de Recuperação de Áreas Degradadas (CRAD)${d.viveiro ? `, ${d.viveiro},` : ''} o fornecimento das mudas nativas relacionadas acima` +
    `${d.finalidade ? (finalidadesDe(d.finalidade).every((f) => FINALIDADES.includes(f)) ? `, para plantio em Área de Preservação Permanente (${finalidadesDe(d.finalidade).join(' e ').toLowerCase()})` : `, para ${d.finalidade.toLowerCase()}`) : ''}${onde ? `, no local: ${onde}` : ''}. ` +
    'Comprometo-me a plantar e cuidar das mudas no local informado e a informar o plantio e o acompanhamento quando solicitado. ' +
    'Declaro estar ciente de que a quantidade fornecida depende da análise do órgão ambiental e do estoque disponível no momento da aprovação.'
  );
}

/** Solicitação de mudas em PDF, no padrão de ofício (preto, A4), preenchida com o pedido. */
export async function relatorioPedido(d: DadosPdf): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const ESQ = 25;
  const DIR = 188;
  const LARG = DIR - ESQ;
  pdf.setTextColor(0, 0, 0);
  pdf.setDrawColor(0, 0, 0);
  const inst = d.instituicao && !/^particular$/i.test(d.instituicao.trim()) ? d.instituicao.trim() : '';
  const quem = inst || d.solicitante;

  // cabeçalho: a logo de quem pede ou, sem ela, o nome da instituição (ou da pessoa)
  let y = 12;
  const logo = d.oficioLogo;
  let comLogo = false;
  if (logo) {
    const escala = Math.min(70 / logo.largura, 24 / logo.altura);
    const w = logo.largura * escala;
    const h = logo.altura * escala;
    try {
      pdf.addImage(logo.imagem, logo.imagem.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG', (ESQ + DIR) / 2 - w / 2, y + (24 - h) / 2, w, h);
      comLogo = true;
    } catch {
      /* imagem com defeito: usa o nome */
    }
  }
  if (!comLogo) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    const nome = pdf.splitTextToSize(quem.toUpperCase(), LARG) as string[];
    pdf.text(nome, (ESQ + DIR) / 2, y + 10, { align: 'center' });
    if (inst && d.solicitante) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.text(d.municipioNome ? `${d.municipioNome} – ${d.uf ?? 'TO'}` : '', (ESQ + DIR) / 2, y + 10 + 6 * nome.length, { align: 'center' });
    }
  }
  y += 28;
  pdf.setLineWidth(0.3);
  pdf.line(ESQ, y, DIR, y);

  // número e data
  y += 10;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  const ano = (d.dataPedido ?? new Date()).getFullYear();
  pdf.text(`Ofício nº ${d.oficioNumero?.trim() ? d.oficioNumero.trim() : '________'}${d.oficioNumero?.includes('/') ? '' : ` /${ano}`}`, ESQ, y);
  pdf.setFont('helvetica', 'normal');
  y += 7;
  pdf.text(localEData(d.municipioNome, d.uf ?? 'TO', d.dataPedido ?? new Date()), DIR, y, { align: 'right' });

  // destinatário
  const sec = d.secretario;
  y += 11;
  const trat = vocativo(sec?.cargo ?? '');
  for (const [l, negrito] of [[trat.tratamento.startsWith('Ilma') ? 'À' : 'Ao', false], [trat.tratamento, false], [(sec?.nome ?? '').toUpperCase(), true]] as [string, boolean][]) {
    pdf.setFont('helvetica', negrito ? 'bold' : 'normal');
    pdf.text(l, ESQ, y);
    y += 5.5;
  }
  pdf.setFont('helvetica', 'normal');
  const cargo = pdf.splitTextToSize(sec?.cargo ?? '', LARG) as string[];
  pdf.text(cargo, ESQ, y);
  y += 5.5 * cargo.length + 5;

  // assunto
  pdf.setFont('helvetica', 'bold');
  pdf.text('Assunto:', ESQ, y);
  pdf.setFont('helvetica', 'normal');
  const assunto = pdf.splitTextToSize('Solicitação de mudas nativas para plantio em Área de Preservação Permanente (APP).', LARG - 18) as string[];
  pdf.text(assunto, ESQ + 18, y);
  y += 5.5 * assunto.length + 6;
  pdf.text(`${trat.vocativo},`, ESQ, y);
  y += 8;

  const FIM = 268; // acima do rodapé
  const novaPagina = () => {
    rodape();
    pdf.addPage();
    pdf.setTextColor(0, 0, 0);
    y = 20;
  };
  const paragrafo = (texto: string) => {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    // recuo da primeira linha
    const primeira = pdf.splitTextToSize(texto, LARG - 12.5) as string[];
    const l0 = primeira[0];
    const resto = pdf.splitTextToSize(texto.slice(l0.length).trim(), LARG) as string[];
    const todas: [string, number, boolean][] = [[l0, ESQ + 12.5, resto.length > 0], ...resto.map((l, i) => [l, ESQ, i < resto.length - 1] as [string, number, boolean])];
    for (const [l, x, justificar] of todas) {
      if (y > FIM) novaPagina();
      if (justificar) pdf.text(l, x, y, { maxWidth: DIR - x, align: 'justify' });
      else pdf.text(l, x, y);
      y += 5.6;
    }
    y += 2.5;
  };

  const total = d.itens.reduce((s, i) => s + i.pedida, 0);
  const app = d.finalidade && finalidadesDe(d.finalidade).every((f) => FINALIDADES.includes(f)) ? finalidadesDe(d.finalidade).join(', ') : undefined;
  paragrafo(paragrafoPedido({ solicitante: d.solicitante, instituicao: d.instituicao, viveiro: d.viveiro, total, app, local: [d.local, d.local?.includes(d.municipioNome ?? '§') ? '' : d.municipioNome].filter(Boolean).join(', ') || undefined }));

  // tabela das espécies, com o total
  const linhaTabela = (esp: string, qtd: string, negrito: boolean, fundo: boolean) => {
    if (y + 7 > FIM) novaPagina();
    if (fundo) {
      pdf.setFillColor(235, 235, 235);
      pdf.rect(ESQ, y - 4.8, LARG, 7, 'F');
    }
    pdf.rect(ESQ, y - 4.8, LARG, 7);
    pdf.line(DIR - 32, y - 4.8, DIR - 32, y + 2.2);
    pdf.setFont('helvetica', negrito ? 'bold' : 'normal');
    pdf.setFontSize(10);
    pdf.text(pdf.splitTextToSize(esp, LARG - 36)[0] as string, ESQ + 2, y);
    pdf.text(qtd, DIR - 2, y, { align: 'right' });
    y += 7;
  };
  y += 1;
  linhaTabela('Espécie', 'Quantidade', true, true);
  d.itens.forEach((i, k) => linhaTabela(d.cientificos?.[k] ? `${i.especie} (${d.cientificos[k]})` : i.especie, String(i.pedida), false, false));
  linhaTabela('Total', String(total), true, false);
  y += 4;

  paragrafo(paragrafoCompromisso(!!inst));
  paragrafo(paragrafoFecho(!!inst));
  y += 2;
  if (y > FIM - 40) novaPagina();
  pdf.text('Atenciosamente,', ESQ, y);

  // assinatura: quem pede e a instituição
  y += 24;
  pdf.setLineWidth(0.3);
  pdf.line(105 - 42, y, 105 + 42, y);
  y += 5;
  pdf.setFont('helvetica', 'bold');
  pdf.text(d.solicitante || 'Solicitante', 105, y, { align: 'center' });
  pdf.setFont('helvetica', 'normal');
  if (inst) {
    y += 5.5;
    pdf.text(pdf.splitTextToSize(`${inst}${d.municipioNome ? ` – ${d.uf ?? 'TO'}` : ''}`, LARG)[0] as string, 105, y, { align: 'center' });
  }
  y += 8;
  pdf.setFontSize(8);
  pdf.setTextColor(60, 60, 60);
  pdf.text(`Pedido ${d.codigo} · gerado pelo aplicativo CRAD em ${d.data}`, DIR, y, { align: 'right' });
  rodape();

  // rodapé: preenchido com quem pede (sem CPF, telefone nem e-mail: LGPD)
  function rodape() {
    pdf.setTextColor(0, 0, 0);
    pdf.setLineWidth(0.3);
    pdf.line(ESQ, 278, DIR, 278);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.text(inst ? `${inst} · ${d.solicitante}` : d.solicitante, 105, 283, { align: 'center' });
    pdf.text([d.municipioNome ? `${d.municipioNome} – ${d.uf ?? 'TO'}` : '', `Pedido de mudas ${d.codigo} · Centro de Recuperação de Áreas Degradadas (CRAD)`].filter(Boolean).join(' · '), 105, 287.5, { align: 'center' });
    pdf.setFontSize(11);
  }

  if (d.termoCompromisso) {
    // o termo aceito no app vai junto, nas páginas seguintes
    pdf.addPage();
    let yt = 18;
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);
    for (const par of d.termoCompromisso.split('\n')) {
      const linhas = par.trim() ? (pdf.splitTextToSize(par, 180) as string[]) : [''];
      for (const l of linhas) {
        if (yt > 280) {
          pdf.addPage();
          yt = 18;
        }
        pdf.setFont('helvetica', /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ ()]+:?$/.test(l.trim()) && l.trim().length > 3 ? 'bold' : 'normal');
        pdf.text(l, 15, yt);
        yt += 5;
      }
    }
    if (d.termoAceitoEm) {
      pdf.setFont('helvetica', 'bold');
      pdf.text(`Termo lido e aceito no app em ${new Date(d.termoAceitoEm).toLocaleString('pt-BR')}.`, 15, Math.min(yt + 6, 288));
    }
  }
  return pdf.output('blob');
}

/** Termo de doação assinado na retirada. */
export async function termoDoacao(d: DadosPdf): Promise<Blob> {
  const { pdf, y: y0 } = await documento('Termo de entrega de mudas', d);
  let y = y0;
  pdf.setFontSize(10);
  const texto = pdf.splitTextToSize(d.textoTermo || TEXTO_TERMO_PADRAO, 180);
  pdf.text(texto, 15, y);
  y += 6 * texto.length + 8;
  if (d.assinatura) {
    pdf.addImage(await dataUrl(d.assinatura), 'PNG', 15, y, 70, 28);
    y += 30;
  }
  pdf.line(15, y, 95, y);
  pdf.text(`Recebido por: ${d.recebedor ?? ''}`, 15, y + 5);
  if (d.entreguePor) pdf.text(`Entregue por: ${d.entreguePor}`, 110, y + 5);
  return pdf.output('blob');
}

/** Abre o PDF (ou baixa, quando o navegador não abre). */
export function abrirPdf(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.target = '_blank';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

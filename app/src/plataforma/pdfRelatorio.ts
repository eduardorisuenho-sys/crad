/**
 * PDF de relatório com cara profissional (jsPDF, feito no aparelho):
 * cabeçalho com o símbolo do CRAD e a logomarca da instituição em toda página,
 * caixas de números, gráficos de barras com legenda e valores escritos,
 * tabelas com faixas alternadas (o cabeçalho repete na página seguinte),
 * resumo em destaque e rodapé com data e página.
 */
import { logomarcaNoPdf } from './logomarca';

type Cor = [number, number, number];
export const CORES = {
  verde: [72, 103, 47] as Cor,
  azul: [37, 154, 212] as Cor,
  azulEscuro: [51, 97, 141] as Cor,
  cinza: [120, 128, 138] as Cor,
  claro: [238, 243, 248] as Cor,
  linha: [221, 228, 236] as Cor,
  texto: [40, 44, 52] as Cor,
  /** terceira série (em formação): azul-acinzentado claro, distinto do azul e do verde */
  formacao: [160, 178, 196] as Cor,
};

export interface Coluna {
  titulo: string;
  /** mm */
  largura: number;
  direita?: boolean;
}

async function dataUrl(url: string): Promise<string | null> {
  try {
    const b = await (await fetch(url)).blob();
    return await new Promise<string>((ok) => {
      const fr = new FileReader();
      fr.onload = () => ok(String(fr.result));
      fr.readAsDataURL(b);
    });
  } catch {
    return null;
  }
}

const n = (v: number) => v.toLocaleString('pt-BR');

export async function novoRelatorio(opc: { titulo: string; subtitulo: string; orgao?: string; paisagem?: boolean }) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: opc.paisagem ? 'landscape' : 'portrait' });
  const L = opc.paisagem ? 297 : 210;
  const A = opc.paisagem ? 210 : 297;
  const M = 15;
  const util = L - 2 * M;
  const fimUtil = A - 16;
  const simbolo = await dataUrl('/marca/logo-completa.png');
  let y = 0;

  const cabecalho = () => {
    pdf.setFillColor(...CORES.verde);
    pdf.rect(0, 0, L, 2.2, 'F');
    if (simbolo) pdf.addImage(simbolo, 'PNG', M, 7, 14, 20);
    pdf.setTextColor(...CORES.verde);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(15);
    pdf.text(opc.titulo, M + 18, 14);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(...CORES.azulEscuro);
    if (opc.orgao) pdf.text(opc.orgao, M + 18, 19.5);
    pdf.text(pdf.splitTextToSize(opc.subtitulo, util - 70) as string[], M + 18, opc.orgao ? 24.5 : 20);
    logomarcaNoPdf(pdf, { direita: L - M, y: 7, larguraMax: 40, alturaMax: 20 });
    pdf.setDrawColor(...CORES.azulEscuro);
    pdf.setLineWidth(0.4);
    pdf.line(M, 31, L - M, 31);
    pdf.setLineWidth(0.2);
    y = 39;
  };
  const precisa = (h: number) => {
    if (y + h <= fimUtil) return false;
    pdf.addPage();
    cabecalho();
    return true;
  };

  cabecalho();

  return {
    pdf,
    largura: util,
    /** título de seção; `reservar` (mm) evita o título sozinho no pé da página */
    secao(titulo: string, descricao?: string, reservar = 40) {
      precisa((descricao ? 10 : 6) + reservar);
      pdf.setFillColor(...CORES.verde);
      pdf.rect(M, y - 4.2, 1.4, 5.6, 'F');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.setTextColor(...CORES.verde);
      pdf.text(titulo, M + 3.5, y);
      y += 5;
      if (descricao) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8.5);
        pdf.setTextColor(...CORES.cinza);
        const p = pdf.splitTextToSize(descricao, util) as string[];
        pdf.text(p, M, y);
        y += p.length * 3.8;
      }
      y += 2;
    },
    /** caixas de números (até 4 por linha em retrato, 6 em paisagem) */
    numeros(itens: { rotulo: string; valor: string; detalhe?: string; destaque?: boolean }[]) {
      const porLinha = opc.paisagem ? 6 : 4;
      const gap = 3;
      const w = (util - gap * (porLinha - 1)) / porLinha;
      const h = 21;
      for (let i = 0; i < itens.length; i += porLinha) {
        precisa(h + 3);
        itens.slice(i, i + porLinha).forEach((it, k) => {
          const x = M + k * (w + gap);
          pdf.setFillColor(...(it.destaque ? ([233, 241, 228] as Cor) : CORES.claro));
          pdf.setDrawColor(...(it.destaque ? CORES.verde : CORES.linha));
          pdf.roundedRect(x, y, w, h, 2, 2, 'FD');
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(7.5);
          pdf.setTextColor(...CORES.cinza);
          pdf.text(pdf.splitTextToSize(it.rotulo, w - 5) as string[], x + 2.5, y + 4.8);
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(14);
          pdf.setTextColor(...(it.destaque ? CORES.verde : CORES.azulEscuro));
          pdf.text(it.valor, x + 2.5, y + 13);
          if (it.detalhe) {
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(7);
            pdf.setTextColor(...CORES.cinza);
            pdf.text((pdf.splitTextToSize(it.detalhe, w - 5) as string[]).slice(0, 1), x + 2.5, y + 18);
          }
        });
        y += h + 3;
      }
      y += 6;
    },
    /**
     * Barras horizontais. Uma série: barra simples; várias: lado a lado, ou
     * empilhadas (`empilhado`), sempre com legenda e o número escrito.
     */
    barras(g: { titulo: string; itens: { rotulo: string; valores: number[] }[]; series: { nome: string; cor: Cor }[]; empilhado?: boolean; larguraRotulo?: number }) {
      const lr = g.larguraRotulo ?? 48;
      const xb = M + lr;
      const wb = util - lr - 16;
      const altBarra = g.empilhado || g.series.length === 1 ? 4.2 : 3.2;
      const altItem = g.empilhado || g.series.length === 1 ? 6.4 : g.series.length * (altBarra + 0.8) + 2.6;
      const max = Math.max(1, ...g.itens.map((i) => (g.empilhado ? i.valores.reduce((s, v) => s + v, 0) : Math.max(...i.valores))));
      precisa(14 + Math.min(g.itens.length, 6) * altItem);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);
      pdf.setTextColor(...CORES.azulEscuro);
      pdf.text(g.titulo, M, y);
      y += 4.5;
      // legenda (sempre que há mais de uma série)
      if (g.series.length > 1) {
        let x = M;
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7.5);
        for (const s of g.series) {
          pdf.setFillColor(...s.cor);
          pdf.roundedRect(x, y - 2.6, 3, 3, 0.6, 0.6, 'F');
          pdf.setTextColor(...CORES.texto);
          pdf.text(s.nome, x + 4.2, y);
          x += 4.2 + pdf.getTextWidth(s.nome) + 6;
        }
        y += 4.5;
      }
      if (!g.itens.length) {
        pdf.setFontSize(8);
        pdf.setTextColor(...CORES.cinza);
        pdf.text('Sem dados.', M, y);
        y += 8;
        return;
      }
      for (const it of g.itens) {
        if (precisa(altItem + 2)) {
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9);
          pdf.setTextColor(...CORES.azulEscuro);
          pdf.text(`${g.titulo} (continuação)`, M, y);
          y += 5;
        }
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7.8);
        pdf.setTextColor(...CORES.texto);
        const rot = (pdf.splitTextToSize(it.rotulo, lr - 3) as string[])[0];
        pdf.text(rot, M, y + altBarra - 0.6);
        // trilho
        pdf.setDrawColor(...CORES.linha);
        pdf.line(xb, y + altItem - 1.6, xb + wb, y + altItem - 1.6);
        if (g.empilhado) {
          let x = xb;
          it.valores.forEach((v, k) => {
            const w = (v / max) * wb;
            if (w > 0) {
              pdf.setFillColor(...g.series[k].cor);
              pdf.rect(x, y, w, altBarra, 'F');
              // separador fino entre partes
              if (k > 0) {
                pdf.setDrawColor(255, 255, 255);
                pdf.line(x, y, x, y + altBarra);
              }
            }
            x += w;
          });
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(...CORES.azulEscuro);
          pdf.text(n(it.valores.reduce((s, v) => s + v, 0)), x + 1.5, y + altBarra - 0.6);
        } else {
          it.valores.forEach((v, k) => {
            const yb = y + k * (altBarra + 0.8);
            const w = Math.max(v > 0 ? 0.6 : 0, (v / max) * wb);
            pdf.setFillColor(...g.series[k].cor);
            pdf.rect(xb, yb, w, altBarra, 'F');
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(7);
            pdf.setTextColor(...CORES.azulEscuro);
            pdf.text(n(v), xb + w + 1.2, yb + altBarra - 0.5);
          });
        }
        y += altItem;
      }
      y += 5;
    },
    /** tabela com faixas alternadas; o cabeçalho repete quando a página vira */
    tabela(colunas: Coluna[], linhas: (string | number | null)[][], total?: (string | number | null)[]) {
      const larguraTotal = colunas.reduce((s, c) => s + c.largura, 0);
      const k = util / larguraTotal;
      const cols = colunas.map((c) => ({ ...c, largura: c.largura * k }));
      const xs = cols.map((_, i) => M + cols.slice(0, i).reduce((s, c) => s + c.largura, 0));
      const cab = () => {
        pdf.setFillColor(...CORES.azulEscuro);
        pdf.rect(M, y - 4, util, 6.2, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7.6);
        pdf.setTextColor(255, 255, 255);
        cols.forEach((c, i) => pdf.text(c.titulo, c.direita ? xs[i] + c.largura - 1.5 : xs[i] + 1.5, y, c.direita ? { align: 'right' } : undefined));
        y += 5.2;
      };
      precisa(14);
      cab();
      const desenhar = (l: (string | number | null)[], estilo: 'normal' | 'zebra' | 'total') => {
        const fonte = () => {
          pdf.setFont('helvetica', estilo === 'total' ? 'bold' : 'normal');
          pdf.setFontSize(7.6);
        };
        fonte();
        const partes = l.map((v, i) => pdf.splitTextToSize(v === null || v === undefined ? '' : typeof v === 'number' ? n(v) : String(v), cols[i].largura - 3) as string[]);
        const h = Math.max(1, ...partes.map((p) => p.length)) * 3.4 + 2;
        if (precisa(h + 1)) {
          cab();
          fonte();
        }
        if (estilo !== 'normal') {
          pdf.setFillColor(...(estilo === 'total' ? ([226, 234, 243] as Cor) : ([247, 249, 251] as Cor)));
          pdf.rect(M, y - 3.6, util, h, 'F');
        }
        pdf.setTextColor(...(estilo === 'total' ? CORES.azulEscuro : CORES.texto));
        partes.forEach((p, i) => pdf.text(p, cols[i].direita ? xs[i] + cols[i].largura - 1.5 : xs[i] + 1.5, y, cols[i].direita ? { align: 'right' } : undefined));
        y += h;
      };
      linhas.forEach((l, i) => desenhar(l, i % 2 ? 'zebra' : 'normal'));
      if (!linhas.length) {
        pdf.setFontSize(8);
        pdf.setTextColor(...CORES.cinza);
        pdf.text('Nenhuma linha.', M + 1.5, y);
        y += 5;
      }
      if (total) desenhar(total, 'total');
      y += 5;
    },
    /** resumo em destaque (caixa com faixa verde) */
    resumo(titulo: string, frases: string[]) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.2);
      const blocos = frases.map((f) => pdf.splitTextToSize(f, util - 14) as string[]);
      const h = blocos.reduce((s, b) => s + b.length * 4.4 + 1.8, 0) + 12;
      precisa(Math.min(h, fimUtil - 45));
      const y0 = y;
      pdf.setFillColor(244, 248, 241);
      pdf.setDrawColor(...CORES.verde);
      pdf.roundedRect(M, y0 - 4, util, h, 2, 2, 'FD');
      pdf.setFillColor(...CORES.verde);
      pdf.rect(M, y0 - 4, 1.6, h, 'F');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.setTextColor(...CORES.verde);
      pdf.text(titulo, M + 5, y0 + 2);
      y = y0 + 8;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.2);
      pdf.setTextColor(...CORES.texto);
      for (const b of blocos) {
        precisa(b.length * 4.4 + 2);
        pdf.setFillColor(...CORES.verde);
        pdf.circle(M + 6.2, y - 1.2, 0.8, 'F');
        pdf.text(b, M + 9, y);
        y += b.length * 4.4 + 1.8;
      }
      y += 6;
    },
    fim(): Blob {
      const total = pdf.getNumberOfPages();
      for (let p = 1; p <= total; p++) {
        pdf.setPage(p);
        pdf.setDrawColor(...CORES.linha);
        pdf.line(M, A - 11, L - M, A - 11);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(7.5);
        pdf.setTextColor(...CORES.cinza);
        pdf.text(`Gerado pelo app do CRAD em ${new Date().toLocaleString('pt-BR')} · dados do aparelho, já sincronizados · sem CPF, telefone ou e-mail`, M, A - 7);
        pdf.text(`Página ${p} de ${total}`, L - M, A - 7, { align: 'right' });
      }
      return pdf.output('blob');
    },
  };
}

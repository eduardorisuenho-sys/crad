/**
 * Termo de comodato em PDF (preto, A4), montado no aparelho com o que ficou
 * registrado no empréstimo: funciona sem internet e sai sempre igual. Depois da
 * devolução, o quadro do fim mostra como cada bem voltou.
 */
import { bensDoEmprestimo, diaBR, ROTULO_ESTADO_BEM, type Registro } from '@crads/dominio';
import { logomarcaAtual, caber } from '../../plataforma/logomarca';
import { dataHoraBR } from './dados';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dataPorExtenso = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}h${String(d.getMinutes()).padStart(2, '0')}`;
};
const cpfBR = (c: unknown) => String(c ?? '').replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');

const OBRIGACOES = [
  'Usar os bens somente no serviço e no local indicados, conforme a sua natureza, e conservá-los como se fossem seus (Código Civil, arts. 579 a 585).',
  'Não emprestar, ceder ou transferir os bens a terceiros, nem levá-los para outro local sem registro no aplicativo.',
  'Comunicar ao almoxarifado, pelo aplicativo, em até 24 horas, qualquer defeito, dano, perda, furto ou roubo. Em caso de furto ou roubo, apresentar o boletim de ocorrência.',
  'Devolver os bens até a data marcada, no estado em que os recebeu, ressalvado o desgaste natural pelo uso correto.',
  'Responder pelos danos causados por uso indevido ou falta de cuidado, conforme as normas de patrimônio do Estado do Tocantins.',
];

type Celula = string | { imagem: string };

/** `pessoa`: CPF, contato e assinatura (só quem pode ver recebe esse registro). */
export async function termoComodato(e: Registro, pessoa: Registro | undefined): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const ESQ = 16;
  const DIR = 194;
  const LARG = DIR - ESQ;
  const FIM = 278;
  let y = 14;
  pdf.setTextColor(0, 0, 0);
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.2);
  const fonte = (negrito: boolean, tam: number) => {
    pdf.setFont('helvetica', negrito ? 'bold' : 'normal');
    pdf.setFontSize(tam);
  };
  const caberAqui = (altura: number) => {
    if (y + altura <= FIM) return;
    pdf.addPage();
    y = 18;
  };
  const imagem = (src: string, x: number, yy: number, w: number, h: number) => {
    try {
      const p = pdf.getImageProperties(src);
      const c = caber({ largura: p.width, altura: p.height }, w, h);
      pdf.addImage(src, p.fileType, x, yy, c.largura, c.altura);
    } catch {
      /* imagem que não abre não impede o termo */
    }
  };
  const texto = (s: string, { tam = 10, negrito = false, x = ESQ, larg = LARG, depois = 2.5 } = {}) => {
    fonte(negrito, tam);
    const linhas = pdf.splitTextToSize(s, larg) as string[];
    const alt = tam * 0.46;
    for (const l of linhas) {
      caberAqui(alt);
      pdf.text(l, x, y);
      y += alt;
    }
    y += depois;
  };
  const titulo = (s: string) => {
    caberAqui(14);
    y += 2;
    texto(s, { negrito: true, tam: 10.5, depois: 1.5 });
  };
  /** Tabela com bordas; a primeira linha pode ser cabeçalho. */
  const tabela = (larguras: number[], linhas: Celula[][], cabecalho: boolean, negritoNaPrimeira = false) => {
    linhas.forEach((l, k) => {
      const cab = cabecalho && k === 0;
      const partes = l.map((c, j) => {
        fonte(cab || (negritoNaPrimeira && j === 0), 9);
        return typeof c === 'string' ? (pdf.splitTextToSize(c || '—', larguras[j] - 3) as string[]) : c;
      });
      const alt = Math.max(...partes.map((p) => (Array.isArray(p) ? p.length * 4.1 + 3 : 19)));
      caberAqui(alt);
      let x = ESQ;
      partes.forEach((p, j) => {
        if (cab) {
          pdf.setFillColor(236, 236, 236);
          pdf.rect(x, y, larguras[j], alt, 'FD');
        } else pdf.rect(x, y, larguras[j], alt);
        if (Array.isArray(p)) {
          fonte(cab || (negritoNaPrimeira && j === 0), 9);
          pdf.text(p, x + 1.5, y + 4.4);
        } else if (p.imagem) imagem(p.imagem, x + 1.5, y + 1.5, larguras[j] - 3, 16);
        x += larguras[j];
      });
      y += alt;
    });
    y += 4.5;
  };

  // cabeçalho
  const logo = logomarcaAtual();
  if (logo) imagem(logo.imagem, ESQ, y - 4, 44, 16);
  fonte(true, 9.5);
  pdf.text('Secretaria do Meio Ambiente e Recursos Hídricos – SEMARH', DIR, y, { align: 'right' });
  fonte(false, 9.5);
  pdf.text('Gerência de Revitalização de Bacias Hidrográficas', DIR, y + 4.6, { align: 'right' });
  pdf.text('Almoxarifado Central dos CRADs', DIR, y + 9.2, { align: 'right' });
  y += 14;
  pdf.line(ESQ, y, DIR, y);
  y += 8;
  fonte(true, 14);
  pdf.text('TERMO DE COMODATO DE BENS', 105, y, { align: 'center' });
  y += 5.5;
  fonte(false, 10);
  pdf.text(`Nº ${String(e.codigo ?? '')} · Palmas – TO, ${dataPorExtenso(String(e.entregue_em))}`, 105, y, { align: 'center' });
  y += 6;

  titulo('1. DAS PARTES');
  const contato = [
    `CPF ${pessoa ? cpfBR(pessoa.cpf) : 'registrado no aplicativo'}`,
    pessoa?.funcao && String(pessoa.funcao),
    pessoa?.lotacao && `Lotação: ${String(pessoa.lotacao)}`,
    pessoa?.telefone && `Telefone ${String(pessoa.telefone)}`,
    pessoa?.email && `E-mail ${String(pessoa.email)}`,
  ].filter(Boolean);
  tabela(
    [44, LARG - 44],
    [
      ['COMODANTE', `Secretaria do Meio Ambiente e Recursos Hídricos do Estado do Tocantins – SEMARH, por meio do Almoxarifado Central dos CRADs, neste ato representada por ${String(e.almoxarife_nome ?? '')}, almoxarife.`],
      ['COMODATÁRIO(A)', `${String(e.comodatario_nome ?? '')} · ${contato.join(' · ')}`],
    ],
    false,
    true,
  );

  titulo('2. DO OBJETO');
  texto('A COMODANTE cede ao(à) COMODATÁRIO(A), a título de empréstimo gratuito (comodato), os bens patrimoniais abaixo, identificados por plaqueta de patrimônio, para uso exclusivo em serviço da SEMARH:');
  const bens = bensDoEmprestimo(e);
  tabela(
    [26, 78, 12, 36, LARG - 152],
    [['Patrimônio', 'Descrição', 'Qtd.', 'Estado na entrega', 'Foto'], ...bens.map((b): Celula[] => [b.patrimonio, [b.nome, b.descricao].filter(Boolean).join('. '), '1', ROTULO_ESTADO_BEM[b.estado] ?? b.estado, b.foto ? { imagem: b.foto } : ''])],
    true,
  );
  texto('Somente bens com plaqueta de patrimônio podem ser emprestados. Materiais de consumo saem do almoxarifado por entrega, sem comodato.', { tam: 8.5 });
  texto(`Local de uso: ${String(e.local_uso ?? '')}. Finalidade: ${String(e.finalidade ?? '')}.`);

  titulo('3. DO PRAZO');
  const pro = (Array.isArray(e.prorrogacoes) ? e.prorrogacoes : []) as { de: string; ate: string; motivo: string; por: string; em: string }[];
  // o termo mostra o prazo assinado; os prazos novos vêm embaixo, com quem registrou
  texto(`Entrega em ${diaBR(e.entregue_em)}. Devolução até ${diaBR(pro[0]?.de ?? e.devolver_ate)}, podendo ser prorrogada pelo almoxarife, com registro no aplicativo CRAD.`);
  for (const p of pro) texto(`Prorrogado até ${diaBR(p.ate)}: ${p.motivo} (registrado por ${p.por} em ${dataHoraBR(p.em)}).`, { tam: 9 });

  titulo('4. DAS OBRIGAÇÕES DO(A) COMODATÁRIO(A)');
  OBRIGACOES.forEach((o, k) => {
    fonte(false, 10);
    caberAqui((pdf.splitTextToSize(o, LARG - 7) as string[]).length * 4.6);
    pdf.text(`${k + 1}.`, ESQ + 1, y);
    texto(o, { x: ESQ + 7, larg: LARG - 7, depois: 1.2 });
  });

  titulo('5. DA DEVOLUÇÃO ANTECIPADA');
  texto('A COMODANTE pode pedir a devolução antes do prazo, por necessidade do serviço, com aviso pelo aplicativo.');
  // o fecho e as assinaturas ficam na mesma página
  caberAqui(48);
  texto('E, por estarem de acordo, as partes assinam este termo, registrado no aplicativo CRAD.', { depois: 4 });

  caberAqui(34);
  const assinatura = (pessoa?.assinatura as { imagem?: string } | null)?.imagem;
  if (assinatura) imagem(assinatura, ESQ + 8, y, 66, 20);
  y += 21;
  pdf.line(ESQ, y, ESQ + 82, y);
  pdf.line(DIR - 82, y, DIR, y);
  fonte(true, 9.5);
  pdf.text(String(e.comodatario_nome ?? ''), ESQ + 41, y + 4.5, { align: 'center' });
  pdf.text(String(e.almoxarife_nome ?? ''), DIR - 41, y + 4.5, { align: 'center' });
  fonte(false, 9);
  pdf.text('Comodatário(a)', ESQ + 41, y + 8.8, { align: 'center' });
  pdf.text('Almoxarife (entregou os bens)', DIR - 41, y + 8.8, { align: 'center' });
  y += 16;

  caberAqui(24);
  titulo('DEVOLUÇÃO');
  tabela(
    [26, 36, 44, 28, LARG - 134],
    [['Patrimônio', 'Data e hora', 'Recebido por', 'Estado', 'Observações'], ...bens.map((b): Celula[] => [b.patrimonio, b.devolvido_em ? dataHoraBR(b.devolvido_em) : 'Ainda não devolvido', b.recebido_por_nome ?? '', b.estado_devolucao ? (ROTULO_ESTADO_BEM[b.estado_devolucao] ?? '') : '', b.observacao ?? ''])],
    true,
  );

  const total = pdf.getNumberOfPages();
  for (let k = 1; k <= total; k++) {
    pdf.setPage(k);
    pdf.line(ESQ, 285, DIR, 285);
    fonte(false, 7.5);
    pdf.text(`Termo ${String(e.codigo ?? '')} · gerado pelo aplicativo CRAD em ${dataHoraBR(new Date().toISOString())} · verificação: ${String(e.verificacao ?? '')}`, ESQ, 289);
    pdf.text(`Página ${k} de ${total}`, DIR, 289, { align: 'right' });
  }
  return pdf.output('blob');
}

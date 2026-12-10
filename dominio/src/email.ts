/**
 * E-mail para quem pediu as mudas, depois da retirada no viveiro: confirma a
 * retirada, traz os detalhes do pedido e pede o relatório fotográfico do
 * plantio (registrado no app, em Pós-plantio). Termina com a assinatura de quem
 * registrou a retirada. Sem CPF, CNPJ nem telefone (LGPD).
 */

export interface AssinaturaEmail {
  nome: string;
  /** ex.: "Gerente de Revitalização de Bacias Hidrográficas" */
  cargo?: string;
  /** setor, diretoria, secretaria, endereço: uma informação por linha */
  linhas?: string;
  /** ex.: www.to.gov.br/semarh */
  site?: string;
  /** telefone ou WhatsApp de trabalho: só a equipe dos viveiros vê (não vai no e-mail) */
  telefone?: string;
}

export interface DadosEmailRetirada {
  codigo: string;
  /** AAAA-MM-DD */
  data: string;
  viveiro: string;
  itens: { especie: string; quantidade: number }[];
  local?: string;
  recebedor?: string;
  /** endereço do app (para registrar o plantio) */
  linkApp: string;
  assinatura: AssinaturaEmail;
  /** a logomarca vai junto com o e-mail (cid:logomarca) */
  comLogomarca?: boolean;
  /** o termo de entrega em PDF vai anexado */
  comTermo?: boolean;
}

/** Texto do e-mail (escrito pela SEMARH). */
export const TEXTO_EMAIL_RETIRADA = [
  'Prezado(a) Senhor(a),',
  'Informamos que a retirada das mudas foi concluída com êxito. Aproveitamos para solicitar o encaminhamento do relatório fotográfico referente ao plantio das mudas, a fim de possibilitar o devido registro e acompanhamento das atividades realizadas.',
  'Agradecemos pela colaboração e permanecemos à disposição para eventuais esclarecimentos.',
  'Atenciosamente,',
];

const escapar = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const dataBR = (d: string) => d.slice(0, 10).split('-').reverse().join('/');

/** Site sem "https://" para mostrar; com "https://" para o link. */
function link(site: string): { texto: string; url: string } {
  const texto = site.trim().replace(/^https?:\/\//, '');
  return { texto, url: /^https?:\/\//.test(site.trim()) ? site.trim() : `https://${texto}` };
}

export function linhasAssinatura(a: AssinaturaEmail): string[] {
  return String(a.linhas ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

/** Assinatura em HTML (logomarca à esquerda, textos à direita), como a do e-mail da SEMARH. */
export function assinaturaHtml(a: AssinaturaEmail, comLogomarca: boolean): string {
  const site = a.site?.trim() ? link(a.site) : null;
  const textos = [
    `<div style="font-size:16px;font-weight:bold;color:#33618d">${escapar(a.nome)}</div>`,
    a.cargo?.trim() ? `<div style="font-style:italic;font-weight:bold;color:#555;margin-bottom:10px">${escapar(a.cargo)}</div>` : '',
    ...linhasAssinatura(a).map((l) => `<div>${escapar(l)}</div>`),
    site ? `<div style="margin-top:8px"><a href="${escapar(site.url)}" style="color:#259ad4">${escapar(site.texto)}</a></div>` : '',
  ].join('');
  const logo = comLogomarca ? `<td style="padding-right:16px;vertical-align:top"><img src="cid:logomarca" alt="Logomarca" style="max-width:140px;max-height:160px"></td>` : '';
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;font-size:13px;color:#333;margin-top:24px"><tr>${logo}<td style="vertical-align:top">${textos}</td></tr></table>`;
}

export function assinaturaTexto(a: AssinaturaEmail): string {
  return [a.nome, a.cargo, ...linhasAssinatura(a), a.site].filter((l) => String(l ?? '').trim()).join('\n');
}

export function emailRetirada(d: DadosEmailRetirada): { assunto: string; html: string; texto: string } {
  const assunto = `CRAD · Retirada das mudas concluída · Pedido ${d.codigo}`;
  const total = d.itens.reduce((s, i) => s + i.quantidade, 0);
  const detalhes: [string, string][] = [
    ['Pedido', d.codigo],
    ['Data da retirada', dataBR(d.data)],
    ['Viveiro', d.viveiro],
    ...(d.local ? ([['Local do plantio', d.local]] as [string, string][]) : []),
    ...(d.recebedor ? ([['Quem recebeu', d.recebedor]] as [string, string][]) : []),
  ];
  const comoFazer = `No app CRAD, abra Pós-plantio, toque no pedido ${d.codigo} e registre o plantio com fotos.`;
  const lembreteApp = 'Lembramos que as mudas devem ser plantadas em Área de Preservação Permanente (beira de rio, córrego, lago ou represa, nascente ou vereda), como declarado no termo de compromisso.';
  const [saudacao, corpo, agradecimento, despedida] = TEXTO_EMAIL_RETIRADA;

  const p = (t: string) => `<p style="margin:0 0 12px">${t}</p>`;
  const html = [
    `<div style="font-family:Arial,sans-serif;font-size:14px;color:#333;max-width:640px">`,
    p(escapar(saudacao)),
    p(escapar(corpo)),
    `<table role="presentation" cellpadding="4" cellspacing="0" style="border-collapse:collapse;margin:8px 0 12px;font-size:13px">`,
    ...detalhes.map(([k, v]) => `<tr><td style="color:#33618d;font-weight:bold;padding-right:12px">${escapar(k)}</td><td>${escapar(v)}</td></tr>`),
    `</table>`,
    `<table role="presentation" cellpadding="6" cellspacing="0" style="border-collapse:collapse;margin:0 0 12px;font-size:13px">`,
    `<tr style="background:#eef3f8"><th align="left">Espécie</th><th align="right">Mudas entregues</th></tr>`,
    ...d.itens.map((i) => `<tr><td>${escapar(i.especie)}</td><td align="right">${i.quantidade}</td></tr>`),
    `<tr><td><b>Total</b></td><td align="right"><b>${total}</b></td></tr>`,
    `</table>`,
    p(escapar(lembreteApp)),
    p(`<b>Como enviar as fotos do plantio:</b> ${escapar(comoFazer)} <a href="${escapar(d.linkApp)}" style="color:#259ad4">Abrir o app CRAD</a>`),
    d.comTermo ? p('Segue anexo o termo de entrega das mudas.') : '',
    p(escapar(agradecimento)),
    p(escapar(despedida)),
    assinaturaHtml(d.assinatura, !!d.comLogomarca),
    `</div>`,
  ].join('\n');

  const texto = [
    saudacao,
    '',
    corpo,
    '',
    ...detalhes.map(([k, v]) => `${k}: ${v}`),
    '',
    'Mudas entregues:',
    ...d.itens.map((i) => `- ${i.especie}: ${i.quantidade}`),
    `Total: ${total}`,
    '',
    lembreteApp,
    '',
    `Como enviar as fotos do plantio: ${comoFazer} ${d.linkApp}`,
    ...(d.comTermo ? ['', 'Segue anexo o termo de entrega das mudas.'] : []),
    '',
    agradecimento,
    '',
    despedida,
    '',
    assinaturaTexto(d.assinatura),
  ].join('\n');
  return { assunto, html, texto };
}

/** E-mail simples para conferir a configuração (Ajustes → Enviar e-mail de teste). */
export function emailTeste(assinatura: AssinaturaEmail, comLogomarca: boolean): { assunto: string; html: string; texto: string } {
  const msg = 'Este é um e-mail de teste do app CRAD. Se chegou, os e-mails para quem pede mudas estão funcionando.';
  return {
    assunto: 'CRAD · E-mail de teste',
    html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#333"><p>${escapar(msg)}</p>${assinaturaHtml(assinatura, comLogomarca)}</div>`,
    texto: `${msg}\n\n${assinaturaTexto(assinatura)}`,
  };
}

/** E-mail válido (o suficiente para não mandar para endereço errado). */
export const emailValido = (e: unknown) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e ?? '').trim());

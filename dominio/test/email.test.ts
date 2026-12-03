import { describe, expect, it } from 'vitest';
import { emailRetirada, emailTeste, emailValido, TEXTO_EMAIL_RETIRADA } from '../src/email';

const assinatura = {
  nome: 'Eduardo Pelaez Risuenho',
  cargo: 'Gerente de Revitalização de Bacias Hidrográficas',
  linhas: 'Gerência de Revitalização de Bacias Hidrográficas\nSecretaria do Meio Ambiente e Recursos Hídricos do Estado do Tocantins (SEMARH)\n\n',
  site: 'www.to.gov.br/semarh',
};
const dados = {
  codigo: 'DO-2026-123',
  data: '2026-11-30',
  viveiro: 'CRAD PALMAS',
  itens: [
    { especie: 'Ipê-amarelo', quantidade: 20 },
    { especie: 'Baru <b>', quantidade: 5 },
  ],
  local: 'Palmas · Sítio Boa Vista',
  recebedor: 'Maria da Silva',
  linkApp: 'https://crad.geprh2023.workers.dev',
  assinatura,
  comLogomarca: true,
  comTermo: true,
};

describe('e-mail depois da retirada', () => {
  const e = emailRetirada(dados);

  it('assunto com o código do pedido e o texto da SEMARH', () => {
    expect(e.assunto).toBe('CRAD · Retirada das mudas concluída · Pedido DO-2026-123');
    for (const t of TEXTO_EMAIL_RETIRADA) expect(e.texto).toContain(t);
    expect(e.texto.startsWith('Prezado(a) Senhor(a),')).toBe(true);
  });

  it('detalhes do pedido, mudas entregues e como registrar o plantio', () => {
    expect(e.texto).toContain('Data da retirada: 30/11/2026');
    expect(e.texto).toContain('Viveiro: CRAD PALMAS');
    expect(e.texto).toContain('- Ipê-amarelo: 20');
    expect(e.texto).toContain('Total: 25');
    expect(e.texto).toContain('No app CRAD, abra Pós-plantio, toque no pedido DO-2026-123 e registre o plantio com fotos. https://crad.geprh2023.workers.dev');
    expect(e.texto).toContain('Segue anexo o termo de entrega das mudas.');
    expect(e.texto).toContain('Lembramos que as mudas devem ser plantadas em Área de Preservação Permanente (beira de rio, córrego, lago ou represa, nascente ou vereda), como declarado no termo de compromisso.');
  });

  it('assinatura de quem registrou a retirada, com a logomarca e o site', () => {
    expect(e.texto.endsWith('Eduardo Pelaez Risuenho\nGerente de Revitalização de Bacias Hidrográficas\nGerência de Revitalização de Bacias Hidrográficas\nSecretaria do Meio Ambiente e Recursos Hídricos do Estado do Tocantins (SEMARH)\nwww.to.gov.br/semarh')).toBe(true);
    expect(e.html).toContain('src="cid:logomarca"');
    expect(e.html).toContain('href="https://www.to.gov.br/semarh"');
  });

  it('o HTML não deixa passar marcação dos dados', () => {
    expect(e.html).toContain('Baru &lt;b&gt;');
    expect(e.html).not.toContain('Baru <b>');
  });

  it('sem logomarca e sem termo, não fala deles', () => {
    const s = emailRetirada({ ...dados, comLogomarca: false, comTermo: false });
    expect(s.html).not.toContain('cid:logomarca');
    expect(s.texto).not.toContain('anexo');
  });

  it('e-mail de teste e conferência do endereço', () => {
    expect(emailTeste(assinatura, false).texto).toContain('Eduardo Pelaez Risuenho');
    expect(emailValido('maria@exemplo.com.br')).toBe(true);
    expect(emailValido('maria@exemplo')).toBe(false);
    expect(emailValido('')).toBe(false);
  });
});

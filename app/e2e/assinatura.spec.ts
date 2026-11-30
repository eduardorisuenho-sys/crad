import { expect, test } from '@playwright/test';
import { entrarComoColetor, entrarComoViveirista, PB } from './apoio';
import { subirSmtpFalso, textoDoEmail } from '../../servidor/test/smtp-falso';

test('cada pessoa da equipe preenche a assinatura dos e-mails e manda um e-mail de teste para si', async ({ page }) => {
  await entrarComoViveirista(page);
  await page.goto('/configuracoes');
  const cartao = page.getByTestId('editar-assinatura');
  await cartao.locator('summary').click();
  // começa com o nome da conta
  await expect(cartao.getByLabel('Nome')).toHaveValue(/Viveirista/);
  await cartao.getByLabel('Cargo').fill('Técnica do viveiro');
  await cartao.getByLabel(/Setor, secretaria e endereço/).fill('Gerência de Revitalização de Bacias Hidrográficas\nSecretaria do Meio Ambiente e Recursos Hídricos do Estado do Tocantins (SEMARH)');
  await cartao.getByLabel('Site').fill('www.to.gov.br/semarh');
  await expect(page.getByTestId('previa-assinatura')).toContainText('Técnica do viveiro');
  await cartao.getByRole('button', { name: 'Salvar assinatura' }).click();
  await expect(cartao).toContainText('Assinatura salva.');

  // sem o e-mail configurado no servidor, o teste diz o que falta
  await cartao.getByRole('button', { name: 'Enviar e-mail de teste para mim' }).click();
  await expect(cartao.getByRole('alert')).toContainText('não está configurado no servidor');

  // com o e-mail configurado (aqui, um servidor de mentira), o teste chega com a assinatura
  const smtp = await subirSmtpFalso();
  const h = { authorization: process.env.CRADS_PB_ADMIN!, 'content-type': 'application/json' };
  const configurar = (cfg: object) => fetch(`${PB()}/api/settings`, { method: 'PATCH', headers: h, body: JSON.stringify({ meta: { senderName: 'CRAD · SEMARH', senderAddress: 'geprh2023@gmail.com' }, smtp: cfg }) });
  await configurar({ enabled: true, host: '127.0.0.1', port: smtp.porta, tls: false });
  await cartao.getByRole('button', { name: 'Enviar e-mail de teste para mim' }).click();
  await expect(cartao).toContainText('E-mail de teste enviado para viveirista@teste.local.');
  const teste = smtp.mensagens.find((x) => x.para.includes('viveirista@teste.local'))!;
  expect(textoDoEmail(teste.bruto)).toContain('Técnica do viveiro');
  await configurar({ enabled: false });
  await smtp.parar();

  // a assinatura fica guardada no servidor
  await page.reload();
  await cartao.locator('summary').click();
  await expect(cartao.getByLabel('Cargo')).toHaveValue('Técnica do viveiro');
});

test('coletor não tem assinatura de e-mail (não entrega mudas)', async ({ page }) => {
  await entrarComoColetor(page);
  await page.goto('/configuracoes');
  await expect(page.getByRole('heading', { name: 'Ajustes' })).toBeVisible();
  await expect(page.getByTestId('editar-assinatura')).toHaveCount(0);
});

import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

// No ambiente de nuvem o Chromium já vem instalado (a pasta muda com a versão).
const chromiumLocal = ['/opt/pw-browsers/chromium', '/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find((c) => existsSync(c)) ?? '';

// CRADS_PORTA_E2E: outra porta, para rodar partes da bateria (--shard) ao mesmo tempo, cada uma com o próprio servidor
const porta = Number(process.env.CRADS_PORTA_E2E) || 4173;

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  // um teste de cada vez: todos usam o mesmo servidor, e contadores (pendências, estoque)
  // mudavam no meio de um teste por causa de outro rodando junto
  workers: 1,
  globalSetup: './e2e/preparar.ts',
  use: {
    baseURL: `http://localhost:${porta}`,
    ...devices['Pixel 5'],
    locale: 'pt-BR',
    // sem a abertura animada por cima da tela (ela tem o próprio teste: abertura.spec.ts)
    contextOptions: { reducedMotion: 'reduce' },
    launchOptions: chromiumLocal ? { executablePath: chromiumLocal } : {},
  },
  webServer: { command: `npx vite preview --port ${porta} --strictPort`, port: porta, reuseExistingServer: true },
});

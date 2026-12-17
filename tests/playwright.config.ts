import { defineConfig } from '@playwright/test';
import os from 'os';
import path from 'path';
import { BASE } from './apoyo/ambiente';

// Un solo proceso y sin reintentos: las pruebas comparten la web temporal y una falla siempre se ve.
// No se guardan trazas, videos ni capturas, porque pueden incluir contraseñas y sesiones.
export default defineConfig({
  testDir: '.',
  outputDir: path.join(os.tmpdir(), 'pagaruna-tests-salida'),
  preserveOutput: 'never',
  globalSetup: './apoyo/web-temporal.ts',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 8_000 },
  reporter: [['list'], ['./apoyo/reportero.ts']],
  use: {
    baseURL: BASE,
    channel: 'chrome',
    headless: true,
    locale: 'es-PE',
    viewport: { width: 1200, height: 950 },
    acceptDownloads: true,
    trace: 'off',
    video: 'off',
    screenshot: 'off',
  },
  projects: [
    { name: 'api', testDir: './api' },
    { name: 'ui', testDir: './ui' },
    { name: 'load', testDir: './load' },
  ],
});

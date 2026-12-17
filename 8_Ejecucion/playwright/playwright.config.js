// Un solo navegador, un solo proceso y sin reintentos: una falla siempre se ve.
// No se guardan trazas, videos ni reportes HTML, porque incluyen contraseñas y sesiones.
const { defineConfig } = require('@playwright/test');
const os = require('os');
const path = require('path');

module.exports = defineConfig({
  testDir: './pruebas',
  outputDir: path.join(os.tmpdir(), 'pagaruna-playwright'),
  preserveOutput: 'never',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60000,
  expect: { timeout: 8000 },
  reporter: [['./reportero.js']],
  use: {
    baseURL: process.env.PAGARUNA_URL || 'http://localhost:8080',
    channel: 'chrome',
    headless: true,
    locale: 'es-PE',
    viewport: { width: 1200, height: 950 },
    acceptDownloads: true,
    trace: 'off',
    video: 'off',
    screenshot: 'off'
  }
});

// Lo que el cliente y el Supervisor ven en pantalla: TC-03 F5, TC-07, TC-08, TC-14 F1, TC-21 y TC-25 F2.
import { test, expect, Page } from '@playwright/test';
import fs from 'fs';
import zlib from 'zlib';
import {
  ADANNA, CLAVE, MOTIVO, SUPERVISOR, Recibo, anular, api, avanzar, comprobar, confirmado, crearRecibo, estadoRecibo, ingresar,
  limiteUsado, llamadas, pagar, ponerHora, ponerSaldo, registros, reiniciar, responde, saldo, usuario,
} from '../apoyo/cliente';

async function entrar(page: Page, correo: string) {
  await page.goto('/');
  await page.getByLabel('Correo').fill(correo);
  // Se escribe con el teclado para que la contraseña no aparezca en los mensajes de error.
  await page.getByLabel('Contraseña').click();
  await page.keyboard.insertText(CLAVE);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible();
}
async function consultar(page: Page, r: Recibo) {
  await page.getByLabel('Entidad').selectOption(r.entidad);
  await page.getByLabel('Código de cliente').fill(r.cliente);
  await page.getByRole('button', { name: 'Consultar recibos' }).click();
  await expect(page.getByText(r.numero, { exact: true })).toBeVisible();
}
const dato = (page: Page, nombre: string) =>
  page.locator('dl > div').filter({ has: page.locator('dt', { hasText: new RegExp(`^${nombre}$`) }) }).locator('dd');

/** Anota cada envío que hace el navegador a esa ruta. */
function envios(page: Page, ruta: RegExp) {
  const lista: string[] = [];
  page.on('request', r => { if (r.method() === 'POST' && ruta.test(r.url())) lista.push(r.url()); });
  return lista;
}

test('TC-03 F5: la actualización automática de la página no mantiene viva la sesión', async ({ page }) => {
  await reiniciar();
  await responde('LUZ', 'pago', 'SIN_RESPUESTA', 1);
  const r = await pagar(await ingresar(ADANNA), await crearRecibo(200));
  comprobar(r, 202);
  await entrar(page, ADANNA);
  await page.getByRole('button', { name: 'Historial' }).click();
  await page.getByRole('button', { name: `Ver pago ${r.json.pago.numeroOperacion}` }).click();
  await expect(page.getByRole('heading', { name: 'Estado de tu pago' })).toBeVisible();
  await page.waitForTimeout(600); // La página avisa al servidor del último clic a los 0.4 s.
  await avanzar(9 * 60);
  const automatica = await page.waitForResponse(x => x.request().headers()['x-actualizacion-automatica'] === 'true');
  expect(automatica.status()).toBe(200);
  await avanzar(6 * 60);
  await page.getByRole('button', { name: 'Ver historial' }).click();
  await expect(page.getByText('Tu sesión terminó. Ingresa de nuevo.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Ingresa a tu cuenta' })).toBeVisible();
});

test.describe('Pantalla de pago de un recibo de S/ 120.00', () => {
  let recibo: Recibo, pagos: string[];
  test.beforeEach(async ({ page }) => {
    await reiniciar();
    recibo = await crearRecibo(120);
    pagos = envios(page, /\/api\/v1\/pagos$/);
    await entrar(page, ADANNA);
    await consultar(page, recibo);
    await page.getByRole('button', { name: `Pagar ${recibo.numero}` }).click();
    await expect(page.getByRole('heading', { name: 'Confirma tu pago' })).toBeVisible();
    for (const [n, v] of [['Monto', 'S/ 120.00'], ['Comisión', 'S/ 1.50'], ['Total', 'S/ 121.50'], ['Saldo actual', 'S/ 5,000.00'], ['Saldo final', 'S/ 4,878.50']]) {
      await expect(dato(page, n), n).toHaveText(v);
    }
  });

  test('TC-07 F1: volver sin confirmar no crea un pago', async ({ page }) => {
    await page.getByRole('button', { name: 'Volver' }).click();
    await expect(page.getByRole('heading', { name: 'Paga tus recibos' })).toBeVisible();
    expect(pagos).toHaveLength(0);
    expect(await usuario(ADANNA)).toMatchObject({ saldo: 5000, pagos: 0 });
    expect(await estadoRecibo(recibo)).toBe('PENDIENTE');
  });

  test('TC-07 F2: confirmar muestra el número de operación', async ({ page }) => {
    const espera = page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/api/v1/pagos'));
    await page.getByRole('button', { name: 'Pagar S/ 121.50' }).click();
    const r = await espera;
    expect(r.status()).toBe(201);
    const { pago } = await r.json();
    await expect(page.getByText(confirmado(pago.numeroOperacion), { exact: true })).toBeVisible();
    await expect(dato(page, 'Estado')).toHaveText('Confirmado');
    expect(await estadoRecibo(recibo)).toBe('PAGADO');
    expect(await saldo(ADANNA)).toBe(4878.5);
    const g = await registros('PAGO');
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ usuario: ADANNA, resultado: 'CONFIRMADO', numeroOperacion: pago.numeroOperacion });
    expect(g[0].fechaHora).toMatch(/-05:00$/);
  });

  test('TC-14 F1: doble clic en "Pagar" envía y cobra una sola vez', async ({ page }) => {
    await page.getByRole('button', { name: 'Pagar S/ 121.50' }).dblclick({ delay: 10 });
    await expect(page.getByText(/^Pago confirmado\. Número de operación: \d{10}\.$/)).toHaveCount(1);
    expect(pagos).toHaveLength(1);
    expect(await usuario(ADANNA)).toMatchObject({ saldo: 4878.5, pagos: 1 });
    expect(await llamadas('LUZ')).toBe(1);
  });
});

test.describe('TC-08: botón "Pagar" según el monto', () => {
  for (const [fila, monto, conBoton] of [['F2', 0.99, false], ['F3', 1, true], ['F6', 1500, true], ['F7', 1500.01, false]] as const) {
    test(`TC-08 ${fila} en pantalla: S/ ${monto.toFixed(2)} ${conBoton ? 'con' : 'sin'} botón "Pagar"`, async ({ page }) => {
      await reiniciar();
      const recibo = await crearRecibo(monto);
      await entrar(page, ADANNA);
      await consultar(page, recibo);
      await expect(page.getByRole('button', { name: `Pagar ${recibo.numero}` })).toHaveCount(conBoton ? 1 : 0);
      await expect(page.getByText('Págalo en la entidad')).toHaveCount(conBoton ? 0 : 1);
    });
  }
});

/** Textos de un PDF: abre sus bloques comprimidos y lee lo que se dibuja en la página. */
function textosPdf(datos: Buffer): string[] {
  const textos: string[] = [];
  for (const b of datos.toString('latin1').matchAll(/<<((?:[^>]|>(?!>))*)>>\s*stream\r?\n([\s\S]*?)endstream/g)) {
    const c = b[1].includes('FlateDecode') ? zlib.inflateSync(Buffer.from(b[2], 'latin1')).toString('latin1') : b[2];
    for (const t of c.matchAll(/\(((?:\\[\s\S]|[^\\()])*)\)\s*Tj/g)) {
      textos.push(t[1].replace(/\\([0-7]{3})/g, (_, o) => String.fromCharCode(parseInt(o, 8))).replace(/\\([\s\S])/g, '$1'));
    }
  }
  return textos;
}

test.describe('TC-21: constancia del pago', () => {
  let recibo: Recibo, pago: any;

  async function bajar(page: Page) {
    const espera = page.waitForEvent('download');
    await page.getByRole('button', { name: `Descargar constancia ${pago.numeroOperacion}` }).click();
    const archivo = await espera;
    expect(archivo.suggestedFilename()).toBe(`constancia-${pago.numeroOperacion}.pdf`);
    const datos = fs.readFileSync(await archivo.path());
    expect(datos.subarray(0, 5).toString()).toBe('%PDF-');
    const t = textosPdf(datos);
    const valor = (etiqueta: string) => t[t.indexOf(etiqueta) + 1];
    expect(valor('Número de operación')).toBe(pago.numeroOperacion);
    expect(valor('Comisión')).toBe('S/ 1.50');
    expect(valor('Número de recibo')).toBe(recibo.numero);
    // No trae el titular ni el código de cliente.
    expect(t.join(' ')).not.toMatch(new RegExp(`Rosa|titular|código de cliente|${recibo.cliente}`, 'i'));
    return { t, valor };
  }

  test('TC-21 F1 y F2: la constancia de un pago CONFIRMADO trae sus datos y se puede bajar otra vez', async ({ page }) => {
    await reiniciar('2026-03-31T20:30:00');
    recibo = await crearRecibo(120);
    const token = await ingresar(ADANNA);
    await responde('LUZ', 'pago', 'CONFIRMA', 2);
    const envio = pagar(token, recibo);
    await expect.poll(() => llamadas('LUZ')).toBe(1);
    await ponerHora('2026-03-31T20:30:02');
    pago = (await envio).json.pago;
    await entrar(page, ADANNA);
    await page.getByRole('button', { name: 'Historial' }).click();
    const { t, valor } = await bajar(page);
    expect(valor('Estado')).toBe('Confirmado');
    expect(valor('Entidad')).toBe('Luz Andina');
    expect(valor('Monto del recibo')).toBe('S/ 120.00');
    expect(valor('Fecha y hora de inicio')).toBe('31/03/2026 20:30:00');
    expect(valor('Fecha y hora de confirmación')).toBe('31/03/2026 20:30:02');
    expect(t).not.toContain('ANULADO');
    expect((await bajar(page)).t).toEqual(t);
  });

  test('TC-21 F3: la constancia de un pago ANULADO lleva la marca y la fecha', async ({ page }) => {
    await reiniciar('2026-03-31T10:00:00');
    recibo = await crearRecibo(45, 'AGU');
    pago = (await pagar(await ingresar(ADANNA), recibo)).json.pago;
    await ponerHora('2026-03-31T11:00:00');
    comprobar(await anular(await ingresar(SUPERVISOR), pago.id), 200);
    await entrar(page, ADANNA);
    await page.getByRole('button', { name: 'Historial' }).click();
    const { t, valor } = await bajar(page);
    expect(t).toContain('ANULADO');
    expect(valor('Fecha y hora de anulación')).toBe('31/03/2026 11:00:00');
  });

  const sinConstancia: [string, string, number, string, number][] = [
    ['F4', 'EN_PROCESO', 900, 'CONFIRMA', 0],
    ['F5', 'RECHAZADO', 300, 'RECHAZA', 0],
    ['F6', 'PENDIENTE_CONFIRMACION', 480, 'ERROR_500', 0],
    ['F7', 'REVERTIDO', 200, 'ERROR_500', 600],
  ];
  for (const [fila, estado, monto, resp, segundos] of sinConstancia) {
    test(`TC-21 ${fila}: un pago ${estado} no tiene constancia`, async ({ page }) => {
      await reiniciar();
      recibo = await crearRecibo(monto);
      await responde('LUZ', 'pago', resp, 0);
      pago = (await pagar(await ingresar(ADANNA), recibo)).json.pago;
      if (segundos) await avanzar(segundos);
      const token = await ingresar(ADANNA);
      const r = await api('GET', `/api/v1/pagos/${pago.id}/constancia`, undefined, { token });
      comprobar(r, 422, 'Solo hay constancia para pagos confirmados o anulados.');
      expect((await api('GET', `/api/v1/pagos/${pago.id}`, undefined, { token })).json.pago.estado).toBe(estado);
      await entrar(page, ADANNA);
      await page.getByRole('button', { name: 'Historial' }).click();
      await expect(page.getByRole('button', { name: `Ver pago ${pago.numeroOperacion}` })).toBeVisible();
      await expect(page.getByRole('button', { name: /constancia/i })).toHaveCount(0);
    });
  }
});

test('TC-25 F2: doble clic en "Anular" devuelve el dinero una sola vez', async ({ page }) => {
  await reiniciar('2026-03-31T10:00:00');
  const r = await pagar(await ingresar(ADANNA), await crearRecibo(300));
  comprobar(r, 201);
  await ponerHora('2026-03-31T15:00:00');
  await ponerSaldo(ADANNA, 100);
  const respuestas: number[] = [];
  page.on('response', x => { if (x.url().endsWith('/anulacion')) respuestas.push(x.status()); });
  const pedidos = envios(page, /\/anulacion$/);
  await entrar(page, SUPERVISOR);
  await page.getByLabel('Número de operación (10 dígitos)').fill(r.json.pago.numeroOperacion);
  await page.getByRole('button', { name: 'Buscar' }).click();
  await page.getByLabel('Motivo de la anulación').fill(MOTIVO);
  await page.getByRole('button', { name: 'Anular y devolver S/ 301.50' }).dblclick({ delay: 10 });
  await expect(page.getByText('Pago anulado. Se devolvieron S/ 301.50 al cliente.')).toBeVisible();
  await expect.poll(() => respuestas.length).toBe(pedidos.length);
  expect(respuestas.filter(x => x === 200)).toHaveLength(1);
  expect(respuestas.filter(x => x !== 200 && x !== 422)).toHaveLength(0);
  expect(await saldo(ADANNA)).toBe(401.5);
  expect(await limiteUsado(ADANNA)).toBe(0);
});

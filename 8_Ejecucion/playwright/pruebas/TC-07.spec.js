const { test, expect, ADANNA, comprueba, nota, qa, recibo, usuario, ingresar, captura } = require('../ayuda');

const MENSAJE = 'Pago confirmado. Número de operación: 0000000001.';
const dato = (page, nombre) => page.locator('dl > div').filter({ has: page.locator('dt', { hasText: new RegExp(`^${nombre}$`) }) }).locator('dd');

async function hastaLosMontos(page, fila) {
  await qa('POST', '/qa/reiniciar', {});
  await nota('LUZ-0004 es de 2026-04 en la web, no de 2026-03. El número de operación es el que asigna la web, como permite CP-04.');
  const r = (await qa('GET', '/qa/recibos?entidad=LUZ&cliente=45678902')).recibos;
  await comprueba('Recibos del código 45678902', r.map(x => `${x.numero} ${x.estado} ${x.monto}`).join(), 'LUZ-0004 PENDIENTE 120');
  await ingresar(page, ADANNA);
  await page.getByLabel('Entidad').selectOption('LUZ');
  await page.getByLabel('Código de cliente').fill('45678902');
  await page.getByRole('button', { name: 'Consultar recibos' }).click();
  await page.getByRole('button', { name: 'Pagar LUZ-0004' }).click();
  await expect(page.getByRole('heading', { name: 'Confirma tu pago' })).toBeVisible();
  for (const [n, v] of [['Monto', 'S/ 120.00'], ['Comisión', 'S/ 1.50'], ['Total', 'S/ 121.50'], ['Saldo actual', 'S/ 5,000.00'], ['Saldo final', 'S/ 4,878.50']]) {
    await expect(dato(page, n)).toBeVisible();
    await comprueba(`${n} en pantalla`, (await dato(page, n).innerText()).replace(/ /g, ' '), v);
  }
  await captura(page, 'TC-07', `${fila}_1_montos.png`);
}

test.describe.serial('TC-07', () => {
  let pagoF2;

  test('F1: volver atrás sin confirmar', async ({ page }) => {
    const envios = [];
    page.on('request', r => { if (r.method() === 'POST' && r.url().endsWith('/api/v1/pagos')) envios.push(r.url()); });
    await hastaLosMontos(page, 'F1');
    await page.getByRole('button', { name: 'Volver' }).click();
    await expect(page.getByRole('heading', { name: 'Paga tus recibos' })).toBeVisible();
    await captura(page, 'TC-07', 'F1_2_volver.png');
    const u = await usuario(ADANNA);
    await comprueba('Envíos de pago del navegador', envios.length, 0);
    await comprueba('Pagos creados', u.pagos, 0);
    await comprueba('Estado de LUZ-0004', (await recibo('LUZ-0004')).estado, 'PENDIENTE');
    await comprueba('Saldo', u.saldo, 5000);
  });

  test('F2: confirmar el pago', async ({ page }) => {
    await hastaLosMontos(page, 'F2');
    const espera = page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/api/v1/pagos'));
    await page.getByRole('button', { name: 'Pagar S/ 121.50' }).click();
    const r = await espera;
    pagoF2 = await r.json();
    await comprueba('HTTP del pago', r.status(), 201);
    await comprueba('Mensaje del servidor', pagoF2.mensaje, MENSAJE);
    await expect(page.getByText(MENSAJE, { exact: true })).toBeVisible();
    await comprueba('Mensaje visible en pantalla', await page.getByText(MENSAJE, { exact: true }).count(), 1);
    await captura(page, 'TC-07', 'F2_2_confirmado.png');
    await comprueba('Estado del pago', pagoF2.pago.estado, 'CONFIRMADO');
    await comprueba('Estado de LUZ-0004', (await recibo('LUZ-0004')).estado, 'PAGADO');
    await comprueba('Saldo', (await usuario(ADANNA)).saldo, 4878.5);
  });

  test('En conjunto: el registro guarda el pago de F2', async () => {
    const g = (await qa('GET', '/qa/registros?operacion=PAGO')).registros;
    await comprueba('Registros de pago', g.length, 1);
    await comprueba('Usuario', g[0].usuario, ADANNA);
    await comprueba('Número de operación', g[0].numeroOperacion, pagoF2.pago.numeroOperacion);
    await comprueba('Fecha y hora de Lima igual a la confirmación', g[0].fechaHora, pagoF2.pago.fechaConfirmacion);
    await comprueba('La hora es de Lima (UTC-5)', g[0].fechaHora.endsWith('-05:00'), true);
    await comprueba('Resultado', g[0].resultado, 'CONFIRMADO');
  });
});

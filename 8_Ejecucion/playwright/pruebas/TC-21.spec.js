const fs = require('fs');
const path = require('path');
const { test, expect, ADANNA, SUPERVISOR, carpeta, comprueba, nota, api, qa, sesion, reloj, entidad, pagar, ingresar, captura, textoPdf } = require('../ayuda');

const SOLO = 'Solo hay constancia para pagos confirmados o anulados.';
const DIA = '2026-03-31';

test.describe.serial('TC-21', () => {
  const pagos = {};
  const textos = {};
  let titulares, codigos;

  // Deja un pago de Adanna en cada uno de los 6 estados. Se prepara una vez para todas las filas.
  test.beforeAll(async () => {
    await qa('POST', '/qa/reiniciar', { fechaHora: `${DIA}T10:00:00`, congelado: true });
    const crear = (cliente, numero, monto) => qa('PUT', '/qa/recibos', { entidad: numero.slice(0, 3), cliente, numero, periodo: '2026-03', vencimiento: '2026-04-15', monto, titularNombre: 'Rosa', titularApellido: 'Muestra' });
    await qa('PUT', '/qa/recibos', { entidad: 'AGU', cliente: '45678901', numero: 'AGU-0001', monto: 45 });
    await crear('45678905', 'LUZ-9007', 200);
    await crear('45678906', 'LUZ-9008', 300);
    await crear('45678933', 'LUZ-9005', 900);
    await crear('45678934', 'LUZ-9006', 480);
    const guardar = async (estado, numero, monto) => { const r = await pagar(await sesion(ADANNA), numero, monto); pagos[estado] = r.json.pago; return r; };

    await guardar('ANULADO', 'AGU-0001', 45);
    await reloj(`${DIA}T11:00:00`, true);
    const a = await api('POST', `/api/v1/pagos/${pagos.ANULADO.id}/anulacion`, { motivo: 'Pago duplicado por error del cliente' }, await sesion(SUPERVISOR));
    expect(a.http, 'Anulación de AGU-0001').toBe(200);
    await reloj(`${DIA}T12:00:00`, true);
    await entidad('LUZ', 'pago', 'SIN_RESPUESTA', 1);
    await guardar('REVERTIDO', 'LUZ-9007', 200);
    await reloj(`${DIA}T13:00:00`, true);
    await entidad('LUZ', 'pago', 'RECHAZA', 1);
    await guardar('RECHAZADO', 'LUZ-9008', 300);
    await reloj(`${DIA}T20:29:00`, true);
    const t = await sesion(ADANNA);
    const d1 = (await api('GET', '/api/v1/entidades/LUZ/deudas?cliente=45678902', undefined, t)).json;
    const d2 = (await api('GET', '/api/v1/entidades/AGU/deudas?cliente=45678901', undefined, t)).json;
    titulares = [d1.titular, d2.titular].map(x => x.split(' ')[0]);
    codigos = [d1.cliente, d2.cliente];
    await entidad('LUZ', 'pago', 'CONFIRMA', 2);
    await reloj(`${DIA}T20:30:00`, false);
    pagos.CONFIRMADO = (await pagar(t, 'LUZ-0004', 120)).json.pago;
    await reloj(`${DIA}T20:35:00`, true);
    await guardar('EN_PROCESO', 'LUZ-9005', 900);
    await entidad('LUZ', 'pago', 'SIN_RESPUESTA', 1);
    await guardar('PENDIENTE_CONFIRMACION', 'LUZ-9006', 480);
  });

  test.beforeEach(async ({ page }) => {
    await ingresar(page, ADANNA);
    await page.getByRole('button', { name: 'Historial' }).click();
    await expect(page.getByRole('button', { name: `Ver pago ${pagos.CONFIRMADO.numeroOperacion}` })).toBeVisible();
  });

  async function estadoReal(estado) {
    const r = await api('GET', `/api/v1/pagos/${pagos[estado].id}`, undefined, await sesion(ADANNA));
    await comprueba(`Estado del pago ${pagos[estado].numeroOperacion}`, r.json.pago.estado, estado);
  }

  async function descarga(page, estado, archivo) {
    const numero = pagos[estado].numeroOperacion;
    const respuesta = page.waitForResponse(r => r.url().endsWith(`/${pagos[estado].id}/constancia`));
    const bajada = page.waitForEvent('download');
    await page.getByRole('button', { name: `Descargar constancia ${numero}` }).click();
    await comprueba('HTTP de la descarga', (await respuesta).status(), 200);
    const destino = path.join(carpeta('TC-21'), archivo);
    await (await bajada).saveAs(destino);
    await test.step(`ARCHIVO: ${archivo}`, async () => {});
    const datos = fs.readFileSync(destino);
    await comprueba('El archivo es un PDF', datos.subarray(0, 5).toString(), '%PDF-');
    textos[archivo] = textoPdf(datos);
    await nota(`Texto del PDF: ${textos[archivo].join(' / ')}`);
    return textos[archivo];
  }
  // Valor escrito justo después de su etiqueta dentro del PDF.
  const valor = (t, etiqueta) => t[t.indexOf(etiqueta) + 1];
  async function datosPdf(t, datos) { for (const [k, v] of Object.entries(datos)) await comprueba(`${k} en el PDF`, valor(t, k), v); }
  const confirmado = () => ({ 'Número de operación': pagos.CONFIRMADO.numeroOperacion, 'Estado': 'Confirmado', 'Entidad': 'Luz Andina', 'Número de recibo': 'LUZ-0004', 'Monto del recibo': 'S/ 120.00', 'Comisión': 'S/ 1.50', 'Fecha y hora de inicio': '31/03/2026 20:30:00', 'Fecha y hora de confirmación': '31/03/2026 20:30:02' });

  test('F1: constancia de un pago CONFIRMADO', async ({ page }) => {
    await nota('Números 0000000123 y 0000000124: se usan los que asigna la web, como permite CP-04. AGU-0001 se ajustó a S/ 45.00. Los otros 4 pagos son de recibos creados para la prueba.');
    await captura(page, 'TC-21', 'F1_historial.png');
    await estadoReal('CONFIRMADO');
    await comprueba('El número de operación tiene 10 dígitos', /^\d{10}$/.test(pagos.CONFIRMADO.numeroOperacion), true);
    const t = await descarga(page, 'CONFIRMADO', 'F1_constancia.pdf');
    await datosPdf(t, confirmado());
    await comprueba('Marca ANULADO', t.some(x => /anulado/i.test(x)), false);
  });

  test('F2: segunda descarga del mismo pago', async ({ page }) => {
    const t = await descarga(page, 'CONFIRMADO', 'F2_constancia.pdf');
    await datosPdf(t, confirmado());
    await comprueba('Mismo contenido que la primera descarga', t.join(' / ') === textos['F1_constancia.pdf'].join(' / '), true);
  });

  test('F3: constancia de un pago ANULADO', async ({ page }) => {
    await estadoReal('ANULADO');
    const t = await descarga(page, 'ANULADO', 'F3_constancia.pdf');
    await datosPdf(t, { 'Número de operación': pagos.ANULADO.numeroOperacion, 'Estado': 'Anulado', 'Entidad': 'Aguas del Valle', 'Número de recibo': 'AGU-0001', 'Monto del recibo': 'S/ 45.00', 'Comisión': 'S/ 1.50', 'Fecha y hora de inicio': '31/03/2026 10:00:00', 'Fecha y hora de anulación': '31/03/2026 11:00:00' });
    await comprueba('Marca ANULADO', t.includes('ANULADO'), true);
  });

  ['EN_PROCESO', 'RECHAZADO', 'PENDIENTE_CONFIRMACION', 'REVERTIDO'].forEach((estado, i) => {
    test(`F${i + 4}: sin constancia para un pago ${estado}`, async ({ page }) => {
      await estadoReal(estado);
      const { id, numeroOperacion } = pagos[estado];
      await comprueba('Botón de constancia en el historial', await page.getByRole('button', { name: `Descargar constancia ${numeroOperacion}` }).count(), 0);
      await page.getByRole('button', { name: `Ver pago ${numeroOperacion}` }).click();
      await expect(page.getByRole('heading', { name: estado === 'EN_PROCESO' ? 'Verifica tu pago' : 'Estado de tu pago' })).toBeVisible();
      await expect(page.getByText(numeroOperacion, { exact: true })).toBeVisible();
      await comprueba('Botón de constancia en el detalle', await page.getByRole('button', { name: /constancia/i }).count(), 0);
      await captura(page, 'TC-21', `F${i + 4}_${estado.toLowerCase()}.png`);
      await nota('La pantalla no ofrece la descarga. El pedido se hizo directo desde el navegador, con la misma cuenta.');
      const token = await sesion(ADANNA);
      const r = await page.evaluate(async ([ruta, k]) => { const x = await fetch(ruta, { headers: { Authorization: 'Bearer ' + k } }); return { http: x.status, cuerpo: await x.json() }; }, [`/api/v1/pagos/${id}/constancia`, token]).catch(() => { throw new Error('Falló el pedido directo de la constancia'); });
      await comprueba('HTTP', r.http, 422);
      await comprueba('Mensaje', r.cuerpo.mensaje, SOLO);
    });
  });

  test('En conjunto: los PDF no traen el nombre del titular ni el código de cliente', async () => {
    await comprueba('PDF revisados', Object.keys(textos).length, 3);
    for (const [archivo, t] of Object.entries(textos)) {
      const todo = t.join(' ');
      await comprueba(`${archivo}: trae el nombre del titular`, titulares.some(n => todo.includes(n)) || /titular/i.test(todo), false);
      await comprueba(`${archivo}: trae el código de cliente`, codigos.some(n => todo.includes(n)) || /código de cliente/i.test(todo), false);
    }
  });
});

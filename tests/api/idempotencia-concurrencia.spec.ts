// Pagos y anulaciones repetidos o simultáneos: TC-14, TC-15, TC-18 y TC-25.
import { test, expect } from '@playwright/test';
import {
  ADANNA, LUIS, SUPERVISOR, SUPERVISOR2, CONFIRMANDO, RECIBO_OCUPADO, Recibo, Respuesta, anular, avanzar, comprobar, confirmado,
  crearRecibo, estadoRecibo, ingresar, limiteUsado, llamadas, pagar, ponerHora, ponerSaldo, registros, reiniciar,
  responde, saldo, usuario, verPago,
} from '../apoyo/cliente';

const CLAVE_1 = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
const CLAVE_2 = '9b2e4c1a-7d3f-4e8b-a6c5-1f0d2b3a4c5e';
const CLAVE_3 = '3c5d7e9f-1a2b-4c3d-8e4f-5a6b7c8d9e0f';
const SOLO_CONFIRMADOS = 'Solo se pueden anular pagos confirmados.';
const porHttp = (r: Respuesta[]) => [...r].sort((a, b) => a.http - b.http);

/** Envía el pedido y corta la conexión antes de recibir la respuesta. */
async function cortar(enviar: (s: AbortSignal) => Promise<Respuesta>, yaLlego: () => Promise<boolean>) {
  const corte = new AbortController();
  const pedido = enviar(corte.signal).then(() => 'respondió', () => 'cortado');
  await expect.poll(yaLlego).toBe(true);
  corte.abort();
  expect(await pedido).toBe('cortado');
}

test.describe('TC-14: la misma clave cobra una sola vez', () => {
  let recibo: Recibo, token: string;
  test.beforeEach(async () => { await reiniciar(); recibo = await crearRecibo(120); token = await ingresar(ADANNA); });
  test.afterEach(async () => {
    expect(await usuario(ADANNA)).toMatchObject({ saldo: 4878.5, pagos: 1 });
    expect(await llamadas('LUZ')).toBe(1);
  });

  test('TC-14 F2: dos envíos a la vez con la misma clave devuelven el mismo pago', async () => {
    const [a, b] = await Promise.all([pagar(token, recibo, CLAVE_1), pagar(token, recibo, CLAVE_1)]);
    comprobar(a, 201, confirmado(a.json.pago.numeroOperacion));
    comprobar(b, 201, confirmado(a.json.pago.numeroOperacion));
  });

  test('TC-14 F3: reintento después de un corte de red', async () => {
    await cortar(s => pagar(token, recibo, CLAVE_1, s), async () => await llamadas('LUZ') === 1);
    await expect.poll(() => estadoRecibo(recibo)).toBe('PAGADO');
    const r = await pagar(token, recibo, CLAVE_1);
    comprobar(r, 201, confirmado(r.json.pago.numeroOperacion));
  });

  test('TC-14 F4: la clave de un pago no sirve para otro recibo', async () => {
    const otro = await crearRecibo(45, 'AGU');
    comprobar(await pagar(token, recibo, CLAVE_1), 201);
    comprobar(await pagar(token, otro, CLAVE_1), 422, 'Esta solicitud ya se usó en otro pago. Empieza de nuevo.');
    expect(await estadoRecibo(otro)).toBe('PENDIENTE');
    expect(await llamadas('AGU')).toBe(0);
  });
});

test.describe('TC-15: dos pagos del mismo recibo', () => {
  let recibo: Recibo;
  test.beforeEach(async () => { await reiniciar(); recibo = await crearRecibo(120); });
  test.afterEach(async () => {
    expect((await registros('PAGO')).filter(x => x.resultado === 'CONFIRMADO')).toHaveLength(1);
    expect(await estadoRecibo(recibo)).toBe('PAGADO');
    expect(await llamadas('LUZ')).toBe(1);
  });

  test('TC-15 F1: dos usuarios a la vez', async () => {
    const [a, l] = [await ingresar(ADANNA), await ingresar(LUIS)];
    const r = await Promise.all([pagar(a, recibo, CLAVE_1), pagar(l, recibo, CLAVE_2)]);
    const [ok, no] = porHttp(r);
    comprobar(ok, 201);
    comprobar(no, 409, RECIBO_OCUPADO);
    const ganaAdanna = r[0].http === 201;
    expect(await saldo(ADANNA)).toBe(ganaAdanna ? 4878.5 : 5000);
    expect(await saldo(LUIS)).toBe(ganaAdanna ? 5000 : 4878.5);
  });

  test('TC-15 F2: el mismo usuario en dos pestañas a la vez', async () => {
    const token = await ingresar(ADANNA);
    const [ok, no] = porHttp(await Promise.all([pagar(token, recibo, CLAVE_1), pagar(token, recibo, CLAVE_2)]));
    comprobar(ok, 201);
    comprobar(no, 409, RECIBO_OCUPADO);
    expect(await saldo(ADANNA)).toBe(4878.5);
  });

  test('TC-15 F3: el recibo ya lo pagó otro usuario', async () => {
    comprobar(await pagar(await ingresar(LUIS), recibo, CLAVE_2), 201);
    comprobar(await pagar(await ingresar(ADANNA), recibo, CLAVE_1), 409, RECIBO_OCUPADO);
    expect(await saldo(ADANNA)).toBe(5000);
  });
});

test.describe('TC-18: otro envío mientras se espera a la entidad', () => {
  const filas: [string, string, string, number, string][] = [
    ['F1: el mismo usuario con otra clave', ADANNA, CLAVE_2, 409, RECIBO_OCUPADO],
    ['F2: otro usuario', LUIS, CLAVE_3, 409, RECIBO_OCUPADO],
    ['F3: reintento con la misma clave', ADANNA, CLAVE_1, 202, CONFIRMANDO],
  ];
  for (const [nombre, correo, clave, http, mensaje] of filas) {
    test(`TC-18 ${nombre} responde ${http}`, async () => {
      await reiniciar();
      const recibo = await crearRecibo(200);
      await ponerSaldo(ADANNA, 500);
      await ponerSaldo(LUIS, 500);
      await responde('LUZ', 'pago', 'SIN_RESPUESTA', 1);
      const primero = await pagar(await ingresar(ADANNA), recibo, CLAVE_1);
      comprobar(primero, 202);
      await avanzar(120);
      const r = await pagar(await ingresar(correo), recibo, clave);
      comprobar(r, http, mensaje);
      if (http === 202) expect(r.json.pago.numeroOperacion).toBe(primero.json.pago.numeroOperacion);
      expect(await usuario(ADANNA)).toMatchObject({ saldo: 298.5, pagos: 1 });
      expect(await usuario(LUIS)).toMatchObject({ saldo: 500, pagos: 0 });
      expect(await limiteUsado(ADANNA)).toBe(200);
      expect(await estadoRecibo(recibo)).toBe('EN_PROCESO');
    });
  }
});

test.describe('TC-25: anular dos veces devuelve el dinero una sola vez', () => {
  let id: string;
  test.beforeEach(async () => {
    await reiniciar('2026-03-31T10:00:00');
    const r = await pagar(await ingresar(ADANNA), await crearRecibo(300));
    comprobar(r, 201);
    id = r.json.pago.id;
    await ponerHora('2026-03-31T15:00:00');
    await ponerSaldo(ADANNA, 100);
    expect(await limiteUsado(ADANNA)).toBe(300);
  });
  test.afterEach(async () => {
    expect((await verPago(await ingresar(SUPERVISOR), id)).json.pago.estado).toBe('ANULADO');
    expect(await saldo(ADANNA)).toBe(401.5);
    expect(await limiteUsado(ADANNA)).toBe(0);
    expect((await registros('ANULACION')).map(x => x.resultado).sort()).toEqual(['ANULADO', 'RECHAZADO']);
  });

  test('TC-25 F1: dos Supervisores a la vez', async () => {
    const [s1, s2] = [await ingresar(SUPERVISOR), await ingresar(SUPERVISOR2)];
    const [ok, no] = porHttp(await Promise.all([anular(s1, id), anular(s2, id)]));
    comprobar(ok, 200);
    comprobar(no, 422, SOLO_CONFIRMADOS);
  });

  test('TC-25 F3: reintento después de un corte de red', async () => {
    const token = await ingresar(SUPERVISOR);
    await cortar(s => anular(token, id, undefined, s), async () => await llamadas('LUZ', 'anulacion') === 1);
    await expect.poll(async () => (await verPago(token, id)).json.pago.estado).toBe('ANULADO');
    comprobar(await anular(token, id), 422, SOLO_CONFIRMADOS);
  });
});

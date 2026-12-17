// Límite diario de S/ 3,000.00 en hora de Lima: TC-12.
import { test, expect } from '@playwright/test';
import {
  ADANNA, api, comprobar, crearRecibo, ingresar, limiteUsado, pagar, ponerHora, ponerSaldo, qa, reiniciar, responde, saldo,
} from '../apoyo/cliente';

const supera = (disponible: string) => `Superas tu límite diario. Hoy puedes pagar hasta S/ ${disponible}.`;
let token: string;

/** Deja usado el límite con pagos de S/ 500.00 o menos, que no piden código. Después repone el saldo. */
async function usar(total: number) {
  token = await ingresar(ADANNA);
  await responde('LUZ', 'pago', 'CONFIRMA', 0);
  for (let falta = total; falta > 0; falta -= 500) comprobar(await pagar(token, await crearRecibo(Math.min(500, falta))), 201);
  await responde('LUZ', 'pago', 'CONFIRMA', 1);
  await ponerSaldo(ADANNA, 5000);
  expect(await limiteUsado(ADANNA)).toBe(total);
}

for (const [fila, monto, usado] of [['F1', 499.99, 2999.99], ['F2', 500, 3000]] as const) {
  test(`TC-12 ${fila}: con S/ 2,500.00 usados se puede pagar S/ ${monto.toFixed(2)}`, async () => {
    await reiniciar();
    await usar(2500);
    comprobar(await pagar(token, await crearRecibo(monto)), 201);
    expect(await limiteUsado(ADANNA)).toBe(usado);
  });
}

test('TC-12 F3: con S/ 2,500.00 usados no se puede pagar S/ 500.01', async () => {
  await reiniciar();
  await usar(2500);
  comprobar(await pagar(token, await crearRecibo(500.01)), 422, supera('500.00'));
  expect(await limiteUsado(ADANNA)).toBe(2500);
  expect(await saldo(ADANNA)).toBe(5000);
});

for (const [fila, hora] of [['F4', '19:00:01'], ['F5', '23:59:59']]) {
  test(`TC-12 ${fila}: con el límite usado no se puede pagar a las ${hora} de Lima`, async () => {
    await reiniciar(`2026-03-31T${hora}`);
    await usar(3000);
    comprobar(await pagar(token, await crearRecibo(100)), 422, supera('0.00'));
    expect(await limiteUsado(ADANNA)).toBe(3000);
  });
}

test('TC-12 F6: el límite se renueva a las 00:00:00 de Lima', async () => {
  await reiniciar('2026-03-31T23:59:59');
  await usar(3000);
  await ponerHora('2026-04-01T00:00:00');
  comprobar(await pagar(token, await crearRecibo(100)), 201);
  expect(await limiteUsado(ADANNA, '2026-04-01')).toBe(100);
  expect(await limiteUsado(ADANNA, '2026-03-31')).toBe(3000);
});

test('TC-12 F7: un pago confirmado después de medianoche cuenta para el día en que empezó', async () => {
  await reiniciar('2026-03-31T23:59:58');
  token = await ingresar(ADANNA);
  const recibo = await crearRecibo(100);
  await responde('LUZ', 'pago', 'CONFIRMA', 4);
  await qa('POST', 'reloj', { congelado: false });
  const r = await pagar(token, recibo);
  comprobar(r, 201);
  expect(r.json.pago.fechaInicio).toMatch(/^2026-03-31T23:59:5/);
  expect(r.json.pago.fechaConfirmacion).toMatch(/^2026-04-01T00:00:0/);
  expect(await limiteUsado(ADANNA, '2026-03-31')).toBe(100);
  // La cuenta se lee el 2026-04-01: el límite de ese día sigue sin usar.
  expect((await api('GET', '/api/v1/cuenta', undefined, { token })).json.limiteUsado).toBe(0);
});

test('TC-12 F8: dos pagos a la vez no pasan el límite', async () => {
  await reiniciar();
  await usar(2700);
  const recibos = [await crearRecibo(200), await crearRecibo(200, 'AGU')];
  const r = (await Promise.all(recibos.map(x => pagar(token, x)))).sort((a, b) => a.http - b.http);
  comprobar(r[0], 201);
  comprobar(r[1], 422, supera('100.00'));
  expect(await limiteUsado(ADANNA)).toBe(2900);
});

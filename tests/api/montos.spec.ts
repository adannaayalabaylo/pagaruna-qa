// Montos permitidos y saldo suficiente: TC-08 y TC-13.
import { test, expect } from '@playwright/test';
import {
  ADANNA, CODIGO, PIDE_CODIGO, api, comprobar, crearRecibo, estadoRecibo, ingresar, pagar, ponerSaldo, registros, reiniciar, saldo, usuario, verificar,
} from '../apoyo/cliente';

const EN_ENTIDAD = 'Págalo en la entidad';

test.describe('TC-08: montos de S/ 1.00 a S/ 1,500.00', () => {
  const filas: [string, number, boolean, number][] = [
    ['F1', 0, false, 5000],
    ['F2', 0.99, false, 5000],
    ['F3', 1, true, 4997.5],
    ['F4', 1.01, true, 4997.49],
    ['F5', 1499.99, true, 3498.51],
    ['F6', 1500, true, 3498.5],
    ['F7', 1500.01, false, 5000],
  ];
  for (const [fila, monto, permitido, final] of filas) {
    test(`TC-08 ${fila}: un recibo de S/ ${monto.toFixed(2)} ${permitido ? 'se paga' : 'no se paga en PagaRuna'}`, async () => {
      await reiniciar();
      const recibo = await crearRecibo(monto);
      const token = await ingresar(ADANNA);
      const deuda = await api('GET', `/api/v1/entidades/LUZ/deudas?cliente=${recibo.cliente}`, undefined, { token });
      expect(deuda.json.recibos).toHaveLength(1);
      expect(deuda.json.recibos[0]).toMatchObject({ pagable: permitido, mensaje: permitido ? null : EN_ENTIDAD });

      let r = await pagar(token, recibo);
      if (permitido && monto > 500) {
        comprobar(r, 403, PIDE_CODIGO);
        r = await verificar(token, r.json.pago.id, CODIGO);
      }
      comprobar(r, permitido ? 201 : 422, permitido ? undefined : EN_ENTIDAD);
      expect(await usuario(ADANNA)).toMatchObject({ saldo: final, pagos: permitido ? 1 : 0 });
      expect(await estadoRecibo(recibo)).toBe(permitido ? 'PAGADO' : 'PENDIENTE');
    });
  }
});

test.describe('TC-13: el saldo cubre el recibo y la comisión', () => {
  const filas: [string, number, number, number][] = [['F1', 121.49, 422, 121.49], ['F2', 121.5, 201, 0], ['F3', 121.51, 201, 0.01]];
  for (const [fila, inicial, http, final] of filas) {
    test(`TC-13 ${fila}: pagar S/ 120.00 con saldo de S/ ${inicial.toFixed(2)} responde ${http}`, async () => {
      await reiniciar();
      const recibo = await crearRecibo(120);
      await ponerSaldo(ADANNA, inicial);
      comprobar(await pagar(await ingresar(ADANNA), recibo), http,
        http === 422 ? 'Tu saldo no alcanza. Necesitas S/ 121.50 y tienes S/ 121.49.' : undefined);
      expect(await saldo(ADANNA)).toBe(final);
      expect(await estadoRecibo(recibo)).toBe(http === 201 ? 'PAGADO' : 'PENDIENTE');
      const g = await registros('PAGO');
      expect(g).toHaveLength(1);
      expect(g[0]).toMatchObject({ usuario: ADANNA, http, resultado: http === 201 ? 'CONFIRMADO' : 'RECHAZADO' });
      expect(g[0].fechaHora).toMatch(/-05:00$/);
    });
  }

  test('TC-13 F4: dos pagos a la vez no dejan el saldo negativo', async () => {
    await reiniciar();
    const recibos = [await crearRecibo(200), await crearRecibo(200, 'AGU')];
    await ponerSaldo(ADANNA, 300);
    const token = await ingresar(ADANNA);
    const r = (await Promise.all(recibos.map(x => pagar(token, x)))).sort((a, b) => a.http - b.http);
    comprobar(r[0], 201);
    comprobar(r[1], 422, 'Tu saldo no alcanza. Necesitas S/ 201.50 y tienes S/ 98.50.');
    expect(await saldo(ADANNA)).toBe(98.5);
    expect([await estadoRecibo(recibos[0]), await estadoRecibo(recibos[1])].sort()).toEqual(['PAGADO', 'PENDIENTE']);
  });
});

// Código de verificación para montos mayores a S/ 500.00: TC-09 y TC-10.
import { test, expect } from '@playwright/test';
import {
  ADANNA, CODIGO, CODIGO_MALO, DATOS_INVALIDOS, PIDE_CODIGO, Recibo, avanzar, comprobar, confirmado, correos, crearRecibo, estadoRecibo,
  ingresar, limiteUsado, pagar, qa, registros, reiniciar, saldo, verPago, verificar,
} from '../apoyo/cliente';

let token: string, recibo: Recibo, id: string, numero: string;

/** Inicia un pago que pide código y guarda su identificador. */
async function iniciar(monto: number) {
  recibo = await crearRecibo(monto);
  const r = await pagar(token, recibo);
  comprobar(r, 403, PIDE_CODIGO);
  id = r.json.pago.id;
  numero = r.json.pago.numeroOperacion;
}
async function revisar(estado: string, estadoDelRecibo: string, dinero: number) {
  expect((await verPago(token, id)).json.pago.estado).toBe(estado);
  expect(await estadoRecibo(recibo)).toBe(estadoDelRecibo);
  expect(await saldo(ADANNA)).toBe(dinero);
}

test.beforeEach(async () => { await reiniciar(); token = await ingresar(ADANNA); });

test.describe('TC-09: cuándo se pide el código y cuánto dura', () => {
  for (const [fila, monto, final] of [['F1', 499.99, 4498.51], ['F2', 500, 4498.5]] as const) {
    test(`TC-09 ${fila}: S/ ${monto.toFixed(2)} no pide código`, async () => {
      comprobar(await pagar(token, await crearRecibo(monto)), 201);
      expect(await saldo(ADANNA)).toBe(final);
      expect((await correos()).filter(c => c.codigo)).toHaveLength(0);
    });
  }

  test('TC-09 F3: S/ 500.01 pide código y se confirma con el correcto', async () => {
    await iniciar(500.01);
    await revisar('EN_PROCESO', 'EN_PROCESO', 4498.49);
    const conCodigo = (await qa('GET', 'correos')).correos.filter((c: any) => c.codigo);
    expect(conCodigo.map((c: any) => [c.para, c.codigo])).toEqual([[ADANNA, CODIGO]]);
    await avanzar(10);
    comprobar(await verificar(token, id, CODIGO), 201);
    await revisar('CONFIRMADO', 'PAGADO', 4498.49);
  });

  for (const [fila, segundos] of [['F4', 89], ['F5', 90]] as const) {
    test(`TC-09 ${fila}: el código vale a los ${segundos} segundos`, async () => {
      await iniciar(900);
      await avanzar(segundos);
      comprobar(await verificar(token, id, CODIGO), 201);
      await revisar('CONFIRMADO', 'PAGADO', 4098.5);
    });
  }

  test('TC-09 F6: el código vence a los 91 segundos', async () => {
    await iniciar(900);
    await avanzar(91);
    comprobar(await verificar(token, id, CODIGO), 403, 'Pago rechazado porque el código venció. No se te cobró.');
    await revisar('RECHAZADO', 'PENDIENTE', 5000);
    expect(await limiteUsado(ADANNA)).toBe(0);
  });

  test('TC-09 F7: un código de 5 dígitos no gasta intentos', async () => {
    await iniciar(900);
    await avanzar(10);
    comprobar(await verificar(token, id, '04512'), 400, DATOS_INVALIDOS);
    await revisar('EN_PROCESO', 'EN_PROCESO', 4098.5);
    // Si no gastó intentos, el primer código incorrecto deja 2.
    comprobar(await verificar(token, id, CODIGO_MALO), 403, 'Código incorrecto. Intentos restantes: 2.');
  });
});

test.describe('TC-10: códigos incorrectos', () => {
  const fallar = async (veces: number) => { for (let i = 0; i < veces; i++) comprobar(await verificar(token, id, CODIGO_MALO), 403); };
  const rechazados = async (veces: number) => {
    for (let i = 0; i < veces; i++) {
      await iniciar(900);
      await fallar(3);
      await revisar('RECHAZADO', 'PENDIENTE', 5000);
    }
  };

  for (const [fila, previos, quedan] of [['F1', 0, 2], ['F2', 1, 1]] as const) {
    test(`TC-10 ${fila}: con ${previos} error(es) previo(s), otro error deja ${quedan}`, async () => {
      await iniciar(900);
      await fallar(previos);
      comprobar(await verificar(token, id, CODIGO_MALO), 403, `Código incorrecto. Intentos restantes: ${quedan}.`);
      await revisar('EN_PROCESO', 'EN_PROCESO', 4098.5);
    });
  }

  test('TC-10 F3: con 2 errores previos el código correcto confirma el pago', async () => {
    await iniciar(900);
    await fallar(2);
    comprobar(await verificar(token, id, CODIGO), 201, confirmado(numero));
    await revisar('CONFIRMADO', 'PAGADO', 4098.5);
  });

  test('TC-10 F4 y F5: el tercer error rechaza el pago y ya no acepta códigos', async () => {
    await iniciar(900);
    await fallar(2);
    comprobar(await verificar(token, id, CODIGO_MALO), 403, 'Pago rechazado por 3 códigos incorrectos. No se te cobró.');
    await revisar('RECHAZADO', 'PENDIENTE', 5000);
    comprobar(await verificar(token, id, CODIGO), 422, 'Este pago ya no espera un código.');
    await revisar('RECHAZADO', 'PENDIENTE', 5000);
    const pagos = await registros('PAGO');
    expect(pagos.filter(x => x.resultado === 'RECHAZADO' && x.usuario === ADANNA && x.numeroOperacion === numero)).toHaveLength(1);
    expect(JSON.stringify([pagos, await registros('VERIFICACION')])).not.toMatch(new RegExp(`${CODIGO}|${CODIGO_MALO}`));
  });

  test('TC-10 F6: con 2 pagos rechazados hoy todavía se puede iniciar otro', async () => {
    await rechazados(2);
    comprobar(await pagar(token, await crearRecibo(500.01)), 403, PIDE_CODIGO);
  });

  test('TC-10 F7: con 3 pagos rechazados hoy no se puede iniciar uno con código', async () => {
    await rechazados(3);
    comprobar(await pagar(token, await crearRecibo(500.01)), 422, 'Llegaste al máximo de verificaciones fallidas de hoy. Intenta mañana.');
  });

  test('TC-10 F8: con 3 pagos rechazados hoy se puede pagar S/ 500.00', async () => {
    await rechazados(3);
    comprobar(await pagar(token, await crearRecibo(500)), 201);
    expect(await saldo(ADANNA)).toBe(4498.5);
  });
});

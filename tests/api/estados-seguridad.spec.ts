// Estados del pago, ingreso, sesión y permisos: TC-02, TC-03, TC-16, TC-17, TC-19, TC-20, TC-22 y TC-24.
import { test, expect } from '@playwright/test';
import {
  ADANNA, LUIS, SUPERVISOR, CLAVE, CONFIRMANDO, DATOS_INVALIDOS, MOTIVO, PIDE_CODIGO, RECIBO_OCUPADO, SIN_PERMISO,
  Recibo, Respuesta, anular, api, avanzar, comprobar, confirmado, correos, crearRecibo, estadoRecibo, ingresar,
  limiteUsado, llamadas, pagar, ponerHora, ponerSaldo, qa, registros, reiniciar, responde, saldo, usuario, verPago,
} from '../apoyo/cliente';

const FIN_SESION = 'Tu sesión terminó. Ingresa de nuevo.';
const HORA_LIMA = /^\d{4}-\d{2}-\d{2}T[\d:.]+-05:00$/;

test.describe('TC-02: bloqueo por intentos fallidos', () => {
  const ERRADOS = 'Correo o contraseña incorrectos.';
  const BLOQUEADA = 'Demasiados intentos. Espera 15 minutos y vuelve a intentarlo.';
  const intento = (correo: string, contrasena = 'Incorrecta-01') => api('POST', '/api/v1/sesiones', { correo, contrasena });
  const fallar = async (correo: string, veces: number) => { for (let i = 0; i < veces; i++) comprobar(await intento(correo), 401, ERRADOS); };
  const cuenta = async (correo: string) => (await qa('GET', 'estado')).intentosFallidos.find((x: any) => x.correo === correo);

  test.beforeEach(() => reiniciar());

  test('TC-02 F1: el cuarto fallo no bloquea la cuenta', async () => {
    await fallar(ADANNA, 3);
    comprobar(await intento(ADANNA), 401, ERRADOS);
    expect(await cuenta(ADANNA)).toMatchObject({ fallos: 4, bloqueadoHasta: null });
  });

  for (const [filas, correo] of [['F2 y F3', ADANNA], ['F4 y F5', 'nadie@example.com']]) {
    test(`TC-02 ${filas}: el quinto fallo bloquea y el sexto intento responde 423 (${correo})`, async () => {
      await fallar(correo, 4);
      comprobar(await intento(correo), 401, ERRADOS);
      expect((await cuenta(correo)).bloqueadoHasta).not.toBeNull();
      comprobar(await intento(correo), 423, BLOQUEADA);
    });
  }

  test('TC-02 F6: un ingreso correcto devuelve la cuenta de fallos a 0', async () => {
    await fallar(ADANNA, 4);
    comprobar(await intento(ADANNA, CLAVE), 200);
    expect(await cuenta(ADANNA)).toBeUndefined();
  });

  for (const [fila, segundos, http] of [['F7', 899, 423], ['F9', 901, 200]] as const) {
    test(`TC-02 ${fila}: ${segundos} segundos después del bloqueo responde ${http}`, async () => {
      await fallar(ADANNA, 5);
      await avanzar(segundos);
      comprobar(await intento(ADANNA, CLAVE), http, http === 423 ? BLOQUEADA : undefined);
    });
  }

  test('TC-02 F8: a los 15:00 se desbloquea aunque hubo un intento en el minuto 08:00', async () => {
    await fallar(ADANNA, 5);
    await avanzar(8 * 60);
    comprobar(await intento(ADANNA), 423, BLOQUEADA);
    await avanzar(7 * 60);
    comprobar(await intento(ADANNA, CLAVE), 200);
  });
});

test.describe('TC-03: vencimiento y cierre de sesión', () => {
  let token: string;
  const historial = () => api('GET', '/api/v1/pagos', undefined, { token });
  test.beforeEach(async () => { await reiniciar(); token = await ingresar(ADANNA); });

  test('TC-03 F1: a los 14:59 sin actividad la sesión sigue activa', async () => {
    await avanzar(899);
    comprobar(await historial(), 200);
  });
  for (const [fila, segundos] of [['F2', 900], ['F3', 901]] as const) {
    test(`TC-03 ${fila}: a los ${segundos} segundos sin actividad la sesión vence`, async () => {
      await avanzar(segundos);
      const r = await historial();
      comprobar(r, 401, FIN_SESION);
      expect(r.json).not.toHaveProperty('pagos');
    });
  }
  test('TC-03 F4: una sesión cerrada no se puede usar', async () => {
    comprobar(await api('DELETE', '/api/v1/sesiones/actual', undefined, { token }), 200);
    const r = await historial();
    comprobar(r, 401, FIN_SESION);
    expect(r.json).not.toHaveProperty('pagos');
  });
});

test.describe('TC-16: pagos sin permiso o alterados, enviados directo al servidor', () => {
  let adanna: string, supervisor: string, r900: Recibo, r480: Recibo;

  test.beforeEach(async () => {
    await reiniciar();
    r900 = await crearRecibo(900);
    r480 = await crearRecibo(480);
    adanna = await ingresar(ADANNA);
    supervisor = await ingresar(SUPERVISOR);
  });

  const conClave = (token: string, r: Recibo, clave?: string) =>
    api('POST', '/api/v1/pagos', { entidad: r.entidad, numeroRecibo: r.numero, monto: r.monto }, { token, clave });

  const filas: [string, () => Promise<Respuesta>, number, string?][] = [
    ['F1: sin sesión', () => pagar(undefined, r900), 401],
    ['F2: con rol Supervisor', () => pagar(supervisor, r900), 403, SIN_PERMISO],
    ['F3: con rol Supervisor y sin Idempotency-Key', () => conClave(supervisor, r900), 403, SIN_PERMISO],
    ['F5: recibo de S/ 480.00 enviado por S/ 1.00', () => pagar(adanna, { ...r480, monto: 1 }), 422, 'El monto del recibo cambió. Consulta la deuda otra vez.'],
    ['F6: sin Idempotency-Key', () => conClave(adanna, r480), 400, DATOS_INVALIDOS],
    ['F7: Idempotency-Key 12345', () => conClave(adanna, r480, '12345'), 400, DATOS_INVALIDOS],
    ['F8: Idempotency-Key UUID v1', () => conClave(adanna, r480, '6ba7b810-9dad-11d1-80b4-00c04fd430c8'), 400, DATOS_INVALIDOS],
    ['F9: recibo que no existe', () => pagar(adanna, { ...r480, numero: 'LUZ-9999' }), 404, 'No encontramos ese recibo.'],
  ];
  for (const [nombre, enviar, http, mensaje] of filas) {
    test(`TC-16 ${nombre} responde ${http}`, async () => {
      comprobar(await enviar(), http, mensaje);
      expect(await usuario(ADANNA)).toMatchObject({ saldo: 5000, pagos: 0 });
      expect((await usuario(SUPERVISOR)).pagos).toBe(0);
      expect([await estadoRecibo(r900), await estadoRecibo(r480)]).toEqual(['PENDIENTE', 'PENDIENTE']);
      expect(await llamadas('LUZ')).toBe(0);
    });
  }

  test('TC-16 F4: sin el código de verificación el pago no se confirma', async () => {
    const r = await pagar(adanna, r900);
    comprobar(r, 403, PIDE_CODIGO);
    expect((await verPago(adanna, r.json.pago.id)).json.pago.estado).toBe('EN_PROCESO');
    expect(await saldo(ADANNA)).toBe(4098.5);
    expect(await llamadas('LUZ')).toBe(0);
  });
});

test.describe('TC-17: estado del pago según la respuesta de la entidad', () => {
  interface Fila { fila: string; resp: string; demora: number; http: number; estado: string; saldo: number; recibo?: string; mensaje?: string; falla?: boolean }
  const filas: Fila[] = [
    { fila: 'F1: confirma a los 4.9 s', resp: 'CONFIRMA', demora: 4.9, http: 201, estado: 'CONFIRMADO', recibo: 'PAGADO', saldo: 298.5 },
    { fila: 'F2: confirma a los 5.0 s', resp: 'CONFIRMA', demora: 5, http: 201, estado: 'CONFIRMADO', recibo: 'PAGADO', saldo: 298.5 },
    { fila: 'F3: confirma a los 5.1 s', resp: 'CONFIRMA', demora: 5.1, http: 202, estado: 'PENDIENTE_CONFIRMACION', recibo: 'EN_PROCESO', saldo: 298.5, mensaje: CONFIRMANDO },
    { fila: 'F4: error 500 a los 2 s', resp: 'ERROR_500', demora: 2, http: 202, estado: 'PENDIENTE_CONFIRMACION', recibo: 'EN_PROCESO', saldo: 298.5, falla: true },
    { fila: 'F5: confirma otro monto a los 2 s', resp: 'CONFIRMA_MONTO_DISTINTO', demora: 2, http: 202, estado: 'PENDIENTE_CONFIRMACION', recibo: 'EN_PROCESO', saldo: 298.5, falla: true },
    { fila: 'F6: rechaza en 1 s', resp: 'RECHAZA', demora: 1, http: 422, estado: 'RECHAZADO', recibo: 'PENDIENTE', saldo: 500, mensaje: 'La entidad rechazó el pago. No se te cobró.' },
    // El caso no fija el estado del recibo en F7 (vacío V-07).
    { fila: 'F7: rechaza porque ya estaba pagado', resp: 'YA_PAGADO', demora: 1, http: 409, estado: 'RECHAZADO', saldo: 500, mensaje: RECIBO_OCUPADO },
  ];
  for (const f of filas) {
    test(`TC-17 ${f.fila} deja el pago ${f.estado}`, async () => {
      await reiniciar();
      const recibo = await crearRecibo(200);
      await ponerSaldo(ADANNA, 500);
      await responde('LUZ', 'pago', f.resp, f.demora);
      const token = await ingresar(ADANNA);
      const r = await pagar(token, recibo);
      const { id, numeroOperacion } = r.json.pago;
      comprobar(r, f.http, f.http === 201 ? confirmado(numeroOperacion) : f.mensaje);
      expect((await verPago(token, id)).json.pago.estado).toBe(f.estado);
      expect(await saldo(ADANNA)).toBe(f.saldo);
      if (f.recibo) expect(await estadoRecibo(recibo)).toBe(f.recibo);
      else expect(await estadoRecibo(recibo)).not.toBe('PAGADO');
      if (f.falla) {
        const fallas = (await registros('PAGO')).filter(x => x.numeroOperacion === numeroOperacion && /^Falla de la entidad/.test(x.detalle));
        expect(fallas).toHaveLength(1);
        expect(fallas[0].fechaHora).toMatch(HORA_LIMA);
      }
    });
  }
});

test.describe('TC-19: pago sin confirmar', () => {
  let recibo: Recibo, pago: any;
  const REVERTIDO = 'La entidad no confirmó tu pago. Te devolvimos S/ 201.50.';

  async function pendiente(resp = 'SIN_RESPUESTA', demora = 1) {
    await reiniciar();
    recibo = await crearRecibo(200);
    await ponerSaldo(ADANNA, 500);
    await responde('LUZ', 'pago', resp, demora);
    const token = await ingresar(ADANNA);
    const r = await pagar(token, recibo);
    comprobar(r, 202, CONFIRMANDO);
    pago = r.json.pago;
    expect(await saldo(ADANNA)).toBe(298.5);
    expect(await limiteUsado(ADANNA)).toBe(200);
    comprobar(await api('DELETE', '/api/v1/sesiones/actual', undefined, { token }), 200);
  }
  const informa = (respuesta: string) => qa('POST', 'entidades/LUZ/respuestas', { numeroOperacion: pago.numeroOperacion, respuesta });

  async function revisar(estado: 'CONFIRMADO' | 'REVERTIDO' | 'PENDIENTE_CONFIRMACION') {
    const r = await verPago(await ingresar(ADANNA), pago.id);
    const revertido = estado === 'REVERTIDO';
    comprobar(r, 200, revertido ? REVERTIDO : estado === 'CONFIRMADO' ? confirmado(pago.numeroOperacion) : CONFIRMANDO);
    expect(r.json.pago.estado).toBe(estado);
    expect(await estadoRecibo(recibo)).toBe({ CONFIRMADO: 'PAGADO', REVERTIDO: 'PENDIENTE', PENDIENTE_CONFIRMACION: 'EN_PROCESO' }[estado]);
    expect(await saldo(ADANNA)).toBe(revertido ? 500 : 298.5);
    expect(await limiteUsado(ADANNA)).toBe(revertido ? 0 : 200);
    const avisos = await correos();
    expect(avisos).toHaveLength(estado === 'PENDIENTE_CONFIRMACION' ? 0 : 1);
    for (const a of avisos) {
      expect(a.texto).toContain(pago.numeroOperacion);
      expect(a.texto).toContain(estado);
      expect(a.texto).not.toMatch(/saldo|S\/|Rosa|Muestra/i);
    }
  }
  const avisosEntidad = async () => (await qa('GET', 'avisos-entidad?entidad=LUZ')).avisos;

  test('TC-19 F1: la entidad confirma a los 03:00', async () => {
    await pendiente(); await avanzar(180); await informa('CONFIRMA'); await revisar('CONFIRMADO');
  });
  test('TC-19 F2: la entidad no recibió el pago, a los 06:00', async () => {
    await pendiente(); await avanzar(360); await informa('NO_RECIBIDO'); await revisar('REVERTIDO');
  });
  test('TC-19 F3: la entidad confirma a los 09:59', async () => {
    await pendiente(); await avanzar(599); await informa('CONFIRMA'); await revisar('CONFIRMADO');
  });
  test('TC-19 F4: a los 09:59 sin respuesta sigue pendiente', async () => {
    await pendiente(); await avanzar(599); await revisar('PENDIENTE_CONFIRMACION');
  });
  test('TC-19 F5: a los 10:00 sin respuesta se revierte', async () => {
    await pendiente(); await avanzar(600); await revisar('REVERTIDO');
  });
  test('TC-19 F6: la confirmación llega en el mismo instante que la reversión', async () => {
    await pendiente('CONFIRMA', 600); await avanzar(600); await revisar('REVERTIDO');
    expect(await avisosEntidad()).toHaveLength(1);
  });
  test('TC-19 F7: una confirmación a los 10:01 no cambia un pago revertido', async () => {
    await pendiente(); await avanzar(600); await avanzar(1); await informa('CONFIRMA'); await revisar('REVERTIDO');
    expect(await avisosEntidad()).toHaveLength(1);
    const { revisiones } = (await api('GET', '/api/v1/revisiones', undefined, { token: await ingresar(SUPERVISOR) })).json;
    expect(revisiones.map((x: any) => x.numeroOperacion)).toEqual([pago.numeroOperacion]);
  });

  test('TC-19 F8: un pago que cruza la medianoche libera el límite del día en que empezó', async () => {
    await reiniciar('2026-03-31T23:58:00');
    recibo = await crearRecibo(200);
    await ponerSaldo(ADANNA, 500);
    await responde('LUZ', 'pago', 'SIN_RESPUESTA', 1);
    const envio = pagar(await ingresar(ADANNA), recibo);
    // Mientras el servidor espera a la entidad, el reloj avanza los 5 segundos de esa espera.
    await expect.poll(() => llamadas('LUZ')).toBe(1);
    await ponerHora('2026-03-31T23:58:05');
    const r = await envio;
    comprobar(r, 202, CONFIRMANDO);
    pago = r.json.pago;
    await ponerHora('2026-04-01T00:08:04');
    expect(await saldo(ADANNA)).toBe(298.5);
    expect(await limiteUsado(ADANNA, '2026-03-31')).toBe(200);
    await ponerHora('2026-04-01T00:08:05');
    await revisar('REVERTIDO');
    expect(await limiteUsado(ADANNA, '2026-04-01')).toBe(0);
  });
});

test.describe('TC-20: un cliente no ve los pagos de otro', () => {
  let id: string;
  test.beforeEach(async () => {
    await reiniciar();
    await responde('LUZ', 'pago', 'CONFIRMA', 0);
    const r = await pagar(await ingresar(ADANNA), await crearRecibo(120));
    comprobar(r, 201);
    id = r.json.pago.id;
  });
  for (const [fila, ruta] of [['F8: el detalle', ''], ['F9: la constancia', '/constancia']]) {
    test(`TC-20 ${fila} del pago de otro cliente responde 404`, async () => {
      const r = await api('GET', `/api/v1/pagos/${id}${ruta}`, undefined, { token: await ingresar(LUIS) });
      expect(r).toEqual({ http: 404, json: { mensaje: 'No encontramos ese pago.' } });
    });
  }
  test('TC-20 F10: sin sesión responde 401', async () => {
    const r = await verPago(undefined, id);
    comprobar(r, 401);
    expect(Object.keys(r.json)).toEqual(['mensaje']);
  });
});

/** Pago de S/ 300.00 hecho a las 10:00; son las 15:00 y Adanna tiene S/ 100.00 (TC-22 y TC-24). */
async function pagoPorAnular(pendiente = false) {
  // Un pago pendiente se hace a las 15:00: a los 10 minutos se revertiría.
  await reiniciar(pendiente ? '2026-03-31T15:00:00' : '2026-03-31T10:00:00');
  const recibo = await crearRecibo(300);
  await responde('LUZ', 'pago', pendiente ? 'ERROR_500' : 'CONFIRMA', 0);
  const r = await pagar(await ingresar(ADANNA), recibo);
  comprobar(r, pendiente ? 202 : 201);
  await ponerHora('2026-03-31T15:00:00');
  await ponerSaldo(ADANNA, 100);
  return { recibo, id: r.json.pago.id as string };
}

async function revisarAnulacion(p: { recibo: Recibo; id: string }, estado: string) {
  const anulado = estado === 'ANULADO';
  expect((await verPago(await ingresar(SUPERVISOR), p.id)).json.pago.estado).toBe(estado);
  expect(await estadoRecibo(p.recibo)).toBe(anulado ? 'PENDIENTE' : estado === 'CONFIRMADO' ? 'PAGADO' : 'EN_PROCESO');
  expect(await saldo(ADANNA)).toBe(anulado ? 401.5 : 100);
  expect(await limiteUsado(ADANNA)).toBe(anulado ? 0 : 300);
  expect((await correos()).filter(c => c.texto.includes('ANULADO'))).toHaveLength(anulado ? 1 : 0);
}

const ANULADO_OK = 'Pago anulado. Se devolvieron S/ 301.50 al cliente.';

test.describe('TC-22: quién puede anular y con qué motivo', () => {
  const LARGO = 'El motivo debe tener entre 10 y 200 caracteres.';
  const filas: [string, string | null, string, number, string?][] = [
    ['F1: sin sesión', null, MOTIVO, 401],
    ['F2: el cliente que pagó', ADANNA, MOTIVO, 403, SIN_PERMISO],
    ['F3: otro cliente', LUIS, MOTIVO, 403, SIN_PERMISO],
    ['F4: motivo de 9 letras', SUPERVISOR, 'Duplicado', 400, LARGO],
    ['F5: motivo de 9 letras y un espacio', SUPERVISOR, 'Duplicado ', 400, LARGO],
    ['F6: motivo de 10 letras', SUPERVISOR, 'Cobrodoble', 200, ANULADO_OK],
    ['F7: motivo de 200 letras', SUPERVISOR, 'a'.repeat(200), 200, ANULADO_OK],
    ['F8: motivo de 201 letras', SUPERVISOR, 'a'.repeat(201), 400, LARGO],
  ];
  for (const [nombre, correo, motivo, http, mensaje] of filas) {
    test(`TC-22 ${nombre} responde ${http}`, async () => {
      const p = await pagoPorAnular();
      comprobar(await anular(correo ? await ingresar(correo) : undefined, p.id, motivo), http, mensaje);
      await revisarAnulacion(p, http === 200 ? 'ANULADO' : 'CONFIRMADO');
      const g = await registros('ANULACION');
      expect(g).toHaveLength(1);
      expect(g[0]).toMatchObject({ http, resultado: http === 200 ? 'ANULADO' : 'RECHAZADO' });
      expect(g[0].fechaHora).toMatch(HORA_LIMA);
      if (http === 200) expect(g[0]).toMatchObject({ usuario: SUPERVISOR, motivo });
    });
  }
  test('TC-22 F9: no se anula un pago PENDIENTE_CONFIRMACION', async () => {
    const p = await pagoPorAnular(true);
    comprobar(await anular(await ingresar(SUPERVISOR), p.id), 422, 'Solo se pueden anular pagos confirmados.');
    await revisarAnulacion(p, 'PENDIENTE_CONFIRMACION');
  });
});

test.describe('TC-24: la devolución depende de la respuesta de la entidad', () => {
  const SIN_RESPUESTA = 'La entidad no respondió. El pago sigue confirmado.';
  const filas: [string, string, number, number, string][] = [
    ['F1: acepta a los 4.9 s', 'ACEPTA', 4.9, 200, ANULADO_OK],
    ['F2: acepta a los 5.0 s', 'ACEPTA', 5, 200, ANULADO_OK],
    ['F3: acepta tarde, a los 5.1 s', 'ACEPTA', 5.1, 503, SIN_RESPUESTA],
    ['F4: no acepta', 'NO_ACEPTA', 1, 422, 'La entidad no aceptó la anulación. El pago sigue confirmado.'],
    ['F5: error 500', 'ERROR_500', 1, 503, SIN_RESPUESTA],
  ];
  for (const [nombre, resp, demora, http, mensaje] of filas) {
    test(`TC-24 ${nombre} responde ${http}`, async () => {
      const p = await pagoPorAnular();
      await responde('LUZ', 'anulacion', resp, demora);
      comprobar(await anular(await ingresar(SUPERVISOR), p.id), http, mensaje);
      const tarde = demora > 5;
      if (tarde) await avanzar(6); // Con el reloj detenido, la aceptación tardía llega al adelantarlo.
      await revisarAnulacion(p, http === 200 ? 'ANULADO' : 'CONFIRMADO');
      expect((await qa('GET', 'avisos-entidad?entidad=LUZ')).avisos).toHaveLength(tarde ? 1 : 0);
      expect((await qa('GET', 'revisiones')).revisiones).toHaveLength(tarde ? 1 : 0);
      const g = await registros('ANULACION');
      expect(g).toHaveLength(1);
      expect(g[0]).toMatchObject({ usuario: SUPERVISOR, motivo: MOTIVO, http });
      expect(g[0].fechaHora).toMatch(HORA_LIMA);
    });
  }
});

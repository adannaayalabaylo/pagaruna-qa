// Funciones comunes: llamadas a la API, herramientas de QA y datos de prueba.
import { expect } from '@playwright/test';
import { randomUUID } from 'crypto';
import { BASE } from './ambiente';

export const ADANNA = 'adanna.prueba@example.com';
export const LUIS = 'luis.prueba@example.com';
export const SUPERVISOR = 'supervisor.prueba@example.com';
export const SUPERVISOR2 = 'supervisor2.prueba@example.com';
export const CLAVE = process.env.PAGARUNA_CLAVE || '';
export const CODIGO = '004512';
export const CODIGO_MALO = '004513';
export const MOTIVO = 'Pago duplicado por error del cliente';

export const PIDE_CODIGO = 'Ingresa el código de 6 dígitos que enviamos a tu correo.';
export const RECIBO_OCUPADO = 'Este recibo ya fue pagado o está en proceso.';
export const CONFIRMANDO = 'Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos.';
export const DATOS_INVALIDOS = 'Datos inválidos. Revisa e inténtalo de nuevo.';
export const SIN_PERMISO = 'No tienes permiso para esta operación.';
export const confirmado = (numero: string) => `Pago confirmado. Número de operación: ${numero}.`;

export interface Respuesta { http: number; json: any }
export interface Recibo { entidad: string; cliente: string; numero: string; monto: number }
interface Opciones { token?: string; clave?: string; signal?: AbortSignal }

export async function api(metodo: string, ruta: string, cuerpo?: unknown, o: Opciones = {}): Promise<Respuesta> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (o.token) headers.Authorization = `Bearer ${o.token}`;
  if (o.clave) headers['Idempotency-Key'] = o.clave;
  const r = await fetch(BASE + ruta, { method: metodo, headers, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo), signal: o.signal });
  return { http: r.status, json: await r.json() };
}

/** Prepara o consulta datos con las rutas /qa. Si fallan, la prueba se detiene. */
export async function qa(metodo: string, ruta: string, cuerpo?: unknown): Promise<any> {
  const r = await api(metodo, `/qa/${ruta}`, cuerpo);
  if (r.http !== 200) throw new Error(`Preparación fallida: ${metodo} /qa/${ruta} respondió HTTP ${r.http}: ${r.json.mensaje}`);
  return r.json;
}

let siguiente = 0;

/** Datos iniciales, reloj detenido en la hora dada (de Lima) y código de verificación fijo. */
export async function reiniciar(fechaHora = '2026-03-31T10:00:00') {
  siguiente = 0;
  await qa('POST', 'reiniciar', { fechaHora, congelado: true });
  await qa('POST', 'codigo-verificacion', { codigo: CODIGO });
}

export const ponerHora = (fechaHora: string) => qa('POST', 'reloj', { fechaHora });
export const avanzar = (segundos: number) => qa('POST', 'reloj', { avanzar: { segundos } });
export const responde = (entidad: string, operacion: 'consulta' | 'pago' | 'anulacion', respuesta: string, demoraSegundos: number) =>
  qa('PUT', `entidades/${entidad}`, { [operacion]: { respuesta, demoraSegundos } });
export const ponerSaldo = (correo: string, saldo: number) => qa('PUT', `usuarios/${correo}`, { saldo });

/** Crea un recibo que es el único de su código de cliente (CP-03). */
export async function crearRecibo(monto: number, entidad = 'LUZ'): Promise<Recibo> {
  siguiente++;
  const r = { entidad, cliente: String(70000000 + siguiente), numero: `${entidad}-${9000 + siguiente}`, monto };
  await qa('PUT', 'recibos', { ...r, periodo: '2026-03', vencimiento: '2026-04-15', titularNombre: 'Rosa', titularApellido: 'Muestra' });
  return r;
}

export async function ingresar(correo: string): Promise<string> {
  const r = await api('POST', '/api/v1/sesiones', { correo, contrasena: CLAVE });
  expect(r.http, `Ingreso de ${correo}`).toBe(200);
  return r.json.token;
}

export const pagar = (token: string | undefined, r: Recibo, clave: string | undefined = randomUUID(), signal?: AbortSignal) =>
  api('POST', '/api/v1/pagos', { entidad: r.entidad, numeroRecibo: r.numero, monto: r.monto }, { token, clave, signal });
export const verificar = (token: string, id: string, codigo: string) => api('POST', `/api/v1/pagos/${id}/verificacion`, { codigo }, { token });
export const anular = (token: string | undefined, id: string, motivo = MOTIVO, signal?: AbortSignal) =>
  api('POST', `/api/v1/pagos/${id}/anulacion`, { motivo }, { token, signal });
export const verPago = (token: string | undefined, id: string) => api('GET', `/api/v1/pagos/${id}`, undefined, { token });

// Lo que quedó guardado, leído con las herramientas de QA y no con la respuesta que se está probando.
export const estadoRecibo = async (r: Recibo): Promise<string> => (await qa('GET', `recibos?numero=${r.numero}`)).recibos[0].estado;
export const usuario = async (correo: string) => (await qa('GET', 'estado')).usuarios.find((u: any) => u.correo === correo);
export const saldo = async (correo: string): Promise<number> => (await usuario(correo)).saldo;
export const limiteUsado = async (correo: string, dia = '2026-03-31'): Promise<number> => (await usuario(correo)).limiteUsadoPorDia[dia] ?? 0;
export const llamadas = async (entidad: string, operacion = 'pago'): Promise<number> =>
  (await qa('GET', 'estado')).entidades.find((e: any) => e.codigo === entidad)[operacion].llamadas;
export const registros = async (operacion: string): Promise<any[]> => (await qa('GET', `registros?operacion=${operacion}`)).registros;
export const correos = async (para = ADANNA): Promise<any[]> => (await qa('GET', `correos?para=${para}`)).correos;

export function comprobar(r: Respuesta, http: number, mensaje?: string) {
  expect(r.http, `Código HTTP (mensaje recibido: ${r.json.mensaje})`).toBe(http);
  if (mensaje !== undefined) expect(r.json.mensaje).toBe(mensaje);
}

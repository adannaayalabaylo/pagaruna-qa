// Funciones comunes: herramientas de QA, ingreso, capturas, comprobaciones y lectura de PDF.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { randomUUID } = require('crypto');

const ADANNA = 'adanna.prueba@example.com';
const SUPERVISOR = 'supervisor.prueba@example.com';
const CLAVE = process.env.PAGARUNA_CLAVE;
const BASE = (process.env.PAGARUNA_URL || 'http://localhost:8080').replace('localhost', '127.0.0.1');
const SALIDA = process.env.PAGARUNA_SALIDA || path.join(__dirname, 'salida');

if (!CLAVE) throw new Error('Falta la variable PAGARUNA_CLAVE. Ver LEEME.md.');

function carpeta(caso) {
  const d = path.join(SALIDA, caso, 'playwright');
  fs.mkdirSync(d, { recursive: true });
  return d;
}

// Compara y deja el esperado y el obtenido en el resultado de la prueba.
async function comprueba(que, obtenido, esperado) {
  await test.step(`${que} | esperado: ${esperado} | obtenido: ${obtenido}`, async () => {
    expect(obtenido, que).toBe(esperado);
  });
}

async function nota(texto) {
  await test.step(`NOTA: ${texto}`, async () => {});
}

async function api(metodo, ruta, cuerpo, token, clave) {
  const cabeceras = { 'Content-Type': 'application/json' };
  if (token) cabeceras.Authorization = `Bearer ${token}`;
  if (clave) cabeceras['Idempotency-Key'] = clave;
  const r = await fetch(BASE + ruta, { method: metodo, headers: cabeceras, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) });
  const texto = await r.text();
  let json = null;
  try { json = JSON.parse(texto); } catch (e) { /* no es JSON */ }
  return { http: r.status, json };
}

async function qa(metodo, ruta, cuerpo) {
  const r = await api(metodo, ruta, cuerpo);
  if (r.http >= 300) throw new Error(`Preparación fallida: ${metodo} ${ruta} respondió HTTP ${r.http}`);
  return r.json;
}

async function sesion(correo) {
  const r = await api('POST', '/api/v1/sesiones', { correo, contrasena: CLAVE });
  if (r.http !== 200) throw new Error(`No se pudo ingresar con ${correo}: HTTP ${r.http}`);
  return r.json.token;
}

const reloj = (fechaHora, congelado) => qa('POST', '/qa/reloj', { fechaHora, congelado });
const entidad = (codigo, operacion, respuesta, demoraSegundos) => qa('PUT', `/qa/entidades/${codigo}`, { [operacion]: { respuesta, demoraSegundos } });
const pagar = (token, numeroRecibo, monto) => api('POST', '/api/v1/pagos', { entidad: numeroRecibo.slice(0, 3), numeroRecibo, monto }, token, randomUUID());
const recibo = async numero => (await qa('GET', `/qa/recibos?numero=${numero}`)).recibos[0];
const usuario = async correo => (await qa('GET', '/qa/estado')).usuarios.find(u => u.correo === correo);

async function ingresar(page, correo) {
  await page.goto('/');
  await page.getByLabel('Correo').fill(correo);
  // Se escribe con el teclado para que la clave no aparezca en los mensajes de error de Playwright.
  await page.getByLabel('Contraseña').click();
  await page.keyboard.insertText(CLAVE);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible();
}

async function captura(page, caso, nombre) {
  await page.screenshot({ path: path.join(carpeta(caso), nombre), fullPage: true });
  await test.step(`ARCHIVO: ${nombre}`, async () => {});
}

// Texto de un PDF: descomprime sus bloques y lee lo que se dibuja en la página.
function textoPdf(datos) {
  const s = datos.toString('latin1');
  const partes = [];
  const bloques = /<<(?:[^>]|>(?!>))*>>\s*stream\r?\n([\s\S]*?)endstream/g;
  let m;
  while ((m = bloques.exec(s))) {
    let c = m[1];
    if (m[0].slice(0, m[0].indexOf('stream')).includes('FlateDecode')) c = zlib.inflateSync(Buffer.from(c, 'latin1')).toString('latin1');
    const textos = /\(((?:\\[\s\S]|[^\\()])*)\)\s*Tj/g;
    let t;
    while ((t = textos.exec(c))) partes.push(t[1].replace(/\\([0-7]{3})/g, (x, o) => String.fromCharCode(parseInt(o, 8))).replace(/\\([\s\S])/g, '$1'));
  }
  return partes;
}

module.exports = { test, expect, ADANNA, SUPERVISOR, carpeta, comprueba, nota, api, qa, sesion, reloj, entidad, pagar, recibo, usuario, ingresar, captura, textoPdf };

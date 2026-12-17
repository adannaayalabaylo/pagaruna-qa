'use strict';

const RESPUESTAS = {
  consulta: ['NORMAL', 'ERROR_500', 'SIN_RESPUESTA'],
  pago: ['CONFIRMA', 'RECHAZA', 'YA_PAGADO', 'MONTO_CAMBIO', 'ERROR_500', 'CONEXION_CORTADA',
    'CONFIRMA_MONTO_DISTINTO', 'CONFIRMA_OTRO_RECIBO', 'SIN_RESPUESTA'],
  anulacion: ['ACEPTA', 'NO_ACEPTA', 'ERROR_500', 'SIN_RESPUESTA']
};
const aviso = cajaAviso();

async function qa(metodo, ruta, cuerpo) {
  const r = await fetch('/qa/' + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: metodo === 'GET' ? undefined : JSON.stringify(cuerpo || {})
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.mensaje);
  return d;
}

function boton(texto, accion, clase) {
  return h('button', {
    type: 'button', class: clase,
    onclick: async () => {
      try {
        const d = await accion();
        if (d) aviso.mostrar(d.mensaje || 'Listo.', 'ok');
        await refrescar();
      } catch (e) { aviso.mostrar(e.message, 'mal'); }
    }
  }, texto);
}

// ------------------------------------------------------------------ Reloj y datos

const hora = h('strong', { id: 'hora' });
const cantidad = h('input', { id: 'cantidad', type: 'number', min: 0, value: 1 });
const unidad = h('select', { id: 'unidad' }, ['segundos', 'minutos', 'horas', 'dias'].map(u =>
  h('option', { value: u }, u === 'dias' ? 'días' : u)));
unidad.value = 'minutos';
const exacta = h('input', { id: 'exacta', type: 'datetime-local', step: 1 });

const reloj = h('section', { class: 'tarjeta' },
  h('h2', {}, 'Reloj (hora de Lima)'), h('p', {}, hora),
  h('div', { class: 'fila' }, campo('Cantidad', cantidad), campo('Unidad', unidad),
    h('div', { class: 'campo' }, boton('Adelantar', () =>
      qa('POST', 'reloj', { avanzar: { [unidad.value]: Number(cantidad.value) } })))),
  h('div', { class: 'fila' }, campo('Fecha y hora exacta', exacta),
    h('div', { class: 'campo' }, boton('Fijar', () => qa('POST', 'reloj', { fechaHora: exacta.value }), 'segundo'))),
  h('div', { class: 'botones' },
    boton('Congelar', () => qa('POST', 'reloj', { congelado: true }), 'segundo'),
    boton('Dejar correr', () => qa('POST', 'reloj', { congelado: false }), 'segundo'),
    boton('Volver a la hora real', () => qa('POST', 'reloj', { restablecer: true }), 'segundo')));

const datos = h('section', { class: 'tarjeta' },
  h('h2', {}, 'Datos'),
  h('p', { class: 'suave' }, 'Reiniciar todo borra pagos, registros y correos, cierra las sesiones y vuelve a la hora real.'),
  h('div', { class: 'botones' },
    boton('Reiniciar todo', () => qa('POST', 'reiniciar')),
    boton('Reiniciar solo contadores', () => qa('POST', 'reiniciar-contadores'), 'segundo')));

// ------------------------------------------------------------------ Entidades

const entidades = h('section', { class: 'tarjeta' });
const correos = h('section', { class: 'tarjeta' });

function pintarEntidades(lista) {
  entidades.replaceChildren(h('h2', {}, 'Respuesta de las entidades simuladas'),
    h('p', { class: 'suave' }, 'La espera máxima es de 5 segundos. Con más demora, la respuesta llega tarde.'),
    h('table', {},
      h('thead', {}, h('tr', {}, ['Entidad', 'Operación', 'Respuesta', 'Demora (s)', 'Llamadas', ''].map(t => h('th', {}, t)))),
      h('tbody', {}, lista.flatMap(e => Object.keys(RESPUESTAS).map(op => {
        const nombre = e.nombre + ', ' + op;
        const respuesta = h('select', { 'aria-label': 'Respuesta: ' + nombre }, RESPUESTAS[op].map(x => h('option', { value: x }, x)));
        respuesta.value = e[op].respuesta;
        const demora = h('input', { type: 'number', min: 0, step: 0.1, value: e[op].demoraSegundos, 'aria-label': 'Demora: ' + nombre });
        const c = (t, v) => h('td', { 'data-titulo': t }, v);
        return h('tr', {}, c('Entidad', e.nombre), c('Operación', op), c('Respuesta', respuesta),
          c('Demora (s)', demora), c('Llamadas', String(e[op].llamadas)),
          c('', boton('Aplicar', () => qa('PUT', 'entidades/' + e.codigo, {
            [op]: { respuesta: respuesta.value, demoraSegundos: Number(demora.value) }
          }), 'segundo')));
      })))));
}

function pintarCorreos(lista) {
  correos.replaceChildren(h('h2', {}, 'Buzón simulado (últimos 10)'),
    ...(lista.length ? [] : [h('p', { class: 'suave' }, 'No hay correos.')]),
    ...lista.slice(-10).reverse().map(m => h('div', { class: 'recibo' }, h('div', { class: 'datos' },
      h('strong', {}, m.asunto), h('div', { class: 'suave' }, m.para + ' · ' + fechaHora(m.fechaHora)),
      h('div', {}, m.texto)))));
}

async function refrescar() {
  const [e, c] = await Promise.all([qa('GET', 'estado'), qa('GET', 'correos')]);
  pintarReloj(e.reloj);
  pintarEntidades(e.entidades);
  pintarCorreos(c.correos);
}

function pintarReloj(r) {
  hora.textContent = fechaHora(r.fechaHora) + (r.congelado ? ' (congelado)' : '');
}

document.getElementById('vista').append(h('h1', {}, 'Herramientas de prueba'), aviso, reloj, datos, correos, entidades);
refrescar().catch(e => aviso.mostrar(e.message, 'mal'));
setInterval(async () => {
  try {
    const [r, c] = await Promise.all([qa('GET', 'reloj'), qa('GET', 'correos')]);
    pintarReloj(r);
    pintarCorreos(c.correos);
  } catch (e) { hora.textContent = 'Sin conexión con el servidor'; }
}, 2000);

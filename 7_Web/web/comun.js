'use strict';

/** Crea un elemento. Los textos siempre se agregan como texto, nunca como HTML. */
function h(etiqueta, atributos, ...hijos) {
  const e = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(atributos || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...hijos.flat().filter(x => x !== null && x !== undefined && x !== false));
  return e;
}

function campo(titulo, control) {
  return h('div', { class: 'campo' }, h('label', { for: control.id }, titulo), control);
}

/** Espacio para mensajes. Los lectores de pantalla lo anuncian al cambiar. */
function cajaAviso() {
  const caja = h('p', { class: 'aviso', role: 'status' });
  caja.mostrar = (texto, tipo) => {
    caja.className = 'aviso ' + (tipo || '');
    caja.textContent = texto || '';
  };
  return caja;
}

const soles = n => 'S/ ' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "2026-03-31T20:30:00.000-05:00" pasa a "31/03/2026 20:30:00". Ya viene en hora de Lima. */
const fechaHora = t => t ? fecha(t) + ' ' + t.slice(11, 19) : '-';
const fecha = t => t.slice(0, 10).split('-').reverse().join('/');

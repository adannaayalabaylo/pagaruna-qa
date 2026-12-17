'use strict';

const vista = document.getElementById('vista');
const menu = document.getElementById('menu');

const ESTADOS = {
  EN_PROCESO: ['En proceso', 'espera'],
  CONFIRMADO: ['Confirmado', 'ok'],
  RECHAZADO: ['Rechazado', 'mal'],
  PENDIENTE_CONFIRMACION: ['Pendiente de confirmación', 'espera'],
  REVERTIDO: ['Revertido', 'mal'],
  ANULADO: ['Anulado', 'mal']
};

let entidades = null;       // lista de entidades, se pide una vez por sesión
let consulta = null;        // última consulta de deuda mostrada
let porPagar = null;        // recibo elegido y clave del intento de pago
let numeroConsulta = 0;     // descarta respuestas de consultas anteriores
let turno = 0;              // descarta respuestas de pantallas que ya se cerraron
let temporizador = null;
let ultimaPeticion = 0;

// ------------------------------------------------------------------ Sesión y API

const sesion = {
  get token() { return sessionStorage.getItem('token'); },
  get rol() { return sessionStorage.getItem('rol'); },
  abrir(d) { sessionStorage.setItem('token', d.token); sessionStorage.setItem('rol', d.rol); },
  cerrar() { sessionStorage.clear(); entidades = consulta = porPagar = null; }
};

class FallaRed extends Error {}

async function api(metodo, ruta, { cuerpo, cabeceras, automatica } = {}) {
  if (!automatica) ultimaPeticion = Date.now();
  const opciones = { method: metodo, headers: { ...cabeceras } };
  if (sesion.token) opciones.headers.Authorization = 'Bearer ' + sesion.token;
  if (automatica) opciones.headers['X-Actualizacion-Automatica'] = 'true';
  if (cuerpo) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(cuerpo);
  }
  let r, datos;
  try {
    r = await fetch('/api/v1/' + ruta, opciones);
    datos = r.headers.get('Content-Type').startsWith('application/pdf') ? await r.blob() : await r.json();
  } catch (e) {
    throw new FallaRed('No pudimos conectarnos. Revisa tu internet e inténtalo de nuevo.');
  }
  if (r.status === 401 && ruta !== 'sesiones' && !automatica) {
    sesion.cerrar();
    mostrarIngreso(datos.mensaje);
  }
  return { http: r.status, datos, cabeceras: r.headers };
}

// Los clics que no llegan al servidor también cuentan como actividad del cliente
document.addEventListener('click', () => {
  const momento = Date.now();
  setTimeout(() => {
    if (sesion.token && ultimaPeticion < momento) api('GET', 'cuenta').catch(() => {});
  }, 400);
}, true);

// ------------------------------------------------------------------ Navegación

function ir(ruta) {
  if (location.hash === '#' + ruta) mostrar();
  else location.hash = ruta;
}

function pintar(...contenido) {
  vista.replaceChildren(...contenido);
  vista.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function mostrar() {
  turno++;
  clearTimeout(temporizador);
  if (!sesion.token) return mostrarIngreso();
  const [ruta, id] = location.hash.slice(1).split('/');
  if (sesion.rol === 'SUPERVISOR') {
    pintarMenu([['anulaciones', 'Anulaciones'], ['revisiones', 'Por revisar']], ruta || 'anulaciones');
    return ruta === 'revisiones' ? mostrarRevisiones() : mostrarAnulaciones();
  }
  pintarMenu([['recibos', 'Pagar recibos'], ['historial', 'Historial']], ruta || 'recibos');
  if (ruta === 'historial') return mostrarHistorial();
  if (ruta === 'pago' && id) return mostrarPago(id);
  if (ruta === 'confirmar' && porPagar) return mostrarConfirmar();
  return mostrarRecibos();
}

function pintarMenu(opciones, actual) {
  menu.replaceChildren(
    ...opciones.map(([ruta, texto]) => h('button', {
      type: 'button', 'aria-current': ruta === actual ? 'page' : null, onclick: () => ir(ruta)
    }, texto)),
    h('button', { type: 'button', onclick: salir }, 'Cerrar sesión'));
}

async function salir() {
  try {
    const r = await api('DELETE', 'sesiones/actual');
    if (r.http !== 200) return;
  } catch (e) {
    vista.prepend(h('p', { class: 'aviso mal', role: 'alert' }, 'No pudimos cerrar tu sesión. ' + e.message));
    return;
  }
  sesion.cerrar();
  mostrarIngreso('Cerraste tu sesión.', 'ok');
}

window.addEventListener('hashchange', mostrar);

// ------------------------------------------------------------------ HU-01 Ingreso

function mostrarIngreso(mensaje, tipo) {
  turno++;
  clearTimeout(temporizador);
  history.replaceState(null, '', location.pathname);
  menu.replaceChildren();
  const aviso = cajaAviso();
  aviso.mostrar(mensaje, tipo || 'espera');
  const correo = h('input', { id: 'correo', type: 'text', inputmode: 'email', autocomplete: 'username', autocapitalize: 'none' });
  const clave = h('input', { id: 'contrasena', type: 'password', autocomplete: 'current-password' });
  const boton = h('button', { type: 'submit' }, 'Ingresar');
  pintar(h('form', {
    class: 'tarjeta angosta', novalidate: true,
    onsubmit: async ev => {
      ev.preventDefault();
      boton.disabled = true;
      try {
        const r = await api('POST', 'sesiones', { cuerpo: { correo: correo.value, contrasena: clave.value } });
        if (r.http === 200) {
          sesion.abrir(r.datos);
          return mostrar();
        }
        aviso.mostrar(r.datos.mensaje, 'mal');
      } catch (e) { aviso.mostrar(e.message, 'mal'); }
      boton.disabled = false;
    }
  }, h('h1', {}, 'Ingresa a tu cuenta'), aviso, campo('Correo', correo), campo('Contraseña', clave), boton));
  correo.focus();
}

// ------------------------------------------------------------------ HU-02 Consulta

async function cargarEntidades() {
  if (!entidades) entidades = (await api('GET', 'entidades')).datos.entidades;
  return entidades;
}

/** Ejecuta la carga de una pantalla y muestra la falla si no hay conexión. */
async function cargar(funcion) {
  const mio = turno;
  try {
    return await funcion(() => mio === turno && sesion.token);
  } catch (e) {
    if (mio !== turno) return;
    if (!(e instanceof FallaRed)) throw e;
    pintar(h('p', { class: 'aviso mal', role: 'alert' }, e.message),
      h('button', { type: 'button', onclick: mostrar }, 'Reintentar'));
  }
}

function mostrarRecibos() {
  return cargar(async vigente => {
    const [lista, cuenta] = await Promise.all([cargarEntidades(), api('GET', 'cuenta')]);
    if (!vigente()) return;
    const c = cuenta.datos;
    const aviso = cajaAviso();
    const resultado = h('section', { 'aria-live': 'polite' });
    const entidad = h('select', { id: 'entidad' }, lista.map(e => h('option', { value: e.codigo }, e.nombre)));
    const codigo = h('input', { id: 'codigo', type: 'text', inputmode: 'numeric', autocomplete: 'off' });
    const ayuda = h('p', { class: 'suave' });
    const ayudar = () => {
      ayuda.textContent = 'El código tiene ' + lista.find(e => e.codigo === entidad.value).digitos + ' dígitos.';
    };
    entidad.addEventListener('change', ayudar);
    if (consulta) {
      entidad.value = consulta.entidad;
      codigo.value = consulta.cliente;
      resultado.append(pintarDeuda(consulta));
    }
    ayudar();

    const consultar = async ev => {
      ev.preventDefault();
      const n = ++numeroConsulta;
      consulta = null;
      resultado.replaceChildren();
      aviso.mostrar('Consultando...');
      let r;
      try {
        r = await api('GET', 'entidades/' + entidad.value + '/deudas?cliente=' + encodeURIComponent(codigo.value));
      } catch (e) { r = { datos: { mensaje: e.message } }; }
      // Si el cliente ya hizo otra consulta, esta respuesta no se muestra
      if (n !== numeroConsulta) return;
      if (r.http === 200) {
        consulta = r.datos;
        aviso.mostrar('');
        resultado.replaceChildren(pintarDeuda(consulta));
      } else aviso.mostrar(r.datos.mensaje, 'mal');
    };

    pintar(
      h('h1', {}, 'Paga tus recibos'),
      h('section', { class: 'tarjeta resumen', 'aria-label': 'Tu cuenta' },
        h('div', {}, h('span', {}, 'Tu saldo'), h('strong', {}, soles(c.saldo))),
        h('div', {}, h('span', {}, 'Hoy puedes pagar hasta'), h('strong', {}, soles(c.limiteDisponible))),
        h('div', {}, h('span', {}, 'Comisión por recibo'), h('strong', {}, soles(c.comision)))),
      h('form', { class: 'tarjeta', novalidate: true, onsubmit: consultar },
        h('div', { class: 'fila' }, campo('Entidad', entidad), campo('Código de cliente', codigo)),
        ayuda, h('button', { type: 'submit' }, 'Consultar recibos')),
      aviso, resultado);
  });
}

function pintarDeuda(d) {
  if (d.mensaje) return h('p', { class: 'aviso' }, d.mensaje);
  return h('div', { class: 'tarjeta' },
    h('h2', {}, 'Recibos de ' + d.titular),
    d.avisos.map(t => h('p', { class: 'aviso espera' }, t)),
    d.recibos.length > 1 ? h('p', { class: 'suave' }, 'Paga primero el más antiguo.') : null,
    d.recibos.map(r => h('div', { class: 'recibo' },
      h('div', { class: 'datos' },
        h('strong', {}, r.numero),
        h('div', { class: 'suave' }, 'Periodo ' + r.periodo + ' · Vence ' + fecha(r.vencimiento))),
      h('span', { class: 'monto' }, soles(r.monto)),
      r.pagable
        ? h('button', { type: 'button', 'aria-label': 'Pagar ' + r.numero, onclick: () => elegir(d, r) }, 'Pagar')
        : h('span', { class: 'estado' }, r.mensaje))));
}

function elegir(d, r) {
  porPagar = { entidad: d.entidad, recibo: r, clave: crypto.randomUUID() };
  ir('confirmar');
}

// ------------------------------------------------------------------ HU-03 Pago

function mostrarConfirmar() {
  const p = porPagar;
  return cargar(async vigente => {
    const [lista, cuenta] = await Promise.all([cargarEntidades(), api('GET', 'cuenta')]);
    if (!vigente()) return;
    const c = cuenta.datos;
    const total = (Math.round(p.recibo.monto * 100) + Math.round(c.comision * 100)) / 100;
    const final = (Math.round(c.saldo * 100) - Math.round(total * 100)) / 100;
    const aviso = cajaAviso();
    const boton = h('button', { type: 'button' }, 'Pagar ' + soles(total));
    const volver = h('button', { type: 'button', class: 'segundo', onclick: () => ir('recibos') }, 'Volver');
    boton.addEventListener('click', async () => {
      boton.disabled = volver.disabled = true;
      aviso.mostrar('Enviando tu pago a la entidad. Espera unos segundos.');
      let r;
      try {
        r = await api('POST', 'pagos', {
          cabeceras: { 'Idempotency-Key': p.clave },
          cuerpo: { entidad: p.entidad, numeroRecibo: p.recibo.numero, monto: p.recibo.monto }
        });
      } catch (e) {
        // Se conserva la misma clave: reintentar no genera otro cobro
        aviso.mostrar('No recibimos la respuesta. Pulsa otra vez: no se te cobrará dos veces.', 'espera');
        boton.textContent = 'Reintentar';
        boton.disabled = volver.disabled = false;
        return;
      }
      if (r.http === 401) return;
      if (r.datos.pago) {
        consulta = porPagar = null;
        if (vigente()) ir('pago/' + r.datos.pago.id);
        return;
      }
      aviso.mostrar(r.datos.mensaje, 'mal');
      boton.disabled = volver.disabled = false;
    });
    pintar(h('section', { class: 'tarjeta angosta' },
      h('h1', {}, 'Confirma tu pago'),
      h('dl', {},
        dato('Entidad', lista.find(e => e.codigo === p.entidad).nombre),
        dato('Recibo', p.recibo.numero + ' (' + p.recibo.periodo + ')'),
        dato('Monto', soles(p.recibo.monto)),
        dato('Comisión', soles(c.comision)),
        dato('Total', soles(total), 'total'),
        dato('Saldo actual', soles(c.saldo)),
        final >= 0 ? dato('Saldo final', soles(final)) : null),
      final < 0 ? h('p', { class: 'aviso espera' }, 'Tu saldo no alcanza para este pago.') : null,
      aviso, h('div', { class: 'botones' }, boton, volver)));
  });
}

function dato(titulo, valor, clase) {
  return h('div', { class: clase }, h('dt', {}, titulo), h('dd', {}, valor));
}

function etiqueta(estado) {
  const [texto, tipo] = ESTADOS[estado];
  return h('span', { class: 'estado ' + tipo }, texto);
}

// ------------------------------------------------------------------ HU-04 Estado del pago

function mostrarPago(id) {
  return cargar(async vigente => {
    const r = await api('GET', 'pagos/' + encodeURIComponent(id));
    if (!vigente()) return;
    if (r.http !== 200) {
      return pintar(h('p', { class: 'aviso mal' }, r.datos.mensaje),
        h('button', { type: 'button', onclick: () => ir('historial') }, 'Ver historial'));
    }
    pintarPago(r.datos, vigente);
  });
}

function pintarPago(d, vigente) {
  const p = d.pago;
  const aviso = cajaAviso();
  if (!p.esperaCodigo) aviso.mostrar(d.mensaje, ESTADOS[p.estado][1]);
  const nuevo = datos => { if (vigente()) pintarPago(datos, vigente); };
  pintar(h('section', { class: 'tarjeta angosta' },
    h('h1', {}, p.esperaCodigo ? 'Verifica tu pago' : 'Estado de tu pago'),
    aviso,
    p.esperaCodigo ? formularioCodigo(d, nuevo) : null,
    h('dl', {},
      dato('Estado', etiqueta(p.estado)),
      dato('Número de operación', p.numeroOperacion),
      dato('Entidad', p.entidadNombre),
      dato('Recibo', p.numeroRecibo + ' (' + p.periodo + ')'),
      dato('Monto', soles(p.monto)),
      dato('Comisión', soles(p.comision)),
      dato('Total', soles(p.total), 'total'),
      dato('Inicio', fechaHora(p.fechaInicio)),
      p.fechaConfirmacion ? dato('Confirmación', fechaHora(p.fechaConfirmacion)) : null,
      p.fechaAnulacion ? dato('Anulación', fechaHora(p.fechaAnulacion)) : null),
    h('div', { class: 'botones' },
      p.tieneConstancia ? botonConstancia(p, aviso) : null,
      h('button', { type: 'button', class: 'segundo', onclick: () => ir('historial') }, 'Ver historial'),
      h('button', { type: 'button', class: 'segundo', onclick: () => ir('recibos') }, 'Pagar otro recibo'))));
  if (p.estado === 'EN_PROCESO' || p.estado === 'PENDIENTE_CONFIRMACION') {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => actualizar(p, vigente), 3000);
  }
}

/** Actualización automática: no cuenta como actividad y solo repinta si el pago cambió. */
async function actualizar(p, vigente) {
  let r = null;
  try {
    r = await api('GET', 'pagos/' + p.id, { automatica: true });
  } catch (e) { /* sin conexión: se intenta otra vez */ }
  if (!vigente()) return;
  if (r && r.http === 401) return;
  if (r && r.http === 200 && (r.datos.pago.estado !== p.estado || r.datos.pago.esperaCodigo !== p.esperaCodigo)) {
    return pintarPago(r.datos, vigente);
  }
  clearTimeout(temporizador);
  temporizador = setTimeout(() => actualizar(p, vigente), 3000);
}

function formularioCodigo(d, nuevo) {
  const aviso = cajaAviso();
  aviso.mostrar(d.mensaje, 'espera');
  const codigo = h('input', { id: 'verificacion', class: 'codigo', type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 6 });
  const boton = h('button', { type: 'submit' }, 'Verificar y pagar');
  return h('form', {
    novalidate: true,
    onsubmit: async ev => {
      ev.preventDefault();
      boton.disabled = true;
      try {
        const r = await api('POST', 'pagos/' + d.pago.id + '/verificacion', { cuerpo: { codigo: codigo.value } });
        if (r.http === 401) return;
        if (r.datos.pago && !r.datos.pago.esperaCodigo) return nuevo(r.datos);
        aviso.mostrar(r.datos.mensaje, 'mal');
        codigo.value = '';
        codigo.focus();
      } catch (e) { aviso.mostrar(e.message, 'mal'); }
      boton.disabled = false;
    }
  }, aviso, campo('Código de 6 dígitos', codigo),
    h('p', { class: 'suave' }, 'Vale por 90 segundos y tienes 3 intentos.'),
    h('div', { class: 'campo' }, boton));
}

// ------------------------------------------------------------------ HU-05 Historial

const filtros = { entidad: '', desde: '', hasta: '' };

function mostrarHistorial() {
  return cargar(async vigente => {
    const lista = await cargarEntidades();
    if (!vigente()) return;
    const aviso = cajaAviso();
    const resultado = h('div', { class: 'tarjeta', hidden: true });
    const entidad = h('select', { id: 'f-entidad' }, h('option', { value: '' }, 'Todas'),
      lista.map(e => h('option', { value: e.codigo }, e.nombre)));
    const desde = h('input', { id: 'f-desde', type: 'date' });
    const hasta = h('input', { id: 'f-hasta', type: 'date' });
    entidad.value = filtros.entidad; desde.value = filtros.desde; hasta.value = filtros.hasta;

    let orden = 0;
    const buscar = async pagina => {
      const n = ++orden;
      let r;
      try {
        r = await api('GET', 'pagos?' + new URLSearchParams({ ...filtros, pagina }));
      } catch (e) { r = { datos: { mensaje: e.message } }; }
      if (!vigente() || n !== orden) return;
      const vacio = r.http === 200 && r.datos.totalPagos === 0;
      aviso.mostrar(r.datos.mensaje, r.http === 200 ? '' : 'mal');
      resultado.hidden = r.http !== 200 || vacio;
      if (!resultado.hidden) resultado.replaceChildren(...tablaPagos(r.datos, aviso, buscar));
    };
    const aplicar = () => {
      Object.assign(filtros, { entidad: entidad.value, desde: desde.value, hasta: hasta.value });
      return buscar(1);
    };
    pintar(h('h1', {}, 'Historial de pagos'),
      h('form', { class: 'tarjeta', novalidate: true, onsubmit: ev => { ev.preventDefault(); aplicar(); } },
        h('div', { class: 'fila' }, campo('Entidad', entidad), campo('Desde', desde), campo('Hasta', hasta)),
        h('div', { class: 'botones' }, h('button', { type: 'submit' }, 'Buscar'),
          h('button', {
            type: 'button', class: 'segundo',
            onclick: () => { entidad.value = desde.value = hasta.value = ''; aplicar(); }
          }, 'Limpiar'))),
      aviso, resultado);
    await buscar(1);
  });
}

function tablaPagos(d, aviso, buscar) {
  const celda = (titulo, valor, clase) => h('td', { 'data-titulo': titulo, class: clase }, valor);
  return [
    h('table', {},
      h('thead', {}, h('tr', {},
        ['Operación', 'Entidad', 'Recibo'].map(t => h('th', {}, t)),
        ['Monto', 'Comisión'].map(t => h('th', { class: 'numero' }, t)),
        ['Fecha y hora', 'Estado', 'Acciones'].map(t => h('th', {}, t)))),
      h('tbody', {}, d.pagos.map(p => h('tr', {},
        celda('Operación', p.numeroOperacion), celda('Entidad', p.entidadNombre), celda('Recibo', p.numeroRecibo),
        celda('Monto', soles(p.monto), 'numero'), celda('Comisión', soles(p.comision), 'numero'),
        celda('Fecha y hora', fechaHora(p.fechaInicio)), celda('Estado', etiqueta(p.estado)),
        celda('', h('div', { class: 'botones' },
          h('button', { type: 'button', class: 'segundo', 'aria-label': 'Ver pago ' + p.numeroOperacion, onclick: () => ir('pago/' + p.id) }, 'Ver'),
          p.tieneConstancia ? botonConstancia(p, aviso) : null), 'acciones'))))),
    h('div', { class: 'paginas' },
      h('button', { type: 'button', class: 'segundo', disabled: d.pagina <= 1, onclick: () => buscar(d.pagina - 1) }, 'Anterior'),
      h('span', {}, 'Página ' + d.pagina + ' de ' + d.totalPaginas),
      h('button', { type: 'button', class: 'segundo', disabled: d.pagina >= d.totalPaginas, onclick: () => buscar(d.pagina + 1) }, 'Siguiente'))
  ];
}

function botonConstancia(p, aviso) {
  const boton = h('button', { type: 'button', 'aria-label': 'Descargar constancia ' + p.numeroOperacion }, 'Constancia');
  boton.addEventListener('click', async () => {
    boton.disabled = true;
    try {
      const r = await api('GET', 'pagos/' + p.id + '/constancia');
      if (r.http === 200) {
        const url = URL.createObjectURL(r.datos);
        h('a', { href: url, download: 'constancia-' + p.numeroOperacion + '.pdf' }).click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      } else aviso.mostrar(r.datos.mensaje, 'mal');
    } catch (e) { aviso.mostrar(e.message, 'mal'); }
    boton.disabled = false;
  });
  return boton;
}

// ------------------------------------------------------------------ HU-06 Anulación

function mostrarAnulaciones() {
  const aviso = cajaAviso();
  const resultado = h('div', {});
  const numero = h('input', { id: 'operacion', type: 'text', inputmode: 'numeric', autocomplete: 'off' });
  let orden = 0;
  pintar(h('h1', {}, 'Anular un pago'),
    h('form', {
      class: 'tarjeta', novalidate: true,
      onsubmit: async ev => {
        ev.preventDefault();
        const n = ++orden;
        resultado.replaceChildren();
        aviso.mostrar('Buscando...');
        let r;
        try {
          r = await api('GET', 'pagos?numeroOperacion=' + encodeURIComponent(numero.value));
        } catch (e) { r = { datos: { mensaje: e.message } }; }
        if (n !== orden) return;
        aviso.mostrar(r.http === 200 ? '' : r.datos.mensaje, 'mal');
        if (r.http === 200) resultado.replaceChildren(fichaAnulacion(r.datos, resultado));
      }
    }, campo('Número de operación (10 dígitos)', numero), h('button', { type: 'submit' }, 'Buscar')),
    aviso, resultado);
}

function fichaAnulacion(d, lugar) {
  const p = d.pago;
  const aviso = cajaAviso();
  if (d.mensaje) aviso.mostrar(d.mensaje, 'ok');
  return h('section', { class: 'tarjeta' },
    h('h2', {}, 'Operación ' + p.numeroOperacion),
    h('dl', {},
      dato('Estado', etiqueta(p.estado)),
      dato('Cliente', p.cliente),
      dato('Entidad', p.entidadNombre),
      dato('Recibo', p.numeroRecibo + ' (' + p.periodo + ')'),
      dato('Monto', soles(p.monto)),
      dato('Comisión', soles(p.comision)),
      dato('Total', soles(p.total), 'total'),
      dato('Inicio', fechaHora(p.fechaInicio)),
      dato('Confirmación', fechaHora(p.fechaConfirmacion)),
      p.anularAntesDe ? dato('Se puede anular antes de', fechaHora(p.anularAntesDe)) : null,
      p.fechaAnulacion ? dato('Anulación', fechaHora(p.fechaAnulacion)) : null,
      p.supervisor ? dato('Anulado por', p.supervisor) : null,
      p.motivoAnulacion ? dato('Motivo', p.motivoAnulacion) : null),
    aviso,
    p.estado === 'CONFIRMADO' ? formularioAnulacion(p, aviso, lugar) : null);
}

function formularioAnulacion(p, aviso, lugar) {
  const motivo = h('textarea', { id: 'motivo' });
  const cuenta = h('p', { class: 'suave' }, '0 de 200 caracteres (mínimo 10)');
  motivo.addEventListener('input', () => {
    cuenta.textContent = [...motivo.value.trim()].length + ' de 200 caracteres (mínimo 10)';
  });
  const boton = h('button', { type: 'submit' }, 'Anular y devolver ' + soles(p.total));
  return h('form', {
    novalidate: true,
    onsubmit: async ev => {
      ev.preventDefault();
      boton.disabled = true;
      aviso.mostrar('Pidiendo la aceptación de la entidad. Espera unos segundos.');
      try {
        const r = await api('POST', 'pagos/' + p.id + '/anulacion', { cuerpo: { motivo: motivo.value } });
        if (r.http === 200) return lugar.replaceChildren(fichaAnulacion(r.datos, lugar));
        aviso.mostrar(r.datos.mensaje, 'mal');
      } catch (e) {
        aviso.mostrar('No recibimos la respuesta. Busca otra vez la operación para ver su estado.', 'espera');
      }
      boton.disabled = false;
    }
  }, campo('Motivo de la anulación', motivo), cuenta, boton);
}

function mostrarRevisiones() {
  return cargar(async vigente => {
    const r = await api('GET', 'revisiones');
    if (!vigente()) return;
    const l = r.datos.revisiones;
    pintar(h('h1', {}, 'Pagos por revisar'),
      l.length === 0 ? h('p', { class: 'aviso' }, 'No hay pagos por revisar.')
        : h('div', { class: 'tarjeta' }, l.map(x => h('div', { class: 'recibo' },
          h('div', { class: 'datos' }, h('strong', {}, 'Operación ' + x.numeroOperacion),
            h('div', { class: 'suave' }, x.entidad + ' · ' + x.numeroRecibo + ' · ' + fechaHora(x.fechaHora)),
            h('div', {}, x.causa))))));
  });
}

mostrar();

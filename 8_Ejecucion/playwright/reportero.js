// Escribe la consola y un resultado.json por caso con lo que Playwright informó. Oculta contraseñas y sesiones.
const fs = require('fs');
const path = require('path');

const SALIDA = process.env.PAGARUNA_SALIDA || path.join(__dirname, 'salida');
const CLAVE = process.env.PAGARUNA_CLAVE;

function ocultar(t) {
  t = String(t).replace(/\u001b\[[0-9;]*m/g, '');
  if (CLAVE) t = t.split(CLAVE).join('***');
  return t.replace(/Bearer [A-Za-z0-9._-]+/g, 'Bearer ***').replace(/("token"\s*:\s*")[^"]+/g, '$1***');
}
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 23);

class Reportero {
  constructor() { this.casos = {}; this.linea = this.linea.bind(this); }
  caso(test) {
    const id = /TC-\d+/.exec(test.titlePath().join(' '))[0];
    return this.casos[id] = this.casos[id] || { filas: [], consola: [] };
  }
  linea(c, texto) {
    const l = `[${iso(new Date()).slice(11)}] ${ocultar(texto)}`;
    c.consola.push(l);
    console.log(l);
  }
  onBegin(config) { this.version = config.version; }
  onTestBegin(test) { this.linea(this.caso(test), `INICIO ${test.title}`); }
  onTestEnd(test, r) {
    const c = this.caso(test);
    const f = { fila: test.title, resultado: { passed: 'PASSED', skipped: 'BLOCKED' }[r.status] || 'FAILED', estado_playwright: r.status, inicio: iso(r.startTime), duracion_ms: r.duration, comprobaciones: [], notas: [], archivos: [], errores: r.errors.map(e => ocultar(e.message)) };
    const ver = pasos => pasos.forEach(p => {
      if (p.category === 'test.step') {
        const t = ocultar(p.title);
        if (t.startsWith('NOTA: ')) f.notas.push(t.slice(6));
        else if (t.startsWith('ARCHIVO: ')) f.archivos.push(t.slice(9));
        else { const [que, e, o] = t.split(' | '); f.comprobaciones.push({ comprobacion: que, esperado: (e || '').replace('esperado: ', ''), obtenido: (o || '').replace('obtenido: ', ''), resultado: p.error ? 'FALLA' : 'OK' }); }
        this.linea(c, `  ${p.error ? 'FALLA' : 'OK   '} ${t}`);
      }
      ver(p.steps);
    });
    ver(r.steps);
    f.errores.forEach(e => this.linea(c, `  ERROR ${e}`));
    this.linea(c, `FIN ${test.title}: ${f.resultado} (${r.duration} ms)`);
    c.filas.push(f);
  }
  onError(e) { console.log(ocultar(`ERROR GENERAL ${e.message}`)); }
  onEnd() {
    for (const [id, c] of Object.entries(this.casos)) {
      const d = path.join(SALIDA, id, 'playwright');
      fs.mkdirSync(d, { recursive: true });
      const todo = c.filas.map(f => f.resultado);
      const resultado = todo.includes('FAILED') ? 'FAILED' : todo.includes('BLOCKED') ? 'BLOCKED' : 'PASSED';
      fs.writeFileSync(path.join(d, 'resultado.json'), JSON.stringify({ caso: id, herramienta: `Playwright ${this.version}`, navegador: 'Google Chrome instalado (channel chrome)', resultado, inicio: c.filas[0].inicio, duracion_ms: c.filas.reduce((s, f) => s + f.duracion_ms, 0), filas: c.filas }, null, 2));
      this.linea(c, `${id}: ${resultado}`);
      fs.writeFileSync(path.join(d, 'consola.txt'), c.consola.join('\r\n') + '\r\n');
    }
  }
}
module.exports = Reportero;

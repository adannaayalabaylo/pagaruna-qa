// Antes de las pruebas: copia 7_Web a una carpeta temporal, la compila y la inicia en otro puerto.
// Al terminar: la apaga y borra la copia. La carpeta 7_Web solo se lee.
import { execFileSync, spawn } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { BASE, PUERTO } from './ambiente';

const ORIGEN = path.resolve(__dirname, '../../7_Web');

export default async function iniciar() {
  const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'pagaruna-web-'));
  const borrar = () => fs.rmSync(copia, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  try {
    // No se copia "datos": la copia siempre empieza con los datos iniciales.
    for (const c of ['api', 'web']) fs.cpSync(path.join(ORIGEN, c), path.join(copia, c), { recursive: true });
    const fuentes = fs.readdirSync(path.join(copia, 'api')).filter(f => f.endsWith('.java')).map(f => path.join('api', f));
    execFileSync('javac', ['-encoding', 'UTF-8', '-d', 'build', ...fuentes], { cwd: copia });

    // La contraseña de prueba se lee de los datos iniciales, para no repetirla en las pruebas.
    const semilla = fs.readFileSync(path.join(copia, 'api', 'Semilla.java'), 'utf8');
    const clave = /CONTRASENA = "([^"]+)"/.exec(semilla);
    if (!clave) throw new Error('No se encontró la contraseña de prueba en Semilla.java.');
    process.env.PAGARUNA_CLAVE = clave[1];

    const web = spawn('java', ['-cp', 'build', 'Servidor', '.'], {
      cwd: copia,
      env: { ...process.env, PAGARUNA_AMBIENTE: 'QA', PAGARUNA_PUERTO: PUERTO },
    });
    const apagar = async () => {
      if (web.exitCode === null && web.pid) {
        const fin = new Promise(ok => web.once('exit', ok));
        // En Windows, "java" puede abrir otro proceso: se cierran los dos.
        if (process.platform === 'win32') execFileSync('taskkill', ['/PID', String(web.pid), '/T', '/F'], { stdio: 'ignore' });
        else web.kill();
        await fin;
      }
      borrar();
    };
    try {
      // Se espera el texto de esta copia, no solo que el puerto responda: podría ser otra web.
      await new Promise<void>((ok, mal) => {
        let salida = '';
        const limite = setTimeout(() => mal(new Error('La web temporal no inició en 30 s.\n' + salida)), 30_000);
        const leer = (d: Buffer) => {
          salida += d;
          if (salida.includes('PagaRuna lista')) { clearTimeout(limite); ok(); }
        };
        web.stdout.on('data', leer);
        web.stderr.on('data', d => { leer(d); process.stderr.write(d); });
        web.once('error', mal);
        web.once('exit', c => { clearTimeout(limite); mal(new Error(`La web temporal se cerró (código ${c}).\n${salida}`)); });
      });
    } catch (e) {
      await apagar();
      throw e;
    }
    console.log(`Web temporal lista en ${BASE}`);
    return apagar;
  } catch (e) {
    borrar();
    throw e;
  }
}

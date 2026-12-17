// Carga pequeña: 50 pagos, con 10 clientes pagando a la vez. Repite el pago de S/ 120.00 de TC-07.
// Ningún caso TC mide el tiempo. La meta de 3.0 s en el percentil 95 es la de HU-03 CA18 y RNF-01.
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { Recibo, ingresar, pagar, qa } from '../apoyo/cliente';

const PAGOS = 50;
const A_LA_VEZ = 10;
const META = 3;

test(`TC-07 F2 con carga: ${PAGOS} pagos, ${A_LA_VEZ} a la vez, en ${META}.0 s o menos (percentil 95)`, async () => {
  test.setTimeout(180_000);
  await qa('POST', 'reiniciar', {}); // Hora real, sin detener el reloj.
  const clientes = await Promise.all(Array.from({ length: PAGOS }, async (_, i) => {
    const n = String(i + 1).padStart(3, '0');
    const correo = `carga${n}@example.com`;
    const recibo: Recibo = { entidad: 'LUZ', cliente: String(60000001 + i), numero: `LUZ-6${n}`, monto: 120 };
    return { correo, recibo, token: await ingresar(correo) };
  }));

  const filas: { correo: string; recibo: string; http: number; operacion: string; segundos: number }[] = [];
  let siguiente = 0;
  const inicio = new Date();
  const t0 = performance.now();
  await Promise.all(Array.from({ length: A_LA_VEZ }, async () => {
    while (siguiente < PAGOS) {
      const c = clientes[siguiente++];
      const t = performance.now();
      // Una falla de conexión se anota como HTTP 0 y no detiene la medición.
      const r = await pagar(c.token, c.recibo).catch(() => ({ http: 0, json: {} as any }));
      filas.push({ correo: c.correo, recibo: c.recibo.numero, http: r.http, operacion: r.json.pago?.numeroOperacion ?? '', segundos: (performance.now() - t) / 1000 });
    }
  }));
  const total = (performance.now() - t0) / 1000;

  const tiempos = filas.map(f => f.segundos).sort((a, b) => a - b);
  const percentil = (p: number) => tiempos[Math.ceil(p / 100 * tiempos.length) - 1]; // Rango más cercano.
  const correctos = filas.filter(f => f.http === 201).length;
  const usuarios: any[] = (await qa('GET', 'estado')).usuarios;
  const exactos = clientes.filter(c => {
    const u = usuarios.find(x => x.correo === c.correo);
    return u.saldo === 4878.5 && u.pagos === 1;
  }).length;
  const p95 = percentil(95);
  const s = (n: number) => `${n.toFixed(3)} s`;

  // Se guarda antes de comprobar, para tener el resultado aunque la prueba falle.
  const carpeta = path.join(__dirname, 'results');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'pagos.csv'), ['correo,recibo,http,operacion,segundos',
    ...filas.map(f => `${f.correo},${f.recibo},${f.http},${f.operacion},${f.segundos.toFixed(3)}`), ''].join('\n'));
  fs.writeFileSync(path.join(carpeta, 'resumen.md'), [
    '# Última prueba de carga', '',
    `- **Inicio:** ${inicio.toLocaleString('es-PE')}`,
    `- **Carga:** ${PAGOS} pagos de S/ 120.00, ${A_LA_VEZ} a la vez, cada uno de un cliente distinto`,
    `- **Meta:** ${META}.0 s o menos en el percentil 95 (HU-03 CA18 y RNF-01)`, '',
    '| Medida | Resultado |', '|---|---|',
    `| Pagos con HTTP 201 | ${correctos} de ${PAGOS} |`,
    `| Clientes con 1 solo pago y saldo exacto | ${exactos} de ${PAGOS} |`,
    `| Mínimo | ${s(tiempos[0])} |`, `| Mediana | ${s(percentil(50))} |`,
    `| **Percentil 95** | **${s(p95)}** |`, `| Máximo | ${s(tiempos[tiempos.length - 1])} |`,
    `| Duración total | ${s(total)} |`, `| Pagos por segundo | ${(PAGOS / total).toFixed(1)} |`, '',
    'Cada pago incluye 1.0 s de demora fija de la entidad simulada. Todo corre en un solo equipo: no demuestra el tiempo en producción.', '',
  ].join('\n'));
  console.log(`Carga: ${correctos}/${PAGOS} correctos, percentil 95 = ${s(p95)}`);

  expect(correctos, 'Pagos con HTTP 201').toBe(PAGOS);
  expect(new Set(filas.map(f => f.operacion)).size, 'Números de operación distintos').toBe(PAGOS);
  expect(exactos, 'Clientes con 1 solo pago y saldo exacto').toBe(PAGOS);
  expect(p95, 'Percentil 95 en segundos').toBeLessThanOrEqual(META);
});

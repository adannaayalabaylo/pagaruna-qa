// Guarda la evidencia de la última ejecución en tests/resultados/ejecucion.md.
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import fs from 'fs';
import path from 'path';

const ESTADOS: Record<string, string> = { passed: 'PASSED', failed: 'FAILED', timedOut: 'FAILED', interrupted: 'BLOCKED', skipped: 'BLOCKED' };
const limpio = (t: string) => t.replace(/\x1b\[[0-9;]*m/g, '');

export default class implements Reporter {
  private filas: string[] = [];
  private errores: string[] = [];
  private total: Record<string, number> = { PASSED: 0, FAILED: 0, BLOCKED: 0 };
  private inicio = new Date();

  onTestEnd(t: TestCase, r: TestResult) {
    const estado = ESTADOS[r.status];
    this.total[estado]++;
    const archivo = path.relative(path.join(__dirname, '..'), t.location.file).replace(/\\/g, '/');
    this.filas.push(`| ${archivo} | ${t.title.replace(/\|/g, '/')} | ${estado} | ${(r.duration / 1000).toFixed(1)} s |`);
    if (r.errors.length) this.errores.push(`## ${t.title}\n\n\`\`\`text\n${r.errors.map(e => limpio(e.message || e.value || '')).join('\n\n')}\n\`\`\``);
  }

  onError(e: { message?: string }) { this.errores.push(`## Error general\n\n\`\`\`text\n${limpio(e.message || '')}\n\`\`\``); }

  onEnd(r: FullResult) {
    const carpeta = path.join(__dirname, '../resultados');
    fs.mkdirSync(carpeta, { recursive: true });
    fs.writeFileSync(path.join(carpeta, 'ejecucion.md'), [
      '# Última ejecución de las pruebas automatizadas', '',
      `- **Inicio:** ${this.inicio.toLocaleString('es-PE')}`,
      `- **Duración:** ${(r.duration / 1000).toFixed(0)} s`,
      `- **Resultado:** ${this.total.PASSED} PASSED, ${this.total.FAILED} FAILED, ${this.total.BLOCKED} BLOCKED`, '',
      '| Archivo | Prueba | Resultado | Tiempo |', '|---|---|---|---|', ...this.filas, '',
      ...(this.errores.length ? ['# Errores', '', this.errores.join('\n\n'), ''] : []),
    ].join('\n'));
  }
}

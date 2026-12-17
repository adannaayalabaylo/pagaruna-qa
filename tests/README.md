# Pruebas automatizadas de PagaRuna

Estas pruebas usan la web como lo haría un cliente y revisan que cumpla las reglas. Cada una lleva el código de su caso de `4_Casos_Prueba/casos_prueba.md`. Por ejemplo, `TC-12 F3` es la fila F3 del caso TC-12.

**No tocan la web normal.** Al empezar, copian `7_Web` a una carpeta temporal y la encienden en el puerto 8090. Al terminar, la apagan y borran la copia. Puedes tener abierta la web normal (puerto 8080) mientras corren.

## Qué necesitas

- Node.js, Java (JDK 11 o superior) y Google Chrome.
- Playwright, el programa que maneja el navegador. Se usa el que está en `8_Ejecucion/playwright`.

Si al correr las pruebas sale `Cannot find module ... @playwright/test`, falta Playwright. Se instala una sola vez, con internet:

```powershell
npm.cmd --prefix 8_Ejecucion/playwright ci
```

## Cómo correrlas

Abre PowerShell en la carpeta principal del proyecto, la que contiene `tests`.

**Todo** (unos 4 minutos):

```powershell
npm.cmd --prefix tests test
```

**Solo las reglas del servidor:**

```powershell
npm.cmd --prefix tests run api
```

**Solo las pantallas:**

```powershell
npm.cmd --prefix tests run ui
```

**Solo la carga:**

```powershell
npm.cmd --prefix tests run load
```

**Un solo caso,** por ejemplo TC-12:

```powershell
npm.cmd --prefix tests test -- --grep TC-12
```

Se escribe `npm.cmd` y no `npm` porque PowerShell puede bloquear `npm`.

Si el puerto 8090 está ocupado, elige otro antes de correrlas:

```powershell
$env:PAGARUNA_PUERTO_PRUEBAS = "8095"
```

## Cómo leer el resultado

- `ok` significa que la prueba pasó. `x` significa que falló, y al final se muestra lo esperado y lo recibido.
- Si una prueba falla, no la cambies para que pase. Primero revisa si el error está en la web.
- No hay reintentos: una falla siempre se ve.

| Archivo | Qué guarda |
|---|---|
| `resultados/ejecucion.md` | Resultado de cada prueba y sus errores |
| `load/results/resumen.md` | Tiempos de la carga |
| `load/results/pagos.csv` | Tiempo de cada pago de la carga |

Cada ejecución reemplaza estos archivos. Si corres solo una parte, `ejecucion.md` tendrá solo esa parte.

## Qué hay en cada carpeta

| Carpeta o archivo | Casos |
|---|---|
| `api/estados-seguridad.spec.ts` | TC-02, TC-03 (F1 a F4), TC-16, TC-17, TC-19, TC-20 (F8 a F10), TC-22 y TC-24 |
| `api/idempotencia-concurrencia.spec.ts` | TC-14 (F2 a F4), TC-15, TC-18 y TC-25 (F1 y F3) |
| `api/limite-diario.spec.ts` | TC-12 |
| `api/montos.spec.ts` | TC-08 y TC-13 |
| `api/segundo-factor.spec.ts` | TC-09 y TC-10 |
| `ui/pantallas.spec.ts` | TC-03 F5, TC-07, TC-08 (F2, F3, F6 y F7), TC-14 F1, TC-21 y TC-25 F2 |
| `load/carga-pagos.spec.ts` | Pago de TC-07 F2, repetido 50 veces con 10 clientes a la vez |
| `apoyo/` | Copia temporal de la web, funciones comunes y reporte |

**Casos sin prueba aquí:** TC-01, TC-04, TC-05, TC-06, TC-11, TC-23 y TC-20 F1 a F7. Tampoco están los datos adicionales DS.

## Diferencias con los casos

- **Recibos:** cada prueba crea los suyos, con el monto del caso y otro número (LUZ-9001 en adelante). Lo permite CP-03.
- **Número de operación:** se compara con el que asigna la web, no con 0000000123. Lo permite CP-04.
- **Contraseña:** se usa la de los datos de prueba de la web, no `Correcta-01`. Lo permite CP-02.
- **Carga:** ningún caso TC mide el tiempo. La meta de 3.0 s o menos en el percentil 95 viene de HU-03 CA18 y RNF-01. "Percentil 95" es el tiempo que cumplen 95 de cada 100 pagos.
- **[SUPUESTO]** La cantidad de la carga, 50 pagos con 10 a la vez, la definió QA. Ningún archivo la fija.

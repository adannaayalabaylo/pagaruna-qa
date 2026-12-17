# TC-07 con Playwright: Pagar un recibo de S/ 120.00 viendo antes la comisión y el total

- **Resultado:** PASSED
- **Ejecutado:** 2026-12-16 00:41:53 (hora del equipo) | **Duración de las pruebas:** 2.6 s.
- **Herramienta:** Playwright 1.66.0, con el Google Chrome instalado, sin ventana
- **Ambiente:** QA, http://localhost:8080
- **Código de la prueba:** `8_Ejecucion/playwright/pruebas/TC-07.spec.js`

## Resultado por fila

| Fila | Comprobaciones | Resultado |
|---|---|---|
| F1: volver atrás sin confirmar | 10 de 10 | PASSED |
| F2: confirmar el pago | 12 de 12 | PASSED |
| En conjunto: el registro guarda el pago de F2 | 6 de 6 | PASSED |

## Esperado y obtenido

| Fila | Comprobación | Esperado | Obtenido |
|---|---|---|---|
| F1 | Recibos del código 45678902 | LUZ-0004 PENDIENTE 120 | LUZ-0004 PENDIENTE 120 |
| F1 | Monto en pantalla | S/ 120.00 | S/ 120.00 |
| F1 | Comisión en pantalla | S/ 1.50 | S/ 1.50 |
| F1 | Total en pantalla | S/ 121.50 | S/ 121.50 |
| F1 | Saldo actual en pantalla | S/ 5,000.00 | S/ 5,000.00 |
| F1 | Saldo final en pantalla | S/ 4,878.50 | S/ 4,878.50 |
| F1 | Envíos de pago del navegador | 0 | 0 |
| F1 | Pagos creados | 0 | 0 |
| F1 | Estado de LUZ-0004 | PENDIENTE | PENDIENTE |
| F1 | Saldo | 5000 | 5000 |
| F2 | Recibos del código 45678902 | LUZ-0004 PENDIENTE 120 | LUZ-0004 PENDIENTE 120 |
| F2 | Monto en pantalla | S/ 120.00 | S/ 120.00 |
| F2 | Comisión en pantalla | S/ 1.50 | S/ 1.50 |
| F2 | Total en pantalla | S/ 121.50 | S/ 121.50 |
| F2 | Saldo actual en pantalla | S/ 5,000.00 | S/ 5,000.00 |
| F2 | Saldo final en pantalla | S/ 4,878.50 | S/ 4,878.50 |
| F2 | HTTP del pago | 201 | 201 |
| F2 | Mensaje del servidor | Pago confirmado. Número de operación: 0000000001. | Pago confirmado. Número de operación: 0000000001. |
| F2 | Mensaje visible en pantalla | 1 | 1 |
| F2 | Estado del pago | CONFIRMADO | CONFIRMADO |
| F2 | Estado de LUZ-0004 | PAGADO | PAGADO |
| F2 | Saldo | 4878.5 | 4878.5 |
| En conjunto | Registros de pago | 1 | 1 |
| En conjunto | Usuario | adanna.prueba@example.com | adanna.prueba@example.com |
| En conjunto | Número de operación | 0000000001 | 0000000001 |
| En conjunto | Fecha y hora de Lima igual a la confirmación | 2026-12-16T00:41:56.671-05:00 | 2026-12-16T00:41:56.671-05:00 |
| En conjunto | La hora es de Lima (UTC-5) | sí | sí |
| En conjunto | Resultado | CONFIRMADO | CONFIRMADO |

## Notas

- LUZ-0004 es de 2026-04 en la web, no de 2026-03. El número de operación es el que asigna la web, como permite CP-04.

## Archivos

- [resultado.json](resultado.json)
- [consola.txt](consola.txt)
- **F1:** [F1_1_montos.png](F1_1_montos.png)
- **F1:** [F1_2_volver.png](F1_2_volver.png)
- **F2:** [F2_1_montos.png](F2_1_montos.png)
- **F2:** [F2_2_confirmado.png](F2_2_confirmado.png)

No se guardaron trazas ni videos, porque incluyen contraseñas y sesiones.

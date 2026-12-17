# TC-07: Pagar un recibo de S/ 120.00 viendo antes la comisión y el total

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-03 | **Riesgos:** R-12
- **Ejecutado:** 2026-12-16 00:29:34 (hora del equipo) | **Duración:** 8.4 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | Volver atrás sin confirmar: se vio monto "S/ 120.00", comisión "S/ 1.50", total "S/ 121.50", saldo actual "S/ 5,000.00" y saldo final "S/ 4,878.50". No se crea ningún pago, LUZ-0004 sigue PENDIENTE y el saldo es S/ 5,000.00 | Monto en pantalla: S/ 120.00; Comisión en pantalla: S/ 1.50; Total en pantalla: S/ 121.50; Saldo actual en pantalla: S/ 5,000.00; Saldo final en pantalla: S/ 4,878.50; Pagos creados: 0; Pagos en el registro: 0; Recibo LUZ-0004: PENDIENTE; Saldo: 5000.00 | PASSED |
| F2 | Confirmar el pago: HTTP 201 y "Pago confirmado" con su número. Pago CONFIRMADO, LUZ-0004 PAGADO y saldo de S/ 4,878.50. El registro guarda usuario, fecha, hora de Lima y resultado | Monto en pantalla: S/ 120.00; Comisión en pantalla: S/ 1.50; Total en pantalla: S/ 121.50; Saldo actual en pantalla: S/ 5,000.00; Saldo final en pantalla: S/ 4,878.50; HTTP del pago: 201; Mensaje: Pago confirmado. Número de operación: 0000000001.; La pantalla muestra el mensaje: sí; Pago: CONFIRMADO; Recibo LUZ-0004: PAGADO; Saldo: 4878.50; La pantalla muestra el nuevo saldo: sí; Registros de pago: 1; Usuario en el registro: adanna.prueba@example.com; Resultado en el registro: CONFIRMADO; Fecha con hora de Lima (-05:00): sí | PASSED |

## Sustituciones de datos

- Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04.
- LUZ-0004 es de 2026-04 en la web, no de 2026-03. Su código, monto y estado son los del caso.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución
- **F1:** [F1_1_deuda.png](F1_1_deuda.png) — Recibo LUZ-0004 con el botón Pagar
- **F1:** [F1_2_montos.png](F1_2_montos.png) — Montos antes de pagar
- **F1:** [F1_3_volver.png](F1_3_volver.png) — Pantalla después de volver
- **F2:** [F2_1_deuda.png](F2_1_deuda.png) — Recibo LUZ-0004 con el botón Pagar
- **F2:** [F2_2_montos.png](F2_2_montos.png) — Montos antes de pagar
- **F2:** [F2_3_confirmado.png](F2_3_confirmado.png) — Pago confirmado con su número
- **F2:** [F2_4_saldo.png](F2_4_saldo.png) — Saldo después del pago

Contraseñas, tokens y códigos de verificación aparecen como `***`.


## Segunda ejecución con Playwright

- **Resultado:** PASSED, 2026-12-16 00:41:53
- [Resumen](playwright/resumen.md) · [Resultado](playwright/resultado.json) · [Consola](playwright/consola.txt)

Las secciones anteriores son de la primera ejecución y no cambiaron.

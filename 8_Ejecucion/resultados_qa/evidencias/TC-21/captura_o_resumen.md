# TC-21: Descargar la constancia con datos exactos solo si el pago está confirmado o anulado

- **Resultado:** PASSED
- **Prioridad:** P3 | **Historia:** HU-05 | **Riesgos:** R-13
- **Ejecutado:** 2026-12-16 00:30:07 (hora del equipo) | **Duración:** 27.3 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | CONFIRMADO: HTTP 200 y un PDF con su número, "Luz Andina", "LUZ-0004", "S/ 120.00", "S/ 1.50", inicio "31/03/2026 20:30:00", confirmación "31/03/2026 20:30:02" y el estado Confirmado, sin la marca "ANULADO" | Pago de AGU-0001: HTTP: 201; Anulación de AGU-0001: HTTP: 200; Pago de LUZ-0004: HTTP: 201; Pago preparado: CONFIRMADO; Pago preparado: ANULADO; Pago preparado: EN_PROCESO; Pago preparado: RECHAZADO; Pago preparado: PENDIENTE_CONFIRMACION; Pago preparado: REVERTIDO; HTTP de la descarga: 200; Se descargó un archivo: sí; El archivo es un PDF: sí; El PDF trae "0000000004": sí; El PDF trae "Luz Andina": sí; El PDF trae "LUZ-0004": sí; El PDF trae "S/ 120.00": sí; El PDF trae "S/ 1.50": sí; El PDF trae "31/03/2026 20:30:00": sí; El PDF trae "31/03/2026 20:30:02": sí; El PDF trae "Confirmado": sí; El PDF no trae la marca ANULADO: sí; El PDF no trae el nombre del titular: sí; El PDF no trae el código de cliente: sí | PASSED |
| F2 | Segunda descarga: HTTP 200 y un PDF con el mismo número de operación y los mismos datos | HTTP de la descarga: 200; Se descargó un archivo: sí; El archivo es un PDF: sí; El PDF trae "0000000004": sí; Texto del PDF igual al de la primera descarga: PagaRuna / Constancia de pago / Número de operación / 0000000004 / Estado / Confirmado / Entidad / Luz Andina / Número de recibo / LUZ-0004 / Monto del recibo /...; El PDF no trae el nombre del titular: sí; El PDF no trae el código de cliente: sí | PASSED |
| F3 | ANULADO: HTTP 200 y un PDF con su número, la marca "ANULADO" y la fecha y hora de anulación "31/03/2026 11:00:00" | HTTP de la descarga: 200; Se descargó un archivo: sí; El archivo es un PDF: sí; El PDF trae "0000000001": sí; El PDF trae "ANULADO": sí; El PDF trae "31/03/2026 11:00:00": sí; El PDF no trae el nombre del titular: sí; El PDF no trae el código de cliente: sí | PASSED |
| F4 | EN_PROCESO: HTTP 422 y "Solo hay constancia para pagos confirmados o anulados." | El historial no ofrece la constancia de la operación 0000000005: sí; HTTP: 422; Mensaje: Solo hay constancia para pagos confirmados o anulados.; El detalle del pago tampoco ofrece la constancia: sí | PASSED |
| F5 | RECHAZADO: HTTP 422 y "Solo hay constancia para pagos confirmados o anulados." | El historial no ofrece la constancia de la operación 0000000003: sí; HTTP: 422; Mensaje: Solo hay constancia para pagos confirmados o anulados.; El detalle del pago tampoco ofrece la constancia: sí | PASSED |
| F6 | PENDIENTE_CONFIRMACION: HTTP 422 y "Solo hay constancia para pagos confirmados o anulados." | El historial no ofrece la constancia de la operación 0000000006: sí; HTTP: 422; Mensaje: Solo hay constancia para pagos confirmados o anulados.; El detalle del pago tampoco ofrece la constancia: sí | PASSED |
| F7 | REVERTIDO: HTTP 422 y "Solo hay constancia para pagos confirmados o anulados." | El historial no ofrece la constancia de la operación 0000000002: sí; HTTP: 422; Mensaje: Solo hay constancia para pagos confirmados o anulados.; El detalle del pago tampoco ofrece la constancia: sí | PASSED |

## Sustituciones de datos

- Números 0000000123 y 0000000124: la web asignó 0000000004 al pago de LUZ-0004 y 0000000001 al de AGU-0001, como permite CP-04.
- AGU-0001: se ajustó su monto a S/ 45.00.
- Los pagos REVERTIDO, RECHAZADO, EN_PROCESO y PENDIENTE_CONFIRMACION son de LUZ-9007, LUZ-9008, LUZ-9005 y LUZ-9006, creados para la prueba.

## Notas

- **F1:** Los 6 pagos se prepararon una sola vez en esta fila y se usaron en todas, porque F2 repite la descarga de F1 y las demás solo consultan.
- **F1:** Nombre del archivo descargado: constancia-0000000004.pdf
- **F1:** Texto del PDF: PagaRuna / Constancia de pago / Número de operación / 0000000004 / Estado / Confirmado / Entidad / Luz Andina / Número de recibo / LUZ-0004 / Monto del recibo / S/ 120.00 / Comisión / S/ 1.50 / Total / S/ 121.50 / Fecha y hora de inicio / 31/03/2026 20:30:00 / Fecha y hora de confirmación / 31/03/2026 20:30:02 / Todas las horas son de Lima (UTC-5).
- **F2:** Nombre del archivo descargado: constancia-0000000004.pdf
- **F2:** Texto del PDF: PagaRuna / Constancia de pago / Número de operación / 0000000004 / Estado / Confirmado / Entidad / Luz Andina / Número de recibo / LUZ-0004 / Monto del recibo / S/ 120.00 / Comisión / S/ 1.50 / Total / S/ 121.50 / Fecha y hora de inicio / 31/03/2026 20:30:00 / Fecha y hora de confirmación / 31/03/2026 20:30:02 / Todas las horas son de Lima (UTC-5).
- **F3:** Nombre del archivo descargado: constancia-0000000001.pdf
- **F3:** Texto del PDF: PagaRuna / Constancia de pago / ANULADO / Número de operación / 0000000001 / Estado / Anulado / Entidad / Aguas del Valle / Número de recibo / AGU-0001 / Monto del recibo / S/ 45.00 / Comisión / S/ 1.50 / Total / S/ 46.50 / Fecha y hora de inicio / 31/03/2026 10:00:00 / Fecha y hora de confirmación / 31/03/2026 10:00:00 / Fecha y hora de anulación / 31/03/2026 11:00:00 / Todas las horas son de Lima (UTC-5). / Este pago fue anulado y el dinero se devolvió al cliente.
- **F4:** La pantalla no muestra el botón. El pedido se envió directo desde el navegador, con la misma cuenta.
- **F5:** La pantalla no muestra el botón. El pedido se envió directo desde el navegador, con la misma cuenta.
- **F6:** La pantalla no muestra el botón. El pedido se envió directo desde el navegador, con la misma cuenta.
- **F7:** La pantalla no muestra el botón. El pedido se envió directo desde el navegador, con la misma cuenta.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución
- **F1:** [F1_historial.png](F1_historial.png) — Historial con un pago en cada estado
- **F1:** [F1_constancia.pdf](F1_constancia.pdf) — Constancia descargada desde el historial
- **F2:** [F2_constancia.pdf](F2_constancia.pdf) — Constancia descargada desde el historial
- **F3:** [F3_constancia.pdf](F3_constancia.pdf) — Constancia descargada desde el historial
- **F4:** [F4_estado.png](F4_estado.png) — Pago EN_PROCESO, sin botón de constancia
- **F5:** [F5_estado.png](F5_estado.png) — Pago RECHAZADO, sin botón de constancia
- **F6:** [F6_estado.png](F6_estado.png) — Pago PENDIENTE_CONFIRMACION, sin botón de constancia
- **F7:** [F7_estado.png](F7_estado.png) — Pago REVERTIDO, sin botón de constancia

Contraseñas, tokens y códigos de verificación aparecen como `***`.


## Segunda ejecución con Playwright

- **Resultado:** PASSED, 2026-12-16 00:41:56
- [Resumen](playwright/resumen.md) · [Resultado](playwright/resultado.json) · [Consola](playwright/consola.txt)

Las secciones anteriores son de la primera ejecución y no cambiaron.

# TC-23: Anular solo dentro del plazo y empezando por el recibo más nuevo

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-06 | **Riesgos:** R-11
- **Ejecutado:** 2026-12-16 00:28:52 (hora del equipo) | **Duración:** 41.7 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 21:59:59: HTTP 200 y pago ANULADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T10:00:00; Confirmado: 2026-03-31T10:00:02; HTTP: 200; Pago: ANULADO; Recibo LUZ-9008: PENDIENTE; Dinero devuelto: 301.50 | PASSED |
| F2 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 22:00:00: HTTP 422 y "El plazo para anular este pago terminó." Pago CONFIRMADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T10:00:00; Confirmado: 2026-03-31T10:00:02; HTTP: 422; Mensaje: El plazo para anular este pago terminó.; Pago: CONFIRMADO; Recibo LUZ-9008: PAGADO; Dinero devuelto: 0.00 | PASSED |
| F3 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 22:00:01: HTTP 422 y "El plazo para anular este pago terminó." Pago CONFIRMADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T10:00:00; Confirmado: 2026-03-31T10:00:02; HTTP: 422; Mensaje: El plazo para anular este pago terminó.; Pago: CONFIRMADO; Recibo LUZ-9008: PAGADO; Dinero devuelto: 0.00 | PASSED |
| F4 | Confirmado 2026-03-31 10:00:02; pedido 2026-04-01 09:00:00: HTTP 422 y "El plazo para anular este pago terminó." Pago CONFIRMADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T10:00:00; Confirmado: 2026-03-31T10:00:02; HTTP: 422; Mensaje: El plazo para anular este pago terminó.; Pago: CONFIRMADO; Recibo LUZ-9008: PAGADO; Dinero devuelto: 0.00 | PASSED |
| F5 | Confirmado 2026-03-31 22:00:03; pedido 2026-04-01 09:00:00: HTTP 200 y pago ANULADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T21:59:58; Confirmado: 2026-03-31T22:00:03; HTTP: 200; Pago: ANULADO; Recibo LUZ-9008: PENDIENTE; Dinero devuelto: 301.50 | PASSED |
| F6 | Confirmado 2026-03-31 22:00:02; pedido 2026-04-01 21:59:59: HTTP 200 y pago ANULADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T22:00:00; Confirmado: 2026-03-31T22:00:02; HTTP: 200; Pago: ANULADO; Recibo LUZ-9008: PENDIENTE; Dinero devuelto: 301.50 | PASSED |
| F7 | Confirmado 2026-03-31 22:00:02; pedido 2026-04-01 22:00:00: HTTP 422 y "El plazo para anular este pago terminó." Pago CONFIRMADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T22:00:00; Confirmado: 2026-03-31T22:00:02; HTTP: 422; Mensaje: El plazo para anular este pago terminó.; Pago: CONFIRMADO; Recibo LUZ-9008: PAGADO; Dinero devuelto: 0.00 | PASSED |
| F8 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 21:59:58; la entidad acepta a las 22:00:02: HTTP 200 y pago ANULADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T10:00:00; Confirmado: 2026-03-31T10:00:02; HTTP: 200; Hora en que terminó la anulación: 2026-03-31T22:00:02; Pago: ANULADO; Recibo LUZ-9008: PENDIENTE; Dinero devuelto: 301.50 | PASSED |
| F9 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 15:00:00; LUZ-0009 PAGADO: HTTP 422 y "Primero anula el pago del recibo de 2026-04." Pago CONFIRMADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T10:00:00; Confirmado: 2026-03-31T10:00:02; Pago de LUZ-0009: HTTP: 201; Estado de LUZ-0009: PAGADO; HTTP: 422; Mensaje: Primero anula el pago del recibo de 2026-04.; Pago: CONFIRMADO; Recibo LUZ-9008: PAGADO; Dinero devuelto: 0.00 | PASSED |
| F10 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 15:00:00; LUZ-0009 EN_PROCESO: HTTP 422 y "El recibo de 2026-04 está en proceso. Espera a que se resuelva." Pago CONFIRMADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T10:00:00; Confirmado: 2026-03-31T10:00:02; Pago de LUZ-0009: HTTP: 202; Estado de LUZ-0009: EN_PROCESO; HTTP: 422; Mensaje: El recibo de 2026-04 está en proceso. Espera a que se resuelva.; Pago: CONFIRMADO; Recibo LUZ-9008: PAGADO; Dinero devuelto: 0.00 | PASSED |
| F11 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 15:00:00; LUZ-0009 PENDIENTE: HTTP 200 y pago ANULADO | Pago de LUZ-9008: HTTP: 201; Iniciado: 2026-03-31T10:00:00; Confirmado: 2026-03-31T10:00:02; Estado de LUZ-0009: PENDIENTE; HTTP: 200; Pago: ANULADO; Recibo LUZ-9008: PENDIENTE; Dinero devuelto: 301.50 | PASSED |

## Sustituciones de datos

- Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04.
- LUZ-0008 (código 45678906): se usó LUZ-9008, creado en el código 45678906 con S/ 300.00, periodo 2026-03 y el mismo vencimiento. En la web LUZ-0008 ya existe en otro código.
- F10: el pago de LUZ-0009 se inició a las 14:55:00 para que siga EN_PROCESO a las 15:00:00.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

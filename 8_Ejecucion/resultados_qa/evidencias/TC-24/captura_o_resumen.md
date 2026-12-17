# TC-24: Devolver el dinero solo si la entidad acepta la anulación en 5 segundos

- **Resultado:** PASSED
- **Prioridad:** P1 | **Historia:** HU-06 | **Riesgos:** R-05
- **Ejecutado:** 2026-12-16 00:25:41 (hora del equipo) | **Duración:** 24.3 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | HTTP 200 y "Pago anulado. Se devolvieron S/ 301.50 al cliente." Pago ANULADO, recibo PENDIENTE y saldo de S/ 401.50 | Pago de las 10:00:00: HTTP: 201; Límite usado antes: 300.00; HTTP: 200; Mensaje: Pago anulado. Se devolvieron S/ 301.50 al cliente.; Pago: ANULADO; Recibo: PENDIENTE; Saldo de Adanna: 401.50; Límite usado: 0.00; Avisos de anulación a Adanna: 1; Supervisor en el registro: supervisor.prueba@example.com; Registro con fecha del 2026-03-31 y hora de Lima: sí; Motivo en el registro: Pago duplicado por error del cliente; El registro tiene resultado: sí | PASSED |
| F2 | HTTP 200 y "Pago anulado. Se devolvieron S/ 301.50 al cliente." Pago ANULADO, recibo PENDIENTE y saldo de S/ 401.50 | Pago de las 10:00:00: HTTP: 201; Límite usado antes: 300.00; HTTP: 200; Mensaje: Pago anulado. Se devolvieron S/ 301.50 al cliente.; Pago: ANULADO; Recibo: PENDIENTE; Saldo de Adanna: 401.50; Límite usado: 0.00; Avisos de anulación a Adanna: 1; Supervisor en el registro: supervisor.prueba@example.com; Registro con fecha del 2026-03-31 y hora de Lima: sí; Motivo en el registro: Pago duplicado por error del cliente; El registro tiene resultado: sí | PASSED |
| F3 | HTTP 503 y "La entidad no respondió. El pago sigue confirmado." Pago CONFIRMADO, recibo PAGADO y saldo de S/ 100.00. Hay 1 aviso a la entidad y 1 registro para revisión | Pago de las 10:00:00: HTTP: 201; Límite usado antes: 300.00; HTTP: 503; Mensaje: La entidad no respondió. El pago sigue confirmado.; Pago: CONFIRMADO; Recibo: PAGADO; Saldo de Adanna: 100.00; Límite usado: 300.00; Avisos de anulación a Adanna: 0; Supervisor en el registro: supervisor.prueba@example.com; Registro con fecha del 2026-03-31 y hora de Lima: sí; Motivo en el registro: Pago duplicado por error del cliente; El registro tiene resultado: sí; Avisos a la entidad: 1; Registros para revisión: 1; Número en el registro para revisión: 0000000001 | PASSED |
| F4 | HTTP 422 y "La entidad no aceptó la anulación. El pago sigue confirmado." Pago CONFIRMADO, recibo PAGADO y saldo de S/ 100.00 | Pago de las 10:00:00: HTTP: 201; Límite usado antes: 300.00; HTTP: 422; Mensaje: La entidad no aceptó la anulación. El pago sigue confirmado.; Pago: CONFIRMADO; Recibo: PAGADO; Saldo de Adanna: 100.00; Límite usado: 300.00; Avisos de anulación a Adanna: 0; Supervisor en el registro: supervisor.prueba@example.com; Registro con fecha del 2026-03-31 y hora de Lima: sí; Motivo en el registro: Pago duplicado por error del cliente; El registro tiene resultado: sí | PASSED |
| F5 | HTTP 503 y "La entidad no respondió. El pago sigue confirmado." Pago CONFIRMADO, recibo PAGADO y saldo de S/ 100.00 | Pago de las 10:00:00: HTTP: 201; Límite usado antes: 300.00; HTTP: 503; Mensaje: La entidad no respondió. El pago sigue confirmado.; Pago: CONFIRMADO; Recibo: PAGADO; Saldo de Adanna: 100.00; Límite usado: 300.00; Avisos de anulación a Adanna: 0; Supervisor en el registro: supervisor.prueba@example.com; Registro con fecha del 2026-03-31 y hora de Lima: sí; Motivo en el registro: Pago duplicado por error del cliente; El registro tiene resultado: sí | PASSED |

## Sustituciones de datos

- Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04.
- LUZ-0008 (código 45678906): se usó LUZ-9008, creado en el código 45678906 con S/ 300.00, periodo 2026-03 y el mismo vencimiento. En la web LUZ-0008 ya existe en otro código.

## Notas

- **F1:** La respuesta llegó en 4922 ms.
- **F1:** Resultado registrado: ANULADO.
- **F2:** La respuesta llegó en 5015 ms.
- **F2:** Resultado registrado: ANULADO.
- **F3:** La respuesta llegó en 5081 ms.
- **F3:** Resultado registrado: RECHAZADO.
- **F4:** La respuesta llegó en 1017 ms.
- **F4:** Resultado registrado: RECHAZADO.
- **F5:** La respuesta llegó en 1024 ms.
- **F5:** Resultado registrado: RECHAZADO.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

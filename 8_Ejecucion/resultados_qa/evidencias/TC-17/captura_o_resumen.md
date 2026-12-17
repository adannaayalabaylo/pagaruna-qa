# TC-17: Dejar el pago en el estado correcto según la respuesta de la entidad y la espera de 5 segundos

- **Resultado:** PASSED
- **Prioridad:** P1 | **Historia:** HU-04 | **Riesgos:** R-02
- **Ejecutado:** 2026-12-16 00:23:37 (hora del equipo) | **Duración:** 21.5 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | HTTP 201 y "Pago confirmado" con su número. Pago CONFIRMADO, recibo PAGADO y saldo de S/ 298.50 | Recibo mientras la entidad responde: EN_PROCESO; HTTP: 201; Mensaje: Pago confirmado. Número de operación: 0000000001.; Pagos creados: 1; Pago: CONFIRMADO; Recibo: PAGADO; Saldo: 298.50 | PASSED |
| F2 | HTTP 201 y "Pago confirmado" con su número. Pago CONFIRMADO, recibo PAGADO y saldo de S/ 298.50 | Recibo mientras la entidad responde: EN_PROCESO; HTTP: 201; Mensaje: Pago confirmado. Número de operación: 0000000001.; Pagos creados: 1; Pago: CONFIRMADO; Recibo: PAGADO; Saldo: 298.50 | PASSED |
| F3 | HTTP 202 y "Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos." Pago PENDIENTE_CONFIRMACION, recibo EN_PROCESO y saldo de S/ 298.50 | Recibo mientras la entidad responde: EN_PROCESO; HTTP: 202; Mensaje: Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos.; Pagos creados: 1; Pago: PENDIENTE_CONFIRMACION; Recibo: EN_PROCESO; Saldo: 298.50 | PASSED |
| F4 | HTTP 202, pago PENDIENTE_CONFIRMACION, recibo EN_PROCESO y saldo de S/ 298.50. La falla queda registrada con fecha y hora de Lima | Recibo mientras la entidad responde: EN_PROCESO; HTTP: 202; Pagos creados: 1; Pago: PENDIENTE_CONFIRMACION; Recibo: EN_PROCESO; Saldo: 298.50; La falla está registrada con detalle: sí; Resultado en el registro: PENDIENTE_CONFIRMACION; Fecha y hora de Lima del registro: 2026-03-31T15:00:00.000-05:00 | PASSED |
| F5 | HTTP 202, pago PENDIENTE_CONFIRMACION, recibo EN_PROCESO y saldo de S/ 298.50. La falla queda registrada con fecha y hora de Lima | Recibo mientras la entidad responde: EN_PROCESO; HTTP: 202; Pagos creados: 1; Pago: PENDIENTE_CONFIRMACION; Recibo: EN_PROCESO; Saldo: 298.50; La falla está registrada con detalle: sí; Resultado en el registro: PENDIENTE_CONFIRMACION; Fecha y hora de Lima del registro: 2026-03-31T15:00:00.000-05:00 | PASSED |
| F6 | HTTP 422 y "La entidad rechazó el pago. No se te cobró." Pago RECHAZADO, recibo PENDIENTE y saldo de S/ 500.00 | Recibo mientras la entidad responde: EN_PROCESO; HTTP: 422; Mensaje: La entidad rechazó el pago. No se te cobró.; Pagos creados: 1; Pago: RECHAZADO; Recibo: PENDIENTE; Saldo: 500.00 | PASSED |
| F7 | HTTP 409 y "Este recibo ya fue pagado o está en proceso." Pago RECHAZADO y saldo de S/ 500.00 | Recibo mientras la entidad responde: EN_PROCESO; HTTP: 409; Mensaje: Este recibo ya fue pagado o está en proceso.; Pagos creados: 1; Pago: RECHAZADO; El recibo no aparece PAGADO con el pago RECHAZADO: sí; Saldo: 500.00 | PASSED |

## Sustituciones de datos

- Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04.
- LUZ-0007 (código 45678905): se usó LUZ-9007, creado en el código 45678905 con S/ 200.00 y como único recibo. En la web LUZ-0007 ya existe en otro código.
- F5: la entidad simulada confirma un monto distinto, pero no permite fijar S/ 20.00 exactos. Se usó su respuesta CONFIRMA_MONTO_DISTINTO.

## Notas

- **F1:** La respuesta llegó en 4919 ms.
- **F2:** La respuesta llegó en 5024 ms.
- **F3:** La respuesta llegó en 5069 ms.
- **F4:** La respuesta llegó en 2012 ms.
- **F4:** Detalle registrado: Falla de la entidad: ERROR_500
- **F5:** La respuesta llegó en 2010 ms.
- **F5:** Detalle registrado: Falla de la entidad: CONFIRMA_MONTO_DISTINTO
- **F6:** La respuesta llegó en 1010 ms.
- **F7:** La respuesta llegó en 1022 ms.
- **F7:** El caso no fija el estado del recibo (V-07). Quedó PENDIENTE.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

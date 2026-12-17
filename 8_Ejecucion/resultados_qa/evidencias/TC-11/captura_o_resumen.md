# TC-11: Exigir que se pague primero el recibo más antiguo, con sus excepciones

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-03 | **Riesgos:** R-10
- **Ejecutado:** 2026-12-16 00:28:40 (hora del equipo) | **Duración:** 11.8 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | A pendiente y más antiguo: HTTP 422 y "Primero paga el recibo de 2026-03." B sigue PENDIENTE y el saldo es S/ 5,000.00 | Estado de A antes: PENDIENTE; HTTP: 422; Mensaje: Primero paga el recibo de 2026-03.; Recibo B: PENDIENTE; Saldo de Adanna: 5000.00; Estado de A después: PENDIENTE; Monto de A después: 90.00 | PASSED |
| F2 | A en proceso por un pago de Luis: HTTP 422 y "El recibo de 2026-03 está en proceso. Espera a que se resuelva." B sigue PENDIENTE y el saldo es S/ 5,000.00 | Pago de A por Luis: HTTP: 202; Estado de A antes: EN_PROCESO; HTTP: 422; Mensaje: El recibo de 2026-03 está en proceso. Espera a que se resuelva.; Recibo B: PENDIENTE; Saldo de Adanna: 5000.00; Estado de A después: EN_PROCESO; Monto de A después: 90.00 | PASSED |
| F3 | A pagado por Luis: HTTP 201. B PAGADO y saldo de S/ 4,918.50 | Pago de A por Luis: HTTP: 201; Estado de A antes: PAGADO; HTTP: 201; Recibo B: PAGADO; Saldo de Adanna: 4918.50; Estado de A después: PAGADO; Monto de A después: 90.00 | PASSED |
| F4 | A de S/ 1,500.01: HTTP 201. B PAGADO y saldo de S/ 4,918.50 | Estado de A antes: PENDIENTE; HTTP: 201; Recibo B: PAGADO; Saldo de Adanna: 4918.50; Estado de A después: PENDIENTE; Monto de A después: 1500.01 | PASSED |
| F5 | A de S/ 0.99: HTTP 201. B PAGADO y saldo de S/ 4,918.50 | Estado de A antes: PENDIENTE; HTTP: 201; Recibo B: PAGADO; Saldo de Adanna: 4918.50; Estado de A después: PENDIENTE; Monto de A después: 0.99 | PASSED |
| F6 | A vence el mismo día que B: HTTP 201. B PAGADO y saldo de S/ 4,918.50 | Estado de A antes: PENDIENTE; HTTP: 201; Recibo B: PAGADO; Saldo de Adanna: 4918.50; Estado de A después: PENDIENTE; Monto de A después: 90.00 | PASSED |
| F7 | A es más nuevo que B: HTTP 201. B PAGADO y saldo de S/ 4,918.50 | Estado de A antes: PENDIENTE; HTTP: 201; Recibo B: PAGADO; Saldo de Adanna: 4918.50; Estado de A después: PENDIENTE; Monto de A después: 90.00 | PASSED |

## Sustituciones de datos

- Recibos A (LUZ-0001) y B (LUZ-0002) del código 45678901: se usaron LUZ-9101 y LUZ-9102, creados en el código 45678931 con el monto, el periodo y el vencimiento de cada fila. En la web, 45678901 tiene un tercer recibo y no se puede cambiar el vencimiento.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

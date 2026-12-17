# TC-18: Impedir que se pague otra vez un recibo mientras se espera a la entidad

- **Resultado:** PASSED
- **Prioridad:** P1 | **Historia:** HU-04 | **Riesgos:** R-01, R-02
- **Ejecutado:** 2026-12-16 00:23:59 (hora del equipo) | **Duración:** 15.5 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | HTTP 409 y "Este recibo ya fue pagado o está en proceso." | Pago inicial: HTTP: 202; HTTP: 409; Mensaje: Este recibo ya fue pagado o está en proceso.; Pagos de LUZ-9007: 1; Pagos recibidos por la entidad: 1; Recibo: EN_PROCESO; Saldo de Adanna: 298.50; Límite usado por Adanna: 200.00; Saldo de Luis: 500.00 | PASSED |
| F2 | HTTP 409 y "Este recibo ya fue pagado o está en proceso." | Pago inicial: HTTP: 202; HTTP: 409; Mensaje: Este recibo ya fue pagado o está en proceso.; Pagos de LUZ-9007: 1; Pagos recibidos por la entidad: 1; Recibo: EN_PROCESO; Saldo de Adanna: 298.50; Límite usado por Adanna: 200.00; Saldo de Luis: 500.00 | PASSED |
| F3 | HTTP 202 con el mismo número y "Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos." | Pago inicial: HTTP: 202; HTTP: 202; Mensaje: Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos.; Número de operación: 0000000001; Pagos de LUZ-9007: 1; Pagos recibidos por la entidad: 1; Recibo: EN_PROCESO; Saldo de Adanna: 298.50; Límite usado por Adanna: 200.00; Saldo de Luis: 500.00 | PASSED |

## Sustituciones de datos

- Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04.
- LUZ-0007 (código 45678905): se usó LUZ-9007, creado en el código 45678905 con S/ 200.00 y como único recibo. En la web LUZ-0007 ya existe en otro código.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

# TC-09: Pedir el código de verificación desde S/ 500.01 y aceptarlo hasta los 90 segundos

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-03 | **Riesgos:** R-06
- **Ejecutado:** 2026-12-16 00:26:20 (hora del equipo) | **Duración:** 5.6 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | HTTP 201 sin pedir código. Saldo de S/ 4,498.51 | HTTP: 201; Mensaje: Pago confirmado. Número de operación: 0000000001.; Saldo: 4498.51; Correos con código: 0 | PASSED |
| F2 | HTTP 201 sin pedir código, porque la comisión no cuenta. Saldo de S/ 4,498.50 | HTTP: 201; Mensaje: Pago confirmado. Número de operación: 0000000001.; Saldo: 4498.50; Correos con código: 0 | PASSED |
| F3 | Primero HTTP 403 y "Ingresa el código de 6 dígitos que enviamos a tu correo."; pago y recibo EN_PROCESO. Luego, con el código correcto a los 10 segundos, HTTP 201, pago CONFIRMADO y saldo de S/ 4,498.49 | HTTP al iniciar el pago: 403; Mensaje al iniciar el pago: Ingresa el código de 6 dígitos que enviamos a tu correo.; Pago mientras espera el código: EN_PROCESO; Recibo mientras espera el código: EN_PROCESO; HTTP con el código correcto a los 10 segundos: 201; Pago: CONFIRMADO; Recibo: PAGADO; Saldo: 4498.49; Límite usado: 500.01; Correos con código enviados a Adanna: 1; Correos con código enviados a otra persona: 0 | PASSED |
| F4 | HTTP 201, pago CONFIRMADO, recibo PAGADO y saldo de S/ 4,098.50 (código correcto a los 89 segundos) | HTTP al iniciar el pago: 403; Mensaje al iniciar el pago: Ingresa el código de 6 dígitos que enviamos a tu correo.; Pago mientras espera el código: EN_PROCESO; Recibo mientras espera el código: EN_PROCESO; HTTP con el código correcto a los 89 segundos: 201; Pago: CONFIRMADO; Recibo: PAGADO; Saldo: 4098.50; Límite usado: 900.00; Correos con código enviados a Adanna: 1; Correos con código enviados a otra persona: 0 | PASSED |
| F5 | HTTP 201, pago CONFIRMADO, recibo PAGADO y saldo de S/ 4,098.50 (código correcto a los 90 segundos) | HTTP al iniciar el pago: 403; Mensaje al iniciar el pago: Ingresa el código de 6 dígitos que enviamos a tu correo.; Pago mientras espera el código: EN_PROCESO; Recibo mientras espera el código: EN_PROCESO; HTTP con el código correcto a los 90 segundos: 201; Pago: CONFIRMADO; Recibo: PAGADO; Saldo: 4098.50; Límite usado: 900.00; Correos con código enviados a Adanna: 1; Correos con código enviados a otra persona: 0 | PASSED |
| F6 | Código correcto a los 91 segundos: HTTP 403 y "Pago rechazado porque el código venció. No se te cobró." Pago RECHAZADO, recibo PENDIENTE, saldo de S/ 5,000.00 y límite usado de S/ 0.00 | HTTP al iniciar el pago: 403; Mensaje al iniciar el pago: Ingresa el código de 6 dígitos que enviamos a tu correo.; Pago mientras espera el código: EN_PROCESO; Recibo mientras espera el código: EN_PROCESO; HTTP: 403; Mensaje: Pago rechazado porque el código venció. No se te cobró.; Pago: RECHAZADO; Recibo: PENDIENTE; Saldo: 5000.00; Límite usado: 0.00; Correos con código enviados a Adanna: 1; Correos con código enviados a otra persona: 0 | PASSED |
| F7 | Código de 5 dígitos a los 10 segundos: HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." El pago sigue EN_PROCESO con 0 intentos usados | HTTP al iniciar el pago: 403; Mensaje al iniciar el pago: Ingresa el código de 6 dígitos que enviamos a tu correo.; Pago mientras espera el código: EN_PROCESO; Recibo mientras espera el código: EN_PROCESO; HTTP: 400; Mensaje: Datos inválidos. Revisa e inténtalo de nuevo.; Pago: EN_PROCESO; Correos con código enviados a Adanna: 1; Correos con código enviados a otra persona: 0; Mensaje tras el primer código incorrecto: Código incorrecto. Intentos restantes: 2. | PASSED |
| DS-19 | Código con una letra a los 10 segundos: HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." El pago sigue EN_PROCESO con 0 intentos usados | HTTP al iniciar el pago: 403; Mensaje al iniciar el pago: Ingresa el código de 6 dígitos que enviamos a tu correo.; Pago mientras espera el código: EN_PROCESO; Recibo mientras espera el código: EN_PROCESO; HTTP: 400; Mensaje: Datos inválidos. Revisa e inténtalo de nuevo.; Pago: EN_PROCESO; Correos con código enviados a Adanna: 1; Correos con código enviados a otra persona: 0; Mensaje tras el primer código incorrecto: Código incorrecto. Intentos restantes: 2. | PASSED |

## Sustituciones de datos

- LUZ-0005 (código 45678903): se usó LUZ-9005, creado como único recibo del código 45678933 con el monto de la fila. En la web, el código 45678903 tiene otro recibo más.

## Notas

- **F7:** Para comprobar que hay 0 intentos usados, se envió después un código incorrecto de 6 dígitos: deben quedar 2 intentos.
- **DS-19:** Para comprobar que hay 0 intentos usados, se envió después un código incorrecto de 6 dígitos: deben quedar 2 intentos.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

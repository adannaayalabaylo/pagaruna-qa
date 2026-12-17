# TC-10: Rechazar el pago al tercer código incorrecto y limitar los pagos fallidos del día

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-03 | **Riesgos:** R-06
- **Ejecutado:** 2026-12-16 00:26:25 (hora del equipo) | **Duración:** 2.6 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | 0 códigos incorrectos previos; enviar uno incorrecto: HTTP 403 y "Código incorrecto. Intentos restantes: 2." Pago y recibo EN_PROCESO | HTTP al iniciar el pago: 403; HTTP: 403; Mensaje: Código incorrecto. Intentos restantes: 2.; Pago: EN_PROCESO; Recibo: EN_PROCESO; El registro no contiene los códigos de verificación: sí; Pagos rechazados por 3 códigos en el registro: 0; Los rechazados tienen usuario y fecha: sí | PASSED |
| F2 | 1 códigos incorrectos previos; enviar uno incorrecto: HTTP 403 y "Código incorrecto. Intentos restantes: 1." Pago y recibo EN_PROCESO | HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; HTTP: 403; Mensaje: Código incorrecto. Intentos restantes: 1.; Pago: EN_PROCESO; Recibo: EN_PROCESO; El registro no contiene los códigos de verificación: sí; Pagos rechazados por 3 códigos en el registro: 0; Los rechazados tienen usuario y fecha: sí | PASSED |
| F3 | 2 códigos incorrectos previos; enviar el correcto: HTTP 201 y "Pago confirmado" con su número. Pago CONFIRMADO, recibo PAGADO y saldo de S/ 4,098.50 | HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; HTTP: 201; Mensaje: Pago confirmado. Número de operación: 0000000001.; Pago: CONFIRMADO; Recibo: PAGADO; Saldo: 4098.50; El registro no contiene los códigos de verificación: sí; Pagos rechazados por 3 códigos en el registro: 0; Los rechazados tienen usuario y fecha: sí | PASSED |
| F4 | 2 códigos incorrectos previos; enviar otro incorrecto: HTTP 403 y "Pago rechazado por 3 códigos incorrectos. No se te cobró." Pago RECHAZADO, recibo PENDIENTE y saldo de S/ 5,000.00 | HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; HTTP: 403; Mensaje: Pago rechazado por 3 códigos incorrectos. No se te cobró.; Pago: RECHAZADO; Recibo: PENDIENTE; Saldo: 5000.00; El registro no contiene los códigos de verificación: sí; Pagos rechazados por 3 códigos en el registro: 1; Los rechazados tienen usuario y fecha: sí | PASSED |
| F5 | Pago ya RECHAZADO; enviar el código correcto: HTTP 422 y "Este pago ya no espera un código." Pago RECHAZADO y saldo de S/ 5,000.00 | HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; Código incorrecto previo 3: HTTP: 403; HTTP: 422; Mensaje: Este pago ya no espera un código.; Pago: RECHAZADO; Saldo: 5000.00; El registro no contiene los códigos de verificación: sí; Pagos rechazados por 3 códigos en el registro: 1; Los rechazados tienen usuario y fecha: sí | PASSED |
| F6 | 2 pagos rechazados hoy; iniciar un pago de S/ 500.01: HTTP 403 y "Ingresa el código de 6 dígitos que enviamos a tu correo." | HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; Código incorrecto previo 3: HTTP: 403; HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; Código incorrecto previo 3: HTTP: 403; HTTP: 403; Mensaje: Ingresa el código de 6 dígitos que enviamos a tu correo.; El registro no contiene los códigos de verificación: sí; Pagos rechazados por 3 códigos en el registro: 2; Los rechazados tienen usuario y fecha: sí | PASSED |
| F7 | 3 pagos rechazados hoy; iniciar un pago de S/ 500.01: HTTP 422 y "Llegaste al máximo de verificaciones fallidas de hoy. Intenta mañana." | HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; Código incorrecto previo 3: HTTP: 403; HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; Código incorrecto previo 3: HTTP: 403; HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; Código incorrecto previo 3: HTTP: 403; HTTP: 422; Mensaje: Llegaste al máximo de verificaciones fallidas de hoy. Intenta mañana.; Saldo: 5000.00; Recibo: PENDIENTE; El registro no contiene los códigos de verificación: sí | PASSED |
| F8 | 3 pagos rechazados hoy; iniciar un pago de S/ 500.00: HTTP 201, porque no necesita código. Saldo de S/ 4,498.50 | HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; Código incorrecto previo 3: HTTP: 403; HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; Código incorrecto previo 3: HTTP: 403; HTTP al iniciar el pago: 403; Código incorrecto previo 1: HTTP: 403; Código incorrecto previo 2: HTTP: 403; Código incorrecto previo 3: HTTP: 403; HTTP: 201; Saldo: 4498.50; El registro no contiene los códigos de verificación: sí; Pagos rechazados por 3 códigos en el registro: 3; Los rechazados tienen usuario y fecha: sí | PASSED |

## Sustituciones de datos

- Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04.
- LUZ-0005 (código 45678903): se usó LUZ-9005, creado como único recibo del código 45678933 con S/ 900.00, o el monto de la fila. En la web, el código 45678903 tiene otro recibo más.

## Notas

- **F5:** El registro guarda además, con HTTP 422, el envío hecho sobre el pago ya rechazado.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

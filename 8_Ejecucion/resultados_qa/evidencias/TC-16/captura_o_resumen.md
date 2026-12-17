# TC-16: Impedir en el servidor los pagos sin permiso, sin código, con monto alterado o con clave inválida

- **Resultado:** PASSED
- **Prioridad:** P1 | **Historia:** HU-03 | **Riesgos:** R-04
- **Ejecutado:** 2026-12-16 00:25:08 (hora del equipo) | **Duración:** 1.1 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | HTTP 401 | HTTP: 401; Pagos creados: 0; Recibo LUZ-9005: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| F2 | HTTP 403 y "No tienes permiso para esta operación." | HTTP: 403; Mensaje: No tienes permiso para esta operación.; Pagos creados: 0; Recibo LUZ-9005: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| F3 | HTTP 403 y "No tienes permiso para esta operación.", porque el rol se revisa antes que el formato | HTTP: 403; Mensaje: No tienes permiso para esta operación.; Pagos creados: 0; Recibo LUZ-9005: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| F4 | HTTP 403 y "Ingresa el código de 6 dígitos que enviamos a tu correo." El pago queda EN_PROCESO, nunca CONFIRMADO, con S/ 901.50 reservados | HTTP: 403; Mensaje: Ingresa el código de 6 dígitos que enviamos a tu correo.; Pago: EN_PROCESO; Saldo (S/ 5,000.00 menos S/ 901.50 reservados): 4098.50; Pagos recibidos por la entidad: 0; Recibo LUZ-9005: EN_PROCESO | PASSED |
| F5 | HTTP 422 y "El monto del recibo cambió. Consulta la deuda otra vez." | HTTP: 422; Mensaje: El monto del recibo cambió. Consulta la deuda otra vez.; Pagos creados: 0; Recibo LUZ-9006: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| F6 | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." No se crea el pago | HTTP: 400; Mensaje: Datos inválidos. Revisa e inténtalo de nuevo.; Pagos creados: 0; Recibo LUZ-9006: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| F7 | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." No se crea el pago | HTTP: 400; Mensaje: Datos inválidos. Revisa e inténtalo de nuevo.; Pagos creados: 0; Recibo LUZ-9006: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| F8 | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." No se crea el pago | HTTP: 400; Mensaje: Datos inválidos. Revisa e inténtalo de nuevo.; Pagos creados: 0; Recibo LUZ-9006: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| F9 | HTTP 404 y "No encontramos ese recibo." | LUZ-9999 en los datos: (nada); HTTP: 404; Mensaje: No encontramos ese recibo.; Pagos creados: 0; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| DS-20 | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." No se crea el pago | HTTP: 400; Mensaje: Datos inválidos. Revisa e inténtalo de nuevo.; Pagos creados: 0; Recibo LUZ-9006: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0; HTTP: 400; Mensaje: Datos inválidos. Revisa e inténtalo de nuevo.; Pagos creados: 0; Recibo LUZ-9006: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| DS-26 | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." No se crea el pago | HTTP: 400; Mensaje: Datos inválidos. Revisa e inténtalo de nuevo.; Pagos creados: 0; Recibo LUZ-9006: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| DS-28 | HTTP 422 y "El monto del recibo cambió. Consulta la deuda otra vez." El saldo no sube: sigue en S/ 5,000.00 | HTTP: 422; Mensaje: El monto del recibo cambió. Consulta la deuda otra vez.; Pagos creados: 0; Recibo LUZ-9006: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| DS-29 | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." No se crea el pago. No se redondea a 480.00 | HTTP: 400; Mensaje: Datos inválidos. Revisa e inténtalo de nuevo.; Pagos creados: 0; Recibo LUZ-9006: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |
| DS-30 | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." No se crea el pago. No se redondea a 480.00 | HTTP: 400; Mensaje: Datos inválidos. Revisa e inténtalo de nuevo.; Pagos creados: 0; Recibo LUZ-9006: PENDIENTE; Saldo de Adanna: 5000.00; Pagos recibidos por la entidad: 0 | PASSED |

## Sustituciones de datos

- LUZ-0005 (código 45678903): se usó LUZ-9005, creado como único recibo del código 45678933 con S/ 900.00. En la web, el código 45678903 tiene otro recibo más.
- LUZ-0006 (código 45678904, S/ 480.00): se usó LUZ-9006, creado como único recibo del código 45678934 con S/ 480.00.

## Notas

- **DS-20:** El valor 48O.00 se envió de dos formas: tal cual en el cuerpo y como texto entre comillas.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

# TC-04: Validar el largo y el formato del código de cliente según la entidad

- **Resultado:** PASSED
- **Prioridad:** P4 | **Historia:** HU-02 | **Riesgos:** R-16
- **Ejecutado:** 2026-12-16 00:30:35 (hora del equipo) | **Duración:** 1.2 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | LUZ, código "4567890" (7 dígitos): HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas | HTTP: 400; Mensaje: El código debe tener 8 dígitos.; Llamadas a la entidad: 0; No muestra recibos ni nombre: sí | PASSED |
| F2 | LUZ, código "45678901" (8 dígitos): HTTP 200. La entidad recibe 1 llamada | HTTP: 200; Llamadas a la entidad: 1; Código en la respuesta: 45678901; Trae recibos: sí | PASSED |
| F3 | LUZ, código "456789012" (9 dígitos): HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas | HTTP: 400; Mensaje: El código debe tener 8 dígitos.; Llamadas a la entidad: 0; No muestra recibos ni nombre: sí | PASSED |
| F4 | INT, código "123456789" (9 dígitos): HTTP 400 y "El código debe tener 10 dígitos." La entidad recibe 0 llamadas | HTTP: 400; Mensaje: El código debe tener 10 dígitos.; Llamadas a la entidad: 0; No muestra recibos ni nombre: sí | PASSED |
| F5 | INT, código "1234567890" (10 dígitos): HTTP 200. La entidad recibe 1 llamada | HTTP: 200; Llamadas a la entidad: 1; Código en la respuesta: 1234567890; Trae recibos: sí | PASSED |
| F6 | INT, código "12345678901" (11 dígitos): HTTP 400 y "El código debe tener 10 dígitos." La entidad recibe 0 llamadas | HTTP: 400; Mensaje: El código debe tener 10 dígitos.; Llamadas a la entidad: 0; No muestra recibos ni nombre: sí | PASSED |
| F7 | AGU, código "4567890" (7 dígitos): HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas | HTTP: 400; Mensaje: El código debe tener 8 dígitos.; Llamadas a la entidad: 0; No muestra recibos ni nombre: sí | PASSED |
| F8 | EDU, código "001234567" (9 dígitos): HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas | HTTP: 400; Mensaje: El código debe tener 8 dígitos.; Llamadas a la entidad: 0; No muestra recibos ni nombre: sí | PASSED |
| F9 | LUZ, código "4567890A" (con una letra): HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas | HTTP: 400; Mensaje: El código debe tener 8 dígitos.; Llamadas a la entidad: 0; No muestra recibos ni nombre: sí | PASSED |
| F10 | LUZ, código "" (vacío): HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas | HTTP: 400; Mensaje: El código debe tener 8 dígitos.; Llamadas a la entidad: 0; No muestra recibos ni nombre: sí | PASSED |
| F11 | LUZ, código " 45678901 " (con un espacio a cada lado): HTTP 200. La entidad recibe 1 llamada | HTTP: 200; Llamadas a la entidad: 1; Código en la respuesta: 45678901; Trae recibos: sí | PASSED |
| DS-04 | LUZ, código "4567 8901" (con un espacio en el medio): HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas | HTTP: 400; Mensaje: El código debe tener 8 dígitos.; Llamadas a la entidad: 0; No muestra recibos ni nombre: sí | PASSED |
| DS-13 | LUZ, código "4567890😀" (con un emoji): HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas | HTTP: 400; Mensaje: El código debe tener 8 dígitos.; Llamadas a la entidad: 0; No muestra recibos ni nombre: sí | PASSED |

## Sustituciones de datos

Ninguna.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

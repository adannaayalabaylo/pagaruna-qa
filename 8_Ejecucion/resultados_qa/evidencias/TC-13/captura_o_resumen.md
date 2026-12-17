# TC-13: Cobrar solo si el saldo cubre el recibo y la comisión, sin dejarlo negativo

- **Resultado:** PASSED
- **Prioridad:** P1 | **Historia:** HU-03 | **Riesgos:** R-03
- **Ejecutado:** 2026-12-16 00:24:56 (hora del equipo) | **Duración:** 3.3 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | HTTP 422 y "Tu saldo no alcanza. Necesitas S/ 121.50 y tienes S/ 121.49." Saldo de S/ 121.49 y recibo PENDIENTE | HTTP: 422; Mensaje: Tu saldo no alcanza. Necesitas S/ 121.50 y tienes S/ 121.49.; Saldo: 121.49; Recibo: PENDIENTE; Registros de pago o intento: 1; Cada registro tiene usuario, fecha y resultado: sí | PASSED |
| F2 | HTTP 201. Saldo de S/ 0.00 y recibo PAGADO | HTTP: 201; Saldo: 0.00; Recibo: PAGADO; Registros de pago o intento: 1; Cada registro tiene usuario, fecha y resultado: sí; Resultado registrado: CONFIRMADO | PASSED |
| F3 | HTTP 201. Saldo de S/ 0.01 y recibo PAGADO | HTTP: 201; Saldo: 0.01; Recibo: PAGADO; Registros de pago o intento: 1; Cada registro tiene usuario, fecha y resultado: sí; Resultado registrado: CONFIRMADO | PASSED |
| F4 | Uno responde HTTP 201 y el otro HTTP 422 con "Tu saldo no alcanza. Necesitas S/ 201.50 y tienes S/ 98.50." Saldo de S/ 98.50 y un solo recibo PAGADO | Los envíos salieron con 100 ms de diferencia o menos: sí; Códigos HTTP de los envíos: 201 y 422; Mensaje del HTTP 422: Tu saldo no alcanza. Necesitas S/ 201.50 y tienes S/ 98.50.; Saldo: 98.50; Recibos PAGADO: 1; Registros de pago o intento: 2; Cada registro tiene usuario, fecha y resultado: sí | PASSED |

## Sustituciones de datos

- F4, LUZ-0007 (código 45678905): se usó LUZ-9007, creado en el código 45678905 con S/ 200.00 y como único recibo. En la web LUZ-0007 ya existe en otro código.
- F4, AGU-0002 (código 45678902): se usó AGU-0003, que en la web es el único recibo de ese código y vale lo mismo, S/ 200.00.
- LUZ-0004 es de 2026-04 en la web, no de 2026-03. Su código, monto y estado son los del caso.

## Notas

- **F4:** Envíos simultáneos en hilos distintos. Diferencia entre sus inicios: 0 ms.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

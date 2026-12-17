# TC-12: Respetar el límite diario de S/ 3,000.00 en hora de Lima, también con dos pagos a la vez

- **Resultado:** PASSED
- **Prioridad:** P1 | **Historia:** HU-03 | **Riesgos:** R-03
- **Ejecutado:** 2026-12-16 00:24:59 (hora del equipo) | **Duración:** 8.9 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | HTTP 201. Límite usado de S/ 2,999.99 | Pago de preparación 1: HTTP: 201; Pago de preparación 2: HTTP: 201; Pago de preparación 3: HTTP: 201; Pago de preparación 4: HTTP: 201; Pago de preparación 5: HTTP: 201; Límite usado antes: 2500.00; HTTP: 201; Límite usado: 2999.99; Ningún día pasa de S/ 3,000.00: sí | PASSED |
| F2 | HTTP 201. Límite usado de S/ 3,000.00; la comisión no suma | Pago de preparación 1: HTTP: 201; Pago de preparación 2: HTTP: 201; Pago de preparación 3: HTTP: 201; Pago de preparación 4: HTTP: 201; Pago de preparación 5: HTTP: 201; Límite usado antes: 2500.00; HTTP: 201; Límite usado: 3000.00; Ningún día pasa de S/ 3,000.00: sí | PASSED |
| F3 | HTTP 422 y "Superas tu límite diario. Hoy puedes pagar hasta S/ 500.00." Límite usado de S/ 2,500.00 y saldo de S/ 5,000.00 | Pago de preparación 1: HTTP: 201; Pago de preparación 2: HTTP: 201; Pago de preparación 3: HTTP: 201; Pago de preparación 4: HTTP: 201; Pago de preparación 5: HTTP: 201; Límite usado antes: 2500.00; HTTP: 422; Mensaje: Superas tu límite diario. Hoy puedes pagar hasta S/ 500.00.; Límite usado: 2500.00; Saldo: 5000.00; Ningún día pasa de S/ 3,000.00: sí | PASSED |
| F4 | Pago del 2026-03-31 a las 19:00:01: HTTP 422 y "Superas tu límite diario. Hoy puedes pagar hasta S/ 0.00." | Pago de preparación 1: HTTP: 201; Pago de preparación 2: HTTP: 201; Pago de preparación 3: HTTP: 201; Pago de preparación 4: HTTP: 201; Pago de preparación 5: HTTP: 201; Pago de preparación 6: HTTP: 201; Límite usado antes: 3000.00; HTTP: 422; Mensaje: Superas tu límite diario. Hoy puedes pagar hasta S/ 0.00.; Límite usado: 3000.00; Ningún día pasa de S/ 3,000.00: sí | PASSED |
| F5 | Pago del 2026-03-31 a las 23:59:59: HTTP 422 y "Superas tu límite diario. Hoy puedes pagar hasta S/ 0.00." | Pago de preparación 1: HTTP: 201; Pago de preparación 2: HTTP: 201; Pago de preparación 3: HTTP: 201; Pago de preparación 4: HTTP: 201; Pago de preparación 5: HTTP: 201; Pago de preparación 6: HTTP: 201; Límite usado antes: 3000.00; HTTP: 422; Mensaje: Superas tu límite diario. Hoy puedes pagar hasta S/ 0.00.; Límite usado: 3000.00; Ningún día pasa de S/ 3,000.00: sí | PASSED |
| F6 | Pago del 2026-04-01 a las 00:00:00: HTTP 201. Límite usado el 2026-04-01 de S/ 100.00 | Pago de preparación 1: HTTP: 201; Pago de preparación 2: HTTP: 201; Pago de preparación 3: HTTP: 201; Pago de preparación 4: HTTP: 201; Pago de preparación 5: HTTP: 201; Pago de preparación 6: HTTP: 201; HTTP: 201; Límite usado el 2026-04-01: 100.00; Límite usado el 2026-03-31: 3000.00; Ningún día pasa de S/ 3,000.00: sí | PASSED |
| F7 | Iniciado a las 23:59:58 y confirmado el 2026-04-01 a las 00:00:02: HTTP 201. Límite usado de S/ 100.00 el 2026-03-31 y de S/ 0.00 el 2026-04-01 | HTTP: 201; Inicio: 2026-03-31T23:59:58; Confirmación: 2026-04-01T00:00:02; Límite usado el 2026-03-31: 100.00; Límite usado el 2026-04-01: 0; Ningún día pasa de S/ 3,000.00: sí | PASSED |
| F8 | Uno responde HTTP 201 y el otro HTTP 422 con "Superas tu límite diario. Hoy puedes pagar hasta S/ 100.00." Límite usado de S/ 2,900.00 | Pago de preparación 1: HTTP: 201; Pago de preparación 2: HTTP: 201; Pago de preparación 3: HTTP: 201; Pago de preparación 4: HTTP: 201; Pago de preparación 5: HTTP: 201; Pago de preparación final: HTTP: 201; Límite usado antes: 2700.00; Los envíos salieron con 100 ms de diferencia o menos: sí; Códigos HTTP de los envíos: 201 y 422; Mensaje del HTTP 422: Superas tu límite diario. Hoy puedes pagar hasta S/ 100.00.; Límite usado: 2900.00; Ningún día pasa de S/ 3,000.00: sí | PASSED |

## Sustituciones de datos

- LUZ-0005 (código 45678903): se usó LUZ-9005, creado como único recibo del código 45678933 con el monto de la fila. En la web, el código 45678903 tiene otro recibo más.
- F8, AGU-0002 (código 45678902): se usó AGU-0003, del mismo código y monto.
- El límite ya usado se preparó con pagos reales de hasta S/ 500.00. Después el saldo se volvió a poner en S/ 5,000.00.

## Notas

- **F8:** Envíos simultáneos en hilos distintos. Diferencia entre sus inicios: 0 ms.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

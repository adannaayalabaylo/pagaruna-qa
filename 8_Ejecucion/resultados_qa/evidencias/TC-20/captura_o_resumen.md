# TC-20: Ver, buscar y descargar solo los pagos propios, en páginas de 10

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-05 | **Riesgos:** R-08, R-15
- **Ejecutado:** 2026-12-16 00:27:13 (hora del equipo) | **Duración:** 26.0 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | 11 pagos, página 1: HTTP 200, 10 pagos y 2 páginas en total. El más reciente va primero | Sofía paga LUZ-0001: HTTP: 201; Luis paga LUZ-0002: HTTP: 201; Pago de preparación 1: HTTP: 201; Pago de preparación 2: HTTP: 201; Pago de preparación 3: HTTP: 201; Pago de preparación 4: HTTP: 201; Pago de preparación 5: HTTP: 201; Pago de preparación 6: HTTP: 201; Pago de preparación 7: HTTP: 201; Pago de preparación 8: HTTP: 201; Pago de preparación 9: HTTP: 201; Pago de preparación 10: HTTP: 201; Pago de preparación 11: HTTP: 201; La respuesta no contiene LUZ-0002 de Luis: sí; HTTP: 200; Pagos en la página: 10; Páginas en total: 2; Primer pago: LUZ-6011; Orden del más reciente al más antiguo: sí | PASSED |
| F2 | 11 pagos, página 2: HTTP 200 y 1 pago, el más antiguo | Sofía paga LUZ-0001: HTTP: 201; Luis paga LUZ-0002: HTTP: 201; Pago de preparación 1: HTTP: 201; Pago de preparación 2: HTTP: 201; Pago de preparación 3: HTTP: 201; Pago de preparación 4: HTTP: 201; Pago de preparación 5: HTTP: 201; Pago de preparación 6: HTTP: 201; Pago de preparación 7: HTTP: 201; Pago de preparación 8: HTTP: 201; Pago de preparación 9: HTTP: 201; Pago de preparación 10: HTTP: 201; Pago de preparación 11: HTTP: 201; La respuesta no contiene LUZ-0002 de Luis: sí; HTTP: 200; Pagos en la página: 1; Pago: LUZ-6001 | PASSED |
| F3 | 10 pagos, página 1: HTTP 200, 10 pagos y 1 página en total | Sofía paga LUZ-0001: HTTP: 201; Luis paga LUZ-0002: HTTP: 201; Pago de preparación 1: HTTP: 201; Pago de preparación 2: HTTP: 201; Pago de preparación 3: HTTP: 201; Pago de preparación 4: HTTP: 201; Pago de preparación 5: HTTP: 201; Pago de preparación 6: HTTP: 201; Pago de preparación 7: HTTP: 201; Pago de preparación 8: HTTP: 201; Pago de preparación 9: HTTP: 201; Pago de preparación 10: HTTP: 201; La respuesta no contiene LUZ-0002 de Luis: sí; HTTP: 200; Pagos en la página: 10; Páginas en total: 1 | PASSED |
| F4 | 0 pagos, página 1: HTTP 200 y "Todavía no tienes pagos." | Sofía paga LUZ-0001: HTTP: 201; Luis paga LUZ-0002: HTTP: 201; La respuesta no contiene LUZ-0002 de Luis: sí; HTTP: 200; Mensaje: Todavía no tienes pagos.; Pagos en la página: 0 | PASSED |
| F5 | LUZ del 2026-03-30: HTTP 200 y 1 pago con número, Luz Andina, LUZ-0004, S/ 120.00, comisión de S/ 1.50, fecha, hora de Lima y estado | Pago de LUZ-0004 el 2026-03-30: HTTP: 201; Pago de AGU-0001 el 2026-03-31: HTTP: 201; Sofía paga LUZ-0001: HTTP: 201; Luis paga LUZ-0002: HTTP: 201; La respuesta no contiene LUZ-0002 de Luis: sí; HTTP: 200; Pagos encontrados: 1; Número: 0000000001; Entidad: Luz Andina; Recibo: LUZ-0004; Monto: 120.00; Comisión: 1.50; Fecha y hora de Lima: 2026-03-30T15:00:00.000-05:00; Estado: CONFIRMADO | PASSED |
| F6 | LUZ del 2026-03-31: HTTP 200 y "No encontramos pagos con esos datos." | Pago de LUZ-0004 el 2026-03-30: HTTP: 201; Pago de AGU-0001 el 2026-03-31: HTTP: 201; Sofía paga LUZ-0001: HTTP: 201; Luis paga LUZ-0002: HTTP: 201; La respuesta no contiene LUZ-0002 de Luis: sí; HTTP: 200; Mensaje: No encontramos pagos con esos datos.; Pagos encontrados: 0 | PASSED |
| F7 | Desde 2026-04-01 hasta 2026-03-31: HTTP 400 y "Revisa las fechas: la inicial no puede ser posterior a la final." | Pago de LUZ-0004 el 2026-03-30: HTTP: 201; Pago de AGU-0001 el 2026-03-31: HTTP: 201; Sofía paga LUZ-0001: HTTP: 201; Luis paga LUZ-0002: HTTP: 201; La respuesta no contiene LUZ-0002 de Luis: sí; HTTP: 400; Mensaje: Revisa las fechas: la inicial no puede ser posterior a la final. | PASSED |
| F8 | Luis pide el pago de Adanna: HTTP 404 y "No encontramos ese pago." | Pago de LUZ-0004 el 2026-03-30: HTTP: 201; Pago de AGU-0001 el 2026-03-31: HTTP: 201; Sofía paga LUZ-0001: HTTP: 201; Luis paga LUZ-0002: HTTP: 201; HTTP: 404; Mensaje: No encontramos ese pago.; No muestra ningún dato del pago: sí | PASSED |
| F9 | Luis pide la constancia de Adanna: HTTP 404 y "No encontramos ese pago." | Pago de LUZ-0004 el 2026-03-30: HTTP: 201; Pago de AGU-0001 el 2026-03-31: HTTP: 201; Sofía paga LUZ-0001: HTTP: 201; Luis paga LUZ-0002: HTTP: 201; HTTP: 404; Mensaje: No encontramos ese pago.; No muestra ningún dato del pago: sí | PASSED |
| F10 | Sin sesión, el pago de Adanna: HTTP 401 | Pago de LUZ-0004 el 2026-03-30: HTTP: 201; Pago de AGU-0001 el 2026-03-31: HTTP: 201; Sofía paga LUZ-0001: HTTP: 201; Luis paga LUZ-0002: HTTP: 201; HTTP: 401; No muestra ningún dato del pago: sí | PASSED |

## Sustituciones de datos

- Números 0000000123 y 0000000124: la web asignó 0000000001 a LUZ-0004 y 0000000002 a AGU-0001, como permite CP-04.
- AGU-0001: se ajustó su monto a S/ 45.00.
- F1, F2 y F3: los pagos de Adanna son de los recibos LUZ-6001 en adelante, uno por minuto. Para que Luis pueda pagar LUZ-0002, Sofía pagó antes LUZ-0001, que es más antiguo.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

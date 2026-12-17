# TC-15: Cobrar una sola vez cuando dos usuarios pagan el mismo recibo a la vez

- **Resultado:** PASSED
- **Prioridad:** P1 | **Historia:** HU-03 | **Riesgos:** R-01
- **Ejecutado:** 2026-12-16 00:23:33 (hora del equipo) | **Duración:** 4.2 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | Uno responde HTTP 201 y el otro HTTP 409 con "Este recibo ya fue pagado o está en proceso." Quien pagó queda con S/ 4,878.50 y el otro con S/ 5,000.00 | Los envíos salieron con 100 ms de diferencia o menos: sí; Códigos HTTP de los envíos: 201 y 409; Mensaje del HTTP 409: Este recibo ya fue pagado o está en proceso.; Saldo de quien pagó (Adanna): 4878.50; Saldo del otro (Luis): 5000.00; Pagos CONFIRMADO de LUZ-0004: 1; Total descontado entre las cuentas: 121.50; Pagos recibidos por la entidad: 1; Recibo LUZ-0004: PAGADO | PASSED |
| F2 | Un envío responde HTTP 201 y el otro HTTP 409 con "Este recibo ya fue pagado o está en proceso." Adanna queda con S/ 4,878.50 | Los envíos salieron con 100 ms de diferencia o menos: sí; Códigos HTTP de los envíos: 201 y 409; Mensaje del HTTP 409: Este recibo ya fue pagado o está en proceso.; Saldo de Adanna: 4878.50; Pagos CONFIRMADO de LUZ-0004: 1; Total descontado entre las cuentas: 121.50; Pagos recibidos por la entidad: 1; Recibo LUZ-0004: PAGADO | PASSED |
| F3 | HTTP 409 y "Este recibo ya fue pagado o está en proceso." Adanna queda con S/ 5,000.00 | Pago previo de Luis: HTTP: 201; HTTP: 409; Mensaje: Este recibo ya fue pagado o está en proceso.; Saldo de Adanna: 5000.00; Pagos CONFIRMADO de LUZ-0004: 1; Total descontado entre las cuentas: 121.50; Pagos recibidos por la entidad: 1; Recibo LUZ-0004: PAGADO | PASSED |

## Sustituciones de datos

- LUZ-0004 es de 2026-04 en la web, no de 2026-03. Su código, monto y estado son los del caso.

## Notas

- **F1:** Envíos simultáneos en hilos distintos. Diferencia entre sus inicios: 0 ms.
- **F2:** Las dos pestañas se representan con dos sesiones de Adanna.
- **F2:** Envíos simultáneos en hilos distintos. Diferencia entre sus inicios: 0 ms.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

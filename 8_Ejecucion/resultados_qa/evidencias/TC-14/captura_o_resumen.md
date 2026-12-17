# TC-14: Cobrar una sola vez cuando el cliente hace doble clic en "Pagar" o la web reintenta

- **Resultado:** PASSED
- **Prioridad:** P1 | **Historia:** HU-03 | **Riesgos:** R-01
- **Ejecutado:** 2026-12-16 00:23:24 (hora del equipo) | **Duración:** 8.8 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | El botón se desactiva con el primer clic. La pantalla muestra "Pago confirmado" con su número una sola vez. 1 solo pago y saldo de S/ 4,878.50 | Los 2 clics se hicieron en menos de 100 ms: sí; El botón Pagar quedó desactivado: sí; Veces que aparece el mensaje en pantalla: 1; Pagos de LUZ-0004 en PagaRuna: 1; Pagos recibidos por la entidad LUZ: 1; Saldo de Adanna: 4878.50 | PASSED |
| F2 | Ambos envíos responden HTTP 201 con el mismo número. 1 solo pago y saldo de S/ 4,878.50 | Los envíos salieron con 100 ms de diferencia o menos: sí; Códigos HTTP de los envíos: 201 y 201; Número del envío 1: 0000000001; Número del envío 2: 0000000001; Pagos de LUZ-0004 en PagaRuna: 1; Pagos recibidos por la entidad LUZ: 1; Saldo de Adanna: 4878.50 | PASSED |
| F3 | La web reintenta con la misma clave: HTTP 201 con el mismo número. 1 solo pago y saldo de S/ 4,878.50 | Recibo antes del reintento: PAGADO; HTTP: 201; Mensaje: Pago confirmado. Número de operación: 0000000001.; Pagos de LUZ-0004 en PagaRuna: 1; Pagos recibidos por la entidad LUZ: 1; Saldo de Adanna: 4878.50 | PASSED |
| F4 | HTTP 422 y "Esta solicitud ya se usó en otro pago. Empieza de nuevo." AGU-0001 sigue PENDIENTE | Primer pago con la clave: HTTP: 201; HTTP: 422; Mensaje: Esta solicitud ya se usó en otro pago. Empieza de nuevo.; Recibo AGU-0001: PENDIENTE; Pagos de LUZ-0004 en PagaRuna: 1; Pagos recibidos por la entidad LUZ: 1; Saldo de Adanna: 4878.50; Pagos recibidos por la entidad AGU: 0 | PASSED |

## Sustituciones de datos

- Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04.
- AGU-0001: se ajustó su monto a S/ 45.00. En la web su código tiene además AGU-0002, más nuevo, que no influye.
- LUZ-0004 es de 2026-04 en la web, no de 2026-03. Su código, monto y estado son los del caso.

## Notas

- **F1:** Los 2 clics se hicieron en 4 ms.
- **F1:** Envíos de pago que hizo el navegador: 1.
- **F2:** Envíos simultáneos en hilos distintos. Diferencia entre sus inicios: 0 ms.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución
- **F1:** [F1_1_antes.png](F1_1_antes.png) — Pantalla de pago antes de los 2 clics
- **F1:** [F1_2_tras_clics.png](F1_2_tras_clics.png) — Botón desactivado después de los 2 clics
- **F1:** [F1_3_final.png](F1_3_final.png) — Resultado del pago

Contraseñas, tokens y códigos de verificación aparecen como `***`.

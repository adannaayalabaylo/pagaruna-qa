# TC-25: Devolver el dinero una sola vez si el mismo pago se anula dos veces

- **Resultado:** PASSED
- **Prioridad:** P1 | **Historia:** HU-06 | **Riesgos:** R-05
- **Ejecutado:** 2026-12-16 00:26:06 (hora del equipo) | **Duración:** 14.3 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | Uno recibe HTTP 200 y el otro HTTP 422 con "Solo se pueden anular pagos confirmados." 1 sola devolución de S/ 301.50 | Pago de las 10:00:00: HTTP: 201; Límite usado antes: 300.00; Los envíos salieron con 100 ms de diferencia o menos: sí; Códigos HTTP de los envíos: 200 y 422; Mensaje del HTTP 422: Solo se pueden anular pagos confirmados.; Pago: ANULADO; Recibo: PENDIENTE; Saldo de Adanna: 401.50; Límite usado: 0.00; Avisos de anulación a Adanna: 1; Pedidos de anulación registrados: 2; Anulaciones con resultado ANULADO en el registro: 1; Anulaciones recibidas por la entidad: 1 | PASSED |
| F2 | Un pedido recibe HTTP 200 y, si sale un segundo pedido, HTTP 422 con "Solo se pueden anular pagos confirmados." 1 sola devolución de S/ 301.50 | Pago de las 10:00:00: HTTP: 201; Límite usado antes: 300.00; Los 2 clics se hicieron en menos de 100 ms: sí; Pedidos con HTTP 200: 1; Si hubo un segundo pedido, recibió HTTP 422 con el mensaje exacto: sí; Pago: ANULADO; Recibo: PENDIENTE; Saldo de Adanna: 401.50; Límite usado: 0.00; Avisos de anulación a Adanna: 1; Pedidos de anulación registrados: 1; Anulaciones con resultado ANULADO en el registro: 1; Anulaciones recibidas por la entidad: 1 | PASSED |
| F3 | HTTP 422 y "Solo se pueden anular pagos confirmados." 1 sola devolución de S/ 301.50 | Pago de las 10:00:00: HTTP: 201; Límite usado antes: 300.00; Pago al cortarse la red: ANULADO; HTTP del segundo "Anular": 422; Mensaje del segundo "Anular": Solo se pueden anular pagos confirmados.; La pantalla muestra el mensaje: sí; Pago: ANULADO; Recibo: PENDIENTE; Saldo de Adanna: 401.50; Límite usado: 0.00; Avisos de anulación a Adanna: 1; Pedidos de anulación registrados: 2; Anulaciones con resultado ANULADO en el registro: 1; Anulaciones recibidas por la entidad: 1 | PASSED |

## Sustituciones de datos

- Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04.
- LUZ-0008 (código 45678906): se usó LUZ-9008, creado en el código 45678906 con S/ 300.00, periodo 2026-03 y el mismo vencimiento. En la web LUZ-0008 ya existe en otro código.

## Notas

- **F1:** Envíos simultáneos en hilos distintos. Diferencia entre sus inicios: 0 ms.
- **F2:** Los 2 clics se hicieron en 3 ms.
- **F2:** El navegador envió 1 pedido(s) de anulación.
- **F3:** El servidor aceptó la anulación y la respuesta se cortó en el navegador (conexión reiniciada).

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución
- **F2:** [F2_1_antes.png](F2_1_antes.png) — Pago encontrado y motivo escrito, antes de anular
- **F2:** [F2_2_tras_clics.png](F2_2_tras_clics.png) — Pantalla después de los 2 clics
- **F2:** [F2_3_final.png](F2_3_final.png) — Resultado de la anulación
- **F3:** [F3_1_antes.png](F3_1_antes.png) — Pago encontrado y motivo escrito, antes de anular
- **F3:** [F3_2_corte.png](F3_2_corte.png) — Pantalla tras el corte de red
- **F3:** [F3_3_reintento.png](F3_3_reintento.png) — Resultado del segundo Anular

Contraseñas, tokens y códigos de verificación aparecen como `***`.

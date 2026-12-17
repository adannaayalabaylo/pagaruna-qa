# TC-08: Pagar solo recibos de S/ 1.00 a S/ 1,500.00 y mostrar "Págalo en la entidad" en los demás

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-03 | **Riesgos:** R-12
- **Ejecutado:** 2026-12-16 00:29:42 (hora del equipo) | **Duración:** 25.1 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | S/ 0.00: Sin botón "Pagar" y con el texto "Págalo en la entidad". Envío directo: HTTP 422 y "Págalo en la entidad". Saldo de S/ 5,000.00 | Botón Pagar: no; Texto "Págalo en la entidad" en pantalla: sí; HTTP: 422; Mensaje: Págalo en la entidad; Recibo: PENDIENTE; Saldo: 5000.00; Pagos creados: 0 | PASSED |
| F2 | S/ 0.99: Sin botón "Pagar" y con el texto "Págalo en la entidad". Envío directo: HTTP 422 y "Págalo en la entidad". Saldo de S/ 5,000.00 | Botón Pagar: no; Texto "Págalo en la entidad" en pantalla: sí; HTTP: 422; Mensaje: Págalo en la entidad; Recibo: PENDIENTE; Saldo: 5000.00; Pagos creados: 0 | PASSED |
| F3 | S/ 1.00: Con botón "Pagar". HTTP 201, recibo PAGADO y saldo de S/ 4,997.50 | Botón Pagar: sí; Texto "Págalo en la entidad" en pantalla: no; HTTP: 201; Mensaje: Pago confirmado. Número de operación: 0000000001.; Recibo: PAGADO; Saldo: 4997.50 | PASSED |
| F4 | S/ 1.01: Con botón "Pagar". HTTP 201, recibo PAGADO y saldo de S/ 4,997.49 | Botón Pagar: sí; Texto "Págalo en la entidad" en pantalla: no; HTTP: 201; Mensaje: Pago confirmado. Número de operación: 0000000001.; Recibo: PAGADO; Saldo: 4997.49 | PASSED |
| F5 | S/ 1,499.99: Con botón "Pagar". HTTP 403 que pide el código; con el código correcto, HTTP 201, recibo PAGADO y saldo de S/ 3,498.51 | Botón Pagar: sí; Texto "Págalo en la entidad" en pantalla: no; HTTP: 403; Mensaje: Ingresa el código de 6 dígitos que enviamos a tu correo.; HTTP con el código correcto: 201; Recibo: PAGADO; Saldo: 3498.51 | PASSED |
| F6 | S/ 1,500.00: Con botón "Pagar". HTTP 403 que pide el código; con el código correcto, HTTP 201, recibo PAGADO y saldo de S/ 3,498.50 | Botón Pagar: sí; Texto "Págalo en la entidad" en pantalla: no; HTTP: 403; Mensaje: Ingresa el código de 6 dígitos que enviamos a tu correo.; HTTP con el código correcto: 201; Recibo: PAGADO; Saldo: 3498.50 | PASSED |
| F7 | S/ 1,500.01: Sin botón "Pagar" y con el texto "Págalo en la entidad". Envío directo: HTTP 422 y "Págalo en la entidad". Saldo de S/ 5,000.00 | Botón Pagar: no; Texto "Págalo en la entidad" en pantalla: sí; HTTP: 422; Mensaje: Págalo en la entidad; Recibo: PENDIENTE; Saldo: 5000.00; Pagos creados: 0 | PASSED |
| DS-27 | S/ -5.00: Sin botón "Pagar" y con el texto "Págalo en la entidad". Envío directo: HTTP 422 y "Págalo en la entidad". Saldo de S/ 5,000.00 | Botón Pagar: no; Texto "Págalo en la entidad" en pantalla: sí; HTTP: 422; Mensaje: Págalo en la entidad; Recibo: PENDIENTE; Saldo: 5000.00; Pagos creados: 0 | PASSED |

## Sustituciones de datos

- LUZ-0004 es de 2026-04 en la web, no de 2026-03. Su código, monto y estado son los del caso. Su monto se ajustó al de cada fila.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución
- **F1:** [F1_deuda.png](F1_deuda.png) — Recibo LUZ-0004 por S/ 0.00
- **F2:** [F2_deuda.png](F2_deuda.png) — Recibo LUZ-0004 por S/ 0.99
- **F3:** [F3_deuda.png](F3_deuda.png) — Recibo LUZ-0004 por S/ 1.00
- **F4:** [F4_deuda.png](F4_deuda.png) — Recibo LUZ-0004 por S/ 1.01
- **F5:** [F5_deuda.png](F5_deuda.png) — Recibo LUZ-0004 por S/ 1499.99
- **F6:** [F6_deuda.png](F6_deuda.png) — Recibo LUZ-0004 por S/ 1500.00
- **F7:** [F7_deuda.png](F7_deuda.png) — Recibo LUZ-0004 por S/ 1500.01
- **DS-27:** [DS-27_deuda.png](DS-27_deuda.png) — Recibo LUZ-0004 por S/ -5.00

Contraseñas, tokens y códigos de verificación aparecen como `***`.

# TC-03: Vencer la sesión a los 15:00 minutos sin actividad y no aceptar una sesión cerrada

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-01 | **Riesgos:** R-09
- **Ejecutado:** 2026-12-16 00:27:41 (hora del equipo) | **Duración:** 59.7 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | Sin actividad desde hace 14:59: HTTP 200 y se muestra el historial | HTTP: 200; La respuesta trae el historial: sí | PASSED |
| F2 | Sin actividad desde hace 15:00: HTTP 401 y "Tu sesión terminó. Ingresa de nuevo." | HTTP: 401; Mensaje: Tu sesión terminó. Ingresa de nuevo.; No muestra ningún pago: sí | PASSED |
| F3 | Sin actividad desde hace 15:01: HTTP 401 y "Tu sesión terminó. Ingresa de nuevo." | HTTP: 401; Mensaje: Tu sesión terminó. Ingresa de nuevo.; No muestra ningún pago: sí | PASSED |
| F4 | Sesión cerrada: HTTP 401 y "Tu sesión terminó. Ingresa de nuevo." | Cierre de sesión: HTTP: 200; HTTP: 401; Mensaje: Tu sesión terminó. Ingresa de nuevo.; No muestra ningún pago: sí | PASSED |
| F5 | Página de estado que se actualizó sola durante 15:00 minutos, sin clics: HTTP 401 y "Tu sesión terminó. Ingresa de nuevo." | Actualización automática en el minuto 14:59: HTTP: 200; La página se actualizó sola: sí; Actualizaciones automáticas con HTTP 200: 11; HTTP al pulsar Ver historial: 401; Mensaje: Tu sesión terminó. Ingresa de nuevo.; La pantalla muestra el mensaje: sí; No muestra ningún pago: sí | PASSED |

## Sustituciones de datos

Ninguna.

## Notas

- **F5:** La página hizo 11 actualizaciones automáticas, 0 de ellas después del minuto 10. El reloj avanzó de minuto en minuto, sin clics ni envíos.
- **F5:** El pago se revirtió en el minuto 10:00 y la página dejó de actualizarse. Por eso se envió además una actualización automática directa, con la misma sesión, en el minuto 14:59.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución
- **F5:** [F5_1_estado.png](F5_1_estado.png) — Página de estado del pago, que se actualiza sola
- **F5:** [F5_2_minuto_1459.png](F5_2_minuto_1459.png) — Página de estado en el minuto 14:59
- **F5:** [F5_3_sesion.png](F5_3_sesion.png) — Pantalla después de pulsar Ver historial

Contraseñas, tokens y códigos de verificación aparecen como `***`.

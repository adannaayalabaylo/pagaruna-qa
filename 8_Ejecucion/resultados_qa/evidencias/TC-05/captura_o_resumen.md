# TC-05: Mostrar la deuda con el nombre enmascarado y distinguir sin deuda, código inexistente y entidad caída

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-02 | **Riesgos:** R-07
- **Ejecutado:** 2026-12-16 00:26:28 (hora del equipo) | **Duración:** 44.1 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | HTTP 200. Orden: LUZ-0001, LUZ-0002, LUZ-0003, cada uno con número, periodo, vencimiento y monto. Aparece "Rosa M." y no aparece "Muestra" | HTTP: 200; La respuesta no trae el nombre completo: sí; Recibos en orden: LUZ-0001 2026-03 2026-04-15 90.00; LUZ-0002 2026-04 2026-05-15 80.00; LUZ-0003 2026-05 2026-06-15 75.00; ; Titular: Rosa M.; La pantalla no muestra el nombre completo: sí; La pantalla muestra los 3 recibos en ese orden: sí; La pantalla muestra Rosa M.: sí | PASSED |
| F2 | HTTP 200. La entidad recibe el código con sus ceros. Aparece "Rosa Ñ." y no aparece "Ñahui" | HTTP: 200; La respuesta no trae el nombre completo: sí; Titular: Rosa Ñ.; Código en la respuesta: 00123499; Recibo devuelto: EDU-9001; Llamadas a la entidad: 1; La pantalla no muestra el nombre completo: sí; La pantalla muestra Rosa Ñ.: sí | PASSED |
| F3 | HTTP 404 y "No encontramos ese código de cliente." | HTTP: 404; Mensaje: No encontramos ese código de cliente.; La respuesta no trae el nombre completo: sí; La pantalla no muestra el nombre completo: sí; La pantalla muestra el mensaje: sí | PASSED |
| F4 | HTTP 200 y "Este código no tiene recibos pendientes." No aparece ningún nombre | HTTP: 200; Mensaje: Este código no tiene recibos pendientes.; La respuesta no trae el nombre completo: sí; Titular en la respuesta: (nada); La pantalla no muestra el nombre completo: sí; La pantalla muestra el mensaje: sí; La pantalla no muestra un titular: sí | PASSED |
| F5 | HTTP 200 y "El recibo de 2026-03 está en proceso de pago." No se identifica a Luis | Pago de Luis: HTTP: 202; HTTP: 200; La respuesta no trae el nombre completo: sí; La respuesta trae el mensaje exacto: sí; La respuesta no identifica a Luis: sí; La pantalla no muestra el nombre completo: sí; La pantalla muestra el mensaje: sí; La pantalla no identifica a Luis: sí | PASSED |
| F6 | La entidad responde a los 5.0 segundos: HTTP 200 y se muestra AGU-0001 | HTTP: 200; La respuesta no trae el nombre completo: sí; Primer recibo: AGU-0001; Monto: 45.00; La pantalla no muestra el nombre completo: sí; La pantalla muestra AGU-0001: sí | PASSED |
| F7 | La entidad responde a los 5.1 segundos: HTTP 503 y "Servicio no disponible". No aparece "Este código no tiene recibos pendientes." | HTTP: 503; Mensaje: Servicio no disponible; La respuesta no trae el nombre completo: sí; No aparece el mensaje de código sin deuda: sí; La pantalla no muestra el nombre completo: sí; La pantalla muestra el mensaje: sí; La pantalla no dice que no hay deuda: sí | PASSED |

## Sustituciones de datos

- EDU 00123456 (titular Rosa María Ñahui, EDU-0001 de S/ 60.00): en la web ese código es de otro titular y no se puede cambiar. Se creó EDU 00123499, también con ceros a la izquierda, con el mismo titular, periodo, vencimiento y monto (EDU-9001).
- AGU-0001: se ajustó su monto a S/ 45.00. En la web su código tiene además AGU-0002, que también aparece en la lista.

## Notas

- **F2:** La herramienta de QA no muestra el código que recibió la entidad. Se comprobó de forma indirecta: respondió 1 llamada con el recibo de ese código.
- **F6:** La respuesta llegó en 5018 ms.
- **F7:** La respuesta llegó en 5080 ms.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución
- **F1:** [F1_pantalla.png](F1_pantalla.png) — Deuda de LUZ 45678901
- **F2:** [F2_pantalla.png](F2_pantalla.png) — Deuda de EDU 00123499
- **F3:** [F3_pantalla.png](F3_pantalla.png) — Código que no existe
- **F4:** [F4_pantalla.png](F4_pantalla.png) — Código sin deuda
- **F5:** [F5_pantalla.png](F5_pantalla.png) — Recibo en proceso por otra persona
- **F6:** [F6_pantalla.png](F6_pantalla.png) — La entidad respondió a los 5.0 segundos
- **F7:** [F7_pantalla.png](F7_pantalla.png) — La entidad no respondió a tiempo

Contraseñas, tokens y códigos de verificación aparecen como `***`.

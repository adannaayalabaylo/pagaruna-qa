# TC-06: Limitar a 20 consultas por minuto y a 20 códigos distintos por día, sumando todas las sesiones

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-02 | **Riesgos:** R-07
- **Ejecutado:** 2026-12-16 00:27:12 (hora del equipo) | **Duración:** 1.2 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | La consulta número 20 en 60 segundos: HTTP 200 | Consultas previas con HTTP 200 (10 en la sesión A y 9 en la B): 19; HTTP: 200; La respuesta trae recibos: sí | PASSED |
| F2 | La consulta número 21 en 60 segundos: HTTP 429 y "Hiciste demasiadas consultas. Espera un minuto." | Consultas previas con HTTP 200 (10 en la sesión A y 10 en la B): 20; HTTP: 429; Mensaje: Hiciste demasiadas consultas. Espera un minuto.; La respuesta no trae recibos ni nombres: sí | PASSED |
| F3 | 20 consultas a las 10:00:59 y otra a las 10:01:00: HTTP 429 y "Hiciste demasiadas consultas. Espera un minuto." | Consultas previas con HTTP 200 (10 en la sesión A y 10 en la B): 20; HTTP: 429; Mensaje: Hiciste demasiadas consultas. Espera un minuto.; La respuesta no trae recibos ni nombres: sí | PASSED |
| F4 | El código distinto número 20 del día: HTTP 200 | Consultas previas con HTTP 200 (10 en la sesión A y 9 en la B): 19; HTTP: 200; La respuesta trae recibos: sí | PASSED |
| F5 | El código distinto número 21 del día: HTTP 429 y "Llegaste al máximo de códigos por hoy. Vuelve mañana." | Consultas previas con HTTP 200 (10 en la sesión A y 10 en la B): 20; HTTP: 429; Mensaje: Llegaste al máximo de códigos por hoy. Vuelve mañana.; La respuesta no trae recibos ni nombres: sí | PASSED |
| F6 | Con 20 códigos distintos hoy, repetir 45678901: HTTP 200 | Consultas previas con HTTP 200 (10 en la sesión A y 10 en la B): 20; HTTP: 200; La respuesta trae recibos: sí | PASSED |

## Sustituciones de datos

- Los códigos 45678905 a 45678921 no existen en la web, salvo 45678909. Se crearon con un recibo cada uno. 45678909 existe y no tiene deuda.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

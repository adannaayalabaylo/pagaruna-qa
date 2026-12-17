# TC-02: Bloquear la cuenta al quinto fallo y desbloquearla a los 15:00 minutos exactos

- **Resultado:** PASSED
- **Prioridad:** P2 | **Historia:** HU-01 | **Riesgos:** R-09
- **Ejecutado:** 2026-12-16 00:27:39 (hora del equipo) | **Duración:** 1.4 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | Cuarto fallo: HTTP 401 y "Correo o contraseña incorrectos." La cuenta no se bloquea | Fallo previo 1: HTTP: 401; Fallo previo 2: HTTP: 401; Fallo previo 3: HTTP: 401; HTTP: 401; Mensaje: Correo o contraseña incorrectos.; Cuenta bloqueada: no; Fallos contados: 4 | PASSED |
| F2 | Quinto fallo: HTTP 401 y "Correo o contraseña incorrectos." La cuenta queda bloqueada | Fallo previo 1: HTTP: 401; Fallo previo 2: HTTP: 401; Fallo previo 3: HTTP: 401; Fallo previo 4: HTTP: 401; HTTP: 401; Mensaje: Correo o contraseña incorrectos.; Bloqueada hasta: 2026-03-31T10:15:00.000-05:00 | PASSED |
| F3 | Sexto intento: HTTP 423 y "Demasiados intentos. Espera 15 minutos y vuelve a intentarlo." | Fallo previo 1: HTTP: 401; Fallo previo 2: HTTP: 401; Fallo previo 3: HTTP: 401; Fallo previo 4: HTTP: 401; Fallo previo 5: HTTP: 401; HTTP: 423; Mensaje: Demasiados intentos. Espera 15 minutos y vuelve a intentarlo. | PASSED |
| F4 | Correo que no existe, quinto fallo: HTTP 401 y "Correo o contraseña incorrectos." | Fallo previo 1: HTTP: 401; Fallo previo 2: HTTP: 401; Fallo previo 3: HTTP: 401; Fallo previo 4: HTTP: 401; HTTP: 401; Mensaje: Correo o contraseña incorrectos.; Respuesta igual a la de F2, con un correo que existe: 401{"mensaje":"Correo o contraseña incorrectos."} | PASSED |
| F5 | Correo que no existe, sexto intento: HTTP 423 y "Demasiados intentos. Espera 15 minutos y vuelve a intentarlo." | Fallo previo 1: HTTP: 401; Fallo previo 2: HTTP: 401; Fallo previo 3: HTTP: 401; Fallo previo 4: HTTP: 401; Fallo previo 5: HTTP: 401; HTTP: 423; Mensaje: Demasiados intentos. Espera 15 minutos y vuelve a intentarlo.; Respuesta igual a la de F3, con un correo que existe: 423{"mensaje":"Demasiados intentos. Espera 15 minutos y vuelve a intentarlo."} | PASSED |
| F6 | 4 fallos previos y contraseña correcta: HTTP 200. La cuenta de fallos vuelve a 0 | Fallo previo 1: HTTP: 401; Fallo previo 2: HTTP: 401; Fallo previo 3: HTTP: 401; Fallo previo 4: HTTP: 401; HTTP: 200; Fallos contados: 0 | PASSED |
| F7 | Bloqueada hace 14:59, contraseña correcta: HTTP 423 y "Demasiados intentos. Espera 15 minutos y vuelve a intentarlo." | Fallo previo 1: HTTP: 401; Fallo previo 2: HTTP: 401; Fallo previo 3: HTTP: 401; Fallo previo 4: HTTP: 401; Fallo previo 5: HTTP: 401; HTTP: 423; Mensaje: Demasiados intentos. Espera 15 minutos y vuelve a intentarlo. | PASSED |
| F8 | Bloqueada hace 15:00, con un intento extra en el minuto 08:00, contraseña correcta: HTTP 200 | Fallo previo 1: HTTP: 401; Fallo previo 2: HTTP: 401; Fallo previo 3: HTTP: 401; Fallo previo 4: HTTP: 401; Fallo previo 5: HTTP: 401; Intento extra en el minuto 08:00: HTTP: 423; HTTP: 200; Se creó la sesión: sí | PASSED |
| F9 | Bloqueada hace 15:01, contraseña correcta: HTTP 200 | Fallo previo 1: HTTP: 401; Fallo previo 2: HTTP: 401; Fallo previo 3: HTTP: 401; Fallo previo 4: HTTP: 401; Fallo previo 5: HTTP: 401; HTTP: 200; Se creó la sesión: sí | PASSED |

## Sustituciones de datos

Ninguna.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

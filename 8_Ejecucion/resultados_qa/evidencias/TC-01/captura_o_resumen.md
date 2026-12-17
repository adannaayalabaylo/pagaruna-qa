# TC-01: Ingresar con datos correctos y rechazar los incorrectos sin revelar si el correo existe

- **Resultado:** PASSED
- **Prioridad:** P3 | **Historia:** HU-01 | **Riesgos:** R-14
- **Ejecutado:** 2026-12-16 00:30:35 (hora del equipo) | **Duración:** 0.2 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | Correo con espacios y mayúsculas, contraseña correcta: HTTP 200. Se crea una sesión con rol Cliente | HTTP: 200; Se creó una sesión: sí; Rol: CLIENTE; La sesión funciona: HTTP de la cuenta: 200 | PASSED |
| F2 | Contraseña incorrecta: HTTP 401 y "Correo o contraseña incorrectos." | HTTP: 401; Mensaje: Correo o contraseña incorrectos.; Se creó una sesión: no | PASSED |
| F3 | Correo que no existe: HTTP 401 y "Correo o contraseña incorrectos." | HTTP: 401; Mensaje: Correo o contraseña incorrectos.; Se creó una sesión: no; Respuesta igual a la de F2: 401 {"mensaje":"Correo o contraseña incorrectos."} | PASSED |
| F4 | Intento de inyección en el correo: HTTP 401 y "Correo o contraseña incorrectos." | HTTP: 401; Mensaje: Correo o contraseña incorrectos.; Se creó una sesión: no; Respuesta igual a la de F2: 401 {"mensaje":"Correo o contraseña incorrectos."} | PASSED |
| F5 | Correo vacío: HTTP 400 y "Ingresa tu correo y tu contraseña." | HTTP: 400; Mensaje: Ingresa tu correo y tu contraseña.; Se creó una sesión: no | PASSED |
| F6 | Contraseña vacía: HTTP 400 y "Ingresa tu correo y tu contraseña." | HTTP: 400; Mensaje: Ingresa tu correo y tu contraseña.; Se creó una sesión: no | PASSED |
| F7 | Supervisor con contraseña correcta: HTTP 200. Se crea una sesión con rol Supervisor | HTTP: 200; Se creó una sesión: sí; Rol: SUPERVISOR | PASSED |
| DS-02 | Contraseña correcta con un espacio a cada lado: HTTP 401 y "Correo o contraseña incorrectos." | HTTP: 401; Mensaje: Correo o contraseña incorrectos.; Se creó una sesión: no | PASSED |
| DS-12 | Contraseña con un emoji: HTTP 401 y "Correo o contraseña incorrectos." | HTTP: 401; Mensaje: Correo o contraseña incorrectos.; Se creó una sesión: no | PASSED |

## Sustituciones de datos

- Contraseña: se usó la de la guía de Desarrollo, como permite CP-02. DS-02 usa esa misma contraseña con un espacio a cada lado.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

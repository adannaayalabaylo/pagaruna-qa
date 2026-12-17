# TC-19: Resolver cada pago sin confirmar en 10 minutos como máximo y devolver el dinero una sola vez

- **Resultado:** PASSED
- **Prioridad:** P1 | **Historia:** HU-04 | **Riesgos:** R-02
- **Ejecutado:** 2026-12-16 00:24:14 (hora del equipo) | **Duración:** 41.5 s
- **Ambiente:** QA, http://localhost:8080

## Resultado por fila

| Fila | Esperado | Obtenido | Resultado |
|---|---|---|---|
| F1 | 03:00, confirma: CONFIRMADO, recibo PAGADO, saldo de S/ 298.50 y límite usado de S/ 200.00. "Pago confirmado" con su número | Pago inicial: HTTP: 202; Saldo durante la espera: 298.50; Límite usado durante la espera: 200.00; HTTP del pago: 200; Pago: CONFIRMADO; Mensaje: Pago confirmado. Número de operación: 0000000001.; Recibo: PAGADO; Saldo: 298.50; Límite usado el 2026-03-31: 200.00; Avisos al correo de Adanna: 1; El aviso trae el número 0000000001 y el estado CONFIRMADO: sí; El aviso no trae saldo ni nombre del titular: sí | PASSED |
| F2 | 06:00, no lo recibió: REVERTIDO, recibo PENDIENTE, saldo de S/ 500.00 y límite usado de S/ 0.00. "La entidad no confirmó tu pago. Te devolvimos S/ 201.50." | Pago inicial: HTTP: 202; Saldo durante la espera: 298.50; Límite usado durante la espera: 200.00; HTTP del pago: 200; Pago: REVERTIDO; Mensaje: La entidad no confirmó tu pago. Te devolvimos S/ 201.50.; Recibo: PENDIENTE; Saldo: 500.00; Límite usado el 2026-03-31: 0.00; Avisos al correo de Adanna: 1; El aviso trae el número 0000000001 y el estado REVERTIDO: sí; El aviso no trae saldo ni nombre del titular: sí | PASSED |
| F3 | 09:59, confirma: CONFIRMADO, recibo PAGADO y saldo de S/ 298.50. "Pago confirmado" con su número | Pago inicial: HTTP: 202; Saldo durante la espera: 298.50; Límite usado durante la espera: 200.00; HTTP del pago: 200; Pago: CONFIRMADO; Mensaje: Pago confirmado. Número de operación: 0000000001.; Recibo: PAGADO; Saldo: 298.50; Límite usado el 2026-03-31: 200.00; Avisos al correo de Adanna: 1; El aviso trae el número 0000000001 y el estado CONFIRMADO: sí; El aviso no trae saldo ni nombre del titular: sí | PASSED |
| F4 | 09:59, sin respuesta: PENDIENTE_CONFIRMACION, recibo EN_PROCESO y saldo de S/ 298.50. "Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos." | Pago inicial: HTTP: 202; Saldo durante la espera: 298.50; Límite usado durante la espera: 200.00; HTTP del pago: 200; Pago: PENDIENTE_CONFIRMACION; Mensaje: Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos.; Recibo: EN_PROCESO; Saldo: 298.50; Límite usado el 2026-03-31: 200.00; Avisos al correo de Adanna: 0 | PASSED |
| F5 | 10:00, sin respuesta: REVERTIDO, recibo PENDIENTE y saldo de S/ 500.00. "La entidad no confirmó tu pago. Te devolvimos S/ 201.50." | Pago inicial: HTTP: 202; Saldo durante la espera: 298.50; Límite usado durante la espera: 200.00; HTTP del pago: 200; Pago: REVERTIDO; Mensaje: La entidad no confirmó tu pago. Te devolvimos S/ 201.50.; Recibo: PENDIENTE; Saldo: 500.00; Límite usado el 2026-03-31: 0.00; Avisos al correo de Adanna: 1; El aviso trae el número 0000000001 y el estado REVERTIDO: sí; El aviso no trae saldo ni nombre del titular: sí; Hora de la reversión en el registro: 2026-03-31T15:10:00.000-05:00 | PASSED |
| F6 | 10:00 exactos, la confirmación llega en el mismo instante que la reversión: un solo estado final, REVERTIDO. Recibo PENDIENTE, saldo de S/ 500.00 y 1 aviso a la entidad | Pago inicial: HTTP: 202; Saldo durante la espera: 298.50; Límite usado durante la espera: 200.00; HTTP del pago: 200; Pago: REVERTIDO; Mensaje: La entidad no confirmó tu pago. Te devolvimos S/ 201.50.; Recibo: PENDIENTE; Saldo: 500.00; Límite usado el 2026-03-31: 0.00; Avisos al correo de Adanna: 1; El aviso trae el número 0000000001 y el estado REVERTIDO: sí; El aviso no trae saldo ni nombre del titular: sí; Avisos a la entidad: 1; Estados finales en el registro: 1 | PASSED |
| F7 | 10:01, confirma un pago ya revertido: sigue REVERTIDO y el saldo sigue en S/ 500.00. 1 aviso a la entidad y 1 registro para revisión con su número | Pago inicial: HTTP: 202; Saldo durante la espera: 298.50; Límite usado durante la espera: 200.00; Saldo en el minuto 10:00: 500.00; HTTP del pago: 200; Pago: REVERTIDO; Mensaje: La entidad no confirmó tu pago. Te devolvimos S/ 201.50.; Recibo: PENDIENTE; Saldo: 500.00; Límite usado el 2026-03-31: 0.00; Avisos al correo de Adanna: 1; El aviso trae el número 0000000001 y el estado REVERTIDO: sí; El aviso no trae saldo ni nombre del titular: sí; Avisos a la entidad: 1; Registros para revisión: 1; Número en el registro para revisión: 0000000001 | PASSED |
| F8 | Iniciado el 2026-03-31 a las 23:58:00 y revertido el 2026-04-01 a las 00:08:05: REVERTIDO y saldo de S/ 500.00. Se liberan S/ 200.00 del 2026-03-31; el límite del 2026-04-01 no cambia | Pago inicial: HTTP: 202; Límite usado el 2026-03-31 durante la espera: 200.00; Recibo a las 00:08:04: EN_PROCESO; HTTP del pago: 200; Pago: REVERTIDO; Mensaje: La entidad no confirmó tu pago. Te devolvimos S/ 201.50.; Recibo: PENDIENTE; Saldo: 500.00; Límite usado el 2026-03-31: 0.00; Avisos al correo de Adanna: 1; El aviso trae el número 0000000001 y el estado REVERTIDO: sí; El aviso no trae saldo ni nombre del titular: sí; Límite usado el 2026-04-01: 0; Segundo de la reversión en el registro: 2026-04-01T00:08:05 | PASSED |

## Sustituciones de datos

- Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04.
- LUZ-0007 (código 45678905): se usó LUZ-9007, creado en el código 45678905 con S/ 200.00 y como único recibo. En la web LUZ-0007 ya existe en otro código.

## Notas

- **F6:** La entidad se configuró para confirmar a los 600 segundos exactos. Con el reloj congelado, la confirmación y el plazo de 10:00 caen en el mismo instante.

## Archivos

- [request_response.json](request_response.json): peticiones, respuestas y comprobaciones
- [consola_logs.txt](consola_logs.txt): salida de la ejecución

Contraseñas, tokens y códigos de verificación aparecen como `***`.

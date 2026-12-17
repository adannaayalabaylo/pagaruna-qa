# Última ejecución de las pruebas automatizadas

- **Inicio:** 16/12/2026, 10:49:21 p. m.
- **Duración:** 182 s
- **Resultado:** 112 PASSED, 0 FAILED, 0 BLOCKED

| Archivo | Prueba | Resultado | Tiempo |
|---|---|---|---|
| api/estados-seguridad.spec.ts | TC-02 F1: el cuarto fallo no bloquea la cuenta | PASSED | 0.3 s |
| api/estados-seguridad.spec.ts | TC-02 F2 y F3: el quinto fallo bloquea y el sexto intento responde 423 (adanna.prueba@example.com) | PASSED | 0.3 s |
| api/estados-seguridad.spec.ts | TC-02 F4 y F5: el quinto fallo bloquea y el sexto intento responde 423 (nadie@example.com) | PASSED | 0.3 s |
| api/estados-seguridad.spec.ts | TC-02 F6: un ingreso correcto devuelve la cuenta de fallos a 0 | PASSED | 0.2 s |
| api/estados-seguridad.spec.ts | TC-02 F7: 899 segundos después del bloqueo responde 423 | PASSED | 0.3 s |
| api/estados-seguridad.spec.ts | TC-02 F9: 901 segundos después del bloqueo responde 200 | PASSED | 0.3 s |
| api/estados-seguridad.spec.ts | TC-02 F8: a los 15:00 se desbloquea aunque hubo un intento en el minuto 08:00 | PASSED | 0.3 s |
| api/estados-seguridad.spec.ts | TC-03 F1: a los 14:59 sin actividad la sesión sigue activa | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-03 F2: a los 900 segundos sin actividad la sesión vence | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-03 F3: a los 901 segundos sin actividad la sesión vence | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-03 F4: una sesión cerrada no se puede usar | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-16 F1: sin sesión responde 401 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-16 F2: con rol Supervisor responde 403 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-16 F3: con rol Supervisor y sin Idempotency-Key responde 403 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-16 F5: recibo de S/ 480.00 enviado por S/ 1.00 responde 422 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-16 F6: sin Idempotency-Key responde 400 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-16 F7: Idempotency-Key 12345 responde 400 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-16 F8: Idempotency-Key UUID v1 responde 400 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-16 F9: recibo que no existe responde 404 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-16 F4: sin el código de verificación el pago no se confirma | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-17 F1: confirma a los 4.9 s deja el pago CONFIRMADO | PASSED | 5.0 s |
| api/estados-seguridad.spec.ts | TC-17 F2: confirma a los 5.0 s deja el pago CONFIRMADO | PASSED | 5.1 s |
| api/estados-seguridad.spec.ts | TC-17 F3: confirma a los 5.1 s deja el pago PENDIENTE_CONFIRMACION | PASSED | 5.2 s |
| api/estados-seguridad.spec.ts | TC-17 F4: error 500 a los 2 s deja el pago PENDIENTE_CONFIRMACION | PASSED | 2.1 s |
| api/estados-seguridad.spec.ts | TC-17 F5: confirma otro monto a los 2 s deja el pago PENDIENTE_CONFIRMACION | PASSED | 2.1 s |
| api/estados-seguridad.spec.ts | TC-17 F6: rechaza en 1 s deja el pago RECHAZADO | PASSED | 1.1 s |
| api/estados-seguridad.spec.ts | TC-17 F7: rechaza porque ya estaba pagado deja el pago RECHAZADO | PASSED | 1.1 s |
| api/estados-seguridad.spec.ts | TC-19 F1: la entidad confirma a los 03:00 | PASSED | 5.3 s |
| api/estados-seguridad.spec.ts | TC-19 F2: la entidad no recibió el pago, a los 06:00 | PASSED | 5.2 s |
| api/estados-seguridad.spec.ts | TC-19 F3: la entidad confirma a los 09:59 | PASSED | 5.2 s |
| api/estados-seguridad.spec.ts | TC-19 F4: a los 09:59 sin respuesta sigue pendiente | PASSED | 5.2 s |
| api/estados-seguridad.spec.ts | TC-19 F5: a los 10:00 sin respuesta se revierte | PASSED | 5.2 s |
| api/estados-seguridad.spec.ts | TC-19 F6: la confirmación llega en el mismo instante que la reversión | PASSED | 5.2 s |
| api/estados-seguridad.spec.ts | TC-19 F7: una confirmación a los 10:01 no cambia un pago revertido | PASSED | 5.3 s |
| api/estados-seguridad.spec.ts | TC-19 F8: un pago que cruza la medianoche libera el límite del día en que empezó | PASSED | 5.2 s |
| api/estados-seguridad.spec.ts | TC-20 F8: el detalle del pago de otro cliente responde 404 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-20 F9: la constancia del pago de otro cliente responde 404 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-20 F10: sin sesión responde 401 | PASSED | 0.1 s |
| api/estados-seguridad.spec.ts | TC-22 F1: sin sesión responde 401 | PASSED | 0.2 s |
| api/estados-seguridad.spec.ts | TC-22 F2: el cliente que pagó responde 403 | PASSED | 0.2 s |
| api/estados-seguridad.spec.ts | TC-22 F3: otro cliente responde 403 | PASSED | 0.2 s |
| api/estados-seguridad.spec.ts | TC-22 F4: motivo de 9 letras responde 400 | PASSED | 0.2 s |
| api/estados-seguridad.spec.ts | TC-22 F5: motivo de 9 letras y un espacio responde 400 | PASSED | 0.2 s |
| api/estados-seguridad.spec.ts | TC-22 F6: motivo de 10 letras responde 200 | PASSED | 1.2 s |
| api/estados-seguridad.spec.ts | TC-22 F7: motivo de 200 letras responde 200 | PASSED | 1.2 s |
| api/estados-seguridad.spec.ts | TC-22 F8: motivo de 201 letras responde 400 | PASSED | 0.2 s |
| api/estados-seguridad.spec.ts | TC-22 F9: no se anula un pago PENDIENTE_CONFIRMACION | PASSED | 0.2 s |
| api/estados-seguridad.spec.ts | TC-24 F1: acepta a los 4.9 s responde 200 | PASSED | 5.1 s |
| api/estados-seguridad.spec.ts | TC-24 F2: acepta a los 5.0 s responde 200 | PASSED | 5.2 s |
| api/estados-seguridad.spec.ts | TC-24 F3: acepta tarde, a los 5.1 s responde 503 | PASSED | 5.3 s |
| api/estados-seguridad.spec.ts | TC-24 F4: no acepta responde 422 | PASSED | 1.2 s |
| api/estados-seguridad.spec.ts | TC-24 F5: error 500 responde 503 | PASSED | 1.2 s |
| api/idempotencia-concurrencia.spec.ts | TC-14 F2: dos envíos a la vez con la misma clave devuelven el mismo pago | PASSED | 1.1 s |
| api/idempotencia-concurrencia.spec.ts | TC-14 F3: reintento después de un corte de red | PASSED | 1.1 s |
| api/idempotencia-concurrencia.spec.ts | TC-14 F4: la clave de un pago no sirve para otro recibo | PASSED | 1.1 s |
| api/idempotencia-concurrencia.spec.ts | TC-15 F1: dos usuarios a la vez | PASSED | 1.1 s |
| api/idempotencia-concurrencia.spec.ts | TC-15 F2: el mismo usuario en dos pestañas a la vez | PASSED | 1.1 s |
| api/idempotencia-concurrencia.spec.ts | TC-15 F3: el recibo ya lo pagó otro usuario | PASSED | 1.1 s |
| api/idempotencia-concurrencia.spec.ts | TC-18 F1: el mismo usuario con otra clave responde 409 | PASSED | 5.2 s |
| api/idempotencia-concurrencia.spec.ts | TC-18 F2: otro usuario responde 409 | PASSED | 5.2 s |
| api/idempotencia-concurrencia.spec.ts | TC-18 F3: reintento con la misma clave responde 202 | PASSED | 5.2 s |
| api/idempotencia-concurrencia.spec.ts | TC-25 F1: dos Supervisores a la vez | PASSED | 2.3 s |
| api/idempotencia-concurrencia.spec.ts | TC-25 F3: reintento después de un corte de red | PASSED | 2.2 s |
| api/limite-diario.spec.ts | TC-12 F1: con S/ 2,500.00 usados se puede pagar S/ 499.99 | PASSED | 1.1 s |
| api/limite-diario.spec.ts | TC-12 F2: con S/ 2,500.00 usados se puede pagar S/ 500.00 | PASSED | 1.2 s |
| api/limite-diario.spec.ts | TC-12 F3: con S/ 2,500.00 usados no se puede pagar S/ 500.01 | PASSED | 0.1 s |
| api/limite-diario.spec.ts | TC-12 F4: con el límite usado no se puede pagar a las 19:00:01 de Lima | PASSED | 0.1 s |
| api/limite-diario.spec.ts | TC-12 F5: con el límite usado no se puede pagar a las 23:59:59 de Lima | PASSED | 0.1 s |
| api/limite-diario.spec.ts | TC-12 F6: el límite se renueva a las 00:00:00 de Lima | PASSED | 1.2 s |
| api/limite-diario.spec.ts | TC-12 F7: un pago confirmado después de medianoche cuenta para el día en que empezó | PASSED | 4.1 s |
| api/limite-diario.spec.ts | TC-12 F8: dos pagos a la vez no pasan el límite | PASSED | 1.2 s |
| api/montos.spec.ts | TC-08 F1: un recibo de S/ 0.00 no se paga en PagaRuna | PASSED | 0.3 s |
| api/montos.spec.ts | TC-08 F2: un recibo de S/ 0.99 no se paga en PagaRuna | PASSED | 0.3 s |
| api/montos.spec.ts | TC-08 F3: un recibo de S/ 1.00 se paga | PASSED | 1.3 s |
| api/montos.spec.ts | TC-08 F4: un recibo de S/ 1.01 se paga | PASSED | 1.3 s |
| api/montos.spec.ts | TC-08 F5: un recibo de S/ 1499.99 se paga | PASSED | 1.3 s |
| api/montos.spec.ts | TC-08 F6: un recibo de S/ 1500.00 se paga | PASSED | 1.3 s |
| api/montos.spec.ts | TC-08 F7: un recibo de S/ 1500.01 no se paga en PagaRuna | PASSED | 0.3 s |
| api/montos.spec.ts | TC-13 F1: pagar S/ 120.00 con saldo de S/ 121.49 responde 422 | PASSED | 0.1 s |
| api/montos.spec.ts | TC-13 F2: pagar S/ 120.00 con saldo de S/ 121.50 responde 201 | PASSED | 1.1 s |
| api/montos.spec.ts | TC-13 F3: pagar S/ 120.00 con saldo de S/ 121.51 responde 201 | PASSED | 1.1 s |
| api/montos.spec.ts | TC-13 F4: dos pagos a la vez no dejan el saldo negativo | PASSED | 1.1 s |
| api/segundo-factor.spec.ts | TC-09 F1: S/ 499.99 no pide código | PASSED | 1.1 s |
| api/segundo-factor.spec.ts | TC-09 F2: S/ 500.00 no pide código | PASSED | 1.1 s |
| api/segundo-factor.spec.ts | TC-09 F3: S/ 500.01 pide código y se confirma con el correcto | PASSED | 1.1 s |
| api/segundo-factor.spec.ts | TC-09 F4: el código vale a los 89 segundos | PASSED | 1.1 s |
| api/segundo-factor.spec.ts | TC-09 F5: el código vale a los 90 segundos | PASSED | 1.1 s |
| api/segundo-factor.spec.ts | TC-09 F6: el código vence a los 91 segundos | PASSED | 0.1 s |
| api/segundo-factor.spec.ts | TC-09 F7: un código de 5 dígitos no gasta intentos | PASSED | 0.1 s |
| api/segundo-factor.spec.ts | TC-10 F1: con 0 error(es) previo(s), otro error deja 2 | PASSED | 0.1 s |
| api/segundo-factor.spec.ts | TC-10 F2: con 1 error(es) previo(s), otro error deja 1 | PASSED | 0.1 s |
| api/segundo-factor.spec.ts | TC-10 F3: con 2 errores previos el código correcto confirma el pago | PASSED | 1.1 s |
| api/segundo-factor.spec.ts | TC-10 F4 y F5: el tercer error rechaza el pago y ya no acepta códigos | PASSED | 0.1 s |
| api/segundo-factor.spec.ts | TC-10 F6: con 2 pagos rechazados hoy todavía se puede iniciar otro | PASSED | 0.1 s |
| api/segundo-factor.spec.ts | TC-10 F7: con 3 pagos rechazados hoy no se puede iniciar uno con código | PASSED | 0.2 s |
| api/segundo-factor.spec.ts | TC-10 F8: con 3 pagos rechazados hoy se puede pagar S/ 500.00 | PASSED | 1.2 s |
| ui/pantallas.spec.ts | TC-03 F5: la actualización automática de la página no mantiene viva la sesión | PASSED | 8.8 s |
| ui/pantallas.spec.ts | TC-07 F1: volver sin confirmar no crea un pago | PASSED | 1.1 s |
| ui/pantallas.spec.ts | TC-07 F2: confirmar muestra el número de operación | PASSED | 1.8 s |
| ui/pantallas.spec.ts | TC-14 F1: doble clic en "Pagar" envía y cobra una sola vez | PASSED | 2.7 s |
| ui/pantallas.spec.ts | TC-08 F2 en pantalla: S/ 0.99 sin botón "Pagar" | PASSED | 0.7 s |
| ui/pantallas.spec.ts | TC-08 F3 en pantalla: S/ 1.00 con botón "Pagar" | PASSED | 0.9 s |
| ui/pantallas.spec.ts | TC-08 F6 en pantalla: S/ 1500.00 con botón "Pagar" | PASSED | 1.0 s |
| ui/pantallas.spec.ts | TC-08 F7 en pantalla: S/ 1500.01 sin botón "Pagar" | PASSED | 1.0 s |
| ui/pantallas.spec.ts | TC-21 F1 y F2: la constancia de un pago CONFIRMADO trae sus datos y se puede bajar otra vez | PASSED | 3.1 s |
| ui/pantallas.spec.ts | TC-21 F3: la constancia de un pago ANULADO lleva la marca y la fecha | PASSED | 2.7 s |
| ui/pantallas.spec.ts | TC-21 F4: un pago EN_PROCESO no tiene constancia | PASSED | 0.5 s |
| ui/pantallas.spec.ts | TC-21 F5: un pago RECHAZADO no tiene constancia | PASSED | 0.5 s |
| ui/pantallas.spec.ts | TC-21 F6: un pago PENDIENTE_CONFIRMACION no tiene constancia | PASSED | 0.5 s |
| ui/pantallas.spec.ts | TC-21 F7: un pago REVERTIDO no tiene constancia | PASSED | 0.5 s |
| ui/pantallas.spec.ts | TC-25 F2: doble clic en "Anular" devuelve el dinero una sola vez | PASSED | 3.2 s |
| load/carga-pagos.spec.ts | TC-07 F2 con carga: 50 pagos, 10 a la vez, en 3.0 s o menos (percentil 95) | PASSED | 5.5 s |

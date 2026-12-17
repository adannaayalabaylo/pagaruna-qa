# Reporte de Ejecución de Casos: PagaRuna

**Sistema:** canal web de pago de recibos | **Equipo:** QA | **Fase:** 5, ejecución de casos | **Fecha:** 2026-12-16

**Contenido:** 1. Resumen ejecutivo · 2. Dictamen Go / No-Go · 3. Resultado por caso · 4. Defectos · 5. Trazabilidad · 6. Resumen por prioridad y por riesgo · 7. Sustituciones, límites y observaciones · 8. Segunda ejecución

---

# 1. Resumen ejecutivo

**Dictamen: GO, según la decisión del Product Owner simulado del 2026-12-16.** Se cumplen los 8 criterios GO y no ocurrió ningún criterio NO-GO. El Product Owner simulado, no QA, aprobó los 5 supuestos y aceptó la duración de los charters: ver 2.3. No hay defectos abiertos, pero quedan mejoras pendientes: ver 4.3. El tiempo de pago se midió con entidades simuladas y no demuestra el de producción.

Hubo dos ejecuciones el mismo día:

| Ejecución | Qué se hizo | Resultado |
|---|---|---|
| Primera, 00:23:24 a 00:30:36 | Los 25 casos | 25 PASSED. Dictamen de ese momento: NO-GO por pasos pendientes |
| Segunda, 00:41:53 a 00:53:35 | TC-07 y TC-21 con Playwright, los 2 charters y 2 series de 100 pagos medidos | 2 PASSED; 14 de 14 hipótesis exploradas y 8 hallazgos (0 Bug, 4 Duda, 4 UX); percentil 95 de 1.033 s en la serie oficial |

**Métricas de la primera ejecución**

| Métrica | Valor |
|---|---|
| Casos ejecutados | 25 de 25 |
| PASSED | 25 |
| FAILED | 0 |
| BLOCKED | 0 |
| SKIPPED | 0 |
| Éxito | 100 % |
| Filas ejecutadas | 187: 167 filas F y 20 datos adicionales DS |
| Filas que pasaron | 187 |
| Comprobaciones | 1565 |
| Defectos abiertos, después de las dos ejecuciones | 0 |
| Hora de la primera ejecución | 00:23:24 a 00:30:36 (hora del equipo) |
| Duración real de los casos | 7 min 11 s |

La duración solo cuenta la ejecución automática. No incluye la preparación de los scripts. Es menor que la estimada porque el reloj de QA evita esperar los minutos reales.

**Métricas de la segunda ejecución**

| Métrica | Valor |
|---|---|
| Casos repetidos con Playwright | 2 de 2 PASSED: 9 filas y 91 comprobaciones |
| Charters | 2 de 2. Duración real: 2 min 44 s y 1 min 15 s, de 45 minutos previstos para cada uno |
| Hipótesis exploradas | 14 de 14 |
| Hallazgos | 8: 0 Bug, 4 Duda y 4 UX. Ninguno de severidad Alta |
| Tiempo de pago, percentil 95 | 1.033 s en orden y 1.085 s con los 100 a la vez. Incluye 1.0 s de demora simulada |

| Ambiente y herramientas | Detalle |
|---|---|
| Ambiente | QA, http://localhost:8080. La web no se detuvo durante las dos ejecuciones |
| Casos de API | Llamadas HTTP directas con un programa Java (JDK 11). Los pedidos simultáneos salieron en hilos distintos |
| Casos de interfaz, primera ejecución | Google Chrome 159 sin ventana, con clics y escritura reales, controlado por su protocolo de depuración |
| Tiempo y entidades | Reloj ajustable, reinicio de datos y demoras simuladas de `7_Web/proyecto.md` |
| Segunda ejecución | Playwright 1.66.0 con el Google Chrome 159 y el Microsoft Edge 159 instalados. Ver `8_Ejecucion/playwright/LEEME.md` |
| Playwright en la primera ejecución | No se usó: todavía no estaba instalado |

---

# 2. Dictamen Go / No-Go

Se aplicó la sección 7 de `5_Riesgos/estrategia_riesgos.md` tal como está escrita.

## 2.1 Criterios GO

| N.º | Criterio | Se cumple | Sustento |
|---|---|---|---|
| 1 | 11 casos P1 ejecutados y en PASSED, con evidencia | Sí | 11 de 11 |
| 2 | 11 casos P2 ejecutados y al menos 10 en PASSED | Sí | 11 de 11 |
| 3 | 3 casos P3 y P4 ejecutados | Sí | 3 de 3, sin fallas |
| 4 | 2 charters ejecutados, sin defectos abiertos de severidad Alta | Sí | 14 de 14 hipótesis exploradas y 0 Bug. Las sesiones duraron 2 min 44 s y 1 min 15 s, no 45 minutos. El Product Owner simulado aceptó esa duración: ver 2.3 |
| 5 | Cero cobros dobles, saldos negativos y devoluciones dobles | Sí | TC-12 a TC-15, TC-18, TC-19, TC-22, TC-24 y TC-25; HYP-01 a HYP-07; 200 pagos medidos |
| 6 | Pagos sin confirmar resueltos en 10:00 minutos o menos | Sí | TC-19, 8 de 8 filas; HYP-07 y sus variantes |
| 7 | El negocio validó D-08, D-09, S-01, S-05 y S-06 | Sí | Los aprobó el Product Owner simulado el 2026-12-16, no QA: ver 2.3 |
| 8 | Tiempo de pago de 3.0 s o menos en el percentil 95 | Sí, en QA | 1.033 s en 100 pagos, con la entidad simulada. Ver 8.3 |

## 2.2 Criterios NO-GO

| N.º | Criterio | ¿Ocurrió? |
|---|---|---|
| 1 | Un caso P1 en FAILED o BLOCKED | No |
| 2 | Dos o más casos P2 en FAILED, o uno de severidad Alta | No |
| 3 | Cobro doble, saldo negativo, devolución doble o pago sin final a los 10:00 | No |
| 4 | Datos personales o pagos de otro cliente visibles | No, tampoco en HYP-08 a HYP-11 |
| 5 | Un caso P2 en BLOCKED | No |

## 2.3 Decisión del Product Owner simulado

| Dato | Detalle |
|---|---|
| Quién decide | Product Owner simulado. QA presentó los puntos y registra la respuesta; no los aprobó |
| Fecha | 2026-12-16 |
| Alcance | Decisión simulada, igual que en el Quality Gate 1. No reemplaza la aprobación de un responsable real del negocio |

| Punto | Decisión | Condición o pendiente |
|---|---|---|
| S-01: sin respuesta a los 10:00 minutos, el pago se revierte | Aprobado | Ninguno |
| D-08: una confirmación tardía no cambia el pago revertido; se avisa a la entidad y lo revisa un Supervisor | Aprobado | Falta definir quién asume la pérdida si la entidad no cancela su cobro |
| D-09: solo se anula si la entidad acepta en 5 segundos | Aprobado | Ninguno |
| S-05: el saldo y el límite se reservan al iniciar y se liberan si el pago se rechaza o se revierte | Aprobado | Ninguno |
| S-06: el código de verificación llega al correo registrado | Aprobado para esta versión | Quien entre al correo del cliente también verá el código |
| Duración de los charters: 2 min 44 s y 1 min 15 s | Aceptada, porque los ejecutó el agente | Una persona hará después una sesión de uso |

Ninguna regla cambió, así que no hizo falta repetir casos.

## 2.4 Cómo se llega al dictamen

- Se cumplen los 8 criterios GO y no ocurrió ninguno de los 5 criterios NO-GO.
- Por eso el dictamen es GO completo y no "GO con condiciones".
- Los puntos 4 y 7 se apoyan en la decisión simulada de la sección 2.3.

| Momento, 2026-12-16 | Dictamen | Motivo |
|---|---|---|
| Después de la primera ejecución | NO-GO | Faltaban los puntos 4, 7 y 8 |
| Después de la segunda ejecución | Sin GO | Faltaba el punto 7, y la duración de los charters esperaba aceptación |
| Después de la decisión del Product Owner simulado | **GO** | Se cumplen los 8 puntos |

## 2.5 Qué queda pendiente después del GO

Nada de esto impide el GO según la estrategia.

| Pendiente | Responsable |
|---|---|
| Definir quién asume la pérdida en D-08 si la entidad no cancela su cobro | Product Owner |
| Hacer una sesión de uso con una persona | QA |
| Decidir y atender las mejoras pendientes de la sección 4.3 | Product Owner, Tech Lead, QA y Desarrollo, según la lista |
| Medir el tiempo de pago con entidades reales, la consulta de deuda (D-13) y el 99.5 % de pagos exitosos (RNF-02) | QA |

Si el negocio cambia un supuesto, se corrigen los casos que dependen de él y se vuelven a ejecutar, y el dictamen se revisa.

---

# 3. Resultado por caso

Esta tabla es de la primera ejecución. TC-07 y TC-21 se repitieron en la segunda con el mismo resultado: ver 8.1.

Los casos están en el orden de ejecución: P1, P2, P3 y P4, según la sección 4 de la estrategia de riesgos.

| ID | Título | Prioridad | Estado | Resultado esperado | Resultado obtenido | Duración | Evidencia |
|---|---|---|---|---|---|---|---|
| TC-14 | Cobrar una sola vez cuando el cliente hace doble clic en "Pagar" o la web reintenta | P1 | PASSED | Un solo cobro con doble clic, envío repetido o reintento; HTTP 422 si la clave se usa en otro pago | 1 pago, 1 llamada a la entidad y saldo de S/ 4,878.50 en las 4 filas. El botón se desactivó. HTTP 422 en F4 (4 de 4 filas) | 8.8 s | [evidencias/TC-14](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-14/captura_o_resumen.md) |
| TC-15 | Cobrar una sola vez cuando dos usuarios pagan el mismo recibo a la vez | P1 | PASSED | Un solo cobro si dos usuarios o dos pestañas pagan a la vez: HTTP 201 y 409 | HTTP 201 y 409 en los envíos simultáneos, 409 si ya estaba pagado. Se descontó S/ 121.50 una sola vez (3 de 3 filas) | 4.2 s | [evidencias/TC-15](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-15/captura_o_resumen.md) |
| TC-17 | Dejar el pago en el estado correcto según la respuesta de la entidad y la espera de 5 segundos | P1 | PASSED | Estado correcto según la respuesta de la entidad y los 5 segundos | 4.9 y 5.0 s: HTTP 201. 5.1 s, error 500 y monto distinto: HTTP 202 y en espera. Rechazo: 422. Ya pagado: 409. Saldos exactos (7 de 7 filas) | 21.5 s | [evidencias/TC-17](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-17/captura_o_resumen.md) |
| TC-18 | Impedir que se pague otra vez un recibo mientras se espera a la entidad | P1 | PASSED | No se paga otra vez un recibo en espera: HTTP 409; el reintento con la misma clave da el mismo pago | HTTP 409 para Adanna y para Luis; HTTP 202 con el mismo número en el reintento. 1 solo pago (3 de 3 filas) | 15.5 s | [evidencias/TC-18](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-18/captura_o_resumen.md) |
| TC-19 | Resolver cada pago sin confirmar en 10 minutos como máximo y devolver el dinero una sola vez | P1 | PASSED | Pago sin confirmar resuelto a los 10:00 como máximo y una sola devolución | Confirmado a los 03:00 y 09:59; en espera a los 09:59; revertido a los 10:00. El saldo volvió a S/ 500.00 una sola vez. 1 aviso por pago (8 de 8 filas) | 41.5 s | [evidencias/TC-19](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-19/captura_o_resumen.md) |
| TC-13 | Cobrar solo si el saldo cubre el recibo y la comisión, sin dejarlo negativo | P1 | PASSED | Se paga solo si el saldo cubre el total; nunca queda negativo | S/ 121.49: 422. S/ 121.50: 201 y saldo S/ 0.00. S/ 121.51: 201 y saldo S/ 0.01. Dos pagos a la vez: 201 y 422, saldo S/ 98.50 (4 de 4 filas) | 3.3 s | [evidencias/TC-13](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-13/captura_o_resumen.md) |
| TC-12 | Respetar el límite diario de S/ 3,000.00 en hora de Lima, también con dos pagos a la vez | P1 | PASSED | Límite de S/ 3,000.00 por día de Lima, también con dos pagos a la vez | Límite usado de S/ 2,999.99 y S/ 3,000.00: 201. S/ 3,000.01: 422. Nuevo límite desde las 00:00:00. Dos pagos a la vez: 201 y 422 (8 de 8 filas) | 8.9 s | [evidencias/TC-12](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-12/captura_o_resumen.md) |
| TC-16 | Impedir en el servidor los pagos sin permiso, sin código, con monto alterado o con clave inválida | P1 | PASSED | El servidor rechaza pagos sin sesión, sin permiso, sin código, con monto alterado o clave inválida | HTTP 401, 403, 400, 404 y 422 según la fila, con los mensajes exactos. Ningún pago confirmado ni llamada a la entidad (14 de 14 filas) | 1.1 s | [evidencias/TC-16](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-16/captura_o_resumen.md) |
| TC-22 | Anular solo con rol Supervisor, motivo de 10 a 200 caracteres y pago confirmado | P1 | PASSED | Anula solo el Supervisor, con motivo de 10 a 200 caracteres y pago confirmado | HTTP 401, 403, 400 y 422 sin devolver dinero. Motivos válidos: HTTP 200, saldo S/ 401.50 y límite S/ 0.00. El registro guardó tildes, emoji y símbolos (18 de 18 filas) | 31.9 s | [evidencias/TC-22](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-22/captura_o_resumen.md) |
| TC-24 | Devolver el dinero solo si la entidad acepta la anulación en 5 segundos | P1 | PASSED | Se devuelve el dinero solo si la entidad acepta en 5 segundos | 4.9 y 5.0 s: HTTP 200. 5.1 s y error 500: 503. No acepta: 422. Sin aceptación, el saldo siguió en S/ 100.00 (5 de 5 filas) | 24.3 s | [evidencias/TC-24](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-24/captura_o_resumen.md) |
| TC-25 | Devolver el dinero una sola vez si el mismo pago se anula dos veces | P1 | PASSED | Una sola devolución si el pago se anula dos veces | HTTP 200 y 422 con dos Supervisores a la vez; 1 solo pedido con doble clic; 422 tras el corte de red. Saldo de S/ 401.50 (3 de 3 filas) | 14.3 s | [evidencias/TC-25](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-25/captura_o_resumen.md) |
| TC-09 | Pedir el código de verificación desde S/ 500.01 y aceptarlo hasta los 90 segundos | P2 | PASSED | Código desde S/ 500.01 y válido hasta los 90 segundos | S/ 499.99 y S/ 500.00 sin código. S/ 500.01 con código. 89 y 90 s: 201. 91 s: 403 y pago rechazado. Formato inválido: 400 sin gastar intentos (8 de 8 filas) | 5.6 s | [evidencias/TC-09](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-09/captura_o_resumen.md) |
| TC-10 | Rechazar el pago al tercer código incorrecto y limitar los pagos fallidos del día | P2 | PASSED | Pago rechazado al tercer código incorrecto y tope de 3 pagos fallidos al día | Quedan 2, 1 y rechazo. Después: 422. Con 3 pagos rechazados: 422 sobre S/ 500.00 y 201 hasta S/ 500.00. El registro no guarda códigos (8 de 8 filas) | 2.6 s | [evidencias/TC-10](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-10/captura_o_resumen.md) |
| TC-05 | Mostrar la deuda con el nombre enmascarado y distinguir sin deuda, código inexistente y entidad caída | P2 | PASSED | Deuda con nombre enmascarado y mensajes distintos para cada situación | "Rosa M." y "Rosa Ñ." sin apellidos completos. 404, 200 sin deuda, recibo en proceso, 200 a los 5.0 s y 503 a los 5.1 s (7 de 7 filas) | 44.1 s | [evidencias/TC-05](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-05/captura_o_resumen.md) |
| TC-06 | Limitar a 20 consultas por minuto y a 20 códigos distintos por día, sumando todas las sesiones | P2 | PASSED | 20 consultas por minuto y 20 códigos por día, sumando sesiones | La consulta 20: 200; la 21: 429. El código 20: 200; el 21: 429; repetir un código: 200 (6 de 6 filas) | 1.2 s | [evidencias/TC-06](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-06/captura_o_resumen.md) |
| TC-20 | Ver, buscar y descargar solo los pagos propios, en páginas de 10 | P2 | PASSED | Solo pagos propios, en páginas de 10 | 11 pagos en 2 páginas, 10 en 1. Búsquedas correctas. Pago ajeno: 404. Sin sesión: 401 (10 de 10 filas) | 26.0 s | [evidencias/TC-20](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-20/captura_o_resumen.md) |
| TC-02 | Bloquear la cuenta al quinto fallo y desbloquearla a los 15:00 minutos exactos | P2 | PASSED | Bloqueo al quinto fallo y desbloqueo a los 15:00 minutos | Quinto fallo: 401 y bloqueo. Sexto: 423. 14:59: 423. 15:00 y 15:01: 200. Igual trato al correo que no existe (9 de 9 filas) | 1.4 s | [evidencias/TC-02](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-02/captura_o_resumen.md) |
| TC-03 | Vencer la sesión a los 15:00 minutos sin actividad y no aceptar una sesión cerrada | P2 | PASSED | Sesión vencida a los 15:00 minutos sin actividad; sesión cerrada sin uso | 14:59: 200. 15:00, 15:01, sesión cerrada y página que se actualiza sola: 401 con el mensaje exacto (5 de 5 filas) | 59.7 s | [evidencias/TC-03](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-03/captura_o_resumen.md) |
| TC-11 | Exigir que se pague primero el recibo más antiguo, con sus excepciones | P2 | PASSED | Primero el recibo más antiguo, con sus excepciones | Antiguo pendiente o en proceso: 422. Pagado, fuera de rango, mismo vencimiento o más nuevo: 201 (7 de 7 filas) | 11.8 s | [evidencias/TC-11](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-11/captura_o_resumen.md) |
| TC-23 | Anular solo dentro del plazo y empezando por el recibo más nuevo | P2 | PASSED | Anulación solo dentro del plazo y empezando por el recibo más nuevo | 21:59:59: 200. Desde las 22:00:00: 422. Pagos confirmados desde las 22:00, al día siguiente: 200 hasta las 21:59:59. Recibo más nuevo pagado o en proceso: 422 (11 de 11 filas) | 41.7 s | [evidencias/TC-23](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-23/captura_o_resumen.md) |
| TC-07 | Pagar un recibo de S/ 120.00 viendo antes la comisión y el total | P2 | PASSED | Comisión y total visibles antes de pagar; volver no cobra | Los 5 montos en pantalla. Volver: 0 pagos. Confirmar: HTTP 201, recibo pagado y saldo de S/ 4,878.50 (2 de 2 filas) | 8.4 s | [evidencias/TC-07](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-07/captura_o_resumen.md) |
| TC-08 | Pagar solo recibos de S/ 1.00 a S/ 1,500.00 y mostrar "Págalo en la entidad" en los demás | P2 | PASSED | Se pagan recibos de S/ 1.00 a S/ 1,500.00; los demás, en la entidad | S/ 0.00, 0.99, 1,500.01 y -5.00: sin botón y 422. S/ 1.00, 1.01, 1,499.99 y 1,500.00: pagados con el saldo exacto (8 de 8 filas) | 25.1 s | [evidencias/TC-08](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-08/captura_o_resumen.md) |
| TC-21 | Descargar la constancia con datos exactos solo si el pago está confirmado o anulado | P3 | PASSED | Constancia solo para pagos confirmados o anulados, con datos exactos | 3 PDF con datos exactos y hora de Lima. Marca ANULADO en el anulado. Los otros 4 estados: 422. Sin nombre ni código de cliente (7 de 7 filas) | 27.3 s | [evidencias/TC-21](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-21/captura_o_resumen.md) |
| TC-01 | Ingresar con datos correctos y rechazar los incorrectos sin revelar si el correo existe | P3 | PASSED | Ingreso correcto; rechazo sin revelar si el correo existe | HTTP 200 para Cliente y Supervisor. 401 idéntico para correo real, inexistente e inyección. 400 con campos vacíos (9 de 9 filas) | 0.2 s | [evidencias/TC-01](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-01/captura_o_resumen.md) |
| TC-04 | Validar el largo y el formato del código de cliente según la entidad | P4 | PASSED | Código de cliente de 8 o 10 dígitos según la entidad | Largo correcto: 200 y 1 llamada. Los otros 10 valores: 400 y 0 llamadas a la entidad (13 de 13 filas) | 1.2 s | [evidencias/TC-04](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-04/captura_o_resumen.md) |

El resultado esperado y el obtenido de cada fila están en la carpeta de evidencia de cada caso.

---

# 4. Defectos y hallazgos

## 4.1 Defectos

No se encontraron defectos del producto en ninguna de las dos ejecuciones. Los charters dieron 0 Bug. No hay casos FAILED ni BLOCKED.

**Error de script en la primera ejecución.** Hubo una prueba previa para ajustar los scripts. En ella, TC-10 F5 marcó una diferencia que era un error del script: esperaba 1 solo registro RECHAZADO, cantidad que el caso no pide. La web guarda 2: el pago rechazado y el envío hecho después sobre ese pago. HU-03 CA20 pide registrar también los intentos rechazados. Se corrigió la comprobación y después se ejecutaron otra vez los 25 casos completos. Los resultados y las evidencias de este reporte son de esa ejecución completa.

**Errores de script en la segunda ejecución.** Ninguno es un defecto de la web:

- **TC-21 F4 con Playwright:** en la primera pasada la prueba buscaba el título "Estado de tu pago". Un pago que espera el código muestra "Verifica tu pago". Se corrigió y se ejecutaron otra vez TC-07 y TC-21 completos.
- **Medición de pagos:** el script usó correos que no existen y se detuvo en el primer ingreso, con HTTP 401. No había medido ningún pago. Se corrigió y se empezó de nuevo.

## 4.2 Hallazgos de los charters

Bug = incumple una regla escrita. Duda = ninguna regla lo define. UX = funciona, pero se puede usar mejor. Severidad [SUPUESTO]: Alta = impacto 4 o 5, Media = 3, Baja = 1 o 2, según la escala de la estrategia.

| ID | Tipo | Severidad | Hallazgo | Sesión | Quién decide |
|---|---|---|---|---|---|
| HAL-01 | UX | Media | Si el cliente vuelve atrás o recarga mientras el pago se envía, nada le avisa que el pago se hizo. Con "Atrás", la lista todavía ofrece pagar el recibo. El servidor impide el cobro doble y el historial sí muestra el pago | [SBTM-001, HYP-05](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-05/8_seguimiento_atras_en_curso.png) | Product Owner |
| HAL-02 | Duda | Baja | Ninguna regla define la misma clave con el mismo recibo y otro monto (V-10). La web responde HTTP 422 y no cobra. Además, una clave usada en un intento rechazado por monto sí sirve después con el monto correcto. ¿El Product Owner lo aprueba? | [SBTM-001, HYP-03](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-03/consola.txt) | Product Owner |
| HAL-03 | UX | Baja | Si la red cae justo después de pagar, el mensaje dice "No pudimos conectarnos. Revisa tu internet e inténtalo de nuevo." y no aclara que el pago pudo haberse hecho. En la prueba ya estaba cobrado. Al volver la red, "Reintentar" muestra el pago y no cobra otra vez | [SBTM-001, HYP-06](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-06/4_variante_corte_en_pantalla.png) | Product Owner |
| HAL-04 | UX | Baja | Después de un código incorrecto, la pantalla dice "Intentos restantes: 2" y más abajo sigue diciendo "tienes 3 intentos" | [SBTM-001, HYP-02](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-02/1_codigo_de_otro_pago.png) | Product Owner |
| HAL-05 | UX | Media | Al cambiar el código de cliente sin consultar, la lista del código anterior sigue con sus botones "Pagar". La confirmación no muestra el titular ni el código. El cliente podría pagar el recibo de otra persona sin notarlo; se corrige con una anulación | [SBTM-002, HYP-13](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-13/seguimiento_1_confirmacion.png) | Product Owner |
| HAL-06 | Duda | Baja | [SUPUESTO] S-26 no dice qué inicial va en apellidos como "de la Muestra". La web muestra "Rosa D." y no "Rosa M." | [SBTM-002, HYP-10](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-10/consola.txt) | Product Owner |
| HAL-07 | Duda | Baja | Ninguna regla dice si el cliente debe ver el motivo de la anulación. La web solo lo muestra al Supervisor. ¿Es lo que se quiere? | [SBTM-002, HYP-11](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-11/1_adanna_abre.png) | Product Owner |
| HAL-08 | Duda | Media | Un tercero que solo conoce el correo puede bloquear la cuenta y volver a bloquearla cada 15 minutos. El cliente no recibe ningún aviso. [SUPUESTO] S-12 dice que solo queda esperar. Si el bloqueo se repite sin pausa, el cliente no tiene otra salida; el Product Owner puede subir la severidad | [SBTM-002, HYP-14](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-14/consola.txt) | Product Owner |

Los pasos para repetirlos están en `6_Exploratorios/escenarios_exploratorios.md`. Las observaciones de la primera ejecución siguen en la sección 7.3, con su tipo y severidad.

## 4.3 Mejoras pendientes

Ninguna se corrigió. Todas siguen abiertas y ninguna es un Bug.

| Orden sugerido por QA | Qué incluye | Estado |
|---|---|---|
| 1. Antes que las demás, severidad Media | HAL-01, HAL-05, HAL-08 y observaciones 2 y 3 | Mejora pendiente |
| 2. Severidad Baja | HAL-02, HAL-03, HAL-04, HAL-06, HAL-07 y observaciones 1, 4, 5, 7 y 8 | Mejora pendiente |
| 3. Dato de prueba | Observación 6 | Mejora pendiente |

Las de tipo Duda necesitan primero una decisión. El detalle de HAL está en la sección 4.2 y el de las observaciones en la 7.3.

---

# 5. Trazabilidad

| Historia | Caso | Prioridad | Riesgos | Resultado | Evidencia |
|---|---|---|---|---|---|
| HU-01 | TC-01 | P3 | R-14 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-01/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-01/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-01/consola_logs.txt) |
| HU-01 | TC-02 | P2 | R-09 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-02/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-02/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-02/consola_logs.txt) |
| HU-01 | TC-03 | P2 | R-09 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-03/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-03/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-03/consola_logs.txt) · 3 capturas |
| HU-02 | TC-04 | P4 | R-16 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-04/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-04/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-04/consola_logs.txt) |
| HU-02 | TC-05 | P2 | R-07 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-05/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-05/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-05/consola_logs.txt) · 7 capturas |
| HU-02 | TC-06 | P2 | R-07 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-06/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-06/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-06/consola_logs.txt) |
| HU-03 | TC-07 | P2 | R-12 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-07/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-07/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-07/consola_logs.txt) · 7 capturas · [Segunda ejecución](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-07/playwright/resumen.md) |
| HU-03 | TC-08 | P2 | R-12 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-08/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-08/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-08/consola_logs.txt) · 8 capturas |
| HU-03 | TC-09 | P2 | R-06 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-09/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-09/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-09/consola_logs.txt) |
| HU-03 | TC-10 | P2 | R-06 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-10/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-10/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-10/consola_logs.txt) |
| HU-03 | TC-11 | P2 | R-10 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-11/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-11/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-11/consola_logs.txt) |
| HU-03 | TC-12 | P1 | R-03 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-12/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-12/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-12/consola_logs.txt) |
| HU-03 | TC-13 | P1 | R-03 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-13/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-13/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-13/consola_logs.txt) |
| HU-03 | TC-14 | P1 | R-01 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-14/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-14/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-14/consola_logs.txt) · 3 capturas |
| HU-03 | TC-15 | P1 | R-01 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-15/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-15/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-15/consola_logs.txt) |
| HU-03 | TC-16 | P1 | R-04 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-16/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-16/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-16/consola_logs.txt) |
| HU-04 | TC-17 | P1 | R-02 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-17/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-17/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-17/consola_logs.txt) |
| HU-04 | TC-18 | P1 | R-01, R-02 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-18/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-18/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-18/consola_logs.txt) |
| HU-04 | TC-19 | P1 | R-02 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-19/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-19/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-19/consola_logs.txt) |
| HU-05 | TC-20 | P2 | R-08, R-15 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-20/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-20/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-20/consola_logs.txt) |
| HU-05 | TC-21 | P3 | R-13 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-21/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-21/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-21/consola_logs.txt) · 5 capturas · 3 PDF · [Segunda ejecución](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-21/playwright/resumen.md) |
| HU-06 | TC-22 | P1 | R-05 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-22/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-22/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-22/consola_logs.txt) |
| HU-06 | TC-23 | P2 | R-11 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-23/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-23/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-23/consola_logs.txt) |
| HU-06 | TC-24 | P1 | R-05 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-24/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-24/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-24/consola_logs.txt) |
| HU-06 | TC-25 | P1 | R-05 | PASSED | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-25/captura_o_resumen.md) · [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-25/request_response.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-25/consola_logs.txt) · 6 capturas |

**Charters y tiempo de pago, segunda ejecución**

| Historia | Prueba | Riesgos | Resultado | Hallazgos | Evidencia |
|---|---|---|---|---|---|
| HU-03, HU-04 | SBTM-001, HYP-01 | R-06, R-02 | Explorada | Ninguno | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-01/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-01/consola.txt) |
| HU-03 | SBTM-001, HYP-02 | R-06 | Explorada | HAL-04 | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-02/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-02/consola.txt) |
| HU-03 | SBTM-001, HYP-03 | R-01 | Explorada | HAL-02 | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-03/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-03/consola.txt) |
| HU-03 | SBTM-001, HYP-04 | R-01 | Explorada | Ninguno | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-04/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-04/consola.txt) |
| HU-03 | SBTM-001, HYP-05 | R-01 | Explorada | HAL-01 | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-05/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-05/consola.txt) |
| HU-03, HU-04 | SBTM-001, HYP-06 | R-01, R-02 | Explorada | HAL-03 | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-06/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-06/consola.txt) |
| HU-04 | SBTM-001, HYP-07 | R-02, R-03 | Explorada | Ninguno | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-07/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-07/consola.txt) |
| HU-02 | SBTM-002, HYP-08 | R-07 | Explorada | Ninguno | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-08/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-08/consola.txt) |
| HU-05, HU-06 | SBTM-002, HYP-09 | R-08, R-05 | Explorada | Ninguno | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-09/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-09/consola.txt) |
| HU-02 | SBTM-002, HYP-10 | R-07 | Explorada | HAL-06 | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-10/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-10/consola.txt) |
| HU-06 | SBTM-002, HYP-11 | R-05, R-04 | Explorada | HAL-07 | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-11/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-11/consola.txt) |
| HU-02, HU-05 | SBTM-002, HYP-12 | R-08 | Explorada | Ninguno | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-12/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-12/consola.txt) |
| HU-02 | SBTM-002, HYP-13 | R-07 | Explorada | HAL-05 | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-13/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-13/consola.txt) |
| HU-01 | SBTM-002, HYP-14 | R-09 | Explorada | HAL-08 | [Peticiones](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-14/peticiones.json) · [Consola](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-14/consola.txt) |
| HU-03 | Tiempo de pago, CA18 y RNF-01 | Riesgo residual, sección 6 de la estrategia | Cumple en QA | Ninguno | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/RENDIMIENTO/resumen.md) |

---

# 6. Resúmenes

## 6.1 Por prioridad

Datos de la primera ejecución.

| Prioridad | Casos | PASSED | FAILED | BLOCKED | SKIPPED | Filas | Éxito |
|---|---|---|---|---|---|---|---|
| P1 | 11 | 11 | 0 | 0 | 0 | 77 | 100 % |
| P2 | 11 | 11 | 0 | 0 | 0 | 81 | 100 % |
| P3 | 2 | 2 | 0 | 0 | 0 | 16 | 100 % |
| P4 | 1 | 1 | 0 | 0 | 0 | 13 | 100 % |

## 6.2 Por área de riesgo

| Riesgo | Qué puede pasar | Prioridad | Casos | PASSED | Charters | Situación |
|---|---|---|---|---|---|---|
| R-01 | Se cobra dos veces el mismo recibo | P1 | TC-14, TC-15, TC-18 | 3 de 3 | HYP-03, HYP-04, HYP-05, HYP-06 | Sin fallas en lo probado. Por decidir: HAL-01, HAL-02, HAL-03 |
| R-02 | Cobro sin confirmar, o dinero que no vuelve o vuelve dos veces | P1 | TC-17, TC-18, TC-19 | 3 de 3 | HYP-01, HYP-06, HYP-07 | Sin fallas en lo probado. Por decidir: HAL-03 |
| R-03 | Saldo negativo o límite diario superado | P1 | TC-12, TC-13 | 2 de 2 | HYP-07 | Sin fallas en lo probado |
| R-04 | Pago sin permiso, sin código o con monto alterado | P1 | TC-16 | 1 de 1 | HYP-11 | Sin fallas en lo probado. Por decidir: HAL-07 |
| R-05 | Anulación que devuelve dinero de más o sin la entidad | P1 | TC-22, TC-24, TC-25 | 3 de 3 | HYP-09, HYP-11 | Sin fallas en lo probado. Por decidir: HAL-07 |
| R-06 | Código de verificación mal controlado | P2 | TC-09, TC-10 | 2 de 2 | HYP-01, HYP-02 | Sin fallas en lo probado. Por decidir: HAL-04 |
| R-07 | Nombres expuestos o búsqueda masiva de deudas | P2 | TC-05, TC-06 | 2 de 2 | HYP-08, HYP-10, HYP-13 | Sin fallas en lo probado. Por decidir: HAL-05, HAL-06 |
| R-08 | Pagos de otro cliente visibles | P2 | TC-20 | 1 de 1 | HYP-09, HYP-12 | Sin fallas en lo probado |
| R-09 | Cuenta ajena usada por fallas de bloqueo o sesión | P2 | TC-02, TC-03 | 2 de 2 | HYP-14 | Sin fallas en lo probado. Por decidir: HAL-08 |
| R-10 | Orden de pago mal aplicado | P2 | TC-11 | 1 de 1 | No aplica | Sin fallas en lo probado |
| R-11 | Anulación fuera de plazo o impedida sin razón | P2 | TC-23 | 1 de 1 | No aplica | Sin fallas en lo probado |
| R-12 | Total equivocado o monto fuera de rango | P2 | TC-07, TC-08 | 2 de 2 | No aplica | Sin fallas en lo probado |
| R-13 | Constancia con datos equivocados | P3 | TC-21 | 1 de 1 | No aplica | Sin fallas en lo probado |
| R-14 | Cliente sin acceso o correo revelado | P3 | TC-01 | 1 de 1 | No aplica | Sin fallas en lo probado |
| R-15 | Historial que oculta pagos | P3 | TC-20 | 1 de 1 | No aplica | Sin fallas en lo probado |
| R-16 | Códigos de cliente mal escritos | P4 | TC-04 | 1 de 1 | No aplica | Sin fallas en lo probado |

"Sin fallas en lo probado" no significa riesgo cero. Los charters exploraron R-01 a R-09 en la segunda ejecución. Los riesgos R-10 a R-16 solo tienen los casos.

---

# 7. Sustituciones, límites y observaciones

## 7.1 Sustituciones de datos

Algunos recibos de los casos no existen en la web o están en otro código. Se usaron datos equivalentes que prueban la misma regla.

| Caso | Qué se cambió |
|---|---|
| TC-14 | Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04. |
| TC-14 | AGU-0001: se ajustó su monto a S/ 45.00. En la web su código tiene además AGU-0002, más nuevo, que no influye. |
| TC-14 | LUZ-0004 es de 2026-04 en la web, no de 2026-03. Su código, monto y estado son los del caso. |
| TC-15 | LUZ-0004 es de 2026-04 en la web, no de 2026-03. Su código, monto y estado son los del caso. |
| TC-17 | Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04. |
| TC-17 | LUZ-0007 (código 45678905): se usó LUZ-9007, creado en el código 45678905 con S/ 200.00 y como único recibo. En la web LUZ-0007 ya existe en otro código. |
| TC-17 | F5: la entidad simulada confirma un monto distinto, pero no permite fijar S/ 20.00 exactos. Se usó su respuesta CONFIRMA_MONTO_DISTINTO. |
| TC-18 | Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04. |
| TC-18 | LUZ-0007 (código 45678905): se usó LUZ-9007, creado en el código 45678905 con S/ 200.00 y como único recibo. En la web LUZ-0007 ya existe en otro código. |
| TC-19 | Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04. |
| TC-19 | LUZ-0007 (código 45678905): se usó LUZ-9007, creado en el código 45678905 con S/ 200.00 y como único recibo. En la web LUZ-0007 ya existe en otro código. |
| TC-13 | F4, LUZ-0007 (código 45678905): se usó LUZ-9007, creado en el código 45678905 con S/ 200.00 y como único recibo. En la web LUZ-0007 ya existe en otro código. |
| TC-13 | F4, AGU-0002 (código 45678902): se usó AGU-0003, que en la web es el único recibo de ese código y vale lo mismo, S/ 200.00. |
| TC-13 | LUZ-0004 es de 2026-04 en la web, no de 2026-03. Su código, monto y estado son los del caso. |
| TC-12 | LUZ-0005 (código 45678903): se usó LUZ-9005, creado como único recibo del código 45678933 con el monto de la fila. En la web, el código 45678903 tiene otro recibo más. |
| TC-12 | F8, AGU-0002 (código 45678902): se usó AGU-0003, del mismo código y monto. |
| TC-12 | El límite ya usado se preparó con pagos reales de hasta S/ 500.00. Después el saldo se volvió a poner en S/ 5,000.00. |
| TC-16 | LUZ-0005 (código 45678903): se usó LUZ-9005, creado como único recibo del código 45678933 con S/ 900.00. En la web, el código 45678903 tiene otro recibo más. |
| TC-16 | LUZ-0006 (código 45678904, S/ 480.00): se usó LUZ-9006, creado como único recibo del código 45678934 con S/ 480.00. |
| TC-22 | Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04. |
| TC-22 | LUZ-0008 (código 45678906): se usó LUZ-9008, creado en el código 45678906 con S/ 300.00, periodo 2026-03 y el mismo vencimiento. En la web LUZ-0008 ya existe en otro código. |
| TC-24 | Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04. |
| TC-24 | LUZ-0008 (código 45678906): se usó LUZ-9008, creado en el código 45678906 con S/ 300.00, periodo 2026-03 y el mismo vencimiento. En la web LUZ-0008 ya existe en otro código. |
| TC-25 | Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04. |
| TC-25 | LUZ-0008 (código 45678906): se usó LUZ-9008, creado en el código 45678906 con S/ 300.00, periodo 2026-03 y el mismo vencimiento. En la web LUZ-0008 ya existe en otro código. |
| TC-09 | LUZ-0005 (código 45678903): se usó LUZ-9005, creado como único recibo del código 45678933 con el monto de la fila. En la web, el código 45678903 tiene otro recibo más. |
| TC-10 | Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04. |
| TC-10 | LUZ-0005 (código 45678903): se usó LUZ-9005, creado como único recibo del código 45678933 con S/ 900.00, o el monto de la fila. En la web, el código 45678903 tiene otro recibo más. |
| TC-05 | EDU 00123456 (titular Rosa María Ñahui, EDU-0001 de S/ 60.00): en la web ese código es de otro titular y no se puede cambiar. Se creó EDU 00123499, también con ceros a la izquierda, con el mismo titular, periodo, vencimiento y monto (EDU-9001). |
| TC-05 | AGU-0001: se ajustó su monto a S/ 45.00. En la web su código tiene además AGU-0002, que también aparece en la lista. |
| TC-06 | Los códigos 45678905 a 45678921 no existen en la web, salvo 45678909. Se crearon con un recibo cada uno. 45678909 existe y no tiene deuda. |
| TC-20 | Números 0000000123 y 0000000124: la web asignó 0000000001 a LUZ-0004 y 0000000002 a AGU-0001, como permite CP-04. |
| TC-20 | AGU-0001: se ajustó su monto a S/ 45.00. |
| TC-20 | F1, F2 y F3: los pagos de Adanna son de los recibos LUZ-6001 en adelante, uno por minuto. Para que Luis pueda pagar LUZ-0002, Sofía pagó antes LUZ-0001, que es más antiguo. |
| TC-11 | Recibos A (LUZ-0001) y B (LUZ-0002) del código 45678901: se usaron LUZ-9101 y LUZ-9102, creados en el código 45678931 con el monto, el periodo y el vencimiento de cada fila. En la web, 45678901 tiene un tercer recibo y no se puede cambiar el vencimiento. |
| TC-23 | Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04. |
| TC-23 | LUZ-0008 (código 45678906): se usó LUZ-9008, creado en el código 45678906 con S/ 300.00, periodo 2026-03 y el mismo vencimiento. En la web LUZ-0008 ya existe en otro código. |
| TC-23 | F10: el pago de LUZ-0009 se inició a las 14:55:00 para que siga EN_PROCESO a las 15:00:00. |
| TC-07 | Número de operación 0000000123: se comparó con el que asigna la web (0000000001 en adelante), como permite CP-04. |
| TC-07 | LUZ-0004 es de 2026-04 en la web, no de 2026-03. Su código, monto y estado son los del caso. |
| TC-08 | LUZ-0004 es de 2026-04 en la web, no de 2026-03. Su código, monto y estado son los del caso. Su monto se ajustó al de cada fila. |
| TC-21 | Números 0000000123 y 0000000124: la web asignó 0000000004 al pago de LUZ-0004 y 0000000001 al de AGU-0001, como permite CP-04. |
| TC-21 | AGU-0001: se ajustó su monto a S/ 45.00. |
| TC-21 | Los pagos REVERTIDO, RECHAZADO, EN_PROCESO y PENDIENTE_CONFIRMACION son de LUZ-9007, LUZ-9008, LUZ-9005 y LUZ-9006, creados para la prueba. |
| TC-01 | Contraseña: se usó la de la guía de Desarrollo, como permite CP-02. DS-02 usa esa misma contraseña con un espacio a cada lado. |

Además, los códigos de verificación se fijaron con la herramienta de QA y cada fila empezó con los datos reiniciados, salvo en TC-21, donde los 6 pagos se prepararon una sola vez.

Los datos equivalentes de los charters están en las hojas de sesión de `6_Exploratorios/escenarios_exploratorios.md`.

## 7.2 Límites de la ejecución

- **TC-17 F5:** la entidad simulada no permite elegir el monto que confirma. Se probó "monto distinto", no S/ 20.00 exactos.
- **TC-04 F11 y TC-05 F2:** la herramienta de QA no muestra el código que recibió la entidad. Se comprobó de forma indirecta, con la cantidad de llamadas y el recibo que devolvió.
- **TC-03 F5:** la página deja de actualizarse cuando el pago se revierte, en el minuto 10:00. Para completar los 15:00 minutos se envió una actualización automática directa en el minuto 14:59, con la misma sesión.
- **TC-15 F2:** las dos pestañas se representaron con dos sesiones de la misma cuenta.
- **TC-25 F2:** el doble clic generó un solo pedido, porque el botón se desactiva. El caso de dos pedidos a la vez se probó en F1.
- **TC-21 F4 a F7:** la pantalla no ofrece la constancia en esos estados. La respuesta HTTP 422 se comprobó con un pedido directo desde el navegador.
- **Navegador:** los casos se hicieron solo en Chrome, a 1200 px de ancho. Edge se probó solo en HYP-04 y los 360 px solo en HYP-12, con un celular simulado. Faltan celulares reales.
- **Duración de los charters:** un agente completó las 14 hipótesis en 2 min 44 s y 1 min 15 s, no en 45 minutos por sesión. El charter dice que termina a los 45 minutos. Se tomó como ejecutado porque se exploraron todas sus hipótesis. El Product Owner simulado lo aceptó el 2026-12-16 y pidió que una persona haga después una sesión de uso.
- **HYP-04:** el zoom al 200 % se hizo con su equivalente, no con el menú del navegador.
- **HYP-06:** el corte de red simulado no interrumpe un pedido que ya salió.
- **HYP-08:** la herramienta de QA no muestra el titular completo guardado. HYP-10 lo confirma con dos titulares creados para la prueba.
- **Tiempo de pago:** se midió en un solo equipo y con la entidad simulada. No demuestra el tiempo en producción.
- **Sin medir:** tiempo de la consulta de deuda en el percentil 95 ([SUPUESTO] D-13) y 99.5 % de pagos exitosos (RNF-02).
- **Cobertura:** siguen vigentes los criterios parciales y sin cubrir de la sección 6 de `4_Casos_Prueba/casos_prueba.md`.

## 7.3 Observaciones para decidir

Son de la primera ejecución. Ninguna hizo fallar un caso y ninguna es un Bug. Tipo y severidad usan las reglas de la sección 4.2.

| N.º | Tipo | Severidad | Observación | Referencia | Quién decide |
|---|---|---|---|---|---|
| 1 | Duda | Baja | El límite de 5 segundos tiene un margen técnico de 0.06 s, declarado por Desarrollo. Las respuestas configuradas a los 5.0 s se aceptaron y las de 5.1 s no | [SUPUESTO] S-34, TC-05, TC-17, TC-24 | Tech Lead |
| 2 | Duda | Media | Si la entidad dice que el recibo ya estaba pagado, el recibo queda PENDIENTE en PagaRuna. Ninguna fuente define ese estado | V-07, TC-17 F7 | Product Owner |
| 3 | Duda | Media | RF-20 solo permite anular el mismo día. Las historias permiten anular al día siguiente los pagos confirmados desde las 22:00. La web sigue las historias | V-01, TC-23 F5 a F7 | Product Owner |
| 4 | Duda | Baja | RF-22 pide registrar quién hizo cada intento. Sin sesión no hay usuario: la web guarda "sin sesión" | V-04, TC-22 F1 | Product Owner |
| 5 | Duda | Baja | El registro guarda como RECHAZADO las anulaciones que la entidad no aceptó y las que no respondió. Se distinguen por el código HTTP y el detalle | TC-24 F3 a F5 | Product Owner |
| 6 | No aplica: dato de prueba | No aplica | LUZ-0004 figura con el periodo 2026-03 en los casos y 2026-04 en la web. Conviene igualar los datos | CP-03 | QA y Desarrollo |
| 7 | UX | Baja | Con un recibo antiguo pendiente o en proceso, la pantalla muestra también el botón "Pagar" en los más nuevos. El servidor rechaza ese pago con el mensaje correcto (TC-11 F1 y F2) | HU-03 CA5, capturas de TC-05 F1 y F5 | Product Owner |
| 8 | UX | Baja | Si la red se corta al anular y el Supervisor reintenta, aparece "Solo se pueden anular pagos confirmados.", pero la pantalla sigue mostrando el estado "Confirmado" y el botón para anular. El dinero se devolvió una sola vez. Conviene actualizar el estado en pantalla | TC-25 F3, [captura](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-25/F3_3_reintento.png) | Product Owner |

El Product Owner simulado aprobó D-08, D-09, S-01, S-05 y S-06 (sección 2.3). Los demás supuestos D-XX, S-XX y CP-XX de los casos siguen sin validar. Un caso en PASSED demuestra que la web cumple la regla escrita, no que el negocio la aprobó.

## 7.4 Datos protegidos

Las contraseñas, los tokens y los códigos de verificación aparecen como `***` en las evidencias. En `peticiones.json` de los charters la hora está en UTC; en las consolas, en hora de Lima. Todas las cuentas y los recibos son de prueba.

---

# 8. Segunda ejecución

## 8.1 TC-07 y TC-21 con Playwright

| Caso | Estado | Filas | Comprobaciones | Duración | Evidencia |
|---|---|---|---|---|---|
| TC-07 | PASSED | F1, F2 y "En conjunto" | 28 de 28 | 2.6 s | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-07/playwright/resumen.md) |
| TC-21 | PASSED | F1 a F7 y "En conjunto" | 63 de 63 | 3.6 s, sin contar la preparación de los 6 pagos | [Resumen](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/TC-21/playwright/resumen.md) |

Los 3 PDF se descargaron con el botón "Constancia" y se leyó su contenido. Las pruebas están en `8_Ejecucion/playwright`. Las evidencias de la primera ejecución no cambiaron.

## 8.2 Charters

| Sesión | Hora | Duración real | Hipótesis | Señal de fallo en el experimento | Hallazgos |
|---|---|---|---|---|---|
| SBTM-001 | 00:44:21 a 00:46:55, y 00:49:49 a 00:50:00 | 2 min 44 s de 45 minutos | 7 de 7 | Ninguna | HAL-01 a HAL-04 |
| SBTM-002 | 00:48:13 a 00:49:25, y 00:53:30 a 00:53:35 | 1 min 15 s de 45 minutos | 7 de 7 | Ninguna de código ejecutado ni de datos expuestos. En HYP-11, Adanna no ve el motivo | HAL-05 a HAL-08 |

El segundo horario de cada sesión es un seguimiento de una variante. Las hojas completas están en `6_Exploratorios/escenarios_exploratorios.md`.

## 8.3 Tiempo de pago

| Medida | Serie 1, oficial: 100 en orden | Serie 2: 100 a la vez |
|---|---|---|
| Mínimo | 1.011 s | 1.043 s |
| Mediana | 1.024 s | 1.074 s |
| Media | 1.024 s | 1.071 s |
| **Percentil 95** | 1.033 s | 1.085 s |
| Máximo | 1.036 s | 1.089 s |
| HTTP 201 | 100 de 100 | 100 de 100 |
| En 3.0 s o menos | 100 de 100 | 100 de 100 |

Cada tiempo incluye 1.0 s de demora fija de la entidad simulada. Los ingresos se hicieron antes y no cuentan. El método, los 200 tiempos y el alcance están en [evidencias/RENDIMIENTO](https://github.com/adannaayalabaylo/pagaruna-qa/blob/main/8_Ejecucion/resultados_qa/evidencias/RENDIMIENTO/resumen.md).

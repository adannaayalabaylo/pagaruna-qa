# Auditoría de Historias de Usuario: PagaRuna

**Sistema:** canal web de pago de recibos | **Equipo:** QA | **Fase:** 1, auditoría de requisitos

## Alcance y fuentes

Se revisaron las 6 historias base (HU-01 a HU-06) contra estas fuentes:

- `1_HU_Base/03_historias_usuario_base_PagaRuna.md`: historias originales.
- `1_HU_Base/01_caso_de_negocio_PagaRuna.md`: problema, incidentes (INC), objetivos y alcance.
- `1_HU_Base/02_requerimientos_PagaRuna.md`: requerimientos (RF, RNF), estados, contrato técnico y decisiones D-01 a D-05.

**Cómo leer el documento**

- **CN** = criterio de negocio. **CA** = criterio de aceptación. El número es el de la historia original.
- **[Corregir]** = la historia no lo dice, pero el requerimiento sí lo define. Se arregla sin consultar.
- **[Preguntar]** = ninguna fuente lo define. Lo decide el Product Owner en la pregunta P-XX indicada.
- **[POR DEFINIR: P-XX]** = hueco que se completa con la respuesta a esa pregunta.
- No se ejecutó ninguna prueba: los resultados esperados salen de las fuentes.
- **[SUPUESTO]** = resultado que las fuentes no dicen de forma expresa. Solo se usa en 5 casos límite; 4 se confirman con P-39.

## Resumen

Los hallazgos contados son las omisiones (OM) y los edge cases (EC), porque ambos llevan severidad.

| Historia | Madurez | Alta | Media | Baja | Total | Problema principal |
|---|---|---|---|---|---|---|
| HU-01 Inicio de sesión | Requiere aclaraciones | 10 | 5 | 2 | 17 | "Varios intentos" y "por un tiempo" no se pueden probar, y el aviso de cuenta bloqueada puede revelar que el correo existe |
| HU-02 Recibos pendientes | Requiere aclaraciones | 10 | 7 | 3 | 20 | Pide mostrar el nombre del titular sin decir que va enmascarado, y no dice si se pueden consultar códigos ajenos |
| HU-03 Pago de un recibo | Bloqueado | 26 | 6 | 0 | 32 | Faltan los montos, y pagar primero el más antiguo puede dejar al cliente sin poder pagar nada |
| HU-04 Estado del pago | Bloqueado | 12 | 5 | 0 | 17 | Nadie define qué pasa a los 10 minutos si la entidad sigue sin responder |
| HU-05 Historial y constancia | Requiere aclaraciones | 6 | 8 | 3 | 17 | "Buscar fácilmente" y "datos necesarios" no tienen medida, y la búsqueda no existe en ningún requerimiento |
| HU-06 Anulación | Bloqueado | 14 | 6 | 1 | 21 | El CA4 siempre devuelve el dinero, aunque el CN2 lo prohíbe si la entidad no acepta |
| **Total** | | 78 | 37 | 9 | 124 | |

**Conclusión:** ninguna historia está lista para pasar a Desarrollo. Gran parte se corrige con lo que ya dicen los requerimientos. Quedan 39 preguntas para el Product Owner; las 10 primeras son las que bloquean HU-03, HU-04 y HU-06.

---

# HU-01: Inicio de sesión del cliente

## 1. Diagnóstico de calidad

**Nivel de madurez para QA:** Requiere aclaraciones

| INVEST | Resultado | Motivo |
|---|---|---|
| I - Independiente | Cumple | Se puede construir sola; las demás historias dependen de ella |
| N - Negociable | Cumple | No impone cómo se construye el ingreso ni el bloqueo |
| V - Valiosa | Cumple | Protege el saldo del cliente |
| E - Estimable | Parcial | Sin cantidad de intentos ni duración del bloqueo no se calcula el esfuerzo. RF-02 y RF-03 traen los números |
| S - Pequeña | Cumple | Ingreso, bloqueo y cierre de sesión caben en una entrega |
| T - Comprobable | No cumple | "Varios", "por un tiempo" y "deja de usar" no permiten decidir si una prueba pasa |

**Ambigüedades**

- *"varios intentos fallidos"* -> Falta la cantidad y si son seguidos. RF-02: 5 seguidos.
- *"se bloquea por un tiempo"* -> Falta la duración. RF-02: 15 minutos.
- *"deja de usar la página"* -> Puede ser cerrar la pestaña, cambiar de pestaña o no hacer clic. RF-03 fija 15 minutos de inactividad, pero no qué es actividad (P-28).
- *"un mensaje de error"* -> No dice que el mensaje no debe revelar si el correo existe (RF-02).

**Omisiones y flujos huérfanos**

- **HU01-OM-01 [Alta]** [Corregir] No dice que el error debe ser igual con correo inexistente y con contraseña equivocada (RF-02). Un tercero podría averiguar quién es cliente.
- **HU01-OM-02 [Alta]** [Preguntar] El contrato responde HTTP 423 a una cuenta bloqueada, lo que confirma que el correo existe (P-14).
- **HU01-OM-03 [Alta]** [Preguntar] Cualquiera que sepa un correo puede bloquear esa cuenta cada 15 minutos. No hay otra forma de desbloquearla (P-15).
- **HU01-OM-04 [Media]** [Corregir] Falta que el cliente pueda cerrar sesión cuando quiera (RF-01). El contrato técnico tampoco tiene ruta para hacerlo; Desarrollo debe agregarla.
- **HU01-OM-05 [Alta]** [Preguntar] Solo habla del cliente. Ninguna historia cubre el ingreso del Supervisor, que puede devolver dinero (P-17).
- **HU01-OM-06 [Media]** [Preguntar] No hay recuperación de contraseña, ni está listada como fuera de alcance (P-34).
- **HU01-OM-07 [Media]** [Preguntar] No se sabe si una sesión ya abierta sigue activa cuando la cuenta se bloquea, ni si se permiten varias a la vez (P-35).
- **HU01-OM-08 [Media]** [Preguntar] RF-22 registra pagos, anulaciones e intentos rechazados, pero no aclara si incluye los ingresos fallidos (P-36).

**Criterios de negocio contra criterios de aceptación**

| Criterio de negocio | CA que lo cubren | Cobertura | Qué falta |
|---|---|---|---|
| CN1. Solo el titular puede usar el saldo de su cuenta | CA1, CA4 | Parcial | Que el servidor rechace toda operación sin sesión válida (HTTP 401, RNF-04) |
| CN2. Se debe evitar el ingreso de personas no autorizadas | CA2, CA3 | Parcial | 5 intentos, 15 minutos y mensaje que no revele correos (RF-02) |

**Contradicciones:** RF-02 pide no revelar si el correo existe, pero el HTTP 423 lo revela (ver X-09).

## 2. Escenarios alternativos

| ID | Escenario | Disparador | Comportamiento esperado |
|---|---|---|---|
| HU01-ALT-01 | Ingreso correcto tras 4 fallos | Acierta en el intento 5 | Ingresa. La cuenta de fallos se rompe, porque RF-02 exige fallos seguidos |
| HU01-ALT-02 | Contraseña correcta con cuenta bloqueada | Acierta en el minuto 8 del bloqueo | No ingresa (RF-02). Qué mensaje ve: Por definir → P-14 |
| HU01-ALT-03 | Cierre voluntario | Pulsa "Cerrar sesión" | La sesión termina (RF-01) y toda operación posterior responde 401 |
| HU01-ALT-04 | Sesión vencida al pulsar "Pagar" | 15 minutos sin actividad | Responde 401 y no se crea el pago (RF-03) |
| HU01-ALT-05 | Cliente olvidó su contraseña | No puede ingresar | Por definir → P-34 |

## 3. Matriz de edge cases

| ID | Categoría | Caso límite | Datos / condición | Resultado esperado | Riesgo | Severidad |
|---|---|---|---|---|---|---|
| HU01-EC-01 | Valores límite | Intentos fallidos seguidos | 4, 5 y 6 fallos con `adanna.prueba@example.com` | Con 4 no se bloquea; con 5 sí; el 6 sigue bloqueado (RF-02) | Bloqueo tardío o nunca | Alta |
| HU01-EC-02 | Valores límite | Duración del bloqueo | Contraseña correcta a los 14:59, 15:00 y 15:01 | 14:59 no ingresa; desde 15:01 sí (RF-02). En 15:00 exactos ya ingresa [SUPUESTO] → P-39 | Cliente bloqueado de más | Media |
| HU01-EC-03 | Tiempo | Vencimiento por inactividad | Operar a los 14:59, 15:00 y 15:01 | 14:59 opera; a los 15:01 responde 401 (RF-03). En 15:00 exactos ya responde 401 [SUPUESTO] → P-39 | Uso del saldo en un equipo abandonado | Alta |
| HU01-EC-04 | Concurrencia | Intentos fallidos en paralelo | 10 ingresos erróneos en el mismo segundo | Solo se evalúan 5; el resto encuentra la cuenta bloqueada (RF-02) | Adivinar contraseñas saltando el contador | Alta |
| HU01-EC-05 | Datos | Espacios y mayúsculas en el correo | `" Adanna.Prueba@Example.com "` | Por definir → P-37 | Cliente legítimo bloqueado | Baja |
| HU01-EC-06 | Red y dispositivo | Pérdida de red al ingresar | Se corta el WiFi tras enviar y el cliente reintenta con 4G | Un reintento con datos correctos no suma fallos (RF-02) | Bloqueo injusto | Baja |
| HU01-EC-07 | Seguridad | Inyección en el correo | `' OR 1=1 --` | No ingresa; 400 o 401 y mensaje neutro (RF-02) | Ingreso sin credenciales | Alta |
| HU01-EC-08 | Seguridad | Comparar correo existente e inexistente | `adanna.prueba@example.com` y `nadie@example.com`, 6 fallos cada uno | Del fallo 1 al 5, misma respuesta (RF-02). En el 6: Por definir → P-14 | Lista de clientes expuesta | Alta |
| HU01-EC-09 | Seguridad | Reusar la sesión tras cerrarla | Repetir `GET /api/v1/pagos` con la sesión cerrada | 401 | Robo de sesión | Alta |

## 4. Correcciones

| Texto original | Qué está mal | Cómo debería quedar | Fuente |
|---|---|---|---|
| "El cliente ingresa con su correo y contraseña registrados." | Está bien. Falta el cierre de sesión | Se mantiene y se agrega: "El cliente puede cerrar sesión en cualquier momento" | RF-01 |
| "Si los datos son incorrectos, se muestra un mensaje de error." | No protege la existencia del correo | "Si el correo o la contraseña son incorrectos, se muestra el mismo mensaje en ambos casos, sin revelar si el correo existe. Texto: [POR DEFINIR: P-38]" | RF-02 |
| "Después de varios intentos fallidos, la cuenta se bloquea por un tiempo." | No tiene números | "Tras 5 intentos fallidos seguidos, la cuenta se bloquea por 15 minutos. Aviso al cliente bloqueado: [POR DEFINIR: P-14]" | RF-02 |
| "La sesión debe cerrarse cuando el cliente deja de usar la página." | No dice cuánto tiempo ni qué es dejar de usar | "La sesión vence tras 15 minutos de inactividad y pide ingresar de nuevo. Cuenta como actividad: [POR DEFINIR: P-28]" | RF-03 |

---

# HU-02: Recibos pendientes por código de cliente

## 1. Diagnóstico de calidad

**Nivel de madurez para QA:** Requiere aclaraciones

| INVEST | Resultado | Motivo |
|---|---|---|
| I - Independiente | Parcial | Necesita la sesión de HU-01 y la respuesta de la entidad, que en QA está simulada |
| N - Negociable | Cumple | Deja abierto cómo se presenta la lista |
| V - Valiosa | Cumple | El cliente sabe cuánto debe antes de pagar |
| E - Estimable | Parcial | No se puede estimar "rápido" ni el manejo de una entidad caída |
| S - Pequeña | Cumple | Es una sola consulta con su resultado |
| T - Comprobable | No cumple | "Rápido" y "protegidos" no tienen medida |

**Ambigüedades**

- *"deben mostrarse rápido"* -> Falta el tiempo máximo. RNF-01 solo mide el pago, no la consulta (P-16).
- *"Se muestra el nombre del titular"* -> No dice si es completo. RF-05: enmascarado, por ejemplo "Rosa M.".
- *"deben estar protegidos"* -> No dice qué datos ni cómo. RF-05 cubre el nombre y RF-06 limita las consultas.
- *"mis recibos con mi código de cliente"* -> Da a entender que solo se consulta lo propio, pero ningún requerimiento une el código con el usuario (P-12).

**Omisiones y flujos huérfanos**

- **HU02-OM-01 [Alta]** [Corregir] Falta el límite de 20 consultas por minuto (RF-06). Es el problema "Consulta de deudas ajenas" del caso de negocio.
- **HU02-OM-02 [Alta]** [Corregir] Falta decir que el nombre va enmascarado (RF-05).
- **HU02-OM-03 [Alta]** [Preguntar] Nadie define si un cliente puede consultar cualquier código o solo los suyos (P-12).
- **HU02-OM-04 [Media]** [Corregir] Falta la longitud del código: 8 dígitos, o 10 en RedNube (RF-04).
- **HU02-OM-05 [Media]** [Corregir] Faltan el número, el periodo y el orden del más antiguo al más reciente (RF-05).
- **HU02-OM-06 [Alta]** [Preguntar] Nadie define qué ve el cliente si la entidad no responde la consulta. RF-16 solo cubre el pago (P-16).
- **HU02-OM-07 [Media]** [Preguntar] No se distingue "el código no existe" de "existe, pero no debe nada" (P-31).
- **HU02-OM-08 [Alta]** [Preguntar] Aun con RF-06, un solo usuario puede probar 20 x 60 x 24 = 28,800 códigos al día (P-24).
- **HU02-OM-09 [Baja]** [Preguntar] El código de cliente viaja en la dirección web de la consulta y puede quedar en los registros. RNF-06 no lo menciona (P-36).

**Criterios de negocio contra criterios de aceptación**

| Criterio de negocio | CA que lo cubren | Cobertura | Qué falta |
|---|---|---|---|
| CN1. La deuda mostrada debe ser la misma que tiene la entidad | CA2 | Parcial | Qué hacer si la deuda cambia después de consultarla (P-13) o si la entidad no responde (P-16) |
| CN2. Los datos personales del titular deben estar protegidos | Ninguno; el CA3 va en contra | No cubierto | Nombre enmascarado (RF-05) y límite de consultas (RF-06) |

**Contradicciones:** el CN2 pide proteger los datos y el CA3 muestra el nombre sin restricción. RF-05 lo resuelve (ver X-11). La historia habla de "mi código", pero INC-02 y RF-15 suponen a dos personas con el mismo recibo (ver X-10).

## 2. Escenarios alternativos

| ID | Escenario | Disparador | Comportamiento esperado |
|---|---|---|---|
| HU02-ALT-01 | Código sin deuda | Código válido sin recibos pendientes | Por definir → P-31 |
| HU02-ALT-02 | Entidad lenta o caída | Aguas del Valle no responde o da error 500 | Por definir → P-16 |
| HU02-ALT-03 | Código inexistente | `99999999` en Luz Andina | Se avisa al cliente (CA4, HTTP 404) |
| HU02-ALT-04 | Código de otra persona | Un familiar consulta el recibo de la casa | Por definir → P-12 |
| HU02-ALT-05 | Cambio de entidad con código escrito | Pasa de Luz Andina a RedNube con 8 dígitos | Se valida con 10 dígitos y se rechaza el código de 8 (RF-04) |
| HU02-ALT-06 | El recibo más antiguo está en proceso | Otra persona lo está pagando | RF-05 muestra solo pendientes. Si se avisa que hay uno en proceso: Por definir → P-06 |

## 3. Matriz de edge cases

| ID | Categoría | Caso límite | Datos / condición | Resultado esperado | Riesgo | Severidad |
|---|---|---|---|---|---|---|
| HU02-EC-01 | Valores límite | Longitud en Luz Andina | `4567890`, `45678901`, `456789012` (7, 8, 9 dígitos) | Solo 8 dígitos; el resto 400 (RF-04) | Consultas inválidas a la entidad | Media |
| HU02-EC-02 | Valores límite | Longitud en RedNube | `123456789`, `1234567890`, `12345678901` (9, 10, 11 dígitos) | Solo 10 dígitos; el resto 400 (RF-04) | Cliente de RedNube sin servicio | Media |
| HU02-EC-03 | Valores límite | Consultas por minuto | 19, 20 y 21 consultas | La 20 responde; la 21 da 429 (RF-06) | Búsqueda masiva de deudas | Alta |
| HU02-EC-04 | Tiempo | Límite en el cambio de minuto | 20 consultas a las 10:00:59 y 20 a las 10:01:00 | Por definir → P-24 | 40 consultas en 1 segundo | Media |
| HU02-EC-05 | Tiempo | Vencimiento en año bisiesto | Recibos que vencen el 29/02/2028 y el 01/03/2028 | Primero el del 29/02/2028 (RF-05) | Orden de pago equivocado | Baja |
| HU02-EC-06 | Concurrencia | Límite repartido en dos sesiones | El mismo usuario hace 11 consultas en cada una de 2 pestañas, en 1 minuto | En total pasan 20 y 2 dan 429; el límite es por usuario (RF-06) | Saltarse el límite | Alta |
| HU02-EC-07 | Datos | Código con ceros a la izquierda | `00123456` en Instituto Amaru | Se acepta y conserva los ceros: son 8 dígitos (RF-04) | Se consulta otro código | Alta |
| HU02-EC-08 | Datos | Código con espacios o letras | `" 45678901 "` y `4567890A` | Letras: 400 (RF-04). Espacios: Por definir → P-37 | Rechazo de códigos válidos | Baja |
| HU02-EC-09 | Datos | Nombres especiales | "Rosa María Ñahui O'Connor" y "Bodega Prueba S.A.C." | Enmascarado sin dañar ñ ni apóstrofe (RF-05). Forma exacta: Por definir → P-32 | Se expone de más o no se reconoce al titular | Media |
| HU02-EC-10 | Red y dispositivo | Respuesta atrasada de otra consulta | Con 4G lento consulta `45678901` y enseguida `45678902` | Se muestra solo la deuda del último código (CN1) | Pagar el recibo de otra persona | Alta |
| HU02-EC-11 | Seguridad | Nombre completo en la respuesta del servidor | Revisar la respuesta, no solo la pantalla | El nombre llega ya enmascarado desde el servidor (CN2, RF-05) | Fuga de datos personales | Alta |

## 4. Correcciones

| Texto original | Qué está mal | Cómo debería quedar | Fuente |
|---|---|---|---|
| "Como cliente de PagaRuna, quiero consultar mis recibos con mi código de cliente para saber cuánto debo antes de pagar." | "Mi código" no es exacto si se pueden consultar códigos de otros | Se mantiene hasta responder: [POR DEFINIR: P-12] | INC-02, RF-15 |
| "El cliente elige la entidad e ingresa su código." | No valida la longitud ni limita las consultas | "El cliente elige la entidad e ingresa un código de 8 dígitos (Luz Andina, Aguas del Valle, Instituto Amaru) o 10 dígitos (RedNube). Puede hacer hasta 20 consultas por minuto" | RF-04, RF-06 |
| "Los recibos pendientes deben mostrarse rápido, con su monto y vencimiento." | "Rápido" no se mide; faltan datos y orden | "Se muestran los recibos pendientes con número, periodo, vencimiento y monto, del más antiguo al más reciente, en un máximo de [POR DEFINIR: P-16] segundos" | RF-05 |
| "Se muestra el nombre del titular para confirmar que el código es correcto." | Expone un dato personal | "Se muestra el nombre del titular enmascarado, por ejemplo 'Rosa M.', para confirmar que el código es correcto" | RF-05 |
| "Si el código no existe, se debe avisar al cliente." | La regla está bien. Falta el caso sin deuda | Se mantiene y se agrega: "Si el código existe y no tiene recibos pendientes: [POR DEFINIR: P-31]" | Contrato, HTTP 404 |

---

# HU-03: Pago de un recibo con saldo

## 1. Diagnóstico de calidad

**Nivel de madurez para QA:** Bloqueado. El orden de pago, el límite diario y el código de verificación tienen huecos que cambian el cobro.

| INVEST | Resultado | Motivo |
|---|---|---|
| I - Independiente | Parcial | Necesita HU-01 y HU-02, y su final depende de HU-04 cuando la entidad no responde |
| N - Negociable | Cumple | Dice qué se cobra, no cómo se construye |
| V - Valiosa | Cumple | Es la operación que da la comisión a PagaRuna |
| E - Estimable | No cumple | No se conoce el canal del código ni qué pasa si vence |
| S - Pequeña | No cumple | Junta cobro, comisión, orden, límite diario, código de verificación y control de duplicados. El código podría ir en una historia aparte |
| T - Comprobable | No cumple | "Monto alto", "límite permitido" y "mensaje amigable" no se pueden comprobar |

**Ambigüedades**

- *"Si el monto es alto"* -> Falta la cifra. RF-11: más de S/ 500.00, es decir, desde S/ 500.01, mirando solo el recibo.
- *"una validación adicional"* -> Falta cuál. RF-11: código de 6 dígitos, 90 segundos, un solo uso, 3 intentos.
- *"el límite permitido"* -> Mezcla dos límites: por recibo (RF-09) y por día (RF-10).
- *"un mensaje amigable"* -> Es una opinión, no un resultado. Falta el texto (P-38).
- *"Al terminar"* -> No dice que el recibo pasa a Pagado solo cuando la entidad confirma.
- *"el recibo más antiguo"* -> No dice si manda el vencimiento o el periodo, ni qué pasa en un empate (P-26).

**Omisiones y flujos huérfanos**

- **HU03-OM-01 [Alta]** [Corregir] Ningún CA cubre el doble cobro, causa de INC-01 e INC-02: clave única por intento (RF-14) y un solo pago por recibo aunque haya dos usuarios (RF-15).
- **HU03-OM-02 [Alta]** [Corregir] Ningún CA exige pagar primero el más antiguo (RF-08), aunque es el CN2.
- **HU03-OM-03 [Alta]** [Corregir] Ningún CA dice que la comisión se muestra antes de confirmar ni su monto, S/ 1.50 (RF-12).
- **HU03-OM-04 [Alta]** [Preguntar] Si el más antiguo está fuera del rango pagable, el cliente no puede pagar ninguno de los siguientes (P-05).
- **HU03-OM-05 [Alta]** [Preguntar] Si el más antiguo está en proceso o sin confirmar, no se sabe si se puede pagar el siguiente (P-06).
- **HU03-OM-06 [Alta]** [Preguntar] No se sabe si un pago sin confirmar ocupa el límite diario ni si uno revertido o rechazado lo libera. D-02 solo habla de anular (P-07).
- **HU03-OM-07 [Alta]** [Preguntar] Nadie define por dónde llega el código de verificación (P-09). El contrato tampoco tiene ruta para pedirlo o validarlo.
- **HU03-OM-08 [Alta]** [Preguntar] D-04 resuelve los 3 fallos, pero no qué pasa si el código vence o el cliente abandona. El recibo podría quedar en proceso para siempre (P-10).
- **HU03-OM-09 [Alta]** [Preguntar] No se sabe si se puede reenviar el código ni si los intentos vuelven a empezar (P-11).
- **HU03-OM-10 [Alta]** [Preguntar] La deuda puede cambiar entre la consulta y el pago (P-13).
- **HU03-OM-11 [Media]** [Preguntar] Ninguna historia ni requerimiento muestra el saldo al cliente, ni dice qué puede hacer si no alcanza (P-27).
- **HU03-OM-12 [Media]** [Preguntar] RF-14 no dice qué pasa si la misma clave llega con otro recibo (P-25).
- **HU03-OM-13 [Media]** [Corregir] No dice que no hay pagos parciales (RF-07).

**Criterios de negocio contra criterios de aceptación**

| Criterio de negocio | CA que lo cubren | Cobertura | Qué falta |
|---|---|---|---|
| CN1. El cliente debe conocer la comisión antes de pagar | CA2 | Parcial | El CA2 la cobra, pero no la muestra antes (RF-12) |
| CN2. Se debe pagar primero el recibo más antiguo | Ninguno | No cubierto | Todo el criterio (RF-08) y sus excepciones (P-05, P-06, P-26) |
| CN3. Un recibo no puede cobrarse dos veces | CA1, CA6 | Parcial | Doble clic (RF-14) y dos usuarios a la vez (RF-15) |

**Contradicciones:** el CA6 choca con RF-16 (X-05). RF-08 choca con RF-09 (X-01) y con RF-16 (X-02).

## 2. Escenarios alternativos

| ID | Escenario | Disparador | Comportamiento esperado |
|---|---|---|---|
| HU03-ALT-01 | Retrocede antes de confirmar | Ve la comisión y vuelve atrás | No se cobra y el recibo sigue `PENDIENTE` (RF-12: primero se muestra, luego se confirma) |
| HU03-ALT-02 | Elige un recibo que no es el más antiguo | Debe marzo y abril, y elige abril | Se rechaza con 422 (RF-08) |
| HU03-ALT-03 | Falla 3 veces el código | 3 códigos erróneos | Pago `RECHAZADO` y recibo `PENDIENTE` (D-04) |
| HU03-ALT-04 | El código vence o el cliente cierra la página | Pasan 90 segundos sin completarlo | Por definir → P-10 |
| HU03-ALT-05 | Pide otro código | El primero no llegó | Por definir → P-11 |
| HU03-ALT-06 | La entidad rechaza el pago | Respuesta de rechazo | Pago `RECHAZADO`, recibo `PENDIENTE` (tabla de estados) y dinero devuelto (HU-04 CA3) |
| HU03-ALT-07 | La entidad no responde | Pasan 5 segundos | Pago `PENDIENTE_CONFIRMACION`, HTTP 202; el recibo no puede pagarse otra vez (RF-16). Sigue en HU-04 |
| HU03-ALT-08 | Recibo pagado en la ventanilla de la entidad | Lo pagó después de consultar en la web | Por definir → P-13 |
| HU03-ALT-09 | Cierra sesión en otra pestaña mientras espera el código | Sesión terminada con pago en curso | Enviar el código responde 401. Destino del pago: Por definir → P-10 |

Sobre la sesión durante la espera del código: pulsar "Pagar" ya es actividad y la sesión dura 15 minutos, por lo que no vence dentro de los 90 segundos. El riesgo real es que el cliente la cierre.

## 3. Matriz de edge cases

| ID | Categoría | Caso límite | Datos / condición | Resultado esperado | Riesgo | Severidad |
|---|---|---|---|---|---|---|
| HU03-EC-01 | Valores límite | Monto mínimo | S/ 0.99, S/ 1.00, S/ 1.01; además S/ 0.00 y S/ -5.00 | Solo se pagan 1.00 y 1.01 (RF-09) | Cobros sin sentido o saldo que sube | Alta |
| HU03-EC-02 | Valores límite | Monto máximo | S/ 1,499.99, S/ 1,500.00, S/ 1,500.01 | Los dos primeros se pagan; el tercero no (RF-09) | Pago fuera de regla | Alta |
| HU03-EC-03 | Valores límite | Cuándo se pide el código | S/ 499.99, S/ 500.00, S/ 500.01 | Solo S/ 500.01 lo pide. La comisión no cuenta: 500.00 + 1.50 no lo pide (RF-11) | Pago alto sin control | Alta |
| HU03-EC-04 | Valores límite | Límite diario | Ya pagó S/ 2,000.00; intenta 999.99, 1,000.00 y 1,000.01 | Los dos primeros entran; el tercero da 422. La comisión no suma (RF-10, D-01) | Superar el límite | Alta |
| HU03-EC-05 | Valores límite | Saldo justo | Recibo S/ 120.00; saldo 121.49, 121.50 y 121.51 | 121.49 da 422; con 121.50 el saldo queda en 0.00 (RF-13) | Saldo negativo | Alta |
| HU03-EC-06 | Valores límite | Vida e intentos del código | Código correcto a los 89, 90 y 91 s; intentos 2, 3 y 4 | A los 89 s vale, y hasta el intento 3 (RF-11, D-04). A los 90 s exactos todavía vale [SUPUESTO] → P-39. A los 91 s: Por definir → P-10 | Código vencido aceptado | Alta |
| HU03-EC-07 | Concurrencia | Doble clic en "Pagar" | 2 envíos con la misma clave en 100 ms | Un solo cobro (RF-14). Repite INC-01 | Doble cobro | Alta |
| HU03-EC-08 | Concurrencia | Dos personas, mismo recibo | 2 usuarios pagan a la vez el recibo de Luz Andina | Uno paga y el otro recibe 409 sin cobro (RF-15). Repite INC-02 | Doble cobro | Alta |
| HU03-EC-09 | Concurrencia | Dos recibos distintos con un mismo saldo | Saldo S/ 300.00; 2 pagos de S/ 200.00 en dos pestañas | Uno entra; el otro da 422 (RF-13) | Saldo de S/ -103.00 | Alta |
| HU03-EC-10 | Concurrencia | Dos pagos a la vez contra el límite | Ya pagó S/ 2,000.00; envía 2 de S/ 600.00 a la vez | Solo entra uno; el total queda en 2,600.00 (RF-10) | Total de S/ 3,200.00 | Alta |
| HU03-EC-11 | Tiempo | Límite al cambiar el día | Con S/ 3,000.00 usados, paga S/ 100.00 a las 23:59:59 y a las 00:00:01 de Lima | A las 23:59:59 da 422; a las 00:00:01 entra (RF-10) | Corte en hora UTC, a las 19:00 de Lima | Alta |
| HU03-EC-12 | Tiempo | Pago que cruza la medianoche | Inicia 23:59:58 y se confirma 00:00:03 | Cuenta para el día en que inició (D-05) | Límite mal calculado | Media |
| HU03-EC-13 | Tiempo | Dos recibos con el mismo vencimiento | Ambos vencen el 15/04/2026: S/ 80.00 y S/ 60.00 | Por definir → P-26 | El cliente no puede pagar ninguno | Media |
| HU03-EC-14 | Datos | Clave única con mal formato o ausente | Clave vacía y `12345` | 400, sin cobro (RF-14 exige UUID v4) | Pago sin control de duplicados | Alta |
| HU03-EC-15 | Datos | Código que empieza en cero | `004512` | Se acepta con sus 6 dígitos (RF-11) | Código válido rechazado | Media |
| HU03-EC-16 | Red y dispositivo | Cambio de WiFi a 4G tras confirmar | La respuesta no llega y la web reintenta con la misma clave | No hay segundo cobro (RF-14) | Doble cobro | Alta |
| HU03-EC-17 | Seguridad | Monto alterado en el envío | Recibo de S/ 480.00 enviado como S/ 1.00 | Nunca se cobra un monto distinto al del recibo (RF-07) | Pagar S/ 1.00 por una deuda de S/ 480.00 | Alta |
| HU03-EC-18 | Seguridad | Saltarse el código | Enviar por API un pago de S/ 900.00 sin código | 403, sin cobro (RF-11) | Robo de saldo | Alta |
| HU03-EC-19 | Seguridad | Código usado dos veces | Reusar el código de un pago en otro | Se rechaza: es de un solo uso (RF-11) | Robo de saldo | Alta |

## 4. Correcciones

| Texto original | Qué está mal | Cómo debería quedar | Fuente |
|---|---|---|---|
| "Solo se pueden pagar los recibos con estado Pendiente." | Está bien, pero no cubre el CN2 ni el CN3 | Se mantiene y se agrega: "Si hay varios pendientes del mismo código, se paga primero el más antiguo. Un recibo se paga una sola vez, aunque el cliente pulse dos veces o dos usuarios paguen a la vez" | RF-08, RF-14, RF-15 |
| "Se cobra el monto del recibo más la comisión." | No da el monto ni exige mostrarlo antes | "Antes de confirmar se muestran el monto del recibo, la comisión de S/ 1.50 y el total. Se cobra ese total. No hay pagos parciales" | RF-07, RF-12 |
| "Si el monto es alto, se pide una validación adicional." | Sin cifra ni tipo de validación | "Si el recibo supera S/ 500.00, se pide un código de 6 dígitos, válido por 90 segundos, de un solo uso y con 3 intentos. Se envía por [POR DEFINIR: P-09]. Si falla 3 veces, el pago queda Rechazado y el recibo vuelve a Pendiente. Si vence: [POR DEFINIR: P-10]" | RF-11, D-04 |
| "El pago no puede superar el límite permitido." | No dice cuál; son dos | "El recibo debe ser de S/ 1.00 a S/ 1,500.00. Cada usuario paga hasta S/ 3,000.00 por día, en hora de Lima, sin contar la comisión. Pagos sin confirmar, revertidos o rechazados: [POR DEFINIR: P-07]" | RF-09, RF-10, D-01 |
| "Si el saldo no alcanza, se muestra un mensaje amigable." | "Amigable" no se puede comprobar y falta la regla | "Si el saldo no cubre el recibo más la comisión, no se cobra nada, el recibo sigue Pendiente y se muestra: [POR DEFINIR: P-38]" | RF-13 |
| "Al terminar, el recibo pasa a estado Pagado." | Es falso si la entidad no confirma. Repite INC-03 | "El recibo pasa a Pagado solo cuando el pago queda Confirmado. Si la entidad no responde en 5 segundos, el pago queda Pendiente de confirmación y el recibo no puede pagarse otra vez" | RF-16, estados |

---

# HU-04: Estado del pago cuando la entidad no responde

## 1. Diagnóstico de calidad

**Nivel de madurez para QA:** Bloqueado. Sin P-01 y P-02 no hay resultado esperado para el caso principal de la historia.

| INVEST | Resultado | Motivo |
|---|---|---|
| I - Independiente | Parcial | Solo existe si hay un pago de HU-03 |
| N - Negociable | Cumple | No fija cómo se consulta el estado |
| V - Valiosa | Cumple | Responde a INC-03: se cobró y el recibo quedó pendiente |
| E - Estimable | No cumple | No se sabe qué hacer a los 10 minutos ni con una confirmación tardía |
| S - Pequeña | Parcial | Une dos trabajos: mostrar el estado y resolver los pagos sin confirmar |
| T - Comprobable | No cumple | "Demora", "poco tiempo", "afectado" y "más tarde" no tienen medida |

**Ambigüedades**

- *"Si la entidad demora en responder"* -> Falta desde cuándo es demora. RF-16: 5 segundos.
- *"en poco tiempo"* -> Falta el plazo. RF-17: máximo 10 minutos.
- *"el cliente no debe verse afectado"* -> No se puede cumplir al pie de la letra: su dinero queda retenido hasta 10 minutos.
- *"Si el pago no se completa"* -> Mezcla `RECHAZADO` y `REVERTIDO`, que son finales distintos.
- *"en qué estado se encuentra su pago"* -> No lista los estados posibles.
- *"más tarde"* -> No dice dónde lo revisa ni si alguien le avisa (P-21).

**Omisiones y flujos huérfanos**

- **HU04-OM-01 [Alta]** [Preguntar] RF-17 exige un final en 10 minutos, pero no dice cuál si la entidad sigue sin responder (P-01).
- **HU04-OM-02 [Alta]** [Preguntar] Nadie define qué hacer si la entidad confirma después de revertir (P-02).
- **HU04-OM-03 [Alta]** [Preguntar] RF-16 cubre el silencio, pero no un error técnico rápido o un corte de conexión (P-04).
- **HU04-OM-04 [Alta]** [Corregir] Falta decir que el recibo no puede pagarse otra vez mientras se espera (RF-16).
- **HU04-OM-05 [Alta]** [Corregir] Falta decir que al revertir se devuelve también la comisión (RF-17).
- **HU04-OM-06 [Media]** [Preguntar] No se sabe si se avisa al cliente cuando el pago se resuelve (P-21).
- **HU04-OM-07 [Media]** [Corregir] Falta decir que cada cliente solo ve el estado de sus pagos (RF-18, HTTP 404).

**Criterios de negocio contra criterios de aceptación**

| Criterio de negocio | CA que lo cubren | Cobertura | Qué falta |
|---|---|---|---|
| CN1. Ningún cliente debe perder dinero por una falla de la entidad | CA2, CA3 | Parcial | Devolver también la comisión (RF-17), decidir el final sin respuesta (P-01) y la confirmación tardía (P-02) |
| CN2. Los pagos sin confirmar deben resolverse en poco tiempo | Ninguno | No cubierto | El plazo de 10 minutos (RF-17) |

**Contradicciones:** el CA2 choca con RF-16 (X-12). RF-17 obliga a decidir sin información (X-06) y la confirmación tardía deja cuentas que no cuadran (X-07).

Aclaración: RNF-01 (3.0 s) y RF-16 (5 s) no se contradicen. RNF-01 solo aplica cuando la entidad responde con normalidad.

## 2. Escenarios alternativos

| ID | Escenario | Disparador | Comportamiento esperado |
|---|---|---|---|
| HU04-ALT-01 | La entidad confirma dentro del plazo | Responde en el minuto 3 | Pago `CONFIRMADO`, recibo `PAGADO` (RF-17) |
| HU04-ALT-02 | La entidad informa que no recibió el pago | Responde en el minuto 6 | Pago `REVERTIDO`, se devuelven monto y comisión, recibo `PENDIENTE` (RF-17) |
| HU04-ALT-03 | La entidad nunca responde | Se cumplen 10 minutos | Por definir → P-01 |
| HU04-ALT-04 | La entidad confirma tarde | Confirma en el minuto 14, ya revertido | Por definir → P-02 |
| HU04-ALT-05 | La entidad da error técnico | Error 500 a los 2 segundos | Por definir → P-04 |
| HU04-ALT-06 | El cliente cierra la página | Sale con el pago sin confirmar | El pago se resuelve igual en 10 minutos (RF-17) y lo ve al volver (CA4) |
| HU04-ALT-07 | El cliente intenta pagar otra vez | Pago en `PENDIENTE_CONFIRMACION` | 409, sin segundo cobro (RF-16) |
| HU04-ALT-08 | El Supervisor intenta anularlo mientras espera | Pago en `PENDIENTE_CONFIRMACION` | No se permite: debe estar `CONFIRMADO` (RF-20) |

## 3. Matriz de edge cases

| ID | Categoría | Caso límite | Datos / condición | Resultado esperado | Riesgo | Severidad |
|---|---|---|---|---|---|---|
| HU04-EC-01 | Valores límite | Espera a la entidad | Responde a los 4.9, 5.0 y 5.1 s | A 4.9 s se toma la respuesta; a 5.0 s exactos también [SUPUESTO] → P-39; a 5.1 s ya está `PENDIENTE_CONFIRMACION` (RF-16) | Estado equivocado | Alta |
| HU04-EC-02 | Valores límite | Plazo de resolución | Revisar a los 9:59, 10:00 y 10:01 min | A las 10:01 ya no puede estar sin confirmar (RF-17). Estado final: Por definir → P-01 | Dinero retenido sin final | Alta |
| HU04-EC-03 | Valores límite | Monto devuelto | Saldo S/ 500.00; pago de S/ 200.00 que se revierte | Saldo: 500.00, 298.50 y otra vez 500.00 (RF-17) | El cliente pierde S/ 1.50 | Alta |
| HU04-EC-04 | Concurrencia | La confirmación llega al mismo tiempo que la reversión | Ambas a los 10:00 min exactos | Queda un solo estado final (tabla de estados). Si la confirmación llega después: Por definir → P-02 | Recibo pagado y dinero devuelto | Alta |
| HU04-EC-05 | Concurrencia | Reversión ejecutada dos veces | Dos procesos revierten el mismo pago de S/ 200.00 | Se devuelve una vez: S/ 201.50, no S/ 403.00 (RF-17, estados) | Pérdida para PagaRuna | Alta |
| HU04-EC-06 | Tiempo | Pago sin confirmar que cruza la medianoche | Inicia 23:58 y se revierte 00:08 | El pago es del primer día (D-05). Si libera límite: Por definir → P-07 | Límite mal calculado | Media |
| HU04-EC-07 | Datos | Confirmación con datos que no coinciden | La entidad confirma S/ 20.00 para un pago de S/ 200.00 | Por definir → P-04 | Deuda mal cerrada | Media |
| HU04-EC-08 | Red y dispositivo | El cliente pierde la red mientras espera | Sin señal a los 4 s; vuelve en 2 minutos | Ve el estado real y la web no crea otro pago (RF-14, RF-16) | Doble cobro | Alta |
| HU04-EC-09 | Tiempo | Página de estado abierta que se actualiza sola | 16 minutos sin tocar la página | Por definir → P-28 | La sesión no vence nunca | Media |
| HU04-EC-10 | Seguridad | Ver el pago de otro cliente | Cambiar el id en `GET /api/v1/pagos/{id}` | 404 (RF-18) | Fuga de datos | Alta |

## 4. Correcciones

| Texto original | Qué está mal | Cómo debería quedar | Fuente |
|---|---|---|---|
| "Los pagos sin confirmar deben resolverse en poco tiempo para evitar reclamos." | "Poco tiempo" no se mide | "Los pagos sin confirmar deben resolverse en un máximo de 10 minutos para evitar reclamos" | RF-17 |
| "El cliente puede ver en qué estado se encuentra su pago." | No dice cuáles ni que solo ve los suyos | "El cliente ve el estado de sus propios pagos: En proceso, Confirmado, Rechazado, Pendiente de confirmación, Revertido o Anulado" | RF-18, estados |
| "Si la entidad demora en responder, el cliente no debe verse afectado." | Sin medida e imposible al pie de la letra | "Si la entidad no responde en 5 segundos, el pago queda Pendiente de confirmación y el recibo no puede pagarse otra vez. En un máximo de 10 minutos pasa a Confirmado o Revertido. Si la entidad sigue sin responder: [POR DEFINIR: P-01]" | RF-16, RF-17 |
| "Si el pago no se completa, se devuelve el dinero al cliente." | No menciona la comisión ni el recibo | "Si el pago se revierte, se devuelven el monto del recibo y la comisión, y el recibo vuelve a Pendiente. Si la entidad confirma después: [POR DEFINIR: P-02]" | RF-17, estados |
| "El cliente puede volver más tarde a revisar el estado." | La idea está bien; falta dónde y si hay aviso | "El cliente puede revisar el estado desde su historial, aunque haya cerrado la página. Aviso al resolverse: [POR DEFINIR: P-21]" | RF-18 |

---

# HU-05: Consulta de pagos y descarga de constancia

## 1. Diagnóstico de calidad

**Nivel de madurez para QA:** Requiere aclaraciones

| INVEST | Resultado | Motivo |
|---|---|---|
| I - Independiente | Parcial | Necesita pagos hechos en HU-03 para mostrar algo |
| N - Negociable | Cumple | Deja abierta la presentación de la lista y la constancia |
| V - Valiosa | Cumple | Da un sustento al cliente ante un reclamo |
| E - Estimable | Parcial | La búsqueda y el formato del archivo no están definidos |
| S - Pequeña | Parcial | Une lista, búsqueda y constancia. La búsqueda podría separarse |
| T - Comprobable | No cumple | "Fácilmente" y "datos necesarios" no permiten decidir si cumple |

**Ambigüedades**

- *"buscar un pago fácilmente"* -> No dice por qué datos. Ningún requerimiento define una búsqueda (P-22).
- *"los datos necesarios del pago"* -> Falta la lista. RF-19 la da.
- *"servir como sustento ante la entidad"* -> No dice qué exige la entidad para aceptarla (P-19).
- *"la lista de sus pagos"* -> No dice el orden, la cantidad por página (RF-18 sí) ni qué estados aparecen (P-30).

**Omisiones y flujos huérfanos**

- **HU05-OM-01 [Alta]** [Corregir] Faltan los datos de la constancia: número de operación de 10 dígitos, entidad, número de recibo, monto, comisión, fecha y hora de Lima (RF-19).
- **HU05-OM-02 [Alta]** [Corregir] Falta decir que solo un pago confirmado genera constancia (RF-19). Uno sin confirmar o revertido no la tiene.
- **HU05-OM-03 [Alta]** [Corregir] El CA1 dice "sus pagos", pero no que el servidor impida ver o descargar los de otro cliente (RF-18, RNF-04).
- **HU05-OM-04 [Alta]** [Preguntar] Si un pago se anula, el cliente conserva una constancia que dice que pagó (P-20).
- **HU05-OM-05 [Media]** [Preguntar] RF-19 no incluye código de cliente ni titular, que la entidad podría exigir (P-19).
- **HU05-OM-06 [Media]** [Preguntar] No se define el formato del archivo (P-23). El contrato tampoco tiene ruta para descargarlo.
- **HU05-OM-07 [Media]** [Preguntar] Ninguna fuente define la búsqueda (P-22).
- **HU05-OM-08 [Media]** [Preguntar] No se dice si la hora es la de inicio o la de confirmación, ni si el historial también usa hora de Lima (P-29).
- **HU05-OM-09 [Baja]** [Corregir] Faltan el orden, del más reciente al más antiguo, y las páginas de 10 (RF-18).

**Criterios de negocio contra criterios de aceptación**

| Criterio de negocio | CA que lo cubren | Cobertura | Qué falta |
|---|---|---|---|
| CN1. La constancia debe servir como sustento ante la entidad | CA3, CA4 | Parcial | Datos exactos (RF-19), si bastan (P-19) y qué pasa al anular (P-20) |
| CN2. Cada cliente solo puede ver sus propios pagos | CA1 | Parcial | Que el servidor lo impida en la lista, el detalle y la descarga (RF-18, RNF-04) |

**Contradicciones:** entre criterios no hay. Sí hay tensión entre el CN1 y la anulación de HU-06: la constancia descargada deja de ser cierta (ver X-14).

## 2. Escenarios alternativos

| ID | Escenario | Disparador | Comportamiento esperado |
|---|---|---|---|
| HU05-ALT-01 | Cliente sin pagos | Primer ingreso | Lista vacía, sin error (RF-18). Texto: Por definir → P-38 |
| HU05-ALT-02 | Constancia de un pago sin confirmar | Pago en `PENDIENTE_CONFIRMACION` | No hay constancia hasta que se confirme (RF-19) |
| HU05-ALT-03 | Constancia de un pago anulado | Se anuló después de descargarla | Por definir → P-20 |
| HU05-ALT-04 | Búsqueda sin resultados | Busca un pago que no existe | Por definir → P-22 |
| HU05-ALT-05 | Dos personas pagan recibos de la misma casa | Adanna paga marzo y Luis paga abril | Cada uno ve solo el pago que hizo (RF-18) |

## 3. Matriz de edge cases

| ID | Categoría | Caso límite | Datos / condición | Resultado esperado | Riesgo | Severidad |
|---|---|---|---|---|---|---|
| HU05-EC-01 | Valores límite | Tamaño de página | Clientes con 0, 9, 10 y 11 pagos | Con 10 hay una página; con 11, dos (RF-18) | Pagos que no se ven | Media |
| HU05-EC-02 | Concurrencia | Pago nuevo mientras se cambia de página | Con 20 pagos, entra uno nuevo al pasar a la página 2 | Ningún pago deja de verse (RF-18) | Cliente cree que pagó dos veces | Baja |
| HU05-EC-03 | Concurrencia | Anulación durante la descarga | El Supervisor anula mientras el cliente descarga | Por definir → P-20 | Constancia válida de un pago anulado | Media |
| HU05-EC-04 | Tiempo | Hora de Lima en la constancia | Pago a las 20:30 del 31/03/2026 en Lima, 01:30 del 01/04/2026 en UTC | Constancia con 31/03/2026 20:30 (RF-19) | La entidad rechaza el sustento | Alta |
| HU05-EC-05 | Tiempo | Pago que cruza la medianoche | Inicia 23:58 y se confirma 00:03 | El día es el de inicio (D-05). Hora impresa: Por definir → P-29 | Fecha discutible en un reclamo | Media |
| HU05-EC-06 | Datos | Número de operación con ceros | `0000000123` | Se ven siempre los 10 dígitos (RF-19) | No se ubica la operación | Media |
| HU05-EC-07 | Red y dispositivo | Descarga cortada en celular de 360 px | Pierde 4G a mitad y reintenta | Se descarga completa, con el mismo número de operación (RF-19, RNF-07) | Constancias distintas del mismo pago | Baja |
| HU05-EC-08 | Seguridad | Descargar la constancia de otro cliente | Cambiar el id del pago | 404 (RF-18) | Fuga de datos | Alta |

## 4. Correcciones

| Texto original | Qué está mal | Cómo debería quedar | Fuente |
|---|---|---|---|
| "El cliente ve la lista de sus pagos." | La idea está bien; faltan orden, páginas y control de acceso | "El cliente ve solo sus propios pagos, del más reciente al más antiguo, en páginas de 10. Si pide el de otro, se responde que no existe. Estados que aparecen: [POR DEFINIR: P-30]" | RF-18 |
| "El cliente puede buscar un pago fácilmente." | "Fácilmente" no se mide y la búsqueda no está en los requerimientos | "El cliente puede buscar sus pagos por [POR DEFINIR: P-22]" | Ninguna |
| "La constancia debe tener los datos necesarios del pago." | No dice qué datos | "La constancia muestra número de operación de 10 dígitos, entidad, número de recibo, monto, comisión, fecha y hora de Lima. Otros datos: [POR DEFINIR: P-19]" | RF-19 |
| "La constancia se puede descargar desde el historial." | No dice para qué pagos ni en qué formato | "Desde el historial se descarga la constancia de los pagos Confirmados, en formato [POR DEFINIR: P-23]. Pagos anulados: [POR DEFINIR: P-20]" | RF-19 |

---

# HU-06: Anulación de un pago

## 1. Diagnóstico de calidad

**Nivel de madurez para QA:** Bloqueado. El CN2 y el CA4 dan resultados opuestos cuando la entidad no acepta.

| INVEST | Resultado | Motivo |
|---|---|---|
| I - Independiente | Parcial | Necesita un pago confirmado de HU-03 y un ingreso de Supervisor que ninguna historia cubre |
| N - Negociable | Cumple | No impone cómo se busca ni se anula |
| V - Valiosa | Cumple | Corrige errores y resuelve el problema "Anulaciones sin control" |
| E - Estimable | No cumple | Falta el trato con la entidad y la búsqueda del Supervisor |
| S - Pequeña | Parcial | Une la búsqueda de pagos y la anulación con devolución |
| T - Comprobable | No cumple | "Recientes" no se mide y hay dos resultados posibles ante un rechazo |

**Ambigüedades**

- *"pagos recientes"* -> Falta el plazo. RF-20: del mismo día y antes de las 22:00, hora de Lima.
- *"busca el pago"* -> No dice por qué datos ni sobre qué pagos (P-18).
- *"el motivo de la anulación"* -> Falta el tamaño. RF-21: de 10 a 200 caracteres.
- *"el dinero vuelve al cliente"* -> No dice si incluye la comisión. D-03: sí.
- *"Si la entidad no acepta la anulación"* -> No dice si el silencio cuenta como no aceptar (P-03).

**Omisiones y flujos huérfanos**

- **HU06-OM-01 [Alta]** [Preguntar] El CN2 no tiene criterio de aceptación. Tampoco RF-20, RF-21 ni los estados contemplan que la entidad rechace o no responda (P-03).
- **HU06-OM-02 [Alta]** [Preguntar] Un pago hecho desde las 22:00 no se puede anular nunca: ese día ya pasó la hora y al siguiente ya no es del mismo día (P-08).
- **HU06-OM-03 [Alta]** [Corregir] Falta decir que solo un Supervisor puede anular y que el servidor lo controla (RF-20, RNF-04).
- **HU06-OM-04 [Alta]** [Corregir] Falta decir que el pago debe estar Confirmado (RF-20).
- **HU06-OM-05 [Alta]** [Corregir] El CA2 registra el motivo, pero no el responsable, la fecha ni el resultado (RF-22), que pide el CN1.
- **HU06-OM-06 [Alta]** [Preguntar] No se sabe si un Supervisor puede pagar como cliente y anular su propio pago (P-17).
- **HU06-OM-07 [Alta]** [Preguntar] El Supervisor no tiene requerimiento ni ruta para buscar pagos: RF-18 limita el historial a lo propio (P-18).
- **HU06-OM-08 [Media]** [Preguntar] No se avisa al cliente, que vuelve a deber un recibo sin saberlo (P-21).
- **HU06-OM-09 [Media]** [Corregir] Falta decir que anular libera el límite de ese día (D-02).
- **HU06-OM-10 [Baja]** [Preguntar] No se dice quién puede ver el registro de anulaciones ni cuánto tiempo se guarda (P-36).

**Criterios de negocio contra criterios de aceptación**

| Criterio de negocio | CA que lo cubren | Cobertura | Qué falta |
|---|---|---|---|
| CN1. Toda anulación debe tener un responsable y un motivo | CA2 | Parcial | El responsable, la fecha y el resultado (RF-22), y el tamaño del motivo (RF-21) |
| CN2. Si la entidad no acepta la anulación, no se devuelve el dinero | Ninguno; el CA4 va en contra | No cubierto | Un criterio para el rechazo y otro para el silencio (P-03) |

**Contradicciones:** CN2 contra CA4 (X-03) y la regla de horario que deja pagos sin anulación posible (X-04).

## 2. Escenarios alternativos

| ID | Escenario | Disparador | Comportamiento esperado |
|---|---|---|---|
| HU06-ALT-01 | La entidad rechaza la anulación | Responde que no acepta | No se devuelve el dinero (CN2). Estado del pago y del recibo: Por definir → P-03 |
| HU06-ALT-02 | La entidad no responde a la anulación | Sin respuesta | Por definir → P-03 |
| HU06-ALT-03 | El cliente paga de nuevo tras la anulación | El recibo volvió a `PENDIENTE` | Se permite como pago nuevo, con otra clave (RF-14, RF-21) |
| HU06-ALT-04 | Un cliente intenta anular | Llama a la ruta de anulación | 403, y el intento queda registrado (RF-20, RF-22) |
| HU06-ALT-05 | Se anula marzo cuando abril ya está pagado | El cliente pagó ambos hoy | Ninguna regla lo impide. Marzo vuelve a ser el más antiguo pendiente (RF-08, RF-21) |
| HU06-ALT-06 | El Supervisor anula su propio pago | Mismo usuario en ambos lados | Por definir → P-17 |

## 3. Matriz de edge cases

| ID | Categoría | Caso límite | Datos / condición | Resultado esperado | Riesgo | Severidad |
|---|---|---|---|---|---|---|
| HU06-EC-01 | Valores límite | Hora de cierre | Anular a las 21:59:59, 22:00:00 y 22:00:01 de Lima | Solo la primera se acepta (RF-20: antes de las 22:00) | Anulación fuera de horario | Alta |
| HU06-EC-02 | Valores límite | Tamaño del motivo | 9, 10 y 11 caracteres; 199, 200 y 201 | Se aceptan de 10 a 200 (RF-21) | Anulación sin sustento | Media |
| HU06-EC-03 | Valores límite | Límite liberado | Pagó S/ 3,000.00; se anula uno de S/ 1,000.00 | Puede pagar hasta S/ 1,000.00 más ese día (D-02) | Cliente bloqueado sin razón | Media |
| HU06-EC-04 | Concurrencia | Dos Supervisores anulan a la vez | Mismo pago de S/ 300.00 | Una sola devolución de S/ 301.50; la segunda se rechaza porque ya no está `CONFIRMADO` (RF-20, D-03) | Devolver S/ 603.00 | Alta |
| HU06-EC-05 | Tiempo | Pago hecho después del cierre | Pago a las 22:10; anular a las 22:15 o a las 08:00 del día siguiente | Se rechaza en ambos casos (RF-20). Si es lo deseado: Por definir → P-08 | El cliente no recupera su dinero | Alta |
| HU06-EC-06 | Tiempo | Pago que cruza la medianoche | Inicia 23:58, se confirma 00:03; anular a las 09:00 | Según D-05 es del día anterior y no se puede. Si D-05 vale para anular: Por definir → P-08 | Error sin solución | Alta |
| HU06-EC-07 | Tiempo | La entidad contesta pasado el cierre | Se anula a las 21:59:58 y la entidad acepta a las 22:00:03 | Por definir → P-33 | Anulada en la entidad y vigente en PagaRuna | Media |
| HU06-EC-08 | Datos | Motivo solo con espacios | 10 espacios en blanco | Por definir → P-37 | Motivo vacío con apariencia válida | Media |
| HU06-EC-09 | Red y dispositivo | Pérdida de red tras pulsar "Anular" | Sin respuesta, el Supervisor vuelve a pulsar | Una sola devolución (RF-20: ya no está `CONFIRMADO`) | Doble devolución | Alta |
| HU06-EC-10 | Seguridad | Cliente llama directo a la anulación | `POST /api/v1/pagos/{id}/anulacion` con sesión de cliente | 403 (RF-20, RNF-04) | El cliente recupera dinero de un recibo ya pagado | Alta |
| HU06-EC-11 | Seguridad | Código en el motivo | `<script>alert(1)</script>` (25 caracteres) | Se muestra como texto y no se ejecuta [SUPUESTO] | Robo de la sesión del Supervisor | Alta |

## 4. Correcciones

| Texto original | Qué está mal | Cómo debería quedar | Fuente |
|---|---|---|---|
| "El supervisor busca el pago y lo anula." | No limita el rol ni el estado, ni dice cómo busca | "Solo un Supervisor puede anular, y solo pagos Confirmados. Busca el pago por [POR DEFINIR: P-18]" | RF-20, RNF-04 |
| "Se debe registrar el motivo de la anulación." | Falta el responsable que pide el CN1 | "El motivo es obligatorio, de 10 a 200 caracteres. Se registran quién anuló, la fecha y el resultado" | RF-21, RF-22 |
| "Solo se pueden anular pagos recientes." | "Recientes" no se mide | "Solo se anulan pagos del mismo día y antes de las 22:00, hora de Lima. Pagos hechos desde las 22:00: [POR DEFINIR: P-08]" | RF-20 |
| "Al anular, el dinero vuelve al cliente y el recibo regresa a Pendiente." | Ignora a la entidad y contradice el CN2; no menciona la comisión | "Si la entidad acepta, el pago queda Anulado, se devuelven el monto y la comisión, se libera el límite de ese día y el recibo vuelve a Pendiente. Si la entidad no acepta, no se devuelve el dinero. Estados en ese caso y qué pasa si no responde: [POR DEFINIR: P-03]" | CN2, RF-21, D-02, D-03 |

---

# Contradicciones entre reglas

| ID | Contradicción | Reglas o textos que chocan | Consecuencia con ejemplo | Pregunta |
|---|---|---|---|---|
| X-01 | Hay que pagar primero un recibo que no se puede pagar | RF-08 y RF-09 | Debe marzo S/ 1,500.01, abril S/ 80.00 y mayo S/ 75.00. Marzo excede el máximo y bloquea los otros S/ 155.00. Igual si marzo es de S/ 0.50 | P-05 |
| X-02 | El más antiguo ya no está `PENDIENTE`, pero tampoco pagado | RF-08 y RF-16 | Marzo (S/ 200.00) espera confirmación y el cliente paga abril (S/ 80.00). Si marzo se revierte, pagó en desorden. Si se le impide, espera hasta 10 minutos | P-06 |
| X-03 | Devolver o no devolver el dinero al anular | HU-06 CN2 y HU-06 CA4; RF-21 no prevé el rechazo | Pago de S/ 300.00. La entidad no acepta: el CA4 devuelve S/ 301.50 y el CN2, S/ 0.00. Si se devuelve, PagaRuna pierde S/ 300.00 | P-03 |
| X-04 | Pagos que se aceptan, pero nunca se pueden anular | RF-20 y D-05; no hay horario límite para pagar | Pago por error de S/ 450.00 a las 22:10: los S/ 451.50 no vuelven. Uno iniciado 23:58 y confirmado 00:03 tampoco | P-08 |
| X-05 | El recibo pasa a Pagado sin confirmación | HU-03 CA6 y RF-16 | Se cobran S/ 121.50 y la web dice Pagado, pero la entidad sigue viendo S/ 120.00 de deuda. Repite INC-03 | Resuelta por RF-16 |
| X-06 | Hay que decidir en 10 minutos sin información | RF-17 y HU-04 CN1 | Pago de S/ 200.00 sin respuesta. Si se confirma y la entidad no lo tiene, el cliente pierde S/ 201.50. Si se revierte y sí lo tiene, PagaRuna pierde S/ 200.00 | P-01 |
| X-07 | La entidad confirma un pago ya revertido | RF-17 y RNF-03; `REVERTIDO` no tiene salida | Se devuelven S/ 201.50 en el minuto 10 y la entidad confirma en el 14. Si el cliente ya pagó otra vez, la entidad cobró S/ 400.00 por un recibo de S/ 200.00 | P-02 |
| X-08 | El límite diario no dice qué pagos cuenta | RF-10 y RF-16; D-02 solo cubre anulados | Tiene S/ 1,500.00 confirmados y S/ 1,500.00 sin confirmar. Si lo pendiente no cuenta, paga S/ 200.00 más y llega a S/ 3,200.00 | P-07 |
| X-09 | No revelar el correo, pero avisar que la cuenta está bloqueada | RF-02 y HTTP 423 | Tras 5 fallos, un correo registrado responde 423 y uno inexistente sigue en 401. Con 6 intentos se sabe quién es cliente | P-14 |
| X-10 | "Mi código" o el código de cualquiera | HU-02 (texto de la historia), INC-02 y RF-15 | Si solo vale el propio, un familiar no puede pagar el recibo de S/ 90.00 de la casa. Si vale cualquiera, se pueden ver deudas ajenas | P-12 |
| X-11 | Proteger los datos y mostrar el nombre | HU-02 CN2 y HU-02 CA3 | Con 20 consultas por minuto, 20 nombres completos expuestos cada minuto | Resuelta por RF-05. Detalle en P-32 |
| X-12 | "No debe verse afectado", pero su dinero queda retenido | HU-04 CA2, RF-16 y RF-17 | Con saldo de S/ 250.00 y un pago de S/ 200.00 sin confirmar, dispone de S/ 48.50 hasta por 10 minutos | Resuelta por RF-16 y RF-17: se corrige el texto |
| X-13 | La deuda mostrada debe ser la de la entidad, pero cambia | HU-02 CN1 y RF-07 | Consulta S/ 100.00 a las 10:00; la entidad suma S/ 5.00 de mora; paga S/ 100.00 a las 10:10 y quedan S/ 5.00 | P-13 |
| X-14 | Constancia válida de un pago que ya no existe | HU-05 CN1, RF-19 y RF-21 | Descarga la constancia de S/ 300.00 a las 10:00; se anula a las 11:00 y recibe S/ 301.50. Todavía puede presentarla | P-20 |
| X-15 | La sesión vence por inactividad, pero el cliente espera mirando la pantalla | RF-03 y HU-04 CA1 | Si la página se actualiza sola cada 5 segundos y eso cuenta como actividad, la sesión no vence nunca | P-28 |

---

# Preguntas Clave para el Product Owner

Ordenadas de la más importante a la menos importante, en toda la lista. Las opciones son alternativas para decidir, no reglas.

| ID | Prioridad | Historia | Pregunta | Por qué importa |
|---|---|---|---|---|
| P-01 | Alta | HU-04 | Si se cumplen 10 minutos y la entidad sigue sin responder, ¿el pago se revierte (A), se confirma (B) o pasa a revisión de una persona (C)? ¿Los 10 minutos se cuentan desde que quedó sin confirmar? | Es el caso central de la historia y decide quién asume la pérdida. La opción C rompería el plazo de RF-17 |
| P-02 | Alta | HU-04 | Si la entidad confirma un pago ya revertido, ¿PagaRuna pide a la entidad cancelarlo (A), vuelve a cobrar al cliente (B) o asume el costo (C)? | El cliente tendría el dinero y el recibo pagado, o pagaría dos veces |
| P-03 | Alta | HU-06 | Si la entidad rechaza la anulación, ¿el pago sigue `CONFIRMADO` y el recibo `PAGADO`? Y si no responde, ¿se trata como rechazo (A) o queda en espera (B)? ¿Cuántos segundos se espera? | El CN2 y el CA4 se contradicen y no hay estados para estos casos |
| P-04 | Alta | HU-03, HU-04 | Si la entidad da un error técnico, se corta la conexión o confirma con datos que no coinciden, ¿el pago queda `RECHAZADO` (A) o `PENDIENTE_CONFIRMACION` (B)? | La entidad pudo haber registrado el pago. Rechazar y devolver de inmediato puede abrir un doble pago |
| P-05 | Alta | HU-03 | Si el recibo más antiguo es menor que S/ 1.00 o mayor que S/ 1,500.00, ¿se puede pagar el siguiente? Sí (A) o no, debe pagarlo primero en la entidad (B) | Hoy el cliente queda sin poder pagar ningún recibo de ese código |
| P-06 | Alta | HU-03 | Si el más antiguo está `EN_PROCESO` o en espera de confirmación, ¿se puede pagar el siguiente? Sí (A) o no, hasta que se resuelva (B). ¿Se muestra ese recibo en la lista? | Define el orden de pago cuando la entidad demora o paga otra persona |
| P-07 | Alta | HU-03, HU-04 | ¿Un pago en proceso o sin confirmar ocupa el límite de S/ 3,000.00? ¿Se libera si termina `REVERTIDO` o `RECHAZADO`, en el día en que se inició? | Sin esto se puede superar el límite o bloquear a un cliente al que ya se le devolvió |
| P-08 | Alta | HU-06 | ¿Qué pasa con un pago hecho desde las 22:00? No se puede anular (A), se puede hasta las 22:00 del día siguiente (B), o no se aceptan pagos desde las 22:00 (C). Si cruza la medianoche, ¿el "mismo día" es el de inicio, como en D-05? | Cada día hay 2 horas de pagos sin corrección posible |
| P-09 | Alta | HU-03 | ¿Por dónde llega el código de verificación: correo (A), SMS (B) u otro medio (C)? ¿Cómo se obtiene en el ambiente de QA? | Sin canal no se puede construir ni probar ningún pago mayor que S/ 500.00 |
| P-10 | Alta | HU-03 | Si el código vence a los 90 segundos o el cliente abandona, ¿el pago queda `RECHAZADO` y el recibo vuelve a `PENDIENTE`, igual que en D-04? Si no, ¿cuánto tiempo queda reservado? | El recibo podría quedar bloqueado para todos |
| P-11 | Alta | HU-03 | ¿El cliente puede pedir otro código? ¿Cuántas veces? ¿Los 3 intentos son por pago o por código? Tras un rechazo, ¿puede empezar otro pago de inmediato y sin límite? | Si los intentos se reinician siempre, el código se puede adivinar |
| P-12 | Alta | HU-02, HU-03 | ¿Un cliente puede consultar y pagar cualquier código, aunque no sea el titular? Sí (A) o solo códigos asociados a su cuenta (B) | Afecta la privacidad y el caso de dos personas de una misma casa |
| P-13 | Alta | HU-02, HU-03 | Al confirmar el pago, ¿se consulta otra vez la deuda? Si el monto cambió, ¿se muestra el nuevo y se pide confirmar (A) o se rechaza (B)? | Evita cobrar un monto viejo o un recibo ya pagado en la entidad |
| P-14 | Alta | HU-01 | Con la cuenta bloqueada, ¿se muestra el mismo mensaje y código que con datos incorrectos (A), se responde 423 también a correos no registrados (B) o se acepta revelar que la cuenta existe (C)? | RF-02 y el HTTP 423 se contradicen |
| P-15 | Alta | HU-01 | Si un tercero bloquea a propósito la cuenta de un cliente, ¿solo queda esperar 15 minutos (A) o hay desbloqueo por correo (B) o por soporte (C)? | Cualquiera puede dejar a un cliente sin servicio |
| P-16 | Alta | HU-02 | ¿En cuántos segundos debe mostrarse la deuda? ¿3 como en el pago (A) o 5 como la espera a la entidad (B)? Si la entidad no responde, ¿se muestra un aviso para reintentar? | Reemplaza "rápido" y evita que una entidad caída parezca "sin deuda" |
| P-17 | Alta | HU-01, HU-06 | ¿El Supervisor ingresa por la misma pantalla y con las mismas reglas que el cliente? ¿Puede pagar recibos y anular sus propios pagos? | Ninguna historia cubre su ingreso y hay riesgo de fraude interno |
| P-18 | Alta | HU-06 | ¿Por qué datos busca el Supervisor: número de operación, correo del cliente, código de cliente, fecha? ¿Ve los pagos de todos los clientes? | No hay requerimiento ni ruta para esa búsqueda |
| P-19 | Media | HU-05 | ¿Las entidades aceptan la constancia con los datos de RF-19 o hay que agregar código de cliente, periodo o titular enmascarado? | Es la razón de ser de la constancia |
| P-20 | Media | HU-05, HU-06 | Si un pago se anula, ¿su constancia deja de descargarse (A) o se descarga con la marca "ANULADO" (B)? | Evita presentar como válido un pago devuelto |
| P-21 | Media | HU-04, HU-06 | Cuando un pago se confirma, se revierte o se anula sin que el cliente esté en la web, ¿se le avisa por correo (A) o solo lo ve al volver (B)? | Puede volver a deber un recibo sin enterarse |
| P-22 | Media | HU-05 | ¿Por qué datos busca el cliente sus pagos: fecha, entidad, estado, número de operación, número de recibo? ¿O se quita la búsqueda de esta entrega? | Ningún requerimiento la define |
| P-23 | Media | HU-05 | ¿En qué formato se descarga la constancia: PDF (A) o imagen (B)? | Sin formato no se puede construir ni comprobar |
| P-24 | Media | HU-02 | Además de 20 consultas por minuto, ¿se agrega un límite diario de códigos distintos por usuario? ¿El minuto se cuenta de reloj o como los últimos 60 segundos? | Hoy un usuario puede probar 28,800 códigos al día |
| P-25 | Media | HU-03 | Si la misma clave llega con otro recibo, ¿se rechaza (A) o se devuelve el resultado del primer pago (B)? ¿Cuánto tiempo se recuerda una clave? | El cliente podría creer que pagó un recibo que no pagó |
| P-26 | Media | HU-03 | ¿"Más antiguo" es por vencimiento o por periodo? Si empatan, ¿se puede pagar cualquiera (A) o decide el número de recibo (B)? | Un empate mal resuelto impide pagar |
| P-27 | Media | HU-03 | ¿El cliente ve su saldo antes y después de pagar? ¿La recarga de saldo está fuera de alcance? | Ninguna historia muestra el saldo ni dice qué hacer si no alcanza |
| P-28 | Media | HU-01, HU-04 | ¿Qué cuenta como actividad: solo clics y envíos del cliente (A) o también la actualización automática de la página (B)? ¿Cerrar la pestaña cierra la sesión? | Define cuándo empiezan los 15 minutos |
| P-29 | Media | HU-05 | ¿La constancia muestra la hora de inicio (A), la de confirmación (B) o ambas (C)? ¿El historial también usa hora de Lima? | Pueden diferir hasta 10 minutos y caer en días distintos |
| P-30 | Media | HU-05 | ¿El historial muestra también los pagos rechazados, revertidos y anulados? ¿Desde qué antigüedad? | Cambia lo que el cliente ve en un reclamo |
| P-31 | Media | HU-02 | Si el código existe pero no tiene deuda, ¿se muestra "sin recibos pendientes" junto con el nombre enmascarado (A) o sin el nombre (B)? | El cliente no debe confundirlo con un código errado |
| P-32 | Media | HU-02 | ¿Cómo se enmascaran los nombres compuestos, dos apellidos y empresas? Por ejemplo, ¿"Rosa María Ñahui O'Connor" queda como "Rosa Ñ."? | RF-05 solo da un ejemplo simple |
| P-33 | Media | HU-06 | Si la anulación se pide a las 21:59:58 y la entidad acepta a las 22:00:03, ¿vale la hora del pedido? | Evita que la entidad y PagaRuna queden con estados distintos |
| P-34 | Media | HU-01 | ¿La recuperación de contraseña entra en el alcance? | Sin ella, quien la olvida no puede volver a usar su saldo |
| P-35 | Baja | HU-01 | ¿Un cliente puede tener varias sesiones abiertas a la vez? Si la cuenta se bloquea, ¿se cierran las abiertas? | Afecta el control de quién usa el saldo |
| P-36 | Baja | HU-01, HU-02, HU-06 | ¿El registro de RF-22 incluye ingresos fallidos? ¿Quién puede verlo y cuánto tiempo se guarda? ¿El código de cliente se enmascara en los registros? | Trazabilidad y privacidad |
| P-37 | Baja | HU-01, HU-02, HU-06 | ¿Se quitan los espacios al inicio y al final del correo, el código y el motivo? ¿El correo distingue mayúsculas? | Evita rechazos por error y motivos en blanco |
| P-38 | Baja | Todas | ¿Cuáles son los textos exactos de los mensajes: datos incorrectos, saldo insuficiente y lista sin pagos? | Reemplaza "amigable" por algo comprobable |
| P-39 | Baja | HU-01, HU-03, HU-04 | En el segundo exacto del límite, ¿la cuenta ya se desbloquea y la sesión ya vence a los 15:00 minutos, el código todavía vale a los 90 segundos y la respuesta de la entidad todavía se acepta a los 5.0 segundos? | Define el resultado esperado de las pruebas en el límite |

---

> **QUALITY GATE 1 ACTIVADO — Esperando confirmación:**
> He completado la **Fase 1 (`auditar-requisitos-edge-cases`)**. Por favor, responde las preguntas anteriores, corrige o completa las Historias de Usuario, o indícame si deseas continuar asumiendo supuestos explícitos (`[SUPUESTO]`).
> *(Opcional: indícame también si cuentas con una restricción de horas de QA para el cálculo de la Fase 3).*

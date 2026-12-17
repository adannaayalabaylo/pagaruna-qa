# Historias de Usuario Refinadas: PagaRuna

**Sistema:** canal web de pago de recibos | **Equipo:** QA | **Historias:** HU-01 a HU-06

## Cómo leer el documento

- **RF / RNF** = requerimiento. **D-XX** = decisión del Product Owner. **INC** = incidente previo. **P-XX** y **X-XX** = pregunta y contradicción de `2_Auditoria/auditoria_HU.md`.
- **[SUPUESTO] D-06 a D-13** = decisión del Product Owner que falta validar con el negocio.
- **[SUPUESTO] S-XX** = propuesta de QA para un punto que ninguna fuente define. La lista completa, con su motivo, está en la sección 4.
- Los mensajes de las tablas son los textos exactos. Lo que va entre llaves, como `{total}`, se reemplaza por el dato real.
- Todas las horas son de Lima (UTC-5). Todos los datos son de prueba.
- Los resultados esperados salen de las reglas. Todavía no se ejecutó ninguna prueba.

**Contenido:** 1. Inventario · 2. Auditoría transversal · 3. Historias refinadas (HU-01 a HU-06) · 4. Supuestos por validar

---

# 1. Inventario de historias

| ID | Título | Requerimientos | Decisiones | Riesgo preliminar | Motivo del riesgo |
|---|---|---|---|---|---|
| HU-01 | Acceso - Inicio de sesión del cliente | RF-01, RF-02, RF-03, RF-22, RNF-04, RNF-05, RNF-06 | D-11 | Alto | Protege el saldo; puede revelar quién es cliente |
| HU-02 | Consultas - Recibos pendientes por código de cliente | RF-04, RF-05, RF-06, RF-22, RNF-06, RNF-07 | D-06, D-13 | Alto | Expone deudas y nombres de otras personas |
| HU-03 | Pagos - Pago de un recibo con saldo | RF-07 a RF-16, RF-22, RNF-01 a RNF-04, RNF-06 | D-01, D-04, D-05, D-06 | Crítico | Mueve dinero; origen de INC-01 e INC-02 |
| HU-04 | Pagos - Estado del pago cuando la entidad no responde | RF-16, RF-17, RF-18, RF-22, RNF-03 | D-05, D-08 | Crítico | Dinero retenido sin confirmar; origen de INC-03 |
| HU-05 | Historial - Consulta de pagos y descarga de constancia | RF-18, RF-19, RNF-04, RNF-07 | D-05, D-12 | Medio | Privacidad y sustento ante reclamos |
| HU-06 | Operaciones - Anulación de un pago | RF-20, RF-21, RF-22, RNF-04 | D-02, D-03, D-05, D-07, D-09, D-10, D-12 | Crítico | Devuelve dinero; riesgo de fraude interno |

Total: 6 de 6 historias del archivo base.

---

# 2. Auditoría transversal

## 2.1 Contradicciones y vacíos entre historias

Las filas X vienen de la auditoría. Las filas N son nuevas: aparecieron al combinar las decisiones D-06 a D-13 con los requerimientos.

| ID | Historias | Contradicción o vacío | Cómo queda resuelto |
|---|---|---|---|
| X-01 | HU-02, HU-03 | Se exige pagar primero un recibo que está fuera del rango permitido | Ese recibo muestra "Págalo en la entidad" y no bloquea a los demás. [SUPUESTO] D-06, S-03 |
| X-02 | HU-03, HU-04 | El recibo más antiguo está en proceso: no está pendiente ni pagado | No se paga el siguiente hasta que se resuelva. [SUPUESTO] S-04 |
| X-03 | HU-06 | El CN2 prohíbe devolver dinero si la entidad no acepta, pero el CA4 siempre lo devuelve | Sin aceptación de la entidad no hay anulación. [SUPUESTO] D-09 |
| X-04 | HU-03, HU-06 | Un pago hecho desde las 22:00 no se podía anular nunca | Se anula hasta las 22:00 del día siguiente. [SUPUESTO] D-07 |
| X-05 | HU-03, HU-04 | El recibo pasaba a Pagado sin confirmación de la entidad | Solo pasa a `PAGADO` con el pago `CONFIRMADO` (RF-16) |
| X-06 | HU-04 | A los 10 minutos hay que decidir sin respuesta de la entidad | El pago queda `REVERTIDO`. [SUPUESTO] S-01 |
| X-07 | HU-04, HU-06 | La entidad confirma un pago ya revertido | Sigue `REVERTIDO` y pasa a revisión. [SUPUESTO] D-08 |
| X-08 | HU-03, HU-04 | El límite diario no decía qué pagos cuenta | Cuenta desde el inicio; se libera si se rechaza o revierte. [SUPUESTO] S-05 |
| X-09 | HU-01 | No revelar el correo, pero avisar el bloqueo con HTTP 423 | 423 para correos que existen y que no existen. [SUPUESTO] D-11, S-11 |
| X-10 | HU-02, HU-03 | "Mi código" frente a dos personas que pagan el mismo recibo (INC-02) | Se puede consultar y pagar cualquier código, con límites. [SUPUESTO] S-09 |
| X-11 | HU-02 | Proteger los datos y a la vez mostrar el nombre | Nombre enmascarado (RF-05) |
| X-12 | HU-04 | "No debe verse afectado", pero su dinero queda retenido | Se corrige el texto: el plazo máximo es 10 minutos (RF-17) |
| X-13 | HU-02, HU-03 | La deuda cambia entre la consulta y el pago | La entidad valida monto y estado al recibir el pago. [SUPUESTO] S-10 |
| X-14 | HU-05, HU-06 | La constancia de un pago anulado parece válida | Se descarga con la marca "ANULADO". [SUPUESTO] S-15 |
| X-15 | HU-01, HU-04 | La página que se actualiza sola podría mantener viva la sesión | La actualización automática no cuenta como actividad. [SUPUESTO] S-22 |
| N-01 | HU-04, HU-05, HU-06 | El Supervisor busca solo por número de operación (D-12), pero RF-19 lo pide solo para pagos confirmados. No podría encontrar un pago `REVERTIDO` que debe revisar (D-08) | Todo pago recibe su número al crearse. [SUPUESTO] S-35 |
| N-02 | HU-04, HU-06 | Un pago iniciado a las 21:59:58 y confirmado a las 22:00:03 no es "hecho desde las 22:00" (D-07) y tampoco se puede anular ese día | El plazo se cuenta desde la confirmación. [SUPUESTO] S-28 |
| N-03 | HU-03, HU-06 | Si se anula al día siguiente (D-07), no es claro qué límite se libera (D-02) | Se libera el límite del día en que se inició el pago (D-05), no el de hoy |
| N-04 | HU-04, HU-06 | D-10 habla de un recibo más nuevo ya pagado, no de uno en proceso | Tampoco se anula hasta que se resuelva. [SUPUESTO] S-39 |
| N-05 | HU-06 | La entidad acepta la anulación después de los 5 segundos | El pago sigue `CONFIRMADO` y pasa a revisión. [SUPUESTO] S-39 |
| N-06 | HU-03, HU-04 | Tras D-08, el recibo está `PENDIENTE` en PagaRuna y pagado en la entidad. El cliente podría pagarlo otra vez | La entidad rechaza el segundo pago y no se cobra. [SUPUESTO] S-10 |

## 2.2 Dependencias ocultas (la "I" de INVEST)

| Historia | Depende de | Por qué | Cómo probarla por separado |
|---|---|---|---|
| HU-01 | Ninguna | Es la base de las demás | Cuentas de prueba ya creadas |
| HU-02 | HU-01 | Necesita sesión | Sesión de prueba y entidad simulada |
| HU-03 | HU-01, HU-02, HU-04 | Necesita sesión y deuda; si la entidad no responde, continúa en HU-04 | Recibos de prueba y entidad simulada que responde con normalidad |
| HU-04 | HU-03, HU-01 | Solo existe si ya hay un pago | Pago de prueba en `PENDIENTE_CONFIRMACION` |
| HU-05 | HU-03, HU-04, HU-06 | Muestra pagos y estados creados en esas historias | Pagos de prueba en los 6 estados |
| HU-06 | HU-01, HU-03 | Necesita un Supervisor con sesión y un pago `CONFIRMADO` | Cuenta de Supervisor y pago confirmado de prueba |

Orden de construcción sugerido: HU-01, HU-02, HU-03, HU-04, HU-05, HU-06. HU-03 y HU-04 deben salir juntas, porque separadas repiten INC-03.

## 2.3 Impacto cruzado en saldo, límite y estados

Ejemplo con un recibo de S/ 200.00, comisión de S/ 1.50 y total de S/ 201.50.

| Evento | Pago | Recibo | Saldo | Límite del día de inicio | Fuente |
|---|---|---|---|---|---|
| Se inicia el pago | `EN_PROCESO` | `EN_PROCESO` | -201.50 (reservado) | +200.00 usado | RF-13, D-01, [SUPUESTO] S-05 |
| La entidad confirma | `CONFIRMADO` | `PAGADO` | Sin cambio | Sin cambio | Estados |
| La entidad rechaza o falla el código | `RECHAZADO` | `PENDIENTE` | +201.50 | -200.00 usado | D-04, [SUPUESTO] S-05 |
| Sin respuesta en 5 segundos | `PENDIENTE_CONFIRMACION` | `EN_PROCESO` | Sin cambio | Sin cambio | RF-16 |
| Sin respuesta en 10 minutos | `REVERTIDO` | `PENDIENTE` | +201.50 | -200.00 usado | RF-17, [SUPUESTO] S-01, S-05 |
| Confirmación tardía | `REVERTIDO` | `PENDIENTE` | Sin cambio | Sin cambio | [SUPUESTO] D-08 |
| La entidad acepta la anulación | `ANULADO` | `PENDIENTE` | +201.50 | -200.00 usado | RF-21, D-02, D-03 |
| La entidad no acepta la anulación | `CONFIRMADO` | `PAGADO` | Sin cambio | Sin cambio | [SUPUESTO] D-09 |

---

# 3. Historias refinadas

## HU-01

**Acceso - Inicio de sesión del cliente**

### Historia de usuario

Como cliente de PagaRuna, quiero ingresar con mi correo y contraseña, y cerrar mi sesión cuando quiera, para que solo yo pueda pagar con mi saldo.

### Criterios de negocio

1. Solo el titular puede usar el saldo de su cuenta. El servidor rechaza toda operación sin una sesión válida (RNF-04).
2. Se debe evitar el ingreso de personas no autorizadas, sin revelar qué correos están registrados (RF-02).

### Criterios de aceptación

1. El cliente ingresa con su correo y contraseña registrados. Se quitan los espacios al inicio y al final del correo, y no se distinguen mayúsculas en él (RF-01) [SUPUESTO] S-32.
2. Si el correo o la contraseña son incorrectos, se responde HTTP 401 con el mismo mensaje en ambos casos (RF-02).
3. Al quinto intento fallido seguido, la cuenta se bloquea por 15 minutos. Un ingreso correcto antes del quinto fallo reinicia la cuenta de intentos (RF-02).
4. Durante el bloqueo se responde HTTP 423, aunque la contraseña sea correcta. El sistema responde igual con correos que no existen: 401 en los fallos 1 al 5 y 423 desde el 6 [SUPUESTO] D-11, S-11.
5. El bloqueo termina solo a los 15:00 minutos exactos. No hay desbloqueo por correo ni por soporte, y los intentos hechos durante el bloqueo no lo alargan [SUPUESTO] S-11, S-12, S-34.
6. La sesión vence a los 15:00 minutos sin actividad y la siguiente operación responde HTTP 401 (RF-03). Cuentan como actividad los clics y envíos del cliente, no la actualización automática de la página [SUPUESTO] S-22, S-34.
7. El cliente puede cerrar sesión en cualquier momento. Una sesión cerrada no se puede volver a usar: responde HTTP 401 (RF-01).
8. El Supervisor ingresa por la misma pantalla y con las mismas reglas. Cada cuenta tiene un solo rol: Cliente o Supervisor [SUPUESTO] S-13.
9. Se permiten varias sesiones a la vez. Si la cuenta se bloquea, no se aceptan ingresos nuevos, pero las sesiones ya abiertas continúan [SUPUESTO] S-30.
10. Los ingresos fallidos quedan registrados con fecha y resultado, sin guardar la contraseña (RNF-06) [SUPUESTO] S-31.
11. La recuperación de contraseña queda fuera de esta entrega [SUPUESTO] S-29.

### Mensajes exactos

| Situación | HTTP | Mensaje | Origen del texto |
|---|---|---|---|
| Datos incorrectos | 401 | "Correo o contraseña incorrectos." | [SUPUESTO] S-33 |
| Cuenta bloqueada | 423 | "Demasiados intentos. Espera 15 minutos y vuelve a intentarlo." | [SUPUESTO] S-33 |
| Sesión vencida o cerrada | 401 | "Tu sesión terminó. Ingresa de nuevo." | [SUPUESTO] S-33 |
| Correo vacío o contraseña vacía | 400 | "Ingresa tu correo y tu contraseña." | [SUPUESTO] S-33 |

### Escenarios en Gherkin

```gherkin
Feature: HU-01 Inicio de sesión
  RF-01, RF-02, RF-03, RF-22, RNF-04, RNF-06, D-11

  Background:
    Given existe la cuenta de prueba "adanna.prueba@example.com" con rol Cliente
    And no existe la cuenta "nadie@example.com"

  # RF-01 | [SUPUESTO] S-32
  Scenario Outline: Ingreso con datos correctos
    When envía POST /api/v1/sesiones con el correo "<correo>" y la contraseña correcta
    Then responde HTTP 200
    And se crea una sesión con rol Cliente

    Examples:
      | correo                   |
      | adanna.prueba@example.com   |
      | Adanna.Prueba@Example.com   |
      |  adanna.prueba@example.com  |

  # RF-02
  Scenario Outline: Datos inválidos
    When envía POST /api/v1/sesiones con el correo "<correo>" y la contraseña "<contrasena>"
    Then responde HTTP <http> con el mensaje "<mensaje>"
    And no se crea ninguna sesión

    Examples:
      | correo                 | contrasena      | http | mensaje                             |
      | adanna.prueba@example.com | Incorrecta-01   | 401  | Correo o contraseña incorrectos.    |
      | nadie@example.com      | Incorrecta-01   | 401  | Correo o contraseña incorrectos.    |
      | ' OR 1=1 --            | Incorrecta-01   | 401  | Correo o contraseña incorrectos.    |
      |                        | Incorrecta-01   | 400  | Ingresa tu correo y tu contraseña.  |
      | adanna.prueba@example.com |                 | 400  | Ingresa tu correo y tu contraseña.  |

  # RF-02 | [SUPUESTO] D-11, S-11
  Scenario Outline: Mismo resultado en cada intento, exista o no el correo
    Given el correo "<correo>" tiene <fallos> intentos fallidos seguidos
    When envía un nuevo ingreso con contraseña incorrecta
    Then responde HTTP <http> con el mensaje "<mensaje>"

    Examples:
      | correo                 | fallos | http | mensaje                                                       |
      | adanna.prueba@example.com | 3      | 401  | Correo o contraseña incorrectos.                              |
      | adanna.prueba@example.com | 4      | 401  | Correo o contraseña incorrectos.                              |
      | adanna.prueba@example.com | 5      | 423  | Demasiados intentos. Espera 15 minutos y vuelve a intentarlo. |
      | nadie@example.com      | 3      | 401  | Correo o contraseña incorrectos.                              |
      | nadie@example.com      | 4      | 401  | Correo o contraseña incorrectos.                              |
      | nadie@example.com      | 5      | 423  | Demasiados intentos. Espera 15 minutos y vuelve a intentarlo. |

  # RF-02: los fallos deben ser seguidos
  Scenario Outline: Ingreso correcto según los fallos previos
    Given la cuenta tiene <fallos> intentos fallidos seguidos, el último hace 1 minuto
    When ingresa con la contraseña correcta
    Then responde HTTP <http>
    And la cuenta de intentos fallidos queda en <fallos_despues>

    Examples:
      | fallos | http | fallos_despues |
      | 4      | 200  | 0              |
      | 5      | 423  | 5              |

  # RF-02 | [SUPUESTO] S-34 para el valor exacto 15:00
  Scenario Outline: Fin del bloqueo
    Given la cuenta se bloqueó hace <tiempo> minutos
    When ingresa con la contraseña correcta
    Then responde HTTP <http>

    Examples:
      | tiempo | http |
      | 14:59  | 423  |
      | 15:00  | 200  |
      | 15:01  | 200  |

  # RF-03 | [SUPUESTO] S-34 para el valor exacto 15:00
  Scenario Outline: Vencimiento de la sesión por inactividad
    Given el cliente inició sesión y no tiene actividad desde hace <tiempo> minutos
    When envía GET /api/v1/pagos
    Then responde HTTP <http>

    Examples:
      | tiempo | http |
      | 14:59  | 200  |
      | 15:00  | 401  |
      | 15:01  | 401  |

  # RF-03 | [SUPUESTO] S-22
  Scenario: La actualización automática no mantiene viva la sesión
    Given el cliente deja abierta la página de estado de un pago
    And la página se actualiza sola durante 15:00 minutos sin clics ni envíos del cliente
    When el cliente pulsa "Ver historial"
    Then responde HTTP 401 con el mensaje "Tu sesión terminó. Ingresa de nuevo."

  # RF-01, RNF-04
  Scenario: No se puede reusar una sesión cerrada
    Given el cliente cerró su sesión y la respuesta fue HTTP 200
    When envía GET /api/v1/pagos con la sesión cerrada
    Then responde HTTP 401 con el mensaje "Tu sesión terminó. Ingresa de nuevo."

  # RF-02: concurrencia
  Scenario: Intentos fallidos en paralelo
    Given la cuenta tiene 0 intentos fallidos
    When llegan 10 ingresos con contraseña incorrecta en el mismo segundo
    Then 5 responden HTTP 401
    And 5 responden HTTP 423
    And la cuenta queda bloqueada una sola vez por 15 minutos

  # [SUPUESTO] S-30
  Scenario: El bloqueo no corta una sesión abierta
    Given el cliente tiene una sesión abierta
    And otra persona provoca el bloqueo con 5 intentos fallidos seguidos
    When el cliente envía GET /api/v1/pagos desde su sesión abierta
    Then responde HTTP 200
    And un ingreso nuevo con la contraseña correcta responde HTTP 423

  # RNF-06 | [SUPUESTO] S-31
  Scenario: Registro de un ingreso fallido
    When falla un ingreso con la contraseña "Incorrecta-01"
    Then responde HTTP 401
    And el registro guarda la fecha, la hora de Lima y el resultado "FALLIDO"
    And el registro no contiene el texto "Incorrecta-01"
```

### Antes y después

| Antes | Después | Fuente |
|---|---|---|
| "El cliente ingresa con su correo y contraseña registrados." | Se mantiene. Se agregan espacios y mayúsculas del correo, y el cierre de sesión | RF-01, [SUPUESTO] S-32 |
| "Si los datos son incorrectos, se muestra un mensaje de error." | HTTP 401 y el mismo texto, exista o no el correo | RF-02 |
| "Después de varios intentos fallidos, la cuenta se bloquea por un tiempo." | 5 fallos seguidos, 15 minutos, HTTP 423 | RF-02, [SUPUESTO] D-11, S-11 |
| "La sesión debe cerrarse cuando el cliente deja de usar la página." | Vence a los 15:00 minutos sin clics ni envíos, HTTP 401 | RF-03, [SUPUESTO] S-22, S-34 |
| No decía nada del Supervisor | Misma pantalla y reglas; un rol por cuenta | [SUPUESTO] S-13 |
| No decía nada del registro | Se registran los fallos sin la contraseña | RNF-06, [SUPUESTO] S-31 |

### Ficha de auditoría de la historia original

| I | N | V | E | S | T |
|---|---|---|---|---|---|
| 5 | 4 | 5 | 3 | 4 | 2 |

- **Estimable (3):** sin cantidad de intentos ni duración del bloqueo no se puede calcular el trabajo. RF-02 y RF-03 dan los números.
- **Testable (2):** "varios", "por un tiempo" y "deja de usar" no permiten decidir si una prueba pasa.

| ID Hallazgo | Categoría | Criterio original | Riesgo en producción | Regla omitida |
|---|---|---|---|---|
| HU01-OM-01 | Ambigüedad / regla inexacta | CA2 | Un tercero averigua quién es cliente | RF-02 |
| HU01-EC-01 | Fronteras y seguridad | CA3 | Bloqueo tardío o que nunca ocurre | RF-02 |
| HU01-EC-03 | Ambigüedad / regla inexacta | CA4 | Uso del saldo en un equipo abandonado | RF-03 |
| HU01-OM-04 | Flujo omitido | CA4 | El cliente no puede cerrar su sesión | RF-01 |
| HU01-OM-03 | Flujo omitido | CA3 | Cualquiera bloquea la cuenta de otra persona | Ninguna: S-12 |
| HU01-EC-04 | Concurrencia | CA3 | Intentos en paralelo se saltan el contador | RF-02 |
| HU01-EC-09 | Fronteras y seguridad | CA4 | Robo de una sesión ya cerrada | RF-01, RNF-04 |

**Preguntas críticas**

1. **Product Owner:** si un tercero bloquea a propósito la cuenta de un cliente, ¿basta con esperar 15 minutos? Propuesta [SUPUESTO]: sí (S-12).
2. **Tech Lead:** ¿cómo se cuentan los fallos de correos que no existen sin que el tiempo de respuesta los delate? Propuesta [SUPUESTO]: mismo contador y misma comprobación para ambos (S-11).

---

## HU-02

**Consultas - Recibos pendientes por código de cliente**

### Historia de usuario

Como cliente de PagaRuna, quiero consultar los recibos pendientes de un código de cliente para saber cuánto se debe antes de pagar.

### Criterios de negocio

1. La deuda mostrada debe ser la misma que tiene la entidad en el momento de la consulta.
2. Los datos personales del titular deben estar protegidos: el nombre sale enmascarado desde el servidor y las consultas tienen límite (RF-05, RF-06).

### Criterios de aceptación

1. El cliente elige la entidad e ingresa un código de 8 dígitos para Luz Andina (LUZ), Aguas del Valle (AGU) e Instituto Amaru (EDU), o de 10 dígitos para RedNube (INT). Otro formato responde HTTP 400 y no llega a la entidad (RF-04).
2. Los ceros a la izquierda se conservan (RF-04). Se quitan los espacios al inicio y al final [SUPUESTO] S-32.
3. Se muestran los recibos pendientes con número, periodo, vencimiento y monto, del más antiguo al más reciente (RF-05). El orden es por fecha de vencimiento; si empatan, por número de recibo [SUPUESTO] S-20.
4. La consulta responde en 3.0 segundos o menos en el percentil 95. Si la entidad no responde en 5 segundos, se muestra HTTP 503 [SUPUESTO] D-13. Una respuesta a los 5.0 segundos exactos todavía vale [SUPUESTO] S-34.
5. El nombre del titular se muestra enmascarado, por ejemplo "Rosa M." (RF-05). Se usa el primer nombre y la inicial del primer apellido. En empresas, la primera palabra y la inicial de la segunda [SUPUESTO] S-26.
6. Si el código no existe, se responde HTTP 404.
7. Si el código existe y no tiene deuda, se responde HTTP 200 con la lista vacía y sin mostrar el nombre [SUPUESTO] S-25.
8. Cada usuario puede hacer hasta 20 consultas por minuto, sumando todas sus sesiones. La siguiente responde HTTP 429 (RF-06). El minuto son los últimos 60 segundos y cuentan las consultas con formato válido [SUPUESTO] S-18.
9. Cada usuario puede consultar hasta 20 códigos de cliente distintos por día. El siguiente responde HTTP 429. Repetir un código ya consultado ese día no suma [SUPUESTO] S-18.
10. Un recibo mayor a S/ 1,500.00 se muestra con el texto "Págalo en la entidad" y sin botón de pago [SUPUESTO] D-06. Lo mismo ocurre con uno menor a S/ 1.00 [SUPUESTO] S-03.
11. Si un recibo del código está en proceso, se muestra un aviso con su periodo, sin decir quién lo paga [SUPUESTO] S-04.
12. El cliente puede consultar cualquier código, aunque no sea el titular [SUPUESTO] S-09.
13. Si el cliente hace dos consultas seguidas, solo se muestra el resultado de la última.
14. El código de cliente se guarda enmascarado en los registros [SUPUESTO] S-31.

### Mensajes exactos

| Situación | HTTP | Mensaje | Origen del texto |
|---|---|---|---|
| Formato inválido, 8 dígitos | 400 | "El código debe tener 8 dígitos." | [SUPUESTO] S-33 |
| Formato inválido, 10 dígitos | 400 | "El código debe tener 10 dígitos." | [SUPUESTO] S-33 |
| Código inexistente | 404 | "No encontramos ese código de cliente." | [SUPUESTO] S-33 |
| Sin deuda | 200 | "Este código no tiene recibos pendientes." | [SUPUESTO] S-33 |
| Más de 20 consultas por minuto | 429 | "Hiciste demasiadas consultas. Espera un minuto." | [SUPUESTO] S-33 |
| Más de 20 códigos por día | 429 | "Llegaste al máximo de códigos por hoy. Vuelve mañana." | [SUPUESTO] S-33 |
| Entidad sin respuesta | 503 | "Servicio no disponible" | [SUPUESTO] D-13 |
| Recibo fuera del rango pagable | 200 | "Págalo en la entidad" | [SUPUESTO] D-06 |
| Recibo en proceso | 200 | "El recibo de {periodo} está en proceso de pago." | [SUPUESTO] S-33 |

### Escenarios en Gherkin

```gherkin
Feature: HU-02 Consulta de recibos pendientes
  RF-04, RF-05, RF-06, RNF-06, D-06, D-13

  Background:
    Given el cliente "adanna.prueba@example.com" tiene una sesión activa

  # RF-05
  Scenario: Consulta con varios recibos pendientes
    Given el código "45678901" de LUZ tiene estos recibos pendientes:
      | recibo   | periodo | vencimiento | monto |
      | LUZ-0003 | 2026-05 | 2026-06-15  | 75.00 |
      | LUZ-0001 | 2026-03 | 2026-04-15  | 90.00 |
      | LUZ-0002 | 2026-04 | 2026-05-15  | 80.00 |
    And el titular de prueba es "Rosa Muestra"
    When envía GET /api/v1/entidades/LUZ/deudas?cliente=45678901
    Then responde HTTP 200
    And los recibos llegan en el orden "LUZ-0001, LUZ-0002, LUZ-0003"
    And cada recibo incluye número, periodo, vencimiento y monto
    And la respuesta contiene "Rosa M." y no contiene "Muestra"

  # RF-04
  Scenario Outline: Formato del código según la entidad
    When consulta la entidad "<entidad>" con el código "<codigo>" que existe en la entidad si su formato es válido
    Then responde HTTP <http>
    And la cantidad de llamadas a la entidad es <llamadas>

    Examples:
      | entidad | codigo      | http | llamadas |
      | LUZ     | 4567890     | 400  | 0        |
      | LUZ     | 45678901    | 200  | 1        |
      | LUZ     | 456789012   | 400  | 0        |
      | AGU     | 4567890     | 400  | 0        |
      | AGU     | 45678901    | 200  | 1        |
      | AGU     | 456789012   | 400  | 0        |
      | EDU     | 0012345     | 400  | 0        |
      | EDU     | 00123456    | 200  | 1        |
      | EDU     | 001234567   | 400  | 0        |
      | INT     | 123456789   | 400  | 0        |
      | INT     | 1234567890  | 200  | 1        |
      | INT     | 12345678901 | 400  | 0        |
      | LUZ     | 4567890A    | 400  | 0        |
      | LUZ     |             | 400  | 0        |

  # HTTP 404 del contrato | [SUPUESTO] S-25
  Scenario Outline: Código sin recibos para mostrar
    Given en LUZ el código "<codigo>" está en la situación "<situacion>"
    When consulta ese código
    Then responde HTTP <http> con el mensaje "<mensaje>"
    And la respuesta no contiene el nombre del titular

    Examples:
      | codigo   | situacion            | http | mensaje                                  |
      | 99999999 | no existe            | 404  | No encontramos ese código de cliente.    |
      | 45678909 | existe y no debe nada | 200  | Este código no tiene recibos pendientes. |

  # RF-06 | [SUPUESTO] S-18 para la ventana de 60 segundos
  Scenario Outline: Límite de consultas por minuto
    Given el usuario hizo <previas> consultas válidas del código "45678901" en los últimos 60 segundos
    When consulta otra vez el código "45678901"
    Then responde HTTP <http>

    Examples:
      | previas | http |
      | 18      | 200  |
      | 19      | 200  |
      | 20      | 429  |

  # RF-06: el límite es por usuario
  Scenario: El límite suma todas las sesiones del usuario
    Given el mismo usuario tiene 2 sesiones activas
    When hace 11 consultas válidas en cada sesión dentro de 60 segundos
    Then 20 consultas responden HTTP 200
    And 2 consultas responden HTTP 429

  # [SUPUESTO] S-18
  Scenario: El cambio de minuto no reinicia el límite
    Given el usuario hizo 20 consultas válidas a las 10:00:59
    When hace otra consulta a las 10:01:00
    Then responde HTTP 429 con el mensaje "Hiciste demasiadas consultas. Espera un minuto."

  # [SUPUESTO] S-18
  Scenario Outline: Límite diario de códigos distintos
    Given el usuario consultó hoy <distintos> códigos distintos y ninguna consulta en el último minuto
    When consulta un código "<tipo>"
    Then responde HTTP <http>

    Examples:
      | distintos | tipo               | http |
      | 18        | nuevo              | 200  |
      | 19        | nuevo              | 200  |
      | 20        | nuevo              | 429  |
      | 20        | ya consultado hoy  | 200  |

  # [SUPUESTO] D-13, S-34 para el valor exacto 5.0
  Scenario Outline: Demora de la entidad
    Given la entidad simulada AGU responde a los <segundos> segundos
    When consulta el código "45678901" de AGU
    Then responde HTTP <http>

    Examples:
      | segundos | http |
      | 4.9      | 200  |
      | 5.0      | 200  |
      | 5.1      | 503  |

  # [SUPUESTO] D-13: una falla no debe parecer "sin deuda"
  Scenario: Entidad caída
    Given la entidad simulada AGU no responde
    When consulta el código "45678901" de AGU
    Then responde HTTP 503 con el mensaje "Servicio no disponible"
    And no se muestra el mensaje "Este código no tiene recibos pendientes."

  # [SUPUESTO] D-13
  Scenario: Tiempo de respuesta en condiciones normales
    Given las entidades simuladas responden con normalidad
    When se miden 100 consultas válidas de usuarios de prueba distintos
    Then al menos 95 consultas responden HTTP 200 en 3.0 segundos o menos

  # RF-05 | [SUPUESTO] S-26
  Scenario Outline: Nombre enmascarado desde el servidor
    Given la entidad informa el nombre "<nombre>" y el primer apellido o segunda palabra "<segundo>"
    When consulta la deuda de ese código
    Then responde HTTP 200
    And la respuesta del servidor contiene "<enmascarado>"
    And la respuesta del servidor no contiene "<segundo>"

    Examples:
      | nombre     | segundo | enmascarado |
      | Rosa       | Muestra | Rosa M.     |
      | Rosa María | Ñahui   | Rosa Ñ.     |
      | Luis       | O'Demo  | Luis O.     |
      | Bodega     | Prueba  | Bodega P.   |

  # [SUPUESTO] D-06, S-03
  Scenario Outline: Recibo fuera del rango pagable
    Given el código "45678901" de LUZ tiene un recibo pendiente de S/ <monto>
    When consulta ese código
    Then responde HTTP 200
    And el botón "Pagar" de ese recibo es "<boton>"
    And el texto "Págalo en la entidad" es "<texto>"

    Examples:
      | monto   | boton    | texto   |
      | 0.99    | ausente  | visible |
      | 1.00    | visible  | ausente |
      | 1500.00 | visible  | ausente |
      | 1500.01 | ausente  | visible |

  # [SUPUESTO] S-04
  Scenario: Hay un recibo en proceso
    Given el recibo "LUZ-0001" del periodo 2026-03 está en EN_PROCESO por el pago de otro usuario
    When consulta el código "45678901" de LUZ
    Then responde HTTP 200 con el aviso "El recibo de 2026-03 está en proceso de pago."
    And la respuesta no identifica al otro usuario

  # Criterio de negocio 1: respuestas desordenadas
  Scenario: Solo se muestra la última consulta
    Given consulta "45678901" y la respuesta tarda 4 segundos
    And consulta "45678902" antes de recibirla y la respuesta tarda 1 segundo
    When llegan las dos respuestas
    Then ambas responden HTTP 200
    And la pantalla muestra solo los recibos de "45678902"

  # RNF-04
  Scenario: Consulta sin sesión
    Given la sesión del cliente venció
    When envía GET /api/v1/entidades/LUZ/deudas?cliente=45678901
    Then responde HTTP 401
    And la respuesta no contiene recibos ni nombres
```

### Antes y después

| Antes | Después | Fuente |
|---|---|---|
| "quiero consultar mis recibos con mi código de cliente" | "quiero consultar los recibos pendientes de un código de cliente" | INC-02, RF-15, [SUPUESTO] S-09 |
| "El cliente elige la entidad e ingresa su código." | 8 o 10 dígitos según la entidad, o HTTP 400. Límites de 20 consultas por minuto y 20 códigos por día | RF-04, RF-06, [SUPUESTO] S-18 |
| "Los recibos pendientes deben mostrarse rápido, con su monto y vencimiento." | 3.0 s en el percentil 95; HTTP 503 tras 5 s; número, periodo, vencimiento y monto, del más antiguo al más reciente | RF-05, [SUPUESTO] D-13 |
| "Se muestra el nombre del titular para confirmar que el código es correcto." | Nombre enmascarado desde el servidor: "Rosa M." | RF-05, [SUPUESTO] S-26 |
| "Si el código no existe, se debe avisar al cliente." | HTTP 404 con texto exacto, distinto del caso sin deuda (HTTP 200) | Contrato, [SUPUESTO] S-25 |
| No decía nada de recibos fuera de rango o en proceso | "Págalo en la entidad" y aviso de recibo en proceso | [SUPUESTO] D-06, S-03, S-04 |

### Ficha de auditoría de la historia original

| I | N | V | E | S | T |
|---|---|---|---|---|---|
| 3 | 4 | 5 | 3 | 4 | 2 |

- **Estimable (3):** no se sabía cuánto es "rápido" ni qué hacer con una entidad caída. D-13 lo define.
- **Testable (2):** "rápido" y "protegidos" no tienen medida. El criterio del nombre, tal como estaba, obligaba a exponer un dato personal.

| ID Hallazgo | Categoría | Criterio original | Riesgo en producción | Regla omitida |
|---|---|---|---|---|
| HU02-OM-02 | Ambigüedad / regla inexacta | CA3 | Se expone el nombre completo del titular | RF-05 |
| HU02-OM-05 | Ambigüedad / regla inexacta | CA2 | El cliente no reconoce cuál recibo va primero | RF-05 |
| HU02-OM-06 | Flujo omitido | CA2 | Una entidad caída parece "sin deuda" | D-13 |
| HU02-OM-07 | Flujo omitido | CA4 | Se confunde código errado con código sin deuda | Ninguna: S-25 |
| HU02-EC-06 | Concurrencia | CA1 | Se salta el límite con dos sesiones | RF-06 |
| HU02-EC-10 | Concurrencia | CA2 | Se paga el recibo de otra persona | Criterio de negocio 1 |
| HU02-OM-08 | Fronteras y seguridad | CA1 | Un usuario prueba hasta 28,800 códigos al día | RF-06, S-18 |
| HU02-EC-07 | Fronteras y seguridad | CA1 | Se pierden los ceros y se consulta otro código | RF-04 |

**Preguntas críticas**

1. **Product Owner:** ¿un cliente puede consultar y pagar cualquier código, o solo los asociados a su cuenta? Propuesta [SUPUESTO]: cualquiera, con nombre enmascarado y límites (S-09, S-18).
2. **Tech Lead:** ¿dónde se guarda el contador de consultas para que valga en todas las sesiones y tras un reinicio? Propuesta [SUPUESTO]: en el servidor, por usuario y con los últimos 60 segundos (S-18).

---

## HU-03

**Pagos - Pago de un recibo con saldo**

### Historia de usuario

Como cliente de PagaRuna, quiero pagar el monto total de un recibo pendiente desde la web, conociendo antes la comisión, para no tener que ir a un agente o a la entidad.

### Criterios de negocio

1. PagaRuna gana una comisión de S/ 1.50 por cada recibo y el cliente debe conocerla antes de pagar (RF-12).
2. Se debe pagar primero el recibo más antiguo del mismo código de cliente (RF-08).
3. Un recibo no puede cobrarse dos veces, ni por doble clic ni por dos usuarios a la vez (RF-14, RF-15, RNF-03).

### Criterios de aceptación

1. Solo se pagan recibos en estado `PENDIENTE`. Si está `EN_PROCESO` o `PAGADO`, se responde HTTP 409 y no se cobra (RF-15).
2. Antes de confirmar se muestran el monto, la comisión de S/ 1.50 y el total (RF-12), además del saldo actual y el saldo final. La recarga de saldo está fuera de alcance [SUPUESTO] S-21.
3. Se cobra el monto total del recibo más la comisión. No hay pagos parciales (RF-07). Si el monto enviado no es igual al del recibo, se responde HTTP 422 [SUPUESTO] S-10, S-37.
4. El recibo debe ser de S/ 1.00 a S/ 1,500.00, ambos incluidos (RF-09). Fuera de ese rango se responde HTTP 422 con "Págalo en la entidad" y no bloquea a los demás recibos [SUPUESTO] D-06, S-03.
5. Si hay un recibo pagable más antiguo `PENDIENTE` en el mismo código, se responde HTTP 422 (RF-08). Lo mismo ocurre si el más antiguo está `EN_PROCESO` [SUPUESTO] S-04. Si dos recibos vencen el mismo día, se puede pagar cualquiera de los dos primero [SUPUESTO] S-20.
6. Cada usuario paga hasta S/ 3,000.00 por día calendario, de 00:00:00 a 23:59:59 (RF-10). La comisión no cuenta (D-01). El pago cuenta en el día en que se inició (D-05).
7. Al iniciar el pago se reservan el límite y el saldo. Ambos se liberan si el pago termina `RECHAZADO` o `REVERTIDO` [SUPUESTO] S-05.
8. El saldo debe cubrir el recibo más la comisión. Si no alcanza, se responde HTTP 422, no se cobra nada y el recibo sigue `PENDIENTE`. El saldo nunca es negativo (RF-13).
9. Si el recibo supera S/ 500.00, es decir, desde S/ 500.01 sin contar la comisión, se responde HTTP 403 y se pide un código de 6 dígitos, válido por 90 segundos, de un solo uso y con 3 intentos (RF-11). Llega al correo registrado [SUPUESTO] S-06. A los 90 segundos exactos todavía vale [SUPUESTO] S-34.
10. Al tercer código incorrecto, el pago queda `RECHAZADO` y el recibo vuelve a `PENDIENTE` (D-04). Si el código vence o el cliente abandona, ocurre lo mismo [SUPUESTO] S-07.
11. No se reenvía el código: para recibir otro, el cliente inicia un pago nuevo. Tras 3 pagos del mismo día rechazados por 3 códigos incorrectos, no puede iniciar otro pago mayor a S/ 500.00 hasta el día siguiente [SUPUESTO] S-08.
12. Todo pago lleva la cabecera `Idempotency-Key` en formato UUID v4. Si falta o no es válida, se responde HTTP 400 (RF-14).
13. Repetir la misma clave con los mismos datos devuelve el mismo pago y no cobra otra vez (RF-14). La misma clave con otro recibo responde HTTP 422 [SUPUESTO] S-19.
14. El botón "Pagar" se desactiva al pulsarlo y no se activa hasta tener respuesta. El control real está en el servidor (INC-01, RNF-04).
15. Si la entidad confirma, se responde HTTP 201, el pago queda `CONFIRMADO` y el recibo pasa a `PAGADO`. Si la entidad rechaza, el pago queda `RECHAZADO`, el recibo vuelve a `PENDIENTE` y se libera el saldo.
16. La entidad valida el monto y el estado del recibo al recibir el pago. Si ya estaba pagado en la entidad, se responde HTTP 409; si el monto cambió o hay otro motivo de rechazo, HTTP 422 [SUPUESTO] S-10, S-37.
17. Si la entidad no responde en 5 segundos, se responde HTTP 202 y el pago queda `PENDIENTE_CONFIRMACION` (RF-16). Continúa en HU-04.
18. El pago responde en 3.0 segundos o menos en el percentil 95 cuando la entidad responde con normalidad (RNF-01). No incluye el tiempo que el cliente tarda en escribir el código.
19. Solo pagan las cuentas con rol Cliente. Un Supervisor recibe HTTP 403 [SUPUESTO] S-13.
20. Se registra quién hizo cada pago e intento rechazado, con fecha y resultado (RF-22), sin guardar el código de verificación (RNF-06).
21. Si un pago incumple varias reglas, se informa solo la primera en este orden: sesión, rol, formato, clave repetida, recibo inexistente, estado, monto enviado, rango, orden, límite diario, saldo, código de verificación [SUPUESTO] S-38.

### Mensajes exactos

| Situación | HTTP | Mensaje | Origen del texto |
|---|---|---|---|
| Pago confirmado | 201 | "Pago confirmado. Número de operación: {numero}." | [SUPUESTO] S-33 |
| Sin respuesta de la entidad | 202 | "Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos." | [SUPUESTO] S-33 |
| Clave o datos con formato inválido | 400 | "Datos inválidos. Revisa e inténtalo de nuevo." | [SUPUESTO] S-33 |
| Falta el código | 403 | "Ingresa el código de 6 dígitos que enviamos a tu correo." | [SUPUESTO] S-33 |
| Código incorrecto, intentos 1 y 2 | 403 | "Código incorrecto. Intentos restantes: {n}." | [SUPUESTO] S-33 |
| Tercer código incorrecto | 403 | "Pago rechazado por 3 códigos incorrectos. No se te cobró." | [SUPUESTO] S-33 |
| Código vencido | 403 | "Pago rechazado porque el código venció. No se te cobró." | [SUPUESTO] S-33 |
| Supervisor intenta pagar | 403 | "No tienes permiso para esta operación." | [SUPUESTO] S-33 |
| Recibo inexistente | 404 | "No encontramos ese recibo." | [SUPUESTO] S-33 |
| Recibo pagado o en proceso | 409 | "Este recibo ya fue pagado o está en proceso." | [SUPUESTO] S-33 |
| Monto distinto al del recibo | 422 | "El monto del recibo cambió. Consulta la deuda otra vez." | [SUPUESTO] S-33 |
| Recibo fuera de rango | 422 | "Págalo en la entidad" | [SUPUESTO] D-06 |
| Hay uno más antiguo pendiente | 422 | "Primero paga el recibo de {periodo}." | [SUPUESTO] S-33 |
| El más antiguo está en proceso | 422 | "El recibo de {periodo} está en proceso. Espera a que se resuelva." | [SUPUESTO] S-33 |
| Límite diario superado | 422 | "Superas tu límite diario. Hoy puedes pagar hasta S/ {disponible}." | [SUPUESTO] S-33 |
| Saldo insuficiente | 422 | "Tu saldo no alcanza. Necesitas S/ {total} y tienes S/ {saldo}." | [SUPUESTO] S-33 |
| Clave usada con otro recibo | 422 | "Esta solicitud ya se usó en otro pago. Empieza de nuevo." | [SUPUESTO] S-33 |
| Máximo de verificaciones fallidas | 422 | "Llegaste al máximo de verificaciones fallidas de hoy. Intenta mañana." | [SUPUESTO] S-33 |
| El pago ya no espera un código | 422 | "Este pago ya no espera un código." | [SUPUESTO] S-33 |
| La entidad rechaza | 422 | "La entidad rechazó el pago. No se te cobró." | [SUPUESTO] S-33 |

### Escenarios en Gherkin

```gherkin
Feature: HU-03 Pago de un recibo con saldo
  RF-07 a RF-16, RF-22, RNF-01, RNF-03, RNF-04, RNF-06, D-01, D-04, D-05, D-06

  # Salvo que el escenario diga otra cosa:
  Background:
    Given el cliente "adanna.prueba@example.com" tiene sesión activa y saldo de S/ 5000.00
    And hoy no tiene pagos
    And la entidad simulada confirma en 1 segundo
    And cada pago usa una Idempotency-Key nueva en formato UUID v4
    And cada recibo de prueba es el único pendiente de su código de cliente

  # RF-12 | [SUPUESTO] S-21
  Scenario: La comisión se muestra antes de confirmar
    Given un recibo PENDIENTE de S/ 120.00
    When el cliente abre la pantalla de pago
    Then ve monto "S/ 120.00", comisión "S/ 1.50" y total "S/ 121.50"
    And ve saldo actual "S/ 5,000.00" y saldo final "S/ 4,878.50"
    And si vuelve atrás no se crea ningún pago y el recibo sigue PENDIENTE

  # RF-07, RF-09, RF-11: montos que no piden código
  Scenario Outline: Pago confirmado sin código de verificación
    Given un recibo PENDIENTE de S/ <monto>
    When envía POST /api/v1/pagos por S/ <monto>
    Then responde HTTP 201
    And el pago queda CONFIRMADO y el recibo PAGADO
    And el saldo queda en S/ <saldo_final>

    Examples:
      | monto  | saldo_final |
      | 1.00   | 4997.50     |
      | 1.01   | 4997.49     |
      | 499.99 | 4498.51     |
      | 500.00 | 4498.50     |

  # RF-09, RF-11: montos que piden código | [SUPUESTO] S-36 para la ruta de verificación
  Scenario Outline: Pago confirmado con código de verificación
    Given un recibo PENDIENTE de S/ <monto>
    When envía POST /api/v1/pagos por S/ <monto>
    Then responde HTTP 403 con el mensaje "Ingresa el código de 6 dígitos que enviamos a tu correo."
    And el pago queda EN_PROCESO y el recibo EN_PROCESO
    When envía el código correcto a POST /api/v1/pagos/{id}/verificacion
    Then responde HTTP 201
    And el pago queda CONFIRMADO y el recibo PAGADO
    And el saldo queda en S/ <saldo_final>

    Examples:
      | monto   | saldo_final |
      | 500.01  | 4498.49     |
      | 1499.99 | 3498.51     |
      | 1500.00 | 3498.50     |

  # RF-09 | [SUPUESTO] D-06, S-03
  Scenario Outline: Recibo fuera del rango permitido
    Given un recibo PENDIENTE de S/ <monto>
    When envía POST /api/v1/pagos por S/ <monto>
    Then responde HTTP 422 con el mensaje "Págalo en la entidad"
    And no se crea ningún pago, el recibo sigue PENDIENTE y el saldo queda en S/ 5000.00

    Examples:
      | monto   |
      | -5.00   |
      | 0.00    |
      | 0.99    |
      | 1500.01 |

  # RF-08 | [SUPUESTO] D-06, S-03, S-04, S-20: tabla de decisión del orden de pago
  Scenario Outline: Orden de pago en el mismo código de cliente
    Given el recibo A de S/ <monto_a> vence el <vence_a> y está <estado_a>
    And el recibo B de S/ 80.00 vence el 2026-05-15 y está PENDIENTE
    When envía el pago del recibo B
    Then responde HTTP <http>
    And el recibo B queda <estado_b>

    Examples:
      | monto_a | vence_a    | estado_a   | http | estado_b  |
      | 90.00   | 2026-04-15 | PENDIENTE  | 422  | PENDIENTE |
      | 90.00   | 2026-04-15 | EN_PROCESO | 422  | PENDIENTE |
      | 90.00   | 2026-04-15 | PAGADO     | 201  | PAGADO    |
      | 1500.01 | 2026-04-15 | PENDIENTE  | 201  | PAGADO    |
      | 0.99    | 2026-04-15 | PENDIENTE  | 201  | PAGADO    |
      | 90.00   | 2026-05-15 | PENDIENTE  | 201  | PAGADO    |
      | 90.00   | 2026-06-15 | PENDIENTE  | 201  | PAGADO    |

  # RF-10, D-01: la comisión no suma
  Scenario Outline: Límite diario
    Given hoy el cliente ya pagó S/ <pagado>
    And tiene un recibo PENDIENTE de S/ <monto>
    When envía POST /api/v1/pagos por S/ <monto>
    Then responde HTTP <http>
    And el límite usado hoy es S/ <usado>

    # El 403 pide el código: el límite aceptó el pago y lo reservó ([SUPUESTO] S-05)
    Examples:
      | pagado  | monto   | http | usado   |
      | 2500.00 | 499.99  | 201  | 2999.99 |
      | 2500.00 | 500.00  | 201  | 3000.00 |
      | 2500.00 | 500.01  | 422  | 2500.00 |
      | 2000.00 | 1000.00 | 403  | 3000.00 |
      | 2000.00 | 1000.01 | 422  | 2000.00 |

  # RF-10, D-05: el día cambia a las 00:00:00 de Lima, no a las 19:00
  Scenario Outline: Límite al cambiar el día
    Given el 2026-03-31 el cliente ya usó S/ 3000.00
    When envía el pago de un recibo de S/ 100.00 el <fecha_hora>
    Then responde HTTP <http>

    Examples:
      | fecha_hora          | http |
      | 2026-03-31 19:00:01 | 422  |
      | 2026-03-31 23:59:59 | 422  |
      | 2026-04-01 00:00:00 | 201  |
      | 2026-04-01 00:00:01 | 201  |

  # D-05
  Scenario: Pago que cruza la medianoche
    Given el cliente inicia un pago de S/ 100.00 el 2026-03-31 a las 23:59:58
    When la entidad confirma el 2026-04-01 a las 00:00:02
    Then los S/ 100.00 cuentan en el límite del 2026-03-31
    And el límite usado el 2026-04-01 es S/ 0.00

  # RF-13
  Scenario Outline: Saldo justo
    Given el saldo del cliente es S/ <saldo>
    And tiene un recibo PENDIENTE de S/ 120.00
    When envía POST /api/v1/pagos por S/ 120.00
    Then responde HTTP <http>
    And el saldo queda en S/ <saldo_final>
    And el recibo queda <estado_recibo>

    Examples:
      | saldo  | http | saldo_final | estado_recibo |
      | 121.49 | 422  | 121.49      | PENDIENTE     |
      | 121.50 | 201  | 0.00        | PAGADO        |
      | 121.51 | 201  | 0.01        | PAGADO        |

  # RF-11, D-04
  Scenario Outline: Intentos del código de verificación
    Given un pago EN_PROCESO de S/ 900.00 con <incorrectos> códigos incorrectos previos
    When envía un código "<codigo>" dentro de los 90 segundos
    Then responde HTTP <http> con el mensaje "<mensaje>"
    And el pago queda <estado_pago> y el recibo <estado_recibo>

    Examples:
      | incorrectos | codigo     | http | mensaje                                                   | estado_pago | estado_recibo |
      | 0           | incorrecto | 403  | Código incorrecto. Intentos restantes: 2.                 | EN_PROCESO  | EN_PROCESO    |
      | 1           | incorrecto | 403  | Código incorrecto. Intentos restantes: 1.                 | EN_PROCESO  | EN_PROCESO    |
      | 2           | correcto   | 201  | Pago confirmado. Número de operación: {numero}.           | CONFIRMADO  | PAGADO        |
      | 2           | incorrecto | 403  | Pago rechazado por 3 códigos incorrectos. No se te cobró. | RECHAZADO   | PENDIENTE     |
      | 3           | correcto   | 422  | Este pago ya no espera un código.                         | RECHAZADO   | PENDIENTE     |

  # RF-11 | [SUPUESTO] S-07, S-34 para el valor exacto 90
  Scenario Outline: Vigencia del código
    Given un pago EN_PROCESO de S/ 900.00 cuyo código se envió hace <segundos> segundos
    When envía el código correcto
    Then responde HTTP <http>
    And el pago queda <estado_pago> y el recibo <estado_recibo>
    And el saldo queda en S/ <saldo_final>

    Examples:
      | segundos | http | estado_pago | estado_recibo | saldo_final |
      | 89       | 201  | CONFIRMADO  | PAGADO        | 4098.50     |
      | 90       | 201  | CONFIRMADO  | PAGADO        | 4098.50     |
      | 91       | 403  | RECHAZADO   | PENDIENTE     | 5000.00     |

  # [SUPUESTO] S-07
  Scenario: El cliente abandona la verificación
    Given un pago EN_PROCESO de S/ 900.00 que espera el código
    When el cliente cierra su sesión y pasan 91 segundos
    Then el pago queda RECHAZADO y el recibo PENDIENTE
    And el saldo vuelve a S/ 5000.00 y el límite usado hoy a S/ 0.00

  # RF-11 | [SUPUESTO] S-07: un formato inválido no gasta intentos
  Scenario Outline: Formato del código de verificación
    Given un pago EN_PROCESO de S/ 900.00 cuyo código correcto es "004512"
    When envía el código "<codigo>"
    Then responde HTTP <http>
    And los intentos usados son <usados>

    Examples:
      | codigo  | http | usados |
      | 04512   | 400  | 0      |
      | 004512  | 201  | 0      |
      | 0045120 | 400  | 0      |
      | 00451A  | 400  | 0      |
      | 004513  | 403  | 1      |

  # RF-11: un solo uso
  Scenario: No se puede reusar un código
    Given el código de un pago ya CONFIRMADO
    And otro pago EN_PROCESO de S/ 900.00 con un código distinto
    When envía el código del primer pago en el segundo
    Then responde HTTP 403 con el mensaje "Código incorrecto. Intentos restantes: 2."
    And el segundo pago sigue EN_PROCESO

  # [SUPUESTO] S-08
  Scenario Outline: Máximo de verificaciones fallidas por día
    Given hoy el cliente tiene <rechazados> pagos rechazados por 3 códigos incorrectos
    When inicia el pago de un recibo de S/ <monto>
    Then responde HTTP <http>

    Examples:
      | rechazados | monto  | http |
      | 2          | 500.01 | 403  |
      | 3          | 500.01 | 422  |
      | 3          | 500.00 | 201  |

  # RF-14
  Scenario Outline: Idempotency-Key ausente o inválida
    Given un recibo PENDIENTE de S/ 120.00
    When envía POST /api/v1/pagos con la Idempotency-Key "<clave>"
    Then responde HTTP 400 con el mensaje "Datos inválidos. Revisa e inténtalo de nuevo."
    And no se crea ningún pago y el saldo queda en S/ 5000.00

    # Filas: ausente, texto corto, UUID v1
    Examples:
      | clave                                |
      |                                      |
      | 12345                                |
      | 6ba7b810-9dad-11d1-80b4-00c04fd430c8 |

  # INC-01, RF-14, RNF-03 | [SUPUESTO] S-19 para el código HTTP repetido
  Scenario: Doble clic en "Pagar"
    Given un recibo PENDIENTE de S/ 120.00 de Luz Andina
    When llegan 2 envíos con la misma Idempotency-Key y los mismos datos en 100 ms
    Then ambos responden HTTP 201 con el mismo número de operación
    And existe 1 solo pago y el saldo queda en S/ 4878.50
    And el botón "Pagar" estuvo desactivado desde el primer clic

  # RF-14: cambio de red
  Scenario: Reintento tras perder la respuesta
    Given el pago de un recibo de S/ 120.00 quedó CONFIRMADO, pero la respuesta no llegó al cliente
    When la web reintenta con la misma Idempotency-Key
    Then responde HTTP 201 con el mismo número de operación
    And existe 1 solo pago y el saldo queda en S/ 4878.50

  # [SUPUESTO] S-19
  Scenario: Misma clave con otro recibo
    Given la Idempotency-Key "f47ac10b-58cc-4372-a567-0e02b2c3d479" ya se usó en el recibo LUZ-0001
    When envía el pago del recibo AGU-0001 con esa misma clave
    Then responde HTTP 422 con el mensaje "Esta solicitud ya se usó en otro pago. Empieza de nuevo."
    And el recibo AGU-0001 sigue PENDIENTE

  # INC-01, INC-02, RF-15: tabla de decisión con claves distintas
  Scenario Outline: Dos pagos a la vez del mismo recibo
    Given un recibo PENDIENTE de S/ 120.00
    When "<origen>" envían a la vez 2 pagos de ese recibo con claves distintas
    Then uno responde HTTP 201 y el otro HTTP 409
    And existe 1 solo pago CONFIRMADO de ese recibo
    And el total descontado entre todas las cuentas es S/ 121.50

    Examples:
      | origen                             |
      | dos usuarios                       |
      | dos pestañas del mismo usuario     |

  # RF-13: concurrencia sobre el saldo
  Scenario: Dos recibos distintos con un saldo que alcanza para uno
    Given el saldo del cliente es S/ 300.00
    And tiene 2 recibos PENDIENTES de S/ 200.00 de códigos de cliente distintos
    When envía los 2 pagos a la vez
    Then uno responde HTTP 201 y el otro HTTP 422
    And el saldo queda en S/ 98.50

  # RF-10: concurrencia sobre el límite
  Scenario: Dos recibos distintos con un límite que alcanza para uno
    Given hoy el cliente ya pagó S/ 2700.00
    And tiene 2 recibos PENDIENTES de S/ 200.00 de códigos de cliente distintos
    When envía los 2 pagos a la vez
    Then uno responde HTTP 201 y el otro HTTP 422
    And el límite usado hoy es S/ 2900.00

  # RF-07 | [SUPUESTO] S-10, S-37
  Scenario Outline: Monto enviado distinto al del recibo
    Given un recibo PENDIENTE de S/ 480.00
    When envía POST /api/v1/pagos por S/ <enviado>
    Then responde HTTP <http>
    And el recibo queda <estado_recibo>

    Examples:
      | enviado | http | estado_recibo |
      | 1.00    | 422  | PENDIENTE     |
      | 479.99  | 422  | PENDIENTE     |
      | 480.00  | 201  | PAGADO        |
      | 480.01  | 422  | PENDIENTE     |

  # Estados, RF-16 | [SUPUESTO] S-02, S-10, S-37: respuestas de la entidad
  Scenario Outline: Resultado según la respuesta de la entidad
    Given un recibo PENDIENTE de S/ 120.00
    And la entidad simulada responde "<respuesta>"
    When envía POST /api/v1/pagos por S/ 120.00
    Then responde HTTP <http>
    And el pago queda <estado_pago>
    And el saldo queda en S/ <saldo_final>

    Examples:
      | respuesta                  | http | estado_pago            | saldo_final |
      | confirma                   | 201  | CONFIRMADO             | 4878.50     |
      | rechaza                    | 422  | RECHAZADO              | 5000.00     |
      | rechaza: ya estaba pagado  | 409  | RECHAZADO              | 5000.00     |
      | rechaza: el monto cambió   | 422  | RECHAZADO              | 5000.00     |
      | error técnico 500          | 202  | PENDIENTE_CONFIRMACION | 4878.50     |
      | sin respuesta              | 202  | PENDIENTE_CONFIRMACION | 4878.50     |

  # RF-11, RNF-04 | [SUPUESTO] S-13
  Scenario Outline: El servidor controla los permisos
    Given un recibo PENDIENTE de S/ 900.00
    When "<quien>" envía POST /api/v1/pagos directo al servidor sin código de verificación
    Then responde HTTP <http>
    And ningún pago queda CONFIRMADO

    Examples:
      | quien                | http |
      | alguien sin sesión   | 401  |
      | un Supervisor        | 403  |
      | un cliente           | 403  |

  # RF-22, RNF-06
  Scenario: Registro de pagos e intentos rechazados
    When un pago queda CONFIRMADO y otro se rechaza por saldo insuficiente
    Then el primero responde HTTP 201 y el segundo HTTP 422
    And el registro guarda el usuario, la fecha, la hora de Lima y el resultado de ambos
    And el registro no contiene códigos de verificación

  # RNF-01
  Scenario: Tiempo de respuesta del pago
    Given la entidad simulada responde con normalidad
    When se miden 100 pagos válidos de S/ 120.00 de usuarios de prueba distintos
    Then al menos 95 pagos responden HTTP 201 en 3.0 segundos o menos
```

### Antes y después

| Antes | Después | Fuente |
|---|---|---|
| "Solo se pueden pagar los recibos con estado Pendiente." | Se mantiene. `EN_PROCESO` o `PAGADO` responde HTTP 409 | RF-15 |
| "Se cobra el monto del recibo más la comisión." | Comisión de S/ 1.50 visible antes de confirmar; sin pagos parciales | RF-07, RF-12 |
| "Si el monto es alto, se pide una validación adicional." | Desde S/ 500.01: código de 6 dígitos, 90 segundos, un solo uso, 3 intentos, HTTP 403 | RF-11, D-04, [SUPUESTO] S-06, S-07, S-08 |
| "El pago no puede superar el límite permitido." | S/ 1.00 a S/ 1,500.00 por recibo y S/ 3,000.00 por día, sin comisión | RF-09, RF-10, D-01, [SUPUESTO] D-06, S-05 |
| "Si el saldo no alcanza, se muestra un mensaje amigable." | HTTP 422 con texto exacto; no se cobra nada | RF-13, [SUPUESTO] S-33 |
| "Al terminar, el recibo pasa a estado Pagado." | Solo pasa a `PAGADO` con el pago `CONFIRMADO`; sin respuesta en 5 s, HTTP 202 | RF-16 |
| El CN2 (más antiguo primero) no tenía criterio | HTTP 422, con sus excepciones | RF-08, [SUPUESTO] D-06, S-04, S-20 |
| El CN3 (no cobrar dos veces) no tenía criterio | `Idempotency-Key` y un solo pago por recibo | RF-14, RF-15, [SUPUESTO] S-19 |

### Ficha de auditoría de la historia original

| I | N | V | E | S | T |
|---|---|---|---|---|---|
| 2 | 4 | 5 | 2 | 2 | 1 |

- **Estimable (2):** no se conocía el canal del código, qué pasa si vence ni qué pagos cuentan en el límite.
- **Testable (1):** "monto alto", "límite permitido" y "mensaje amigable" no se pueden comprobar.
- **Small (2):** sigue siendo grande. Si no cabe en una entrega, se puede separar la verificación por código (criterios 9, 10 y 11), pero ningún pago mayor a S/ 500.00 debe habilitarse sin ella.

| ID Hallazgo | Categoría | Criterio original | Riesgo en producción | Regla omitida |
|---|---|---|---|---|
| HU03-EC-03 | Ambigüedad / regla inexacta | CA3 | Pagos altos sin control | RF-11 |
| HU03-EC-04 | Ambigüedad / regla inexacta | CA4 | Se supera el límite diario | RF-09, RF-10, D-01 |
| HU03-OM-04 | Flujo omitido | CN2 | Un recibo fuera de rango bloquea a los demás | D-06 |
| HU03-OM-08 | Flujo omitido | CA3 | El recibo queda en proceso para siempre | Ninguna: S-07 |
| HU03-EC-07 | Concurrencia e idempotencia | CN3 | Doble cobro por doble clic (INC-01) | RF-14 |
| HU03-EC-08 | Concurrencia e idempotencia | CN3 | Doble cobro por dos usuarios (INC-02) | RF-15 |
| HU03-EC-09 | Concurrencia e idempotencia | CA5 | Saldo negativo de S/ -103.00 | RF-13 |
| HU03-EC-17 | Fronteras y seguridad | CA2 | Se paga S/ 1.00 por una deuda de S/ 480.00 | RF-07 |
| HU03-EC-18 | Fronteras y seguridad | CA3 | Robo de saldo al saltarse el código | RF-11, RNF-04 |

**Preguntas críticas**

1. **Product Owner:** ¿el código llega al correo registrado, sin reenvío y con tope de 3 pagos fallidos al día? Propuesta [SUPUESTO]: sí (S-06, S-08).
2. **Tech Lead:** ¿cómo se reservan a la vez el recibo, el saldo y el límite para que dos pagos simultáneos no pasen juntos? Propuesta [SUPUESTO]: una sola transacción que bloquee los tres antes de llamar a la entidad (S-05).

---

## HU-04

**Pagos - Estado del pago cuando la entidad no responde**

### Historia de usuario

Como cliente de PagaRuna, quiero ver el estado de mi pago y saber si llegó a la entidad para estar seguro de que mi recibo quedó pagado o de que me devolvieron el dinero.

### Criterios de negocio

1. Ningún cliente debe perder dinero por una falla de la entidad: si el pago se revierte, recupera el recibo y la comisión (RF-17).
2. Los pagos sin confirmar deben resolverse en un máximo de 10 minutos (RF-17).

### Criterios de aceptación

1. El cliente ve el estado de sus propios pagos: En proceso, Confirmado, Rechazado, Pendiente de confirmación, Revertido o Anulado. El pago de otro usuario responde HTTP 404 (RF-18).
2. Si la entidad no responde en 5 segundos, el pago queda `PENDIENTE_CONFIRMACION` con HTTP 202 (RF-16). A los 5.0 segundos exactos la respuesta todavía se acepta [SUPUESTO] S-34.
3. Si la entidad da un error técnico, se corta la conexión o confirma con datos que no coinciden, el pago también queda `PENDIENTE_CONFIRMACION` y el caso se registra [SUPUESTO] S-02.
4. Mientras espera, el recibo sigue `EN_PROCESO` y nadie puede pagarlo otra vez: HTTP 409 (RF-16). El total sigue descontado del saldo y el monto sigue contando en el límite [SUPUESTO] S-05.
5. En un máximo de 10 minutos el pago pasa a `CONFIRMADO` o `REVERTIDO` (RF-17). El plazo empieza cuando el pago queda `PENDIENTE_CONFIRMACION` [SUPUESTO] S-01.
6. Si la entidad confirma antes de los 10:00 minutos, el pago queda `CONFIRMADO` y el recibo `PAGADO`. Si informa que no recibió el pago, queda `REVERTIDO` (RF-17).
7. Si a los 10:00 minutos la entidad sigue sin responder, el pago queda `REVERTIDO` [SUPUESTO] S-01.
8. Al revertir se devuelven el monto y la comisión una sola vez, y el recibo vuelve a `PENDIENTE` (RF-17). También se libera el límite del día en que se inició el pago (D-05) [SUPUESTO] S-05.
9. Si la entidad confirma un pago ya revertido, el pago sigue `REVERTIDO`, se avisa a la entidad y queda registrado para revisión de un Supervisor [SUPUESTO] D-08.
10. El pago se resuelve aunque el cliente cierre la página o su sesión. Puede revisar el estado desde su historial (RF-18).
11. Al confirmarse o revertirse, se envía un aviso al correo registrado con el número de operación y el nuevo estado, sin saldo ni datos del titular [SUPUESTO] S-16.

### Mensajes exactos

| Situación | HTTP | Mensaje | Origen del texto |
|---|---|---|---|
| Pendiente de confirmación | 200 | "Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos." | [SUPUESTO] S-33 |
| Confirmado | 200 | "Pago confirmado. Número de operación: {numero}." | [SUPUESTO] S-33 |
| Revertido | 200 | "La entidad no confirmó tu pago. Te devolvimos S/ {total}." | [SUPUESTO] S-33 |
| Segundo intento de pago | 409 | "Este recibo ya fue pagado o está en proceso." | [SUPUESTO] S-33 |
| Pago de otro usuario o inexistente | 404 | "No encontramos ese pago." | [SUPUESTO] S-33 |

### Escenarios en Gherkin

```gherkin
Feature: HU-04 Estado del pago cuando la entidad no responde
  RF-16, RF-17, RF-18, RF-22, RNF-03, D-05, D-08, INC-03

  Background:
    Given el cliente "adanna.prueba@example.com" tiene sesión activa y saldo de S/ 500.00
    And tiene un recibo PENDIENTE de S/ 200.00 que no pide código de verificación

  # RF-16 | [SUPUESTO] S-34 para el valor exacto 5.0
  Scenario Outline: Espera a la entidad
    Given la entidad simulada confirma a los <segundos> segundos
    When envía POST /api/v1/pagos por S/ 200.00
    Then responde HTTP <http>
    And el pago queda <estado_pago> y el recibo <estado_recibo> al recibir la respuesta HTTP

    Examples:
      | segundos | http | estado_pago            | estado_recibo |
      | 4.9      | 201  | CONFIRMADO             | PAGADO        |
      | 5.0      | 201  | CONFIRMADO             | PAGADO        |
      | 5.1      | 202  | PENDIENTE_CONFIRMACION | EN_PROCESO    |

  # RF-17 | [SUPUESTO] S-01, D-08: tabla de decisión de la resolución
  Scenario Outline: Resolución de un pago sin confirmar
    Given el pago de S/ 200.00 quedó PENDIENTE_CONFIRMACION y el saldo es S/ 298.50
    When a los <minuto> minutos la entidad "<respuesta>"
    Then el pago queda <estado_pago> y el recibo <estado_recibo>
    And el saldo queda en S/ <saldo>
    And GET /api/v1/pagos/{id} responde HTTP 200 con el estado <estado_pago>

    Examples:
      | minuto | respuesta                | estado_pago | estado_recibo | saldo  |
      | 03:00  | confirma                 | CONFIRMADO  | PAGADO        | 298.50 |
      | 06:00  | informa que no lo recibió | REVERTIDO   | PENDIENTE     | 500.00 |
      | 09:59  | confirma                 | CONFIRMADO  | PAGADO        | 298.50 |
      | 10:00  | sigue sin responder      | REVERTIDO   | PENDIENTE     | 500.00 |
      | 10:01  | confirma                 | REVERTIDO   | PENDIENTE     | 500.00 |

  # RF-17
  Scenario Outline: Ningún pago supera el plazo
    Given la entidad simulada nunca responde
    When el cliente revisa el pago a los <minuto> minutos de quedar sin confirmar
    Then GET /api/v1/pagos/{id} responde HTTP 200 con el estado <estado_pago>

    Examples:
      | minuto | estado_pago            |
      | 09:59  | PENDIENTE_CONFIRMACION |
      | 10:00  | REVERTIDO              |
      | 10:01  | REVERTIDO              |

  # [SUPUESTO] D-08
  Scenario: Confirmación tardía
    Given el pago se revirtió a los 10:00 minutos y el saldo es S/ 500.00
    When la entidad confirma el pago en el minuto 14:00
    Then GET /api/v1/pagos/{id} responde HTTP 200 con el estado REVERTIDO
    And el pago sigue REVERTIDO y el saldo sigue en S/ 500.00
    And se envía a la entidad 1 aviso de que el pago fue revertido
    And queda 1 registro para revisión de un Supervisor con el número de operación

  # D-08 | [SUPUESTO] S-10: evita un doble pago en la entidad
  Scenario: El cliente paga otra vez después de una confirmación tardía
    Given el pago está REVERTIDO y la entidad ya registró el recibo como pagado
    When el cliente envía un pago nuevo del mismo recibo con otra Idempotency-Key
    Then responde HTTP 409 con el mensaje "Este recibo ya fue pagado o está en proceso."
    And el nuevo pago queda RECHAZADO y el saldo sigue en S/ 500.00

  # [SUPUESTO] S-02
  Scenario Outline: Falla técnica de la entidad
    Given la entidad simulada responde a los 2 segundos con "<falla>"
    When envía POST /api/v1/pagos por S/ 200.00
    Then responde HTTP 202
    And el pago queda PENDIENTE_CONFIRMACION y el recibo EN_PROCESO
    And la falla queda registrada con fecha y hora de Lima

    Examples:
      | falla                               |
      | error 500                           |
      | conexión cortada                    |
      | confirmación de S/ 20.00            |
      | confirmación de otro recibo         |

  # INC-03, RF-16: nadie paga dos veces
  Scenario Outline: Intento de pagar otra vez mientras se espera
    Given el pago está PENDIENTE_CONFIRMACION
    When "<quien>" envía un pago del mismo recibo con una Idempotency-Key nueva
    Then responde HTTP 409 con el mensaje "Este recibo ya fue pagado o está en proceso."
    And existe 1 solo pago de ese recibo

    Examples:
      | quien                  |
      | el mismo cliente       |
      | otro cliente           |

  # RF-14, RF-16: pérdida de red
  Scenario: El cliente pierde la red durante la espera
    Given el cliente pierde la señal a los 4 segundos de confirmar
    And el pago quedó PENDIENTE_CONFIRMACION
    When recupera la señal a los 2 minutos y la web reintenta con la misma Idempotency-Key
    Then responde HTTP 202 con el mismo número de operación
    And existe 1 solo pago y el saldo es S/ 298.50

  # RF-17, RNF-03: concurrencia
  Scenario: Dos procesos revierten el mismo pago
    Given el pago está PENDIENTE_CONFIRMACION y el saldo es S/ 298.50
    When dos procesos intentan revertirlo a la vez
    Then hay 1 sola devolución de S/ 201.50
    And el saldo queda en S/ 500.00

  # RF-17: concurrencia
  Scenario: La confirmación y la reversión llegan a la vez
    Given el pago está PENDIENTE_CONFIRMACION y se cumplen 10:00 minutos
    When la confirmación de la entidad llega en ese mismo instante
    Then el pago tiene un solo estado final: REVERTIDO
    And el recibo queda PENDIENTE y el saldo en S/ 500.00
    And la confirmación se trata como tardía según D-08

  # D-05 | [SUPUESTO] S-05
  Scenario: Reversión que cruza la medianoche
    Given el pago de S/ 200.00 se inició el 2026-03-31 a las 23:58:00
    When se revierte el 2026-04-01 a las 00:08:05
    Then se liberan S/ 200.00 del límite del 2026-03-31
    And el límite usado el 2026-04-01 no cambia

  # RF-18, RNF-04
  Scenario Outline: Acceso al estado de un pago
    When "<quien>" envía GET /api/v1/pagos/{id} del pago de adanna.prueba@example.com
    Then responde HTTP <http>

    Examples:
      | quien                 | http |
      | adanna.prueba@example.com | 200  |
      | luis.prueba@example.com | 404  |
      | alguien sin sesión    | 401  |

  # RF-17 | [SUPUESTO] S-16
  Scenario Outline: El pago se resuelve con la página cerrada
    Given el pago está PENDIENTE_CONFIRMACION y el cliente cerró su sesión
    When el pago pasa a <estado_pago>
    Then se envía 1 aviso a "adanna.prueba@example.com" con el número de operación y el estado <estado_pago>
    And el aviso no contiene el saldo ni el nombre del titular
    And al volver a ingresar, el historial muestra el estado <estado_pago>

    Examples:
      | estado_pago |
      | CONFIRMADO  |
      | REVERTIDO   |
```

### Antes y después

| Antes | Después | Fuente |
|---|---|---|
| "Los pagos sin confirmar deben resolverse en poco tiempo" | En un máximo de 10 minutos | RF-17 |
| "El cliente puede ver en qué estado se encuentra su pago." | 6 estados con nombre; el pago ajeno responde HTTP 404 | RF-18, estados |
| "Si la entidad demora en responder, el cliente no debe verse afectado." | A los 5 segundos: `PENDIENTE_CONFIRMACION`, HTTP 202, y el recibo no se puede pagar otra vez | RF-16, [SUPUESTO] S-02 |
| "Si el pago no se completa, se devuelve el dinero al cliente." | Se devuelven recibo y comisión una sola vez, y se libera el límite. Sin respuesta a los 10:00 minutos, se revierte | RF-17, [SUPUESTO] S-01, S-05 |
| "El cliente puede volver más tarde a revisar el estado." | Desde el historial, aunque cierre la sesión, con aviso al correo | RF-18, [SUPUESTO] S-16 |
| No decía nada de la confirmación tardía | El pago sigue `REVERTIDO` y pasa a revisión | [SUPUESTO] D-08 |

### Ficha de auditoría de la historia original

| I | N | V | E | S | T |
|---|---|---|---|---|---|
| 2 | 4 | 5 | 2 | 3 | 1 |

- **Estimable (2):** no se sabía qué hacer a los 10 minutos ni con una confirmación tardía.
- **Testable (1):** "demora", "poco tiempo", "afectado" y "más tarde" no tienen medida. El caso principal no tenía resultado esperado.

| ID Hallazgo | Categoría | Criterio original | Riesgo en producción | Regla omitida |
|---|---|---|---|---|
| HU04-EC-01 | Ambigüedad / regla inexacta | CA2 | Estado equivocado a los 5 segundos | RF-16 |
| HU04-EC-02 | Ambigüedad / regla inexacta | CN2 | Dinero retenido sin final | RF-17 |
| HU04-OM-01 | Flujo omitido | CN2 | Nadie decide si la entidad nunca responde (INC-03) | RF-17, S-01 |
| HU04-OM-02 | Flujo omitido | CA3 | Recibo pagado y dinero devuelto | D-08 |
| HU04-OM-04 | Concurrencia e idempotencia | CA2 | El cliente paga otra vez mientras espera | RF-16 |
| HU04-EC-05 | Concurrencia e idempotencia | CA3 | Se devuelven S/ 403.00 en lugar de S/ 201.50 | RF-17 |
| HU04-EC-03 | Fronteras y seguridad | CA3 | El cliente pierde S/ 1.50 de comisión | RF-17 |
| HU04-EC-10 | Fronteras y seguridad | CA1 | Se ven pagos de otro cliente | RF-18 |

**Preguntas críticas**

1. **Product Owner:** si se cumplen 10 minutos sin respuesta, ¿se confirma que el pago se revierte y PagaRuna asume el riesgo de una confirmación tardía? Propuesta [SUPUESTO]: sí (S-01, D-08).
2. **Tech Lead:** ¿qué proceso revierte los pagos a los 10:00 minutos si el servidor se reinicia? Propuesta [SUPUESTO]: guardar la hora límite de cada pago y revisar los vencidos al arrancar (S-01).

---

## HU-05

**Historial - Consulta de pagos y descarga de constancia**

### Historia de usuario

Como cliente de PagaRuna, quiero ver y buscar mis pagos anteriores y descargar la constancia de los confirmados para tener un sustento si hay un reclamo.

### Criterios de negocio

1. La constancia debe servir como sustento ante la entidad, con datos completos y sin dejar dudas si el pago se anuló.
2. Cada cliente solo puede ver, buscar y descargar sus propios pagos. El servidor lo controla (RF-18, RNF-04).

### Criterios de aceptación

1. El cliente ve solo los pagos que hizo, del más reciente al más antiguo, en páginas de 10 (RF-18). Se ordenan por fecha y hora de inicio; si empatan, por número de operación, de mayor a menor [SUPUESTO] S-24.
2. Cada fila muestra número de operación, entidad, número de recibo, monto, comisión, fecha, hora de Lima y estado. Aparecen los pagos de los 6 estados, sin límite de antigüedad [SUPUESTO] S-24.
3. El cliente busca por entidad, por rango de fechas o por ambos, solo entre sus pagos [SUPUESTO] D-12. Las dos fechas del rango se incluyen y se usa el día de inicio del pago (D-05). Si la fecha inicial es posterior a la final, se responde HTTP 400 [SUPUESTO] S-37.
4. La constancia muestra número de operación de 10 dígitos, entidad, número de recibo, monto, comisión, fecha y hora de Lima (RF-19). Los ceros a la izquierda se muestran siempre.
5. La constancia muestra por separado la hora de inicio y la hora de confirmación [SUPUESTO] S-23. También muestra el estado, y no incluye el nombre del titular ni el código de cliente [SUPUESTO] S-14.
6. Se descarga desde el historial en PDF [SUPUESTO] S-17, solo si el pago está `CONFIRMADO` (RF-19) o `ANULADO`. En otro estado se responde HTTP 422 [SUPUESTO] S-37.
7. Si el pago está `ANULADO`, la constancia lleva la marca "ANULADO" y la fecha y hora de la anulación [SUPUESTO] S-15.
8. Descargar varias veces la constancia de un mismo pago da siempre el mismo número de operación y los mismos datos, salvo la marca si se anula.
9. Ver o descargar el pago de otro cliente responde HTTP 404 (RF-18).
10. La lista y la descarga funcionan desde 360 px de ancho (RNF-07).

### Mensajes exactos

| Situación | HTTP | Mensaje | Origen del texto |
|---|---|---|---|
| Cliente sin pagos | 200 | "Todavía no tienes pagos." | [SUPUESTO] S-33 |
| Búsqueda sin resultados | 200 | "No encontramos pagos con esos datos." | [SUPUESTO] S-33 |
| Rango de fechas inválido | 400 | "Revisa las fechas: la inicial no puede ser posterior a la final." | [SUPUESTO] S-33 |
| Pago ajeno o inexistente | 404 | "No encontramos ese pago." | [SUPUESTO] S-33 |
| Constancia no disponible | 422 | "Solo hay constancia para pagos confirmados o anulados." | [SUPUESTO] S-33 |

### Escenarios en Gherkin

```gherkin
Feature: HU-05 Historial y constancia
  RF-18, RF-19, RNF-04, RNF-07, D-05, D-12

  Background:
    Given el cliente "adanna.prueba@example.com" tiene una sesión activa

  # RF-18
  Scenario Outline: Páginas de 10 pagos
    Given el cliente tiene <pagos> pagos
    When envía GET /api/v1/pagos para la página <pagina>
    Then responde HTTP 200 con <filas> pagos
    And el total de páginas es <paginas>

    Examples:
      | pagos | pagina | filas | paginas |
      | 0     | 1      | 0     | 0       |
      | 9     | 1      | 9     | 1       |
      | 10    | 1      | 10    | 1       |
      | 11    | 1      | 10    | 2       |
      | 11    | 2      | 1     | 2       |

  # RF-18
  Scenario: Orden del más reciente al más antiguo
    Given el cliente pagó el 2026-03-29, el 2026-03-31 y el 2026-03-30
    When abre su historial
    Then responde HTTP 200 con los pagos en el orden "2026-03-31, 2026-03-30, 2026-03-29"

  # RF-18
  Scenario: Cliente sin pagos
    Given el cliente tiene 0 pagos
    When abre su historial
    Then responde HTTP 200 con el mensaje "Todavía no tienes pagos."

  # RF-18: dos personas de una misma casa
  Scenario: Cada cliente ve solo lo que pagó
    Given "adanna.prueba@example.com" pagó el recibo LUZ-0001 del código "45678901"
    And "luis.prueba@example.com" pagó el recibo LUZ-0002 del mismo código
    When Adanna abre su historial
    Then responde HTTP 200 con el recibo LUZ-0001
    And la respuesta no contiene el recibo LUZ-0002

  # [SUPUESTO] D-12, S-37: tabla de decisión de la búsqueda
  Scenario Outline: Búsqueda por entidad y fechas
    Given el cliente tiene un pago de LUZ del 2026-03-30 y un pago de AGU del 2026-03-31
    When busca con entidad "<entidad>", desde "<desde>" y hasta "<hasta>"
    Then responde HTTP <http>
    And la cantidad de pagos devueltos es <resultados>

    Examples:
      | entidad | desde      | hasta      | http | resultados |
      |         |            |            | 200  | 2          |
      | LUZ     |            |            | 200  | 1          |
      |         | 2026-03-30 | 2026-03-31 | 200  | 2          |
      |         | 2026-03-31 | 2026-03-31 | 200  | 1          |
      | LUZ     | 2026-03-31 | 2026-03-31 | 200  | 0          |
      | INT     |            |            | 200  | 0          |
      |         | 2026-04-01 | 2026-03-31 | 400  | 0          |
      | XYZ     |            |            | 400  | 0          |

  # D-05: el día es el de inicio, en hora de Lima
  Scenario Outline: Búsqueda de un pago cercano a la medianoche
    Given el cliente inició un pago el 2026-03-31 a las 23:58 y se confirmó el 2026-04-01 a las 00:03
    When busca desde "<fecha>" hasta "<fecha>"
    Then responde HTTP 200 con <resultados> pagos

    Examples:
      | fecha      | resultados |
      | 2026-03-31 | 1          |
      | 2026-04-01 | 0          |

  # RF-19 | [SUPUESTO] S-14, S-23
  Scenario: Datos de la constancia
    Given un pago CONFIRMADO con número de operación "0000000123"
    And es del recibo LUZ-0001 de Luz Andina, por S/ 120.00 y comisión de S/ 1.50
    And se inició a las 2026-04-01 01:30:00 UTC y se confirmó a las 2026-04-01 01:30:02 UTC
    When descarga la constancia
    Then responde HTTP 200 con un archivo PDF
    And el PDF contiene "0000000123", "Luz Andina", "LUZ-0001", "S/ 120.00" y "S/ 1.50"
    And el PDF contiene la hora de inicio "31/03/2026 20:30:00" y la de confirmación "31/03/2026 20:30:02"
    And el PDF no contiene el nombre del titular ni el código de cliente

  # RF-19 | [SUPUESTO] S-15, S-37: un caso por estado
  Scenario Outline: Constancia según el estado del pago
    Given el cliente tiene un pago en estado <estado>
    When pide la constancia de ese pago
    Then responde HTTP <http>
    And la marca "ANULADO" está <marca>

    Examples:
      | estado                 | http | marca    |
      | EN_PROCESO             | 422  | ausente  |
      | CONFIRMADO             | 200  | ausente  |
      | RECHAZADO              | 422  | ausente  |
      | PENDIENTE_CONFIRMACION | 422  | ausente  |
      | REVERTIDO              | 422  | ausente  |
      | ANULADO                | 200  | presente |

  # [SUPUESTO] S-15: concurrencia con HU-06
  Scenario: El pago se anula después de descargar la constancia
    Given el cliente descargó la constancia de un pago CONFIRMADO
    And un Supervisor anuló ese pago a las 11:00:00
    When el cliente descarga otra vez la constancia
    Then responde HTTP 200 con el mismo número de operación
    And el PDF contiene la marca "ANULADO" y la hora "11:00:00"

  # RF-18, RF-19, RNF-04
  Scenario Outline: Acceso directo a un pago
    When "<quien>" envía GET a "<ruta>" del pago de adanna.prueba@example.com
    Then responde HTTP <http>

    Examples:
      | quien                   | ruta                           | http |
      | luis.prueba@example.com | /api/v1/pagos/{id}             | 404  |
      | luis.prueba@example.com | /api/v1/pagos/{id}/constancia  | 404  |
      | alguien sin sesión      | /api/v1/pagos/{id}             | 401  |
      | alguien sin sesión      | /api/v1/pagos/{id}/constancia  | 401  |

  # RF-18: concurrencia
  Scenario: Entra un pago nuevo al cambiar de página
    Given el cliente tiene 20 pagos y está viendo la página 1
    And entra 1 pago nuevo desde otra pestaña
    When pasa a la página 2 y luego vuelve a la página 1
    Then responde HTTP 200 en ambas páginas
    And los 21 pagos se ven al recorrer las páginas 1, 2 y 3 sin que falte ninguno

  # RNF-07
  Scenario: Descarga cortada en un celular
    Given un celular de 360 px de ancho pierde la señal a mitad de la descarga
    When el cliente descarga la constancia otra vez
    Then responde HTTP 200 con el PDF completo y el mismo número de operación
    And no aparece desplazamiento horizontal en la página
```

### Antes y después

| Antes | Después | Fuente |
|---|---|---|
| "El cliente ve la lista de sus pagos." | Solo los suyos, del más reciente al más antiguo, en páginas de 10; los ajenos responden HTTP 404 | RF-18, [SUPUESTO] S-24 |
| "El cliente puede buscar un pago fácilmente." | Por entidad, por fechas o por ambos | [SUPUESTO] D-12 |
| "La constancia debe tener los datos necesarios del pago." | Lista exacta de datos, hora de Lima de inicio y de confirmación, y estado | RF-19, [SUPUESTO] S-14, S-23 |
| "La constancia se puede descargar desde el historial." | En PDF, solo para pagos `CONFIRMADO` o `ANULADO` | RF-19, [SUPUESTO] S-15, S-17 |
| No decía nada de los pagos anulados | Marca "ANULADO" con fecha y hora | [SUPUESTO] S-15 |

### Ficha de auditoría de la historia original

| I | N | V | E | S | T |
|---|---|---|---|---|---|
| 3 | 5 | 4 | 3 | 3 | 2 |

- **Estimable (3):** la búsqueda y el formato del archivo no estaban definidos.
- **Testable (2):** "fácilmente" y "datos necesarios" no permiten decidir si cumple.

| ID Hallazgo | Categoría | Criterio original | Riesgo en producción | Regla omitida |
|---|---|---|---|---|
| HU05-OM-01 | Ambigüedad / regla inexacta | CA3 | La entidad no acepta la constancia | RF-19 |
| HU05-OM-07 | Ambigüedad / regla inexacta | CA2 | Cada equipo construye una búsqueda distinta | D-12 |
| HU05-EC-04 | Ambigüedad / regla inexacta | CA3 | La constancia sale con la fecha del día siguiente | RF-19 |
| HU05-OM-02 | Flujo omitido | CA4 | Constancia de un pago sin confirmar | RF-19 |
| HU05-OM-04 | Flujo omitido | CN1 | Se presenta como válido un pago devuelto | Ninguna: S-15 |
| HU05-EC-02 | Concurrencia | CA1 | Un pago no se ve y el cliente paga otra vez | RF-18 |
| HU05-EC-01 | Fronteras y seguridad | CA1 | Se pierde el pago número 11 | RF-18 |
| HU05-EC-08 | Fronteras y seguridad | CN2 | Se descarga la constancia de otro cliente | RF-18, RNF-04 |

**Preguntas críticas**

1. **Product Owner:** ¿las entidades aceptan la constancia sin código de cliente ni titular? Propuesta [SUPUESTO]: sí, para exponer menos datos personales (S-14).
2. **Tech Lead:** ¿la constancia se genera en cada descarga o se guarda? Propuesta [SUPUESTO]: se genera con el estado actual, para que la marca "ANULADO" siempre aparezca (S-15).

---

## HU-06

**Operaciones - Anulación de un pago**

### Historia de usuario

Como supervisor de PagaRuna, quiero anular un pago confirmado que se hizo por error, con un motivo y la aceptación de la entidad, para devolver el dinero al cliente.

### Criterios de negocio

1. Toda anulación debe tener un responsable, un motivo, una fecha y un resultado registrados (RF-21, RF-22).
2. Si la entidad no acepta la anulación, no se devuelve el dinero [SUPUESTO] D-09.

### Criterios de aceptación

1. Solo un Supervisor puede anular. El servidor lo controla: otro rol recibe HTTP 403 y el intento queda registrado (RF-20, RF-22, RNF-04). El Supervisor no puede pagar recibos, por lo que no puede anular pagos propios [SUPUESTO] S-13.
2. El Supervisor busca el pago por su número de operación de 10 dígitos, de cualquier cliente [SUPUESTO] D-12. Todo pago tiene número desde que se crea [SUPUESTO] S-35.
3. El pago debe estar `CONFIRMADO` (RF-20). En otro estado se responde HTTP 422 [SUPUESTO] S-37.
4. Un pago se anula el mismo día y antes de las 22:00:00 (RF-20). Uno hecho desde las 22:00 se anula antes de las 22:00:00 del día siguiente [SUPUESTO] D-07, S-40.
5. El plazo se cuenta desde la confirmación: vence a las primeras 22:00:00 posteriores a ella. Así también se pueden anular los pagos iniciados poco antes de las 22:00 y confirmados después [SUPUESTO] S-28.
6. Vale la hora en que el Supervisor pidió la anulación, aunque la entidad responda después de las 22:00 [SUPUESTO] S-27.
7. El motivo es obligatorio, de 10 a 200 caracteres (RF-21). Se cuentan sin los espacios del inicio y del final [SUPUESTO] S-32. Fuera de ese rango se responde HTTP 400 [SUPUESTO] S-37. El motivo siempre se muestra como texto y nunca se ejecuta.
8. No se anula un pago si otro recibo más nuevo del mismo código ya está `PAGADO`: primero se anula el más nuevo, HTTP 422 [SUPUESTO] D-10. Lo mismo ocurre si el más nuevo está `EN_PROCESO` [SUPUESTO] S-39.
9. La entidad debe aceptar la anulación. Si no acepta, se responde HTTP 422 [SUPUESTO] S-37. Si no responde en 5 segundos o falla, HTTP 503 [SUPUESTO] S-37. En ambos casos el pago sigue `CONFIRMADO`, el recibo sigue `PAGADO` y no se devuelve dinero [SUPUESTO] D-09.
10. Si la entidad acepta después de los 5 segundos, el pago sigue `CONFIRMADO`, se avisa a la entidad y queda registrado para revisión de un Supervisor [SUPUESTO] S-39.
11. Si la entidad acepta a tiempo, se responde HTTP 200, el pago queda `ANULADO`, el recibo vuelve a `PENDIENTE` (RF-21) y se devuelven el monto y la comisión una sola vez (D-03).
12. Al anular se libera el límite del día en que se inició el pago, no el del día de la anulación (D-02, D-05).
13. Se registran el Supervisor, la fecha, la hora de Lima, el motivo y el resultado de cada anulación e intento rechazado (RF-22).
14. Se avisa al cliente por correo que su pago se anuló y que el recibo vuelve a estar pendiente [SUPUESTO] S-16. El recibo se puede pagar otra vez como un pago nuevo, con otra `Idempotency-Key` (RF-14).

### Mensajes exactos

| Situación | HTTP | Mensaje | Origen del texto |
|---|---|---|---|
| Anulación aceptada | 200 | "Pago anulado. Se devolvieron S/ {total} al cliente." | [SUPUESTO] S-33 |
| Motivo fuera de rango | 400 | "El motivo debe tener entre 10 y 200 caracteres." | [SUPUESTO] S-33 |
| Número de operación inválido | 400 | "El número de operación debe tener 10 dígitos." | [SUPUESTO] S-33 |
| Sin permiso | 403 | "No tienes permiso para esta operación." | [SUPUESTO] S-33 |
| Pago inexistente | 404 | "No encontramos ese pago." | [SUPUESTO] S-33 |
| El pago no está confirmado | 422 | "Solo se pueden anular pagos confirmados." | [SUPUESTO] S-33 |
| Fuera de plazo | 422 | "El plazo para anular este pago terminó." | [SUPUESTO] S-33 |
| Hay un recibo más nuevo pagado | 422 | "Primero anula el pago del recibo de {periodo}." | [SUPUESTO] S-33 |
| Hay un recibo más nuevo en proceso | 422 | "El recibo de {periodo} está en proceso. Espera a que se resuelva." | [SUPUESTO] S-33 |
| La entidad no acepta | 422 | "La entidad no aceptó la anulación. El pago sigue confirmado." | [SUPUESTO] S-33 |
| La entidad no responde | 503 | "La entidad no respondió. El pago sigue confirmado." | [SUPUESTO] S-33 |

### Escenarios en Gherkin

```gherkin
Feature: HU-06 Anulación de un pago
  RF-20, RF-21, RF-22, RNF-04, D-02, D-03, D-05, D-07, D-09, D-10, D-12

  # Salvo que el escenario diga otra cosa:
  Background:
    Given el Supervisor "supervisor.prueba@example.com" tiene una sesión activa
    And hoy es 2026-03-31 y son las 15:00:00 de Lima
    And existe un pago CONFIRMADO hoy a las 10:00:00, de S/ 300.00 y comisión de S/ 1.50
    And su número de operación es "0000000123" y su recibo está PAGADO
    And el saldo del cliente es S/ 100.00
    And la entidad simulada acepta la anulación en 1 segundo
    And el motivo es "Pago duplicado por error del cliente"

  # RF-21, RF-22, D-02, D-03 | [SUPUESTO] S-16
  Scenario: Anulación aceptada por la entidad
    When envía POST /api/v1/pagos/{id}/anulacion con el motivo
    Then responde HTTP 200 con el mensaje "Pago anulado. Se devolvieron S/ 301.50 al cliente."
    And el pago queda ANULADO y el recibo PENDIENTE
    And el saldo del cliente queda en S/ 401.50
    And el límite usado el 2026-03-31 baja en S/ 300.00
    And el registro guarda el Supervisor, la fecha, la hora de Lima, el motivo y el resultado "ANULADO"
    And se envía 1 aviso al correo del cliente

  # [SUPUESTO] D-12, S-35, S-36
  Scenario Outline: Búsqueda por número de operación
    When el Supervisor busca el número de operación "<numero>"
    Then responde HTTP <http>

    Examples:
      | numero      | http |
      | 000000123   | 400  |
      | 0000000123  | 200  |
      | 00000001234 | 400  |
      | 00000001A3  | 400  |
      | 9999999999  | 404  |

  # RF-20, RF-22, RNF-04
  Scenario Outline: Permiso para anular
    When "<quien>" envía POST /api/v1/pagos/{id}/anulacion directo al servidor
    Then responde HTTP <http>
    And el pago sigue CONFIRMADO y el saldo sigue en S/ 100.00
    And el intento rechazado queda registrado

    Examples:
      | quien                       | http |
      | alguien sin sesión          | 401  |
      | el cliente que hizo el pago | 403  |
      | otro cliente                | 403  |

  # RF-20 | [SUPUESTO] S-37: un caso por estado
  Scenario Outline: Estado del pago
    Given el pago está en estado <estado>
    When envía POST /api/v1/pagos/{id}/anulacion con el motivo
    Then responde HTTP <http>
    And el pago queda <estado_final>

    Examples:
      | estado                 | http | estado_final           |
      | CONFIRMADO             | 200  | ANULADO                |
      | EN_PROCESO             | 422  | EN_PROCESO             |
      | PENDIENTE_CONFIRMACION | 422  | PENDIENTE_CONFIRMACION |
      | RECHAZADO              | 422  | RECHAZADO              |
      | REVERTIDO              | 422  | REVERTIDO              |
      | ANULADO                | 422  | ANULADO                |

  # RF-20 | [SUPUESTO] D-07, S-28, S-40
  Scenario Outline: Plazo para anular
    Given el pago se inició el <inicio> y se confirmó el <confirmacion>
    When el Supervisor pide la anulación el <pedido>
    Then responde HTTP <http>
    And el pago queda <estado_final>

    Examples:
      | inicio              | confirmacion        | pedido              | http | estado_final |
      | 2026-03-31 10:00:00 | 2026-03-31 10:00:02 | 2026-03-31 21:59:59 | 200  | ANULADO      |
      | 2026-03-31 10:00:00 | 2026-03-31 10:00:02 | 2026-03-31 22:00:00 | 422  | CONFIRMADO   |
      | 2026-03-31 10:00:00 | 2026-03-31 10:00:02 | 2026-03-31 22:00:01 | 422  | CONFIRMADO   |
      | 2026-03-31 10:00:00 | 2026-03-31 10:00:02 | 2026-04-01 09:00:00 | 422  | CONFIRMADO   |
      | 2026-03-31 21:59:58 | 2026-03-31 22:00:03 | 2026-04-01 09:00:00 | 200  | ANULADO      |
      | 2026-03-31 22:00:00 | 2026-03-31 22:00:02 | 2026-03-31 22:15:00 | 200  | ANULADO      |
      | 2026-03-31 22:00:00 | 2026-03-31 22:00:02 | 2026-04-01 21:59:59 | 200  | ANULADO      |
      | 2026-03-31 22:00:00 | 2026-03-31 22:00:02 | 2026-04-01 22:00:00 | 422  | CONFIRMADO   |
      | 2026-03-31 23:58:00 | 2026-04-01 00:03:00 | 2026-04-01 21:59:59 | 200  | ANULADO      |
      | 2026-03-31 23:58:00 | 2026-04-01 00:03:00 | 2026-04-01 22:00:00 | 422  | CONFIRMADO   |

  # [SUPUESTO] S-27
  Scenario: La entidad acepta pasadas las 22:00
    Given el Supervisor pide la anulación a las 21:59:58
    When la entidad acepta a las 22:00:02
    Then responde HTTP 200
    And el pago queda ANULADO

  # RF-21 | [SUPUESTO] S-32, S-37
  Scenario Outline: Tamaño del motivo
    Given un motivo de <letras> letras con <espacios> espacios al final
    When envía POST /api/v1/pagos/{id}/anulacion con ese motivo
    Then responde HTTP <http>

    Examples:
      | letras | espacios | http |
      | 0      | 0        | 400  |
      | 0      | 10       | 400  |
      | 9      | 0        | 400  |
      | 9      | 1        | 400  |
      | 10     | 0        | 200  |
      | 11     | 0        | 200  |
      | 199    | 0        | 200  |
      | 200    | 0        | 200  |
      | 200    | 1        | 200  |
      | 201    | 0        | 400  |

  # Seguridad del motivo
  Scenario: Código dentro del motivo
    When envía la anulación con el motivo "<script>alert(1)</script>"
    Then responde HTTP 200
    And la pantalla muestra el motivo como texto y no ejecuta el código

  # [SUPUESTO] D-10, S-39: tabla de decisión
  Scenario Outline: Otro recibo del mismo código de cliente
    Given el recibo del pago vence el 2026-04-15
    And otro recibo del mismo código vence el <vence_otro> y está <estado_otro>
    When envía POST /api/v1/pagos/{id}/anulacion con el motivo
    Then responde HTTP <http>
    And el pago queda <estado_final>

    Examples:
      | vence_otro | estado_otro | http | estado_final |
      | 2026-05-15 | PAGADO      | 422  | CONFIRMADO   |
      | 2026-05-15 | EN_PROCESO  | 422  | CONFIRMADO   |
      | 2026-05-15 | PENDIENTE   | 200  | ANULADO      |
      | 2026-04-15 | PAGADO      | 200  | ANULADO      |
      | 2026-03-15 | PAGADO      | 200  | ANULADO      |

  # [SUPUESTO] D-09, S-34, S-37
  Scenario Outline: Respuesta de la entidad a la anulación
    Given la entidad simulada "<respuesta>" a los <segundos> segundos
    When envía POST /api/v1/pagos/{id}/anulacion con el motivo
    Then responde HTTP <http>
    And el pago queda <estado_pago> y el recibo <estado_recibo>
    And el saldo del cliente queda en S/ <saldo>
    And el resultado queda registrado con el Supervisor y la hora de Lima

    Examples:
      | respuesta         | segundos | http | estado_pago | estado_recibo | saldo  |
      | acepta            | 4.9      | 200  | ANULADO     | PENDIENTE     | 401.50 |
      | acepta            | 5.0      | 200  | ANULADO     | PENDIENTE     | 401.50 |
      | acepta            | 5.1      | 503  | CONFIRMADO  | PAGADO        | 100.00 |
      | no acepta         | 1.0      | 422  | CONFIRMADO  | PAGADO        | 100.00 |
      | da error 500      | 1.0      | 503  | CONFIRMADO  | PAGADO        | 100.00 |

  # [SUPUESTO] S-39
  Scenario: Aceptación tardía de la entidad
    Given la anulación respondió HTTP 503 porque la entidad no contestó en 5 segundos
    When la entidad acepta la anulación en el segundo 8
    Then el pago sigue CONFIRMADO y el saldo sigue en S/ 100.00
    And se envía a la entidad 1 aviso de que el pago sigue vigente
    And queda 1 registro para revisión de un Supervisor

  # Concurrencia: RF-20, D-03
  Scenario Outline: Dos anulaciones del mismo pago
    When llegan 2 pedidos de anulación del mismo pago por "<origen>"
    Then uno responde HTTP 200
    And el otro responde HTTP 422 con el mensaje "Solo se pueden anular pagos confirmados."
    And hay 1 sola devolución de S/ 301.50 y el saldo queda en S/ 401.50

    Examples:
      | origen                                     |
      | dos Supervisores a la vez                  |
      | doble clic del mismo Supervisor            |
      | reintento tras perder la respuesta por red |

  # D-02
  Scenario Outline: Límite liberado el mismo día
    Given el cliente usó hoy S/ 3000.00 de su límite y tiene saldo suficiente
    And se anula un pago de hoy de S/ 300.00
    When el cliente inicia el pago de un recibo de S/ <monto>
    Then responde HTTP <http>

    Examples:
      | monto  | http |
      | 299.99 | 201  |
      | 300.00 | 201  |
      | 300.01 | 422  |

  # D-02, D-05 | [SUPUESTO] D-07
  Scenario: Anulación al día siguiente
    Given el cliente inició un pago de S/ 300.00 el 2026-03-31 a las 22:30:00
    And el 2026-04-01 ya usó S/ 1000.00 de su límite
    When el Supervisor lo anula el 2026-04-01 a las 09:00:00
    Then responde HTTP 200
    And el límite usado el 2026-03-31 baja en S/ 300.00
    And el límite usado el 2026-04-01 sigue en S/ 1000.00

  # RF-14, RF-21
  Scenario: El cliente paga otra vez el recibo anulado
    Given el pago quedó ANULADO, el recibo está PENDIENTE y el saldo del cliente es S/ 401.50
    When el cliente envía un pago del mismo recibo con una Idempotency-Key nueva
    Then responde HTTP 201 con un número de operación distinto de "0000000123"
    And el recibo queda PAGADO y el saldo en S/ 100.00
```

### Antes y después

| Antes | Después | Fuente |
|---|---|---|
| "El supervisor busca el pago y lo anula." | Solo Supervisor, solo pagos `CONFIRMADO`, búsqueda por número de operación | RF-20, [SUPUESTO] D-12, S-35 |
| "Se debe registrar el motivo de la anulación." | Motivo de 10 a 200 caracteres, más responsable, fecha y resultado | RF-21, RF-22 |
| "Solo se pueden anular pagos recientes." | El mismo día antes de las 22:00:00; los hechos desde las 22:00, hasta esa hora del día siguiente | RF-20, [SUPUESTO] D-07, S-28, S-40 |
| "Al anular, el dinero vuelve al cliente y el recibo regresa a Pendiente." | Solo si la entidad acepta en 5 segundos. Se devuelven recibo y comisión, y se libera el límite del día de inicio | D-02, D-03, D-05, RF-21, [SUPUESTO] D-09 |
| El CN2 (la entidad no acepta) no tenía criterio | HTTP 422 o 503; el pago sigue `CONFIRMADO` y no hay devolución | [SUPUESTO] D-09, S-37 |
| No decía nada de otros recibos del código | Primero se anula el más nuevo | [SUPUESTO] D-10, S-39 |

### Ficha de auditoría de la historia original

| I | N | V | E | S | T |
|---|---|---|---|---|---|
| 3 | 4 | 5 | 2 | 3 | 1 |

- **Estimable (2):** faltaban el trato con la entidad y la forma de buscar el pago.
- **Testable (1):** "recientes" no se mide, y ante un rechazo de la entidad había dos resultados opuestos (CN2 y CA4).

| ID Hallazgo | Categoría | Criterio original | Riesgo en producción | Regla omitida |
|---|---|---|---|---|
| HU06-EC-01 | Ambigüedad / regla inexacta | CA3 | Anulación fuera de horario | RF-20 |
| HU06-OM-01 | Flujo omitido | CN2, CA4 | Se devuelve dinero que la entidad no devolvió | D-09 |
| HU06-OM-02 | Flujo omitido | CA3 | El cliente no recupera un pago hecho tras las 22:00 | D-07, S-28 |
| HU06-ALT-05 | Flujo omitido | CA4 | Vuelve a deber un recibo antiguo con el nuevo ya pagado | D-10 |
| HU06-EC-04 | Concurrencia e idempotencia | CA4 | Se devuelven S/ 603.00 en lugar de S/ 301.50 | RF-20, D-03 |
| HU06-EC-09 | Concurrencia e idempotencia | CA1 | Doble devolución por un reintento | RF-20 |
| HU06-EC-10 | Fronteras y seguridad | CA1 | El cliente anula su propio pago | RF-20, RNF-04 |
| HU06-OM-05 | Fronteras y seguridad | CN1, CA2 | No se sabe quién devolvió el dinero | RF-22 |
| HU06-EC-02 | Fronteras y seguridad | CA2 | Anulación sin sustento | RF-21 |

**Preguntas críticas**

1. **Product Owner:** ¿el plazo para anular se cuenta desde la confirmación, para cubrir los pagos que cruzan las 22:00? Propuesta [SUPUESTO]: sí (S-28).
2. **Tech Lead:** ¿cómo se evita que dos pedidos a la vez lleguen a la entidad? Propuesta [SUPUESTO]: bloquear el pago antes de llamarla y liberar el bloqueo al terminar (D-09, S-39).

---

# 4. Supuestos por validar

## 4.1 Decisiones del Product Owner pendientes de validar con el negocio

| ID | Historias | Responde a | Uso en este documento |
|---|---|---|---|
| D-06 | HU-02, HU-03 | P-05 | Recibo mayor a S/ 1,500.00: "Págalo en la entidad", sin bloquear a los demás |
| D-07 | HU-06 | P-08 | Pago hecho desde las 22:00: se anula hasta las 22:00 del día siguiente |
| D-08 | HU-04 | P-02 | Confirmación tardía: sigue `REVERTIDO`, aviso a la entidad y revisión |
| D-09 | HU-06 | P-03 | Sin aceptación de la entidad en 5 segundos no se anula |
| D-10 | HU-06 | Tema nuevo | Primero se anula el recibo más nuevo |
| D-11 | HU-01 | P-14 | Misma respuesta con correos que existen y que no existen |
| D-12 | HU-05, HU-06 | P-18, P-22 | Cliente: entidad y fechas. Supervisor: número de operación |
| D-13 | HU-02 | P-16 | 3.0 s en el percentil 95; HTTP 503 tras 5 segundos |

## 4.2 Propuestas de QA para lo que ninguna fuente define

| ID | Historias | Responde a | Propuesta `[SUPUESTO]` | Por qué es la opción más segura |
|---|---|---|---|---|
| S-01 | HU-04 | P-01 | A los 10:00 minutos sin respuesta, el pago queda `REVERTIDO`. El plazo empieza al quedar `PENDIENTE_CONFIRMACION` | El cliente no pierde dinero y es coherente con D-08 |
| S-02 | HU-03, HU-04 | P-04 | Error técnico, corte o datos que no coinciden: `PENDIENTE_CONFIRMACION` y registro | La entidad pudo haber registrado el pago |
| S-03 | HU-02, HU-03 | P-05 | Un recibo menor a S/ 1.00 se trata como en D-06 | Evita que un recibo no pagable bloquee a los demás |
| S-04 | HU-02, HU-03 | P-06 | Si el más antiguo está en proceso, no se paga el siguiente y se muestra un aviso | Respeta el orden de RF-08 si el primero se revierte |
| S-05 | HU-03, HU-04 | P-07 | Saldo y límite se reservan al iniciar y se liberan con `RECHAZADO` o `REVERTIDO`, en el día de inicio | Impide superar el límite o el saldo con pagos a la vez |
| S-06 | HU-03 | P-09 | El código llega al correo registrado. En QA se lee en un buzón simulado | Usa un dato ya verificado y no pide información nueva |
| S-07 | HU-03 | P-10 | Código vencido o abandono: `RECHAZADO` y recibo `PENDIENTE`. Un código con formato inválido no gasta intentos | El recibo no queda bloqueado |
| S-08 | HU-03 | P-11 | Sin reenvío. 3 intentos por pago y máximo 3 pagos al día rechazados por códigos incorrectos | Impide adivinar el código repitiendo pagos |
| S-09 | HU-02, HU-03 | P-12 | Se puede consultar y pagar cualquier código | INC-02 y RF-15 suponen dos usuarios con el mismo recibo. El riesgo se reduce con S-18 y el nombre enmascarado |
| S-10 | HU-03, HU-04 | P-13 | La entidad valida monto y estado al recibir el pago. Si cambió, no se cobra | Evita cobrar un monto viejo o un recibo ya pagado |
| S-11 | HU-01 | P-14 | Fallos 1 al 5: HTTP 401. Desde el 6: HTTP 423, exista o no el correo. El bloqueo no se alarga y al terminar la cuenta de fallos vuelve a 0 | Cumple RF-02 y D-11 sin perder el HTTP 423 |
| S-12 | HU-01 | P-15 | Solo queda esperar 15 minutos | No abre otra vía de ataque para desbloquear |
| S-13 | HU-01, HU-03, HU-06 | P-17 | El Supervisor usa el mismo ingreso, tiene un solo rol y no puede pagar | Evita que anule sus propios pagos |
| S-14 | HU-05 | P-19 | La constancia lleva solo los datos de RF-19 y el estado | Expone menos datos personales |
| S-15 | HU-05 | P-20 | La constancia de un pago anulado se descarga con la marca "ANULADO" | Nadie la presenta como válida y queda sustento |
| S-16 | HU-04, HU-06 | P-21 | Aviso por correo al confirmar, revertir o anular | El cliente sabe si vuelve a deber un recibo |
| S-17 | HU-05 | P-23 | Constancia en PDF | Es difícil de alterar por error y fácil de imprimir |
| S-18 | HU-02 | P-24 | El minuto son los últimos 60 segundos. Máximo 20 códigos distintos al día por usuario | Reduce la búsqueda masiva de 28,800 a 20 códigos al día |
| S-19 | HU-03 | P-25 | Misma clave con otro recibo: HTTP 422. Misma clave con los mismos datos: mismo código HTTP y estado actual. La clave vale por usuario y no caduca | El cliente no cree que pagó un recibo que no pagó |
| S-20 | HU-02, HU-03, HU-06 | P-26 | "Más antiguo" es por vencimiento. Si empatan, se paga cualquiera | Un empate no impide pagar |
| S-21 | HU-03 | P-27 | Se muestra el saldo antes de pagar y el saldo final. La recarga está fuera de alcance | El cliente decide con información completa |
| S-22 | HU-01, HU-04 | P-28 | Solo clics y envíos cuentan como actividad. Cerrar la pestaña no cierra la sesión, que vence a los 15 minutos | Un equipo abandonado no queda abierto |
| S-23 | HU-05 | P-29 | La constancia muestra la hora de inicio y la de confirmación | Evita dudas cuando caen en días distintos |
| S-24 | HU-05 | P-30 | El historial muestra los 6 estados, sin límite de antigüedad, por fecha de inicio | No oculta información en un reclamo |
| S-25 | HU-02 | P-31 | Código sin deuda: HTTP 200, lista vacía y sin nombre | No expone un nombre que no hace falta |
| S-26 | HU-02 | P-32 | Primer nombre e inicial del primer apellido. En empresas, primera palabra e inicial de la segunda | Es la forma más corta que cumple el ejemplo de RF-05 |
| S-27 | HU-06 | P-33 | Vale la hora del pedido de anulación | La entidad y PagaRuna quedan con el mismo estado |
| S-28 | HU-06 | Nueva (N-02) | El plazo vence a las primeras 22:00:00 posteriores a la confirmación | Todo pago confirmado tiene una ventana para anularse |
| S-29 | HU-01 | P-34 | La recuperación de contraseña queda fuera de esta entrega | No agrega una función sin reglas de seguridad |
| S-30 | HU-01 | P-35 | Varias sesiones a la vez. El bloqueo no cierra las abiertas | Un tercero no puede cortar un pago en curso |
| S-31 | HU-01, HU-02 | P-36 | Se registran los ingresos fallidos y el código de cliente va enmascarado. Solo lo ve personal autorizado y no se borra en esta versión | Da trazabilidad sin exponer datos |
| S-32 | HU-01, HU-02, HU-06 | P-37 | Se quitan los espacios al inicio y al final del correo, el código y el motivo. El correo no distingue mayúsculas | Evita rechazos por error y motivos en blanco |
| S-33 | Todas | P-38 | Textos de los mensajes, salvo los de D-06 y D-13 | Son comprobables y no revelan datos |
| S-34 | HU-01, HU-02, HU-03, HU-04, HU-06 | P-39 | A los 15:00 minutos la cuenta se desbloquea y la sesión vence. A los 90 segundos el código vale. A los 5.0 segundos la respuesta de la entidad vale | Cada límite tiene un único resultado esperado |
| S-35 | HU-04, HU-06 | Nueva (N-01) | Todo pago recibe su número de operación al crearse. La constancia sigue siendo solo para pagos confirmados o anulados | El Supervisor encuentra los pagos que debe revisar |
| S-36 | HU-01, HU-03, HU-05, HU-06 | Nueva | Rutas que faltan en el contrato: cerrar sesión `DELETE /api/v1/sesiones/actual`; verificar código `POST /api/v1/pagos/{id}/verificacion`; constancia `GET /api/v1/pagos/{id}/constancia`; búsqueda del Supervisor `GET /api/v1/pagos?numeroOperacion=` | Siguen la forma de las rutas ya definidas |
| S-37 | HU-03, HU-05, HU-06 | Nueva | Códigos HTTP no asignados en el contrato. 400: motivo fuera de rango, fechas o entidad inválidas. 422: monto distinto, rechazo de la entidad, pago que no se puede anular, constancia no disponible. 409: recibo ya pagado en la entidad. 503: la entidad no responde la anulación | Usan el significado que el contrato ya da a cada código |
| S-38 | HU-03 | Nueva | Orden en que se revisan las reglas del pago | Un pago con varios errores da siempre la misma respuesta |
| S-39 | HU-06 | Nueva (N-04, N-05) | No se anula si el recibo más nuevo está en proceso. Si la entidad acepta tarde, el pago sigue `CONFIRMADO` y pasa a revisión | No se devuelve dinero con información incompleta |
| S-40 | HU-06 | Nueva | En D-07, "hasta las 22:00" significa antes de las 22:00:00 | Es el mismo corte de RF-20 |

## 4.3 Lo más importante por confirmar

1. **S-01:** qué pasa a los 10 minutos sin respuesta. Decide quién asume la pérdida.
2. **S-06 y S-08:** canal del código de verificación y topes. Sin canal no se puede construir ni probar ningún pago mayor a S/ 500.00.
3. **S-09 y S-18:** consultar cualquier código y el tope de 20 códigos al día. El número 20 es una propuesta tomada de RF-06.
4. **S-28:** plazo de anulación desde la confirmación. Sin esta regla, los pagos que cruzan las 22:00 quedan sin corrección.
5. **S-36:** rutas nuevas. Desarrollo las necesita antes de construir.

---

# 5. Respuesta a las 39 preguntas de la auditoría

Las preguntas completas están en `2_Auditoria/auditoria_HU.md`. Las decisiones D-06 a D-13 son del Product Owner, pero siguen como [SUPUESTO] hasta validarlas con el negocio.

| ID | Pregunta | Respuesta usada | De dónde salió |
|---|---|---|---|
| P-01 | ¿Qué pasa si la entidad no responde en 10 minutos y desde cuándo se cuentan? | El pago queda `REVERTIDO`. Se cuentan desde que quedó `PENDIENTE_CONFIRMACION` | [SUPUESTO] S-01 |
| P-02 | ¿Qué pasa si la entidad confirma un pago ya revertido? | Sigue `REVERTIDO`, se avisa a la entidad y pasa a revisión de un Supervisor. No se vuelve a cobrar. **Parcial:** falta definir quién asume el costo si la entidad no lo cancela | Decisión del Product Owner D-08 |
| P-03 | ¿Qué pasa si la entidad rechaza la anulación o no responde, y cuánto se espera? | El pago sigue `CONFIRMADO`, el recibo `PAGADO` y no se devuelve dinero. Se espera 5 segundos; el silencio cuenta como rechazo | Decisión del Product Owner D-09 |
| P-04 | ¿Cómo queda el pago si hay error técnico, corte o datos que no coinciden? | `PENDIENTE_CONFIRMACION`, y el caso se registra | [SUPUESTO] S-02 |
| P-05 | Si el recibo más antiguo está fuera del rango pagable, ¿se puede pagar el siguiente? | Sí. El recibo fuera de rango muestra "Págalo en la entidad" | Mayor a S/ 1,500.00: decisión del Product Owner D-06. Menor a S/ 1.00: [SUPUESTO] S-03 |
| P-06 | Si el más antiguo está en proceso, ¿se puede pagar el siguiente? ¿Se muestra? | No, hasta que se resuelva. Se muestra un aviso con su periodo | [SUPUESTO] S-04 |
| P-07 | ¿Un pago en proceso o sin confirmar ocupa el límite diario? ¿Se libera? | Sí, lo ocupa desde que se inicia. Se libera si termina `RECHAZADO` o `REVERTIDO`, en el día de inicio | [SUPUESTO] S-05 |
| P-08 | ¿Qué pasa con un pago hecho desde las 22:00 o que cruza la medianoche? | Se anula antes de las 22:00:00 del día siguiente. El plazo vence a las primeras 22:00:00 posteriores a la confirmación | Decisión del Product Owner D-07. Corte exacto y conteo desde la confirmación: [SUPUESTO] S-28, S-40 |
| P-09 | ¿Por dónde llega el código de verificación y cómo se obtiene en QA? | Por el correo registrado. En QA, en un buzón simulado | [SUPUESTO] S-06 |
| P-10 | ¿Qué pasa si el código vence o el cliente abandona? | El pago queda `RECHAZADO` y el recibo vuelve a `PENDIENTE` | [SUPUESTO] S-07 |
| P-11 | ¿Se puede pedir otro código? ¿Los intentos son por pago o por código? ¿Se puede empezar otro pago? | No se reenvía. Son 3 intentos por pago. Se puede iniciar otro pago de inmediato, hasta 3 pagos al día rechazados por códigos incorrectos | [SUPUESTO] S-08 |
| P-12 | ¿Se puede consultar y pagar cualquier código de cliente? | Sí, aunque no sea el titular, con nombre enmascarado y límites de consulta | [SUPUESTO] S-09 |
| P-13 | ¿Se consulta otra vez la deuda al confirmar? ¿Qué pasa si el monto cambió? | No hay otra consulta: la entidad valida monto y estado al recibir el pago. Si el monto cambió, se rechaza, no se cobra y el cliente consulta de nuevo | [SUPUESTO] S-10 |
| P-14 | ¿Qué se responde con la cuenta bloqueada sin revelar si el correo existe? | Lo mismo para correos registrados y no registrados: HTTP 401 en los fallos 1 al 5 y HTTP 423 desde el 6 | Decisión del Product Owner D-11. Códigos en cada intento: [SUPUESTO] S-11 |
| P-15 | Si un tercero bloquea la cuenta, ¿hay otra forma de desbloquearla? | No. Solo queda esperar 15 minutos | [SUPUESTO] S-12 |
| P-16 | ¿En cuántos segundos se muestra la deuda y qué pasa si la entidad no responde? | 3.0 segundos o menos en el percentil 95. Sin respuesta en 5 segundos: HTTP 503 y "Servicio no disponible" | Decisión del Product Owner D-13 |
| P-17 | ¿El Supervisor ingresa igual que el cliente? ¿Puede pagar y anular sus pagos? | Misma pantalla y reglas. Tiene un solo rol y no puede pagar, por lo que no tiene pagos propios que anular | [SUPUESTO] S-13 |
| P-18 | ¿Por qué datos busca el Supervisor y qué pagos ve? | Por número de operación, de cualquier cliente | Decisión del Product Owner D-12 |
| P-19 | ¿Las entidades aceptan la constancia con los datos de RF-19? | Se usan los datos de RF-19 y el estado, sin código de cliente ni titular. **Parcial:** falta que las entidades confirmen que la aceptan | [SUPUESTO] S-14, a partir del requerimiento RF-19 |
| P-20 | ¿Qué pasa con la constancia de un pago anulado? | Se descarga con la marca "ANULADO" y la fecha y hora de la anulación | [SUPUESTO] S-15 |
| P-21 | ¿Se avisa al cliente cuando su pago se confirma, se revierte o se anula? | Sí, por correo | [SUPUESTO] S-16 |
| P-22 | ¿Por qué datos busca el cliente sus pagos? | Por entidad y por fechas, solo los suyos | Decisión del Product Owner D-12 |
| P-23 | ¿En qué formato se descarga la constancia? | PDF | [SUPUESTO] S-17 |
| P-24 | ¿Hay un límite diario de códigos distintos? ¿Cómo se cuenta el minuto? | Máximo 20 códigos distintos al día por usuario. El minuto son los últimos 60 segundos | [SUPUESTO] S-18 |
| P-25 | ¿Qué pasa si la misma clave llega con otro recibo? ¿Cuánto tiempo se recuerda? | Se rechaza con HTTP 422. La clave no caduca | [SUPUESTO] S-19 |
| P-26 | ¿"Más antiguo" es por vencimiento o por periodo? ¿Y si empatan? | Por vencimiento. Si empatan, se puede pagar cualquiera | [SUPUESTO] S-20 |
| P-27 | ¿El cliente ve su saldo? ¿La recarga está fuera de alcance? | Ve el saldo actual y el saldo final antes de confirmar. La recarga está fuera de alcance | [SUPUESTO] S-21 |
| P-28 | ¿Qué cuenta como actividad? ¿Cerrar la pestaña cierra la sesión? | Solo los clics y envíos del cliente. Cerrar la pestaña no cierra la sesión, que vence a los 15 minutos | [SUPUESTO] S-22 |
| P-29 | ¿Qué hora muestra la constancia? ¿El historial usa hora de Lima? | La de inicio y la de confirmación. El historial también usa hora de Lima | [SUPUESTO] S-23 |
| P-30 | ¿El historial muestra los pagos rechazados, revertidos y anulados? ¿Desde cuándo? | Sí, muestra los 6 estados, sin límite de antigüedad | [SUPUESTO] S-24 |
| P-31 | ¿Qué se muestra si el código existe y no tiene deuda? | "Este código no tiene recibos pendientes.", sin el nombre | [SUPUESTO] S-25 |
| P-32 | ¿Cómo se enmascaran nombres compuestos, dos apellidos y empresas? | Primer nombre e inicial del primer apellido: "Rosa Ñ.". En empresas, primera palabra e inicial de la segunda: "Bodega P." | [SUPUESTO] S-26 |
| P-33 | Si la entidad acepta la anulación pasadas las 22:00, ¿vale la hora del pedido? | Sí, vale la hora del pedido | [SUPUESTO] S-27 |
| P-34 | ¿La recuperación de contraseña entra en el alcance? | No, queda fuera de esta entrega | [SUPUESTO] S-29 |
| P-35 | ¿Se permiten varias sesiones? ¿El bloqueo cierra las abiertas? | Sí se permiten. El bloqueo no cierra las abiertas | [SUPUESTO] S-30 |
| P-36 | ¿El registro incluye ingresos fallidos? ¿Quién lo ve, cuánto se guarda y se enmascara el código? | Incluye los ingresos fallidos, enmascara el código de cliente y no se borra en esta versión. **Parcial:** lo ve "personal autorizado", pero falta definir qué rol es | [SUPUESTO] S-31 |
| P-37 | ¿Se quitan los espacios? ¿El correo distingue mayúsculas? | Se quitan al inicio y al final del correo, el código y el motivo. El correo no distingue mayúsculas | [SUPUESTO] S-32 |
| P-38 | ¿Cuáles son los textos exactos de los mensajes? | Los de la tabla "Mensajes exactos" de cada historia | "Págalo en la entidad" y "Servicio no disponible": decisiones del Product Owner D-06 y D-13. Los demás: [SUPUESTO] S-33 |
| P-39 | ¿Qué pasa en el segundo exacto de cada límite? | A los 15:00 minutos la cuenta se desbloquea y la sesión vence. A los 90 segundos el código vale. A los 5.0 segundos la respuesta de la entidad vale | [SUPUESTO] S-34 |

**Origen:** 5 respuestas salen de decisiones del Product Owner, 4 combinan una decisión con un [SUPUESTO] y 30 son solo [SUPUESTO]. Ninguna sale solo de un requerimiento, porque la auditoría preguntó lo que los requerimientos no definían.

**Pendiente:** ninguna pregunta quedó sin respuesta, pero 3 tienen una parte abierta: P-02, P-19 y P-36.

# Lista de Requerimientos: PagaRuna

**Versión:** 1.1 | **Sistema:** canal web de pago de recibos

**Prioridades:** Crítica, Alta, Media.

## 1. Requerimientos funcionales

### Acceso

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-01 | El sistema debe permitir iniciar sesión con correo y contraseña, y cerrar sesión. | Crítica |
| RF-02 | Tras 5 intentos fallidos seguidos, la cuenta debe bloquearse por 15 minutos. El mensaje de error no debe revelar si el correo existe. | Alta |
| RF-03 | La sesión debe vencer tras 15 minutos de inactividad. | Alta |

### Consulta de deuda

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-04 | El cliente debe poder elegir una entidad e ingresar un código de cliente. El código debe tener la longitud definida por la entidad: 8 dígitos (Luz Andina, Aguas del Valle, Instituto Amaru) o 10 dígitos (RedNube). | Crítica |
| RF-05 | El sistema debe mostrar los recibos pendientes con número, periodo, vencimiento y monto, del más antiguo al más reciente. El nombre del titular debe mostrarse enmascarado (por ejemplo, "Rosa M."). | Alta |
| RF-06 | Cada usuario puede hacer como máximo 20 consultas de deuda por minuto. | Alta |

### Pago

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-07 | El cliente debe poder pagar un recibo por su monto total. No se admiten pagos parciales. | Crítica |
| RF-08 | Si hay varios recibos pendientes de un mismo código de cliente, se debe pagar primero el más antiguo. | Alta |
| RF-09 | El monto del recibo debe estar entre S/ 1.00 y S/ 1,500.00, ambos incluidos. | Crítica |
| RF-10 | Cada usuario puede pagar hasta S/ 3,000.00 por día calendario, en hora de Lima (UTC-5). | Crítica |
| RF-11 | Si el monto del recibo supera S/ 500.00, se debe pedir un código de verificación de 6 dígitos, válido por 90 segundos, de un solo uso y con 3 intentos como máximo. | Crítica |
| RF-12 | Por cada pago se cobra una comisión de S/ 1.50, que debe mostrarse antes de confirmar. | Alta |
| RF-13 | El saldo debe cubrir el recibo más la comisión. El saldo nunca puede ser negativo. | Crítica |
| RF-14 | Cada intento de pago debe llevar una clave única (`Idempotency-Key`, UUID v4). Repetir la misma clave no debe generar otro cobro. | Crítica |
| RF-15 | Un recibo solo puede pagarse una vez, aunque dos usuarios lo intenten al mismo tiempo. | Crítica |

### Estado del pago

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-16 | Si la entidad no responde en 5 segundos, el pago debe quedar `PENDIENTE_CONFIRMACION` y el recibo no debe poder pagarse otra vez. | Crítica |
| RF-17 | Un pago pendiente debe pasar a `CONFIRMADO` o `REVERTIDO` en un máximo de 10 minutos. Si se revierte, se devuelven el recibo y la comisión. | Crítica |

### Historial y constancia

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-18 | El cliente debe ver solo sus propios pagos, del más reciente al más antiguo, en páginas de 10. | Alta |
| RF-19 | Un pago confirmado debe generar una constancia con número de operación de 10 dígitos, entidad, número de recibo, monto, comisión, fecha y hora de Lima. | Alta |

### Anulación

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-20 | Solo un Supervisor puede anular un pago. El pago debe estar `CONFIRMADO` y ser del mismo día. La anulación debe hacerse antes de las 22:00, hora de Lima. | Crítica |
| RF-21 | La anulación exige un motivo de 10 a 200 caracteres y devuelve el recibo al estado `PENDIENTE`. | Alta |
| RF-22 | El sistema debe registrar quién hizo cada pago, anulación e intento rechazado, con fecha y resultado. | Alta |

## 2. Estados

| Objeto | Estados |
|---|---|
| Recibo | `PENDIENTE` → `EN_PROCESO` → `PAGADO`. Vuelve a `PENDIENTE` si el pago se rechaza, se revierte o se anula |
| Pago | `EN_PROCESO` → `CONFIRMADO`, `RECHAZADO` o `PENDIENTE_CONFIRMACION`; `PENDIENTE_CONFIRMACION` → `CONFIRMADO` o `REVERTIDO`; `CONFIRMADO` → `ANULADO` |

## 3. Contrato técnico previsto

| Operación | Ruta |
|---|---|
| Iniciar sesión | `POST /api/v1/sesiones` |
| Consultar deuda | `GET /api/v1/entidades/{codigo}/deudas?cliente={codigoCliente}` |
| Pagar un recibo | `POST /api/v1/pagos` |
| Ver un pago | `GET /api/v1/pagos/{id}` |
| Ver historial | `GET /api/v1/pagos` |
| Anular un pago | `POST /api/v1/pagos/{id}/anulacion` |

| HTTP | Cuándo se usa |
|---|---|
| 200 / 201 | Operación correcta / pago creado |
| 202 | Pago pendiente de confirmación |
| 400 | Formato inválido |
| 401 | Sin sesión, sesión vencida o credenciales incorrectas |
| 403 | Sin permiso o falta el código de verificación |
| 404 | No existe o pertenece a otro usuario |
| 409 | Recibo ya pagado o en proceso |
| 422 | Incumple una regla de negocio (límite, saldo, orden de pago) |
| 423 | Cuenta bloqueada |
| 429 | Demasiadas consultas |

## 4. Requerimientos no funcionales

| ID | Categoría | Requerimiento |
|---|---|---|
| RNF-01 | Rendimiento | El pago responde en ≤ 3.0 s en el percentil 95, cuando la entidad responde con normalidad |
| RNF-02 | Confiabilidad | ≥ 99.5 % de pagos exitosos en condiciones normales |
| RNF-03 | Integridad | 0 % de cobros dobles |
| RNF-04 | Seguridad | Los permisos se validan en el servidor, no solo en la pantalla |
| RNF-05 | Seguridad | Las contraseñas se guardan con hash, nunca en texto plano |
| RNF-06 | Privacidad | En QA solo se usan datos de prueba; los registros no guardan contraseñas ni códigos de verificación |
| RNF-07 | Usabilidad | La web funciona en computadora y celular, desde 360 px de ancho |
| RNF-08 | Compatibilidad | Funciona en versiones vigentes de Chrome y Edge |

## 5. Decisiones del Product Owner

| ID | Duda | Decisión |
|---|---|---|
| D-01 | ¿La comisión cuenta para el límite diario? | No. Solo cuenta el monto del recibo |
| D-02 | ¿Anular un pago libera el límite de ese día? | Sí |
| D-03 | ¿Al anular se devuelve la comisión? | Sí, junto con el monto del recibo |
| D-04 | ¿Qué ocurre al fallar 3 veces el código de verificación? | El pago queda `RECHAZADO` y el recibo vuelve a `PENDIENTE` |
| D-05 | ¿A qué día pertenece un pago que cruza la medianoche? | Al día en que se inició, en hora de Lima |

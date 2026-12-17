# PagaRuna: guía de conexión para QA

Web y API de las historias HU-01 a HU-06. Todos los datos son de prueba.

## 1. Cómo iniciar la web

1. Abre la carpeta `7_Web` y haz doble clic en `iniciar.bat`.
2. Espera el texto `PagaRuna lista en http://localhost:8080`. La ventana debe quedar abierta.
3. Para detenerla, cierra esa ventana.

Solo necesita Java (JDK 11 o superior). No usa internet ni base de datos externa.

| Qué | Dirección |
|---|---|
| Web | http://localhost:8080 |
| API | http://localhost:8080/api/v1 |
| Herramientas de QA (reloj, reinicio, buzón y entidades) | http://localhost:8080/qa.html |

- La web solo se puede abrir desde el mismo equipo.
- Los datos se guardan en `datos/estado.bin` y siguen ahí al reiniciar el servidor.
- Las rutas `/qa` solo existen si la variable `PAGARUNA_AMBIENTE` vale `QA`. `iniciar.bat` ya la define.
- Para usar otro puerto, define la variable `PAGARUNA_PUERTO` antes de iniciar.

## 2. Usuarios de prueba

La contraseña de todos es `Prueba-2026!`

| Correo | Rol | Saldo inicial |
|---|---|---|
| adanna.prueba@example.com | Cliente | S/ 5,000.00 |
| luis.prueba@example.com | Cliente | S/ 5,000.00 |
| sofia.prueba@example.com | Cliente | S/ 500.00 |
| diego.prueba@example.com | Cliente | S/ 121.49 |
| carga001@example.com a carga100@example.com | Cliente | S/ 5,000.00 |
| supervisor.prueba@example.com | Supervisor | No aplica |
| supervisor2.prueba@example.com | Supervisor | No aplica |

El correo `nadie@example.com` no existe. Ningún usuario tiene pagos al inicio.

## 3. Recibos de prueba

| Entidad | Código de cliente | Recibos | Para qué sirve |
|---|---|---|---|
| LUZ | 45678901 | LUZ-0001 (90.00), LUZ-0002 (80.00), LUZ-0003 (75.00) | Orden de pago |
| LUZ | 45678902 | LUZ-0004 (120.00) | Un solo recibo |
| LUZ | 45678903 | LUZ-0005 (1500.01), LUZ-0006 (80.00) | El más antiguo está fuera de rango |
| LUZ | 45678904 | LUZ-0007 (90.00), LUZ-0008 (80.00) | Mismo vencimiento |
| LUZ | 45678909 | Ninguno | Código sin deuda |
| LUZ | 99999999 | No existe | Código inexistente |
| AGU | 45678901 | AGU-0001 (65.50), AGU-0002 (70.25) | Dos recibos |
| AGU | 45678902 / 45678903 | AGU-0003 (200.00) / AGU-0004 (200.00) | Códigos distintos |
| EDU | 00123456 / 00123457 | EDU-0001 (480.00) / EDU-0002 (900.00) | Ceros a la izquierda |
| INT | 1234567890 / 0012345678 | INT-0001 (89.90) / INT-0002 (120.00) | Código de 10 dígitos |
| LUZ | 60000001 a 60000100 | LUZ-6001 a LUZ-6100 (120.00 cada uno) | Pruebas de carga |

Códigos de LUZ con un solo recibo. El código `10000001` tiene el recibo `LUZ-1001`, y así en orden:

| Código | Monto | Código | Monto | Código | Monto |
|---|---|---|---|---|---|
| 10000001 | -5.00 | 10000009 | 499.99 | 10000017 | 1500.01 |
| 10000002 | 0.00 | 10000010 | 500.00 | 10000018 | 100.00 |
| 10000003 | 0.99 | 10000011 | 500.01 | 10000019 | 100.00 |
| 10000004 | 1.00 | 10000012 | 900.00 | 10000020 | 200.00 |
| 10000005 | 1.01 | 10000013 | 1000.00 | 10000021 | 200.00 |
| 10000006 | 120.00 | 10000014 | 1000.01 | 10000022 | 900.00 |
| 10000007 | 200.00 | 10000015 | 1499.99 | 10000023 | 900.00 |
| 10000008 | 300.00 | 10000016 | 1500.00 | 10000024 | 900.00 |

Si falta un dato para una prueba, se puede crear con `PUT /qa/recibos` (sección 8).

## 4. Rutas de la API

Se envía y se recibe JSON. Salvo el ingreso, todas piden la cabecera `Authorization: Bearer {token}`.

| Operación | Ruta | Datos |
|---|---|---|
| Iniciar sesión | `POST /api/v1/sesiones` | `{"correo": "...", "contrasena": "..."}`. Devuelve `token`, `rol` y `nombre` |
| Cerrar sesión | `DELETE /api/v1/sesiones/actual` | |
| Ver saldo y límite de hoy | `GET /api/v1/cuenta` | |
| Ver entidades | `GET /api/v1/entidades` | |
| Consultar deuda | `GET /api/v1/entidades/{LUZ, AGU, EDU o INT}/deudas?cliente={codigo}` | Solo Cliente |
| Pagar | `POST /api/v1/pagos` | Cabecera `Idempotency-Key` (UUID v4) y `{"entidad": "LUZ", "numeroRecibo": "LUZ-0001", "monto": 90.00}` |
| Verificar código | `POST /api/v1/pagos/{id}/verificacion` | `{"codigo": "004512"}`, siempre como texto |
| Ver un pago | `GET /api/v1/pagos/{id}` | |
| Ver historial | `GET /api/v1/pagos?pagina=1&entidad=LUZ&desde=2026-03-30&hasta=2026-03-31` | Todos los filtros son opcionales |
| Descargar constancia | `GET /api/v1/pagos/{id}/constancia` | Devuelve un PDF |
| Buscar por número de operación | `GET /api/v1/pagos?numeroOperacion=0000000001` | Solo Supervisor |
| Anular | `POST /api/v1/pagos/{id}/anulacion` | `{"motivo": "..."}`. Solo Supervisor |
| Ver pagos por revisar | `GET /api/v1/revisiones` | Solo Supervisor |

- Los errores llegan como `{"mensaje": "..."}`. Las respuestas de un pago traen `mensaje` y `pago`, con su `id`, `numeroOperacion` y `estado`.
- Cuando el pago pide código, la respuesta 403 ya trae el `id` que se usa en la verificación.
- La cabecera `X-Actualizacion-Automatica: true` marca una actualización automática de la página: no cuenta como actividad de la sesión.

## 5. Cómo reiniciar los datos

Desde `qa.html`, con el botón **Reiniciar todo**, o por la API:

| Ruta | Qué hace |
|---|---|
| `POST /qa/reiniciar` | Vuelve a los datos iniciales. Borra pagos, contadores, registros y correos, cierra las sesiones, normaliza las entidades y regresa a la hora real |
| `POST /qa/reiniciar-contadores` | Pone en cero solo los intentos de ingreso, las consultas y las llamadas a las entidades |

- Todas las rutas `/qa` que envían datos piden la cabecera `Content-Type: application/json`.
- El reinicio puede fijar la hora a la vez: `{"fechaHora": "2026-03-31T15:00:00", "congelado": true}`.
- El límite diario de pago se calcula con los pagos del día. Vuelve a cero con el reinicio completo o al cambiar de día.

Ejemplo en PowerShell:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:8080/qa/reiniciar -ContentType application/json -Body '{}'
```

## 6. Cómo ajustar el reloj

Desde `qa.html` o con `POST /qa/reloj`. `GET /qa/reloj` devuelve la hora actual. Todo va en hora de Lima.

| Acción | Cuerpo |
|---|---|
| Adelantar | `{"avanzar": {"dias": 1, "horas": 2, "minutos": 10, "segundos": 30}}` (se puede enviar solo una unidad) |
| Fijar una hora exacta | `{"fechaHora": "2026-03-31T21:59:58"}` |
| Congelar o dejar correr | `{"congelado": true}` o `{"congelado": false}` |
| Volver a la hora real | `{"restablecer": true}` |

- **Para probar un límite exacto (15:00 minutos, 90 segundos, 10:00 minutos o 22:00:00), congela el reloj primero.** Si corre, los milisegundos entre una petición y otra pasan el límite.
- Adelantar 15 minutos o más también vence las sesiones abiertas. Es la regla de HU-01: hay que ingresar otra vez.
- Al adelantar, se aplica en orden todo lo que debía ocurrir: códigos vencidos, plazos de 10 minutos y respuestas tardías.
- Antes de retroceder la hora, conviene reiniciar los datos.

## 7. Cómo simular demoras y fallas de las entidades

Desde `qa.html` o con `PUT /qa/entidades/{LUZ, AGU, EDU o INT}`. Se puede enviar una operación o varias:

```json
{
  "consulta":  {"respuesta": "NORMAL",   "demoraSegundos": 4.9},
  "pago":      {"respuesta": "CONFIRMA", "demoraSegundos": 5.1},
  "anulacion": {"respuesta": "ACEPTA",   "demoraSegundos": 1}
}
```

| Operación | Demora inicial | Respuestas posibles (la primera es la inicial) |
|---|---|---|
| consulta | 0.2 s | `NORMAL`, `ERROR_500`, `SIN_RESPUESTA` |
| pago | 1 s | `CONFIRMA`, `RECHAZA`, `YA_PAGADO`, `MONTO_CAMBIO`, `ERROR_500`, `CONEXION_CORTADA`, `CONFIRMA_MONTO_DISTINTO`, `CONFIRMA_OTRO_RECIBO`, `SIN_RESPUESTA` |
| anulacion | 1 s | `ACEPTA`, `NO_ACEPTA`, `ERROR_500`, `SIN_RESPUESTA` |

**Demoras.** Hasta 5 segundos se miden en tiempo real. Con más de 5 segundos, la respuesta llega tarde y según el reloj de QA: si está congelado, hay que adelantarlo.

**Responder un pago pendiente en un momento exacto.** Con la entidad en `SIN_RESPUESTA`, paga, ajusta el reloj y envía la respuesta:

`POST /qa/entidades/{codigo}/respuestas` con `{"numeroOperacion": "0000000001", "respuesta": "CONFIRMA"}`. También acepta `NO_RECIBIDO`. Sirve igual para una confirmación tardía de un pago ya revertido.

Después de `SIN_RESPUESTA`, un error o un corte, la entidad no vuelve a contestar sola: si QA no envía la respuesta, el pago se revierte a los 10:00 minutos.

## 8. Otras herramientas de QA

| Ruta | Para qué sirve |
|---|---|
| `GET /qa/estado` | Saldos, límite usado por día, intentos fallidos, reloj y llamadas a cada entidad |
| `GET /qa/correos?para={correo}` | Buzón simulado: códigos de verificación (campo `codigo`) y avisos |
| `GET /qa/registros?operacion={tipo}` | Registro de `INGRESO`, `CONSULTA`, `PAGO`, `VERIFICACION`, `ANULACION` y `REVISION` |
| `GET /qa/avisos-entidad` y `GET /qa/revisiones` | Avisos enviados a las entidades y casos para revisión |
| `POST /qa/codigo-verificacion` | `{"codigo": "004512"}` fija el código de los próximos pagos. Con `null` vuelve al azar |
| `PUT /qa/usuarios/{correo}` | `{"saldo": 121.50}` cambia el saldo de un cliente |
| `GET /qa/recibos?entidad=LUZ&cliente=45678901` | Estado de los recibos en PagaRuna y en la entidad. También filtra por `numero` |
| `PUT /qa/recibos` | Crea o cambia un recibo |

Para crear un recibo:

```json
{"entidad": "LUZ", "cliente": "45678950", "numero": "LUZ-9001", "periodo": "2026-05", "vencimiento": "2026-06-15", "monto": 2500.00, "titularNombre": "Rosa", "titularApellido": "Muestra"}
```

En un recibo que ya existe solo se cambian `monto` y `pagadoEnEntidad`. Con `"soloEntidad": true`, el monto cambia en la entidad y PagaRuna no se entera hasta la siguiente consulta. Sirve para probar una deuda que cambió.

## 9. Decisiones de Desarrollo por validar

Las historias no definen estos puntos. Se construyeron así:

| N.º | Decisión |
|---|---|
| 1 | [SUPUESTO] El Supervisor no consulta deudas ni descarga constancias: recibe HTTP 403. El Cliente recibe HTTP 403 si busca por número de operación |
| 2 | [SUPUESTO] El mismo código en dos entidades cuenta como dos códigos en el tope de 20 por día |
| 3 | [SUPUESTO] Una consulta rechazada con HTTP 429 no suma al límite. Las que responden 404 o 503 sí suman |
| 4 | [SUPUESTO] La misma `Idempotency-Key` con otro monto responde HTTP 422, igual que con otro recibo |
| 5 | [SUPUESTO] Si la entidad rechaza porque el monto cambió, el mensaje es "El monto del recibo cambió. Consulta la deuda otra vez." |
| 6 | [SUPUESTO] El cliente ve en un pago anulado: "Tu pago fue anulado. Te devolvimos S/ {total}." |
| 7 | [SUPUESTO] Un recibo que la entidad ya dio por pagado no bloquea el pago de los más nuevos |
| 8 | [SUPUESTO] Mientras se anula un pago, no se puede pagar un recibo más nuevo del mismo código |
| 9 | [SUPUESTO] El Supervisor ve los casos de revisión en la pantalla "Por revisar" y en `GET /api/v1/revisiones` |
| 10 | [SUPUESTO] La espera de 5 segundos tiene un margen técnico de 0.06 s, para que una respuesta a los 5.0 s exactos se acepte |

## 10. Archivos

| Carpeta o archivo | Contenido |
|---|---|
| `iniciar.bat` | Prepara e inicia la web |
| `api/` | Código del servidor. Las reglas de negocio están en `Negocio.java` |
| `web/` | Pantallas |
| `build/` y `datos/` | Se crean solas al iniciar |

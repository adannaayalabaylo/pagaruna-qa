# Casos de Prueba: PagaRuna

**Sistema:** canal web de pago de recibos | **Equipo:** QA | **Fase:** 2, diseño de casos | **Casos:** 25 (TC-01 a TC-25)

**Estado de todos los casos:** No ejecutado. Los resultados de este documento son los esperados; todavía no hay resultados obtenidos.

**Contenido:** 1. Cómo leer los casos · 2. Criterios en Gherkin · 3. Técnicas aplicadas · 4. Matriz de casos · 5. Detalle de casos · 6. Cobertura · 7. Contradicciones y vacíos

---

# 1. Cómo leer los casos

- **HU-03 CA15** = criterio de aceptación 15 de la historia HU-03 en `3_HU_Refinadas/historias_refinadas.md`. No es la numeración de la historia original que usa `2_Auditoria/auditoria_HU.md`.
- **F1, F2...** = filas de datos del caso. Un caso pasa solo si pasan todas sus filas.
- Los datos se restauran antes de cada fila, salvo que la fila diga otra cosa. Así cada caso se puede ejecutar solo.
- Los mensajes van entre comillas y son los textos exactos de las historias.
- Todas las horas son de Lima (UTC-5). El total de un pago es el monto más S/ 1.50.
- **R-XX** = riesgo de `5_Riesgos/estrategia_riesgos.md`. La prioridad P1 a P4 sale de ese documento.
- **EP** = partición de equivalencia. **BVA** = análisis de valores límite.
- **Nivel** = lugar de la pirámide de pruebas donde se ejecuta el caso: Unitaria, API o Interfaz. Ver la sección 3.4.
- **DS-XX** = dato difícil de `datos_sinteticos.json`. Los que dicen "adicional" se prueban después de las filas del caso, y el caso pasa solo si también pasan.

## 1.1 Supuestos

Los casos dependen de reglas que el negocio todavía no validó. Cada caso lista las suyas:

- **[SUPUESTO] D-06 a D-13:** decisiones del Product Owner por validar.
- **[SUPUESTO] S-XX:** propuestas de QA de la sección 4 de las historias refinadas. S-33 cubre los textos de los mensajes.
- **[SUPUESTO] CP-XX:** lo que QA necesita del ambiente de pruebas y ninguna fuente define:

| ID | Supuesto | Si no se cumple |
|---|---|---|
| CP-01 | El reloj del ambiente de QA es ajustable (confirmado). [SUPUESTO] Los contadores se pueden reiniciar | Las esperas se hacen en tiempo real y las filas con fecha fija quedan BLOCKED |
| CP-02 | [SUPUESTO] La contraseña de todas las cuentas de prueba es `Correcta-01` | Se usa la que entregue Desarrollo |
| CP-03 | [SUPUESTO] Se pueden crear los datos de prueba nuevos de la sección 1.2 y restaurarlos antes de cada fila | El caso queda BLOCKED hasta tener sus datos |
| CP-04 | [SUPUESTO] El siguiente número de operación se puede fijar en `0000000123` | Se compara con el número de 10 dígitos que asigne el sistema |
| CP-05 | [SUPUESTO] En el motivo, cada letra con tilde, eñe o emoji cuenta como 1 carácter | Se corrige el resultado esperado de DS-10, DS-11 y DS-15 |
| CP-06 | [SUPUESTO] Un monto enviado con más de 2 decimales tiene formato inválido y no se redondea. Un monto negativo tiene formato válido y se rechaza por la regla siguiente | Se corrige el resultado esperado de DS-27 a DS-30 |

## 1.2 Datos de prueba

| Dato | Valor | Origen |
|---|---|---|
| Cliente 1 | `adanna.prueba@example.com` | Historias |
| Cliente 2 | `luis.prueba@example.com` | Historias |
| Supervisor 1 | `supervisor.prueba@example.com` | Historias |
| Supervisor 2 | `supervisor2.prueba@example.com` | Nuevo, [SUPUESTO] CP-03 |
| Correo que no existe | `nadie@example.com` | Historias |
| LUZ 45678901 | LUZ-0001 (2026-03, S/ 90.00), LUZ-0002 (2026-04, S/ 80.00), LUZ-0003 (2026-05, S/ 75.00) | Historias |
| LUZ 45678902 a 45678906 | LUZ-0004 (S/ 120.00), LUZ-0005 (S/ 900.00), LUZ-0006 (S/ 480.00), LUZ-0007 (S/ 200.00), LUZ-0008 (S/ 300.00), en ese orden | Montos de las historias; números y códigos nuevos, [SUPUESTO] CP-03 |
| LUZ 45678906 | LUZ-0009 (2026-04, S/ 80.00), solo en TC-23 | Nuevo, [SUPUESTO] CP-03 |
| AGU 45678901 | AGU-0001 (S/ 45.00) | Recibo de las historias; monto nuevo, [SUPUESTO] CP-03 |
| AGU 45678902 | AGU-0002 (S/ 200.00) | Nuevo, [SUPUESTO] CP-03 |
| EDU 00123456 | EDU-0001 (S/ 60.00) | Código de las historias; recibo nuevo, [SUPUESTO] CP-03 |
| EDU 00123457 | EDU-0002 (S/ 600.00), solo en el Charter 1 | Nuevo, [SUPUESTO] CP-03 |
| LUZ 45678910 y 45678911 | Titulares Luis O'Demo y Bodega Prueba, solo en el Charter 2 | Nombres de las historias; códigos nuevos, [SUPUESTO] CP-03 |

Todos los datos son de prueba.

---

# 2. Criterios en Gherkin

Los 81 criterios y sus escenarios completos están en las historias refinadas. Aquí va el escenario más importante de cada historia, con el caso que lo prueba.

```gherkin
Feature: Reglas principales de PagaRuna

  # HU-01 CA3, CA4 | TC-02 | [SUPUESTO] D-11, S-11, S-33
  Scenario Outline: Bloqueo por intentos fallidos
    Given el correo "<correo>" tiene <fallos> intentos fallidos seguidos
    When envía un ingreso con la contraseña "Incorrecta-01"
    Then responde HTTP <http>

    Examples:
      | correo                 | fallos | http |
      | adanna.prueba@example.com | 4      | 401  |
      | adanna.prueba@example.com | 5      | 423  |
      | nadie@example.com      | 4      | 401  |
      | nadie@example.com      | 5      | 423  |

  # HU-02 CA8 | TC-06 | [SUPUESTO] S-18
  Scenario Outline: Límite de consultas por minuto
    Given Adanna hizo <previas> consultas válidas en los últimos 60 segundos, entre 2 sesiones
    When consulta otra vez el código "45678901" de LUZ
    Then responde HTTP <http>

    Examples:
      | previas | http |
      | 19      | 200  |
      | 20      | 429  |

  # HU-03 CA1 | TC-15 | [SUPUESTO] S-09, S-33
  Scenario: Dos usuarios pagan el mismo recibo a la vez
    Given LUZ-0004 de S/ 120.00 está PENDIENTE
    When Adanna y Luis envían su pago en el mismo instante con claves distintas
    Then uno responde HTTP 201 y el otro HTTP 409
    And el total descontado entre las dos cuentas es S/ 121.50

  # HU-04 CA6, CA7 | TC-19 | [SUPUESTO] S-01
  Scenario Outline: Resolución de un pago sin confirmar
    Given el pago de S/ 200.00 está PENDIENTE_CONFIRMACION y el saldo es S/ 298.50
    When a los <minuto> minutos la entidad "<respuesta>"
    Then el pago queda <estado> y el saldo en S/ <saldo>

    Examples:
      | minuto | respuesta           | estado     | saldo  |
      | 09:59  | confirma            | CONFIRMADO | 298.50 |
      | 10:00  | sigue sin responder | REVERTIDO  | 500.00 |

  # HU-05 CA9 | TC-20 | [SUPUESTO] S-33
  Scenario: Pago de otro cliente
    Given Adanna tiene el pago "0000000123"
    When Luis pide ese pago o su constancia
    Then responde HTTP 404 con el mensaje "No encontramos ese pago."

  # HU-06 CA9, CA11 | TC-24 | [SUPUESTO] D-09, S-34, S-37
  Scenario Outline: Respuesta de la entidad a la anulación
    Given un pago CONFIRMADO de S/ 300.00 y un saldo de S/ 100.00
    When el Supervisor pide la anulación y la entidad "<respuesta>"
    Then responde HTTP <http> y el saldo queda en S/ <saldo>

    Examples:
      | respuesta               | http | saldo  |
      | acepta a los 5.0 s      | 200  | 401.50 |
      | no contesta en 5 s      | 503  | 100.00 |
      | no acepta               | 422  | 100.00 |
```

---

# 3. Técnicas aplicadas

## 3.1 Particiones de equivalencia

| Dato | Clases válidas | Clases inválidas | Casos |
|---|---|---|---|
| Correo y contraseña | Correctos; correo con espacios y mayúsculas | Contraseña errada; correo que no existe; inyección; correo vacío; contraseña vacía | TC-01 F1 a F6 |
| Rol | Cliente para pagar; Supervisor para anular | Sin sesión; Supervisor que paga; Cliente que anula | TC-01 F1 y F7, TC-16 F1 y F2, TC-22 F1 a F3 |
| Código de cliente, 8 dígitos (LUZ, AGU, EDU) | 8 dígitos; con ceros a la izquierda; con espacios a los lados | Menos de 8; más de 8; con letras; vacío | TC-04 F1 a F3 y F7 a F11, TC-05 F2 |
| Código de cliente, 10 dígitos (INT) | 10 dígitos | Menos de 10; más de 10 | TC-04 F4 a F6 |
| Situación del código | Con deuda; sin deuda | No existe | TC-05 F1, F3 y F4 |
| Monto del recibo | S/ 1.00 a S/ 500.00 (sin código); S/ 500.01 a S/ 1,500.00 (con código) | Menor a S/ 1.00; mayor a S/ 1,500.00 | TC-08, TC-09 |
| Monto enviado | Igual al del recibo | Distinto: S/ 1.00 para un recibo de S/ 480.00 | TC-07 F2, TC-16 F5 |
| Código de verificación | `004512` (correcto, 6 dígitos) | `004513` (incorrecto); `04512` (5 dígitos); sin código; vencido | TC-09, TC-10, TC-16 F4 |
| `Idempotency-Key` | UUID v4 nueva; UUID v4 repetida con los mismos datos | Ausente; `12345`; UUID v1; repetida con otro recibo | TC-14, TC-16 F6 a F8 |
| Respuesta de la entidad al pago | Confirma a tiempo | Rechaza; ya pagado; error 500; monto distinto; tarde | TC-17 |
| Estado del pago para la constancia | CONFIRMADO; ANULADO | EN_PROCESO; RECHAZADO; PENDIENTE_CONFIRMACION; REVERTIDO | TC-21 |
| Motivo de anulación | 10 a 200 caracteres | Menos de 10; menos de 10 más espacios; más de 200 | TC-22 F4 a F8 |

## 3.2 Valores límite

| Regla | Justo antes | En el límite | Justo después | Casos |
|---|---|---|---|---|
| 5 fallos bloquean la cuenta | 4.º fallo: 401, sin bloqueo | 5.º fallo: 401 y bloqueo | 6.º intento: 423 | TC-02 F1 a F3 |
| Bloqueo de 15 minutos | 14:59: 423 | 15:00: 200 [SUPUESTO] S-34 | 15:01: 200 | TC-02 F7 a F9 |
| Sesión de 15 minutos | 14:59: 200 | 15:00: 401 [SUPUESTO] S-34 | 15:01: 401 | TC-03 F1 a F3 |
| Código de 8 dígitos | 7: 400 | 8: 200 | 9: 400 | TC-04 F1 a F3 |
| Código de 10 dígitos | 9: 400 | 10: 200 | 11: 400 | TC-04 F4 a F6 |
| 20 consultas por minuto | - | La 20: 200 | La 21: 429 | TC-06 F1 y F2 |
| 20 códigos por día [SUPUESTO] S-18 | - | El 20: 200 | El 21: 429 | TC-06 F4 y F5 |
| Monto mínimo de S/ 1.00 | S/ 0.99: 422 | S/ 1.00: 201 | S/ 1.01: 201 | TC-08 F2 a F4 |
| Monto máximo de S/ 1,500.00 | S/ 1,499.99: 201 | S/ 1,500.00: 201 | S/ 1,500.01: 422 | TC-08 F5 a F7 |
| Código sobre S/ 500.00 | S/ 499.99: no lo pide | S/ 500.00: no lo pide | S/ 500.01: lo pide | TC-09 F1 a F3 |
| Código de 90 segundos | 89 s: 201 | 90 s: 201 [SUPUESTO] S-34 | 91 s: 403 | TC-09 F4 a F6 |
| 3 intentos del código | 2.º error: queda 1 | 3.er error: RECHAZADO | 4.º envío: 422 | TC-10 F2, F4 y F5 |
| Límite diario de S/ 3,000.00 | S/ 2,999.99: 201 | S/ 3,000.00: 201 | S/ 3,000.01: 422 | TC-12 F1 a F3 |
| Cambio de día en Lima | 23:59:59: 422 | 00:00:00: 201 | - | TC-12 F5 y F6 |
| Saldo para un total de S/ 121.50 | S/ 121.49: 422 | S/ 121.50: 201 | S/ 121.51: 201 | TC-13 F1 a F3 |
| 5 segundos para el pago | 4.9 s: 201 | 5.0 s: 201 [SUPUESTO] S-34 | 5.1 s: 202 | TC-17 F1 a F3 |
| 10 minutos para resolver | 09:59: puede esperar | 10:00: REVERTIDO [SUPUESTO] S-01 | 10:01: sigue REVERTIDO | TC-19 F4, F5 y F7 |
| Páginas de 10 pagos | - | 10: 1 página | 11: 2 páginas | TC-20 F1 a F3 |
| Motivo de 10 caracteres como mínimo | 9: 400 | 10: 200 | - | TC-22 F4 y F6 |
| Motivo de 200 caracteres como máximo | - | 200: 200 | 201: 400 | TC-22 F7 y F8 |
| Anular antes de las 22:00:00 | 21:59:59: 200 | 22:00:00: 422 | 22:00:01: 422 | TC-23 F1 a F3 |
| 5 segundos para la anulación | 4.9 s: 200 | 5.0 s: 200 [SUPUESTO] S-34 | 5.1 s: 503 | TC-24 F1 a F3 |

Un guion significa que ese punto no se prueba porque pertenece a la misma clase que el límite.

## 3.3 Tablas de decisión

**TD-1. ¿Se puede pagar el recibo B? (TC-11)**

| Condición | F1 | F2 | F3 | F4 | F5 | F6 | F7 |
|---|---|---|---|---|---|---|---|
| A vence antes que B | Sí | Sí | Sí | Sí | Sí | No, empate | No, después |
| A está entre S/ 1.00 y S/ 1,500.00 | Sí | Sí | Sí | No, 1,500.01 | No, 0.99 | Sí | Sí |
| Estado de A | PENDIENTE | EN_PROCESO | PAGADO | PENDIENTE | PENDIENTE | PENDIENTE | PENDIENTE |
| **B se paga** | **No, 422** | **No, 422** | **Sí, 201** | **Sí, 201** | **Sí, 201** | **Sí, 201** | **Sí, 201** |

**TD-2. Pagos repetidos del mismo recibo (TC-14, TC-15 y TC-18)**

| Condición | TC-14 F2 | TC-14 F4 | TC-15 F1 | TC-15 F2 | TC-15 F3 | TC-18 F1 | TC-18 F2 | TC-18 F3 |
|---|---|---|---|---|---|---|---|---|
| Misma `Idempotency-Key` | Sí | Sí | No | No | No | No | No | Sí |
| Mismo recibo | Sí | No | Sí | Sí | Sí | Sí | Sí | Sí |
| Mismo usuario | Sí | Sí | No | Sí | No | Sí | No | Sí |
| Estado del recibo | Pago en curso | Otro recibo, PENDIENTE | Pago en curso | Pago en curso | PAGADO | EN_PROCESO | EN_PROCESO | EN_PROCESO |
| **Segundo envío** | **201, mismo pago** | **422** | **409** | **409** | **409** | **409** | **409** | **202, mismo pago** |

**TD-3. ¿El servidor acepta el pago? (TC-16)**

Las reglas se revisan de arriba hacia abajo. Solo se informa la primera que falla ([SUPUESTO] S-38). Un guion significa que ya no importa.

| Condición | F1 | F2 | F3 | F4 | F5 | F6 a F8 | F9 |
|---|---|---|---|---|---|---|---|
| Tiene sesión | No | Sí | Sí | Sí | Sí | Sí | Sí |
| Es Cliente | - | No | No | Sí | Sí | Sí | Sí |
| `Idempotency-Key` válida | - | - | No | Sí | Sí | No | Sí |
| El recibo existe | - | - | - | Sí | Sí | - | No |
| Monto igual al del recibo | - | - | - | Sí | No | - | - |
| Envió el código (más de S/ 500.00) | - | - | - | No | - | - | - |
| **Resultado** | **401** | **403** | **403** | **403, pide código** | **422** | **400** | **404** |

**TD-4. Final de un pago sin confirmar (TC-19)**

| Condición | F1, F3 | F2 | F4 | F5 | F6 | F7 |
|---|---|---|---|---|---|---|
| Momento | Antes de 10:00 | Antes de 10:00 | Antes de 10:00 | En 10:00 | En 10:00 | Después de 10:00 |
| Respuesta de la entidad | Confirma | No lo recibió | Ninguna | Ninguna | Confirma | Confirma |
| **Pago** | **CONFIRMADO** | **REVERTIDO** | **Sigue en espera** | **REVERTIDO** | **REVERTIDO** | **REVERTIDO** |
| **Se devuelven S/ 201.50** | **No** | **Sí** | **No** | **Sí** | **Sí, una vez** | **No otra vez** |

**TD-5. ¿Se puede anular el pago? (TC-22, TC-23 y TC-24)**

| Condición | TC-22 F2, F3 | TC-22 F4, F5, F8 | TC-22 F9 | TC-23 F2 a F4, F7 | TC-23 F9, F10 | TC-24 F4 | TC-24 F3, F5 | TC-24 F1, F2 |
|---|---|---|---|---|---|---|---|---|
| Es Supervisor | No | Sí | Sí | Sí | Sí | Sí | Sí | Sí |
| Motivo de 10 a 200 | Sí | No | Sí | Sí | Sí | Sí | Sí | Sí |
| Pago CONFIRMADO | Sí | Sí | No | Sí | Sí | Sí | Sí | Sí |
| Dentro del plazo | Sí | Sí | Sí | No | Sí | Sí | Sí | Sí |
| Recibo más nuevo PAGADO o EN_PROCESO | No | No | No | No | Sí | No | No | No |
| Respuesta de la entidad | No se llama | No se llama | No se llama | No se llama | No se llama | No acepta | Tarde o error | Acepta |
| **Resultado** | **403** | **400** | **422** | **422** | **422** | **422** | **503** | **200** |

## 3.4 Pirámide de pruebas

Cada caso tiene un solo nivel: el más bajo en el que se puede comprobar todo su resultado principal.

| Nivel | Casos | Cantidad | Por qué |
|---|---|---|---|
| Interfaz | TC-07, TC-21 | 2 | Comprueban lo que el cliente ve en pantalla o en el PDF |
| API | TC-01 a TC-06, TC-08 a TC-20, TC-22 a TC-25 | 23 | Comprueban reglas, códigos HTTP, estados y dinero en el servidor, sin depender de la pantalla |
| Unitaria | Ninguno | 0 | Los 25 casos usan el sistema completo. Estas pruebas las escribe Desarrollo junto con el código |

**Partes de interfaz dentro de casos de API:** TC-03 F5 (página que se actualiza sola), TC-05 (pantalla de deuda), TC-08 (botón "Pagar" y texto "Págalo en la entidad"), TC-14 F1 (doble clic), TC-25 F2 y F3 (botón "Anular").

**Base unitaria recomendada para Desarrollo.** No son casos nuevos ni entran en las 16 horas. Son reglas que conviene probar solas, con los mismos datos:

| Regla | Datos que se pueden reutilizar |
|---|---|
| Formato del código de cliente | TC-04 |
| Nombre enmascarado | TC-05 F1 y F2 |
| Comisión, total y rango del monto | TC-07, TC-08, DS-27 a DS-30 |
| Cambio de día en hora de Lima | TC-12 F4 a F6 |
| Largo del motivo | TC-22 F4 a F8, DS-05 a DS-07, DS-10, DS-11 y DS-15 |
| Plazo para anular | TC-23 F1 a F7 |

---

# 4. Matriz de casos

| ID | Título | Historia | Criterios | Tipo | Técnica | Nivel | Prioridad | Riesgos | Estado |
|---|---|---|---|---|---|---|---|---|---|
| TC-01 | Ingresar con datos correctos y rechazar los incorrectos sin revelar si el correo existe | HU-01 | HU-01 CA1, HU-01 CA2, HU-01 CA8 | Positivo y negativo | EP | API | P3 | R-14 | No ejecutado |
| TC-02 | Bloquear la cuenta al quinto fallo y desbloquearla a los 15:00 minutos exactos | HU-01 | HU-01 CA3, HU-01 CA4, HU-01 CA5 | Límite | BVA | API | P2 | R-09 | No ejecutado |
| TC-03 | Vencer la sesión a los 15:00 minutos sin actividad y no aceptar una sesión cerrada | HU-01 | HU-01 CA6, HU-01 CA7 | Límite | BVA | API | P2 | R-09 | No ejecutado |
| TC-04 | Validar el largo y el formato del código de cliente según la entidad | HU-02 | HU-02 CA1, HU-02 CA2 | Límite y negativo | BVA y EP | API | P4 | R-16 | No ejecutado |
| TC-05 | Mostrar la deuda con el nombre enmascarado y distinguir sin deuda, código inexistente y entidad caída | HU-02 | HU-02 CA2, HU-02 CA3, HU-02 CA4, HU-02 CA5, HU-02 CA6, HU-02 CA7, HU-02 CA11, HU-02 CA12 | Positivo, negativo y límite | Tabla de decisión y BVA | API | P2 | R-07 | No ejecutado |
| TC-06 | Limitar a 20 consultas por minuto y a 20 códigos distintos por día, sumando todas las sesiones | HU-02 | HU-02 CA8, HU-02 CA9, HU-01 CA9 | Límite | BVA | API | P2 | R-07 | No ejecutado |
| TC-07 | Pagar un recibo de S/ 120.00 viendo antes la comisión y el total | HU-03 | HU-03 CA2, HU-03 CA3, HU-03 CA15, HU-03 CA20 | Positivo | Flujo E2E | Interfaz | P2 | R-12 | No ejecutado |
| TC-08 | Pagar solo recibos de S/ 1.00 a S/ 1,500.00 y mostrar "Págalo en la entidad" en los demás | HU-03 | HU-03 CA4, HU-02 CA10 | Límite | BVA | API | P2 | R-12 | No ejecutado |
| TC-09 | Pedir el código de verificación desde S/ 500.01 y aceptarlo hasta los 90 segundos | HU-03 | HU-03 CA7, HU-03 CA9, HU-03 CA10 | Límite | BVA | API | P2 | R-06 | No ejecutado |
| TC-10 | Rechazar el pago al tercer código incorrecto y limitar los pagos fallidos del día | HU-03 | HU-03 CA9, HU-03 CA10, HU-03 CA11, HU-03 CA20 | Límite y negativo | BVA y tabla de decisión | API | P2 | R-06 | No ejecutado |
| TC-11 | Exigir que se pague primero el recibo más antiguo, con sus excepciones | HU-03 | HU-03 CA4, HU-03 CA5 | Positivo y negativo | Tabla de decisión | API | P2 | R-10 | No ejecutado |
| TC-12 | Respetar el límite diario de S/ 3,000.00 en hora de Lima, también con dos pagos a la vez | HU-03 | HU-03 CA6, HU-03 CA7 | Límite y concurrencia | BVA | API | P1 | R-03 | No ejecutado |
| TC-13 | Cobrar solo si el saldo cubre el recibo y la comisión, sin dejarlo negativo | HU-03 | HU-03 CA7, HU-03 CA8, HU-03 CA20 | Límite y concurrencia | BVA | API | P1 | R-03 | No ejecutado |
| TC-14 | Cobrar una sola vez cuando el cliente hace doble clic en "Pagar" o la web reintenta | HU-03 | HU-03 CA13, HU-03 CA14 | Concurrencia | Tabla de decisión | API | P1 | R-01 | No ejecutado |
| TC-15 | Cobrar una sola vez cuando dos usuarios pagan el mismo recibo a la vez | HU-03 | HU-03 CA1, HU-02 CA12 | Concurrencia | Tabla de decisión | API | P1 | R-01 | No ejecutado |
| TC-16 | Impedir en el servidor los pagos sin permiso, sin código, con monto alterado o con clave inválida | HU-03 | HU-03 CA3, HU-03 CA9, HU-03 CA12, HU-03 CA19, HU-03 CA21 | Negativo y seguridad | Tabla de decisión | API | P1 | R-04 | No ejecutado |
| TC-17 | Dejar el pago en el estado correcto según la respuesta de la entidad y la espera de 5 segundos | HU-04 | HU-04 CA2, HU-04 CA3, HU-03 CA15, HU-03 CA16, HU-03 CA17 | Límite y negativo | BVA y tabla de decisión | API | P1 | R-02 | No ejecutado |
| TC-18 | Impedir que se pague otra vez un recibo mientras se espera a la entidad | HU-04 | HU-04 CA4, HU-03 CA1, HU-03 CA13 | Negativo y concurrencia | Tabla de decisión | API | P1 | R-01, R-02 | No ejecutado |
| TC-19 | Resolver cada pago sin confirmar en 10 minutos como máximo y devolver el dinero una sola vez | HU-04 | HU-04 CA1, HU-04 CA5, HU-04 CA6, HU-04 CA7, HU-04 CA8, HU-04 CA9, HU-04 CA10, HU-04 CA11, HU-03 CA7 | Límite y negativo | Tabla de decisión y BVA | API | P1 | R-02 | No ejecutado |
| TC-20 | Ver, buscar y descargar solo los pagos propios, en páginas de 10 | HU-05 | HU-05 CA1, HU-05 CA2, HU-05 CA3, HU-05 CA9, HU-04 CA1 | Límite, negativo y seguridad | BVA, EP y tabla de decisión | API | P2 | R-08, R-15 | No ejecutado |
| TC-21 | Descargar la constancia con datos exactos solo si el pago está confirmado o anulado | HU-05 | HU-05 CA4, HU-05 CA5, HU-05 CA6, HU-05 CA7, HU-05 CA8 | Positivo y negativo | EP y tabla de decisión | Interfaz | P3 | R-13 | No ejecutado |
| TC-22 | Anular solo con rol Supervisor, motivo de 10 a 200 caracteres y pago confirmado | HU-06 | HU-06 CA1, HU-06 CA2, HU-06 CA3, HU-06 CA7, HU-06 CA11, HU-06 CA12, HU-06 CA13, HU-06 CA14 | Positivo, negativo y límite | Tabla de decisión y BVA | API | P1 | R-05 | No ejecutado |
| TC-23 | Anular solo dentro del plazo y empezando por el recibo más nuevo | HU-06 | HU-06 CA4, HU-06 CA5, HU-06 CA6, HU-06 CA8 | Límite y negativo | BVA y tabla de decisión | API | P2 | R-11 | No ejecutado |
| TC-24 | Devolver el dinero solo si la entidad acepta la anulación en 5 segundos | HU-06 | HU-06 CA9, HU-06 CA10, HU-06 CA11, HU-06 CA13 | Límite y negativo | BVA y tabla de decisión | API | P1 | R-05 | No ejecutado |
| TC-25 | Devolver el dinero una sola vez si el mismo pago se anula dos veces | HU-06 | HU-06 CA3, HU-06 CA11, HU-06 CA12, HU-06 CA13 | Concurrencia | Tabla de decisión | API | P1 | R-05 | No ejecutado |

---

# 5. Detalle de casos

## TC-01: Ingresar con datos correctos y rechazar los incorrectos sin revelar si el correo existe

- **Historia:** HU-01
- **Criterios:** HU-01 CA1, HU-01 CA2, HU-01 CA8
- **Tipo:** Positivo y negativo
- **Técnica:** EP
- **Nivel:** API
- **Prioridad:** P3
- **Riesgos:** R-14
- **Supuestos:** [SUPUESTO] S-13, S-32, S-33, CP-02
- **Datos sintéticos:** DS-01, DS-02, DS-12, DS-16, DS-21, DS-22
- **Estado:** No ejecutado

**Precondiciones**

- Existen las cuentas adanna.prueba@example.com (Cliente) y supervisor.prueba@example.com (Supervisor), ambas con la contraseña Correcta-01.
- No existe la cuenta nadie@example.com.
- Cada correo empieza cada fila con 0 intentos fallidos.

**Pasos**

1. Enviar POST /api/v1/sesiones con el correo y la contraseña de la fila.
2. Anotar el código HTTP, el mensaje y si se creó una sesión.
3. Comparar las respuestas de F2, F3 y F4.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Correo " Adanna.Prueba@Example.com " (con un espacio a cada lado) y contraseña Correcta-01 | HTTP 200. Se crea una sesión con rol Cliente. [SUPUESTO] S-32 |
| F2 | Correo adanna.prueba@example.com y contraseña Incorrecta-01 | HTTP 401 y "Correo o contraseña incorrectos." |
| F3 | Correo nadie@example.com y contraseña Incorrecta-01 | HTTP 401 y "Correo o contraseña incorrectos." |
| F4 | Correo ' OR 1=1 -- y contraseña Incorrecta-01 | HTTP 401 y "Correo o contraseña incorrectos." |
| F5 | Correo vacío y contraseña Incorrecta-01 | HTTP 400 y "Ingresa tu correo y tu contraseña." |
| F6 | Correo adanna.prueba@example.com y contraseña vacía | HTTP 400 y "Ingresa tu correo y tu contraseña." |
| F7 | Correo supervisor.prueba@example.com y contraseña Correcta-01 | HTTP 200. Se crea una sesión con rol Supervisor. [SUPUESTO] S-13 |

**En conjunto:** De F2 a F6 no se crea ninguna sesión. F2, F3 y F4 dan exactamente la misma respuesta.

## TC-02: Bloquear la cuenta al quinto fallo y desbloquearla a los 15:00 minutos exactos

- **Historia:** HU-01
- **Criterios:** HU-01 CA3, HU-01 CA4, HU-01 CA5
- **Tipo:** Límite
- **Técnica:** BVA
- **Nivel:** API
- **Prioridad:** P2
- **Riesgos:** R-09
- **Supuestos:** [SUPUESTO] D-11, S-11, S-12, S-33, S-34, CP-01, CP-02
- **Estado:** No ejecutado

**Precondiciones**

- Existe la cuenta adanna.prueba@example.com con la contraseña Correcta-01 y no existe nadie@example.com.
- Antes de cada fila se prepara la cantidad de fallos o el tiempo de bloqueo que indica la fila.

**Pasos**

1. Preparar los fallos seguidos o el tiempo de bloqueo de la fila.
2. Enviar POST /api/v1/sesiones con el correo y la contraseña de la fila.
3. Anotar el código HTTP, el mensaje y la cuenta de fallos.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | adanna.prueba@example.com con 3 fallos previos, contraseña Incorrecta-01 (cuarto fallo) | HTTP 401 y "Correo o contraseña incorrectos." La cuenta no se bloquea |
| F2 | adanna.prueba@example.com con 4 fallos previos, contraseña Incorrecta-01 (quinto fallo) | HTTP 401 y "Correo o contraseña incorrectos." La cuenta queda bloqueada |
| F3 | adanna.prueba@example.com con 5 fallos previos, contraseña Incorrecta-01 (sexto intento) | HTTP 423 y "Demasiados intentos. Espera 15 minutos y vuelve a intentarlo." |
| F4 | nadie@example.com con 4 fallos previos, contraseña Incorrecta-01 | HTTP 401 y "Correo o contraseña incorrectos." [SUPUESTO] D-11 |
| F5 | nadie@example.com con 5 fallos previos, contraseña Incorrecta-01 | HTTP 423 y "Demasiados intentos. Espera 15 minutos y vuelve a intentarlo." [SUPUESTO] D-11 |
| F6 | adanna.prueba@example.com con 4 fallos previos, contraseña Correcta-01 | HTTP 200. La cuenta de fallos vuelve a 0 |
| F7 | Cuenta de Adanna bloqueada hace 14:59 minutos, contraseña Correcta-01 | HTTP 423 y "Demasiados intentos. Espera 15 minutos y vuelve a intentarlo." |
| F8 | Cuenta de Adanna bloqueada hace 15:00 minutos, con un intento extra en el minuto 08:00, contraseña Correcta-01 | HTTP 200. El intento del minuto 08:00 no alargó el bloqueo. [SUPUESTO] S-11, S-34 |
| F9 | Cuenta de Adanna bloqueada hace 15:01 minutos, contraseña Correcta-01 | HTTP 200 |

**En conjunto:** En cada cantidad de fallos, la respuesta es igual para el correo que existe y para el que no existe.

## TC-03: Vencer la sesión a los 15:00 minutos sin actividad y no aceptar una sesión cerrada

- **Historia:** HU-01
- **Criterios:** HU-01 CA6, HU-01 CA7
- **Tipo:** Límite
- **Técnica:** BVA
- **Nivel:** API
- **Prioridad:** P2
- **Riesgos:** R-09
- **Supuestos:** [SUPUESTO] S-22, S-33, S-34, S-36, CP-01, CP-02
- **Estado:** No ejecutado

**Precondiciones**

- Antes de cada fila, adanna.prueba@example.com inicia una sesión nueva con la contraseña Correcta-01.
- Para F5, Adanna tiene abierta la página de estado de un pago, que se actualiza sola.

**Pasos**

1. Preparar la sesión como indica la fila.
2. Enviar GET /api/v1/pagos con esa sesión (en F5, pulsar "Ver historial").
3. Anotar el código HTTP y el mensaje.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Sin actividad desde hace 14:59 minutos | HTTP 200 y se muestra el historial |
| F2 | Sin actividad desde hace 15:00 minutos | HTTP 401 y "Tu sesión terminó. Ingresa de nuevo." [SUPUESTO] S-34 |
| F3 | Sin actividad desde hace 15:01 minutos | HTTP 401 y "Tu sesión terminó. Ingresa de nuevo." |
| F4 | Sesión cerrada con DELETE /api/v1/sesiones/actual, que respondió HTTP 200 | HTTP 401 y "Tu sesión terminó. Ingresa de nuevo." |
| F5 | Página de estado que se actualizó sola durante 15:00 minutos, sin clics ni envíos | HTTP 401 y "Tu sesión terminó. Ingresa de nuevo." [SUPUESTO] S-22 |

**En conjunto:** Las respuestas 401 no muestran ningún pago.

## TC-04: Validar el largo y el formato del código de cliente según la entidad

- **Historia:** HU-02
- **Criterios:** HU-02 CA1, HU-02 CA2
- **Tipo:** Límite y negativo
- **Técnica:** BVA y EP
- **Nivel:** API
- **Prioridad:** P4
- **Riesgos:** R-16
- **Supuestos:** [SUPUESTO] S-32, S-33
- **Datos sintéticos:** DS-03, DS-04, DS-13, DS-18, DS-23
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa y no hizo consultas hoy.
- Existen los códigos 45678901 en LUZ y 1234567890 en INT, ambos con recibos pendientes.

**Pasos**

1. Elegir la entidad de la fila.
2. Consultar el código de la fila con GET /api/v1/entidades/{entidad}/deudas?cliente={código}.
3. Revisar en la entidad simulada cuántas llamadas recibió.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | LUZ, 4567890 (7 dígitos) | HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas |
| F2 | LUZ, 45678901 (8 dígitos) | HTTP 200. La entidad recibe 1 llamada |
| F3 | LUZ, 456789012 (9 dígitos) | HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas |
| F4 | INT, 123456789 (9 dígitos) | HTTP 400 y "El código debe tener 10 dígitos." La entidad recibe 0 llamadas |
| F5 | INT, 1234567890 (10 dígitos) | HTTP 200. La entidad recibe 1 llamada |
| F6 | INT, 12345678901 (11 dígitos) | HTTP 400 y "El código debe tener 10 dígitos." La entidad recibe 0 llamadas |
| F7 | AGU, 4567890 (7 dígitos) | HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas |
| F8 | EDU, 001234567 (9 dígitos) | HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas |
| F9 | LUZ, 4567890A (con una letra) | HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas |
| F10 | LUZ, código vacío | HTTP 400 y "El código debe tener 8 dígitos." La entidad recibe 0 llamadas |
| F11 | LUZ, " 45678901 " (con un espacio a cada lado) | HTTP 200. La entidad recibe el código 45678901. [SUPUESTO] S-32 |

**En conjunto:** En las filas con HTTP 400 no se muestra ningún recibo ni nombre.

## TC-05: Mostrar la deuda con el nombre enmascarado y distinguir sin deuda, código inexistente y entidad caída

- **Historia:** HU-02
- **Criterios:** HU-02 CA2, HU-02 CA3, HU-02 CA4, HU-02 CA5, HU-02 CA6, HU-02 CA7, HU-02 CA11, HU-02 CA12
- **Tipo:** Positivo, negativo y límite
- **Técnica:** Tabla de decisión y BVA
- **Nivel:** API
- **Prioridad:** P2
- **Riesgos:** R-07
- **Supuestos:** [SUPUESTO] D-13, S-04, S-09, S-20, S-25, S-26, S-33, S-34, CP-03
- **Datos sintéticos:** DS-08
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa, no es titular de ningún código y no hizo consultas hoy.
- LUZ 45678901, titular Rosa Muestra: LUZ-0003 (2026-05, vence 2026-06-15, S/ 75.00), LUZ-0001 (2026-03, vence 2026-04-15, S/ 90.00) y LUZ-0002 (2026-04, vence 2026-05-15, S/ 80.00), todos PENDIENTE.
- EDU 00123456, titular Rosa María Ñahui: EDU-0001 (2026-03, vence 2026-04-15, S/ 60.00), PENDIENTE.
- AGU 45678901: AGU-0001 (2026-03, vence 2026-04-15, S/ 45.00), PENDIENTE.
- LUZ 45678909 existe y no debe nada. LUZ 99999999 no existe.

**Pasos**

1. Preparar la situación de la fila en la entidad simulada.
2. Consultar la entidad y el código de la fila.
3. Revisar la pantalla y también la respuesta del servidor.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | LUZ, 45678901 | HTTP 200. Orden: LUZ-0001, LUZ-0002, LUZ-0003, cada uno con número, periodo, vencimiento y monto. Aparece "Rosa M." y no aparece "Muestra" |
| F2 | EDU, 00123456 | HTTP 200. La entidad recibe 00123456 con sus ceros. Aparece "Rosa Ñ." y no aparece "Ñahui". [SUPUESTO] S-26 |
| F3 | LUZ, 99999999 | HTTP 404 y "No encontramos ese código de cliente." |
| F4 | LUZ, 45678909 | HTTP 200 y "Este código no tiene recibos pendientes." No aparece ningún nombre. [SUPUESTO] S-25 |
| F5 | LUZ, 45678901 con LUZ-0001 EN_PROCESO por un pago de luis.prueba@example.com | HTTP 200 y "El recibo de 2026-03 está en proceso de pago." No se identifica a Luis. [SUPUESTO] S-04 |
| F6 | AGU, 45678901, la entidad responde a los 5.0 segundos | HTTP 200 y se muestra AGU-0001. [SUPUESTO] S-34 |
| F7 | AGU, 45678901, la entidad responde a los 5.1 segundos | HTTP 503 y "Servicio no disponible". No aparece "Este código no tiene recibos pendientes." [SUPUESTO] D-13 |

**En conjunto:** La respuesta del servidor ya trae el nombre enmascarado; el nombre completo no viaja en ninguna fila.

## TC-06: Limitar a 20 consultas por minuto y a 20 códigos distintos por día, sumando todas las sesiones

- **Historia:** HU-02
- **Criterios:** HU-02 CA8, HU-02 CA9, HU-01 CA9
- **Tipo:** Límite
- **Técnica:** BVA
- **Nivel:** API
- **Prioridad:** P2
- **Riesgos:** R-07
- **Supuestos:** [SUPUESTO] S-18, S-30, S-33, CP-01, CP-03
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene 2 sesiones activas a la vez, A y B.
- Los códigos 45678901 a 45678921 existen en LUZ.
- Antes de cada fila se reinician los contadores de consultas de Adanna.

**Pasos**

1. Hacer las consultas previas de la fila, repartidas entre las sesiones A y B.
2. Hacer la consulta que se mide.
3. Anotar el código HTTP y el mensaje.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | 19 consultas previas de 45678901 en los últimos 60 segundos (10 en A y 9 en B); consultar 45678901 (la número 20) | HTTP 200 |
| F2 | 20 consultas previas de 45678901 en los últimos 60 segundos (10 en A y 10 en B); consultar 45678901 (la número 21) | HTTP 429 y "Hiciste demasiadas consultas. Espera un minuto." |
| F3 | 20 consultas a las 10:00:59; consultar 45678901 a las 10:01:00 | HTTP 429 y "Hiciste demasiadas consultas. Espera un minuto." [SUPUESTO] S-18 |
| F4 | 19 códigos distintos hoy (45678901 a 45678919), ninguna consulta en el último minuto; consultar 45678920 | HTTP 200. [SUPUESTO] S-18 |
| F5 | 20 códigos distintos hoy (45678901 a 45678920), ninguna consulta en el último minuto; consultar 45678921 | HTTP 429 y "Llegaste al máximo de códigos por hoy. Vuelve mañana." [SUPUESTO] S-18 |
| F6 | 20 códigos distintos hoy (45678901 a 45678920), ninguna consulta en el último minuto; consultar otra vez 45678901 | HTTP 200. [SUPUESTO] S-18 |

**En conjunto:** Las respuestas 429 no muestran recibos ni nombres.

## TC-07: Pagar un recibo de S/ 120.00 viendo antes la comisión y el total

- **Historia:** HU-03
- **Criterios:** HU-03 CA2, HU-03 CA3, HU-03 CA15, HU-03 CA20
- **Tipo:** Positivo
- **Técnica:** Flujo E2E
- **Nivel:** Interfaz
- **Prioridad:** P2
- **Riesgos:** R-12
- **Supuestos:** [SUPUESTO] S-21, S-33, CP-03, CP-04
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa, saldo de S/ 5,000.00 y no tiene pagos hoy.
- LUZ-0004 (código 45678902, 2026-03, S/ 120.00) es el único recibo PENDIENTE de su código.
- La entidad simulada confirma en 1 segundo. El siguiente número de operación es 0000000123.

**Pasos**

1. Consultar LUZ con el código 45678902 y pulsar "Pagar" en LUZ-0004.
2. Revisar los montos de la pantalla de pago.
3. Hacer la acción de la fila.
4. Revisar el pago, el recibo, el saldo y el registro de operaciones.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Volver atrás sin confirmar | Se vio monto "S/ 120.00", comisión "S/ 1.50", total "S/ 121.50", saldo actual "S/ 5,000.00" y saldo final "S/ 4,878.50". No se crea ningún pago, LUZ-0004 sigue PENDIENTE y el saldo es S/ 5,000.00 |
| F2 | Confirmar el pago | HTTP 201 y "Pago confirmado. Número de operación: 0000000123." Pago CONFIRMADO, LUZ-0004 PAGADO y saldo de S/ 4,878.50 |

**En conjunto:** El registro guarda el pago de F2 con el usuario, la fecha, la hora de Lima y el resultado.

## TC-08: Pagar solo recibos de S/ 1.00 a S/ 1,500.00 y mostrar "Págalo en la entidad" en los demás

- **Historia:** HU-03
- **Criterios:** HU-03 CA4, HU-02 CA10
- **Tipo:** Límite
- **Técnica:** BVA
- **Nivel:** API
- **Prioridad:** P2
- **Riesgos:** R-12
- **Supuestos:** [SUPUESTO] D-06, S-03, S-06, S-33, S-36, CP-03, CP-06
- **Datos sintéticos:** DS-27
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa, saldo de S/ 5,000.00 y no tiene pagos hoy, antes de cada fila.
- LUZ-0004 (código 45678902) es el único recibo PENDIENTE de su código y toma el monto de la fila.
- La entidad simulada confirma en 1 segundo. El código de verificación correcto es 004512.

**Pasos**

1. Consultar LUZ con el código 45678902 y mirar si aparece el botón "Pagar".
2. Enviar POST /api/v1/pagos por el monto de la fila, con una Idempotency-Key nueva. Si no hay botón, enviarlo directo al servidor.
3. Si se pide el código, enviar 004512 a POST /api/v1/pagos/{id}/verificacion antes de 90 segundos.
4. Revisar el recibo y el saldo.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | S/ 0.00 | Sin botón "Pagar" y con el texto "Págalo en la entidad". Envío directo: HTTP 422 y "Págalo en la entidad". Saldo de S/ 5,000.00. [SUPUESTO] S-03 |
| F2 | S/ 0.99 | Sin botón "Pagar" y con el texto "Págalo en la entidad". Envío directo: HTTP 422 y "Págalo en la entidad". Saldo de S/ 5,000.00. [SUPUESTO] S-03 |
| F3 | S/ 1.00 | Con botón "Pagar". HTTP 201, recibo PAGADO y saldo de S/ 4,997.50 |
| F4 | S/ 1.01 | Con botón "Pagar". HTTP 201, recibo PAGADO y saldo de S/ 4,997.49 |
| F5 | S/ 1,499.99 | Con botón "Pagar". HTTP 403 que pide el código; con 004512, HTTP 201, recibo PAGADO y saldo de S/ 3,498.51 |
| F6 | S/ 1,500.00 | Con botón "Pagar". HTTP 403 que pide el código; con 004512, HTTP 201, recibo PAGADO y saldo de S/ 3,498.50 |
| F7 | S/ 1,500.01 | Sin botón "Pagar" y con el texto "Págalo en la entidad". Envío directo: HTTP 422 y "Págalo en la entidad". Saldo de S/ 5,000.00. [SUPUESTO] D-06 |

**En conjunto:** En las filas con HTTP 422 no se crea ningún pago y el recibo sigue PENDIENTE.

## TC-09: Pedir el código de verificación desde S/ 500.01 y aceptarlo hasta los 90 segundos

- **Historia:** HU-03
- **Criterios:** HU-03 CA7, HU-03 CA9, HU-03 CA10
- **Tipo:** Límite
- **Técnica:** BVA
- **Nivel:** API
- **Prioridad:** P2
- **Riesgos:** R-06
- **Supuestos:** [SUPUESTO] S-05, S-06, S-07, S-33, S-34, S-36, CP-01, CP-03
- **Datos sintéticos:** DS-19
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa, saldo de S/ 5,000.00 y no tiene pagos hoy, antes de cada fila.
- LUZ-0005 (código 45678903) es el único recibo PENDIENTE de su código y toma el monto de la fila.
- La entidad simulada confirma en 1 segundo. El código correcto es 004512 y llega al buzón simulado de Adanna.

**Pasos**

1. Enviar POST /api/v1/pagos por el monto de la fila, con una Idempotency-Key nueva.
2. Si se pide el código, enviar el código de la fila en el segundo indicado.
3. Revisar el pago, el recibo, el saldo y el límite usado hoy.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | S/ 499.99 | HTTP 201 sin pedir código. Saldo de S/ 4,498.51 |
| F2 | S/ 500.00 (total de S/ 501.50) | HTTP 201 sin pedir código, porque la comisión no cuenta. Saldo de S/ 4,498.50 |
| F3 | S/ 500.01, código 004512 a los 10 segundos | Primero HTTP 403 y "Ingresa el código de 6 dígitos que enviamos a tu correo."; pago y recibo EN_PROCESO. Luego HTTP 201, pago CONFIRMADO y saldo de S/ 4,498.49 |
| F4 | S/ 900.00, código 004512 a los 89 segundos | HTTP 201, pago CONFIRMADO, recibo PAGADO y saldo de S/ 4,098.50 |
| F5 | S/ 900.00, código 004512 a los 90 segundos | HTTP 201, pago CONFIRMADO, recibo PAGADO y saldo de S/ 4,098.50. [SUPUESTO] S-34 |
| F6 | S/ 900.00, código 004512 a los 91 segundos | HTTP 403 y "Pago rechazado porque el código venció. No se te cobró." Pago RECHAZADO, recibo PENDIENTE, saldo de S/ 5,000.00 y límite usado de S/ 0.00. [SUPUESTO] S-07 |
| F7 | S/ 900.00, código 04512 (5 dígitos) a los 10 segundos | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." El pago sigue EN_PROCESO con 0 intentos usados. [SUPUESTO] S-07 |

**En conjunto:** El código llega solo al correo adanna.prueba@example.com. [SUPUESTO] S-06

## TC-10: Rechazar el pago al tercer código incorrecto y limitar los pagos fallidos del día

- **Historia:** HU-03
- **Criterios:** HU-03 CA9, HU-03 CA10, HU-03 CA11, HU-03 CA20
- **Tipo:** Límite y negativo
- **Técnica:** BVA y tabla de decisión
- **Nivel:** API
- **Prioridad:** P2
- **Riesgos:** R-06
- **Supuestos:** [SUPUESTO] S-08, S-33, S-36, CP-03, CP-04
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa y saldo de S/ 5,000.00 antes de iniciar el pago de cada fila.
- LUZ-0005 (código 45678903, S/ 900.00 salvo que la fila diga otro monto) es el único recibo PENDIENTE de su código.
- El código correcto es 004512; 004513 es incorrecto. Todos los códigos se envían antes de 90 segundos. El siguiente número de operación es 0000000123.

**Pasos**

1. Preparar los códigos incorrectos previos o los pagos rechazados que indica la fila.
2. Enviar el código o iniciar el pago de la fila.
3. Revisar el pago, el recibo, el saldo y el registro de operaciones.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | 0 códigos incorrectos previos; enviar 004513 | HTTP 403 y "Código incorrecto. Intentos restantes: 2." Pago y recibo EN_PROCESO |
| F2 | 1 código incorrecto previo; enviar 004513 | HTTP 403 y "Código incorrecto. Intentos restantes: 1." Pago y recibo EN_PROCESO |
| F3 | 2 códigos incorrectos previos; enviar 004512 | HTTP 201 y "Pago confirmado. Número de operación: 0000000123." Pago CONFIRMADO, recibo PAGADO y saldo de S/ 4,098.50 |
| F4 | 2 códigos incorrectos previos; enviar 004513 | HTTP 403 y "Pago rechazado por 3 códigos incorrectos. No se te cobró." Pago RECHAZADO, recibo PENDIENTE y saldo de S/ 5,000.00 |
| F5 | Pago ya RECHAZADO por 3 códigos incorrectos; enviar 004512 | HTTP 422 y "Este pago ya no espera un código." Pago RECHAZADO y saldo de S/ 5,000.00 |
| F6 | 2 pagos rechazados hoy por 3 códigos incorrectos; iniciar un pago de S/ 500.01 | HTTP 403 y "Ingresa el código de 6 dígitos que enviamos a tu correo." [SUPUESTO] S-08 |
| F7 | 3 pagos rechazados hoy por 3 códigos incorrectos; iniciar un pago de S/ 500.01 | HTTP 422 y "Llegaste al máximo de verificaciones fallidas de hoy. Intenta mañana." [SUPUESTO] S-08 |
| F8 | 3 pagos rechazados hoy por 3 códigos incorrectos; iniciar un pago de S/ 500.00 | HTTP 201, porque no necesita código. Saldo de S/ 4,498.50. [SUPUESTO] S-08 |

**En conjunto:** El registro guarda los pagos rechazados con usuario, fecha y resultado, y no contiene 004512 ni 004513.

## TC-11: Exigir que se pague primero el recibo más antiguo, con sus excepciones

- **Historia:** HU-03
- **Criterios:** HU-03 CA4, HU-03 CA5
- **Tipo:** Positivo y negativo
- **Técnica:** Tabla de decisión
- **Nivel:** API
- **Prioridad:** P2
- **Riesgos:** R-10
- **Supuestos:** [SUPUESTO] D-06, S-03, S-04, S-20, S-33
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa, saldo de S/ 5,000.00 y no tiene pagos hoy, antes de cada fila.
- Recibo B: LUZ-0002 (código 45678901, 2026-04, vence 2026-05-15, S/ 80.00), PENDIENTE.
- Recibo A: LUZ-0001, del mismo código, con los datos de la fila. No hay otros recibos en el código.
- La entidad simulada confirma en 1 segundo.

**Pasos**

1. Preparar el recibo A con los datos de la fila.
2. Enviar POST /api/v1/pagos por S/ 80.00 para el recibo B, con una Idempotency-Key nueva.
3. Revisar el código HTTP, el mensaje, el recibo B y el saldo.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | A de S/ 90.00, 2026-03, vence 2026-04-15, PENDIENTE | HTTP 422 y "Primero paga el recibo de 2026-03." B sigue PENDIENTE y el saldo es S/ 5,000.00 |
| F2 | A de S/ 90.00, 2026-03, vence 2026-04-15, EN_PROCESO por un pago de Luis | HTTP 422 y "El recibo de 2026-03 está en proceso. Espera a que se resuelva." B sigue PENDIENTE y el saldo es S/ 5,000.00. [SUPUESTO] S-04 |
| F3 | A de S/ 90.00, 2026-03, vence 2026-04-15, PAGADO por Luis | HTTP 201. B PAGADO y saldo de S/ 4,918.50 |
| F4 | A de S/ 1,500.01, 2026-03, vence 2026-04-15, PENDIENTE | HTTP 201. B PAGADO y saldo de S/ 4,918.50. [SUPUESTO] D-06 |
| F5 | A de S/ 0.99, 2026-03, vence 2026-04-15, PENDIENTE | HTTP 201. B PAGADO y saldo de S/ 4,918.50. [SUPUESTO] S-03 |
| F6 | A de S/ 90.00, 2026-03, vence 2026-05-15 (mismo día que B), PENDIENTE | HTTP 201. B PAGADO y saldo de S/ 4,918.50. [SUPUESTO] S-20 |
| F7 | A de S/ 90.00, 2026-05, vence 2026-06-15 (más nuevo que B), PENDIENTE | HTTP 201. B PAGADO y saldo de S/ 4,918.50 |

**En conjunto:** El recibo A no cambia de estado ni de monto en ninguna fila.

## TC-12: Respetar el límite diario de S/ 3,000.00 en hora de Lima, también con dos pagos a la vez

- **Historia:** HU-03
- **Criterios:** HU-03 CA6, HU-03 CA7
- **Tipo:** Límite y concurrencia
- **Técnica:** BVA
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-03
- **Supuestos:** [SUPUESTO] S-05, S-33, CP-01, CP-03
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa y saldo de S/ 5,000.00 antes de cada fila. Hoy es 2026-03-31.
- Cada recibo de la fila es el único PENDIENTE de su código: LUZ-0005 (45678903) y, en F8, también AGU-0002 (45678902).
- La entidad simulada confirma en 1 segundo, salvo en F7.

**Pasos**

1. Preparar el límite ya usado, la fecha y la hora de la fila.
2. Enviar POST /api/v1/pagos por el monto de la fila, con una Idempotency-Key nueva (en F8, los dos envíos a la vez).
3. Revisar el código HTTP, el mensaje y el límite usado de cada día.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Usado S/ 2,500.00; pagar S/ 499.99 | HTTP 201. Límite usado de S/ 2,999.99 |
| F2 | Usado S/ 2,500.00; pagar S/ 500.00 | HTTP 201. Límite usado de S/ 3,000.00; la comisión no suma |
| F3 | Usado S/ 2,500.00; pagar S/ 500.01 | HTTP 422 y "Superas tu límite diario. Hoy puedes pagar hasta S/ 500.00." Límite usado de S/ 2,500.00 y saldo de S/ 5,000.00 |
| F4 | Usado S/ 3,000.00; pagar S/ 100.00 el 2026-03-31 a las 19:00:01 (00:00:01 UTC) | HTTP 422 y "Superas tu límite diario. Hoy puedes pagar hasta S/ 0.00." |
| F5 | Usado S/ 3,000.00; pagar S/ 100.00 el 2026-03-31 a las 23:59:59 | HTTP 422 y "Superas tu límite diario. Hoy puedes pagar hasta S/ 0.00." |
| F6 | Usado S/ 3,000.00 el 2026-03-31; pagar S/ 100.00 el 2026-04-01 a las 00:00:00 | HTTP 201. Límite usado el 2026-04-01 de S/ 100.00 |
| F7 | Usado S/ 0.00; pagar S/ 100.00 el 2026-03-31 a las 23:59:58; la entidad confirma el 2026-04-01 a las 00:00:02 | HTTP 201. Límite usado de S/ 100.00 el 2026-03-31 y de S/ 0.00 el 2026-04-01 |
| F8 | Usado S/ 2,700.00; pagar a la vez LUZ-0005 de S/ 200.00 y AGU-0002 de S/ 200.00 | Uno responde HTTP 201 y el otro HTTP 422 con "Superas tu límite diario. Hoy puedes pagar hasta S/ 100.00." Límite usado de S/ 2,900.00. [SUPUESTO] S-05 |

**En conjunto:** El límite usado nunca pasa de S/ 3,000.00 en un mismo día de Lima.

## TC-13: Cobrar solo si el saldo cubre el recibo y la comisión, sin dejarlo negativo

- **Historia:** HU-03
- **Criterios:** HU-03 CA7, HU-03 CA8, HU-03 CA20
- **Tipo:** Límite y concurrencia
- **Técnica:** BVA
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-03
- **Supuestos:** [SUPUESTO] S-05, S-33, CP-03
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa y no tiene pagos hoy. Su saldo es el de la fila.
- De F1 a F3: LUZ-0004 (código 45678902, S/ 120.00) es el único recibo PENDIENTE de su código.
- En F4: LUZ-0007 (LUZ 45678905, S/ 200.00) y AGU-0002 (AGU 45678902, S/ 200.00) son los únicos PENDIENTES de sus códigos.
- La entidad simulada confirma en 1 segundo.

**Pasos**

1. Preparar el saldo de la fila.
2. Enviar POST /api/v1/pagos con una Idempotency-Key nueva por envío (en F4, los dos envíos a la vez).
3. Revisar el código HTTP, el mensaje, el saldo, los recibos y el registro.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Saldo de S/ 121.49; pagar S/ 120.00 | HTTP 422 y "Tu saldo no alcanza. Necesitas S/ 121.50 y tienes S/ 121.49." Saldo de S/ 121.49 y recibo PENDIENTE |
| F2 | Saldo de S/ 121.50; pagar S/ 120.00 | HTTP 201. Saldo de S/ 0.00 y recibo PAGADO |
| F3 | Saldo de S/ 121.51; pagar S/ 120.00 | HTTP 201. Saldo de S/ 0.01 y recibo PAGADO |
| F4 | Saldo de S/ 300.00; pagar a la vez LUZ-0007 y AGU-0002, de S/ 200.00 cada uno | Uno responde HTTP 201 y el otro HTTP 422 con "Tu saldo no alcanza. Necesitas S/ 201.50 y tienes S/ 98.50." Saldo de S/ 98.50 y un solo recibo PAGADO |

**En conjunto:** El saldo nunca es menor que S/ 0.00. El registro guarda el usuario, la fecha y el resultado de los pagos y de los intentos rechazados.

## TC-14: Cobrar una sola vez cuando el cliente hace doble clic en "Pagar" o la web reintenta

- **Historia:** HU-03
- **Criterios:** HU-03 CA13, HU-03 CA14
- **Tipo:** Concurrencia
- **Técnica:** Tabla de decisión
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-01
- **Supuestos:** [SUPUESTO] S-19, S-33, CP-03, CP-04
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa, saldo de S/ 5,000.00 y no tiene pagos hoy, antes de cada fila.
- LUZ-0004 (LUZ 45678902, S/ 120.00) y AGU-0001 (AGU 45678901, S/ 45.00) son los únicos PENDIENTES de sus códigos.
- La entidad simulada confirma en 1 segundo. El siguiente número de operación es 0000000123.
- Clave usada: f47ac10b-58cc-4372-a567-0e02b2c3d479.

**Pasos**

1. Hacer el envío o los envíos de la fila.
2. Anotar cada código HTTP y cada número de operación.
3. Contar los pagos de LUZ-0004 en PagaRuna y en la entidad simulada.
4. Revisar el saldo.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | En la web, 2 clics en "Pagar" separados por menos de 100 ms | El botón se desactiva con el primer clic. La pantalla muestra "Pago confirmado. Número de operación: 0000000123." una sola vez |
| F2 | 2 envíos de LUZ-0004 directos al servidor en 100 ms, con la misma clave y los mismos datos | Ambos responden HTTP 201 con el número 0000000123. [SUPUESTO] S-19 |
| F3 | LUZ-0004 quedó CONFIRMADO, pero se cortó la red antes de la respuesta; la web reintenta con la misma clave | HTTP 201 con el número 0000000123 |
| F4 | La clave ya se usó para pagar LUZ-0004; enviar el pago de AGU-0001 por S/ 45.00 con esa misma clave | HTTP 422 y "Esta solicitud ya se usó en otro pago. Empieza de nuevo." AGU-0001 sigue PENDIENTE. [SUPUESTO] S-19 |

**En conjunto:** En todas las filas existe 1 solo pago de LUZ-0004, la entidad recibe 1 solo pago y el saldo final es S/ 4,878.50, no S/ 4,757.00.

## TC-15: Cobrar una sola vez cuando dos usuarios pagan el mismo recibo a la vez

- **Historia:** HU-03
- **Criterios:** HU-03 CA1, HU-02 CA12
- **Tipo:** Concurrencia
- **Técnica:** Tabla de decisión
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-01
- **Supuestos:** [SUPUESTO] S-09, S-33, CP-03
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com y luis.prueba@example.com tienen sesión activa, saldo de S/ 5,000.00 cada uno y no tienen pagos hoy, antes de cada fila.
- LUZ-0004 (código 45678902, S/ 120.00) es el único recibo PENDIENTE de su código, salvo en F3.
- La entidad simulada confirma en 1 segundo.
- Clave 1: f47ac10b-58cc-4372-a567-0e02b2c3d479. Clave 2: 9b2e4c1a-7d3f-4e8b-a6c5-1f0d2b3a4c5e.

**Pasos**

1. Abrir la pantalla de pago de LUZ-0004 en las sesiones de la fila.
2. Enviar los pagos de la fila. En F1 y F2, los dos en el mismo instante.
3. Anotar los códigos HTTP y contar los pagos CONFIRMADO de LUZ-0004.
4. Revisar el saldo de Adanna y el de Luis.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Adanna con la clave 1 y Luis con la clave 2, a la vez | Uno responde HTTP 201 y el otro HTTP 409 con "Este recibo ya fue pagado o está en proceso." Quien pagó queda con S/ 4,878.50 y el otro con S/ 5,000.00 |
| F2 | Adanna en dos pestañas, con la clave 1 y la clave 2, a la vez | Un envío responde HTTP 201 y el otro HTTP 409 con "Este recibo ya fue pagado o está en proceso." Adanna queda con S/ 4,878.50 |
| F3 | LUZ-0004 ya está PAGADO por Luis; Adanna lo envía con la clave 1 | HTTP 409 y "Este recibo ya fue pagado o está en proceso." Adanna queda con S/ 5,000.00 |

**En conjunto:** Existe 1 solo pago CONFIRMADO de LUZ-0004, y en F1 y F2 el total descontado entre todas las cuentas es S/ 121.50, no S/ 243.00.

## TC-16: Impedir en el servidor los pagos sin permiso, sin código, con monto alterado o con clave inválida

- **Historia:** HU-03
- **Criterios:** HU-03 CA3, HU-03 CA9, HU-03 CA12, HU-03 CA19, HU-03 CA21
- **Tipo:** Negativo y seguridad
- **Técnica:** Tabla de decisión
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-04
- **Supuestos:** [SUPUESTO] S-05, S-10, S-13, S-33, S-37, S-38, CP-03, CP-06
- **Datos sintéticos:** DS-20, DS-25, DS-26, DS-28, DS-29, DS-30
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com (Cliente) tiene sesión activa, saldo de S/ 5,000.00 y no tiene pagos hoy, antes de cada fila.
- supervisor.prueba@example.com (Supervisor) tiene sesión activa.
- LUZ-0005 (código 45678903, S/ 900.00) y LUZ-0006 (código 45678904, S/ 480.00) son los únicos PENDIENTES de sus códigos. LUZ-9999 no existe.
- Salvo que la fila diga otra cosa, cada envío lleva una Idempotency-Key nueva en formato UUID v4.

**Pasos**

1. Enviar POST /api/v1/pagos directo al servidor, sin usar la pantalla, con los datos de la fila.
2. Anotar el código HTTP y el mensaje.
3. Revisar si se creó un pago, el estado del recibo y el saldo de Adanna.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Sin sesión, LUZ-0005 por S/ 900.00 | HTTP 401 |
| F2 | Supervisor, LUZ-0005 por S/ 900.00 | HTTP 403 y "No tienes permiso para esta operación." [SUPUESTO] S-13 |
| F3 | Supervisor, LUZ-0005 por S/ 900.00 y sin Idempotency-Key | HTTP 403 y "No tienes permiso para esta operación.", porque el rol se revisa antes que el formato. [SUPUESTO] S-38 |
| F4 | Adanna, LUZ-0005 por S/ 900.00, sin enviar el código de verificación | HTTP 403 y "Ingresa el código de 6 dígitos que enviamos a tu correo." El pago queda EN_PROCESO, nunca CONFIRMADO, con S/ 901.50 reservados. [SUPUESTO] S-05 |
| F5 | Adanna, LUZ-0006 de S/ 480.00 enviado por S/ 1.00 | HTTP 422 y "El monto del recibo cambió. Consulta la deuda otra vez." [SUPUESTO] S-10, S-37 |
| F6 | Adanna, LUZ-0006 por S/ 480.00, sin Idempotency-Key | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." |
| F7 | Adanna, LUZ-0006 por S/ 480.00, Idempotency-Key 12345 | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." |
| F8 | Adanna, LUZ-0006 por S/ 480.00, Idempotency-Key 6ba7b810-9dad-11d1-80b4-00c04fd430c8 (UUID v1) | HTTP 400 y "Datos inválidos. Revisa e inténtalo de nuevo." |
| F9 | Adanna, LUZ-9999 por S/ 480.00 | HTTP 404 y "No encontramos ese recibo." |

**En conjunto:** Ningún pago queda CONFIRMADO. Salvo en F4, no se crea ningún pago, el recibo sigue PENDIENTE y el saldo de Adanna sigue en S/ 5,000.00.

## TC-17: Dejar el pago en el estado correcto según la respuesta de la entidad y la espera de 5 segundos

- **Historia:** HU-04
- **Criterios:** HU-04 CA2, HU-04 CA3, HU-03 CA15, HU-03 CA16, HU-03 CA17
- **Tipo:** Límite y negativo
- **Técnica:** BVA y tabla de decisión
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-02
- **Supuestos:** [SUPUESTO] S-02, S-10, S-33, S-34, S-37, CP-03, CP-04
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa, saldo de S/ 500.00 y no tiene pagos hoy, antes de cada fila.
- LUZ-0007 (código 45678905, S/ 200.00) es el único recibo PENDIENTE de su código. El siguiente número de operación es 0000000123.

**Pasos**

1. Configurar la respuesta de la entidad simulada según la fila.
2. Enviar POST /api/v1/pagos por S/ 200.00 con una Idempotency-Key nueva.
3. Revisar el código HTTP, el mensaje, el pago, el recibo y el saldo al recibir la respuesta.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | La entidad confirma a los 4.9 segundos | HTTP 201 y "Pago confirmado. Número de operación: 0000000123." Pago CONFIRMADO, recibo PAGADO y saldo de S/ 298.50 |
| F2 | La entidad confirma a los 5.0 segundos | HTTP 201 y "Pago confirmado. Número de operación: 0000000123." Pago CONFIRMADO, recibo PAGADO y saldo de S/ 298.50. [SUPUESTO] S-34 |
| F3 | La entidad confirma a los 5.1 segundos | HTTP 202 y "Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos." Pago PENDIENTE_CONFIRMACION, recibo EN_PROCESO y saldo de S/ 298.50 |
| F4 | La entidad da error 500 a los 2 segundos | HTTP 202, pago PENDIENTE_CONFIRMACION, recibo EN_PROCESO y saldo de S/ 298.50. La falla queda registrada con fecha y hora de Lima. [SUPUESTO] S-02 |
| F5 | La entidad confirma S/ 20.00 a los 2 segundos | HTTP 202, pago PENDIENTE_CONFIRMACION, recibo EN_PROCESO y saldo de S/ 298.50. La falla queda registrada con fecha y hora de Lima. [SUPUESTO] S-02 |
| F6 | La entidad rechaza el pago en 1 segundo | HTTP 422 y "La entidad rechazó el pago. No se te cobró." Pago RECHAZADO, recibo PENDIENTE y saldo de S/ 500.00. [SUPUESTO] S-37 |
| F7 | La entidad rechaza en 1 segundo porque el recibo ya estaba pagado | HTTP 409 y "Este recibo ya fue pagado o está en proceso." Pago RECHAZADO y saldo de S/ 500.00. [SUPUESTO] S-10, S-37 |

**En conjunto:** El recibo solo aparece PAGADO cuando el pago está CONFIRMADO.

## TC-18: Impedir que se pague otra vez un recibo mientras se espera a la entidad

- **Historia:** HU-04
- **Criterios:** HU-04 CA4, HU-03 CA1, HU-03 CA13
- **Tipo:** Negativo y concurrencia
- **Técnica:** Tabla de decisión
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-01, R-02
- **Supuestos:** [SUPUESTO] S-05, S-19, S-33, S-35, CP-03, CP-04
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com inició el pago de LUZ-0007 (código 45678905, S/ 200.00) con saldo de S/ 500.00 y la clave f47ac10b-58cc-4372-a567-0e02b2c3d479.
- La entidad simulada no responde. El pago 0000000123 está PENDIENTE_CONFIRMACION desde hace 2 minutos.
- Adanna tiene ahora un saldo de S/ 298.50 y luis.prueba@example.com tiene S/ 500.00. Ambos tienen sesión activa.

**Pasos**

1. Enviar POST /api/v1/pagos de LUZ-0007 por S/ 200.00 con el usuario y la clave de la fila.
2. Anotar el código HTTP, el mensaje y el número de operación.
3. Contar los pagos de LUZ-0007 y revisar ambos saldos y el límite usado por Adanna.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Adanna con la clave nueva 9b2e4c1a-7d3f-4e8b-a6c5-1f0d2b3a4c5e | HTTP 409 y "Este recibo ya fue pagado o está en proceso." |
| F2 | Luis con la clave nueva 3c5d7e9f-1a2b-4c3d-8e4f-5a6b7c8d9e0f | HTTP 409 y "Este recibo ya fue pagado o está en proceso." |
| F3 | Adanna recupera la red y la web reintenta con la misma clave f47ac10b-58cc-4372-a567-0e02b2c3d479 | HTTP 202 con el número 0000000123 y "Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos." [SUPUESTO] S-19 |

**En conjunto:** Existe 1 solo pago de LUZ-0007. El recibo sigue EN_PROCESO, Adanna sigue con S/ 298.50 y S/ 200.00 de límite usado, y Luis con S/ 500.00.

## TC-19: Resolver cada pago sin confirmar en 10 minutos como máximo y devolver el dinero una sola vez

- **Historia:** HU-04
- **Criterios:** HU-04 CA1, HU-04 CA5, HU-04 CA6, HU-04 CA7, HU-04 CA8, HU-04 CA9, HU-04 CA10, HU-04 CA11, HU-03 CA7
- **Tipo:** Límite y negativo
- **Técnica:** Tabla de decisión y BVA
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-02
- **Supuestos:** [SUPUESTO] D-08, S-01, S-05, S-16, S-33, S-35, CP-01, CP-03, CP-04
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com pagó LUZ-0007 (código 45678905, S/ 200.00) con saldo de S/ 500.00. El pago 0000000123 está PENDIENTE_CONFIRMACION, el saldo es S/ 298.50 y el límite usado es S/ 200.00.
- El tiempo de la fila se cuenta desde que el pago quedó PENDIENTE_CONFIRMACION. Antes de cada fila se restauran estos datos.
- Adanna cerró su sesión.

**Pasos**

1. Configurar la respuesta de la entidad simulada y el minuto de la fila.
2. Esperar o mover el reloj hasta ese minuto.
3. Ingresar otra vez con Adanna y abrir el pago desde el historial (GET /api/v1/pagos/{id}).
4. Revisar el pago, el recibo, el saldo, el límite usado, el buzón simulado de Adanna y los avisos a la entidad.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | 03:00, la entidad confirma | CONFIRMADO, recibo PAGADO, saldo de S/ 298.50 y límite usado de S/ 200.00. "Pago confirmado. Número de operación: 0000000123." |
| F2 | 06:00, la entidad informa que no recibió el pago | REVERTIDO, recibo PENDIENTE, saldo de S/ 500.00 y límite usado de S/ 0.00. "La entidad no confirmó tu pago. Te devolvimos S/ 201.50." |
| F3 | 09:59, la entidad confirma | CONFIRMADO, recibo PAGADO y saldo de S/ 298.50. "Pago confirmado. Número de operación: 0000000123." |
| F4 | 09:59, la entidad todavía no responde | PENDIENTE_CONFIRMACION, recibo EN_PROCESO y saldo de S/ 298.50. "Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos." |
| F5 | 10:00, la entidad sigue sin responder | REVERTIDO, recibo PENDIENTE y saldo de S/ 500.00. "La entidad no confirmó tu pago. Te devolvimos S/ 201.50." [SUPUESTO] S-01 |
| F6 | 10:00 exactos, la confirmación llega en el mismo instante que la reversión | Un solo estado final, REVERTIDO. Recibo PENDIENTE, saldo de S/ 500.00 y 1 aviso a la entidad. [SUPUESTO] S-01, D-08 |
| F7 | 10:01, la entidad confirma un pago revertido en el minuto 10:00 | Sigue REVERTIDO y el saldo sigue en S/ 500.00. Hay 1 aviso a la entidad y 1 registro para revisión de un Supervisor con el número 0000000123. [SUPUESTO] D-08 |
| F8 | Pago iniciado el 2026-03-31 a las 23:58:00 y revertido el 2026-04-01 a las 00:08:05 | REVERTIDO y saldo de S/ 500.00. Se liberan S/ 200.00 del límite del 2026-03-31; el límite del 2026-04-01 no cambia. [SUPUESTO] S-05 |

**En conjunto:** El saldo nunca llega a S/ 701.50, que sería devolver dos veces. Al confirmarse o revertirse llega 1 aviso a adanna.prueba@example.com con el número 0000000123 y el nuevo estado, sin saldo ni nombre del titular. [SUPUESTO] S-16

## TC-20: Ver, buscar y descargar solo los pagos propios, en páginas de 10

- **Historia:** HU-05
- **Criterios:** HU-05 CA1, HU-05 CA2, HU-05 CA3, HU-05 CA9, HU-04 CA1
- **Tipo:** Límite, negativo y seguridad
- **Técnica:** BVA, EP y tabla de decisión
- **Nivel:** API
- **Prioridad:** P2
- **Riesgos:** R-08, R-15
- **Supuestos:** [SUPUESTO] D-12, S-24, S-33, S-36, S-37, CP-03
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com y luis.prueba@example.com tienen sesión activa.
- De F5 a F7, Adanna tiene 2 pagos CONFIRMADO: LUZ-0004 (0000000123, S/ 120.00, del 2026-03-30) y AGU-0001 (0000000124, S/ 45.00, del 2026-03-31).
- De F8 a F10 se usa el identificador interno {id} del pago 0000000123 de Adanna.
- Luis tiene 1 pago CONFIRMADO de LUZ-0002, del 2026-03-31.

**Pasos**

1. Preparar la cantidad de pagos de la fila.
2. Hacer la consulta, la búsqueda o la petición directa de la fila.
3. Anotar el código HTTP, el mensaje, la cantidad de pagos y su orden.
4. Buscar en cada respuesta de Adanna el recibo LUZ-0002 de Luis.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Adanna con 11 pagos, página 1 | HTTP 200, 10 pagos y 2 páginas en total. El más reciente va primero |
| F2 | Adanna con 11 pagos, página 2 | HTTP 200 y 1 pago, el más antiguo |
| F3 | Adanna con 10 pagos, página 1 | HTTP 200, 10 pagos y 1 página en total |
| F4 | Adanna con 0 pagos, página 1 | HTTP 200 y "Todavía no tienes pagos." |
| F5 | Adanna busca entidad LUZ, desde 2026-03-30 hasta 2026-03-30 | HTTP 200 y 1 pago: 0000000123, Luz Andina, LUZ-0004, S/ 120.00, comisión de S/ 1.50, fecha, hora de Lima y estado. [SUPUESTO] D-12, S-24 |
| F6 | Adanna busca entidad LUZ, desde 2026-03-31 hasta 2026-03-31 | HTTP 200 y "No encontramos pagos con esos datos." [SUPUESTO] D-12 |
| F7 | Adanna busca desde 2026-04-01 hasta 2026-03-31 | HTTP 400 y "Revisa las fechas: la inicial no puede ser posterior a la final." [SUPUESTO] S-37 |
| F8 | Luis envía GET /api/v1/pagos/{id} del pago de Adanna | HTTP 404 y "No encontramos ese pago." |
| F9 | Luis envía GET /api/v1/pagos/{id}/constancia del pago de Adanna | HTTP 404 y "No encontramos ese pago." |
| F10 | Sin sesión, GET /api/v1/pagos/{id} del pago de Adanna | HTTP 401 |

**En conjunto:** Ninguna respuesta de Adanna contiene el recibo LUZ-0002 de Luis. F8, F9 y F10 no muestran ningún dato del pago.

## TC-21: Descargar la constancia con datos exactos solo si el pago está confirmado o anulado

- **Historia:** HU-05
- **Criterios:** HU-05 CA4, HU-05 CA5, HU-05 CA6, HU-05 CA7, HU-05 CA8
- **Tipo:** Positivo y negativo
- **Técnica:** EP y tabla de decisión
- **Nivel:** Interfaz
- **Prioridad:** P3
- **Riesgos:** R-13
- **Supuestos:** [SUPUESTO] S-14, S-15, S-17, S-23, S-33, S-36, S-37, CP-03
- **Estado:** No ejecutado

**Precondiciones**

- adanna.prueba@example.com tiene sesión activa y un pago en cada uno de los 6 estados.
- Pago 0000000123, CONFIRMADO: LUZ-0004 de Luz Andina, S/ 120.00 y comisión de S/ 1.50. Inicio 2026-04-01 01:30:00 UTC y confirmación 2026-04-01 01:30:02 UTC.
- Pago 0000000124, ANULADO: AGU-0001 de Aguas del Valle, S/ 45.00 y comisión de S/ 1.50. Inicio 2026-03-31 10:00:00 de Lima y anulación 2026-03-31 11:00:00 de Lima.

**Pasos**

1. Abrir el historial y pedir la constancia del pago de la fila.
2. Si hay archivo, abrirlo y comparar cada dato.
3. Si no hay archivo, anotar el código HTTP y el mensaje.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | CONFIRMADO, 0000000123 | HTTP 200 y un PDF con "0000000123", "Luz Andina", "LUZ-0004", "S/ 120.00", "S/ 1.50", inicio "31/03/2026 20:30:00", confirmación "31/03/2026 20:30:02" y el estado Confirmado, sin la marca "ANULADO". [SUPUESTO] S-17, S-23 |
| F2 | CONFIRMADO, 0000000123, segunda descarga | HTTP 200 y un PDF con el mismo número de operación y los mismos datos |
| F3 | ANULADO, 0000000124 | HTTP 200 y un PDF con "0000000124", la marca "ANULADO" y la fecha y hora de anulación "31/03/2026 11:00:00". [SUPUESTO] S-15 |
| F4 | EN_PROCESO | HTTP 422 y "Solo hay constancia para pagos confirmados o anulados." |
| F5 | RECHAZADO | HTTP 422 y "Solo hay constancia para pagos confirmados o anulados." |
| F6 | PENDIENTE_CONFIRMACION | HTTP 422 y "Solo hay constancia para pagos confirmados o anulados." |
| F7 | REVERTIDO | HTTP 422 y "Solo hay constancia para pagos confirmados o anulados." |

**En conjunto:** Ningún PDF contiene el nombre del titular ni el código de cliente. [SUPUESTO] S-14

## TC-22: Anular solo con rol Supervisor, motivo de 10 a 200 caracteres y pago confirmado

- **Historia:** HU-06
- **Criterios:** HU-06 CA1, HU-06 CA2, HU-06 CA3, HU-06 CA7, HU-06 CA11, HU-06 CA12, HU-06 CA13, HU-06 CA14
- **Tipo:** Positivo, negativo y límite
- **Técnica:** Tabla de decisión y BVA
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-05
- **Supuestos:** [SUPUESTO] D-12, S-13, S-16, S-32, S-33, S-35, S-36, S-37, CP-01, CP-03, CP-05
- **Datos sintéticos:** DS-05, DS-06, DS-07, DS-09, DS-10, DS-11, DS-14, DS-15, DS-17, DS-24
- **Estado:** No ejecutado

**Precondiciones**

- Es el 2026-03-31 a las 15:00:00 de Lima. La entidad simulada acepta la anulación en 1 segundo.
- Adanna pagó hoy a las 10:00:00 LUZ-0008 (código 45678906, 2026-03, S/ 300.00 y comisión de S/ 1.50). El pago 0000000123 está CONFIRMADO, el recibo PAGADO, el saldo de Adanna es S/ 100.00 y su límite usado hoy es S/ 300.00.
- adanna.prueba@example.com, luis.prueba@example.com y supervisor.prueba@example.com tienen sesión activa. Antes de cada fila se restauran estos datos.

**Pasos**

1. En las filas del Supervisor, buscar el número de operación 0000000123.
2. Enviar POST /api/v1/pagos/{id}/anulacion con el usuario y el motivo de la fila. En F1, F2 y F3, directo al servidor.
3. Revisar el código HTTP, el mensaje, el pago, el recibo, el saldo, el límite y el registro.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Sin sesión, motivo "Pago duplicado por error del cliente" | HTTP 401 |
| F2 | Adanna, que hizo el pago, motivo "Pago duplicado por error del cliente" | HTTP 403 y "No tienes permiso para esta operación." |
| F3 | Luis, motivo "Pago duplicado por error del cliente" | HTTP 403 y "No tienes permiso para esta operación." |
| F4 | Supervisor, motivo "Duplicado" (9 letras) | HTTP 400 y "El motivo debe tener entre 10 y 200 caracteres." [SUPUESTO] S-37 |
| F5 | Supervisor, motivo "Duplicado " (9 letras y un espacio al final) | HTTP 400 y "El motivo debe tener entre 10 y 200 caracteres." [SUPUESTO] S-32 |
| F6 | Supervisor, motivo "Cobrodoble" (10 letras) | HTTP 200 y "Pago anulado. Se devolvieron S/ 301.50 al cliente." |
| F7 | Supervisor, motivo de 200 letras "a" | HTTP 200 y "Pago anulado. Se devolvieron S/ 301.50 al cliente." |
| F8 | Supervisor, motivo de 201 letras "a" | HTTP 400 y "El motivo debe tener entre 10 y 200 caracteres." |
| F9 | Supervisor, motivo "Pago duplicado por error del cliente", con el pago en PENDIENTE_CONFIRMACION | HTTP 422 y "Solo se pueden anular pagos confirmados." El pago sigue PENDIENTE_CONFIRMACION |

**En conjunto:** En F6 y F7 el pago queda ANULADO, el recibo PENDIENTE, el saldo en S/ 401.50 y el límite usado en S/ 0.00; llega 1 aviso al correo de Adanna ([SUPUESTO] S-16). En las demás no se devuelve dinero. El registro guarda cada anulación y cada intento rechazado con fecha, hora de Lima y resultado; con el Supervisor y el motivo en F6 y F7.

## TC-23: Anular solo dentro del plazo y empezando por el recibo más nuevo

- **Historia:** HU-06
- **Criterios:** HU-06 CA4, HU-06 CA5, HU-06 CA6, HU-06 CA8
- **Tipo:** Límite y negativo
- **Técnica:** BVA y tabla de decisión
- **Nivel:** API
- **Prioridad:** P2
- **Riesgos:** R-11
- **Supuestos:** [SUPUESTO] D-07, D-10, S-27, S-28, S-33, S-39, S-40, CP-01, CP-03
- **Estado:** No ejecutado

**Precondiciones**

- supervisor.prueba@example.com tiene sesión activa. La entidad simulada acepta la anulación en 1 segundo, salvo en F8.
- Adanna pagó LUZ-0008 (código 45678906, 2026-03, vence 2026-04-15, S/ 300.00). El pago 0000000123 está CONFIRMADO en la fecha de la fila.
- De F1 a F8 no hay otro recibo en el código. De F9 a F11 existe LUZ-0009 (mismo código, 2026-04, vence 2026-05-15, S/ 80.00) en el estado de la fila.
- Motivo: "Pago duplicado por error del cliente".

**Pasos**

1. Preparar las fechas del pago y el estado de LUZ-0009 según la fila.
2. Poner el reloj en la hora del pedido y enviar POST /api/v1/pagos/{id}/anulacion.
3. Revisar el código HTTP, el mensaje y el estado del pago.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 21:59:59 | HTTP 200 y pago ANULADO |
| F2 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 22:00:00 | HTTP 422 y "El plazo para anular este pago terminó." Pago CONFIRMADO |
| F3 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 22:00:01 | HTTP 422 y "El plazo para anular este pago terminó." Pago CONFIRMADO |
| F4 | Confirmado 2026-03-31 10:00:02; pedido 2026-04-01 09:00:00 | HTTP 422 y "El plazo para anular este pago terminó." Pago CONFIRMADO |
| F5 | Iniciado 2026-03-31 21:59:58 y confirmado 22:00:03; pedido 2026-04-01 09:00:00 | HTTP 200 y pago ANULADO. [SUPUESTO] S-28 |
| F6 | Iniciado 2026-03-31 22:00:00 y confirmado 22:00:02; pedido 2026-04-01 21:59:59 | HTTP 200 y pago ANULADO. [SUPUESTO] D-07 |
| F7 | Iniciado 2026-03-31 22:00:00 y confirmado 22:00:02; pedido 2026-04-01 22:00:00 | HTTP 422 y "El plazo para anular este pago terminó." Pago CONFIRMADO. [SUPUESTO] D-07, S-40 |
| F8 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 21:59:58; la entidad acepta a las 22:00:02 | HTTP 200 y pago ANULADO. [SUPUESTO] S-27 |
| F9 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 15:00:00; LUZ-0009 PAGADO | HTTP 422 y "Primero anula el pago del recibo de 2026-04." Pago CONFIRMADO. [SUPUESTO] D-10 |
| F10 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 15:00:00; LUZ-0009 EN_PROCESO | HTTP 422 y "El recibo de 2026-04 está en proceso. Espera a que se resuelva." Pago CONFIRMADO. [SUPUESTO] S-39 |
| F11 | Confirmado 2026-03-31 10:00:02; pedido 2026-03-31 15:00:00; LUZ-0009 PENDIENTE | HTTP 200 y pago ANULADO |

**En conjunto:** En las filas con HTTP 200 el recibo LUZ-0008 vuelve a PENDIENTE. En las filas con HTTP 422 sigue PAGADO y no se devuelve dinero.

## TC-24: Devolver el dinero solo si la entidad acepta la anulación en 5 segundos

- **Historia:** HU-06
- **Criterios:** HU-06 CA9, HU-06 CA10, HU-06 CA11, HU-06 CA13
- **Tipo:** Límite y negativo
- **Técnica:** BVA y tabla de decisión
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-05
- **Supuestos:** [SUPUESTO] D-09, S-33, S-34, S-37, S-39, CP-01, CP-03
- **Estado:** No ejecutado

**Precondiciones**

- Es el 2026-03-31 a las 15:00:00 de Lima y supervisor.prueba@example.com tiene sesión activa.
- Adanna pagó hoy a las 10:00:00 LUZ-0008 (código 45678906, S/ 300.00 y comisión de S/ 1.50). El pago 0000000123 está CONFIRMADO, el recibo PAGADO y el saldo de Adanna es S/ 100.00. Antes de cada fila se restauran estos datos.
- Motivo: "Pago duplicado por error del cliente".

**Pasos**

1. Configurar la respuesta de la entidad simulada según la fila.
2. Enviar POST /api/v1/pagos/{id}/anulacion con el motivo.
3. Revisar el código HTTP, el mensaje, el pago, el recibo, el saldo, los avisos a la entidad y el registro.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Acepta a los 4.9 segundos | HTTP 200 y "Pago anulado. Se devolvieron S/ 301.50 al cliente." Pago ANULADO, recibo PENDIENTE y saldo de S/ 401.50 |
| F2 | Acepta a los 5.0 segundos | HTTP 200 y "Pago anulado. Se devolvieron S/ 301.50 al cliente." Pago ANULADO, recibo PENDIENTE y saldo de S/ 401.50. [SUPUESTO] S-34 |
| F3 | No contesta en 5 segundos y acepta en el segundo 5.1 | HTTP 503 y "La entidad no respondió. El pago sigue confirmado." Pago CONFIRMADO, recibo PAGADO y saldo de S/ 100.00. Hay 1 aviso a la entidad y 1 registro para revisión de un Supervisor. [SUPUESTO] D-09, S-39 |
| F4 | No acepta, en 1 segundo | HTTP 422 y "La entidad no aceptó la anulación. El pago sigue confirmado." Pago CONFIRMADO, recibo PAGADO y saldo de S/ 100.00. [SUPUESTO] D-09 |
| F5 | Da error 500 en 1 segundo | HTTP 503 y "La entidad no respondió. El pago sigue confirmado." Pago CONFIRMADO, recibo PAGADO y saldo de S/ 100.00. [SUPUESTO] D-09 |

**En conjunto:** El registro guarda el Supervisor, la fecha, la hora de Lima, el motivo y el resultado en todas las filas.

## TC-25: Devolver el dinero una sola vez si el mismo pago se anula dos veces

- **Historia:** HU-06
- **Criterios:** HU-06 CA3, HU-06 CA11, HU-06 CA12, HU-06 CA13
- **Tipo:** Concurrencia
- **Técnica:** Tabla de decisión
- **Nivel:** API
- **Prioridad:** P1
- **Riesgos:** R-05
- **Supuestos:** [SUPUESTO] S-33, S-37, CP-01, CP-03
- **Estado:** No ejecutado

**Precondiciones**

- Es el 2026-03-31 a las 15:00:00 de Lima. La entidad simulada acepta la anulación en 1 segundo.
- supervisor.prueba@example.com y supervisor2.prueba@example.com (Supervisores) tienen sesión activa.
- Adanna pagó hoy a las 10:00:00 LUZ-0008 (código 45678906, S/ 300.00 y comisión de S/ 1.50). El pago 0000000123 está CONFIRMADO, el saldo de Adanna es S/ 100.00 y su límite usado hoy es S/ 300.00. Antes de cada fila se restauran estos datos.
- Motivo: "Pago duplicado por error del cliente".

**Pasos**

1. Enviar los 2 pedidos de anulación como indica la fila.
2. Anotar los dos códigos HTTP y mensajes.
3. Contar las devoluciones y revisar el pago, el saldo, el límite y el registro.

**Datos y resultado esperado**

| Fila | Datos | Resultado esperado |
|---|---|---|
| F1 | Los dos Supervisores envían la anulación en el mismo instante | Uno recibe HTTP 200 y el otro HTTP 422 con "Solo se pueden anular pagos confirmados." |
| F2 | supervisor.prueba@example.com hace doble clic en "Anular" (menos de 100 ms) | Un pedido recibe HTTP 200 y, si sale un segundo pedido, HTTP 422 con "Solo se pueden anular pagos confirmados." |
| F3 | La anulación se aceptó, pero se cortó la red antes de la respuesta; supervisor.prueba@example.com vuelve a pulsar "Anular" | HTTP 422 y "Solo se pueden anular pagos confirmados." |

**En conjunto:** El pago queda ANULADO con 1 sola devolución de S/ 301.50: saldo de S/ 401.50, no S/ 703.00. El límite usado baja una vez, de S/ 300.00 a S/ 0.00. Cada pedido recibido queda registrado.

---

# 6. Cobertura

**Resumen:** de los 81 criterios, 54 tienen cobertura total, 21 parcial y 6 quedan sin cubrir. Total significa que la regla del criterio se comprueba con sus límites principales, no que se prueben todos sus escenarios.

| Historia | Casos principales | Criterios | Total | Parcial | Sin cubrir |
|---|---|---|---|---|---|
| HU-01 | 3 (TC-01 a TC-03) | 11 | 7 | 2 | 2 |
| HU-02 | 3 (TC-04 a TC-06) | 14 | 8 | 4 | 2 |
| HU-03 | 10 (TC-07 a TC-16) | 21 | 16 | 4 | 1 |
| HU-04 | 3 (TC-17 a TC-19) | 11 | 8 | 3 | 0 |
| HU-05 | 2 (TC-20 a TC-21) | 10 | 6 | 3 | 1 |
| HU-06 | 4 (TC-22 a TC-25) | 14 | 9 | 5 | 0 |

## 6.1 Detalle por criterio

| Criterio | Cobertura | Casos | Qué falta |
|---|---|---|---|
| HU-01 CA1 | Total | TC-01 | - |
| HU-01 CA2 | Total | TC-01 | - |
| HU-01 CA3 | Total | TC-02 | - |
| HU-01 CA4 | Total | TC-02 | - |
| HU-01 CA5 | Total | TC-02 | - |
| HU-01 CA6 | Total | TC-03 | - |
| HU-01 CA7 | Total | TC-03 | - |
| HU-01 CA8 | Parcial | TC-01 | Solo el ingreso del Supervisor; no su bloqueo ni su vencimiento de sesión |
| HU-01 CA9 | Parcial | TC-06 | Dos sesiones a la vez sí; que el bloqueo no corte una sesión abierta, no |
| HU-01 CA10 | Sin cubrir | - | Registro de ingresos fallidos sin la contraseña |
| HU-01 CA11 | Sin cubrir | - | La recuperación de contraseña está fuera de la entrega; no hay nada que probar |
| HU-02 CA1 | Parcial | TC-04 | En AGU y EDU solo se prueba un largo inválido |
| HU-02 CA2 | Total | TC-04, TC-05 | - |
| HU-02 CA3 | Parcial | TC-05 | No se prueba el empate de vencimientos |
| HU-02 CA4 | Parcial | TC-05 | Se prueba la espera de 5 segundos; no se mide el tiempo de 3.0 s en el percentil 95 |
| HU-02 CA5 | Parcial | TC-05 | No se prueban nombres de empresas ni con apóstrofe; se exploran en el Charter 2 |
| HU-02 CA6 | Total | TC-05 | - |
| HU-02 CA7 | Total | TC-05 | - |
| HU-02 CA8 | Total | TC-06 | - |
| HU-02 CA9 | Total | TC-06 | - |
| HU-02 CA10 | Total | TC-08 | - |
| HU-02 CA11 | Total | TC-05 | - |
| HU-02 CA12 | Total | TC-05, TC-15 | - |
| HU-02 CA13 | Sin cubrir | - | Dos consultas seguidas con respuestas en desorden; se explora en el Charter 2 |
| HU-02 CA14 | Sin cubrir | - | Código de cliente enmascarado en los registros |
| HU-03 CA1 | Total | TC-15, TC-18 | - |
| HU-03 CA2 | Total | TC-07 | - |
| HU-03 CA3 | Total | TC-07, TC-16 | - |
| HU-03 CA4 | Total | TC-08, TC-11 | - |
| HU-03 CA5 | Total | TC-11 | - |
| HU-03 CA6 | Total | TC-12 | - |
| HU-03 CA7 | Total | TC-09, TC-12, TC-13, TC-19 | - |
| HU-03 CA8 | Total | TC-13 | - |
| HU-03 CA9 | Parcial | TC-09, TC-10, TC-16 | No se prueba usar el mismo código en dos pagos; se explora en el Charter 1 |
| HU-03 CA10 | Parcial | TC-09, TC-10 | Se prueba el vencimiento; el abandono se explora en el Charter 1 |
| HU-03 CA11 | Total | TC-10 | - |
| HU-03 CA12 | Total | TC-16 | - |
| HU-03 CA13 | Total | TC-14, TC-18 | - |
| HU-03 CA14 | Total | TC-14 | - |
| HU-03 CA15 | Total | TC-07, TC-17 | - |
| HU-03 CA16 | Parcial | TC-17 | No se prueba el rechazo porque el monto cambió en la entidad |
| HU-03 CA17 | Total | TC-17 | - |
| HU-03 CA18 | Sin cubrir | - | Pago en 3.0 s o menos en el percentil 95; necesita una medición con 100 pagos |
| HU-03 CA19 | Total | TC-16 | - |
| HU-03 CA20 | Total | TC-07, TC-10, TC-13 | - |
| HU-03 CA21 | Parcial | TC-16 | Se prueba una combinación: rol antes que formato |
| HU-04 CA1 | Parcial | TC-19, TC-20 | Se revisan 3 de los 6 estados en el detalle del pago |
| HU-04 CA2 | Total | TC-17 | - |
| HU-04 CA3 | Parcial | TC-17 | Se prueban el error 500 y el monto distinto; no el corte de conexión ni otro recibo |
| HU-04 CA4 | Total | TC-18 | - |
| HU-04 CA5 | Total | TC-19 | - |
| HU-04 CA6 | Total | TC-19 | - |
| HU-04 CA7 | Total | TC-19 | - |
| HU-04 CA8 | Parcial | TC-19 | No se fuerzan dos procesos de reversión a la vez; se explora en el Charter 1 |
| HU-04 CA9 | Total | TC-19 | - |
| HU-04 CA10 | Total | TC-19 | - |
| HU-04 CA11 | Total | TC-19 | - |
| HU-05 CA1 | Parcial | TC-20 | No se prueba el empate de fecha y hora |
| HU-05 CA2 | Parcial | TC-20 | No se comprueban las filas de los 6 estados |
| HU-05 CA3 | Parcial | TC-20 | No se prueban una entidad inválida ni un pago que cruza la medianoche |
| HU-05 CA4 | Total | TC-21 | - |
| HU-05 CA5 | Total | TC-21 | - |
| HU-05 CA6 | Total | TC-21 | - |
| HU-05 CA7 | Total | TC-21 | - |
| HU-05 CA8 | Total | TC-21 | - |
| HU-05 CA9 | Total | TC-20 | - |
| HU-05 CA10 | Sin cubrir | - | Uso desde 360 px de ancho; se explora en el Charter 2 |
| HU-06 CA1 | Total | TC-22 | - |
| HU-06 CA2 | Parcial | TC-22 | No se prueban números de operación con formato inválido ni inexistentes |
| HU-06 CA3 | Parcial | TC-22, TC-25 | Se prueban CONFIRMADO, PENDIENTE_CONFIRMACION y ANULADO; no los otros 3 estados |
| HU-06 CA4 | Total | TC-23 | - |
| HU-06 CA5 | Total | TC-23 | - |
| HU-06 CA6 | Total | TC-23 | - |
| HU-06 CA7 | Parcial | TC-22 | El motivo con código `<script>` se explora en el Charter 2 |
| HU-06 CA8 | Total | TC-23 | - |
| HU-06 CA9 | Total | TC-24 | - |
| HU-06 CA10 | Total | TC-24 | - |
| HU-06 CA11 | Total | TC-22, TC-24, TC-25 | - |
| HU-06 CA12 | Parcial | TC-22, TC-25 | No se prueba la anulación hecha al día siguiente |
| HU-06 CA13 | Total | TC-22, TC-24, TC-25 | - |
| HU-06 CA14 | Parcial | TC-22 | Se prueba el aviso; no el pago nuevo del recibo anulado |

---

# 7. Contradicciones y vacíos en las fuentes

Ninguno se resolvió en silencio. La última columna dice cómo lo tratan los casos mientras el Product Owner decide.

| ID | Qué se encontró | Dónde | Cómo lo tratan los casos |
|---|---|---|---|
| V-01 | RF-20 solo permite anular el mismo día y antes de las 22:00. D-07 y S-28 permiten anular al día siguiente los pagos confirmados desde las 22:00. La auditoría (HU06-EC-05) todavía espera el rechazo | RF-20, HU-06 CA4 y CA5 | TC-23 F5, F6 y F7 siguen las historias, con [SUPUESTO] |
| V-02 | La lista de requerimientos 1.1 solo trae D-01 a D-05. D-06 a D-13 están en las historias, pero no en esa lista | `02_requerimientos_PagaRuna.md` | Se marcan [SUPUESTO] hasta que el negocio las valide |
| V-03 | El orden de revisión del pago (S-38) no ubica la regla "Llegaste al máximo de verificaciones fallidas de hoy". HU-06 no define ningún orden para la anulación | HU-03 CA21, HU-06 | En esas reglas, cada fila incumple una sola |
| V-04 | RF-22 pide registrar quién hizo cada intento rechazado, pero un intento sin sesión no tiene usuario | RF-22, escenario "Permiso para anular" de HU-06 | TC-22 F1 exige fecha y resultado, no usuario |
| V-05 | LUZ-0001 vale S/ 90.00 en HU-02 y HU-03, y S/ 120.00 en HU-05 | Escenarios de las historias | LUZ-0001 queda en S/ 90.00. Para S/ 120.00 se usa LUZ-0004 |
| V-06 | El orden de pago habla del "mismo código de cliente", sin decir si dos entidades con el mismo número cuentan como uno. LUZ y AGU usan 45678901 | RF-08, HU-03 CA5 | Los casos no mezclan recibos del mismo número en dos entidades al pagar |
| V-07 | Tras una confirmación tardía, el recibo queda PENDIENTE en PagaRuna y pagado en la entidad. Eso choca con mostrar la misma deuda que la entidad, y nadie define cuándo se corrige | D-08, HU-02 criterio de negocio 1 | TC-17 F7 comprueba el pago y el saldo; no fija el estado del recibo |
| V-08 | HU-04 muestra 6 estados, pero solo define el texto de 3. Tampoco hay pantalla ni ruta para la "revisión de un Supervisor" | HU-04 CA1 y CA9, HU-06 CA10 | Se comprueba que exista el registro, no dónde se ve |
| V-09 | RNF-02 (99.5 % de pagos exitosos), RNF-05 (contraseñas con hash) y RNF-08 (Chrome y Edge) no tienen criterio de aceptación. RNF-08 no aparece en ninguna historia | Requerimientos no funcionales | Sin caso. Figuran como riesgo residual en la estrategia |
| V-10 | No se define qué pasa si la misma `Idempotency-Key` llega con el mismo recibo y otro monto | RF-14, S-19 | Sin caso; se explora en el Charter 1 |
| V-11 | La pantalla usa "S/ 5,000.00" y otros textos "S/ 5000.00". No se dice cómo van los miles dentro de los mensajes | HU-03 | Los mensajes con montos usan cifras menores a S/ 1,000.00 |
| V-12 | El texto "Tu sesión terminó. Ingresa de nuevo." es para sesiones vencidas o cerradas. No hay texto para quien nunca ingresó | Tablas de mensajes | Las filas "Sin sesión" solo exigen HTTP 401 |

# Estrategia de Pruebas Basada en Riesgos: PagaRuna

**Sistema:** canal web de pago de recibos | **Equipo:** QA | **Fase:** 3, priorización por riesgo

**Contenido:** 1. Contexto · 2. Cómo se calcula el riesgo · 3. Matriz de riesgos · 4. Prioridad y tiempo por caso · 5. Reparto de las 16 horas · 6. Riesgo residual · 7. Criterios Go / No-Go · 8. Mensaje para aprobación

---

# 1. Contexto

- **Alcance:** HU-01 a HU-06, con los 25 casos de `4_Casos_Prueba/casos_prueba.md` y los 2 charters de `6_Exploratorios/escenarios_exploratorios.md`.
- **Tiempo disponible:** 16 horas para probar [SUPUESTO].
- **Estado:** ningún caso se ejecutó. Este documento no da un veredicto; define cómo se decidirá.
- **Antecedentes que más pesan:** cobros dobles (INC-01, INC-02) y cobro con recibo pendiente (INC-03).

---

# 2. Cómo se calcula el riesgo

**Riesgo = Impacto x Probabilidad**, de 1 a 25 puntos.

| Puntos | Impacto: qué pasa si falla | Probabilidad: qué tan fácil es que falle |
|---|---|---|
| 5 | Se pierde dinero o se exponen datos personales | Ya falló antes, o depende de la entidad y de tiempos exactos |
| 4 | Una función importante queda mal y no hay otra forma de hacerla | Varias reglas a la vez, o pedidos simultáneos |
| 3 | Falla importante, pero con una salida temporal | Pocas reglas, con límites o combinaciones |
| 2 | Molestia en una función secundaria | Regla simple y conocida |
| 1 | Detalle visual | Sin cambios ni dependencias |

| Puntaje | Nivel | Prioridad | Cómo se prueba |
|---|---|---|---|
| 16 a 25 | Crítico | P1 | A fondo: límites, negativos, concurrencia y seguridad |
| 10 a 15 | Alto | P2 | Flujo principal y alternativos clave |
| 5 a 9 | Medio | P3 | Flujo principal y errores más comunes |
| 1 a 4 | Bajo | P4 | Revisión rápida |

Los puntajes de probabilidad son una estimación de QA con los incidentes, las reglas y las dependencias conocidas. Se revisan cuando haya resultados. Los casos P1 deben automatizarse para las siguientes entregas; ese trabajo no entra en las 16 horas.

---

# 3. Matriz de riesgos

| ID | Riesgo | Historias | Impacto | Probabilidad | Riesgo (I x P) | Prioridad | Casos | Por qué ese puntaje |
|---|---|---|---|---|---|---|---|---|
| R-01 | Se cobra dos veces el mismo recibo | HU-03, HU-04 | 5 | 5 | 25 | P1 | TC-14, TC-15, TC-18 | Impacto: pérdida directa; la meta es 0 %. Probabilidad: ya pasó en INC-01 e INC-02 |
| R-02 | Se cobra sin confirmación, o el dinero no vuelve o vuelve dos veces | HU-04, HU-03 | 5 | 5 | 25 | P1 | TC-17, TC-18, TC-19 | Impacto: el cliente o PagaRuna pierde S/ 201.50 en un pago de S/ 200.00. Probabilidad: ya pasó en INC-03 y depende de la entidad |
| R-03 | El saldo queda negativo o se supera el límite diario | HU-03 | 5 | 4 | 20 | P1 | TC-12, TC-13 | Impacto: se paga dinero que no existe o más de S/ 3,000.00. Probabilidad: pagos simultáneos, cambio de día y reserva |
| R-04 | Se paga sin permiso, sin código o por un monto alterado | HU-03 | 5 | 4 | 20 | P1 | TC-16 | Impacto: robo de saldo o deuda de S/ 480.00 saldada con S/ 1.00. Probabilidad: muchas reglas en el servidor y un orden fijo |
| R-05 | Una anulación devuelve dinero a quien no debe, sin la entidad o dos veces | HU-06 | 5 | 4 | 20 | P1 | TC-22, TC-24, TC-25 | Impacto: PagaRuna pierde S/ 301.50 por pago y hay riesgo de fraude. Probabilidad: rol, entidad y pedidos a la vez |
| R-06 | El código de verificación se acepta vencido, tras 3 errores o no se pide | HU-03 | 5 | 3 | 15 | P2 | TC-09, TC-10 | Impacto: pagos altos sin control. Probabilidad: 3 límites claros, sin pagos simultáneos |
| R-07 | Se exponen nombres o se buscan deudas ajenas en masa | HU-02 | 5 | 3 | 15 | P2 | TC-05, TC-06 | Impacto: datos personales. Probabilidad: ya hubo consultas sin límite; ahora hay 2 topes y máscara |
| R-08 | Un cliente ve o descarga pagos de otro | HU-05, HU-04 | 5 | 3 | 15 | P2 | TC-20 | Impacto: datos personales y financieros. Probabilidad: basta cambiar el id si el servidor no lo revisa |
| R-09 | Se usa una cuenta ajena porque el bloqueo o la sesión fallan | HU-01 | 5 | 3 | 15 | P2 | TC-02, TC-03 | Impacto: uso del saldo del cliente. Probabilidad: 2 límites de 15 minutos y mismo trato a correos que no existen |
| R-10 | No se respeta el orden de pago o un recibo bloquea a los demás | HU-03 | 4 | 3 | 12 | P2 | TC-11 | Impacto: el cliente no puede pagar por la web. Probabilidad: 7 combinaciones, 4 con supuestos |
| R-11 | Se anula fuera de plazo o se impide una anulación válida | HU-06 | 4 | 3 | 12 | P2 | TC-23 | Impacto: un error de pago queda sin corrección. Probabilidad: el corte de las 22:00 cruza de día |
| R-12 | Un pago normal cobra un total equivocado o acepta montos fuera de rango | HU-03, HU-02 | 5 | 2 | 10 | P2 | TC-07, TC-08 | Impacto: cobro incorrecto a todos. Probabilidad: suma simple y 2 límites fijos |
| R-13 | La constancia sale con datos u hora equivocados, o para un pago que no vale | HU-05 | 3 | 3 | 9 | P3 | TC-21 | Impacto: la entidad puede no aceptarla; el historial sirve de apoyo. Probabilidad: cambio de UTC a Lima y 6 estados |
| R-14 | Un cliente no puede ingresar o el mensaje revela su correo | HU-01 | 4 | 2 | 8 | P3 | TC-01 | Impacto: sin ingreso no se usa el canal. Probabilidad: función simple y conocida |
| R-15 | El historial oculta pagos o la búsqueda da resultados errados | HU-05 | 3 | 2 | 6 | P3 | TC-20 | Impacto: el cliente puede creer que no pagó. Probabilidad: páginas de 10 y 2 filtros |
| R-16 | Se aceptan códigos de cliente mal escritos | HU-02 | 2 | 2 | 4 | P4 | TC-04 | Impacto: una consulta inútil, sin cobro. Probabilidad: validación simple de 8 o 10 dígitos |

Totales: 5 riesgos P1, 7 riesgos P2, 3 riesgos P3 y 1 riesgo P4.

---

# 4. Prioridad y tiempo por caso

Cada caso toma la prioridad de su riesgo más alto. Los casos se ejecutan en este orden, por riesgo y no por número.

| Orden | Caso | Historia | Riesgos | Puntaje | Prioridad | Minutos |
|---|---|---|---|---|---|---|
| 1 | TC-14 | HU-03 | R-01 | 25 | P1 | 35 |
| 2 | TC-15 | HU-03 | R-01 | 25 | P1 | 35 |
| 3 | TC-17 | HU-04 | R-02 | 25 | P1 | 40 |
| 4 | TC-18 | HU-04 | R-01, R-02 | 25 | P1 | 25 |
| 5 | TC-19 | HU-04 | R-02 | 25 | P1 | 45 |
| 6 | TC-13 | HU-03 | R-03 | 20 | P1 | 20 |
| 7 | TC-12 | HU-03 | R-03 | 20 | P1 | 35 |
| 8 | TC-16 | HU-03 | R-04 | 20 | P1 | 45 |
| 9 | TC-22 | HU-06 | R-05 | 20 | P1 | 40 |
| 10 | TC-24 | HU-06 | R-05 | 20 | P1 | 35 |
| 11 | TC-25 | HU-06 | R-05 | 20 | P1 | 20 |
| 12 | TC-09 | HU-03 | R-06 | 15 | P2 | 25 |
| 13 | TC-10 | HU-03 | R-06 | 15 | P2 | 30 |
| 14 | TC-05 | HU-02 | R-07 | 15 | P2 | 20 |
| 15 | TC-06 | HU-02 | R-07 | 15 | P2 | 15 |
| 16 | TC-20 | HU-05 | R-08, R-15 | 15 | P2 | 25 |
| 17 | TC-02 | HU-01 | R-09 | 15 | P2 | 25 |
| 18 | TC-03 | HU-01 | R-09 | 15 | P2 | 20 |
| 19 | TC-11 | HU-03 | R-10 | 12 | P2 | 25 |
| 20 | TC-23 | HU-06 | R-11 | 12 | P2 | 30 |
| 21 | TC-07 | HU-03 | R-12 | 10 | P2 | 15 |
| 22 | TC-08 | HU-03 | R-12 | 10 | P2 | 25 |
| 23 | TC-21 | HU-05 | R-13 | 9 | P3 | 15 |
| 24 | TC-01 | HU-01 | R-14 | 8 | P3 | 15 |
| 25 | TC-04 | HU-02 | R-16 | 4 | P4 | 15 |

| Prioridad | Casos | Minutos | Horas |
|---|---|---|---|
| P1 | 11 | 375 | 6.25 |
| P2 | 11 | 255 | 4.25 |
| P3 | 2 | 30 | 0.50 |
| P4 | 1 | 15 | 0.25 |
| **Total** | **25** | **675** | **11.25** |

---

# 5. Reparto de las 16 horas

| Orden | Actividad | Horas | Para qué |
|---|---|---|---|
| 1 | Preparar ambiente, cuentas, recibos, reloj y entidad simulada | 1.00 | Sin esto los casos quedan BLOCKED |
| 2 | Ejecutar los 11 casos P1 | 6.25 | R-01 a R-05 |
| 3 | Charter 1 (45 minutos) | 0.75 | R-01, R-02, R-03 y R-06 |
| 4 | Ejecutar los 11 casos P2 | 4.25 | R-06 a R-12 |
| 5 | Charter 2 (45 minutos) | 0.75 | R-04, R-05, R-07, R-08 y R-09 |
| 6 | Ejecutar los 2 casos P3 | 0.50 | R-13 y R-14 |
| 7 | Ejecutar el caso P4 | 0.25 | R-16 |
| 8 | Volver a probar los defectos corregidos, primero los P1 | 1.50 | Confirmar las correcciones |
| 9 | Ordenar evidencias y cerrar el reporte | 0.75 | Dar el veredicto Go / No-Go |
| | **Total** | **16.00** | |

- **Esfuerzo en P1 y P2:** 6.25 + 4.25 + 1.50 de charters = 12.00 horas, el 75 % del total. Está dentro de la meta de 65 % a 80 %.
- **Corte sugerido:** los puntos 1 a 3 suman 8.00 horas y los puntos 4 a 9 suman otras 8.00.
- **Condiciones de los tiempos [SUPUESTO]:** son estimaciones. Necesitan peticiones HTTP ya preparadas y que los datos se restauren de forma automática. Sin el reloj ajustable (CP-01), las esperas de 10 y 15 minutos no caben en este plan.
- **Si falta tiempo:** se recorta en este orden: TC-04, TC-21, TC-01 y, al final, los P2 de menor puntaje. Los casos P1 y los charters no se recortan. Todo recorte se informa como riesgo asumido.

---

# 6. Riesgo residual

Lo que queda sin probar o probado a medias con 25 casos y 16 horas:

| Qué queda fuera | Referencia | Por qué importa | Propuesta |
|---|---|---|---|
| Pago en 3.0 s o menos en el percentil 95 | HU-03 CA18, RNF-01 | Es un objetivo del negocio | Medir 100 pagos aparte, antes del pase a producción |
| 99.5 % de pagos exitosos | RNF-02 | Es un objetivo del negocio y no tiene criterio de aceptación | Medirlo junto con el punto anterior |
| Consulta de deuda en 3.0 s o menos en el percentil 95 | HU-02 CA4, [SUPUESTO] D-13 | Reemplaza a "rápido" | Medirla junto con los pagos |
| Registros sin contraseñas y con el código de cliente enmascarado | HU-01 CA10, HU-02 CA14 | Datos personales en los registros | Revisar los registros en una hora adicional |
| Contraseñas guardadas con hash | RNF-05 | No se ve desde la web | Desarrollo lo demuestra en una revisión de código |
| Uso desde 360 px | HU-05 CA10, RNF-07 | Solo se explora unos minutos | Charter 2; ampliar si hay hallazgos |
| Chrome y Edge | RNF-08 | Solo se explora unos minutos | Charter 1; los casos se ejecutan en Chrome [SUPUESTO] |
| Dos consultas seguidas con respuestas en desorden | HU-02 CA13 | Se podría pagar el recibo de otra persona | Charter 2 |
| Criterios con cobertura parcial | Sección 6.1 de los casos | Quedan combinaciones sin probar | Agregar casos si un defecto aparece cerca |

Los riesgos P3 y P4 tienen solo 0.75 horas. Se acepta que sus defectos menores aparezcan después.

---

# 7. Criterios Go / No-Go

**GO.** Se deben cumplir todos:

1. Los 11 casos P1 ejecutados y los 11 en PASSED, con evidencia.
2. Los 11 casos P2 ejecutados y al menos 10 en PASSED. El que falle no puede ser de severidad Alta.
3. Los 3 casos P3 y P4 ejecutados. Si alguno falla, tiene una salida temporal y fecha de corrección.
4. Los 2 charters ejecutados, sin defectos abiertos de severidad Alta.
5. Cero cobros dobles, cero saldos negativos y cero devoluciones dobles en todas las pruebas.
6. 100 % de los pagos sin confirmar resueltos en 10:00 minutos o menos.
7. El negocio validó los supuestos que deciden quién pierde dinero: D-08, D-09, S-01, S-05 y S-06.
8. El tiempo de pago se midió y cumple 3.0 s o menos en el percentil 95 (RNF-01). Esta medición va fuera de las 16 horas.

**NO-GO.** Basta con uno:

1. Un caso P1 en FAILED o BLOCKED.
2. Dos o más casos P2 en FAILED (más del 10 %), o uno de severidad Alta.
3. Un cobro doble, un saldo negativo, una devolución doble o un pago sin final a los 10:00 minutos, en cualquier prueba.
4. Datos personales o pagos de otro cliente visibles.
5. Un caso P2 en BLOCKED, salvo que el Product Owner acepte el riesgo por escrito.

**GO con condiciones:** el Product Owner decide por escrito, con responsable y fecha, si solo faltan los puntos 3, 7 u 8 del GO, o si acepta el riesgo de un caso P2 en BLOCKED. Cualquier otro incumplimiento del GO es NO-GO.

| Regla de medición | Detalle |
|---|---|
| PASSED | Pasan todas las filas del caso y hay evidencia |
| FAILED | Al menos una fila da un resultado distinto al esperado |
| BLOCKED | No se pudo ejecutar una fila, y ninguna falló |
| Veredicto actual | Sin veredicto: 0 de 25 casos ejecutados |

---

# 8. Mensaje para aprobación

> Proponemos probar PagaRuna en 16 horas [SUPUESTO], con 25 casos y 2 sesiones exploratorias. El 75 % del tiempo va a los riesgos críticos y altos: cobros dobles, pagos sin confirmar, saldo y límite, permisos y anulaciones. No entran en ese tiempo la medición de velocidad del pago, la de pagos exitosos ni la revisión completa de los registros. Un solo fallo en un caso crítico detiene la salida. Para decidir necesitamos que el negocio valide antes los supuestos D-08, D-09, S-01, S-05 y S-06. ¿Aprueban este alcance y el riesgo que queda?

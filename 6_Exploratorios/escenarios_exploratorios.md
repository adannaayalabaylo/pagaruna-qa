# Escenarios Exploratorios: PagaRuna

**Sistema:** canal web de pago de recibos | **Equipo:** QA | **Fase:** 4, pruebas exploratorias por sesiones (SBTM)

**Estado:** las 2 sesiones se ejecutaron el 2026-12-16. Se exploraron las 14 hipótesis. Hay 8 hallazgos: 0 Bug, 4 Duda y 4 UX.

**Contenido:** 1. Charters · 2. Personas · 3. Matriz SFDPOT · 4. Hojas de sesión

Los códigos R-XX son de `5_Riesgos/estrategia_riesgos.md`. Los códigos HU, V-XX, CP-XX y los datos de prueba son de `4_Casos_Prueba/casos_prueba.md`. Los charters buscan lo que los 25 casos no prueban.

---

# 1. Charters

## Charter 1: Pagar con una conexión inestable

> **Explorar** el pago de un recibo y la espera a la entidad **con** un cliente impaciente y otro con red inestable, varias pestañas y la entidad simulada con demoras **para descubrir** cobros dobles, dinero retenido, devoluciones repetidas o recibos que quedan en proceso para siempre.

| Dato | Detalle |
|---|---|
| Duración | 45 minutos: 5 de preparación, 35 de exploración y 5 de notas |
| Riesgos | R-01 (P1), R-02 (P1), R-03 (P1) y R-06 (P2) |
| Historias | HU-03 y HU-04 |
| Personas | Cliente impaciente; cliente con red inestable |
| Hipótesis | HYP-01 a HYP-07, unos 5 minutos cada una |
| Preparación | Adanna con saldo de S/ 5,000.00; LUZ-0004 (S/ 120.00), LUZ-0005 (S/ 900.00), LUZ-0006 (S/ 480.00) y LUZ-0007 (S/ 200.00) PENDIENTE; un recibo EDU-0002 de S/ 600.00 (EDU 00123457) [SUPUESTO] CP-03; datos restaurados antes de cada hipótesis y entre los dos navegadores de HYP-04; buzón simulado; reloj ajustable (CP-01) |
| Termina cuando | Se cumplen los 45 minutos. Lo que falte pasa a un charter nuevo |

## Charter 2: Ver y hacer lo que no corresponde

> **Explorar** la consulta de deuda, el historial, la constancia y la anulación **con** un usuario curioso que cambia direcciones y otro que usa un celular de 360 px **para descubrir** datos de otras personas, permisos que se saltan o pantallas que llevan a un error.

| Dato | Detalle |
|---|---|
| Duración | 45 minutos: 5 de preparación, 35 de exploración y 5 de notas |
| Riesgos | R-04 (P1), R-05 (P1), R-07 (P2), R-08 (P2) y R-09 (P2) |
| Historias | HU-01, HU-02, HU-05 y HU-06 |
| Personas | Usuario curioso; persona con celular pequeño |
| Hipótesis | HYP-08 a HYP-14, unos 5 minutos cada una |
| Preparación | Sesiones de Adanna, Luis y el Supervisor; pago 0000000123 de Adanna en CONFIRMADO; LUZ 45678901 con LUZ-0001 a LUZ-0003; LUZ 45678902 con LUZ-0004; 2 titulares de prueba: Luis O'Demo (LUZ 45678910) y Bodega Prueba (LUZ 45678911) [SUPUESTO] CP-03; herramientas del navegador abiertas |
| Termina cuando | Se cumplen los 45 minutos. Lo que falte pasa a un charter nuevo |

---

# 2. Personas

| Persona | Cómo se comporta | Qué ataca | Charter |
|---|---|---|---|
| Cliente impaciente | Hace varios clics, recarga, vuelve atrás y abre otra pestaña si la pantalla tarda | Cobros dobles | 1 |
| Cliente con red inestable | Pierde la señal después de pagar, cierra la página y vuelve más tarde | Pagos sin confirmar | 1 |
| Usuario curioso | Cambia números en la dirección web, mira las respuestas del servidor y pega código en los textos | Datos ajenos y permisos | 2 |
| Persona con celular pequeño | Usa una pantalla de 360 px y letra grande, y escribe despacio | Botones ocultos y errores de lectura | 2 |

---

# 3. Matriz SFDPOT

Cada hipótesis dice qué se hace, qué podría fallar y cómo se reconoce el fallo. S = estructura, F = función, D = datos, P = plataforma, O = operación, T = tiempo.

## 3.1 Charter 1

| ID | Dimensión | Hipótesis | Experimento | Señal de fallo | Riesgo |
|---|---|---|---|---|---|
| HYP-01 | S - Estructura | Creo que si el cliente pierde su sesión mientras espera el código, el recibo podría quedar en proceso para siempre, porque solo la pantalla controla los 90 segundos | Pagar LUZ-0005 (S/ 900.00), borrar las cookies a los 30 segundos y revisar a los 91 | El pago no está RECHAZADO, el recibo no vuelve a PENDIENTE o el saldo no es S/ 5,000.00 ([SUPUESTO] S-07) | R-06, R-02 |
| HYP-02 | F - Función | Creo que si uso en un pago el código de otro, el sistema podría aceptarlo, porque lo revisa por usuario y no por pago | Pagar LUZ-0005 (S/ 900.00) con su código y usar ese código en EDU-0002 (S/ 600.00) | Responde algo distinto de HTTP 403 con "Código incorrecto. Intentos restantes: 2." | R-06 |
| HYP-03 | D - Datos | Creo que si repito la misma clave con el mismo recibo y otro monto, el sistema podría cobrar otra vez o guardar el monto nuevo, porque ninguna regla lo define (V-10) | Pagar LUZ-0006 por S/ 480.00 y repetir la misma `Idempotency-Key` por S/ 1.00 | Hay 2 pagos, el saldo no es S/ 4,518.50 o el monto guardado es S/ 1.00. Otra respuesta se anota como duda para el Product Owner | R-01 |
| HYP-04 | P - Plataforma | Creo que con zoom al 200 % el total o el botón desactivado podrían no verse, porque la pantalla se reacomoda, y el cliente pulsaría otra vez | Pagar LUZ-0004 en Edge y repetirlo en Chrome, con zoom al 200 % y 5 clics seguidos en "Pagar" | No se ve el total de S/ 121.50 antes de confirmar, el botón sigue activo o hay más de 1 pago | R-01 |
| HYP-05 | O - Operación | Creo que si vuelvo atrás o recargo después de pagar, la web podría enviar otro pago, porque crea una clave nueva | Pagar LUZ-0004, pulsar "Atrás" del navegador, luego F5 y otra vez "Pagar" | El saldo baja a S/ 4,757.00, o la pantalla muestra el recibo como PENDIENTE | R-01 |
| HYP-06 | O - Operación | Creo que si el cliente pierde la red y cierra la pestaña, podría no encontrar su pago y pagar otra vez, porque nunca recibió el número de operación | Pagar LUZ-0007 con la entidad sin responder, cortar la red a los 4 segundos, cerrar la pestaña, volver en 2 minutos y buscar el pago | El pago no aparece en el historial, o se puede crear un segundo pago de LUZ-0007 | R-01, R-02 |
| HYP-07 | T - Tiempo | Creo que si la confirmación y la reversión caen juntas en el minuto 10:00, el dinero podría volver dos veces, porque dos procesos tocan el mismo pago | Con saldo de S/ 500.00, dejar LUZ-0007 sin confirmar, mover el reloj a 09:58 y hacer que la entidad confirme 3 veces entre 09:59 y 10:01 | Saldo de S/ 701.50; pago CONFIRMADO con saldo de S/ 500.00; pago REVERTIDO con saldo de S/ 298.50; o más de un aviso final al cliente | R-02, R-03 |

## 3.2 Charter 2

| ID | Dimensión | Hipótesis | Experimento | Señal de fallo | Riesgo |
|---|---|---|---|---|---|
| HYP-08 | S - Estructura | Creo que el nombre completo del titular podría viajar al navegador o quedar guardado allí, porque la máscara se aplica solo en la pantalla | Consultar LUZ 45678901 y buscar "Muestra" en la respuesta, en la caché y en el almacenamiento del navegador | Aparece "Rosa Muestra" en cualquiera de esos lugares | R-07 |
| HYP-09 | F - Función | Creo que un cliente podría usar la búsqueda del Supervisor, porque comparte la ruta del historial | Con la sesión de Luis, enviar `GET /api/v1/pagos?numeroOperacion=0000000123` y pedir la anulación de ese pago ([SUPUESTO] S-36) | Luis recibe datos del pago de Adanna, o la anulación no responde HTTP 403 | R-08, R-05 |
| HYP-10 | D - Datos | Creo que los nombres con apóstrofe y de empresas podrían salir completos o cortados, porque la máscara espera nombre y apellido simples | Consultar LUZ 45678910 ("Luis O'Demo") y LUZ 45678911 ("Bodega Prueba") | No se ve "Luis O." o "Bodega P.", o la respuesta contiene "O'Demo" o "Prueba" ([SUPUESTO] S-26) | R-07 |
| HYP-11 | D - Datos | Creo que el motivo de anulación podría ejecutar código, porque otra persona lo abre después en su pantalla | Como Supervisor, anular el pago 0000000123 con el motivo `<script>alert(1)</script>` y abrir el pago con el Supervisor y con Adanna | Se abre una ventana con "1", o el texto no se ve tal como se escribió | R-05, R-04 |
| HYP-12 | P - Plataforma | Creo que en 360 px los botones "Pagar" o de constancia podrían quedar fuera de la pantalla, porque las filas tienen muchas columnas | Recorrer consulta, historial y descarga de constancia en 360 px, en vertical y con letra grande | Hay desplazamiento horizontal, un botón no se alcanza, o la comisión y el total no se leen | R-08 |
| HYP-13 | O - Operación | Creo que si hago dos consultas seguidas podría ver el recibo de otra persona, porque la respuesta lenta llega al final | Consultar LUZ 45678901 con 4 segundos de demora y, sin esperar, LUZ 45678902 con 1 segundo | La pantalla termina con LUZ-0001 a LUZ-0003 en lugar de LUZ-0004 | R-07 |
| HYP-14 | T - Tiempo | Creo que si un tercero bloquea la cuenta mientras Adanna la usa, su sesión podría cortarse, o el tercero podría entrar, porque el bloqueo y la sesión comparten datos | Con Adanna dentro, enviar 5 ingresos con `Incorrecta-01` desde otro navegador y luego usar la sesión de Adanna | La sesión de Adanna responde HTTP 401, o un ingreso nuevo con la contraseña correcta no responde HTTP 423 ([SUPUESTO] S-30) | R-09 |

---

# 4. Hojas de sesión

Reglas para llenarlas:

- **Bug:** incumple una regla escrita. **Duda:** ninguna regla lo define. **UX:** funciona, pero se puede usar mejor.
- **Severidad [SUPUESTO]:** sale de la escala de impacto de `5_Riesgos/estrategia_riesgos.md`. Alta = 4 o 5, Media = 3, Baja = 1 o 2.
- **Tiempo:** T = probar, B = investigar defectos, S = preparar. Los tres porcentajes suman 100 %.
- Las capturas y los registros no deben mostrar contraseñas, códigos de verificación ni sesiones.
- Una casilla vacía significa que todavía no se hizo. No se llena con suposiciones.

## 4.1 Sesión SBTM-001

| Dato | Valor |
|---|---|
| Charter | Charter 1: Pagar con una conexión inestable |
| Tester | qa-pipeline-agent (agente de QA automatizado) |
| Fecha | 2026-12-16 |
| Hora de inicio y fin (Lima) | 00:44:21 a 00:46:55, y un seguimiento de 00:49:49 a 00:50:00 |
| Duración real | 2 min 44 s de los 45 minutos previstos |
| Entorno y versión | QA, http://localhost:8080. La web no indica un número de versión |
| Navegador y equipo | Google Chrome 159 y Microsoft Edge 159, sin ventana, con Playwright 1.66.0. Equipo con Windows 11 |
| T / B / S | 16 % / 74 % / 10 % |
| Tiempo en el charter / fuera de él | 100 % / 0 % |

- **Por qué duró menos:** la hizo un agente con pasos preparados, y el reloj de QA evita esperar los minutos reales. Terminó al completar las 7 hipótesis y sus variantes, no al cumplirse los 45 minutos. No se midió el tiempo de preparar los scripts.
- **Cómo se midió T / B / S:** con las horas de la consola. B incluye las variantes hechas para investigar. S es reiniciar y crear datos, e ingresar antes de cada experimento.
- **Datos equivalentes:** LUZ-9005 (S/ 900.00), LUZ-9006 (S/ 480.00) y LUZ-9007 (S/ 200.00) en lugar de LUZ-0005, LUZ-0006 y LUZ-0007, porque en la web esos recibos comparten código o tienen otro monto. EDU-0002 se ajustó a S/ 600.00. El zoom al 200 % se hizo con su equivalente: la mitad del ancho con el doble de escala.

**Notas por hora**

| Hora | Hipótesis | Qué se hizo y qué se vio |
|---|---|---|
| 00:44:21 | HYP-01 | La web no usa cookies: guarda la sesión en el almacenamiento de la pestaña. Se borraron las dos cosas a los 30 segundos. A los 91 el pago estaba RECHAZADO, el recibo PENDIENTE y el saldo en S/ 5,000.00. Variantes: al volver a ingresar antes de los 90 segundos se puede terminar el pago; con la pantalla abierta, avisa que el código venció |
| 00:44:36 | HYP-02 | HTTP 403 con "Código incorrecto. Intentos restantes: 2." Variantes: con dos pagos abiertos a la vez también lo rechaza; Luis no puede usar el código de un pago de Adanna (HTTP 404) |
| 00:44:42 | HYP-03 | HTTP 422 con "Esta solicitud ya se usó en otro pago. Empieza de nuevo." Queda 1 pago de S/ 480.00 y saldo de S/ 4,518.50. Variante: con los dos envíos casi a la vez, mismo resultado |
| 00:44:46 | HYP-04 | Edge y Chrome: el total se ve al abrir la pantalla; para llegar al botón hay que bajar. El botón se desactiva con el primer clic. 1 solo pago en cada intento. Variante: igual en 1366 x 768 |
| 00:45:00 | HYP-05 | "Atrás" y F5 llevan a la consulta vacía, sin botón para pagar. El recibo ya no aparece. Variantes: "Atrás" o F5 mientras el pago se envía, y dos pestañas a la vez |
| 00:45:18 | HYP-06 | El pago aparece en el historial como Pendiente de confirmación. La consulta avisa que el recibo está en proceso y un segundo pago responde HTTP 409. Variantes: corte a los 0.3 segundos y corte antes de pagar |
| 00:45:40 | HYP-07 | La confirmación de las 09:59 vale y las otras dos se rechazan: CONFIRMADO, S/ 298.50 y 1 aviso. Variantes: 3 confirmaciones desde las 10:00 dan REVERTIDO, S/ 500.00 y 1 aviso; 12 repeticiones a la vez dan 11 CONFIRMADO y 1 REVERTIDO, todas con el saldo correcto y 1 aviso |
| 00:49:49 | HYP-05, seguimiento | Al volver "Atrás" con el pago en curso, la lista sigue ofreciendo pagar LUZ-0004. Se intentó: HTTP 409 y ningún cobro nuevo |

**Resultado por hipótesis**

| Hipótesis | Explorada (Sí / No) | ¿Apareció la señal de fallo? | Evidencia |
|---|---|---|---|
| HYP-01 | Sí | No | [Captura 1](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-01/5_variante_vence_en_pantalla.png) · [Captura 2](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-01/3_historial_a_los_91.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-01/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-01/consola.txt) |
| HYP-02 | Sí | No | [Captura](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-02/1_codigo_de_otro_pago.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-02/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-02/consola.txt) |
| HYP-03 | Sí | No. La respuesta obtenida se anota como Duda (HAL-02) | [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-03/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-03/consola.txt) |
| HYP-04 | Sí | No, en ninguno de los 2 navegadores | [Captura 1](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-04/msedge_1200x950_3_tras_5_clics.png) · [Captura 2](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-04/chrome_1200x950_3_tras_5_clics.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-04/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-04/consola.txt) |
| HYP-05 | Sí | No en el experimento. Sí en una variante: la lista muestra como pendiente un recibo pagado (HAL-01) | [Captura 1](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-05/2_atras_y_f5.png) · [Captura 2](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-05/8_seguimiento_atras_en_curso.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-05/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-05/consola.txt) |
| HYP-06 | Sí | No | [Captura 1](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-06/2_historial.png) · [Captura 2](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-06/3_consulta.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-06/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-06/consola.txt) |
| HYP-07 | Sí | No | [Captura](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-07/1_historial_ultima_repeticion.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-07/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-07/consola.txt) |

**Hallazgos**

| ID | Tipo (Bug / Duda / UX) | Severidad | Descripción | Pasos para repetirlo | Evidencia |
|---|---|---|---|---|---|
| HAL-01 | UX | Media | Si el cliente vuelve atrás o recarga mientras el pago se envía, nada le avisa que el pago se hizo. Con "Atrás", la lista todavía ofrece pagar el recibo. El servidor impide el cobro doble y el historial sí muestra el pago | 1. Consultar LUZ 45678902 y pulsar "Pagar". 2. Confirmar. 3. Antes de 1 segundo, pulsar "Atrás". 4. Ver LUZ-0004 con el botón "Pagar", aunque ya está PAGADO. 5. Pagar otra vez: HTTP 409 | [HYP-05](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-05/8_seguimiento_atras_en_curso.png) |
| HAL-02 | Duda | Baja | Ninguna regla define la misma clave con el mismo recibo y otro monto (V-10). La web responde HTTP 422 y no cobra. Además, una clave usada en un intento rechazado por monto sí sirve después con el monto correcto. ¿El Product Owner lo aprueba? | 1. Pagar LUZ-9006 por S/ 480.00. 2. Repetir la misma `Idempotency-Key` por S/ 1.00. 3. En otro intento, enviar primero S/ 1.00 y luego S/ 480.00 con la misma clave | [HYP-03](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-03/consola.txt) |
| HAL-03 | UX | Baja | Si la red cae justo después de pagar, el mensaje dice "No pudimos conectarnos. Revisa tu internet e inténtalo de nuevo." y no aclara que el pago pudo haberse hecho. En la prueba ya estaba cobrado. Al volver la red, "Reintentar" muestra el pago y no cobra otra vez | 1. Confirmar el pago de LUZ-9007. 2. Cortar la red a los 0.3 segundos. 3. Leer el mensaje. 4. Volver la red y pulsar "Reintentar" | [HYP-06](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-06/4_variante_corte_en_pantalla.png) |
| HAL-04 | UX | Baja | Después de un código incorrecto, la pantalla dice "Intentos restantes: 2" y más abajo sigue diciendo "tienes 3 intentos" | 1. Iniciar un pago mayor a S/ 500.00. 2. Escribir un código incorrecto. 3. Comparar los dos textos | [HYP-02](../8_Ejecucion/resultados_qa/evidencias/SBTM-001/HYP-02/1_codigo_de_otro_pago.png) |

**Riesgos abiertos y charters sugeridos**

| Tema | Por qué |
|---|---|
| Corte real de red | El corte se simuló en el navegador, que no interrumpe el pedido que ya salió. Conviene repetirlo con un celular y datos móviles |
| Salir de la pantalla durante el pago | HAL-01. Charter sugerido: todas las formas de abandonar un pago en curso, también con código |
| Reglas de la clave repetida | HAL-02 espera la decisión del Product Owner |
| Tiempo de la sesión | Duró mucho menos de 45 minutos. Una persona puede encontrar problemas de uso que un agente no nota |

## 4.2 Sesión SBTM-002

| Dato | Valor |
|---|---|
| Charter | Charter 2: Ver y hacer lo que no corresponde |
| Tester | qa-pipeline-agent (agente de QA automatizado) |
| Fecha | 2026-12-16 |
| Hora de inicio y fin (Lima) | 00:48:13 a 00:49:25, y un seguimiento de 00:53:30 a 00:53:35 |
| Duración real | 1 min 15 s de los 45 minutos previstos |
| Entorno y versión | QA, http://localhost:8080. La web no indica un número de versión |
| Navegador y equipo | Google Chrome 159, sin ventana, con Playwright 1.66.0. Celular simulado de 360 px. Equipo con Windows 11 |
| T / B / S | 35 % / 48 % / 17 % |
| Tiempo en el charter / fuera de él | 100 % / 0 % |

- **Por qué duró menos:** la hizo un agente con pasos preparados, y el reloj de QA evita esperar los minutos reales. Terminó al completar las 7 hipótesis y sus variantes, no al cumplirse los 45 minutos. No se midió el tiempo de preparar los scripts.
- **Cómo se midió T / B / S:** con las horas de la consola. B incluye las variantes hechas para investigar. S es reiniciar y crear datos e ingresar.
- **Datos equivalentes:** el pago de Adanna es el 0000000001, no el 0000000123, como permite CP-04. Los titulares Luis O'Demo y Bodega Prueba se crearon con LUZ-9010 y LUZ-9011. La letra grande es el tamaño 24 de Chrome, en lugar de 16.

**Notas por hora**

| Hora | Hipótesis | Qué se hizo y qué se vio |
|---|---|---|
| 00:48:13 | HYP-08 | "Muestra" no aparece en las respuestas, la página, la caché ni el almacenamiento. La consulta pide no guardarse en la caché. Variantes: igual después de pagar; al cerrar sesión se borra lo guardado y "Atrás" lleva al ingreso |
| 00:48:20 | HYP-09 | Luis recibe HTTP 403 en la búsqueda y en la anulación. Variantes: HTTP 404 al ver o descargar el pago; si cambia su rol en el navegador ve el menú del Supervisor, pero el servidor responde HTTP 403 |
| 00:48:24 | HYP-10 | Se ve "Luis O." y "Bodega P.", y la respuesta no trae el resto. Variantes: 7 nombres más, con tildes, guiones, dos nombres o siglas. "Rosa de la Muestra" sale como "Rosa D." |
| 00:48:29 | HYP-11 | No se abrió ninguna ventana. El Supervisor ve el motivo tal como se escribió. A Adanna no se le muestra el motivo. Variante: igual con una imagen que intenta ejecutar código |
| 00:48:44 | HYP-12 | Sin desplazamiento horizontal en consulta, confirmación, estado e historial, con letra normal y grande. La constancia se descargó. Variantes: en horizontal y en 320 px, igual |
| 00:49:02 | HYP-13 | La pantalla termina con LUZ-0004, aunque la primera respuesta llegó después. Variantes: en el orden inverso también queda la última; al cambiar el código sin consultar, la lista anterior sigue allí |
| 00:49:17 | HYP-14 | 5 respuestas HTTP 401. La sesión de Adanna siguió y el ingreso nuevo con la contraseña correcta respondió HTTP 423. Variantes: Adanna pudo pagar; al terminar los 15 minutos, 5 fallos más la bloquean otra vez |
| 00:53:30 | HYP-13, seguimiento | Con 45678902 escrito se pagó LUZ-0001, que es del código anterior. La confirmación no muestra el titular ni el código |

**Resultado por hipótesis**

| Hipótesis | Explorada (Sí / No) | ¿Apareció la señal de fallo? | Evidencia |
|---|---|---|---|
| HYP-08 | Sí | No | [Captura](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-08/1_consulta.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-08/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-08/consola.txt) |
| HYP-09 | Sí | No | [Captura 1](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-09/1_luis_direccion_ajena.png) · [Captura 2](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-09/2_luis_cambia_rol.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-09/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-09/consola.txt) |
| HYP-10 | Sí | No | [Captura 1](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-10/1_45678910.png) · [Captura 2](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-10/1_45678911.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-10/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-10/consola.txt) |
| HYP-11 | Sí | No se ejecutó código. El Supervisor ve el texto igual; a Adanna no se le muestra (HAL-07) | [Captura 1](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-11/1_supervisor_abre.png) · [Captura 2](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-11/1_adanna_abre.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-11/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-11/consola.txt) |
| HYP-12 | Sí | No | [Captura 1](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-12/normal_4_historial.png) · [Captura 2](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-12/letra_grande_4_historial.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-12/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-12/consola.txt) |
| HYP-13 | Sí | No en el experimento. Una variante dio HAL-05 | [Captura 1](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-13/caso_3_final.png) · [Captura 2](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-13/seguimiento_1_confirmacion.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-13/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-13/consola.txt) |
| HYP-14 | Sí | No | [Captura 1](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-14/2_sesion_de_adanna.png) · [Captura 2](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-14/3_ingreso_correcto_bloqueado.png) · [Peticiones](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-14/peticiones.json) · [Consola](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-14/consola.txt) |

**Hallazgos**

| ID | Tipo (Bug / Duda / UX) | Severidad | Descripción | Pasos para repetirlo | Evidencia |
|---|---|---|---|---|---|
| HAL-05 | UX | Media | Al cambiar el código de cliente sin consultar, la lista del código anterior sigue con sus botones "Pagar". La confirmación no muestra el titular ni el código. El cliente podría pagar el recibo de otra persona sin notarlo; se corrige con una anulación | 1. Consultar LUZ 45678901. 2. Escribir 45678902 sin pulsar "Consultar recibos". 3. Pulsar "Pagar" en LUZ-0001 y confirmar. 4. Se paga LUZ-0001, y LUZ-0004 sigue PENDIENTE | [HYP-13](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-13/seguimiento_1_confirmacion.png) |
| HAL-06 | Duda | Baja | [SUPUESTO] S-26 no dice qué inicial va en apellidos como "de la Muestra". La web muestra "Rosa D." y no "Rosa M." | 1. Crear un recibo de "Rosa", apellido "de la Muestra". 2. Consultar su código | [HYP-10](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-10/consola.txt) |
| HAL-07 | Duda | Baja | Ninguna regla dice si el cliente debe ver el motivo de la anulación. La web solo lo muestra al Supervisor. ¿Es lo que se quiere? | 1. Anular un pago de Adanna con un motivo. 2. Abrir el pago con la cuenta de Adanna | [HYP-11](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-11/1_adanna_abre.png) |
| HAL-08 | Duda | Media | Un tercero que solo conoce el correo puede bloquear la cuenta y volver a bloquearla cada 15 minutos. El cliente no recibe ningún aviso. [SUPUESTO] S-12 dice que solo queda esperar. Si el bloqueo se repite sin pausa, el cliente no tiene otra salida; el Product Owner puede subir la severidad | 1. Enviar 5 ingresos con `Incorrecta-01`. 2. Ingresar con la contraseña correcta: HTTP 423. 3. Esperar 15:00 minutos y enviar otros 5 | [HYP-14](../8_Ejecucion/resultados_qa/evidencias/SBTM-002/HYP-14/consola.txt) |

**Riesgos abiertos y charters sugeridos**

| Tema | Por qué |
|---|---|
| Celulares reales | Los 360 px se simularon en Chrome. Falta probar con un celular y con su teclado |
| Bloqueo repetido | HAL-08 espera la decisión del Product Owner |
| Lista desactualizada | HAL-05. Charter sugerido: cambiar entidad, código y pestaña entre la consulta y el pago |
| Tiempo de la sesión | Duró mucho menos de 45 minutos. Una persona puede encontrar problemas de uso que un agente no nota |

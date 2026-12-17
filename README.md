# PagaRuna

PagaRuna es un canal web para pagar recibos de luz, agua, internet y educación. El cliente consulta su deuda, paga con su saldo y descarga una constancia. Un supervisor puede anular pagos.

> **Caso simulado.** La empresa, las entidades, los usuarios y los pagos son de prueba. No se usa dinero ni datos personales reales.

La web se construyó con **Claude Code**, a partir de las historias de usuario refinadas por QA.

## Qué hay en cada carpeta

| Carpeta | Contenido |
|---|---|
| `1_HU_Base` | Caso de negocio, requerimientos e historias de usuario base |
| `2_Auditoria` | Auditoría de las historias |
| `3_HU_Refinadas` | Historias refinadas, con reglas y criterios de aceptación |
| `4_Casos_Prueba` | 25 casos de prueba y sus datos |
| `5_Riesgos` | Estrategia de pruebas basada en riesgos y criterios Go / No-Go |
| `6_Exploratorios` | Sesiones exploratorias y sus hallazgos |
| `7_Web` | Código de la web y de la API |
| `8_Ejecucion` | Pruebas con Playwright, reporte de ejecución y evidencias |
| `9_Presentacion` | Presentación del proyecto |
| `10_Entrega` | Copia de los 5 documentos principales |
| `tests` | 112 pruebas automatizadas, basadas en parte de los 25 casos y agregadas después del reporte. Se corren con `npm.cmd --prefix tests test`; antes, lee [tests/README.md](tests/README.md) |
| `.claude` | Agente y skills de QA usados con Claude Code |

## Agente y skills de QA

La carpeta `.claude` contiene el agente y las 6 skills que usó QA con Claude Code. **Son material de mi docente, no de mi autoría.**

| Nombre | Tipo | Para qué se usó |
|---|---|---|
| `qa-pipeline-agent` | Agente | Dirigir las 5 fases de QA en orden, con dos pausas (Quality Gates) para esperar la respuesta de una persona |
| `auditar-requisitos-edge-cases` | Skill | Auditar las historias base y encontrar vacíos, ambigüedades y casos límite |
| `auditar-hu` | Skill | Refinar las historias, con reglas y criterios comprobables |
| `hu-a-criterios-casos` | Skill | Diseñar los 25 casos de prueba y sus datos |
| `estrategia-risk-based-testing` | Skill | Priorizar las pruebas por riesgo y definir los criterios Go / No-Go |
| `exploratory-testing-sbtm` | Skill | Preparar las sesiones exploratorias y sus hipótesis |
| `ejecutar-casos-evidencias-ppt` | Skill | Ejecutar los casos, guardar las evidencias y preparar el reporte y la presentación |

## Cómo abrir la web

Necesitas Windows y Java (JDK 11 o superior).

1. Descarga el proyecto.
2. Abre la carpeta `7_Web` y haz doble clic en `iniciar.bat`.
3. Espera el texto `PagaRuna lista en http://localhost:8080` y no cierres esa ventana.
4. Entra a <http://localhost:8080> en Chrome o Edge.

Los usuarios y recibos de prueba están en [7_Web/proyecto.md](7_Web/proyecto.md).

## Resultados

Datos del [reporte de ejecución](8_Ejecucion/resultados_qa/reporte_ejecucion_casos.md) del 2026-12-16:

| Métrica | Resultado |
|---|---|
| Casos ejecutados | 25 de 25 |
| PASSED / FAILED / BLOCKED / SKIPPED | 25 / 0 / 0 / 0 |
| Comprobaciones | 1565 |
| Casos repetidos con Playwright | 2 de 2 PASSED |
| Hipótesis exploradas | 14 de 14 |
| Hallazgos exploratorios | 8: 0 Bug, 4 Duda y 4 UX |
| Defectos abiertos | 0 |
| Tiempo de pago, percentil 95 | 1.033 s (meta: 3.0 s o menos) |
| Dictamen | **GO** |

**Límites:** el GO vale para el ambiente de QA. Lo aprobó un Product Owner simulado y los tiempos se midieron con entidades simuladas. Quedan mejoras pendientes, que están en la sección 4.3 del reporte.

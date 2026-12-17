# TC-21 con Playwright: Descargar la constancia con datos exactos solo si el pago está confirmado o anulado

- **Resultado:** PASSED
- **Ejecutado:** 2026-12-16 00:41:56 (hora del equipo) | **Duración de las pruebas:** 3.6 s. Los 6 pagos se prepararon antes de la primera fila y ese tiempo no está incluido.
- **Herramienta:** Playwright 1.66.0, con el Google Chrome instalado, sin ventana
- **Ambiente:** QA, http://localhost:8080
- **Código de la prueba:** `8_Ejecucion/playwright/pruebas/TC-21.spec.js`

## Resultado por fila

| Fila | Comprobaciones | Resultado |
|---|---|---|
| F1: constancia de un pago CONFIRMADO | 13 de 13 | PASSED |
| F2: segunda descarga del mismo pago | 11 de 11 | PASSED |
| F3: constancia de un pago ANULADO | 12 de 12 | PASSED |
| F4: sin constancia para un pago EN_PROCESO | 5 de 5 | PASSED |
| F5: sin constancia para un pago RECHAZADO | 5 de 5 | PASSED |
| F6: sin constancia para un pago PENDIENTE_CONFIRMACION | 5 de 5 | PASSED |
| F7: sin constancia para un pago REVERTIDO | 5 de 5 | PASSED |
| En conjunto: los PDF no traen el nombre del titular ni el código de cliente | 7 de 7 | PASSED |

## Esperado y obtenido

| Fila | Comprobación | Esperado | Obtenido |
|---|---|---|---|
| F1 | Estado del pago 0000000004 | CONFIRMADO | CONFIRMADO |
| F1 | El número de operación tiene 10 dígitos | sí | sí |
| F1 | HTTP de la descarga | 200 | 200 |
| F1 | El archivo es un PDF | %PDF- | %PDF- |
| F1 | Número de operación en el PDF | 0000000004 | 0000000004 |
| F1 | Estado en el PDF | Confirmado | Confirmado |
| F1 | Entidad en el PDF | Luz Andina | Luz Andina |
| F1 | Número de recibo en el PDF | LUZ-0004 | LUZ-0004 |
| F1 | Monto del recibo en el PDF | S/ 120.00 | S/ 120.00 |
| F1 | Comisión en el PDF | S/ 1.50 | S/ 1.50 |
| F1 | Fecha y hora de inicio en el PDF | 31/03/2026 20:30:00 | 31/03/2026 20:30:00 |
| F1 | Fecha y hora de confirmación en el PDF | 31/03/2026 20:30:02 | 31/03/2026 20:30:02 |
| F1 | Marca ANULADO | no | no |
| F2 | HTTP de la descarga | 200 | 200 |
| F2 | El archivo es un PDF | %PDF- | %PDF- |
| F2 | Número de operación en el PDF | 0000000004 | 0000000004 |
| F2 | Estado en el PDF | Confirmado | Confirmado |
| F2 | Entidad en el PDF | Luz Andina | Luz Andina |
| F2 | Número de recibo en el PDF | LUZ-0004 | LUZ-0004 |
| F2 | Monto del recibo en el PDF | S/ 120.00 | S/ 120.00 |
| F2 | Comisión en el PDF | S/ 1.50 | S/ 1.50 |
| F2 | Fecha y hora de inicio en el PDF | 31/03/2026 20:30:00 | 31/03/2026 20:30:00 |
| F2 | Fecha y hora de confirmación en el PDF | 31/03/2026 20:30:02 | 31/03/2026 20:30:02 |
| F2 | Mismo contenido que la primera descarga | sí | sí |
| F3 | Estado del pago 0000000001 | ANULADO | ANULADO |
| F3 | HTTP de la descarga | 200 | 200 |
| F3 | El archivo es un PDF | %PDF- | %PDF- |
| F3 | Número de operación en el PDF | 0000000001 | 0000000001 |
| F3 | Estado en el PDF | Anulado | Anulado |
| F3 | Entidad en el PDF | Aguas del Valle | Aguas del Valle |
| F3 | Número de recibo en el PDF | AGU-0001 | AGU-0001 |
| F3 | Monto del recibo en el PDF | S/ 45.00 | S/ 45.00 |
| F3 | Comisión en el PDF | S/ 1.50 | S/ 1.50 |
| F3 | Fecha y hora de inicio en el PDF | 31/03/2026 10:00:00 | 31/03/2026 10:00:00 |
| F3 | Fecha y hora de anulación en el PDF | 31/03/2026 11:00:00 | 31/03/2026 11:00:00 |
| F3 | Marca ANULADO | sí | sí |
| F4 | Estado del pago 0000000005 | EN_PROCESO | EN_PROCESO |
| F4 | Botón de constancia en el historial | 0 | 0 |
| F4 | Botón de constancia en el detalle | 0 | 0 |
| F4 | HTTP | 422 | 422 |
| F4 | Mensaje | Solo hay constancia para pagos confirmados o anulados. | Solo hay constancia para pagos confirmados o anulados. |
| F5 | Estado del pago 0000000003 | RECHAZADO | RECHAZADO |
| F5 | Botón de constancia en el historial | 0 | 0 |
| F5 | Botón de constancia en el detalle | 0 | 0 |
| F5 | HTTP | 422 | 422 |
| F5 | Mensaje | Solo hay constancia para pagos confirmados o anulados. | Solo hay constancia para pagos confirmados o anulados. |
| F6 | Estado del pago 0000000006 | PENDIENTE_CONFIRMACION | PENDIENTE_CONFIRMACION |
| F6 | Botón de constancia en el historial | 0 | 0 |
| F6 | Botón de constancia en el detalle | 0 | 0 |
| F6 | HTTP | 422 | 422 |
| F6 | Mensaje | Solo hay constancia para pagos confirmados o anulados. | Solo hay constancia para pagos confirmados o anulados. |
| F7 | Estado del pago 0000000002 | REVERTIDO | REVERTIDO |
| F7 | Botón de constancia en el historial | 0 | 0 |
| F7 | Botón de constancia en el detalle | 0 | 0 |
| F7 | HTTP | 422 | 422 |
| F7 | Mensaje | Solo hay constancia para pagos confirmados o anulados. | Solo hay constancia para pagos confirmados o anulados. |
| En conjunto | PDF revisados | 3 | 3 |
| En conjunto | F1_constancia.pdf: trae el nombre del titular | no | no |
| En conjunto | F1_constancia.pdf: trae el código de cliente | no | no |
| En conjunto | F2_constancia.pdf: trae el nombre del titular | no | no |
| En conjunto | F2_constancia.pdf: trae el código de cliente | no | no |
| En conjunto | F3_constancia.pdf: trae el nombre del titular | no | no |
| En conjunto | F3_constancia.pdf: trae el código de cliente | no | no |

## Notas

- Números 0000000123 y 0000000124: se usan los que asigna la web, como permite CP-04. AGU-0001 se ajustó a S/ 45.00. Los otros 4 pagos son de recibos creados para la prueba.
- La pantalla no ofrece la descarga. El pedido se hizo directo desde el navegador, con la misma cuenta.

## Archivos

- [resultado.json](resultado.json)
- [consola.txt](consola.txt)
- **F1:** [F1_historial.png](F1_historial.png)
- **F1:** [F1_constancia.pdf](F1_constancia.pdf)
- **F2:** [F2_constancia.pdf](F2_constancia.pdf)
- **F3:** [F3_constancia.pdf](F3_constancia.pdf)
- **F4:** [F4_en_proceso.png](F4_en_proceso.png)
- **F5:** [F5_rechazado.png](F5_rechazado.png)
- **F6:** [F6_pendiente_confirmacion.png](F6_pendiente_confirmacion.png)
- **F7:** [F7_revertido.png](F7_revertido.png)

No se guardaron trazas ni videos, porque incluyen contraseñas y sesiones.

# Tiempo de pago: 100 pagos por serie

- **Regla:** HU-03 CA18 y RNF-01, 3.0 s o menos en el percentil 95 cuando la entidad responde con normalidad
- **Resultado:** cumple en las dos series
- **Fecha:** 2026-12-16 | **Ambiente:** QA, http://127.0.0.1:8080, en un solo equipo

| Medida | Serie 1, oficial: en orden | Serie 2: los 100 a la vez |
|---|---|---|
| Inicio y fin | 00:50:45 a 00:52:27 | 00:52:30 a 00:52:31 |
| Pagos | 100 | 100 |
| HTTP 201 | 100 | 100 |
| En 3.0 s o menos | 100 | 100 |
| Mínimo | 1.011 s | 1.043 s |
| Mediana | 1.024 s | 1.074 s |
| Media | 1.024 s | 1.071 s |
| **Percentil 95** | 1.033 s | 1.085 s |
| Máximo | 1.036 s | 1.089 s |
| Usuarios con 1 solo pago | 100 | 100 |
| Saldos con S/ 121.50 menos, exactos | 100 | 100 |

## Cómo se midió

- Cada pago es de S/ 120.00 y de un usuario distinto: carga001 a carga100, recibos LUZ-6001 a LUZ-6100.
- El tiempo va desde que el cliente envía el pago hasta que recibe la respuesta completa.
- Los datos se reiniciaron antes de cada serie. El reloj de la web no estaba congelado.
- Los 100 ingresos se hicieron antes y no cuentan. No hubo pagos de calentamiento y no se descartó ningún valor.
- Percentil 95 por rango más cercano: el valor 95 de los 100 ordenados de menor a mayor.
- **El tiempo incluye 1.0 s de demora fija de la entidad simulada**, que es su valor normal en QA.

## Alcance

La web, el cliente y la entidad simulada estaban en el mismo equipo, sin internet de por medio. El resultado no demuestra el tiempo en producción ni con las entidades reales.

## Archivos

- [serie_1_en_orden.csv](serie_1_en_orden.csv)
- [serie_2_a_la_vez.csv](serie_2_a_la_vez.csv)
- [consola.txt](consola.txt)

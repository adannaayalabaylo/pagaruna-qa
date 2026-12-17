# Última prueba de carga

- **Inicio:** 16/12/2026, 10:52:18 p. m.
- **Carga:** 50 pagos de S/ 120.00, 10 a la vez, cada uno de un cliente distinto
- **Meta:** 3.0 s o menos en el percentil 95 (HU-03 CA18 y RNF-01)

| Medida | Resultado |
|---|---|
| Pagos con HTTP 201 | 50 de 50 |
| Clientes con 1 solo pago y saldo exacto | 50 de 50 |
| Mínimo | 1.011 s |
| Mediana | 1.023 s |
| **Percentil 95** | **1.034 s** |
| Máximo | 1.038 s |
| Duración total | 5.131 s |
| Pagos por segundo | 9.7 |

Cada pago incluye 1.0 s de demora fija de la entidad simulada. Todo corre en un solo equipo: no demuestra el tiempo en producción.

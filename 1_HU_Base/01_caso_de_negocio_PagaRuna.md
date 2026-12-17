# Caso de Negocio: PagaRuna

## 1. Contexto

**PagaRuna** es un canal de pagos web que reúne en un solo lugar los recibos de distintas entidades: luz, agua, internet y educación. El cliente elige la entidad, ingresa su código de cliente, ve sus recibos pendientes y los paga.

PagaRuna no emite los recibos. Consulta la deuda en el sistema de cada entidad, cobra al cliente y le informa el pago a la entidad.

### Entidades afiliadas

| Código | Entidad | Rubro | Código de cliente |
|---|---|---|---|
| LUZ | Luz Andina | Electricidad | 8 dígitos |
| AGU | Aguas del Valle | Agua potable | 8 dígitos |
| INT | RedNube | Internet | 10 dígitos |
| EDU | Instituto Amaru | Educación | 8 dígitos |

## 2. Problema

En la primera versión del canal, las historias de usuario se escribieron con poco detalle. Eso causó:

- **Cobros dobles:** clientes con conexión inestable presionaban "Pagar" dos veces.
- **Pagos sin confirmar:** se descontaba el dinero, pero la entidad no respondía y el recibo seguía pendiente.
- **Consulta de deudas ajenas:** se podían probar códigos de cliente sin ningún límite.
- **Anulaciones sin control:** no quedaba registro de quién anuló un pago ni por qué.

## 3. Incidentes previos

| ID | Qué pasó | Causa |
|---|---|---|
| INC-01 | Un cliente pagó dos veces el mismo recibo de luz | Doble clic en "Pagar" sin control de duplicados |
| INC-02 | Dos personas de una misma casa pagaron el mismo recibo a la vez | El recibo no se bloqueaba al iniciar el pago |
| INC-03 | Se cobró al cliente, pero el recibo quedó pendiente | La entidad no respondió y no había un estado intermedio |

## 4. Objetivos

| Objetivo | Meta |
|---|---|
| Cobros dobles | 0 % |
| Tiempo de respuesta del pago | ≤ 3.0 s en el percentil 95 |
| Pagos exitosos en condiciones normales | ≥ 99.5 % |
| Pagos pendientes resueltos | 100 % en un máximo de 10 minutos |

## 5. Propuesta de valor

- **Para el cliente:** paga todos sus recibos en un solo lugar y recibe una constancia.
- **Para la entidad:** recibe el aviso de cada pago sin duplicados.
- **Para PagaRuna:** menos reclamos y trazabilidad de cada operación.

## 6. Actores

| Actor | Qué hace |
|---|---|
| Cliente | Consulta, paga y revisa sus pagos |
| Supervisor | Busca y anula pagos con un motivo |
| Entidad (sistema externo) | Informa la deuda y confirma los pagos |

## 7. Alcance

**Incluido:** inicio de sesión, consulta de deuda, pago de un recibo, estado del pago, historial con constancia y anulación.

**Fuera de alcance:** registro de nuevos clientes, pagos con tarjetas reales, pagos programados, pago de varios recibos a la vez, facturación electrónica y aplicación móvil nativa.

## 8. Sistema a probar

Las pruebas se realizan en el **ambiente de QA** de la aplicación web. El cliente paga con un saldo de prueba y las entidades están simuladas, incluidas sus demoras y fallas. No se usa dinero, tarjetas ni datos personales reales.

## 9. Equipos

| Equipo | Qué hace |
|---|---|
| Product Owner | Define las reglas y responde las dudas |
| QA | Audita las historias, diseña y ejecuta las pruebas con apoyo del agente `qa-pipeline-agent` |
| Desarrollo | Construye y corrige la aplicación, asistido por Claude Code |

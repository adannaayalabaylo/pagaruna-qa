HU-01
Acceso - Inicio de sesión del cliente
Historia de usuario
Como cliente de PagaRuna, quiero ingresar con mi correo y contraseña para que solo yo pueda pagar con mi saldo.
Criterios de negocio
1. Solo el titular puede usar el saldo de su cuenta.
2. Se debe evitar el ingreso de personas no autorizadas.
Criterios de aceptación
1. El cliente ingresa con su correo y contraseña registrados.
2. Si los datos son incorrectos, se muestra un mensaje de error.
3. Después de varios intentos fallidos, la cuenta se bloquea por un tiempo.
4. La sesión debe cerrarse cuando el cliente deja de usar la página.

HU-02
Consultas - Recibos pendientes por código de cliente
Historia de usuario
Como cliente de PagaRuna, quiero consultar mis recibos con mi código de cliente para saber cuánto debo antes de pagar.
Criterios de negocio
1. La deuda mostrada debe ser la misma que tiene la entidad.
2. Los datos personales del titular deben estar protegidos.
Criterios de aceptación
1. El cliente elige la entidad e ingresa su código.
2. Los recibos pendientes deben mostrarse rápido, con su monto y vencimiento.
3. Se muestra el nombre del titular para confirmar que el código es correcto.
4. Si el código no existe, se debe avisar al cliente.

HU-03
Pagos - Pago de un recibo con saldo
Historia de usuario
Como cliente de PagaRuna, quiero pagar un recibo pendiente desde la web para no tener que ir a un agente o a la entidad.
Criterios de negocio
1. PagaRuna gana una comisión por cada recibo y el cliente debe conocerla antes de pagar.
2. Se debe pagar primero el recibo más antiguo.
3. Un recibo no puede cobrarse dos veces.
Criterios de aceptación
1. Solo se pueden pagar los recibos con estado Pendiente.
2. Se cobra el monto del recibo más la comisión.
3. Si el monto es alto, se pide una validación adicional.
4. El pago no puede superar el límite permitido.
5. Si el saldo no alcanza, se muestra un mensaje amigable.
6. Al terminar, el recibo pasa a estado Pagado.

HU-04
Pagos - Estado del pago cuando la entidad no responde
Historia de usuario
Como cliente de PagaRuna, quiero saber si mi pago llegó a la entidad para estar seguro de que mi recibo quedó pagado.
Criterios de negocio
1. Ningún cliente debe perder dinero por una falla de la entidad.
2. Los pagos sin confirmar deben resolverse en poco tiempo para evitar reclamos.
Criterios de aceptación
1. El cliente puede ver en qué estado se encuentra su pago.
2. Si la entidad demora en responder, el cliente no debe verse afectado.
3. Si el pago no se completa, se devuelve el dinero al cliente.
4. El cliente puede volver más tarde a revisar el estado.

HU-05
Historial - Consulta de pagos y descarga de constancia
Historia de usuario
Como cliente de PagaRuna, quiero ver mis pagos anteriores y descargar la constancia para tener un sustento si hay un reclamo.
Criterios de negocio
1. La constancia debe servir como sustento ante la entidad.
2. Cada cliente solo puede ver sus propios pagos.
Criterios de aceptación
1. El cliente ve la lista de sus pagos.
2. El cliente puede buscar un pago fácilmente.
3. La constancia debe tener los datos necesarios del pago.
4. La constancia se puede descargar desde el historial.

HU-06
Operaciones - Anulación de un pago
Historia de usuario
Como supervisor de PagaRuna, quiero anular un pago hecho por error para devolver el dinero al cliente.
Criterios de negocio
1. Toda anulación debe tener un responsable y un motivo.
2. Si la entidad no acepta la anulación, no se devuelve el dinero.
Criterios de aceptación
1. El supervisor busca el pago y lo anula.
2. Se debe registrar el motivo de la anulación.
3. Solo se pueden anular pagos recientes.
4. Al anular, el dinero vuelve al cliente y el recibo regresa a Pendiente.

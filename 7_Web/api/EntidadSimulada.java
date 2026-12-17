import java.util.concurrent.*;

/**
 * Simula a las empresas que reciben los pagos. Hasta 5 segundos la demora se mide en tiempo real,
 * porque el cliente espera en línea. Las respuestas más lentas llegan según el reloj del sistema,
 * para que QA pueda adelantarlo.
 */
final class EntidadSimulada {
    static final long ESPERA_MS = 5000;
    /** Margen para la imprecisión del temporizador: una respuesta a los 5.0 s exactos todavía vale. */
    static final long ESPERA_REAL_MS = ESPERA_MS + 60;

    private static final ScheduledExecutorService TIEMPO = Executors.newScheduledThreadPool(4, r -> {
        Thread t = new Thread(r, "entidad");
        t.setDaemon(true);
        return t;
    });

    /** Espera la respuesta de una consulta. Devuelve false si la entidad falla o no contesta a tiempo. */
    static boolean consultar(String entidad) {
        Estado.Modo m;
        synchronized (Almacen.LOCK) { m = llamar(entidad, "consulta"); }
        boolean tarde = m.respuesta.equals("SIN_RESPUESTA") || m.demoraMs > ESPERA_MS;
        try {
            Thread.sleep(tarde ? ESPERA_REAL_MS : m.demoraMs);
        } catch (InterruptedException e) { return false; }
        return !tarde && m.respuesta.equals("NORMAL");
    }

    /** Envía un pago o una anulación. La respuesta vuelve por Negocio.respuestaEntidad. Con el candado tomado. */
    static void enviar(String operacion, Estado.Pago p, String intento) {
        Estado.Modo m = llamar(p.entidad, operacion);
        if (m.respuesta.equals("SIN_RESPUESTA")) return;
        Estado.Evento e = new Estado.Evento(Almacen.s.reloj.ahora() + m.demoraMs, operacion, p.id, intento, m.respuesta);
        if (m.demoraMs > ESPERA_MS) {
            Almacen.s.eventos.add(e);
            Almacen.cambio();
            return;
        }
        TIEMPO.schedule(() -> {
            try {
                synchronized (Almacen.LOCK) {
                    Negocio.procesarTiempo();
                    Negocio.respuestaEntidad(e, Almacen.s.reloj.ahora());
                }
            } catch (RuntimeException x) { x.printStackTrace(); }
        }, m.demoraMs, TimeUnit.MILLISECONDS);
    }

    private static Estado.Modo llamar(String entidad, String operacion) {
        Estado.Entidad e = Almacen.s.entidades.get(entidad);
        e.llamadas.merge(operacion, 1, Integer::sum);
        Almacen.cambio();
        return e.modos.get(operacion);
    }
}

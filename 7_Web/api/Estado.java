import java.io.Serializable;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

/** Todos los datos del sistema. El dinero se guarda en céntimos (long) y las horas en milisegundos. */
final class Estado implements Serializable {
    private static final long serialVersionUID = 1L;

    static final ZoneOffset LIMA = ZoneOffset.ofHours(-5);

    final Map<String, Usuario> usuarios = new LinkedHashMap<>();
    final Map<String, Intentos> intentos = new HashMap<>();
    final Map<String, Sesion> sesiones = new HashMap<>();
    final Map<String, Entidad> entidades = new LinkedHashMap<>();
    final Map<String, Titular> titulares = new LinkedHashMap<>();
    final Map<String, Recibo> recibos = new LinkedHashMap<>();
    final Map<String, Pago> pagos = new LinkedHashMap<>();
    /** Clave: correo + "|" + Idempotency-Key. Valor: id del pago. */
    final Map<String, String> claves = new HashMap<>();
    final Map<String, Consultas> consultas = new HashMap<>();
    final List<Evento> eventos = new ArrayList<>();
    final List<Map<String, Object>> registros = new ArrayList<>();
    final List<Map<String, Object>> correos = new ArrayList<>();
    final List<Map<String, Object>> avisosEntidad = new ArrayList<>();
    final List<Map<String, Object>> revisiones = new ArrayList<>();
    final Reloj reloj = new Reloj();
    long siguienteOperacion = 1;
    /** Solo QA: si tiene valor, los próximos pagos usan este código. */
    String codigoFijo;

    static LocalDate dia(long ms) { return Instant.ofEpochMilli(ms).atOffset(LIMA).toLocalDate(); }

    static String iso(Long ms) {
        return ms == null ? null : Instant.ofEpochMilli(ms).atOffset(LIMA)
            .format(DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSSXXX"));
    }

    static final class Reloj implements Serializable {
        private static final long serialVersionUID = 1L;
        private long diferencia;
        private Long congelado;

        long ahora() { return congelado != null ? congelado : System.currentTimeMillis() + diferencia; }
        boolean estaCongelado() { return congelado != null; }
        void fijar(long ms) {
            if (congelado != null) congelado = ms;
            else diferencia = ms - System.currentTimeMillis();
        }
        void congelar(boolean si) {
            long a = ahora();
            congelado = si ? a : null;
            diferencia = a - System.currentTimeMillis();
        }
        void restablecer() { congelado = null; diferencia = 0; }
    }

    static final class Usuario implements Serializable {
        private static final long serialVersionUID = 1L;
        String correo, nombre, rol;
        byte[] sal, hash;
        long saldo;
    }

    static final class Intentos implements Serializable {
        private static final long serialVersionUID = 1L;
        int fallos;
        long bloqueadoHasta;
    }

    static final class Sesion implements Serializable {
        private static final long serialVersionUID = 1L;
        String correo;
        long ultimaActividad;
    }

    static final class Consultas implements Serializable {
        private static final long serialVersionUID = 1L;
        final ArrayDeque<Long> horas = new ArrayDeque<>();
        LocalDate dia;
        final Set<String> codigos = new HashSet<>();
    }

    static final class Modo implements Serializable {
        private static final long serialVersionUID = 1L;
        String respuesta;
        long demoraMs;
        Modo(String r, long d) { respuesta = r; demoraMs = d; }
    }

    static final class Entidad implements Serializable {
        private static final long serialVersionUID = 1L;
        String codigo, nombre;
        int digitos;
        /** Comportamiento simulado y llamadas recibidas, por operación: consulta, pago, anulacion. */
        final Map<String, Modo> modos = new LinkedHashMap<>();
        final Map<String, Integer> llamadas = new LinkedHashMap<>();
    }

    static final class Titular implements Serializable {
        private static final long serialVersionUID = 1L;
        String nombre, segundo;
    }

    static final class Recibo implements Serializable {
        private static final long serialVersionUID = 1L;
        String entidad, cliente, numero, periodo;
        LocalDate vencimiento;
        // Lo que sabe PagaRuna
        long monto;
        String estado = "PENDIENTE";
        boolean informadoPagado;
        // Lo que tiene la entidad
        long montoEntidad;
        boolean pagadoEnEntidad;

        boolean enRango() { return monto >= Negocio.MINIMO && monto <= Negocio.MAXIMO; }
        boolean mismoCliente(Recibo o) { return entidad.equals(o.entidad) && cliente.equals(o.cliente); }
    }

    static final class Pago implements Serializable {
        private static final long serialVersionUID = 1L;
        String id, numero, correo, entidad, recibo, estado = "EN_PROCESO";
        long monto, comision;
        long inicio;
        Long confirmacion, pendienteDesde, anulacion;
        boolean esperaCodigo;
        byte[] codigoHash;
        long codigoEnviado;
        int codigosIncorrectos;
        /** Código HTTP con el que se respondió el pago; se repite si llega otra vez la misma clave. */
        int http;
        String motivoRechazo, mensajeRechazo;
        boolean anulando;
        String intentoAnulacion;
        String motivoAnulacion, supervisor;

        long total() { return monto + comision; }
    }

    /** Respuesta de la entidad que llega después de los 5 segundos de espera. */
    static final class Evento implements Serializable {
        private static final long serialVersionUID = 1L;
        long cuando;
        String operacion, pagoId, intento, respuesta;
        Evento(long c, String o, String p, String i, String r) {
            cuando = c; operacion = o; pagoId = p; intento = i; respuesta = r;
        }
    }
}

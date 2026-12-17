import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

/** Herramientas del ambiente de QA. Estas rutas no existen si PAGARUNA_AMBIENTE no es QA. */
final class Qa {
    private static final Map<String, Set<String>> RESPUESTAS = Map.of(
        "consulta", Set.of("NORMAL", "ERROR_500", "SIN_RESPUESTA"),
        "pago", Set.of("CONFIRMA", "RECHAZA", "YA_PAGADO", "MONTO_CAMBIO", "ERROR_500", "CONEXION_CORTADA",
            "CONFIRMA_MONTO_DISTINTO", "CONFIRMA_OTRO_RECIBO", "SIN_RESPUESTA"),
        "anulacion", Set.of("ACEPTA", "NO_ACEPTA", "ERROR_500", "SIN_RESPUESTA"));

    static Negocio.Respuesta atender(String metodo, String[] r, Map<String, String> q, Map<String, Object> c) {
        String op = metodo + " " + r[0] + (r.length > 2 ? "/*/" + r[2] : r.length > 1 ? "/*" : "");
        if (op.equals("POST reiniciar")) return reiniciar(c);
        synchronized (Almacen.LOCK) {
            Negocio.procesarTiempo();
            Almacen.cambio();
            Estado s = Almacen.s;
            switch (op) {
                case "GET estado": return estado(s);
                case "GET reloj": return reloj(s);
                case "POST reloj": return ajustarReloj(s, c);
                case "POST reiniciar-contadores":
                    s.intentos.clear();
                    s.consultas.clear();
                    s.entidades.values().forEach(e -> e.llamadas.replaceAll((k, v) -> 0));
                    return ok("Contadores en cero: intentos de ingreso, consultas y llamadas a las entidades.");
                case "PUT entidades/*": return comportamiento(entidad(s, r[1]), c);
                case "POST entidades/*/respuestas": return respuesta(s, entidad(s, r[1]), c);
                case "GET recibos": return recibos(s, q);
                case "PUT recibos": return guardarRecibo(s, c);
                case "PUT usuarios/*": return saldo(s, r[1], c);
                case "POST codigo-verificacion": return codigoFijo(s, c);
                case "GET correos": return lista("correos", s.correos, "para", q.get("para"));
                case "GET registros": return lista("registros", s.registros, "operacion", q.get("operacion"));
                case "GET avisos-entidad": return lista("avisos", s.avisosEntidad, "entidad", q.get("entidad"));
                case "GET revisiones": return lista("revisiones", s.revisiones, "entidad", q.get("entidad"));
                default: throw new ApiError(404, "No encontramos esa ruta de QA.");
            }
        }
    }

    private static Negocio.Respuesta ok(String mensaje) {
        return new Negocio.Respuesta(200, Json.obj("mensaje", mensaje));
    }

    private static ApiError mal(String mensaje) { return new ApiError(400, mensaje); }

    private static Negocio.Respuesta reiniciar(Map<String, Object> c) {
        Long hora = c.containsKey("fechaHora") ? hora(c.get("fechaHora")) : null;
        Estado nuevo = Semilla.crear();
        if (Boolean.TRUE.equals(c.get("congelado"))) nuevo.reloj.congelar(true);
        if (hora != null) nuevo.reloj.fijar(hora);
        synchronized (Almacen.LOCK) {
            Almacen.s = nuevo;
            Almacen.cambio();
            Negocio.Respuesta r = reloj(nuevo);
            r.cuerpo.put("mensaje", "Datos y contadores reiniciados. Las sesiones se cerraron.");
            return r;
        }
    }

    // ---------------------------------------------------------------- Reloj

    private static Negocio.Respuesta reloj(Estado s) {
        return new Negocio.Respuesta(200, Json.obj("fechaHora", Estado.iso(s.reloj.ahora()),
            "congelado", s.reloj.estaCongelado()));
    }

    private static Negocio.Respuesta ajustarReloj(Estado s, Map<String, Object> c) {
        if (c.isEmpty()) throw mal("Envía avanzar, fechaHora, congelado o restablecer.");
        // Primero se valida todo, para no dejar el reloj a medias
        Long hora = c.containsKey("fechaHora") ? hora(c.get("fechaHora")) : null;
        long suma = 0;
        if (c.containsKey("avanzar")) {
            if (!(c.get("avanzar") instanceof Map)) throw mal("avanzar lleva dias, horas, minutos o segundos.");
            Map<?, ?> a = (Map<?, ?>) c.get("avanzar");
            if (!Set.of("dias", "horas", "minutos", "segundos").containsAll(a.keySet())) {
                throw mal("avanzar lleva dias, horas, minutos o segundos.");
            }
            suma = cantidad(a.get("dias"), 86_400_000) + cantidad(a.get("horas"), 3_600_000)
                + cantidad(a.get("minutos"), 60_000) + cantidad(a.get("segundos"), 1000);
        }
        Object congelado = c.get("congelado");
        if (congelado != null && !(congelado instanceof Boolean)) throw mal("congelado es true o false.");

        if (Boolean.TRUE.equals(c.get("restablecer"))) s.reloj.restablecer();
        if (congelado != null) s.reloj.congelar((Boolean) congelado);
        if (hora != null) s.reloj.fijar(hora);
        if (suma > 0) s.reloj.fijar(s.reloj.ahora() + suma);
        long t = s.reloj.ahora();
        s.sesiones.values().forEach(x -> x.ultimaActividad = Math.min(x.ultimaActividad, t));
        Negocio.procesarTiempo();
        return reloj(s);
    }

    private static long cantidad(Object v, long unidad) {
        if (v == null) return 0;
        if (!(v instanceof BigDecimal) || ((BigDecimal) v).signum() < 0
            || ((BigDecimal) v).compareTo(BigDecimal.valueOf(1_000_000)) > 0) {
            throw mal("Para adelantar usa números de 0 a 1000000.");
        }
        return ((BigDecimal) v).multiply(BigDecimal.valueOf(unidad)).longValue();
    }

    private static long hora(Object v) {
        try {
            return LocalDateTime.parse((String) v).toInstant(Estado.LIMA).toEpochMilli();
        } catch (RuntimeException e) {
            throw mal("fechaHora va en hora de Lima, por ejemplo 2026-03-31T21:59:58.");
        }
    }

    // ---------------------------------------------------------------- Entidades simuladas

    private static Estado.Entidad entidad(Estado s, String codigo) {
        Estado.Entidad e = s.entidades.get(codigo);
        if (e == null) throw new ApiError(404, "Las entidades son LUZ, AGU, EDU e INT.");
        return e;
    }

    private static Negocio.Respuesta comportamiento(Estado.Entidad e, Map<String, Object> c) {
        Map<String, Estado.Modo> nuevos = new LinkedHashMap<>();
        for (String op : c.keySet()) {
            if (!RESPUESTAS.containsKey(op) || !(c.get(op) instanceof Map)) {
                throw mal("Envía consulta, pago o anulacion, cada una con respuesta y demoraSegundos.");
            }
            Map<?, ?> m = (Map<?, ?>) c.get(op);
            Estado.Modo actual = e.modos.get(op);
            Object resp = m.containsKey("respuesta") ? m.get("respuesta") : actual.respuesta;
            if (!(resp instanceof String) || !RESPUESTAS.get(op).contains(resp)) {
                throw mal("Respuestas para " + op + ": " + new TreeSet<>(RESPUESTAS.get(op)) + ".");
            }
            nuevos.put(op, new Estado.Modo((String) resp,
                m.containsKey("demoraSegundos") ? cantidad(m.get("demoraSegundos"), 1000) : actual.demoraMs));
        }
        e.modos.putAll(nuevos);
        return new Negocio.Respuesta(200, vista(e));
    }

    private static Map<String, Object> vista(Estado.Entidad e) {
        Map<String, Object> m = Json.obj("codigo", e.codigo, "nombre", e.nombre);
        e.modos.forEach((op, x) -> m.put(op, Json.obj("respuesta", x.respuesta,
            "demoraSegundos", BigDecimal.valueOf(x.demoraMs, 3), "llamadas", e.llamadas.get(op))));
        return m;
    }

    /** La entidad informa ahora el resultado de un pago que no contestó a tiempo. */
    private static Negocio.Respuesta respuesta(Estado s, Estado.Entidad e, Map<String, Object> c) {
        Object numero = c.get("numeroOperacion"), resp = c.get("respuesta");
        if (!"CONFIRMA".equals(resp) && !"NO_RECIBIDO".equals(resp)) {
            throw mal("respuesta es CONFIRMA o NO_RECIBIDO.");
        }
        Estado.Pago p = s.pagos.values().stream()
            .filter(x -> x.entidad.equals(e.codigo) && x.numero.equals(numero))
            .findFirst().orElseThrow(() -> new ApiError(404, "No hay un pago con ese número en esa entidad."));
        if (!p.estado.equals("PENDIENTE_CONFIRMACION") && !p.estado.equals("REVERTIDO")) {
            throw new ApiError(409, "El pago está " + p.estado + ". Solo se responde uno pendiente o revertido.");
        }
        long t = s.reloj.ahora();
        Negocio.respuestaEntidad(new Estado.Evento(t, "pago", p.id, null, (String) resp), t);
        return new Negocio.Respuesta(200, Json.obj("numeroOperacion", p.numero, "estado", p.estado));
    }

    // ---------------------------------------------------------------- Datos

    private static Negocio.Respuesta estado(Estado s) {
        Map<String, Object> m = Json.obj("ambiente", "QA");
        m.put("reloj", reloj(s).cuerpo);
        m.put("entidades", s.entidades.values().stream().map(Qa::vista).collect(Collectors.toList()));
        m.put("codigoFijo", s.codigoFijo);
        m.put("usuarios", s.usuarios.values().stream().map(u -> {
            Map<String, Object> limites = new TreeMap<>();
            s.pagos.values().stream().filter(p -> p.correo.equals(u.correo)).map(p -> Estado.dia(p.inicio))
                .distinct().forEach(d -> limites.put(d.toString(), Negocio.dinero(Negocio.limiteUsado(u.correo, d))));
            return Json.obj("correo", u.correo, "rol", u.rol, "saldo", Negocio.dinero(u.saldo),
                "limiteUsadoPorDia", limites,
                "pagos", s.pagos.values().stream().filter(p -> p.correo.equals(u.correo)).count());
        }).collect(Collectors.toList()));
        m.put("intentosFallidos", s.intentos.entrySet().stream().filter(x -> x.getValue().fallos > 0)
            .map(x -> Json.obj("correo", x.getKey(), "fallos", x.getValue().fallos, "bloqueadoHasta",
                x.getValue().bloqueadoHasta == 0 ? null : Estado.iso(x.getValue().bloqueadoHasta)))
            .collect(Collectors.toList()));
        return new Negocio.Respuesta(200, m);
    }

    private static Negocio.Respuesta recibos(Estado s, Map<String, String> q) {
        return new Negocio.Respuesta(200, Json.obj("recibos", s.recibos.values().stream()
            .filter(r -> q.get("entidad") == null || r.entidad.equals(q.get("entidad")))
            .filter(r -> q.get("cliente") == null || r.cliente.equals(q.get("cliente")))
            .filter(r -> q.get("numero") == null || r.numero.equals(q.get("numero")))
            .map(Qa::vista).collect(Collectors.toList())));
    }

    private static Map<String, Object> vista(Estado.Recibo r) {
        return Json.obj("entidad", r.entidad, "cliente", r.cliente, "numero", r.numero, "periodo", r.periodo,
            "vencimiento", r.vencimiento.toString(), "monto", Negocio.dinero(r.monto), "estado", r.estado,
            "montoEnEntidad", Negocio.dinero(r.montoEntidad), "pagadoEnEntidad", r.pagadoEnEntidad);
    }

    /** Crea un recibo o cambia uno existente. Con soloEntidad, PagaRuna no se entera hasta la siguiente consulta. */
    private static Negocio.Respuesta guardarRecibo(Estado s, Map<String, Object> c) {
        Estado.Entidad e = entidad(s, String.valueOf(c.get("entidad")));
        if (!(c.get("numero") instanceof String) || ((String) c.get("numero")).isBlank()) throw mal("Falta numero.");
        String numero = ((String) c.get("numero")).strip();
        Object monto = c.get("monto"), pagado = c.get("pagadoEnEntidad");
        if (c.containsKey("monto") && !(monto instanceof BigDecimal)) throw mal("monto es un número, por ejemplo 120.00.");
        if (pagado != null && !(pagado instanceof Boolean)) throw mal("pagadoEnEntidad es true o false.");
        Long cent = monto == null ? null : Negocio.centimos((BigDecimal) monto);

        Estado.Recibo r = s.recibos.get(e.codigo + "|" + numero);
        if (r == null) {
            String cliente = String.valueOf(c.get("cliente")), periodo = String.valueOf(c.get("periodo"));
            String vence = String.valueOf(c.get("vencimiento"));
            if (!cliente.matches("[0-9]{" + e.digitos + "}")) throw mal("cliente lleva " + e.digitos + " dígitos.");
            if (!periodo.matches("\\d{4}-\\d{2}")) throw mal("periodo va como 2026-05.");
            if (cent == null) throw mal("Falta monto.");
            try {
                LocalDate.parse(vence);
            } catch (DateTimeException x) { throw mal("vencimiento va como 2026-06-15."); }
            if (!s.titulares.containsKey(e.codigo + "|" + cliente)) {
                Semilla.titular(s, e.codigo, cliente, texto(c.get("titularNombre"), "Titular"),
                    texto(c.get("titularApellido"), "Prueba"));
            }
            r = Semilla.recibo(s, e.codigo, cliente, numero, periodo, vence, cent);
        } else {
            boolean solo = Boolean.TRUE.equals(c.get("soloEntidad"));
            if (!solo && !r.estado.equals("PENDIENTE")) {
                throw new ApiError(409, "El recibo está " + r.estado + ". Usa soloEntidad para cambiar solo la entidad.");
            }
            if (cent != null) {
                r.montoEntidad = cent;
                if (!solo) r.monto = cent;
            }
        }
        if (pagado != null) r.pagadoEnEntidad = (Boolean) pagado;
        return new Negocio.Respuesta(200, vista(r));
    }

    private static String texto(Object v, String defecto) {
        return v instanceof String && !((String) v).isBlank() ? (String) v : defecto;
    }

    private static Negocio.Respuesta saldo(Estado s, String correo, Map<String, Object> c) {
        Estado.Usuario u = s.usuarios.get(correo);
        if (u == null || !u.rol.equals("CLIENTE")) throw new ApiError(404, "No hay un cliente de prueba con ese correo.");
        if (!(c.get("saldo") instanceof BigDecimal) || ((BigDecimal) c.get("saldo")).signum() < 0) {
            throw mal("saldo es un número desde 0, por ejemplo 121.50.");
        }
        u.saldo = Negocio.centimos((BigDecimal) c.get("saldo"));
        return new Negocio.Respuesta(200, Json.obj("correo", u.correo, "saldo", Negocio.dinero(u.saldo)));
    }

    private static Negocio.Respuesta codigoFijo(Estado s, Map<String, Object> c) {
        Object v = c.get("codigo");
        if (v != null && !(v instanceof String && ((String) v).matches("[0-9]{6}"))) {
            throw mal("codigo es un texto de 6 dígitos, o null para volver a códigos al azar.");
        }
        s.codigoFijo = (String) v;
        return ok(v == null ? "Los próximos pagos usarán un código al azar."
            : "Los próximos pagos usarán el código indicado.");
    }

    private static Negocio.Respuesta lista(String nombre, List<Map<String, Object>> l, String campo, String valor) {
        return new Negocio.Respuesta(200, Json.obj(nombre, l.stream()
            .filter(x -> valor == null || valor.equals(x.get(campo))).collect(Collectors.toList())));
    }
}

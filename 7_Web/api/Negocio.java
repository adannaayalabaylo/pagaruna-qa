import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.Collectors;

/** Reglas de las historias HU-01 a HU-06. */
final class Negocio {
    static final long MINIMO = 100, MAXIMO = 150000, LIMITE_DIARIO = 300000, COMISION = 150, SIN_CODIGO_HASTA = 50000;
    static final long MINUTO = 60_000, QUINCE_MIN = 15 * MINUTO, PLAZO_CONFIRMAR = 10 * MINUTO, VIGENCIA_CODIGO = 90_000;
    static final int MAX_FALLOS = 5, MAX_CODIGOS = 3, MAX_VERIFICACIONES_FALLIDAS = 3, MAX_CONSULTAS = 20, MAX_CLIENTES = 20;
    static final int POR_PAGINA = 10;
    /** Estados en los que el dinero del cliente está reservado o cobrado. */
    private static final Set<String> VIGENTES = Set.of("EN_PROCESO", "PENDIENTE_CONFIRMACION", "CONFIRMADO");

    private static final byte[] SAL_FALSA = Claves.sal();
    /** Peticiones que esperan a la entidad: id del pago o id del intento de anulación. */
    private static final Map<String, CompletableFuture<String>> ESPERAS = new ConcurrentHashMap<>();

    static final class Respuesta {
        final int http;
        final Map<String, Object> cuerpo;
        Respuesta(int http, Map<String, Object> cuerpo) { this.http = http; this.cuerpo = cuerpo; }
    }

    private static Estado s() { return Almacen.s; }
    private static long ahora() { return Almacen.s.reloj.ahora(); }

    // ---------------------------------------------------------------- HU-01 Acceso

    static Respuesta ingresar(Object correoRaw, Object claveRaw) {
        String correo = correoRaw instanceof String ? ((String) correoRaw).strip().toLowerCase(Locale.ROOT) : "";
        String clave = claveRaw instanceof String ? (String) claveRaw : "";
        if (correo.isEmpty() || clave.isEmpty()) throw new ApiError(400, "Ingresa tu correo y tu contraseña.");
        // Los textos muy largos se cuentan por su huella para no guardar claves enormes
        String cuenta = correo.length() > 254 ? Claves.huella(correo) : correo;

        byte[] sal = SAL_FALSA, esperado = null;
        synchronized (Almacen.LOCK) {
            Estado.Usuario u = s().usuarios.get(cuenta);
            if (u != null) { sal = u.sal; esperado = u.hash; }
        }
        // El cálculo se hace siempre, exista o no el correo, para que el tiempo de respuesta no lo delate
        byte[] calculado = Claves.hash(clave.length() > 200 ? "-" : clave, sal);
        boolean correcta = esperado != null && java.security.MessageDigest.isEqual(calculado, esperado);

        synchronized (Almacen.LOCK) {
            procesarTiempo();
            long t = ahora();
            Estado.Intentos i = s().intentos.computeIfAbsent(cuenta, k -> new Estado.Intentos());
            if (i.bloqueadoHasta != 0 && t >= i.bloqueadoHasta) { i.fallos = 0; i.bloqueadoHasta = 0; }
            if (i.bloqueadoHasta != 0) {
                registrar(correoOculto(correo), "INGRESO", "BLOQUEADO", 423, null, null, null);
                throw new ApiError(423, "Demasiados intentos. Espera 15 minutos y vuelve a intentarlo.");
            }
            if (!correcta) {
                if (++i.fallos >= MAX_FALLOS) i.bloqueadoHasta = t + QUINCE_MIN;
                registrar(correoOculto(correo), "INGRESO", "FALLIDO", 401, null, null, null);
                throw new ApiError(401, "Correo o contraseña incorrectos.");
            }
            i.fallos = 0;
            Estado.Usuario u = s().usuarios.get(cuenta);
            String token = Claves.token();
            Estado.Sesion nueva = new Estado.Sesion();
            nueva.correo = u.correo;
            nueva.ultimaActividad = t;
            s().sesiones.values().removeIf(x -> t - x.ultimaActividad >= QUINCE_MIN);
            s().sesiones.put(Claves.huella(token), nueva);
            registrar(u.correo, "INGRESO", "CORRECTO", 200, null, null, null);
            return new Respuesta(200, Json.obj("token", token, "rol", u.rol, "nombre", u.nombre));
        }
    }

    /** Devuelve el usuario de la sesión o responde 401. La actualización automática no cuenta como actividad. */
    static Estado.Usuario sesion(String token, boolean actividad) {
        synchronized (Almacen.LOCK) {
            procesarTiempo();
            String h = token == null ? "" : Claves.huella(token);
            Estado.Sesion ses = s().sesiones.get(h);
            if (ses == null) throw ApiError.sesion();
            if (ahora() - ses.ultimaActividad >= QUINCE_MIN) {
                s().sesiones.remove(h);
                Almacen.cambio();
                throw ApiError.sesion();
            }
            if (actividad) ses.ultimaActividad = ahora();
            return s().usuarios.get(ses.correo);
        }
    }

    static Respuesta salir(String token) {
        synchronized (Almacen.LOCK) {
            s().sesiones.remove(Claves.huella(token));
            Almacen.cambio();
            return new Respuesta(200, Json.obj("mensaje", "Sesión cerrada."));
        }
    }

    static Respuesta cuenta(Estado.Usuario u) {
        synchronized (Almacen.LOCK) {
            Map<String, Object> m = Json.obj("correo", u.correo, "nombre", u.nombre, "rol", u.rol);
            if (u.rol.equals("CLIENTE")) {
                long usado = limiteUsado(u.correo, Estado.dia(ahora()));
                m.put("saldo", dinero(u.saldo));
                m.put("comision", dinero(COMISION));
                m.put("limiteDiario", dinero(LIMITE_DIARIO));
                m.put("limiteUsado", dinero(usado));
                m.put("limiteDisponible", dinero(LIMITE_DIARIO - usado));
            }
            return new Respuesta(200, m);
        }
    }

    static void exigir(Estado.Usuario u, String rol) {
        if (!u.rol.equals(rol)) throw ApiError.permiso();
    }

    // ---------------------------------------------------------------- HU-02 Consulta de deuda

    static Respuesta entidades() {
        synchronized (Almacen.LOCK) {
            return new Respuesta(200, Json.obj("entidades", s().entidades.values().stream()
                .map(e -> Json.obj("codigo", e.codigo, "nombre", e.nombre, "digitos", e.digitos))
                .collect(Collectors.toList())));
        }
    }

    static Respuesta deudas(Estado.Usuario u, String entidad, String clienteRaw) {
        exigir(u, "CLIENTE");
        String cliente = clienteRaw == null ? "" : clienteRaw.strip();
        synchronized (Almacen.LOCK) {
            Estado.Entidad e = s().entidades.get(entidad);
            if (e == null) throw ApiError.datos();
            if (!cliente.matches("[0-9]{" + e.digitos + "}")) {
                throw new ApiError(400, "El código debe tener " + e.digitos + " dígitos.");
            }
            try {
                contarConsulta(u.correo, entidad + "|" + cliente);
            } catch (ApiError x) {
                registrarConsulta(u, entidad, cliente, x.http);
                throw x;
            }
        }
        boolean respondio = EntidadSimulada.consultar(entidad);
        synchronized (Almacen.LOCK) {
            procesarTiempo();
            Estado.Titular t = s().titulares.get(entidad + "|" + cliente);
            int http = !respondio ? 503 : t == null ? 404 : 200;
            registrarConsulta(u, entidad, cliente, http);
            if (http == 503) throw new ApiError(503, "Servicio no disponible");
            if (http == 404) throw new ApiError(404, "No encontramos ese código de cliente.");

            List<Object> pendientes = new ArrayList<>(), avisos = new ArrayList<>();
            List<Estado.Recibo> todos = s().recibos.values().stream()
                .filter(r -> r.entidad.equals(entidad) && r.cliente.equals(cliente))
                .sorted(Comparator.comparing((Estado.Recibo r) -> r.vencimiento).thenComparing(r -> r.numero))
                .collect(Collectors.toList());
            for (Estado.Recibo r : todos) {
                if (r.estado.equals("EN_PROCESO")) {
                    avisos.add("El recibo de " + r.periodo + " está en proceso de pago.");
                    continue;
                }
                if (!r.estado.equals("PENDIENTE")) continue;
                // PagaRuna se pone al día con lo que informa la entidad
                r.monto = r.montoEntidad;
                r.informadoPagado = r.pagadoEnEntidad;
                if (r.pagadoEnEntidad) continue;
                pendientes.add(Json.obj("numero", r.numero, "periodo", r.periodo,
                    "vencimiento", r.vencimiento.toString(), "monto", dinero(r.monto),
                    "pagable", r.enRango(), "mensaje", r.enRango() ? null : "Págalo en la entidad"));
            }
            boolean sinDeuda = pendientes.isEmpty() && avisos.isEmpty();
            Map<String, Object> m = Json.obj("entidad", entidad, "cliente", cliente);
            if (!sinDeuda) m.put("titular", nombreOculto(t));
            m.put("recibos", pendientes);
            m.put("avisos", avisos);
            if (sinDeuda) m.put("mensaje", "Este código no tiene recibos pendientes.");
            return new Respuesta(200, m);
        }
    }

    private static void contarConsulta(String correo, String codigo) {
        long t = ahora();
        Estado.Consultas c = s().consultas.computeIfAbsent(correo, k -> new Estado.Consultas());
        c.horas.removeIf(h -> h <= t - MINUTO || h > t);
        if (c.horas.size() >= MAX_CONSULTAS) {
            throw new ApiError(429, "Hiciste demasiadas consultas. Espera un minuto.");
        }
        LocalDate hoy = Estado.dia(t);
        if (!hoy.equals(c.dia)) { c.dia = hoy; c.codigos.clear(); }
        if (!c.codigos.contains(codigo) && c.codigos.size() >= MAX_CLIENTES) {
            throw new ApiError(429, "Llegaste al máximo de códigos por hoy. Vuelve mañana.");
        }
        c.codigos.add(codigo);
        c.horas.add(t);
        Almacen.cambio();
    }

    private static void registrarConsulta(Estado.Usuario u, String entidad, String cliente, int http) {
        String oculto = "*".repeat(cliente.length() - 3) + cliente.substring(cliente.length() - 3);
        registrar(u.correo, "CONSULTA", http == 200 ? "CORRECTO" : "RECHAZADO", http, entidad + " " + oculto, null, null);
    }

    static String nombreOculto(Estado.Titular t) {
        String primero = t.nombre.strip().split("\\s+")[0];
        String segundo = t.segundo == null ? "" : t.segundo.strip();
        if (segundo.isEmpty()) return primero;
        return primero + " " + new String(Character.toChars(segundo.codePointAt(0))).toUpperCase(Locale.ROOT) + ".";
    }

    // ---------------------------------------------------------------- HU-03 Pago

    static Respuesta pagar(Estado.Usuario u, String claveRaw, Map<String, Object> datos) {
        exigir(u, "CLIENTE");
        Object ent = datos.get("entidad"), num = datos.get("numeroRecibo"), mon = datos.get("monto");
        String clave = claveRaw == null ? "" : claveRaw.strip().toLowerCase(Locale.ROOT);
        if (!clave.matches("[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}")
            || !(ent instanceof String) || !(num instanceof String) || ((String) num).isBlank()
            || !(mon instanceof BigDecimal)) throw ApiError.datos();
        long monto = centimos((BigDecimal) mon);
        String entidad = (String) ent, recibo = ((String) num).strip();

        Estado.Pago p;
        boolean repetido, pideCodigo;
        synchronized (Almacen.LOCK) {
            procesarTiempo();
            if (!s().entidades.containsKey(entidad)) throw ApiError.datos();
            String k = u.correo + "|" + clave;
            repetido = s().claves.containsKey(k);
            if (repetido) {
                p = s().pagos.get(s().claves.get(k));
                if (!p.entidad.equals(entidad) || !p.recibo.equals(recibo) || p.monto != monto) {
                    throw new ApiError(422, "Esta solicitud ya se usó en otro pago. Empieza de nuevo.");
                }
            } else {
                Estado.Recibo r = s().recibos.get(entidad + "|" + recibo);
                validarPago(u, r, monto);
                p = crearPago(u, r, k);
            }
            pideCodigo = p.esperaCodigo;
            if (pideCodigo) return respuestaPago(p);
        }
        return repetido ? esperarRepetido(p) : enviarPago(p);
    }

    private static void validarPago(Estado.Usuario u, Estado.Recibo r, long monto) {
        if (r == null) throw new ApiError(404, "No encontramos ese recibo.");
        if (!r.estado.equals("PENDIENTE")) throw new ApiError(409, "Este recibo ya fue pagado o está en proceso.");
        if (r.monto != monto) throw new ApiError(422, "El monto del recibo cambió. Consulta la deuda otra vez.");
        if (!r.enRango()) throw new ApiError(422, "Págalo en la entidad");

        // Primero el más antiguo. No bloquean los recibos fuera de rango ni los que la entidad ya dio por pagados
        Optional<Estado.Recibo> previo = s().recibos.values().stream()
            .filter(o -> o.mismoCliente(r) && o.vencimiento.isBefore(r.vencimiento))
            .filter(o -> enTramite(o) || (o.estado.equals("PENDIENTE") && o.enRango() && !o.informadoPagado))
            .min(Comparator.comparing((Estado.Recibo o) -> o.vencimiento).thenComparing(o -> o.numero));
        if (previo.isPresent()) {
            Estado.Recibo o = previo.get();
            throw new ApiError(422, enTramite(o)
                ? "El recibo de " + o.periodo + " está en proceso. Espera a que se resuelva."
                : "Primero paga el recibo de " + o.periodo + ".");
        }
        LocalDate hoy = Estado.dia(ahora());
        long disponible = LIMITE_DIARIO - limiteUsado(u.correo, hoy);
        if (monto > disponible) {
            throw new ApiError(422, "Superas tu límite diario. Hoy puedes pagar hasta " + soles(disponible) + ".");
        }
        if (monto + COMISION > u.saldo) {
            throw new ApiError(422, "Tu saldo no alcanza. Necesitas " + soles(monto + COMISION)
                + " y tienes " + soles(u.saldo) + ".");
        }
        if (monto > SIN_CODIGO_HASTA) {
            long fallidas = s().pagos.values().stream().filter(p -> p.correo.equals(u.correo)
                && "CODIGOS_INCORRECTOS".equals(p.motivoRechazo) && Estado.dia(p.inicio).equals(hoy)).count();
            if (fallidas >= MAX_VERIFICACIONES_FALLIDAS) {
                throw new ApiError(422, "Llegaste al máximo de verificaciones fallidas de hoy. Intenta mañana.");
            }
        }
    }

    /** Un recibo está en trámite si se está pagando o si su pago se está anulando en este momento. */
    private static boolean enTramite(Estado.Recibo r) {
        return r.estado.equals("EN_PROCESO") || s().pagos.values().stream()
            .anyMatch(p -> p.anulando && p.entidad.equals(r.entidad) && p.recibo.equals(r.numero));
    }

    /** Reserva a la vez el recibo, el saldo y el límite. */
    private static Estado.Pago crearPago(Estado.Usuario u, Estado.Recibo r, String clave) {
        Estado.Pago p = new Estado.Pago();
        p.id = UUID.randomUUID().toString();
        p.numero = String.format("%010d", s().siguienteOperacion++);
        p.correo = u.correo;
        p.entidad = r.entidad;
        p.recibo = r.numero;
        p.monto = r.monto;
        p.comision = COMISION;
        p.inicio = ahora();
        u.saldo -= p.total();
        r.estado = "EN_PROCESO";
        s().pagos.put(p.id, p);
        s().claves.put(clave, p.id);
        if (p.monto > SIN_CODIGO_HASTA) {
            String codigo = s().codigoFijo != null ? s().codigoFijo : Claves.codigo();
            p.esperaCodigo = true;
            p.codigoEnviado = p.inicio;
            p.codigoHash = Claves.sha(p.id + codigo);
            p.http = 403;
            correo(p, "Código de verificación", "Tu código para el pago " + p.numero + " es " + codigo
                + ". Vale por 90 segundos.", codigo, p.inicio);
            registrar(p.correo, "PAGO", "CODIGO_SOLICITADO", 403, null, p, null);
        } else {
            ESPERAS.put(p.id, new CompletableFuture<>());
        }
        Almacen.cambio();
        return p;
    }

    /** Llama a la entidad y espera su respuesta como máximo 5 segundos. */
    private static Respuesta enviarPago(Estado.Pago p) {
        Almacen.guardar();
        CompletableFuture<String> espera = ESPERAS.get(p.id);
        synchronized (Almacen.LOCK) {
            vigente(p);
            EntidadSimulada.enviar("pago", p, null);
        }
        esperar(espera, EntidadSimulada.ESPERA_REAL_MS);
        synchronized (Almacen.LOCK) {
            ESPERAS.remove(p.id);
            vigente(p);
            if (p.estado.equals("EN_PROCESO")) dejarPendiente(p, "La entidad no respondió en 5 segundos");
            espera.complete(p.estado);
            return respuestaPago(p);
        }
    }

    private static Respuesta esperarRepetido(Estado.Pago p) {
        CompletableFuture<String> espera = ESPERAS.get(p.id);
        if (espera != null) esperar(espera, EntidadSimulada.ESPERA_REAL_MS + 3000);
        synchronized (Almacen.LOCK) {
            vigente(p);
            return respuestaPago(p);
        }
    }

    static Respuesta verificar(Estado.Usuario u, String id, Object codigoRaw) {
        exigir(u, "CLIENTE");
        if (!(codigoRaw instanceof String) || !((String) codigoRaw).matches("[0-9]{6}")) throw ApiError.datos();
        Estado.Pago p;
        synchronized (Almacen.LOCK) {
            procesarTiempo();
            p = pagoPropio(u, id);
            if ("CODIGO_VENCIDO".equals(p.motivoRechazo)) return respuestaPago(p);
            if (!p.esperaCodigo) throw new ApiError(422, "Este pago ya no espera un código.");
            Almacen.cambio();
            if (!java.security.MessageDigest.isEqual(Claves.sha(p.id + codigoRaw), p.codigoHash)) {
                p.codigosIncorrectos++;
                if (p.codigosIncorrectos >= MAX_CODIGOS) {
                    rechazar(p, "CODIGOS_INCORRECTOS", 403,
                        "Pago rechazado por 3 códigos incorrectos. No se te cobró.", ahora());
                    return respuestaPago(p);
                }
                registrar(p.correo, "VERIFICACION", "CODIGO_INCORRECTO", 403, null, p, null);
                Map<String, Object> m = vistaPago(p);
                m.put("mensaje", "Código incorrecto. Intentos restantes: " + (MAX_CODIGOS - p.codigosIncorrectos) + ".");
                return new Respuesta(403, m);
            }
            p.esperaCodigo = false;
            p.codigoHash = null;
            ESPERAS.put(p.id, new CompletableFuture<>());
        }
        return enviarPago(p);
    }

    // ---------------------------------------------------------------- HU-04 Estado y respuestas de la entidad

    /**
     * Aplica todo lo que debía ocurrir hasta la hora actual, en orden: códigos vencidos, plazos de
     * 10 minutos y respuestas tardías de la entidad. Con el candado tomado.
     */
    static void procesarTiempo() {
        long t = ahora();
        while (true) {
            Estado.Pago pago = null;
            Estado.Evento evento = null;
            long cuando = Long.MAX_VALUE;
            for (Estado.Pago p : s().pagos.values()) {
                long c = Long.MAX_VALUE;
                if (p.esperaCodigo && t > p.codigoEnviado + VIGENCIA_CODIGO) c = p.codigoEnviado + VIGENCIA_CODIGO;
                else if (p.estado.equals("PENDIENTE_CONFIRMACION") && t >= p.pendienteDesde + PLAZO_CONFIRMAR) {
                    c = p.pendienteDesde + PLAZO_CONFIRMAR;
                }
                if (c < cuando) { cuando = c; pago = p; }
            }
            // Si coincide con el plazo, primero se revierte: la confirmación de ese instante es tardía
            for (Estado.Evento e : s().eventos) {
                if (e.cuando <= t && e.cuando < cuando) { cuando = e.cuando; evento = e; }
            }
            if (evento != null) {
                s().eventos.remove(evento);
                Almacen.cambio();
                respuestaEntidad(evento, cuando);
            } else if (pago == null) {
                return;
            } else if (pago.esperaCodigo) {
                rechazar(pago, "CODIGO_VENCIDO", 403, "Pago rechazado porque el código venció. No se te cobró.", cuando);
            } else {
                revertir(pago, cuando);
            }
        }
    }

    /** Llega una respuesta de la entidad. Con el candado tomado. */
    static void respuestaEntidad(Estado.Evento e, long cuando) {
        Estado.Pago p = s().pagos.get(e.pagoId);
        if (p == null) return;
        if (e.operacion.equals("anulacion")) { respuestaAnulacion(p, e, cuando); return; }
        Estado.Recibo r = reciboDe(p);
        String resp = e.respuesta;
        if (resp.equals("CONFIRMA")) {
            // La entidad valida con sus propios datos antes de aceptar
            if (r.pagadoEnEntidad) resp = "YA_PAGADO";
            else if (r.montoEntidad != p.monto) resp = "MONTO_CAMBIO";
            else r.pagadoEnEntidad = true;
        }
        if (resp.equals("YA_PAGADO")) r.informadoPagado = true;
        Almacen.cambio();
        boolean enLinea = p.estado.equals("EN_PROCESO") && !p.esperaCodigo;
        boolean pendiente = p.estado.equals("PENDIENTE_CONFIRMACION");
        if (enLinea || pendiente) {
            switch (resp) {
                case "CONFIRMA":
                    confirmar(p, r, cuando);
                    break;
                case "RECHAZA": case "NO_RECIBIDO": case "YA_PAGADO": case "MONTO_CAMBIO":
                    if (pendiente) revertir(p, cuando);
                    else if (resp.equals("YA_PAGADO")) {
                        rechazar(p, resp, 409, "Este recibo ya fue pagado o está en proceso.", cuando);
                    } else if (resp.equals("MONTO_CAMBIO")) {
                        rechazar(p, resp, 422, "El monto del recibo cambió. Consulta la deuda otra vez.", cuando);
                    } else rechazar(p, resp, 422, "La entidad rechazó el pago. No se te cobró.", cuando);
                    break;
                default:
                    if (enLinea) dejarPendiente(p, "Falla de la entidad: " + resp);
                    else registrar(p.correo, "PAGO", p.estado, null, "Falla de la entidad: " + resp, p, null);
            }
        } else if (p.estado.equals("REVERTIDO") && resp.equals("CONFIRMA")) {
            r.informadoPagado = true;
            paraRevision(p, "Confirmación tardía: la entidad confirmó un pago ya revertido",
                "El pago " + p.numero + " fue revertido.", cuando);
        }
        CompletableFuture<String> f = ESPERAS.get(p.id);
        if (f != null) f.complete(p.estado);
    }

    private static void confirmar(Estado.Pago p, Estado.Recibo r, long cuando) {
        boolean enLinea = p.estado.equals("EN_PROCESO");
        p.estado = "CONFIRMADO";
        p.confirmacion = cuando;
        if (enLinea) p.http = 201;
        r.estado = "PAGADO";
        registrar(p.correo, "PAGO", "CONFIRMADO", enLinea ? 201 : null, null, p, null, cuando);
        aviso(p, "Tu pago está confirmado", cuando);
    }

    private static void dejarPendiente(Estado.Pago p, String detalle) {
        p.estado = "PENDIENTE_CONFIRMACION";
        p.pendienteDesde = ahora();
        p.http = 202;
        registrar(p.correo, "PAGO", p.estado, 202, detalle, p, null);
    }

    private static void rechazar(Estado.Pago p, String motivo, int http, String mensaje, long cuando) {
        devolver(p, "RECHAZADO");
        p.motivoRechazo = motivo;
        p.mensajeRechazo = mensaje;
        p.http = http;
        registrar(p.correo, "PAGO", "RECHAZADO", http, mensaje, p, null, cuando);
    }

    private static void revertir(Estado.Pago p, long cuando) {
        devolver(p, "REVERTIDO");
        registrar(p.correo, "PAGO", "REVERTIDO", null, null, p, null, cuando);
        aviso(p, "Tu pago se revirtió", cuando);
    }

    /** Único lugar donde se devuelve dinero. El límite se libera solo, porque se calcula con los pagos vigentes. */
    private static void devolver(Estado.Pago p, String estadoFinal) {
        if (!VIGENTES.contains(p.estado)) {
            throw new IllegalStateException("El pago " + p.numero + " ya tiene un estado final");
        }
        p.estado = estadoFinal;
        p.esperaCodigo = false;
        p.codigoHash = null;
        s().usuarios.get(p.correo).saldo += p.total();
        reciboDe(p).estado = "PENDIENTE";
        Almacen.cambio();
    }

    static Respuesta verPago(Estado.Usuario u, String id) {
        synchronized (Almacen.LOCK) {
            Estado.Pago p = u.rol.equals("SUPERVISOR") ? s().pagos.get(id) : pagoPropio(u, id);
            if (p == null) throw ApiError.sinPago();
            return new Respuesta(200, vistaPara(u, p));
        }
    }

    // ---------------------------------------------------------------- HU-05 Historial y constancia

    static Respuesta historial(Estado.Usuario u, Map<String, String> q) {
        if (u.rol.equals("SUPERVISOR")) return buscarOperacion(u, q.get("numeroOperacion"));
        if (q.containsKey("numeroOperacion")) throw ApiError.permiso();
        String entidad = vacioANulo(q.get("entidad")), pag = vacioANulo(q.get("pagina"));
        LocalDate desde = fecha(q.get("desde")), hasta = fecha(q.get("hasta"));
        if (pag != null && !pag.matches("[1-9][0-9]{0,8}")) throw ApiError.datos();
        int pagina = pag == null ? 1 : Integer.parseInt(pag);
        if (desde != null && hasta != null && desde.isAfter(hasta)) {
            throw new ApiError(400, "Revisa las fechas: la inicial no puede ser posterior a la final.");
        }
        synchronized (Almacen.LOCK) {
            if (entidad != null && !s().entidades.containsKey(entidad)) throw ApiError.datos();
            List<Estado.Pago> l = s().pagos.values().stream()
                .filter(p -> p.correo.equals(u.correo))
                .filter(p -> entidad == null || p.entidad.equals(entidad))
                .filter(p -> desde == null || !Estado.dia(p.inicio).isBefore(desde))
                .filter(p -> hasta == null || !Estado.dia(p.inicio).isAfter(hasta))
                .sorted(Comparator.comparingLong((Estado.Pago p) -> p.inicio).thenComparing(p -> p.numero).reversed())
                .collect(Collectors.toList());
            Map<String, Object> m = Json.obj("pagina", pagina,
                "totalPaginas", (l.size() + POR_PAGINA - 1) / POR_PAGINA, "totalPagos", l.size(),
                "pagos", l.stream().skip((pagina - 1L) * POR_PAGINA).limit(POR_PAGINA)
                    .map(Negocio::datosPago).collect(Collectors.toList()));
            if (l.isEmpty()) {
                boolean filtro = entidad != null || desde != null || hasta != null;
                m.put("mensaje", filtro ? "No encontramos pagos con esos datos." : "Todavía no tienes pagos.");
            }
            return new Respuesta(200, m);
        }
    }

    /** Devuelve el nombre del archivo y su contenido. */
    static Object[] constancia(Estado.Usuario u, String id) {
        exigir(u, "CLIENTE");
        synchronized (Almacen.LOCK) {
            Estado.Pago p = pagoPropio(u, id);
            if (!p.estado.equals("CONFIRMADO") && !p.estado.equals("ANULADO")) {
                throw new ApiError(422, "Solo hay constancia para pagos confirmados o anulados.");
            }
            return new Object[]{"constancia-" + p.numero + ".pdf",
                Pdf.constancia(p, s().entidades.get(p.entidad).nombre)};
        }
    }

    // ---------------------------------------------------------------- HU-06 Anulación

    private static Respuesta buscarOperacion(Estado.Usuario u, String numeroRaw) {
        String numero = numeroRaw == null ? "" : numeroRaw.strip();
        if (!numero.matches("[0-9]{10}")) {
            throw new ApiError(400, "El número de operación debe tener 10 dígitos.");
        }
        synchronized (Almacen.LOCK) {
            Estado.Pago p = s().pagos.values().stream().filter(x -> x.numero.equals(numero))
                .findFirst().orElseThrow(ApiError::sinPago);
            return new Respuesta(200, vistaPara(u, p));
        }
    }

    static Respuesta anular(Estado.Usuario u, String id, Object motivoRaw) {
        exigir(u, "SUPERVISOR");
        long pedido;
        synchronized (Almacen.LOCK) { pedido = ahora(); }
        String motivo = motivoRaw instanceof String ? ((String) motivoRaw).strip() : "";
        int largo = motivo.codePointCount(0, motivo.length());
        if (largo < 10 || largo > 200) throw new ApiError(400, "El motivo debe tener entre 10 y 200 caracteres.");

        Estado.Pago p;
        String intento;
        CompletableFuture<String> espera;
        while (true) {
            CompletableFuture<String> otra;
            synchronized (Almacen.LOCK) {
                procesarTiempo();
                p = s().pagos.get(id);
                if (p == null) throw ApiError.sinPago();
                otra = p.anulando ? ESPERAS.get(p.intentoAnulacion) : null;
                if (otra == null) {
                    validarAnulacion(p, pedido);
                    intento = UUID.randomUUID().toString();
                    espera = new CompletableFuture<>();
                    ESPERAS.put(intento, espera);
                    p.anulando = true;
                    p.intentoAnulacion = intento;
                    p.motivoAnulacion = motivo;
                    p.supervisor = u.correo;
                    Almacen.cambio();
                    break;
                }
            }
            // Otro pedido está en curso: se espera su resultado y se vuelve a revisar el pago
            esperar(otra, EntidadSimulada.ESPERA_REAL_MS + 3000);
        }
        Almacen.guardar();
        synchronized (Almacen.LOCK) {
            vigente(p);
            EntidadSimulada.enviar("anulacion", p, intento);
        }
        esperar(espera, EntidadSimulada.ESPERA_REAL_MS);
        synchronized (Almacen.LOCK) {
            vigente(p);
            String r = espera.getNow("SIN_RESPUESTA");
            if (!r.equals("ACEPTA")) {
                p.anulando = false;
                p.motivoAnulacion = null;
                p.supervisor = null;
                Almacen.cambio();
            }
            p.intentoAnulacion = null;
            ESPERAS.remove(intento);
            espera.complete(r);
            if (r.equals("ACEPTA")) return new Respuesta(200, vistaPara(u, p));
            if (r.equals("NO_ACEPTA")) {
                throw new ApiError(422, "La entidad no aceptó la anulación. El pago sigue confirmado.");
            }
            throw new ApiError(503, "La entidad no respondió. El pago sigue confirmado.");
        }
    }

    private static void validarAnulacion(Estado.Pago p, long pedido) {
        if (!p.estado.equals("CONFIRMADO")) throw new ApiError(422, "Solo se pueden anular pagos confirmados.");
        if (pedido >= limiteAnulacion(p.confirmacion)) throw new ApiError(422, "El plazo para anular este pago terminó.");
        Estado.Recibo r = reciboDe(p);
        Optional<Estado.Recibo> nuevo = s().recibos.values().stream()
            .filter(o -> o.mismoCliente(r) && o.vencimiento.isAfter(r.vencimiento) && !o.estado.equals("PENDIENTE"))
            .max(Comparator.comparing((Estado.Recibo o) -> o.vencimiento).thenComparing(o -> o.numero));
        if (nuevo.isPresent()) {
            Estado.Recibo o = nuevo.get();
            throw new ApiError(422, o.estado.equals("PAGADO")
                ? "Primero anula el pago del recibo de " + o.periodo + "."
                : "El recibo de " + o.periodo + " está en proceso. Espera a que se resuelva.");
        }
    }

    /** Las primeras 22:00:00 de Lima posteriores a la confirmación. */
    static long limiteAnulacion(long confirmacion) {
        LocalDate dia = Estado.dia(confirmacion);
        long corte = dia.atTime(22, 0).toInstant(Estado.LIMA).toEpochMilli();
        return confirmacion < corte ? corte : dia.plusDays(1).atTime(22, 0).toInstant(Estado.LIMA).toEpochMilli();
    }

    private static void respuestaAnulacion(Estado.Pago p, Estado.Evento e, long cuando) {
        if (p.anulando && e.intento.equals(p.intentoAnulacion)) {
            if (e.respuesta.equals("ACEPTA")) {
                devolver(p, "ANULADO");
                p.anulacion = cuando;
                p.anulando = false;
                Estado.Recibo r = reciboDe(p);
                r.pagadoEnEntidad = false;
                r.informadoPagado = false;
                registrar(p.supervisor, "ANULACION", "ANULADO", 200, null, p, p.motivoAnulacion, cuando);
                aviso(p, "Tu pago se anuló", cuando);
            }
            CompletableFuture<String> f = ESPERAS.get(e.intento);
            if (f != null) f.complete(e.respuesta);
        } else if (e.respuesta.equals("ACEPTA") && p.estado.equals("CONFIRMADO")) {
            paraRevision(p, "Aceptación tardía: la entidad aceptó una anulación fuera de tiempo",
                "El pago " + p.numero + " sigue vigente.", cuando);
        }
    }

    static Respuesta revisiones(Estado.Usuario u) {
        exigir(u, "SUPERVISOR");
        synchronized (Almacen.LOCK) {
            List<Object> l = new ArrayList<>(s().revisiones);
            Collections.reverse(l);
            return new Respuesta(200, Json.obj("revisiones", l));
        }
    }

    // ---------------------------------------------------------------- Arranque

    /** Al iniciar el servidor: lo que estaba a medias se trata como una entidad que no respondió. */
    static void recuperar() {
        synchronized (Almacen.LOCK) {
            for (Estado.Pago p : s().pagos.values()) {
                if (p.estado.equals("EN_PROCESO") && !p.esperaCodigo) dejarPendiente(p, "El servidor se reinició");
                if (p.anulando) {
                    p.anulando = false;
                    p.intentoAnulacion = null;
                    paraRevision(p, "El servidor se reinició durante una anulación",
                        "El pago " + p.numero + " sigue vigente.", ahora());
                }
            }
            procesarTiempo();
        }
        Almacen.guardar();
    }

    // ---------------------------------------------------------------- Apoyo

    static long limiteUsado(String correo, LocalDate dia) {
        return s().pagos.values().stream()
            .filter(p -> p.correo.equals(correo) && VIGENTES.contains(p.estado) && Estado.dia(p.inicio).equals(dia))
            .mapToLong(p -> p.monto).sum();
    }

    private static Estado.Pago pagoPropio(Estado.Usuario u, String id) {
        Estado.Pago p = s().pagos.get(id);
        if (p == null || !p.correo.equals(u.correo)) throw ApiError.sinPago();
        return p;
    }

    private static Estado.Recibo reciboDe(Estado.Pago p) { return s().recibos.get(p.entidad + "|" + p.recibo); }

    private static void vigente(Estado.Pago p) {
        if (s().pagos.get(p.id) != p) throw new ApiError(503, "Los datos se reiniciaron. Empieza de nuevo.");
    }

    private static void esperar(CompletableFuture<String> f, long ms) {
        try {
            f.get(ms, TimeUnit.MILLISECONDS);
        } catch (TimeoutException e) {
            // Sin respuesta a tiempo: quien llama decide según el estado
        } catch (InterruptedException | ExecutionException e) {
            throw new IllegalStateException(e);
        }
    }

    private static Respuesta respuestaPago(Estado.Pago p) { return new Respuesta(p.http, vistaPago(p)); }

    private static Map<String, Object> vistaPago(Estado.Pago p) {
        return Json.obj("mensaje", mensaje(p), "pago", datosPago(p));
    }

    /** El Supervisor ve además los datos de la anulación. El cliente no ve quién anuló ni el motivo. */
    private static Map<String, Object> vistaPara(Estado.Usuario u, Estado.Pago p) {
        if (!u.rol.equals("SUPERVISOR")) return vistaPago(p);
        boolean anulado = p.estado.equals("ANULADO");
        Map<String, Object> d = datosPago(p);
        d.put("cliente", correoOculto(p.correo));
        d.put("anularAntesDe", p.estado.equals("CONFIRMADO") ? Estado.iso(limiteAnulacion(p.confirmacion)) : null);
        d.put("motivoAnulacion", anulado ? p.motivoAnulacion : null);
        d.put("supervisor", anulado ? p.supervisor : null);
        return Json.obj("mensaje",
            anulado ? "Pago anulado. Se devolvieron " + soles(p.total()) + " al cliente." : null, "pago", d);
    }

    private static Map<String, Object> datosPago(Estado.Pago p) {
        return Json.obj("id", p.id, "numeroOperacion", p.numero, "entidad", p.entidad,
            "entidadNombre", s().entidades.get(p.entidad).nombre, "numeroRecibo", p.recibo,
            "periodo", reciboDe(p).periodo,
            "monto", dinero(p.monto), "comision", dinero(p.comision), "total", dinero(p.total()),
            "estado", p.estado, "esperaCodigo", p.esperaCodigo,
            "fechaInicio", Estado.iso(p.inicio), "fechaConfirmacion", Estado.iso(p.confirmacion),
            "fechaAnulacion", Estado.iso(p.anulacion),
            "tieneConstancia", p.estado.equals("CONFIRMADO") || p.estado.equals("ANULADO"));
    }

    private static String mensaje(Estado.Pago p) {
        switch (p.estado) {
            case "CONFIRMADO": return "Pago confirmado. Número de operación: " + p.numero + ".";
            case "RECHAZADO": return p.mensajeRechazo;
            case "REVERTIDO": return "La entidad no confirmó tu pago. Te devolvimos " + soles(p.total()) + ".";
            case "ANULADO": return "Tu pago fue anulado. Te devolvimos " + soles(p.total()) + ".";
            case "PENDIENTE_CONFIRMACION":
                return "Estamos confirmando tu pago con la entidad. Tendrás el resultado en un máximo de 10 minutos.";
            default:
                return p.esperaCodigo ? "Ingresa el código de 6 dígitos que enviamos a tu correo."
                    : "Tu pago está en proceso.";
        }
    }

    static void registrar(String usuario, String operacion, String resultado, Integer http, String detalle,
                          Estado.Pago p, String motivo) {
        registrar(usuario, operacion, resultado, http, detalle, p, motivo, ahora());
    }

    private static void registrar(String usuario, String operacion, String resultado, Integer http, String detalle,
                                  Estado.Pago p, String motivo, long cuando) {
        s().registros.add(Json.obj("fechaHora", Estado.iso(cuando), "usuario", usuario, "operacion", operacion,
            "resultado", resultado, "http", http, "detalle", detalle,
            "numeroOperacion", p == null ? null : p.numero, "motivo", motivo));
        Almacen.cambio();
    }

    private static void paraRevision(Estado.Pago p, String causa, String textoAviso, long cuando) {
        s().avisosEntidad.add(Json.obj("fechaHora", Estado.iso(cuando), "entidad", p.entidad,
            "numeroOperacion", p.numero, "mensaje", textoAviso));
        s().revisiones.add(Json.obj("fechaHora", Estado.iso(cuando), "numeroOperacion", p.numero,
            "entidad", p.entidad, "numeroRecibo", p.recibo, "causa", causa));
        registrar("sistema", "REVISION", p.estado, null, causa, p, null, cuando);
    }

    private static void aviso(Estado.Pago p, String asunto, long cuando) {
        String extra = p.estado.equals("CONFIRMADO") ? "" : " El recibo vuelve a estar pendiente.";
        correo(p, asunto, "Operación " + p.numero + ". Estado: " + p.estado + "." + extra, null, cuando);
    }

    /** Buzón simulado: ningún correo sale del sistema. */
    private static void correo(Estado.Pago p, String asunto, String texto, String codigo, long cuando) {
        Map<String, Object> m = Json.obj("fechaHora", Estado.iso(cuando), "para", p.correo, "asunto", asunto,
            "texto", texto, "numeroOperacion", p.numero);
        if (codigo != null) m.put("codigo", codigo);
        s().correos.add(m);
        Almacen.cambio();
    }

    private static String correoOculto(String correo) {
        int a = correo.indexOf('@');
        if (a < 1 || correo.length() > 254) return "***";
        return correo.charAt(0) + "***" + correo.substring(a);
    }

    static BigDecimal dinero(long centimos) { return BigDecimal.valueOf(centimos, 2); }

    static String soles(long centimos) { return "S/ " + String.format(Locale.US, "%,.2f", dinero(centimos)); }

    static long centimos(BigDecimal v) {
        if (v.precision() - v.scale() > 10 || v.stripTrailingZeros().scale() > 2) throw ApiError.datos();
        return v.movePointRight(2).longValueExact();
    }

    private static String vacioANulo(String t) { return t == null || t.isBlank() ? null : t.strip(); }

    private static LocalDate fecha(String raw) {
        String t = vacioANulo(raw);
        if (t == null) return null;
        try {
            return LocalDate.parse(t);
        } catch (DateTimeException e) { throw ApiError.datos(); }
    }
}

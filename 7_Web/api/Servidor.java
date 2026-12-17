import com.sun.net.httpserver.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;

/** Punto de entrada. Atiende la web, la API y, solo en el ambiente de QA, las rutas /qa. */
public final class Servidor {
    private static final int MAX_CUERPO = 64 * 1024;
    private static final Map<String, String> TIPOS = Map.of("html", "text/html; charset=utf-8",
        "css", "text/css; charset=utf-8", "js", "text/javascript; charset=utf-8", "svg", "image/svg+xml");

    private static Path web;
    private static boolean ambienteQa;

    public static void main(String[] args) throws Exception {
        // Evita esperas de 40 ms por respuesta en conexiones reutilizadas
        System.setProperty("sun.net.httpserver.nodelay", "true");
        Path base = Paths.get(args.length > 0 ? args[0] : ".").toAbsolutePath().normalize();
        web = base.resolve("web");
        ambienteQa = "QA".equals(System.getenv("PAGARUNA_AMBIENTE"));
        int puerto = Integer.parseInt(System.getenv().getOrDefault("PAGARUNA_PUERTO", "8080"));

        // Solo se atiende a este equipo. Se abre primero el puerto para no tocar los datos si ya está en uso
        HttpServer principal;
        try {
            principal = HttpServer.create(new InetSocketAddress("127.0.0.1", puerto), 200);
        } catch (BindException e) {
            System.out.println("El puerto " + puerto + " ya esta en uso. Es posible que PagaRuna ya este abierta:");
            System.out.println("prueba http://localhost:" + puerto);
            System.exit(1);
            return;
        }
        Almacen.abrir(base.resolve("datos").resolve("estado.bin"));
        Negocio.recuperar();

        ExecutorService hilos = Executors.newCachedThreadPool();
        List<HttpServer> servidores = new ArrayList<>(List.of(principal));
        try {
            servidores.add(HttpServer.create(new InetSocketAddress("::1", puerto), 200));
        } catch (IOException e) {
            // El equipo no tiene IPv6: basta con 127.0.0.1
        }
        for (HttpServer h : servidores) {
            h.createContext("/", Servidor::atender);
            h.setExecutor(hilos);
            h.start();
        }
        // Resuelve los pagos a tiempo aunque nadie tenga la web abierta
        Executors.newSingleThreadScheduledExecutor().scheduleWithFixedDelay(() -> {
            try {
                synchronized (Almacen.LOCK) { Negocio.procesarTiempo(); }
                Almacen.guardar();
            } catch (RuntimeException e) { e.printStackTrace(); }
        }, 200, 200, TimeUnit.MILLISECONDS);

        System.out.println("PagaRuna lista en http://localhost:" + puerto);
        if (ambienteQa) System.out.println("Ambiente de QA: http://localhost:" + puerto + "/qa.html");
        System.out.println("Para detenerla, cierra esta ventana o presiona Ctrl + C.");
    }

    private static void atender(HttpExchange ex) {
        try {
            String ruta = ex.getRequestURI().getPath();
            try {
                if (ruta.startsWith("/api/v1/")) api(ex, ruta.substring(8).split("/", -1));
                else if (ruta.startsWith("/qa/") && ambienteQa) {
                    responder(ex, Qa.atender(ex.getRequestMethod(), ruta.substring(4).split("/", -1),
                        consulta(ex), cuerpoQa(ex)));
                } else archivo(ex, ruta);
            } catch (ApiError e) {
                responder(ex, new Negocio.Respuesta(e.http, Json.obj("mensaje", e.getMessage())));
            } catch (RuntimeException e) {
                e.printStackTrace();
                responder(ex, new Negocio.Respuesta(500,
                    Json.obj("mensaje", "Ocurrió un problema. Inténtalo de nuevo.")));
            }
        } catch (IOException e) {
            // El navegador cortó la conexión: el pago sigue su curso y se puede consultar después
        } finally {
            ex.close();
        }
    }

    // ---------------------------------------------------------------- API

    private static void api(HttpExchange ex, String[] r) throws IOException {
        String op = ex.getRequestMethod() + " " + r[0] + (r.length > 2 ? "/*/" + r[2] : r.length > 1 ? "/*" : "");
        if (r.length > 3) throw new ApiError(404, "No encontramos esa ruta.");
        String id = r.length > 1 ? r[1] : null;
        switch (op) {
            case "POST sesiones": {
                Map<String, Object> c = cuerpo(ex);
                responder(ex, Negocio.ingresar(c.get("correo"), c.get("contrasena")));
                break;
            }
            case "DELETE sesiones/*":
                if (!id.equals("actual")) throw new ApiError(404, "No encontramos esa ruta.");
                usuario(ex);
                responder(ex, Negocio.salir(token(ex)));
                break;
            case "GET cuenta":
                responder(ex, Negocio.cuenta(usuario(ex)));
                break;
            case "GET entidades":
                usuario(ex);
                responder(ex, Negocio.entidades());
                break;
            case "GET entidades/*/deudas":
                responder(ex, Negocio.deudas(usuario(ex), id, consulta(ex).get("cliente")));
                break;
            case "GET pagos":
                responder(ex, Negocio.historial(usuario(ex), consulta(ex)));
                break;
            case "GET pagos/*":
                responder(ex, Negocio.verPago(usuario(ex), id));
                break;
            case "GET pagos/*/constancia": {
                Object[] a = Negocio.constancia(usuario(ex), id);
                ex.getResponseHeaders().set("Content-Disposition", "attachment; filename=\"" + a[0] + "\"");
                enviar(ex, 200, "application/pdf", (byte[]) a[1]);
                break;
            }
            case "POST pagos":
            case "POST pagos/*/verificacion":
            case "POST pagos/*/anulacion":
                responder(ex, operacion(ex, op, id));
                break;
            case "GET revisiones":
                responder(ex, Negocio.revisiones(usuario(ex)));
                break;
            default:
                throw new ApiError(404, "No encontramos esa ruta.");
        }
    }

    /** Pagos, verificaciones y anulaciones: todo intento rechazado queda registrado, incluso sin sesión. */
    private static Negocio.Respuesta operacion(HttpExchange ex, String op, String id) throws IOException {
        Map<String, Object> c = cuerpo(ex);
        Estado.Usuario u = null;
        try {
            u = usuario(ex);
            if (id == null) return Negocio.pagar(u, ex.getRequestHeaders().getFirst("Idempotency-Key"), c);
            if (op.endsWith("verificacion")) return Negocio.verificar(u, id, c.get("codigo"));
            return Negocio.anular(u, id, c.get("motivo"));
        } catch (ApiError e) {
            String tipo = id == null ? "PAGO" : op.endsWith("verificacion") ? "VERIFICACION" : "ANULACION";
            String recibo = id == null && c.get("numeroRecibo") instanceof String
                ? " Recibo: " + corto((String) c.get("numeroRecibo"), 40) : "";
            String motivo = tipo.equals("ANULACION") && c.get("motivo") instanceof String
                ? corto((String) c.get("motivo"), 200) : null;
            synchronized (Almacen.LOCK) {
                Negocio.registrar(u == null ? "sin sesión" : u.correo, tipo, "RECHAZADO", e.http,
                    e.getMessage() + recibo, id == null ? null : Almacen.s.pagos.get(id), motivo);
            }
            throw e;
        }
    }

    private static String corto(String t, int max) { return t.length() > max ? t.substring(0, max) : t; }

    private static Estado.Usuario usuario(HttpExchange ex) {
        boolean automatica = "true".equals(ex.getRequestHeaders().getFirst("X-Actualizacion-Automatica"));
        return Negocio.sesion(token(ex), !automatica);
    }

    private static String token(HttpExchange ex) {
        String a = ex.getRequestHeaders().getFirst("Authorization");
        return a != null && a.startsWith("Bearer ") ? a.substring(7).strip() : null;
    }

    // ---------------------------------------------------------------- Entrada y salida

    /** Lee el cuerpo como objeto JSON. Si no lo es, devuelve un objeto vacío y las reglas responden 400. */
    private static Map<String, Object> cuerpo(HttpExchange ex) throws IOException {
        byte[] b = ex.getRequestBody().readNBytes(MAX_CUERPO + 1);
        if (b.length > MAX_CUERPO) throw ApiError.datos();
        try {
            Object o = Json.leer(new String(b, StandardCharsets.UTF_8));
            if (o instanceof Map) {
                @SuppressWarnings("unchecked") Map<String, Object> m = (Map<String, Object>) o;
                return m;
            }
        } catch (Json.Error e) {
            // Se trata como datos faltantes
        }
        return Map.of();
    }

    private static Map<String, Object> cuerpoQa(HttpExchange ex) throws IOException {
        if (ex.getRequestMethod().equals("GET")) return Map.of();
        // Exigir JSON impide que otra página abierta en el navegador use estas rutas
        String tipo = ex.getRequestHeaders().getFirst("Content-Type");
        if (tipo == null || !tipo.toLowerCase(Locale.ROOT).startsWith("application/json")) {
            throw new ApiError(415, "Envía la cabecera Content-Type: application/json.");
        }
        return cuerpo(ex);
    }

    private static Map<String, String> consulta(HttpExchange ex) {
        Map<String, String> m = new HashMap<>();
        String q = ex.getRequestURI().getRawQuery();
        if (q == null) return m;
        for (String par : q.split("&")) {
            int i = par.indexOf('=');
            try {
                m.put(URLDecoder.decode(i < 0 ? par : par.substring(0, i), StandardCharsets.UTF_8),
                    i < 0 ? "" : URLDecoder.decode(par.substring(i + 1), StandardCharsets.UTF_8));
            } catch (IllegalArgumentException e) { throw ApiError.datos(); }
        }
        return m;
    }

    private static void responder(HttpExchange ex, Negocio.Respuesta r) throws IOException {
        byte[] b;
        synchronized (Almacen.LOCK) { b = Json.escribir(r.cuerpo).getBytes(StandardCharsets.UTF_8); }
        enviar(ex, r.http, "application/json; charset=utf-8", b);
    }

    private static void enviar(HttpExchange ex, int http, String tipo, byte[] b) throws IOException {
        // Primero se guarda y después se responde: lo que ve el cliente ya está en el disco
        Almacen.guardar();
        Headers h = ex.getResponseHeaders();
        h.set("Content-Type", tipo);
        h.set("Cache-Control", "no-store");
        h.set("X-Content-Type-Options", "nosniff");
        h.set("X-Frame-Options", "DENY");
        h.set("Referrer-Policy", "no-referrer");
        h.set("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'");
        ex.sendResponseHeaders(http, b.length == 0 ? -1 : b.length);
        if (b.length > 0 && !ex.getRequestMethod().equals("HEAD")) ex.getResponseBody().write(b);
    }

    private static void archivo(HttpExchange ex, String ruta) throws IOException {
        String nombre = ruta.equals("/") ? "index.html" : ruta.substring(1);
        boolean permitido = nombre.matches("[a-z]+\\.(html|css|js|svg)") && (ambienteQa || !nombre.startsWith("qa."));
        Path f = permitido ? web.resolve(nombre) : null;
        if (f == null || !Files.isRegularFile(f)) throw new ApiError(404, "No encontramos esa página.");
        enviar(ex, 200, TIPOS.get(nombre.substring(nombre.lastIndexOf('.') + 1)), Files.readAllBytes(f));
    }
}

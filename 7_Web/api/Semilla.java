import java.time.LocalDate;
import java.util.*;

/** Datos de prueba iniciales. Ningún dato es real. */
final class Semilla {
    static final String CONTRASENA = "Prueba-2026!";
    private static Map<String, Estado.Usuario> cuentas;

    static synchronized Estado crear() {
        Estado s = new Estado();
        if (cuentas == null) cuentas = crearCuentas();
        for (Estado.Usuario u : cuentas.values()) {
            Estado.Usuario n = new Estado.Usuario();
            n.correo = u.correo; n.nombre = u.nombre; n.rol = u.rol;
            n.sal = u.sal; n.hash = u.hash; n.saldo = u.saldo;
            s.usuarios.put(n.correo, n);
        }
        entidad(s, "LUZ", "Luz Andina", 8);
        entidad(s, "AGU", "Aguas del Valle", 8);
        entidad(s, "EDU", "Instituto Amaru", 8);
        entidad(s, "INT", "RedNube", 10);

        // Varios recibos del mismo código
        titular(s, "LUZ", "45678901", "Rosa", "Muestra");
        recibo(s, "LUZ", "45678901", "LUZ-0003", "2026-05", "2026-06-15", 7500);
        recibo(s, "LUZ", "45678901", "LUZ-0001", "2026-03", "2026-04-15", 9000);
        recibo(s, "LUZ", "45678901", "LUZ-0002", "2026-04", "2026-05-15", 8000);
        titular(s, "LUZ", "45678902", "Rosa María", "Ñahui");
        recibo(s, "LUZ", "45678902", "LUZ-0004", "2026-04", "2026-05-15", 12000);
        // Código sin deuda
        titular(s, "LUZ", "45678909", "Elena", "Ejemplo");
        // El más antiguo está fuera de rango y no bloquea al siguiente
        titular(s, "LUZ", "45678903", "Luis", "O'Demo");
        recibo(s, "LUZ", "45678903", "LUZ-0005", "2026-03", "2026-04-15", 150001);
        recibo(s, "LUZ", "45678903", "LUZ-0006", "2026-04", "2026-05-15", 8000);
        // Dos recibos con el mismo vencimiento
        titular(s, "LUZ", "45678904", "Bodega", "Prueba");
        recibo(s, "LUZ", "45678904", "LUZ-0007", "2026-04", "2026-05-15", 9000);
        recibo(s, "LUZ", "45678904", "LUZ-0008", "2026-04", "2026-05-15", 8000);

        titular(s, "AGU", "45678901", "Pedro", "Ensayo");
        recibo(s, "AGU", "45678901", "AGU-0001", "2026-04", "2026-05-20", 6550);
        recibo(s, "AGU", "45678901", "AGU-0002", "2026-05", "2026-06-20", 7025);
        titular(s, "AGU", "45678902", "Carla", "Simulada");
        recibo(s, "AGU", "45678902", "AGU-0003", "2026-05", "2026-06-20", 20000);
        titular(s, "AGU", "45678903", "Julia", "Ficticia");
        recibo(s, "AGU", "45678903", "AGU-0004", "2026-05", "2026-06-20", 20000);

        titular(s, "EDU", "00123456", "Mateo", "Muestra");
        recibo(s, "EDU", "00123456", "EDU-0001", "2026-05", "2026-05-31", 48000);
        titular(s, "EDU", "00123457", "Lucía", "Ejemplo");
        recibo(s, "EDU", "00123457", "EDU-0002", "2026-05", "2026-05-31", 90000);

        titular(s, "INT", "1234567890", "Andrés", "Prueba");
        recibo(s, "INT", "1234567890", "INT-0001", "2026-05", "2026-06-10", 8990);
        titular(s, "INT", "0012345678", "Marta", "Demo");
        recibo(s, "INT", "0012345678", "INT-0002", "2026-05", "2026-06-10", 12000);

        // Un recibo por código, con montos en los límites de las reglas: LUZ 10000001 en adelante
        long[] montos = {-500, 0, 99, 100, 101, 12000, 20000, 30000, 49999, 50000, 50001, 90000,
            100000, 100001, 149999, 150000, 150001, 10000, 10000, 20000, 20000, 90000, 90000, 90000};
        for (int i = 0; i < montos.length; i++) {
            String codigo = String.valueOf(10000001 + i);
            titular(s, "LUZ", codigo, "Titular", "Límite");
            recibo(s, "LUZ", codigo, String.format("LUZ-1%03d", i + 1), "2026-05", "2026-06-15", montos[i]);
        }
        // Un recibo de S/ 120.00 por cada cuenta de carga: LUZ 60000001 a 60000100
        for (int i = 1; i <= 100; i++) {
            String codigo = String.valueOf(60000000 + i);
            titular(s, "LUZ", codigo, "Carga", "Prueba");
            recibo(s, "LUZ", codigo, String.format("LUZ-6%03d", i), "2026-05", "2026-06-15", 12000);
        }
        return s;
    }

    private static Map<String, Estado.Usuario> crearCuentas() {
        List<Estado.Usuario> l = new ArrayList<>();
        l.add(usuario("adanna.prueba@example.com", "Adanna Prueba", "CLIENTE", 500000));
        l.add(usuario("luis.prueba@example.com", "Luis Prueba", "CLIENTE", 500000));
        l.add(usuario("sofia.prueba@example.com", "Sofía Prueba", "CLIENTE", 50000));
        l.add(usuario("diego.prueba@example.com", "Diego Prueba", "CLIENTE", 12149));
        l.add(usuario("supervisor.prueba@example.com", "Supervisor Prueba", "SUPERVISOR", 0));
        l.add(usuario("supervisor2.prueba@example.com", "Supervisor Dos", "SUPERVISOR", 0));
        for (int i = 1; i <= 100; i++) {
            l.add(usuario(String.format("carga%03d@example.com", i), "Carga " + i, "CLIENTE", 500000));
        }
        l.parallelStream().forEach(u -> { u.sal = Claves.sal(); u.hash = Claves.hash(CONTRASENA, u.sal); });
        Map<String, Estado.Usuario> m = new LinkedHashMap<>();
        for (Estado.Usuario u : l) m.put(u.correo, u);
        return m;
    }

    private static Estado.Usuario usuario(String correo, String nombre, String rol, long saldo) {
        Estado.Usuario u = new Estado.Usuario();
        u.correo = correo; u.nombre = nombre; u.rol = rol; u.saldo = saldo;
        return u;
    }

    private static void entidad(Estado s, String codigo, String nombre, int digitos) {
        Estado.Entidad e = new Estado.Entidad();
        e.codigo = codigo; e.nombre = nombre; e.digitos = digitos;
        e.modos.put("consulta", new Estado.Modo("NORMAL", 200));
        e.modos.put("pago", new Estado.Modo("CONFIRMA", 1000));
        e.modos.put("anulacion", new Estado.Modo("ACEPTA", 1000));
        for (String op : e.modos.keySet()) e.llamadas.put(op, 0);
        s.entidades.put(codigo, e);
    }

    static void titular(Estado s, String entidad, String cliente, String nombre, String segundo) {
        Estado.Titular t = new Estado.Titular();
        t.nombre = nombre; t.segundo = segundo;
        s.titulares.put(entidad + "|" + cliente, t);
    }

    static Estado.Recibo recibo(Estado s, String entidad, String cliente, String numero, String periodo,
                                String vence, long monto) {
        Estado.Recibo r = new Estado.Recibo();
        r.entidad = entidad; r.cliente = cliente; r.numero = numero; r.periodo = periodo;
        r.vencimiento = LocalDate.parse(vence);
        r.monto = monto; r.montoEntidad = monto;
        s.recibos.put(entidad + "|" + numero, r);
        return r;
    }
}

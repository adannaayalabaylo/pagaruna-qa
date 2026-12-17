import java.math.BigDecimal;
import java.util.*;

/** Lector y escritor de JSON. Los números se leen como BigDecimal para no perder céntimos. */
final class Json {
    static final class Error extends RuntimeException {
        private static final long serialVersionUID = 1L;
        Error() { super("JSON inválido"); }
    }

    private final String t;
    private int i;

    private Json(String t) { this.t = t; }

    static Object leer(String texto) {
        Json j = new Json(texto);
        Object v = j.valor(0);
        j.espacios();
        if (j.i != texto.length()) throw new Error();
        return v;
    }

    private void espacios() {
        while (i < t.length() && " \t\r\n".indexOf(t.charAt(i)) >= 0) i++;
    }

    private char ver() {
        if (i >= t.length()) throw new Error();
        return t.charAt(i);
    }

    private void esperar(char c) {
        if (ver() != c) throw new Error();
        i++;
    }

    private Object valor(int nivel) {
        if (nivel > 20) throw new Error();
        espacios();
        char c = ver();
        if (c == '{') {
            Map<String, Object> m = new LinkedHashMap<>();
            i++;
            espacios();
            if (ver() == '}') { i++; return m; }
            while (true) {
                espacios();
                String k = cadena();
                espacios();
                esperar(':');
                m.put(k, valor(nivel + 1));
                espacios();
                if (ver() == ',') { i++; continue; }
                esperar('}');
                return m;
            }
        }
        if (c == '[') {
            List<Object> l = new ArrayList<>();
            i++;
            espacios();
            if (ver() == ']') { i++; return l; }
            while (true) {
                l.add(valor(nivel + 1));
                espacios();
                if (ver() == ',') { i++; continue; }
                esperar(']');
                return l;
            }
        }
        if (c == '"') return cadena();
        if (t.startsWith("true", i)) { i += 4; return true; }
        if (t.startsWith("false", i)) { i += 5; return false; }
        if (t.startsWith("null", i)) { i += 4; return null; }
        int ini = i;
        while (i < t.length() && "+-0123456789.eE".indexOf(t.charAt(i)) >= 0) i++;
        String n = t.substring(ini, i);
        if (n.length() > 40 || !n.matches("-?(0|[1-9]\\d*)(\\.\\d+)?([eE][+-]?\\d{1,3})?")) throw new Error();
        return new BigDecimal(n);
    }

    private String cadena() {
        esperar('"');
        StringBuilder b = new StringBuilder();
        while (true) {
            char c = ver();
            i++;
            if (c == '"') return b.toString();
            if (c < 0x20) throw new Error();
            if (c != '\\') { b.append(c); continue; }
            char e = ver();
            i++;
            switch (e) {
                case '"': case '\\': case '/': b.append(e); break;
                case 'b': b.append('\b'); break;
                case 'f': b.append('\f'); break;
                case 'n': b.append('\n'); break;
                case 'r': b.append('\r'); break;
                case 't': b.append('\t'); break;
                case 'u':
                    if (i + 4 > t.length()) throw new Error();
                    String h = t.substring(i, i + 4);
                    if (!h.matches("[0-9a-fA-F]{4}")) throw new Error();
                    b.append((char) Integer.parseInt(h, 16));
                    i += 4;
                    break;
                default: throw new Error();
            }
        }
    }

    static String escribir(Object o) {
        StringBuilder b = new StringBuilder();
        escribir(o, b);
        return b.toString();
    }

    private static void escribir(Object o, StringBuilder b) {
        if (o == null) b.append("null");
        else if (o instanceof Map) {
            b.append('{');
            boolean primero = true;
            for (Map.Entry<?, ?> e : ((Map<?, ?>) o).entrySet()) {
                if (!primero) b.append(',');
                primero = false;
                escribir(String.valueOf(e.getKey()), b);
                b.append(':');
                escribir(e.getValue(), b);
            }
            b.append('}');
        } else if (o instanceof Collection) {
            b.append('[');
            boolean primero = true;
            for (Object x : (Collection<?>) o) {
                if (!primero) b.append(',');
                primero = false;
                escribir(x, b);
            }
            b.append(']');
        } else if (o instanceof BigDecimal) b.append(((BigDecimal) o).toPlainString());
        else if (o instanceof Number || o instanceof Boolean) b.append(o);
        else {
            b.append('"');
            for (char c : o.toString().toCharArray()) {
                if (c == '"' || c == '\\') b.append('\\').append(c);
                else if (c < 0x20 || c == 0x2028 || c == 0x2029) b.append(String.format("\\u%04x", (int) c));
                else b.append(c);
            }
            b.append('"');
        }
    }

    /** Crea un objeto JSON a partir de pares clave, valor. */
    static Map<String, Object> obj(Object... pares) {
        Map<String, Object> m = new LinkedHashMap<>();
        for (int k = 0; k < pares.length; k += 2) m.put((String) pares[k], pares[k + 1]);
        return m;
    }
}

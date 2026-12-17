import java.io.ByteArrayOutputStream;
import java.nio.charset.Charset;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

/** Constancia de pago en PDF de una página. Se genera en cada descarga con el estado actual. */
final class Pdf {
    private static final Charset CP = Charset.forName("windows-1252");
    private static final DateTimeFormatter F = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    static String hora(long ms) { return Instant.ofEpochMilli(ms).atOffset(Estado.LIMA).format(F); }

    static byte[] constancia(Estado.Pago p, String entidad) {
        boolean anulado = p.estado.equals("ANULADO");
        StringBuilder c = new StringBuilder();
        c.append("0.06 0.35 0.45 rg 0 752 595 90 re f\n");
        texto(c, "F2", 24, 50, 800, "1 1 1", "PagaRuna");
        texto(c, "F1", 13, 50, 776, "1 1 1", "Constancia de pago");
        if (anulado) {
            c.append("q 0.96 0.80 0.80 rg BT /F2 96 Tf 0.766 0.643 -0.643 0.766 115 270 Tm (ANULADO) Tj ET Q\n");
        }
        List<String[]> filas = new ArrayList<>();
        filas.add(new String[]{"Número de operación", p.numero});
        filas.add(new String[]{"Estado", anulado ? "Anulado" : "Confirmado"});
        filas.add(new String[]{"Entidad", entidad});
        filas.add(new String[]{"Número de recibo", p.recibo});
        filas.add(new String[]{"Monto del recibo", Negocio.soles(p.monto)});
        filas.add(new String[]{"Comisión", Negocio.soles(p.comision)});
        filas.add(new String[]{"Total", Negocio.soles(p.total())});
        filas.add(new String[]{"Fecha y hora de inicio", hora(p.inicio)});
        filas.add(new String[]{"Fecha y hora de confirmación", hora(p.confirmacion)});
        if (anulado) filas.add(new String[]{"Fecha y hora de anulación", hora(p.anulacion)});
        int y = 700;
        for (String[] f : filas) {
            texto(c, "F1", 12, 50, y, "0.35 0.40 0.45", f[0]);
            texto(c, "F2", 12, 270, y, "0.10 0.13 0.16", f[1]);
            c.append("0.85 0.88 0.90 RG 0.7 w 50 ").append(y - 12).append(" m 545 ").append(y - 12).append(" l S\n");
            y -= 34;
        }
        texto(c, "F1", 10, 50, y - 6, "0.35 0.40 0.45", "Todas las horas son de Lima (UTC-5).");
        if (anulado) {
            texto(c, "F2", 12, 50, y - 30, "0.70 0.11 0.11", "Este pago fue anulado y el dinero se devolvió al cliente.");
        }

        byte[] contenido = c.toString().getBytes(CP);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        List<Integer> pos = new ArrayList<>();
        poner(out, "%PDF-1.4\n");
        String[] objetos = {
            "<< /Type /Catalog /Pages 2 0 R /Lang (es-PE) >>",
            "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
            "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 6 0 R "
                + "/Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> >>",
            "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
            "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"
        };
        for (int i = 0; i < objetos.length; i++) {
            pos.add(out.size());
            poner(out, (i + 1) + " 0 obj\n" + objetos[i] + "\nendobj\n");
        }
        pos.add(out.size());
        poner(out, "6 0 obj\n<< /Length " + contenido.length + " >>\nstream\n");
        out.write(contenido, 0, contenido.length);
        poner(out, "\nendstream\nendobj\n");
        int xref = out.size();
        poner(out, "xref\n0 7\n0000000000 65535 f \n");
        for (int d : pos) poner(out, String.format("%010d 00000 n \n", d));
        poner(out, "trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
        return out.toByteArray();
    }

    private static void texto(StringBuilder c, String fuente, int tam, int x, int y, String color, String t) {
        String e = t.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)");
        c.append(color).append(" rg BT /").append(fuente).append(' ').append(tam).append(" Tf ")
            .append(x).append(' ').append(y).append(" Td (").append(e).append(") Tj ET\n");
    }

    private static void poner(ByteArrayOutputStream o, String t) {
        byte[] b = t.getBytes(CP);
        o.write(b, 0, b.length);
    }
}

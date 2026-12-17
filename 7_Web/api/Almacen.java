import java.io.*;
import java.nio.file.*;

/**
 * Guarda los datos en un solo archivo para que sobrevivan a un reinicio del servidor.
 * Todo acceso a los datos se hace con el candado LOCK tomado.
 */
final class Almacen {
    static final Object LOCK = new Object();
    static Estado s;

    private static final Object ESCRITURA = new Object();
    private static Path archivo;
    private static long version, guardada;

    static void abrir(Path ruta) throws IOException {
        archivo = ruta;
        Files.createDirectories(ruta.getParent());
        if (Files.exists(ruta)) {
            try (ObjectInputStream in = new ObjectInputStream(new BufferedInputStream(Files.newInputStream(ruta)))) {
                s = (Estado) in.readObject();
                return;
            } catch (Exception e) {
                System.err.println("No se pudo leer el archivo de datos. Se cargan los datos iniciales. " + e);
                Files.move(ruta, ruta.resolveSibling("estado-ilegible.bin"), StandardCopyOption.REPLACE_EXISTING);
            }
        }
        s = Semilla.crear();
        cambio();
        guardar();
    }

    /** Avisa que los datos cambiaron. Se llama con el candado tomado. */
    static void cambio() { version++; }

    /** Escribe los cambios pendientes. Varias peticiones a la vez comparten una sola escritura. */
    static void guardar() {
        long necesaria;
        synchronized (LOCK) { necesaria = version; }
        synchronized (ESCRITURA) {
            if (guardada >= necesaria) return;
            byte[] datos;
            long v;
            try {
                synchronized (LOCK) {
                    v = version;
                    ByteArrayOutputStream b = new ByteArrayOutputStream(1 << 16);
                    try (ObjectOutputStream o = new ObjectOutputStream(b)) { o.writeObject(s); }
                    datos = b.toByteArray();
                }
                escribir(datos);
                guardada = v;
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
        }
    }

    private static void escribir(byte[] datos) throws IOException {
        Path tmp = archivo.resolveSibling(archivo.getFileName() + ".tmp");
        for (int n = 1; ; n++) {
            try {
                Files.write(tmp, datos);
                Files.move(tmp, archivo, StandardCopyOption.REPLACE_EXISTING);
                return;
            } catch (IOException e) {
                // OneDrive o el antivirus pueden tener el archivo abierto un instante
                if (n == 20) throw e;
                try { Thread.sleep(50); } catch (InterruptedException x) { throw e; }
            }
        }
    }
}

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

/** Contraseñas, sesiones y códigos de verificación. */
final class Claves {
    private static final SecureRandom AZAR = new SecureRandom();

    static byte[] sal() {
        byte[] b = new byte[16];
        AZAR.nextBytes(b);
        return b;
    }

    static byte[] hash(String contrasena, byte[] sal) {
        try {
            PBEKeySpec k = new PBEKeySpec(contrasena.toCharArray(), sal, 120_000, 256);
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(k).getEncoded();
        } catch (GeneralSecurityException e) { throw new IllegalStateException(e); }
    }

    static byte[] sha(String texto) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(texto.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) { throw new IllegalStateException(e); }
    }

    static String huella(String token) { return Base64.getEncoder().encodeToString(sha(token)); }

    static String token() {
        byte[] b = new byte[32];
        AZAR.nextBytes(b);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }

    static String codigo() { return String.format("%06d", AZAR.nextInt(1_000_000)); }
}

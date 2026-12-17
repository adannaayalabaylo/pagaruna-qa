/** Respuesta de error de la API: código HTTP y mensaje para el usuario. */
final class ApiError extends RuntimeException {
    private static final long serialVersionUID = 1L;
    final int http;

    ApiError(int http, String mensaje) {
        super(mensaje, null, false, false);
        this.http = http;
    }

    static ApiError datos() { return new ApiError(400, "Datos inválidos. Revisa e inténtalo de nuevo."); }
    static ApiError permiso() { return new ApiError(403, "No tienes permiso para esta operación."); }
    static ApiError sesion() { return new ApiError(401, "Tu sesión terminó. Ingresa de nuevo."); }
    static ApiError sinPago() { return new ApiError(404, "No encontramos ese pago."); }
}

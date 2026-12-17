// Dirección de la web temporal. Nunca es el 8080, que es el puerto de la web de uso normal.
export const PUERTO = process.env.PAGARUNA_PUERTO_PRUEBAS || '8090';
if (PUERTO === '8080') throw new Error('El puerto 8080 es el de la web normal. Usa otro para las pruebas.');
export const BASE = `http://127.0.0.1:${PUERTO}`;

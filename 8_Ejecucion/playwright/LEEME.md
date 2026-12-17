# Pruebas de interfaz con Playwright: PagaRuna

Automatizan TC-07 y TC-21 de `4_Casos_Prueba/casos_prueba.md`. Usan el Google Chrome instalado en el equipo; no descargan navegadores.

## Antes de empezar

- Node.js instalado y la web encendida en http://localhost:8080 con el ambiente QA. Ver `7_Web/proyecto.md`.
- Las pruebas reinician los datos y mueven el reloj de QA. No las ejecutes mientras otra persona usa la web.

## Cómo ejecutarlas

En PowerShell, dentro de esta carpeta:

```powershell
$env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1"
npm install
$env:PAGARUNA_CLAVE = "la contraseña de prueba de 7_Web/proyecto.md"
npx playwright test
```

Para un solo caso: `npx playwright test TC-07`.

Al terminar, reinicia los datos y la hora:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:8080/qa/reiniciar -ContentType application/json -Body '{}'
```

## Variables

| Variable | Para qué sirve |
|---|---|
| `PAGARUNA_CLAVE` | Contraseña de las cuentas de prueba. Es obligatoria y no se guarda en ningún archivo |
| `PAGARUNA_URL` | Dirección de la web. Si falta, se usa http://localhost:8080 |
| `PAGARUNA_SALIDA` | Carpeta de resultados. Si falta, se usa `salida/`, para no cambiar las evidencias ya guardadas |

## Resultados

Cada caso deja en `{salida}/TC-XX/playwright` sus capturas, los PDF, `resultado.json` y `consola.txt`.

- No hay reintentos automáticos: si algo falla, se ve.
- No se guardan trazas, videos ni reportes HTML, porque incluyen contraseñas y sesiones.

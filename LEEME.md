# Copia para publicar

Copia separada de la app local, sin datos personales y con historial propio. Todavía no tiene nombre ni licencia elegidos.

- `app/`: la app web. `dev/`: servidor local, pruebas y herramientas (ver `dev/README.md`).
- `CREDITOS.md` y `licencias/`: componentes de terceros.

Para probarla: `cd dev/servidor && go build -o ../../servidor-local . && cd ../.. && ./servidor-local -no-browser` y abrir http://localhost:38641.
Los usuarios de Lichess y Chess.com van en `data/config.json` (`lichess`, `lichess_old`, `chesscom`), hasta que exista el inicio de sesión.

## Qué falta para que funcione en internet

- Lo que hoy hace el servidor Go y va a tener que hacer el hosting: `/api/db`, `/api/export`, `/api/import`, `/api/copias`, `/api/usage`, `/api/info` y `/api/fetch`.
- Lo que solo tiene sentido en una compu propia y se saca: `/api/wifi`, `/api/qr`, `/api/quit`, `/api/update-archive`, `/mudanza` y la bandeja de Windows.
- Quedan vacíos hasta tener posiciones propias: Tu jugada, Un poco de todo, Detectar amenazas, Resistir, los errores de «20 sin errores» y dos ejercicios de finales.

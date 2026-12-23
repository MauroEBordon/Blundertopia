# Copia para publicar

Copia separada de la app local, sin datos personales y con historial propio. Licencia: AGPL-3.0 o posterior (`LICENSE`). El nombre es provisorio: se cambia con `node dev/nombre.cjs "Nuevo nombre"`.

- `app/`: la app web, en español. `app-en/`: los archivos que cambian en inglés; se generan, no se editan. `dev/`: servidor local, pruebas y herramientas (ver `dev/README.md`).
- `CREDITOS.md`, `app/licencias/` y `app/creditos/`: componentes de terceros.

Para probarla: `cd dev/servidor && go build -o ../../servidor-local . && cd ../.. && ./servidor-local -no-browser` y abrir http://localhost:38641.
Los usuarios de Lichess y Chess.com van en `data/config.json` (`lichess`, `lichess_old`, `chesscom`), hasta que exista el inicio de sesión.

## Qué falta para que funcione en internet

- Lo que hoy hace el servidor Go y va a tener que hacer el hosting: `/api/db`, `/api/export`, `/api/import`, `/api/copias`, `/api/usage`, `/api/info` y `/api/fetch`.
- Elegir el idioma, como hace `idioma` en `dev/servidor/main.go`: la cookie `cj-idioma` (`es` o `en`) o, si no está, el idioma del navegador. En inglés se busca primero en `app-en/` y después en `app/`, con la misma dirección. La caché tiene que separar los dos idiomas (`Vary` y `ETag`).
- Lo que solo tiene sentido en una compu propia y se saca: `/api/wifi`, `/api/qr`, `/api/quit`, `/api/update-archive`, `/mudanza` y la bandeja de Windows.
- Tu jugada, Un poco de todo, Detectar amenazas y Resistir empiezan con puzzles de Lichess (`dev/puzzles/arranque.py`). Tu jugada y Un poco de todo pasan a los errores propios con 15; Resistir, con 10 partidas propias. Detectar amenazas usa siempre puzzles.
- Siguen vacíos hasta tener partidas propias: los errores de «20 sin errores» y dos ejercicios de finales.

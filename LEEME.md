# Blundertopia

Entrenador de ajedrez que aprende de tus errores: juega contra Maia, analiza tus partidas de Lichess y Chess.com y arma ejercicios con lo que te cuesta. En español e inglés.

Todo corre en tu navegador. No hay cuentas ni servidor con tus datos: las partidas, los análisis y el progreso quedan en el navegador de cada persona.

Licencia: AGPL-3.0 o posterior (`LICENSE`). Componentes de terceros: `CREDITOS.md` y `app/licencias/`.

## Carpetas

- `app/`: la app web, en español. Es lo único que se edita.
- `app-en/`: los archivos que cambian en inglés. Se generan, no se editan.
- `dev/`: herramientas, pruebas y un servidor local (ver `dev/README.md`).
- `dev/sitio/`: lo que hace falta para publicarla en internet.

## Probarla en tu compu

    npm install
    npx wrangler dev

y abrir http://localhost:8787. Hace falta Node 22 o más nuevo.

## Publicarla

`npx wrangler deploy` arma `sitio/` y lo sube a Cloudflare Workers (`wrangler.jsonc`). El plan gratis alcanza.

- `dev/sitio/armar.cjs` junta `app/` y `app-en/` y agrega `app/local/navegador.js` a cada página. Ese archivo contesta en el navegador lo que en la versión local contesta `dev/servidor/`.
- `dev/sitio/trabajador.js` es lo único que corre en Cloudflare: elige el idioma de cada página.

## Problemas e ideas

Con el botón Reportar de la app o en la sección Issues de este repositorio.

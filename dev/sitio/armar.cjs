// Arma sitio/, la carpeta que se publica en internet. La corre solo `wrangler deploy` (ver wrangler.jsonc).
//   node dev/sitio/armar.cjs
// - app/ va en la raíz y app-en/ en /_en/. dev/sitio/trabajador.js elige la página según el idioma.
// - Cada página carga antes que nada local/navegador.js, que guarda todo en el navegador en vez del servidor local, y local/nube.js, que lo sincroniza si hay cuenta.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const raiz = path.resolve(__dirname, '../..'), app = path.join(raiz, 'app'), ingles = path.join(raiz, 'app-en'), sitio = path.join(raiz, 'sitio');
fs.rmSync(sitio, { recursive: true, force: true });
fs.cpSync(app, sitio, { recursive: true });
fs.cpSync(ingles, path.join(sitio, '_en'), { recursive: true });
const lista = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? lista(path.join(d, e.name)) : [path.join(d, e.name)]));
// Cambiarla hace que todos los navegadores vuelvan a bajar los js y css.
const SERIE = 'b';
const huella = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 10);

// Los archivos grandes compartidos están una sola vez en app/shared (igual que en dev/servidor/main.go).
function compartido(rel) {
  const p = rel.split('/');
  for (let i = 0; i < p.length; i++) if (fs.existsSync(path.join(app, 'shared', ...p.slice(i)))) return '/shared/' + p.slice(i).join('/');
  return null;
}
for (const f of lista(sitio).filter(f => f.endsWith('.html'))) {
  const en = f.startsWith(path.join(sitio, '_en') + path.sep), dir = path.posix.dirname(path.relative(en ? path.join(sitio, '_en') : sitio, f).split(path.sep).join('/'));
  let html = fs.readFileSync(f, 'utf8').replace(/((?:<script\b[^>]*\bsrc|<link\b[^>]*\bhref)=["'])([^"'?:]+\.(?:js|css))(\?v=[^"']*)?(["'])/g, (_, a, url, v0 = '', z) => {
    const v = v0 && v0 + SERIE;
    const rel = url.startsWith('/') ? url.slice(1) : path.posix.normalize(path.posix.join(dir, url));
    // En inglés, el archivo traducido va con su propia dirección: así no pasa por el trabajador.
    if (en && fs.existsSync(path.join(ingles, rel))) return a + '/_en/' + rel + v + z;
    if (fs.existsSync(path.join(app, rel))) return a + '/' + rel + v + z;
    const c = compartido(rel);
    if (!c) return _; // un ejemplo dentro de un comentario; dev/pruebas/syntax.test.cjs revisa que no falte nada
    return a + c + v + z;
  });
  const antes = html, web = ['nube.js', 'navegador.js'].map(n => {
    const t = en && fs.existsSync(path.join(ingles, 'local', n));
    return `<script src="${t ? '/_en' : ''}/local/${n}?v=${huella(path.join(t ? ingles : app, 'local', n))}${SERIE}"></script>`;
  }).join('');
  html = html.replace(/<script\b[^>]*\bsrc="[^"]*\/local\/shim\.js/, m => web + m);
  if (html === antes && /\/local\//.test(html) && !/classic\.html$/.test(f)) console.log('Sin base de datos: ' + path.relative(sitio, f));
  fs.writeFileSync(f, html);
}
// Cloudflare no acepta archivos de más de 25 MB.
for (const f of lista(sitio)) if (fs.statSync(f).size > 25 * 1024 * 1024) throw Error('Pesa más de 25 MB: ' + path.relative(sitio, f));
fs.copyFileSync(path.join(__dirname, '_headers'), path.join(sitio, '_headers'));
console.log('Listo: sitio/ (' + lista(sitio).length + ' archivos)');

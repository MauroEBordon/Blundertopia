// Lo que corre en Cloudflare: elegir español o inglés, encontrar los archivos compartidos y, en /account/, las cuentas (cuentas.js).
// Solo pasan por acá las páginas y lo que lista run_worker_first en wrangler.jsonc; lo demás sale directo.
import { Cuenta, cuentas } from './cuentas.js';
import { conPortada, conVista, vistaImagen } from './vista.js';
export { Cuenta };
function idioma(req) {
  const c = /(?:^|;\s*)cj-idioma=(es|en)\b/.exec(req.headers.get('Cookie') || '');
  if (c) return c[1];
  const a = (req.headers.get('Accept-Language') || '').trim().toLowerCase();
  return a && !a.startsWith('es') ? 'en' : 'es';
}
// Safari (y todo navegador de iPhone) guarda congelada la página de la que te vas, con lo que tenía a medio guardar en la base,
// y las siguientes quedan esperando. Con no-store no la guarda: la cierra. Los demás navegadores lo resuelven solos.
const esSafari = req => /AppleWebKit/.test(req.headers.get('User-Agent') || '') && !/Chrome\//.test(req.headers.get('User-Agent'));
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/account/')) return cuentas(req, env, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('No', { status: 405 });
    if (url.hostname.startsWith('www.')) return Response.redirect(url.href.replace('//www.', '//'), 301);
    // Un puzzle compartido: /puzzle/<código> es siempre la misma página, y .png, su vista previa.
    const puzzle = /^\/puzzle\/[^/]+$/.test(url.pathname);
    if (puzzle && url.pathname.endsWith('.png')) return vistaImagen(req, env, ctx, url);
    if (url.pathname === '/puzzle/') return Response.redirect(url.origin + '/tools/puzzles/', 302);
    const ruta = puzzle ? '/puzzle/' : url.pathname.replace(/\/index\.html$/, '/');
    const pagina = ruta.endsWith('/'), safari = pagina && esSafari(req), headers = new Headers(req.headers);
    // Sin esto, «no cambió» le haría usar la copia que ya tenía.
    if (safari) for (const h of ['If-None-Match', 'If-Modified-Since']) headers.delete(h);
    const buscar = p => env.ASSETS.fetch(new Request(new URL(p, url.origin), { method: req.method, headers }));
    let r;
    if (idioma(req) === 'en' && !ruta.startsWith('/_en/')) {
      r = await buscar('/_en' + ruta);
      // /tools/review pasa a /tools/review/, sin mostrar /_en.
      if (r.status >= 300 && r.status < 400 && r.status !== 304) return Response.redirect(new URL(new URL(r.headers.get('Location'), url).pathname.replace(/^\/_en/, '') + url.search, url), 307);
    }
    if (!r || r.status === 404) r = await buscar(ruta);
    for (let p = ruta.split('/').slice(1); r.status === 404 && p.length && p[0] !== 'shared'; p = p.slice(1)) r = await buscar('/shared/' + p.join('/'));
    if (r.status === 404) return new Response('404', { status: 404, headers: { 'Content-Type': 'text/plain' } });
    // La misma dirección da una versión u otra: que el navegador pregunte siempre.
    r = new Response(r.body, r);
    r.headers.set('Vary', 'Cookie, Accept-Language');
    // Los buscadores muestran solo blundertopia.com, no la dirección provisoria.
    if (url.hostname.endsWith('.workers.dev')) r.headers.set('X-Robots-Tag', 'noindex');
    if (puzzle) r.headers.set('X-Robots-Tag', 'noindex');
    if (safari) r.headers.set('Cache-Control', 'no-store');
    else if (pagina || /\.(json|gz)$/.test(ruta) || ruta === '/sound.js') r.headers.set('Cache-Control', 'private, no-cache');
    return puzzle ? conVista(r, url) : url.pathname === '/' && r.status === 200 ? conPortada(r, url, idioma(req)) : r;
  },
};

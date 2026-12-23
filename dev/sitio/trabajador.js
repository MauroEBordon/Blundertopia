// Lo que corre en Cloudflare: elegir español o inglés, encontrar los archivos compartidos y, en /account/, las cuentas (cuentas.js).
// Solo pasan por acá las páginas y lo que lista run_worker_first en wrangler.jsonc; lo demás sale directo.
import { Cuenta, cuentas } from './cuentas.js';
export { Cuenta };
function idioma(req) {
  const c = /(?:^|;\s*)cj-idioma=(es|en)\b/.exec(req.headers.get('Cookie') || '');
  if (c) return c[1];
  const a = (req.headers.get('Accept-Language') || '').trim().toLowerCase();
  return a && !a.startsWith('es') ? 'en' : 'es';
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/account/')) return cuentas(req, env, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('No', { status: 405 });
    if (url.hostname.startsWith('www.')) return Response.redirect(url.href.replace('//www.', '//'), 301);
    const ruta = url.pathname.replace(/\/index\.html$/, '/');
    const buscar = p => env.ASSETS.fetch(new Request(new URL(p, url.origin), { method: req.method, headers: req.headers }));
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
    if (ruta.endsWith('/') || /\.(json|gz)$/.test(ruta) || ruta === '/sound.js') r.headers.set('Cache-Control', 'private, no-cache');
    return r;
  },
};

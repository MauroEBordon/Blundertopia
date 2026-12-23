// En internet no hay servidor propio: tu progreso y tus partidas quedan en este navegador (IndexedDB).
// Contesta los pedidos a /api/ igual que dev/servidor/main.go. Lo carga antes que shim.js solo la versión que arma dev/sitio/armar.cjs.
(() => {
  const real = window.fetch.bind(window);
  const pedir = r => new Promise((ok, no) => ((r.onsuccess = () => ok(r.result)), (r.onerror = () => no(r.error))));
  const base = new Promise((ok, no) => {
    const r = indexedDB.open('blundertopia', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('docs'); // clave [colección, ruta] -> {d, t}
      r.result.createObjectStore('uso', { autoIncrement: true });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  base.catch(e => console.error('Este navegador no deja guardar datos', e));
  const NOMBRE = /^[a-z0-9][a-z0-9_-]{0,59}$/; // las que empiezan con «_» son de nube.js
  const todo = ns => IDBKeyRange.bound([ns], [ns, []]);
  const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'Content-Type': 'application/json' } });
  const error = (t, status) => new Response(t, { status });
  // Espera a que quede escrito, no solo pedido.
  const cierre = tx => new Promise((ok, no) => ((tx.oncomplete = () => ok()), (tx.onerror = tx.onabort = () => no(tx.error))));

  const nube = window.journeyNube.montar({ base, pedir, cierre, real }); // tu cuenta, si tenés

  async function coleccion(ns) {
    await nube.lista;
    const s = (await base).transaction('docs').objectStore('docs'),
      m = IDBKeyRange.bound(['_sinc', ns], ['_sinc', ns, []]),
      [k, v, mk, mv] = await Promise.all([pedir(s.getAllKeys(todo(ns))), pedir(s.getAll(todo(ns))), pedir(s.getAllKeys(m)), pedir(s.getAll(m))]);
    const revs = new Map(mk.map((x, i) => [x[2], mv[i].rev]));
    k.forEach((x, i) => nube.leido(ns, x[1], v[i], revs.get(x[1])));
    return Object.fromEntries(k.map((x, i) => [x[1], v[i]]));
  }
  // Se guarda solo si es más nuevo (o igual) que lo que hay. Al importar, solo si es más nuevo.
  async function guardar(lista, importa) {
    const tx = (await base).transaction('docs', 'readwrite'),
      s = tx.objectStore('docs'),
      fin = cierre(tx);
    let n = 0;
    for (const [ns, p, x] of lista) {
      const r = s.get([ns, p]);
      r.onsuccess = () => {
        const a = r.result?.t || 0,
          b = x.t || 0;
        if (r.result && (importa ? a >= b : a > b)) return;
        n++;
        nube.guardando(s, ns, p, x, r.result, y => s.put(y, [ns, p]));
      };
    }
    await fin;
    if (n) nube.cambio();
    return n;
  }
  async function db(ns, p, metodo, cuerpo) {
    if (!NOMBRE.test(ns)) return error('bad ns', 400);
    if (metodo === 'GET') return json(await coleccion(ns));
    if (!p || p.length > 300) return error('bad path', 400);
    if (metodo === 'PUT') return json((await guardar([[ns, p, JSON.parse(cuerpo)]])) ? { ok: true } : { kept: 'newer' });
    if (metodo !== 'DELETE') return error('method', 405);
    const tx = (await base).transaction('docs', 'readwrite');
    const s = tx.objectStore('docs'), fin = cierre(tx);
    nube.guardando(s, ns, p, null, null, () => s.delete([ns, p]));
    await fin;
    nube.cambio();
    return json({ ok: true });
  }
  async function anotarUso(lista) {
    const tx = (await base).transaction('uso', 'readwrite');
    for (const x of lista) tx.objectStore('uso').add(x);
    await cierre(tx);
    await nube.uso(lista);
    nube.cambio();
  }
  // Lo de este navegador y, con cuenta, lo de tus otros dispositivos.
  const uso = async () => {
    const tx = (await base).transaction(['uso', 'docs']),
      [aca, otros] = await Promise.all([pedir(tx.objectStore('uso').getAll()), pedir(tx.objectStore('docs').getAll(todo('_uso')))]);
    return [...aca, ...otros.flatMap(x => x.d || [])];
  };
  async function exportar() {
    await nube.lista;
    const s = (await base).transaction('docs').objectStore('docs'),
      [k, v] = await Promise.all([pedir(s.getAllKeys()), pedir(s.getAll())]),
      out = {};
    k.forEach(([ns, p], i) => ns[0] !== '_' && ((out[ns] ||= {})[p] = v[i]));
    return json({ format: 'chess-journey-local-export', version: 1, exported: new Date().toISOString(), db: out, usage: await uso() });
  }
  async function importar(cuerpo) {
    let x;
    try { x = JSON.parse(cuerpo); } catch {}
    if (!x?.db || typeof x.db !== 'object') return error('Ese archivo no es una exportación de Blundertopia.', 400);
    const lista = Object.entries(x.db).flatMap(([ns, docs]) => (NOMBRE.test(ns) ? Object.entries(docs || {}).map(([p, d]) => [ns, p, d]) : [])).filter(f => f[2] && typeof f[2] === 'object');
    const docs = await guardar(lista, true),
      firma = e => JSON.stringify(Object.entries(e).sort(([a], [b]) => (a < b ? -1 : 1))),
      hay = new Set((await uso()).map(firma)),
      nuevos = (Array.isArray(x.usage) ? x.usage : []).filter(e => e && typeof e === 'object' && !hay.has(firma(e)) && hay.add(firma(e)));
    if (nuevos.length) await anotarUso(nuevos);
    return json({ docs, usage: nuevos.length });
  }
  // Lichess y Chess.com dejan que cada navegador les pida partidas directo.
  function afuera(q, signal) {
    const url = q.get('url') || '',
      accept = q.get('accept');
    if (!/^https:\/\/(lichess\.org\/api\/|api\.chess\.com\/pub\/)/.test(url)) return error('only Lichess and Chess.com API addresses', 403);
    return real(url, { signal, credentials: 'omit', headers: accept ? { Accept: accept } : {} });
  }

  async function responder(u, o) {
    const metodo = (o.method || 'GET').toUpperCase(),
      ruta = u.pathname.slice(5),
      q = u.searchParams;
    try {
      if (ruta.startsWith('db/')) return await db(ruta.slice(3), q.get('p'), metodo, o.body);
      if (ruta === 'usage') return await anotarUso(JSON.parse(o.body)), json({ ok: true });
      if (ruta === 'info') return json({ web: true, accounts: (await coleccion('cuentas').catch(() => ({})))['cuentas/main']?.d || {} });
      if (ruta === 'fetch') return await afuera(q, o.signal);
      if (ruta === 'export') return await exportar();
      if (ruta === 'import') return await importar(o.body);
      return error('No existe en la versión de internet', 404);
    } catch (e) {
      if (ruta === 'fetch') throw e;
      console.error(e);
      return error(String(e?.message || e), 500);
    }
  }
  window.fetch = (x, o = {}) => {
    const u = typeof x === 'string' && x.startsWith('/api/') ? new URL(x, location.origin) : null;
    return u ? responder(u, o) : real(x, o);
  };
  window.journeyWeb = true;
  window.journeyNube.aca = nube;
})();

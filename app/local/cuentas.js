// Tus usuarios de Lichess y Chess.com, en la versión de internet. Lo usan Inicio (la primera vez) y Datos.
window.journeyCuentas = (() => {
  const RUTA = '/api/db/cuentas';
  const leer = async () => (await (await fetch(RUTA, { cache: 'no-store' })).json())['cuentas/main']?.d || {};
  const pedir = url => fetch('/api/fetch?url=' + encodeURIComponent(url));
  const SITIOS = [
    ['lichess', 'Lichess', u => 'https://lichess.org/api/user/' + u],
    ['chesscom', 'Chess.com', u => 'https://api.chess.com/pub/player/' + u.toLowerCase()],
  ];
  // Devuelve qué está mal, o nada si los dos usuarios existen.
  async function revisar(c) {
    for (const [k, sitio, url] of SITIOS) {
      if (!c[k]) continue;
      if (!/^[\w-]{2,30}$/.test(c[k])) return `Ese usuario de ${sitio} no es válido.`;
      const r = await pedir(url(c[k])).catch(() => null);
      if (r?.status === 404) return `No encuentro ese usuario en ${sitio}.`;
      if (r?.status === 429) return `${sitio} pide esperar un minuto. Probá de nuevo después.`;
      if (!r?.ok) return `No pude conectar con ${sitio}. Probá de nuevo.`;
    }
  }
  const llegaron = r => (r.failed?.length ? 'No pude leer ' + r.failed.join(' ni ') + '. ' : '') + (r.added === 1 ? 'Llegó una partida nueva.' : r.added ? `Llegaron ${r.added} partidas nuevas.` : r.failed?.length ? '' : 'No hay partidas nuevas.');

  async function montar(host, listo) {
    const antes = await leer().catch(() => ({}));
    host.innerHTML = `<form class="cuentas">${SITIOS.map(([k, s]) => `<label>${s}<input name="${k}" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="30" placeholder="Tu usuario"></label>`).join('')}<button class="bt">Traer mis partidas</button><p class="mut ch" role="status">No hace falta contraseña: las partidas son públicas. Todo queda guardado en este navegador.</p></form>`;
    const f = host.firstChild,
      nota = f.querySelector('p'),
      b = f.querySelector('button');
    for (const [k] of SITIOS) f.elements[k].value = antes[k] || '';
    f.onsubmit = async e => {
      e.preventDefault();
      const c = Object.fromEntries(SITIOS.map(([k]) => [k, f.elements[k].value.trim()]));
      if (!c.lichess && !c.chesscom) return f.elements.lichess.focus();
      b.disabled = true;
      nota.textContent = 'Buscando tus partidas…';
      try {
        const mal = await revisar(c);
        if (mal) return (nota.textContent = mal);
        const r = await fetch(RUTA + '?p=cuentas/main', { method: 'PUT', body: JSON.stringify({ d: c, t: Date.now() }) });
        if (!r.ok) return (nota.textContent = 'Este navegador no deja guardar datos. Probá fuera del modo privado.');
        // Le pide al navegador que no borre lo guardado cuando falte espacio.
        navigator.storage?.persist?.().catch(() => {});
        const s = await journeySync.sync({ force: true, todo: true });
        nota.textContent = llegaron(s);
        await listo?.(s);
      } catch (x) {
        console.error(x);
        nota.textContent = 'Algo falló. Probá de nuevo.';
      } finally {
        b.disabled = false;
      }
    };
  }
  return { leer, montar, llegaron };
})();

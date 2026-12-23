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
      if (!/^[\w-]{2,30}$/.test(c[k])) return `That ${sitio} username isn't valid.`;
      const r = await pedir(url(c[k])).catch(() => null);
      if (r?.status === 404) return `Can't find that username on ${sitio}.`;
      if (r?.status === 429) return `${sitio} asks you to wait a minute. Try again after that.`;
      if (!r?.ok) return `Couldn't connect to ${sitio}. Try again.`;
    }
  }
  const llegaron = r => (r.failed?.length ? 'Couldn\'t read ' + r.failed.join(' ni ') + '. ' : '') + (r.added === 1 ? 'One new game arrived.' : r.added ? `${r.added} new games arrived.` : r.failed?.length ? '' : 'There are no new games.');

  async function montar(host, listo) {
    const antes = await leer().catch(() => ({}));
    host.innerHTML = `<form class="cuentas">${SITIOS.map(([k, s]) => `<label>${s}<input name="${k}" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="30" placeholder="Your username"></label>`).join('')}<button class="bt">Get my games</button><p class="mut ch" role="status">No password needed: your games are public. Everything stays saved in this browser.</p></form>`;
    const f = host.firstChild,
      nota = f.querySelector('p'),
      b = f.querySelector('button');
    for (const [k] of SITIOS) f.elements[k].value = antes[k] || '';
    f.onsubmit = async e => {
      e.preventDefault();
      const c = Object.fromEntries(SITIOS.map(([k]) => [k, f.elements[k].value.trim()]));
      if (!c.lichess && !c.chesscom) return f.elements.lichess.focus();
      b.disabled = true;
      nota.textContent = 'Looking for your games…';
      try {
        const mal = await revisar(c);
        if (mal) return (nota.textContent = mal);
        const r = await fetch(RUTA + '?p=cuentas/main', { method: 'PUT', body: JSON.stringify({ d: c, t: Date.now() }) });
        if (!r.ok) return (nota.textContent = 'This browser won\'t let the app save data. Try outside private mode.');
        // Le pide al navegador que no borre lo guardado cuando falte espacio.
        navigator.storage?.persist?.().catch(() => {});
        const s = await journeySync.sync({ force: true, todo: true });
        nota.textContent = llegaron(s);
        await listo?.(s);
      } catch (x) {
        console.error(x);
        nota.textContent = 'Something went wrong. Try again.';
      } finally {
        b.disabled = false;
      }
    };
  }
  return { leer, montar, llegaron };
})();

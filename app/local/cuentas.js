// Tus cuentas de Lichess y Chess.com, en la versión de internet. Lo usan Inicio (la primera vez) y Perfil.
window.journeyCuentas = (() => {
  const RUTA = '/api/db/cuentas';
  const S = journeySync;
  const leer = async () => S.cuentas((await (await fetch(RUTA, { cache: 'no-store' })).json())['cuentas/main']?.d);
  const pedir = url => fetch('/api/fetch?url=' + encodeURIComponent(url));
  const API = {
    Lichess: u => 'https://lichess.org/api/user/' + u,
    'Chess.com': u => 'https://api.chess.com/pub/player/' + u.toLowerCase(),
  };
  const PRIVADO = 'No hace falta contraseña: las partidas son públicas.';
  const lim = s => String(s ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  async function guardar(lista) {
    const r = await fetch(RUTA + '?p=cuentas/main', { method: 'PUT', body: JSON.stringify({ d: { lista }, t: Date.now() }) });
    if (!r.ok) throw Error('guardar');
    // Le pide al navegador que no borre lo guardado cuando falte espacio.
    navigator.storage?.persist?.().catch(() => {});
  }
  // Devuelve qué está mal, o nada si el usuario existe.
  async function revisar({ sitio, usuario }) {
    if (!/^[\w-]{2,30}$/.test(usuario)) return `Ese usuario de ${sitio} no es válido.`;
    const r = await pedir(API[sitio](usuario)).catch(() => null);
    if (r?.status === 404) return `No encuentro ese usuario en ${sitio}.`;
    if (r?.status === 429) return `${sitio} pide esperar un minuto. Probá de nuevo después.`;
    if (!r?.ok) return `No pude conectar con ${sitio}. Probá de nuevo.`;
  }
  const llegaron = r => (r.failed?.length ? 'No pude leer ' + r.failed.join(' ni ') + '. ' : '') + (r.added === 1 ? 'Llegó una partida nueva.' : r.added ? `Llegaron ${r.added} partidas nuevas.` : r.failed?.length ? '' : 'No hay partidas nuevas.');
  // Suma cuentas y trae sus partidas: una por sitio, así que la nueva reemplaza a la que había. Si alguna está mal, no guarda ninguna.
  async function sumar(nuevas, nota) {
    nota.textContent = 'Buscando tus partidas…';
    try {
      let lista = await leer();
      for (const c of nuevas) {
        const suyas = lista.filter(x => x.sitio === c.sitio);
        if (suyas.length === 1 && S.misma(suyas[0], c)) return void (nota.textContent = 'Esa cuenta ya está.');
        const mal = await revisar(c);
        if (mal) return void (nota.textContent = mal);
        lista = [...lista.filter(x => x.sitio !== c.sitio), c];
      }
      await guardar(lista).catch(() => { throw 'guardar'; });
      const s = { added: 0, failed: [] };
      for (const solo of nuevas) {
        const r = await S.sync({ force: true, todo: true, solo });
        s.added += r.added;
        s.failed.push(...(r.failed || []));
      }
      nota.textContent = llegaron(s);
      return s;
    } catch (x) {
      if (x !== 'guardar') console.error(x);
      nota.textContent = x === 'guardar' ? 'Este navegador no deja guardar datos. Probá fuera del modo privado.' : 'Algo falló. Probá de nuevo.';
    }
  }

  // Inicio, la primera vez: un campo por sitio.
  function montar(host, listo) {
    host.innerHTML = `<form class="cuentas">${Object.keys(API).map(s => `<label>${s}<input name="${s}" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="30" placeholder="Tu usuario"></label>`).join('')}<button class="bt">Traer mis partidas</button><p class="mut ch" role="status">${PRIVADO}</p></form>`;
    const f = host.firstChild,
      b = f.querySelector('button');
    f.onsubmit = async e => {
      e.preventDefault();
      const nuevas = Object.keys(API).map(sitio => ({ sitio, usuario: f.elements[sitio].value.trim() })).filter(c => c.usuario);
      if (!nuevas.length) return f.elements.Lichess.focus();
      b.disabled = true;
      const s = await sumar(nuevas, f.querySelector('p'));
      b.disabled = false;
      if (s) await listo?.(s);
    };
  }

  // Perfil: la lista de cuentas y un campo para sumar o cambiar la de cada sitio. Avisa con cambio() cuando la lista es otra.
  // contar(cuenta) dice cuántas partidas suyas hay, con las del archivo; hasta que se leen devuelve null y valen las bajadas.
  async function perfil(host, cambio, contar) {
    host.innerHTML = `<ul class="ctas"></ul><form class="cuentas"><div class="sitios" role="radiogroup" aria-label="Sitio">${Object.keys(API).map((s, i) => `<label><input type="radio" name="sitio" value="${s}"${i ? '' : ' checked'}><span>${s}</span></label>`).join('')}</div><input name="usuario" aria-label="Usuario" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="30" placeholder="Tu usuario"><button class="bt">Agregar cuenta</button><p class="mut" role="status"></p></form>`;
    const [ul, f] = host.children,
      nota = f.querySelector('p'),
      b = f.querySelector('button');
    let lista = [],
      primera = true,
      sinAnalizar = {}; // por cuenta: las que todavía no analizaste
    const clave = c => c.sitio + '/' + c.usuario.toLowerCase();
    // Va una por sitio: si ya hay, el formulario la cambia.
    const suyas = () => lista.filter(c => c.sitio === f.elements.sitio.value);
    const elegir = () => (b.textContent = suyas().length ? 'Cambiar cuenta' : 'Agregar cuenta');
    f.firstChild.onchange = () => {
      elegir();
      nota.textContent = ayuda();
    };
    const ayuda = () => (suyas().length ? `Reemplaza a ${suyas().map(c => c.usuario).join(' y ')}. Las partidas que ya llegaron quedan.` : PRIVADO);
    // Al abrir y al terminar de sumar, queda elegido el sitio que falta.
    const proximo = () => {
      const libre = [...f.elements.sitio].find(r => !lista.some(c => c.sitio === r.value));
      if (libre && suyas().length) libre.checked = true;
      elegir();
    };
    async function pintar() {
      const [cs, inbox, hechas] = await Promise.all([leer(), fetch('/api/db/inbox').then(r => r.json()), fetch('/api/db/analysis').then(r => r.json())]);
      lista = cs;
      const total = {};
      sinAnalizar = {};
      for (const [p, x] of Object.entries(inbox)) {
        if (!x.d?.pgn) continue;
        const k = clave(S.cuentaDe(x.d));
        total[k] = (total[k] || 0) + 1;
        if (!hechas[p]) (sinAnalizar[k] ||= []).push(p);
      }
      ul.innerHTML = lista
        .map((c, i) => {
          const n = contar?.(c) ?? (total[clave(c)] || 0),
            url = c.sitio === 'Lichess' ? 'https://lichess.org/@/' : 'https://www.chess.com/member/';
          return `<li><a href="${url + encodeURIComponent(c.usuario)}" target="_blank" rel="noopener">${lim(c.usuario)}</a><span class="mut">${lim(c.sitio)} · ${n === 1 ? '1 partida' : n + ' partidas'}</span><button class="lk" data-i="${i}">Quitar</button></li>`;
        })
        .join('');
      if (primera) proximo();
      primera = false;
      elegir();
      // Quien ya tenía dos de un sitio las conserva hasta que quite una.
      const demas = lista.some((c, i) => lista.findIndex(d => d.sitio === c.sitio) !== i);
      if (!nota.textContent) nota.textContent = demas ? 'Ahora va una sola cuenta por sitio. Quitá la que no uses: sus partidas quedan.' : ayuda();
    }
    ul.onclick = async e => {
      const i = e.target.dataset.i;
      if (i == null) return;
      const c = lista[i];
      await guardar(lista.filter(x => x !== c));
      await pintar();
      // Las partidas quedan. Si la cuenta no era tuya, se pueden borrar las que no analizaste.
      const p = sinAnalizar[clave(c)] || [];
      nota.textContent = `Ya no se buscan partidas de ${c.usuario}. Las que llegaron quedan guardadas. `;
      cambio?.();
      if (!p.length) return;
      const borrar = document.createElement('button');
      borrar.type = 'button';
      borrar.className = 'lk';
      borrar.textContent = `Borrar las que no analizaste (${p.length})`;
      borrar.onclick = async () => {
        borrar.disabled = true;
        for (const x of p) await fetch('/api/db/inbox?p=' + encodeURIComponent(x), { method: 'DELETE' });
        nota.textContent = 'Listo, borradas.';
        cambio?.();
      };
      nota.append(borrar);
    };
    f.onsubmit = async e => {
      e.preventDefault();
      const c = { sitio: f.elements.sitio.value, usuario: f.elements.usuario.value.trim() };
      if (!c.usuario) return f.elements.usuario.focus();
      b.disabled = true;
      const bien = await sumar([c], nota);
      await pintar();
      if (bien) {
        f.elements.usuario.value = '';
        proximo();
        cambio?.();
      }
      b.disabled = false;
    };
    await pintar();
    return pintar;
  }
  return { leer, montar, perfil, llegaron };
})();

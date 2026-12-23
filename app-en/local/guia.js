// La guía de cada página: qué podés hacer ahí, en dos o tres pasos. Se abre sola la primera vez y siempre con el “?” de la barra (v2.js).
// Cada paso: [qué señala, texto]. Los pasos cuyo elemento no está a la vista se saltean.
window.journeyGuia = (() => {
  const PASOS = {
    inicio: [
      ['#boardSlot', 'A position to solve right now. Move the piece on the board.'],
      ['#panel .herr', 'Exercises to practice. The coral ones come from your own mistakes.'],
      ['#ultimas a.r', 'Tap a game to see where it turned.'],
    ],
    jugar: [
      ['.jniv, #nivel', 'On automatic, Maia levels up when you win and down when you lose.'],
      ['.fila:has(> .seg), .pag > .seg', 'Pick the clock and which color you play.'],
      ['.lst:has(a[href*=clean20]), .lst:has([data-k=modo])', 'There are also two challenges: reach move 20 without mistakes, and hold a worse position.'],
    ],
    partidas: [
      ['#lp a.r', 'Gold is a win, grayish green is a loss and light gray is a draw. Tap a game to analyze it.'],
      ['.filt', 'Search by opponent or opening, or filter by time control and result.'],
      ['[data-k=nuevas]', 'Fetch the games you played recently. Next to it you can paste a PGN.'],
    ],
    aperturas: [
      ['#tab', 'Move the pieces to explore. The arrow marks the move in your repertoire.'],
      ['.fila:has(> #apbase)', 'Pick which repertoire to use: the one from your games or the suggested one.'],
      ['.sub', 'Then practice your lines, take an exam or look at what you played in your games.'],
    ],
    'ap-practicar': [['#ap', 'Play your repertoire moves from memory. At the top you pick which list to practice.']],
    'ap-examen': [['#ap', 'An exam with no hints: it ends with your first move that isn’t in the book.']],
    'ap-evaluar': [['#ap', 'Compare what you played in your games with your repertoire.']],
    entrenar: [
      ['.c7 .lst', 'In coral, exercises with your own mistakes. In teal, tactics, vision and endgames.'],
      ['.c5 .lst', 'Your blunders by why they happened. Tap one to practice only that kind.'],
    ],
    'est-resumen': [
      ['.filt', 'Pick the time control, period and color you want to look at.'],
      ['.sub', 'Each tab looks at your games from another side: mistakes, time, openings, achievements.'],
      ['#est section', 'Hover over or tap a chart to see the details.'],
    ],
    'est-explorador': [['.exp aside', 'Build your own chart: pick what to measure, by what and with which filters.']],
    'est-aperturas': [['#est', 'Which openings score best for you and how you come out of each one.']],
    'est-errores': [['#tab', 'Where and why you go wrong. Tap a square to see the cases.']],
    'est-tiempo': [['#est', 'How long you think per move and how you do with the clock.']],
    'est-actividad': [['#est', 'How much you play and practice each day.']],
    'est-antes': [['#est', 'Your play before and now, with the same measures.']],
    'est-logros': [['#est', 'Your records, and your embarrassing moments too.']],
    perfil: [
      ['#ratings', 'Each time control has its own scale: don’t compare them with each other.'],
      ['#misCuentas', 'Set or change your Lichess and Chess.com usernames here.'],
      ['#cuenta', 'If you sign in with your account, your progress syncs between devices.'],
      ['#copia', 'Download all your progress in one file, to keep it or move it to another computer.'],
    ],
    warmup: [
      ['#setup', 'Pick clock, color and level. On automatic, Maia adjusts to how you’re doing.'],
      ['#play', 'The clocks and the game options are here.'],
    ],
    clean20: [
      ['#board', 'Play the opening. If you make a mistake, the game stops so you can fix it.'],
      ['#goals', 'Pick which move you want to reach without mistakes.'],
      ['#modes', 'Start from your repertoire, from one of your mistakes or from move 1.'],
    ],
    defend: [
      ['#board', 'You start out losing. Hold on and wait for your opponent to go wrong.'],
      ['#bands', 'Pick how far behind you start. Below, which phase of the game.'],
    ],
    'tilt-guard': [
      ['#checkin', 'Answer three questions and see whether it’s a good time to play.'],
      ['#log', 'Log each result: after a loss, it reminds you of your own rules.'],
    ],
    review: [
      ['#games > *', 'Pick a game to review where it turned.'],
      ['#pasteBox', 'You can also paste the PGN of any other game.'],
    ],
    'review-partida': [
      ['#panel', 'Each key moment of the game is explained here, step by step.'],
      ['#nav8', 'Go through the moves with these buttons or the arrow keys.'],
      ['#chart', 'The curve shows your winning chances. Tap a point to go to that move.'],
    ],
    openings: [
      ['#bwrap', 'Play the moves in your repertoire. Your opponent’s moves play themselves.'],
      ['#nav', 'Review, play a game from your opening, see every line or check your progress.'],
    ],
    blunder: [
      ['#bwrap', 'Find a better move than the one played in the game.'],
      ['#modes', 'Five ways to practice, from repeating your mistakes to deciding whether a move is safe.'],
      ['#filt', 'Filter the positions by phase, theme, color or time control.'],
    ],
    puzzles: [
      ['#bwrap', 'Find the best move. The difficulty adjusts with each attempt.'],
      ['.seg:has(#mStreak)', 'In Practice you can try again. In Streak, the first mistake ends it.'],
      ['label:has(#pick)', 'Pick a theme or an opening, or keep the mix.'],
    ],
    vision: [
      ['#tabs, label:has(#chooseDrill)', 'Each exercise trains one question: what’s loose, what’s attacked, which checks there are.'],
      ['#panel', 'The circuit mixes them in ten positions. It takes about six minutes.'],
    ],
    endgames: [
      ['#board', 'An endgame to play against the engine.'],
      ['label:has(#endChoice)', 'Pick which kind of endgame to practice.'],
      ['#set', 'The daily set gathers the endgames you have pending.'],
    ],
  };
  // Las pestañas de adentro tienen su guía con el “?”, pero no se abre sola: ya viste la de la sección.
  const CALLADAS = /^ap-|^est-(?!resumen)/;
  const aj = window.ChessJourney.ajustes,
    ver = e => e.getClientRects().length > 0,
    busca = s => [...document.querySelectorAll(s)].find(ver);

  function clave() {
    const t = location.pathname.match(/^\/tools\/([\w-]+)/)?.[1],
      h = location.hash.slice(1);
    let k = '';
    if (t === 'review') k = busca('#v-flow') ? 'review-partida' : busca('#v-pick') ? 'review' : '';
    else if (t) k = t;
    else if (location.pathname.startsWith('/profile')) k = 'perfil';
    else if (location.pathname.startsWith('/secciones')) k = h === 'ap-aprender' ? 'aperturas' : h === 'estadisticas' ? 'est-resumen' : h || 'partidas';
    else if (/^\/(index\.html)?$/.test(location.pathname)) k = busca('#home') ? 'inicio' : '';
    return PASOS[k] ? k : '';
  }

  const host = document.createElement('div'),
    root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
 *{box-sizing:border-box}
 dialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;overflow:hidden;color:#e6dfd0;font:16px/1.45 DM,system-ui}
 dialog::backdrop{background:none}
 #luz{position:absolute;box-shadow:0 0 0 200vmax #0a0d0bc4;outline:1.5px solid #e6be72;pointer-events:none}
 #nota{position:absolute;outline:0;width:min(352px,calc(100vw - 32px));background:#29302a;padding:18px 18px 8px;box-shadow:0 10px 30px #0008}
 p{margin:0 0 8px;text-wrap:pretty}
 div>div{display:flex;align-items:center;gap:16px;white-space:nowrap}
 small{color:#aaaa9e;font-size:14px;margin-right:auto;font-variant-numeric:tabular-nums}
 button{font:500 16px DM,system-ui;color:#aaaa9e;background:none;border:0;padding:0;min-height:44px;cursor:pointer}
 button:hover{color:#e6dfd0}
 #sigue{color:#e6be72;font-weight:600}
 #sigue:hover{text-decoration:underline;text-underline-offset:4px}
 :focus-visible{outline:2px solid #e6be72;outline-offset:2px}
 @media(prefers-reduced-motion:no-preference){
  dialog[open]{animation:ve .2s ease-out}@keyframes ve{from{opacity:0}}
  .anda #luz{transition:left .32s,top .32s,width .32s,height .32s;transition-timing-function:cubic-bezier(.22,.8,.24,1)}
  .anda p{animation:ve .32s ease-out}
 }
 </style><dialog aria-label="Guide to this page"><div id="luz"></div><div id="nota" tabindex="-1"><p aria-live="polite"></p><div><small></small><button id="deja"></button><button id="sigue"></button></div></div></dialog>`;
  document.body.append(host);
  const $ = s => root.querySelector(s),
    dialog = $('dialog');
  let L = [],
    i = 0,
    sola = false,
    alto = 0; // dónde estaba la página, para dejarla igual al cerrar

  function ubicar() {
    if (!dialog.open) return;
    const e = busca(L[i][0]);
    if (!e) return dialog.close();
    const r = e.getBoundingClientRect(),
      n = $('#nota'),
      q = 6,
      W = innerWidth,
      H = innerHeight,
      izq = Math.max(4, r.left - q),
      der = Math.min(W - 4, r.right + q),
      arr = Math.max(4, r.top - q),
      aba = Math.min(H - 4, r.bottom + q),
      w = n.offsetWidth,
      h = n.offsetHeight,
      g = 14;
    Object.assign($('#luz').style, { left: izq + 'px', top: arr + 'px', width: der - izq + 'px', height: Math.max(0, aba - arr) + 'px' });
    // Al costado si entra; si no, abajo o arriba; y si lo señalado ocupa todo, adentro, abajo.
    const lado = der + g + w < W ? der + g : izq - g - w > 0 ? izq - g - w : null,
      x = lado ?? Math.max(16, Math.min(izq, W - w - 16)),
      y = lado !== null ? arr : aba + g + h < H ? aba + g : arr - g - h > 0 ? arr - g - h : H - h - 16;
    Object.assign(n.style, { left: x + 'px', top: Math.max(8, Math.min(y, H - h - 16)) + 'px' });
  }
  function paso() {
    const ultimo = i === L.length - 1,
      e = busca(L[i][0]);
    if (!e) return dialog.close();
    $('p').textContent = L[i][1];
    $('small').textContent = L.length > 1 ? `${i + 1} / ${L.length}` : '';
    $('#deja').textContent = sola ? 'Don’t show more guides' : 'Close';
    $('#deja').hidden = ultimo && !sola;
    $('#sigue').textContent = ultimo ? 'Done' : 'Next';
    const r = e.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) e.scrollIntoView({ block: r.height > innerHeight * 0.6 ? 'start' : 'center', behavior: 'instant' });
    ubicar();
    $('#nota').focus({ preventScroll: true });
  }
  const vistas = () => aj.get('guias') || [];
  function anotar(k) {
    if (!vistas().includes(k)) aj.set('guias', [...vistas(), k]);
  }
  function abrir(porSuCuenta = false) {
    const k = clave();
    if (!k || dialog.open || document.querySelector('#carga')) return;
    L = PASOS[k].filter(([s]) => busca(s));
    if (!L.length) return;
    i = 0;
    alto = scrollY;
    sola = porSuCuenta;
    anotar(k);
    dialog.className = '';
    dialog.showModal();
    paso();
    requestAnimationFrame(() => (dialog.className = 'anda'));
  }
  $('#sigue').onclick = () => (i < L.length - 1 ? (i++, paso()) : dialog.close());
  $('#deja').onclick = () => {
    if (sola) anotar('ninguna');
    dialog.close();
  };
  dialog.onclick = e => e.target === dialog && dialog.close();
  // Las teclas de la guía no mueven el tablero ni abren otras cosas.
  dialog.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'ArrowRight' || (e.key === 'Enter' && !e.composedPath()[0].matches('button'))) $('#sigue').click();
  };
  dialog.onclose = () => scrollTo({ top: alto, behavior: 'instant' });
  addEventListener('resize', ubicar);
  addEventListener('scroll', ubicar, { passive: true });

  // La primera vez: cuando la página ya se dibujó y si todavía no empezaste a usarla.
  let reloj = 0;
  function esperar() {
    clearInterval(reloj);
    let n = 0;
    reloj = setInterval(() => {
      const k = clave();
      if (++n > 25 || (k && (CALLADAS.test(k) || vistas().includes(k))) || vistas().includes('ninguna')) return clearInterval(reloj);
      // En una partida corre el reloj: ahí no se abre sola.
      if (n < 3 || !k || !busca(PASOS[k][0][0]) || document.hidden || document.querySelector('#carga') || document.querySelector('dialog[open]') || busca('body[data-studio] #play')) return;
      clearInterval(reloj);
      abrir(true);
    }, 400);
  }
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => clearInterval(reloj), true);
  addEventListener('hashchange', () => {
    alto = 0;
    if (dialog.open) dialog.close();
    esperar();
  });
  esperar();
  return { abrir: () => abrir(), get abierta() { return dialog.open; } };
})();

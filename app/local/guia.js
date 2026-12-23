// La guía de cada página: qué podés hacer ahí, en dos o tres pasos. Se abre sola la primera vez y siempre con el «?» de la barra (v2.js).
// Cada paso: [qué señala, texto]. Los pasos cuyo elemento no está a la vista se saltean.
window.journeyGuia = (() => {
  const PASOS = {
    inicio: [
      ['#boardSlot', 'Una posición para resolver ahora. Mové la pieza en el tablero.'],
      ['#panel .herr', 'Ejercicios para practicar. Los de color coral salen de tus propios errores.'],
      ['#ultimas a.r', 'Tocá una partida para ver dónde cambió.'],
    ],
    jugar: [
      ['.jniv, #nivel', 'En automático, Maia sube de nivel cuando ganás y baja cuando perdés.'],
      ['.fila:has(> .seg), .pag > .seg', 'Elegí el reloj y con qué color jugás.'],
      ['.lst:has(a[href*=clean20]), .lst:has([data-k=modo])', 'También hay dos desafíos: llegar sin errores a la jugada 20 y resistir una posición peor.'],
    ],
    partidas: [
      ['#lp a.r', 'Oro es victoria, verde grisáceo es derrota y gris claro, tablas. Tocá una partida para analizarla.'],
      ['.filt', 'Buscá por rival o apertura, o filtrá por ritmo y resultado.'],
      ['[data-k=nuevas]', 'Traé las partidas que jugaste hace poco. Al lado podés pegar un PGN.'],
    ],
    aperturas: [
      ['#tab', 'Mové las piezas para explorar. La flecha marca la jugada de tu repertorio.'],
      ['.fila:has(> #apbase)', 'Elegí qué repertorio usar: el que sale de tus partidas o el propuesto.'],
      ['.sub', 'Después practicá tus líneas, rendí un examen o mirá qué jugaste en tus partidas.'],
    ],
    'ap-practicar': [['#ap', 'Jugá de memoria las jugadas de tu repertorio. Arriba elegís qué lista practicar.']],
    'ap-examen': [['#ap', 'Un examen sin pistas: termina con tu primera jugada que no está en el libro.']],
    'ap-evaluar': [['#ap', 'Compará lo que jugaste en tus partidas con tu repertorio.']],
    entrenar: [
      ['.c7 .lst', 'En coral, ejercicios con tus propios errores. En turquesa, táctica, visión y finales.'],
      ['.c5 .lst', 'Tus errores graves según por qué pasaron. Tocá uno para practicar solo ese tipo.'],
    ],
    'est-resumen': [
      ['.filt', 'Elegí el ritmo, el período y el color que querés mirar.'],
      ['.sub', 'Cada pestaña mira tus partidas desde otro lado: errores, tiempo, aperturas, logros.'],
      ['#est section', 'Señalá o tocá un gráfico para ver el detalle.'],
    ],
    'est-explorador': [['.exp aside', 'Armá tu propio gráfico: elegí qué medir, según qué y con qué filtros.']],
    'est-aperturas': [['#est', 'Con qué aperturas sumás más puntos y cómo salís de cada una.']],
    'est-errores': [['#tab', 'Dónde y por qué te equivocás. Tocá una casilla para ver los casos.']],
    'est-tiempo': [['#est', 'Cuánto pensás por jugada y cómo te va con el reloj.']],
    'est-actividad': [['#est', 'Cuánto jugás y practicás cada día.']],
    'est-antes': [['#est', 'Tu juego de antes y el de ahora, con las mismas medidas.']],
    'est-logros': [['#est', 'Tus marcas, y también los papelones.']],
    perfil: [
      ['#ratings', 'Cada ritmo tiene su propia escala: no se comparan entre sí.'],
      ['#misCuentas', 'Acá ponés o cambiás tus usuarios de Lichess y Chess.com.'],
      ['#cuenta', 'Si entrás con tu cuenta, tu progreso se sincroniza entre dispositivos.'],
      ['#copia', 'Bajá todo tu progreso en un archivo, para guardarlo o pasarlo a otra compu.'],
    ],
    warmup: [
      ['#setup', 'Elegí reloj, color y nivel. En automático, Maia se ajusta a cómo te va.'],
      ['#play', 'Los relojes y las opciones de la partida están acá.'],
    ],
    clean20: [
      ['#board', 'Jugá la apertura. Si cometés un error, la partida se frena para que lo corrijas.'],
      ['#goals', 'Elegí hasta qué jugada querés llegar sin errores.'],
      ['#modes', 'Empezá desde tu repertorio, desde un error tuyo o desde la jugada 1.'],
    ],
    defend: [
      ['#board', 'Arrancás perdiendo. Aguantá y esperá a que el rival se equivoque.'],
      ['#bands', 'Elegí con cuánta desventaja empezás. Abajo, en qué fase de la partida.'],
    ],
    'tilt-guard': [
      ['#checkin', 'Contestá tres preguntas y mirá si conviene jugar ahora.'],
      ['#log', 'Anotá cada resultado: después de perder, te recuerda tus propias reglas.'],
    ],
    review: [
      ['#games > *', 'Elegí una partida para revisar dónde cambió.'],
      ['#pasteBox', 'También podés pegar el PGN de cualquier otra partida.'],
    ],
    'review-partida': [
      ['#panel', 'Acá se explica cada momento clave de la partida, paso a paso.'],
      ['#nav8', 'Recorré las jugadas con estos botones o con las flechas del teclado.'],
      ['#chart', 'La curva muestra tus chances de ganar. Tocá un punto para ir a esa jugada.'],
    ],
    openings: [
      ['#bwrap', 'Jugá las jugadas de tu repertorio. Las del rival se juegan solas.'],
      ['#nav', 'Repasá, jugá una partida desde tu apertura, mirá todas las variantes o tu progreso.'],
    ],
    blunder: [
      ['#bwrap', 'Buscá una jugada mejor que la que se hizo en la partida.'],
      ['#modes', 'Cinco formas de practicar, desde repetir tus errores hasta decidir si una jugada es segura.'],
      ['#filt', 'Filtrá las posiciones por fase, tema, color o ritmo.'],
    ],
    puzzles: [
      ['#bwrap', 'Encontrá la mejor jugada. La dificultad se ajusta con cada intento.'],
      ['.seg:has(#mStreak)', 'En Práctica podés volver a probar. En Racha, el primer error la corta.'],
      ['label:has(#pick)', 'Elegí un tema o una apertura, o dejá la mezcla.'],
    ],
    vision: [
      ['#tabs, label:has(#chooseDrill)', 'Cada ejercicio entrena una pregunta: qué está suelto, qué se ataca, qué jaques hay.'],
      ['#panel', 'El circuito los mezcla en diez posiciones. Son unos seis minutos.'],
    ],
    endgames: [
      ['#board', 'Un final para jugar contra el motor.'],
      ['label:has(#endChoice)', 'Elegí qué tipo de final practicar.'],
      ['#set', 'La serie del día junta los finales que tenés pendientes.'],
    ],
  };
  // Las pestañas de adentro tienen su guía con el «?», pero no se abre sola: ya viste la de la sección.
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
 </style><dialog aria-label="Guía de esta página"><div id="luz"></div><div id="nota" tabindex="-1"><p aria-live="polite"></p><div><small></small><button id="deja"></button><button id="sigue"></button></div></div></dialog>`;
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
    $('#deja').textContent = sola ? 'No mostrar más guías' : 'Cerrar';
    $('#deja').hidden = ultimo && !sola;
    $('#sigue').textContent = ultimo ? 'Listo' : 'Siguiente';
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

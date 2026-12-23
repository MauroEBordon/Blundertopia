// La mitad derecha del Inicio: jugar, practicar, últimas partidas y jugadas por día.
const inicioPanel = (() => {
  const host = $('#panel'),
    GRILLA = 'border-top:1px solid var(--ln)';
  let datos = null, // lectura de las partidas, una sola vez por visita
    sesion = { done: 0, total: 0 };
  const reloj = () => {
    const o = opciones();
    if (CELULAR.matches) return `${botonesJugar(o)}<a class="lk" href="/secciones/#jugar">Change clock, color or level</a>`;
    return `${seg(
      'inicioTc',
      o.time,
      RELOJ.map(x => [x, x === '0' ? 'No clock' : x]),
    )}${seg('inicioLado', o.side, [
      ['w', 'White'],
      ['b', 'Black'],
      ['r', 'Random'],
    ])}<div class="fila"><a class="bt" href="/tools/warmup/?${new URLSearchParams({ time: o.time, side: o.side })}">Play now</a><a class="lk" href="/tools/clean20/">Clean 20</a><a class="lk" href="/tools/defend/">Hold on</a></div>`;
  };
  function marco() {
    host.innerHTML = `<section id="cuentas" hidden><h2>Bring in your games</h2><div></div></section><section><div class="fila maiaT"><div><h2>Play <em>Maia</em></h2><p class="mut ch" id="nivel"></p></div><img class="maia" src="/local/maia.svg" alt=""></div><div id="reloj">${reloj()}</div></section>
 <section><h2>Practice</h2><div class="herr">${[...HERR, ['tipo', 'By type of mistake', '/secciones/#entrenar'], ['aperturas', 'Openings', '/secciones/#aperturas']].map(([k, n, u]) => `<a href="${u}" style="${GRILLA}">${ic(k)}<b>${n}</b></a>`).join('')}</div></section>
 <section class="lst" id="ultimas"><div class="fila cab"><h2>Latest games</h2></div></section>
 <section id="porDia"><div class="fila cab"><h2>Your moves per day</h2></div></section>`;
    if (window.ChessJourney.web) cuentas();
    journeyLevel
      .current()
      .then(n => {
        const o = opciones();
        $('#nivel').textContent = 'Level ' + (o.autoLevel === false && o.rating ? o.rating : n);
      })
      .catch(() => {});
  }
  // En internet, la primera vez: tu usuario. Después se cambia en Datos.
  async function cuentas() {
    const c = await journeyCuentas.leer().catch(() => ({})),
      s = $('#cuentas');
    if (c.lichess || c.chesscom) return;
    await journeyCuentas.montar(s.lastElementChild, async r => {
      if (!r.added) return;
      await (datos = abrir());
      pinta();
      s.lastElementChild.innerHTML = `<p role="status">${journeyCuentas.llegaron(r)} Open any of them to analyze it.</p>`;
    });
    s.hidden = false;
  }
  // Un consejo, solo si la diferencia es clara (los mismos de Estadísticas).
  function pinta() {
    elegirRitmo();
    const c = consejos(base())[0];
    $('#ultimas').innerHTML = `<div class="fila cab"><h2>Latest games</h2><a class="lk" href="/secciones/#partidas">See all ${miles(G.length)}</a></div><div>${G.slice(0, 5)
      .map(g => filaP(g, 1))
      .join('')}</div>`;
    const abierto = $('#ideas')?.open;
    $('#porDia').innerHTML = `<div class="fila cab"><h2>Your moves per day</h2><a class="lk" href="/secciones/#est-actividad">See all</a></div>${semana()}${c ? `<p><b>${c.h}</b> ${c.p}</p>` : ''}
 <details id="ideas"><summary>Ideas for today, if you like</summary><div class="lst"></div></details>`;
    const d = $('#ideas');
    d.ontoggle = () => d.open && ideas(d.lastElementChild);
    d.open = !!abierto;
  }
  async function ideas(el) {
    el.innerHTML = '<p class="mut">Looking at your games…</p>';
    try {
      const L = await journeyHoy.ideas(sesion);
      el.innerHTML =
        L.map(x => `<${x.href ? `a href="${X(x.href)}"` : 'div'} class="r"><b>${X(x.title)}</b><span class="mut ch eli">${X(x.detail)}</span></${x.href ? 'a' : 'div'}>`).join('') || '<p class="mut">You\'re all caught up.</p>';
    } catch (e) {
      console.error(e);
      el.innerHTML = '<p class="mut">Couldn\'t read your data. Reload the page.</p>';
    }
  }
  ACC.inicioTc = v => {
    journeyLevel.options.write({ time: v });
    $('#reloj').innerHTML = reloj();
  };
  ACC.inicioLado = v => {
    journeyLevel.options.write({ side: v });
    $('#reloj').innerHTML = reloj();
  };
  return {
    async pintar(o) {
      sesion = o.session;
      if (!host.firstChild) marco();
      await (datos ||= abrir());
      pinta();
    },
    releer: () => (datos = abrir()),
  };
})();

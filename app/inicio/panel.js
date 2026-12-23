// La mitad derecha del Inicio: jugar, practicar, últimas partidas y jugadas por día.
const inicioPanel = (() => {
  const host = $('#panel'),
    GRILLA = 'border-top:1px solid var(--ln)';
  let datos = null, // lectura de las partidas, una sola vez por visita
    sesion = { done: 0, total: 0 };
  const reloj = () => {
    const o = opciones();
    if (CELULAR.matches) return `${botonesJugar(o)}<a class="lk" href="/secciones/#jugar">Cambiar reloj, color o nivel</a>`;
    return `${seg(
      'inicioTc',
      o.time,
      RELOJ.map(x => [x, x === '0' ? 'Sin reloj' : x]),
    )}${seg('inicioLado', o.side, [
      ['w', 'Blancas'],
      ['b', 'Negras'],
      ['r', 'Al azar'],
    ])}<div class="fila"><a class="bt" href="/tools/warmup/?${new URLSearchParams({ time: o.time, side: o.side })}">Jugar ahora</a><a class="lk" href="/tools/clean20/">20 sin errores</a><a class="lk" href="/tools/defend/">Resistir</a></div>`;
  };
  function marco() {
    host.innerHTML = `<section id="cuentas" hidden><h2>Traé tus partidas</h2><div></div></section><section><div class="fila maiaT"><div><h2>Jugar con <em>Maia</em></h2><p class="mut ch" id="nivel"></p></div><img class="maia" src="/local/maia.svg" alt=""></div><div id="reloj">${reloj()}</div></section>
 <section><h2>Practicar</h2><div class="herr">${[...HERR, ['tipo', 'Por tipo de error', '/secciones/#entrenar'], ['aperturas', 'Aperturas', '/secciones/#aperturas']].map(([k, n, u]) => `<a href="${u}" style="${GRILLA}">${ic(k)}<b>${n}</b></a>`).join('')}</div></section>
 <section class="lst" id="ultimas"><div class="fila cab"><h2>Últimas partidas</h2></div></section>
 <section id="porDia"><div class="fila cab"><h2>Tus jugadas por día</h2></div></section>`;
    if (window.ChessJourney.web) cuentas();
    journeyLevel
      .current()
      .then(n => {
        const o = opciones();
        $('#nivel').textContent = 'Nivel ' + (o.autoLevel === false && o.rating ? o.rating : n);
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
      s.lastElementChild.innerHTML = `<p role="status">${journeyCuentas.llegaron(r)} Abrí la que quieras para analizarla.</p>`;
    });
    s.hidden = false;
  }
  // Un consejo, solo si la diferencia es clara (los mismos de Estadísticas).
  function pinta() {
    elegirRitmo();
    const c = consejos(base())[0];
    $('#ultimas').innerHTML = `<div class="fila cab"><h2>Últimas partidas</h2><a class="lk" href="/secciones/#partidas">Ver las ${miles(G.length)}</a></div><div>${G.slice(0, 5)
      .map(g => filaP(g, 1))
      .join('')}</div>`;
    const abierto = $('#ideas')?.open;
    $('#porDia').innerHTML = `<div class="fila cab"><h2>Tus jugadas por día</h2><a class="lk" href="/secciones/#est-actividad">Ver todo</a></div>${semana()}${c ? `<p><b>${c.h}</b> ${c.p}</p>` : ''}
 <details id="ideas"><summary>Ideas para hoy, si querés</summary><div class="lst"></div></details>`;
    const d = $('#ideas');
    d.ontoggle = () => d.open && ideas(d.lastElementChild);
    d.open = !!abierto;
  }
  async function ideas(el) {
    el.innerHTML = '<p class="mut">Mirando tus partidas…</p>';
    try {
      const L = await journeyHoy.ideas(sesion);
      el.innerHTML =
        L.map(x => `<${x.href ? `a href="${X(x.href)}"` : 'div'} class="r"><b>${X(x.title)}</b><span class="mut ch eli">${X(x.detail)}</span></${x.href ? 'a' : 'div'}>`).join('') || '<p class="mut">Estás al día.</p>';
    } catch (e) {
      console.error(e);
      el.innerHTML = '<p class="mut">No se pudieron leer tus datos. Recargá la página.</p>';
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

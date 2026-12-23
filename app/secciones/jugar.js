/* ---------- Jugar: elegís acá y la partida se abre en su herramienta ---------- */
const MODOS = [
  ['jugar', 'Partida', 'Una partida normal. Maia juega como una persona de tu nivel.'],
  ['m1', '20 sin errores', 'La meta es llegar a la jugada 20 sin equivocarte.'],
  ['m2', 'Resistir', 'Arrancás peor, en una posición de tus partidas.'],
];
const RELOJ = ['3 + 2', '5 + 3', '10 + 5', '15 + 10', '0'];
const opciones = () => ({ time: '5 + 3', side: 'w', ...journeyLevel.options.read() });
function jugarV() {
  const o = opciones(),
    m = S.modo,
    M = G.filter(g => g.pool === 'Maia'),
    U = M.slice(0, 5),
    dir = ['/tools/warmup/?' + new URLSearchParams({ time: o.time, side: o.side }), '/tools/clean20/', '/tools/defend/'][m];
  app.innerHTML = `<div class="pag dos"><div class="tabw"><div id="tab"></div></div><div style="max-width:640px;display:grid;gap:26px">
 <div class="fila" style="justify-content:space-between;flex-wrap:nowrap"><div><h1>Jugar con <em>Maia</em></h1><p class="mut" id="nivel" style="margin-top:8px;min-height:24px"></p></div><img class="maiag" src="/local/maia.svg" alt=""></div>
 <div class="lst">${MODOS.map(([k, n, q], i) => `<button class="r" style="grid-template-columns:22px 170px minmax(0,1fr);min-height:64px" data-k="modo" data-v="${i}" aria-pressed="${i === m}">${ic(k)}<b style="font:500 21px News">${n}</b><span class="mut">${q}</span></button>`).join('')}</div>
 ${
   m
     ? ''
     : `<div class="fila" style="gap:26px">${seg(
         'tc',
         o.time,
         RELOJ.map(x => [x, x === '0' ? 'Sin reloj' : x]),
       )}${seg('col', o.side, [
         ['w', 'Blancas'],
         ['b', 'Negras'],
         ['r', 'Al azar'],
       ])}</div>`
 }
 <div class="fila"><a class="bt" href="${dir}" style="min-width:220px">Empezar</a><a class="lk" href="/tools/tilt-guard/">Pausa mental antes de jugar</a></div>
 ${m || !U.length ? '' : `<section><h2 style="margin:8px 0 12px">Contra Maia</h2>${barraWDL(M, 'Todas tus partidas contra Maia')}<div class="lst" style="margin-top:14px">${U.map(g => filaP(g, 1)).join('')}</div></section>`}</div></div>`;
  T = new Tablero($('#tab'), () => {});
  T.ver(muestra(m, o.side));
  journeyLevel
    .current()
    .then(n => {
      const x = opciones(),
        e = $('#nivel');
      if (e) e.textContent = x.autoLevel === false && x.rating ? `Maia ${x.rating}, el nivel que elegiste.` : `Maia ${n}: sube cuando ganás y baja cuando perdés.`;
    })
    .catch(() => {});
}
// Qué se ve en el tablero antes de empezar: la posición inicial, una línea tuya o una partida en la que estuviste mal.
function muestra(m, lado) {
  if (m === 1) {
    const l = REP().lines[0],
      z = sanes(INI, l.u.slice(0, 8)).at(-1);
    return { fen: z.fen, ult: z.u, gira: !!l.lado };
  }
  if (m === 2)
    for (const g of G)
      if (g.ev && g.res === 0)
        for (let k = 30; k < g.n - 8; k++) if (k % 2 === g.yo && C[6][g.a + k] > 8 && C[6][g.a + k] < 25) return { fen: fenEn(g, k), ult: jug(g, k - 1), gira: !!g.yo };
  return { fen: INI, gira: lado === 'b' };
}
ACC.modo = v => {
  S.modo = +v;
  guardar();
  jugarV();
};
ACC.tc = v => {
  journeyLevel.options.write({ time: v });
  jugarV();
};
ACC.col = v => {
  journeyLevel.options.write({ side: v });
  jugarV();
};

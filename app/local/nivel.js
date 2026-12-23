// Nivel de Maia que sigue tus resultados: sube cuando ganás y baja cuando perdés, como un rating de una sola pileta.
// La escala es la de Maia-3 (medida contra Stockfish); no equivale a tu rating de Lichess ni de Chess.com.
window.journeyLevel = (() => {
  const START = 1360, K = 48, MIN = 600, MAX = 2230;
  const outcome = r => /Ganaste|won/.test(r.result) ? 1 : /^(Tablas|Draw)/.test(r.result) ? .5 : /Perdiste|Abandonaste|lost|resigned/.test(r.result) ? 0 : null;
  const plies = pgn => (String(pgn).replace(/\d+\.+/g, ' ').match(/\S+/g) || []).length;
  // El nivel después de una partida: score es 1, .5 o 0 y rival, el nivel con el que jugó Maia.
  const next = (now, rival, score) => Math.max(MIN, Math.min(MAX, now + K * (score - 1 / (1 + 10 ** ((rival - now) / 400)))));
  // records: partidas guardadas en warmupv2. Las anteriores a este cambio no guardaban nivel: eran 1360.
  function level(records) {
    let now = START;
    for (const r of records.filter(r => r && Number.isFinite(r.date) && /^Maia/.test(r.bot) && plies(r.pgn) >= 10).sort((a, b) => a.date - b.date)) {
      const score = outcome(r); if (score === null) continue;
      now = next(now, r.level || START, score);
    }
    return Math.round(now / 10) * 10;
  }
  async function records() {
    const res = await fetch('/api/db/warmupv2', { cache: 'no-store' });
    if (!res.ok) throw Error('warmupv2 ' + res.status);
    return Object.entries(await res.json()).filter(([k]) => k.startsWith('games/')).map(([, v]) => v.d);
  }
  const current = async () => level(await records());
  // Lo último que elegiste (reloj, color, nivel); lo comparten Inicio y la partida.
  const options = {
    read() { try { return JSON.parse(localStorage.getItem('cj-maia') || '{}') } catch { return {} } },
    write(change) { try { localStorage.setItem('cj-maia', JSON.stringify({ ...this.read(), ...change })) } catch { } }
  };
  return { START, next, level, records, current, options };
})();

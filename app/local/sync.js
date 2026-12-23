// Trae tus partidas nuevas de Lichess y Chess.com y las deja en la base local (ns "inbox", games/<id>).
// Solo pide tus cuentas (data/config.json o, en internet, las que pusiste en Inicio), desde la última partida que ya está guardada.
window.journeySync = (() => {
  const START = 0; // la primera vez trae las últimas 60 de Lichess y los últimos 3 meses de Chess.com
  const EVERY = 15 * 60000, KEY = 'cj-sync-at';
  let running = null;
  const tag = (pgn, k) => (pgn.match(new RegExp('\\[' + k + ' "([^"]*)"\\]')) || [])[1] || '';
  const json = async url => { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw Error(url + ' ' + r.status); return r; };
  const remote = (url, accept) => json('/api/fetch?url=' + encodeURIComponent(url) + (accept ? '&accept=' + encodeURIComponent(accept) : ''));

  function parse(pgn, user) {
    if (tag(pgn, 'Variant') && !/^(standard|chess)$/i.test(tag(pgn, 'Variant'))) return null;
    if (tag(pgn, 'SetUp') === '1' || tag(pgn, 'FEN')) return null;
    const lichess = tag(pgn, 'GameId') || (tag(pgn, 'Site').match(/lichess\.org\/(?:game\/)?(\w{8})/) || [])[1];
    const link = tag(pgn, 'Link'), cc = (link.match(/chess\.com\/game\/(?:live\/|daily\/)?([\w-]{6,})/) || [])[1];
    const id = lichess || (cc && 'cc' + cc);
    const t = Date.parse(tag(pgn, 'UTCDate').replace(/\./g, '-') + 'T' + (tag(pgn, 'UTCTime') || '12:00:00') + 'Z');
    const white = tag(pgn, 'White'), black = tag(pgn, 'Black'), result = tag(pgn, 'Result');
    const me = white.toLowerCase() === user ? 'w' : black.toLowerCase() === user ? 'b' : null;
    if (!id || !me || !Number.isFinite(t) || !/^(1-0|0-1|1\/2-1\/2)$/.test(result)) return null;
    const moves = pgn.replace(/\{[^}]*\}/g, ' ').replace(/^\[.*\]$/gm, '');
    const plies = (moves.match(/(?:^|\s)(?:[KQRBN][a-h1-8x]*[a-h][1-8]|[a-h](?:x[a-h])?[1-8]|O-O(?:-O)?)/g) || []).length;
    if (plies < 10) return null;
    const tc = tag(pgn, 'TimeControl').match(/^(\d+)(?:\+(\d+))?$/);
    const eco = tag(pgn, 'ECOUrl').split('/openings/')[1];
    return {
      id, t, me, pgn, plies, source: lichess ? 'Lichess' : 'Chess.com',
      opp: me === 'w' ? black : white, oe: +tag(pgn, me === 'w' ? 'BlackElo' : 'WhiteElo') || null,
      res: result === '1/2-1/2' ? 'draw' : (result === '1-0') === (me === 'w') ? 'win' : 'loss',
      op: tag(pgn, 'Opening') || (eco ? decodeURIComponent(eco).replace(/-\d.*$/, '').replace(/-/g, ' ') : ''),
      tc: tc ? [+tc[1], +(tc[2] || 0)] : null, url: lichess ? 'https://lichess.org/' + lichess : link
    };
  }
  const split = text => text.split(/\n(?=\[Event )/).map(s => s.trim()).filter(Boolean);

  // todo: las últimas `max` de cada cuenta, aunque ya haya otras más nuevas. Sirve para una cuenta recién puesta y para traer más.
  async function run({ since, todo, max = todo ? 200 : 60, meses = 3 }) {
    const { accounts } = await (await json('/api/info')).json();
    if (!accounts) return { added: 0, skipped: true }; // desde el celular no se piden: lo hace la compu
    if (!accounts.lichess && !accounts.lichess_old && !accounts.chesscom) return { added: 0, sinCuentas: true };
    const saved = await (await json('/api/db/inbox')).json();
    const known = new Set(Object.keys(saved).map(p => p.slice(6)));
    const last = src => todo ? 0 : Math.max(since ?? START, ...Object.values(saved).map(r => r.d).filter(g => g?.source === src).map(g => g.t - 6 * 3600000));
    const found = [], failed = [];
    const users = [...new Set([accounts.lichess, accounts.lichess_old].filter(Boolean))];
    for (const user of users) {
      try {
        const url = 'https://lichess.org/api/games/user/' + encodeURIComponent(user) + '?since=' + last('Lichess') + '&max=' + max + '&opening=true&clocks=true';
        const text = await (await remote(url, 'application/x-chess-pgn')).text();
        found.push(...split(text).map(p => parse(p, user.toLowerCase())));
      } catch { failed.push('Lichess') }
    }
    if (accounts.chesscom) try {
      const user = accounts.chesscom.toLowerCase(), from = new Date(last('Chess.com')).toISOString().slice(0, 7);
      const months = (await (await remote('https://api.chess.com/pub/player/' + encodeURIComponent(user) + '/games/archives')).json()).archives || [];
      for (const url of months.filter(u => u.slice(-7).replace('/', '-') >= from).slice(-meses)) {
        const { games = [] } = await (await remote(url)).json();
        found.push(...games.filter(g => g.rules === 'chess' && g.pgn).map(g => parse(g.pgn.replace(/\r/g, ''), user)));
      }
    } catch { failed.push('Chess.com') }
    let added = 0;
    for (const g of found) {
      if (!g || known.has(g.id) || g.t < (since ?? START)) continue;
      known.add(g.id);
      const r = await fetch('/api/db/inbox?p=' + encodeURIComponent('games/' + g.id), {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ d: g, t: Date.now() })
      });
      if (r.ok) added++;
    }
    if (!failed.length) try { localStorage.setItem(KEY, Date.now()) } catch { }
    return { added, failed: [...new Set(failed)] };
  }
  // force: lo pediste vos. Sin force, como mucho una vez cada 15 minutos.
  function sync({ force = false, ...cual } = {}) {
    if (running) return running;
    if (!force && Date.now() - (+localStorage.getItem(KEY) || 0) < EVERY) return Promise.resolve({ added: 0, skipped: true });
    running = run(cual).finally(() => { running = null });
    return running;
  }
  return { sync, parse };
})();

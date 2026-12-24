// Los enlaces de Compartir: lo que entra es lo que sale, y un enlace cortado o cambiado no se abre.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
require('../../app/local/enlace.js');
const { armar, leer } = globalThis.journeyEnlace, { Chess } = require('../../app/shared/chess.js');
const uci = m => m.from + m.to + (m.promotion || '');
let n = 0;
function idaYVuelta(p) {
  const c = armar(p), r = leer(c);
  assert.match(c, /^[\w-]{24,80}$/);
  assert.deepEqual(r, { ...p, fen: p.fen.split(' ').slice(0, 4).join(' ') + ' 0 1' });
  n++;
  return c;
}
const pos = JSON.parse(fs.readFileSync(path.join(__dirname, '../../app/inicio/posiciones.json'), 'utf8')).rapidas.flat();
pos.forEach((p, i) => {
  const L = new Chess(p[0]).moves({ verbose: true }).map(uci);
  idaYVuelta({ fen: p[0], buenas: p[1], jugada: L[i % L.length], ultima: i % 3 ? p[5] : '', grave: !!(i % 2), idioma: i % 5 ? 'es' : 'en' });
});
// Con captura al paso, coronaciones y las 32 piezas.
idaYVuelta({ fen: 'rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3', buenas: ['e5f6', 'd2d4'], jugada: 'a2a3', ultima: 'f7f5', grave: false, idioma: 'es' });
idaYVuelta({ fen: 'rnbqkbnr/pppp1ppp/8/8/3Pp3/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 3', buenas: ['e4d3'], jugada: 'a7a6', ultima: 'd2d4', grave: true, idioma: 'en' });
const c = idaYVuelta({ fen: '7k/P7/8/8/8/8/8/K7 w - - 0 1', buenas: ['a7a8q', 'a7a8r'], jugada: 'a7a8n', ultima: '', grave: true, idioma: 'es' });
for (const malo of ['', undefined, c.slice(0, -1), c + 'A', '../../etc/passwd', '<script>', 'A'.repeat(50), '-'.repeat(80), 'index.html']) assert.equal(leer(malo), null, String(malo));
for (let i = 0; i < c.length - 1; i++) { const x = leer(c.slice(0, i) + (c[i] === 'B' ? 'C' : 'B') + c.slice(i + 1)); assert.ok(x === null, 'cambiado en ' + i); }
console.log('OK: ' + n + ' enlaces');

// Cómo se junta el progreso de dos dispositivos (app/local/nube.js).
const assert = require('node:assert/strict');
global.window = {};
const { fusionar: f } = require('../../app/local/nube.js');
const T = 1.78e12;
// Lo que cada uno agregó queda, en orden y sin repetir.
assert.deepEqual(f({ log: [['a', 1, T]] }, { log: [['a', 1, T], ['c', 1, T + 2]] }, { log: [['a', 1, T], ['b', 0, T + 1]] }), { log: [['a', 1, T], ['b', 0, T + 1], ['c', 1, T + 2]] });
// La primera vez no hay base y se unen igual.
assert.deepEqual(f(undefined, { srs: { x: { due: 1 } }, completed: [20000] }, { srs: { y: { due: 2 } }, completed: [19999] }), { srs: { y: { due: 2 }, x: { due: 1 } }, completed: [19999, 20000] });
// Con base, lo borrado queda borrado; lo borrado allá y cambiado acá queda.
assert.deepEqual(f({ a: 1, b: 2, c: 3 }, { b: 2, c: 4 }, { a: 1, d: 5 }), { d: 5, c: 4 });
assert.deepEqual(f({ games: [{ t: T }, { t: T + 1 }] }, { games: [{ t: T }] }, { games: [{ t: T }, { t: T + 1 }, { t: T + 2 }] }), { games: [{ t: T }, { t: T + 2 }] });
// Una ficha de repaso no se mezcla: gana la que se tocó última.
assert.deepEqual(f(undefined, { due: 5, iv: 1, last: 1 }, { due: 9, iv: 3, last: 2 }), { due: 9, iv: 3, last: 2 });
// La misma sesión, más avanzada en una de las dos.
assert.deepEqual(f(undefined, [{ start: 1, n: 5 }], [{ start: 1, n: 3 }, { start: 0, n: 1 }]), [{ start: 0, n: 1 }, { start: 1, n: 5 }]);
assert.deepEqual(f(undefined, { fork: [3, 1], best: 4, desde: '2026-12-23' }, { fork: [2, 2], best: 7, desde: '2026-12-20' }), { fork: [3, 2], best: 7, desde: '2026-12-20' });
assert.deepEqual(f(undefined, { lichess: 'uno' }, { chesscom: 'dos' }), { lichess: 'uno', chesscom: 'dos' });
console.log('OK: juntar el progreso de dos dispositivos');

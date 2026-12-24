// Un puzzle adentro de un enlace: /puzzle/<código>. No se guarda en ningún servidor.
// El código lleva la posición, la última jugada, la que se jugó y las que sirven. Nada más: ni usuarios, ni fecha, ni la partida.
// Lo usan la app y dev/sitio/trabajador.js, que arma la vista previa.
globalThis.journeyEnlace = (() => {
  const PIEZAS = 'PNBRQKpnbrqk', ENROQUES = 'KQkq', PROMO = ' nbrq', MAX = 6;
  const cas = s => 'abcdefgh'.indexOf(s[0]) + (s[1] - 1) * 8, nom = n => 'abcdefgh'[n & 7] + ((n >> 3) + 1);
  const suma = B => B.reduce((a, b) => (a * 31 + b) % 65521, 7);
  // Una jugada en 15 bits: desde, hasta y a qué se corona.
  const jug = u => cas(u) | (cas(u.slice(2)) << 6) | (Math.max(0, PROMO.indexOf(u[4] || ' ')) << 12);
  const uci = n => nom(n & 63) + nom((n >> 6) & 63) + (PROMO[(n >> 12) & 7] || '').trim();

  // p: {fen, buenas: [uci], jugada: uci, ultima: uci o '', grave, idioma}
  function armar(p) {
    const [filas, turno, enr, paso] = p.fen.split(' '), ocupa = new Uint8Array(8), piezas = [], B = [];
    filas.split('/').forEach((f, y) => {
      let x = 0;
      for (const c of f) {
        if (+c) { x += +c; continue; }
        ocupa[y] |= 1 << x++;
        piezas.push(PIEZAS.indexOf(c));
      }
    });
    if (piezas.length % 2) piezas.push(0);
    const buenas = p.buenas.slice(0, MAX), dos = n => B.push(n & 255, n >> 8);
    B.push((turno === 'b') | (p.idioma === 'en') << 1 | !!p.grave << 2 | !!p.ultima << 3 | buenas.length << 4);
    B.push([...ENROQUES].reduce((n, c, i) => n | enr.includes(c) << i, 0) | (paso === '-' ? 0 : 'abcdefgh'.indexOf(paso[0]) + 1) << 4);
    B.push(...ocupa);
    for (let i = 0; i < piezas.length; i += 2) B.push(piezas[i] | piezas[i + 1] << 4);
    dos(jug(p.jugada));
    if (p.ultima) dos(jug(p.ultima));
    buenas.forEach(u => dos(jug(u)));
    dos(suma(B));
    return btoa(String.fromCharCode(...B)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  // Devuelve lo mismo que recibe armar(), o null si el enlace está cortado o no es una posición.
  function leer(codigo) {
    if (!/^[\w-]{24,80}$/.test(codigo || '')) return null;
    let B;
    try { B = Uint8Array.from(atob(codigo.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); } catch { return null; }
    let i = 0;
    const dos = () => (i += 2, B[i - 2] | B[i - 1] << 8);
    const [a, b] = B, n = (a >> 4) & 7;
    i = 2;
    const ocupa = B.slice(i, (i += 8)), total = [...ocupa].reduce((s, f) => s + f.toString(2).replace(/0/g, '').length, 0);
    if (total > 32 || !n || n > MAX || B.length !== 10 + Math.ceil(total / 2) + 2 * (n + 2 + (a >> 3 & 1))) return null;
    let k = 0, mal = false;
    const filas = [...ocupa].map(f => {
      let t = '', hueco = 0;
      for (let x = 0; x < 8; x++) {
        if (!(f >> x & 1)) { hueco++; continue; }
        const p = PIEZAS[B[10 + (k >> 1)] >> (k & 1) * 4 & 15];
        k++;
        if (!p) mal = true;
        t += (hueco || '') + p;
        hueco = 0;
      }
      return t + (hueco || '');
    });
    i += Math.ceil(total / 2);
    const jugada = uci(dos()), ultima = a >> 3 & 1 ? uci(dos()) : '', buenas = Array.from({ length: n }, () => uci(dos()));
    const F = filas.join('/'), paso = b >> 4 & 15;
    if (dos() !== suma(B.slice(0, -2)) || mal || paso > 8 || F.split('K').length !== 2 || F.split('k').length !== 2) return null;
    const turno = a & 1 ? 'b' : 'w';
    const fen = [F, turno, [...ENROQUES].filter((_, j) => b >> j & 1).join('') || '-', paso ? 'abcdefgh'[paso - 1] + (turno === 'w' ? 6 : 3) : '-', 0, 1].join(' ');
    return { fen, buenas, jugada, ultima, grave: !!(a >> 2 & 1), idioma: a >> 1 & 1 ? 'en' : 'es' };
  }
  return { armar, leer };
})();

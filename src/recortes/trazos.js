// LABO — constructores de contornos para el generador: rectas, arcos y curvas suaves por puntos que se convierten en la forma
// `{ contornos }` de cut(), y trazados SVG del logotipo aplanados. Sin dependencias.

const rad = (g) => (g * Math.PI) / 180;
const ESQUINA = rad(35); // un giro mayor que esto es una esquina viva

// cmds: ['M', x, y] | ['L', x, y] | ['A', cx, cy, r, g0, g1] (grados, de g0 a g1; en SVG, sumar = horario).
// Devuelve un contorno de puntos [x, y, esquina].
export function contornoDe(cmds) {
  const pts = [];
  const fijas = new Set();
  const poner = (x, y, fija) => {
    const u = pts.at(-1);
    if (!u || Math.hypot(u[0] - x, u[1] - y) > 0.01) pts.push([x, y]);
    if (fija) fijas.add(pts.length - 1);
  };
  for (const c of cmds) {
    if (c[0] === 'M' || c[0] === 'L') {
      poner(c[1], c[2]);
      continue;
    }
    const [, cx, cy, r, g0, g1] = c;
    const n = Math.max(3, Math.ceil((Math.abs(g1 - g0) * Math.PI * r) / 360));
    // Un arco pequeño (radio de 5 a 7) lleva esquina en sus extremos: la tijera no debe deformar sus puntas.
    const corto = r >= 5 && r < 7 && Math.abs(g1 - g0) < 300;
    for (let i = 0; i <= n; i++) {
      const g = rad(g0 + ((g1 - g0) * i) / n);
      poner(cx + r * Math.cos(g), cy + r * Math.sin(g), corto && (i === 0 || i === n));
    }
  }
  if (Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 0.01) pts.pop();
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n];
    const b = pts[(i + 1) % n];
    let d = Math.abs(Math.atan2(b[1] - p[1], b[0] - p[0]) - Math.atan2(p[1] - a[1], p[0] - a[0]));
    if (d > Math.PI) d = 2 * Math.PI - d;
    return [p[0], p[1], d > ESQUINA || fijas.has(i)];
  });
}

// Curva suave cerrada que pasa por los puntos [x, y] (Catmull-Rom). `vivos`: índices de los puntos
// que son esquina viva; el resto sale con borde suave. Devuelve un contorno de puntos [x, y, esquina].
export function curvaDe(puntos, vivos = []) {
  const pasos = 8;
  const n = puntos.length;
  const salida = [];
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((d) => puntos[(i + d + n) % n]);
    salida.push([p1[0], p1[1], vivos.includes(i)]);
    for (let k = 1; k < pasos; k++) {
      const t = k / pasos;
      const f = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3);
      salida.push([f(0), f(1), false]);
    }
  }
  return salida;
}

// Polilínea cerrada de puntos [x, y].
export const poligonoDe = (puntos) => puntos.map(([x, y], i) => [i ? 'L' : 'M', x, y]);

// Sector de anillo de g0 a g1 (horario), radios ri..re, con los extremos rectos.
export const sectorDe = (cx, cy, ri, re, g0, g1) => [['A', cx, cy, re, g0, g1], ['A', cx, cy, ri, g1, g0]];

// Gira un contorno de puntos [x, y, esquina] y lo centra en una caja de `lado`.
export function girado(puntos, grados, lado = 64) {
  const u = rad(grados);
  const r = puntos.map(([x, y, v]) => [x * Math.cos(u) - y * Math.sin(u), x * Math.sin(u) + y * Math.cos(u), v]);
  const xs = r.map((p) => p[0]);
  const ys = r.map((p) => p[1]);
  const dx = lado / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
  const dy = lado / 2 - (Math.min(...ys) + Math.max(...ys)) / 2;
  return r.map(([x, y, v]) => [x + dx, y + dy, v]);
}

// Trazado SVG con M, L, C y Z (como el del logotipo) aplanado a contornos de puntos { x, y },
// escalado por `escala` y movido a (dx, dy).
export function contornosDeSvg(d, { escala = 1, dx = 0, dy = 0 } = {}) {
  const contornos = [];
  let actual = null;
  let u = null;
  const poner = (x, y) => { u = [x, y]; actual.push({ x: x * escala + dx, y: y * escala + dy }); };
  for (const [, orden, cuerpo] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = cuerpo.trim() ? cuerpo.trim().split(/[\s,]+/).map(Number) : [];
    if (orden === 'M') { actual = []; contornos.push(actual); poner(n[0], n[1]); }
    else if (orden === 'L') poner(n[0], n[1]);
    else if (orden === 'C') {
      const [x0, y0] = u;
      for (let i = 1; i <= 8; i++) {
        const t = i / 8;
        const v = 1 - t;
        const f = (a, b, c, e) => v * v * v * a + 3 * v * v * t * b + 3 * v * t * t * c + t * t * t * e;
        poner(f(x0, n[0], n[2], n[4]), f(y0, n[1], n[3], n[5]));
      }
    }
  }
  return contornos;
}

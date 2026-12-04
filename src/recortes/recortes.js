// LABO — generador de recortes (sección 15 del documento de decisiones).
// Única fuente de las piezas gráficas. Sin dependencias: igual en Node y en el navegador.
//
//   cut(forma, ancho, alto, { id, giro, detalle }) → recorte (contornos con borde a tijera + medidas)
//   ficha({ recorte, color, estado, ... }) → SVG de una ficha con canto
//   pegatina({ recorte, color, x, y })     → fragmento SVG plano, sin canto
//   cordon(d, color)                       → fragmento SVG de un cordón
//
// Es determinista: la semilla sale de `id|talla|nº de contorno`. No hay semilla global.
// Lo guardado (un monstruo) guarda ids y parámetros más VERSION, nunca el SVG.

export const VERSION = 'v1';

// [relleno, canto]. Mismos valores que src/estilos/tokens.css (un test lo comprueba).
export const PALETA = {
  kraft: ['#EFE6D4', '#CDBFA3'],
  papel: ['#FFFBF2', '#D9CDB6'],
  carbon: ['#2A2320', '#6B5A4E'],
  calendula: ['#F5B82E', '#C48A12'],
  cobalto: ['#2F5BD3', '#1E3E9C'],
  tomate: ['#E8553D', '#B03A25'],
  hoja: ['#3E9A5C', '#276F40'],
  chicle: ['#F39BB8', '#CF6F8F'],
  ciruela: ['#8E5BC9', '#6A3FA0'],
  mandarina: ['#F2833A', '#C2601F'],
  cielo: ['#6EC1EA', '#3F95C2'],
};

const CANTO_GRANDE = 8; // lado mayor de la cara ≥ 56 px
const CANTO_PEQUENO = 4;
const CORDON = 10;
const REBORDE_ENCAJADA = 2;
const AYUDA = { aro: 6, separacion: 4 };
const SELECCION = { trazo: 4, separacion: 6, guion: '10 8' };
const MEZCLA_INACTIVA = 0.55;
const MAX_CACHE = 500;

// ---------- azar determinista ----------

function fnv1a(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

// ---------- formas base: contornos de puntos {x, y, c}; c marca una esquina viva ----------

const P = (x, y, c = false) => ({ x, y, c });

function arco(cx, cy, r, a0, a1, n) {
  const puntos = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    puntos.push(P(cx + r * Math.cos(a), cy + r * Math.sin(a)));
  }
  return puntos;
}

const anillo = (cx, cy, r) => arco(cx, cy, r, 0, 2 * Math.PI, 180).slice(0, -1);

const FORMAS = {
  cuadrado: (w, h) => [[P(0, 0, true), P(w, 0, true), P(w, h, true), P(0, h, true)]],
  circulo: (w, h) => [anillo(w / 2, h / 2, Math.min(w, h) / 2)],
  triangulo: (w, h) => [[P(w / 2, 0, true), P(w, h, true), P(0, h, true)]],
  semicirculo: (w, h) => {
    const media = arco(w / 2, h, Math.min(w / 2, h), Math.PI, 2 * Math.PI, 90);
    media[0].c = true;
    media.at(-1).c = true;
    return [media];
  },
  // C: arco grueso (de medio radio) abierto a la derecha. Cuatro esquinas vivas: los dos extremos de cada arco.
  letraC: (w, h) => {
    const r = Math.min(w, h) / 2;
    const abertura = Math.PI * (50 / 180);
    const exterior = arco(w / 2, h / 2, r, abertura, 2 * Math.PI - abertura, 60);
    const interior = arco(w / 2, h / 2, r / 2, 2 * Math.PI - abertura, abertura, 60);
    for (const tramo of [exterior, interior]) {
      tramo[0].c = true;
      tramo.at(-1).c = true;
    }
    return [[...exterior, ...interior]];
  },
  // A con muesca en la base (dos patas) y hueco triangular: la usa el icono de Letras.
  letraA: (w, h) => [
    [P(w / 2, 0, true), P(w, h, true), P(w * 0.64, h, true), P(w * 0.5, h * 0.74, true), P(w * 0.36, h, true), P(0, h, true)],
    [P(w * 0.5, h * 0.3, true), P(w * 0.62, h * 0.58, true), P(w * 0.38, h * 0.58, true)],
  ],
};

// Polígono libre: { poligono: [[x, y], ...] } (todas las esquinas vivas) o contornos con curvas:
// { contornos: [[[x, y, esquina], ...], ...] } (ver trazos.js). Las coordenadas son las del tamaño final.
function construirBase(forma, ancho, alto) {
  if (typeof forma === 'string') {
    if (!Object.hasOwn(FORMAS, forma)) throw new Error(`Forma desconocida: ${forma}`);
    return FORMAS[forma](ancho, alto);
  }
  if (Array.isArray(forma?.poligono) && forma.poligono.length >= 3) {
    return [forma.poligono.map(([x, y]) => P(x, y, true))];
  }
  if (Array.isArray(forma?.contornos) && forma.contornos.every((c) => c.length >= 3)) {
    return forma.contornos.map((c) => c.map(([x, y, esquina]) => P(x, y, !!esquina)));
  }
  throw new Error('La forma debe ser un nombre, { poligono } o { contornos }');
}

// ---------- recorrido por longitud de arco ----------

function recorrido(puntos) {
  const n = puntos.length;
  const acum = [0];
  for (let i = 0; i < n; i++) {
    const a = puntos[i];
    const b = puntos[(i + 1) % n];
    acum.push(acum[i] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const largo = acum[n];
  const en = (s) => {
    s = ((s % largo) + largo) % largo;
    let lo = 0;
    let hi = n;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (acum[m] <= s) lo = m; else hi = m;
    }
    const a = puntos[lo];
    const b = puntos[(lo + 1) % n];
    const t = (s - acum[lo]) / (acum[lo + 1] - acum[lo] || 1);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  };
  return { largo, acum, en };
}

// ---------- borde a tijera ----------
// Pocos cortes largos que se meten hacia dentro (nunca se sale de la caja).
// Lados rectos: un corte cada ~75 px (mínimo 2 por lado). Curvas: un punto cada ~48 px (mínimo 6
// en una curva cerrada) unidos con curvas suaves. Todas las esquinas quedan vivas.
// `k` = medida de referencia de la talla / lado mayor; `A` = desplazamiento máximo.

function tijera(base, k, A, azar, esHueco) {
  const n = base.length;
  const ruta = recorrido(base);
  const esquinas = [];
  base.forEach((p, i) => { if (p.c) esquinas.push(i); });

  const tangente = (s) => {
    const a = ruta.en(s - 0.5);
    const b = ruta.en(s + 0.5);
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
  };
  let area = 0;
  for (let i = 0; i < n; i++) {
    const a = base[i];
    const b = base[(i + 1) % n];
    area += a.x * b.y - b.x * a.y;
  }
  const signo = area > 0 ? 1 : -1;
  const haciaDentro = (t) => ({ x: -t.y * signo, y: t.x * signo });

  // Vértices del contorno recortado; `curva` = el tramo que sale de este vértice es curvo.
  const vertices = [];
  const poner = (s, esquina, curva) => {
    const p = ruta.en(s);
    vertices.push({ x: p.x, y: p.y, s, esquina, curva });
  };

  const tramos = [];
  if (!esquinas.length) {
    tramos.push({ i0: 0, i1: n, curva: true, cerrado: true });
  } else {
    esquinas.forEach((i0, j) => {
      const i1 = esquinas[(j + 1) % esquinas.length] + (j + 1 === esquinas.length ? n : 0);
      tramos.push({ i0, i1, curva: i1 - i0 > 1, cerrado: false });
    });
  }
  for (const { i0, i1, curva, cerrado } of tramos) {
    const s0 = ruta.acum[i0];
    const s1 = cerrado ? ruta.largo : (i1 >= n ? ruta.largo + ruta.acum[i1 - n] : ruta.acum[i1]);
    const largo = s1 - s0;
    const partes = curva
      ? Math.max(cerrado ? 6 : 2, Math.round((largo * k) / 48))
      : Math.max(2, Math.round((largo * k) / 75));
    poner(s0, !cerrado, curva);
    for (let q = 1; q < partes; q++) poner(s0 + (largo * (q + (azar() - 0.5) * 0.3)) / partes, false, curva);
  }

  // Cada punto se mete hacia dentro entre 0 y A (curvas: 0,45·A). En huecos, ±A/2.
  for (const v of vertices) {
    if (v.esquina) {
      v.entra = tangente(v.s - 2);
      v.sale = tangente(v.s + 2);
      const n1 = haciaDentro(v.entra);
      const n2 = haciaDentro(v.sale);
      const r1 = azar() * A;
      const r2 = azar() * A;
      const a = esHueco ? r1 - A / 2 : r1;
      const b = esHueco ? r2 - A / 2 : r2;
      v.x += n1.x * a + n2.x * b;
      v.y += n1.y * a + n2.y * b;
    } else {
      const t = tangente(v.s);
      v.entra = t;
      v.sale = t;
      const nn = haciaDentro(t);
      const d = esHueco ? (azar() - 0.5) * A : azar() * A * (v.curva ? 0.45 : 1);
      v.x += nn.x * d;
      v.y += nn.y * d;
    }
  }

  // Rectas tal cual; curvas aplanadas como Hermite con la tangente de la forma base.
  const salida = [];
  vertices.forEach((a, i) => {
    const b = vertices[(i + 1) % vertices.length];
    salida.push({ x: a.x, y: a.y });
    if (!a.curva) return;
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    const c1 = { x: a.x + (a.sale.x * l) / 3, y: a.y + (a.sale.y * l) / 3 };
    const c2 = { x: b.x - (b.entra.x * l) / 3, y: b.y - (b.entra.y * l) / 3 };
    const m = Math.max(4, Math.ceil(l / 3));
    for (let j = 1; j < m; j++) {
      const u = j / m;
      const v = 1 - u;
      salida.push({
        x: v * v * v * a.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * b.x,
        y: v * v * v * a.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * b.y,
      });
    }
  });
  return salida;
}

// ---------- cut ----------

const cache = new Map();

export function cantoDe(ancho, alto) {
  return Math.max(ancho, alto) >= 56 ? CANTO_GRANDE : CANTO_PEQUENO;
}

function tallaDe(lado) {
  if (lado <= 48) return { talla: 'S', ref: 40 };
  if (lado <= 128) return { talla: 'M', ref: 96 };
  return { talla: 'L', ref: 240 };
}

// `detalle` (por defecto 1) corta la pieza como si midiera `detalle` veces más y la devuelve a su
// tamaño: la tijera queda proporcionalmente más fina. Los iconos usan 2 (sección 15.8: A ≈ 1,8 px).
// Devuelve { contornos, ancho, alto, canto }. El resultado está en caché: no se modifica.
export function cut(forma, ancho, alto, { id, giro = 0, detalle = 1 } = {}) {
  if (!(ancho > 0 && alto > 0)) throw new Error('ancho y alto deben ser mayores que 0');
  const idFinal = id ?? (typeof forma === 'string' ? forma : 'poligono');
  const clave = `${JSON.stringify(forma)}|${ancho}|${alto}|${idFinal}|${giro}|${detalle}`;
  if (cache.has(clave)) return cache.get(clave);

  const lado = Math.max(ancho, alto) * detalle;
  const { talla, ref } = tallaDe(lado);
  const A = limitar(0.055 * lado, 1, 3.5);
  const cos = Math.cos((giro * Math.PI) / 180);
  const sen = Math.sin((giro * Math.PI) / 180);

  const contornos = construirBase(forma, ancho, alto).map((base, nContorno) => {
    const azar = mulberry32(fnv1a(`${idFinal}|${talla}|${nContorno}`));
    const grande = base.map((p) => ({ x: p.x * detalle, y: p.y * detalle, c: p.c }));
    return tijera(grande, ref / lado, A, azar, nContorno > 0).map((p) => {
      const x = p.x / detalle - ancho / 2;
      const y = p.y / detalle - alto / 2;
      return { x: ancho / 2 + x * cos - y * sen, y: alto / 2 + x * sen + y * cos };
    });
  });

  const recorte = { contornos, ancho, alto, canto: cantoDe(ancho, alto) };
  if (cache.size >= MAX_CACHE) cache.clear();
  cache.set(clave, recorte);
  return recorte;
}

// El mismo recorte dado la vuelta de izquierda a derecha dentro de una caja de `ancho`: no es otro corte,
// así que la tijera es exactamente la misma. No se modifica el original.
export const espejado = (recorte, ancho = recorte.ancho) => ({
  ...recorte,
  contornos: recorte.contornos.map((c) => c.map((p) => ({ x: ancho - p.x, y: p.y }))),
});

// ---------- salida SVG ----------

const r1 = (v) => Math.round(v * 10) / 10;

const trazado = (contornos, dy = 0) =>
  contornos.map((c) => `M${c.map((p) => `${r1(p.x)} ${r1(p.y + dy)}`).join('L')}Z`).join('');

// Barrido vertical exacto de la silueta entre dos desplazamientos: el canto.
function barrido(contornos, d0, d1) {
  let s = '';
  for (const c of contornos) {
    for (let i = 0; i < c.length; i++) {
      const a = c[i];
      const b = c[(i + 1) % c.length];
      if (Math.abs(b.x - a.x) < 0.02) continue;
      const q = [[a.x, a.y + d0], [b.x, b.y + d0], [b.x, b.y + d1], [a.x, a.y + d1]];
      if (b.x < a.x) q.reverse();
      s += `M${q.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z`;
    }
  }
  return s;
}

function mezclar(a, b, t) {
  return `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;
}

function colorDe(nombre) {
  if (!Object.hasOwn(PALETA, nombre)) throw new Error(`Color desconocido: ${nombre}`);
  return PALETA[nombre];
}

// Cuánto baja la cara, como fracción del canto.
const BAJADA = { reposo: 0, pulsada: 0.5, arrastrada: 0.5, encajada: 1, inactiva: 1, hueco: 1 };
export const ESTADOS = Object.keys(BAJADA);

// Una ficha en un estado. `pegatinas` son fragmentos SVG (ver pegatina) que se hunden con la cara.
// `tactil` (solo en reposo) añade las dos capas de canto y las clases que usa estilos/fichas.css
// para hundirla al pulsar sin recalcular ningún trazado.
export function ficha({ recorte, color, estado = 'reposo', fondo = 'kraft', pegatinas = '', ayuda = false, seleccion = false, tactil = false }) {
  if (!Object.hasOwn(BAJADA, estado)) throw new Error(`Estado desconocido: ${estado}`);
  if (tactil && estado !== 'reposo') throw new Error('tactil solo existe en reposo');
  const { contornos, ancho, alto, canto } = recorte;
  const [relleno, bordeCanto] = colorDe(color);
  const [fondoRelleno, fondoCanto] = colorDe(fondo);
  const d = BAJADA[estado] * canto;
  const cara = estado === 'inactiva' ? mezclar(relleno, fondoRelleno, MEZCLA_INACTIVA) : relleno;
  let g = '';

  // Contorno exterior (cara + copia inferior, sin los tramos del canto) para los aros.
  const silueta = trazado(contornos, d) + (d < canto ? trazado(contornos, canto) : '');
  const aro = ({ trazo, separacion }, tinta, guion = '') => {
    g += `<path d="${silueta}" fill="none" stroke="${tinta}" stroke-width="${2 * (trazo + separacion)}"${guion ? ` stroke-dasharray="${guion}"` : ''} stroke-linejoin="round"/>`
      + `<path d="${silueta}" fill="${fondoRelleno}" stroke="${fondoRelleno}" stroke-width="${2 * separacion}" stroke-linejoin="round"/>`;
  };
  if (ayuda) aro({ trazo: AYUDA.aro, separacion: AYUDA.separacion }, PALETA.calendula[0]);
  if (seleccion) aro(SELECCION, PALETA.calendula[0], SELECCION.guion);

  // El hueco: la misma silueta en el canto del fondo, REBORDE_ENCAJADA px más grande por todo el contorno.
  if (estado === 'encajada' || estado === 'hueco') {
    g += `<path d="${trazado(contornos, canto)}" fill="${fondoCanto}" fill-rule="evenodd" stroke="${fondoCanto}" stroke-width="${2 * REBORDE_ENCAJADA}" stroke-linejoin="round"/>`;
  }

  if (estado !== 'hueco') {
    const cantoDesde = (desde) => `<g fill="${bordeCanto}"><path d="${trazado(contornos, canto)}" fill-rule="evenodd"/><path d="${barrido(contornos, desde, canto)}"/></g>`;
    if (tactil) {
      g += `<g class="ficha-canto-entero">${cantoDesde(0)}</g><g class="ficha-canto-medio">${cantoDesde(canto / 2)}</g>`;
    } else if (d < canto) {
      g += cantoDesde(d);
    }
    g += `<g${tactil ? ' class="ficha-cara"' : ''}${d ? ` transform="translate(0 ${d})"` : ''}><path d="${trazado(contornos)}" fill="${cara}" fill-rule="evenodd"/>${pegatinas.includes('var(--cara)') ? `<g style="--cara:${cara}">${pegatinas}</g>` : pegatinas}</g>`;
  }

  const alturaCaja = alto + canto;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="ficha" width="${ancho}" height="${alturaCaja}" viewBox="0 0 ${ancho} ${alturaCaja}"${tactil ? ` style="--d:${canto / 2}px"` : ''} aria-hidden="true" focusable="false">${g}</svg>`;
}

// Recorte plano (sin canto) en la posición (x, y) de la cara donde se pega.
// El color 'cara' es el de la cara de la ficha donde va pegada (también hundida): los huecos de los iconos.
export function pegatina({ recorte, color, x = 0, y = 0 }) {
  const relleno = color === 'cara' ? 'style="fill:var(--cara)"' : `fill="${colorDe(color)[0]}"`;
  return `<path transform="translate(${r1(x)} ${r1(y)})" d="${trazado(recorte.contornos)}" ${relleno} fill-rule="evenodd"/>`;
}

// Cordón: trazo de 10 px con puntas redondas, sin tijera ni canto.
export function cordon(d, color) {
  return `<path d="${d}" fill="none" stroke="${colorDe(color)[0]}" stroke-width="${CORDON}" stroke-linecap="round"/>`;
}

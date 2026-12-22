import { C, DIBUJOS, E, O, P, R, T, fondo, ojo } from './estilo.js';
const estrella = (x, y, r, f) => P(Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2; const l = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + l * Math.cos(a)).toFixed(1)},${(y + l * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z', f, `stroke="${f}" stroke-width="2" stroke-linejoin="round"`);

function sol() {
  const rayos = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180; const c = Math.cos(a), s = Math.sin(a); const p = (r, d = 0) => `${(100 + r * Math.cos(a + d)).toFixed(1)},${(76 + r * Math.sin(a + d)).toFixed(1)}`;
    return P(`M${p(44, -0.2)} L${p(i % 2 ? 62 : 70)} L${p(44, 0.2)}Z`, i % 2 ? C.calendula : C.mandarina, `stroke="${i % 2 ? C.calendula : C.mandarina}" stroke-width="5" stroke-linejoin="round"`);
  }).join('');
  return fondo() + rayos + O(100, 76, 44, C.calendula) + P('M120,40 C140,54 146,84 132,106 C124,116 112,120 100,120 C126,104 132,68 120,40Z', C.calendulaS, 'opacity="0.5"') + O(84, 60, 9, '#FFE08A');
}

function luna() {
  return `<ellipse cx="100" cy="78" rx="70" ry="70" fill="#22397F"/>`
    + P('M96,18 C64,22 44,48 44,78 C44,112 70,138 104,138 C124,138 140,128 150,114 C140,118 130,120 120,120 C88,120 64,96 64,66 C64,46 76,28 96,18Z', C.calendula)
    + P('M64,66 C64,96 88,120 120,120 C130,120 140,118 150,114 C140,128 124,138 104,138 C96,138 88,136 82,134 C98,130 70,100 64,66Z', C.calendulaS, 'opacity="0.5"')
    + estrella(130, 46, 10, '#FFF3C4') + estrella(150, 82, 6, '#FFF3C4') + estrella(112, 30, 5, '#FFF3C4') + O(140, 108, 2.5, '#FFF3C4') + O(84, 30, 2.5, '#FFF3C4');
}

function casa() {
  return fondo() + E(100, 140, 84, 9, C.suelo)
    + R(124, 18, 18, 36, C.marronS, 2) + O(133, 12, 7, C.papelS) + O(142, 4, 5, C.papelS)
    + R(46, 66, 108, 72, C.calendula) + R(128, 66, 26, 72, C.calendulaS)
    + P('M32,70 L100,18 L168,70 L156,76 L100,34 L44,76Z', C.marronS) + P('M44,70 L100,26 L156,70Z', C.marron)
    + R(66, 92, 30, 46, C.cobalto, 4) + O(90, 116, 3, C.calendula)
    + R(110, 88, 30, 28, C.papel, 3) + R(114, 92, 22, 20, C.cielo, 2) + R(124, 92, 2, 20, C.papel) + R(114, 101, 22, 2, C.papel)
    + O(100, 52, 8, C.cielo);
}

function pez() {
  const cuerpo = 'M40,76 C52,48 88,40 120,52 C134,58 142,66 146,76 C142,86 134,94 120,100 C88,112 52,104 40,76Z';
  return fondo() + O(162, 42, 6, '#fff') + O(172, 28, 4, '#fff') + O(160, 18, 3, '#fff')
    + P('M140,76 L176,48 C170,64 170,88 176,104Z', C.mandarinaS)
    + P('M84,50 C92,30 112,28 124,40 L110,54Z', C.mandarinaS) + P('M88,100 C96,116 108,118 116,106Z', C.mandarinaS)
    + P(cuerpo, C.mandarina) + `<clipPath id="pz"><path d="${cuerpo}"/></clipPath>`
    + `<g clip-path="url(#pz)">${R(74, 40, 12, 80, C.papel)}${R(104, 40, 10, 80, C.papel)}${P('M40,90 C60,110 120,110 150,84 L150,120 L40,120Z', C.mandarinaS, 'opacity="0.4"')}</g>`
    + ojo(58, 70, 6) + T('M44,84 C48,88 52,88 56,86', C.carbon, 3);
}

function flor() {
  const petalos = Array.from({ length: 8 }, (_, i) => E(100, 30, 11, 18, i % 2 ? C.chicle : '#F7B4CA', `transform="rotate(${i * 45} 100 54)"`)).join('');
  return fondo() + E(100, 140, 80, 9, C.suelo)
    + R(96, 70, 8, 70, C.hoja, 4)
    + P('M100,116 C112,96 136,92 148,98 C140,114 118,120 100,116Z', C.hoja) + P('M100,104 C88,88 66,84 54,90 C62,106 84,110 100,104Z', C.hojaS)
    + petalos + O(100, 54, 16, C.calendula) + O(96, 50, 5, '#FFE08A');
}

function pino() {
  return fondo() + E(100, 140, 70, 8, C.suelo) + R(90, 112, 20, 30, C.marron, 3)
    + P('M100,40 L156,118 L44,118Z', C.hoja, `stroke="${C.hoja}" stroke-width="8" stroke-linejoin="round"`)
    + P('M100,24 L144,86 L56,86Z', C.hoja, `stroke="${C.hoja}" stroke-width="8" stroke-linejoin="round"`)
    + P('M100,8 L132,56 L68,56Z', C.hoja, `stroke="${C.hoja}" stroke-width="8" stroke-linejoin="round"`)
    + P('M100,8 L132,56 L118,56Z M100,24 L144,86 L126,86Z M100,40 L156,118 L134,118Z', C.hojaS, 'opacity="0.6"');
}

function tren() {
  const rueda = (x, r = 14) => O(x, 118, r, C.carbon) + O(x, 118, r * 0.4, C.gris);
  return fondo() + R(8, 132, 184, 6, C.marron, 3) + R(8, 136, 184, 4, C.grisS, 2)
    + O(62, 26, 10, C.papel) + O(76, 16, 13, C.papel) + O(96, 10, 9, C.papel)
    + P('M54,60 L48,36 L72,36 L66,60Z', C.carbon)
    + R(36, 58, 86, 48, C.hoja, 10) + R(36, 92, 86, 14, C.hojaS, 4) + R(52, 52, 14, 10, C.calendula, 3)
    + R(112, 30, 58, 78, C.cobalto, 6) + R(106, 24, 70, 10, C.cobaltoS, 5) + R(124, 42, 34, 26, C.cielo, 4)
    + R(30, 100, 146, 10, C.carbon, 3) + P('M20,110 L36,96 L36,116Z', C.calendulaS)
    + E(30, 70, 6, 8, C.calendula)
    + rueda(56) + rueda(92) + rueda(144, 18);
}

function barco() {
  return fondo() + `<clipPath id="ba"><ellipse cx="100" cy="78" rx="70" ry="70"/></clipPath>`
    + R(96, 14, 7, 92, C.marronS, 3)
    + P('M106,18 C130,40 146,70 150,96 L106,96Z', C.papel) + P('M106,18 C120,40 128,70 130,96 L106,96Z', C.papelS, 'opacity="0.5"')
    + P('M92,30 L92,96 L54,96Z', C.calendula)
    + P('M94,10 L118,16 L94,22Z', C.cobalto)
    + P('M36,98 L164,98 L148,124 C146,128 142,130 138,130 L62,130 C58,130 54,128 52,124Z', C.marron)
    + R(36, 98, 128, 8, C.marronS, 3) + [70, 100, 130].map((x) => O(x, 114, 5, C.marronC)).join('')
    + `<g clip-path="url(#ba)">${P('M20,128 C40,120 60,136 80,128 C100,120 120,136 140,128 C160,120 180,136 200,128 L200,150 L0,150 L0,128Z', C.cielo)}</g>`;
}

function nube() {
  const bultos = [[66, 88, 26], [96, 66, 34], [132, 78, 28], [150, 96, 20], [48, 102, 18]];
  return fondo() + `<g transform="translate(100 84) scale(0.82) translate(-100 -84)">`
    + P('M40,104 L160,104 C170,104 172,118 160,120 L42,120 C30,118 30,104 40,104Z', C.papelS)
    + bultos.map(([x, y, r]) => O(x, y + 4, r, C.papelS)).join('') + bultos.map(([x, y, r]) => O(x, y, r, C.papel)).join('')
    + R(40, 96, 120, 18, C.papel, 9) + O(86, 58, 8, '#fff') + `</g>`;
}

export const LOTE5 = { SOL: sol, LUNA: luna, CASA: casa, PEZ: pez, GATO: DIBUJOS.GATO_GRIS, FLOR: flor, PINO: pino, TREN: tren, BARCO: barco, NUBE: nube };

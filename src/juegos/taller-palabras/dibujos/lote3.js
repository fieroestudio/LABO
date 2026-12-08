import { C, E, O, P, R, T, fondo, ojo, sombra } from './estilo.js';

function puerta() {
  return fondo() + R(50, 140, 100, 6, C.papelS2, 3)
    + R(56, 10, 88, 132, C.marronS, 6) + R(64, 18, 72, 122, C.marron, 4)
    + R(72, 26, 24, 44, C.marronC, 3) + R(104, 26, 24, 44, C.marronC, 3) + R(72, 80, 24, 50, C.marronC, 3) + R(104, 80, 24, 50, C.marronC, 3)
    + O(122, 80, 6, C.calendula) + O(120, 78, 2, '#fff');
}

function fuego() {
  return fondo() + `<g transform="rotate(14 100 128)">${R(40, 120, 120, 16, C.marron, 8)}${O(154, 128, 7, C.marronC)}</g><g transform="rotate(-14 100 128)">${R(40, 120, 120, 16, C.marronS, 8)}${O(46, 128, 7, C.marronC)}</g>`
    + P('M100,10 C116,34 140,46 142,82 C144,108 124,124 100,124 C76,124 56,108 58,82 C60,62 74,58 78,40 C88,52 90,62 92,68 C98,52 96,30 100,10Z', C.mandarina)
    + P('M102,44 C112,62 128,72 126,94 C124,112 112,122 100,122 C86,122 74,112 74,96 C74,84 82,80 86,70 C92,80 94,86 96,88 C102,76 100,58 102,44Z', C.calendula)
    + P('M100,80 C108,92 114,100 112,108 C110,116 104,120 100,120 C94,120 88,116 88,108 C88,100 96,92 100,80Z', '#FFF0B8');
}

function cohete() {
  return fondo() + `<g transform="translate(100 78) scale(0.9) rotate(30) translate(-100 -78)">`
    + P('M88,112 C84,126 92,140 100,150 C108,140 116,126 112,112Z', C.mandarina) + P('M94,112 C92,122 96,132 100,138 C104,132 108,122 106,112Z', C.calendula)
    + P('M78,84 L62,112 L82,110Z', C.cobalto) + P('M122,84 L138,112 L118,110Z', C.cobalto)
    + P('M100,6 C120,22 126,50 124,82 L122,114 L78,114 L76,82 C74,50 80,22 100,6Z', C.papel)
    + P('M112,16 C122,32 126,56 124,82 L122,114 L108,114 C112,80 114,40 112,16Z', C.papelS)
    + P('M100,6 C110,14 116,22 118,30 L82,30 C84,22 90,14 100,6Z', C.cobalto)
    + O(100, 60, 13, C.cobalto) + O(100, 60, 8, C.cielo) + O(97, 57, 3, '#fff') + R(92, 108, 16, 10, C.cobaltoS, 2)
    + `</g>`;
}

function tambor() {
  const zig = Array.from({ length: 7 }, (_, i) => `${56 + i * 15},${i % 2 ? 128 : 68}`).join(' L');
  const cuerpo = 'M44,62 L44,124 A56,14 0 0,0 156,124 L156,62Z';
  return fondo() + sombra(100, 140, 58, 6)
    + E(100, 126, 58, 15, C.calendulaS)
    + P(cuerpo, C.cobalto) + `<clipPath id="ta"><path d="${cuerpo}"/></clipPath><g clip-path="url(#ta)">${R(128, 50, 40, 100, C.cobaltoS)}</g>`
    + T(`M${zig}`, C.papel, 5)
    + P('M42,118 A58,15 0 0,0 158,118 L158,124 A58,15 0 0,1 42,124Z', C.calendula)
    + E(100, 62, 58, 16, C.calendula) + E(100, 60, 52, 12, C.papel)
    + T('M44,18 L94,52', C.marron, 7) + O(44, 18, 7, C.marronC) + T('M156,18 L106,52', C.marron, 7) + O(156, 18, 7, C.marronC);
}

function llave() {
  return fondo() + `<g transform="rotate(-30 100 76)">`
    + P('M28,62 A28,28 0 1,1 28,90 A28,28 0 1,1 28,62Z', 'none')
    + O(54, 76, 30, C.calendula) + O(54, 76, 12, '#DCEFF8') + P('M54,46 A30,30 0 0,1 84,76 L72,76 A18,18 0 0,0 54,58Z', C.calendulaS, 'opacity="0.5"')
    + R(80, 68, 92, 16, C.calendula, 4) + R(80, 78, 92, 6, C.calendulaS, 2)
    + R(132, 84, 12, 18, C.calendula, 2) + R(152, 84, 12, 24, C.calendula, 2) + R(80, 64, 10, 24, C.calendulaS, 3)
    + `</g>`;
}

function helado() {
  const cono = 'M64,74 L136,74 L102,146 C101,148 99,148 98,146Z';
  return fondo() + `<clipPath id="cu"><path d="${cono}"/></clipPath>`
    + P(cono, '#E0A85C')
    + `<g clip-path="url(#cu)">${[-40, -20, 0, 20, 40].map((d) => T(`M${100 + d - 40},64 L${100 + d + 40},154 M${100 + d + 40},64 L${100 + d - 40},154`, '#C08440', 4)).join('')}${R(118, 60, 30, 90, '#B5762F', 0, 'opacity="0.35"')}</g>`
    + P('M58,66 C58,40 76,30 100,30 C124,30 142,40 142,66 C142,76 136,82 128,80 C124,90 116,90 112,82 C106,92 96,92 92,82 C86,90 76,90 74,80 C64,84 58,76 58,66Z', C.chicle)
    + P('M70,40 C66,22 80,8 100,8 C120,8 134,22 130,40 C124,46 110,44 100,42 C90,44 76,46 70,40Z', C.papel)
    + O(78, 56, 6, '#fff') + O(84, 22, 4, '#fff');
}

function hojaArbol() {
  return fondo() + `<g transform="rotate(-30 100 76)">`
    + T('M100,138 L100,118', C.hojaS, 7)
    + P('M100,120 C60,110 46,70 60,40 C70,20 90,12 100,6 C110,12 130,20 140,40 C154,70 140,110 100,120Z', C.hoja)
    + P('M100,6 C110,12 130,20 140,40 C154,70 140,110 100,120Z', C.hojaS, 'opacity="0.35"')
    + T('M100,118 L100,20 M100,90 L78,70 M100,90 L122,70 M100,64 L82,46 M100,64 L118,46', '#7CC495', 4)
    + `</g>`;
}

function tarta() {
  return fondo() + sombra(100, 140, 70, 6) + E(100, 134, 70, 8, C.papelS2)
    + R(40, 90, 120, 42, C.marronC, 8) + R(40, 90, 120, 14, C.papel, 6)
    + P('M40,100 C46,112 54,112 56,100 C62,116 72,114 74,100 C80,110 90,110 92,100 C98,116 108,114 110,100 C116,110 126,110 128,100 C134,114 144,114 146,100 C150,108 156,108 160,100 L160,96 L40,96Z', C.papel)
    + R(58, 52, 84, 42, C.chicle, 8) + R(58, 52, 84, 12, C.papel, 6)
    + P('M58,60 C62,72 70,72 72,60 C78,74 86,72 88,60 C94,70 102,70 104,60 C110,74 118,72 120,60 C126,70 134,70 136,60 C138,66 142,66 142,60 L142,58 L58,58Z', C.papel)
    + [70, 100, 130].map((x) => O(x, 116, 4, C.chicle) + O(x - 20, 120, 3, C.cielo)).join('')
    + O(100, 44, 9, C.chicle) + O(104, 40, 3, '#fff');
}

function gafas() {
  const lente = (x) => O(x, 78, 34, C.carbon) + O(x, 78, 26, '#EAF6FC') + P(`M${x - 18},${70} C${x - 14},${60} ${x - 6},${56} ${x + 2},${56} L${x},${62} C${x - 6},${62} ${x - 10},${66} ${x - 12},${72}Z`, '#fff');
  return fondo() + T('M20,62 L32,72 M180,62 L168,72', C.carbon, 8) + lente(64) + lente(136) + T('M92,70 C96,62 104,62 108,70', C.carbon, 8);
}

function escoba() {
  return fondo() + sombra(104, 142, 60, 5) + `<g transform="rotate(18 100 80)">`
    + R(95, -14, 10, 104, C.marron, 5) + R(100, -14, 5, 104, C.marronS, 2.5)
    + P('M84,88 L116,88 C130,104 142,124 148,148 L52,148 C58,124 70,104 84,88Z', C.calendula)
    + P('M100,88 L116,88 C130,104 142,124 148,148 L116,148 C114,124 108,104 100,88Z', C.calendulaS, 'opacity="0.55"')
    + [64, 78, 92, 108, 122, 136].map((x) => T(`M${100 + (x - 100) * 0.3},104 L${x},144`, C.calendulaS, 3)).join('')
    + R(80, 92, 40, 6, C.marronS, 3) + R(76, 104, 48, 6, C.marronS, 3)
    + `</g>`;
}

function perro() {
  return fondo() + sombra(100, 142, 60, 6)
    + T('M140,118 C158,110 164,96 160,84', C.marronC, 9)
    + P('M70,140 C64,112 74,90 102,88 C130,88 146,110 140,140Z', C.marronC)
    + R(76, 110, 14, 32, C.marronC, 7) + R(108, 110, 14, 32, C.marronC, 7) + E(84, 140, 10, 5, C.papel) + E(116, 140, 10, 5, C.papel)
    + R(72, 84, 50, 9, C.cobalto, 4) + O(97, 97, 6, C.calendula)
    + P('M58,44 C58,26 74,16 92,16 C112,16 124,30 124,48 C124,64 116,78 98,80 L70,80 C54,80 44,72 44,62 C44,54 50,50 58,48Z', C.marronC)
    + E(52, 60, 13, 10, C.papel) + E(40, 56, 7, 6, C.carbon)
    + P('M48,70 C52,78 60,80 64,74 C60,82 54,86 50,80Z', C.chicle)
    + P('M100,18 C118,14 128,30 126,56 C126,68 114,70 110,60 C106,48 102,32 100,18Z', C.marron)
    + ojo(82, 40, 5.5) + E(92, 26, 10, 8, C.marron, 'opacity="0.0"');
}

function gorro() {
  return fondo() + sombra(100, 138, 62, 6)
    + P('M42,104 C42,56 66,34 100,34 C134,34 158,56 158,104Z', C.cobalto)
    + `<clipPath id="go"><path d="M42,104 C42,56 66,34 100,34 C134,34 158,56 158,104Z"/></clipPath><g clip-path="url(#go)">${R(30, 62, 140, 12, C.cielo)}${R(30, 82, 140, 8, C.calendula)}${P('M120,30 C150,46 162,80 160,110 L170,110 L170,20Z', C.cobaltoS, 'opacity="0.5"')}</g>`
    + R(36, 100, 128, 32, C.cobaltoS, 10)
    + [48, 62, 76, 90, 104, 118, 132, 146].map((x) => R(x, 104, 6, 24, C.cobalto, 3)).join('')
    + [[100, 26, 18], [88, 22, 10], [112, 20, 11], [96, 12, 10], [106, 34, 10]].map(([x, y, r]) => O(x, y, r, C.papel)).join('') + O(108, 30, 8, C.papelS);
}

export const LOTE3 = { PUERTA: puerta, FUEGO: fuego, COHETE: cohete, TAMBOR: tambor, LLAVE: llave, HELADO: helado, HOJA: hojaArbol, TARTA: tarta, GAFAS: gafas, ESCOBA: escoba, PERRO: perro, GORRO: gorro };

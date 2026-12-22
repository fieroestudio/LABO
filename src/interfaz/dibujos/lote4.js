import { C, DIBUJOS, E, O, P, R, T, fondo, ojo, sombra } from './estilo.js';
const CIR = C.ciruela, CIRS = '#6A3FA0';

function pulpo() {
  const t = (d) => T(d, CIR, 12);
  return fondo() + E(100, 140, 70, 7, C.sombra)
    + t('M70,88 C50,100 40,122 24,118') + t('M80,94 C72,114 64,130 52,136') + t('M94,96 C92,116 90,130 84,140')
    + t('M106,96 C108,116 110,130 116,140') + t('M120,94 C128,114 136,130 148,136') + t('M130,88 C150,100 160,122 176,118')
    + [[30, 118], [58, 132], [87, 132], [113, 132], [142, 132], [170, 118]].map(([x, y]) => O(x, y, 3, C.chicle)).join('')
    + P('M58,70 C58,34 76,14 100,14 C124,14 142,34 142,70 C142,92 124,100 100,100 C76,100 58,92 58,70Z', CIR)
    + P('M120,20 C136,32 142,50 142,70 C142,88 130,98 116,100 C130,84 132,50 120,20Z', CIRS, 'opacity="0.5"')
    + E(78, 36, 8, 12, '#fff', 'opacity="0.35" transform="rotate(25 78 36)"')
    + ojo(86, 64, 6) + ojo(114, 64, 6) + T('M94,80 C98,84 102,84 106,80', C.carbon, 3.5);
}

function cerdo() {
  return fondo() + sombra(100, 140, 62, 6)
    + T('M150,84 C164,80 166,94 156,94 C150,94 152,84 160,82', C.chicleS, 5)
    + [64, 82, 120, 138].map((x) => R(x - 6, 108, 13, 32, x === 82 || x === 138 ? C.chicleS : C.chicle, 5)).join('')
    + E(104, 92, 52, 32, C.chicle)
    + P('M48,38 L56,18 L70,36Z', C.chicleS) + P('M78,32 L92,14 L98,36Z', C.chicleS)
    + O(68, 60, 30, C.chicle) + E(50, 70, 16, 12, C.chicleS) + E(45, 70, 3.5, 5, '#9E4A68') + E(55, 70, 3.5, 5, '#9E4A68')
    + ojo(62, 50, 4.5) + ojo(84, 50, 4.5);
}

function plato() {
  return fondo() + sombra(100, 122, 80, 8)
    + E(100, 98, 82, 30, C.papelS2) + E(100, 92, 82, 30, C.papel) + E(100, 92, 54, 18, C.papelS) + E(100, 95, 50, 15, C.papel)
    + E(100, 92, 82, 30, 'none', `stroke="${C.cielo}" stroke-width="5"`) + E(100, 92, 70, 24, 'none', `stroke="${C.cielo}" stroke-width="2.5" stroke-dasharray="6 6"`);
}

function flan() {
  return fondo() + sombra(100, 128, 76, 6)
    + E(100, 116, 76, 16, C.papelS2) + E(100, 112, 76, 16, C.papel)
    + P('M58,52 L142,52 L152,110 C152,120 48,120 48,110Z', C.calendula)
    + P('M120,52 L142,52 L152,110 C150,116 138,118 128,118Z', C.calendulaS, 'opacity="0.6"')
    + E(100, 52, 42, 11, '#8A4A1A')
    + P('M58,52 C60,66 66,70 68,58 C70,74 78,76 80,60 C84,68 90,68 92,60 L108,60 C112,78 120,76 122,60 C126,70 134,70 142,52Z', '#8A4A1A')
    + E(84, 50, 10, 3, '#B56A2E');
}

function flecha() {
  return fondo() + `<g transform="rotate(-30 100 76)">`
    + R(36, 72, 116, 8, C.marron, 4)
    + P('M150,62 L182,76 L150,90 L156,76Z', C.gris) + P('M150,62 L182,76 L156,76Z', '#C4C6C9')
    + P('M18,62 L48,72 L44,76 L14,70Z', C.chicle) + P('M18,90 L48,80 L44,76 L14,82Z', C.chicleS)
    + P('M34,60 L62,72 L58,76 L30,68Z', C.cobalto) + P('M34,92 L62,80 L58,76 L30,84Z', C.cobaltoS)
    + `</g>`;
}

function sobre() {
  return fondo() + sombra(100, 130, 64, 6) + `<g transform="translate(100 84) scale(0.86) translate(-100 -80)">`
    + R(30, 36, 140, 88, C.papel, 6)
    + P('M30,124 L86,78 L114,78 L170,124Z', C.papelS) + P('M30,42 L30,124 L84,82Z', '#F2EADB') + P('M170,42 L170,124 L116,82Z', '#F2EADB')
    + P('M32,38 L100,90 L168,38Z', C.papelS2, `stroke="${C.papelS2}" stroke-width="6" stroke-linejoin="round"`)
    + P('M32,36 L100,86 L168,36Z', C.papel, `stroke="${C.papel}" stroke-width="4" stroke-linejoin="round"`)
    + O(100, 82, 13, C.chicleS) + P('M100,90 C88,80 92,72 100,78 C108,72 112,80 100,90Z', C.papel) + `</g>`;
}

function tigre() {
  const cuerpo = 'M60,66 C76,56 136,56 152,64 C166,72 166,100 154,106 C138,114 80,114 64,106 C52,100 50,74 60,66Z';
  const raya = (x) => P(`M${x},58 C${x + 6},72 ${x - 2},80 ${x + 4},92 L${x + 10},92 C${x + 4},80 ${x + 12},72 ${x + 6},58Z`, C.carbon);
  return fondo(80, 68, 92) + E(100, 140, 84, 9, C.suelo)
    + T('M156,74 C176,66 180,46 170,38', C.mandarina, 8) + O(170, 38, 5, C.carbon)
    + [[70, 102], [146, 102]].map(([x, y]) => R(x, y, 14, 36, C.mandarinaS, 6)).join('')
    + P(cuerpo, C.mandarina) + `<clipPath id="ti"><path d="${cuerpo}"/></clipPath><g clip-path="url(#ti)">${[84, 104, 124, 142].map(raya).join('')}${E(108, 112, 44, 10, C.papel)}</g>`
    + [[86, 102], [130, 102]].map(([x, y]) => R(x, y, 14, 36, C.mandarina, 6) + R(x, y + 30, 14, 8, C.papel, 4)).join('')
    + P('M30,34 L36,18 L48,30Z M64,30 L76,18 L80,36Z', C.mandarina) + P('M34,30 L37,23 L44,30Z M68,30 L75,23 L77,32Z', C.papel)
    + O(56, 58, 30, C.mandarina)
    + P('M56,30 L52,44 L60,44Z M44,32 L44,44 L50,40Z M68,32 L68,44 L62,40Z', C.carbon)
    + P('M26,60 L38,62 L28,68Z M86,60 L74,62 L84,68Z', C.carbon)
    + E(56, 74, 18, 13, C.papel) + P('M50,68 L62,68 L56,74Z', C.chicleS) + T('M56,74 L56,78 M48,80 C52,84 60,84 64,80', C.carbon, 3)
    + O(46, 54, 5, C.hoja) + O(46, 54, 2.5, C.carbon) + O(66, 54, 5, C.hoja) + O(66, 54, 2.5, C.carbon);
}

function cebra() {
  const cuerpo = 'M64,64 C80,56 138,56 152,64 C166,72 166,100 154,106 C138,114 82,114 68,106 C56,100 54,72 64,64Z';
  const cuello = 'M60,74 L40,30 C36,20 50,12 58,20 L86,70Z';
  return fondo(80, 70, 96) + E(100, 140, 84, 9, C.suelo) + `<g transform="translate(8 10) scale(0.94)">`
    + T('M158,74 C168,80 170,96 166,104', C.papelS, 5) + E(166, 108, 5, 8, C.carbon)
    + [[74, 102], [146, 102]].map(([x, y]) => R(x, y, 12, 36, C.papelS, 5) + R(x, y + 30, 12, 8, C.carbon, 3)).join('')
    + `<clipPath id="ce"><path d="${cuerpo}"/><path d="${cuello}"/></clipPath>`
    + P(cuello, C.papel) + P(cuerpo, C.papel)
    + `<g clip-path="url(#ce)">${[90, 108, 126, 144].map((x) => P(`M${x},50 C${x + 8},70 ${x - 4},86 ${x + 4},120 L${x + 11},120 C${x + 3},86 ${x + 15},70 ${x + 7},50Z`, C.carbon)).join('')}${[34, 46, 58].map((y) => R(30, y, 70, 6, C.carbon, 3, `transform="rotate(-30 60 ${y})"`)).join('')}</g>`
    + [[90, 102], [130, 102]].map(([x, y]) => R(x, y, 12, 36, C.papel, 5) + R(x, y + 30, 12, 8, C.carbon, 3)).join('')
    + P('M58,18 C64,14 76,30 86,64 L80,68 C72,40 64,26 56,22Z', C.carbon)
    + P('M40,22 C36,14 44,8 52,12 C60,16 62,26 58,32 L34,52 C28,56 18,54 18,46 C18,38 30,32 40,22Z', C.papel)
    + P('M36,10 L42,0 L48,12Z', C.papel) + E(24, 46, 10, 8, C.carbon) + ojo(44, 26, 3.5) + `</g>`;
}

function flauta() {
  const NOTA = (x, y) => O(x, y, 7, C.carbon) + R(x + 4, y - 30, 5, 30, C.carbon, 2) + P(`M${x + 9},${y - 30} C${x + 20},${y - 24} ${x + 22},${y - 14} ${x + 16},${y - 8} C${x + 18},${y - 16} ${x + 14},${y - 20} ${x + 9},${y - 20}Z`, C.carbon);
  return fondo() + NOTA(150, 70) + NOTA(42, 118) + `<g transform="translate(100 78) scale(0.9) rotate(-18) translate(-100 -76)">`
    + P('M88,4 C90,0 110,0 112,4 L114,26 L86,26Z', '#F4F0E6')
    + R(92, 12, 16, 6, C.carbon, 2)
    + R(84, 24, 32, 12, C.marron, 5)
    + R(88, 34, 24, 84, '#F4F0E6', 6) + R(102, 34, 10, 84, C.papelS, 4)
    + R(84, 112, 32, 10, C.marron, 5)
    + P('M88,120 L112,120 L118,146 L82,146Z', '#F4F0E6') + P('M104,120 L112,120 L118,146 L106,146Z', C.papelS)
    + [44, 56, 68, 80, 92, 104].map((y) => O(100, y, 4.5, C.carbon)).join('') + O(100, 130, 3.5, C.carbon)
    + `</g>`;
}

function bruja() {
  return fondo() + `<clipPath id="br"><circle cx="100" cy="78" r="70"/></clipPath>`
    + `<g clip-path="url(#br)">${P('M58,150 C58,120 72,108 100,108 C128,108 142,120 142,150Z', CIR)}</g>`
    + P('M58,62 C50,90 54,112 66,118 L76,80Z M142,62 C150,90 146,112 134,118 L124,80Z', C.carbon)
    + E(100, 82, 30, 32, C.piel)
    + P('M100,78 C112,88 118,96 110,100 L98,98Z', C.pielS) + O(112, 96, 3, C.hojaS)
    + T('M88,108 C96,114 106,112 112,106', C.carbon, 3.5)
    + ojo(88, 76, 4.5) + ojo(112, 76, 4.5)
    + E(100, 56, 64, 12, CIR)
    + P('M66,54 C74,40 80,24 84,8 C96,4 112,10 126,24 L118,30 C114,24 108,22 104,24 C112,32 128,44 134,54Z', CIR)
    + P('M70,48 C88,52 114,52 132,48 L134,56 C114,60 88,60 68,56Z', C.calendula)
    + R(94, 46, 14, 12, C.calendulaS, 2) + R(98, 49, 6, 6, CIR, 1);
}

function grifo() {
  return fondo() + R(140, 26, 30, 70, C.papelS2, 6)
    + R(110, 48, 34, 22, C.gris, 6)
    + P('M120,48 C120,30 70,26 58,46 C54,54 54,62 56,70 L72,70 C70,60 72,52 80,48 C92,42 108,44 110,48Z', C.gris)
    + P('M54,66 L74,66 L74,76 L54,76Z', C.grisS)
    + R(118, 22, 10, 26, C.grisS, 3) + R(104, 16, 38, 10, C.gris, 5)
    + P('M64,92 C70,102 74,110 70,116 C68,120 60,120 58,116 C54,110 58,102 64,92Z', C.cielo) + O(61, 110, 2.5, '#fff')
    + E(64, 140, 40, 7, C.sombra);
}

export const LOTE4 = { PULPO: pulpo, CERDO: cerdo, HUEVO: DIBUJOS.HUEVO, PLATO: plato, FLAN: flan, FLECHA: flecha, SOBRE: sobre, TIGRE: tigre, CEBRA: cebra, FLAUTA: flauta, BRUJA: bruja, GRIFO: grifo };

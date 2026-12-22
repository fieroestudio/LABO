import { C, E, O, P, R, T, fondo, ojo, sombra } from './estilo.js';
const PERA = '#B5CF4A', PERAS = '#8FAA2E', CIR = C.ciruela, CIRS = '#6A3FA0';

function mesa() {
  return fondo() + sombra(100, 140, 78, 6)
    + R(44, 78, 10, 62, C.marronS, 4) + R(146, 78, 10, 62, C.marronS, 4)
    + R(30, 82, 12, 58, C.marron, 4) + R(158, 82, 12, 58, C.marron, 4)
    + P('M40,52 L160,52 L178,80 L22,80Z', C.marronC, `stroke="${C.marronC}" stroke-width="6" stroke-linejoin="round"`)
    + R(18, 78, 164, 12, C.marron, 4);
}

function coche() {
  const rueda = (x) => O(x, 112, 18, C.carbon) + O(x, 112, 8, C.gris);
  return fondo() + sombra(100, 132, 84, 5)
    + P('M58,62 C64,40 76,34 100,34 C124,34 134,40 142,62Z', C.cobalto)
    + P('M70,60 C74,46 82,42 96,42 L96,60Z M104,42 C118,42 126,46 130,60 L104,60Z', C.cielo)
    + P('M22,72 C22,62 34,58 58,58 L150,58 C170,58 180,66 180,80 L180,104 C180,110 176,112 170,112 L30,112 C24,112 20,108 20,102Z', C.cobalto)
    + R(20, 96, 160, 14, C.cobaltoS, 6) + R(96, 64, 4, 34, C.cobaltoS, 2) + R(80, 72, 12, 4, C.cielo, 2) + R(108, 72, 12, 4, C.cielo, 2)
    + E(174, 76, 6, 8, C.calendula) + R(20, 76, 8, 12, C.mandarina, 3)
    + rueda(54) + rueda(148);
}

function rana() {
  return fondo() + E(100, 140, 80, 9, C.cielo)
    + E(52, 126, 24, 12, C.hojaS) + E(148, 126, 24, 12, C.hojaS)
    + P('M44,122 C38,76 66,54 100,54 C134,54 162,76 156,122 C140,132 60,132 44,122Z', C.hoja)
    + E(100, 106, 34, 22, '#A6D9A0')
    + O(70, 48, 22, C.hoja) + O(130, 48, 22, C.hoja) + O(70, 46, 14, C.papel) + O(130, 46, 14, C.papel) + ojo(72, 46, 7) + ojo(128, 46, 7)
    + T('M64,84 C84,98 116,98 136,84', C.hojaS, 6) + E(58, 76, 7, 5, C.chicle, 'opacity="0.6"') + E(142, 76, 7, 5, C.chicle, 'opacity="0.6"')
    + [[66, 128], [134, 128]].map(([x, y]) => E(x, y, 14, 7, C.hoja)).join('');
}

function libro() {
  return fondo() + sombra(100, 134, 80, 6)
    + P('M18,46 C48,40 84,42 100,52 C116,42 152,40 182,46 L182,124 C152,118 116,120 100,128 C84,120 48,118 18,124Z', C.cobalto)
    + P('M26,40 C54,34 84,36 98,48 L98,120 C84,110 54,108 26,114Z', C.papel)
    + P('M174,40 C146,34 116,36 102,48 L102,120 C116,110 146,108 174,114Z', C.papelS)
    + [56, 70, 84, 98].map((y) => T(`M38,${y - 4} C56,${y - 8} 74,${y - 6} 88,${y}`, C.cielo, 4)).join('')
    + [56, 70, 84, 98].map((y) => T(`M162,${y - 4} C144,${y - 8} 126,${y - 6} 112,${y}`, '#9FCFE6', 4)).join('')
    + R(98, 48, 4, 80, C.cobaltoS);
}

function bota() {
  return fondo() + sombra(100, 140, 66, 6)
    + P('M58,22 L112,22 L112,94 C138,96 156,104 160,124 L160,132 L52,132 L52,40 C52,30 54,22 58,22Z', C.calendula)
    + P('M96,22 L112,22 L112,94 C138,96 156,104 160,124 L130,122 C120,104 104,98 96,96Z', C.calendulaS, 'opacity="0.5"')
    + R(48, 14, 70, 16, C.calendulaS, 6) + R(46, 126, 118, 14, C.carbon, 5) + R(46, 126, 118, 4, C.grisS, 2);
}

function pera() {
  const forma = 'M100,30 C114,30 118,46 120,58 C122,70 146,82 146,108 C146,132 126,144 100,144 C74,144 54,132 54,108 C54,82 78,70 80,58 C82,46 86,30 100,30Z';
  return fondo() + sombra(100, 144, 44, 5)
    + P(forma, PERA) + `<clipPath id="pr"><path d="${forma}"/></clipPath><g clip-path="url(#pr)">${E(128, 110, 30, 50, PERAS, 'opacity="0.6"')}</g>`
    + E(80, 92, 7, 14, '#fff', 'opacity="0.5" transform="rotate(15 80 92)"')
    + T('M100,32 C100,22 104,14 108,10', C.marronS, 6)
    + P('M106,20 C116,6 136,8 140,14 C132,24 116,26 106,20Z', C.hoja);
}

function taza() {
  return fondo() + E(100, 132, 70, 12, C.papelS2) + E(100, 128, 70, 12, C.papel) + E(100, 128, 40, 6, C.papelS)
    + T('M132,62 C160,60 160,104 132,104', C.chicleS, 12)
    + P('M58,50 L142,50 L136,118 C135,126 128,130 120,130 L80,130 C72,130 65,126 64,118Z', C.chicle)
    + P('M120,50 L142,50 L136,118 C135,126 128,130 120,130 L116,130 C124,110 124,70 120,50Z', C.chicleS, 'opacity="0.6"')
    + E(100, 50, 42, 9, C.chicleS) + E(100, 52, 36, 6, C.marron)
    + O(92, 86, 9, C.papel) + P('M92,94 C82,86 84,78 92,82 C100,78 102,86 92,94Z', C.chicle)
    + T('M86,38 C80,30 92,24 86,14 M104,38 C98,30 110,24 104,14', C.papelS, 5);
}

function globo() {
  return fondo()
    + T('M100,108 C92,118 108,126 100,136 C94,142 100,148 104,150', C.carbon, 4)
    + P('M100,12 C128,12 146,34 146,60 C146,86 124,104 100,108 C76,104 54,86 54,60 C54,34 72,12 100,12Z', C.cobalto)
    + P('M120,18 C138,28 146,44 146,60 C146,86 124,104 100,108 C120,94 132,60 120,18Z', C.cobaltoS, 'opacity="0.6"')
    + P('M94,106 L106,106 L110,114 L90,114Z', C.cobaltoS)
    + E(78, 40, 8, 14, '#fff', 'opacity="0.7" transform="rotate(25 78 40)"');
}

function pollo() {
  return fondo() + sombra(100, 140, 50, 6)
    + [86, 112].map((x) => T(`M${x},116 L${x},136 M${x - 8},138 L${x},134 L${x + 8},138`, C.mandarina, 5)).join('')
    + E(100, 92, 46, 40, C.calendula)
    + P('M54,92 C46,86 44,76 50,72 C58,74 64,84 62,94Z', C.calendulaS) + P('M146,92 C154,86 156,76 150,72 C142,74 136,84 138,94Z', C.calendulaS)
    + P('M96,52 C92,40 98,32 102,38 C104,30 112,34 106,46Z', C.calendula)
    + P('M94,78 L106,78 L100,88Z', C.mandarina, `stroke="${C.mandarina}" stroke-width="4" stroke-linejoin="round"`)
    + ojo(86, 70, 5) + ojo(114, 70, 5) + E(76, 84, 7, 4, C.chicle, 'opacity="0.6"') + E(124, 84, 7, 4, C.chicle, 'opacity="0.6"');
}

function uvas() {
  const granos = [[70, 50], [96, 46], [122, 50], [82, 72], [108, 72], [134, 70], [70, 94], [96, 96], [122, 94], [84, 116], [110, 116], [97, 136]];
  return fondo()
    + T('M100,40 C100,28 104,20 110,14', C.marronS, 6)
    + P('M106,26 C116,10 140,10 148,20 C140,32 120,36 106,26Z', C.hoja) + P('M106,26 C120,22 134,20 148,20', 'none')
    + granos.map(([x, y]) => O(x, y, 14, CIRS)).join('') + granos.map(([x, y]) => O(x - 1, y - 1, 12, CIR)).join('')
    + granos.map(([x, y]) => O(x - 5, y - 5, 3, '#fff')).join('');
}

export const LOTE6 = { MESA: mesa, COCHE: coche, RANA: rana, LIBRO: libro, BOTA: bota, PERA: pera, TAZA: taza, GLOBO: globo, POLLO: pollo, UVAS: uvas };

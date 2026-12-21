// LABO — los 15 dibujos nuevos de PRIMERA LETRA (aprobados por Adrian el 21/12/2026 en la hoja de dibujos 04), en el mismo estilo plano que el resto.
import { C, E, O, P, R, T, fondo, ojo, sombra } from './estilo.js';
const est = (x, y, r, f, k = 0.45) => P(Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2; const l = i % 2 ? r * k : r; return `${i ? 'L' : 'M'}${(x + l * Math.cos(a)).toFixed(1)},${(y + l * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z', f, `stroke="${f}" stroke-width="8" stroke-linejoin="round"`);

function iglu() {
  const cupula = 'M36,128 C36,70 64,42 100,42 C136,42 164,70 164,128Z';
  const juntas = [112, 94, 76, 58].map((y) => T(`M30,${y} L170,${y}`, C.papelS2, 3)).join('')
    + [[70, 128, 112], [130, 128, 112], [52, 112, 94], [100, 112, 94], [148, 112, 94], [76, 94, 76], [124, 94, 76], [100, 76, 58]].map(([x, a, b]) => T(`M${x},${a} L${x},${b}`, C.papelS2, 3)).join('');
  return fondo() + E(100, 132, 84, 10, '#F4FBFE')
    + P(cupula, C.papel) + `<clipPath id="ig"><path d="${cupula}"/></clipPath>`
    + `<g clip-path="url(#ig)">${P('M130,42 C152,60 164,90 164,128 L120,128 C140,100 142,66 130,42Z', C.papelS)}${juntas}</g>`
    + P('M76,128 C76,96 86,86 100,86 C114,86 124,96 124,128Z', C.papelS2) + P('M84,128 C84,102 90,94 100,94 C110,94 116,102 116,128Z', '#22397F');
}

function isla() {
  const mar = `${fondo()}${R(0, 92, 200, 70, '#4FA9D6')}${R(0, 92, 200, 8, C.cielo)}`
    + T('M40,124 C46,120 52,120 58,124 M142,126 C148,122 154,122 160,126 M84,134 C90,130 96,130 102,134 M38,106 C42,103 46,103 50,106 M152,106 C156,103 160,103 164,106', '#fff', 4);
  return `<clipPath id="is"><ellipse cx="100" cy="78" rx="70" ry="70"/></clipPath><g clip-path="url(#is)">${mar}</g>`
    + E(166, 34, 14, 7, '#fff') + E(154, 36, 10, 6, '#fff')
    + E(100, 108, 46, 7, '#9AD3F0') + P('M58,108 C66,90 134,90 142,108Z', C.calendula) + P('M110,94 C126,96 138,100 142,108 L116,108Z', C.calendulaS)
    + T('M96,102 C94,84 98,66 108,52', C.marron, 9) + T('M97,94 L103,92 M96,84 L102,83 M99,74 L105,73', C.marronS, 3)
    + P('M108,52 C94,40 74,42 62,56 C80,50 94,52 108,52Z', C.hoja) + P('M108,52 C120,38 142,36 154,48 C138,46 122,48 108,52Z', C.hoja)
    + P('M108,52 C92,54 80,66 76,82 C88,68 98,60 108,52Z', C.hojaS) + P('M108,52 C124,54 138,66 140,80 C128,68 118,60 108,52Z', C.hojaS)
    + P('M108,52 C104,40 108,28 116,22 C114,32 112,42 108,52Z', C.hoja)
    + O(103, 57, 5, C.marronS) + O(112, 58, 5, C.marronS);
}

function iman() {
  const u = 'M50,30 L82,30 L82,84 C82,96 90,104 100,104 C110,104 118,96 118,84 L118,30 L150,30 L150,84 C150,114 128,136 100,136 C72,136 50,114 50,84Z';
  return fondo() + sombra(100, 142, 50, 5)
    + P(u, C.cobalto, `stroke="${C.cobalto}" stroke-width="6" stroke-linejoin="round"`)
    + P('M134,30 L150,30 L150,84 C150,110 134,130 112,135 C128,124 134,106 134,84Z', C.cobaltoS)
    + R(47, 18, 38, 22, C.gris, 3) + R(115, 18, 38, 22, C.gris, 3) + R(73, 18, 12, 22, C.grisS, 2) + R(141, 18, 12, 22, C.grisS, 2)
    + T('M40,6 L48,14 M30,20 L40,22 M160,6 L152,14 M170,20 L160,22', C.calendula, 5);
}

function erizo() {
  const pinchos = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.05 + i * 0.09); const x = 104 + 52 * Math.cos(a), y = 108 + 46 * Math.sin(a); const xo = 104 + 74 * Math.cos(a), yo = 108 + 68 * Math.sin(a); return P(`M${(x - 12 * Math.sin(a)).toFixed(1)},${(y + 12 * Math.cos(a)).toFixed(1)} L${xo.toFixed(1)},${yo.toFixed(1)} L${(x + 12 * Math.sin(a)).toFixed(1)},${(y - 12 * Math.cos(a)).toFixed(1)}Z`, i % 2 ? C.marronS : C.marron, `stroke="${i % 2 ? C.marronS : C.marron}" stroke-width="4" stroke-linejoin="round"`); }).join('');
  return fondo() + sombra(104, 136, 66, 6) + '<g transform="translate(12 0)">'
    + pinchos + P('M40,130 C40,84 70,60 108,62 C140,64 160,90 158,130Z', C.marronS)
    + P('M30,130 C28,112 40,96 62,94 C80,94 88,110 86,130Z', C.marronC)
    + P('M30,124 C20,122 12,118 10,114 C16,110 24,110 32,112Z', C.marronC) + O(11, 114, 5, C.carbon)
    + E(52, 132, 9, 5, C.marronC) + E(126, 132, 10, 5, C.marronC) + ojo(44, 106, 5) + E(60, 116, 7, 4, C.chicle, 'opacity="0.6"') + '</g>';
}

function estrella() {
  return `<ellipse cx="100" cy="78" rx="70" ry="70" fill="#22397F"/>`
    + est(100, 82, 56, C.calendula)
    + P('M100,82 L153,65 L120,99 L133,127 L100,110Z', C.calendulaS, `stroke="${C.calendulaS}" stroke-width="8" stroke-linejoin="round" opacity="0.6"`)
    + O(80, 60, 6, '#FFE08A') + O(44, 40, 3, '#FFF3C4') + O(160, 110, 3, '#FFF3C4') + O(150, 34, 2.5, '#FFF3C4');
}

function elefante() {
  return fondo() + sombra(108, 142, 64, 6)
    + R(128, 108, 18, 34, C.grisS, 8) + R(150, 104, 16, 36, C.grisS, 8)
    + T('M164,84 C172,90 174,100 170,108', C.grisS, 5)
    + E(118, 90, 50, 34, C.gris) + P('M80,104 C100,122 140,124 166,100 C162,116 146,124 118,124 C98,124 86,116 80,104Z', C.grisS, 'opacity="0.5"')
    + R(84, 108, 18, 34, C.gris, 8) + R(108, 110, 18, 32, C.gris, 8)
    + O(64, 70, 30, C.gris)
    + T('M44,84 C38,100 40,116 30,126 C26,130 22,128 22,124', C.gris, 16)
    + P('M50,92 C46,100 40,104 34,104 C40,98 44,94 46,88Z', C.papel)
    + E(92, 72, 24, 30, C.grisS) + E(94, 74, 15, 21, C.chicle, 'opacity="0.55"')
    + ojo(56, 64, 5);
}

function unicornio() {
  return fondo() + sombra(100, 142, 50, 5)
    + P('M70,140 C64,110 66,86 78,70 L118,70 C128,90 132,116 132,140Z', C.papel)
    + P('M114,70 C126,92 132,116 132,140 L118,140 C120,116 116,92 108,74Z', C.papelS)
    + P('M76,82 C66,64 64,46 76,34 C90,22 118,26 128,44 C136,56 150,70 152,84 C154,96 144,102 132,100 C120,98 110,92 100,92 C88,92 80,90 76,82Z', C.papel)
    + E(140, 90, 12, 9, C.papelS) + O(142, 88, 2.5, C.papelS2)
    + P('M96,32 L84,0 L108,28Z', C.calendula, `stroke="${C.calendula}" stroke-width="4" stroke-linejoin="round"`) + T('M88,14 L100,12 M91,22 L104,20', C.calendulaS, 3)
    + P('M84,40 C78,22 90,14 96,30Z', C.papelS)
    + P('M78,36 C60,40 54,58 60,74 C50,86 54,104 62,114 C62,100 68,88 76,82 C70,64 70,48 78,36Z', C.chicle)
    + P('M70,80 C60,94 62,112 68,126 C72,112 76,98 78,86Z', C.ciruela)
    + P('M80,34 C70,46 68,60 72,72 C76,56 80,46 88,40Z', C.cielo)
    + ojo(110, 58, 5) + E(118, 74, 7, 4, C.chicle, 'opacity="0.6"');
}

function avion() {
  return fondo() + E(56, 116, 20, 8, '#fff', 'opacity="0.9"') + E(70, 112, 14, 8, '#fff', 'opacity="0.9"') + E(150, 40, 18, 7, '#fff', 'opacity="0.9"')
    + P('M100,82 L70,128 L88,128 L124,84Z', C.cobaltoS, `stroke="${C.cobaltoS}" stroke-width="4" stroke-linejoin="round"`)
    + P('M38,56 L50,56 L64,74 L44,76Z', C.cobalto, `stroke="${C.cobalto}" stroke-width="5" stroke-linejoin="round"`)
    + P('M36,70 C36,62 44,60 60,60 L150,60 C168,60 182,68 182,78 C182,88 168,94 150,94 L56,94 C44,94 36,84 36,70Z', C.papel)
    + P('M40,82 C46,90 52,94 60,94 L150,94 C166,94 178,88 181,80 C176,84 166,86 150,86 L60,86 C52,86 46,84 40,82Z', C.papelS)
    + P('M162,64 C172,66 178,70 180,76 L162,76Z', C.cielo)
    + [76, 94, 112, 130, 148].map((x) => R(x, 68, 10, 10, C.cielo, 5)).join('')
    + P('M96,76 L74,40 L90,40 L124,76Z', C.cobalto, `stroke="${C.cobalto}" stroke-width="4" stroke-linejoin="round"`);
}

function arana() {
  const pata = (s, a, b, c) => T(`M${100 + s * 14},${a} C${100 + s * 40},${a - 22} ${100 + s * 56},${b} ${100 + s * c},${b + 30}`, C.carbon, 6);
  return fondo() + T('M100,6 L100,62', C.papelS2, 3)
    + [[-1, 80, 58, 66], [-1, 88, 80, 70], [-1, 96, 98, 60], [-1, 102, 112, 46], [1, 80, 58, 66], [1, 88, 80, 70], [1, 96, 98, 60], [1, 102, 112, 46]].map(([s, a, b, c]) => pata(s, a, b, c)).join('')
    + O(100, 92, 34, C.ciruela) + P('M120,66 C136,80 138,104 124,118 C130,100 128,82 120,66Z', '#6A3FA0')
    + O(100, 60, 18, C.ciruela)
    + O(90, 86, 9, '#fff') + O(110, 86, 9, '#fff') + O(92, 88, 5, C.carbon) + O(112, 88, 5, C.carbon) + O(94, 86, 2, '#fff') + O(114, 86, 2, '#fff')
    + T('M90,104 C96,110 104,110 110,104', C.carbon, 3.5);
}

function arbol() {
  return fondo() + E(100, 140, 72, 8, C.suelo)
    + P('M90,140 L92,96 L80,84 L86,80 L96,88 L98,74 L104,74 L106,88 L118,78 L122,84 L110,96 L112,140Z', C.marron)
    + R(104, 96, 8, 44, C.marronS)
    + O(70, 70, 28, C.hoja) + O(130, 70, 28, C.hoja) + O(100, 46, 34, C.hoja) + O(82, 86, 22, C.hoja) + O(120, 86, 22, C.hoja)
    + P('M150,58 C160,76 154,96 134,104 C120,108 106,104 100,98 C124,100 144,88 150,58Z', C.hojaS, 'opacity="0.7"')
    + O(84, 34, 8, '#5DB679') + O(64, 60, 6, '#5DB679');
}

function diente() {
  const d = 'M58,40 C58,22 78,18 100,26 C122,18 142,22 142,40 C142,64 136,80 132,100 C128,124 124,138 114,138 C104,138 106,108 100,108 C94,108 96,138 86,138 C76,138 72,124 68,100 C64,80 58,64 58,40Z';
  return fondo() + sombra(100, 144, 40, 5)
    + P(d, C.papel) + P('M128,30 C140,36 142,52 138,70 C134,90 130,110 126,126 C122,136 118,138 114,138 C122,118 128,82 128,30Z', C.papelS)
    + P('M72,36 C76,30 84,30 88,34 C82,36 78,40 76,46Z', '#fff')
    + ojo(86, 62, 5) + ojo(114, 62, 5) + T('M92,76 C96,82 104,82 108,76', C.carbon, 3.5)
    + E(76, 76, 7, 4, C.chicle, 'opacity="0.6"') + E(124, 76, 7, 4, C.chicle, 'opacity="0.6"');
}

function delfin() {
  const c = 'M178,76 C170,72 162,68 154,66 C142,52 120,44 96,46 C70,48 48,62 34,84 C30,90 27,95 25,99 L30,104 C42,92 58,84 78,84 C102,82 132,88 152,82 C162,80 172,80 178,76Z';
  return `<clipPath id="de"><ellipse cx="100" cy="78" rx="70" ry="70"/></clipPath><g clip-path="url(#de)">${fondo()}${R(0, 118, 200, 40, C.cielo)}${R(0, 130, 200, 30, '#4FA9D6')}</g>`
    + T('M60,120 C70,112 80,112 90,120 M118,122 C126,116 136,116 144,122', '#fff', 5)
    + P('M120,50 C112,36 98,24 78,18 C86,30 90,40 92,50Z', C.cobaltoS)
    + P('M27,100 C16,90 8,88 2,92 C10,98 16,102 22,106 C16,114 14,122 16,130 C24,122 30,112 32,104Z', C.cobaltoS)
    + P(c, C.cobalto) + `<clipPath id="db"><path d="${c}"/></clipPath>`
    + `<g clip-path="url(#db)">${P('M30,104 C60,72 110,70 180,74 L180,100 L30,110Z', C.cielo)}</g>`
    + P('M112,82 C116,94 112,106 100,114 C102,102 100,92 96,84Z', C.cobaltoS)
    + T('M158,76 L176,76', C.cobaltoS, 2.5)
    + ojo(146, 64, 4.5);
}

function dinosaurio() {
  return fondo() + E(100, 140, 84, 8, C.suelo)
    + R(66, 106, 16, 34, C.hojaS, 7) + R(116, 106, 16, 34, C.hojaS, 7)
    + P('M40,112 C26,118 14,118 6,112 C18,108 30,100 40,92Z', C.hoja)
    + P('M38,100 C40,78 64,66 96,68 C116,68 128,76 134,86 C142,70 146,50 146,34 C146,22 154,16 164,16 C176,16 184,24 182,34 C180,42 170,44 162,42 C160,60 158,84 150,100 C144,116 126,122 100,122 L60,122 C46,122 38,114 38,100Z', C.hoja)
    + P('M50,112 C72,118 110,120 140,108 C134,118 120,122 100,122 L60,122 C54,122 50,118 50,112Z', C.hojaS)
    + R(80, 106, 16, 34, C.hoja, 7) + R(130, 104, 16, 36, C.hoja, 7)
    + [[70, 82], [88, 78], [106, 80]].map(([x, y]) => E(x, y, 6, 4, C.calendula)).join('')
    + ojo(166, 28, 4.5) + T('M170,38 C174,40 178,38 180,36', C.carbon, 2.5);
}

function nido() {
  return fondo()
    + E(70, 74, 16, 22, C.cielo, 'transform="rotate(-14 70 74)"') + E(100, 68, 17, 23, '#9AD3F0') + E(130, 74, 16, 22, C.cielo, 'transform="rotate(14 130 74)"')
    + E(96, 58, 5, 7, '#fff', 'opacity="0.7"')
    + P('M34,86 C40,124 68,138 100,138 C132,138 160,124 166,86 C140,96 60,96 34,86Z', C.marron)
    + P('M120,96 C142,94 156,90 166,86 C162,112 144,130 118,136 C134,122 140,108 120,96Z', C.marronS)
    + T('M30,88 C60,100 140,100 170,88', C.marronC, 8)
    + T('M44,104 C70,112 96,108 116,114 M58,122 C80,126 110,124 140,116 M120,106 C134,104 148,100 158,96', C.marronS, 4)
    + T('M50,112 C66,108 84,116 98,112', C.marronC, 3);
}

function naranja() {
  return fondo() + sombra(100, 142, 48, 6)
    + O(100, 86, 52, C.mandarina) + P('M128,42 C152,58 160,92 144,118 C130,138 104,142 86,136 C120,130 146,96 128,42Z', C.mandarinaS)
    + O(78, 66, 10, '#F7A86E') + [[90, 100], [110, 108], [120, 80], [70, 96], [100, 120]].map(([x, y]) => O(x, y, 2, C.mandarinaS)).join('')
    + R(96, 28, 8, 12, C.marron, 3)
    + P('M104,32 C114,14 136,10 150,20 C138,34 118,38 104,32Z', C.hoja) + T('M106,32 C120,26 132,22 144,20', C.hojaS, 3);
}

export const LOTE7 = { IGLU: iglu, ISLA: isla, IMAN: iman, ESTRELLA: estrella, ERIZO: erizo, ELEFANTE: elefante, UNICORNIO: unicornio, AVION: avion, ARANA: arana, ARBOL: arbol, DIENTE: diente, DELFIN: delfin, DINOSAURIO: dinosaurio, NIDO: nido, NARANJA: naranja };

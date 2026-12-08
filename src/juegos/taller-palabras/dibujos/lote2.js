import { C, E, O, P, R, T, fondo, ojo, sombra } from './estilo.js';

function pato() {
  return fondo() + E(100, 120, 92, 20, C.cielo) + E(100, 116, 70, 6, '#9AD3F0')
    + P('M40,96 C40,72 70,66 104,74 C126,78 150,70 166,56 C168,80 160,110 128,118 L66,118 C50,118 40,110 40,96Z', C.papel)
    + P('M80,92 C96,80 128,82 142,92 C130,106 100,108 80,92Z', C.papelS)
    + P('M58,76 C46,56 50,30 74,26 C96,22 106,42 98,62 C94,72 84,78 76,80Z', C.papel)
    + P('M50,44 C40,44 26,48 24,54 C30,60 44,58 54,56Z', C.mandarina) + P('M26,54 C34,58 44,57 54,56 L52,52Z', C.mandarinaS)
    + ojo(70, 40, 4.5);
}

function oso() {
  return fondo() + sombra(100, 142, 56, 6)
    + O(68, 30, 16, C.marron) + O(132, 30, 16, C.marron) + O(68, 30, 8, C.marronC) + O(132, 30, 8, C.marronC)
    + P('M60,140 C50,110 62,82 100,82 C138,82 150,110 140,140Z', C.marron)
    + P('M80,140 C76,118 86,100 100,100 C114,100 124,118 120,140Z', C.marronC)
    + E(58, 106, 12, 22, C.marronS, 'transform="rotate(20 58 106)"') + E(142, 106, 12, 22, C.marronS, 'transform="rotate(-20 142 106)"')
    + E(72, 134, 18, 12, C.marron) + E(128, 134, 18, 12, C.marron) + E(72, 134, 9, 7, C.marronC) + E(128, 134, 9, 7, C.marronC)
    + O(100, 58, 40, C.marron) + E(100, 72, 18, 14, C.marronC) + E(100, 65, 8, 6, C.carbon)
    + T('M100,71 L100,77 M92,80 C96,84 104,84 108,80', C.carbon, 3.5)
    + ojo(84, 50, 5) + ojo(116, 50, 5);
}

function conejo() {
  return fondo() + sombra(100, 142, 50, 6)
    + E(82, 30, 11, 30, C.papel, 'transform="rotate(-10 82 30)"') + E(118, 30, 11, 30, C.papel, 'transform="rotate(10 118 30)"')
    + E(82, 32, 5, 22, C.chicle, 'transform="rotate(-10 82 32)"') + E(118, 32, 5, 22, C.chicle, 'transform="rotate(10 118 32)"')
    + P('M64,140 C54,112 70,90 100,90 C130,90 146,112 136,140Z', C.papel)
    + P('M120,96 C134,104 142,120 136,140 L118,140Z', C.papelS)
    + E(78, 136, 16, 8, C.papelS) + E(122, 136, 16, 8, C.papelS)
    + O(100, 72, 32, C.papel) + E(100, 84, 14, 10, C.papelS)
    + R(94, 86, 12, 9, '#fff', 2, `stroke="${C.papelS2}" stroke-width="1.5"`)
    + E(100, 80, 6, 4.5, C.chicleS) + E(78, 82, 7, 5, C.chicle, 'opacity="0.7"') + E(122, 82, 7, 5, C.chicle, 'opacity="0.7"')
    + ojo(86, 66, 5) + ojo(114, 66, 5);
}

function medusa() {
  const t = (x, d) => T(`M${x},76 C${x - 10 * d},92 ${x + 10 * d},106 ${x},120 C${x - 8 * d},130 ${x + 4 * d},138 ${x},144`, C.chicleS, 7);
  return fondo(76, 70, 92) + E(60, 30, 4, 4, '#fff', 'opacity="0.8"') + E(150, 110, 5, 5, '#fff', 'opacity="0.8"') + E(160, 96, 3, 3, '#fff', 'opacity="0.8"')
    + [68, 88, 112, 132].map((x, i) => t(x, i % 2 ? 1 : -1)).join('')
    + T('M80,78 C76,100 84,112 78,128 M120,78 C124,100 116,112 122,128', C.chicle, 10)
    + P('M46,78 C46,40 70,18 100,18 C130,18 154,40 154,78 C146,86 138,76 128,84 C118,76 110,86 100,80 C90,86 82,76 72,84 C62,76 54,86 46,78Z', C.chicle)
    + P('M66,38 C74,28 86,24 96,24 C86,30 76,38 72,48Z', '#fff', 'opacity="0.6"')
    + ojo(86, 56, 5) + ojo(114, 56, 5) + T('M94,66 C98,70 102,70 106,66', C.carbon, 3.5);
}

function abeja() {
  const cuerpo = 'M44,86 C44,62 74,52 106,56 C138,60 158,74 158,90 C158,108 132,118 100,116 C70,114 44,106 44,86Z';
  return fondo() + T('M60,66 C50,44 42,38 34,36 M74,60 C70,40 66,30 60,24', C.carbon, 5) + O(34, 36, 6, C.carbon) + O(60, 24, 6, C.carbon)
    + E(96, 40, 22, 30, '#F4FBFE', 'transform="rotate(-25 96 40)"') + E(124, 44, 18, 26, '#E3F3FB', 'transform="rotate(20 124 44)"')
    + P('M156,88 L176,92 L156,98Z', C.carbon)
    + P(cuerpo, C.calendula) + `<clipPath id="ab"><path d="${cuerpo}"/></clipPath>`
    + `<g clip-path="url(#ab)">${[90, 118, 146].map((x) => R(x, 40, 14, 90, C.carbon, 0, `transform="rotate(8 ${x} 85)"`)).join('')}${P('M40,100 C70,118 130,120 160,100 L160,130 L40,130Z', C.calendulaS, 'opacity="0.5"')}</g>`
    + T('M96,40 C88,30 86,20 88,14', 'none', 0)
    + ojo(64, 80, 5) + T('M56,96 C60,100 66,100 70,96', C.carbon, 3);
}

function oveja() {
  const lana = [[70, 74, 20], [92, 62, 22], [118, 62, 22], [140, 74, 20], [146, 96, 18], [124, 108, 20], [96, 110, 20], [70, 102, 20]];
  return fondo() + E(100, 138, 84, 10, C.suelo)
    + [74, 94, 116, 136].map((x) => R(x - 4, 108, 9, 32, C.carbon, 4)).join('')
    + lana.map(([x, y, r]) => O(x, y + 3, r, C.papelS)).join('') + lana.map(([x, y, r]) => O(x, y, r, C.papel)).join('') + E(106, 86, 40, 24, C.papel)
    + E(40, 70, 9, 5, '#4A403A', 'transform="rotate(-30 40 70)"') + E(72, 66, 9, 5, '#4A403A', 'transform="rotate(30 72 66)"')
    + E(56, 82, 18, 22, '#4A403A') + O(52, 62, 10, C.papel) + O(62, 60, 9, C.papel)
    + ojo(50, 80, 3.5) + ojo(64, 80, 3.5) + E(57, 96, 5, 3, C.chicleS);
}

function mono() {
  return fondo() + sombra(100, 142, 56, 6)
    + T('M136,120 C170,120 176,90 160,82 C148,76 144,92 154,96', C.marron, 9)
    + P('M66,140 C58,110 70,86 100,86 C130,86 142,110 134,140Z', C.marron) + E(100, 118, 20, 22, C.marronC)
    + T('M70,100 C56,116 62,134 76,136 M130,100 C144,116 138,134 124,136', C.marronS, 13)
    + O(54, 56, 16, C.marron) + O(146, 56, 16, C.marron) + O(54, 56, 9, C.marronC) + O(146, 56, 9, C.marronC)
    + O(100, 54, 40, C.marron)
    + P('M100,50 C92,36 70,38 70,56 C70,64 74,70 76,74 C76,90 88,96 100,96 C112,96 124,90 124,74 C126,70 130,64 130,56 C130,38 108,36 100,50Z', C.marronC)
    + O(98, 78, 2.5, C.marronS) + O(104, 78, 2.5, C.marronS) + T('M90,86 C96,91 106,91 112,86', C.carbon, 3.5)
    + ojo(88, 58, 5) + ojo(112, 58, 5);
}

function mano() {
  const dedo = (x, y, w, h, giro) => R(x, y, w, h, C.piel, w / 2, `transform="rotate(${giro} ${x + w / 2} ${y + h})"`);
  return fondo() + R(84, 124, 34, 26, C.cielo, 4)
    + dedo(64, 30, 18, 62, -14) + dedo(84, 14, 19, 74, -4) + dedo(105, 18, 19, 70, 5) + dedo(124, 34, 17, 58, 14)
    + dedo(56, 58, 19, 50, -42)
    + P('M66,82 C66,74 74,70 100,70 C126,70 136,76 136,88 L134,110 C132,122 122,130 108,130 L94,130 C78,130 68,120 66,108Z', C.piel)
    + P('M120,74 C132,76 136,80 136,88 L134,110 C132,122 122,130 112,130 C122,120 126,96 120,74Z', C.pielS, 'opacity="0.6"')
    + T('M82,100 C92,106 104,106 114,100', C.pielS, 4);
}

function moto() {
  const rueda = (x) => O(x, 112, 24, C.carbon) + O(x, 112, 12, C.gris) + O(x, 112, 5, C.grisS);
  return fondo() + sombra(100, 138, 80, 5) + rueda(46) + rueda(154)
    + T('M46,112 L80,86 M154,112 L136,62', C.grisS, 8)
    + R(84, 98, 50, 10, C.gris, 5) + T('M88,108 L58,104', C.grisS, 7)
    + P('M66,84 C72,70 96,66 116,70 L140,72 C146,74 146,84 140,88 L120,96 C110,100 84,100 72,96Z', C.mandarina)
    + P('M88,70 C96,62 116,62 120,70 L118,78 L90,78Z', C.mandarinaS)
    + P('M62,72 C70,64 88,64 92,70 L88,76 L64,78Z', C.carbon)
    + T('M134,62 L126,44 L112,42', C.carbon, 6) + E(146, 66, 8, 10, C.calendula) + R(118, 40, 14, 6, C.carbon, 3);
}

function pan() {
  return fondo() + sombra(100, 128, 76, 6)
    + `<g transform="rotate(-14 100 84)">${P('M24,92 C24,70 44,62 100,62 C156,62 176,70 176,92 C176,110 156,114 100,114 C44,114 24,110 24,92Z', '#D9963F')}`
    + P('M24,92 C30,108 60,114 100,114 C140,114 170,108 176,92 C170,104 140,110 100,110 C60,110 30,104 24,92Z', '#B87628')
    + [52, 82, 112, 142].map((x) => P(`M${x - 10},${84} C${x - 4},${72} ${x + 8},${70} ${x + 14},${74} C${x + 8},${80} ${x},${84} ${x - 10},${84}Z`, '#F1CD8C')).join('')
    + `</g>`;
}

function queso() {
  return fondo() + sombra(100, 136, 70, 6)
    + P('M30,74 L126,40 L170,70 L74,104Z', '#FFE08A')
    + P('M30,74 L74,104 L74,134 L30,104Z', C.calendula)
    + P('M74,104 L170,70 L170,100 L74,134Z', C.calendulaS)
    + E(52, 96, 7, 9, '#C9861A') + E(60, 118, 5, 6, '#C9861A') + E(100, 108, 8, 7, '#B57510') + E(136, 98, 6, 5, '#B57510') + E(150, 84, 4, 4, '#B57510')
    + E(110, 64, 10, 5, C.calendula) + E(84, 80, 6, 3, C.calendula);
}

function silla() {
  return fondo() + sombra(100, 142, 50, 6)
    + R(80, 84, 8, 54, C.marronS, 3) + R(128, 84, 8, 50, C.marronS, 3)
    + R(72, 30, 9, 64, C.marron, 4) + R(119, 30, 9, 64, C.marron, 4)
    + R(68, 26, 64, 14, C.marron, 6) + R(81, 50, 38, 7, C.marronC, 3) + R(81, 64, 38, 7, C.marronC, 3)
    + P('M72,86 L128,86 L144,100 L60,100Z', C.marronC, `stroke="${C.marronC}" stroke-width="4" stroke-linejoin="round"`)
    + R(58, 98, 88, 10, C.marron, 4)
    + R(60, 104, 9, 38, C.marron, 4) + R(135, 104, 9, 38, C.marron, 4);
}

export const LOTE2 = { PATO: pato, OSO: oso, CONEJO: conejo, MEDUSA: medusa, ABEJA: abeja, OVEJA: oveja, MONO: mono, MANO: mano, MOTO: moto, PAN: pan, QUESO: queso, SILLA: silla };

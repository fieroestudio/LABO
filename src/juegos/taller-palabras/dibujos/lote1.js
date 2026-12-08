import { C, E, O, P, R, T, fondo, sombra } from './estilo.js';

function cama() {
  return fondo(80, 68, 92) + sombra(100, 140, 80, 6)
    + R(26, 124, 8, 16, C.marronS, 2) + R(162, 124, 8, 16, C.marronS, 2)
    + R(22, 36, 20, 100, C.marron, 6) + O(32, 36, 10, C.marron)
    + R(34, 86, 132, 22, C.papel, 6) + R(34, 102, 132, 8, C.papelS, 2)
    + R(158, 74, 16, 62, C.marron, 6) + O(166, 74, 8, C.marron)
    + E(60, 77, 25, 13, C.papel) + E(64, 84, 18, 5, C.papelS)
    + P('M86,80 L160,80 C164,80 166,84 166,88 L166,116 C166,120 162,122 158,122 L94,122 C88,122 86,118 86,112Z', C.cobalto)
    + R(86, 80, 80, 12, C.cielo, 4) + R(86, 112, 80, 10, C.cobaltoS, 4)
    + [104, 124, 144].map((x) => O(x, 102, 4, C.cielo)).join('');
}

function pelota() {
  return fondo() + sombra(100, 140, 46, 7)
    + `<clipPath id="pe"><circle cx="100" cy="76" r="58"/></clipPath><g clip-path="url(#pe)">`
    + O(100, 76, 58, C.cobalto) + E(100, 76, 40, 60, C.papel) + E(100, 76, 22, 60, C.calendula) + E(100, 76, 6, 60, C.papel)
    + P('M128,18 C170,40 170,120 120,140 L200,150 L200,0Z', 'rgba(0,0,0,0.12)') + `</g>`
    + E(100, 20, 10, 5, C.papelS);
}

function vela() {
  const cuerpo = 'M88,58 L112,58 L112,136 L88,136Z';
  return fondo() + sombra(100, 140, 34, 6)
    + E(100, 136, 30, 7, C.cobalto) + R(70, 128, 60, 10, C.cobalto, 5)
    + `<clipPath id="ve"><path d="${cuerpo}"/></clipPath>` + P(cuerpo, C.papel)
    + `<g clip-path="url(#ve)">${[50, 74, 98, 122].map((y) => P(`M80,${y} L120,${y - 14} L120,${y - 4} L80,${y + 10}Z`, C.chicle)).join('')}${R(104, 50, 8, 90, 'rgba(0,0,0,0.08)')}</g>`
    + R(98, 46, 4, 14, C.carbon, 2)
    + P('M100,8 C112,24 116,36 112,42 C108,50 92,50 88,42 C84,36 90,22 100,8Z', C.mandarina)
    + P('M100,24 C106,32 108,38 106,42 C104,46 96,46 94,42 C92,38 95,32 100,24Z', C.calendula);
}

function seta() {
  return fondo(80, 68, 90) + `<ellipse cx="100" cy="138" rx="78" ry="10" fill="${C.suelo}"/>`
    + P('M84,78 C82,100 78,124 74,136 C90,142 110,142 126,136 C122,124 118,100 116,78Z', C.papel)
    + P('M108,80 C110,100 114,122 118,138 C122,138 124,137 126,136 C122,124 118,100 116,80Z', C.papelS)
    + P('M24,84 C24,44 60,18 100,18 C140,18 176,44 176,84 C150,92 50,92 24,84Z', C.mandarina)
    + P('M24,84 C50,92 150,92 176,84 C170,96 30,96 24,84Z', C.mandarinaS)
    + [[62, 46, 10], [100, 34, 8], [134, 50, 11], [86, 66, 7], [156, 72, 6], [42, 70, 6]].map(([x, y, r]) => E(x, y, r, r * 0.8, C.papel)).join('')
    + P('M40,140 C42,126 50,120 52,140Z M150,140 C152,124 160,122 162,140Z', C.hoja);
}

function lupa() {
  return fondo() + sombra(110, 140, 56, 6)
    + `<g transform="rotate(-40 128 108)">${R(118, 96, 20, 58, C.marron, 8)}${R(118, 96, 20, 10, C.marronS, 3)}</g>`
    + O(84, 66, 48, C.cobalto) + O(84, 66, 36, '#EAF6FC') + P('M60,52 C66,40 78,34 90,34 L88,42 C78,42 70,48 66,56Z', '#fff')
    + O(84, 66, 36, 'none').replace('fill="none"', 'fill="none" stroke="#C9E6F4" stroke-width="5"');
}

function ojoGrande() {
  const almendra = 'M24,82 C56,34 144,34 176,82 C144,128 56,128 24,82Z';
  return fondo(80, 66, 92)
    + T('M40,26 C70,6 130,6 160,26', C.marron, 9)
    + [[52, 52, 42, 36], [74, 42, 68, 24], [100, 38, 100, 20], [126, 42, 132, 24], [148, 52, 158, 36]].map(([x1, y1, x2, y2]) => T(`M${x1},${y1} L${x2},${y2}`, C.carbon, 6)).join('')
    + P(almendra, C.papel) + `<clipPath id="oj"><path d="${almendra}"/></clipPath>`
    + `<g clip-path="url(#oj)">${O(100, 80, 32, C.hoja)}${O(100, 80, 22, C.hojaS)}${O(100, 80, 14, C.carbon)}${O(110, 70, 6, '#fff')}${P('M20,82 C56,34 144,34 180,82 L180,30 L20,30Z', C.papelS)}${P('M20,82 C56,38 144,38 180,82 L180,30 L20,30Z', C.papel)}</g>`
    + T(almendra, C.carbon, 6);
}

function vaso() {
  const vidrio = 'M62,22 L138,22 L128,136 C127,140 124,142 120,142 L80,142 C76,142 73,140 72,136Z';
  return fondo() + sombra(100, 142, 44, 6)
    + P(vidrio, '#F4FBFE') + P('M68,62 L132,62 L127,134 C126,137 124,138 121,138 L79,138 C76,138 74,137 73,134Z', C.cielo)
    + E(100, 62, 32, 6, '#A6DAF2') + P('M76,30 L84,30 L80,126 L76,126Z', '#fff', 'opacity="0.9"')
    + T(vidrio, '#9FCFE6', 6) + E(100, 22, 38, 6, 'none', `stroke="#9FCFE6" stroke-width="6"`);
}

function regalo() {
  return fondo() + sombra(100, 142, 54, 6)
    + R(56, 72, 88, 68, C.cobalto, 4) + R(116, 72, 28, 68, C.cobaltoS, 4)
    + R(48, 56, 104, 22, C.cobalto, 4) + R(124, 56, 28, 22, C.cobaltoS, 4)
    + R(92, 56, 16, 84, C.calendula) + R(48, 62, 104, 10, C.calendula)
    + P('M100,56 C80,30 56,30 60,46 C62,56 84,58 100,56Z', C.calendula) + P('M100,56 C120,30 144,30 140,46 C138,56 116,58 100,56Z', C.calendula)
    + P('M100,56 C86,40 70,38 70,46 C72,52 88,56 100,56Z', C.calendulaS) + P('M100,56 C114,40 130,38 130,46 C128,52 112,56 100,56Z', C.calendulaS)
    + E(100, 55, 9, 8, C.calendulaS) + E(100, 54, 6, 5, C.calendula);
}

function corona() {
  const cuerpo = 'M40,120 L36,46 L70,80 L100,32 L130,80 L164,46 L160,120Z';
  return fondo() + sombra(100, 136, 64, 6)
    + P(cuerpo, C.calendula, `stroke="${C.calendula}" stroke-width="6" stroke-linejoin="round"`)
    + P('M100,32 L130,80 L164,46 L160,120 L118,120Z', C.calendulaS, 'opacity="0.45"')
    + R(36, 98, 128, 26, C.calendulaS, 4)
    + O(36, 44, 8, C.calendula) + O(100, 28, 9, C.calendula) + O(164, 44, 8, C.calendula)
    + O(66, 111, 7, C.cobalto) + E(100, 111, 9, 8, C.hoja) + O(134, 111, 7, C.chicle) + O(100, 66, 7, C.cielo);
}

function maleta() {
  return fondo() + sombra(100, 142, 48, 6)
    + R(82, 10, 6, 40, C.carbon, 3) + R(112, 10, 6, 40, C.carbon, 3) + R(78, 6, 44, 10, C.carbon, 5)
    + R(62, 44, 76, 90, C.cobalto, 12) + R(118, 44, 20, 90, C.cobaltoS, 10)
    + R(78, 52, 8, 74, C.cobaltoS, 4) + R(100, 52, 8, 74, C.cobaltoS, 4)
    + O(74, 138, 6, C.carbon) + O(126, 138, 6, C.carbon)
    + T('M64,62 C56,64 54,72 58,78', C.carbon, 4) + R(46, 76, 18, 24, C.calendula, 4) + O(55, 82, 3, C.calendulaS);
}

function cubo() {
  return fondo() + `<ellipse cx="100" cy="138" rx="80" ry="10" fill="#F1D9A0"/>`
    + T('M54,54 C54,6 146,6 146,54', C.cobalto, 7)
    + P('M50,52 L150,52 L136,136 C135,140 132,142 128,142 L72,142 C68,142 65,140 64,136Z', C.calendula)
    + P('M120,52 L150,52 L136,136 C135,140 132,142 128,142 L116,142Z', C.calendulaS, 'opacity="0.55"')
    + P('M54,76 L146,76 L143,94 L57,94Z', C.hoja)
    + E(100, 52, 50, 11, C.calendulaS) + E(100, 54, 44, 8, '#C9861A')
    + O(54, 54, 5, C.cobaltoS) + O(146, 54, 5, C.cobaltoS);
}

function camisa() {
  const cuerpo = 'M74,18 L88,12 C92,22 108,22 112,12 L126,18 L150,28 C158,32 162,40 162,50 L168,130 L148,132 L140,66 L140,142 L60,142 L60,66 L52,132 L32,130 L38,50 C38,40 42,32 50,28Z';
  return fondo() + P(cuerpo, C.cielo)
    + R(32, 120, 20, 14, '#4FA6D3', 3) + R(148, 120, 20, 14, '#4FA6D3', 3)
    + P('M140,66 L140,142 L124,142 L124,40Z', '#5AB2DD')
    + R(97, 22, 6, 120, '#4FA6D3')
    + P('M88,12 C92,22 100,26 100,26 L84,40 L74,18Z', C.papel) + P('M112,12 C108,22 100,26 100,26 L116,40 L126,18Z', C.papel)
    + [46, 66, 86, 106, 126].map((y) => O(100, y, 4, C.papel)).join('')
    + R(112, 58, 20, 18, '#5AB2DD', 3);
}

export const LOTE1 = { CAMA: cama, PELOTA: pelota, VELA: vela, SETA: seta, LUPA: lupa, OJO: ojoGrande, VASO: vaso, REGALO: regalo, CORONA: corona, MALETA: maleta, CUBO: cubo, CAMISA: camisa };

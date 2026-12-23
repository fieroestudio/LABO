// APROBADOS por Adrian el 22/12/2026 (hoja v3, 10 dibujos): dibujos nuevos para ampliar LA PRIMERA LETRA (22/12/2026). Mismo estilo plano; usa los ayudantes de dibujos/estilo.js.
import { C, E, O, P, R, T, fondo, ojo, sombra } from './estilo.js';

function hucha() {
  const cuerpo = 'M48,92 C48,62 74,46 106,46 C140,46 162,66 162,94 C162,118 140,132 106,132 C74,132 48,118 48,92Z';
  return fondo() + sombra(104, 142, 56, 6)
    + R(66, 116, 16, 24, C.chicleS, 5) + R(128, 116, 16, 24, C.chicleS, 5)
    + T('M162,90 C174,86 176,98 168,100 C162,102 164,92 172,90', C.chicleS, 4)
    + P(cuerpo, C.chicle)
    + P('M70,58 L62,36 L86,50Z', C.chicleS, `stroke="${C.chicleS}" stroke-width="4" stroke-linejoin="round"`)
    + R(84, 116, 16, 24, C.chicle, 5) + R(110, 116, 16, 24, C.chicle, 5)
    + E(46, 94, 12, 15, C.chicleS) + E(42, 89, 2.5, 4, C.carbon) + E(42, 100, 2.5, 4, C.carbon)
    + ojo(70, 78, 5)
    + R(94, 46, 30, 7, C.carbon, 3.5)
    + E(109, 30, 14, 14, C.calendula) + E(109, 30, 8, 8, C.calendulaS);
}

function hormiga() {
  const pata = (d) => T(d, C.carbon, 5);
  return fondo() + E(100, 132, 86, 9, C.suelo)
    + pata('M84,96 L70,112 L62,130') + pata('M96,98 L96,116 L90,132') + pata('M104,96 L118,112 L126,130')
    + E(146, 92, 30, 22, C.carbon) + E(140, 84, 9, 6, '#4A403B')
    + E(102, 92, 13, 11, C.carbon)
    + O(64, 84, 20, C.carbon)
    + T('M56,68 C50,52 42,44 32,42', C.carbon, 4) + T('M66,66 C66,50 62,40 54,34', C.carbon, 4)
    + O(32, 42, 4, C.carbon) + O(54, 34, 4, C.carbon)
    + ojo(56, 82, 5);
}

function hueso() {
  const b = (cx, cy) => O(cx, cy, 15, C.papel);
  return fondo() + sombra(100, 136, 60, 6)
    + `<g transform="rotate(-24 100 80)">`
    + R(52, 68, 96, 24, C.papel, 6)
    + b(48, 66) + b(48, 94) + b(152, 66) + b(152, 94)
    + R(56, 84, 88, 8, C.papelS, 4)
    + E(44, 60, 6, 4, '#fff') + `</g>`;
}

function helicoptero() {
  return fondo() + E(100, 138, 70, 7, C.sombra)
    + T('M62,120 L150,120', C.grisS, 6) + T('M80,106 L76,120 M128,106 L132,120', C.grisS, 5)
    + P('M138,78 L182,66 L182,80 L140,96Z', C.cobaltoS)
    + P('M176,50 L186,50 L186,86 L176,86Z', C.cobaltoS) + O(181, 68, 4, C.gris)
    + P('M54,86 C54,64 74,52 100,52 C126,52 146,64 146,88 C146,104 130,112 100,112 C70,112 54,104 54,86Z', C.cobalto)
    + P('M60,84 C60,68 72,60 88,60 L92,86Z', C.cielo) + P('M66,72 C68,66 74,63 80,62', '#fff', 'opacity="0.7"')
    + R(96, 40, 8, 14, C.grisS, 2) + R(24, 34, 152, 8, C.carbon, 4);
}

function volcan() {
  const monte = 'M24,138 L78,46 L122,46 L176,138Z';
  return fondo()
    + E(76, 30, 16, 12, C.gris) + E(94, 22, 18, 14, C.gris) + E(114, 16, 16, 12, C.grisS) + E(132, 12, 12, 9, C.gris)
    + P(monte, C.marron) + P('M100,46 L122,46 L176,138 L126,138Z', C.marronS)
    + P('M76,48 L124,48 C126,56 118,58 116,66 C114,74 106,70 104,80 C102,90 94,86 94,76 C94,66 86,66 84,60 C82,54 74,56 76,48Z', C.mandarina)
    + P('M84,46 C90,38 110,38 116,46Z', C.calendula)
    + E(100, 140, 84, 7, C.hojaS);
}

function ventana() {
  return fondo()
    + R(42, 20, 116, 112, C.papel, 4)
    + R(52, 30, 96, 92, C.cielo)
    + E(116, 58, 18, 8, '#fff') + E(104, 62, 12, 6, '#fff') + O(70, 48, 10, C.calendula)
    + R(96, 30, 8, 92, C.papel) + R(52, 72, 96, 8, C.papel)
    + R(34, 128, 132, 10, C.papelS, 3)
    + P('M38,14 L74,14 C66,50 66,90 58,128 L38,128Z', C.chicle) + P('M162,14 L126,14 C134,50 134,90 142,128 L162,128Z', C.chicle)
    + R(30, 10, 140, 8, C.marron, 4);
}

function raton() {
  return fondo() + sombra(100, 140, 54, 6)
    + T('M136,128 C166,132 178,112 168,100 C160,92 170,82 180,86', C.chicleS, 5)
    + O(58, 44, 28, C.gris) + O(142, 44, 28, C.gris) + O(58, 44, 18, C.chicle) + O(142, 44, 18, C.chicle)
    + P('M66,138 C60,110 74,92 100,92 C126,92 140,110 134,138Z', C.gris)
    + E(100, 122, 18, 16, C.papel)
    + R(76, 130, 18, 10, C.grisS, 5) + R(106, 130, 18, 10, C.grisS, 5)
    + E(100, 72, 38, 32, C.gris)
    + ojo(86, 66, 6) + ojo(114, 66, 6)
    + O(100, 86, 6, C.chicleS)
    + T('M92,88 L60,82 M92,92 L60,96 M108,88 L140,82 M108,92 L140,96', C.carbon, 3)
    + T('M96,96 C98,100 102,100 104,96', C.carbon, 3);
}

function rueda() {
  return fondo() + sombra(100, 144, 56, 5)
    + O(100, 78, 62, C.carbon) + O(100, 78, 50, '#3D3430')
    + O(100, 78, 34, C.gris) + O(100, 78, 26, C.grisS) + O(100, 78, 9, C.gris)
    + [0, 1, 2, 3, 4].map((i) => { const a = (i * 2 * Math.PI) / 5 - Math.PI / 2; return O((100 + 17 * Math.cos(a)).toFixed(1), (78 + 17 * Math.sin(a)).toFixed(1), 3.5, C.gris); }).join('')
    + [...Array(16)].map((_, i) => { const a = (i * Math.PI) / 8; const x = 100 + 57 * Math.cos(a), y = 78 + 57 * Math.sin(a); return `<rect x="${(x - 4).toFixed(1)}" y="${(y - 7).toFixed(1)}" width="8" height="14" rx="2" fill="#4A403B" transform="rotate(${(a * 180 / Math.PI).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('');
}

function leon() {
  const melena = [...Array(14)].map((_, i) => { const a = (i * 2 * Math.PI) / 14; return O((100 + 50 * Math.cos(a)).toFixed(1), (74 + 48 * Math.sin(a)).toFixed(1), 18, i % 2 ? C.mandarinaS : C.mandarina); }).join('');
  return fondo() + melena + O(100, 74, 50, C.mandarina)
    + O(66, 42, 12, C.calendulaS) + O(134, 42, 12, C.calendulaS)
    + O(100, 78, 40, C.calendula)
    + E(100, 96, 20, 15, C.papel)
    + P('M90,84 L110,84 L100,94Z', C.marronS, `stroke="${C.marronS}" stroke-width="5" stroke-linejoin="round"`)
    + T('M100,94 L100,100 M100,100 C96,105 90,105 88,101 M100,100 C104,105 110,105 112,101', C.carbon, 3.5)
    + ojo(84, 66, 5) + ojo(116, 66, 5);
}

function limon() {
  const fruta = 'M34,80 C40,72 46,70 52,70 C64,44 120,44 132,70 C138,70 144,72 150,80 C144,88 138,90 132,90 C120,116 64,116 52,90 C46,90 40,88 34,80Z';
  return fondo() + sombra(104, 134, 60, 6)
    + P(fruta, '#FBE04A')
    + P('M132,70 C138,70 144,72 150,80 C144,88 138,90 132,90 C124,106 108,112 92,112 C114,104 126,88 122,62 C126,64 130,66 132,70Z', C.calendula)
    + E(74, 66, 12, 5, '#FFF3B0', 'transform="rotate(-16 74 66)"')
    + P('M92,48 C98,32 116,26 128,30 C120,44 106,50 92,48Z', C.hoja)
    + O(150, 112, 26, C.calendula) + O(150, 112, 21, '#FFF3B0')
    + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4; const x = 150 + 13 * Math.cos(a + 0.39), y = 112 + 13 * Math.sin(a + 0.39); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="3.6" fill="#FBE04A" transform="rotate(${((a + 0.39) * 180 / Math.PI).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('')
    + O(150, 112, 3, '#FFF3B0');
}

export const LOTE8 = { HUCHA: hucha, HORMIGA: hormiga, HUESO: hueso, HELICOPTERO: helicoptero, VOLCAN: volcan, VENTANA: ventana, RATON: raton, RUEDA: rueda, LEON: leon, LIMON: limon };

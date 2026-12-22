// LABO — dibujos planos del Taller (estilo aprobado por Adrian el 07/12/2026): DADO, HUEVO, VACA, JIRAFA y GATO gris, más la
// paleta propia de estos dibujos (fuera de `PALETA` y de tokens.css: nunca tomate ni otro rojo). Caja 200 × 150, solo rellenos.
export const C = {
  cobalto: '#2F5BD3', cobaltoS: '#2347A8',
  papel: '#FFFDF8', papelS: '#E6DCC8', papelS2: '#CFC2A8',
  carbon: '#2A2320', calendula: '#F5B82E', calendulaS: '#D99A14', mandarina: '#F2833A', mandarinaS: '#C9642A',
  chicle: '#F39BB8', chicleS: '#D9789A', hoja: '#3E9A5C', hojaS: '#2E7A47', cielo: '#6EC1EA',
  marron: '#9C6535', marronC: '#E3BC8A', piel: '#F3C9A2', pielS: '#DCA77C', gris: '#A7A9AC', grisS: '#7E8085', ciruela: '#8E5BC9', marronS: '#76491F', fondo: '#DCEFF8', suelo: '#C7E3B5', sombra: '#B9CFD9',
};
export const fondo = (cy = 78, r = 70, rx = r) => `<ellipse cx="100" cy="${cy}" rx="${rx}" ry="${r}" fill="${C.fondo}"/>`;
export const sombra = (cx, cy, rx, ry = 6) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.sombra}"/>`;
export const ojo = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.carbon}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`;

// Ayudantes de trazado de los dibujos (cada uno devuelve un trozo de SVG): trazado relleno, rectángulo, círculo, elipse y línea.
export const P = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
export const R = (x, y, w, h, f, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra}/>`;
export const O = (cx, cy, r, f) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/>`;
export const E = (cx, cy, rx, ry, f, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${extra}/>`;
export const T = (d, color, w, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

// DADO: cubo en perspectiva, caras con dos tonos, esquinas redondeadas y puntos en cada cara.
function dado() {
  const cara = (pts, fill) => `<polygon points="${pts}" fill="${fill}" stroke="${fill}" stroke-width="10" stroke-linejoin="round"/>`;
  const pips = (m, lista, r) => `<g transform="matrix(${m})">${lista.map(([s, t]) => `<circle cx="${s}" cy="${t}" r="${r}" fill="${C.carbon}"/>`).join('')}</g>`;
  return fondo() + sombra(100, 136, 62, 8)
    + cara('100,22 158,46 100,70 42,46', C.papel)
    + cara('42,46 100,70 100,132 42,108', C.papelS)
    + cara('100,70 158,46 158,108 100,132', C.papelS2)
    + pips('58,-24,58,24,42,46', [[0.5, 0.5]], 0.13)
    + pips('58,24,0,62,42,46', [[0.28, 0.28], [0.72, 0.72]], 0.11)
    + pips('58,-24,0,62,100,70', [[0.26, 0.26], [0.5, 0.5], [0.74, 0.74]], 0.1);
}

// HUEVO: de pie, con la sombra a la derecha y un brillo.
function huevo() {
  const forma = 'M100,16 C134,16 156,68 156,98 C156,128 131,144 100,144 C69,144 44,128 44,98 C44,68 66,16 100,16Z';
  return fondo() + sombra(100, 142, 50, 7)
    + `<clipPath id="hv"><path d="${forma}"/></clipPath>`
    + `<path d="${forma}" fill="${C.papelS}"/>`
    + `<g clip-path="url(#hv)"><ellipse cx="88" cy="84" rx="62" ry="70" fill="${C.papel}"/></g>`
    + `<ellipse cx="76" cy="56" rx="8" ry="15" transform="rotate(20 76 56)" fill="#fff"/>`;
}

// VACA: de lado, blanca con manchas negras, morro rosa, cuernos, ubre y cola.
function vaca() {
  const cuerpo = 'M58,58 C70,48 140,46 156,56 C170,64 170,98 158,106 C140,114 72,114 60,106 C48,98 48,66 58,58Z';
  return fondo(78, 70, 96) + `<ellipse cx="100" cy="140" rx="90" ry="12" fill="${C.suelo}"/>`
    // patas de atrás (más oscuras)
    + [[70, 104], [146, 104]].map(([x, y]) => `<rect x="${x}" y="${y}" width="13" height="32" rx="4" fill="${C.papelS}"/><rect x="${x}" y="${y + 26}" width="13" height="8" rx="2" fill="${C.carbon}"/>`).join('')
    // cola
    + `<path d="M162,66 C176,74 176,92 172,104" fill="none" stroke="${C.papelS}" stroke-width="6" stroke-linecap="round"/><ellipse cx="172" cy="108" rx="6" ry="9" fill="${C.carbon}"/>`
    + `<path d="${cuerpo}" fill="${C.papel}"/>`
    + `<clipPath id="vc"><path d="${cuerpo}"/></clipPath><g clip-path="url(#vc)" fill="${C.carbon}">`
    + `<path d="M96,44 C112,46 124,58 118,72 C112,84 94,80 88,68 C84,58 86,46 96,44Z"/><path d="M140,80 C152,76 170,84 168,100 C164,114 142,112 136,100 C132,92 132,84 140,80Z"/><ellipse cx="74" cy="100" rx="12" ry="9"/></g>`
    // ubre
    + `<path d="M120,108 C122,120 140,120 142,108Z" fill="${C.chicle}"/>`
    // patas de delante
    + [[82, 104], [132, 104]].map(([x, y]) => `<rect x="${x}" y="${y}" width="13" height="32" rx="4" fill="${C.papel}"/><rect x="${x}" y="${y + 26}" width="13" height="8" rx="2" fill="${C.carbon}"/>`).join('')
    // cuello y cabeza
    + `<path d="M56,60 C60,52 70,50 76,56 L72,92 C64,96 54,90 54,80Z" fill="${C.papel}"/>`
    + `<g transform="translate(2 16)">`
    + `<path d="M30,34 C30,22 38,14 50,16 C62,18 70,26 68,40 L64,66 C62,74 56,78 48,78 L40,78 C32,78 28,72 28,64Z" fill="${C.papel}"/>`
    + `<path d="M20,36 C10,34 6,42 12,46 C18,50 28,46 30,40Z" fill="${C.papel}"/><path d="M18,39 C13,39 12,43 16,44 C20,45 25,43 26,41Z" fill="${C.chicle}"/>`
    + `<path d="M66,38 C76,34 82,40 78,46 C74,50 66,48 64,44Z" fill="${C.papel}"/>`
    + `<path d="M36,18 C34,10 36,4 42,2 C40,8 42,12 44,16Z" fill="${C.calendula}"/><path d="M58,18 C62,10 62,4 58,0 C64,4 66,12 62,20Z" fill="${C.calendula}"/>`
    + `<path d="M44,26 C52,22 60,26 60,34 C56,38 48,38 44,34Z" fill="${C.carbon}"/>`
    + `<ellipse cx="47" cy="70" rx="22" ry="14" fill="${C.chicle}"/><ellipse cx="40" cy="70" rx="3.5" ry="5" fill="${C.chicleS}"/><ellipse cx="54" cy="70" rx="3.5" ry="5" fill="${C.chicleS}"/>`
    + ojo(40, 46, 4.5) + ojo(58, 46, 4.5) + `</g>`;
}

// JIRAFA: de lado, cuello largo, manchas, cuernecillos.
function jirafa() {
  const cuerpo = 'M84,82 C96,74 146,74 160,82 C170,88 170,108 160,112 C146,118 98,118 86,112 C76,106 76,88 84,82Z';
  const cuello = 'M80,98 L66,30 C64,22 76,18 80,26 L104,88Z';
  const manchas = (id) => `<g clip-path="url(#${id})" fill="${C.marron}">${[[94, 86, 9], [116, 90, 10], [140, 86, 9], [104, 106, 8], [130, 108, 9], [154, 100, 7], [74, 44, 6], [82, 62, 7], [92, 80, 6], [70, 32, 4]].map(([x, y, r]) => `<rect x="${x - r}" y="${y - r * 0.8}" width="${2 * r}" height="${1.6 * r}" rx="${r * 0.5}" transform="rotate(12 ${x} ${y})"/>`).join('')}</g>`;
  return fondo(78, 70) + `<ellipse cx="112" cy="142" rx="70" ry="9" fill="${C.suelo}"/>`
    + [[92, 108], [148, 108]].map(([x, y]) => `<rect x="${x}" y="${y}" width="10" height="34" rx="4" fill="${C.calendulaS}"/>`).join('')
    + `<path d="M162,88 C172,92 174,104 172,112" fill="none" stroke="${C.calendulaS}" stroke-width="5" stroke-linecap="round"/><ellipse cx="172" cy="114" rx="4" ry="7" fill="${C.marron}"/>`
    + `<clipPath id="jc"><path d="${cuerpo}"/><path d="${cuello}"/></clipPath>`
    + `<path d="${cuello}" fill="${C.calendula}"/><path d="${cuerpo}" fill="${C.calendula}"/>` + manchas('jc')
    + [[102, 108], [136, 108]].map(([x, y]) => `<rect x="${x}" y="${y}" width="10" height="34" rx="4" fill="${C.calendula}"/><rect x="${x}" y="${y + 28}" width="10" height="6" rx="2" fill="${C.marronS}"/>`).join('')
    // crin
    + `<path d="M80,26 L104,86 L110,84 L86,24Z" fill="${C.marron}"/>`
    // cabeza
    + `<rect x="60" y="2" width="5" height="14" rx="2.5" fill="${C.marron}"/><circle cx="62.5" cy="3" r="4.5" fill="${C.marronS}"/><rect x="72" y="2" width="5" height="14" rx="2.5" fill="${C.marron}"/><circle cx="74.5" cy="3" r="4.5" fill="${C.marronS}"/>`
    + `<path d="M84,20 C94,14 100,20 96,26 C92,28 86,26 84,22Z" fill="${C.calendulaS}"/>`
    + `<path d="M56,22 C56,12 66,10 76,12 C86,14 88,24 84,32 L50,42 C42,44 36,40 38,34 C40,28 50,26 56,22Z" fill="${C.calendula}"/>`
    + `<ellipse cx="44" cy="37" rx="9" ry="7" fill="${C.calendulaS}"/><circle cx="41" cy="36" r="1.8" fill="${C.marronS}"/>`
    + ojo(66, 22, 4);
}

// GATO plano: sentado, de frente, con rayas, bigotes gruesos.
function gato(c1 = C.mandarina, c2 = C.mandarinaS) {
  return fondo() + sombra(100, 142, 52, 7)
    + `<path d="M138,128 C170,128 178,104 166,92 C162,88 156,92 160,98 C166,108 158,118 138,118Z" fill="${c2}"/>`
    + `<path d="M62,140 C56,114 64,82 100,80 C136,82 144,114 138,140Z" fill="${c1}"/>`
    + `<path d="M84,140 C82,120 90,104 100,104 C110,104 118,120 116,140Z" fill="${C.papel}"/>`
    + `<rect x="74" y="128" width="20" height="14" rx="7" fill="${C.papel}"/><rect x="106" y="128" width="20" height="14" rx="7" fill="${C.papel}"/>`
    + `<path d="M58,40 L54,4 L84,22Z" fill="${c1}"/><path d="M142,40 L146,4 L116,22Z" fill="${c1}"/>`
    + `<path d="M62,32 L60,14 L76,24Z" fill="${C.chicle}"/><path d="M138,32 L140,14 L124,24Z" fill="${C.chicle}"/>`
    + `<ellipse cx="100" cy="54" rx="48" ry="40" fill="${c1}"/>`
    + `<path d="M90,16 L94,30 L98,16Z M102,16 L106,30 L110,16Z" fill="${c2}"/>`
    + `<path d="M52,50 L64,52 L52,58Z M148,50 L136,52 L148,58Z" fill="${c2}"/>`
    + `<ellipse cx="100" cy="72" rx="20" ry="14" fill="${C.papel}"/>`
    + `<ellipse cx="80" cy="50" rx="8" ry="10" fill="${C.hoja}"/><ellipse cx="80" cy="51" rx="3.5" ry="8" fill="${C.carbon}"/><circle cx="82" cy="46" r="2.2" fill="#fff"/>`
    + `<ellipse cx="120" cy="50" rx="8" ry="10" fill="${C.hoja}"/><ellipse cx="120" cy="51" rx="3.5" ry="8" fill="${C.carbon}"/><circle cx="122" cy="46" r="2.2" fill="#fff"/>`
    + `<path d="M93,64 L107,64 L100,72Z" fill="${C.chicleS}" stroke="${C.chicleS}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M100,72 L100,78 M100,78 C96,82 90,82 88,78 M100,78 C104,82 110,82 112,78" fill="none" stroke="${C.carbon}" stroke-width="3.5" stroke-linecap="round"/>`
    + [[-1, 66], [-1, 74], [1, 66], [1, 74]].map(([s, y]) => `<path d="M${100 + s * 22},${y} L${100 + s * 56},${y + (y === 66 ? -6 : 4)}" stroke="${C.carbon}" stroke-width="4" stroke-linecap="round"/>`).join('');
}

export const DIBUJOS = { DADO: dado, HUEVO: huevo, VACA: vaca, JIRAFA: jirafa, GATO_GRIS: () => gato(C.gris, C.grisS) };

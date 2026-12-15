// Texto y preguntas de la página para profesoras. Solo datos: sin DOM ni guardado.
// Las preguntas van dentro de la tarjeta del juego al que se refieren.
// Tipos: 'uno' (marcar una), 'varias' (marcar las que quieras), 'texto' (opcional).

// Tres campos del formulario de Google de Adrian (orden de las preguntas del formulario).
export const FORMULARIO = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLSevgGFc6TX34Hmw3GiGXbNl7gtw6chp4INHXVv5hfA75NQlJg/formResponse',
  codigo: 'entry.722482074',
  nombre: 'entry.1322295547',
  respuestas: 'entry.1805645884',
};

export const JUEGOS = [
  { id: 'tren', area: 'numeros', titulo: 'Tren de decenas',
    texto: 'Montar un número con vagones de diez y vagones sueltos; cambio de decena (29 → 30) y pasar de 100.',
    preguntas: [{ id: 'hasta', tipo: 'uno', texto: '¿Hasta qué número se llega en 1º?', opciones: ['50', '99', '100', 'Más de 100'] }] },
  { id: 'sumas', area: 'numeros', titulo: 'Sube y baja',
    texto: 'Sumas y alguna resta pasando pasajeros a un vagón, de uno en uno.', preguntas: [] },
  { id: 'robot', area: 'numeros', titulo: 'Robot',
    texto: 'Poner flechas en orden para llevar al robot hasta la meta, con obstáculos en los niveles altos.',
    preguntas: [{ id: 'izqder', tipo: 'uno', texto: 'Izquierda y derecha a los 6 años', opciones: ['Lo dominan', 'Cuesta a muchos', 'Depende del niño'] }] },
  { id: 'intruso', area: 'numeros', titulo: 'El intruso',
    texto: 'Varias fichas con números de la misma familia (parejas, pares, decenas…) menos una: se arrastra al hueco.', preguntas: [] },
  { id: 'taller', area: 'letras', titulo: 'Taller de palabras',
    texto: 'Formar la palabra de un dibujo arrastrando letras a sus huecos.', preguntas: [] },
  { id: 'completa', area: 'letras', titulo: 'Completa la palabra',
    texto: 'Una palabra con una letra que falta; el niño elige la que la completa.', preguntas: [] },
  { id: 'eco', area: 'musica', titulo: 'Eco de ritmos',
    texto: 'Suena una secuencia de sonidos y el niño la repite.', preguntas: [] },
  { id: 'collar', area: 'musica', titulo: 'Collar de sonidos',
    texto: 'Una cadena de sonidos que crece de uno en uno, y el niño la repite entera.', preguntas: [] },
  { id: 'crear', area: 'crear', titulo: 'Monstruos, Brocha y Mesa',
    texto: 'Montar y pintar un monstruo, o componer figuras con recortes sobre una mesa.', preguntas: [] },
];

const IDEAS = [
  ['Balanza y ábaco', 'Números con equilibrio y cuentas.'],
  ['Sílabas', 'Formar palabras con sílabas.'],
  ['Caja de ritmos', 'Componer un ritmo propio.'],
  ['Escribe y aparece', 'Escribir una palabra y ver su dibujo.'],
  ['Parejas', 'Unir dibujo con palabra o cantidad con número.'],
  ['La sombra', 'Componer una figura con piezas.'],
];

export const PLANEADOS = {
  id: 'planeados',
  titulo: 'Ideas planeadas',
  items: IDEAS,
  preguntas: [{ id: 'utiles', tipo: 'varias', texto: '¿Cuáles os parecen más útiles?', opciones: IDEAS.map(([nombre]) => nombre) }],
};

export const FINAL = {
  id: 'final',
  titulo: 'Tu consejo',
  preguntas: [
    { id: 'consejo', tipo: 'texto', texto: '¿Qué actividad, juego o idea nos aconsejas?' },
    { id: 'nombre', tipo: 'texto', texto: 'Tu nombre o iniciales (opcional)', corta: true },
  ],
};

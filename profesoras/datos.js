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

const CONSEJO = { id: 'consejo', tipo: 'texto', texto: '¿Algún consejo sobre este juego? (opcional)' };

// `practica`: qué trabaja el niño. `juega`: cómo se juega.
const BASE = [
  { id: 'tren', area: 'numeros', titulo: 'Tren de decenas',
    practica: 'Decenas y unidades, el cambio de decena (29 → 30) y pasar de 100.',
    juega: 'Se pide un número y el niño monta el tren arrastrando vagones de diez y vagones sueltos hasta completarlo. También hay retos de leer el número y de «uno más».',
    preguntas: [{ id: 'hasta', tipo: 'uno', texto: '¿Hasta qué número se llega en 1º?', opciones: ['50', '99', '100', 'Más de 100'] }] },
  { id: 'sumas', area: 'numeros', titulo: 'Sube y baja',
    practica: 'Sumar y alguna resta pequeñas, contando de uno en uno.',
    juega: 'Hay pasajeros esperando y un vagón. El niño arrastra pasajeros al vagón (sumar) o los saca (restar) hasta llegar al número pedido.', preguntas: [] },
  { id: 'robot', area: 'numeros', titulo: 'Robot',
    practica: 'Orientación (arriba, abajo, izquierda, derecha), orden de pasos y pensar antes de actuar.',
    juega: 'El niño coloca flechas en orden para llevar al robot hasta la meta y pulsa PLAY. Hay niveles con obstáculos. Las flechas son fijas: arriba es siempre arriba.',
    preguntas: [{ id: 'izqder', tipo: 'uno', texto: 'Izquierda y derecha a los 6 años', opciones: ['Lo dominan', 'Cuesta a muchos', 'Depende del niño'] }] },
  { id: 'intruso', area: 'numeros', titulo: 'El intruso',
    practica: 'Clasificar números por familias: parejas, pares, decenas, pasar de 100.',
    juega: 'Salen varias fichas con números; todas son de la misma familia menos una. El niño arrastra la que sobra al hueco.', preguntas: [] },
  { id: 'taller', area: 'letras', titulo: 'Taller de palabras',
    practica: 'Escribir palabras letra a letra y asociarlas a su dibujo.',
    juega: 'Aparece un dibujo y el niño arrastra las letras a sus huecos para formar la palabra. Si lo pide, la palabra suena con la voz del dispositivo.', preguntas: [] },
  { id: 'completa', area: 'letras', titulo: 'Completa la palabra',
    practica: 'Leer la palabra entera y fijarse en qué letra falta.',
    juega: 'Una palabra sin dibujo con una letra que falta. El niño elige entre varias letras la que la completa.', preguntas: [] },
  { id: 'eco', area: 'musica', titulo: 'Eco de ritmos',
    practica: 'Atención y memoria de secuencias de sonidos.',
    juega: 'Suena una secuencia con un instrumento (tambor, xilófono…) y el niño la repite tocando. Todo se entiende sin sonido salvo este juego, que avisa de que hay que subir el volumen.', preguntas: [] },
  { id: 'collar', area: 'musica', titulo: 'Collar de sonidos',
    practica: 'Memoria de secuencias cada vez más largas.',
    juega: 'Una cadena de sonidos que crece de uno en uno: el niño repite la cadena entera y añade el siguiente.',
    preguntas: [{ id: 'cuantos', tipo: 'uno', texto: 'Sonidos seguidos que recuerda un niño de 6 años (Eco y Collar)', opciones: ['3', '4-5', '6-7', 'Más'] }] },
  { id: 'crear', area: 'crear', titulo: 'Monstruos, Brocha y Mesa',
    practica: 'Creatividad, formas, colores y motricidad fina.',
    juega: 'El niño monta un monstruo con cuerpos, ojos y bocas y lo pinta con una brocha gorda, o compone figuras con recortes sobre una mesa. Lo que crea se guarda en la nevera.', preguntas: [] },
];

export const JUEGOS = BASE.map((j) => ({ ...j, preguntas: [...j.preguntas, CONSEJO] }));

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

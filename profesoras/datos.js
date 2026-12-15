// Texto y preguntas de la página para profesoras. Solo datos: sin DOM ni guardado.
// Tipos de pregunta: 'uno' (marcar una), 'varias' (marcar las que quieras), 'texto' (opcional).

const UTIL = { id: 'util', tipo: 'uno', texto: '¿Te parece útil en 1º?', opciones: ['Mucho', 'Algo', 'Poco'] };
const MAS = { id: 'mas', tipo: 'texto', texto: '¿Algo más sobre este juego?' };

// Tres campos del formulario de Google de Adrian (orden de las preguntas del formulario).
export const FORMULARIO = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLSevgGFc6TX34Hmw3GiGXbNl7gtw6chp4INHXVv5hfA75NQlJg/formResponse',
  codigo: 'entry.722482074',
  nombre: 'entry.1322295547',
  respuestas: 'entry.1805645884',
};

export const SOBRE_TI = [
  { id: 'nombre', tipo: 'texto', texto: 'Tu nombre o iniciales', corta: true },
  { id: 'curso', tipo: 'uno', texto: '¿Qué curso das?', opciones: ['Infantil 5 años', '1º de primaria', '2º de primaria', 'Otro'] },
];

export const GENERAL = {
  id: 'general',
  titulo: 'Cómo está pensada',
  texto: 'Tandas cortas con final (3, 5 u 8 retos). Si el niño falla, la pieza vuelve sola: sin rojo, sin cruz y sin sonido feo. Solo hay una pista tras dos fallos seguidos. Sin puntos, rachas, monedas ni premios. Todo en mayúsculas.',
  preguntas: [
    { id: 'tanda', tipo: 'uno', texto: 'Tandas de 5 retos', opciones: ['Cortas', 'Bien', 'Largas'] },
    { id: 'premios', tipo: 'uno', texto: 'Sin puntos ni premios', opciones: ['Bien así', 'Echarán algo de menos', 'No sé'] },
    { id: 'mayusculas', tipo: 'uno', texto: 'Solo mayúsculas', opciones: ['Bien', 'También minúsculas', 'Depende del momento del curso'] },
  ],
};

export const JUEGOS = [
  {
    id: 'tren', area: 'numeros', titulo: 'Tren de decenas', puerta: 'Números y lógica',
    texto: 'Se pide un número y el niño monta el tren con vagones de diez y vagones sueltos. También hay retos de leer el número y de «uno más», con el cambio de decena (29 → 30), contar de diez en diez y pasar de 100.',
    preguntas: [
      UTIL,
      { id: 'material', tipo: 'varias', texto: 'Material para las decenas en clase', opciones: ['Regletas', 'Palillos o gomas', 'Ábaco', 'Bloques de base 10', 'Otro'] },
      { id: 'hasta', tipo: 'uno', texto: '¿Hasta qué número se llega en 1º?', opciones: ['50', '99', '100', 'Más de 100'] },
      { id: 'contar', tipo: 'uno', texto: 'Contar tocando cada vagón (10, 20… 41, 42, 43)', opciones: ['Ayuda a entender las decenas', 'Solo ayuda a llegar al número', 'No sé'] },
      { id: 'errores', tipo: 'texto', texto: 'Errores al escribir números que más veis' },
      MAS,
    ],
  },
  {
    id: 'sumas', area: 'numeros', titulo: 'Sube y baja', puerta: 'Números y lógica',
    texto: 'Pasajeros que suben y bajan de un vagón: el niño arrastra pasajeros de uno en uno para sumar y, más adelante, restar.',
    preguntas: [
      UTIL,
      { id: 'empezar', tipo: 'uno', texto: 'Empezar con', opciones: ['Sumar 1, 2 o 3', 'Cualquier suma hasta 10'] },
      { id: 'resta', tipo: 'uno', texto: 'La resta', opciones: ['Desde el principio', 'Cuando dominen la suma'] },
      { id: 'cuadricula', tipo: 'uno', texto: 'Cuadrícula de 10 (dos filas de 5)', opciones: ['La usamos', 'No la usamos'] },
      MAS,
    ],
  },
  {
    id: 'robot', area: 'numeros', titulo: 'Robot', puerta: 'Números y lógica',
    texto: 'El niño pone flechas en orden para llevar a un robot hasta la meta, y luego pulsa PLAY. Hay niveles con obstáculos. Las flechas son fijas: arriba es siempre arriba.',
    preguntas: [
      UTIL,
      { id: 'izqder', tipo: 'uno', texto: 'Izquierda y derecha a los 6 años', opciones: ['Lo dominan', 'Cuesta a muchos', 'Depende del niño'] },
      { id: 'flechas', tipo: 'uno', texto: 'Flechas fijas', opciones: ['Bien así', 'Mejor girar como el robot'] },
      { id: 'scratch', tipo: 'uno', texto: '¿Usáis ScratchJr u otra cosa parecida?', opciones: ['Sí', 'No'] },
      MAS,
    ],
  },
  {
    id: 'intruso', area: 'numeros', titulo: 'El intruso', puerta: 'Números y lógica',
    texto: 'Varias fichas con números, todas de la misma familia menos una. El niño arrastra la que sobra al hueco. Familias: parejas del 1 al 10, pares, decenas, pasar de 100 y mezcla.',
    preguntas: [
      UTIL,
      { id: 'par', tipo: 'varias', texto: 'En clase, «par» se explica con', opciones: ['Parejas', 'Contar de 2 en 2', 'La última cifra'] },
      { id: 'palabra', tipo: 'uno', texto: 'La palabra «intruso»', opciones: ['La conocen', 'No la conocen'] },
      MAS,
    ],
  },
  {
    id: 'taller', area: 'letras', titulo: 'Taller de palabras', puerta: 'Letras',
    texto: 'Sale un dibujo y el niño forma la palabra arrastrando letras a sus huecos. La palabra suena con la voz del dispositivo solo si el niño lo pide.',
    preguntas: [
      UTIL,
      { id: 'primero', tipo: 'uno', texto: 'Primero se trabaja', opciones: ['Letras', 'Sílabas', 'A la vez'] },
      { id: 'palabras', tipo: 'texto', texto: 'Palabras que no usaríais' },
      MAS,
    ],
  },
  {
    id: 'completa', area: 'letras', titulo: 'Completa la palabra', puerta: 'Letras',
    texto: 'Una palabra sin dibujo con una letra que falta. El niño elige la letra que la completa.',
    preguntas: [
      UTIL,
      { id: 'hueco', tipo: 'uno', texto: 'El hueco más difícil', opciones: ['Al principio', 'En medio', 'Al final'] },
      { id: 'empezar', tipo: 'uno', texto: 'Empezar con palabras', opciones: ['De 3-4 letras', 'De 5-6 letras'] },
      MAS,
    ],
  },
  {
    id: 'eco', area: 'musica', titulo: 'Eco de ritmos', puerta: 'Música',
    texto: 'Suena una secuencia de sonidos (tambor, xilófono…) y el niño la repite tocando. Todo se entiende sin sonido salvo este área, que avisa de que hay que subir el volumen.',
    preguntas: [UTIL, MAS],
  },
  {
    id: 'collar', area: 'musica', titulo: 'Collar de sonidos', puerta: 'Música',
    texto: 'Una cadena de sonidos que crece de uno en uno: el niño repite la cadena entera y añade el siguiente.',
    preguntas: [
      UTIL,
      { id: 'cuantos', tipo: 'uno', texto: 'Sonidos seguidos que recuerda un niño de 6 años (Eco y Collar)', opciones: ['3', '4-5', '6-7', 'Más'] },
      MAS,
    ],
  },
  {
    id: 'monstruos', area: 'crear', titulo: 'Monstruos y Brocha', puerta: 'Crear',
    texto: 'El niño monta un monstruo con cuerpos, ojos, bocas y otras piezas, y puede pintarlo con una brocha gorda. Se guardan en la nevera de casa.',
    preguntas: [
      UTIL,
      { id: 'usar', tipo: 'varias', texto: 'Usar el monstruo para', opciones: ['Partes del cuerpo', 'Emociones', 'Contar', 'Nada más'] },
      MAS,
    ],
  },
  {
    id: 'mesa', area: 'crear', titulo: 'Mesa de recortes', puerta: 'Crear',
    texto: 'Piezas de cartón recortadas (formas y letras) que el niño coloca y gira sobre una mesa para componer lo que quiera.',
    preguntas: [
      UTIL,
      { id: 'modo', tipo: 'uno', texto: 'Mejor', opciones: ['Libre', 'Con retos (copiar una figura)', 'Las dos'] },
      MAS,
    ],
  },
];

export const IDEAS = {
  id: 'ideas',
  titulo: 'Ideas para más adelante',
  texto: 'Balanza y ábaco: números con equilibrio y cuentas. Sílabas: formar palabras con sílabas. Caja de ritmos: componer un ritmo. Escribe y aparece: escribir una palabra y ver su dibujo. Parejas: unir dibujo con palabra o cantidad con número. La sombra: componer una figura con piezas.',
  preguntas: [
    { id: 'cuales', tipo: 'varias', texto: '¿Cuáles os parecen más útiles?', opciones: ['Balanza y ábaco', 'Sílabas', 'Caja de ritmos', 'Escribe y aparece', 'Parejas', 'La sombra'] },
  ],
};

export const FINAL = { id: 'falta', tipo: 'texto', texto: '¿Qué echas en falta?' };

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

export const PRINCIPIOS = [
  'Los fallos no se penalizan: la ficha vuelve sola a su sitio, sin rojo, sin cruz y sin sonido feo.',
  'No hay puntos, rachas, monedas ni premios.',
  'Partidas cortas, de 3, 5 u 8 retos, con final. Nada arranca solo.',
  'La ayuda solo llega tras dos fallos seguidos, nunca por tiempo.',
  'La dificultad se adapta sola: sube despacio y baja rápido si el niño se atasca.',
  'En el rincón de mayores, un adulto puede cambiar la dificultad y cuántos retos tiene cada partida.',
  'Sin anuncios, sin cuentas y sin recoger datos: todo queda en el móvil.',
];

export const DUDA_AYUDA = 'Aquí tenemos dudas. Además de esa ayuda, cada juego tiene una mano que hace la jugada de demostración cuando el niño la pide, y no sabemos si es la mejor forma de ayudar. ¿Nos echas una mano?';

export const AYUDA = {
  id: 'ayuda',
  titulo: 'Cómo es LABO',
  preguntas: [
    { id: 'atasca', tipo: 'uno', texto: 'Cuando un niño se atasca, ¿qué ayuda funciona mejor?',
      opciones: ['Enseñarle la respuesta', 'Darle una pista de dónde mirar', 'Mostrar cómo se juega con otro ejemplo', 'Dejarle probar sin ayuda'] },
    { id: 'consejo', tipo: 'texto', texto: '¿Algún consejo sobre estas decisiones? (opcional)' },
  ],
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
    practica: 'Clasificar números por familias (la misma decena, decenas, pasar de 100, parejas, pares) y también dibujos por grupos (animales, comida, vehículos…).',
    juega: 'Salen varias fichas; todas son de la misma familia o grupo menos una. El niño arrastra la que sobra al hueco.', preguntas: [] },
  { id: 'mayor', area: 'numeros', titulo: 'Mayor o menor',
    practica: 'Comparar números y entender mayor, menor e igual.',
    juega: 'Salen dos números con un hueco entre ellos y el niño arrastra al hueco el signo >, < o =. Empieza con vagones para contar (0–10) y sube a decenas y a pasar de 100.', preguntas: [] },
  { id: 'taller', area: 'letras', titulo: 'Taller de palabras',
    practica: 'Escribir palabras letra a letra y asociarlas a su dibujo.',
    juega: 'Aparece un dibujo y el niño arrastra las letras a sus huecos para formar la palabra. Si lo pide, la palabra suena con la voz del dispositivo.', preguntas: [] },
  { id: 'completa', area: 'letras', titulo: 'Completa la palabra',
    practica: 'Leer la palabra entera y fijarse en qué letra falta.',
    juega: 'Una palabra sin dibujo con una letra que falta. El niño elige entre varias letras la que la completa.', preguntas: [] },
  { id: 'primera', area: 'letras', titulo: 'La primera letra',
    practica: 'Conciencia fonológica: reconocer con qué sonido empieza una palabra y relacionarlo con su letra.',
    juega: 'Sale un dibujo (si el niño lo pide, suena su nombre) y arrastra al hueco la letra por la que empieza, entre cuatro (o seis en el nivel difícil, donde de vez en cuando la primera letra no se oye: B y V, H). Al acertar aparece la palabra escrita.', preguntas: [] },
  { id: 'eco', area: 'musica', titulo: 'Eco de ritmos',
    practica: 'Atención y memoria de secuencias de sonidos.',
    juega: 'Suena una secuencia con un instrumento (tambor, xilófono…) y el niño la repite tocando. Todo se entiende sin sonido salvo este juego, que avisa de que hay que subir el volumen.', preguntas: [] },
  { id: 'collar', area: 'musica', titulo: 'Collar de sonidos',
    practica: 'Memoria de secuencias cada vez más largas.',
    juega: 'Una cadena de sonidos que crece de uno en uno: el niño repite la cadena entera y añade el siguiente.',
    preguntas: [{ id: 'cuantos', tipo: 'uno', texto: 'Sonidos seguidos que recuerda un niño de 6 años (Eco y Collar)', opciones: ['3', '4-5', '6-7', 'Más'] }] },
  { id: 'crear', area: 'crear', titulo: 'Monstruos, Brocha y Mesa',
    practica: 'Creatividad, formas, colores y motricidad fina.',
    juega: 'El niño monta un monstruo con cuerpos, ojos y bocas y lo pinta con una brocha gorda (también pinta cualquier otro monstruo o una hoja en blanco), o compone figuras con recortes sobre una mesa. Lo que crea se guarda en la nevera.', preguntas: [] },
];

export const JUEGOS = BASE.map((j) => ({ ...j, preguntas: [...j.preguntas, CONSEJO] }));

// Juegos planeados: qué practicaría y cómo se jugaría (aún no existen).
const IDEAS = [
  { nombre: 'Balanza y ábaco', practica: 'Igualdad, comparar cantidades y sumar con cuentas.',
    juega: 'Una balanza con pesas numeradas: el niño reparte fichas hasta equilibrarla. El ábaco se mueve cuenta a cuenta.' },
  { nombre: 'Sílabas', practica: 'Separar y unir sílabas, paso previo a leer y escribir.',
    juega: 'Se ve un dibujo y el niño arrastra las sílabas en orden para formar la palabra.' },
  { nombre: 'Caja de ritmos', practica: 'Pulso, ritmo y orden de sonidos.',
    juega: 'Una rejilla donde el niño coloca sonidos (tambor, palmas…) y los escucha en bucle.' },
  { nombre: 'Escribe y aparece', practica: 'Escribir palabras con el teclado de letras.',
    juega: 'El niño escribe una palabra y, si existe, aparece su dibujo.' },
  { nombre: 'Parejas', practica: 'Relacionar: dibujo con palabra, cantidad con número.',
    juega: 'Fichas boca arriba: el niño une cada una con su pareja arrastrándola.' },
  { nombre: 'La sombra', practica: 'Visión espacial y formas.',
    juega: 'Se muestra la silueta de una figura y el niño la rellena con piezas hasta cubrirla.' },
];

export const PLANEADOS = {
  id: 'planeados',
  titulo: 'Ideas planeadas',
  items: IDEAS,
  preguntas: [{ id: 'utiles', tipo: 'varias', texto: '¿Cuáles os parecen más útiles?', opciones: IDEAS.map((idea) => idea.nombre) }],
};

export const FINAL = {
  id: 'final',
  titulo: 'Tu consejo',
  preguntas: [
    { id: 'consejo', tipo: 'texto', texto: '¿Qué actividad, juego o idea nos aconsejas?' },
    { id: 'nombre', tipo: 'texto', texto: 'Tu nombre o iniciales (opcional)', corta: true },
  ],
};

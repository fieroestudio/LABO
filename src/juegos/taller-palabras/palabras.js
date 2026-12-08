// LABO — Taller de palabras: el vocabulario (71 palabras en tres grupos) y su dibujo (ver dibujos/). Datos puros, sin DOM.
// Mayúsculas, sin tildes ni Ñ, de 3 a 6 letras. Grupos, de más fácil a más difícil:
//   directas: sílabas directas · dificiles: LL, RR, CH, QU, H, dos vocales juntas o sílaba que acaba en consonante · trabadas: FL, TR, GL, PL, BR…

export const GRUPOS = ['directas', 'dificiles', 'trabadas'];

const grupo = (nombre, texto) => texto.split(' ').map((palabra) => ({ texto: palabra, grupo: nombre }));

export const PALABRAS = [
  ...grupo('directas', 'LUNA CASA GATO PINO NUBE MESA RANA BOTA PERA TAZA CAMA DADO PELOTA VELA SETA LUPA OJO VASO REGALO CORONA MALETA CUBO CAMISA MANO MOTO VACA PATO OSO CONEJO JIRAFA MEDUSA ABEJA OVEJA MONO'),
  ...grupo('dificiles', 'SOL PEZ BARCO COCHE POLLO UVAS PAN SILLA PUERTA QUESO HUEVO FUEGO COHETE TAMBOR LLAVE HELADO HOJA TARTA GAFAS ESCOBA PERRO GORRO PULPO CERDO'),
  ...grupo('trabadas', 'FLOR TREN LIBRO GLOBO PLATO FLAN FLECHA SOBRE TIGRE CEBRA FLAUTA BRUJA GRIFO'),
];

// Las palabras de un grupo.
export const delGrupo = (nombre) => PALABRAS.filter((p) => p.grupo === nombre);

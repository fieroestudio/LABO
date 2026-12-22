// LABO — El intruso, nivel DIBUJOS: las etiquetas de cada dibujo del Taller. Datos puros, sin DOM (con test).
// `grupo`: el grupo claro del dibujo (sin grupo = cosa suelta, solo puede ser intruso). `sitio`: solo animales. `tambien`: otras lecturas que un niño podría darle
// (un dibujo nunca es intruso de un grupo con el que tiene otra lectura). `color`: el que más se ve en el dibujo (si cuatro fichas lo comparten, sería otra respuesta buena).
// Las claves son las del Taller (`palabrasConDibujo`: sin tildes ni eñes).
// Fuera del nivel, por tener más de una lectura: SETA, GLOBO, FUEGO, GRIFO, FLECHA, BRUJA, MANO, OJO, DIENTE, NIDO, IGLU, ISLA, IMAN, UNICORNIO, DINOSAURIO.

export const GRUPOS = ['animal', 'comida', 'transporte', 'cielo', 'planta'];
// Los sitios donde viven los animales de los retos 'sitios'; el resto de animales (casa, bosque, charca, bichos) solo son miembros de ANIMALES.
export const SITIOS = ['granja', 'selva', 'mar'];

const animal = (sitio, color, tambien = []) => ({ grupo: 'animal', sitio, color, tambien });
const de = (grupo, color, tambien = []) => ({ grupo, color, tambien });
const suelta = (color, tambien = []) => ({ color, tambien });

export const ETIQUETAS = {
  // animales
  CERDO: animal('granja', 'rosa'), VACA: animal('granja', 'blanco'), OVEJA: animal('granja', 'blanco'),
  POLLO: animal('granja', 'amarillo', ['comida']), PATO: animal('granja', 'blanco', ['agua', 'mar']), CONEJO: animal('granja', 'blanco', ['casa']),
  CEBRA: animal('selva', 'blanco'), JIRAFA: animal('selva', 'amarillo'), MONO: animal('selva', 'marron'), TIGRE: animal('selva', 'naranja'), ELEFANTE: animal('selva', 'gris'),
  PEZ: animal('mar', 'naranja', ['casa', 'comida']), PULPO: animal('mar', 'morado'), MEDUSA: animal('mar', 'rosa'), DELFIN: animal('mar', 'azul'),
  GATO: animal('casa', 'gris', ['granja']), PERRO: animal('casa', 'marron', ['granja']),
  OSO: animal('bosque', 'marron'), ERIZO: animal('bosque', 'marron'), RANA: animal('charca', 'verde', ['agua', 'mar']),
  ABEJA: animal('bicho', 'amarillo'), ARANA: animal('bicho', 'morado'),
  // cosas de comer
  FLAN: de('comida', 'amarillo'), HELADO: de('comida', 'rosa'), HUEVO: de('comida', 'blanco', ['animal']), PAN: de('comida', 'marron'),
  PERA: de('comida', 'verde', ['planta']), QUESO: de('comida', 'amarillo'), TARTA: de('comida', 'rosa'), UVAS: de('comida', 'morado', ['planta']), NARANJA: de('comida', 'naranja', ['planta']),
  // vehículos
  BARCO: de('transporte', 'marron', ['agua']), COCHE: de('transporte', 'azul'), COHETE: de('transporte', 'blanco', ['cielo']),
  MOTO: de('transporte', 'naranja'), TREN: de('transporte', 'azul'), AVION: de('transporte', 'azul', ['cielo']),
  // cielo y plantas
  SOL: de('cielo', 'amarillo'), LUNA: de('cielo', 'azul'), NUBE: de('cielo', 'blanco'), ESTRELLA: de('cielo', 'amarillo'),
  FLOR: de('planta', 'rosa'), HOJA: de('planta', 'verde'), PINO: de('planta', 'verde'), ARBOL: de('planta', 'verde'),
  // cosas sueltas (solo intrusos)
  BOTA: suelta('amarillo'), CAMISA: suelta('azul'), GORRO: suelta('azul'), GAFAS: suelta('negro'), CORONA: suelta('amarillo'), CUBO: suelta('amarillo'), DADO: suelta('blanco'),
  ESCOBA: suelta('marron'), LIBRO: suelta('azul'), LLAVE: suelta('amarillo'), LUPA: suelta('azul'), MALETA: suelta('azul'), PELOTA: suelta('azul'), REGALO: suelta('azul'),
  SOBRE: suelta('blanco'), VELA: suelta('blanco'), TAMBOR: suelta('azul'), FLAUTA: suelta('blanco'), PLATO: suelta('blanco'), TAZA: suelta('rosa', ['comida']), VASO: suelta('azul', ['comida']),
  CAMA: suelta('azul'), MESA: suelta('marron'), SILLA: suelta('marron'), PUERTA: suelta('marron'), CASA: suelta('amarillo'),
};

export const PALABRAS_DIBUJOS = Object.keys(ETIQUETAS);

// Todo lo que un niño podría ver en un dibujo: su grupo, su sitio y las otras lecturas (sin el color: ese se mira aparte).
export const lecturas = (palabra) => {
  const { grupo, sitio, tambien } = ETIQUETAS[palabra];
  return [grupo, sitio, ...tambien].filter(Boolean);
};

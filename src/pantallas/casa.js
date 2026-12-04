// LABO — casa: el monstruo que vive en ella, las cuatro puertas de área y la nevera.
// Sin monstruo (el niño salió del editor sin guardar) se ve su hueco. Falta que las puertas de Números y Música lleven a su área.

import { boton } from '../interfaz/boton.js';
import { div } from '../interfaz/dom.js';
import { miniatura, silueta } from '../interfaz/monstruo.js';
import { monstruoDeCasa } from '../datos/monstruos.js';

const PUERTAS = [
  { etiqueta: 'CREAR', color: 'calendula', icono: 'crear', area: 'crear' },
  { etiqueta: 'NÚMEROS\nY LÓGICA', color: 'cobalto', icono: 'numeros' },
  { etiqueta: 'LETRAS', color: 'tomate', icono: 'letras', area: 'letras' },
  { etiqueta: 'MÚSICA', color: 'hoja', icono: 'musica' },
];
const ALTO_PUERTA = 192;
const ALTO_NEVERA = 96;
const ALTO_MONSTRUO = 136;

export function casa(contenedor, { ancho, ir, estado, almacen, perfil }) {
  const calle = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--calle'));
  const anchoPuerta = Math.floor((ancho - calle) / 2);

  const pantalla = div('pantalla casa');

  // El monstruo se lee una vez por visita; girar redibuja sin volver a pedirlo.
  const sitio = div('monstruo-casa');
  sitio.style.height = `${ALTO_MONSTRUO}px`;
  estado.monstruo ??= monstruoDeCasa(almacen, perfil).catch((error) => {
    console.error('No se pudo leer el monstruo de casa', error);
    return undefined;
  });
  estado.monstruo.then((registro) => {
    if (!sitio.isConnected) return; // la lectura llegó cuando ya se había salido o girado
    if (registro) sitio.append(miniatura(registro, ancho, ALTO_MONSTRUO, { suelta: true }));
    else sitio.innerHTML = silueta(ALTO_MONSTRUO - 8);
  });

  const puertas = div('puertas');
  puertas.append(...PUERTAS.map(({ area, ...p }) =>
    boton({ ...p, ancho: anchoPuerta, alto: ALTO_PUERTA, alPulsar: area && (() => ir('area', { area })) })));

  const nevera = boton({ etiqueta: 'LA NEVERA', color: 'papel', icono: 'nevera', disposicion: 'fila', ancho, alto: ALTO_NEVERA, alPulsar: () => ir('nevera') });

  pantalla.append(sitio, puertas, nevera);
  contenedor.append(pantalla);
}

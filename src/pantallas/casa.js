// LABO — casa: el monstruo que vive en ella, las cuatro puertas de área y la nevera.
// En la esquina superior derecha, el botón pequeño del rincón de mayores (hay que mantenerlo pulsado).
// Sin monstruo (el niño salió del editor sin guardar) se ve su hueco. Falta que las puertas de Números y Música lleven a su área.

import { boton } from '../interfaz/boton.js';
import { div } from '../interfaz/dom.js';
import { conBarra } from '../interfaz/mantener.js';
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
const LADO_RINCON = 72;
const MANTENER_RINCON = 3000; // ms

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
    if (registro) sitio.append(miniatura(registro, ancho - 2 * LADO_RINCON, ALTO_MONSTRUO, { suelta: true }));
    else sitio.innerHTML = silueta(ALTO_MONSTRUO - 8);
  });

  const puertas = div('puertas');
  puertas.append(...PUERTAS.map(({ area, ...p }) =>
    boton({ ...p, ancho: anchoPuerta, alto: ALTO_PUERTA, alPulsar: area && (() => ir('area', { area })) })));

  const nevera = boton({ etiqueta: 'LA NEVERA', color: 'papel', icono: 'nevera', disposicion: 'fila', ancho, alto: ALTO_NEVERA, alPulsar: () => ir('nevera') });

  // Entrada al rincón de mayores: pequeña, arriba a la derecha, y solo cede si se mantiene pulsada.
  const rincon = conBarra(
    boton({ ancho: LADO_RINCON, alto: LADO_RINCON, color: 'papel', etiqueta: 'RINCÓN DE MAYORES', icono: 'candado', disposicion: 'solo' }),
    { duracion: MANTENER_RINCON, alCompletar: () => ir('rincon') },
  );
  const cabeza = div('casa-cabeza'); // el botón va en posición absoluta (rincon.css): no gasta alto en pantallas pequeñas
  cabeza.append(sitio, rincon.caja);

  pantalla.append(cabeza, puertas, nevera);
  contenedor.append(pantalla);
  return rincon.cancelar; // girar o salir a mitad de pulsación no abre nada
}

// LABO — la nevera: lo que ha creado el niño, a miniatura. Tocar una creación la abre para seguir editando.
// La lista se carga una vez por visita (en `estado`); girar redibuja sin volver a pedirla.
// Cada juego pinta sus miniaturas (`miniaturas[juego]`, ver main.js) y se abre con `ir(juego, { registro })`;
// un monstruo antes pregunta qué hacer con él (acciones-monstruo.js).

import { boton } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { insignia } from '../interfaz/iconos.js';
import { listar } from '../datos/nevera.js';

const PROPORCION = 0.75; // alto de la cara respecto al ancho de la tarjeta
const CANTO = 8;

export function nevera(contenedor, { ancho, ir, estado, almacen, perfil, miniaturas }) {
  const calle = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--calle'));
  const anchoTarjeta = Math.floor((ancho - calle) / 2);
  const alto = Math.round(anchoTarjeta * PROPORCION);

  const lista = document.createElement('div');
  lista.className = 'nevera-lista';
  const pantalla = document.createElement('div');
  pantalla.className = 'pantalla area nevera';
  pantalla.append(cabecera({ titulo: 'LA NEVERA', alVolver: () => ir('casa') }), lista);
  contenedor.append(pantalla);

  const tarjeta = (registro) => {
    const el = boton({
      ancho: anchoTarjeta, alto: alto + CANTO, color: 'papel', etiqueta: 'ABRIR', disposicion: 'solo',
      alPulsar: () => ir(registro.juego === 'monstruo' ? 'accionesMonstruo' : registro.juego, { registro }),
    });
    el.append(miniaturas[registro.juego](registro, anchoTarjeta, alto));
    if (registro.id === perfil.casa) el.insertAdjacentHTML('beforeend', insignia('casa', 'carbon', 40)); // el monstruo que vive en casa
    return el;
  };
  const pintar = (creaciones) => {
    if (!lista.isConnected) return; // la carga llegó cuando ya se había salido o girado
    lista.replaceChildren(...(creaciones.length ? creaciones.map(tarjeta) : ['AQUÍ SE GUARDA LO QUE CREAS']));
  };
  estado.carga ??= listar(almacen, perfil.id).catch((error) => {
    console.error('No se pudo leer la nevera', error);
    return [];
  });
  estado.carga.then(pintar);
}

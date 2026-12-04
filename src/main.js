// LABO — punto de entrada.

import { iniciarNavegacion } from './navegacion.js';
import { arranque } from './pantallas/arranque.js';
import { area } from './pantallas/area.js';
import { casa } from './pantallas/casa.js';
import { mesa } from './juegos/mesa/pantalla.js';

iniciarNavegacion(document.getElementById('app'), { arranque, casa, area, mesa }, 'arranque');

// Tras la carga, para que la caché del service worker no compita con el primer pintado.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((error) => {
      console.error('No se pudo registrar el service worker', error);
    });
  });
}

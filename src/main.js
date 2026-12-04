// LABO — punto de entrada.

import { iniciarNavegacion } from './navegacion.js';
import { arranque } from './pantallas/arranque.js';
import { area } from './pantallas/area.js';
import { accionesMonstruo } from './pantallas/acciones-monstruo.js';
import { casa } from './pantallas/casa.js';
import { nevera } from './pantallas/nevera.js';
import { primeraVez } from './pantallas/primera-vez.js';
import { rincon } from './pantallas/rincon.js';
import { mesa } from './juegos/mesa/pantalla.js';
import { taller } from './juegos/taller-palabras/pantalla.js';
import { miniatura as miniaturaMesa } from './juegos/mesa/miniatura.js';
import { monstruo } from './juegos/monstruo/pantalla.js';
import { miniatura as miniaturaMonstruo } from './interfaz/monstruo.js';
import { abrirAlmacen } from './datos/almacen.js';
import { crearMemoria } from './datos/memoria.js';
import { perfilPrincipal } from './datos/perfiles.js';

// Pide que el navegador no borre lo guardado por falta de espacio (puede negarlo: no pasa nada).
navigator.storage?.persist?.();

// Si IndexedDB falla (algún modo privado) la app sigue funcionando, pero sin guardar de verdad.
const almacen = await abrirAlmacen().catch((error) => {
  console.error('IndexedDB no disponible: se guarda solo en memoria', error);
  return crearMemoria();
});
const perfil = await perfilPrincipal(almacen);
iniciarNavegacion(document.getElementById('app'), { arranque, primeraVez, casa, area, mesa, taller, monstruo, nevera, accionesMonstruo, rincon }, 'arranque', { almacen, perfil, miniaturas: { mesa: miniaturaMesa, monstruo: miniaturaMonstruo } });

// Tras la carga, para que la caché del service worker no compita con el primer pintado.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((error) => {
      console.error('No se pudo registrar el service worker', error);
    });
  });
}

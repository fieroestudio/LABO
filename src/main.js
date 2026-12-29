// LABO — punto de entrada.

import { iniciarNavegacion } from './navegacion.js';
import { arranque } from './pantallas/arranque.js';
import { area } from './pantallas/area.js';
import { acciones } from './pantallas/acciones.js';
import { casa } from './pantallas/casa.js';
import { nevera } from './pantallas/nevera.js';
import { primeraVez } from './pantallas/primera-vez.js';
import { rincon } from './pantallas/rincon.js';
import { tirar } from './pantallas/tirar.js';
import { mesa } from './juegos/mesa/pantalla.js';
import { completa, primera, taller } from './juegos/taller-palabras/pantalla.js';
import { collar } from './juegos/collar/pantalla.js';
import { eco } from './juegos/eco-ritmos/pantalla.js';
import { robot } from './juegos/robot/pantalla.js';
import { intruso } from './juegos/intruso/pantalla.js';
import { mayor } from './juegos/mayor/pantalla.js';
import { subeYBaja } from './juegos/sumas/pantalla.js';
import { trenDecenas } from './juegos/tren/pantalla.js';
import { miniatura as miniaturaMesa } from './juegos/mesa/miniatura.js';
import { monstruo } from './juegos/monstruo/pantalla.js';
import { quePintas } from './juegos/brocha/elegir.js';
import { pintar } from './juegos/brocha/pantalla.js';
import { miniatura as miniaturaMonstruo } from './interfaz/monstruo.js';
import { iniciarDatos } from './datos/inicio.js';
import { purgar } from './datos/papelera.js';

// Safari de iPhone/iPad ignora el bloqueo del viewport: el gesto de pellizcar se cancela aquí.
for (const gesto of ['gesturestart', 'gesturechange']) document.addEventListener(gesto, (e) => e.preventDefault());

// Pide que el navegador no borre lo guardado por falta de espacio (puede negarlo: no pasa nada).
navigator.storage?.persist?.();

const { almacen, perfil, ajustes } = await iniciarDatos();
purgar(almacen).catch((error) => console.error('No se pudo vaciar la papelera', error)); // vacía lo tirado hace más de 30 días, sin retrasar el arranque
iniciarNavegacion(document.getElementById('app'), { arranque, primeraVez, casa, area, mesa, taller, completa, primera, eco, collar, robot, tren: trenDecenas, sumas: subeYBaja, intruso, mayor, monstruo, brocha: quePintas, pintar, nevera, acciones, tirar, rincon }, 'arranque', { almacen, perfil, ajustes, miniaturas: { mesa: miniaturaMesa, monstruo: miniaturaMonstruo, brocha: miniaturaMonstruo } });

// Tras la carga, para que la caché del service worker no compita con el primer pintado.
// Con el `await` de arriba el evento `load` ya puede haber pasado: entonces se registra ya.
if ('serviceWorker' in navigator) {
  const registrar = () => navigator.serviceWorker.register('sw.js').catch((error) => {
    console.error('No se pudo registrar el service worker', error);
  });
  if (document.readyState === 'complete') registrar();
  else window.addEventListener('load', registrar);
}

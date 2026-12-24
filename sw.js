// LABO — service worker: guarda la app en la caché para que funcione sin conexión.
// La lista y la versión las escribe `npm run version`; no editar el bloque a mano.
// Sin skipWaiting: la versión nueva entra al cerrar la app, nunca a mitad de un reto.

// <generado>
const VERSION = 'a62871cb36';
const ARCHIVOS = [
  "index.html",
  "manifest.webmanifest",
  "recursos/fuentes/OFL.txt",
  "recursos/fuentes/bricolage-grotesque.woff2",
  "recursos/iconos/apple-touch-icon.png",
  "recursos/iconos/favicon-32.png",
  "recursos/iconos/icon-192.png",
  "recursos/iconos/icon-512-maskable.png",
  "recursos/iconos/icon-512.png",
  "recursos/marca/logo-labo.svg",
  "src/audio/acordes.js",
  "src/audio/sonidos.js",
  "src/audio/voz.js",
  "src/datos/ajustes.js",
  "src/datos/almacen.js",
  "src/datos/azar.js",
  "src/datos/copia.js",
  "src/datos/de-cero.js",
  "src/datos/esquema.js",
  "src/datos/inicio.js",
  "src/datos/memoria.js",
  "src/datos/monstruos.js",
  "src/datos/nevera.js",
  "src/datos/palabras-vistas.js",
  "src/datos/papelera.js",
  "src/datos/perfiles.js",
  "src/datos/pin.js",
  "src/datos/pregunta-mayores.js",
  "src/datos/progreso.js",
  "src/datos/record-collar.js",
  "src/datos/vistos.js",
  "src/estilos/base.css",
  "src/estilos/fichas.css",
  "src/estilos/interfaz.css",
  "src/estilos/intruso.css",
  "src/estilos/mayor.css",
  "src/estilos/mesa.css",
  "src/estilos/musica.css",
  "src/estilos/pantallas.css",
  "src/estilos/rincon.css",
  "src/estilos/robot.css",
  "src/estilos/sumas.css",
  "src/estilos/taller.css",
  "src/estilos/tanda.css",
  "src/estilos/tokens.css",
  "src/estilos/tren.css",
  "src/estilos/vagon.css",
  "src/interfaz/archivo.js",
  "src/interfaz/arrastre.js",
  "src/interfaz/bandeja.js",
  "src/interfaz/boton.js",
  "src/interfaz/brocha.js",
  "src/interfaz/cabecera.js",
  "src/interfaz/consigna.js",
  "src/interfaz/demo.js",
  "src/interfaz/dibujos/estilo.js",
  "src/interfaz/dibujos/index.js",
  "src/interfaz/dibujos/lote1.js",
  "src/interfaz/dibujos/lote2.js",
  "src/interfaz/dibujos/lote3.js",
  "src/interfaz/dibujos/lote4.js",
  "src/interfaz/dibujos/lote5.js",
  "src/interfaz/dibujos/lote6.js",
  "src/interfaz/dibujos/lote7.js",
  "src/interfaz/dibujos/lote8.js",
  "src/interfaz/dom.js",
  "src/interfaz/escena.js",
  "src/interfaz/fondo.js",
  "src/interfaz/forma.js",
  "src/interfaz/herramientas.js",
  "src/interfaz/iconos.js",
  "src/interfaz/lista-juegos.js",
  "src/interfaz/logo.js",
  "src/interfaz/mano.js",
  "src/interfaz/mantener.js",
  "src/interfaz/marca-cifras.js",
  "src/interfaz/medidas-vagon.js",
  "src/interfaz/monstruo.js",
  "src/interfaz/pad.js",
  "src/interfaz/pads.js",
  "src/interfaz/paleta.js",
  "src/interfaz/papelera-arrastre.js",
  "src/interfaz/pintura.js",
  "src/interfaz/pista.js",
  "src/interfaz/plazos.js",
  "src/interfaz/posiciones.js",
  "src/interfaz/pregunta.js",
  "src/interfaz/secuencia.js",
  "src/interfaz/soltar.js",
  "src/interfaz/tanda.js",
  "src/interfaz/tarjeta-creacion.js",
  "src/interfaz/tarjetas.js",
  "src/interfaz/teclado.js",
  "src/interfaz/vagon.js",
  "src/interfaz/vitrina.js",
  "src/interfaz/volver.js",
  "src/juegos/brocha/elegir.js",
  "src/juegos/brocha/logica.js",
  "src/juegos/brocha/pantalla.js",
  "src/juegos/collar/cordon.js",
  "src/juegos/collar/logica.js",
  "src/juegos/collar/pantalla.js",
  "src/juegos/eco-ritmos/logica.js",
  "src/juegos/eco-ritmos/pantalla.js",
  "src/juegos/intruso/dibujos.js",
  "src/juegos/intruso/ficha.js",
  "src/juegos/intruso/logica.js",
  "src/juegos/intruso/pantalla.js",
  "src/juegos/mayor/ficha.js",
  "src/juegos/mayor/logica.js",
  "src/juegos/mayor/pantalla.js",
  "src/juegos/mesa/logica.js",
  "src/juegos/mesa/miniatura.js",
  "src/juegos/mesa/pantalla.js",
  "src/juegos/monstruo/logica.js",
  "src/juegos/monstruo/pantalla.js",
  "src/juegos/robot/logica.js",
  "src/juegos/robot/pantalla.js",
  "src/juegos/robot/piezas.js",
  "src/juegos/sumas/logica.js",
  "src/juegos/sumas/pantalla.js",
  "src/juegos/taller-palabras/completa.js",
  "src/juegos/taller-palabras/dibujo.js",
  "src/juegos/taller-palabras/letra.js",
  "src/juegos/taller-palabras/logica.js",
  "src/juegos/taller-palabras/palabras.js",
  "src/juegos/taller-palabras/pantalla.js",
  "src/juegos/taller-palabras/primera.js",
  "src/juegos/tren/logica.js",
  "src/juegos/tren/pantalla.js",
  "src/juegos/tren/piezas.js",
  "src/main.js",
  "src/navegacion.js",
  "src/pantallas/acciones.js",
  "src/pantallas/area.js",
  "src/pantallas/arranque.js",
  "src/pantallas/casa.js",
  "src/pantallas/nevera.js",
  "src/pantallas/primera-vez.js",
  "src/pantallas/rincon-ajustes.js",
  "src/pantallas/rincon-dentro.js",
  "src/pantallas/rincon-explicaciones.js",
  "src/pantallas/rincon-papelera.js",
  "src/pantallas/rincon.js",
  "src/pantallas/tirar.js",
  "src/recortes/recortes.js",
  "src/recortes/trazos.js",
];
// </generado>

const CACHE = `labo-${VERSION}`;

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ARCHIVOS.map((url) => new Request(url, { cache: 'reload' }))))
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nombres) => Promise.all(
        nombres.filter((nombre) => nombre !== CACHE).map((nombre) => caches.delete(nombre))
      ))
  );
});

// Solo la raíz de la app se sirve desde la caché como index.html; otras páginas del mismo sitio
// (como profesoras/) van a la red.
function esInicio(url, scope) {
  const { pathname } = new URL(url);
  const raiz = new URL(scope).pathname;
  return pathname === raiz || pathname === `${raiz}index.html`;
}

self.addEventListener('fetch', (evento) => {
  const peticion = evento.request;
  if (peticion.method !== 'GET' || new URL(peticion.url).origin !== self.location.origin) return;
  const navegacion = peticion.mode === 'navigate';
  if (navegacion && !esInicio(peticion.url, self.registration.scope)) return;
  evento.respondWith(
    caches.match(navegacion ? 'index.html' : peticion, { ignoreSearch: true }).then((guardada) => guardada || fetch(peticion))
  );
});

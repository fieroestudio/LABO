// LABO — service worker: guarda la app en la caché para que funcione sin conexión.
// La lista y la versión las escribe `npm run version`; no editar el bloque a mano.
// Sin skipWaiting: la versión nueva entra al cerrar la app, nunca a mitad de un reto.

// <generado>
const VERSION = 'd20c9a854c';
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
  "src/estilos/base.css",
  "src/estilos/tokens.css",
  "src/main.js",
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

self.addEventListener('fetch', (evento) => {
  const peticion = evento.request;
  if (peticion.method !== 'GET' || new URL(peticion.url).origin !== self.location.origin) return;
  const clave = peticion.mode === 'navigate' ? 'index.html' : peticion;
  evento.respondWith(
    caches.match(clave, { ignoreSearch: true }).then((guardada) => guardada || fetch(peticion))
  );
});

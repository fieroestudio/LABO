// LABO — punto de entrada. Las pantallas se añaden en sus propios hilos.

// Tras la carga, para que la caché del service worker no compita con el primer pintado.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((error) => {
      console.error('No se pudo registrar el service worker', error);
    });
  });
}

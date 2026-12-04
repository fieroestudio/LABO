// LABO — navegación: una pantalla a la vez dentro de #app.
// Cada pantalla es una función (contenedor, { ancho, ir }) que dibuja en el contenedor.
// Se vuelve a dibujar al cambiar el ancho (girar el móvil), porque las fichas se recortan a su medida.

export function iniciarNavegacion(contenedor, pantallas, inicial) {
  let actual = inicial;
  let ancho = 0;

  const pintar = () => {
    if (!ancho) return;
    contenedor.replaceChildren();
    pantallas[actual](contenedor, { ancho, ir });
  };
  function ir(nombre) {
    actual = nombre;
    pintar();
  }

  // Ancho útil (sin márgenes). La primera llamada ocurre al empezar a observar: dibuja la pantalla inicial.
  new ResizeObserver(([entrada]) => {
    const nuevo = Math.floor(entrada.contentRect.width);
    if (nuevo === ancho) return;
    ancho = nuevo;
    pintar();
  }).observe(contenedor);
}

// LABO — navegación: una pantalla a la vez dentro de #app.
// Cada pantalla es una función (contenedor, { ancho, alto, ir, estado, ...servicios }) que dibuja en el contenedor.
// `ancho` y `alto` son el espacio útil de la app (sin márgenes): ninguna pantalla debe necesitar desplazarse dentro de él.
// `servicios` es lo común a toda la app (el guardado y el perfil): se pasa igual a todas las pantallas.
// `estado` es un objeto por visita: sobrevive a los redibujados (girar el móvil) y empieza vacío
// (o con los datos de `ir(nombre, datos)`) al llegar a una pantalla. Lo que importa de una partida
// va en `estado` o en la lógica pura del juego, nunca solo en el DOM.
// La pantalla puede devolver una función de limpieza; se llama antes de redibujar o de salir.
// Sirve para cancelar un arrastre en curso: la ficha vuelve a su sitio sin penalizar.

export function crearNavegacion(contenedor, pantallas, inicial, servicios = {}) {
  let actual = inicial;
  let estado = {};
  let ancho = 0;
  let alto = 0;
  let limpiar = null;

  const pintar = () => {
    if (!ancho) return;
    limpiar?.();
    limpiar = null;
    contenedor.replaceChildren();
    const resultado = pantallas[actual](contenedor, { ...servicios, ancho, alto, ir, estado });
    if (typeof resultado === 'function') limpiar = resultado;
  };
  function ir(nombre, datos = {}) {
    actual = nombre;
    estado = { ...datos };
    pintar();
  }
  // Medidas útiles (sin márgenes). La primera llamada dibuja la pantalla inicial.
  function cambiarMedidas(nuevoAncho, nuevoAlto) {
    if (nuevoAncho === ancho && nuevoAlto === alto) return;
    ancho = nuevoAncho;
    alto = nuevoAlto;
    pintar();
  }
  return { ir, cambiarMedidas };
}

export function iniciarNavegacion(contenedor, pantallas, inicial, servicios) {
  const { cambiarMedidas } = crearNavegacion(contenedor, pantallas, inicial, servicios);
  new ResizeObserver(([{ contentRect }]) => cambiarMedidas(Math.floor(contentRect.width), Math.floor(contentRect.height))).observe(contenedor);
}

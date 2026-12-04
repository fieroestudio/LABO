// LABO — navegación: una pantalla a la vez dentro de #app.
// Cada pantalla es una función (contenedor, { ancho, ir, estado, ...servicios }) que dibuja en el contenedor.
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
  let limpiar = null;

  const pintar = () => {
    if (!ancho) return;
    limpiar?.();
    limpiar = null;
    contenedor.replaceChildren();
    const resultado = pantallas[actual](contenedor, { ...servicios, ancho, ir, estado });
    if (typeof resultado === 'function') limpiar = resultado;
  };
  function ir(nombre, datos = {}) {
    actual = nombre;
    estado = { ...datos };
    pintar();
  }
  // Ancho útil (sin márgenes). La primera llamada dibuja la pantalla inicial.
  function cambiarAncho(nuevo) {
    if (nuevo === ancho) return;
    ancho = nuevo;
    pintar();
  }
  return { ir, cambiarAncho };
}

export function iniciarNavegacion(contenedor, pantallas, inicial, servicios) {
  const { cambiarAncho } = crearNavegacion(contenedor, pantallas, inicial, servicios);
  new ResizeObserver(([entrada]) => cambiarAncho(Math.floor(entrada.contentRect.width))).observe(contenedor);
}

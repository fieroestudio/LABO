// LABO — dónde cae algo que se arrastra en una pantalla de escenario con zona de abajo (Mesa, monstruos).

const dentro = ({ left, top, right, bottom }, x, y) => x >= left && x <= right && y >= top && y <= bottom;

// Dentro del escenario se coloca (su centro manda); sobre la zona de abajo se quita; en cualquier otro
// sitio vuelve deslizándose. `alQuitar` falta en lo que viene de la bandeja: soltarlo abajo vuelve a la bandeja.
export function crearSoltar(escenario, inferior) {
  return ({ alColocar, alQuitar }) => ({ x, y, centroX, centroY }) => {
    const e = escenario.getBoundingClientRect();
    if (dentro(e, centroX, centroY)) {
      alColocar((centroX - e.left) / e.width, (centroY - e.top) / e.height);
      return true;
    }
    // Zona de abajo: herramientas y bandeja (o paleta), sea cual sea la disposición.
    if (![...inferior.children].some((hijo) => dentro(hijo.getBoundingClientRect(), x, y))) return false;
    if (!alQuitar) return false;
    alQuitar();
    return true;
  };
}

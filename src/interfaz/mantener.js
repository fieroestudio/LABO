// LABO — mantener pulsado: la acción solo ocurre si se aguanta el tiempo entero; soltar antes no hace nada.
// Una barra se llena mientras tanto (solo `transform`). Igual con ratón, dedo y lápiz.
// La usa la entrada al rincón de mayores (3 s) y TIRAR (2 s).

// Núcleo sin DOM, probable con temporizadores falsos.
export function crearMantener({ duracion, alEmpezar, alCancelar, alCompletar }) {
  let plazo = null;
  const cancelar = () => {
    if (plazo === null) return;
    clearTimeout(plazo);
    plazo = null;
    alCancelar?.();
  };
  return {
    empezar() {
      if (plazo !== null) return;
      alEmpezar?.();
      plazo = setTimeout(() => { plazo = null; alCompletar(); }, duracion);
    },
    cancelar,
  };
}

// Envuelve un botón: devuelve el contenedor, con la barra encima. `duracion` en ms.
// `alCancelar` (opcional): se soltó antes de tiempo.
export function conBarra(elemento, { duracion, alCompletar, alCancelar }) {
  const caja = document.createElement('div');
  caja.className = 'mantener';
  const barra = document.createElement('div');
  barra.className = 'mantener-barra';
  const relleno = document.createElement('div');
  relleno.className = 'mantener-relleno';
  relleno.style.setProperty('--duracion', `${duracion}ms`);
  barra.append(relleno);
  caja.append(barra, elemento); // la barra encima: el dedo no la tapa

  const nucleo = crearMantener({
    duracion,
    alEmpezar: () => caja.classList.add('llenando'),
    alCancelar: () => { caja.classList.remove('llenando'); alCancelar?.(); },
    alCompletar: () => { caja.classList.remove('llenando'); alCompletar(); },
  });
  elemento.addEventListener('pointerdown', (e) => {
    elemento.setPointerCapture?.(e.pointerId);
    nucleo.empezar();
  });
  // Con el puntero capturado, soltar o perder el toque llega siempre al botón.
  for (const tipo of ['pointerup', 'pointercancel', 'lostpointercapture']) elemento.addEventListener(tipo, nucleo.cancelar);
  elemento.addEventListener('contextmenu', (e) => e.preventDefault()); // la pulsación larga de Android abre un menú
  return { caja, cancelar: nucleo.cancelar };
}

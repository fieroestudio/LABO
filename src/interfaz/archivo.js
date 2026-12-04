// LABO — archivos del dispositivo: guardar una copia (menú de compartir de Android, o descarga si no puede)
// y elegir un archivo para cargarla. Es lo único de la copia de seguridad que toca el navegador.

const TIPO = 'application/json';

// Devuelve 'compartido', 'descargado' o 'cancelado' (el adulto cerró el menú de compartir).
export async function guardarArchivo(nombre, texto) {
  const archivo = new File([texto], nombre, { type: TIPO });
  if (navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo], title: 'Copia de LABO' });
      return 'compartido';
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelado';
      // cualquier otro fallo del menú: se descarga
    }
  }
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = nombre;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 10000);
  return 'descargado';
}

// Un selector oculto: `el` va a la página y `abrir()` lo muestra. Entrega el archivo elegido a `alElegir(archivo)`.
export function selectorDeArchivo(alElegir) {
  const entrada = document.createElement('input');
  entrada.type = 'file';
  entrada.accept = `.json,${TIPO}`;
  entrada.hidden = true;
  entrada.addEventListener('change', () => {
    const [archivo] = entrada.files;
    entrada.value = ''; // para poder elegir el mismo archivo otra vez
    if (archivo) alElegir(archivo);
  });
  return { el: entrada, abrir: () => entrada.click() };
}

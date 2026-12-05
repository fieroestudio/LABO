// LABO — dentro del rincón de mayores: CAMBIAR PIN, copia de seguridad (hacer y cargar), ajustes de los juegos, papelera y empezar de cero.
// Dos pantallas: `dentro` (las acciones) y `borrar` (la confirmación de EMPEZAR DE CERO, con pulsación de 3 s).
// Todo se lee y se escribe a través de `datos/copia.js` y `datos/de-cero.js`; aquí solo hay pantalla.

import { boton } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { div, esApaisado, esBajo } from '../interfaz/dom.js';
import { guardarArchivo, selectorDeArchivo } from '../interfaz/archivo.js';
import { conBarra } from '../interfaz/mantener.js';
import { anotarCopia, crearCopia, ErrorCopia, juntarCopia, leerCopia, MAX_BYTES, textoUltimaCopia } from '../datos/copia.js';
import { recargarAjustes } from '../datos/ajustes.js';
import { empezarDeCero } from '../datos/de-cero.js';
import { recargarPerfil, restablecerPerfil } from '../datos/perfiles.js';

export const ALTO = { vertical: 80, apaisado: 72 };
export const HUECO = 8; // el de .rincon-botones en rincon.css
const MANTENER_BORRAR = 3000; // ms

// ctx: { pantalla, ancho, estado, almacen, perfil, ajustes, ir, repintar, volver, cambiarPin, abrirBorrar, abrirPapelera, abrirAjustes }; `repintar` dibuja la pantalla viva (tras girar).
// `volver` lleva a la pantalla anterior; `cambiarPin`, `abrirBorrar`, `abrirPapelera` y `abrirAjustes` cambian de paso.
export function pintarDentro(ctx) {
  const { pantalla, ancho, estado, almacen, perfil, ajustes, ir, repintar, volver } = ctx;
  estado.cancelarMantener?.(); // una pulsación a medias no sobrevive a un redibujado
  estado.cancelarMantener = undefined;
  const apaisado = esApaisado();
  const bajo = esBajo();
  // Seis botones en una columna no caben en un móvil bajo: ahí los dos primeros van juntos en una fila (con la etiqueta en dos líneas).
  const pareja = bajo && !apaisado;
  const alto = bajo ? ALTO.apaisado : ALTO.vertical;
  const mitad = Math.floor((ancho - HUECO) / 2);
  const ficha = (etiqueta, alPulsar, extra = {}, enPareja = false) => boton({ ancho: apaisado || (pareja && enPareja) ? mitad : ancho, alto, color: 'papel', etiqueta, alPulsar, ...extra });
  const copia = (una, otra) => (pareja ? `${una}\n${otra}` : `${una} ${otra}`);

  const aviso = (texto) => { estado.aviso = texto; repintar(); };
  // Una sola operación a la vez; si falla, se explica y no se cambia nada más.
  const tarea = (hacer, fallo) => async () => {
    if (estado.ocupado) return;
    estado.ocupado = true;
    try {
      aviso(await hacer());
    } catch (error) {
      console.error(fallo, error);
      aviso(error instanceof ErrorCopia ? error.message : fallo);
    } finally {
      estado.ocupado = false;
    }
  };

  const hacerCopia = tarea(async () => {
    const fecha = new Date().toISOString().slice(0, 10);
    const resultado = await guardarArchivo(`labo-copia-${fecha}.json`, JSON.stringify(await crearCopia(almacen)));
    if (resultado === 'cancelado') return undefined;
    await anotarCopia(almacen);
    estado.ultima = undefined;
    return resultado === 'compartido' ? 'Copia hecha.' : 'Copia descargada. Guárdala en un sitio seguro.';
  }, 'No se pudo hacer la copia.');

  const cargarCopia = tarea(async () => {
    const archivo = estado.archivo;
    if (archivo.size > MAX_BYTES) throw new ErrorCopia('El archivo es demasiado grande para ser una copia de LABO.');
    const copia = leerCopia(await archivo.text());
    let cambios;
    try {
      cambios = await juntarCopia(almacen, copia);
    } finally {
      await recargarPerfil(almacen, perfil); // aunque falle a medias, el perfil en memoria sigue a lo guardado
    }
    return cambios ? `Copia cargada: ${cambios === 1 ? '1 cosa añadida' : `${cambios} cosas añadidas`} o actualizada${cambios === 1 ? '' : 's'}.` : 'Esa copia ya estaba cargada: no hay nada nuevo.';
  }, 'No se pudo cargar la copia.');

  const cuerpo = (lineas) => {
    const texto = div('rincon-texto');
    texto.innerHTML = lineas.map((l) => `<p>${l}</p>`).join('');
    const ultima = document.createElement('p');
    texto.append(ultima);
    estado.ultima ??= textoUltimaCopia(almacen).catch(() => 'Última copia: no se pudo leer');
    estado.ultima.then((t) => { if (ultima.isConnected) ultima.textContent = t; });
    return texto;
  };
  const botones = (...hijos) => {
    const caja = div('rincon-botones');
    caja.append(...hijos);
    return caja;
  };

  const conPareja = (caja) => { caja.classList.toggle('pareja', pareja); return caja; };

  if (estado.paso === 'borrar') {
    const borrar = conBarra(ficha('BORRAR TODO', () => {}, { color: 'carbon' }), {
      duracion: MANTENER_BORRAR,
      alCompletar: tarea(async () => {
        await empezarDeCero(almacen);
        await restablecerPerfil(almacen, perfil);
        await recargarAjustes(almacen, perfil.id, ajustes);
        ir('arranque');
        return undefined;
      }, 'No se pudo terminar de borrar. Prueba otra vez.'),
    });
    estado.cancelarMantener = borrar.cancelar;
    pantalla.replaceChildren(
      cabecera({ titulo: 'Empezar de cero', alVolver: volver }),
      cuerpo([
        'Se borrará todo lo de LABO en este dispositivo: creaciones, papelera y PIN. No se puede deshacer.',
        'Para borrar, mantén pulsado BORRAR TODO.', ...(estado.aviso ? [estado.aviso] : []),
      ]),
      botones(ficha('HACER COPIA', hacerCopia), borrar.caja),
    );
    return;
  }

  // Uno por visita: si se gira el móvil con el selector de archivos abierto, el archivo elegido sigue llegando.
  const selector = (estado.selector ??= selectorDeArchivo((archivo) => { estado.archivo = archivo; cargarCopia(); }));
  pantalla.replaceChildren(
    cabecera({ titulo: 'Rincón de mayores', alVolver: volver }),
    cuerpo(estado.aviso ? [estado.aviso] : []),
    conPareja(botones(
      ficha(copia('HACER', 'COPIA'), hacerCopia, {}, true),
      ficha(copia('CARGAR', 'COPIA'), selector.abrir, {}, true),
      ficha('CAMBIAR PIN', ctx.cambiarPin, { icono: 'candado', disposicion: 'fila' }),
      ficha('AJUSTES DE\nLOS JUEGOS', ctx.abrirAjustes),
      ficha('PAPELERA', ctx.abrirPapelera, { icono: 'papelera', disposicion: 'fila' }),
      ficha('EMPEZAR DE CERO', ctx.abrirBorrar),
    )),
    selector.el,
  );
}

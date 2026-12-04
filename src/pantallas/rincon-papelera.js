// LABO — la papelera, dentro del rincón de mayores: lo tirado a miniatura, cada cosa con su RECUPERAR.
// Lo tirado se borra solo a los 30 días (al abrir la app, ver datos/papelera.js). La lista se carga una vez por visita.

import { boton, LADO_TACTIL } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { div } from '../interfaz/dom.js';
import { CANTO, medidasTarjeta } from '../interfaz/tarjetas.js';
import { DIAS_PAPELERA, listarTiradas, recuperar } from '../datos/papelera.js';

// ctx: { pantalla, ancho, estado, almacen, perfil, miniaturas, repintar, volver }
export function pintarPapelera({ pantalla, ancho, estado, almacen, perfil, miniaturas, repintar, volver }) {
  const { anchoTarjeta, alto } = medidasTarjeta(ancho);

  const lista = div('nevera-lista');
  const texto = div('rincon-texto');
  texto.innerHTML = `<p>Lo tirado se borra solo a los ${DIAS_PAPELERA} días.</p>`;
  pantalla.replaceChildren(cabecera({ titulo: 'Papelera', alVolver: volver }), texto, lista);

  const recuperarAqui = async (registro) => {
    if (estado.ocupado) return;
    estado.ocupado = true;
    try {
      await recuperar(almacen, perfil, registro.id);
      estado.tiradas = undefined; // la lista ya no es esta: se vuelve a leer
    } catch (error) {
      console.error('No se pudo recuperar', error);
    } finally {
      estado.ocupado = false;
    }
    repintar();
  };
  const tarjeta = (registro) => {
    const caja = div('papelera-tarjeta');
    const cara = boton({ ancho: anchoTarjeta, alto: alto + CANTO, color: 'papel', etiqueta: 'TIRADA', disposicion: 'solo', inactivo: true });
    cara.append(miniaturas[registro.juego](registro, anchoTarjeta, alto));
    caja.append(cara, boton({ ancho: anchoTarjeta, alto: LADO_TACTIL, color: 'papel', etiqueta: 'RECUPERAR', alPulsar: () => recuperarAqui(registro) }));
    return caja;
  };
  estado.tiradas ??= listarTiradas(almacen, perfil.id).catch((error) => {
    console.error('No se pudo leer la papelera', error);
    return [];
  });
  estado.tiradas.then((tiradas) => {
    if (!lista.isConnected) return; // la carga llegó cuando ya se había salido o girado
    lista.replaceChildren(...(tiradas.length ? tiradas.map(tarjeta) : ['LA PAPELERA ESTÁ VACÍA']));
  });
}

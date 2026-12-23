// LABO — Brocha gorda, primera pantalla: "¿QUÉ PINTAS?". La hoja en blanco, el monstruo de casa, los demás monstruos y los
// dibujos guardados, en las mismas tarjetas que la nevera. Tocar una abre la pantalla de pintar (pantalla.js); sin ningún
// monstruo, HAZ UN MONSTRUO abre el editor. La lista se lee una vez por visita (en `estado`); girar redibuja sin volver a pedirla.

import { boton } from '../../interfaz/boton.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { CANTO, medidasTarjeta } from '../../interfaz/tarjetas.js';
import { tarjetaCreacion } from '../../interfaz/tarjeta-creacion.js';
import { listar } from '../../datos/nevera.js';
import { tarjetasParaPintar } from './logica.js';

const SOLO_HOJA = [{ tipo: 'hoja' }];

export function quePintas(contenedor, { ancho, ir, estado, almacen, perfil, miniaturas }) {
  const { anchoTarjeta, alto } = medidasTarjeta(ancho);

  const lista = document.createElement('div');
  lista.className = 'nevera-lista';
  const pantalla = document.createElement('div');
  pantalla.className = 'pantalla area nevera';
  pantalla.append(cabecera({ titulo: '¿QUÉ\nPINTAS?', alVolver: () => ir('area', { area: 'crear' }) }), lista);
  contenedor.append(pantalla);

  const tarjeta = (t) => {
    if (t.tipo === 'registro') return tarjetaCreacion({ registro: t.registro, anchoTarjeta, alto, perfil, miniaturas, etiqueta: 'PINTAR', alPulsar: () => ir('pintar', { registro: t.registro }) });
    const hoja = t.tipo === 'hoja';
    return boton({
      ancho: anchoTarjeta, alto: alto + CANTO, color: hoja ? 'papel' : 'calendula', etiqueta: hoja ? 'HOJA EN\nBLANCO' : 'HAZ UN\nMONSTRUO',
      alPulsar: () => ir(hoja ? 'pintar' : 'monstruo'),
    });
  };
  const pintar = (tarjetas) => {
    if (!lista.isConnected) return; // la carga llegó cuando ya se había salido o girado
    lista.replaceChildren(...tarjetas.map(tarjeta));
  };
  pintar(SOLO_HOJA); // la hoja ya, mientras llega la lista
  estado.carga ??= listar(almacen, perfil.id).then((creaciones) => tarjetasParaPintar(creaciones, perfil.casa)).catch((error) => {
    console.error('No se pudo leer la nevera', error);
    return SOLO_HOJA; // sin lista solo se puede pintar la hoja en blanco
  });
  estado.carga.then(pintar);
}

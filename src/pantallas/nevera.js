// LABO — la nevera: lo que ha creado el niño, a miniatura. Tocar una creación la abre para seguir editando.
// La lista se carga una vez por visita (en `estado`); girar redibuja sin volver a pedirla.
// Cada juego pinta sus miniaturas (`miniaturas[juego]`, ver main.js) y se abre con `ir('acciones', { registro })`;
// toda creación antes pregunta qué hacer con ella (acciones.js).

import { cabecera } from '../interfaz/cabecera.js';
import { medidasTarjeta } from '../interfaz/tarjetas.js';
import { tarjetaCreacion } from '../interfaz/tarjeta-creacion.js';
import { listar } from '../datos/nevera.js';

export function nevera(contenedor, { ancho, ir, estado, almacen, perfil, miniaturas }) {
  const { anchoTarjeta, alto } = medidasTarjeta(ancho);

  const lista = document.createElement('div');
  lista.className = 'nevera-lista';
  const pantalla = document.createElement('div');
  pantalla.className = 'pantalla area nevera';
  pantalla.append(cabecera({ titulo: 'LA NEVERA', alVolver: () => ir('casa') }), lista);
  contenedor.append(pantalla);

  const tarjeta = (registro) => tarjetaCreacion({ registro, anchoTarjeta, alto, perfil, miniaturas, alPulsar: () => ir('acciones', { registro }) });
  const pintar = (creaciones) => {
    if (!lista.isConnected) return; // la carga llegó cuando ya se había salido o girado
    lista.replaceChildren(...(creaciones.length ? creaciones.map(tarjeta) : ['AQUÍ SE GUARDA LO QUE CREAS']));
  };
  estado.carga ??= listar(almacen, perfil.id).catch((error) => {
    console.error('No se pudo leer la nevera', error);
    return [];
  });
  estado.carga.then(pintar);
}

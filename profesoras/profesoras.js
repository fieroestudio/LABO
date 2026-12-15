// Página para profesoras: pinta las preguntas, guarda lo contestado en el navegador y lo envía.
// No importa nada de la app (src/) ni lee sus datos.
import { JUEGOS, PLANEADOS, FINAL, PRINCIPIOS, AYUDA, DUDA_AYUDA, FORMULARIO } from './datos.js';
import { secciones, contestadas, construirTexto, nombreDe, crearCodigo, cuerpoFormulario } from './resumen.js';

const CLAVE = 'labo-profesoras-1';
const SECS = secciones({ ayuda: AYUDA, juegos: JUEGOS, planeados: PLANEADOS, final: FINAL });
const COLORES = { numeros: 'var(--numeros)', letras: 'var(--letras)', musica: 'var(--musica)', crear: 'var(--crear)' };

function cargar() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    if (guardado?.codigo) return guardado;
  } catch { /* sin guardado: se empieza de cero */ }
  return { codigo: crearCodigo(), respuestas: {}, enviado: null };
}
const estado = cargar();
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin espacio: se sigue sin guardar */ } };

function el(etiqueta, atributos = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) {
    if (clave === 'class') nodo.className = valor;
    else if (clave === 'style') nodo.style.cssText = valor;
    else nodo.setAttribute(clave, valor);
  }
  nodo.append(...hijos);
  return nodo;
}

function pregunta(sec, p) {
  const clave = `${sec.id}.${p.id}`;
  if (p.tipo === 'texto') {
    const campo = p.corta ? el('input', { type: 'text', maxlength: '60', autocomplete: 'off' }) : el('textarea', { maxlength: '1500' });
    campo.value = estado.respuestas[clave] ?? '';
    campo.addEventListener('input', () => cambiar(clave, campo.value));
    return el('div', {}, el('label', { style: 'font-weight:700;display:block;margin-bottom:8px' }, p.texto, campo));
  }
  const multiple = p.tipo === 'varias';
  const actuales = () => [].concat(estado.respuestas[clave] ?? []);
  const opciones = el('div', { class: 'opciones' });
  const quitar = el('button', { type: 'button', class: 'quitar' }, 'Quitar mi respuesta');
  const pintarQuitar = () => { quitar.hidden = actuales().length === 0; };
  for (const texto of p.opciones) {
    const entrada = el('input', { type: multiple ? 'checkbox' : 'radio', name: clave, value: texto });
    entrada.checked = actuales().includes(texto);
    entrada.addEventListener('change', () => {
      const marcadas = [...opciones.querySelectorAll('input:checked')].map((i) => i.value);
      cambiar(clave, multiple ? marcadas : marcadas[0]);
      pintarQuitar();
    });
    opciones.append(el('label', { class: 'opcion' }, entrada, el('span', {}, texto)));
  }
  quitar.addEventListener('click', () => {
    opciones.querySelectorAll('input').forEach((i) => { i.checked = false; });
    cambiar(clave, null);
    pintarQuitar();
  });
  pintarQuitar();
  return el('fieldset', {}, el('legend', {}, p.texto, el('span', { class: 'pista' }, multiple ? ' · toca las que quieras' : ' · toca una')), opciones, quitar);
}

function tarjeta(sec, color, ...descripcion) {
  return el('section', { class: 'tarjeta', style: `--color:${color}` },
    el('h3', {}, sec.titulo), ...descripcion, ...sec.preguntas.map((p) => pregunta(sec, p)));
}

const linea = (rotulo, texto) => el('p', {}, el('strong', {}, `${rotulo}: `), texto);

const barraTexto = el('p', { 'aria-live': 'polite' });
const botonEnviar = el('button', { type: 'button', class: 'boton' }, 'ENVIAR');
const avisos = el('div', { class: 'estado', 'aria-live': 'polite' });

function pintarBarra() {
  const texto = construirTexto(SECS, estado.respuestas);
  const n = contestadas(SECS, estado.respuestas) - (nombreDe(estado.respuestas) ? 1 : 0); // el nombre solo no es una respuesta
  barraTexto.textContent = estado.enviado === null ? `Has contestado ${n}`
    : estado.enviado === texto ? 'Enviado. Gracias' : 'Tienes cambios sin enviar';
  botonEnviar.disabled = n === 0 || estado.enviado === texto;
}

function cambiar(clave, valor) {
  if (valor === null || valor === undefined || valor === '' || (Array.isArray(valor) && !valor.length)) delete estado.respuestas[clave];
  else estado.respuestas[clave] = valor;
  guardar();
  pintarBarra();
}

function reserva(texto) {
  const copiar = el('button', { type: 'button', class: 'boton suave' }, 'COPIAR');
  copiar.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(texto); copiar.textContent = 'COPIADO'; } catch { copiar.textContent = 'NO SE PUDO COPIAR'; }
  });
  const whatsapp = el('a', { class: 'boton suave', href: `https://wa.me/?text=${encodeURIComponent(texto)}`, target: '_blank', rel: 'noopener' }, 'MANDARLO POR WHATSAPP');
  return el('div', { class: 'reserva' }, whatsapp, copiar);
}

async function enviar() {
  const texto = construirTexto(SECS, estado.respuestas);
  botonEnviar.disabled = true;
  avisos.replaceChildren();
  try {
    await fetch(FORMULARIO.url, { method: 'POST', mode: 'no-cors', body: cuerpoFormulario(FORMULARIO, estado.codigo, estado.respuestas, texto) });
    estado.enviado = texto;
    guardar();
    avisos.append(el('p', {}, 'ENVIADO. GRACIAS. Si quieres, puedes seguir y volver a enviar: vale el último envío.'));
  } catch {
    avisos.append(el('p', {}, 'No se ha podido enviar (¿sin conexión?). Puedes mandarlo de otra forma:'), reserva(texto));
  }
  pintarBarra();
}
botonEnviar.addEventListener('click', enviar);

function pintar() {
  const pagina = document.getElementById('pagina');
  const cabecera = el('header', {},
    el('h1', {}, 'LABO'),
    el('p', {}, 'LABO es una app de juegos para niños de unos 6 años (1º de primaria), pensada para usarse en casa: sin anuncios, sin puntos y sin premios.'),
    el('p', {}, 'Aquí tienes los juegos que hay y los que están planeados. Las respuestas solo las lee quien creó LABO.'),
    el('div', { class: 'como' },
      el('h2', {}, 'Cómo contestar'),
      el('ol', {},
        el('li', {}, 'Lee cada juego y, si quieres, ', el('strong', {}, 'toca una opción'), ' o escribe: se guarda sola y lo elegido se ve en negro con ✓.'),
        el('li', {}, 'Todo es opcional y lleva unos 2 minutos.'),
        el('li', {}, 'Al terminar, pulsa ', el('strong', {}, 'ENVIAR'), ' (botón amarillo, siempre visible abajo).'))),
    el('a', { class: 'boton', href: '../', target: '_blank', rel: 'noopener' }, 'PRUEBA LABO'));
  const juegos = JUEGOS.map((j) => tarjeta(j, COLORES[j.area], linea('Qué practica', j.practica), linea('Cómo se juega', j.juega)));
  const ideas = PLANEADOS.items.map((idea) => el('div', { class: 'idea' },
    el('h4', {}, idea.nombre), linea('Qué practicaría', idea.practica), linea('Cómo se jugaría', idea.juega)));
  const planeados = tarjeta(PLANEADOS, 'var(--papel-canto)', ...ideas);
  pagina.replaceChildren(cabecera, el('h2', {}, 'Cómo es LABO'), tarjeta(AYUDA, 'var(--carbon)', el('ul', { class: 'principios' }, ...PRINCIPIOS.map((t) => el('li', {}, t))), el('p', { class: 'duda' }, DUDA_AYUDA)),
    el('h2', {}, 'Juegos que hay'), ...juegos, el('h2', {}, 'Lo que viene'), planeados,
    tarjeta(FINAL, 'var(--carbon)'), avisos, el('div', { class: 'barra' }, barraTexto, botonEnviar));
  pintarBarra();
}
pintar();

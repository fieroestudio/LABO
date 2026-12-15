// Construye el texto que se envía: una línea por pregunta contestada, cada una con «• » delante
// (así se distinguen aunque el formulario se coma los saltos de línea). Sin DOM ni guardado.

export function secciones(datos) {
  return [datos.ayuda, ...datos.juegos, datos.planeados, datos.final].filter((sec) => sec.preguntas.length);
}

// Respuesta guardada → texto. 'varias' guarda una lista; el resto, un texto.
function valorLegible(valor) {
  if (Array.isArray(valor)) return valor.join(', ');
  return String(valor ?? '').trim().replace(/\s*\n\s*/g, ' / '); // un salto dentro de una respuesta no rompe la línea
}

export function contestadas(secs, respuestas) {
  return secs.reduce((total, sec) => total
    + sec.preguntas.filter((p) => valorLegible(respuestas[`${sec.id}.${p.id}`]) !== '').length, 0);
}

export function construirTexto(secs, respuestas) {
  const lineas = [];
  for (const sec of secs) {
    for (const p of sec.preguntas) {
      const valor = valorLegible(respuestas[`${sec.id}.${p.id}`]);
      if (valor !== '') lineas.push(`• ${sec.titulo.toUpperCase()} · ${p.texto} → ${valor}`);
    }
  }
  return lineas.join('\n');
}

export function nombreDe(respuestas) {
  return valorLegible(respuestas['final.nombre']);
}

export function crearCodigo(azar = Math.random) {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from({ length: 6 }, () => letras[Math.floor(azar() * letras.length)]).join('');
}

export function cuerpoFormulario(formulario, codigo, respuestas, texto) {
  return new URLSearchParams({
    [formulario.codigo]: codigo,
    [formulario.nombre]: nombreDe(respuestas),
    [formulario.respuestas]: texto,
  });
}

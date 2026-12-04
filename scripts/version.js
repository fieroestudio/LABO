// Escribe en sw.js la lista de archivos de la app y una versión calculada a partir de su contenido.
// Si ningún archivo cambia, la versión tampoco: la caché solo se renueva cuando hace falta.

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SUELTOS = ['index.html', 'manifest.webmanifest'];
const CARPETAS = ['src', 'recursos'];
const INICIO = '// <generado>';
const FIN = '// </generado>';

// Lo que nunca llega a GitHub Pages (ver .gitignore): ocultos y basura del sistema.
export function publicable(ruta) {
  const partes = ruta.split(/[\\/]/);
  const nombre = partes.at(-1);
  return !partes.some((parte) => parte.startsWith('.'))
    && nombre !== 'Thumbs.db' && nombre !== 'desktop.ini' && !nombre.endsWith('.log');
}

export function listarArchivos(raiz) {
  const archivos = [...SUELTOS];
  for (const carpeta of CARPETAS) {
    for (const entrada of readdirSync(join(raiz, carpeta), { recursive: true, withFileTypes: true })) {
      const ruta = relative(raiz, join(entrada.parentPath, entrada.name)).replaceAll('\\', '/');
      if (entrada.isFile() && publicable(ruta)) archivos.push(ruta);
    }
  }
  return archivos.sort();
}

export function calcularVersion(raiz, archivos) {
  const hash = createHash('sha256');
  for (const archivo of archivos) {
    hash.update(archivo);
    hash.update(readFileSync(join(raiz, archivo)));
  }
  return hash.digest('hex').slice(0, 10);
}

export function escribirBloque(textoSw, version, archivos) {
  const inicio = textoSw.indexOf(INICIO);
  const fin = textoSw.indexOf(FIN);
  if (inicio === -1 || fin < inicio) throw new Error(`sw.js no tiene el bloque ${INICIO} … ${FIN}`);
  const lista = archivos.map((archivo) => `  ${JSON.stringify(archivo)},`).join('\n');
  const bloque = `${INICIO}\nconst VERSION = '${version}';\nconst ARCHIVOS = [\n${lista}\n];\n`;
  return textoSw.slice(0, inicio) + bloque + textoSw.slice(fin);
}

// sw.js tal como debería quedar con los archivos actuales.
export function swActualizado(raiz) {
  const archivos = listarArchivos(raiz);
  const version = calcularVersion(raiz, archivos);
  return { version, archivos, texto: escribirBloque(readFileSync(join(raiz, 'sw.js'), 'utf8'), version, archivos) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const raiz = fileURLToPath(new URL('..', import.meta.url));
  const { version, archivos, texto } = swActualizado(raiz);
  writeFileSync(join(raiz, 'sw.js'), texto);
  console.log(`sw.js: versión ${version}, ${archivos.length} archivos`);
}

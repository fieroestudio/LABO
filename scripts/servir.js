// Servidor local para probar la app: sirve esta carpeta tal cual, como GitHub Pages.
// Uso: npm run servir  (puerto con PUERTO=xxxx)

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { publicable } from './version.js';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const PUERTO = Number(process.env.PUERTO) || 8080;
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

createServer(async (peticion, respuesta) => {
  let ruta;
  try {
    ruta = decodeURIComponent(new URL(peticion.url, 'http://localhost').pathname);
  } catch {
    respuesta.writeHead(400).end();
    return;
  }
  if (ruta.endsWith('/')) ruta += 'index.html';
  const archivo = normalize(join(RAIZ, ruta));
  if (!archivo.startsWith(RAIZ) || !publicable(archivo.slice(RAIZ.length))) {
    respuesta.writeHead(403).end();
    return;
  }
  try {
    const contenido = await readFile(archivo);
    respuesta.writeHead(200, {
      'Content-Type': TIPOS[extname(archivo)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    respuesta.end(contenido);
  } catch {
    respuesta.writeHead(404).end('No encontrado');
  }
}).listen(PUERTO, '127.0.0.1', () => {
  console.log(`LABO en http://localhost:${PUERTO}/`);
});

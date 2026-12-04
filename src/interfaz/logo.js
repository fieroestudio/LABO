// LABO — logotipo de la app (recursos/marca/logo-labo.svg, 1025 × 380), a un ancho dado.

export function logo(ancho) {
  const img = document.createElement('img');
  img.src = 'recursos/marca/logo-labo.svg';
  img.alt = 'LABO';
  img.width = 1025;
  img.height = 380;
  img.style.width = `${ancho}px`;
  img.style.height = 'auto';
  return img;
}

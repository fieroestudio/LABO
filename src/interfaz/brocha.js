// LABO — brocha: capta un trazo con el dedo, el lápiz o el ratón (eventos de puntero) y lo dibuja en vivo en un <canvas>
// que cubre el papel. Solo pinta el primer dedo. Al soltar entrega los puntos (en px del papel) y se limpia: el trazo ya
// vive en la escena (pintura.js) y se dibuja desde allí. Sin sonido. Es una pieza suelta: no sabe nada de monstruos.
// `zonas`: dónde se puede pintar, una lista de zonas { contornos (puntos { x, y } en px del papel), color }; fuera de ellas
// no queda nada, y si dos se solapan se pinta en las dos (la última, encima). Sin zonas (null), todo el papel es pintable
// (un lienzo en blanco). Con `color` null, cada zona se pinta con el suyo (la goma). Color y grosor (px) no cambian durante un trazo.

const DISTANCIA_MINIMA = 1; // px entre dos puntos guardados

export function brocha({ zonas = null, color, grosor, alTrazo }) {
  const lienzo = document.createElement('canvas');
  lienzo.className = 'brocha';
  let trazo = null; // { id, puntos, pincel, esquina } mientras se pinta

  const preparar = () => {
    const { width, height } = lienzo.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    lienzo.width = Math.max(1, Math.round(width * dpr)); // al cambiar el tamaño, el lienzo se limpia solo
    lienzo.height = Math.max(1, Math.round(height * dpr));
    const ctx = lienzo.getContext('2d');
    ctx.scale(dpr, dpr);
    Object.assign(ctx, { lineWidth: grosor, lineCap: 'round', lineJoin: 'round' });
    return { ctx, caminos: zonas?.map(({ contornos, color: suyo }) => ({ camino: caminoDe(contornos), color: color ?? suyo })) };
  };
  const caminoDe = (contornos) => {
    const camino = new Path2D();
    for (const c of contornos) {
      c.forEach((p, i) => (i ? camino.lineTo(p.x, p.y) : camino.moveTo(p.x, p.y)));
      camino.closePath();
    }
    return camino;
  };
  // Un tramo del trazo, dentro de cada zona (el recorte de una zona no resta el de otra donde se solapan).
  const raya = ({ ctx, caminos }, a, b) => {
    for (const { camino, color: tinta } of caminos ?? [{ camino: null, color }]) {
      ctx.save();
      ctx.strokeStyle = tinta;
      if (camino) ctx.clip(camino, 'evenodd');
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.stroke();
      ctx.restore();
    }
  };
  const limpiar = () => {
    trazo = null;
    lienzo.width = lienzo.width; // vaciar el lienzo
  };
  const punto = (e, { left, top }) => [e.clientX - left, e.clientY - top];
  const anadir = (p) => {
    const [a, b] = [trazo.puntos.at(-1), p];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < DISTANCIA_MINIMA) return;
    trazo.puntos.push(b);
    raya(trazo.pincel, a, b);
  };

  lienzo.addEventListener('pointerdown', (e) => {
    if (trazo || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    lienzo.setPointerCapture(e.pointerId);
    const pincel = preparar();
    const esquina = lienzo.getBoundingClientRect(); // el lienzo no se mueve durante un trazo
    const p = punto(e, esquina);
    trazo = { id: e.pointerId, puntos: [p], pincel, esquina };
    raya(pincel, p, [p[0], p[1] + 0.01]); // un toque suelto deja un punto redondo
  });
  lienzo.addEventListener('pointermove', (e) => {
    if (trazo?.id !== e.pointerId) return;
    for (const c of e.getCoalescedEvents?.() ?? [e]) anadir(punto(c, trazo.esquina));
  });
  lienzo.addEventListener('pointerup', (e) => {
    if (trazo?.id !== e.pointerId) return;
    const puntos = trazo.puntos;
    limpiar();
    alTrazo(puntos);
  });
  // Sin soltar bien (cancelado, o el lienzo pierde el puntero al girar): el trazo se descarta y se puede volver a pintar.
  for (const evento of ['pointercancel', 'lostpointercapture']) lienzo.addEventListener(evento, (e) => { if (trazo?.id === e.pointerId) limpiar(); });
  lienzo.addEventListener('contextmenu', (e) => e.preventDefault());
  return lienzo;
}

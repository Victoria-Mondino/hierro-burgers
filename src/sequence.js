// Motor de secuencia: dibuja en un <canvas> el frame que corresponde al scroll.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * @param {object} o
 * @param {HTMLElement} o.section   sección que se pinea
 * @param {HTMLCanvasElement} o.canvas
 * @param {object} o.store         createFrameStore()
 * @param {number} o.from, o.to    rango de frames (1-based, inclusive)
 * @param {() => number} o.pinLength  px de scroll que dura el pin
 * @param {object} o.focus         {x, y, width} de la hamburguesa dentro del video (0–1)
 * @param {number} [o.lead]        fracción inicial quieta en `from` (para el hero)
 * @param {number} [o.tail]        fracción final quieta en `to`
 * @param {(frame:number, progress:number) => void} [o.onProgress]
 */
export function createSequence({ section, canvas, store, from, to, pinLength, focus, lead = 0, tail = 0, onProgress }) {
  const ctx = canvas.getContext('2d', { alpha: true });
  const state = { frame: from };
  let drawn = -1;
  let lastImg = null;
  let queued = false;
  let visible = false;
  let lastFrame = from;
  let w = 0, h = 0, dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    drawn = -1;
    draw();
  }

  // "cover" en pantallas horizontales. En verticales la hamburguesa ocupa ~90% del ancho
  // y el fondo crema de la sección rellena arriba y abajo (bordes con fundido).
  function rect(iw, ih) {
    if (w / h >= 1) {
      const s = Math.max(w / iw, h / ih);
      // usa el margen del recorte para correr la hamburguesa a la derecha (los textos van a la izquierda)
      const x = Math.min(0, Math.max(w - iw * s, w * 0.6 - focus.x * iw * s));
      return { x, y: (h - ih * s) / 2, s, cover: true };
    }
    const s = Math.max((w * 0.9) / (focus.width * iw), w / iw);
    const x = w / 2 - focus.x * iw * s;
    const y = h * 0.6 - focus.y * ih * s;
    return { x, y, s, cover: ih * s >= h && y <= 0 && y + ih * s >= h };
  }

  function draw() {
    queued = false;
    const i = Math.round(state.frame);
    const img = store.get(i);
    if (!img || !w) return;
    // Se compara por imagen: si se dibujó un frame vecino (el pedido no estaba listo),
    // cuando llegue el correcto se vuelve a dibujar.
    if (img === lastImg && drawn === i) return;
    drawn = i;
    lastImg = img;
    const iw = img.width, ih = img.height;
    const r = rect(iw, ih);
    const dw = iw * r.s, dh = ih * r.s;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, r.x, r.y, dw, dh);
    if (!r.cover) {
      // funde arriba y abajo para que no se note el borde del video
      const fade = Math.min(90, dh * 0.18);
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      const g = ctx.createLinearGradient(0, r.y, 0, r.y + dh);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(fade / dh, 'rgba(0,0,0,1)');
      g.addColorStop(1 - fade / dh, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  const schedule = () => {
    if (!queued && visible) {
      queued = true;
      requestAnimationFrame(draw);
    }
  };

  // Redibuja cuando termina de decodificar el frame que estábamos esperando.
  store.onDecoded((i) => {
    if (visible && i === Math.round(state.frame)) { lastImg = null; schedule(); }
  });

  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  if (lead) tl.to({}, { duration: lead });
  tl.to(state, {
    frame: to,
    snap: 'frame',
    duration: 1 - lead - tail,
    onUpdate() {
      const f = Math.round(state.frame);
      if (f !== lastFrame) {
        store.warm(f, f > lastFrame ? 1 : -1);
        lastFrame = f;
      }
      schedule();
    },
  });
  if (tail) tl.to({}, { duration: tail });

  const st = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => `+=${pinLength()}`,
    pin: true,
    scrub: 0.6,
    animation: tl,
    invalidateOnRefresh: true,
    onUpdate: (self) => onProgress?.(state.frame, self.progress),
  });
  // También le avisamos a los textos cuando el scrub sigue moviendo el frame.
  tl.eventCallback('onUpdate', () => onProgress?.(state.frame, st.progress));

  // Solo dibujamos cuando la sección está en pantalla.
  ScrollTrigger.create({
    trigger: section.parentElement, // el pin-spacer: mide la sección + todo el tramo pineado
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      visible = self.isActive;
      if (visible) { drawn = -1; schedule(); }
    },
  });

  window.addEventListener('resize', resize);
  resize();
  visible = ScrollTrigger.isInViewport(section);
  schedule();

  return { state, tl, st, draw: () => { drawn = -1; schedule(); }, get drawnFrame() { return drawn; }, get drawnSize() { return lastImg && [lastImg.width, lastImg.height]; } };
}

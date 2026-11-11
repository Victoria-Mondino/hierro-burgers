import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

import { content } from './content.js';
import { createFrameStore } from './frames.js';
import { initBuild } from './scenes/build.js';
import { initBox } from './scenes/box.js';
import { initInfo, initNav } from './scenes/info.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const html = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.innerWidth < 768;

const preLogo = document.querySelector('.preloader .logo');
const prePct = document.querySelector('.preloader__pct span');
function progress(p) {
  preLogo.style.setProperty('--p', p.toFixed(3));
  prePct.textContent = String(Math.round(p * 100)).padStart(2, '0');
}

async function boot() {
  if (reducedMotion) {
    initInfo({ reducedMotion });
    // Sin pin ni scrub: los frames 144 y 192 quedan como imágenes fijas con sus textos.
    await document.fonts.ready;
    progress(1);
    html.classList.add('is-loaded');
    return;
  }

  html.classList.add('is-enhanced');

  const store = createFrameStore({
    count: content.frames.count,
    path: content.frames.path,
    maxDecoded: isMobile() ? 36 : 72,
  });

  // Preloader con progreso real: fuentes + los primeros 48 frames decodificados.
  const fonts = document.fonts.ready.then(() => progress(0.1));
  await Promise.all([
    fonts,
    store.preload(1, 48, { concurrency: 8, decodeToo: true, onProgress: (p) => progress(0.1 + p * 0.9) }),
  ]);

  // Smooth scroll sincronizado con ScrollTrigger
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.4 });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    })
  );

  // Se crean en el orden de la página: así cada pin mide bien a los de arriba.
  const build = initBuild({ store, content, isMobile });
  initInfo({ reducedMotion, lenis });
  const box = initBox({ store, content, isMobile });
  initNav();
  ScrollTrigger.refresh();

  // El resto del armado baja en segundo plano (solo comprimido; se decodifica al scrollear).
  store.preload(49, content.build.to, { concurrency: 4 });

  if (import.meta.env.DEV) window.__hierro = { store, build, box, lenis, ScrollTrigger };

  await new Promise((r) => setTimeout(r, 350)); // que se vea el logo lleno
  html.classList.add('is-loaded');
}

boot().catch((err) => {
  console.error(err);
  html.classList.remove('is-enhanced');
  html.classList.add('is-loaded');
});

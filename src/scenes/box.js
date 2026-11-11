// Escena 3 — La caja (frames 145–192) + sello + CTA.
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { createSequence } from '../sequence.js';

export function initBox({ store, content, isMobile }) {
  const cfg = content.box;
  const section = document.querySelector('.seq--box');
  const title = section.querySelector('.box__title');
  const stamp = section.querySelector('.box__stamp');
  const cta = section.querySelector('.box__cta');
  const split = SplitText.create(title, { type: 'words', mask: 'words' });

  // Título: entra por palabra al llegar a la sección
  gsap.from(split.words, {
    yPercent: 110, duration: 0.9, stagger: 0.07, ease: 'power3.out',
    scrollTrigger: { trigger: section, start: 'top 70%', toggleActions: 'play none none reverse' },
  });

  // Sello: rota y se estampa al llegar al último frame
  gsap.set(stamp, { autoAlpha: 0, scale: 2.2, rotate: -120 });
  gsap.set(cta, { autoAlpha: 0, y: 24 });
  const stampIn = gsap.timeline({ paused: true })
    .to(stamp, { autoAlpha: 1, scale: 1, rotate: -12, duration: 0.55, ease: 'power4.in' })
    .to(stamp, { scale: 1.06, duration: 0.08, ease: 'power1.out' })
    .to(stamp, { scale: 1, duration: 0.35, ease: 'back.out(3)' })
    .fromTo(section.querySelector('.seq__stage'), { x: 0 }, { x: 3, duration: 0.04, repeat: 5, yoyo: true, ease: 'none', clearProps: 'x' }, '<-0.1')
    .to(cta, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.1');

  let shown = false;
  const seq = createSequence({
    section,
    canvas: section.querySelector('.seq__canvas'),
    store,
    from: cfg.from,
    to: cfg.to,
    focus: content.frames.focus,
    lead: 0.04,
    tail: 0.16,
    pinLength: () => window.innerHeight * (isMobile() ? cfg.pinVhMobile : cfg.pinVh) / 100,
    onProgress: (frame) => {
      const end = Math.round(frame) >= cfg.to - 1;
      if (end && !shown) { shown = true; stampIn.timeScale(1).play(0); }
      if (!end && shown) { shown = false; stampIn.timeScale(2.5).reverse(); }
    },
  });

  // Los frames de la caja se precargan cuando el usuario llega al Menú.
  gsap.timeline({
    scrollTrigger: {
      trigger: '#menu', start: 'top bottom', once: true,
      onEnter: () => store.preload(cfg.from, cfg.to, { concurrency: 4 }).then(() => store.decode(cfg.from)),
    },
  });

  return seq;
}

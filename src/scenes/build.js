// Escena 1 — Hero + armado (frames 1–144).
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { createSequence } from '../sequence.js';

export function initBuild({ store, content, isMobile }) {
  const cfg = content.build;
  const section = document.querySelector('.seq--build');
  const hero = section.querySelector('.seq__hero');
  const chapters = [...section.querySelectorAll('.chapter')];
  const bar = section.querySelector('.seq__progress span');
  const splits = chapters.map((el) => SplitText.create(el.querySelector('.chapter__title'), { type: 'words', mask: 'words' }));

  let active = -2; // -1 = hero
  function setActive(idx) {
    if (idx === active) return;
    const prev = active;
    active = idx;
    const down = idx > prev;

    // Hero (tagline grande) solo al principio
    gsap.to(hero, { autoAlpha: idx === -1 ? 1 : 0, y: idx === -1 ? 0 : -40, duration: 0.6, ease: 'power3.out', overwrite: true });

    chapters.forEach((el, i) => {
      const words = splits[i].words;
      const rest = el.querySelectorAll('.chapter__count, .chapter__text, .chapter__cta');
      if (i === idx) {
        el.classList.add('is-active');
        gsap.set(el, { autoAlpha: 1 });
        gsap.fromTo(words, { yPercent: down ? 110 : -110 }, { yPercent: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out', overwrite: true });
        gsap.fromTo(rest, { autoAlpha: 0, y: down ? 18 : -18 }, { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.15, stagger: 0.06, ease: 'power2.out', overwrite: true });
      } else if (i === prev) {
        el.classList.remove('is-active');
        gsap.to(words, { yPercent: down ? -110 : 110, duration: 0.45, stagger: 0.03, ease: 'power2.in', overwrite: true });
        gsap.to(rest, { autoAlpha: 0, y: down ? -18 : 18, duration: 0.35, ease: 'power2.in', overwrite: true });
        gsap.to(el, { autoAlpha: 0, duration: 0.01, delay: 0.5 });
      } else {
        el.classList.remove('is-active');
        gsap.set(el, { autoAlpha: 0 });
      }
      el.setAttribute('aria-hidden', String(i !== idx));
    });
  }

  const seq = createSequence({
    section,
    canvas: section.querySelector('.seq__canvas'),
    store,
    from: cfg.from,
    to: cfg.to,
    focus: content.frames.focus,
    lead: 0.05,
    tail: 0.05,
    pinLength: () => window.innerHeight * (isMobile() ? cfg.pinVhMobile : cfg.pinVh) / 100,
    onProgress: (frame, progress) => {
      bar.style.transform = `scaleX(${progress})`;
      if (progress < 0.03) return setActive(-1);
      const f = Math.round(frame);
      const idx = cfg.chapters.findIndex((c) => f >= c.from && f <= c.to);
      setActive(idx === -1 ? cfg.chapters.length - 1 : idx);
    },
  });

  gsap.set(chapters, { autoAlpha: 0 });
  setActive(-1);
  return seq;
}

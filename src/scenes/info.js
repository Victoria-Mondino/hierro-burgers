// Escena 2 — Información con scroll creativo:
// Nosotros (pin + texto que se enciende + video que se abre + contador),
// marquee que reacciona a la velocidad, Menú en scroll horizontal con burgers que se arman,
// Combos con anillo que gira, Opiniones apiladas y Dónde estamos con badge "abierto ahora".
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

const fmt = (n) => Math.round(n).toLocaleString('es-AR').replace(/,/g, '.');

export function initInfo({ reducedMotion, lenis }) {
  initLoops(reducedMotion);
  initOpenBadge();
  if (reducedMotion) return initNav();

  const mm = gsap.matchMedia();
  initAbout(mm);
  initMarquee(lenis);
  initMenu();
  initCombos();
  initReviews();
  initLocation();
}

/* ---------- Nosotros ---------- */
function initAbout(mm) {
  const section = document.querySelector('.about');
  const story = section.querySelector('.about__story');
  const media = section.querySelector('.about__media');
  const video = media.querySelector('video');
  const stat = section.querySelector('.about__stat-value');
  const items = section.querySelectorAll('.timeline li');
  const words = SplitText.create(story, { type: 'words' }).words;
  const counter = { v: 0 };
  const paintCount = () => (stat.textContent = stat.dataset.prefix + fmt(counter.v));

  const build = (tl) => {
    counter.v = 0;
    tl.fromTo(words, { opacity: 0.12 }, { opacity: 1, stagger: 0.05, ease: 'none', duration: 0.05 }, 0)
      .fromTo(media, { clipPath: 'circle(14% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', ease: 'power2.inOut', duration: 1.6 }, 0)
      .fromTo(video, { scale: 1.35 }, { scale: 1, ease: 'power2.out', duration: 1.6 }, 0)
      .fromTo(items, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, stagger: 0.3, duration: 0.4, ease: 'power2.out' }, 0.7)
      .fromTo(section.querySelector('.about__stat'), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 1.3)
      .fromTo(counter, { v: 0 }, { v: +stat.dataset.count, duration: 0.9, ease: 'power2.out', onUpdate: paintCount }, 1.3);
  };

  mm.add('(min-width: 900px)', () => {
    build(gsap.timeline({ scrollTrigger: { trigger: section, start: 'top top', end: '+=170%', pin: '.about__pin', scrub: 0.8 } }));
  });
  mm.add('(max-width: 899px)', () => {
    build(gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 70%', end: 'bottom 75%', scrub: 0.6 } }));
  });
}

/* ---------- Marquee ---------- */
function initMarquee(lenis) {
  const rows = [...document.querySelectorAll('.marquee__row')];
  const tweens = rows.map((row) => {
    const inner = row.querySelector('.marquee__inner');
    const left = row.classList.contains('marquee__row--left');
    return gsap.fromTo(inner, { xPercent: left ? 0 : -33.333 }, { xPercent: left ? -33.333 : 0, duration: 30, ease: 'none', repeat: -1 });
  });
  // La velocidad del scroll acelera el marquee (y lo da vuelta al subir) y lo inclina un poco
  const skew = gsap.quickTo('.marquee__row', 'skewY', { duration: 0.6, ease: 'power3.out' });
  let dir = 1, target = 1;
  lenis?.on('scroll', ({ velocity, direction }) => {
    if (direction) dir = direction;
    target = dir * (1 + Math.min(Math.abs(velocity) * 0.3, 8));
    skew(gsap.utils.clamp(-3, 3, velocity * -0.2));
  });
  gsap.ticker.add(() => {
    target += (dir - target) * 0.04; // vuelve solo a la velocidad base
    tweens.forEach((t) => t.timeScale(t.timeScale() + (target - t.timeScale()) * 0.15));
  });
}

/* ---------- Menú: scroll horizontal ---------- */
function initMenu() {
  const section = document.querySelector('.menu');
  const track = section.querySelector('.menu__track');
  const cards = [...section.querySelectorAll('.card')];
  const count = section.querySelector('.menu__count b');
  const bar = section.querySelector('.menu__bar span');
  const intro = section.querySelector('.menu__intro');
  const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);

  section.classList.add('is-horizontal');
  const h = gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => '+=' + dist(),
      pin: '.menu__pin',
      scrub: 1,
      invalidateOnRefresh: true,
    },
    // El contador y la barra siguen al carrusel (no al scroll crudo, que va adelantado por el scrub)
    onUpdate() {
      bar.style.transform = `scaleX(${this.progress()})`;
      const mid = window.innerWidth / 2;
      let best = 0, bestD = Infinity;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      count.textContent = String(best + 1).padStart(2, '0');
    },
  });

  // La foto de portada entra girando cuando aparece el menú
  const cover = section.querySelector('.menu__cover');
  if (cover) {
    gsap.from(cover, {
      y: 80, rotate: 8, autoAlpha: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 60%', toggleActions: 'play none none reverse' },
    });
  }

  // El bloque de entrada se queda atrás (parallax) y se desvanece
  gsap.to(intro, {
    x: () => window.innerWidth * 0.35, autoAlpha: 0.15, ease: 'none',
    scrollTrigger: { trigger: intro, containerAnimation: h, start: 'left left', end: 'right left', scrub: true },
  });

  cards.forEach((card) => {
    const price = card.querySelector('.card__price');
    const photo = card.querySelector('.card__photo');
    // Las cards que ya se ven cuando llega el menú se animan al entrar la sección (vertical);
    // el resto, cuando entran con el scroll horizontal.
    const visibleAtStart = card.offsetLeft < window.innerWidth * 0.8;
    const enter = gsap.timeline({
      scrollTrigger: visibleAtStart
        ? { trigger: section, start: 'top 55%', toggleActions: 'play none none reverse' }
        : { trigger: card, containerAnimation: h, start: 'left 80%', toggleActions: 'play none none reverse' },
    });
    if (visibleAtStart) enter.delay(0.15 * cards.indexOf(card));

    if (photo) {
      const img = photo.querySelector('img');
      // La foto se abre desde abajo con un zoom que se asienta
      enter
        .fromTo(photo, { clipPath: 'inset(100% 0% 0% 0% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 0.9, ease: 'power4.inOut' })
        .fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.3, ease: 'power3.out' }, 0);
      // Parallax: la foto se desliza dentro de la card mientras pasa el carrusel
      gsap.fromTo(img, { xPercent: 6 }, {
        xPercent: -6, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: h, start: 'left right', end: 'right left', scrub: true },
      });
    } else {
      // Ilustración: las capas caen y se apilan
      enter.from(card.querySelectorAll('.layer'), { y: -240, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: 'bounce.out' });
    }
    enter
      .from(card.querySelectorAll('.card__name, .card__desc'), { y: 24, autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out' }, '-=0.6')
      .from(price, { scale: 0, rotate: -25, duration: 0.5, ease: 'back.out(2.5)' }, '-=0.3');

    // Giro leve según la posición en pantalla
    gsap.fromTo(card, { rotate: 2.5, y: 24 }, {
      rotate: -2.5, y: -12, ease: 'none',
      scrollTrigger: { trigger: card, containerAnimation: h, start: 'left right', end: 'right left', scrub: true },
    });

    // Tilt 3D con el mouse
    if (window.matchMedia('(hover: hover)').matches) {
      const art = card.querySelector('.card__art');
      const rx = gsap.quickTo(art, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const ry = gsap.quickTo(art, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 22);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 16);
      });
      card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }
  });

  // Teclado: si algo del track recibe foco, lo traemos a pantalla
  section.addEventListener('focusin', (e) => {
    const item = e.target.closest('.card, .extras');
    if (!item) return;
    const st = h.scrollTrigger;
    const p = gsap.utils.clamp(0, 1, (item.offsetLeft - window.innerWidth * 0.2) / dist());
    window.scrollTo(0, st.start + p * (st.end - st.start));
  });
}

/* ---------- Combos ---------- */
function initCombos() {
  const section = document.querySelector('.combos');
  const title = SplitText.create(section.querySelector('.combos__title'), { type: 'words,chars', mask: 'chars' });

  gsap.to('.combos__ring-text', {
    rotate: 300, ease: 'none',
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
  });
  gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 70%', toggleActions: 'play none none reverse' } })
    .from('.combos__ring', { scale: 0.5, autoAlpha: 0, rotate: -40, duration: 1, ease: 'power3.out' }, 0)
    .from(title.chars, { yPercent: 110, stagger: 0.03, duration: 0.7, ease: 'power3.out' }, 0.1)
    .from('.combos__text', { autoAlpha: 0, y: 20, duration: 0.5 }, '-=0.4')
    .from('.combos__price', { scale: 0.3, autoAlpha: 0, rotate: -14, duration: 0.6, ease: 'back.out(2.4)' }, '-=0.3');

  gsap.fromTo('.ticket', { rotate: 16, y: 140, autoAlpha: 0 }, {
    rotate: -5, y: 0, autoAlpha: 1, ease: 'power2.out',
    scrollTrigger: { trigger: section, start: 'top 85%', end: 'center 60%', scrub: 0.8 },
  });
}

/* ---------- Opiniones apiladas ---------- */
function initReviews() {
  const section = document.querySelector('.reviews');
  const cards = [...section.querySelectorAll('.review')];
  section.classList.add('is-stacked');
  cards.forEach((card, i) => {
    const fig = card.querySelector('figure');
    gsap.from(fig, {
      y: 160, rotate: i % 2 ? 7 : -7, autoAlpha: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: card, start: 'top 92%', toggleActions: 'play none none reverse' },
    });
    const next = cards[i + 1];
    if (!next) return;
    // Cuando llega la siguiente, la anterior se achica, se inclina y se oscurece
    gsap.to(fig, {
      scale: 0.9, filter: 'brightness(0.82)', rotate: i % 2 ? 3 : -3, ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true },
    });
  });
  gsap.from('.reviews__title', {
    yPercent: 40, autoAlpha: 0, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: section, start: 'top 75%', toggleActions: 'play none none reverse' },
  });
}

/* ---------- Dónde estamos ---------- */
function initLocation() {
  const section = document.querySelector('.location');
  gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 70%', toggleActions: 'play none none reverse' } })
    .from(section.querySelectorAll('.location__street .line > span'), { yPercent: 105, duration: 1, stagger: 0.12, ease: 'power4.out' })
    .from(section.querySelectorAll('.location__address, .maps-btn, .hours > div'), { autoAlpha: 0, y: 24, stagger: 0.08, duration: 0.6, ease: 'power2.out' }, '-=0.6');

  // Botón magnético
  const btn = section.querySelector('.maps-btn');
  if (window.matchMedia('(hover: hover)').matches) {
    const x = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
    const y = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3);
      y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    btn.addEventListener('pointerleave', () => { x(0); y(0); });
  }
}

/* ---------- "Abierto ahora" con la hora de Rosario ---------- */
function initOpenBadge() {
  const el = document.querySelector('[data-open-badge]');
  if (!el) return;
  const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const OPEN = 19 * 60 + 30, CLOSE = 30; // 19:30 a 00:30 · lunes cerrado
  const openDay = (d) => d !== 1;

  function now() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Argentina/Cordoba', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value;
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')), min: +get('hour') * 60 + +get('minute') };
  }

  function update() {
    const { day, min } = now();
    const yesterday = (day + 6) % 7;
    const open = (openDay(day) && min >= OPEN) || (openDay(yesterday) && min < CLOSE);
    let text;
    if (open) text = 'Abierto ahora · cerramos 00:30';
    else if (openDay(day) && min < OPEN) text = 'Cerrado · abrimos hoy 19:30';
    else {
      let d = (day + 1) % 7;
      while (!openDay(d)) d = (d + 1) % 7;
      text = `Cerrado · abrimos ${d === (day + 1) % 7 ? 'mañana' : 'el ' + DAYS[d]} 19:30`;
    }
    el.classList.toggle('is-open', open);
    el.querySelector('b').textContent = text;
    el.hidden = false;
  }
  update();
  setInterval(update, 60000);
}

/* ---------- Loops de video ---------- */
function initLoops(reducedMotion) {
  if (reducedMotion) return; // queda el póster
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target: v, isIntersecting }) => {
        if (isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          v.play().catch(() => {});
        } else v.pause();
      }),
    { rootMargin: '200px 400px' }
  );
  document.querySelectorAll('video.loop').forEach((v) => io.observe(v));
}

/* ---------- Navbar ---------- */
// Se llama desde main.js después de crear TODOS los pins (incluida la caja).
export function initNav() {
  const nav = document.querySelector('.nav');
  const solid = new Set(), dark = new Set();
  const sync = () => {
    nav.classList.toggle('nav--solid', solid.size > 0);
    nav.classList.toggle('nav--dark', dark.size > 0);
  };
  document.querySelectorAll('.about, .marquee, .menu, .combos, .reviews, .location, .footer').forEach((el) => {
    const isDark = el.matches('.menu, .footer');
    ScrollTrigger.create({
      trigger: el,
      start: 'top 40px',
      end: 'bottom 40px',
      onToggle: (self) => {
        solid[self.isActive ? 'add' : 'delete'](el);
        if (isDark) dark[self.isActive ? 'add' : 'delete'](el);
        sync();
      },
    });
  });
}

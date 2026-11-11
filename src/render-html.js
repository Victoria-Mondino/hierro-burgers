// content.js → HTML estático. Corre en Node desde vite.config.js,
// así todo el contenido está en el HTML aunque el JS del navegador falle.
import { formatPrice } from './content.js';
import { burgerSvg } from './burger-svg.js';

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = (n) => String(n).padStart(2, '0');

// Logo: la "O" va aparte con ancho fijo para que la marca de plancha caiga justo encima.
const logoType = `<text x="0" y="50" textLength="214" lengthAdjust="spacingAndGlyphs" class="logo__type">HIERR</text><text x="222" y="50" textLength="50" lengthAdjust="spacingAndGlyphs" class="logo__type">O</text>`;
export const logoSvg = (id = 'logo', label = 'HIERRO') => `
<svg class="logo" viewBox="0 0 280 60" role="img" aria-label="${esc(label)}">
  <defs><clipPath id="${id}-clip">${logoType}</clipPath></defs>
  <g class="logo__base">${logoType}</g>
  <g clip-path="url(#${id}-clip)"><rect class="logo__fill" x="0" y="0" width="280" height="60"/></g>
  <rect class="logo__mark" x="214" y="27" width="66" height="4.5" rx="1" transform="rotate(-6 247 29)"/>
</svg>`;

const loopVideo = (name, label) => `
  <video class="loop" muted loop playsinline preload="none" poster="loops/${name}.webp" data-src="loops/${name}.mp4" aria-label="${esc(label)}"></video>`;

const stampSvg = (text) => `
<svg class="stamp" viewBox="0 0 200 200" role="img" aria-label="${esc(text)}">
  <defs><path id="stamp-circle" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0"/></defs>
  <circle cx="100" cy="100" r="96" class="stamp__bg"/>
  <circle cx="100" cy="100" r="88" class="stamp__ring"/>
  <circle cx="100" cy="100" r="52" class="stamp__ring"/>
  <text class="stamp__text"><textPath href="#stamp-circle" textLength="440">${esc(text.toUpperCase())} · ${esc(text.toUpperCase())} ·</textPath></text>
  <g class="stamp__flame" transform="translate(100 100)">
    <path d="M0-30c6 10 18 16 18 32a18 18 0 0 1-36 0c0-9 5-14 9-19 1 7 4 10 8 11-3-9-2-17 1-24z"/>
    <rect x="-26" y="-2" width="52" height="4" rx="1" transform="rotate(-8)"/>
  </g>
</svg>`;

export function renderHead(c) {
  const s = c.site;
  const L = c.location;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: c.brand.name,
    description: s.description,
    url: s.url,
    image: s.url + s.ogImage,
    servesCuisine: ['Hamburguesas', 'Smash burgers'],
    priceRange: '$$',
    telephone: c.box.whatsapp.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: L.street,
      addressLocality: L.city,
      addressRegion: L.region,
      postalCode: L.postalCode,
      addressCountry: L.country,
    },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: L.openDays, opens: L.opens, closes: L.closes }],
    sameAs: [`https://www.instagram.com/${c.footer.instagram}/`],
    hasMenu: {
      '@type': 'Menu',
      hasMenuSection: [
        {
          '@type': 'MenuSection',
          name: 'Hamburguesas',
          hasMenuItem: c.menu.items.map((i) => ({
            '@type': 'MenuItem', name: i.name, description: i.desc,
            offers: { '@type': 'Offer', price: i.price, priceCurrency: 'ARS' },
          })),
        },
        {
          '@type': 'MenuSection',
          name: c.menu.extrasTitle,
          hasMenuItem: c.menu.extras.map((i) => ({
            '@type': 'MenuItem', name: i.name,
            offers: { '@type': 'Offer', price: i.price, priceCurrency: 'ARS' },
          })),
        },
      ],
    },
  };
  return `
    <title>${esc(s.title)}</title>
    <meta name="description" content="${esc(s.description)}" />
    <link rel="canonical" href="${esc(s.url)}/" />
    <meta property="og:type" content="restaurant" />
    <meta property="og:locale" content="es_AR" />
    <meta property="og:title" content="${esc(s.title)}" />
    <meta property="og:description" content="${esc(s.description)}" />
    <meta property="og:url" content="${esc(s.url)}/" />
    <meta property="og:image" content="${esc(s.url + s.ogImage)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="670" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preload" as="fetch" href="${c.frames.path(c.build.from)}" type="image/webp" crossorigin="anonymous" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;
}

export function renderNav(c) {
  return `
<header class="nav">
  <a href="#armado" class="nav__logo">${logoSvg('logo-nav', 'HIERRO — inicio')}</a>
  <nav aria-label="Principal">
    <ul class="nav__links">
      ${c.nav.map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`).join('')}
    </ul>
    <a class="btn btn--mostaza btn--small" href="#pedir">${esc(c.orderLabel)}</a>
  </nav>
</header>`;
}

export function renderBuild(c) {
  const b = c.build;
  const total = pad(b.chapters.length);
  const chapters = b.chapters
    .map(
      (ch, i) => `
      <li class="chapter" data-from="${ch.from}" data-to="${ch.to}">
        <p class="chapter__count mono"><span>${pad(i + 1)}</span> / ${total}</p>
        <h2 class="chapter__title">${esc(ch.title)}</h2>
        <p class="chapter__text">${esc(ch.text)}</p>
        ${ch.cta ? `<a class="btn btn--carbon chapter__cta" href="${ch.cta.href}">${esc(ch.cta.label)}</a>` : ''}
      </li>`
    )
    .join('');
  return `
<section class="seq seq--build" id="armado" aria-labelledby="hero-title">
  <div class="seq__stage">
    <canvas class="seq__canvas" role="img" aria-label="Animación: una hamburguesa se arma capa por capa sobre fondo crema. Salsa barbacoa, lechuga, medallón, cheddar que se funde, tomate, cebolla morada, pepinos y pan con sésamo."></canvas>
    <img class="seq__fallback" src="${c.frames.path(b.staticFrame)}" width="${c.frames.width}" height="${c.frames.height}" alt="Hamburguesa HIERRO completa: pan con sésamo, pepinos, cebolla morada, tomate, cheddar fundido, medallón y lechuga." fetchpriority="high" />
    <div class="seq__hero">
      <p class="eyebrow">${esc(c.brand.tagline)}</p>
      <h1 class="seq__claim" id="hero-title">${esc(c.brand.claim)}</h1>
      <p class="seq__hint mono" aria-hidden="true"><span></span>${esc(b.scrollHint)}</p>
    </div>
    <ol class="chapters">${chapters}
    </ol>
    <div class="seq__progress" aria-hidden="true"><span></span></div>
  </div>
</section>`;
}

export function renderInfo(c) {
  const a = c.about, m = c.menu, k = c.combos, r = c.reviews, L = c.location;
  const total = pad(m.items.length);
  const marqueeRow = (dir) => {
    const items = c.marquee.map((t) => `<span>${esc(t)}</span><i aria-hidden="true">✦</i>`).join('');
    return `<div class="marquee__row marquee__row--${dir}"><div class="marquee__inner">${items}${items}${items}</div></div>`;
  };
  const ringText = `${k.main.title} · ${k.main.price} · ${k.main.title} · ${k.main.price} · `;

  return `
<section class="about" id="nosotros" aria-labelledby="about-title">
  <div class="about__pin">
    <div class="about__copy">
      <p class="eyebrow">${esc(a.eyebrow)}</p>
      <h2 class="about__title" id="about-title">${esc(a.title)}</h2>
      <p class="about__story">${esc(a.story)}</p>
      <ol class="timeline">
        ${a.timeline.map((t) => `<li><span class="timeline__year mono">${esc(t.year)}</span><span>${esc(t.text)}</span></li>`).join('')}
      </ol>
    </div>
    <figure class="about__media">
      ${loopVideo(a.loop, 'Pan de papa recién tostado, con humo saliendo de la miga.')}
      <figcaption class="about__stat">
        <strong class="about__stat-value" data-count="${a.stat.value}" data-prefix="${esc(a.stat.prefix)}">${esc(a.stat.prefix)}${a.stat.value.toLocaleString('es-AR').replace(/,/g, '.')}</strong>
        <span class="mono">${esc(a.stat.label)}</span>
      </figcaption>
    </figure>
  </div>
</section>

<div class="marquee" aria-hidden="true">
  ${marqueeRow('left')}
  ${marqueeRow('right')}
</div>

<section class="menu" id="menu" aria-labelledby="menu-title">
  <div class="menu__pin">
    <div class="menu__track">
      <header class="menu__intro">
        <p class="eyebrow">${esc(m.eyebrow)}</p>
        <h2 class="menu__title" id="menu-title">${esc(m.title)}</h2>
        <p class="menu__hint mono">${esc(m.hint)} <span aria-hidden="true">→</span></p>
        ${m.cover ? `<figure class="menu__cover"><img src="burgers/${m.cover.image}.webp" alt="${esc(m.cover.alt)}" width="1200" height="670" loading="lazy" decoding="async" /><figcaption class="menu__sticker mono">Hecha hoy</figcaption></figure>` : ''}
      </header>
      ${m.items
        .map(
          (i, n) => `
      <article class="card${i.loop ? ' card--video' : ''}" aria-labelledby="card-${n}">
        <div class="card__top">
          <span class="card__num mono">${pad(n + 1)} / ${total}</span>
          ${i.badge ? `<span class="badge">${esc(i.badge)}</span>` : ''}
        </div>
        <div class="card__art${i.image ? ' card__art--photo' : ''}">
          ${i.image
            ? `<div class="card__photo"><img src="burgers/${i.image}.webp" alt="${esc(i.alt)}" width="1200" height="670" loading="lazy" decoding="async" /></div>`
            : burgerSvg(i.layers, { seed: n + 3, title: `Ilustración de la hamburguesa ${esc(i.name)} por capas` })}
          ${i.loop ? `<div class="card__video">${loopVideo(i.loop, `Hamburguesa ${i.name} real`)}</div>` : ''}
        </div>
        <div class="card__body">
          <h3 class="card__name" id="card-${n}">${esc(i.name)}</h3>
          <p class="card__desc">${esc(i.desc)}</p>
        </div>
        <p class="card__price mono">${formatPrice(i.price)}</p>
      </article>`
        )
        .join('')}
      <aside class="extras" aria-labelledby="extras-title">
        <h3 class="extras__title" id="extras-title">${esc(m.extrasTitle)}</h3>
        <ul>
          ${m.extras.map((e) => `<li><span>${esc(e.name)}</span><span class="extras__dots" aria-hidden="true"></span><span class="mono">${formatPrice(e.price)}</span></li>`).join('')}
        </ul>
        <a class="btn btn--mostaza" href="#pedir">Pedir ahora</a>
      </aside>
    </div>
    <div class="menu__hud" aria-hidden="true">
      <span class="menu__count mono"><b>01</b> / ${total}</span>
      <span class="menu__bar"><span></span></span>
    </div>
  </div>
</section>

<section class="combos" aria-label="Combos y promociones">
  <div class="wrap combos__grid">
    <div class="combos__main">
      <h2 class="combos__title">${esc(k.main.title)}</h2>
      <p class="combos__text">${esc(k.main.text)}</p>
      <p class="combos__price mono">${esc(k.main.price)}</p>
    </div>
    <div class="combos__ring" aria-hidden="true">
      <svg viewBox="0 0 300 300" class="combos__ring-text">
        <defs><path id="ring-path" d="M150,150 m-128,0 a128,128 0 1,1 256,0 a128,128 0 1,1 -256,0"/></defs>
        <text><textPath href="#ring-path" textLength="800">${esc(ringText.toUpperCase())}</textPath></text>
      </svg>
      <div class="combos__ring-video">${loopVideo(k.loop, 'Cheddar derritiéndose sobre un medallón.')}</div>
    </div>
    <div class="ticket">
      <p class="ticket__day mono">${esc(k.promo.title)}</p>
      <p class="ticket__big">2x1</p>
      <p class="ticket__text">${esc(k.promo.text)}</p>
      <p class="ticket__small mono">${esc(k.promo.small)}</p>
    </div>
  </div>
</section>

<section class="reviews" aria-labelledby="reviews-title">
  <div class="wrap reviews__grid">
    <header class="reviews__head">
      <p class="eyebrow">${esc(r.eyebrow)}</p>
      <h2 class="reviews__title" id="reviews-title">${esc(r.title)}</h2>
    </header>
    <ul class="reviews__stack">
      ${r.items
        .map(
          (q, i) => `
      <li class="review" style="--i:${i}">
        <figure>
          <p class="review__stars" aria-label="5 de 5">★★★★★</p>
          <blockquote><p>“${esc(q.quote)}”</p></blockquote>
          <figcaption><span>${esc(q.author)}</span><span class="mono">Pidió: ${esc(q.order)}</span></figcaption>
        </figure>
      </li>`
        )
        .join('')}
    </ul>
  </div>
</section>

<section class="location" id="donde" aria-labelledby="donde-title">
  <div class="wrap">
    <div class="location__top">
      <p class="eyebrow">${esc(L.eyebrow)}</p>
      <p class="open-badge mono" data-open-badge hidden><span></span><b></b></p>
    </div>
    <h2 class="location__street" id="donde-title"><span class="line"><span>${esc(L.street.split(' ').slice(0, 2).join(' '))}</span></span><span class="line"><span>${esc(L.street.split(' ').slice(2).join(' '))}</span></span></h2>
    <div class="location__grid">
      <div>
        <address class="location__address">${esc(L.street)}, ${esc(L.city)}, ${esc(L.region)}</address>
        <a class="maps-btn" href="${L.mapsUrl}" target="_blank" rel="noopener"><span>${esc(L.mapsLabel)}</span><span aria-hidden="true">↗</span></a>
      </div>
      <dl class="hours">
        ${L.hours.map((h) => `<div><dt>${esc(h.days)}</dt><dd class="mono">${esc(h.time)}</dd></div>`).join('')}
      </dl>
    </div>
  </div>
</section>`;
}

export function renderBox(c) {
  const b = c.box;
  const wa = c.concept ? '#pedir' : `https://wa.me/${b.whatsapp.number}?text=${encodeURIComponent(b.whatsapp.message)}`;
  return `
<section class="seq seq--box" id="pedir" aria-labelledby="box-title">
  <div class="seq__stage">
    <canvas class="seq__canvas" role="img" aria-label="Animación: la hamburguesa entra en una caja de cartón kraft y la tapa se cierra."></canvas>
    <img class="seq__fallback" src="${c.frames.path(b.staticFrame)}" width="${c.frames.width}" height="${c.frames.height}" alt="Caja de cartón kraft cerrada con la hamburguesa adentro." loading="lazy" />
    <div class="box__copy">
      <h2 class="box__title" id="box-title">${esc(b.title)}</h2>
      <div class="box__cta">
        <p class="box__cta-title">${esc(b.ctaTitle)}</p>
        <div class="box__buttons">
          <a class="btn btn--carbon" href="${wa}"${c.concept ? '' : ' target="_blank" rel="noopener"'}>${esc(b.whatsapp.label)} <span class="mono btn__meta">${esc(b.whatsapp.phone)}</span></a>
          <a class="btn btn--outline" href="${b.pedidosYa.href}" target="_blank" rel="noopener">${esc(b.pedidosYa.label)}</a>
        </div>
      </div>
    </div>
    <div class="box__stamp">${stampSvg(b.stamp)}</div>
  </div>
</section>`;
}

export function renderFooter(c) {
  const L = c.location;
  return `
<footer class="footer">
  <div class="wrap footer__grid">
    <a href="#armado" class="footer__logo">${logoSvg('logo-footer', 'HIERRO — volver arriba')}</a>
    <div>
      <p class="footer__label mono">Dónde</p>
      <p>${esc(L.street)}, ${esc(L.city)}</p>
    </div>
    <div>
      <p class="footer__label mono">Horarios</p>
      ${L.hours.map((h) => `<p>${esc(h.days)}: ${esc(h.time)}</p>`).join('')}
    </div>
    <div>
      <p class="footer__label mono">Seguinos</p>
      <p><a href="https://www.instagram.com/${c.footer.instagram}/" target="_blank" rel="noopener">@${esc(c.footer.instagram)}</a></p>
    </div>
  </div>
  <p class="wrap footer__copy mono">${esc(c.footer.copyright)}${c.concept ? ` · ${esc(c.conceptNote)}` : ''}</p>
</footer>`;
}

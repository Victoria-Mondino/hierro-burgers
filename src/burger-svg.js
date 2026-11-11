// Ilustración SVG de una hamburguesa a partir de su lista de capas (abajo → arriba).
// Corre en Node (render-html.js). Cada capa es un <g class="layer"> para animarla al caer.

const C = {
  bun: '#D9964A', bunDark: '#B8692B', bunLight: '#EDB66A', sesame: '#F6E7C3',
  patty: '#5A3322', pattyDark: '#3A1F13', veggie: '#8C2F48', veggieSpeck: '#D9B98A',
  cheddar: '#F2A81D', cheddarDark: '#D98A0E', provoleta: '#F3DCA8', provoBrown: '#C7883C',
  bacon: '#B9472F', baconFat: '#F2CDB0', lettuce: '#7FAE3F', lettuceDark: '#5E8A2A',
  tomato: '#D3412B', tomatoIn: '#EE7457', onion: '#8E3B74', caramel: '#A9652A', caramelLight: '#D08D45',
  pickle: '#7C8D2F', pickleIn: '#B8C060', pepper: '#D0442A', pepper2: '#E8772E',
  avocado: '#A9C556', avocadoDark: '#46651F', sauce: '#E7A86C', bbq: '#5B2410', chimi: '#4D6C2A', alioli: '#F3EBD3',
};

// Pseudoaleatorio determinístico por semilla
const rnd = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const wave = (x0, x1, y, amp, n, down = true) => {
  let d = '';
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const xa = x0 + i * step;
    d += ` Q${xa + step / 2} ${y + (down ? amp : -amp)} ${xa + step} ${y}`;
  }
  return d;
};

const L = {
  bunBottom: { h: 40, draw: (y) => `
    <path d="M48 ${y} H272 V${y + 16} Q272 ${y + 40} 246 ${y + 40} H74 Q48 ${y + 40} 48 ${y + 16} Z" fill="${C.bun}"/>
    <path d="M48 ${y} H272 V${y + 7} H48 Z" fill="${C.bunDark}"/>
    <path d="M62 ${y + 30} Q160 ${y + 38} 258 ${y + 30}" stroke="${C.bunLight}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>` },

  bunTop: { h: 96, draw: (y, r) => {
    let seeds = '';
    for (let i = 0; i < 16; i++) {
      const t = r(), a = Math.PI * (0.12 + 0.76 * r());
      const rx = 98 * Math.cos(a), ry = 70 * Math.sin(a) * (0.55 + 0.45 * t);
      seeds += `<ellipse cx="${(160 - rx).toFixed(1)}" cy="${(y + 84 - ry).toFixed(1)}" rx="5" ry="2.4" transform="rotate(${(r() * 60 - 30).toFixed(0)} ${(160 - rx).toFixed(1)} ${(y + 84 - ry).toFixed(1)})" fill="${C.sesame}"/>`;
    }
    return `
    <path d="M42 ${y + 96} V${y + 82} Q42 ${y} 160 ${y} Q278 ${y} 278 ${y + 82} V${y + 96} Z" fill="${C.bun}"/>
    <path d="M42 ${y + 86} H278 V${y + 96} H42 Z" fill="${C.bunDark}"/>
    <path d="M80 ${y + 36} Q110 ${y + 14} 150 ${y + 12}" stroke="${C.bunLight}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".55"/>
    ${seeds}`; } },

  patty: { h: 32, draw: (y, r) => {
    let bumps = '';
    for (let i = 0; i < 14; i++) bumps += `<circle cx="${(62 + r() * 196).toFixed(0)}" cy="${(y + 6 + r() * 20).toFixed(0)}" r="${(2 + r() * 3).toFixed(1)}" fill="${C.pattyDark}" opacity=".7"/>`;
    return `<path d="M40 ${y + 8} Q40 ${y} 56 ${y} H264 Q280 ${y} 280 ${y + 8} V${y + 22}${wave(280, 40, y + 22, 6, 9).replace(/Q(\d+)/g, 'Q$1')} Z" fill="${C.patty}"/>${bumps}`; } },

  veggiePatty: { h: 32, draw: (y, r) => {
    let s = '';
    for (let i = 0; i < 18; i++) s += `<circle cx="${(60 + r() * 200).toFixed(0)}" cy="${(y + 6 + r() * 20).toFixed(0)}" r="1.8" fill="${C.veggieSpeck}"/>`;
    return `<rect x="42" y="${y}" width="236" height="30" rx="14" fill="${C.veggie}"/>${s}`; } },

  cheddar: { h: 9, draw: (y) => `
    <path d="M46 ${y} H274 V${y + 8} L262 ${y + 8} L256 ${y + 22} L250 ${y + 8} H190 L183 ${y + 28} L176 ${y + 8} H112 L106 ${y + 18} L100 ${y + 8} H58 L52 ${y + 16} L46 ${y + 8} Z" fill="${C.cheddar}" stroke="${C.cheddarDark}" stroke-width="1" stroke-linejoin="round"/>` },

  provoleta: { h: 14, draw: (y, r) => {
    let s = '';
    for (let i = 0; i < 7; i++) s += `<ellipse cx="${(70 + r() * 180).toFixed(0)}" cy="${y + 4 + r() * 6}" rx="${(6 + r() * 8).toFixed(0)}" ry="2.5" fill="${C.provoBrown}" opacity=".75"/>`;
    return `<rect x="50" y="${y}" width="220" height="14" rx="7" fill="${C.provoleta}"/>${s}`; } },

  bacon: { h: 14, draw: (y) => `
    <path d="M44 ${y + 4}${wave(44, 276, y + 4, 6, 6, false)} V${y + 14}${wave(276, 44, y + 14, 6, 6, false)} Z" fill="${C.bacon}"/>
    <path d="M44 ${y + 9}${wave(44, 276, y + 9, 6, 6, false)}" stroke="${C.baconFat}" stroke-width="2.5" fill="none"/>` },

  lettuce: { h: 16, draw: (y) => `
    <path d="M34 ${y + 8}${wave(34, 286, y + 8, 7, 12, false)} V${y + 12}${wave(286, 34, y + 12, 6, 12)} Z" fill="${C.lettuce}"/>
    <path d="M40 ${y + 10}${wave(40, 280, y + 10, 4, 12, false)}" stroke="${C.lettuceDark}" stroke-width="1.5" fill="none"/>` },

  tomato: { h: 14, draw: (y) => `
    <rect x="54" y="${y}" width="108" height="14" rx="7" fill="${C.tomato}"/>
    <rect x="158" y="${y}" width="108" height="14" rx="7" fill="${C.tomato}"/>
    <rect x="66" y="${y + 4}" width="84" height="5" rx="2.5" fill="${C.tomatoIn}"/>
    <rect x="170" y="${y + 4}" width="84" height="5" rx="2.5" fill="${C.tomatoIn}"/>` },

  onion: { h: 9, draw: (y) => [70, 120, 170, 220].map((x) => `<ellipse cx="${x + 15}" cy="${y + 4}" rx="24" ry="4" fill="none" stroke="${C.onion}" stroke-width="3"/>`).join('') },

  caramelized: { h: 12, draw: (y) => `
    <path d="M52 ${y + 6}${wave(52, 268, y + 6, 5, 10, false)}" stroke="${C.caramel}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M58 ${y + 5}${wave(58, 262, y + 5, 4, 14)}" stroke="${C.caramelLight}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` },

  pickles: { h: 8, draw: (y) => [92, 160, 228].map((x) => `<ellipse cx="${x}" cy="${y + 4}" rx="28" ry="5" fill="${C.pickle}"/><ellipse cx="${x}" cy="${y + 4}" rx="18" ry="2.4" fill="${C.pickleIn}"/>`).join('') },

  pepper: { h: 12, draw: (y) => `
    <path d="M50 ${y + 6}${wave(50, 270, y + 6, 4, 5, false)}" stroke="${C.pepper}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M70 ${y + 4}${wave(70, 250, y + 4, 3, 6)}" stroke="${C.pepper2}" stroke-width="3" fill="none" stroke-linecap="round"/>` },

  avocado: { h: 14, draw: (y) => [64, 116, 168, 220].map((x) => `<path d="M${x} ${y + 12} Q${x + 18} ${y - 4} ${x + 40} ${y + 12} Z" fill="${C.avocado}" stroke="${C.avocadoDark}" stroke-width="2.5" stroke-linejoin="round"/>`).join('') },

  sauce: { h: 6, draw: (y) => sauceLayer(y, C.sauce) },
  bbq: { h: 6, draw: (y) => sauceLayer(y, C.bbq) },
  chimichurri: { h: 6, draw: (y, r) => sauceLayer(y, C.chimi) + Array.from({ length: 10 }, () => `<circle cx="${(70 + r() * 180).toFixed(0)}" cy="${y + 3}" r="1.6" fill="#C2361F"/>`).join('') },
  alioli: { h: 6, draw: (y) => sauceLayer(y, C.alioli) },
};

function sauceLayer(y, color) {
  return `<path d="M52 ${y} H268 V${y + 6} L258 ${y + 6} Q254 ${y + 18} 250 ${y + 6} H170 Q165 ${y + 22} 160 ${y + 6} H96 Q92 ${y + 15} 88 ${y + 6} H52 Z" fill="${color}"/>`;
}

export function burgerSvg(layers, { seed = 7, title = '' } = {}) {
  const r = rnd(seed * 9301 + 49297);
  const W = 320, H = 320;
  let y = H - 18;
  const groups = [];
  layers.forEach((name, i) => {
    const l = L[name];
    if (!l) return;
    y -= l.h;
    groups.push(`<g class="layer" style="--i:${i}">${l.draw(y, r)}</g>`);
    y += 2; // leve superposición entre capas
  });
  // El viewBox se recorta a la altura real de la pila: así cada burger llena el ancho de la card.
  const top = Math.max(0, y - 2 - 24);
  return `<svg class="burger-art" viewBox="20 ${top} ${W - 40} ${H - top}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${title}">
    <ellipse class="burger-art__shadow" cx="160" cy="${H - 12}" rx="130" ry="8" fill="rgba(0,0,0,.28)"/>
    ${groups.join('')}
  </svg>`;
}

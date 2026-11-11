// Todos los textos, precios y rangos de frames del sitio.
// vite.config.js los vuelca al HTML (se leen sin JS y los indexa Google)
// y los módulos de escena los leen para animar.

export const content = {
  site: {
    title: 'HIERRO — Hamburguesas a la plancha en Rosario',
    description:
      'Smash burgers a la plancha de hierro fundido en Rosario, desde 2019. Bv. Oroño 1240. Martes a domingo de 19:30 a 00:30.',
    url: 'https://hierro.com.ar', // cambiar por el dominio real (lo usan Open Graph y JSON-LD)
    ogImage: '/burgers/portada.webp',
  },

  brand: {
    name: 'HIERRO',
    tagline: 'Hamburguesas a la plancha · Rosario',
    claim: 'Armada a mano. Cerrada con fuego.',
  },

  nav: [
    { label: 'Menú', href: '#menu' },
    { label: 'Nosotros', href: '#nosotros' },
    { label: 'Dónde estamos', href: '#donde' },
  ],
  orderLabel: 'Pedir',

  // Secuencia de imágenes (salida de `npm run frames`)
  frames: {
    count: 192,
    path: (i) => `frames/${String(i).padStart(4, '0')}.webp`,
    width: 1280,
    height: 720,
    // Dónde está la hamburguesa dentro del video (0–1). Se usa en mobile para centrarla.
    focus: { x: 0.5, y: 0.6, width: 0.42 },
  },

  // Escena 1: hero + armado. Cada capítulo arranca cuando el ingrediente empieza a caer.
  build: {
    from: 1,
    to: 144,
    pinVh: 550,
    pinVhMobile: 450,
    scrollHint: 'Scrolleá para armarla',
    staticFrame: 144, // imagen fija para reduced-motion / sin JS
    chapters: [
      { from: 1, to: 28, title: 'Salsa de la casa', text: 'Barbacoa casera, ahumada a leña. La receta no se comparte.' },
      { from: 29, to: 50, title: 'Fresca', text: 'Lechuga crocante, cortada en el momento.' },
      { from: 51, to: 72, title: 'A la plancha', text: 'Blend de vacío y roast beef, aplastado sobre hierro fundido.' },
      { from: 73, to: 96, title: 'Se funde', text: 'Cheddar sobre la carne todavía caliente.' },
      { from: 97, to: 120, title: 'Capa por capa', text: 'Tomate, cebolla morada y pepinos encurtidos por nosotros.' },
      { from: 121, to: 144, title: 'Lista', text: 'Pan de papa con sésamo, horneado cada mañana.', cta: { label: 'Ver el menú', href: '#menu' } },
    ],
  },

  about: {
    eyebrow: 'Nosotros',
    title: 'La plancha es la misma',
    // Este texto se "enciende" palabra por palabra con el scroll
    story:
      'Arrancamos en 2019 con un carrito en la costanera y la plancha de hierro fundido del abuelo de Tomás y Lucía. Hoy tenemos local. La plancha vino con nosotros.',
    timeline: [
      { year: '2019', text: 'Un carrito en la costanera' },
      { year: '2021', text: 'Fila de una cuadra los sábados' },
      { year: 'Hoy', text: 'Local en Bv. Oroño. Misma plancha.' },
    ],
    stat: { value: 180000, prefix: '+', label: 'hamburguesas en la plancha' },
    loop: 'pan-humo',
  },

  marquee: ['A la plancha', 'Desde 2019', 'Rosario', 'Hierro fundido', 'Armada a mano'],

  menu: {
    eyebrow: 'Menú',
    title: 'Elegí la tuya',
    hint: 'Seguí scrolleando',
    // Fotos: media/burgers/*.jpg → `npm run burgers` → public/burgers/*.webp
    cover: { image: 'portada', alt: 'Hamburguesa doble con cheddar fundido y pepinos sobre fondo crema.' },
    // `image` es la foto de cada burger. Si un item no tiene `image`, se dibuja una ilustración
    // con `layers` (de abajo hacia arriba).
    // Capas disponibles: bunBottom, bunTop, sauce, bbq, chimichurri, alioli, lettuce, tomato, onion,
    // caramelized, pickles, patty, veggiePatty, cheddar, provoleta, bacon, pepper, avocado
    items: [
      { name: 'Clásica', image: 'clasica', alt: 'Hamburguesa Clásica: medallón con costra crocante, cheddar fundido, pepinos y salsa Hierro en pan con sésamo.', desc: 'Medallón, cheddar, salsa Hierro, pepinos.', price: 11900,
        layers: ['bunBottom', 'sauce', 'patty', 'cheddar', 'pickles', 'bunTop'] },
      { name: 'Doble Hierro', image: 'doble-hierro', alt: 'Hamburguesa Doble Hierro: dos medallones, doble cheddar y cebolla caramelizada.', desc: 'Doble medallón, doble cheddar, cebolla caramelizada.', price: 15400,
        layers: ['bunBottom', 'patty', 'cheddar', 'patty', 'cheddar', 'caramelized', 'bunTop'] },
      { name: 'Brasa', image: 'brasa', alt: 'Hamburguesa Brasa: medallón a la parrilla con provoleta gratinada, chimichurri y morrón asado.', desc: 'Medallón, provoleta, chimichurri, morrón asado.', price: 14200,
        layers: ['bunBottom', 'chimichurri', 'patty', 'provoleta', 'pepper', 'bunTop'] },
      { name: 'Ahumada', image: 'ahumada', alt: 'Hamburguesa Ahumada: medallón, cheddar, panceta crocante y barbacoa casera chorreando.', desc: 'Medallón, panceta crocante, barbacoa casera, cheddar.', price: 15900, badge: 'La favorita', loop: 'ahumada',
        layers: ['bunBottom', 'bbq', 'patty', 'cheddar', 'bacon', 'bbq', 'bunTop'] },
      { name: 'Verde', image: 'verde', alt: 'Hamburguesa Verde: medallón de garbanzos y remolacha, lechuga, tomate, palta y alioli.', desc: 'Medallón de garbanzos y remolacha, palta, tomate, alioli.', price: 12800, badge: 'Veggie',
        layers: ['bunBottom', 'alioli', 'lettuce', 'veggiePatty', 'tomato', 'avocado', 'bunTop'] },
      { name: 'Triple Amenaza', image: 'triple-amenaza', alt: 'Hamburguesa Triple Amenaza: tres medallones, triple cheddar y panceta.', desc: 'Triple medallón, triple cheddar, panceta.', price: 19500, badge: 'Solo valientes',
        layers: ['bunBottom', 'patty', 'cheddar', 'patty', 'cheddar', 'patty', 'cheddar', 'bacon', 'bunTop'] },
    ],
    extrasTitle: 'Para acompañar',
    extras: [
      { name: 'Papas rústicas', price: 4900 },
      { name: 'Papas con cheddar y verdeo', price: 6900 },
      { name: 'Aros de cebolla', price: 5600 },
      { name: 'Limonada de jengibre', price: 3800 },
    ],
  },

  combos: {
    main: { title: 'Combo Hierro', text: 'Cualquier hamburguesa + papas + bebida', price: '+$6.500' },
    promo: { title: 'Martes', text: '2x1 en Clásicas', small: 'Todos los martes, toda la noche' },
    loop: 'cheddar',
  },

  reviews: {
    eyebrow: 'Opiniones',
    title: 'Lo que dicen',
    items: [
      { quote: 'La costra del medallón no la encontré en otro lado.', author: 'Martín G.', order: 'Clásica' },
      { quote: 'Pedí la Ahumada y volví al otro día por la Doble.', author: 'Carla R.', order: 'Ahumada + Doble Hierro' },
      { quote: 'Las papas con cheddar solas valen el viaje.', author: 'Nico F.', order: 'Papas con cheddar' },
    ],
  },

  location: {
    eyebrow: 'Dónde estamos',
    street: 'Bv. Oroño 1240',
    city: 'Rosario',
    region: 'Santa Fe',
    postalCode: 'S2000',
    country: 'AR',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bv.+Oro%C3%B1o+1240%2C+Rosario',
    mapsLabel: 'Abrir en Google Maps',
    hours: [
      { days: 'Martes a domingo', time: '19:30 a 00:30' },
      { days: 'Lunes', time: 'Cerrado' },
    ],
    // Para JSON-LD
    openDays: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '19:30',
    closes: '00:30',
  },

  // Escena 3: la caja
  box: {
    from: 145,
    to: 192,
    pinVh: 250,
    pinVhMobile: 220,
    staticFrame: 192,
    title: 'De la plancha a tus manos',
    stamp: 'Cerrada con fuego',
    ctaTitle: 'Pedí la tuya',
    whatsapp: { label: 'WhatsApp', phone: '+54 9 341 555-0142', number: '5493415550142', message: 'Hola HIERRO, quiero hacer un pedido' },
    pedidosYa: { label: 'PedidosYa', href: '#' }, // reemplazar por el link real del local
  },

  // Proyecto de portfolio: muestra el aviso de marca ficticia y desactiva el link real de WhatsApp.
  // Si HIERRO pasa a ser un local real, poné `concept: false` y cargá el número verdadero.
  concept: true,
  conceptNote: 'Proyecto conceptual · marca, opiniones y datos de contacto ficticios.',

  footer: {
    instagram: 'hierro.burgers',
    copyright: '© 2026 HIERRO',
  },
};

export const formatPrice = (n) => '$' + n.toLocaleString('es-AR').replace(/,/g, '.');

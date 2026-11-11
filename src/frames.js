// Caché de frames compartido por todas las secuencias.
// - Guarda TODOS los frames comprimidos (Blob webp, ~17 KB c/u).
// - Mantiene decodificados (ImageBitmap) solo los cercanos al frame actual:
//   192 frames de 1280×720 decodificados serían ~700 MB de memoria.

const supportsBitmap = typeof createImageBitmap === 'function';

export function createFrameStore({ count, path, maxDecoded = 60 }) {
  const blobs = new Array(count + 1);
  const blobPending = new Map();
  const decoded = new Map(); // i → ImageBitmap | HTMLImageElement
  const decodePending = new Map();
  let center = 1;
  const listeners = new Set();

  function fetchBlob(i) {
    if (blobs[i]) return Promise.resolve(blobs[i]);
    if (blobPending.has(i)) return blobPending.get(i);
    const p = fetch(path(i))
      .then((r) => {
        if (!r.ok) throw new Error(`frame ${i}: ${r.status}`);
        return r.blob();
      })
      .then((b) => {
        blobs[i] = b;
        blobPending.delete(i);
        return b;
      })
      .catch((e) => {
        blobPending.delete(i);
        throw e;
      });
    blobPending.set(i, p);
    return p;
  }

  async function toImage(blob) {
    if (supportsBitmap) return createImageBitmap(blob);
    const img = new Image();
    img.src = URL.createObjectURL(blob);
    await img.decode();
    return img;
  }

  function evict() {
    if (decoded.size <= maxDecoded) return;
    // saca los más lejanos al frame actual
    const far = [...decoded.keys()].sort((a, b) => Math.abs(b - center) - Math.abs(a - center));
    for (const i of far.slice(0, decoded.size - maxDecoded)) {
      const img = decoded.get(i);
      decoded.delete(i);
      if (img.close) img.close();
      else if (img.src?.startsWith('blob:')) URL.revokeObjectURL(img.src);
    }
  }

  function decode(i) {
    if (i < 1 || i > count) return Promise.resolve(null);
    if (decoded.has(i)) return Promise.resolve(decoded.get(i));
    if (decodePending.has(i)) return decodePending.get(i);
    const p = fetchBlob(i)
      .then(toImage)
      .then((img) => {
        decodePending.delete(i);
        decoded.set(i, img);
        evict();
        listeners.forEach((fn) => fn(i));
        return img;
      })
      .catch(() => {
        decodePending.delete(i);
        return null;
      });
    decodePending.set(i, p);
    return p;
  }

  // Carga un rango con concurrencia limitada. `decodeToo` decodifica además de bajar.
  async function preload(from, to, { concurrency = 6, decodeToo = false, onProgress } = {}) {
    const queue = [];
    for (let i = from; i <= to; i++) queue.push(i);
    let done = 0;
    const total = queue.length;
    const worker = async () => {
      while (queue.length) {
        const i = queue.shift();
        try {
          await (decodeToo ? decode(i) : fetchBlob(i));
        } catch { /* sigue con el resto: nunca dejamos el canvas vacío */ }
        done++;
        onProgress?.(done / total);
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, total) }, worker));
  }

  // Frame listo para dibujar: el pedido si está, si no el decodificado más cercano.
  function get(i) {
    center = i;
    if (decoded.has(i)) return decoded.get(i);
    decode(i);
    for (let d = 1; d < count; d++) {
      if (decoded.has(i - d)) return decoded.get(i - d);
      if (decoded.has(i + d)) return decoded.get(i + d);
    }
    return null;
  }

  // Decodifica por adelantado en la dirección del scroll.
  function warm(i, dir = 1, ahead = 12) {
    for (let k = 1; k <= ahead; k++) decode(i + k * dir);
    decode(i - dir);
  }

  return { get, decode, preload, warm, onDecoded: (fn) => (listeners.add(fn), () => listeners.delete(fn)), count };
}

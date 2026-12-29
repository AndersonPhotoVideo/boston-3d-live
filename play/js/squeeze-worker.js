import { encode, bytes, halve, SIDE } from './squeeze-blocks.js';

const STRIP = 240, GOOD = { a5: [40, .01], a4: [36, .06], b7: [36, .09] };

function* strips(job, pen) {
  const { picture, w, h, flip, premultiply } = job;
  for (let y = 0; y < h; y += STRIP) {
    const n = Math.min(STRIP + 1, h - y), row = w * 4;
    pen.clearRect(0, 0, w, STRIP + 1);
    pen.drawImage(picture, 0, flip ? y + n - h : -y);
    const { data } = pen.getImageData(0, 0, w, n);
    if (flip) for (let a = 0, b = n - 1; a < b; a++, b--) { const t = data.slice(a * row, a * row + row); data.copyWithin(a * row, b * row, b * row + row); data.set(t, b * row); }
    if (premultiply) for (let i = 0; i < data.length; i += 4) { const a = data[i + 3]; if (a < 255) { data[i] = data[i] * a / 255; data[i + 1] = data[i + 1] * a / 255; data[i + 2] = data[i + 2] * a / 255; } }
    yield [data, y, n];
  }
}
const solid = data => { for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return false; return true; };

function press(job) {
  const { w, h, srgb, mips, kinds } = job, count = mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1;
  const pen = new OffscreenCanvas(w, STRIP + 1).getContext('2d', { willReadFrequently: true });
  const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1);
  let half = null;
  for (const kind of kinds) {
    const sizes = Array.from({ length: count }, (_, i) => [Math.max(1, w >> i), Math.max(1, h >> i)]);
    const out = new Uint32Array(sizes.reduce((n, [a, b]) => n + bytes(a, b, kind), 0) / 4), tally = { sum: 0, spread: new Uint32Array(64) };
    const need = count > 1 && !half ? new Uint8ClampedArray(W * H * 4) : null;
    let at = 0, down = 0, fits = true;
    for (const [data, y, n] of strips(job, pen)) {
      if (kind === 'a5' && !solid(data)) { fits = false; break; }
      at = encode(data, w, Math.min(STRIP, n), kind, out, at, tally);
      if (need) down = halve(data, w, h, y, y + STRIP, srgb, need, down);
    }
    if (!fits) continue;
    if (need) half = need;
    const [least, most] = GOOD[kind], blocks = Math.ceil(w / SIDE[kind]) * Math.ceil(h / SIDE[kind]);
    const score = 10 * Math.log10(65025 / (tally.sum / (w * h * 4) || 1e-9)), rough = tally.spread.slice(16).reduce((a, b) => a + b, 0) / blocks;
    if (score < least || rough > most) continue;
    const levels = [{ width: w, height: h, data: new Uint8Array(out.buffer, 0, at * 4) }];
    for (let i = 1, data = half; i < count; i++) {
      const [a, b] = sizes[i], start = at;
      at = encode(data, a, b, kind, out, at);
      levels.push({ width: a, height: b, data: new Uint8Array(out.buffer, start * 4, (at - start) * 4) });
      if (i < count - 1) { const next = new Uint8ClampedArray(sizes[i + 1][0] * sizes[i + 1][1] * 4); halve(data, a, b, 0, b, srgb, next, 0); data = next; }
    }
    let hash = 2166136261;
    for (let i = 0; i < out.length; i++) hash = Math.imul(hash ^ out[i], 16777619);
    return { kind, levels, hash: hash >>> 0, score };
  }
  return {};
}

addEventListener('message', ({ data: job }) => {
  let made = {};
  try { made = press(job); } catch (e) { made = { error: String(e?.message || e) }; }
  job.picture?.close?.();
  postMessage({ id: job.id, ...made }, made.levels ? [made.levels[0].data.buffer] : []);
});
postMessage({ up: true });

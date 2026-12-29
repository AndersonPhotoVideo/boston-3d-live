import { Kit, stamp } from './kit.js';
import { PLACES } from './places.js';

const { hypot, min, max } = Math;

export function buildPlace(module) { const k = new Kit(); module.build(k); return k; }

function painted(s, k) {
  const w = Math.max(8, Math.floor(s.px[0] * k)), h = Math.max(8, Math.floor(s.px[1] * k));
  const c = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : new OffscreenCanvas(w, h);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.scale(w / s.px[0], h / s.px[1]); s.draw(g, s.px[0], s.px[1]);
  return { w, h, data: new Uint8Array(g.getImageData(0, 0, w, h).data.buffer) };
}

export async function prepare(id, mobile) {
  const place = PLACES.find(p => p.id === id), kit = buildPlace(await place.load()), mark = stamp(kit), rooms = [], lightAt = new Map();
  let baked = null, at = 0;
  try {
    const r = await fetch(new URL('../../data/inside/' + (place.from || id) + '.bin', import.meta.url));
    if (r.ok) { const b = new Uint8Array(await r.arrayBuffer()), n = b[0], name = new TextDecoder().decode(b.subarray(1, 1 + n)); if (name === mark) baked = b.subarray(1 + n); else console.warn('Light for ' + id + ' is out of date', name, mark); }
  } catch (e) { console.warn(e); }
  for (const r of kit.rooms) {
    const n = r.p.length / 3; if (!n) continue;
    const N = new Int8Array(n * 3), C = new Uint8Array(n * 3), L = new Uint8Array(n * 3), D = new Uint8Array(n * 3);
    for (let i = 0; i < n * 3; i++) { N[i] = Math.round(r.n[i] * 127); C[i] = Math.round(Math.sqrt(min(1, max(0, r.c[i]))) * 255); }
    if (baked) { L.set(baked.subarray(at, at + n * 3)); D.set(baked.subarray(at + n * 3, at + n * 6)); at += n * 6; }
    else for (let i = 0; i < n; i++) { const y = r.n[i * 3 + 1], v = .30 + .06 * y + .03 * r.n[i * 3]; L[i * 3] = v * 255; L[i * 3 + 1] = v * 246; L[i * 3 + 2] = v * 232; }
    rooms.push({ name: r.name, p: new Float32Array(r.p), n: N, u: new Float32Array(r.u), c: C, l: L, d: D, k: new Float32Array(r.k), i: n > 65535 ? new Uint32Array(r.i) : new Uint16Array(r.i) });
    lightAt.set(r.name, { p: r.p, n: r.n, L, D });
  }
  const probe = (name, p, n, size) => {
    const r = lightAt.get(name), near = []; if (!r) return [[.6, .6, .6], [0, 0, 0]];
    for (let i = 0; i < r.p.length; i += 3) { if (r.n[i] * n[0] + r.n[i + 1] * n[1] + r.n[i + 2] * n[2] < .8) continue; const d = hypot(r.p[i] - p[0], r.p[i + 1] - p[1], r.p[i + 2] - p[2]); if (d < size + .5) near.push([r.L[i] + r.D[i], i]); }
    near.sort((a, b) => b[0] - a[0]); near.length = Math.ceil(near.length / 2);
    const f = a => [0, 1, 2].map(j => near.reduce((s, q) => s + (a[q[1] + j] / 255) ** 2 * 8, 0) / (near.length || 1)); return [f(r.L), f(r.D)];
  };
  const signs = kit.signs.map(s => {
    const mid = [0, 1, 2].map(j => (s.p[0][j] + s.p[2][j]) / 2), [lit, sun] = s.glow ? [[0, 0, 0], [0, 0, 0]] : probe(s.room, mid, s.n, hypot(s.p[0][0] - s.p[2][0], s.p[0][1] - s.p[2][1], s.p[0][2] - s.p[2][2]) / 2);
    return { room: s.room, p: s.p, n: s.n, glow: s.glow, clear: s.clear, lit, sun, fade: s.fade && s.p.map(p => probe(s.room, p, s.n, .4)), image: painted(s, mobile ? .5 : 1) };
  });
  const { panes, floors, walls, doors, lifts, paths, acts, folk } = kit;
  return { rooms, signs, panes, floors, walls, doors, lifts, paths, acts, folk, baked: !!baked };
}

export const buffers = k => [...k.rooms.flatMap(r => [r.p, r.n, r.u, r.c, r.l, r.d, r.k, r.i]), ...k.signs.map(s => s.image.data)].map(a => a.buffer);

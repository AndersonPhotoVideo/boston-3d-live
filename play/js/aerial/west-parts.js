import { SURF, beam, rng } from './kit.js';
import { announce, frame, tone, quad, slab, atlas, sheet, swing, streetStretch } from './cambridge-parts.js';
import { Glasshouse } from './glasshouse.js';

export const north = (x0, x1, z) => frame([x0, z], [x1, z]);
export const south = (x0, x1, z) => frame([x1, z], [x0, z]);
export const west = (x, z0, z1) => frame([x, z0], [x, z1]);
export const east = (x, z0, z1) => frame([x, z1], [x, z0]);
export const spaced = (t0, t1, n, gap) => Array.from({ length: n }, (_, i) => [t0 + (t1 - t0) * i / n + gap / 2, t0 + (t1 - t0) * (i + 1) / n - gap / 2]);
export const storeys = (y0, high, n, low, top) => Array.from({ length: n }, (_, i) => [y0 + i * high + low, y0 + (i + 1) * high - top]);
export const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function openings(k, f, { t0 = 0, t1 = f.L, y0, y1, cols, rows, wall, finish = SURF.BRICK, set = .26, out = 0, glass = '#3b4d57', refl = .42, trim = '#2c3033', bay = 1.3, tall = 1.5, sill = null, head = null, soot = .86, fill = () => null }) {
  const n = [f.n[0], 0, f.n[1]], near = !k.lod, body = tone(k, wall), base = tone(k, wall, soot), dark = tone(k, wall, .5), side = tone(k, wall, .7), P = f.at;
  const flat = (a, b, c, d, lo = body) => d - c > .01 && b - a > .01 && quad(k, [P(a, out, c), P(b, out, c), P(b, out, d), P(a, out, d)], [lo, lo, body, body], n, finish);
  let y = y0;
  for (const [j, [c, d]] of rows.entries()) {
    flat(t0, t1, y, c, j ? body : base); y = d;
    let t = t0;
    for (const [i, [a, b]] of cols.entries()) {
      flat(t, a, c, d); t = b;
      const other = fill(i, j, a, b, c, d);
      if (other === true) continue;
      if (typeof other === 'string') { quad(k, [P(a, out - .05, c), P(b, out - .05, c), P(b, out - .05, d), P(a, out - .05, d)], [tone(k, other)], n, finish); continue; }
      const o = near ? out - set : out - .015, w = Math.max(1, Math.round((b - a) / bay)), h = Math.max(1, Math.round((d - c) / tall));
      k.wall(f.p(a, o), f.p(b, o), c, d, { wall: trim, finish: SURF.PAINT, glass, refl, bay: (b - a) / w, floor: (d - c) / h, win: [1 - .11 * w / (b - a), 1 - .11 * h / (d - c)], recess: near ? .03 : .14, bars: [0, 0], ...other }, 0, 3 + i + j * 5);
      if (!near) continue;
      quad(k, [P(a, o, c), P(a, out, c), P(a, out, d), P(a, o, d)], [dark, side, side, dark], [f.u[0], 0, f.u[1]], finish);
      quad(k, [P(b, out, c), P(b, o, c), P(b, o, d), P(b, out, d)], [side, dark, dark, side], [-f.u[0], 0, -f.u[1]], finish);
      quad(k, [P(a, o, d), P(b, o, d), P(b, out, d), P(a, out, d)], [dark, dark, side, side], [0, -1, 0], finish);
      quad(k, [P(a, o, c), P(b, o, c), P(b, out, c), P(a, out, c)], [side, side, body, body], [0, 1, 0], finish);
      if (sill) slab(k, f, a - .12, b + .12, c - .2, c, out - .02, out + .12, sill, { finish: SURF.LIMESTONE });
      if (head) slab(k, f, a - .12, b + .12, d, d + .28, out - .02, out + .06, head, { finish: SURF.LIMESTONE, bottom: false });
    }
    flat(t, t1, c, d);
  }
  flat(t0, t1, y, y1);
}

export function lean(k, f, t0, t1, y0, y1, deep, way, colour, glass) {
  const a = way > 0 ? deep : .03, b = way > 0 ? .03 : deep, P = f.at, D = tone(k, colour, .8), E = tone(k, colour, 1.15), w = .1;
  k.wall(f.p(t0, a), f.p(t1, b), y0, y1, { wall: colour, finish: SURF.PAINT, glass, refl: .5, bay: t1 - t0, floor: (y1 - y0) / 2, win: [1 - .2 / (t1 - t0), .9], recess: .03, bars: [0, 0] }, 0, Math.round(t0 * 3 + y0));
  if (k.lod) return;
  const t = way > 0 ? t0 : t1, s = way > 0 ? -1 : 1;
  quad(k, [P(t, 0, y0), P(t, deep, y0), P(t, deep, y1), P(t, 0, y1)], [D, E, E, D], [f.u[0] * s, 0, f.u[1] * s]);
  for (const [y, e] of [[y0, -1], [y1, 1]]) quad(k, [P(t0, 0, y), P(t0, a, y), P(t1, b, y), P(t1, 0, y)], [e < 0 ? tone(k, colour, .4) : E], [0, e, 0]);
  slab(k, f, t - w / 2, t + w / 2, y0 - .06, y1 + .06, deep - .05, deep + .04, colour, { rear: true, finish: SURF.PAINT });
}

export function rail(k, f, t0, t1, o, h = 1.05, { colour = '#25282a', y = 0, every = 1.6, bars = .14 } = {}) {
  if (k.lod > 1) return;
  const g = frame(f.p(t0, o), f.p(t1, o)), box = (a, b, c, d, w) => slab(k, g, a, b, c, d, -w, w, colour, { rear: true, finish: SURF.IRON });
  box(0, g.L, y + h - .05, y + h, .025); box(0, g.L, y + .1, y + .14, .02);
  const n = Math.max(1, Math.round(g.L / every));
  for (let i = 0; i <= n; i++) box(g.L * i / n - .03, g.L * i / n + .03, y, y + h + .04, .03);
  if (k.lod || !bars) return;
  const m = Math.round(g.L / (k.mobile ? bars * 1.8 : bars)), c = tone(k, colour), d = [g.n[0], 0, g.n[1]];
  for (let i = 1; i < m; i++) for (const s of [1, -1]) { const t = g.L * i / m; quad(k, [g.at(t - .011, 0, y + .12), g.at(t + .011, 0, y + .12), g.at(t + .011, 0, y + h - .04), g.at(t - .011, 0, y + h - .04)], [c], d.map(v => v * s), SURF.IRON); }
}

export function steps(k, f, t0, t1, count, high, tread, colour = '#b3afa6') {
  for (let i = 0; i < count; i++) slab(k, f, t0, t1, 0, high * (count - i) / count, 0, tread * (i + 1), colour, { finish: SURF.GRANITE, lo: .8 });
}

export const bar = (k, a, b, w, colour, more) => beam(k, a, b, w, colour, { finish: SURF.IRON, ...more });
export function doors(k, f, t, n, w, h, o, { y = 0, colour = '#2b3236', glass = '#3c5462' } = {}) {
  const a = t - n * w / 2, b = t + n * w / 2, iron = { finish: SURF.IRON, bottom: false };
  k.wall(f.p(a, o), f.p(b, o), y, y + h, { wall: colour, finish: SURF.IRON, glass, refl: .5, bay: w, floor: h, win: [.97, .97], recess: .02, bars: [0, 0] }, 0, 6);
  if (k.lod) return;
  for (let i = 0; i <= n; i++) slab(k, f, a + i * w - .05, a + i * w + .05, y, y + h, o, o + .08, colour, iron);
  slab(k, f, a, b, y + h - .1, y + h, o, o + .08, colour, iron); slab(k, f, a, b, y, y + .22, o, o + .06, colour, iron);
  for (let i = 0; i < n; i++) { const q = a + i * w + (i % 2 ? .15 : w - .15); slab(k, f, q - .018, q + .018, y + .8, y + 1.75, o + .1, o + .135, '#c3c7c8', { finish: SURF.BRASS, rear: true }); }
}

export const roofing = (k, ring, y, wall, { height = .9, floor = '#b4b3ae', finish = 0 } = {}) => k.roof(ring, y, { floor, wall, height, thick: .35, finish });

export function storefront(k, f, t0, t1, y1, { glass = '#2c3a41', bar = '#2a2d2f', bay = 2.1 } = {}) {
  k.wall(f.p(t0, -.1), f.p(t1, -.1), 0, y1, { wall: bar, finish: SURF.IRON, glass, refl: .5, bay, floor: y1, win: [.94, .92], recess: .05, bars: [0, 1] }, 0, 5);
}
export function pier(k, f, t, w, y1, colour, { out = .06, y0 = 0, finish = 0, deep = .4, top = false } = {}) { slab(k, f, t - w / 2, t + w / 2, y0, y1, -deep, out, colour, { finish, top, bottom: y0 > .5, lo: .8 }); }
export function belt(k, f, y, h, out, colour, { finish = 0, t0 = 0, t1 = f.L, deep = .02 } = {}) { slab(k, f, t0, t1, y, y + h, -deep, out, colour, { finish }); }
export function blind(k, f, t0, t1, y0, y1, colour, finish = 0, lo = .9) { quad(k, [f.at(t0, 0, y0), f.at(t1, 0, y0), f.at(t1, 0, y1), f.at(t0, 0, y1)], [tone(k, colour, lo), tone(k, colour, lo), tone(k, colour), tone(k, colour)], [f.n[0], 0, f.n[1]], finish); }
export function umbrella(k, x, z, colour, { r = 1.35, h = 2.5 } = {}) {
  k.cyl(x, z, .035, .035, 0, h, '#54453a', { seg: 5, cap: false });
  const n = 8, P = i => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r, h - .42, z + Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2, N = [Math.cos(a) * .4, 1, Math.sin(a) * .4]; k.poly([P(i), P(i + 1), [x, h + .12, z]], tone(k, colour, i % 2 ? .9 : 1.05), SURF.CANVAS, N); k.poly([P(i), P(i + 1), [x, h + .1, z]], tone(k, colour, .5), SURF.CANVAS, N.map(v => -v)); }
}

const fuse = k => { const { body: a, metal: b } = k.batches, n = a.s.length; for (const key of ['p', 'n', 'u', 'c', 's']) for (const v of b[key]) a[key].push(v); for (const v of b.i) a.i.push(v + n); for (const key of ['p', 'n', 'u', 'c', 's', 'i']) b[key].length = 0; };
export function district({ street, name, home, key, signs, x0, x1, height, outline, solid = outline, draw, error = [.15, .8, 3] }) {
  announce(key, signs, { size: 1024 });
  const { axis, place } = street, more = (k, glow) => {
    const far = k.lod > 1, g = new Glasshouse(k, 1.3), S = far ? null : sheet(k.T), A = far ? null : atlas(k.T, key, signs, { size: 1024, scale: k.mobile ? 1 : 2 });
    if (S) S.on = (f, id, t, o, y, w, flip = false) => {
      const r = A.at[id], h = w / r[4], n = [f.n[0], 0, f.n[1]], a = t - w / 2, b = t + w / 2;
      if (flip) S.add([f.at(b, o, y - h / 2), f.at(a, o, y - h / 2), f.at(a, o, y + h / 2), f.at(b, o, y + h / 2)], n.map(v => -v), r);
      else S.add([f.at(a, o, y - h / 2), f.at(b, o, y - h / 2), f.at(b, o, y + h / 2), f.at(a, o, y + h / 2)], n, r);
    };
    draw({ k, g, s: S, far, glow });
    if (!far) { g.finish(); if (S.size) k.extras.push(S.mesh(A.material)); }
    fuse(k);
  };
  const base = streetStretch(street, name, x0, x1, -90, 60, { home, more, height });
  return { ...base, bare: false, open: true, walls: solid.map(r => [...r, r[0]].map(place)), wide: true, ghost: true, height, error, outline: outline.map(r => r.map(place)), build(k, at, world) { if (k.lod < 2) return base.build(k, at, world); more(k, []); swing(k, axis); } };
}
export { rng, fuse };

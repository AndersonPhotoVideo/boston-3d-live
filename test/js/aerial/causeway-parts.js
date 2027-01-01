import { SURF, tidy, rng, beam } from './kit.js';
import { edges } from './westend-parts.js';
import { frame, slab, quad, tone, shop } from './cambridge-parts.js';

export const IRON = '#1d2022';
export const sides = ring => edges(tidy(ring)).map(e => Object.assign(frame(e.a, e.b), { i: e.i }));
export const spread = (f, n, w, t0 = 0, t1 = f.L) => Array.from({ length: n }, (_, i) => [t0 + (t1 - t0) * (i + .5) / n, w]);
export const line = (k, f, y, h, out, colour, o = {}) => slab(k, f, o.t0 ?? 0, o.t1 ?? f.L, y, y + h, o.back ?? 0, out, colour, { finish: o.finish || 0, left: !!o.ends, right: !!o.ends, ...o });

export function cut(k, f, { t0 = 0, t1 = f.L, y0, y1, cols, rows, colour, finish = SURF.BRICK, set = .24, sash = '#34393c', glass = '#3a4d5a', refl = .38, bars = [1, 2], trim = null, lintel = .26, sill = .14, lip = .1, metal = 0 }) {
  const n = [f.n[0], 0, f.n[1]], P = f.at, A = tone(k, colour, .93), B = tone(k, colour, 1.02), sorted = [...rows].sort((a, b) => a.y - b.y);
  if (k.lod > 1) {
    const c = cols.length, r = sorted.length, mean = cols.reduce((s, q) => s + q[1], 0) / c, tall = sorted.reduce((s, q) => s + q.h, 0) / r;
    return k.wall(f.p(t0), f.p(t1), y0, y1, { wall: colour, finish, glass, refl, bay: (t1 - t0) / c, floor: (y1 - y0) / r, win: [Math.min(.95, mean * c / (t1 - t0)), Math.min(.95, tall * r / (y1 - y0))], recess: .1, bars: [Math.min(1, bars[0]), 0], metal }, 0, 3);
  }
  const near = !k.lod, d = near ? set : .1, face = (a, b, c, e) => b - a > .01 && e - c > .01 && quad(k, [P(a, 0, c), P(b, 0, c), P(b, 0, e), P(a, 0, e)], [A, A, B, B], n, finish);
  let y = y0;
  sorted.forEach((r, j) => {
    const list = r.cols || cols;
    face(t0, t1, y, r.y);
    let t = t0;
    for (const [c, w] of list) { face(t, c - w / 2, r.y, r.y + r.h); t = c + w / 2; }
    face(t, t1, r.y, r.y + r.h);
    list.forEach(([c, w], i) => {
      const a = c - w / 2, b = c + w / 2, top = r.y + r.h, rise = r.rise || 0, q = r.bars || bars, s = r.trim ?? trim;
      k.wall(f.p(a, -d), f.p(b, -d), r.y, top, { wall: sash, glass, refl, bay: w, floor: r.h, win: [1 - .12 / w, 1 - .14 / r.h], recess: .05, bars: q, metal: .1 }, 0, i * 3 + j * 5 + 1);
      if (near) {
        const D = tone(k, colour, .5), E = tone(k, colour, .72), u = [f.u[0], 0, f.u[1]], v = u.map(m => -m);
        quad(k, [P(a, 0, r.y), P(a, -d, r.y), P(a, -d, top), P(a, 0, top)], [E, D, D, E], u, finish); quad(k, [P(b, -d, r.y), P(b, 0, r.y), P(b, 0, top), P(b, -d, top)], [D, E, E, D], v, finish);
        quad(k, [P(a, -d, r.y), P(b, -d, r.y), P(b, 0, r.y), P(a, 0, r.y)], [s ? tone(k, s, .8) : E], [0, 1, 0]); if (!rise) quad(k, [P(a, -d, top), P(b, -d, top), P(b, 0, top), P(a, 0, top)], [D], [0, -1, 0]);
      }
      if (rise) {
        const m = near ? 8 : 5, R = (w * w / 4 + rise * rise) / (2 * rise), h = x => top - R + Math.sqrt(Math.max(0, R * R - (x - c) ** 2));
        for (let g = 0; g < m; g++) {
          const x0 = a + w * g / m, x1 = a + w * (g + 1) / m, h0 = h(x0), h1 = h(x1);
          quad(k, [P(x0, 0, h0), P(x1, 0, h1), P(x1, 0, top + .002), P(x0, 0, top + .002)], [B], n, finish);
          if (near) quad(k, [P(x0, -d, h0), P(x1, -d, h1), P(x1, 0, h1), P(x0, 0, h0)], [tone(k, colour, .5)], [0, -1, 0], finish);
          if (r.hood) { const o = g / m * 2 - 1, e = (g + 1) / m * 2 - 1, q0 = [x0 + o * .3, h0 + .34], q1 = [x1 + e * .3, h1 + .34]; quad(k, [P(x0, .05, h0), P(x1, .05, h1), P(q1[0], .05, q1[1]), P(q0[0], .05, q0[1])], [tone(k, r.hood)], n, finish); if (near) quad(k, [P(q0[0], .05, q0[1]), P(q1[0], .05, q1[1]), P(q1[0], 0, q1[1]), P(q0[0], 0, q0[1])], [tone(k, r.hood, 1.1)], [0, 1, 0]); }
        }
      } else if (s && lintel) slab(k, f, a - (r.ear ?? .12), b + (r.ear ?? .12), top, top + lintel, 0, .05, s, { left: near, right: near, top: near, bottom: false, lo: .92 });
      if (s && sill) slab(k, f, a - .1, b + .1, r.y - sill, r.y, 0, lip, s, { left: near, right: near, bottom: near, lo: .9 });
    });
    y = r.y + r.h;
  });
  face(t0, t1, y, y1);
}

export function crown(k, f, y, colour, { h = .9, out = .6, dent = 0, every = .9, drop = .5 } = {}) {
  if (k.lod > 1) return;
  const x = out * .9, o = { t0: -x, t1: f.L + x, ends: true };
  slab(k, f, -x * .4, f.L + x * .4, y - h, y - h * .55, 0, out * .35, colour, { lo: .85 }); slab(k, f, -x, f.L + x, y - h * .3, y, 0, out, colour, { lo: .95 }); slab(k, f, -x * .7, f.L + x * .7, y - h * .55, y - h * .3, 0, out * .6, colour, { top: false });
  if (dent && !k.lod) for (let i = 0, n = Math.round(f.L / every); i <= n; i++) { const t = Math.min(f.L - dent / 2, Math.max(dent / 2, f.L * i / n)); slab(k, f, t - dent / 2, t + dent / 2, y - h - drop, y - h * .5, 0, out * .55, colour, { top: false, lo: .75 }); }
  return o;
}

export function fronts(k, F, f, { t0 = 0, t1 = f.L, bays, head = 3.5, top = 7.8, colour, pier = .5, panes = 3, doors = [], themes = [], wall = '#cfc4b0', floor = '#7a6c5c', back = wall, bar = colour, depth = 4.4, solid = [], pierColour = colour, pierFinish = 0, out = .1, glass = '#40525d', upper = true, plinth = .55, seed = 1 }) {
  const W = (t1 - t0) / bays;
  if (k.lod > 1) return k.wall(f.p(t0), f.p(t1), 0, top, { wall: pierColour, glass, refl: .35, bay: W, floor: top / (upper ? 2 : 1), win: [1 - pier / W, .78], recess: .15, bars: [2, 0] }, 0, 2);
  for (let i = 0; i < bays; i++) {
    const a = t0 + i * W + pier / 2, b = t0 + (i + 1) * W - pier / 2, door = doors.includes(i);
    if (k.lod || solid.includes(i)) k.wall(f.p(a, k.lod ? -.34 : -.14), f.p(b, k.lod ? -.34 : -.14), 0, head, { wall: bar, glass, refl: .3, bay: (b - a) / panes, floor: head, win: [.92, .84], recess: .06, bars: [0, 1], metal: .4 }, 0, i + 2);
    else shop(F, f, a, b, { y1: head, set: -.34, depth, cols: panes, doors: door ? [(a + b) / 2] : [], plinth, transom: head > 3.3 ? 2.7 : 0, bar, theme: themes[i % themes.length] || null, wall, back, floor, seed: seed + i });
    if (upper) { const s = (b - a) / panes; for (let j = 0; j < panes; j++) k.wall(f.p(a + j * s + .06, -.2), f.p(a + (j + 1) * s - .06, -.2), head + .95, top - .55, { wall: bar, glass, refl: .4, bay: s, floor: top - head - 1.5, win: [.9, .93], recess: .05, bars: [0, 1] }, 0, i * 3 + j); slab(k, f, a, b, head + .95, top - .55, -.3, -.22, colour, { left: false, right: false, top: false, bottom: false }); }
  }
  line(k, f, head, .95, .06, colour, { t0, t1, back: -.35 }); line(k, f, head + .82, .13, .2, colour, { t0, t1 });
  if (upper) { line(k, f, top - .55, .55, .08, colour, { t0, t1, back: -.3 }); line(k, f, top - .16, .2, .3, colour, { t0, t1 }); }
  const end = upper ? top - .16 : head + .82;
  for (let i = 0; i <= bays; i++) { const c = t0 + i * W; slab(k, f, Math.max(t0, c - pier / 2), Math.min(t1, c + pier / 2), 0, end, -.36, out, pierColour, { finish: pierFinish, top: false, bottom: false, lo: .84 }); if (!k.lod && !pierFinish) { slab(k, f, Math.max(t0, c - pier / 2 - .05), Math.min(t1, c + pier / 2 + .05), 0, .4, 0, out + .06, pierColour, { bottom: false }); slab(k, f, Math.max(t0, c - pier / 2 - .05), Math.min(t1, c + pier / 2 + .05), head - .1, head + .12, 0, out + .07, pierColour); } }
}

export const bistro = q => {
  const { a, b, depth, y1, crate, R, s, f, o } = q, w = Math.min(4.6, (b - a) * .62), c = b - w / 2 - .35, n = Math.floor(w / .36);
  crate(c, depth - 1.7, w, .7, .03, 1.05, '#6b4a32', '#d8cdb8'); crate(c - w * .2, depth - 1.7, w * .4, .62, 1.05, 1.42, '#e9dfc8');
  for (const y of [1.5, 1.95]) { crate(c, depth - .2, w, .32, y, y + .06, '#4a3626'); for (let i = 0; i < n; i++) crate(c - w / 2 + (i + .5) * w / n, depth - .2, .13 + R() * .1, .2, y + .06, y + .2 + R() * .12, ['#c98d4b', '#8d5a2f', '#d8dcd6', '#55724f', '#b5533c'][Math.floor(R() * 5)]); }
  for (const t of [c - w * .3, c + w * .3]) { crate(t, depth - 1.9, .02, .02, 2.3, y1, '#222'); crate(t, depth - 1.9, .24, .24, 2.12, 2.3, '#ffe2b0', undefined, 2.2); }
  for (let t = a + 1; t < b - .8; t += 2.1) { const d = .95 + R() * .25; crate(t, d, .6, .6, .7, .75, '#b98b5b'); crate(t, d, .08, .08, .03, .7, '#2b2a28'); for (const e of [-.6, .6]) { crate(t + e, d, .36, .36, .42, .47, '#3c2f25'); crate(t + e * 1.28, d, .05, .36, .47, .86, '#3c2f25'); } }
  s.on(f, 'menu', c, o + .06, y1 - .8, Math.min(2.2, w * .7));
};
export function flats(k, ring, y0, y1, colour, skip = () => false, spec = null) {
  for (const f of sides(ring)) if (!skip(f)) k.wall(f.a, f.b, y0, y1, spec ? { wall: colour, finish: SURF.BRICK, ...spec } : { wall: colour, finish: SURF.BRICK, blank: true }, 0, f.i + 2);
}
export function top(k, ring, y, { wall = '#8d8a84', floor = '#8e8f8b', height = .9, units = 3, seed = 1 } = {}) {
  k.roof(ring, y, { floor, wall, height, thick: .32 });
  if (k.lod > 1 || !units) return;
  const R = rng(seed), r = tidy(ring), c = [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
  for (let i = 0; i < units; i++) { const p = r[Math.floor(R() * r.length)], m = .25 + R() * .3, x = c[0] + (p[0] - c[0]) * m, z = c[1] + (p[1] - c[1]) * m; k.box(x, z, 1.6 + R() * 1.6, 1.3 + R(), y, y + 1.1 + R() * .9, ['#a3a6a5', '#8b8f8f', '#b5b2aa'][i % 3], { rot: .03 }); }
}
export function escape(k, f, t, ys, w = 2.6) {
  if (k.lod > 1) return;
  const o = .95, c = '#26282a', m = { metal: true };
  ys.forEach((y, i) => {
    slab(k, f, t - w / 2, t + w / 2, y, y + .06, 0, o, c, { metal: true });
    for (const h of [.5, .95]) beam(k, f.at(t - w / 2, o, y + h), f.at(t + w / 2, o, y + h), .05, c, m);
    for (const e of [-1, 1]) { beam(k, f.at(t + e * w / 2, 0, y + .95), f.at(t + e * w / 2, o, y + .95), .05, c, m); beam(k, f.at(t + e * w / 2, o, y), f.at(t + e * w / 2, o, y + .95), .05, c, m); }
    if (!k.lod) for (let j = 1; j < 9; j++) beam(k, f.at(t - w / 2 + w * j / 9, o, y), f.at(t - w / 2 + w * j / 9, o, y + .95), .046, c, m);
    if (i) { const d = i % 2 ? 1 : -1; for (const e of [.3, .72]) beam(k, f.at(t - d * w * .4, e, ys[i - 1]), f.at(t + d * w * .38, e, y), .07, c, m); }
  });
}

const PALE = '#b4b8b9';
export function coneLamp(k, x, z, s, glow) {
  k.cyl(x, z, .2, .17, 0, .35, '#9da2a3', { seg: 10 }); k.cyl(x, z, .09, .055, .35, 4.9, PALE, { seg: 8, cap: false });
  k.cyl(x, z, .07, .36, 4.9, 5.25, PALE, { seg: 12, cap: false }); k.cyl(x, z, .4, .4, 5.25, 5.33, '#d4d7d7', { seg: 12 }); k.cyl(x, z, .2, .14, 5.05, 5.24, '#f2ead6', { seg: 8 });
  glow.push([x, 4.86, z, '#ffe3b8']);
}
export function twinLamp(k, x, z, s, glow) {
  k.cyl(x, z, .3, .25, 0, .3, IRON, { seg: 10, metal: true }); k.cyl(x, z, .2, .11, .3, 1.1, IRON, { seg: 10, metal: true }); k.cyl(x, z, .085, .065, 1.1, 4.15, IRON, { seg: 8, metal: true, cap: false });
  for (const y of [1.1, 3.9]) k.cyl(x, z, .12, .12, y, y + .09, IRON, { seg: 8, metal: true });
  beam(k, [x - .46, 4.15, z], [x + .46, 4.15, z], .08, IRON, { metal: true }); k.cyl(x, z, .05, .01, 4.15, 4.75, IRON, { seg: 6, metal: true });
  for (const e of [-.46, .46]) { k.cyl(x + e, z, .06, .13, 4.15, 4.38, IRON, { seg: 8, metal: true }); k.cyl(x + e, z, .14, .2, 4.38, 4.66, '#eee6d2', { seg: 10, cap: false }); k.dome(x + e, z, .2, 4.66, .2, '#e4dbc6', { seg: 10, rings: 3 }); k.cyl(x + e, z, .035, .005, 4.85, 5, IRON, { seg: 5, metal: true }); glow.push([x + e, 4.47, z, '#ffd9a0']); }
}
export function ribbed(k, x, z) { k.cyl(x, z, .15, .14, 0, .92, '#4a3a33', { seg: 10, cap: false }); k.cyl(x, z, .17, .17, .3, .36, '#5b473e', { seg: 10 }); k.cyl(x, z, .17, .12, .88, 1, '#5b473e', { seg: 10 }); }
export function pole(k, x, z, h, flags) {
  k.cyl(x, z, .2, .16, 0, .3, '#8f9496', { seg: 10 }); k.cyl(x, z, .08, .04, .3, h, '#d6d8d8', { seg: 8, metal: true, cap: false }); k.dome(x, z, .1, h, .12, '#c8a94f', { seg: 8, rings: 3 });
  flags.forEach((kind, j) => {
    const w = 2.6, H = 1.5, y = h - .25 - j * 1.75, P = (u, v) => [x + .05 + u * w * .93, y - v * H - u * .3, z + Math.sin(u * 5) * .14], n = 6;
    for (let i = 0; i < n; i++) for (let r = 0; r < (kind ? 1 : 7); r++) { const q = kind ? 1 : 7, c = kind ? '#22252a' : r < 4 && i < 3 ? '#26375f' : r % 2 ? '#e9e6de' : '#a92f35', p = [P(i / n, r / q), P((i + 1) / n, r / q), P((i + 1) / n, (r + 1) / q), P(i / n, (r + 1) / q)]; for (const s of [1, -1]) quad(k, p, [tone(k, c, s > 0 ? 1 : .8)], [0, 0, s]); }
  });
}

const PANE = '#3b4b57';
export const plain = (k, f, y0, y1, wall, o = {}, t0 = 0, t1 = f.L) => t1 - t0 > .05 && k.wall(f.p(t0), f.p(t1), y0, y1, { wall, finish: SURF.BRICK, glass: PANE, refl: .35, bay: 3.3, floor: 3.6, win: [.36, .52], recess: .2, bars: [0, 1], ...o }, 0, f.i + 3);
export const blank = (k, f, y0, y1, wall, finish = SURF.BRICK) => k.wall(f.a, f.b, y0, y1, { wall, finish, blank: true });
export const pairs = (f, n, gap, w, t0 = 0, t1 = f.L) => spread(f, n, w, t0, t1).flatMap(([c]) => [[c - gap / 2, w], [c + gap / 2, w]]);
export const floors = (n, y, step, h, o = {}) => Array.from({ length: n }, (_, i) => ({ y: y + i * step, h, ...o }));
export const sign = (F, f, name, t, o, y, w, flip) => F.k.lod < 2 && F.s.on(f, name, t, o > .05 && o < .17 ? .17 : o, y, w, flip);
export const blade = (F, f, name, t, y, w, h, colour, gap = .25) => {
  const { k } = F; if (k.lod > 1) return;
  const g = frame(f.p(t, gap), f.p(t, gap + w)); slab(k, g, 0, w, y - h / 2, y + h / 2, -.07, .07, colour, { rear: true, metal: true });
  F.s.on(g, name, w / 2, .085, y, w * .97); F.s.on(g, name, w / 2, -.085, y, w * .97, true); for (const e of [-h * .32, h * .32]) beam(k, f.at(t, 0, y + e), f.at(t, gap, y + e), .05, IRON, { metal: true });
};

import { SURF, tidy, beam, rng } from './kit.js';
import { frame, quad, slab, tone } from './cambridge-parts.js';
import { steel } from './main-kendall-north.js';

export const around = ring => tidy(ring).map((a, i, r) => ({ ...frame(a, r[(i + 1) % r.length]), i }));
export const mix = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q);
export const landmark = (name, outline, height, build, more = {}) => ({ name, home: 'kendall', wide: true, ghost: true, error: [.2, 1, 3], outline, height, build: steel(build), ...more });

export function lathe(k, x, z, profile, seg, paint, { finish = 0 } = {}) {
  seg = Math.max(8, Math.round(seg / (1 + .6 * k.lod)));
  const g = k.batches.body, wide = Math.max(...profile.map(p => p[0])), rows = profile.map(([r, y], j) => {
    const a = profile[Math.max(0, j - 1)], b = profile[Math.min(profile.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, out = (b[1] - a[1]) / l, up = (a[0] - b[0]) / l;
    return Array.from({ length: seg + 1 }, (_, i) => { const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return g.v([x + c * r, y + .15, z + s * r], [c * out, up, s * out], t * wide, y, paint(t, y, r), finish); });
  });
  for (let j = 1; j < rows.length; j++) for (let i = 0; i < seg; i++) {
    const at = rows[j][i] * 3, n = [g.n[at], g.n[at + 1] + .01, g.n[at + 2]];
    if (profile[j - 1][0] > .01) g.tri(rows[j - 1][i], rows[j - 1][i + 1], rows[j][i + 1], n);
    if (profile[j][0] > .01) g.tri(rows[j - 1][i], rows[j][i + 1], rows[j][i], n);
  }
}

export function weathered(k, f, y0, y1, colour, { finish = SURF.CONCRETE, step = 1.1, seed = 3, streak = .34, damp = .25, o = 0, t0 = 0, t1 = f.L, brown = '#7a6754' } = {}) {
  const base = tone(k, colour), dirt = tone(k, brown), n = [f.n[0], 0, f.n[1]], cols = k.lod > 1 ? 1 : Math.max(1, Math.round((t1 - t0) / (step * (k.lod ? 1.8 : 1)))), R = rng(seed + Math.round(f.a[0] * 7 + f.a[1]));
  const line = Array.from({ length: cols + 1 }, () => { const a = R(), b = R(), c = R(); return [mix(base, dirt, damp * (.3 + b)), mix(base, dirt, streak * a * .45).map(v => v * (.94 + c * .1)), mix(base, dirt, streak * a)]; }), mid = y0 + (y1 - y0) * .55;
  for (let i = 0; i < cols; i++) {
    const a = t0 + (t1 - t0) * i / cols, b = t0 + (t1 - t0) * (i + 1) / cols, p = line[i], q = line[i + 1];
    if (k.lod > 1) { quad(k, [f.at(a, o, y0), f.at(b, o, y0), f.at(b, o, y1), f.at(a, o, y1)], [mix(base, dirt, .1)], n, finish); continue; }
    quad(k, [f.at(a, o, y0), f.at(b, o, y0), f.at(b, o, mid), f.at(a, o, mid)], [p[0], q[0], q[1], p[1]], n, finish);
    quad(k, [f.at(a, o, mid), f.at(b, o, mid), f.at(b, o, y1), f.at(a, o, y1)], [p[1], q[1], q[2], p[2]], n, finish);
  }
}

export function block(k, ring, h, colour, { y0 = 0, floor = '#a29e94', coping = '#8f8a80', lip = .3, ...rest } = {}) {
  around(ring).forEach((f, i) => weathered(k, f, y0, h, colour, { seed: i + 2, ...rest }));
  k.roof(ring, h, { floor, wall: colour, coping, height: lip, thick: .25, finish: SURF.CONCRETE });
}

export function fence(k, line, h, { y = 0, colour = '#1d2022', every = 2.6, mesh = .24, arms = 0, wire = '#3a3f41', thick = .06 } = {}) {
  if (k.lod > 1) return;
  const iron = { finish: SURF.IRON };
  for (let i = 1; i < line.length; i++) {
    const f = frame(line[i - 1], line[i]), n = Math.max(1, Math.round(f.L / every)), d = [f.n[0], 0, f.n[1]];
    for (let j = i > 1 ? 1 : 0; j <= n; j++) { const t = f.L * j / n; slab(k, f, t - thick / 2, t + thick / 2, y, y + h + .05, -thick / 2, thick / 2, colour, { ...iron, rear: true, top: !k.lod, bottom: false }); if (arms) beam(k, f.at(t, 0, y + h), f.at(t, arms * .42, y + h + .42), .05, colour, iron); }
    for (const q of k.lod ? [h] : [.08, h]) slab(k, f, 0, f.L, y + q - .04, y + q + .01, -.025, .025, colour, { ...iron, rear: true, left: false, right: false });
    if (arms) for (const q of k.lod ? [1] : [.33, .66, 1]) slab(k, f, 0, f.L, y + h + .42 * q - .012, y + h + .42 * q + .012, arms * .42 * q - .012, arms * .42 * q + .012, wire, { ...iron, rear: true, left: false, right: false });
    if (k.lod || !mesh) continue;
    const gap = k.mobile ? mesh * 1.6 : mesh, c = [tone(k, wire)], w = .009;
    for (const s of [1, -1]) for (let t = -h; t < f.L; t += gap) {
      const a = Math.max(0, t), b = Math.min(f.L, t + h); if (b - a < .05) continue;
      const u = v => y + .06 + (h - .1) * (s > 0 ? (v - t) / h : 1 - (v - t) / h);
      for (const e of [1, -1]) quad(k, [f.at(a, 0, u(a) - w), f.at(b, 0, u(b) - w), f.at(b, 0, u(b) + w), f.at(a, 0, u(a) + w)], c, d.map(v => v * e), SURF.IRON);
    }
  }
}

export function ground(k, ring, colour, { y = .03, finish = SURF.CONCRETE } = {}) { k.cap(ring, y, colour, finish); }
export const stripe = (k, a, b, w, y, colour) => { const f = frame(a, b); quad(k, [f.at(0, -w / 2, y), f.at(f.L, -w / 2, y), f.at(f.L, w / 2, y), f.at(0, w / 2, y)], [tone(k, colour)], [0, 1, 0]); };

export function arched(k, f, { t0 = 0, t1 = f.L, y0, y1, cols, rows, w, h, rise = .24, low = .9, deep = .24, wall, finish = SURF.BRICK, sash = '#1a8969', trim = '#2d6350', glass = '#5b686d', refl = .34, sill = '#a8a59d', head = '#96523f', doors = [], rich = true, seed = 5 }) {
  const B = (t1 - t0) / cols, H = (y1 - y0) / rows, n = [f.n[0], 0, f.n[1]], skin = { wall, finish, glass, refl, bay: B, floor: H, win: [w / B, h / H], recess: deep, bars: [3, 7] };
  if (k.lod > 1) return k.wall(f.p(t0), f.p(t1), y0, y1, { ...skin, bay: B * 2, bars: [1, 1] }, 0, seed);
  const near = rich && !k.lod, flat = { finish, lo: 1, hi: 1 }, mid = i => t0 + B * (i + .5), foot = j => near ? y0 + H * j + low : y0 + H * (j + .5) - h / 2, steps = near ? 3 : 1;
  const arc = (c, Y, q) => [c + w / 2 * q, Y - rise * q * q];
  const spandrels = (c, Y, o) => { for (const s of [-1, 1]) for (let i = 0; i < steps; i++) { const a = arc(c, Y, s * i / steps), b = arc(c, Y, s * (i + 1) / steps); quad(k, [f.at(c + s * w / 2, o, Y), f.at(a[0], o, a[1]), f.at(b[0], o, b[1])], [tone(k, wall)], n, finish); if (near) quad(k, [f.at(a[0], o, a[1]), f.at(b[0], o, b[1]), f.at(b[0], -deep, b[1]), f.at(a[0], -deep, a[1])], [tone(k, wall, .5)], [-f.u[0] * s * .3, -1, -f.u[1] * s * .3], finish); } };
  if (!near) {
    k.wall(f.p(t0), f.p(t1), y0, y1, skin, 0, seed);
    if (rich) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const c = mid(i), y = foot(j); spandrels(c, y + h, .025); slab(k, f, c - w / 2 - .12, c + w / 2 + .12, y - .2, y, 0, .07, sill, { finish: SURF.GRANITE, left: false, right: false, bottom: false }); }
    return;
  }
  for (let i = 0; i < cols; i++) k.wall(f.p(mid(i) - w / 2 - .02, -deep), f.p(mid(i) + w / 2 + .02, -deep), y0, y1, { ...skin, bay: w + .04, wall: sash, win: [.985, .985], recess: .03, bars: [3, 0] }, 0, seed + i % 5);
  for (let j = 0; j < rows; j++) {
    const y = foot(j), Y = y + h, under = j ? foot(j - 1) + h : y0;
    for (let i = 0; i <= cols; i++) { const a = i ? mid(i - 1) + w / 2 : t0, b = i < cols ? mid(i) - w / 2 : t1; slab(k, f, a, b, y, Y, -deep, 0, wall, { ...flat, left: i > 0, right: i < cols, top: false, bottom: false }); }
    if (!j && doors.length) { let a = t0; for (const i of [...doors, cols]) { const b = i < cols ? mid(i) - w / 2 : t1; slab(k, f, a, b, under, y, -deep, 0, wall, { ...flat, left: a > t0, right: i < cols, bottom: false }); a = b + w; } } else slab(k, f, t0, t1, under, y, -deep, 0, wall, { ...flat, left: false, right: false, bottom: false });
    for (let i = 0; i < cols; i++) {
      const c = mid(i), a = c - w / 2, b = c + w / 2, door = !j && doors.includes(i), q = { finish: SURF.PAINT, left: false, right: false, top: false, bottom: false }, z = -deep + .08, base = door ? y0 + .12 : y;
      spandrels(c, Y, 0);
      slab(k, f, a, b, Y - rise - .1, Y, -deep, z, trim, { ...q, bottom: true });
      for (const [u, v] of [[a, a + .075], [b - .075, b]]) slab(k, f, u, v, base, Y, -deep, z, trim, { ...q, left: true, right: true });
      slab(k, f, a, b, base, y + .09, -deep, z + .01, trim, { ...q, top: true });
      const m = y + h * .47; slab(k, f, a, b, m, m + .08, -deep, z, trim, { ...q, top: true, bottom: true });
      for (const e of [.17, .33, .64, .8]) quad(k, [f.at(a, -deep + .035, y + h * e), f.at(b, -deep + .035, y + h * e), f.at(b, -deep + .035, y + h * e + .035), f.at(a, -deep + .035, y + h * e + .035)], [tone(k, trim)], n, SURF.PAINT);
      if (!door) slab(k, f, a - .12, b + .12, y - .22, y, -deep, .07, sill, { finish: SURF.GRANITE });
      for (let g = 0; g < 3; g++) { const p = arc(c, Y, -1.06 + g * .7067), r = arc(c, Y, -1.06 + (g + 1) * .7067); quad(k, [f.at(p[0], .02, p[1]), f.at(r[0], .02, r[1]), f.at(r[0], .02, r[1] + .24), f.at(p[0], .02, p[1] + .24)], [tone(k, head)], n, finish); }
      if (!k.mobile) for (const [e, v] of [[a - .16, y + .3], [b + .06, Y - rise - .3]]) slab(k, f, e, e + .1, v, v + .07, 0, .06, '#1b1d1f', { finish: SURF.IRON, left: false, right: false });
    }
  }
  slab(k, f, t0, t1, foot(rows - 1) + h, y1, -deep, 0, wall, { ...flat, left: false, right: false, top: false });
}

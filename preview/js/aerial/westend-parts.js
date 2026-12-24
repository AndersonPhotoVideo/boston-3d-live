import { SURF, PROFILE, tidy, inset, circle, arch, disc, beam, reveal } from './kit.js';
import { convert } from './maps.js';

export const place = (home, ring) => home === 'beacon' ? ring : ring.map(p => convert('beacon', home, ...p));
export const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const facing = (a, b) => { const l = span(a, b) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
export const along = (a, b, t, out = 0) => { const l = span(a, b) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u[0] * t - u[1] * out, a[1] + u[1] * t + u[0] * out]; };
export const turn = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
export const edges = ring => { const r = tidy(ring); return r.map((a, i) => { const b = r[(i + 1) % r.length]; return { a, b, i, l: span(a, b), n: facing(a, b) }; }); };

export function balconies(k, a, b, y0, y1, floor, { out = 1.25, slab = '#d9d6ce', rail = '#8d8f8f', inset: gap = .12, skip = 0 } = {}) {
  if (k.lod > 1) return;
  const L = span(a, b), n = Math.max(1, Math.round((y1 - y0) / floor)), h = (y1 - y0) / n, N = facing(a, b), U = [N[1], -N[0]];
  const p = along(a, b, gap), q = along(a, b, L - gap), c = along(a, b, gap, out), d = along(a, b, L - gap, out), P = (r, y) => [r[0], y, r[1]], f = [N[0], 0, N[1]];
  for (let i = skip; i < n; i++) {
    const y = y0 + i * h, t = y + .16, r = y + 1.12;
    k.poly([P(p, t), P(q, t), P(d, t), P(c, t)], slab, 0, [0, 1, 0]);
    k.poly([P(p, y), P(q, y), P(d, y), P(c, y)], slab, 0, [0, -1, 0]);
    k.poly([P(c, y), P(d, y), P(d, t), P(c, t)], slab, 0, f);
    k.poly([P(c, t), P(d, t), P(d, r), P(c, r)], rail, 0, f);
    if (k.lod || k.mobile) continue;
    for (const [m, e, s] of [[p, c, -1], [q, d, 1]]) k.poly([P(m, y), P(e, y), P(e, r), P(m, r)], rail, 0, [-U[0] * s, 0, -U[1] * s]);
    k.poly([P(c, t), P(d, t), P(d, r), P(c, r)], rail, 0, [-f[0], 0, -f[2]]);
    const m = along(a, b, L / 2, out);
    k.box(m[0], m[1], L - 2 * gap + .1, .1, r, r + .07, slab, { rot: turn(a, b) });
  }
}

export function strip(k, a, b, y0, y1, list, seed = 3) {
  const L = span(a, b), sum = list.reduce((s, c) => s + c[0], 0);
  let t = 0;
  list.forEach(([w, spec, extra], i) => {
    const m = w * L / sum, p = along(a, b, t), q = along(a, b, t + m);
    k.wall(p, q, y0, y1, { bay: m, ...spec, seed: spec.seed ?? (seed * 5 + i * 3) % 17 }, 0, seed + i);
    if (extra?.balcony) balconies(k, p, q, y0, y1, spec.floor, extra.balcony);
    if (extra?.pier && k.lod < 2) {
      const c = along(a, b, t + m / 2, extra.pier / 2);
      k.box(c[0], c[1], m, extra.pier, y0, y1 + (extra.over || 0), spec.wall, { rot: turn(a, b), finish: spec.finish || 0 });
    }
    t += m;
  });
}

export const repeat = (L, unit, end = []) => {
  const w = c => c.reduce((s, x) => s + x[0], 0), n = Math.max(1, Math.round((L - 2 * w(end)) / w(unit)));
  return [...end, ...Array.from({ length: n }, () => unit).flat(), ...[...end].reverse()];
};

export function plant(k, x, z, w, d, y0, y1, rot, { wall = '#b9b7b0', fans = 2, louvre = true } = {}) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + c * u - s * v, z + s * u + c * v];
  const r = [at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)];
  k.prism(r, y0, y1, louvre ? { wall, glass: '#5b6064', refl: .06, bay: 1.1, floor: y1 - y0, win: [.55, .62], recess: .12, bars: [0, 3] } : wall, '#8f908d');
  if (k.lod > 1) return;
  for (let i = 0; i < fans; i++) { const [a, b] = at((i + .5) * w / fans - w / 2, 0); k.cyl(a, b, Math.min(1.4, d * .32), Math.min(1.4, d * .32), y1, y1 + .7, '#6f7477', { seg: 10 }); }
}

export function units(k, ring, y, count, rot, seed = 1) {
  if (k.lod > 1) return;
  const r = tidy(ring), x0 = Math.min(...r.map(p => p[0])), x1 = Math.max(...r.map(p => p[0])), z0 = Math.min(...r.map(p => p[1])), z1 = Math.max(...r.map(p => p[1]));
  const safe = inset(r, 2.6);
  let made = 0;
  for (let i = 1; made < count && i < count * 9; i++) {
    const x = x0 + (x1 - x0) * ((i * .618 + seed * .37) % 1), z = z0 + (z1 - z0) * ((i * .414 + seed * .53) % 1);
    let hit = false;
    for (let a = 0, b = safe.length - 1; a < safe.length; b = a++) if ((safe[a][1] > z) !== (safe[b][1] > z) && x < (safe[b][0] - safe[a][0]) * (z - safe[a][1]) / (safe[b][1] - safe[a][1]) + safe[a][0]) hit = !hit;
    if (!hit) continue;
    made++;
    const w = 1.6 + (i * 7 % 5) * .4, h = 1 + (i * 3 % 4) * .3;
    k.box(x, z, w, 1.5, y, y + h, ['#a5aaac', '#8f9598', '#bcbdb8'][i % 3], { rot });
  }
}

export const letters = (text, colour, { weight = 600, font = 'Arial, sans-serif', bg = null, spread = '0px' } = {}) => (c, W, H) => {
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
  c.font = `${weight} ${H * .72}px ${font}`; c.letterSpacing = spread; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = colour;
  c.fillText(text, W / 2, H * .53, W * .96);
};
export function signOn(k, a, b, t, y, w, h, text, colour, opt = {}) {
  if (k.lod > 1 || k.lod && w < 6) return;
  const p = along(a, b, t, opt.out ?? .12);
  k.sign(p[0], y, p[1], w, h, facing(a, b), letters(text, colour, opt), { glow: opt.glow ?? .25, px: opt.px || 1024 });
  const m = k.extras[k.extras.length - 1];
  m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.updateMatrix();
}

export function archWindow(k, a, b, t, y0, w, h, { frame = '#cfc6ae', glass = '#39454d', trim = '#b9b7b1', bars = true, proud = .06 } = {}) {
  if (k.lod > 1) return;
  const n = facing(a, b), p = along(a, b, t, proud), q = along(a, b, t, proud + .05);
  arch(k, p[0], y0 - .18, p[1], w + .7, h + .53, n, trim, { rim: .35, foot: .18, out: .24 });
  arch(k, q[0], y0, q[1], w, h, n, glass);
  if (k.lod || !bars) return;
  const o = proud + .1, at = (u, y) => { const r = along(a, b, t + u, o); return [r[0], y, r[1]]; };
  for (const u of [-w / 6, w / 6]) beam(k, at(u, y0), at(u, y0 + h - w * .16), .1, frame);
  for (let y = y0 + 1.1; y < y0 + h - w / 2; y += 1.1) beam(k, at(-w / 2, y), at(w / 2, y), .06, frame);
  beam(k, at(-w / 2, y0 + h - w / 2), at(w / 2, y0 + h - w / 2), .12, frame);
}

export function rose(k, a, b, t, y, r) {
  if (k.lod > 1) return;
  const n = facing(a, b), at = d => along(a, b, t, d), p = at(.08), q = at(.14);
  disc(k, p[0], y, p[1], r + .55, n, '#c2c0ba'); disc(k, q[0], y, q[1], r, n, '#3a3d3e');
  if (k.lod) return;
  const ring = q => Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * Math.PI * 2) * q, Math.sin(i / 24 * Math.PI * 2) * q]);
  reveal(k, (u, v, d) => { const c = along(a, b, t + u, d); return [c[0], y + v, c[1]]; }, n, ring(r + .55), ring(r), .08, .36, '#c2c0ba');
  const m = at(.2);
  for (let i = 0; i < 6; i++) { const s = i / 6 * Math.PI * 2, c = along(a, b, t + Math.cos(s) * r * .58, .19); disc(k, c[0], y + Math.sin(s) * r * .58, c[1], r * .27, n, '#7d6a55', { seg: 10 }); }
  disc(k, m[0], y, m[1], r * .27, n, '#8a7359', { seg: 10 });
}

export function gableWindow(k, a, b, t, y0, w, h, { glass = '#49565e', trim = '#ddd6c4', bars = [1, 3], sill = true, lintel = true, blind = false } = {}) {
  if (k.lod > 1) return;
  const at = (u, o) => along(a, b, t + u, o), p = at(-w / 2, .05), q = at(w / 2, .05);
  k.wall(at(-w / 2 - .12, .03), at(w / 2 + .12, .03), y0 - .1, y0 + h + .1, trim);
  k.wall(p, q, y0, y0 + h, blind ? '#cbbf9f' : { wall: trim, glass, refl: .3, bay: w, floor: h, win: [.93, .95], recess: .06, bars });
  if (k.lod || k.mobile) return;
  const c = at(0, .1), rot = turn(a, b);
  if (sill) k.box(c[0], c[1], w + .5, .24, y0 - .22, y0 - .06, trim, { rot });
  if (lintel) k.box(c[0], c[1], w + .6, .2, y0 + h + .06, y0 + h + .4, trim, { rot });
}

export { SURF, PROFILE, tidy, inset, circle };

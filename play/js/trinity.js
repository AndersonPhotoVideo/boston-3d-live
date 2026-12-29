import { trinityKit, Mesh, panes } from './trinity-kit.js';
import { SURF } from './surfaces.js';

const PI = Math.PI, RU = SURF.QUARRY, BS = SURF.BROWNSTONE, AS = SURF.ASHLAR, SL = SURF.SLATE, WIN = SURF.LEADED, RIB = SURF.NONE;

const box4 = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
const round = (e, s, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [e + Math.cos(a) * r, s + Math.sin(a) * r]; });
const both = (a, b, c, d) => [box4(a, b, c, d), box4(a, b, -d, -c)];
const WALLS = [
  ...both(6.5, 18.4, 7.8, 12.2), ...both(-5.9, -4.25, 2.4, 9.5), ...both(-5.9, -3.7, 12.2, 15.1), ...both(-1.5, .1, 14, 15.1), ...both(-3.75, -3.2, 13.85, 15.1), ...both(-2, -1.45, 13.85, 15.1), ...both(-.1, .1, 15, 15.7),
  [[34.7, 9.4], [41.75, 9.4], [41.75, 15.35], ...round(38.9, 15.35, 2.87, 0, PI / 2, 5), [34.7, 18.22]], box4(34.88, 35.2, 18.1, 21.31), box4(37.2, 37.52, 18.1, 21.31),
  box4(34.7, 41.6, -18.25, -8.8), round(44.2, -16.6, 2.5, 0, PI * 1.75, 7), round(48.3, -9.6, 2.1, PI / 8, PI * 1.875, 7), box4(41.5, 46.8, -14.25, -7.4),
  box4(46.7, 55.2, -10.7, -10.28), box4(55.02, 55.38, -10.7, -9.8), box4(56.62, 56.98, -10.7, -9.8), box4(56.8, 62.12, -10.7, -10.28), box4(61.68, 62.12, -21.9, -10.28), box4(58.7, 59.1, -21.9, -13.85), box4(46.7, 59.1, -14.22, -13.85),
  box4(39.35, 43.75, -26.9, -18.3), [[39.35, -26.9], [39.35, -36.6], ...round(41.4, -36.6, 2.05, PI, PI * 1.5, 4), [43.7, -38.65], [43.7, -26.9]],
  [[43.6, -21.9], [62.14, -21.9], [62.14, -27.6], [61.6, -27.6], [61.6, -23.7], [59.4, -23.7], [59.4, -37.3], [61.6, -37.3], [61.6, -30.1], [62.14, -30.1], [62.14, -41.35], [53.8, -41.35], [53.8, -38.7], [43.6, -38.7]],
  box4(62.04, 64.26, -30.24, -29.95), box4(62.04, 64.26, -27.75, -27.46),
];
const OPEN = new Set(['14', '15', '16', '17', '18', '20', '22'].map(n => 'way/2402787' + n).concat(['76', '78', '79', '82', '84'].map(n => 'way/2403878' + n)));
export const trinityWalls = parts => parts.filter(p => !OPEN.has(p.id)).map(p => p.ring).concat(WALLS.map(r => r.map(([e, z]) => [158.06 + .99499 * e + .1 * z, 83.46 - .1 * e + .99499 * z])));
const inRing = (r, e, s) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > s) !== (r[j][1] > s) && e < (r[j][0] - r[i][0]) * (s - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const MASS = [box4(0, 6.57, -14.2, 14.2), box4(6.5, 18.4, -12.2, 12.2), box4(18.34, 34.76, -18.45, 18.35), box4(34.7, 41.6, -18.25, 18.22), round(42.5, .75, 10, 0, PI * 1.875, 15), round(44.2, -16.6, 2.5, 0, PI * 1.75, 7), round(48.3, -9.6, 2.1, PI / 8, PI * 1.875, 7), box4(41.5, 46.8, -14.25, -7.4), box4(39.35, 43.7, -38.6, -26.9), box4(43.6, 59.4, -38.7, -21.9), box4(53.8, 62.14, -41.35, -37.3), box4(59.3, 62.14, -23.7, -21.9), ...both(-6, -4.2, 4.3, 8.8), ...both(-6, -3.7, 13, 15.1), ...both(-1.45, .1, 14, 15.1)];
export function trinityBulk(x, z) {
  const e = .99499 * (x - 158.06) - .1 * (z - 83.46), s = .1 * (x - 158.06) + .99499 * (z - 83.46);
  return e > -6.1 && e < 62.2 && s > -41.4 && s < 18.5 && MASS.some(r => inRing(r, e, s));
}
export function trinityFloor(x, z) {
  const e = .99499 * (x - 158.06) - .1 * (z - 83.46), s = .1 * (x - 158.06) + .99499 * (z - 83.46), climb = (d, rise, n) => rise * Math.max(0, Math.min(1, (Math.floor(d) + 1) / n));
  if (e > -7.5 && e < 0 && Math.abs(s) < 16.9) { const d = Math.max(-5.2 - e, Math.abs(s) - 14.6); return d <= 0 ? .9 : climb((2.3 - d) / .46, .9, 6); }
  if (e > 35.2 && e < 37.2 && s > 17.5 && s < 20.91) return climb((20.91 - s) / .29, 1.2, 7);
  if (e > 59.4 && e <= 62.06 && s > -37.3 && s < -23.7) return 1.1;
  if (e > 62.06 && e < 63.86 && s > -29.95 && s < -27.75) return climb((63.86 - e) / .3, 1.1, 6);
  if (e > 46.7 && e < 62.04 && s > -21.9 && s < -10.33 && (e > 58.75 || s > -14.2)) return .32;
  return e > 55.36 && e < 56.64 && s >= -10.33 && s < -9.97 ? .16 : 0;
}
export function* trinityChurch(THREE, { lin, mobile }) {
  const K = trinityKit({ mobile }), { poly, plane, lathe, solid, cube, bar, loft, sheet, hoop, rect, arch, arcade, flat, path, arc } = K;
  const GR = lin('#aaa092'), PL = lin('#8d8173'), BR = lin('#614a40'), B2 = lin('#6d574c'), BD = lin('#4f3d35'), DK = lin('#423531'), PD = lin('#7d6a5e'), CH = lin('#6b463b'), OAK = lin('#6e2f1f'), SP = lin('#5e4a41'), TL = lin('#864532'), TD = lin('#6d3627');
  const ST = lin('#5f666b'), CU = lin('#7da697'), CP = lin('#8a9c94'), LD = lin('#a3a6a6'), FR = lin('#532522'), DR = lin('#4a3528'), IR = lin('#221f1c'), MB = lin('#9c917f'), VOID = lin('#1b1614'), PALE = lin('#c5b8ab');
  const glow = panes(), out = [], full = !mobile;
  let shown = 0;
  const pane = () => { const n = shown++, set = n * 7 % 16 < 7 ? glow.lit : glow.dim; return set[n * 37 % set.length]; };
  const begin = name => { const b = new Mesh(THREE, mobile ? 14000 : 34000); K.use(b); out.push([name, b]); };
  const mid = (a, b) => (a + b) / 2, rng = (s, a, b) => s > 0 ? [a, b] : [-b, -a];

  const band = (f, a, b, y0, y1, d, c = BR, k = BS, ends = '') => f.run(a, b, [[0, y0], [d, y0], [d, y1], [0, y1]], c, k, { ends, base: 0 });
  const mould = (f, a, b, y, h, d, c = DK, ends = '', back = 0) => f.run(a, b, full
    ? [[0, y], [d * .3, y], [d * .42, y + h * .3], [d * .85, y + h * .55], [d, y + h * .6], [d, y + h * .88], [d * .8, y + h], [-back, y + h]]
    : [[0, y], [d * .4, y], [d, y + h * .55], [d, y + h], [-back, y + h]], c, BS, { ends, base: 0 });
  function dentils(f, a, b, y0, y1, step, d0, d1, c = BR) {
    if (mobile) step *= 2;
    const n = Math.max(1, Math.round((b - a) / step)), w = (b - a) / n;
    for (let i = 0; i < n; i++) f.box(a + (i + .25) * w, a + (i + .75) * w, y0, y1, d0, d1, c, 0, 't');
  }
  function studs(f, a, b, y0, y1, step, d0, d1, c = BR) {
    if (mobile) return;
    const n = Math.max(1, Math.round((b - a) / step)), w = (b - a) / n, ym = mid(y0, y1);
    for (let i = 0; i < n; i++) {
      const p = a + (i + .08) * w, q = a + (i + .92) * w, m = mid(p, q), tip = f.pt(m, ym, d1, m), Q = [[p, y0], [q, y0], [q, y1], [p, y1]].map(([u, y]) => f.pt(u, y, d0, m));
      for (let j = 0; j < 4; j++) plane([Q[j], Q[(j + 1) % 4], tip], c, 0, f.nr(m, 0, 0, 1, m));
    }
  }
  function chequer(f, a, b, y0, y1, { rows = 3, cell = .42, d = .04, c1 = BD, c2 = GR, skip = null, ends = '' } = {}) {
    const n = skip ? Math.round((b - a) / .14) : 1, w = (b - a) / n;
    for (let i = 0, from = a; i < n; i++) { const off = skip?.(a + (i + .5) * w, y0 + .1); if (off) from = a + (i + 1) * w; else if (i === n - 1 || skip(a + (i + 1.5) * w, y0 + .1)) f.run(from, a + (i + 1) * w, [[0, y0], [d, y0]], BR); }
    f.run(a, b, [[d, y1], [0, y1]], BR);
    f.checks(a, b, y0, y1, rows, cell, d, c1, c2, BS, BS, skip);
    for (const [tag, u, s] of [['a', a, -1], ['b', b, 1]]) if (ends.includes(tag)) { const m = u - s * .001; poly([f.pt(u, y0, 0, m), f.pt(u, y0, d, m), f.pt(u, y1, d, m), f.pt(u, y1, 0, m)], f.nr(u, s, 0, 0, m), BR); }
  }
  function diaper(f, a, b, y0, y1, step, { d = .04, skip = null, ends = '' } = {}) {
    f.run(a, b, [[0, y0], [d, y0]], BR); f.run(a, b, [[d, y1], [0, y1]], BR);
    const rows = Math.max(1, Math.round((y1 - y0) / step)), h = (y1 - y0) / rows;
    for (const [p, q] of f.spans(a, b)) {
      const n = Math.max(1, Math.round((q - p) / step)), w = (q - p) / n;
      for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) {
        const u0 = p + i * w, u1 = u0 + w, v0 = y0 + r * h, v1 = v0 + h, m = mid(u0, u1), C = [m, mid(v0, v1)];
        if (skip?.(m, C[1])) continue;
        const V = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
        for (let j = 0; j < 4; j++) { const Q = [V[j], V[(j + 1) % 4], C]; poly(Q.map(([u, y]) => f.pt(u, y, d, m)), f.nr(m, 0, 0, 1, m), (j + i + r) & 1 ? MB : BR, 0, Q); }
      }
    }
    for (const [tag, u, s] of [['a', a, -1], ['b', b, 1]]) if (ends.includes(tag)) { const m = u - s * .001; poly([f.pt(u, y0, 0, m), f.pt(u, y0, d, m), f.pt(u, y1, d, m), f.pt(u, y1, 0, m)], f.nr(u, s, 0, 0, m), BR); }
  }
  function zigzag(f, a, b, y0, y1, w, h, d) {
    f.run(a, b, [[0, y0], [d, y0]], BR); f.run(a, b, [[d, y1], [0, y1]], BR);
    const n = Math.round((b - a) / w), step = (b - a) / n, lim = v => Math.max(y0, Math.min(y1, v));
    for (let i = 0; i < n; i++) for (let j = -2; j * h + y0 < y1; j++) {
      const p = a + i * step, q = p + step, l = y0 + j * h + (i & 1 ? w * .8 : 0), r = y0 + j * h + (i & 1 ? 0 : w * .8);
      f.front(p, q, [lim(l), lim(r), lim(r + h), lim(l + h)], d, j & 1 ? BD : GR, BS);
    }
  }
  function column(e, s, y0, y1, r, { ax = [1, 0, 0], az = [0, 0, 1], c = BR, cc = c, cap = 1.9 * r, seg = mobile ? 6 : r > .15 ? 12 : 8, octo = false, drum = false, leaf = full && r > .13 } = {}) {
    const age = Math.sin(e * 12.99 + s * 78.23 + y0 * 3.1) * 43758.55, tone = .84 + .3 * (age - Math.floor(age)); c = c.map(v => v * tone); cc = cc.map(v => v * (.9 + .1 * tone));
    const a = 1.45 * r, b = Math.min(.35 * r, .1), top = Math.min(.3 * cap, .14), h = y1 - top, up = [0, 1, 0], turn = octo ? PI / 8 : 0;
    solid([e, y0 + b / 2, s], [ax, up, az], [a, b / 2, a], c, 0);
    lathe(e, s, full ? [[1.38 * r, y0 + b], [1.42 * r, y0 + b + .3 * r], [1.12 * r, y0 + b + .55 * r], [r, y0 + b + .8 * r], [.95 * r, y1 - cap], [1.12 * r, y1 - cap + .02], [.98 * r, y1 - cap + .12 * r + .02], [1.55 * r, h]] : [[1.35 * r, y0 + b], [r, y0 + b + .6 * r], [.95 * r, y1 - cap], [1.5 * r, h]], octo ? 8 : seg, c, drum ? (full ? [0, 0, 0, BS, 0, 0, 0] : [0, BS, 0]) : 0, { a0: turn, a1: turn + 2 * PI, flat: octo });
    solid([e, y1 - top / 2, s], [ax, up, az], [1.62 * r, top / 2, 1.62 * r], cc, 0);
    if (leaf) for (let i = 0; i < 8; i++) {
      const t = i / 8 * 2 * PI, P = (q, R, y) => [e + Math.cos(q) * R, y, s + Math.sin(q) * R], lo = y1 - cap + .1 * cap, hi = h - (i & 1 ? .02 : .3 * cap), w = .3;
      const A = P(t - w, 1.02 * r, lo), B = P(t + w, 1.02 * r, lo), T = P(t, (i & 1 ? 1.85 : 1.55) * r, hi), L = P(t - w, (i & 1 ? 1.4 : 1.2) * r, hi + .02), R = P(t + w, (i & 1 ? 1.4 : 1.2) * r, hi + .02), o = [Math.cos(t), 0, Math.sin(t)];
      plane([A, B, T], cc, 0, o); plane([A, T, L], cc, 0, [Math.cos(t - 1), .3, Math.sin(t - 1)]); plane([B, R, T], cc, 0, [Math.cos(t + 1), .3, Math.sin(t + 1)]);
    }
  }
  const post = (f, u, d, y0, y1, r, o = {}) => { const p = f.pt(u, 0, d), m = u + .001; column(p[0], p[2], y0, y1, r, { ax: f.nr(u, 1, 0, 0, m), az: f.nr(u, 0, 0, 1, m), ...o }); };
  function figure(f, u, d, y, h, c = B2, r = 1) {
    const p = f.pt(u, 0, d), X = f.nr(u, 1, 0, 0), Z = f.nr(u, 0, 0, 1), ax = [X, [0, 1, 0], Z], o = [p[0], y, p[2]], big = full && h > 1.5, w = h * r, raw = Math.sin(p[0] * 37.7 + p[2] * 91.3 + y) * 4375.85, sd = raw - Math.floor(raw), turn = sd < .5 ? -1 : 1;
    const at = (x, v, z) => [p[0] + X[0] * x * w + Z[0] * z * w, y + v * h, p[2] + X[2] * x * w + Z[2] * z * w];
    if (!full) {
      loft(o, ax, [[0, .15, .11], [.5, .11, .085], [.76, .14, .08], [.83, .05, .045]].map(([v, a, b]) => [v * h, a * w, b * w]), 5, c);
      loft(o, ax, [[.81, .045, .045], [.9, .06, .065], [.99, 0, 0]].map(([v, a, b]) => [v * h, a * h, b * h, 0, .012 * h]), 5, c); return;
    }
    const n = big ? 24 : 12, body = [[0, .15, .115], [.03, .155, .12], [.18, .142, .112], [.38, .128, .102], [.52, .122, .098], [.64, .135, .1], [.73, .152, .094], [.785, .125, .08], [.825, .05, .048]], sway = v => turn * .018 * Math.sin(v * 5.2);
    const fold = (t, v) => (.115 - .1 * Math.min(1, v / .8)) * Math.cos((big ? 8 : 4) * t + sd * 6 + 1.6 * Math.sin(v * 4)) + .035 * Math.cos(3 * t + v * 9);
    const ring = (rows, at2) => rows.map(R => Array.from({ length: n }, (_, j) => at2(R, j / n * 2 * PI)));
    sheet(ring(big ? body : body.filter((_, i) => i !== 1 && i !== 4), ([v, a, b], t) => { const k = 1 + fold(t, v); return at(sway(v) + Math.cos(t) * a * k, v, Math.sin(t) * b * k); }), c);
    const hem = t => .3 + .15 * Math.cos(t - (turn > 0 ? .5 : 2.6)), wide = v => 1.1 + .06 * (1 - v);
    sheet(ring(big ? [-1, 0, .2, .42, .64, .84, 1] : [-1, 0, .5, 1], (q, t) => {
      const v = hem(t) + (.81 - hem(t)) * Math.max(0, q), i = Math.max(0, body.findIndex(R => R[0] >= v) - 1), g = Math.min(1, (v - body[i][0]) / (body[i + 1][0] - body[i][0])), a = mid2(body[i][1], body[i + 1][1], g), b = mid2(body[i][2], body[i + 1][2], g), k = q < 0 ? .98 : wide(q) + .05 * Math.cos((big ? 6 : 3) * t + turn * 7 * q + sd * 9);
      return at(sway(v) + Math.cos(t) * a * k, v, Math.sin(t) * b * k);
    }), c.map(v => v * .93));
    loft([o[0] + X[0] * sway(.9) * w, y, o[2] + X[2] * sway(.9) * w], ax, [[.81, .036, .036], [.845, .046, .05], [.885, .054, .062], [.925, .056, .064], [.965, .042, .048], [.992, 0, 0]].map(([v, a, b]) => [v * h, a * h, b * h, 0, .014 * h]), big ? 10 : 6, c);
    if (sd > .25) loft([o[0] + X[0] * sway(.9) * w, y, o[2] + X[2] * sway(.9) * w], ax, [[.735, 0, 0], [.79, .024, .02], [.86, .042, .03]].map(([v, a, b]) => [v * h, a * h, b * h, 0, .058 * h]), 6, c.map(v => v * .88));
    for (const s of [-1, 1]) {
      const up = s === turn, E = at(s * .155, .6, .045), H = up ? at(s * .06, .71, .13) : at(s * .02, .585, .135);
      bar(at(s * .135, .765, .01), E, .075 * w, .085 * w, c); bar(E, H, .066 * w, .085 * w, c); if (big) solid(H, ax, [.024 * w, .02 * h, .02 * w], c);
    }
    if (h > 1) { if (sd < .62) solid(at(turn * -.01, .645, .145), ax, [.05 * w, .05 * h, .018 * w], c.map(v => v * .85)); else bar(at(turn * .1, .02, .14), at(turn * .075, .93, .13), .022 * w, .022 * w, c); }
  }
  const mid2 = (a, b, g) => a + (b - a) * g;
  function crowd(f, a, b, y, h, d, c = B2) {
    f.box(a, b, y, y + h, 0, d - .15, BD, BS); f.box(a - .015, b + .015, y - .2, y + .02, 0, d, BR, BS); f.box(a - .015, b + .015, y + h - .04, y + h + .12, 0, d + .05, BR, BS);
    dentils(f, a, b, y + h - .1, y + h - .04, .16, d - .15, d + .02, BR);
    const n = Math.max(2, Math.round((b - a) / (mobile ? .46 : .27))), w = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const g = Math.sin((a + i * 1.7) * 21.13 + d) * 917.3, q = g - Math.floor(g), low2 = q > .82 ? .72 : .9 + .1 * q, u = a + (i + .5 + .24 * (q - .5)) * w, p = f.pt(u, 0, d - .1), X = f.nr(u, 1, 0, 0), Z = f.nr(u, 0, 0, 1), H = (h - .06) * low2, o = [p[0], y + .02, p[2]], lean = (q - .5) * .12, tone = c.map(v => v * (.86 + .3 * q));
      loft(o, [X, [0, 1, 0], Z], (full ? [[0, .115, .085], [.3, .1, .08, lean * .3], [.62, .092, .07, lean * .7], [.77, .115, .06, lean], [.83, .03, .03, lean]] : [[0, .16, .1], [.77, .13, .07, lean], [.86, 0, 0, lean]]).map(([v, l, m, x = 0]) => [v * H, l, m, x, 0]), full ? 6 : 4, tone);
      loft(o, [X, [0, 1, 0], Z], (full ? [[.81, .035, .035], [.9, .055, .06], [.99, 0, 0]] : [[.82, .07, .06], [1, 0, 0]]).map(([v, l, m]) => [v * H, l, m, lean, .02]), full ? 5 : 4, tone);
      if (full) bar(f.pt(u + lean + .08, y + H * .72, d - .06), f.pt(u + (q > .5 ? .13 : -.06), y + H * (.45 + .3 * q), d - .01), .045, .045, tone);
    }
  }
  function flight(f, a, b, prof, c = B2) {
    for (const [p, q] of f.spans(a, b)) {
      const m = (p + q) / 2, along = f.along || (u => u);
      for (let j = 0; j < prof.length - 1; j++) {
        const [d0, y0] = prof[j], [d1, y1] = prof[j + 1], up = Math.abs(y1 - y0) > Math.abs(d1 - d0), n = Math.floor(j / 2), v0 = n * .38 + (up ? .012 : .1), v1 = n * .38 + (up ? .1 : .37), tone = .9 + .2 * Math.abs(Math.sin(n * 2.7 + 1)), col = c.map(v => v * tone * (up ? .86 : 1));
        poly([f.pt(p, y0, d0, m), f.pt(q, y0, d0, m), f.pt(q, y1, d1, m), f.pt(p, y1, d1, m)], up ? f.nr(m, 0, 0, 1, m) : [0, 1, 0], col, BS, [[along(p, d0, m) * .46, v0], [along(q, d0, m) * .46, v0], [along(q, d1, m) * .46, v1], [along(p, d1, m) * .46, v1]]);
      }
    }
  }
  function stoop(f, a, b, d0, y1, landing, n, tread, { cheek = .3, foot = .4, over = .3 } = {}) {
    const h = y1 / n, D = d0 + landing + (n - 1) * tread, prof = [];
    for (let i = 0; i < n; i++) prof.push([D - i * tread, i ? i * h : -.4], [D - i * tread, (i + 1) * h]);
    prof.push([d0, y1]); flight(f, a, b, prof);
    const top = d => d > D + .02 ? .62 : Math.min(y1, y1 * (D - d) / ((n - 1) * tread)) + over + (d > d0 + landing ? .12 : 0);
    for (const s of [-1, 1]) {
      const [p, q] = s < 0 ? [a - cheek, a] : [b, b + cheek], m = mid(p, q), e = d0 + landing + .05, lo = top(D);
      f.run(p, q, [[D + foot, -.4], [D + foot, .6], [D + foot, .66], [D, .66], [D, .66 + .001], [e, y1 + over], [d0, y1 + over]], PD, AS, { ends: 'ab', base: d0 });
      f.box(p - .04, q + .04, .6, .7, D - .04, D + foot + .05, BR, BS); f.box(p - .04, q + .04, y1 + over - .03, y1 + over + .07, d0, e, BR, BS);
      const R = [[d0 + .12, y1 + over], [e - .1, y1 + over], [mid(e, D), mid(y1 + over, .66)], [D + foot * .5, .7]], H = .78;
      for (const [d, y] of R) { const P = f.pt(m, 0, d); cube(P[0] - .02, P[0] + .02, y, y + H, P[2] - .02, P[2] + .02, IR); }
      for (let i = 0; i < 3; i++) for (const k of [H, H * .52]) bar(f.pt(m, R[i][1] + k, R[i][0]), f.pt(m, R[i + 1][1] + k, R[i + 1][0]), k === H ? .05 : .025, k === H ? .035 : .025, IR);
      if (full) hoop(f.pt(m, R[3][1] + H - .09, R[3][0] + .02), f.nr(m, 0, 0, 1), .09, .014, IR, 8);
    }
  }
  function planks(f, a, b, y0, y1, d, dir) {
    f.box(a, b, y0, y1, d - .06, d, OAK, 0, 'b');
    if (mobile) return;
    const w = b - a, step = .17;
    for (let t = y0 - w + step; t < y1; t += step) {
      const P = [[0, t], [w, t + w]].map(([x, y]) => [x, y]), p0 = Math.max(0, y0 - t), p1 = Math.min(w, y1 - t);
      if (p1 - p0 < .04) continue;
      const X = x => dir > 0 ? a + x : b - x, A = f.pt(X(p0), t + p0, d + .004), B = f.pt(X(p1), t + p1, d + .004);
      bar(A, B, .014, .014, IR);
    }
  }
  function strap(f, at, len, y, d) {
    const w = Math.abs(len), s = Math.sign(len), lo = Math.min(at, at + len);
    f.box(lo, lo + w, y - .055, y + .055, d, d + .035, IR);
    if (full) for (const [q, r] of [[.42, .15], [.8, .12]]) for (const v of [-1, 1]) f.hood(at + s * w * q, y + v * r, r - .035, r, d, d + .03, 7, IR, IR, 0, { from: v > 0 ? -PI * .5 : -PI * .9, to: v > 0 ? PI * .9 : PI * .5, inner: false });
  }
  function finial(e, s, y, h, c = BR) {
    lathe(e, s, [[.13 * h, y], [.06 * h, y + .16 * h], [.06 * h, y + .42 * h], [.22 * h, y + .6 * h], [.12 * h, y + .74 * h], [.16 * h, y + .85 * h], [0, y + h]], mobile ? 5 : 8, c);
    if (full) for (let i = 0; i < 4; i++) { const t = i * PI / 2, C = Math.cos(t), S = Math.sin(t); solid([e + C * .24 * h, y + .66 * h, s + S * .24 * h], [[C, 0, S], [0, 1, 0], [-S, 0, C]], [.07 * h, .1 * h, .05 * h], c); }
  }
  const lap = full ? .985 : .96;
  function fan(f, u, y, r0, r1, { d0 = 0, d = .09, n = 0, c = BR, c2 = B2, from = 0, to = PI, inner = true } = {}) {
    const R = typeof r1 === 'function' ? r1(PI / 2) : r1;
    f.hood(u, y, r0 * lap, r1, d0, d, n || Math.max(7, Math.round((to - from) * R / (mobile ? .62 : .33))), c, c2, BS, { from, to, inner });
  }
  function jambs(f, o, base, y1, c, w0 = .28, w1 = .48, sides = [-1, 1]) {
    const lo = o.lo, d = base + .05;
    for (const s of sides) {
      const at = s < 0 ? o.a : o.b, B = (w, p, q, k) => f.box(...(s < 0 ? [at - w, at] : [at, at + w]), p, q, base, d, c, BS, k);
      if (mobile) { B(mid(w0, w1), lo, y1, ''); continue; }
      const n = Math.max(2, Math.round((y1 - lo) / .42)), h = (y1 - lo) / n;
      for (let i = 0; i < n; i++) B(i & 1 ? w1 : w0, lo + i * h, lo + (i + 1) * h, '');
    }
  }
  function win(f, o, { dep = .35, base = 0, c = BR, bars = [], lines = [], hood = 0, hd = .09, sill = .22, quoin = false, stone = [], posts = [], pr = .08, sash = false, lead = IR } = {}) {
    const g = base - dep, top = u => o.hi(u);
    f.reveal(o, g, base, c, BS); f.pane(o, g, pane(), WIN);
    for (const y of bars) f.box(o.a, o.b, y - .035, y + .035, g, g + .05, lead, 0, 'e');
    if (full) for (const u of lines) f.box(u - .02, u + .02, o.lo, top(u), g, g + .03, lead, 0, 'bt');
    for (const u of stone) f.box(u - .08, u + .08, o.lo, top(u), g, base - .05, c, BS, 'bt');
    if (sash) {
      const cells = [o.a, ...stone.flatMap(u => [u - .08, u + .08]), o.b], w = .06, e = g + .08;
      for (let i = 0; i < cells.length; i += 2) {
        const [p, q] = [cells[i], cells[i + 1]];
        f.box(p, p + w, o.lo, o.top, g, e, FR, 0, 'bt'); f.box(q - w, q, o.lo, o.top, g, e, FR, 0, 'bt');
        f.box(p + w, q - w, o.lo, o.lo + w, g, e, FR, 0, 'be'); f.box(p + w, q - w, o.top - w, o.top, g, e, FR, 0, 'te');
        if (full) { const n = Math.round((o.top - o.lo) / .45); for (let j = 1; j < n; j++) { const y = o.lo + (o.top - o.lo) * j / n; f.box(p + w, q - w, y - .012, y + .012, g, g + .03, lead, 0, 'e'); } f.box(mid(p, q) - .012, mid(p, q) + .012, o.lo + w, o.top - w, g, g + .055, lead, 0, 'bt'); }
      }
    }
    for (const u of posts) post(f, u, g + dep * .5, o.lo, o.sp ?? o.top, pr);
    if (hood) fan(f, o.u, o.sp, o.w / 2, o.w / 2 + hood, { d0: base, d: base + hd });
    if (sill) f.box(o.a - .14, o.b + .14, o.lo - sill, o.lo, base, base + .13, c, BS);
    if (quoin) jambs(f, o, base, o.sp ?? o.top, c);
  }
  function blind(f, o, dep, c, k = AS) { f.reveal(o, -dep, 0, BR, BS); f.pane(o, -dep, c, k); }
  function nest(f, o, w, dep, bars = []) {
    const g = arch(o.u, w, o.lo + .25, o.sp + w / 2 - .05);
    f.reveal(o, -dep, 0, BR, BS);
    f.wall(o.a, o.b, o.lo, o.hi, [g], BR, AS, -dep, { pts: o.pts });
    win(f, g, { base: -dep, dep: .2, sill: 0, bars });
    if (full) for (const s of [-1, 1]) post(f, o.u + s * (o.w / 2 - .12), -.14, o.lo, o.sp, .08);
  }
  function louvres(f, o, d, n, c = TL, g = .36) {
    const top = o.sp ?? o.top, h = (top - o.lo) / n;
    for (let i = 0; i < n; i++) { const y = o.lo + (i + .15) * h; f.run(o.a, o.b, [[d - g, y + .5 * h], [d, y], [d, y + .07], [d - g, y + .5 * h + .07]], c, SL); }
  }
  function slab(P, t, c, k = SL, e = LD, skip = []) {
    const m = P.reduce((a, p) => a.map((v, i) => v + p[i] / P.length), [0, 0, 0]), Q = P.map(p => [p[0], p[1] - t, p[2]]);
    plane(P, c, k); plane(Q, DK, 0, [0, -1, 0]);
    P.forEach((p, i) => { const j = (i + 1) % P.length, q = P[j]; if (!skip.includes(i)) plane([p, q, Q[j], Q[i]], e, 0, [mid(p[0], q[0]) - m[0], 0, mid(p[2], q[2]) - m[2]]); });
  }
  function ridgeRoof(a, b, half, yr, ye, { t = .18, c = ST, k = SL, e = LD } = {}) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * half, (b[0] - a[0]) / l * half];
    for (const s of [-1, 1]) slab([[a[0], yr, a[1]], [b[0], yr, b[1]], [b[0] + s * n[0], ye, b[1] + s * n[1]], [a[0] + s * n[0], ye, a[1] + s * n[1]]], t, c, k, e, [0]);
  }
  function crest(a, b, y, h = .16, c = CU) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], X = [t[0], 0, t[1]], Z = [-t[1], 0, t[0]], n = Math.round(l / (mobile ? .8 : .36));
    solid([mid(a[0], b[0]), y + .02, mid(a[1], b[1])], [X, [0, 1, 0], Z], [l / 2, .1, .13], c);
    for (let i = 0; i < n; i++) {
      const q = (i + .5) / n * l, w = l / n * .36, P = (d, v, z) => [a[0] + t[0] * (q + d) + Z[0] * z, v, a[1] + t[1] * (q + d) + Z[2] * z], T = [[-w, y + .1], [w, y + .1], [w * .5, y + .1 + h], [-w * .5, y + .1 + h]], D = .025;
      for (const z of [-1, 1]) poly(T.map(([d, v]) => P(d, v, z * D)), [Z[0] * z, 0, Z[2] * z], c, 0);
      for (const [i, m] of [[1, [t[0] * h, w * .5, t[1] * h]], [2, [0, 1, 0]], [3, [-t[0] * h, w * .5, -t[1] * h]]]) { const [d, v] = T[i], [e, u] = T[(i + 1) % 4]; poly([P(d, v, -D), P(e, u, -D), P(e, u, D), P(d, v, D)], K.unit(m), c, 0); }
    }
  }
  function rake(f, h, eave, apex, w, d0, d1, c = BR, k = BS) {
    for (const s of [-1, 1]) f.shape([[s * h, eave], [0, apex], [0, apex + w], [s * h, eave + w]], d0, d1, c, k, true);
  }
  function hip(e0, e1, s0, s1, y, top, t, c = ST, e = LD, inset = null) {
    const ds = (s1 - s0) / 2, i0 = inset ? inset[0] : ds, i1 = inset ? inset[1] : ds, m = mid(s0, s1), A = [e0 + i0, top, m], B = [e1 - i1, top, m], P = [[e0, y, s0], [e1, y, s0], [e1, y, s1], [e0, y, s1]];
    if (e1 - e0 - i0 - i1 > .01) { slab([P[0], P[1], B, A], t, c, SL, e, [1, 2, 3]); slab([P[2], P[3], A, B], t, c, SL, e, [1, 2, 3]); }
    else { slab([P[0], P[1], A], t, c, SL, e, [1, 2]); slab([P[2], P[3], A], t, c, SL, e, [1, 2]); }
    slab([P[1], P[2], B], t, c, SL, e, [1, 2]); slab([P[3], P[0], A], t, c, SL, e, [1, 2]);
  }
  const top3 = (h, eave, apex) => u => eave + (apex - eave) * Math.max(0, 1 - Math.abs(u) / h);
  function dormer(f, { h, y0, eave, apex, d = .06, back, holes = [], c = GR, k = RU, cope = .26, roof = ST, bands = [] }) {
    const T = top3(h, eave, apex), cut = y => h * (1 - (y - eave) / (apex - eave));
    let y = y0;
    for (const [p, q] of [...bands, [apex, apex]]) {
      for (const [a, b, col] of [[y, p, c], [p, q, BR]]) if (b - a > .001) f.wall(-h, h, a, u => Math.min(b, T(u)), holes, col, k, d, { pts: [0, ...[a, b].filter(v => v > eave && v < apex).flatMap(v => [-cut(v), cut(v)])] });
      y = q;
    }
    for (const s of [-1, 1]) plane([f.pt(s * h, y0, d), f.pt(s * h, eave, d), f.pt(s * h, eave, -back), f.pt(s * h, y0, -back)], c, k, f.nr(0, s, 0, 0));
    f.run(-h, h, [[-.3, y0], [d, y0]], c, k);
    rake(f, h + .1, eave - .1 * (apex - eave) / h, apex, cope, d - .3, d + .12);
    const e = eave - .16 * (apex - eave) / h + .06;
    for (const s of [-1, 1]) slab([f.pt(0, apex + .06, d - .3), f.pt(0, apex + .06, -back), f.pt(s * (h + .16), e, -back), f.pt(s * (h + .16), e, d - .3)], .14, roof, SL, roof === ST ? LD : TD, [0]);
  }
  const SKIRT = full ? [[.15, 2.9], [.25, 2.96], [.25, 3.1], [.17, 3.2], [.2, 3.32], [0, 3.45]] : [[.15, 2.9], [.25, 3], [.25, 3.15], [0, 3.45]];
  function plinth(f, a, b, holes = [], { ends = '', top = 2.9, d = .15, rim = true } = {}) {
    f.wall(a, b, -.5, top, holes, PL, RU, d);
    for (const [tag, u, s] of [['a', a, -1], ['b', b, 1]]) if (ends.includes(tag)) poly([f.pt(u, -.5, 0), f.pt(u, -.5, d), f.pt(u, top, d), f.pt(u, top, 0)], f.nr(u, s, 0, 0), PL, RU);
    if (rim) f.run(a, b, full ? [[d, top], [d + .1, top + .06], [d + .1, top + .2], [d + .02, top + .3], [d + .05, top + .42], [0, top + .55]] : [[d, top], [d + .1, top + .1], [d + .1, top + .25], [0, top + .55]], DK, BS, { ends, base: 0 });
  }
  const low = (f, o, n = 1) => win(f, o, { base: .15, dep: .5, sill: 0, c: DK, stone: Array.from({ length: n - 1 }, (_, i) => o.a + (o.b - o.a) * (i + 1) / n) });
  function courses(f, a, b, list, holes, d = 0) { for (const [y0, y1, c, k = c === GR ? RU : AS] of list) f.wall(a, b, y0, y1, holes, c, k, d); }
  const LEVEL = [[3.2, 6, GR], [6, 6.8, BR]];

  function* west() {
    begin('west front');
    const W = flat([0, 0], [0, 1], [-1, 0]), mids = [-5.5, -2.7, .1, 2.8, 5.55], tall = mids.map(u => arch(u, 1.85, 11.75, 18.425));
    W.wall(-6.95, 6.95, 11.1, 18.7, tall, BR, AS);
    W.wall(-7.9, -6.95, 11.1, 18.7, [], GR, RU); W.wall(6.95, 7.9, 11.1, 18.7, [], GR, RU);
    W.tile(-7.9, 7.9, 18.7, 21, 0, BR, AS);
    tall.forEach((o, i) => {
      if (i === 0 || i === 4) blind(W, o, .9, B2, RU);
      else {
        const g = arch(o.u, .95, 12, 17.9);
        W.reveal(o, -.9, 0, BR, BS); W.wall(o.a, o.b, o.lo, o.hi, [g], BR, AS, -.9, { pts: o.pts });
        win(W, g, { base: -.9, dep: .2, sill: 0, bars: [13.2, 14.4, 15.6, 16.8] });
        for (const s of [-1, 1]) post(W, o.u + s * .62, -.74, 11.75, 17.45, .1, { cap: .5 });
      }
      const l = i ? (mids[i] - mids[i - 1]) / 2 : 1.45, r = i < 4 ? (mids[i + 1] - mids[i]) / 2 : 1.45;
      fan(W, o.u, 17.5, .925, t => Math.min(2.05, (Math.cos(t) > 0 ? l : r) / Math.max(.01, Math.abs(Math.cos(t)))), { d: .1, n: mobile ? 10 : 18 });
    });
    yield;
    W.box(-7.2, 7.2, 11.25, 11.75, 0, .42, BR, BS);
    for (const u of [-6.72, ...mids.slice(1).map((m, i) => mid(m, mids[i])), 6.77]) {
      const single = Math.abs(u) > 6.5;
      for (const v of single ? [0] : [-.22, .22]) post(W, u + v, .19, 11.75, 17.35, .17, { cap: 1, c: B2, cc: BR });
      W.box(u - (single ? .27 : .47), u + (single ? .27 : .47), 17.35, 17.55, 0, .44, BR, BS);
    }
    for (const q of [-1, 1]) for (let i = 0; i < (mobile ? 0 : 17); i++) W.box(...rng(q, 6.9, i & 1 ? 7.35 : 7.12), 11.8 + i * .4, 12.2 + i * .4, 0, .03, BR, BS);
    zigzag(W, -7.9, 7.9, 19, 20.05, .42, .21, .04);
    band(W, -7.9, 7.9, 20.12, 20.85, .06, BR);
    for (let i = 0; i < 19; i++) {
      const u = -7.42 + i * .8244;
      W.box(u - .26, u + .26, 20.22, 20.74, .06, .12, BD, 0, mobile ? 'b' : '');
      if (full) { W.disc(u, 20.48, .17, .15, DK, 0, 8); W.hood(u, 20.48, .17, .21, .12, .16, 8, B2, B2, 0, { from: 0, to: 2 * PI, inner: false }); }
    }
    const rim = path([[0, 14.2], [6.57, 14.2], [6.57, 7.9], [1.4, 7.9], [1.4, -7.9], [6.57, -7.9], [6.57, -14.2], [0, -14.2]], { closed: true });
    mould(rim, 0, rim.length, 20.85, .65, .42, DK);
    dentils(rim, 0, rim.length, 20.98, 21.16, .5, .1, .32, BR);
    yield;
    cube(0, 6.57, 21.3, 21.5, 7.9, 14.2, LD, 0, 'rlfkb'); cube(0, 6.57, 21.3, 21.5, -14.2, -7.9, LD, 0, 'rlfkb'); cube(0, 1.4, 21.3, 21.5, -7.9, 7.9, LD, 0, 'rlfkb');
    flat([1.4, 0], [0, 1], [1, 0]).tile(-7.9, 7.9, 14, 20.9, 0, GR, RU);
    const G = flat([1.4, .05], [0, 1], [-1, 0]), T = top3(3.15, 20.5, 24), cut = y => 3.15 * (1 - (y - 20.5) / 3.5);
    for (const [a, b, c] of [[20.5, 21.9, BR], [21.9, 22.3, GR], [22.3, 22.55, BR], [22.55, 22.95, GR], [22.95, 24, BR]]) G.wall(-3.15, 3.15, a, u => Math.min(b, T(u)), [], c, c === GR ? RU : AS, .06, { pts: [0, -cut(a), cut(a), -cut(b), cut(b)] });
    G.shape([[-3.15, 20.5], [3.15, 20.5], [0, 24]], -.5, .04, BR, AS, true);
    rake(G, 3.15, 20.5, 24, .34, -.6, .2);
    cross(G, 0, 24.2, 1.35, -.32, -.08);
    yield;
    for (const s of [-1, 1]) { yield* westTower(s, W); yield* belfry(3.285, s * 11.05); }
  }
  function cross(f, u, y, h, d0, d1, c = BR) {
    const a = h * .16, b = h * .3, m = y + h * .62;
    f.shape([[u - a * 1.5, y], [u + a * 1.5, y], [u + a * .7, m], [u - a * .7, m]], d0, d1, c, 0, true);
    for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]].slice(0, 3)) f.shape(x ? [[u, m - a * .6], [u + x * h * .36, m - b * .8], [u + x * h * .36, m + b * .8], [u, m + a * .6]] : [[u - a * .6, m], [u + a * .6, m], [u + b * .8, y + h], [u - b * .8, y + h]], d0 + .02, d1 - .02, c, 0, true);
    if (full) f.disc(u, m, a * .8, d1 + .02, BD, 0, 8);
  }
  function pairStorey(f, a, b, c0, c1) {
    const holes = [c0, c1].map(u => arch(u, 1.6, 14.7, 18.4)), m0 = Math.max(a, Math.min(c0, c1) - 1.2), m1 = Math.min(b, Math.max(c0, c1) + 1.2);
    f.tile(a, b, 13.4, 14.7, 0, BR, AS);
    f.wall(a, m0, 14.7, 18.6, [], GR, RU); f.wall(m0, m1, 14.7, 18.6, holes, BR, AS); f.wall(m1, b, 14.7, 18.6, [], GR, RU);
    f.tile(a, b, 18.6, 21, 0, BR, AS);
    chequer(f, a, b, 18, 20.2, { rows: mobile ? 5 : 8, cell: mobile ? .44 : .275, skip: (u, y) => [c0, c1].some(c => Math.hypot(u - c, y - 17.6) < 1.1), ends: 'ab' });
    const half = Math.abs(c1 - c0) / 2;
    f.box(m0 + .02, m1 - .02, 14.48, 14.7, 0, .32, BR, BS);
    for (const o of holes) {
      nest(f, o, .85, .35, [15.6, 16.5, 17.4]);
      const inner = o.u === Math.max(c0, c1) ? 1 : -1;
      fan(f, o.u, o.sp, .8, t => Math.min(1.75, Math.cos(t) * inner > 0 ? half / Math.max(.01, Math.abs(Math.cos(t))) : 1.55), { d: .11 });
      f.box(o.u - .22, o.u + .22, 19.25, 19.62, 0, .2, BD, 0);
    }
    const c = mid(c0, c1);
    for (const u of [c - .15, c + .15, m0 + .14, m1 - .14]) post(f, u, .14, 14.7, 17.5, .11, { cap: .5 });
    band(f, a, b, 20.2, 20.85, .05, BD);
  }
  function* westTower(s, W) {
    const [a, b] = rng(s, 7.9, 14.2), O = flat([0, 14.2 * s], [1, 0], [0, s]), E = flat([6.57, 0], [0, 1], [1, 0]), I = flat([0, 7.9 * s], [1, 0], [0, -s]);
    W.tile(a, b, 11.1, 13.4, 0, GR, RU); pairStorey(W, a, b, s * 9.9, s * 12.4);
    yield;
    const slit = rect(4.5, .75, 9.6, 12.3), pair = rect(4.78, 2.25, 3.7, 5.75), base = [rect(3.5, .9, .3, 1.2), rect(5.4, .9, .3, 1.2)];
    plinth(O, 0, 6.72, base, { ends: 'ab' }); base.forEach(o => low(O, o));
    courses(O, 0, 6.57, [[2.9, 6, GR], [6, 6.9, BR], [6.9, 13.4, GR]], [slit, pair]);
    pairStorey(O, 0, 6.57, 2.03, 4.53);
    chequer(O, 0, 6.57, 6, 6.9);
    win(O, slit, { quoin: true }); win(O, pair, { quoin: true, posts: [4.78], pr: .11, bars: [4.7] });
    fan(O, 4.78, 7.05, .95, 1.8, { d: .11 }); O.hood(4.78, 7.05, 0, .95, 0, .05, mobile ? 6 : 10, B2, B2, BS, { inner: false }); O.box(2.9, 6.5, 6.9, 7.05, 0, .16, BR, BS);
    yield;
    E.tile(a, b, 7, 13.4, 0, GR, RU); pairStorey(E, a, b, s * 9.9, s * 12.4);
    I.tile(0, 6.57, 11, 18, 0, GR, RU); I.tile(0, 6.57, 18, 21, 0, BR, AS); chequer(I, 1.4, 6.57, 18, 20.2, { rows: mobile ? 5 : 8, cell: mobile ? .44 : .275 }); band(I, 1.4, 6.57, 20.2, 20.85, .05, BD);
    E.tile(...rng(s, 11.9, 14.2), -.5, 7.05, 0, GR, RU);
    const ring = path([[0, 7.9 * s], [0, 14.2 * s], [6.57, 14.2 * s], [6.57, 7.9 * s]], { flip: s < 0 }); mould(ring, 0, ring.length, 13.4, .5, .2, BR, 'ab');
    for (const e of [.05, 6.5]) for (const z of [8, 14.1]) gargoyle(e, z * s, 21.1, e > 3 ? 1 : -1, z > 9 ? s : -s, .95);
    yield;
  }
  function gargoyle(e, s, y, de, ds, l, c = DK) {
    const q = Math.SQRT1_2, D = [de * q, 0, ds * q], X = [-ds * q, 0, de * q], U = [0, 1, 0], at = (t, v = 0, x = 0) => [e + D[0] * t * l + X[0] * x, y + v, s + D[2] * t * l + X[2] * x];
    const F = [X, D.map(v => -v), U], ring = (t, a, b, lift = 0) => [-t * l, a, b, 0, lift];
    loft([e, y, s], F, [ring(1.02, .075, .085, .19), ring(.8, .085, .1, .15), ring(.5, .11, .14, .08), ring(0, .14, .17, .05)], full ? 8 : 4, c);
    solid(at(1.08, .23), [X, U, D], [.1, .085, .13], c); solid(at(1.22, .24), [X, U, D], [.062, .035, .09], c);
    if (full) { solid(at(1.18, .14), [X, U, D], [.055, .022, .09], c); for (const x of [-.08, .08]) solid(at(1, .34, x), [X, U, D], [.025, .055, .035], c); }
  }
  function* belfry(e, s) {
    const R = 3, A = R * Math.cos(PI / 8), O = path(Array.from({ length: 8 }, (_, i) => { const t = PI / 8 - i * PI / 4; return [e + Math.cos(t) * R, s + Math.sin(t) * R]; }), { closed: true });
    O.tile(0, O.length, 21.45, 25.4, 0, GR, RU); mould(O, 0, O.length, 25.05, .4, .16, BR, '', 1);
    for (const y of [22.3, 23.6]) band(O, 0, O.length, y, y + .22, .04, BR);
    for (let i = 0; i < 4; i++) {
      const t = i * PI / 2, n = [Math.round(Math.cos(t)), Math.round(Math.sin(t))], f = flat([e + n[0] * A, s + n[1] * A], [n[1], -n[0]], n);
      const holes = [arch(-.42, .6, 22.4, 24.75), arch(.42, .6, 22.4, 24.75)];
      dormer(f, { h: 1.1, y0: 21.5, eave: 25.1, apex: 26.75, d: .3, back: 1.9, holes, cope: .2, roof: SP, bands: [[22.15, 22.4], [24.9, 25.2]] });
      for (const o of holes) {
        f.reveal(o, .03, .3, BR, BS); f.pane(o, .03, VOID); louvres(f, o, .25, mobile ? 4 : 7, DK, .2);
        fan(f, o.u, o.sp, .3, .42, { d0: .3, d: .36, n: mobile ? 5 : 9, c2: BR });
      }
      f.box(-1.06, 1.06, 22.24, 22.4, .3, .5, BR, BS); post(f, 0, .3, 22.4, 24.45, .1, { cap: .3 });
      for (const q of [-.95, .95]) post(f, q, .34, 22.4, 24.45, .09, { cap: .3 });
      f.hood(0, 25.72, .24, .4, .3, .38, mobile ? 8 : 14, BR, B2, 0, { from: 0, to: 2 * PI }); f.disc(0, 25.72, .25, .33, BD, 0, 10);
      const p = f.pt(0, 0, .2); finial(p[0], p[2], 26.85, .62);
      for (const q of [-1.16, 1.16]) { const k = f.pt(q, 0, .22); cube(k[0] - .15, k[0] + .15, 24.75, 25.3, k[2] - .15, k[2] + .15, BR); }
      yield;
      const c = [e + (i % 2 ? -1 : 1) * 2.42, s + (i < 2 ? 1 : -1) * 2.32], dir = [Math.sign(c[0] - e), Math.sign(c[1] - s)];
      const t0 = Math.atan2(dir[1], dir[0]), on = (t, q) => [c[0] + Math.cos(t) * q, c[1] + Math.sin(t) * q];
      cube(c[0] - .8, c[0] + .8, 21.45, 22.38, c[1] - .8, c[1] + .8, BD, AS, 'b'); cube(c[0] - .86, c[0] + .86, 22.3, 22.46, c[1] - .86, c[1] + .86, BR, BS);
      for (let j = 0; j < (mobile ? 4 : 6); j++) { const P = on(t0 + (j + .5) / (mobile ? 4 : 6) * 2 * PI, .47); column(P[0], P[1], 22.46, 24.35, .115, { cap: .32, c: BD, cc: BR, leaf: full }); }
      lathe(c[0], c[1], [[.3, 24.35], [.62, 24.35], [.62, 25.02], [.74, 25.1], [.74, 25.22], [.68, 25.24]], mobile ? 8 : 14, [DK, BD, BR, BR, BR], [0, BS, 0, 0, 0]);
      if (full) for (let j = 0; j < 6; j++) { const t = t0 + (j + 1) / 6 * 2 * PI, P = on(t, .6), g = flat(P, [-Math.sin(t), Math.cos(t)], [Math.cos(t), Math.sin(t)]); g.hood(0, 24.42, .16, .24, -.05, .06, 6, BR, B2, 0); }
      for (const [j, t] of [-1.05, 0, 1.05].entries()) {
        const P = on(t0 + t, .72), D = [Math.cos(t0 + t), 0, Math.sin(t0 + t)], X = [-D[2], 0, D[0]];
        column(P[0], P[1], 22.46, 25.05, .125, { cap: .34, c: BD, cc: BR, leaf: full }); solid([P[0], 25.2, P[1]], [X, [0, 1, 0], D], [.17, .15, .17], BD); solid([P[0], 25.62, P[1]], [X, [0, 1, 0], D], [.1, .28, .1], BD); solid([P[0], 25.98, P[1]], [X, [0, 1, 0], D], [.2, .09, .075], BD); if (full) solid([P[0], 26.14, P[1]], [X, [0, 1, 0], D], [.085, .08, .07], BD);
      }
      lathe(c[0], c[1], [[.7, 25.22], ...Array.from({ length: mobile ? 2 : 7 }, (_, q) => { const m = mobile ? 2 : 7, r = i => .68 - .6 * i / m; return [[r(q) + .03, 25.24 + q * 1.86 / m], [r(q + 1), 25.24 + (q + 1) * 1.86 / m]]; }).flat(), [.09, 27.12], [.075, 27.2], [.05, 27.42], [.11, 27.48], [.13, 27.58], [.1, 27.68], [0, 27.72]], mobile ? 8 : 12, SP, SL);
      gargoyle(c[0] + dir[0] * .45, c[1] + dir[1] * .45, 25.12, dir[0], dir[1], .85);
    }
    stepped(e, s, 3.12, .16, 25.35, 33.4, mobile ? 11 : 22, 8, PI / 8);
    finial(e, s, 33.3, 1.15, DK);
    yield;
  }
  function stepped(e, s, r0, r1, y0, y1, n, seg, turn = 0, c = SP) {
    const P = [[0, y0], [r0 + .08, y0]];
    for (let i = 0; i < n; i++) { const b = r0 + (r1 - r0) * (i + 1) / n, y = y0 + (y1 - y0) * (i + 1) / n; P.push([b + .12, y - .05], [b, y]); }
    P.push([0, y1]);
    lathe(e, s, P, seg, c, 0, { a0: turn, a1: turn + 2 * PI, flat: seg === 8 });
  }

  function* porch() {
    begin('porch');
    const F = flat([-5.2, 0], [0, 1], [-1, 0]), steps = path([[0, 14.6], [-5.2, 14.6], [-5.2, -14.6], [0, -14.6]], { flip: true }), prof = [];
    for (let i = 0; i < 6; i++) { const d = 2.3 - i * .46; prof.push([d, i ? i * .15 : -.4], [d, i * .15 + .15]); }
    prof.push([-.6, .9]); flight(steps, 0, steps.length, prof);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const d = 14.6 + 2.3 - i * .46, y = i ? i * .15 : -.4; poly([[0, y, 14.6 * s], [0, y, d * s], [0, i * .15 + .15, d * s], [0, i * .15 + .15, 14.6 * s]], [1, 0, 0], B2, BS); }
    plane([[-4.6, .9, -14], [0, .9, -14], [0, .9, 14], [-4.6, .9, 14]], B2, BS);
    const big = arch(0, 5.6, .9, 9.7, SEG2(18)), sides = [-10.9, 10.9].map(u => arch(u, 3.3, .9, 8.65, SEG2(14))), holes = [big, ...sides];
    const mouth = (o, w) => ({ ...arch(o.u, w, .9, o.sp + w / 2, SEG2(18)) }), inner = [mouth(big, 4.75), ...sides.map(o => mouth(o, 2.7))];
    const bays = [-6.55, -3.7, 3.7, 6.55].map(u => rect(u, Math.abs(u) > 5 ? 1.24 : 1.1, 2.1, 5.75));
    const T = u => { const a = Math.abs(u); return a < 4.3 ? 9.35 + (11.75 - 9.35) * (1 - a / 4.3) : a > 8.95 && a < 13.2 ? 9.3 + 1.5 * (1 - Math.abs(a - 11.075) / 2.125) : 9.35; };
    const pts = [0, 4.3, -4.3, 8.95, -8.95, 13.2, -13.2, 11.075, -11.075];
    for (const [a, b, c] of [[.9, 6.8, BR], [6.8, 7.5, GR], [7.5, 7.7, BR], [7.7, 8.4, GR], [8.4, 8.6, BR], [8.6, 12, GR]]) F.wall(-14.6, 14.6, a, u => Math.min(b, T(u)), [...holes, ...bays], c, c === GR ? RU : AS, 0, { pts });
    for (const o of bays) F.reveal(o, -1, 0, BR, BS);
    F.wall(-13.6, 13.6, .9, 9.3, [...inner, ...bays], BR, AS, -1, { sg: -1 });
    yield;
    holes.forEach((o, i) => {
      const w = inner[i], g = -.32, r = w.w / 2, R = o.w / 2;
      F.reveal(o, g, 0, BR, BS, { sill: false }); F.reveal(w, -1, g, BR, BS, { sill: false });
      F.wall(o.a, o.b, .9, o.hi, [w], BR, AS, g, { pts: o.pts });
      const outer = i ? 2.25 : 3.65, m = mid(R, outer), n = mobile ? (i ? 8 : 12) : (i ? 18 : 28);
      F.hood(o.u, o.sp, r * lap, mid(r, R) + .04, g, g + .1, n, B2, B2, BS); F.hood(o.u, o.sp, R * lap, m, 0, .1, n, BR, B2, BS); F.hood(o.u, o.sp, m, outer, 0, .2, n, B2, BR, BS);
      if (full) for (let j = 0; j < n * 1.5; j++) { const t = (j + .5) / (n * 1.5) * PI, q = mid(m, outer), u = o.u - Math.cos(t) * q, y = o.sp + Math.sin(t) * q; F.box(u - .055, u + .055, y - .055, y + .055, .2, .27, BD, 0); }
      for (const s of [-1, 1]) { post(F, o.u + s * mid(r, R), g + .24, .9, 5.75, .2, { cap: .62, c: B2, cc: BR }); }
    });
    yield;
    for (const s of [-1, 1]) {
      const at = (a, b) => rng(s, a, b);
      for (const u of [13.8, 8, 5.1]) {
        const x = s * u;
        F.box(x - .8, x + .8, .85, 2.1, 0, .62, PD, AS); F.box(x - .86, x + .86, .85, 1.1, 0, .7, PD, BS); mould(F, x - .82, x + .82, 1.95, .21, .74, BR, 'ab');
        F.disc(x, 1.54, .34, .66, BD, 0, mobile ? 8 : 16); F.hood(x, 1.54, .3, .4, .62, .7, mobile ? 8 : 16, B2, B2, 0, { from: 0, to: 2 * PI }); if (full) { F.hood(x, 1.54, .1, .17, .62, .7, 8, B2, B2, 0, { from: 0, to: 2 * PI }); for (let i = 0; i < 6; i++) { const t = i / 6 * 2 * PI; F.disc(x + Math.cos(t) * .235, 1.54 + Math.sin(t) * .235, .045, .69, B2, 0, 6); } }
        F.box(x - .62, x + .62, 2.16, 5.75, 0, .2, BR, BS);
        for (const [v, d, r] of mobile ? [[-.42, .3, .25], [.42, .3, .25]] : [[-.56, .2, .15], [-.27, .34, .15], [0, .4, .16], [.27, .34, .15], [.56, .2, .15]]) post(F, x + v, d, 2.16, 5.75, r, { cap: .72, c: B2, cc: BR, drum: true });
        F.box(x - .8, x + .8, 5.75, 5.95, 0, .62, BR, BS); F.box(x - .74, x + .74, 5.95, 6.2, 0, .54, B2, BS); if (full) studs(F, x - .72, x + .72, 5.97, 6.17, .16, .54, .6, B2);
        F.box(x - .66, x + .66, 6.2, 8.96, 0, .1, BR, BS); for (const v of [-.6, .6]) F.box(x + v - .08, x + v + .08, 6.2, 8.42, .1, .3, BR, BS);
        figure(F, x, .34, 6.2, 2.42, B2, .94);
        F.hood(x, 8.42, .5, .68, 0, .42, mobile ? 6 : 12, BR, B2, BS);
      }
      const [a, b] = at(5.83, 7.27), m = s * 6.55;
      F.box(...at(5.9, 7.2), .85, 1.95, 0, .42, PD, AS); mould(F, ...at(5.86, 7.24), 1.93, .17, .52, BR, '');
      post(F, m, -.3, 2.1, 5.75, .2, { cap: .62, c: B2, cc: BR });
      const [p, q] = at(2.95, 4.3);
      F.box(p, q, .85, 2.1, 0, .42, PD, AS); mould(F, p, q, 1.95, .17, .5, BR, 'ab'); post(F, s * 3.7, -.3, 2.1, 5.75, .2, { cap: .62, c: B2, cc: BR });
      for (const [l, r] of [[2.8, 4.36], [5.84, 7.26], [8.74, 9.25], [12.55, 13.06]]) crowd(F, ...at(l, r), 5.95, .85, .5);
      const three = [-.46, 0, .46].map(v => arch(m + v, .38, 6.95, 8.35, mobile ? 4 : 6));
      for (const o of three) { F.hood(o.u, o.sp, .19, .23, 0, .2, mobile ? 4 : 7, B2, B2, 0); figure(F, o.u, .12, 6.95, 1.26, B2, .8); }
      for (const v of [-.69, -.23, .23, .69]) post(F, m + v, .1, 6.92, 8.16, .06, { cap: .2, leaf: false });
      angel(F, s * 6.62, 9.38, 1.06);
      mould(F, ...at(4.3, 8.95), 9, .4, .5, DK, 'ab', .3); dentils(F, ...at(4.36, 8.9), 8.86, 9.02, .42, 0, .3, BR);
      const turn = path([[-5.2, s * 13.2], [-5.2, s * 14.6], [0, s * 14.6]], { flip: s < 0 }); mould(turn, 0, turn.length, 9, .4, .5, DK, 'ab', .3);
      yield;
    }
    for (const [u, h, eave, apex] of [[0, 4.3, 9.35, 11.75], [-11.075, 2.125, 9.3, 10.8], [11.075, 2.125, 9.3, 10.8]]) {
      const g = flat([-5.2, u], [0, 1], [-1, 0]);
      rake(g, h + .1, eave - .06, apex, .34, -.4, .46, DK);
      const n = mobile ? (u ? 4 : 6) : (u ? 6 : 10);
      for (let i = 0; i < n; i++) { const v = (i + .5) / n * 2 - 1, x = v * h * .92, y = eave + (apex - eave) * (1 - Math.abs(x) / h); g.box(x - .1, x + .1, y - .28, y, 0, .3, BR, 0, 't'); }
      const back = 5.22, e = eave + .06;
      for (const q of [-1, 1]) slab([g.pt(0, apex + .1, -.4), g.pt(0, apex + .1, -back), g.pt(q * h, e, -back), g.pt(q * h, e, -.4)], .1, CP, RIB, CP, [0]);
      if (full) for (const q of [-1, 1]) for (let i = 0; i < 7; i++) { const d = -.9 - i * .62; bar(g.pt(q * .04, apex + .11, d), g.pt(q * h, e + .02, d), .04, .05, CP); }
    }
    cross(flat([-5.2, 0], [0, 1], [-1, 0]), 0, 12.02, 1.05, -.1, .16);
    for (const s of [-1, 1]) slab([[-5.18, 9.41, 3.2 * s], [-5.18, 9.41, 14.58 * s], [.02, 9.86, 12.1 * s], [.02, 9.86, 3.2 * s]], .08, CP, RIB, CP, [0, 1, 2, 3]);
    slab([[-4.15, 9.5, -3.2], [-4.15, 9.5, 3.2], [.02, 9.86, 3.2], [.02, 9.86, -3.2]], .08, CP, RIB, CP, [0, 1, 2, 3]);
    for (const s of [-1, 1]) slab([[-5.18, 9.41, 14.58 * s], [.02, 9.41, 14.58 * s], [.02, 9.86, 12.1 * s]], .08, CP, RIB, CP, [0, 1, 2]);
    for (const s of [-1, 1]) {
      const f = flat([-4.55, 0], [0, 1], [-1, 0]), [a, b] = rng(s, 2.6, 6.15);
      f.box(a, b, 9.35, 10.02, -.35, 0, BR, BS, 'K'); dentils(f, a, b, 9.8, 9.98, .52, 0, .24, BR); mould(f, a, b, 9.98, .26, .36, DK, 'ab', .35);
      slab([[-4.86, 10.24, a], [-4.86, 10.24, b], [.02, 10.66, b], [.02, 10.66, a]], .12, ST, SL, LD, [2]);
      const q = s * 6.15; flat([0, q], [1, 0], [0, s]).wall(-4.55, .02, 9.35, u => 10.14 + (u + 4.86) * .086, [], BR, BS);
    }
    plane([[-4.2, 9.25, -13.6], [0, 9.25, -13.6], [0, 9.25, 13.6], [-4.2, 9.25, 13.6]], BD, 0, [0, -1, 0]);
    yield;
    for (const s of [-1, 1]) {
      const N = flat([0, 14.6 * s], [1, 0], [0, s]), o = rect(-2.6, 2.4, .9, 5.75);
      N.wall(-5.2, 0, .9, 5.75, [o], BR, AS); N.wall(-5.2, 0, 5.75, 9.4, [], BR, AS);
      N.wall(-4.2, 0, .9, 9.3, [o], BR, AS, -1, { sg: -1 }); N.reveal(o, -1, 0, BR, BS, { sill: false }); plane([[0, .5, 14.18 * s], [0, 9.4, 14.18 * s], [0, 9.4, 14.6 * s], [0, .5, 14.6 * s]], BR, AS, [1, 0, 0]);
      for (const x of [-4.45, -.72]) {
        N.box(x - .72, x + .72, .85, 2.1, 0, .5, PD, AS); mould(N, x - .73, x + .73, 1.95, .21, .62, BR, 'ab'); N.box(x - .77, x + .77, .85, 1.1, 0, .58, PD, BS);
        N.box(x - .56, x + .56, 2.16, 5.75, 0, .16, BR, BS);
        for (const [v, d, r] of mobile ? [[-.4, .28, .24], [.4, .28, .24]] : [[-.52, .17, .145], [-.26, .29, .145], [0, .34, .155], [.26, .29, .145], [.52, .17, .145]]) post(N, x + v, d, 2.16, 5.75, r, { cap: .72, c: B2, cc: BR, drum: true });
        N.disc(x, 1.54, .34, .54, BD, 0, mobile ? 8 : 16); N.hood(x, 1.54, .3, .4, .5, .57, mobile ? 8 : 16, B2, B2, 0, { from: 0, to: 2 * PI });
        N.box(x - .72, x + .72, 5.75, 5.95, 0, .56, BR, BS); N.box(x - .68, x + .68, 5.95, 6.2, 0, .5, B2, BS); if (full) studs(N, x - .66, x + .66, 5.97, 6.17, .16, .5, .56, B2);
        N.box(x - .62, x + .62, 6.2, 8.96, 0, .1, BR, BS); for (const v of [-.56, .56]) N.box(x + v - .07, x + v + .07, 6.2, 8.42, .1, .28, BR, BS);
        figure(N, x, .32, 6.2, 2.42, B2, .92); N.hood(x, 8.42, .47, .64, 0, .4, mobile ? 6 : 12, BR, B2, BS);
      }
      for (const x of [-3.45, -1.75]) post(N, x, -.5, .9, 5.75, .25, { cap: .65, c: B2, cc: BR });
      crowd(N, -3.78, -1.4, 5.95, .85, .44);
      for (let i = 0; i < 5; i++) { const x = -3.5 + i * .455; fan(N, x, 8.25, .17, .24, { d: .22, n: mobile ? 4 : 7 }); figure(N, x, .13, 6.95, 1.24, B2, .8); post(N, x - .2275, .12, 6.9, 8.2, .05, { cap: .16, leaf: false }); }
      post(N, -1.4525, .12, 6.9, 8.2, .05, { cap: .16, leaf: false });
      dentils(N, -5.1, -.05, 8.86, 9.02, .42, 0, .3, BR);
      for (const x of [-3.7, -1.5]) { bar([x, 1.8, 14.7 * s], [x, .95, 16.9 * s], .05, .05, IR); for (const [z, y] of [[14.75, .9], [15.8, .55], [16.8, .15]]) cube(x - .025, x + .025, y - .1, y + .92, z * s - .025, z * s + .025, IR); }
      yield;
    }
    for (const x of [-1.9, 1.9]) { bar([-5.35, 1.8, x], [-7.5, .95, x], .05, .05, IR); for (const [e, y] of [[-5.4, .9], [-6.4, .5], [-7.4, .15]]) cube(e - .025, e + .025, y - .1, y + .92, x - .025, x + .025, IR); }
    const W = flat([0, 0], [0, 1], [-1, 0]), doors = [arch(0, 3.9, .9, 8.1), arch(-10.9, 2.3, .9, 6.7), arch(10.9, 2.3, .9, 6.7)];
    W.wall(-14.2, 14.2, .4, 5.6, doors, BR, AS); W.wall(-14.2, 14.2, 5.6, 9.3, doors, BR, AS); W.wall(-14.2, 14.2, 9.3, 11.15, [], GR, RU);
    for (const o of doors) {
      const big = o.u === 0, lin2 = big ? 5.4 : 4.8;
      W.reveal(o, -.7, 0, BR, BS); W.pane(o, -.7, BD, AS);
      W.box(o.a, o.b, lin2, lin2 + .4, -.7, -.45, BR, BS, 'e');
      fan(W, o.u, o.sp, o.w / 2, o.w / 2 + .5, { d: .1 });
      for (const s of [-1, 1]) for (const [i, d] of [[0, -.18], [1, -.44]]) post(W, o.u + s * (o.w / 2 - .14 - i * .12), d, .9, o.sp, .11, { cap: .42 });
      for (const s of [-1, 1]) {
        const h = (o.w / 2 - .42), [p, q] = s > 0 ? [o.u + .06, o.u + h] : [o.u - h, o.u - .06];
        W.box(p, q, .92, lin2 - .05, -.7, -.6, DR, 0);
        if (full) for (let i = 1; i < 6; i++) { const u = p + (q - p) * i / 6; W.box(u - .012, u + .012, .95, lin2 - .08, -.6, -.58, IR, 0, 'bt'); }
        for (const t of [.16, .5, .84]) { const y = .92 + (lin2 - 1) * t; W.box(p + .04, q - .1, y - .05, y + .05, -.6, -.55, IR); if (full) for (const v of [.3, .62]) W.hood(p + (q - p) * v, y, .13, .17, -.6, -.56, 8, IR, IR, 0, { from: 0, to: 2 * PI }); }
      }
      if (big) post(W, 0, -.52, .9, 5.4, .12, { cap: .4 });
    }
    yield;
  }
  function angel(f, u, y, w) {
    f.box(u - w / 2, u + w / 2, y, y + 1.06, -.4, .16, BR, BS, 'K');
    for (const [a, b, c, d] of [[-.5, -.42, 0, 1], [.42, .5, 0, 1], [-.42, .42, 0, .08], [-.42, .42, .92, 1]]) f.box(u + a * w, u + b * w, y + c * 1.06, y + d * 1.06, .16, .26, B2, BS);
    figure(f, u, .2, y + .1, .82, B2, .9);
    for (const s of [-1, 1]) f.shape([[u + s * .06, y + .6], [u + s * .3, y + .92], [u + s * .4, y + .7], [u + s * .32, y + .3], [u + s * .16, y + .38]], .16, .23, B2, 0);
  }
  function SEG2(n) { return mobile ? Math.round(n * .55) : n; }

  function* nave() {
    begin('nave and transepts');
    ridgeRoof([1.75, 0], [18.6, 0], 8.32, 23.8, 15.05, {}); crest([2, 0], [18.3, 0], 23.85);
    for (const s of [-1, 1]) {
      const N = flat([0, 7.9 * s], [1, 0], [0, s]), hi = [arch(16.1, 1.7, 8.8, 13.3), arch(12, 1.7, 8.8, 13.3)];
      courses(N, 6.57, 18.4, [[7, 11.6, GR], [11.6, 11.9, BR], [11.9, 15.05, GR]], hi);
      for (const o of hi) win(N, o, { hood: .75, quoin: true, bars: [9.9, 11.1, 12.3], dep: .4 });
      mould(N, 6.57, 18.4, 14.45, .6, .34, DK); dentils(N, 6.6, 18.3, 14.36, 14.52, .45, 0, .2);
      const A = flat([0, 12 * s], [1, 0], [0, s]), o = rect(12.5, 1.55, 3.75, 5.65), b = [rect(9.2, .9, .3, 1.2), rect(12.5, .9, .3, 1.2), rect(15.8, .9, .3, 1.2)];
      plinth(A, 6.57, 18.35, b); b.forEach(q => low(A, q)); courses(A, 6.57, 18.35, [...LEVEL, [6.8, 7.45, GR]], [o]);
      win(A, o, { quoin: true, posts: [12.5], pr: .1, bars: [4.7] }); chequer(A, 6.57, 18.35, 6, 6.8); mould(A, 6.57, 18.35, 7, .45, .3, DK);
      slab([[7.35, 8.55, 7.88 * s], [18.36, 8.55, 7.88 * s], [18.36, 7.42, 12.42 * s], [7.35, 7.42, 12.42 * s]], .16, ST, SL, LD, [0]);
      cube(6.56, 7.4, 6.9, 8.1, Math.min(7.9 * s, 12.45 * s), Math.max(7.9 * s, 12.45 * s), DK, BS, 'b'); cube(6.56, 7.45, 6.95, 7.85, Math.min(12.3 * s, 12.7 * s), Math.max(12.3 * s, 12.7 * s), DK, BS);
      yield;
    }
    for (const s of [-1, 1]) yield* transept(s, s < 0 ? -18.45 : 18.35);
  }
  function* transept(s, S0) {
    const H = 8.21, C = 26.55, f = flat([C, S0], [1, 0], [0, s]), T = top3(H, 15.75, 24), cut = y => H * (1 - (y - 15.75) / 8.25);
    const tall = [arch(.05, 1.8, 11, 16.8), arch(-3.15, 1.8, 11, 15.4), arch(3.25, 1.8, 11, 15.4)], pairs = [-2.95, .1, 3.2].map(u => rect(u, 1.55, 3.9, 5.75)), base = [-3, .1, 3.2].map(u => rect(u, 1.1, .3, 1.25)), holes = [...tall, ...pairs];
    plinth(f, -H - .15, H + .15, base, { ends: 'ab', rim: false }); base.forEach(o => low(f, o, 2));
    const skirt = path([[18.34, 12 * s], [18.34, S0], [34.76, S0], [34.76, S0 - .3 * s]], { flip: s < 0 }); skirt.run(0, skirt.length, SKIRT, DK, BS, { ends: 'b', base: 0 });
    f.wall(-H, H, 2.9, 6.8, holes, GR, RU);
    for (const [a, b] of [[-H, -4.62], [4.72, H]]) courses(f, a, b, [[6.8, 8.4, GR], [8.4, 8.7, BR], [8.7, 12.1, GR], [12.1, 12.4, BR], [12.4, 13.2, GR], [13.2, 13.5, BR], [13.5, 14.2, GR]], []);
    f.wall(-4.62, 4.72, 6.8, 14.2, holes, BR, AS);
    yield;
    for (const [a, b, c] of [[14.2, 14.5, BR], [14.5, 15.6, GR], [15.6, 15.9, BR], [15.9, 17.3, GR], [17.3, 17.55, BR], [17.55, 18.8, GR], [18.8, 19.1, BR], [19.1, 19.9, GR], [19.9, 20.15, BR], [20.15, 21, GR], [21, 21.25, BR], [21.25, 22.4, GR], [22.4, 22.65, BR], [22.65, 24, GR]]) f.wall(-H, H, a, u => Math.min(b, T(u)), holes, c, c === GR ? RU : AS, 0, { pts: [0, ...[a, b].filter(y => y > 15.75 && y < 24).flatMap(y => [-cut(y), cut(y)])] });
    f.wall(-H, H, 14.6, T, [], GR, RU, -.6, { sg: -1, pts: [0] });
    tall.forEach((o, i) => {
      win(f, o, { dep: .45, bars: [12.2, 13.4, 14.6, ...(i ? [] : [15.7])], lines: [o.u - .45, o.u, o.u + .45], sill: .4 });
      fan(f, o.u, o.sp, .9, i ? t => Math.min(1.95, Math.cos(t) * (i === 1 ? -1 : 1) > .72 ? 1.5 / Math.abs(Math.cos(t)) : 1.95) : 2.1, { d: i ? .09 : .13 });
      f.box(o.a + .02, o.b - .02, 7.8, 10.45, 0, .1, B2, RU); f.box(o.a - .05, o.b + .05, 7.2, 7.8, 0, .2, BR, BS); dentils(f, o.a, o.b, 10.45, 10.6, .3, 0, .12);
      for (const q of [-1, 1]) post(f, o.u + q * 1.13, .16, 7.55, 14.2, .14, { cap: .7, c: B2, cc: BR });
    });
    for (const u of [-1.55, 1.65]) f.box(u - .16, u + .16, 6.95, 14.25, 0, .1, BR, BS);
    f.box(-4.6, 4.7, 6.82, 7.55, 0, .13, BR, BS);
    chequer(f, -H, H, 6, 6.8, { ends: 'ab' });
    for (const o of pairs) win(f, o, { quoin: true, posts: [o.u], pr: .1, bars: [4.8] });
    fan(f, .05, 20.4, 1.2, 1.85, { from: 0, to: 2 * PI, d: .1, n: mobile ? 16 : 36 }); f.disc(.05, 20.4, 1.21, .04, B2, RU);
    yield;
    rake(f, H + .08, 15.67, 24, .42, -.7, .16, BD);
    for (const q of [-1, 1]) {
      f.box(q > 0 ? H - .62 : -H - .16, q > 0 ? H + .16 : -H + .62, 14.3, 16.2, -.72, .24, BR, BS, 'K'); f.box(q > 0 ? H - .7 : -H - .24, q > 0 ? H + .24 : -H + .7, 14.05, 14.35, -.74, .32, BD, BS, 'K');
      const p = f.pt(q * (H - .23), 0, -.24); finial(p[0], p[2], 16.15, .85);
    }
    const p = f.pt(0, 0, -.25); cube(p[0] - .34, p[0] + .34, 24.1, 24.45, p[2] - .25, p[2] + .25, BR);
    hoop([p[0], 24.95, p[2]], [1, 0, 0], .5, .1, BR); cube(p[0] - .45, p[0] + .45, 24.88, 25.02, p[2] - .07, p[2] + .07, BR); cube(p[0] - .07, p[0] + .07, 24.4, 25.5, p[2] - .06, p[2] + .06, BR);
    const i0 = Math.min(S0, 7.9 * s), i1 = Math.max(S0, 7.9 * s);
    for (const w of [-1, 1]) {
      const g = flat([w < 0 ? 18.34 : 34.76, 0], [0, 1], [w, 0]);
      if (w < 0) {
        const hi = [arch(s * 11, 1.65, 8.8, 13.3), arch(s * 15.5, 1.65, 8.8, 13.3)], o = rect(s * 15.5, 1.35, 3.75, 5.7), [a, b] = rng(s, 12, Math.abs(S0));
        g.wall(i0, i1, 6.8, 11.6, hi, GR, RU); g.wall(i0, i1, 11.6, 11.9, hi, BR, AS); g.wall(i0, i1, 11.9, 15.05, hi, GR, RU);
        for (const q of hi) win(g, q, { hood: .72, quoin: true, bars: [9.9, 11.1, 12.3], dep: .4 });
        plinth(g, a, b, [], { rim: false }); courses(g, a, b, LEVEL, [o]); win(g, o, { quoin: true, posts: [o.u], pr: .1, bars: [4.7] }); chequer(g, a, b, 6, 6.8);
      } else { g.tile(i0, i1, -.5, 12.1, 0, GR, RU); g.tile(i0, i1, 12.1, 12.4, 0, BR, AS); g.tile(i0, i1, 12.4, 15.05, 0, GR, RU); }
      const [a, b] = rng(s, w < 0 ? 7.9 : 9.4, Math.abs(S0) - .72); mould(g, a, b, 14.45, .6, .34, DK); dentils(g, a, b, 14.36, 14.52, .45, 0, .2);
    }
    ridgeRoof([C, 8 * s], [C, S0 - s * .6], 8.63, 23.8, 15.05); crest([C, 8.6 * s], [C, S0 - s * .7], 23.85);
    yield;
  }

  function* tower() {
    begin('crossing tower');
    const CE = 26.45, CS = .2;
    for (let i = 0; i < 4; i++) {
      const n = [[-1, 0], [0, -1], [1, 0], [0, 1]][i], h = i % 2 ? 8.15 : 8.4, off = i % 2 ? 8.4 : 8.15, f = flat([CE + n[0] * off, CS + n[1] * off], [-n[1], n[0]], n);
      const bays = [-3.35, 0, 3.35], big = bays.flatMap(b => [rect(b - .62, .95, 24.9, 27.6), rect(b + .62, .95, 24.9, 27.6)]), small = bays.flatMap(b => [-.82, 0, .82].map(v => rect(b + v, .55, 28.4, 29.6)));
      const log = [arcade([-3.92, -2.72], .85, 32.1, 36.3), arch(0, 2.05, 32.1, 36.9), arcade([2.72, 3.92], .85, 32.1, 36.3)], holes = [...big, ...small, ...log];
      courses(f, -h, h, [[14, 22, GR], [22, 22.3, BR], [22.3, 23, GR], [23, 23.3, BR], [23.3, 23.8, GR]], []);
      for (const [a, b] of [[-h, -4.85], [4.85, h]]) courses(f, a, b, [[23.8, 26, GR], [26, 26.2, BR], [26.2, 28.5, GR], [28.5, 28.7, BR], [28.7, 31.3, GR], [31.3, 32.1, BR], [32.1, 35, GR], [35, 35.35, BR], [35.35, 37.4, GR]], []);
      f.wall(-4.85, 4.85, 23.8, 32.1, [...big, ...small], BR, AS); f.wall(-4.85, 4.85, 32.1, 35.5, log, BR, AS); f.wall(-4.85, 4.85, 35.5, 37.4, log, GR, RU);
      yield;
      for (const o of big) win(f, o, { dep: .4, sill: 0, bars: [25.8, 26.7] });
      for (const o of small) win(f, o, { dep: .4, sill: 0 });
      for (const b of bays) {
        post(f, b, -.05, 24.9, 27.6, .11, { cap: .32 });
        for (const v of [-1.24, 1.24]) post(f, b + v, .08, 24.9, 27.6, .1, { cap: .32 });
        for (const v of [-.41, .41]) post(f, b + v, -.02, 28.4, 29.6, .075, { cap: .22, leaf: false });
        f.box(b - 1.4, b + 1.4, 24.3, 24.75, 0, .14, BR, BS); f.box(b - 1.4, b + 1.4, 24.75, 24.9, 0, .22, B2, BS); f.box(b - 1.4, b + 1.4, 27.72, 28.25, 0, .16, BD, BS); studs(f, b - 1.35, b + 1.35, 27.8, 28.18, .27, .16, .23, B2);
        band(f, b - 1.4, b + 1.4, 29.75, 30.3, .12, BD, BS, 'ab'); studs(f, b - 1.35, b + 1.35, 29.8, 30.24, .27, .12, .2, B2);
      }
      f.box(-4.85, 4.85, 31.35, 31.6, 0, .1, BD, BS); dentils(f, -6.6, 6.6, 31.6, 31.92, .42, 0, .26, BR); mould(f, -6.9, 6.9, 31.9, .22, .36, DK);
      for (const u of [-1.66, 1.66]) post(f, u, .22, 21.5, 35.4, .2, { cap: .7, c: B2, cc: BR });
      yield;
      for (const o of log) {
        const c = o.all ? .5 : .85; f.reveal(o, -c - .3, 0, BR, BS); f.pane(o, -c - .3, FR, SL); louvres(f, o, -c + .1, mobile ? 3 : 4, TD);
        const rail = -.12; f.box(o.a, o.b, 32.88, 33.02, rail - .1, rail + .06, BR, BS, 'e');
        const m = Math.round((o.b - o.a) / (mobile ? .55 : .27)); for (let j = 0; j < m; j++) { const u = o.a + (j + .5) * (o.b - o.a) / m; f.box(u - .05, u + .05, 32.1, 32.88, rail - .06, rail + .02, BR, 0, 'btK'); }
      }
      for (const q of [-1, 1]) {
        post(f, q * 3.32, -.14, 32.1, 35.45, .15, { cap: .5 });
        for (const u of [2.1, 4.52]) post(f, q * u, .06, 32.1, 35.45, .13, { cap: .5 });
        for (const u of [1.14, 1.98]) post(f, q * u, u < 1.5 ? -.05 : .16, 32.1, 35.45, .15, { cap: .5 });
        f.box(...rng(q, 1.05, 2.2), 35.45, 35.62, -.06, .44, BR, BS); f.box(...rng(q, 4.35, 4.7), 35.45, 35.62, 0, .25, BR, BS);
        for (const u of [2.72, 3.92]) fan(f, q * u, 35.875, .425, t => Math.min(.86, .6 / Math.max(.01, Math.abs(Math.cos(t)))), { d: .08, n: mobile ? 6 : 10 });
      }
      fan(f, 0, 35.875, 1.025, 1.62, { d: .14, n: mobile ? 9 : 19 });
      yield;
      for (const [a, b] of [[-h, -2.475], [2.475, h]]) { f.tile(a, b, 37.4, 38.4, 0, BR, AS); mould(f, a, b, 37.7, .72, .42, DK, 'ab', .3); dentils(f, Math.max(a, -6.7), Math.min(b, 6.7), 37.45, 37.78, .46, 0, .25, BR); }
      const lights = [-1.25, 0, 1.25].map(u => arch(u, .7, 38.3, 39.85)), eye = { a: -.8, b: .8, lo: 41, top: 42.6, sp: 41.8, u: 0, w: 1.6, hi: u => 41.8 + Math.sqrt(Math.max(0, .64 - u * u)), pts: Array.from({ length: mobile ? 9 : 17 }, (_, j) => -.8 * Math.cos(j / (mobile ? 8 : 16) * PI)) }; eye.lo = u => 41.8 - Math.sqrt(Math.max(0, .64 - u * u));
      dormer(f, { h: 2.475, y0: 37.4, eave: 40.5, apex: 44.4, d: .12, back: 3.6, holes: [...lights, eye], cope: .34, roof: TL, bands: [[37.4, 38.3], [40.2, 40.5], [41.2, 41.4], [42.3, 42.5], [43.2, 43.4]] });
      mould(f, -2.6, 2.6, 37.7, .6, .5, DK, 'ab');
      for (const o of lights) { win(f, o, { base: .12, dep: .4, sill: 0 }); fan(f, o.u, o.sp, .35, .56, { d0: .12, d: .2, n: mobile ? 5 : 9 }); }
      for (const u of [-1.86, -.625, .625, 1.86]) post(f, u, .16, 38.3, 39.5, .1, { cap: .3 });
      const ring = Array.from({ length: mobile ? 12 : 20 }, (_, j) => { const t = j / (mobile ? 12 : 20) * 2 * PI; return [Math.cos(t) * .82, 41.8 + Math.sin(t) * .82]; });
      poly(ring.map(([u, y]) => f.pt(u, y, -.25)), f.nr(0, 0, 0, 1), pane(), WIN, ring);
      f.hood(0, 41.8, .8, 1.1, -.25, .2, mobile ? 12 : 22, BR, B2, BS, { from: 0, to: 2 * PI });
      for (const q of [-1, 1]) { const p = f.pt(q * 2.52, 0, .05); cube(p[0] - .24, p[0] + .24, 39.75, 40.75, p[2] - .24, p[2] + .24, BR, BS); finial(p[0], p[2], 40.75, .7); }
      cross(f, 0, 44.55, 1.35, -.16, .1);
      yield;
    }
    const half = [[7.9, 5.4], [5.4, 7.9]], eaves = [[7.9, -5.4], [7.9, 5.4], [5.4, 7.9], [-5.4, 7.9], [-7.9, 5.4], [-7.9, -5.4], [-5.4, -7.9], [5.4, -7.9]], cap = .115;
    plane([[CE - 8.15, 38.4, CS - 8.4], [CE + 8.15, 38.4, CS - 8.4], [CE + 8.15, 38.4, CS + 8.4], [CE - 8.15, 38.4, CS + 8.4]], LD);
    const P = (q, k, y) => [CE + q[0] * k, y, CS + q[1] * k], at = t => 1 + (cap - 1) * t;
    eaves.forEach((p, i) => {
      const q = eaves[(i + 1) % 8]; plane([P(p, 1, 38.42), P(q, 1, 38.42), P(q, cap, 55.4), P(p, cap, 55.4)], TL, SL);
      bar(P(p, 1, 38.5), P(p, cap, 55.45), .24, .16, TD, 0);
      const l = Math.hypot(p[0], p[1]), D = [p[0] / l, 0, p[1] / l], X = [-D[2], 0, D[0]];
      for (let j = 0; j < 13; j += mobile ? 2 : 1) {
        const t = (j + .7) / 13.4, c = P(p, at(t), 38.5 + 16.95 * t), o = (a, b) => [c[0] + D[0] * a, c[1] + b, c[2] + D[2] * a];
        solid(o(.14, .2), [X, [0, 1, 0], D], [.08, .26, .1], TL); solid(o(.3, .42), [X, [0, 1, 0], D], [.07, .09, .17], TL); if (full) solid(o(.44, .53), [X, [0, 1, 0], D], [.075, .1, .07], TL);
      }
    });
    yield;
    lathe(CE, CS, [[1.12, 55.3], [1.12, 55.55], [.62, 56.1], [.3, 56.8], [0, 56.8]], 8, CU, 0, { a0: PI / 8, a1: PI * 2.125, flat: true });
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bar([CE + x * .26, 56.5, CS + z * .26], [CE + x * .15, 59.5, CS + z * .15], .055, .055, CU);
    for (let j = 0; j < (mobile ? 4 : 7); j++) { const n = mobile ? 4 : 7, y0 = 56.7 + j * 2.8 / n, y1 = 56.7 + (j + 1) * 2.8 / n, r0 = .26 - .11 * j / n, r1 = .26 - .11 * (j + 1) / n; for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) { const [p, q] = j & 1 ? [b, a] : [a, b]; bar([CE + p[0] * r0, y0, CS + p[1] * r0], [CE + q[0] * r1, y1, CS + q[1] * r1], .035, .035, CU); } }
    lathe(CE, CS, [[0, 59.4], [.44, 59.45], [.5, 59.62], [.2, 60.05], [.09, 60.3], [.07, 60.9], [.14, 61], [.14, 61.12], [.06, 61.2], [.05, 63.5], [.13, 63.62], [.16, 63.8], [.1, 64], [0, 64.2]], mobile ? 6 : 10, CU);
    for (const A of [[1, 0, 0], [0, 0, 1]]) { hoop([CE, 62.6, CS], A, .72, .035, CU); bar([CE - A[0] * 1.15, 62.6, CS - A[2] * 1.15], [CE + A[0] * 1.15, 62.6, CS + A[2] * 1.15], .08, .08, CU); for (const q of [-1, 1]) lathe(CE + A[0] * q * 1.18, CS + A[2] * q * 1.18, [[0, 62.47], [.11, 62.54], [.13, 62.6], [.11, 62.66], [0, 62.73]], 6, CU); }
    lathe(CE, CS, [[0, 62.36], [.2, 62.45], [.24, 62.6], [.2, 62.75], [0, 62.84]], mobile ? 6 : 8, CU);
    yield;
    const seg = mobile ? 12 : 22;
    for (const [e, s] of [[18.85, -7.35], [18.95, 7.65], [33.8, 7.65]]) { turret(e, s, seg); yield; }
    yield* stairTurret(34, -7.2, seg);
    const blocks = [[17.42, 22, -9, -4, 1], [17.42, 22, 4.2, 9, 1], [32.6, 36.3, 5.4, 10.5, 0], [32.6, 36.3, -10.2, -5, 0]];
    blocks.forEach(([a, b, c, d, w], i) => {
      cube(a, b, w ? 14.02 : 9, 18.1, c, d, GR, RU, w ? 't' : 'tb'); if (w) cube(a - .1, b, 14.02, 14.42, i ? c : c - .1, i ? d + .1 : d, BR, BS);
      const r = path([[a, d], [b, d], [b, c], [a, c]], { closed: true }), z = i === 1 || i === 2 ? 1 : -1;
      mould(r, 0, r.length, 17.7, .48, .42, BR);
      const o = w ? [a - .42, b + .5, c - .42, d + .42] : [a - .5, b + .5, c - .5, d + .5], wx = w ? o[0] : o[1], fx = w ? o[1] : o[0], wy = z > 0 ? o[3] : o[2], fy = z > 0 ? o[2] : o[3], X = w ? 18.9 : 33.85, Y = z * 7.55, ty = 20.35;
      slab([[wx, 18.2, wy], [fx, 18.2, wy], [fx, ty, Y], [X, ty, Y]], .1, LD, SL, LD, [1, 2, 3]); slab([[wx, 18.2, wy], [wx, 18.2, fy], [X, ty, fy], [X, ty, Y]], .1, LD, SL, LD, [1, 2, 3]);
      if (!w) { const N = flat([0, z > 0 ? d : c], [1, 0], [0, z]), q = rect(35.3, .5, 15.2, 17.2); jambs(N, q, 0, q.top, BR); N.box(q.a, q.b, q.lo, q.top, 0, .03, VOID, 0); }
    });
    yield;
  }
  function turret(e, s, seg) {
    const r = 1.42, P = [[1.32, 18.3], [1.36, 20.92], [r, 21.0]], C = [BR, BR], k = [RU, BS]; let y = 21;
    const bands = [21.3, 22.8, 24.4, 26, 28.5, 30.3, 34.6, 36.3, 38];
    bands.forEach((b, i) => { P.push([r, b]); C.push(i ? GR : BR); k.push(i ? RU : BS); P.push([r + .035, b + .001], [r + .035, b + .2], [r, b + .201]); C.push(BR, BR, BR); k.push(BS, BS, BS); if (b === 30.3) { P.push([r, 31.6], [r + .1, 31.7], [r + .14, 32.45], [r, 32.6]); C.push(GR, BD, BD, BD); k.push(RU, BS, BS, BS); } y = b; });
    P.push([r, 38.8], [r + .08, 38.95], [r + .1, 39.25], [r + .24, 39.45], [r + .24, 39.75], [0, 39.8]); C.push(GR, DK, DK, DK, DK, DK); k.push(RU, 0, 0, 0, 0, 0);
    lathe(e, s, P, seg, C, k);
    if (full) for (const [y0, y1, R] of [[31.78, 32.3, r + .1], [39, 39.4, r + .06]]) for (let i = 0; i < 22; i++) { const t = i / 22 * 2 * PI, D = [Math.cos(t), 0, Math.sin(t)]; solid([e + D[0] * R, mid(y0, y1), s + D[2] * R], [[-D[2], 0, D[0]], [0, 1, 0], D], [.1, (y1 - y0) / 2, .1], BR); }
    stepped(e, s, r + .1, .1, 39.78, 42.8, mobile ? 6 : 9, mobile ? 10 : 16); finial(e, s, 42.72, 1, DK);
  }
  function* stairTurret(e, s, seg) {
    const r = 1.42, P = [[1.32, 18.3], [1.36, 20.92], [r, 21]], C = [BR, BR], k = [RU, BS];
    for (const [y0, y1, c] of [[21, 21.3, BR], [21.3, 22.8, GR], [22.8, 23, BR], [23, 24.4, GR], [24.4, 24.6, BR], [24.6, 25.8, GR], [25.8, 26.1, BR], [26.1, 28.2, GR], [28.2, 28.4, BR], [28.4, 30.1, GR], [30.1, 31.3, BR], [31.3, 31.95, BD]]) { P.push([r, y1]); C.push(c); k.push(c === GR ? RU : BS); }
    P.push([r + .16, 32.05], [r + .16, 32.3], [0, 32.32]); C.push(DK, DK, DK); k.push(0, 0, 0); lathe(e, s, P, seg, C, k);
    for (const t of [-PI / 2, 0]) {
      const D = [Math.cos(t), 0, Math.sin(t)], X = [-D[2], 0, D[0]], put = (u, y0, y1, w, d, c) => solid([e + D[0] * d + X[0] * u, mid(y0, y1), s + D[2] * d + X[2] * u], [X, [0, 1, 0], D], [w, (y1 - y0) / 2, .2], c, 0);
      put(0, 26.4, 29.6, .13, 1.3, VOID); for (const q of [-1, 1]) for (let i = 0; i < 6; i++) put(q * (.13 + (i & 1 ? .2 : .13)), 26.3 + i * .57, 26.3 + (i + 1) * .57, i & 1 ? .2 : .13, 1.29, BR);
    }
    yield;
    const R = 1.5, ring = (q, y) => Array.from({ length: 8 }, (_, i) => { const t = PI / 8 - i * PI / 4; return [e + Math.cos(t) * q, s + Math.sin(t) * q]; }), O = path(ring(R), { closed: true }), L = O.length / 8, I = path(ring(R - .34), { closed: true }), M = I.length / 8;
    const holes = Array.from({ length: 8 }, (_, i) => arch((i + .5) * L, .66, 32.65, 38.1, mobile ? 4 : 8)), inner = Array.from({ length: 8 }, (_, i) => arch((i + .5) * M, .66, 32.65, 38.1, mobile ? 4 : 8));
    const rows = []; for (let y = 32.3, i = 0; y < 39.7; i++) { const h = i & 1 ? .32 : mobile ? 1.6 : .85; rows.push([y, Math.min(39.7, y + h), i & 1 ? BR : GR]); y += h; }
    for (const [a, b, c] of rows) O.wall(0, O.length, a, b, holes, c, c === GR ? RU : BS);
    I.wall(0, I.length, 32.3, 39.7, inner, BR, AS, 0, { sg: -1 });
    holes.forEach((o, i) => { O.reveal(o, -.32, 0, BR, BS); O.box(o.a - .1, o.a, o.lo, o.sp, 0, .05, BR, BS); O.box(o.b, o.b + .1, o.lo, o.sp, 0, .05, BR, BS); O.hood(o.u, o.sp, .33, .45, 0, .06, mobile ? 4 : 8, BR, B2, BS); });
    band(O, 0, O.length, 38.45, 38.7, .1, BR); band(O, 0, O.length, 38.72, 39.5, .05, BD); if (full) for (let i = 0; i < 8; i++) studs(O, i * L + .06, (i + 1) * L - .06, 38.8, 39.42, .35, .05, .14, B2);
    mould(O, 0, O.length, 39.65, .6, .34, DK, '', 1); plane(ring(R - .3).map(([a, b]) => [a, 39.6, b]), BD, 0, [0, -1, 0]);
    stepped(e, s, R + .14, .1, 40.2, 45.4, mobile ? 6 : 10, 8, PI / 8); finial(e, s, 45.3, 1.1, DK);
    yield;
  }

  function* east() {
    begin('choir and apse');
    const c = [42.6, .55], W0 = 34.7, n = mobile ? 20 : 40, round = r => path([[W0, c[1] - r], ...arc(c[0], c[1], r, -PI / 2, PI / 2, n), [W0, c[1] + r]], { smooth: v => v > 0 && v < n + 2, flip: true }), up = round(9.2), dn = round(9.7);
    const at = (f, r, deg) => c[0] - W0 + (f.length - 2 * (c[0] - W0)) * (deg + 90) / 180, DEG = [-69, -46, -23, 0, 23, 46, 69], BUT = [-80.5, -57.5, -34.5, -11.5, 11.5, 34.5, 57.5, 80.5];
    const holes = DEG.map(d => arch(at(up, 9.2, d), 1.6, 8, 12.75)), base = DEG.map(d => rect(at(dn, 9.7, d), 1.3, .3, 1.25));
    dn.wall(0, dn.length, -.5, 1.4, base, BD, RU, .1); dn.run(0, dn.length, [[.1, 1.4], [.2, 1.5], [.2, 1.65], [.06, 1.8]], DK, BS); dn.tile(0, dn.length, 1.8, 2.4, .06, DK, RU); dn.run(0, dn.length, [[.06, 2.4], [.14, 2.5], [.14, 2.62], [0, 2.8]], DK, BS); dn.tile(0, dn.length, 2.8, 3, 0, DK, RU);
    dn.tile(0, dn.length, 3, 5.9, 0, GR, RU); dn.tile(0, dn.length, 5.9, 6.5, 0, BD, AS); dentils(dn, .1, dn.length - .1, 6.02, 6.4, .55, 0, .26, BR);
    for (const o of base) { dn.reveal(o, -.35, .1, DK, BS); dn.pane(o, -.35, pane(), WIN); dn.box(o.u - .05, o.u + .05, .3, 1.25, -.35, -.27, FR, 0, 'bt'); }
    dn.run(0, dn.length, [[0, 6.4], [.3, 6.4], [.34, 6.55], [.3, 6.7], [.12, 6.95], [.12, 7.1], [-.1, 7.3], [-.52, 7.5]], BR, BS);
    yield;
    up.wall(0, up.length, 7.3, 11.6, holes, GR, RU); up.wall(0, up.length, 11.6, 14.2, holes, BR, AS);
    const near = (u, y) => holes.some(o => Math.hypot(u - o.u, y - o.sp) < 1.3) || y < 11.95;
    diaper(up, 0, up.length, 11.95, 13.5, mobile ? .5 : .3, { skip: near });
    const T = mobile ? 60 : 110; for (let i = 0; i < T; i++) { const w = up.length / T, u = i * w, m = u + w / 2, Q = [[u, 13.52], [u + w, 13.52], [m, 13.8]]; poly(Q.map(([a, y]) => up.pt(a, y, .04, m)), up.nr(m, 0, 0, 1, m), MB, 0, Q); }
    mould(up, 0, up.length, 13.85, .56, .4, DK, 'ab', .6);
    for (const o of holes) { win(up, o, { dep: .4, bars: [9.5, 11.2], lines: [o.u - .4, o.u, o.u + .4], quoin: true, sill: .3 }); fan(up, o.u, o.sp, .8, 1.5, { d: .1 }); yield; }
    for (const d of BUT) {
      const u = at(dn, 9.7, d), v = at(up, 9.2, d);
      dn.box(u - .375, u + .375, -.5, 3, 0, .5, DK, RU); dn.box(u - .375, u + .375, 3, 6.7, 0, .42, GR, RU); dn.run(u - .42, u + .42, [[0, 6.7], [.5, 6.7], [.5, 6.85], [-.35, 7.5]], BR, BS, { ends: 'ab', base: -.35 });
      up.box(v - .32, v + .32, 7.3, 7.75, 0, .72, BR, BS);
      post(up, v, .42, 7.75, 11.7, .2, { cap: .7, c: B2, cc: BR }); up.run(v - .36, v + .36, [[0, 11.7], [.78, 11.7], [.78, 11.95], [0, 12.35]], BR, BS, { ends: 'ab', base: 0 });
    }
    yield;
    const A = [42.6, 23.7, c[1]], base2 = Array.from({ length: n + 1 }, (_, i) => { const t = -PI / 2 + i / n * PI; return [42.6 + 9.72 * Math.cos(t), 14.42, c[1] + 9.72 * Math.sin(t)]; });
    for (const s of [-1, 1]) slab([[34.3, 23.7, c[1]], A, [42.6, 14.42, c[1] + s * 9.72], [34.3, 14.42, c[1] + s * 9.72]], .18, ST, SL, LD, [0, 1]);
    for (let i = 0; i < n; i++) {
      const p = base2[i], q = base2[i + 1], N = P => { const l = Math.hypot(P[0] - 42.6, P[2] - c[1]), k = Math.hypot(l, 9.28); return [(P[0] - 42.6) / l * 9.28 / k, l / k, (P[2] - c[1]) / l * 9.28 / k]; }, a = N(p), b = N(q), m = a.map((v, j) => mid(v, b[j]));
      poly([p, q, A], [a, b, m], ST, SL, [[i * .76, 0], [(i + 1) * .76, 0], [(i + .5) * .76, 13.3]]);
      const P2 = [p[0], p[1] - .18, p[2]], Q2 = [q[0], q[1] - .18, q[2]]; plane([p, q, Q2, P2], LD, 0, [m[0], 0, m[2]]); plane([P2, Q2, [42.6, 14.24, c[1]]], DK, 0, [0, -1, 0]);
    }
    for (const s of [-1, 1]) bar([42.6, 14.46, c[1] + s * 9.7], [42.6, 23.74, c[1]], .3, .1, LD);
    crest([35, c[1]], [42.3, c[1]], 23.75); lathe(42.6, c[1], [[.35, 23.55], [.2, 23.9], [.07, 24.1], [.06, 24.4], [.16, 24.5], [.16, 24.62], [.04, 24.75], [0, 25.1]], mobile ? 6 : 10, IR);
    yield;
  }

  function lights(f, u, w, y0, y1, n, opt = {}) { const o = rect(u, w, y0, y1); win(f, o, { sash: true, quoin: true, dep: .3, stone: Array.from({ length: n - 1 }, (_, i) => o.a + w * (i + 1) / n), ...opt }); return o; }
  function* links() {
    begin('links and stair tower');
    {
      const r = 2.75, c = [38.9, 15.35], n = mobile ? 6 : 12, f = path([[34.7, 18.1], ...arc(c[0], c[1], r, PI / 2, 0, n), [41.65, 9.8]], { smooth: v => v > 0 && v < n + 2 }), x1 = f.length;
      const u0 = 4.1, u1 = f.at(41.65, 15.35), hi = [rect(2.9, 1.5, 7.1, 8.4), rect(mid(u0, u1), 1.5, 7.1, 8.4), rect(u1 + 2.6, 1.6, 7.1, 8.4)], lo = [rect(mid(u0, u1), 1.5, 3.3, 5.5), rect(u1 + 2.6, 1.6, 3.3, 5.5)], door = rect(1.5, 1.9, 1.2, 5.6);
      const all = [...hi, ...lo, door];
      f.wall(0, x1, -.5, 2.6, [door], PL, RU, .12); f.run(0, door.a, [[.12, 2.6], [.22, 2.7], [.22, 2.85], [0, 3]], DK, BS); f.run(door.b, x1, [[.12, 2.6], [.22, 2.7], [.22, 2.85], [0, 3]], DK, BS);
      courses(f, 0, x1, [[2.6, 6, GR], [6, 6.7, BR], [6.7, 8.7, GR], [8.7, 9.9, BR]], all); chequer(f, 0, x1, 6, 6.7, { rows: 2, cell: .38 });
      for (const o of [...hi, ...lo]) lights(f, o.u, o.w, o.lo, o.top, 2);
      f.reveal(door, -.5, 0, BR, BS); f.reveal(rect(1.5, 1.9, 1.2, 2.6), 0, .12, BR, BS, { head: false }); f.pane(door, -.5, DR); f.box(door.a, door.b, 4.55, 4.75, -.5, -.3, BR, BS, 'e'); win(f, rect(1.5, 1.9, 4.75, 5.6), { base: -.42, dep: .05, sill: 0, stone: [1.5] });
      planks(f, door.a + .03, 1.49, 1.2, 4.55, -.42, 1); planks(f, 1.51, door.b - .03, 1.2, 4.55, -.42, -1); f.box(1.47, 1.53, 1.2, 4.55, -.42, -.38, OAK, 0, 'b');
      for (const y of [1.75, 2.8, 3.85]) { strap(f, door.a + .05, .74, y, -.42); strap(f, door.b - .05, -.74, y, -.42); }
      stoop(f, .5, 2.5, .12, 1.2, .95, 7, .29);
      f.box(0, x1, 8.75, 9.35, 0, .05, BD, BS, 'e'); mould(f, 0, x1, 9.4, .55, .4, DK, '', .2); dentils(f, .1, x1 - .1, 9.28, 9.44, .45, .05, .24);
      yield;
      slab([[34.7, 9.95, 18.55], [c[0], 9.95, 18.55], [c[0], 14.3, c[1]], [34.7, 14.3, c[1]]], .16, ST, SL, LD, [1, 2, 3]); slab([[42.1, 9.95, 9.8], [42.1, 9.95, c[1]], [c[0], 14.3, c[1]], [c[0], 14.3, 9.8]], .16, ST, SL, LD, [1, 2, 3]);
      plane([[34.7, 14.27, 9.8], [c[0], 14.27, 9.8], [c[0], 14.27, c[1]], [34.7, 14.27, c[1]]], LD); crest([34.8, c[1]], [c[0], c[1]], 14.32, .12); crest([c[0], 9.9], [c[0], c[1]], 14.32, .12);
      lathe(c[0], c[1], [[3.26, 9.9], [3.26, 10.05], [.08, 14.75]], mobile ? 14 : 28, [LD, ST], [0, SL]); lathe(c[0], c[1], [[.3, 14.35], [.14, 14.8], [.15, 14.95], [.05, 15.05], [.09, 15.25], [0, 15.5]], 8, CU);
    }
    yield;
    {
      const N = flat([0, -18.1], [1, 0], [0, -1]), E = flat([41.5, 0], [0, 1], [1, 0]), hi = [36.6, 39.6].map(u => rect(u, 1.6, 7.1, 8.4)), lo = [rect(36.6, 1.6, 3.3, 5.5)];
      plinth(N, 34.7, 41.5, [], { ends: 'b', top: 2.4 }); courses(N, 34.7, 41.5, [[2.4, 6, GR], [6, 6.7, BR], [6.7, 8.7, GR], [8.7, 9.9, BR]], [...hi, ...lo]); chequer(N, 34.7, 41.5, 6, 6.7, { rows: 2, cell: .38 });
      for (const o of [...hi, ...lo]) lights(N, o.u, o.w, o.lo, o.top, 2);
      const eo = [rect(-12, 1.6, 8.35, 9.1)]; courses(E, -18.1, -8.8, [[-.5, 8, GR], [8, 9.9, BR]], eo); lights(E, -12, 1.6, 8.35, 9.1, 2, { quoin: false, sill: 0 });
      const r = path([[41.5, -8.8], [41.5, -18.1], [34.7, -18.1]]); mould(r, 0, r.length, 9.4, .55, .4, DK, '', .2); dentils(r, .1, r.length - .1, 9.28, 9.44, .45, 0, .24);
      hip(34.7, 41.95, -18.55, -8.85, 9.95, 14.5, .16, ST, LD, [0, 4.4]); crest([34.8, -13.7], [37.5, -13.7], 14.5, .12); lathe(37.55, -13.7, [[.34, 14.1], [.14, 14.6], [.15, 14.75], [.05, 14.85], [.1, 15.1], [0, 15.45]], 8, CU);
      yield;
      const c = [44.2, -16.6], R = 2.4, n = mobile ? 16 : 32, f = path(arc(c[0], c[1], R, PI, -PI, n).slice(0, n), { closed: true, smooth: true }), a = f.at(c[0] + R * Math.cos(-.75), c[1] + R * Math.sin(-.75)), o1 = rect(a, 1.55, 5.9, 8.2), o2 = rect(a, 1.55, 2.6, 5.3);
      f.tile(0, f.length, -.5, .9, .1, PL, RU); f.run(0, f.length, [[.1, .9], [.16, 1], [0, 1.15]], DK, BS); courses(f, 0, f.length, [[.9, 8.2, GR], [8.2, 8.7, BR]], [o1, o2]); mould(f, 0, f.length, 8.55, .45, .38, DK);
      lights(f, a, 1.55, 5.9, 8.2, 2); win(f, o2, { quoin: true, sash: true, posts: [a], pr: .1, dep: .4 });
      lathe(c[0], c[1], [[0, 8.8], [2.86, 8.8], [2.88, 8.98], [.2, 12.7], [.22, 12.75], [0, 13.15]], mobile ? 16 : 32, [DK, LD, ST, LD, LD], [0, 0, SL, 0, 0]);
      yield;
      const q = [48.3, -9.6], P = Array.from({ length: 8 }, (_, i) => { const t = PI / 8 - i * PI / 4; return [q[0] + Math.cos(t) * 2.05, q[1] + Math.sin(t) * 2.05]; }), g = path(P, { closed: true }), L = g.length / 8, u = g.at(q[0] + 1.9 * Math.SQRT1_2, q[1] + 1.9 * Math.SQRT1_2), slit = rect(u, .6, 1.4, 4);
      g.tile(0, g.length, -.5, .9, .08, PL, RU); g.run(0, g.length, [[.08, .9], [.14, 1], [0, 1.15]], DK, BS); courses(g, 0, g.length, [[.9, 4.4, GR], [4.4, 5, BR], [5, 5.45, GR]], [slit]); win(g, slit, { sash: true, quoin: true, dep: .3 }); mould(g, 0, g.length, 5.2, .35, .35, DK);
      lathe(q[0], q[1], [[0, 5.42], [2.5, 5.42], [2.5, 5.56], [.35, 7.85], [.4, 7.9], [.12, 8.4], [.05, 8.45], [.1, 8.6], [0, 8.85]], 8, [DK, LD, ST, CU, CU, CU, CU, CU], [0, 0, SL, 0, 0, 0, 0, 0], { a0: PI / 8, a1: PI * 2.125, flat: true });
      const B = flat([0, -14.2], [1, 0], [0, -1]), D = flat([46.7, 0], [0, 1], [1, 0]), ramp = u => 5.5 + (46.7 - u) * .5;
      B.wall(41.5, 46.7, -.5, ramp, [], BR, AS); D.tile(-14.2, -7.4, -.5, 5.6, 0, GR, RU);
      slab([[41.48, 8.2, -14.45], [47, 5.44, -14.45], [47, 5.44, -7.2], [41.48, 8.2, -7.2]], .14, CU, RIB, CU, [3]);
    }
    yield;
  }

  function* cloister() {
    begin('cloister');
    const side = (f, cols, a = 0, b = f.length, gate = null) => {
      for (const [p, q] of gate ? [[a, gate[0]], [gate[1], b]] : [[a, b]]) { f.box(p, q, -.4, .5, -.34, 0, BR, AS, 'K'); f.box(p, q, .5, .58, -.38, .05, B2, BS, 'K'); }
      cols.forEach((u, i) => {
        post(f, u, -.17, .58, 3.65, i & 1 ? .15 : .17, { octo: !(i & 1), cap: .5, c: BR, cc: B2 });
        for (const q of [-1, 1]) f.shape([[u + q * .1, 3.65], [u + q * .52, 3.65], [u + q * .42, 3.5], [u + q * .1, 3.42]], -.3, -.04, BR, 0, true);
      });
      f.box(a, b, 3.65, 5.3, -.34, 0, BR, AS, 'K'); f.box(a, b, 3.98, 4.14, 0, .04, B2, 0); chequer(f, a, b, 4.2, 4.75, { rows: 2, cell: .275 }); mould(f, a, b, 4.8, .5, .34, DK, 'ab');
    };
    const S = path([[46.7, -10.35], [62.04, -10.35], [62.04, -21.9]]), G = path([[58.75, -21.9], [58.75, -14.2], [46.7, -14.2]]);
    side(S, [51.7, 53.4, 55.1, 56.9, 58.5, 60.2, 61.8].map(e => e - 46.7).concat([-11.9, -13.6, -15.3, -17, -18.7, -20.4].map(s => 15.34 + (-10.35 - s))), 0, S.length, [8.66, 9.94]);
    S.box(8.66, 9.94, -.4, .32, -.36, .02, B2, BS); flight(S, 8.66, 9.94, [[.38, -.4], [.38, .16], [.02, .16]]);
    for (const u of [8.5, 10.1]) { S.box(u - .16, u + .16, -.4, .5, 0, .5, PD, AS); S.box(u - .19, u + .19, .5, .58, 0, .54, BR, BS); for (const d of [.08, .44]) S.box(u - .018, u + .018, .58, 1.36, d - .018, d + .018, IR, 0, 'b'); bar(S.pt(u, 1.37, -.04), S.pt(u, 1.37, .52), .045, .035, IR); if (full) hoop(S.pt(u, 1.29, .52), [0, 0, 1], .08, .013, IR, 8); }
    side(G, [-20.4, -18.7, -17, -15.3].map(s => s + 21.9).concat([57, 55.1, 53.4, 51.7, 50.4].map(e => 7.7 + 58.75 - e)));
    yield;
    const wall = rect(17.9, 1.9, .9, 3.4);
    G.box(7.7 + 8.5, G.length, .5, 3.7, -.34, .02, BR, RU, 'K'); S.box(0, 3.7, .5, 3.7, -.34, .02, GR, RU, 'K');
    tracery(G, 7.7 + 58.75 - 48.4, .75);
    const C = [[60.395, 6.6, -12.275]], e0 = 46.4, y = 5.28, R = C[0];
    slab([[e0, y, -9.98], [62.42, y, -9.98], R, [e0, 6.6, -12.275]], .12, ST, SL, LD, [1, 2]); slab([[62.42, y, -9.98], [62.42, y, -21.95], [60.395, 6.6, -21.95], R], .12, ST, SL, LD, [2, 3]);
    slab([[58.37, y, -21.95], [58.37, y, -14.57], R, [60.395, 6.6, -21.95]], .12, ST, SL, LD, [1, 2]); slab([[e0, y, -14.57], [58.37, y, -14.57], R, [e0, 6.6, -12.275]], .12, ST, SL, LD, [1, 2]);
    crest([e0, -12.275], [60.3, -12.275], 6.62, .15); crest([60.395, -12.4], [60.395, -21.9], 6.62, .15);
    for (const [a, b, c, d] of [[46.7, 61.7, -13.86, -10.69], [59.09, 61.7, -21.9, -13.86]]) { plane([[a, 4.95, c], [b, 4.95, c], [b, 4.95, d], [a, 4.95, d]], BD, 0, [0, -1, 0]); plane([[a, .32, c], [b, .32, c], [b, .32, d], [a, .32, d]], PL, BS); }
    const V = flat([46.42, 0], [0, 1], [-1, 0]); V.shape([[-14.4, 5.2], [-10.1, 5.2], [-12.275, 6.5]], -.2, 0, BR, AS, true);
    yield;
    const Q = path([[39.4, -26.8], [39.4, -18.4]]), Z = path([[43.7, -18.4], [43.7, -26.8]]);
    side(Q, [.7, 2.4, 4.1, 5.8, 7.6]); side(Z, [1, 2.2, 3.35], 0, 3.5);
    ridgeRoof([41.55, -26.75], [41.55, -18.45], 2.52, 6.6, 5.28, { t: .12 }); crest([41.55, -26.7], [41.55, -18.5], 6.62, .15);
    plane([[39.74, 4.95, -26.8], [43.36, 4.95, -26.8], [43.36, 4.95, -18.4], [39.74, 4.95, -18.4]], BD, 0, [0, -1, 0]); plane([[39.74, .32, -26.8], [43.36, .32, -26.8], [43.36, .32, -18.4], [39.74, .32, -18.4]], PL, BS);
    yield;
  }
  function tracery(f, u, y) {
    const c = MB, b = (p, q, w = .11) => { const A = f.pt(p[0], p[1], .16), B = f.pt(q[0], q[1], .16); bar(A, B, w, w, c); }, n = mobile ? 5 : 9;
    const side = s => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 1.12; return [u + s * (2.05 * Math.cos(t) - 1.1 + .02), y + 1.05 + 2.05 * Math.sin(t) * .86]; });
    for (const s of [-1, 1]) { b([u + s * .95, y - .2], [u + s * .95, y + 1.05], .14); const P = side(s); for (let i = 0; i < n; i++) b(P[i], P[i + 1], .14); b([u + s * .32, y - .2], [u + s * .32, y + .95]); b([u + s * .32, y + .95], [u + s * .1, y + 1.55]); b([u + s * .1, y + 1.55], [u + s * .55, y + 1.95]); b([u + s * .32, y + .95], [u + s * .66, y + 1.4]); b([u + s * .66, y + 1.4], [u + s * .95, y + 1.05]); }
    hoop([f.pt(u, 0, .16)[0], y + 2.15, f.pt(u, 0, .16)[2]], f.nr(u, 1, 0, 0), .3, .05, c, mobile ? 6 : 10);
  }

  function* parish() {
    begin('parish house');
    const N = flat([0, -38.6], [1, 0], [0, -1]), S = flat([0, -21.9], [1, 0], [0, 1]), E = flat([62.04, 0], [0, 1], [1, 0]), W = flat([43.64, 0], [0, 1], [-1, 0]), wN = flat([0, -41.25], [1, 0], [0, -1]), wW = flat([53.9, 0], [0, 1], [-1, 0]);
    const LV = [[1, 5, GR], [5, 5.5, BR], [5.5, 6.25, GR], [6.25, 6.7, BR], [6.7, 11.3, GR]], foot = (f, a, b, holes = [], ends = '') => { f.wall(a, b, -.5, .85, holes, DK, RU, .1); f.run(a, b, [[.1, .85], [.14, .95], [0, 1.05]], DK, BS, { ends, base: 0 }); };
    const put = (f, a, b, list, extra = []) => { courses(f, a, b, LV, [...list.map(l => rect(l[0], l[1], l[2], l[3])), ...extra]); for (const l of list) lights(f, ...l); };
    const base = path([[43.64, -21.9], [62.04, -21.9], [62.04, -41.25], [53.9, -41.25], [53.9, -38.6], [43.64, -38.6]], { closed: true, flip: false }); foot(base, 0, base.length);
    put(N, 43.64, 53.9, [[50.5, 1.4, 6.8, 10.4, 2], [50.5, 1.4, 1.2, 4.3, 2], [44.8, 1.8, 6.8, 10.7, 2], [44.8, 1.8, 1.4, 4.2, 2]]);
    put(wN, 53.9, 62.04, [[57.6, 3.2, 6.8, 10.8, 2], [56.75, 1.5, 3.4, 4.9, 1, { quoin: false }], [58.35, 1.5, 2.4, 4.9, 1, { quoin: false }]]);
    put(wW, -41.25, -38.6, []);
    yield;
    put(S, 43.64, 62.04, [[53.2, 3.5, 1.2, 4, 3], [58, 1.1, 1.2, 4, 1], [50.6, 1.8, 6.8, 10.6, 2], [57, 1.8, 6.8, 10.4, 2]]);
    W.tile(-38.6, -21.9, -.5, 11.3, 0, GR, RU);
    const arches = [-25.55, -28.85, -32.15, -35.45].map(u => arch(u, 2.5, 1.1, 6.4)), tall = rect(-30.25, 3.5, 6.9, 11.1);
    courses(E, -41.25, -21.9, LV, [...arches, tall]); lights(E, -30.25, 3.5, 6.9, 11.1, 2);
    for (const o of arches) {
      E.reveal(o, -.45, 0, BR, BS, { sill: false }); fan(E, o.u, o.sp, 1.25, 1.64, { d: .1, c: BR });
      E.box(o.a, o.b, 4.3, 4.6, -.4, -.1, BR, BS, 'eK'); if (o !== arches[1]) for (const q of [-.42, .42]) post(E, o.u + q, -.25, 1.1, 4.3, .13, { cap: .42 });
    }
    for (const u of [-23.9, -27.2, -30.5, -33.8, -37.1]) post(E, u, .14, 1.05, 5.15, .15, { cap: .45, c: B2, cc: BR });
    E.wall(-37.3, -23.7, 1.1, 6.6, arches, BR, AS, -.45, { sg: -1 });
    cube(59.4, 61.6, 1.1, 6.6, -37.3, -23.7, BD, AS, 'rltbfk'); const back = flat([59.4, 0], [0, 1], [1, 0]); back.tile(-37.3, -23.7, 1.1, 6.6, 0, BR, AS); for (const u of [-28.85, -35.45]) { back.box(u - .6, u + .6, 1.1, 3.9, 0, .08, DR); back.box(u - .75, u + .75, 3.9, 4.15, 0, .14, B2); } for (const u of [-25.55, -32.15]) { back.box(u - .7, u + .7, 2.2, 4, 0, .1, FR); back.box(u - .6, u + .6, 2.3, 3.9, .1, .13, pane(), WIN); }
    plane([[59.4, 1.1, -37.3], [62.04, 1.1, -37.3], [62.04, 1.1, -23.7], [59.4, 1.1, -23.7]], PL, BS); plane([[59.4, 6.6, -37.3], [61.6, 6.6, -37.3], [61.6, 6.6, -23.7], [59.4, 6.6, -23.7]], BD, 0, [0, -1, 0]);
    for (const [s, z] of [[-37.3, 1], [-23.7, -1]]) plane([[59.4, 1.1, s], [61.6, 1.1, s], [61.6, 6.6, s], [59.4, 6.6, s]], BR, AS, [0, 0, z]);
    stoop(E, -29.95, -27.75, .02, 1.1, .3, 6, .3, { cheek: .28 });
    yield;
    const rim = path([[43.64, -21.9], [62.04, -21.9], [62.04, -41.25], [53.9, -41.25], [53.9, -38.6], [43.64, -38.6]], { closed: true });
    const gaps = { S: [[48.85, 54.25]], E: [[-32.05, -28.55]], N: [[47.25, 52.75]], W: [[-32.15, -27.85], [-25.95, -24.15]] };
    const marks = [...gaps.S.map(g => g.map(e => rim.at(e, -21.9))), ...gaps.E.map(g => g.map(q => rim.at(62.04, q))), ...gaps.N.map(g => g.map(e => rim.at(e, -38.6))), ...gaps.W.map(g => g.map(q => rim.at(43.64, q)))].map(g => g.sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
    let from = 0;
    for (const [a, b] of [...marks, [rim.length, rim.length]]) { mould(rim, from, a, 11.1, .45, .4, DK, 'ab', .3); dentils(rim, from + .05, a - .05, 10.98, 11.16, .42, 0, .25); from = b; }
    const e0 = 43.2, e1 = 62.48, s0 = -39.04, s1 = -21.46, m = -30.25, y = 11.58, t = .2;
    const cut = .13, lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    const eave = (A, B, C, D, ax, holes) => {
      const P = lerp(A, C, cut), Q = lerp(B, D, cut), on = (U, V, x) => lerp(U, V, (x - U[ax]) / (V[ax] - U[ax]));
      const [L, R2, Li, Ri] = A[ax] < B[ax] ? [A, B, P, Q] : [B, A, Q, P]; let a = L, ai = Li;
      for (const g of [...holes].sort((x, w) => x[0] - w[0])) { slab([a, on(L, R2, g[0]), on(Li, Ri, g[0]), ai], t, ST, SL, LD, [2, ...(a === L ? [3] : [])]); a = on(L, R2, g[1]); ai = on(Li, Ri, g[1]); }
      slab([a, R2, Ri, ai], t, ST, SL, LD, [1, 2, ...(a === L ? [3] : [])]);
      slab([P, Q, D, C], t, ST, SL, LD, [1, 2, 3]);
    };
    for (const [z, s, g] of [[-1, s0, gaps.N], [1, s1, gaps.S]]) {
      eave([e0, y, s], [e1, y, s], [46.7, 18.3, m + z * 2.89], [57.6, 18.3, m + z * 2.89], 0, g);
      slab([[46.7, 18.3, m + z * 2.89], [57.6, 18.3, m + z * 2.89], [57.6, 21.6, m], [46.7, 21.6, m]], t, ST, SL, LD, [0, 2]);
    }
    for (const [e, g, q] of [[e1, 57.6, 1], [e0, 46.7, -1]]) {
      eave([e, y, s0], [e, y, s1], [g, 18.3, m - 2.89], [g, 18.3, m + 2.89], 2, q > 0 ? gaps.E : gaps.W);
      const f = flat([g, m], [0, 1], [q, 0]); f.shape([[-2.8, 18.2], [2.8, 18.2], [0, 21.4]], -.3, -.02, FR, 0); for (let i = 0; i < (mobile ? 4 : 7); i++) { const v = 18.4 + i * (mobile ? .72 : .4), h = 2.7 * (1 - (v + .3 - 18.2) / 3.2); if (h > .1) f.run(-h, h, [[-.02, v + .14], [.12, v], [.12, v + .05], [-.02, v + .2]], FR, 0); }
      rake(f, 3, 18.15, 21.6, .16, -.2, .22, ST, SL);
    }
    slab([[e1, y, -41.7], [e1, y, s0], [58, 17.75, -33.62], [58, 17.75, -38]], t, ST, SL, LD, [1, 2, 3]); slab([[53.46, y, -41.7], [53.46, y, s0], [58, 17.75, -33.62], [58, 17.75, -38]], t, ST, SL, LD, [1, 2, 3]); slab([[53.46, y, -41.7], [e1, y, -41.7], [58, 17.75, -38]], t, ST, SL, LD, [1, 2]);
    bar([46.7, 21.62, m], [57.6, 21.62, m], .26, .1, LD); crest([58, -37.9], [58, -33.8], 17.78); finial(58, -38, 17.75, .7, CU);
    yield;
    for (const [o, ax, n, h, back] of [[[51, -38.6], [1, 0], [0, -1], 1.8, 5], [[50.6, -21.9], [1, 0], [0, 1], 1.8, 5], [[62.04, -30.3], [0, 1], [1, 0], 1.8, 3.4], [[43.64, -30], [0, 1], [-1, 0], 2.2, 3.2]]) {
      const f = flat(o, ax, n), w = rect(0, h > 2 ? 2 : 1.7, 11.75, 13.4), eye = arch(0, .02, 0, .01);
      dormer(f, { h, y0: 11, eave: 14.3, apex: 17.1, d: .08, back, holes: [w], cope: .26, bands: [[11, 11.75], [13.6, 13.85], [14.3, 14.5]] });
      if (h > 2) f.box(-2.2, 2.2, 10.02, 11, 0, .08, BR, BS);
      win(f, w, { base: .08, sash: true, quoin: true, stone: [0], dep: .3 }); f.disc(0, 15.3, .44, .13, pane(), WIN, mobile ? 10 : 16); f.hood(0, 15.3, .42, .64, .08, .18, mobile ? 10 : 18, BR, B2, BS, { from: 0, to: 2 * PI });
      for (const q of [-1, 1]) { const p = f.pt(q * (h + .02), 0, .02); cube(p[0] - .2, p[0] + .2, 13.8, 14.6, p[2] - .2, p[2] + .2, BR, BS); } const p = f.pt(0, 0, -.05); finial(p[0], p[2], 17.3, .75);
    }
    const flue = (a, b, c, d, y0, y1) => {
      cube(a + .07, b - .07, y0, y1 - .3, c + .07, d - .07, CH, SURF.BRICK, 'tb'); cube(a - .05, b + .05, y0, y0 + .22, c - .05, d + .05, CH, 0, 'b');
      for (const e of [[a, a + .22], [b - .22, b]]) for (const z of [[c, c + .22], [d - .22, d]]) cube(...e, y0 + .22, y1 - .3, ...z, CH, SURF.BRICK, 'tb');
      if (full) { for (const z of [[c, c + .07], [d - .07, d]]) cube(mid(a, b) - .1, mid(a, b) + .1, y0 + .22, y1 - .3, ...z, CH, SURF.BRICK, 'tb'); for (const e of [[a, a + .07], [b - .07, b]]) cube(...e, y0 + .22, y1 - .3, mid(c, d) - .1, mid(c, d) + .1, CH, SURF.BRICK, 'tb'); }
      cube(a - .03, b + .03, y1 - .42, y1 - .3, c - .03, d + .03, CH); cube(a - .1, b + .1, y1 - .3, y1 - .12, c - .1, d + .1, CH); cube(a - .02, b + .02, y1 - .12, y1, c - .02, d + .02, BD);
    };
    const stack = (a, b, c, d, y0, y1, y2, c2) => { cube(a, b, y0, y1, c, d, GR, RU, 'b'); cube(a - .08, b + .08, y1, y1 + .22, c - .08, d + .08, BR, BS); if (y2) flue(a + .2, b - .2, c + .12, d - .12, y1 + .22, y2); if (c2 === true) flue(a + .25, b - .25, c + .2, d - .2, y1 + .22, y1 + 1.1); };
    stack(52.42, 54.3, -23.3, -21.82, 11, 14.1, 17.6, TL); stack(43.56, 44.9, -26, -24.1, 9, 14.6, 0, TL); lathe(44.2, -25, [[.25, 14.8], [.2, 15.4], [.26, 15.5], [0, 15.5]], 8, CH); stack(47.2, 49.18, -38.7, -37.5, 11, 14, 0, TL);
    yield;
    {
      const H = flat([0, -37.55], [1, 0], [0, 1]), T = 62.04, lip = [63.42, 10.28], sec = [[T, 9.05], [63.3, 10.12], [63.3, 10.42], [T, 12.1]], drop = u => 11.58 + (62.48 - u) * 1.377;
      H.shape(sec, -3, 0, FR, 0, true);
      slab([[61.9, drop(61.9) + .04, -40.72], [61.9, drop(61.9) + .04, -37.38], [lip[0], drop(lip[0]) + .04, -37.38], [lip[0], drop(lip[0]) + .04, -40.72]], .13, ST, SL, LD, [0]);
      const N3 = K.unit([-1.07, 0, 0]), A = [0, 0, 1], along = K.unit([1.26, 1.07, 0]), out = K.unit([1.07, -1.26, 0]);
      for (let i = 0; i < 3; i++) { const z = -39.05 + (i - 1) * .94, c = [mid(T, 63.3), mid(9.05, 10.12), z]; solid(c.map((v, j) => v + out[j] * .02), [A, along, out], [.42, .66, .02], VOID); for (let q = 0; q < (mobile ? 3 : 6); q++) { const t = (q + .5) / (mobile ? 3 : 6) * 1.2 - .6; solid(c.map((v, j) => v + along[j] * t + out[j] * .05), [A, along, out], [.42, .035, .02], FR); } }
      for (const z of [-40.55, -39.52, -38.58, -37.55]) solid([mid(T, 63.3) + out[0] * .04, mid(9.05, 10.12) + out[1] * .04, z], [A, along, out], [.06, .82, .05], DR);
      for (const z of [-40.45, -37.65]) { bar([T + .02, 7.9, z], [62.95, 9.72, z], .13, .13, DR); cube(T, T + .12, 7.7, 9.05, z - .08, z + .08, DR); }
    }
    yield* stairWing();
  }
  function* stairWing() {
    begin('stair wing');
    const n = mobile ? 5 : 10, f = path([[39.4, -26.8], ...arc(41.4, -36.6, 2, PI, PI * 1.5, n), [43.64, -38.6]], { flip: true, smooth: v => v > 0 && v < n + 2 }), L = f.length;
    const cuts = [0, 1.6, 2.8, 4.1, 5.3, 6.6, 7.8, L], sills = [1.2, 1.2, 2.02, 2.84, 3.66, 4.48, 5.3], heads = [4.3, 4.3, 5.12, 5.94, 6.76, 7.58, 8.4];
    const slot = rect(8.45, 1.5, 1.4, 3.35);
    for (let i = 0; i < 7; i++) {
      const a = i ? cuts[i] : .7, b = i === 6 ? L - .9 : cuts[i + 1];
      if (i === 6) { f.wall(a, b, .9, sills[i], [slot], GR, RU);  f.run(a, b, [[0, sills[i]], [-.36, sills[i]]], BR, BS); f.wall(a, b, .3, sills[i], [], GR, RU, -.36, { sg: -1 }); lights(f, slot.u, slot.w, slot.lo, slot.top, 2, { dep: .25 }); }
      else f.box(a, b, -.5, sills[i], -.36, 0, GR, RU, 'K');
      f.box(a, b, sills[i] - .3, sills[i], 0, .06, BR, BS); f.box(a, b, heads[i], 9, -.36, 0, GR, RU, 'K'); f.box(a, b, heads[i], heads[i] + .42, 0, .05, BR, BS);
      if (i > 1) f.box(a - .34, a, heads[i - 1] + .42, heads[i] + .42, 0, .05, BR, BS);
      if (i && i < 6) { f.box(a - .3, a, sills[i - 1], sills[i], 0, .05, BR, BS); }
    }
    f.box(0, L, -.5, .95, 0, .07, DK, RU, 'b');
    f.box(0, .7, -.5, 9, -.36, 0, GR, RU, 'K'); f.box(L - .9, L, -.5, 9, -.36, 0, GR, RU, 'K');
    const cols = [[1.6, 0], [2.8, 1], [4.1, 2], [5.3, 3], [6.6, 4], [7.8, 5], [9.1, 6], [10.4, 6], [11.7, 6], [13, 6]];
    cols.forEach(([u, i], j) => post(f, u, -.18, sills[Math.min(6, i + 1)], heads[Math.min(6, i)] === undefined ? 8.4 : Math.max(heads[i], 0), .15, { octo: !!(j & 1), cap: .5, c: BR, cc: B2 }));
    mould(f, 0, L, 8.7, .35, .34, DK, 'ab'); dentils(f, .1, L - .1, 8.56, 8.74, .4, 0, .2);
    yield;
    const R = flat([0, -26.8], [1, 0], [0, 1]), o = rect(41.6, 1.5, 6.95, 8.2); R.tile(39.4, 43.64, -.5, 6.8, -.02, GR, RU); R.wall(39.4, 43.64, 6.8, u => 9 + (u - 39.4) * .21, [o], GR, RU, -.02); R.wall(39.4, 43.64, -.5, u => 9 + (u - 39.4) * .21, [], GR, RU, -.3, { sg: -1 }); win(R, o, { base: -.02, sash: true, quoin: true, stone: [41.6], dep: .25 });
    for (let i = 0; i < 22; i++) cube(39.8, 43.6, -.3, .35 + i * .22, -28 - (i + 1) * .37, -28 - i * .37, B2, 0, mobile ? 'rlkb' : 'rkb');
    plane([[39.8, .32, -28], [43.6, .32, -28], [43.6, .32, -26.9], [39.8, .32, -26.9]], PL, BS); plane([[39.8, 5.2, -38.2], [43.6, 5.2, -38.2], [43.6, 5.2, -36.1], [39.8, 5.2, -36.1]], B2, BS);
    slab([[43.66, 9.95, -26.4], [43.66, 9.95, -36.6], [39, 9.03, -36.6], [39, 9.03, -26.4]], .12, ST, SL, LD, [0, 1]);
    lathe(41.4, -36.6, [[0, 8.95], [2.42, 8.95], [2.42, 9.08], [.05, 11.6]], mobile ? 14 : 28, [DK, LD, ST], [0, 0, SL]); slab([[41.4, 11.4, -36.6], [43.66, 11.4, -36.6], [43.66, 9.05, -39.02], [41.4, 9.05, -39.02]], .1, ST, SL, LD, [0, 1, 3]); slab([[41.4, 11.4, -36.6], [43.66, 11.4, -36.6], [43.66, 9.6, -34.6], [41.4, 9.6, -34.6]], .1, ST, SL, LD, [0, 1, 3]);
    yield;
  }

  for (const part of [west, porch, nave, tower, east, links, cloister, parish]) { yield* part(); yield; }
  return out;
}

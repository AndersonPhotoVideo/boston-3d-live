import { SURF, beam } from './kit.js';
import { plan, front, xyz, slab, pane } from './shop-parts.js';
import { opening } from './building-149.js';

const HOME = 'charlestown', granite = '#8d877b', pale = '#9d978b', shade = '#787267', slate = '#7b7f81', ridge = '#6b6f70', cap = '#7d6d64', blue = '#336c8e', gutter = '#4d5250', timber = '#43423f', glass = '#35424a', iron = '#4b382f', stone = SURF.ASHLAR;
const R = plan([167.55, 30.65], [.62024, -.78442], [.78442, .62024]), at = R.at, W = 7.4, STEP = 134, JOIN = 369.8, HEAD = 384.1, END = 403;
const ring = (a, b, c, d) => [at(a, c), at(b, c), at(b, d), at(a, d)];
const LOW = { u0: 0, u1: STEP, v0: -W, v1: W, eave: 2.55, top: 5.8 }, TALL = { u0: STEP, u1: JOIN, v0: -W, v1: W, eave: 5.9, top: 9.5 }, MID = { u0: JOIN, u1: HEAD, v0: -10.2, v1: 8.8, eave: 6.5, top: 10.9 };
const FACE = [-12.6, 10.3], EAVE = 9.7, CREST = 13.3, FENCE = [[0, -10.6], [END, -14.3]];
function sheet(k, pts, colour, finish = 0) {
  const q = pts.map(p => R.P(...p)), [a, b, c] = q, e = b.map((v, i) => v - a[i]), g = c.map((v, i) => v - a[i]), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
  k.poly(q, colour, finish, n[1] < 0 ? n.map(v => -v) : n);
}
const end = (k, u, g, pts, colour, finish = stone) => { const n = R.dir(g, 0); k.poly(pts.map(([v, y]) => R.P(u, v, y)), colour, finish, [n[0], 0, n[1]]); };
const sides = b => [R.side([b.u1, b.v0], [b.u0, b.v0]), R.side([b.u0, b.v1], [b.u1, b.v1])];
const row = (k, f, s0, s1, y0, y1, w, h, bay) => { const a = f.at(s0), b = f.at(s1); k.wall(a, b, y0, y1, { wall: granite, finish: stone, glass, refl: .26, bay, floor: y1 - y0, win: [w / bay, h / (y1 - y0)], recess: .26, bars: [2, 3] }); };
function gableEnd(k, b, u, g, y0) {
  const m = (b.v0 + b.v1) / 2;
  end(k, u, g, [[b.v0, y0], [b.v1, y0], [b.v1, b.eave], [m, b.top - .1], [b.v0, b.eave]], granite);
}
function boards(k, u, below, b) {
  const m = (b.v0 + b.v1) / 2, near = !k.lod, half = (b.v1 - b.v0) / 2, lo = v => below.top - .02 - Math.abs(v - m) * (below.top - below.eave) / half, hi = v => b.top - .1 - Math.abs(v - m) * (b.top - .1 - b.eave) / half;
  for (const v of [b.v0, b.v1]) end(k, u, -1, [[v, lo(v)], [m, lo(m)], [m, hi(m)], [v, hi(v)]], blue, 0);
  if (!near) return;
  for (let i = 1, n = 38; i < n; i++) {
    const v = b.v0 + 2 * half * i / n, a = v - .03, c = v + .03, d = u - .035, n0 = R.dir(-1, 0), P = [[a, lo(a)], [c, lo(c)], [c, hi(c)], [a, hi(a)]];
    end(k, d, -1, P, '#2a658a', 0);
    for (const [q, g] of [[a, -1], [c, 1]]) { const s = R.dir(0, g); k.poly([R.P(u, q, lo(q)), R.P(d, q, lo(q)), R.P(d, q, hi(q)), R.P(u, q, hi(q))], '#245a7c', 0, [s[0], 0, s[1]]); }
  }
}
function slopes(k, b, a0, a1, over = .42) {
  const m = (b.v0 + b.v1) / 2, half = (b.v1 - b.v0) / 2, fall = (b.top - b.eave) / half, y = b.eave - fall * over, far = k.lod === 2, q = far ? 0 : .17, s = b.top - fall * q, t = .07;
  for (const [v, g] of [[b.v0, -1], [b.v1, 1]]) {
    const e = v + g * over; sheet(k, [[a0, e, y], [a1, e, y], [a1, m + g * q, s], [a0, m + g * q, s]], slate, SURF.SLATE);
    if (k.lod === 2) continue;
    const f = g < 0 ? R.side([a1, v], [a0, v]) : R.side([a0, v], [a1, v]);
    slab(k, f, 0, f.L, 0, over + .06, y - .2, y + .02, gutter, { bottom: true });
  }
  if (!far) {
    for (const g of [-1, 1]) { const n = R.dir(0, g); k.poly([R.P(a0, m + g * q, s), R.P(a1, m + g * q, s), R.P(a1, m + g * q, s + t), R.P(a0, m + g * q, s + t)], cap, 0, [n[0], 0, n[1]]); sheet(k, [[a0, m + g * q, s + t], [a1, m + g * q, s + t], [a1, m, b.top + t], [a0, m, b.top + t]], cap); }
    end(k, a0, -1, [[m - q, s], [m + q, s], [m + q, s + t], [m, b.top + t], [m - q, s + t]], cap, 0);
    for (const v of [b.v0 - over, b.v1 + over]) beam(k, R.P(a0, v, y - .08), R.P(a0, m, b.top - .08), .22, gutter, { ends: true });
  }
  return (v, lift = 0) => b.top - Math.abs(v - m) * (b.top - b.eave) / half + lift;
}
function skylight(k, roof, u, v) {
  const w = .5, h = .72, up = .11, P = [[u - w, v - h], [u + w, v - h], [u + w, v + h], [u - w, v + h]].map(([a, c]) => [a, c, roof(c, up)]);
  if (k.lod === 2) return;
  sheet(k, P, '#6a6f70');
  if (!k.lod) { const q = [[u - w + .1, v - h + .12], [u + w - .1, v - h + .12], [u + w - .1, v + h - .12], [u - w + .1, v + h - .12]].map(([a, c]) => [a, c, roof(c, up + .03)]); sheet(k, q, '#46545d'); for (let i = 0; i < 4; i++) { const [a, b] = [P[i], P[(i + 1) % 4]], n = R.dir((a[0] + b[0]) / 2 - u, (a[1] + b[1]) / 2 - v); k.poly([R.P(a[0], a[1], a[2] - .14), R.P(b[0], b[1], b[2] - .14), R.P(...b), R.P(...a)], '#5b5f5f', 0, [n[0], 0, n[1]]); } }
}
const DOORS = { low: [30, 88], tall: [48.5, 109, 169.7, 212] };
function long(k, b, tall) {
  const L = b.u1 - b.u0, bay = L / Math.round(L / 3.03), far = k.lod === 2, near = !k.lod;
  sides(b).forEach((f, side) => {
    if (far) { row(k, f, 0, f.L, 0, tall ? 3.05 : b.eave, .9, 1, bay); if (tall) row(k, f, 0, f.L, 3.05, b.eave, .85, 1.7, bay); return; }
    row(k, f, 0, f.L, 0, 2, .92, .95, bay); pane(k, f, 0, f.L, 2, tall ? 3.3 : b.eave, granite, { d: 0, finish: stone });
    if (tall) { row(k, f, 0, f.L, 3.3, 5.7, .88, 1.68, bay); pane(k, f, 0, f.L, 5.7, b.eave, granite, { d: 0, finish: stone }); slab(k, f, 0, f.L, 0, .12, b.eave - .32, b.eave - .1, pale, { bottom: true }); }
    slab(k, f, 0, f.L, 0, .1, 0, .28, shade, { finish: stone });
    const doors = (side ? DOORS[tall ? 'tall' : 'low'] : []).map(s => (Math.round(s / bay - .5) + .5) * bay);
    for (const s of doors) { slab(k, f, s - .85, s + .85, 0, .15, 0, 2.3, pale, { finish: stone }); slab(k, f, s - .55, s + .55, .02, .22, .08, 2.02, timber); slab(k, f, s - .8, s + .8, 0, .55, 0, .08, pale); }
    if (!near) return;
    for (let i = 0; i < Math.round(f.L / bay); i++) {
      const s = bay * (i + .5); if (!doors.some(q => Math.abs(q - s) < .1)) { slab(k, f, s - .64, s + .64, 0, .09, .37, .52, pale); slab(k, f, s - .66, s + .66, 0, .05, 1.48, 1.72, pale); }
      if (tall) { slab(k, f, s - .62, s + .62, 0, .09, 3.51, 3.66, pale); slab(k, f, s - .64, s + .64, 0, .05, 5.34, 5.56, pale); }
    }
    for (let s = bay * 6; s < f.L - 4; s += bay * 12) beam(k, xyz(f, s, .14, b.eave - .2), xyz(f, s, .14, .2), .12, '#6b6f6c');
  });
}
function roofs(k) {
  const a = slopes(k, LOW, -.12, STEP), b = slopes(k, TALL, STEP - .12, JOIN), near = !k.lod;
  gableEnd(k, LOW, 0, -1, 0); boards(k, STEP, LOW, TALL);
  if (k.lod === 2) return;
  for (let i = 0; i < 7; i++) { skylight(k, a, 9 + i * 18.4, 3.2); skylight(k, a, 16 + i * 18.4, -3.2); }
  for (let i = 0; i < 12; i++) { skylight(k, b, 148 + i * 18.4, 3); skylight(k, b, 157 + i * 18.4, -3); }
  for (const [u0, f] of [[0, R.side([0, -W], [0, W])], [STEP, R.side([STEP, -W], [STEP, W])]]) {
    const y = u0 ? 5.9 : 2.5, m = W, r = u0 ? 1.7 : 1.5, n = near ? 12 : 6, arc = (q, d) => Array.from({ length: n + 1 }, (_, i) => xyz(f, m - Math.cos(i / n * Math.PI) * q, d, y + Math.sin(i / n * Math.PI) * q)), N = [f.n[0], 0, f.n[1]];
    if (u0) { k.poly(arc(r, .07), '#235a7d', 0, N); k.poly(arc(r - .09, .1), '#3f82a9', 0, N); continue; }
    k.poly(arc(r + .3, .05), pale, stone, N); k.poly(arc(r, .08), glass, 0, N); slab(k, f, m - r - .4, m + r + .4, 0, .16, y - .22, y, pale);
    if (near) for (const t of [.25, .5, .75]) beam(k, xyz(f, m, .1, y), xyz(f, m - Math.cos(t * Math.PI) * r, .1, y + Math.sin(t * Math.PI) * r), .07, timber);
    for (const s of [2.6, 12.2]) { slab(k, f, s - .7, s + .7, 0, .12, .5, 1.8, pale); slab(k, f, s - .5, s + .5, .02, .15, .66, 1.62, glass); } slab(k, f, m - 1.1, m + 1.1, 0, .14, 0, 2.2, pale, { finish: stone }); slab(k, f, m - .85, m + .85, .02, .18, 0, 2, timber);
  }
  for (const u of [262, 272, 291, 309, 318, 336]) {
    const h = 9.5; R.box(k, u - .7, u + .7, -.6, .6, h - .3, h + .75, '#8b9293'); sheet(k, [[u - .95, -.9, h + .72], [u + .95, -.9, h + .72], [u + .95, 0, h + 1.15], [u - .95, 0, h + 1.15]], '#a6acac'); sheet(k, [[u - .95, .9, h + .72], [u + .95, .9, h + .72], [u + .95, 0, h + 1.15], [u - .95, 0, h + 1.15]], '#a6acac');
    for (const g of [-1, 1]) end(k, u + g * .95, g, [[-.9, h + .72], [.9, h + .72], [0, h + 1.15]], '#8b9293', 0);
    if (near) k.poly([[-.95, -.9], [.95, -.9], [.95, .9], [-.95, .9]].map(([p, q]) => R.P(u + p, q, h + .72)), '#6f7576', 0, [0, -1, 0]);
  }
  const u = 214, v = 5.7, y = b(v), top = y + 1.75, back = (top - 9.5) / -((9.5 - 5.9) / W);
  end2(k, v, [[u - .8, y], [u + .8, y], [u + .8, y + .75], [u, top], [u - .8, y + .75]], slate); end2(k, v + .03, [[u - .5, y + .12], [u + .5, y + .12], [u + .5, y + .8], [u, y + 1.4], [u - .5, y + .8]], '#5b4a42');
  for (const g of [-1, 1]) { const e = u + g * .95, w = b(5.2) > 0 ? (9.5 - (y + .58)) / ((9.5 - 5.9) / W) : 0; sheet(k, [[e, v + .18, y + .58], [u, v + .18, top + .02], [u, back, top + .02], [e, w, y + .58]], ridge, SURF.SLATE); const n = R.dir(g, 0); k.poly([R.P(u + g * .8, v, y), R.P(u + g * .8, v, y + .75), R.P(u + g * .8, (9.5 - y - .75) / ((9.5 - 5.9) / W), y + .75)], slate, 0, [n[0], 0, n[1]]); }
  const q = 218, t = 3.4, z = b(t); end2(k, t, [[q - .55, z], [q + .55, z], [q, z + .6]], '#5f6566'); for (const g of [-1, 1]) sheet(k, [[q + g * .55, t, z], [q, t, z + .6], [q, (9.5 - z - .6) / ((9.5 - 5.9) / W), z + .6]], ridge);
}
const end2 = (k, v, pts, colour) => { const n = R.dir(0, 1); k.poly(pts.map(([u, y]) => R.P(u, v, y)), colour, 0, [n[0], 0, n[1]]); };
function window3(k, f, s, y, w, h, lip = true) {
  const d = -.3; pane(k, f, s - w / 2, s + w / 2, y, y + h, timber, { d });
  if (k.lod) { pane(k, f, s - w / 2 + .08, s + w / 2 - .08, y + .08, y + h - .08, glass, { d: d + .03 }); return; }
  for (const [a, b, c, e] of [[-w / 2 + .07, w / 2 - .07, .07, h / 2 - .03], [-w / 2 + .07, w / 2 - .07, h / 2 + .03, h - .07]]) { pane(k, f, s + a, s + b, y + c, y + e, glass, { d: d + .03 }); pane(k, f, s - .02, s + .02, y + c, y + e, timber, { d: d + .05 }); pane(k, f, s + a, s + b, y + (c + e) / 2 - .02, y + (c + e) / 2 + .02, timber, { d: d + .05 }); }
  if (lip) { slab(k, f, s - w / 2 - .14, s + w / 2 + .14, 0, .1, y - .17, y, pale, { bottom: true }); slab(k, f, s - w / 2 - .16, s + w / 2 + .16, 0, .04, y + h, y + h + .28, pale); }
}
function cells(k, f, edges, rows, colour = granite) {
  for (let i = 0; i < edges.length - 1; i++) for (const [y0, y1, w, y, h, skip] of rows) {
    const a = edges[i], b = edges[i + 1], s = (a + b) / 2;
    if (skip && skip.includes(i)) { pane(k, f, a, b, y0, y1, colour, { d: 0, finish: stone }); continue; }
    opening(k, f, a, b, y0, y1, { a: s - w / 2, b: s + w / 2, sill: y, top: y + h, depth: .3, colour, finish: stone }); window3(k, f, s, y, w, h);
  }
}
function quoins(k, f, s, g, y1, d = 0) { if (!k.lod) for (let i = 0, h = .56; h * (i + 1) <= y1; i++) { const w = i % 2 ? .55 : .85; slab(k, f, g > 0 ? s : s - w, g > 0 ? s + w : s, d, d + .05, h * i + .02, h * (i + 1) - .02, pale, { finish: stone }); } }
const STOREYS = [[0, 2.95, .95, .75, 1.05], [2.95, 6.3, 1, 3.65, 1.85], [6.3, 9.3, 1, 7.2, 1.45]];
function middle(k) {
  const far = k.lod === 2;
  slopes(k, MID, JOIN - .12, 388); gableEnd(k, MID, JOIN, -1, 0);
  sides(MID).forEach((f, side) => {
    if (far) { row(k, f, 0, f.L, 0, 3.2, .95, 1.2, f.L / 4); row(k, f, 0, f.L, 3.2, MID.eave, 1, 1.8, f.L / 4); return; }
    cells(k, f, [0, 1, 2, 3, 4].map(i => f.L * i / 4), [[0, 3.1, .95, .75, 1.05, side ? [1] : null], [3.1, MID.eave, 1, 3.7, 1.8]]);
    if (side) { const s = f.L * 1.5 / 4; slab(k, f, s - .95, s + .95, 0, .15, 0, 2.6, pale, { finish: stone }); slab(k, f, s - .65, s + .65, .02, .22, 0, 2.25, timber); }
    slab(k, f, 0, f.L, 0, .1, 0, .3, shade, { finish: stone }); quoins(k, f, side ? 0 : f.L, side ? 1 : -1, MID.eave - .3);
  });
}
function headHouse(k) {
  const [v0, v1] = FACE, far = k.lod === 2, near = !k.lod, ne = R.side([END, v1], [END, v0]), sw = R.side([HEAD, v0], [HEAD, v1]), nw = R.side([END, v0], [HEAD, v0]), se = R.side([HEAD, v1], [END, v1]);
  const c0 = v1 - 5.3, c1 = v1 - 17.7, m = (c0 + c1) / 2, out = .42, bay = R.side([END + out, c0], [END + out, c1]);
  pane(k, sw, 0, sw.L, 0, EAVE, granite, { d: 0, finish: stone });
  if (far) {
    for (const f of [ne, nw, se]) for (const [y0, y1, w, , h] of STOREYS) row(k, f, 0, f.L, y0, y1 > 9 ? EAVE : y1, w, h, f.L / 5);
  } else {
    for (const f of [nw, se]) { cells(k, f, [0, 1, 2, 3, 4, 5].map(i => f.L * i / 5), STOREYS); pane(k, f, 0, f.L, 9.3, EAVE, granite, { d: 0, finish: stone }); quoins(k, f, 0, 1, 9.1); quoins(k, f, f.L, -1, 9.1); }
    for (const [f, a, b, lone] of [[ne, 0, 5.3, true], [bay, 0, bay.L, false], [ne, 17.7, ne.L, true]]) {
      const e = lone ? [a, b] : [0, 4.4, 8, bay.L]; cells(k, f, e, [[2.95, 6.3, 1, 3.65, 1.85], [6.3, 9.3, 1, 7.2, 1.45]]); pane(k, f, a, b, 9.3, EAVE, granite, { d: 0, finish: stone });
      if (lone) { const s = (a + b) / 2; opening(k, f, a, b, 0, 2.95, { a: s - .78, b: s + .78, top: 2.42, depth: .35, colour: granite, finish: stone, back: timber }); slab(k, f, s - 1.05, s + 1.05, 0, .06, 2.42, 2.85, pale); if (near) { for (const q of [-.52, -.26, 0, .26, .52]) pane(k, f, s + q - .015, s + q + .015, .1, 2.38, '#2d2c2a', { d: -.33 }); slab(k, f, s - .95, s + .95, 0, .3, 0, .08, pale); } }
      else {
        const s = bay.L / 2; opening(k, f, 4.4, 8, 0, 2.95, { a: s - 1.3, b: s + 1.3, top: 2.72, depth: .5, colour: granite, finish: stone, back: timber }); cells(k, f, [0, 4.4], [STOREYS[0]]); cells(k, f, [8, bay.L], [STOREYS[0]]);
        for (const g of [-1, 1]) { slab(k, f, s + g * 1.58 - .26, s + g * 1.58 + .26, 0, .12, 0, 3.02, pale, { finish: stone }); slab(k, f, s + g * 1.62 - .14, s + g * 1.62 + .14, .12, .5, 2.72, 3.12, pale, { bottom: true }); }
        slab(k, f, s - 1.84, s + 1.84, 0, .14, 2.74, 3.12, pale, { bottom: true }); slab(k, f, s - 2.05, s + 2.05, 0, .72, 3.12, 3.36, pale, { bottom: true }); slab(k, f, s - 1.95, s + 1.95, 0, .55, 3.36, 3.46, shade); slab(k, f, s - 1.6, s + 1.6, 0, .45, 0, .1, pale);
        if (near) { for (let i = 0; i < 4; i++) for (const [y0, y1] of [[.25, 1], [1.1, 1.85], [1.95, 2.55]]) pane(k, f, s - 1.22 + i * .63, s - 1.22 + i * .63 + .5, y0, y1, y0 > 1 ? glass : '#383734', { d: -.47 }); pane(k, f, s - .025, s + .025, 0, 2.72, '#262523', { d: -.45 }); }
      }
    }
    for (const [v, g] of [[c0, 1], [c1, -1]]) { const n = R.dir(0, g); k.poly([R.P(END, v, 0), R.P(END + out, v, 0), R.P(END + out, v, EAVE), R.P(END, v, EAVE)], granite, stone, [n[0], 0, n[1]]); }
    quoins(k, ne, 0, 1, 9.1); quoins(k, ne, ne.L, -1, 9.1); quoins(k, bay, 0, 1, 9.1); quoins(k, bay, bay.L, -1, 9.1);
    for (const f of [nw, se, ne, sw]) if (f !== sw) slab(k, f, 0, f.L, 0, .1, 0, .34, shade, { finish: stone });
    slab(k, bay, 0, 4.5, 0, .1, 0, .34, shade, { finish: stone }); slab(k, bay, 7.9, bay.L, 0, .1, 0, .34, shade, { finish: stone });
  }
  const o = .55, y = EAVE + .1, T = [392.4, 395.6, -4.2, 1.9], A = [HEAD - o, v0 - o, y], B = [END + o, v0 - o, y], C = [END + o, v1 + o, y], D = [HEAD - o, v1 + o, y], a = [T[0], T[2], CREST], b = [T[1], T[2], CREST], c = [T[1], T[3], CREST], d = [T[0], T[3], CREST];
  for (const q of [[A, B, b, a], [B, C, c, b], [C, D, d, c], [D, A, a, d]]) sheet(k, q, slate, SURF.SLATE);
  sheet(k, [a, b, c, d], ridge);
  const apex = 12.25, back = END + o - (apex - y) / (CREST - y) * (END + o - T[1]), F = END + out;
  end(k, F, 1, [[c1, EAVE], [c0, EAVE], [m, apex - .3]], pale);
  for (const [v, g] of [[c0, 1], [c1, -1]]) sheet(k, [[F + .5, v + g * .5, y - .02], [F + .5, m, apex], [back, m, apex], [END + o, v + g * .5, y - .02]], slate, SURF.SLATE);
  if (far) return;
  for (const [p, q] of [[A, a], [B, b], [C, c], [D, d], [a, b], [b, c], [c, d], [d, a]]) beam(k, R.P(...p), R.P(...q), .2, ridge);
  const lip = (f, s0, s1, x = 0) => { slab(k, f, s0, s1, 0, .2 + x, EAVE - .42, EAVE - .16, pale, { bottom: true }); slab(k, f, s0 - .3, s1 + .3, 0, .5 + x, EAVE - .16, EAVE + .1, pale, { bottom: true }); };
  lip(nw, 0, nw.L); lip(se, 0, se.L); lip(sw, 0, sw.L); lip(ne, 0, 5.1); lip(ne, 17.9, ne.L); lip(bay, .1, bay.L - .1);
  for (const f of [nw, se]) slab(k, f, -.5, f.L + .5, .5, .66, EAVE - .02, EAVE + .14, gutter, { bottom: true });
  const s = bay.L / 2;
  for (const g of [-1, 1]) { const P = (q, z, w) => xyz(bay, s + g * q, w, z), hi = apex - .02, e = s + .5, lo = y - .02, t = e * (1 - .42 / (hi - lo)); k.poly([P(t, lo, .52), P(0, hi - .42, .52), P(0, hi, .52), P(e, lo, .52)], pale, 0, [bay.n[0], 0, bay.n[1]]); k.poly([P(t, lo, 0), P(0, hi - .42, 0), P(0, hi - .42, .52), P(t, lo, .52)], pale, 0, [0, -1, 0]); }
  if (!near) return;
  for (const [f, q] of [[ne, .25], [ne, ne.L - .25], [se, 9.4], [nw, 9.4]]) beam(k, xyz(f, q, .16, EAVE - .4), xyz(f, q, .16, .2), .12, '#6b6f6c');
  escape(k, nw);
}
function escape(k, f) {
  const c = '#2c2c2b', P = (s, d, y) => xyz(f, s, d, y), s0 = 7.2, s1 = 11.8;
  for (const y of [3.35, 6.9]) {
    slab(k, f, s0, s1, .1, 1.15, y - .06, y, c, { bottom: true });
    for (const h of [.5, 1]) for (const [a, b] of [[[s0, 1.12], [s1, 1.12]], [[s0, .1], [s0, 1.12]], [[s1, .1], [s1, 1.12]]]) beam(k, P(...a, y + h), P(...b, y + h), .045, c);
    for (let i = 0; i <= 4; i++) beam(k, P(s0 + (s1 - s0) * i / 4, 1.12, y), P(s0 + (s1 - s0) * i / 4, 1.12, y + 1), .045, c);
    for (const s of [s0 + .2, s1 - .2]) beam(k, P(s, 1.1, y - .05), P(s, .02, y - .95), .06, c);
  }
  for (const d of [.35, .9]) beam(k, P(s0 + .9, d, 3.35), P(s1 - .9, d, 6.9), .07, c);
  for (let i = 1; i < 12; i++) { const t = i / 12, s = s0 + .9 + (s1 - s0 - 1.8) * t; slab(k, f, s - .13, s + .13, .35, .9, 3.35 + 3.55 * t - .03, 3.35 + 3.55 * t, c); }
}
function fence(k) {
  const f = front(at(...FENCE[1]), at(...FENCE[0])), n = 82, step = (f.L - .6) / n, H = 3.05, far = k.lod === 2;
  for (let i = 0; i <= n; i++) {
    const s = .3 + step * i, w = .29;
    if (far) { for (const d of [w, -w]) k.poly([xyz(f, s - w, d, 0), xyz(f, s + w, d, 0), xyz(f, s + w, d, H), xyz(f, s - w, d, H)], pale, stone, [f.n[0] * d, 0, f.n[1] * d]); continue; }
    slab(k, f, s - w, s + w, -w, w, 0, H, pale, { finish: SURF.WORN });
  }
  if (far) return;
  for (let i = 0; i < n; i++) {
    const a = .3 + step * i + .29, b = .3 + step * (i + 1) - .29;
    slab(k, f, a, b, -.16, .16, 0, .32, shade, { finish: stone });
    for (const y of [.55, 2.35]) for (const d of [.035, -.035]) pane(k, f, a, b, y, y + .07, iron, { d });
    if (k.lod) continue;
    const m = 16; for (let j = 1; j < m; j++) { const s = a + (b - a) * j / m; for (const g of [1, -1]) k.poly([xyz(f, s - .018, g * .02, .32), xyz(f, s + .018, g * .02, .32), xyz(f, s + .018, g * .02, 2.68), xyz(f, s - .018, g * .02, 2.68)], iron, 0, [f.n[0] * g, 0, f.n[1] * g]); }
  }
}
export const ropewalk = [
  { name: 'Ropewalk', home: HOME, outline: [ring(0, JOIN, -W, W), ring(JOIN, HEAD, MID.v0, MID.v1), ring(HEAD, END, ...FACE)], walls: [FENCE.map(p => at(...p))], height: 13.3, wide: true, ghost: true, error: [.12, .7, 3], build: k => { long(k, LOW, false); long(k, TALL, true); roofs(k); middle(k); headHouse(k); fence(k); } }
];

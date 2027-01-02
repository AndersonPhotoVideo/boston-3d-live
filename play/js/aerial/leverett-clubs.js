import { SURF, inset, inside } from './kit.js';
import { frame, quad, slab as block, tone } from './cambridge-parts.js';
import { merged } from './seaport-street-parts.js';
import { BARE, PAINTED, face, flatRoof, solid } from './leverett-parts.js';
import { leverettIslands, seams } from './leverett-islands.js';

const NAVY = '#33435a', DEEP = '#28364a', SLATE = '#6a6f78', MIXED = '#505b6b', WHITE = '#e4e3dc', GREY = '#a6a49c', STUCCO = '#b5b2a8', BRICK = '#87503f', DARK = '#25282a';
const pairs = a => a.reduce((r, v, i) => i % 2 ? r : [...r, [v, a[i + 1]]], []);
const WEST = pairs([-414.4, 314.5, -410.5, 298.4, -429.2, 293.6, -422.4, 269.4, -397.8, 276, -407.5, 311.4, -389.8, 316.5, -391.4, 320.8]);
const LINK = pairs([-410.7, 323.1, -393.3, 328.2, -395.6, 335.4, -413.1, 330.4]);
const EAST = pairs([-400.3, 351.8, -426.3, 344.4, -422.7, 332, -414.2, 334.4, -413.1, 330.4, -395.6, 335.4]);
const POOL = pairs([-455.8, 314.4, -457.4, 314.2, -456.6, 310.6, -454.9, 311, -453.9, 307.2, -451.7, 307.6, -450.8, 303.8, -449.2, 304.2, -447.8, 300.5, -446.1, 300.8, -445.1, 297, -443.2, 297.5, -442.1, 293.5, -440.2, 294.1, -439.1, 290, -437.1, 290.4, -435.7, 286.7, -434.3, 287.2, -433.5, 284.1, -427, 285.6, -429.2, 293.6, -410.5, 298.4, -414.4, 314.5, -391.4, 320.8, -393.3, 328.2, -410.7, 323.1, -414.2, 334.4, -422.7, 332, -424.4, 338, -448.2, 329.5, -450.7, 324.5, -450.1, 323.7, -452, 321.3, -451.9, 320.4, -453.2, 320, -452.9, 319.1, -454.3, 318.8, -453.9, 317.5, -454.8, 317.3, -454.7, 315.8, -456, 315.6]);
const YARD = pairs([-408, 262.9, -401.6, 259.6, -399.9, 262.9, -406.2, 266.2]);
const H = 7.9, MID = 4, LOW = 4.5, BOARD = .65;
const LIT = [-5, -8, -14, -16, -17, -19, -28, -30, -37, -45, -52, -54, -55, -56], DIM = [-1, -2, -4, -7, -10, -11, -12, -15, -18, -20, -21, -22, -23, -24, -25, -26];

const faces = ring => ring.map((a, i) => {
  const b = ring[(i + 1) % ring.length], f = frame(a, b), m = [(a[0] + b[0]) / 2 + f.n[0] * .08, (a[1] + b[1]) / 2 + f.n[1] * .08];
  return inside(m, ring) ? frame(b, a) : f;
});
const shared = (f, rings) => { const m = [(f.a[0] + f.b[0]) / 2 + f.n[0] * .3, (f.a[1] + f.b[1]) / 2 + f.n[1] * .3]; return rings.some(r => inside(m, r)); };

const slab = (k, f, a, b, c, d, e, g, colour, o) => block(k, f, a, b, c, d, e, g, colour, { ...PAINTED, ...o });
const home = ([x, z], y) => { const h = Math.abs(Math.sin(x * 12.9898 + z * 78.233 + y * 37.719) * 43758.5453) % 1, s = h < .42 ? LIT : DIM; return s[Math.floor(h * 997) % s.length]; };
const pane = (k, f, a, b, y0, y1, o, bay = b - a) => k.wall(f.p(a, o), f.p(b, o), y0, y1, { wall: WHITE, finish: SURF.PAINT, glass: '#3a4a55', refl: .3, bay, floor: y1 - y0, win: [.97, .98], recess: .04, bars: [0, 0], seed: home(f.p((a + b) / 2), y0) });
function boards(k, f, y0, y1, wall, t0 = 0, t1 = f.L) {
  const b = k.batches.body, from = b.s.length;
  k.wall(f.p(t0), f.p(t1), y0, y1, face(wall, SURF.CLAPBOARD));
  for (let i = from; i < b.s.length; i++) b.u[i * 2 + 1] *= BOARD;
}

function window(k, f, t, w, y, h, trim = WHITE) {
  const n = [f.n[0], 0, f.n[1]];
  if (k.lod) { const m = .14; quad(k, [f.at(t - w / 2 - m, .03, y - m), f.at(t + w / 2 + m, .03, y - m), f.at(t + w / 2 + m, .03, y + h + m), f.at(t - w / 2 - m, .03, y + h + m)], [tone(k, trim)], n, SURF.PAINT); return pane(k, f, t - w / 2, t + w / 2, y, y + h, .06); }
  for (const [a, b, c, d] of [[t - w / 2 - .11, t - w / 2, y - .11, y + h + .11], [t + w / 2, t + w / 2 + .11, y - .11, y + h + .11], [t - w / 2, t + w / 2, y + h, y + h + .11], [t - w / 2, t + w / 2, y - .11, y]]) slab(k, f, a, b, c, d, 0, .09, trim, { left: a < t - w / 2, right: b > t + w / 2 });
  pane(k, f, t - w / 2, t + w / 2, y, y + h, .025);
  slab(k, f, t - w / 2, t + w / 2, y + h * .36 - .03, y + h * .36 + .03, .02, .06, trim, { left: false, right: false });
}

function storeys(k, f, hidden) {
  const L = f.L, n = Math.max(1, Math.round(L / 3.05)), w = L / n, base = hidden ? LOW : .9;
  if (!hidden) { k.wall(f.a, f.b, 0, .9, face(GREY, SURF.CONCRETE)); }
  if (k.lod > 1 || n < 4) boards(k, f, base, H, k.lod > 1 && n > 3 ? MIXED : NAVY);
  else {
    let from = 0;
    for (let i = 1; i < n - 1; i++) { boards(k, f, base, H, NAVY, from, i * w); boards(k, f, base, H, SLATE, i * w, from = (i + 1) * w - .5); }
    boards(k, f, base, H, NAVY, from, L);
  }
  if (k.lod > 1) { const n = [f.n[0], 0, f.n[1]], y = (a, b) => quad(k, [f.at(0, .06, a), f.at(L, .06, a), f.at(L, .06, b), f.at(0, .06, b)], [tone(k, WHITE)], n, SURF.PAINT); y(H - .5, H + .12); if (!hidden) y(MID - .2, MID + .2); return; }
  const band = (y0, y1, o, c = WHITE) => slab(k, f, -o, L + o, y0, y1, 0, o, c);
  band(H - .5, H + .12, .16); if (!hidden) { band(MID - .2, MID + .2, .12); band(.82, 1.02, .1); }
  if (L < 1.2) return;
  for (const t of [.08, L - .08]) slab(k, f, t - .18, t + .18, base, H - .5, 0, .1, WHITE, { top: false, bottom: false, left: !k.lod, right: !k.lod });
  for (let i = 1; i < n; i++) if (!k.lod) slab(k, f, i * w - .075, i * w + .075, base, H - .5, 0, .08, WHITE, { top: false, bottom: false });
  for (let i = 0; i < n; i++) {
    const t = (i + .5) * w;
    if (w < 1.5) continue;
    if (!hidden) window(k, f, t, i % 3 === 1 ? 1.5 : .72, 1.45, 2, WHITE);
    window(k, f, t, i % 3 === 1 ? 1.5 : .72, hidden ? 5.1 : 4.75, hidden ? 1.9 : 2.2, WHITE);
  }
}

function terrace(k) {
  const f = faces(WEST)[3], a = 9.6, b = 16.2, y = MID + .2;
  if (k.lod > 1) return;
  slab(k, f, a, b, y - .1, y + .1, 0, 1.5, WHITE); slab(k, f, a, b, H - .35, H - .12, 0, 1.5, WHITE);
  for (const t of [a + .09, (a + b) / 2, b - .09]) { slab(k, f, t - .09, t + .09, 0, y - .1, 1.3, 1.48, WHITE, { rear: true, top: false }); slab(k, f, t - .09, t + .09, y + .1, H - .35, 1.3, 1.48, WHITE, { rear: true, top: false }); }
  slab(k, f, a, b, y + 1.02, y + 1.1, 1.36, 1.44, WHITE, { rear: true });
  pane(k, f, a + .2, b - .2, y + .1, H - .5, .12, (b - a - .4) / 3);
  const gap = k.lod ? .66 : k.mobile ? .44 : .2;
  for (let t = a + gap; t < b; t += gap) slab(k, f, t - .018, t + .018, y + .1, y + 1.02, 1.38, 1.42, WHITE, { rear: true, top: false, bottom: false });
}

function patio(k) {
  for (const [i, a, b, d] of [[3, 2, 8.6, 2.3], [2, 3, 11, 2], [2, 13.4, 22, 2]]) {
    const f = faces(WEST)[i], c = [f.p(a), f.p(b), f.p(b, d), f.p(a, d)];
    if (b > f.L) continue;
    for (const g of [frame(c[3], c[2]), frame(c[0], c[3]), frame(c[2], c[1])]) {
      const n = Math.max(1, Math.round(g.L / 2.2)), w = g.L / n;
      slab(k, g, 0, g.L, 0, 1.55, -.16, 0, STUCCO, { finish: SURF.CONCRETE, rear: true }); slab(k, g, -.04, g.L + .04, 1.55, 1.64, -.2, .04, WHITE, { rear: true });
      for (let j = 0; j < n; j++) slab(k, g, j * w + .22, (j + 1) * w - .22, .45, 1.35, 0, .035, WHITE);
    }
  }
}

function plant(k) {
  const at = (x, z, w, d, h, c, rot = .27) => k.box(x, z, w, d, H, H + h, c, { rot, ...PAINTED });
  at(-411.6, 281.4, 5.6, 3.4, 1.7, '#9ea3a4'); at(-404.8, 288.6, 2.4, 2.2, 1.2, '#b4b8b8'); at(-414.6, 289.4, 3, 2, 1.1, '#8d9394'); at(-409, 342, 5, 3, 1.6, '#9ea3a4'); at(-398.6, 314.4, 2.2, 1.8, 1, '#b4b8b8');
  if (k.lod) return;
  for (const [x, z] of [[-406.2, 283.6], [-413, 296.2], [-417.8, 284.6], [-414, 340.2], [-403.8, 346]]) k.cyl(x, z, .34, .34, H, H + .7, '#a9adad', { seg: 8, ...BARE });
}

const UNITS = [[-430.4, 306, 4.2, 2.6, 1.5, '#9ea3a4'], [-439.6, 317.6, 3, 2.2, 1.2, '#b4b8b8']];
const LIGHTS = [[-441, 308.6], [-437.1, 309.7], [-421.6, 318.4], [-417.7, 319.5]];
const VENTS = [[-446.6, 314.6], [-433.6, 297.4], [-424.6, 300.6], [-430, 324], [-419.4, 326.6], [-402.6, 322.2], [-444.4, 325]];
function hall(k) {
  const far = k.lod > 0, edge = inset(POOL, .28), field = inset(POOL, .62);
  for (const [x, z, w, d, h, c] of UNITS) k.box(x, z, w, d, LOW, LOW + h, c, { rot: .27, ...PAINTED });
  if (!far) edge.forEach((a, i) => { const j = (i + 1) % edge.length, y = LOW + .03; quad(k, [[a[0], y, a[1]], [edge[j][0], y, edge[j][1]], [field[j][0], y, field[j][1]], [field[i][0], y, field[i][1]]], [tone(k, '#686761')], [0, 1, 0], SURF.MEMBRANE); });
  seams(k, field, .27, far ? 6.2 : 3.1, LOW + .05, { colour: '#6f6e68', axes: [1], wide: .05, finish: SURF.MEMBRANE });
  if (far) return;
  seams(k, field, .27, 12.4, LOW + .05, { colour: '#6f6e68', axes: [0], wide: .05, finish: SURF.MEMBRANE });
  for (const [x, z, w, d] of UNITS) k.box(x, z, w + .5, d + .5, LOW, LOW + .22, '#6d6c67', { rot: .27, finish: SURF.MEMBRANE });
  for (const [x, z] of LIGHTS) { k.box(x, z, 2.2, 1.5, LOW, LOW + .3, WHITE, { rot: .27, ...PAINTED }); k.box(x, z, 1.9, 1.2, LOW + .3, LOW + .4, '#aebbc0', { rot: .27, ...PAINTED }); }
  for (const [x, z] of VENTS) { k.cyl(x, z, .2, .2, LOW, LOW + .6, '#a9adad', { seg: 8, cap: false, ...BARE }); k.cyl(x, z, .36, .3, LOW + .6, LOW + .78, '#c2c6c6', { seg: 8, ...BARE }); }
}

function yard(k) {
  const o = { finish: SURF.BRICK };
  if (k.lod > 1) return solid(k, YARD, 0, 2.7, BRICK, SURF.BRICK, '#4c4a46', SURF.CONCRETE);
  k.cap(YARD, .06, '#7e7b74', SURF.CONCRETE);
  for (const f of faces(YARD)) {
    const n = Math.max(1, Math.round(f.L / 2.3)), w = f.L / n;
    slab(k, f, 0, f.L, 0, .7, -.3, 0, BRICK, { ...o, rear: true }); slab(k, f, 0, f.L, 2.45, 2.75, -.3, 0, BRICK, { ...o, rear: true }); slab(k, f, -.04, f.L + .04, 2.75, 2.85, -.34, .04, '#b4afa4', { rear: true, finish: SURF.CONCRETE });
    for (let i = 0; i <= n; i++) { const t = Math.min(f.L - .2, Math.max(.2, i * w)); slab(k, f, t - .2, t + .2, .7, 2.45, -.3, 0, BRICK, { ...o, rear: true, top: false, bottom: false }); }
    for (let t = .5; t < f.L - .4; t += k.lod ? .9 : .2) slab(k, f, t - .025, t + .025, .7, 2.45, -.17, -.12, DARK, { rear: true, top: false, bottom: false, ...BARE });
  }
  k.box(-404, 263, 2.6, 1.5, .06, 1.9, '#6f7a70', { rot: -.48, ...PAINTED });
}

function build(k) {
  const all = [WEST, LINK, EAST, POOL];
  for (const ring of [WEST, LINK, EAST]) {
    for (const f of faces(ring)) { const near = shared(f, all.slice(0, 3).filter(r => r !== ring)); if (!near) storeys(k, f, shared(f, [POOL])); }
    flatRoof(k, ring, H, { floor: '#7c7d7a', wall: WHITE, height: .5, thick: .25, coping: WHITE });
  }
  for (const f of faces(POOL)) {
    if (shared(f, [WEST, LINK, EAST])) continue;
    boards(k, f, 0, LOW, f.L > 3 ? NAVY : DEEP);
    if (k.lod > 1) continue;
    slab(k, f, -.12, f.L + .12, LOW - .4, LOW + .1, 0, .12, WHITE);
    if (f.L < 3.2) continue;
    for (const t of [.06, f.L - .06]) slab(k, f, t - .14, t + .14, 0, LOW - .4, 0, .08, WHITE, { top: false, bottom: false });
    window(k, f, f.L / 2, Math.min(2.2, f.L - 1.2), .7, 2.7);
  }
  flatRoof(k, POOL, LOW, { floor: '#8b8a84', wall: WHITE, height: .5, thick: .28, coping: WHITE });
  if (k.lod < 2) { terrace(k); plant(k); hall(k); }
  if (!k.lod) patio(k);
  yard(k);
}

export const leverettCircle = [...leverettIslands, {
  name: 'The Clubs at Charles River Park', home: 'zakim', wide: true, ghost: true, height: 9.6, error: [.1, .6, 2.6],
  outline: [WEST, LINK, EAST, POOL, YARD], build: k => merged(k, () => build(k)),
}];

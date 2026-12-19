// Prudential Center and Copley Place. Coordinates: the 'backbay' district.
// Every footprint below was traced on the MassGIS overhead photo (python _tools/topdown.py backbay x z width).
import { SURF, PROFILE, inset, obb, rect, circle, tidy } from './kit.js';

import { LANDMARKS } from '../landmarks-data.js';

export const prudential = [];

// ---------- helpers local to this file ----------
const P3 = (p, y) => [p[0], y, p[1]];
// Horizontal ledge between two rings of equal length (a roof of a setback, the top of a slab edge).
function ledge(k, outer, inner, y, colour, finish = 0) {
  const o = tidy(outer), i = tidy(inner), n = o.length;
  for (let a = 0; a < n; a++) { const b = (a + 1) % n; k.poly([P3(o[a], y), P3(o[b], y), P3(i[b], y), P3(i[a], y)], colour, finish, [0, 1, 0]); }
}
// Plain wall (one colour) all the way round a ring.
function skin(k, ring, y0, y1, colour, finish = 0) {
  const r = tidy(ring);
  r.forEach((p, i) => k.wall(p, r[(i + 1) % r.length], y0, y1, finish ? { wall: colour, finish, blank: true } : colour));
}
// Facade all the way round a ring; spec may be a function (wallIndex) => spec.
function face(k, ring, y0, y1, spec) {
  const r = tidy(ring);
  r.forEach((p, i) => k.wall(p, r[(i + 1) % r.length], y0, y1, typeof spec === 'function' ? spec(i) : spec, 0, i + 1));
}
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
// Horizontal ledge strips (real geometry) round a ring, one per storey: front face and top face, proud of the wall by `out`.
function ledges(k, ring, y0, y1, every, { out = .3, h = .5, colour = '#a39683', skip = 1 } = {}) {
  if (k.lod > 1) return;
  const r = tidy(ring), step = every * skip * (k.lod ? 2 : 1);
  for (let y = y0; y + h < y1; y += step) r.forEach((a, i) => {
    const b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, n = [-dz / L, dx / L];
    const A = [a[0] + n[0] * out, y, a[1] + n[1] * out], B = [b[0] + n[0] * out, y, b[1] + n[1] * out];
    k.poly([A, B, [B[0], y + h, B[2]], [A[0], y + h, A[2]]], colour, 0, [n[0], 0, n[1]]);
    k.poly([[A[0], y + h, A[2]], [B[0], y + h, B[2]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]], colour, 0, [0, 1, 0]);
  });
}

// ---------- 1. Prudential Tower ----------
// 52 storeys, 228 m to the roof, 277 m with the mast. Real facts: 4 mechanical bands, a dark slot under the crown,
// the observation-deck band (Top of the Hub / Skywalk) with PRUDENTIAL in cream letters on charcoal on all four faces.
const PRU = [[-484.2, 192.0], [-432.9, 188.6], [-428.8, 243.4], [-479.4, 247.0]];
const PRU_BANDS = [45.5, 87.5, 129.5, 171.5];        // bottom of each mechanical (louvre) storey, 4 m tall
const SHAFT = { wall: '#a4afa7', glass: '#536978', refl: .54, bay: 1.9, floor: 4.1, win: [.9, .5], recess: .2, bars: [0, 0] };   // sage spandrels, dark glass, mullions are real fins
const LOBBY = { wall: '#77797a', glass: '#3a4954', refl: .35, bay: 5.6, floor: 4.75, win: [.86, .9], recess: .4, bars: [1, 0] };
const GLASS_BAND = { wall: '#4a4e4e', glass: '#2c4350', refl: .4, bay: 1.9, floor: 4, win: [.92, .86], recess: .15, bars: [0, 0] };
const CREAM = '#aaa595', MULLION = '#626c6d';
const TOP = 228.6, SHAFT_TOP = 210.6;

// Letters sit directly on the glass band: no board behind them.
function prudentialLetters(ctx, W, H) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#ece4b8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(H * .8)}px Georgia, "Times New Roman", serif`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(H * .2)}px`;
  ctx.fillText('PRUDENTIAL', W / 2 + H * .1, H * .54);
}
// Underside of an overhang, facing down (the lit soffit).
function soffit(k, outer, inner, y, colour) {
  const o = tidy(outer), i = tidy(inner), n = o.length;
  for (let a = 0; a < n; a++) { const b = (a + 1) % n; k.poly([P3(o[a], y), P3(o[b], y), P3(i[b], y), P3(i[a], y)], colour, 0, [0, -1, 0]); }
}
// Real projecting mullions round a ring: bay-spaced, running from y0 to y1.
function mullions(k, ring, y0, y1, every, o = {}) {
  if (k.lod > 1) return;
  const r = tidy(ring);
  r.forEach((p, i) => k.fins(p, r[(i + 1) % r.length], y0, y1, { every: every * (k.lod ? 2 : 1), w: k.lod ? .3 : .15, out: .2, colour: MULLION, ...o }));
}
// Open lattice mast: four slanted legs, square rings and X braces, red and white panels.
function lattice(k, x, z, y0, y1, w0, w1, panels, red = '#b4452f', white = '#d9d6cc') {
  const lod = k.lod, T = .2;
  const at = (t) => { const w = (w0 + (w1 - w0) * t) / 2, y = y0 + (y1 - y0) * t; return [w, y]; };
  const C = (w, s, c) => [x + (c ? w : -w) * (s ? 1 : 1), z];                       // unused helper kept simple
  const corners = w => [[x - w, z - w], [x + w, z - w], [x + w, z + w], [x - w, z + w]];
  const bar = (a, b, col) => { // thin crossed quads between two 3D points
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1;
    for (const [ox, oz] of [[T, 0], [0, T]]) k.poly([[a[0] - ox, a[1], a[2] - oz], [a[0] + ox, a[1], a[2] + oz], [b[0] + ox, b[1], b[2] + oz], [b[0] - ox, b[1], b[2] - oz]], col, 0, [oz, 0, -ox].map((v, i) => v), true);
  };
  for (let i = 0; i < panels; i++) {
    const [wa, ya] = at(i / panels), [wb, yb] = at((i + 1) / panels), col = i % 2 ? white : red;
    const A = corners(wa), B = corners(wb);
    for (let c = 0; c < 4; c++) bar([A[c][0], ya, A[c][1]], [B[c][0], yb, B[c][1]], col);   // legs
    if (lod > 0) continue;
    for (let c = 0; c < 4; c++) { const d = (c + 1) % 4;
      bar([A[c][0], ya, A[c][1]], [A[d][0], ya, A[d][1]], col);                              // ring
      bar([A[c][0], ya, A[c][1]], [B[d][0], yb, B[d][1]], col);                              // brace
    }
  }
}
function tower(k) {
  const lod = k.lod, S = inset(PRU, .9), G = inset(PRU, .35 + .0), recess = inset(S, 1.0), louvre = inset(S, .35);
  face(k, S, 0, 9.5, LOBBY);
  let y = 9.5;
  for (const b of PRU_BANDS) {
    face(k, S, y, b, SHAFT); mullions(k, S, y, b, 1.9);
    skin(k, louvre, b, b + 4, '#565b5d');
    ledge(k, S, louvre, b, '#6f7773');
    y = b + 4;
  }
  face(k, S, y, SHAFT_TOP, SHAFT); mullions(k, S, y, SHAFT_TOP, 1.9);
  // dark recessed slot, then the overhanging lower slab with its lit soffit
  skin(k, recess, SHAFT_TOP, 213.6, '#24282a');
  ledge(k, S, recess, SHAFT_TOP, '#59605d');
  soffit(k, PRU, recess, 213.6, '#b9ad8c');
  skin(k, PRU, 213.6, 218.6, CREAM);
  ledge(k, PRU, G, 218.6, '#a39d8d');
  // glass observation band, then the roof slab
  face(k, G, 218.6, 226.6, GLASS_BAND);
  soffit(k, PRU, G, 226.6, '#b3a787');
  skin(k, PRU, 226.6, TOP, CREAM);
  k.roof(inset(PRU, .05), TOP, { floor: '#6c6a63', wall: '#b1ab9b', height: .9, thick: .28 });
  // PRUDENTIAL on all four faces, straight on the glass, two thirds of the face wide
  const r = tidy(G);
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L], m = mid(p, q);
    k.sign(m[0] + n[0] * .06, 223.3, m[1] + n[1] * .06, L * .66, 3.1, n, prudentialLetters, { glow: .3, px: 1024 });
  });
  roofPlant(k);
}

function roofPlant(k) {
  const y = TOP, lod = k.lod;
  const unit = (x, z, w, d, h) => {
    k.box(x, z, w, d, y, y + h, '#8a867c', { rot: .06 });
    if (lod < 2) k.cyl(x, z, Math.min(w, d) * .36, Math.min(w, d) * .36, y + h, y + h + .1, '#3b3a36', { seg: 12 });
  };
  for (const [x, z] of [[-471, 206.6], [-464.8, 206.4], [-458.4, 206.2]]) unit(x, z, 5.4, 5.4, 2.6);
  for (const [x, z] of [[-471, 231.2], [-463.6, 230.3], [-456.8, 230.2]]) unit(x, z, 5.4, 5.4, 2.6);
  k.box(-442.8, 218.6, 5.6, 21.4, y, y + 3.2, '#9d9a90', { rot: .06 });                  // east penthouse
  if (lod < 2) {
    k.box(-458.4, 218.6, 4.4, 8, y, y + 4, '#b8b3a6', { rot: .06 });                      // mast base house
    for (let i = 0; i < 7; i++) k.box(-469 + i * 2.9, 198.6, 2, 1.6, y, y + 1.4, '#a09d94', { rot: .06 });
  }
  if (lod === 0) {   // dishes and whips on the slab edge (DSC03973 close-up)
    const dish = (x, z, rr) => { k.cyl(x, z, .1, .1, y, y + 1.1, '#8d9193', { seg: 4 }); k.dome(x, z, rr, y + 1.0, rr * .55, '#e7e8e4', { seg: 10, rings: 2 }); };
    for (const [x, z, rr] of [[-480.5, 193.5, .9], [-476, 193.2, .7], [-470.5, 193, .9], [-452, 192.8, .75], [-446.5, 192.6, .7], [-440.5, 192.4, .6], [-482.5, 220, .8], [-482.8, 232, .7]]) dish(x, z, rr);
  }
  // main mast: open red/white lattice, then a slender pole to 277 m
  const mx = -458.4, mz = 218.6;
  if (lod < 2) {
    lattice(k, mx, mz, y + 4, y + 30, 3.4, 1.4, lod ? 4 : 10);
    k.cyl(mx, mz, 1.0, .8, y + 30, y + 33, '#c64a31', { seg: 6 });
    k.cyl(mx, mz, .55, .22, y + 33, 277, '#d7d5cd', { seg: 6 });
    for (let i = 0; i < 5; i++) k.cyl(mx, mz, .6, .6, y + 40 + i * 1.7 * 5, y + 44 + i * 8.5, i % 2 ? '#d7d5cd' : '#b4452f', { seg: 6 });
    // second, shorter antenna near the east roof edge (dusk photo)
    lattice(k, -438.2, 207.6, y + 1, y + 16, 1.6, .7, lod ? 3 : 6);
    k.cyl(-438.2, 207.6, .3, .12, y + 16, y + 40, '#c9c9c4', { seg: 5 });
  } else {
    k.cyl(mx, mz, 1.7, 1.0, y + 4, y + 22, '#b4452f', { seg: 5 });
    k.cyl(mx, mz, .55, .18, y + 22, 277, '#d7d5cd', { seg: 4 });
    k.cyl(-438.2, 207.6, .9, .12, y + 1, y + 40, '#c9c9c4', { seg: 4 });
  }
}

prudential.push({
  name: 'Prudential Tower', home: 'backbay', outline: [PRU], height: 277, replaces: 'prudential-tower',
  build: k => tower(k), error: [.25, 1.2, 4],
});

// ---------- shared roof pieces ----------
const GLASS = '#7d9b96', GLASS_PALE = '#9bb5b0', FRAME = '#e4e7e6';
const unit3 = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
// Glass gable roof along a->b, eaves at y0, ridge at y1, white ribs every `every` metres.
function gable(k, a, b, hw, y0, y1, { every = 4, glass = GLASS, frame = FRAME, ends = true } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], h = y1 - y0;
  const P = (t, s, y) => [a[0] + u[0] * t + n[0] * s, y, a[1] + u[1] * t + n[1] * s];
  for (const s of [-1, 1]) {
    const N = [n[0] * s * h, hw, n[1] * s * h];
    k.poly([P(0, s * hw, y0), P(L, s * hw, y0), P(L, 0, y1), P(0, 0, y1)], glass, 0, N, false);
    if (k.lod > 1) continue;
    const step = every * (1 + k.lod), nr = Math.max(1, Math.round(L / step));
    for (let i = 0; i <= nr; i++) {
      const t = L * i / nr, w = .13;
      k.poly([P(Math.max(0, t - w), s * hw, y0 + .05), P(Math.min(L, t + w), s * hw, y0 + .05), P(Math.min(L, t + w), 0, y1 + .05), P(Math.max(0, t - w), 0, y1 + .05)], frame, 0, N, false);
    }
  }
  if (ends) for (const [t, e] of [[0, -1], [L, 1]]) k.poly([P(t, -hw, y0), P(t, hw, y0), P(t, 0, y1)], glass, 0, [u[0] * e, 0, u[1] * e], false);
  k.poly([P(0, -.2, y1 + .06), P(L, -.2, y1 + .06), P(L, .2, y1 + .06), P(0, .2, y1 + .06)], frame, 0, [0, 1, 0], false);   // ridge beam
}
// Half-round glass vault along a->b, springing at y0 and rising `rise`, hoops every `every` metres.
function barrel(k, a, b, hw, y0, rise, { every = 1.8, glass = GLASS, frame = FRAME } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];
  const S = Math.max(3, 8 - 2 * k.lod), P = (t, th, lift = 0) => [a[0] + u[0] * t + n[0] * -Math.cos(th) * (hw + lift), y0 + Math.sin(th) * (rise + lift), a[1] + u[1] * t + n[1] * -Math.cos(th) * (hw + lift)];
  const nrm = th => { const c = -Math.cos(th) / hw, y = Math.sin(th) / rise; return [n[0] * c, y, n[1] * c]; };
  for (let i = 0; i < S; i++) {
    const t0 = Math.PI * i / S, t1 = Math.PI * (i + 1) / S, m = nrm((t0 + t1) / 2);
    k.poly([P(0, t0), P(L, t0), P(L, t1), P(0, t1)], glass, 0, m, false);
    if (k.lod > 1) continue;
    const step = every * (1 + 1.5 * k.lod), nr = Math.max(1, Math.round(L / step));
    for (let j = 0; j <= nr; j++) { const t = L * j / nr, w = .1; k.poly([P(Math.max(0, t - w), t0, .05), P(Math.min(L, t + w), t0, .05), P(Math.min(L, t + w), t1, .05), P(Math.max(0, t - w), t1, .05)], frame, 0, m, false); }
  }
}
// Pyramid (any number of sides) of grey-green glass with white hips and horizontal bands, all lifted off the glass so nothing overlaps.
function glassPyramid(k, ring, y0, y1, { tip = null, glass = GLASS, frame = FRAME, bands = [] } = {}) {
  const r = tidy(ring), n = r.length, c = tip || [r.reduce((s, p) => s + p[0], 0) / n, r.reduce((s, p) => s + p[1], 0) / n], H = y1 - y0;
  k.loft(r, y0, r.map(() => c), y1, glass, 0, false);
  if (k.lod > 1) return;
  const at = (p, f, o, nrm) => [c[0] + (p[0] - c[0]) * (1 - f) + nrm[0] * o, y0 + H * f + nrm[1] * o, c[1] + (p[1] - c[1]) * (1 - f) + nrm[2] * o];
  r.forEach((p, i) => {
    const q = r[(i + 1) % n], m = [(p[0] + q[0]) / 2 - c[0], (p[1] + q[1]) / 2 - c[1]], ml = Math.hypot(...m) || 1;
    const run = ml, nrm = unit3([m[0] / ml * H, run, m[1] / ml * H]);            // face normal of the sloped side
    const hip = (pt, w) => {                                                      // white hip rib, lifted .1 off the glass
      const d = [pt[0] - c[0], pt[1] - c[1]], dl = Math.hypot(...d) || 1, s = [-d[1] / dl * w, d[0] / dl * w], hn = unit3([d[0] / dl * H, dl, d[1] / dl * H]);
      k.poly([[pt[0] - s[0] + hn[0] * .1, y0 + hn[1] * .1, pt[1] - s[1] + hn[2] * .1], [pt[0] + s[0] + hn[0] * .1, y0 + hn[1] * .1, pt[1] + s[1] + hn[2] * .1], [c[0] + hn[0] * .1, y1 + hn[1] * .1, c[1] + hn[2] * .1]], frame, 0, hn);
    };
    hip(p, .16);
    if (k.lod === 0) for (const f of bands) { const A = at(p, f, .1, nrm), B = at(q, f, .1, nrm), A2 = at(p, f + .03, .1, nrm), B2 = at(q, f + .03, .1, nrm); k.poly([A, B, B2, A2], frame, 0, nrm); }
  });
}
// Small lantern skylight: a low box with a glass gable on top.
function skylight(k, x, z, w, d, { y = DECK, rot = 0, h = .9, rise = .9 } = {}) {
  const c = Math.cos(rot), s = Math.sin(rot), long = w >= d;
  k.box(x, z, w, d, y, y + h, '#8d9190', { rot });
  const hw = (long ? d : w) / 2 - .2, half = (long ? w : d) / 2 - .2, ax = long ? [c, s] : [-s, c];
  gable(k, [x - ax[0] * half, z - ax[1] * half], [x + ax[0] * half, z + ax[1] * half], hw, y + h, y + h + rise, { every: 2.2 });
}
const hvac = (k, x, z, w = 3, d = 3, h = 1.8, y = DECK) => { k.box(x, z, w, d, y, y + h, '#8f918e'); if (k.lod < 2) k.cyl(x, z, Math.min(w, d) * .32, Math.min(w, d) * .32, y + h, y + h + .08, '#35383a', { seg: 10 }); };

// ---------- 2. The mall ----------
const DECK = 11.7;
const ROOF = { floor: '#5e6263', wall: '#a79d8a', height: .9, thick: .3 };
const MALL = { wall: '#b4a890', glass: '#36434c', refl: .3, bay: 4.4, floor: 4.5, win: [.5, .6], recess: .3, bars: [1, 0] };
const rectRing = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

const MALL_CENTRAL = rectRing(-404.6, 171.5, -364.6, 249);                      // roof deck in the middle of the mall (holds old record at -376,176)
const MALL_SHOPS = rectRing(-404.6, 96, -384, 171.5);                         // the shops block north of it
const MALL_SAKS = [[-364.6, 183.4], [-327.5, 183.4], [-327.5, 175.7], [-259.5, 175.7], [-258.6, 238.6], [-364.6, 238.6]];   // white roof, Saks block
const MALL_STRIP = rectRing(-364.6, 238.6, -258.5, 250.5);
const MALL_GARDEN = rectRing(-483, 146, -426, 175);                           // roof garden between 888 Boylston and the arcade
const MALL_SOUTH = [[-356.8, 339.9], [-309, 310.3], [-301, 306], [-356, 306]];

function mall(k) {
  const lod = k.lod;
  // north shops block
  k.prism(MALL_SHOPS, 0, DECK + .7, MALL, { ...ROOF, floor: '#5b6061' });
  k.box(-394, 137, 12, 47, DECK + .7, DECK + 4, '#9a9690');
  // central roof deck with its long skylights and plant
  k.prism(MALL_CENTRAL, 0, DECK, MALL, ROOF);
  for (const x of [-399.9, -391.1, -381.7, -372.6]) skylight(k, x, 214, 2.8, 13.6, { y: DECK });
  for (let i = 0; i < 4; i++) for (const z of [179.5, 184.2]) if (lod < 2) k.box(-399.3 + i * 5.2, z, 4.2, 3.6, DECK, DECK + .8, '#9aa09f');
  k.box(-372, 235, 12, 10, DECK, DECK + 3.6, '#9d9b94');
  for (const [x, z] of [[-379, 195], [-373, 195], [-367, 195]]) hvac(k, x, z, 2.6, 2.2, 1.5);
  // Saks block, higher, white membrane roof
  k.prism(MALL_SAKS, 0, DECK + 2.6, MALL, { floor: '#cdcbc3', wall: '#bdb4a2', height: .9, thick: .3 });
  k.box(-299, 207, 20.7, 28.5, DECK + 2.6, DECK + 6.6, '#c9c7c0');
  hvac(k, -298, 219, 4.2, 3, 2.4, DECK + 6.6);
  for (const [x, z] of [[-340, 215], [-352, 190], [-275, 225]]) hvac(k, x, z, 3, 3, 1.4, DECK + 2.6);
  // strip along Huntington side and the south deck
  k.prism(MALL_STRIP, 0, DECK, MALL, ROOF);
  k.prism(MALL_SOUTH, 0, DECK, MALL, ROOF);
  // roof garden
  k.prism(MALL_GARDEN, 0, DECK, MALL, { ...ROOF, floor: '#62664f' });
  gable(k, [-458.2, 155.5], [-457.3, 173.5], 1.7, DECK, DECK + 2.2, { every: 2.2 });
  gable(k, [-465, 155.7], [-464.2, 174], 1.7, DECK, DECK + 2.2, { every: 2.2 });
  hvac(k, -444, 168, 4, 3, 2);
}
prudential.push({
  name: 'Prudential Center mall', home: 'backbay',
  outline: [MALL_CENTRAL, MALL_SHOPS, MALL_SAKS, MALL_STRIP, MALL_GARDEN, MALL_SOUTH],
  height: 20, build: mall, error: [.25, 1.2, 4],
});

// Boylston arcade: the long glazed street through the mall, from Boylston Street toward the tower's court.
const ARC1 = [[-416.8, 73.9], [-427.7, 74.5], [-416.9, 224.8], [-406.2, 224.2], [-409.3, 171.3], [-415.8, 95.6]];
prudential.push({
  name: 'Boylston arcade', home: 'backbay', outline: [ARC1], open: true, height: 20, error: [.2, 1, 3.5],
  build(k) {
    gable(k, [-421.4, 96], [-411.6, 224.5], 5.6, DECK - 1, DECK + 5, { every: 4.2 });
    k.box(-424.6, 84, 6.5, 22, DECK - 1, DECK + 3.4, '#d9dad6', { rot: .05 });     // Boylston Street entry, white canopy over glass
    skin(k, rectRing(-426.5, 74, -416.8, 95.6), 0, DECK - 1, '#a9a393');
  },
});

// The glass pyramid court beside the tower.
const COURT = [[-422.6, 261.9], [-424.4, 233.7], [-395.8, 232.0], [-394.0, 260.2]];
prudential.push({
  name: 'Prudential court pyramid', home: 'backbay', outline: [COURT], open: true, height: 22, error: [.2, 1, 3.5],
  build(k) {
    face(k, COURT, 0, DECK, MALL);
    glassPyramid(k, COURT, DECK, DECK + 9, { bands: [.3, .6] });
  },
});

// Covered way from the court east toward the Huntington side, ending at the round pavilion.
const WALK = [[-307.3, 244.1], [-386.8, 249.1], [-386.1, 259.7], [-358.6, 259.5], [-310.5, 258.5], [-294.9, 268.0], [-288.2, 259.9]];
prudential.push({
  name: 'Prudential east arcade', home: 'backbay', outline: [WALK], open: true, height: 20, error: [.2, 1, 3.5],
  build(k) {
    barrel(k, [-386.5, 254.3], [-309, 249.4], 5, DECK - 1, 4.2, { every: 2.2 });
    barrel(k, [-310, 250], [-291.5, 266], 3.8, DECK - 1, 3.4, { every: 2.2 });
  },
});
const OCT = circle(-279.3, 274.3, 13.2, 12);
prudential.push({
  name: 'Prudential round pavilion', home: 'backbay', outline: [circle(-279.4, 274.4, 13.4, 13)], open: false, height: 22, error: [.2, 1, 3.5],
  build(k) {
    k.prism(OCT, 0, DECK - 3, { wall: '#b0a58f', glass: '#36505c', refl: .4, bay: 3.4, floor: 4, win: [.8, .8], recess: .25, bars: [1, 0] }, false);
    glassPyramid(k, OCT, DECK - 3, DECK + 5.5, { bands: [.4] });
  },
});

// Huntington arcade: a long glass vault from the court toward Huntington Avenue, ending in a glazed round pavilion.
const HARC = [[-416.5, 296.0], [-412.0, 275.2], [-412.3, 271.2], [-414.5, 267.8], [-418.4, 265.5], [-422.5, 265.4], [-426.1, 267.7], [-428.4, 271.7], [-443.4, 342.8], [-445.1, 350.6], [-444.6, 350.8], [-452.3, 382.6], [-452.0, 386.8], [-450.1, 390.4], [-445.8, 392.3], [-441.5, 392.1], [-438.2, 389.7], [-436.2, 385.8], [-422.8, 325.7], [-422.2, 322.9], [-425.1, 322.3], [-425.3, 318.0], [-424.9, 313.3], [-422.7, 303.5], [-421.3, 299.1], [-419.5, 295.4]];
prudential.push({
  name: 'Huntington arcade', home: 'backbay', outline: [HARC], open: true, height: 24, error: [.2, 1, 3.5],
  build(k) {
    barrel(k, [-419.8, 275], [-430.6, 322], 8.3, DECK - 2, 5.2, { every: 1.9 });
    barrel(k, [-430.6, 322], [-441.4, 369], 8.3, DECK - 2, 5.2, { every: 1.9 });
    k.dome(-419.8, 275, 8.3, DECK - 2, 5.2, GLASS, { seg: 20, rings: 6 });
    // Huntington Avenue entrance: octagonal glass pavilion, curved steel canopy, pyramid skylight (photo Prudential-Center-54954248701)
    const cx = -443.9, cz = 381.8, oct = circle(cx, cz, 9.6, 8);
    face(k, oct, 0, 9.2, { wall: '#b9ab92', glass: '#34464e', refl: .4, bay: 3.8, floor: 4.6, win: [.82, .85], recess: .25, bars: [1, 0] });
    skin(k, inset(oct, -.25), 9.2, 10.4, '#c8bba3');
    glassPyramid(k, inset(oct, .8), 10.4, 15.6, { bands: [.35, .65] });
    if (k.lod < 2) {   // steel canopy over the doors, and the lettering
      k.box(cx + 2.5, cz + 10.4, 12, 3.4, 5.4, 5.7, '#59606a', { rot: -.1 });
      k.sign(cx + .3, 7.9, cz + 9.7, 9, 1.1, [.1, .99], (ctx, W, H) => { ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#e8e2c8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `bold ${Math.round(H * .5)}px Georgia, serif`; if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(H * .05)}px`; ctx.fillText('PRUDENTIAL CENTER', W / 2, H * .55); }, { glow: .3, px: 1024 });
    }
  },
});

// ---------- 4. towers and blocks around the mall ----------
// Heights come from storeys in the map data (OpenStreetMap) and the photos named in the report.
function crownFins(k, ring, y0, y1, o = {}) {      // piers standing proud of a crown band, like the comb tops seen on 101 Huntington
  if (k.lod > 1) return;
  const r = tidy(ring); r.forEach((p, i) => k.fins(p, r[(i + 1) % r.length], y0, y1, { every: 3.1, w: .9, out: .6, colour: '#4a4442', ...o }));
}
// 101 Huntington: tan precast piers, tall dark windows, a dark crown with comb piers, a stepped plant roof.
const H101 = [[-310.6, 253.7], [-307.3, 301.4], [-355.4, 304.5], [-358.7, 256.8]];
const TAN_TOWER = { wall: '#b6a28b', glass: '#2a2627', refl: .2, bay: 3.2, floor: 3.95, win: [.5, .98], recess: .6, bars: [0, 0] };   // wide tan piers, tall dark window strips
prudential.push({
  name: '101 Huntington', home: 'backbay', outline: [H101], height: 108, error: [.25, 1.2, 4],
  build(k) {
    const T = tidy(H101), out = inset(H101, -2.2);
    face(k, H101, 0, 8, { ...TAN_TOWER, wall: '#b8aa94', floor: 4, bay: 4.2, win: [.7, .8], glass: '#38444d', bars: [1, 0] });
    face(k, H101, 8, 90, TAN_TOWER);
    k.loft(T, 90, out, 101.6, '#34312f');                       // the dark crown flares outward
    if (k.lod < 2) T.forEach((p, i) => { const q = T[(i + 1) % T.length]; k.fins(p, q, 8, 90, { every: 6.4, w: .5, out: .3, colour: '#a8937c' }); });
    k.roof(out, 101.6, { floor: '#8d8a83', wall: '#3d3937', height: .8, thick: .35 });
    const P = inset(H101, 7);
    k.prism(P, 101.6, 105.6, '#a9a699', '#d6d4cc');
    for (const [x, z] of [[-343, 262], [-331, 262], [-319, 262]]) hvac(k, x, z, 3.4, 3.4, 2, 101.6);
    k.box(-333, 290, 14, 6, 105.6, 109, '#aaa79b');
  },
});

// Brick-and-concrete apartment slabs on Boylston Street (Westin-Copley photo): red-brown brick with paired windows,
// pale floor bands, a continuous white balcony stack on the south side, a recessed glass floor and a ribbed concrete cap.
const BRICK = { wall: '#8a4c3c', finish: SURF.BRICK, glass: '#2f3f49', refl: .25, bay: 3.4, floor: 3.45, win: [.62, .46], recess: .35, bars: [1, 0] };
const RIBS = '#a9a398';
function balconies(k, ring, y0, y1, floor, minZ = .55) {
  const r = tidy(ring), D = 1.5, L = k.lod ? Math.max(floor, 2 * floor) : floor;
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    if (n[0] < minZ) return;
    const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], a = [p[0] + u[0] * .6, p[1] + u[1] * .6], b = [q[0] - u[0] * .6, q[1] - u[1] * .6];
    const o = [n[0] * D, n[1] * D], A = [a[0] + o[0], a[1] + o[1]], B = [b[0] + o[0], b[1] + o[1]];
    for (let y = y0; y < y1 - .2; y += L) {
      const t = Math.min(.28 * (L / floor), L - .1);
      k.poly([P3(a, y + t), P3(b, y + t), P3(B, y + t), P3(A, y + t)], '#e8e5dc', 0, [0, 1, 0]);                  // slab top
      k.poly([P3(A, y), P3(B, y), P3(B, y + t), P3(A, y + t)], '#e8e5dc', 0, [n[0], 0, n[1]]);                      // slab edge
      if (k.lod === 0) {
        k.poly([P3(a, y), P3(A, y), P3(B, y), P3(b, y)], '#d6d3ca', 0, [0, -1, 0]);                                 // soffit
        k.poly([P3(A, y + t), P3(B, y + t), P3(B, y + t + 1), P3(A, y + t + 1)], '#cfd5d6', 0, [n[0], 0, n[1]]);    // rail
      }
    }
  });
}
function bands(k, ring, y0, y1, floor) {
  if (k.lod > 1) return;
  const step = floor * (k.lod ? 2 : 1), O = inset(ring, -.14);
  for (let y = y0 + floor - .25; y < y1 - .2; y += step) { skin(k, O, y, y + .42, '#b8b1a4'); ledge(k, O, ring, y + .42, '#c3bdb0'); }
}
function brickTower(k, R, C, top, capH) {
  const gl = top - capH - 4.6;
  face(k, R, 0, 8, { ...MALL, wall: '#a79c88' });
  face(k, R, 8, gl, BRICK);
  bands(k, R, 8, gl, BRICK.floor);
  balconies(k, R, 8, gl, BRICK.floor);
  const I = inset(R, 1.1);
  face(k, I, gl, gl + 4.6, { wall: '#7e7d76', glass: '#31414a', refl: .35, bay: 3.4, floor: 4.6, win: [.9, .75], recess: .2, bars: [1, 0] });
  ledge(k, R, I, gl, '#9d978b');
  skin(k, R, gl + 4.6, top, '#aaa498');
  if (k.lod === 0) { const r = tidy(R); r.forEach((p, i) => k.fins(p, r[(i + 1) % r.length], gl + 4.6, top, { every: 1.7, w: .35, out: .16, colour: RIBS })); }
  k.roof(R, top, { floor: '#d4d2cb', wall: '#aaa498', height: .9, thick: .3 });
  k.prism(C, top, top + 3.6, '#a29e92', { floor: '#cfcdc6', wall: '#a29e92', height: .6 });
}
const B800 = [[-371.4, 101.6], [-367.5, 157.7], [-346.4, 156.2], [-350.6, 100.4]], B800C = [[-367.8, 111.1], [-365.8, 138.5], [-350.7, 137.5], [-352.7, 110.0]];
prudential.push({
  name: '800 Boylston', home: 'backbay', outline: [B800], height: 112, error: [.25, 1.2, 4],
  build(k) { brickTower(k, B800, inset(B800C, 1), 96.7, 7.3); k.prism(inset(B800C, 1.5), 100.3, 106.9, '#aaa79d', { floor: '#d4d2cb', wall: '#aaa79d', height: .7 }); for (const [x, z] of [[-359, 119], [-359, 128]]) hvac(k, x, z, 3, 3, 1.6, 106.9); },
});
const B770 = [[-264.8, 160.2], [-266.1, 139.3], [-321.6, 142.9], [-320.7, 164.1]], B770C = [[-312.4, 145.5], [-284.6, 143.6], [-283.5, 159.5], [-311.3, 161.2]];
prudential.push({
  name: '770 Boylston', home: 'backbay', outline: [B770], height: 100, error: [.25, 1.2, 4],
  build(k) { brickTower(k, B770, inset(B770C, 1), 89.9, 6.5); for (const [x, z] of [[-300, 150], [-292, 152]]) hvac(k, x, z, 3.2, 3.2, 1.8, 93.3); },
});

// 888 Boylston: pale precast office with a solar roof (tilted arrays on three sides) and rooftop fans.
export const FRONT888 = 17.46;   // the tower's Boylston side starts here, three office floors above the street storey
const B888 = [[-477.3, 137.0], [-480.2, 104.3], [-472.8, 103.7], [-473.4, 96.3], [-471.7, 96.2], [-472.0, 91.5], [-435.5, 88.7], [-435.1, 93.3], [-426.5, 92.8], [-423.5, 133.5], [-441.6, 134.6], [-441.4, 136.4], [-459.2, 137.9], [-459.4, 135.6]];
function solar(k, x0, z0, x1, z1, y, rows = 5) {       // a field of south-tilted panels
  const n = k.lod > 1 ? 1 : rows, dz = (z1 - z0) / n;
  for (let i = 0; i < n; i++) { const a = z0 + i * dz, b = a + dz * .78;
    k.poly([[x0, y + .25, a], [x1, y + .25, a], [x1, y + 1.1, b], [x0, y + 1.1, b]], '#27394c', 0, [0, .8, -.6], true);
    if (k.lod < 2) k.poly([[x0, y + .25, a], [x0, y + 1.1, b], [x1, y + 1.1, b], [x1, y + .25, a]], '#27394c', 0, [0, -.5, .8], true); }
}
prudential.push({
  name: '888 Boylston', home: 'backbay', outline: [B888], height: 66, error: [.25, 1.2, 4],
  build(k) {
    // the Boylston side is open below FRONT888: the shops there (boylston-stores.js) stand under the tower
    const office = { wall: '#c3bfb5', glass: '#3d4f5b', refl: .38, bay: 3, floor: 3.6, win: [.72, .62], recess: .3, bars: [1, 0] }, r = tidy(B888);
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length], street = Math.max(p[1], q[1]) < 92 && Math.abs(p[0] - q[0]) > 30;
      if (!street) k.wall(p, q, 0, 7, { ...MALL, wall: '#b5ab97' }, 0, i + 1);
      k.wall(p, q, street ? FRONT888 : 7, 59.3, office, 0, i + 1);
    });
    k.roof(B888, 59.3, { floor: '#b9b8b2', wall: '#d2cfc6', height: 1, thick: .3 });
    solar(k, -471, 90, -436, 100, 59.3, 4);
    solar(k, -466, 114, -430, 124, 59.3, 4);
    solar(k, -478.5, 104, -472.5, 130, 59.3, 3);
    for (let i = 0; i < 4; i++) if (k.lod < 2) { k.box(-458 + i * 3.8, 109.5, 2.8, 2.8, 59.3, 61.3, '#d4d4d0'); k.cyl(-458 + i * 3.8, 109.5, .9, .9, 61.3, 62.6, '#b7bab9', { seg: 8 }); }
    k.box(-450, 127, 8, 3, 59.3, 61.6, '#d0cec8');
    k.box(-432, 112, 6, 14, 59.3, 62.2, '#c9c7c0');
  },
});

// Mandarin Oriental, Boston (776 Boylston): two limestone wings with a low link between.
const MOB_W = [[-370.7, 92.6], [-372.0, 65.7], [-417.3, 68.7], [-415.8, 95.6]], MOB_E = [[-354.3, 64.4], [-271.6, 59.0], [-269.9, 85.2], [-331.8, 89.7], [-352.4, 91.2]], MOB_L = [[-352.4, 91.2], [-370.7, 92.6], [-372.0, 65.7], [-354.3, 64.4]];
const LIME = { wall: '#c7bfac', glass: '#3a464e', refl: .3, bay: 3.2, floor: 3.9, win: [.5, .6], recess: .35, bars: [1, 0] };
prudential.push({
  name: 'Mandarin Oriental west', home: 'backbay', outline: [MOB_W, MOB_L], height: 56, error: [.25, 1.2, 4],
  build(k) {
    face(k, MOB_W, 0, 51, LIME);
    k.roof(MOB_W, 51, { floor: '#8d8c85', wall: '#c1b9a5', height: 1.1, thick: .35 });
    k.box(-394, 80, 24, 12, 51, 55, '#b8b3a5');
    face(k, MOB_L, 0, 8.3, { ...LIME, floor: 4.15 });
    k.roof(MOB_L, 8.3, { floor: '#6c6f6c', wall: '#bbb39f', height: .8 });
  },
});
prudential.push({
  name: 'Mandarin Oriental east', home: 'backbay', outline: [MOB_E], height: 56, error: [.25, 1.2, 4],
  build(k) {
    face(k, MOB_E, 0, 51, LIME);
    k.roof(MOB_E, 51, { floor: '#8d8c85', wall: '#c1b9a5', height: 1.1, thick: .35 });
    k.box(-315, 75, 36, 14, 51, 55, '#b8b3a5', { rot: -.035 });
    for (const [x, z] of [[-290, 70], [-340, 72]]) hvac(k, x, z, 4, 4, 2, 51);
  },
});

// The Belvidere: curved cream-stone residential block on Huntington Avenue (9 floors with a stepped top).
const BELV = [[-482.4, 311.6], [-467.7, 310.4], [-466.6, 333.6], [-449.6, 349.6], [-446.1, 350.7], [-445.1, 350.6], [-453.0, 374.7], [-478.2, 358.2], [-493.3, 331.9], [-494.8, 313.3], [-494.6, 312.4]];
const BELV_UP = [[[-475.9, 321.3], [-475.4, 328.6], [-473.3, 337.3], [-471.8, 339.7], [-482.4, 345.0], [-484.4, 340.2], [-487.0, 328.4], [-487.4, 322.1]], [[-471.8, 339.7], [-468.3, 345.2], [-464.9, 349.6], [-459.8, 354.1], [-466.4, 363.2], [-470.5, 360.2], [-475.1, 355.7], [-479.1, 350.4], [-482.4, 345.0]]];
prudential.push({
  name: 'Belvidere residences', home: 'backbay', outline: [BELV, ...BELV_UP, [[-459.8, 354.1], [-466.4, 363.2], [-464.1, 365.0], [-460.6, 366.9], [-455.6, 356.8]]], height: 42, error: [.25, 1.2, 4],
  build(k) {
    const stone = { wall: '#cbb3a0', glass: '#3e4b53', refl: .25, bay: 3.3, floor: 3.8, win: [.62, .58], recess: .3, bars: [1, 0] };   // pink-buff stone
    face(k, BELV, 0, 5.6, { ...stone, wall: '#b8aa92', bay: 4.2, floor: 5.6, win: [.7, .8], glass: '#38454d' });
    face(k, BELV, 5.6, 35, stone);
    if (k.lod < 2) { const R = tidy(BELV); R.forEach((p, i) => { const q = R[(i + 1) % R.length]; k.fins(p, q, 5.6, 35, { every: 9.9, w: 2.4, out: .9, colour: '#d3c0a6' }); }); }   // bow-window bays
    k.cap(BELV, 5.7, '#a99c86');
    k.roof(BELV, 35, { floor: '#8a8a83', wall: '#dcd0bb', height: 1.1, thick: .4 });
    for (const U of BELV_UP) { k.prism(U, 35, 38.4, { ...stone, floor: 3.4 }, { floor: '#9b9c95', wall: '#d6cab4', height: .8 }); k.prism(inset(U, 3.2), 38.4, 41.4, { ...stone, wall: '#d6cab4', floor: 3 }, { floor: '#9b9c95', wall: '#d6cab4', height: .8 }); }
    hvac(k, -477, 325, 3, 3, 1.6, 41.4); hvac(k, -476, 331, 3, 3, 1.6, 41.4);
  },
});

// Sheraton Boston: two 29-storey slabs (north slab -594,229 and south tower -551,300) on a two-storey base.
const SHER_BASE = [[-534.8, 233.0], [-530.0, 307.9], [-529.9, 309.1], [-535.4, 309.5], [-536.4, 295.6], [-539.9, 295.8], [-540.3, 291.7], [-587.4, 295.0], [-586.6, 304.9], [-590.9, 303.0], [-592.5, 307.4], [-613.0, 296.9], [-611.0, 293.3], [-615.2, 293.7], [-615.4, 284.0], [-633.2, 285.4], [-633.7, 276.1], [-637.9, 276.3], [-639.6, 248.4], [-635.3, 248.2], [-636.1, 239.2], [-638.9, 239.4], [-640.4, 222.3], [-544.1, 215.3], [-539.2, 214.3], [-539.0, 217.1], [-543.0, 217.3], [-542.2, 230.3], [-538.4, 230.1], [-538.2, 233.2]];
const SHER_N = [[-542.2, 230.3], [-542.1, 232.1], [-636.1, 239.2], [-638.9, 239.4], [-640.4, 222.3], [-616.6, 220.5], [-543.0, 217.3]];
const SHER_S = [[-587.4, 295.0], [-586.2, 310.9], [-539.1, 307.6], [-539.5, 301.6], [-536.0, 301.3], [-536.4, 295.6], [-539.9, 295.8], [-540.3, 291.7]];
function sheraton(k) {
  // buff-grey piers every two windows with continuous blue window bands; dark louvred top floor; red sign (Hynes photo)
  const spec = { wall: '#c0bbad', glass: '#33689a', refl: .35, bay: 3.3, floor: 3.45, win: [1, .66], recess: .15, bars: [1, 0] };
  face(k, SHER_BASE, 0, 8.3, { ...spec, wall: '#a99d89', bay: 5, floor: 4.15, win: [.7, .8], glass: '#38454d' });
  k.roof(SHER_BASE, 8.3, { floor: '#68696a', wall: '#a99d89', height: .9, thick: .3 });
  for (const R of [SHER_N, SHER_S]) {
    face(k, R, 8.3, 93, spec);
    if (k.lod < 2) { const T = tidy(R); T.forEach((p, i) => k.fins(p, T[(i + 1) % T.length], 8.3, 93, { every: 6.6, w: 1.5, out: .4, colour: '#b1ada2' })); }
    face(k, R, 93, 100.1, { wall: '#4c5052', glass: '#2b3236', refl: .2, bay: 1.6, floor: 7.1, win: [.55, .8], recess: .3, bars: [1, 0] });   // louvred plant storeys
    k.roof(R, 100.1, { floor: '#8a8985', wall: '#4c5052', height: 1, thick: .35 });
  }
  const sherat = (ctx, W, H) => { ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#c4262c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `bold ${Math.round(H * .7)}px Arial, sans-serif`; if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(H * .08)}px`; ctx.fillText('SHERATON', W / 2, H * .52); };
  if (k.lod < 2) { k.sign(-641.1, 96.8, 230.8, 15, 2.6, [-1, 0], sherat, { glow: .35, px: 1024 }); k.sign(-587.9, 96.8, 303, 15, 2.6, [-1, 0], sherat, { glow: .35, px: 1024 }); }
  k.box(-590, 229, 30, 8, 100.1, 104.5, '#a7a398', { rot: .085 });
  k.box(-563, 301, 26, 7, 100.1, 103.5, '#a7a398', { rot: .06 });
  for (const [x, z] of [[-610, 228], [-570, 224], [-575, 300], [-555, 300]]) hvac(k, x, z, 3.4, 3.4, 2, 100.1);
}
prudential.push({ name: 'Sheraton Boston', home: 'backbay', outline: [SHER_BASE, SHER_S, SHER_N], height: 108, error: [.25, 1.2, 4], build: sheraton });

// Hynes Convention Center: pink-tan granite and brick hall, green-roofed Boylston wing, round drum at the north end of the hall.
const HYNES = [[-534.8, 233.0], [-537.3, 200.3], [-617.5, 206.0], [-646.7, 208.3], [-647.1, 201.4], [-657.5, 202.2], [-661.7, 139.8], [-664.2, 102.6], [-658.2, 102.4], [-658.3, 100.8], [-661.3, 101.0], [-662.1, 89.2], [-536.7, 79.3], [-492.9, 75.9], [-491.7, 90.2], [-490.4, 90.2], [-483.8, 183.6], [-492.0, 184.1], [-487.1, 247.7], [-486.2, 259.2]];
const HYNES_HALL = rectRing(-611, 135, -545, 205);
// Photo: Hynes-Convention-Center-Boston. White-tan granite end pavilion with pointed gable and arched door; buff-orange brick wall with
// a thin stone grid and grouped dark windows; colonnade of tall glazed bays under one continuous eave along Boylston.
const HY_BRICK = { wall: '#cfa468', glass: '#26292b', refl: .2, bay: 11, floor: 9.25, win: [.36, .6], recess: .35, bars: [1, 1] };
const HY_STONE = { wall: '#6f6c66', glass: '#1f272b', refl: .3, bay: 4.4, floor: 18.5, win: [.7, .94], recess: .7, bars: [1, 0] };
const HY_PAV = { wall: '#d6c8aa', glass: '#2f3539', refl: .3, bay: 7.5, floor: 9.25, win: [.42, .7], recess: .45, bars: [1, 1] };
// Projecting eave strip along a wall a->b (outward = left of a->b as the kit orders it).
function eave(k, a, b, y, out, thick, colour) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, n = [-dz / L, dx / L], q = (p, o, yy) => [p[0] + n[0] * o, yy, p[1] + n[1] * o];
  k.poly([q(a, 0, y), q(b, 0, y), q(b, out, y), q(a, out, y)], colour, 0, [0, -1, 0]);
  k.poly([q(a, out, y), q(b, out, y), q(b, out, y + thick), q(a, out, y + thick)], colour, 0, [n[0], 0, n[1]]);
  k.poly([q(a, out, y + thick), q(b, out, y + thick), q(b, 0, y + thick), q(a, 0, y + thick)], colour, 0, [0, 1, 0]);
}
prudential.push({
  name: 'Hynes Convention Center', home: 'backbay', outline: [HYNES], height: 30, error: [.3, 1.4, 4.5],
  build(k) {
    const r = tidy(HYNES), H = 18.5;
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length], boy = p[1] < 100 && q[1] < 100 && Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]), west = p[0] < -655 && q[0] < -655;
      if (west && !boy && ((p[1] - 128) * (q[1] - 128) < 0)) {      // the west wall crosses the pavilion's south edge: split there
        const t = (128 - p[1]) / (q[1] - p[1]), m = [p[0] + (q[0] - p[0]) * t, 128], a = p[1] < q[1] ? [p, m, m, q] : [m, q, p, m];
        k.wall(a[0], a[1], 0, H + 3, HY_PAV, 0, i + 1); k.wall(a[2], a[3], 0, H, HY_BRICK, 0, i + 1);
        return;
      }
      const pav = west && p[1] < 128 && q[1] < 128 && p[1] > 100;
      k.wall(p, q, 0, pav ? H + 3 : H, boy ? HY_STONE : pav ? HY_PAV : HY_BRICK, 0, i + 1);
      if (boy && k.lod < 2) {                 // granite piers between the tall glazed bays + the continuous eave
        k.fins(p, q, 0, H, { every: 4.4, w: .8, out: .45, colour: '#cfbf9f' });
        eave(k, p, q, H - .9, 1.1, .9, '#cdbd9d');
      }
    });
    k.roof(HYNES, H, { floor: '#5b5d5d', wall: '#b9a287', height: 1.1, thick: .4 });
    k.prism(HYNES_HALL, H, 25.3, { ...HY_BRICK, bay: 9, floor: 7 }, { floor: '#656767', wall: '#b9a287', height: 1 });
    // end pavilion at the north-west corner: pointed gable roof, dark gable window, big window over a round arched door
    const PAV = rect(-638, 115, 50, 26, 0);
    k.pitched(PAV, H + 3, H + 9.5, '#4d5555', { hip: 0, eaves: .5, gable: '#3f4749', gableFinish: 0 });
    if (k.lod < 2) {
      const X = -664.2;
      const arch = (cx, w, y0, y1, c, off) => { const pts = [[X - off, y0, cx - w / 2]]; for (let t = 0; t <= 10; t++) { const a = Math.PI * t / 10; pts.push([X - off, y1 + Math.sin(a) * w / 2 * 1 - w / 2 + 0 , cx - Math.cos(a) * w / 2]); } pts.push([X - off, y0, cx + w / 2]); k.poly(pts, c, 0, [-1, 0, 0]); };
      arch(115, 6.4, 0, 7.4, '#1f2326', .05);                      // arched doorway
      k.poly([[X - .12, 12.8, 111.5], [X - .12, 12.8, 118.5], [X - .12, 20, 118.5], [X - .12, 20, 111.5]], '#b8c6cf', 0, [-1, 0, 0]);   // large window above
      k.poly([[X - .1, H + 3.4, 110], [X - .1, H + 3.4, 120], [X - .1, H + 7, 115]], '#3a4244', 0, [-1, 0, 0]);                   // dark gable light
    }
    // round drum and the long skylights
    k.cyl(-521, 107, 12, 12, H, 22.4, '#b5a086', { seg: 28 });
    k.cyl(-521, 107, 10.8, 10.8, 22.4, 22.9, '#5d5f5e', { seg: 28 });
    k.dome(-521, 107, 6.5, 22.9, 3.4, GLASS, { seg: 16, rings: 4 });
    gable(k, [-536, 143], [-536, 186], 2, H, 20.9, { every: 3 });
    gable(k, [-631, 105], [-631, 125], 3.6, H, 21.2, { every: 3 });
    glassPyramid(k, circle(-514, 199, 4.6, 8), H, 22);
    for (const [x, z, w, d] of [[-640, 145, 7, 7], [-628, 176, 9, 5], [-575, 120, 9, 9], [-600, 190, 10, 5], [-560, 195, 6, 6], [-530, 150, 5, 8]]) k.box(x, z, w, d, H, 21.5, '#8e8f8b');
    for (const [x, z] of [[-590, 110], [-570, 100], [-545, 120], [-640, 190], [-560, 95]]) hvac(k, x, z, 4, 4, 2, H);
  },
});

// ---------- 111 Huntington Avenue ----------
// Photos: 2017-Prudential-Skywalk---111-Huntington-Avenue-SE (crown), prior-111-huntington-avenue-100-belvidere-street-and-prudential-tower.
// Silver-blue glass with silver ribs, a saw-toothed outer ring stepping down in three tiers with pale terraces, a white circular
// deck, a drum of glazing, and an open ring of white arms rising to a central drum with spikes.
const H111_OUT = [[-403.4, 284.4], [-399.7, 284.1], [-390, 285.3], [-380.2, 288.4], [-376.5, 290.3], [-377.1, 293.2], [-373.4, 294], [-374.2, 297.8], [-370.6, 298.5], [-371.3, 302], [-367.4, 302.8], [-368.2, 306.3], [-365.3, 307], [-365.6, 315.8], [-366.3, 320.9], [-369.4, 330.3], [-371.1, 333.8], [-374, 333.2], [-376.6, 336.3], [-378.4, 335.2], [-379.2, 338.8], [-382.7, 338], [-383.5, 341.8], [-386.8, 341.2], [-387.4, 344.1], [-396.9, 343.6], [-401.8, 342.9], [-414.8, 338.3], [-414.1, 335.3], [-417, 334.7], [-416.2, 330.8], [-419.7, 330.1], [-418.9, 326.6], [-422.8, 325.7], [-422.2, 322.9], [-425.1, 322.3], [-425.3, 318], [-424.9, 313.3], [-422.7, 303.5], [-421.3, 299.1], [-419.5, 295.4], [-416.5, 296], [-415.8, 292.4], [-411.8, 293.3], [-411.1, 289.9], [-407.7, 290.6], [-406.8, 286.7], [-404.1, 287.3]];
const H111_MID = [[-390.7, 292.8], [-386.5, 294.1], [-382.6, 296.3], [-378, 300.5], [-374.9, 301.2], [-375.5, 304.2], [-373.3, 310.9], [-373, 314.9], [-373.5, 319.1], [-374.8, 323.2], [-376.8, 326.9], [-381.4, 331.6], [-382, 334.5], [-385, 333.9], [-387, 334.9], [-391.9, 336.1], [-395.3, 336.4], [-399.9, 335.8], [-404.1, 334.5], [-407.9, 332.3], [-412.5, 328], [-415.5, 327.3], [-414.8, 324.3], [-417, 317.5], [-417.3, 314.1], [-416.8, 309.8], [-415.5, 305.7], [-413.4, 302], [-409.1, 297.3], [-408.4, 294], [-405.1, 294.7], [-399.7, 292.8], [-394.9, 292.4]];
const H111_CORE = [[-404.7, 298.8], [-400.3, 296.7], [-396, 295.9], [-391.7, 296.1], [-387.5, 297.3], [-382, 301], [-379.1, 304.4], [-377.1, 308.6], [-376.2, 313.7], [-376.6, 318.3], [-377.6, 321.5], [-381.1, 327], [-384.6, 329.8], [-388.8, 331.8], [-392.8, 332.7], [-396.4, 332.7], [-400.7, 331.7], [-404.1, 330.2], [-407.5, 327.6], [-410.6, 323.8], [-412.5, 319.5], [-413.2, 314.2], [-412.1, 307.9], [-408.1, 301.5]];
const H111_C = [-394.6, 314.3];
const SILVER = '#c3ccd1', WHITE = '#eceeee';
const H111_GLASS = { wall: '#637e93', glass: '#486683', refl: .7, bay: 1.5, floor: 4, win: [.9, .8], recess: .15, bars: [0, 0] };
const H111_STONE = { wall: '#c0ac90', glass: '#33414a', refl: .25, bay: 3.4, floor: 4.3, win: [.5, .62], recess: .4, bars: [1, 0] };

function arm(k, c, ang, Rs, yc, p0, p1, steps, w = .45) {      // one white arc of the open crown, rim to central drum
  const ca = Math.cos(ang), sa = Math.sin(ang), t = [-sa, 0, ca];
  const at = f => { const ph = p0 + (p1 - p0) * f, r = Rs * Math.cos(ph); return [c[0] + ca * r, yc + Rs * Math.sin(ph), c[1] + sa * r]; };
  for (let i = 0; i < steps; i++) {
    const a = at(i / steps), b = at((i + 1) / steps), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const n = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]];
    const q = [[a[0] - t[0] * w, a[1], a[2] - t[2] * w], [a[0] + t[0] * w, a[1], a[2] + t[2] * w], [b[0] + t[0] * w, b[1], b[2] + t[2] * w], [b[0] - t[0] * w, b[1], b[2] - t[2] * w]];
    k.poly(q, WHITE, 0, n); k.poly(q, WHITE, 0, [-n[0], -n[1], -n[2]]);
  }
}
function crown111(k) {
  const lod = k.lod, c = H111_C, DECK = 149.6;
  // white circular deck and fascia
  const rim = circle(c[0], c[1], 19.4, lod ? 14 : 24), inner = circle(c[0], c[1], 16.6, lod ? 14 : 24);
  k.cap(rim, DECK, WHITE);
  skin(k, rim, DECK - 1.1, DECK, WHITE);
  if (lod < 2) soffit(k, rim, inner, DECK - 1.1, '#cfd5d8');
  // glazed drum round the deck, floor inside, and plant boxes seen through the open arms
  face(k, inner, DECK, DECK + 5.4, { wall: '#dfe3e4', glass: '#6f98ad', refl: .4, bay: 2.2, floor: 3.8, win: [.78, .92], recess: .2, bars: [0, 0] });
  k.cap(inner, DECK + .6, '#c9ccca');
  if (lod === 0) for (const [x, z, w, d] of [[-401, 310, 7, 4], [-390, 322, 6, 4], [-397, 301, 5, 3.5], [-385, 312, 4, 6]]) k.box(x, z, w, d, DECK + .6, DECK + 3.6, '#dfe2e1');
  // The inner glazed cap is visible between the ribs, including at skyline distance.
  k.dome(...c,11.2,DECK+1,10,'#7795a6',{metal:true,seg:24});
  for(const t of [.45,.85,1.15]){
    const r=18.6*Math.cos(t),y=146.5+18.6*Math.sin(t);
    k.cyl(...c,r,r,y-.16,y+.16,WHITE,{seg:36,cap:false});
  }
  // central drum and spikes
  k.cyl(c[0], c[1], 3.6, 3.0, DECK, DECK + 15.6, WHITE, { seg: lod ? 8 : 14, cap: true });
  const nArm = [20, 14, 8][lod], top = DECK + 15.6;
  for (let i = 0; i < nArm; i++) arm(k, c, Math.PI * 2 * i / nArm + .3, 18.6, 146.5, .2, Math.acos(3.6 / 18.6) - .01, lod ? 5 : 10, lod ? .9 : .8);
  if (lod < 2) for (let i = 0; i < 6; i++) {         // spikes of the drum
    const a = Math.PI * 2 * i / 6, ca = Math.cos(a), sa = Math.sin(a), t = [-sa, 0, ca];
    const A = [c[0] + ca * 3.4, top - 1, c[1] + sa * 3.4], B = [c[0] + ca * .5, top + 6.5, c[1] + sa * .5];
    for (const s of [1, -1]) k.poly([[A[0] - t[0] * .25, A[1], A[2] - t[2] * .25], [A[0] + t[0] * .25, A[1], A[2] + t[2] * .25], [B[0], B[1], B[2]]], WHITE, 0, [ca * s, .3, sa * s]);
  }
  k.cyl(c[0], c[1], .35, .12, top, top + 8, WHITE, { seg: 5 });
}
prudential.push({
  name: '111 Huntington', home: 'backbay', outline: [H111_OUT], height: 172, replaces: '111-huntington', error: [.25, 1.2, 4],
  build(k) {
    const lod = k.lod;
    // tan stone base, then the saw-toothed glass tiers
    face(k, H111_OUT, 0, 22, H111_STONE);
    face(k, H111_OUT, 22, 134, H111_GLASS);
    k.cap(H111_OUT, 134, '#b7bfc3');
    face(k, H111_MID, 134, 146, H111_GLASS);
    k.cap(H111_MID, 146, '#b7bfc3');
    face(k, H111_CORE, 146, 148.6, H111_GLASS);
    // silver ribs the full height of each tier
    const rib = (ring, y0, y1, every, o = {}) => { if (lod > 1) return; const r = tidy(ring); r.forEach((p, i) => k.fins(p, r[(i + 1) % r.length], y0, y1, { every: every * (lod ? 2 : 1), w: lod ? .3 : .16, out: .28, colour: SILVER, metal: true, ...o })); };
    rib(inset(H111_OUT, .05), 22, 134, 3, { w: .3, out: .42 });
    rib(inset(H111_MID, .05), 134, 146, 3, { w: .3, out: .4 });
    rib(inset(H111_CORE, .05), 146, 148.6, 3);
    // flat roofs of the tiers
    k.cap(H111_CORE, 148.6, '#d3d6d5');
    crown111(k);
  },
});

// ---------- One Dalton (Four Seasons) ----------
// Photo: refs/one-dalton/detail/2023-0322-One-Dalton. Pale stone podium with curved glazing, a louvre band, a dark canopy over the
// porte-cochere, then a blue-green glass shaft that tapers to an oval crown with white vertical blades.
const DAL = [[-630.2, 332.5], [-629.8, 339.5], [-629.3, 346.4], [-628.6, 357.7], [-628.1, 358.9], [-627, 360], [-625.4, 360.8], [-624, 361], [-622.6, 360.7], [-620.8, 359.7], [-612.6, 354.6], [-608.6, 352], [-600.9, 347.1], [-591.2, 340.9], [-590.6, 339.9], [-590.3, 338.2], [-590.8, 336.8], [-591.6, 335.5], [-592.9, 334.2], [-608.2, 326.2], [-622.5, 319], [-624.8, 318.5], [-627.2, 318.5], [-628.6, 319.9], [-629.6, 321.4], [-630.4, 323], [-630.7, 324.7]];
const DAL_POD = [[-631.5, 346.8], [-630.8, 359.8], [-630.6, 361], [-630.4, 362.3], [-629.8, 363.7], [-628.7, 364.7], [-627.8, 365.4], [-626.9, 365.7], [-625.6, 365.9], [-624.6, 365.8], [-623.2, 365.3], [-621.8, 364.5], [-616.4, 361.1], [-610.9, 357.8], [-611.7, 356.3], [-612.6, 354.6], [-620.8, 359.7], [-622.6, 360.7], [-624, 361], [-625.4, 360.8], [-627, 360], [-628.1, 358.9], [-628.6, 357.7], [-629.3, 346.4]];
const DAL_GLASS = { wall: '#5e7c8a', glass: '#2c5a72', refl: .55, bay: 1.7, floor: 3.55, win: [.92, .8], recess: .12, bars: [1, 0] };
prudential.push({
  name: 'One Dalton', home: 'backbay', outline: [DAL, DAL_POD], height: 226, replaces: 'one-dalton', error: [.25, 1.2, 4],
  build(k) {
    const lod = k.lod, STONE = '#d9d5c9';
    face(k, DAL, 0, 8.5, { wall: STONE, glass: '#222c31', refl: .3, bay: 2.4, floor: 8.5, win: [.78, .8], recess: .5, bars: [1, 0] });       // porte-cochere level
    ledge(k, inset(DAL, -2.6), DAL, 8.5, '#2d363c');                                                                                        // dark curved canopy
    face(k, DAL, 8.5, 18.6, { wall: STONE, glass: '#33454c', refl: .4, bay: 1.6, floor: 6.2, win: [.9, .72], recess: .2, bars: [1, 0] });       // curved glazed floors
    skin(k, inset(DAL, -.6), 18.6, 19.6, STONE);
    face(k, DAL, 19.6, 25.5, { wall: '#cfcbc0', glass: '#2e3a40', refl: .2, bay: 1.1, floor: 8, win: [.5, .85], recess: .4, bars: [0, 0] });     // louvre band
    if (lod < 2) { const T = tidy(DAL); T.forEach((p, i) => k.fins(p, T[(i + 1) % T.length], 19.6, 25.5, { every: lod ? 2.2 : 1.1, w: .35, out: .3, colour: '#e4e1d8' })); }
    k.cap(inset(DAL, -.6), 25.5, '#c9c6bc');
    // tapering glass shaft: thin slices, each a little smaller than the one below
    const top = 205, n = lod === 0 ? 14 : lod === 1 ? 6 : 3, y0 = 25.5, step = (top - y0) / n;
    for (let s = 0; s < n; s++) face(k, inset(DAL, 1.2 + 5.8 * (s / n)), y0 + s * step, y0 + (s + 1) * step + .02, DAL_GLASS);
    // crown: setback with white blades
    const C = inset(DAL, 7.4);
    face(k, C, top, 226, { ...DAL_GLASS, wall: '#dfe4e5', glass: '#26485a', bay: 2.4, floor: 5.4, win: [.5, .9] });
    if (lod < 2) { const T = tidy(C); T.forEach((p, i) => k.fins(p, T[(i + 1) % T.length], top, 226, { every: lod ? 4.8 : 2.4, w: .4, out: .35, colour: '#eceeee' })); }
    k.cap(C, 226, '#a9b0b3');
    if (lod < 2) { k.box(-612, 335, 9, 7, 226, 230, '#9ba2a5'); k.box(-621, 330, 5, 5, 226, 228.5, '#9ba2a5'); }
  },
});

// ---------- Copley Place: Westin and Marriott towers, and the mall podium ----------
// Photos: The-Westin-Copley-Place-Boston-54924730375, Copley-Place-aerial-view-December-2018. Taupe precast with ribbon windows and light spandrel bands.
const TAUPE = { wall: '#958876', glass: '#4f5f68', refl: .3, bay: 3.7, floor: 3.5, win: [.92, .42], recess: .35, bars: [1, 0] };
const WESTIN_A = [[-199.4, 349.9], [-201.1, 348.6], [-222.1, 314.7], [-211.4, 309], [-202.1, 312], [-189.3, 332.3], [-196.9, 336.8]];
const WESTIN_B = [[-182.2, 334], [-159.3, 320], [-151.2, 321.9], [-143, 335], [-178.2, 356.7], [-179.5, 353.5], [-177.6, 341.4]];
const WESTIN_L1 = [[-167.9, 326.2], [-168.5, 326.6], [-158, 343.3], [-157.4, 342.9]];
const WESTIN_L2 = [[-198.6, 320.3], [-198.3, 320.8], [-214.3, 330.6], [-214.6, 330.2]];
const MARRIOTT = [[-182, 354.4], [-187.4, 357.9], [-195.9, 355.4], [-199.4, 349.9], [-196.9, 336.8], [-189.3, 332.3], [-182.2, 334], [-177.6, 341.4], [-179.5, 353.5]];
function towerTop(k, ring, y, plant) {
  k.roof(ring, y, { floor: '#85817a', wall: '#8f8374', height: 1.2, thick: .5 });
  const c = obb(ring); const o = c.at(0, 0);
  k.box(o[0], o[1], c.a * 1.1, c.b * .9, y, y + plant, '#8a8479');
  if (k.lod < 2) hvac(k, c.at(c.a * .4, 0)[0], c.at(c.a * .4, 0)[1], 3, 3, 1.8, y);
}
prudential.push({
  name: 'Westin Copley Place', home: 'backbay', outline: [WESTIN_A, WESTIN_B, WESTIN_L1, WESTIN_L2], height: 137.5, error: [.25, 1.2, 4],
  build(k) {
    for (const R of [WESTIN_A, WESTIN_B]) {
      face(k, R, 0, 137.5, TAUPE);
      ledges(k, R, 6, 137.5, 3.5, { out: .32, h: .7, colour: '#a79b88' });
      if (k.lod < 2) { const T = tidy(R); T.forEach((p, i) => k.fins(p, T[(i + 1) % T.length], 12, 137.5, { every: 7.4, w: .7, out: .35, colour: '#8d8070' })); }
      towerTop(k, R, 137.5, 4.5);
    }
  },
});
prudential.push({
  name: 'Marriott Copley Place', home: 'backbay', outline: [MARRIOTT], height: 147.7, error: [.25, 1.2, 4],
  build(k) {
    face(k, MARRIOTT, 0, 147.7, { ...TAUPE, wall: '#a59885', bay: 3.9 });
    ledges(k, MARRIOTT, 6, 147.7, 3.5, { out: .32, h: .7, colour: '#b6a995' });
    if (k.lod < 2) { const T = tidy(MARRIOTT); T.forEach((p, i) => k.fins(p, T[(i + 1) % T.length], 14, 147.7, { every: 7.8, w: .7, out: .35, colour: '#8d8070' })); }
    towerTop(k, MARRIOTT, 147.7, 5);
  },
});

// Copley Place mall podium: taupe precast, banded, with an octagonal glass skylight and a glass pyramid (aerial photo, Dec 2018).
const COPLEY_LOW = [[-94.6, 417.2], [-139.7, 443.8], [-181.6, 379.8], [-175.6, 375.7], [-187.4, 357.9], [-182, 354.4], [-179.5, 353.5], [-178.2, 356.7], [-143, 335], [-151.2, 321.9], [-159.3, 320], [-182.2, 334], [-189.3, 332.3], [-202.1, 312], [-211.4, 309], [-190.3, 295.4], [-187.7, 296], [-181.9, 292.4], [-184.8, 291.8], [-130.6, 257.9], [-124.9, 259.4], [-147.4, 273.5], [-132.2, 297], [-113.7, 301.3], [-117.9, 319.4], [-140.5, 333.5], [-125.8, 356.8], [-88.9, 365.3], [-77.9, 358.6], [-70, 360.4], [-62.9, 371.2], [-33.1, 378.8]];
const COPLEY_UP = [[-147.4, 273.5], [-124.9, 259.4], [-67.8, 272.7], [-60.8, 283.9], [-52.9, 285.7], [-41.7, 278.7], [-3.6, 287.5], [6.4, 309.5], [-12.1, 324.6], [-16.3, 343.2], [-6.2, 362], [-33.1, 378.8], [-62.9, 371.2], [-70, 360.4], [-77.9, 358.6], [-88.9, 365.3], [-125.8, 356.8], [-140.5, 333.5], [-117.9, 319.4], [-113.7, 301.3], [-132.2, 297]];
const COPLEY_OCT = [[-64.6, 300.6], [-56.7, 302.4], [-49.7, 313.6], [-51.8, 323], [-63, 329.8], [-70.8, 328], [-78.5, 316], [-76.5, 307.4]];
const sharedWith = (a, b, other) => other.some(p => Math.hypot(p[0] - a[0], p[1] - a[1]) < .4) && other.some(p => Math.hypot(p[0] - b[0], p[1] - b[1]) < .4);
prudential.push({
  name: 'Copley Place mall', home: 'backbay', outline: [COPLEY_LOW, COPLEY_UP, COPLEY_OCT], height: 42.3, error: [.25, 1.2, 4],
  build(k) {
    const low = { ...TAUPE, wall: '#a89a86', bay: 5.2, floor: 4.6, win: [.62, .5] }, up = { ...TAUPE, wall: '#a99c88', bay: 4.4, floor: 4.6, win: [.7, .42] };
    const L = tidy(COPLEY_LOW), U = tidy(COPLEY_UP);
    L.forEach((p, i) => { const q = L[(i + 1) % L.length]; if (!sharedWith(p, q, COPLEY_UP)) k.wall(p, q, 0, 18.5, low, 0, i + 1); });
    U.forEach((p, i) => { const q = U[(i + 1) % U.length]; k.wall(p, q, 0, 42.3, up, 0, i + 1); });
    ledges(k, COPLEY_UP, 5, 42.3, 4.6, { out: .35, h: .6, colour: '#b9ad9b' });
    k.roof(COPLEY_LOW, 18.5, { floor: '#7c7a76', wall: '#a89a86', height: .9, thick: .35 });
    k.roof(COPLEY_UP, 42.3, { floor: '#85827c', wall: '#a99c88', height: 1, thick: .4 });
    glassPyramid(k, COPLEY_OCT, 42.3, 50, { bands: [.4, .7] });                // the big octagonal skylight
    glassPyramid(k, circle(-80, 371, 10.5, 8), 18.5, 25.5, { bands: [.5] });
    for (const [x, z, w, d] of [[-100, 280, 8, 8], [-96, 330, 10, 8], [-60, 345, 8, 6], [-30, 310, 9, 9]]) k.box(x, z, w, d, 42.3, 46, '#8a857c');
    for (const [x, z] of [[-75, 285], [-40, 300], [-25, 335], [-100, 345]]) hvac(k, x, z, 4, 4, 2.2, 42.3);
  },
});

// Colonnade hotel (120 Huntington): pale stone slab with rows of paired windows.
const COLONNADE = [[-294, 383.3], [-321.2, 400.4], [-336.7, 376.1], [-310.2, 362.5], [-306.8, 362.8], [-304.5, 364.8]];
prudential.push({
  name: 'Colonnade hotel', home: 'backbay', outline: [COLONNADE], height: 52.5, error: [.25, 1.2, 4],
  build(k) {
    face(k, COLONNADE, 0, 6, { wall: '#d7d2c3', glass: '#2e393f', refl: .3, bay: 4.4, floor: 6, win: [.75, .85], recess: .45, bars: [1, 0] });
    face(k, COLONNADE, 6, 52.5, { wall: '#dedacd', glass: '#46555c', refl: .3, bay: 3.4, floor: 3.4, win: [.55, .6], recess: .3, bars: [1, 0] });
    ledges(k, COLONNADE, 6, 52.5, 3.4, { out: .2, h: .35, colour: '#e6e2d6', skip: 1 });
    k.roof(COLONNADE, 52.5, { floor: '#85847f', wall: '#dedacd', height: 1, thick: .35 });
    k.box(-318, 380, 14, 10, 52.5, 56, '#c8c4b8', { rot: .5 });
  },
});

// 200 Clarendon. Preserve both surveyed parts, including the notches at
// each end of the parallelogram and the much shorter triangular podium.
const hancock=LANDMARKS.find(l=>l.slug==='hancock-200-clarendon');
prudential.push({
  name:'John Hancock Tower',home:'backbay',outline:hancock.outline,
  height:241,replaces:hancock.slug,error:[.18,.9,3],
  build(k){
    const mirror={wall:'#658296',glass:'#789bae',refl:.88,bay:1.52,floor:3.83,
      win:[.975,.967],bars:[0,0],recess:.045,metal:.45};
    for(const part of hancock.parts){
      const r=tidy(part.ring),h=part.h;
      face(k,r,0,7.5,{...mirror,wall:'#7c8889',glass:'#364655',bay:3.05,floor:7.5,win:[.88,.93]});
      face(k,r,7.5,h,mirror);
      k.roof(r,h,{floor:'#737f84',wall:'#8da3ac',height:.58,thick:.23});
      if(h<100)continue;
      for(const p of r)k.box(...p,.22,.22,7.5,h,'#98b0bb',{metal:true});
      if(k.lod<2){
        for(const y of [75,151,226])skin(k,inset(r,-.055),y,y+.65,'#4b6474');
        for(let i=-2;i<=2;i++){
          const x=191+i*6,z=161+i*10;
          k.box(x,z,9,6,h,h+1.3,'#919da0',{rot:-.54});
          k.box(x,z,7,4,h+1.3,h+1.44,'#495764',{rot:-.54});
        }
      }
    }
  }
});

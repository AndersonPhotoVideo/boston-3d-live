import { SURF, beam } from './kit.js';
import { Glasshouse, Sheet, lamplit } from './glasshouse.js';
import { metre, at, xyz, block, solid, closed, elevator, entrance, shelter } from './copley-square.js';

// The small blank boxes on other streets, made into what they are, the way copley-square.js did it round the square.
// Places and sizes: OpenStreetMap footprints checked over the overhead photo. Looks: Commons photographs, used as reference only.
//   Arlington station    glass lift house and stair house on Boylston Street (photos)
//   Park Street station  two granite houses of 1897, the steel south house and a lift on the Common (photos; the lift's walls are a guess),
//                        two glass stair covers across Tremont Street (roofs from the overhead photo, sides a guess)
//   Bowdoin station      the concrete wedge on Cambridge Street (photos)
//   Prudential station   two covered stairs on Huntington Avenue (tagged so; the glass sides are a guess)
//   Common garage        a pavilion with a pale metal roof (roof from the overhead photo, walls a guess)
//   bus shelters         Huntington Avenue, Massachusetts Avenue, St. James Avenue (tagged so; the usual city pattern)
//   parking booth        Newbury Street, at the mouth of a car park (a guess)
// Everything is `ghost`: trees, lamps and parked cars keep their places.
const STEEL = { metal: true }, GRANITE = { finish: SURF.GRANITE }, BLACK = '#1b1e22', STONE = '#b3a897', PALE = '#c3b9a8';

// ---------- printed signs, one sheet for everything here ----------
const W = 2048, H = 1024, SPOT = { arlington: [0, 0, 1024, 210], park: [0, 220, 1024, 210], prudential: [0, 440, 1024, 210], bowdoin: [0, 660, 1024, 210], garage: [1024, 0, 1024, 210], parking: [1024, 220, 1024, 210], blue: [1034, 440, 500, 210], map: [1544, 440, 500, 420] };
let canvas = null;
function sheet(T) {
  if (!canvas) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); c.textAlign = 'center'; c.textBaseline = 'middle';
    const fill = (q, x, y, w, h) => { c.fillStyle = q; c.fillRect(x, y, w, h); };
    const text = (s, x, y, size, q, max) => { c.fillStyle = q; c.font = `bold ${size}px Arial, sans-serif`; c.fillText(s, x, y, max); };
    for (const [y, name, line, q] of [[0, 'ARLINGTON', 'TO ALL TRAINS', '#0f8a4b'], [220, 'PARK STREET', 'GREEN LINE  &  RED LINE', '#0f8a4b'], [440, 'PRUDENTIAL', 'GREEN LINE  E', '#0f8a4b'], [660, 'BOWDOIN', 'BLUE LINE', '#1d4f9c']]) {
      fill('#f1f2ee', 0, y, 1024, 210); fill(q, 0, y, 1024, 128); text(name, 512, y + 69, 108, '#ffffff', 940); text(line, 512, y + 170, 48, '#17181a', 900);
    }
    fill('#26332f', 1024, 0, 1024, 210); text('BOSTON COMMON GARAGE', 1536, 110, 78, '#f3f1e8', 960);
    fill('#1c4f8f', 1024, 220, 1024, 210); fill('#f3f3ef', 1044, 235, 180, 180); text('P', 1134, 330, 170, '#1c4f8f', 170); text('PARKING', 1630, 330, 130, '#f3f3ef', 760);
    const g = c.createLinearGradient(1034, 440, 1534, 650); g.addColorStop(0, '#1c3f9a'); g.addColorStop(.6, '#2a5fc4'); g.addColorStop(1, '#123072'); c.fillStyle = g; c.fillRect(1034, 440, 500, 210);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(1130, 690, 70 + i * 42, 3.5, 5.9); c.stroke(); } fill('#f4f4f2', 1300, 520, 190, 20); fill('#cfdaf2', 1300, 556, 130, 12);
    fill('#f2f1ea', 1544, 440, 500, 420); fill('#17181a', 1544, 440, 500, 54); text('SUBWAY MAP', 1794, 469, 36, '#ffffff', 440); c.lineWidth = 12;
    for (const [q, ...p] of [['#0f8a4b', 1570, 790, 1780, 660, 1900, 540], ['#d0342c', 1620, 520, 1780, 660, 1850, 840], ['#1d5fb0', 1700, 530, 1860, 600, 2010, 560], ['#e58a1f', 1760, 520, 1800, 650, 1690, 840]]) { c.strokeStyle = q; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineTo(p[4], p[5]); c.stroke(); }
    canvas = new T.CanvasTexture(cv); canvas.colorSpace = T.SRGBColorSpace; canvas.anisotropy = 8;
  }
  return lamplit(T, 'street-print', { color: '#ffffff', emissive: '#ffffff', map: canvas, d: .08, n: .7 });
}
function print(S, name, x, y, z, w, h, n) {
  const [a, b, cw, ch] = SPOT[name], r = [n[1], -n[0]], p = (i, j) => [x + r[0] * i * w / 2, y + j * h / 2, z + r[1] * i * w / 2];
  const u0 = (a + 3) / W, u1 = (a + cw - 3) / W, v0 = 1 - (b + ch - 3) / H, v1 = 1 - (b + 3) / H;
  S.poly([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], [1, 1, 1], [n[0], 0, n[1]], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
}
const ink = { print, sheet };
// Dark glass by day, a lit room after dark.
const glassLit = T => lamplit(T, 'street-glass', { color: '#343d41', emissive: '#ffd9a0', n: .5, roughness: .25 });

// A box of any thinness (Kit.box drops corners that lie within a few centimetres of each other). No underside.
function slab(k, f, s0, s1, d0, d1, y0, y1, colour, { finish = 0, metal = false } = {}) {
  const r = block(f, s0, s1, d0, d1), P = (p, y) => [p[0], y, p[1]];
  [[f.n, -1], [f.u, 1], [f.n, 1], [f.u, -1]].forEach(([n, e], i) => { const p = r[i], q = r[(i + 1) % 4]; k.poly([P(p, y0), P(q, y0), P(q, y1), P(p, y1)], colour, finish, [n[0] * e, 0, n[1] * e], metal); });
  k.poly(r.map(p => P(p, y1)), colour, finish, [0, 1, 0], metal);
}

// ---------- the four faces of a block a long and b deep (half sizes): 0 +u, 1 -u, 2 +n, 3 -n ----------
const faces = (f, a, b) => [0, 1, 2, 3].map(e => {
  const n = e < 2 ? f.u.map(v => e ? -v : v) : f.n.map(v => e > 2 ? -v : v), p = (c, out) => e < 2 ? [e ? -a - out : a + out, c] : [c, e > 2 ? -b - out : b + out];
  return {
    n, half: e < 2 ? b : a,
    quad: (c, w, y0, y1, out) => [[c - w / 2, y0], [c + w / 2, y0], [c + w / 2, y1], [c - w / 2, y1]].map(([s, y]) => xyz(f, ...p(s, out), y)),
    bar(k, c, w, y0, y1, out, colour, o) { const [s0, d0] = p(c - w / 2, -.04), [s1, d1] = p(c + w / 2, out); slab(k, f, Math.min(s0, s1), Math.max(s0, s1), Math.min(d0, d1), Math.max(d0, d1), y0, y1, colour, o); },
    print(L, name, c, y, w, h, out) { const q = at(f, ...p(c, out)); print(L, name, q[0], y, q[1], w, h, n); },
  };
});
const lit = (S, face, ...r) => S.poly(face.quad(...r), [1, 1, 1], [face.n[0], 0, face.n[1]]);
// A hipped roof on a block: eaves a x b at y0, ridge at y1, ribs down every slope. `top` is half the length and width of the flat or ridge at the crown.
function hip(k, f, a, b, y0, y1, top, colour, rib, every, G = null) {
  const [r, q] = top, A = [[-a, -b], [a, -b], [a, b], [-a, b]], B = [[-r, -q], [r, -q], [r, q], [-r, q]], P = ([s, d], y) => xyz(f, s, d, y);
  A.forEach((p, i) => {
    const j = (i + 1) % 4, ring = [P(p, y0), P(A[j], y0), P(B[j], y1), P(B[i], y1)], m = [(p[0] + A[j][0]) / 2, (p[1] + A[j][1]) / 2], l = Math.hypot(...m), n = [(f.u[0] * m[0] + f.n[0] * m[1]) / l, 1.2, (f.u[1] * m[0] + f.n[1] * m[1]) / l];
    const flat = q < .05 && i % 2 ? [ring[0], ring[1], ring[2]] : ring;
    if (G) G.pane(flat, 'roof'); else k.poly(flat, colour, 0, n);
    if (!every) return;
    beam(k, P(p, y0 + .03), P(B[i], y1 + .03), .1, rib); beam(k, P(p, y0), P(A[j], y0), .12, rib);
    const L = Math.hypot(A[j][0] - p[0], A[j][1] - p[1]), N = Math.round(L / every), ax = i % 2 ? 1 : 0, sgn = Math.sign(A[j][ax] - p[ax]), crown = ax ? q : r, half = ax ? b : a;
    for (let c = 1; c < N; c++) {   // a rib runs up to the crown, or to the hip it meets
      const t = -half + c / N * 2 * half, over = Math.max(0, (Math.abs(t) - crown) / (half - crown || 1)), u = 1 - over, e = ax ? a + (r - a) * u : b + (q - b) * u, s = i === 0 || i === 3 ? -1 : 1;
      beam(k, P(ax ? [s * a, t * sgn * sgn] : [t, s * b], y0 + .03), P(ax ? [s * e, t] : [t, s * e], y0 + (y1 - y0) * u + .03), .055, rib);
    }
  });
  if (r > 0 && q > .05) k.cap(block(f, -r, r, -q, q), y1, colour); else beam(k, P([-r, 0], y1 + .05), P([r, 0], y1 + .05), .2, rib);
}

// ========== Park Street: the granite houses of 1897. Doors on the +u end, a map on the other ==========
function granite(k, f, l, d) {
  const near = k.lod === 0, a = l / 2 - .2, b = d / 2 - .2, TOP = 3.35, COP = '#46524f', RIB = '#6d8079';
  if (k.lod > 1) { k.prism(block(f, -a, a, -b, b), 0, 3.8, STONE, '#46524f'); hip(k, f, a + .2, b + .2, 3.8, 5.3, [a - b, 0], COP, RIB, 0); return; }
  const F = faces(f, a, b), S = new Sheet(), L = new Sheet();
  solid(k, f, -a - .12, a + .12, -b - .12, b + .12, 0, .42, '#9d9384', GRANITE); solid(k, f, -a, a, -b, b, .42, TOP, STONE, GRANITE);
  for (const [o, y0, y1, c] of [[.06, 2.2, 2.3, PALE], [.08, TOP, TOP + .22, PALE], [.2, TOP + .22, TOP + .34, '#a89d8c'], [.32, TOP + .34, TOP + .48, PALE]]) solid(k, f, -a - o, a + o, -b - o, b + o, y0, y1, c, { ...GRANITE, bottom: true });
  F.forEach((q, e) => {
    for (const s of [-1, 1]) q.bar(k, s * (q.half - .3), .6, .42, TOP, .09, PALE, GRANITE);     // corner pilasters
    if (e > 1) {
      // five small barred windows under the cornice, and the joints between the granite courses
      const n = 5, w = (2 * a - 1.9) / n;
      for (let i = 0; i < n; i++) {
        const c = (i - 2) * w; lit(S, q, c, w - .5, 2.42, 3.14, .015);
        if (near) { for (const s of [-1, 1]) q.bar(k, c + s * (w - .42) / 2, .08, 2.38, 3.18, .05, '#2b2723', STEEL); for (const y of [2.4, 3.14]) q.bar(k, c, w - .4, y - .03, y + .05, .05, '#2b2723', STEEL); for (let j = 1; j < 5; j++) q.bar(k, c - (w - .5) / 2 + j * (w - .5) / 5, .035, 2.42, 3.14, .035, '#2b2723', STEEL); q.bar(k, c, w - .5, 2.76, 2.8, .035, '#2b2723', STEEL); }
      }
      if (near) for (const y of [1.02, 1.62]) q.bar(k, 0, 2 * a - 1.3, y, y + .025, .006, '#8b8172');
    } else if (e === 0) {
      // the doors: a dark timber front, four glazed leaves, a lit transom and the sign
      q.bar(k, 0, 2 * b - 1.3, .05, 3.2, .03, '#2d2722');
      const n = 4, w = (2 * b - 1.6) / n;
      for (let i = 0; i < n; i++) { const c = (i - 1.5) * w; lit(S, q, c, w - .22, .75, 2.02, .045); lit(S, q, c, w - .12, 2.72, 3.12, .045); if (near) { q.bar(k, c, w - .06, .1, .68, .06, '#3b332c'); q.bar(k, c + (i % 2 ? -1 : 1) * (w / 2 - .18), .04, 1, 1.45, .12, '#b59a5c', STEEL); } }
      q.bar(k, 0, 2 * b - 1.2, 2.12, 2.64, .16, BLACK, STEEL); q.print(L, 'park', 0, 2.38, 2.3, .471, .17);
    } else { q.bar(k, 0, 1.95, .85, 2.14, .06, BLACK, STEEL); q.print(L, 'map', 0, 1.5, 1.4, 1.17, .07); }
  });
  hip(k, f, a + .28, b + .28, TOP + .48, TOP + 1.95, [a - b, 0], COP, RIB, near ? .62 : 1.6);
  k.extras.push(S.mesh(k.T, glassLit(k.T)), L.mesh(k.T, sheet(k.T)));
  k.bulbs([-1, 1].map(s => [...xyz(f, a + .28, s * (b - .35), 2.5), '#ffe2b0']), .05, 1.5);
}
// The south house: granite corners, a green-grey steel cage full of glass, a glass roof, and doors on the +u end.
function cage(k, f, l, d) {
  const near = k.lod === 0, a = l / 2 - .15, b = d / 2 - .15, TOP = 2.95, PAINT = '#62716f', DARK = '#46534f';
  if (k.lod > 1) { k.prism(block(f, -a, a, -b, b), 0, TOP, PAINT, '#7d8f90'); hip(k, f, a + .2, b + .2, TOP, 4.2, [a - b, 0], '#7d8f90', PAINT, 0); return; }
  const G = new Glasshouse(k, 1.1), L = new Sheet(), F = faces(f, a, b);
  F.forEach((q, e) => {
    if (!e) return;
    const w = 2 * q.half, n = Math.round(w / 1.6); q.bar(k, 0, w + .2, 0, .85, .12, STONE, GRANITE); q.bar(k, 0, w + .24, .85, .95, .16, PALE, GRANITE);
    G.pane(q.quad(0, w, .95, TOP, -.05), 'clear');
    for (let i = 0; i <= n; i++) q.bar(k, -w / 2 + i / n * w, .13, .95, TOP, .07, PAINT, STEEL);
    if (near) { for (let i = 0; i < n * 5; i++) if (i % 5) q.bar(k, -w / 2 + i / n / 5 * w, .035, .95, 2.5, .02, DARK, STEEL); for (const y of [1.45, 1.95, 2.45]) q.bar(k, 0, w, y, y + .05, .03, DARK, STEEL); }
  });
  for (const s of [-1, 1]) for (const e of [-1, 1]) { solid(k, f, s * a - .36, s * a + .36, e * b - .36, e * b + .36, 0, 1.1, STONE, GRANITE); solid(k, f, s * a - .2, s * a + .2, e * b - .2, e * b + .2, 1.1, TOP, PAINT, STEEL); if (near) for (let i = 0; i < 9; i++) F[s > 0 ? 0 : 1].bar(k, e * (b - .02), .34, 1.25 + i * .18, 1.31 + i * .18, .24, DARK, STEEL); }
  solid(k, f, -a - .16, a + .16, -b - .16, b + .16, TOP, TOP + .18, PAINT, { ...STEEL, bottom: true });
  hip(k, f, a + .35, b + .35, TOP + .18, TOP + 1.4, [a - b, 0], '#8fa0a2', PAINT, near ? .7 : 1.6, G);
  // the sign over four leaves that stand open
  const q = F[0]; q.bar(k, 0, 3.5, 2.5, 3.16, .24, BLACK, STEEL); q.print(L, 'park', 0, 2.83, 2.95, .605, .25);
  for (const c of [-1.35, -.5, .5, 1.35]) { const p = xyz(f, a + .1, c, 0), r = xyz(f, a + .92, c + .18, 0), up = (v, y) => [v[0], y, v[2]]; G.pane([up(p, 1), up(r, 1), up(r, 2.3), up(p, 2.3)], 'clear'); k.poly([up(p, .12), up(r, .12), up(r, 1), up(p, 1)], PAINT, 0, [f.n[0], 0, f.n[1]], true); k.poly([up(p, .12), up(r, .12), up(r, 1), up(p, 1)], PAINT, 0, [-f.n[0], 0, -f.n[1]], true); for (const v of [p, r]) beam(k, up(v, .08), up(v, 2.42), .08, PAINT, STEEL); beam(k, up(p, 2.38), up(r, 2.38), .08, PAINT, STEEL); }
  well(k, G, f, a, b, 1.4);
  k.extras.push(L.mesh(k.T, sheet(k.T))); G.finish();
}
// Inside a stair cover: a pale landing at the +u end, then the dark well with its handrails and a lit wall at the back.
function well(k, G, f, a, b, land) {
  const quad = (s0, s1, d, y, c) => G.room([xyz(f, s0, -d, y), xyz(f, s1, -d, y), xyz(f, s1, d, y), xyz(f, s0, d, y)], c);
  quad(a - land, a, b, .05, [.5, .49, .46]); quad(-a + .05, a - land, b - .05, .06, [.05, .055, .06]);
  for (let i = 0; i < 4; i++) quad(a - land - .32 - i * .42, a - land - .05 - i * .42, b - .15, .07, [.3 - i * .06, .29 - i * .06, .27 - i * .06]);   // the first treads catch the light
  for (const d of [-b + .18, 0, b - .18]) beam(k, xyz(f, a - land + .25, d, .98), xyz(f, -a + .5, d, .25), .06, '#8f9498', STEEL);
  G.crate(...at(f, -a + .2, 0), .1, 2 * b - .3, .05, 2.3, [.55, .54, .5], { rot: f.t });
}

// ========== glass stair covers: Arlington and the far side of Tremont Street. Open on the +u end ==========
// cover: how much of the length has a roof, from the back; the rest is an open stair behind a railing.
function stairs(k, f, l, w, words, { cover = 1, ads = true } = {}) {
  const near = k.lod === 0, a = l / 2, b = w / 2, TOP = 2.75, m = -a + l * cover, IRON = '#22282a';
  if (k.lod > 1) { k.prism(block(f, -a, m, -b, b), 0, TOP, '#46565a', '#8fa0a3'); if (cover < 1) k.prism(block(f, m, a, -b, b), 0, .95, IRON, '#14171a'); return; }
  const G = new Glasshouse(k, 1), L = new Sheet(), n = Math.max(2, Math.round(l * cover / 1.65));
  for (const e of [-1, 1]) solid(k, f, -a - .12, a + .12, e * b - .14, e * b + .14, 0, .24, '#9a7f76', GRANITE); solid(k, f, -a - .12, -a + .14, -b, b, 0, .24, '#9a7f76', GRANITE);
  const rail = (p, q, count) => { for (const y of [.36, 1.02]) beam(k, [p[0], y, p[1]], [q[0], y, q[1]], .08, IRON, STEEL); if (near) for (let i = 1; i < count; i++) { const t = i / count, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; beam(k, [x, .36, z], [x, 1.02, z], .03, IRON, STEEL); } };
  for (const e of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const s0 = -a + i / n * (m + a), s1 = -a + (i + 1) / n * (m + a); G.pane([xyz(f, s0, e * b, .3), xyz(f, s1, e * b, .3), xyz(f, s1, e * b, TOP), xyz(f, s0, e * b, TOP)], 'clear');
      if (ads) { const p = at(f, (s0 + s1) / 2, e * (b + .06)); print(L, 'blue', p[0], 2.28, p[1], s1 - s0 - .22, .62, f.n.map(v => v * e)); }
    }
    for (let i = 0; i <= n; i++) { const p = at(f, -a + i / n * (m + a), e * b); beam(k, [p[0], .2, p[1]], [p[0], TOP, p[1]], i % n ? .1 : .2, IRON, STEEL); }
    rail(at(f, -a, e * b), at(f, a, e * b), Math.round(l / .14));
    if (cover < 1) { const p = at(f, a, e * b); beam(k, [p[0], .2, p[1]], [p[0], 1.12, p[1]], .2, IRON, STEEL); }
    for (const [y, h] of [[1.9, .07], [TOP, .2]]) beam(k, xyz(f, -a - .06, e * b, y), xyz(f, m + .06, e * b, y), h, IRON, STEEL);
  }
  G.pane([xyz(f, -a, -b, .3), xyz(f, -a, b, .3), xyz(f, -a, b, TOP), xyz(f, -a, -b, TOP)], 'clear'); rail(at(f, -a, -b), at(f, -a, b), Math.round(w / .14)); beam(k, xyz(f, -a, -b, TOP), xyz(f, -a, b, TOP), .2, IRON, STEEL);
  // a glass roof on cross bars, the sign over the mouth
  G.pane([xyz(f, -a - .1, -b - .1, TOP + .12), xyz(f, m + .1, -b - .1, TOP + .12), xyz(f, m + .1, b + .1, TOP + .12), xyz(f, -a - .1, b + .1, TOP + .12)], 'roof');
  for (let i = 0; i <= n * 2; i++) { const s = -a + i / n / 2 * (m + a); beam(k, xyz(f, s, -b, TOP + .08), xyz(f, s, b, TOP + .08), .07, '#5b666a', STEEL); }
  const sw = Math.min(2.3, w - .1), p = at(f, m + .16, 0); solid(k, f, m + .02, m + .14, -b, b, TOP - .42, TOP + .12, IRON, STEEL); print(L, words, p[0], TOP - .15, p[1], sw, sw * .205, f.u);
  well(k, G, f, a, b, Math.min(.7, l * .12));
  k.extras.push(L.mesh(k.T, sheet(k.T))); G.finish();
}

// ========== the lift house on the Common: a small granite block under a pyramid roof. Doors on +u ==========
function lift(k, f, l, d) {
  const a = l / 2 - .2, b = d / 2 - .2, TOP = 3.1;
  if (k.lod > 1) { k.prism(block(f, -a, a, -b, b), 0, TOP, STONE, '#5b524a'); hip(k, f, a + .3, b + .3, TOP, 4.5, [0, 0], '#5b524a', '#443c36', 0); return; }
  const F = faces(f, a, b), S = new Sheet(), L = new Sheet(), near = k.lod === 0;
  solid(k, f, -a - .08, a + .08, -b - .08, b + .08, 0, .4, '#9d9384', GRANITE); solid(k, f, -a, a, -b, b, .4, TOP, STONE, GRANITE); solid(k, f, -a - .14, a + .14, -b - .14, b + .14, TOP - .22, TOP, PALE, { ...GRANITE, bottom: true });
  F.forEach((q, e) => {
    for (const s of [-1, 1]) q.bar(k, s * (q.half - .2), .4, .4, TOP - .22, .06, PALE, GRANITE);
    if (e) { lit(S, q, 0, 1.1, 1.9, 2.6, .02); for (const y of [1.86, 2.6]) q.bar(k, 0, 1.2, y, y + .06, .06, '#2b2723', STEEL); if (near) for (let i = -2; i <= 2; i++) q.bar(k, i * .22, .035, 1.9, 2.62, .05, '#2b2723', STEEL); return; }
    q.bar(k, 0, 1.6, .05, 2.3, .05, '#4d5254', STEEL); for (const s of [-1, 1]) { q.bar(k, s * .34, .62, .12, 2.15, .08, '#a3a5a2', STEEL); lit(S, q, s * .34, .3, 1.1, 1.9, .085); }
    q.bar(k, 0, 1.9, 2.36, 2.78, .1, BLACK, STEEL); q.print(L, 'park', 0, 2.57, 1.8, .369, .115);
  });
  hip(k, f, a + .34, b + .34, TOP, TOP + 1.35, [0, 0], '#5b524a', '#443c36', near ? .4 : 1);
  k.extras.push(S.mesh(k.T, glassLit(k.T)), L.mesh(k.T, sheet(k.T))); k.bulbs([[...xyz(f, a + .24, 0, 2.95), '#ffe2b0']], .05, 1.5);
}

// ========== Bowdoin: a wedge of board-marked concrete, tall at the glazed +u end ==========
function wedge(k, f, l, d) {
  const a = l / 2, b = d / 2, HI = 4.7, LO = 1.1, C = '#8d8577', C2 = '#7b7467', near = k.lod === 0, up = s => LO + (HI - LO) * Math.min(1, (s + a) / (l - 1.5));
  const O = { finish: SURF.CONCRETE ?? 0 }, crest = a - 1.5;
  for (const e of [-1, 1]) for (const [o, c] of k.lod > 1 ? [[0, C]] : [[0, C], [.34, C2]]) { const D = e * (b - o), n = e * (o ? -1 : 1); k.poly([xyz(f, -a, D, 0), xyz(f, a, D, 0), xyz(f, a, D, HI), xyz(f, crest, D, HI), xyz(f, -a, D, LO)], c, O.finish, [f.n[0] * n, 0, f.n[1] * n]); }
  k.poly([xyz(f, -a, -b, 0), xyz(f, -a, b, 0), xyz(f, -a, b, LO), xyz(f, -a, -b, LO)], C, O.finish, [-f.u[0], 0, -f.u[1]]);
  k.poly([xyz(f, -a, -b, LO), xyz(f, crest, -b, HI), xyz(f, crest, b, HI), xyz(f, -a, b, LO)], '#968e80', O.finish, [-f.u[0] * .6, 1, -f.u[1] * .6]); k.cap(block(f, crest, a, -b, b), HI, '#968e80', O.finish);
  if (k.lod > 1) { k.poly([xyz(f, a - .6, -b, 0), xyz(f, a - .6, b, 0), xyz(f, a - .6, b, HI), xyz(f, a - .6, -b, HI)], '#2d3437', 0, [f.u[0], 0, f.u[1]]); return; }
  for (const e of [-1, 1]) { const p = (s, D, y) => xyz(f, s, e * D, y); k.poly([p(a, b, 0), p(a, b - .34, 0), p(a, b - .34, HI), p(a, b, HI)], '#9b9385', O.finish, [f.u[0], 0, f.u[1]]); }
  solid(k, f, a - 1.2, a, -b + .3, b - .3, HI - .38, HI, C2, { ...O, bottom: true });
  // board marks
  if (near) for (const e of [-1, 1]) for (let i = 1; i < 14; i++) { const s = -a + i / 14 * l; beam(k, xyz(f, s, e * (b + .004), .05), xyz(f, s, e * (b + .004), up(s) - .08), .022, '#7f7769'); }
  // the glazed front, set back under the hood: doors, the sign, tall lights above
  const S = new Sheet(), L = new Sheet(), front = a - 1, q = faces(f, front, b - .34)[0], w = 2 * (b - .34);
  q.bar(k, 0, w, .02, HI - .38, .02, '#33302b', STEEL); for (let i = 0; i < 4; i++) { const c = (i - 1.5) * w / 4; lit(S, q, c, w / 4 - .12, .5, 2.12, .03); lit(S, q, c, w / 4 - .08, 2.85, HI - .5, .03); if (near) q.bar(k, c + (i % 2 ? -1 : 1) * (w / 8 - .12), .04, .95, 1.4, .1, '#b9bab6', STEEL); }
  for (let i = 0; i <= 4; i++) q.bar(k, (i - 2) * w / 4, .07, .02, HI - .38, .07, '#4b4339', STEEL); q.bar(k, 0, w, 3.5, 3.57, .06, '#4b4339', STEEL);
  q.bar(k, 0, w, 2.2, 2.8, .14, BLACK, STEEL); q.print(L, 'bowdoin', 0, 2.5, 2.6, .533, .155);
  k.cap(block(f, front, a, -b + .34, b - .34), .04, '#6d675c', O.finish);
  k.extras.push(S.mesh(k.T, glassLit(k.T)), L.mesh(k.T, sheet(k.T))); k.bulbs([-.8, .8].map(d0 => [...xyz(f, a - .45, d0, HI - .45), '#ffe2b0']), .09, 1.6);
}

// ========== the garage pavilions on the Common: stone corners, glass between, a pale metal roof with a dark skylight ==========
function pavilion(k, f, l, d) {
  const near = k.lod === 0, a = l / 2 - .6, b = d / 2 - .6, TOP = 2.95, ROOF = '#c9ced0', RIB = '#b1b8bb';
  if (k.lod > 1) { k.prism(block(f, -a, a, -b, b), 0, TOP, '#8b8a82', ROOF); hip(k, f, l / 2, d / 2, TOP, 4.6, [1.1, 1.1], ROOF, RIB, 0); return; }
  const G = new Glasshouse(k, 1.2), L = new Sheet(), F = faces(f, a, b);
  for (const s of [-1, 1]) for (const e of [-1, 1]) solid(k, f, s * a - .45, s * a + .45, e * b - .45, e * b + .45, 0, TOP, PALE, GRANITE);
  F.forEach((q, e) => {
    const w = 2 * q.half - .9, n = 5, door = e < 2;
    if (!door) q.bar(k, 0, w, 0, .5, .12, STONE, GRANITE);
    G.pane(q.quad(0, w, door ? .1 : .5, TOP - .3, 0), 'clear');
    for (let i = 0; i <= n; i++) q.bar(k, -w / 2 + i / n * w, .1, .05, TOP - .3, .06, '#2c3433', STEEL);
    q.bar(k, 0, w, TOP - .3, TOP, .14, '#2c3433', STEEL); q.bar(k, 0, w, 2.15, 2.23, .06, '#2c3433', STEEL);
    if (door) { q.print(L, 'garage', 0, TOP - .15, 3.4, .28, .15); for (const i of [1, 2, 3]) { q.bar(k, -w / 2 + (i + .5) / n * w, w / n - .1, .06, .3, .05, '#3a4342', STEEL); if (near) q.bar(k, -w / 2 + (i + .85) / n * w, .04, .9, 1.35, .12, '#c8c9c6', STEEL); } q.print(L, 'parking', 0, 2.42, 1.15, .236, .075); }
  });
  solid(k, f, -l / 2 + .05, l / 2 - .05, -d / 2 + .05, d / 2 - .05, TOP, TOP + .16, '#9aa1a3', { ...STEEL, bottom: true });
  hip(k, f, l / 2, d / 2, TOP + .16, 4.5, [1.1, 1.1], ROOF, RIB, near ? .48 : 1.4);
  solid(k, f, -1.05, 1.05, -1.05, 1.05, 4.48, 4.72, '#8d9496', STEEL); k.cap(block(f, -.95, .95, -.95, .95), 4.73, '#2b3235'); if (near) for (const i of [-.5, 0, .5]) { beam(k, xyz(f, i, -.98, 4.75), xyz(f, i, .98, 4.75), .05, '#8d9496', STEEL); beam(k, xyz(f, -.98, i, 4.75), xyz(f, .98, i, 4.75), .05, '#8d9496', STEEL); }
  // inside: a pale floor, the stone core with the stair and lift, lights under the ceiling
  G.room([[-a, -b], [a, -b], [a, b], [-a, b]].map(([s, e]) => xyz(f, s, e, .05)), [.46, .44, .4]); G.crate(...at(f, 0, 0), a * .95, b * .95, .05, TOP - .1, [.5, .48, .43], { rot: f.t });
  for (const s of [-1, 1]) { G.crate(...at(f, s * (a - 1), 0), .16, b, TOP - .1, TOP - .03, [1.7, 1.6, 1.4], { rot: f.t }); G.crate(...at(f, s * a * .49, 0), .06, 1.5, .05, 2.2, [.2, .21, .21], { rot: f.t }); }
  k.extras.push(L.mesh(k.T, sheet(k.T))); G.finish();
}

// ========== an attendant's booth at a car park ==========
function booth(k, f, l, d) {
  const a = l / 2 - .35, b = d / 2 - .35, near = k.lod === 0, GREY = '#565d60';
  if (k.lod > 1) { k.prism(block(f, -a, a, -b, b), 0, 2.6, '#4a5355', '#6f7677'); return; }
  const F = faces(f, a, b), S = new Sheet(), L = new Sheet();
  solid(k, f, -a - .1, a + .1, -b - .1, b + .1, 0, .16, '#9a968d'); solid(k, f, -a, a, -b, b, .16, 2.5, GREY, STEEL);
  F.forEach((q, e) => {
    const w = 2 * q.half, n = 3; for (let i = 0; i < n; i++) { const c = (i - 1) * w / n, door = e === 1 && i === 1; lit(S, q, c, w / n - .14, door ? .45 : 1.02, 2.28, .02); if (door) q.bar(k, c + .36, .04, .95, 1.3, .1, '#c8c9c6', STEEL); }
    for (let i = 0; i <= n; i++) q.bar(k, -w / 2 + i / n * w, .09, .16, 2.5, .05, '#33393b', STEEL);
    for (const y of [.94, 2.28]) q.bar(k, 0, w, y, y + .08, .05, '#33393b', STEEL);
    if (near && e !== 1) for (const y of [.36, .55, .74]) q.bar(k, 0, w, y, y + .025, .02, '#464c4f', STEEL);
  });
  F[0].bar(k, 0, 1.2, 1, 1.06, .32, '#a3a6a5', STEEL);
  solid(k, f, -l / 2, l / 2, -d / 2, d / 2, 2.5, 2.68, '#3c4345', { ...STEEL, bottom: true }); k.cap(block(f, -l / 2 + .1, l / 2 - .1, -d / 2 + .1, d / 2 - .1), 2.69, '#7d8283');
  solid(k, f, -a + .2, a - .2, d / 2 - .12, d / 2, 2.68, 3.2, BLACK, STEEL); for (const [o, n] of [[d / 2 + .01, f.n], [d / 2 - .13, f.n.map(v => -v)]]) { const p = at(f, 0, o); print(L, 'parking', p[0], 2.94, p[1], 2.3, .471, n); }
  solid(k, f, -.5, .5, -.7, .1, 2.68, 3.05, '#8e9394', STEEL);
  k.extras.push(S.mesh(k.T, glassLit(k.T)), L.mesh(k.T, sheet(k.T)));
}

// ---------- where they stand ----------
const PI = Math.PI;
const hero = (name, home, f, l, d, height, build, walls = null) => ({ name, home, wide: true, ghost: true, open: true, height, outline: [block(f, -l / 2 - .5, l / 2 + .5, -d / 2 - .5, d / 2 + .5)], walls: walls || [closed(block(f, -l / 2, l / 2, -d / 2, d / 2))], error: [.07, .45, 1.8], build: k => build(k, f, l, d) });
const stop = (name, c, t, l, d) => { const f = metre(c, t); return hero(name, 'backbay', f, l, d, 2.8, shelter, [closed(block(f, -l / 2, l / 2, -d / 2, -d / 2 + .2)), closed(block(f, l / 2 - .15, l / 2, -d / 2, d / 2 - .2))]); };

export const streetBlocks = [
  hero('Arlington station, stair house', 'backbay', metre([567.6, -21.1], PI - .0997), 5, 2.3, 3, (k, f, l, d) => stairs(k, f, l, d, 'arlington')),
  hero('Arlington station, elevator', 'backbay', metre([575.5, -21.7], PI / 2 - .0997), 2.3, 3, 5.8, (k, f, l, d) => elevator(k, f, l, d, 'arlington', ink)),
  hero('Prudential station, stair house north', 'backbay', metre([-396.75, 408.2], -PI / 2 - .5749), 2.2, 8.5, 4, (k, f, l, d) => entrance(k, f, l, d, 'prudential', ink)),
  hero('Prudential station, stair house south', 'backbay', metre([-405.36, 413.66], PI / 2 - .5749), 2.2, 8.5, 4, (k, f, l, d) => entrance(k, f, l, d, 'prudential', ink)),
  stop('Huntington Avenue bus shelter 1', [-201.39, 256.04], -.5526, 7, 2.3), stop('Huntington Avenue bus shelter 2', [-192.66, 250.61], -.5586, 9.4, 2.1),
  stop('Huntington Avenue bus shelter 3', [-180.7, 243.15], -.5517, 9.2, 2.2), stop('Huntington Avenue bus shelter 4', [-168.21, 235.18], -.5426, 8, 2.3),
  stop('St. James Avenue bus shelter', [601.56, 73.35], -.0923, 5.4, 1.2),
  stop('Massachusetts Avenue bus shelter, plaza side', [-854.2, 447.3], 1.4974 - PI, 6.8, 2.3), stop('Massachusetts Avenue bus shelter, Clearway Street', [-838.15, 321.05], 1.4749, 5.3, 1.8),
  hero('Newbury Street parking booth', 'backbay', metre([-967.6, -44], .2709), 3.7, 3.7, 3.3, booth),
  hero('Boston Common Garage pavilion, Charles Street', 'backbay', metre([904.7, -394.05], 1.4877 + PI / 2), 8.1, 8.5, 4.9, pavilion),
  hero('Park Street station, west house', 'civic', metre([-470.04, 372.49], -.9172), 11.8, 5.6, 5.5, granite),
  hero('Park Street station, east house', 'civic', metre([-453.3, 385.4], -.9188), 11.8, 5.9, 5.5, granite),
  hero('Park Street station, south house', 'civic', metre([-536.44, 479.08], PI - 1.0111), 9.9, 5, 4.5, cage),
  hero('Park Street station, elevator', 'civic', metre([-481.44, 383.16], PI / 2 - 2.536), 3, 3.2, 4.6, lift),
  hero('Park Street station, Tremont Street stair 1', 'civic', metre([-417.65, 370.15], 2.2531 - PI), 8.3, 2.4, 3, (k, f, l, d) => stairs(k, f, l, d, 'park', { ads: false })),
  hero('Park Street station, Tremont Street stair 2', 'civic', metre([-424.03, 378.58], -.8961), 5.8, 2.6, 3, (k, f, l, d) => stairs(k, f, l, d, 'park', { cover: .55, ads: false })),
  hero('Bowdoin station', 'civic', metre([-425.25, -172.25], .2355), 7.8, 3.6, 4.8, wedge),
];

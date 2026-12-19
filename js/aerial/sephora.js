import { SURF, beam, rng, inset, tidy } from './kit.js';
import { Glasshouse, Sheet, lamplit, rgb } from './glasshouse.js';

// The Sephora pavilion, 7 North Street, between Faneuil Hall, Quincy Market and North Street (Elkus Manfredi, opened February 2017):
// a one-storey glass shop on a leaf-shaped plan, pointed at the north-east and south-west, under a folded metal roof with a broad thin rim.
// Sources: the 2025 MassGIS overhead photo and the City of Boston 3D model for the roof outline and its fold lines; OpenStreetMap footprint
// 2085; Commons photograph "Faneuil Hall (54960642851)" (2025) for the striped blinds and lettering on the Faneuil Hall side; published
// photographs (looked at only, not kept) for the roof from above, the curved glass on North Street and the entrance.
const NORTH = [[61.1, -73.5], [52, -68], [44, -63.6], [37.6, -60.7], [33.6, -58.5], [31.3, -55.8], [30.3, -52], [30.2, -46.9]];                           // the edge of the roof, tip to tip
const SOUTH = [[30.2, -46.9], [37, -48.7], [45, -49.6], [55, -49.9], [62, -49.8], [66, -51.2], [68.5, -54.4], [69, -58.5], [67.8, -62.6], [65.4, -66.7], [61.1, -73.5]];
const R1 = [40, -55.6], R2 = [53.5, -58.6];                                                                                                           // the ridge
const TOP = 4.7, RIM = 5.05, RIDGE = 6.2, BAR = 3.1;

// A smooth line through the points, about `step` metres between corners.
function curve(P, step) {
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); }
  }
  return out;
}
const RING = step => tidy([...curve(NORTH, step), ...curve(SOUTH, step)]);
const OUTLINE = [[60.6, -74], [62.5, -69.7], [67.2, -62.7], [68.4, -59.4], [68.5, -55.6], [67.4, -53.2], [65.7, -51.5], [63.2, -50.5], [61.1, -50.2], [47.1, -49.7], [38.6, -48.9], [32.3, -47.7], [29.8, -46.9], [29.8, -51.3], [30.2, -55], [31.6, -57.7], [33.5, -59.4], [42.8, -63.4], [49.9, -67], [56, -70.6]];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const foot = p => { const d = [R2[0] - R1[0], R2[1] - R1[1]], t = ((p[0] - R1[0]) * d[0] + (p[1] - R1[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); return mix(R1, R2, Math.min(1, Math.max(0, t))); };
const face = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
// inset() for a ring with many points and two sharp tips: points that cross over each other near a tip all move to the tip itself.
const inner = (ring, d) => {
  const q = inset(ring, d), n = q.length, ok = q.map(p => ring.every((a, i) => { const b = ring[(i + 1) % n], u = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2))); return Math.hypot(p[0] - a[0] - u[0] * t, p[1] - a[1] - u[1] * t) > d * .97; }));
  return q.map((p, i) => { for (let j = 0; j < n; j++) for (const s of [j, -j]) if (ok[(i + s + n) % n]) return q[(i + s + n) % n]; return p; });
};
const once = ring => ring.filter((p, i) => { const q = ring[(i + 1) % ring.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > .2; });
const WALL = once(inner(RING(1.25), .95));

let stripes = null;
function blind(T) {                                                                                                        // the printed white and grey bands behind the glass
  if (!stripes) {
    const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#c2c9cc'; g.fillRect(0, 0, 8, 256);
    g.fillStyle = '#7a848b'; for (let i = 0; i < 8; i++) g.fillRect(0, 12 + i * 32, 8, 15);
    stripes = new T.CanvasTexture(c); stripes.colorSpace = T.SRGBColorSpace; stripes.wrapS = T.RepeatWrapping; stripes.anisotropy = 8;
  }
  return lamplit(T, 'sephora-blind', { color: '#ffffff', emissive: '#f4f1ea', map: stripes, d: .1, n: .62 });
}
const name = (ink, paper) => (c, w, h) => {
  if (paper) { c.fillStyle = paper; c.fillRect(0, 0, w, h); }
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `500 ${h * .9}px Optima, "Segoe UI", Candara, sans-serif`;
  const s = 'SEPHORA', step = w / 7.3; for (let i = 0; i < 7; i++) c.fillText(s[i], w / 2 + (i - 3) * step, h * .54);
};

export const sephora = [{
  name: 'Sephora, Faneuil Hall Marketplace', home: 'civic', wide: true, ghost: true, open: true, height: 6.2, outline: [OUTLINE], error: [.1, .6, 2.5],
  walls: [[...WALL.filter((_, i) => i % 2 === 0), WALL[0]]],
  build(k) {
    const near = k.lod === 0 && !k.mobile, mid = k.lod < 2, T = k.T, G = new Glasshouse(k, .85), rand = rng(7);
    const metal = '#b9babb', black = '#17181a', blinds = new Sheet();
    const ring = RING(near ? .65 : k.lod === 2 ? 4 : 1.3), n = ring.length, glass = k.lod === 2 ? once(inner(ring, .95)) : WALL, m = glass.length;

    // ----- roof: thin rim, a groove, then the folded metal rising to the ridge; the west end is dark glazed panels -----
    const rim = inner(ring, 1.25), start = inner(ring, 1.42), fan = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = ring[i], b = ring[j], f = face(a, b), p = (q, y) => [q[0], y, q[1]];
      k.poly([p(a, TOP), p(b, TOP), p(b, RIM), p(a, RIM)], '#c9cbcc', 0, [f[0], 0, f[1]], true);
      k.poly([p(a, RIM), p(b, RIM), p(rim[j], RIM + .12), p(rim[i], RIM + .12)], '#c3c5c6', 0, [0, 1, 0]);
      k.poly([p(rim[i], RIM + .12), p(rim[j], RIM + .12), p(start[j], RIM + .02), p(start[i], RIM + .02)], '#2b2d30', 0, [0, 1, 0]);
      if (Math.hypot(start[i][0] - start[j][0], start[i][1] - start[j][1]) < .01) continue;                                 // points gathered at a tip
      const s = foot(start[i]), e = foot(start[j]), west = s[0] < R1[0] + .01 && e[0] < R1[0] + .01;
      const P = [p(start[i], RIM + .1), p(start[j], RIM + .1), p(e, RIDGE), p(s, RIDGE)];
      if (Math.hypot(s[0] - e[0], s[1] - e[1]) < .01) P.pop();
      const u = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], v = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
      let q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...q) * (q[1] < 0 ? -1 : 1) || 1; q = q.map(t => t / l);
      k.poly(P, west ? '#46505b' : metal, 0, q, west);
      if (near && !west) {                                                                                                // standing seams
        const c = p(start[i], RIM + .14), d = p(s, RIDGE + .04), w = [f[1] * .025, 0, -f[0] * .025];
        k.poly([c.map((t, h) => t - w[h]), c.map((t, h) => t + w[h]), d.map((t, h) => t + w[h]), d.map((t, h) => t - w[h])], '#8f9193', 0, q);
        const r0 = p(a, RIM + .02), r1 = p(rim[i], RIM + .14); k.poly([r0.map((t, h) => t - w[h]), r0.map((t, h) => t + w[h]), r1.map((t, h) => t + w[h]), r1.map((t, h) => t - w[h])], '#9b9d9f', 0, [0, 1, 0]);
      }
      if (west) fan.push([start[i], start[j]]);
    }
    if (mid) beam(k, [R1[0], RIDGE, R1[1]], [R2[0], RIDGE, R2[1]], .2, '#c9cbcc');
    // the diamond joints of the dark end: two sets of lines laid on the cone of panels round the ridge's end
    if (near) {
      const lift = p => { for (const [a, b] of fan) { const u = [a[0] - R1[0], a[1] - R1[1]], v = [b[0] - R1[0], b[1] - R1[1]], d = u[0] * v[1] - u[1] * v[0]; if (Math.abs(d) < 1e-4) continue; const w = [p[0] - R1[0], p[1] - R1[1]], s = (w[0] * v[1] - w[1] * v[0]) / d, t = (u[0] * w[1] - u[1] * w[0]) / d; if (s >= -.001 && t >= -.001 && s + t <= 1) return RIDGE - (RIDGE - RIM - .1) * (s + t) + .03; } return null; };
      for (const g of [.62, -1.02]) for (let c = -12; c <= 12; c += 2.3) {
        let last = null;
        for (let u = -14; u <= 14; u += .7) { const p = [35 + Math.cos(g) * u - Math.sin(g) * c, -54 + Math.sin(g) * u + Math.cos(g) * c], y = lift(p), q = y === null ? null : [p[0], y, p[1]]; if (q && last) beam(k, last, q, .045, '#8492a0', { metal: true }); last = q; }
      }
    }
    k.cap(ring, TOP, '#d6d7d6', 0, true);

    const back = glass.map((q, i) => { const a = face(glass[(i + m - 1) % m], q), b = face(q, glass[(i + 1) % m]), d = Math.max(.35, 1 + a[0] * b[0] + a[1] * b[1]); return [q[0] - (a[0] + b[0]) / d * .3, q[1] - (a[1] + b[1]) / d * .3]; });   // the line of the blinds, without gaps at the bends
    // ----- curved glass: thin black bars, one transom, black foot; printed blinds on the Faneuil Hall side and round the west end -----
    for (let i = 0; i < m; i++) {
      const a = glass[i], b = glass[(i + 1) % m], f = face(a, b), p = (q, y, d = 0) => [q[0] + f[0] * d, y, q[1] + f[1] * d], c = mix(a, b, .5);
      const shut = c[0] < 41 || (c[1] > -52.4 && c[0] < 62), door = !shut && c[0] > 66.6 && c[1] > -58.9 && c[1] < -55.2;
      G.pane([p(a, .3), p(b, .3), p(b, TOP), p(a, TOP)], 'clear');
      k.poly([p(a, 0, .05), p(b, 0, .05), p(b, .32, .05), p(a, .32, .05)], black, SURF.GRANITE, [f[0], 0, f[1]]);
      if (shut) blinds.poly([p(back[i], .3), p(back[(i + 1) % m], .3), p(back[(i + 1) % m], TOP), p(back[i], TOP)], [1, 1, 1], [f[0], 0, f[1]], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      if (mid) {
        for (const y of [BAR, TOP - .1]) beam(k, p(a, y, .04), p(b, y, .04), .1, black, { metal: true });
        if (!door) beam(k, p(a, .3, .03), p(a, TOP, .03), .06, black, { metal: true });
      }
    }
    if (blinds.i.length) k.extras.push(blinds.mesh(T, blind(T)));

    // ----- entrance toward Quincy Market: double doors, a flat black canopy with standing letters; a black door at the west end -----
    const E = [68.02, -57.1], o = [.995, -.1], t = [.1, .995];                                                            // out of the door, and along the wall to the south
    const at = (d, s, y) => [E[0] + o[0] * d + t[0] * s, y, E[1] + o[1] * d + t[1] * s], turn = Math.atan2(t[1], t[0]);
    { const c = at(.75, 0, 0); k.box(c[0], c[2], 5.6, 1.7, 2.72, 3.02, black, { rot: turn, metal: true, bottom: true }); }
    for (const s of [-1.9, 1.9]) { const c = at(.3, s, 0); k.box(c[0], c[2], .5, .7, 0, 2.72, black, { rot: turn, metal: true }); }
    if (mid) {
      for (const s of [-1.6, -.8, 0, .8, 1.6]) beam(k, at(.35, s, 0), at(.35, s, 2.7), .08, black, { metal: true });
      for (const y of [.12, 2.35]) beam(k, at(.35, -1.6, y), at(.35, 1.6, y), .1, black, { metal: true });
      for (const s of [-.12, .12, -1.5, 1.5]) beam(k, at(.46, s, .9), at(.46, s, 1.5), .04, '#b9bcbe', { metal: true });
      const c = at(1.35, 0, 0); for (const [d, ink] of [[0, '#f6f4ee'], [.05, '#101112']]) cut(k, T, c[0] - o[0] * d, 3.48, c[2] - o[1] * d, 4.4, .82, o, ink, d ? 0 : 1);
      const w = glass.reduce((best, p, i) => { const q = glass[(i + 1) % m], c = mix(p, q, .5), d = Math.hypot(c[0] - 31.6, c[1] + 55); return d < best[0] ? [d, p, q] : best; }, [9]), f = face(w[1], w[2]), g = mix(w[1], w[2], .5), r = Math.atan2(w[2][1] - w[1][1], w[2][0] - w[1][0]);
      k.box(g[0] + f[0] * .02, g[1] + f[1] * .02, 1.5, .24, 0, BAR, black, { rot: r, metal: true }); k.box(g[0] + f[0] * .1, g[1] + f[1] * .1, 1, .12, .1, 2.5, '#4a5056', { rot: r, metal: true });
      // raised letters on the Faneuil Hall wall, by the south-west corner
      const a = [33.5, -48.75], b = [36.9, -49.62], h = face(a, b); cut(k, T, (a[0] + b[0]) / 2 + h[0] * .2, 4.02, (a[1] + b[1]) / 2 + h[1] * .2, 3, .62, h, '#1d1b17', 0);
    }

    // ----- the shop: floor, lit ceiling, black and white fixtures -----
    const fl = rgb(T, '#b9b6b0'), lamp = [2.1, 2, 1.85], tri = T.ShapeUtils.triangulateShape(glass.map(p => new T.Vector2(...p)), []);
    for (const q of tri) { G.room(q.map(i => [glass[i][0], .06, glass[i][1]]), fl); G.room(q.map(i => [glass[i][0], TOP - .06, glass[i][1]]), rgb(T, '#e9e7e2').map(v => v * .8)); }
    if (mid) {
      const ink = rgb(T, '#1b1b1d'), white = rgb(T, '#f2f0ec'), hue = ['#d96a7c', '#e8b7a0', '#c94f54', '#f0d9c4', '#8c5a72', '#e2a24d', '#b9d0d4', '#f4f1ec'].map(c => rgb(T, c)), R = Math.atan2(R2[1] - R1[1], R2[0] - R1[0]);
      const u = [Math.cos(R), Math.sin(R)], v = [-u[1], u[0]], spot = (a, b) => [R1[0] + u[0] * a + v[0] * b, R1[1] + u[1] * a + v[1] * b];
      for (let a = -4; a <= 24; a += 4) for (const b of [-5.6, -2, 1.6, 4.6]) {
        const c = spot(a, b); if (!roomy(c)) continue;
        G.crate(c[0], c[1], 2.8, .8, .06, 1.25, ink, { rot: R, top: white }); G.crate(c[0], c[1], 2.8, .16, 1.25, 1.75, b > 0 ? white : ink, { rot: R });
        if (near) for (let i = 0; i < 12; i++) { const s = spot(a - 1.25 + (i % 6) * .5, b + (i < 6 ? -.24 : .24)); G.crate(s[0], s[1], .3, .18, 1.25, 1.42 + rand() * .16, hue[rand() * 8 | 0], { rot: R }); }
      }
      for (let a = -4; a <= 26; a += near ? 2 : 6) for (const b of [-5.6, -2, 1.6, 4.6]) { const c = spot(a, b); if (roomy(c)) G.crate(c[0], c[1], near ? 1.3 : 4, .14, TOP - .16, TOP - .1, lamp, { rot: R }); }
      // black and white striped shelves in front of the blinds
      for (let i = 0; i < m; i++) {
        const a = glass[i], b = glass[(i + 1) % m], c = mix(a, b, .5), f = face(a, b); if (!(c[0] < 41 && c[0] > 31.5 || (c[1] > -52.4 && c[0] < 62 && c[0] > 33))) continue;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[1] - a[1], b[0] - a[0]);
        if ([-.5, .5].some(t => [.5, 1.1].some(d => toGlass(glass, [c[0] + (b[0] - a[0]) * t - f[0] * d, c[1] + (b[1] - a[1]) * t - f[1] * d]) < .42))) continue;   // too tight a corner for a shelf
        G.crate(c[0] - f[0] * .75, c[1] - f[1] * .75, L, .5, .06, 2.5, i % 2 ? ink : white, { rot: r });
        if (near) for (const y of [.8, 1.3, 1.8]) G.crate(c[0] - f[0] * 1.04, c[1] - f[1] * 1.04, L * .86, .1, y, y + .24, hue[rand() * 8 | 0], { rot: r });
      }
    }
    G.finish();
  },
}];
// Distance from a point to the glass.
const toGlass = (ring, p) => Math.min(...ring.map((a, i) => { const b = ring[(i + 1) % ring.length], u = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2))); return Math.hypot(p[0] - a[0] - u[0] * t, p[1] - a[1] - u[1] * t); }));
// Far enough inside the glass for a fixture.
const ROOM = inset(RING(2.6), 2.9);
const roomy = p => { let c = false; for (let i = 0, j = ROOM.length - 1; i < ROOM.length; j = i++) if ((ROOM[i][1] > p[1]) !== (ROOM[j][1] > p[1]) && p[0] < (ROOM[j][0] - ROOM[i][0]) * (p[1] - ROOM[i][1]) / (ROOM[j][1] - ROOM[i][1]) + ROOM[i][0]) c = !c; return c; };
// Free-standing letters: the name cut out of its sheet, lit at night.
const cuts = new Map();
function cut(k, T, x, y, z, w, h, n, ink, glow) {
  if (!cuts.has(ink)) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 190; name(ink)(c.getContext('2d'), 1024, 190);
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    const m = lamplit(T, 'sephora-name' + ink, { color: '#ffffff', emissive: '#ffffff', map, d: glow * .25, n: glow }); m.alphaTest = .5; m.needsUpdate = true; cuts.set(ink, m);
  }
  const r = [n[1], -n[0]], s = new Sheet(), p = (i, j) => [x + r[0] * i * w / 2, y + j * h / 2, z + r[1] * i * w / 2];
  s.poly([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], [1, 1, 1], [n[0], 0, n[1]], [[0, 0], [1, 0], [1, 1], [0, 1]]);
  k.extras.push(s.mesh(T, cuts.get(ink)));
}

import { SURF, beam, circle, tidy } from './kit.js';
import { Glasshouse, Sheet, lamplit } from './glasshouse.js';
import { lawnCuts } from '../lawns.js';
import { share } from '../squeeze.js';

// The small structures round Copley Square. OpenStreetMap has their footprints with no height or kind, so each stood as a blank box.
//   kiosk      the ticket kiosk at Dartmouth and Boylston (Graham Gund, 1992): wood panels, a flared lattice, a green bell roof
//   iron       the 1914 wrought-iron stair house of Copley station, beside the library
//   elevator, entrance   the glass stair and elevator houses of 2010, on both sides of Boylston Street
//   shelter    three glass bus shelters
//   fountain   the long granite wall of chutes with its two obelisks, behind the pool the map already draws
// Plan positions: OpenStreetMap footprints and the MassGIS 2025 overhead photo. Looks: Commons photographs, used as reference only.
// Everything is `ghost`: trees and lamps keep their places.
export const metre = (c, t) => ({ c, u: [Math.cos(t), Math.sin(t)], n: [-Math.sin(t), Math.cos(t)], t });
export const at = (f, s, d) => [f.c[0] + f.u[0] * s + f.n[0] * d, f.c[1] + f.u[1] * s + f.n[1] * d];
export const xyz = (f, s, d, y) => { const p = at(f, s, d); return [p[0], y, p[1]]; };
export const block = (f, s0, s1, d0, d1) => [at(f, s0, d0), at(f, s1, d0), at(f, s1, d1), at(f, s0, d1)];
export const solid = (k, f, s0, s1, d0, d1, y0, y1, colour, o = {}) => { const p = at(f, (s0 + s1) / 2, (d0 + d1) / 2); k.box(p[0], p[1], s1 - s0, d1 - d0, y0, y1, colour, { rot: f.t, bottom: y0 > .3, ...o }); };
export const closed = r => [...r, r[0]];
const STEEL = { metal: true }, BLACK = '#1b1e22';

// ---------- printed matter: one sheet of signs and posters for everything here ----------
const W = 2048, H = 1024, SPOT = { inbound: [0, 0, 1024, 210], outbound: [0, 220, 1024, 210], map: [1270, 0, 250, 420], ad: [1540, 0, 250, 420], window: [1800, 0, 240, 420], poster: [0, 440, 250, 420], poster1: [270, 440, 250, 420], poster2: [540, 440, 250, 420], poster3: [810, 440, 250, 420] };
let sheet = null;
function prints(T) {
  if (!sheet) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); c.textAlign = 'center'; c.textBaseline = 'middle';
    const fill = (q, x, y, w, h) => { c.fillStyle = q; c.fillRect(x, y, w, h); };
    const text = (s, x, y, size, q, max) => { c.fillStyle = q; c.font = `bold ${size}px Arial, sans-serif`; c.fillText(s, x, y, max); };
    const disc = (x, y, r, q) => { c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    for (const [y, line, line2] of [[0, 'TO PARK STREET & NORTH'], [220, 'TO BOSTON COLLEGE, CLEVELAND CIRCLE,', 'RIVERSIDE & HEATH STREET']]) {
      fill('#f1f2ee', 0, y, 1024, 210); fill('#0f8a4b', 0, y, 1024, 128); text('COPLEY', 512, y + 69, 112, '#ffffff', 900);
      if (line2) { text(line, 512, y + 150, 32, '#17181a', 900); text(line2, 512, y + 186, 32, '#17181a', 900); } else text(line, 512, y + 170, 46, '#17181a', 900);
    }
    // a street map and a made-up advertisement for the shelters
    fill('#e9e6da', 1270, 0, 250, 420); fill('#1c5d9a', 1270, 0, 250, 52); text('BUS', 1395, 28, 36, '#fff', 200); c.lineWidth = 6;
    for (let i = 0; i < 9; i++) { c.strokeStyle = ['#c9c3b2', '#d8a23a', '#4b8f5a'][i % 3]; c.beginPath(); c.moveTo(1275, 80 + i * 38); c.lineTo(1515, 64 + i * 40); c.moveTo(1290 + i * 27, 60); c.lineTo(1282 + i * 27, 415); c.stroke(); }
    const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#f2a65a'); g.addColorStop(.55, '#c8505b'); g.addColorStop(1, '#2b2d5b');
    fill(g, 1540, 0, 250, 420); text('HARBOR', 1665, 70, 48, '#fff', 220); text('NIGHTS', 1665, 120, 48, '#fff', 220); disc(1665, 245, 46, '#f8dfae'); fill('#1f2147', 1540, 292, 250, 128);
    // the kiosk: a ticket window and four posters
    fill('#17313a', 1800, 0, 240, 420); fill('#2c7d74', 1800, 0, 240, 64); text('TICKETS', 1920, 34, 44, '#fff', 210);
    // the ticket window: a green arch, a lit room with a shelf of leaflets, a counter
    const arch = (r, y, q) => { c.beginPath(); c.arc(1920, 190, r, Math.PI, 0); c.lineTo(1920 + r, y); c.lineTo(1920 - r, y); c.fillStyle = q; c.fill(); };
    arch(96, 350, '#2c7d74'); arch(82, 340, '#c9a86c'); fill('#8a6a3e', 1840, 214, 160, 6); fill('#3b2d20', 1916, 108, 7, 232);
    for (let i = 0; i < 8; i++) fill(['#b7303c', '#1f6f8f', '#f1c93b', '#3fa35b'][i % 4], 1844 + i * 19, 184, 14, 30);
    fill('#5a3a22', 1800, 340, 240, 22);
    [['#f1c93b', '#b3262b', 'HALF', 'PRICE'], ['#3fa35b', '#ffffff', 'TONIGHT', 'ONLY'], ['#b7303c', '#ffe9c9', 'THEATRE', 'DISTRICT'], ['#1f6f8f', '#f4f1e6', 'MUSIC', '& DANCE']].forEach(([bg, ink, a, b], i) => {
      const x = i * 270; fill(bg, x, 440, 250, 420); fill('#c3242b', x, 440, 250, 50); text('BOSTIX', x + 125, 467, 40, '#fff', 220);
      text(a, x + 125, 555, 58, ink, 226); text(b, x + 125, 615, 58, ink, 226); disc(x + 80 + i * 24, 730, 46, ink); disc(x + 160, 765, 34, ink); fill('#f4f2ec', x, 820, 250, 40);
    });
    sheet = new T.CanvasTexture(cv); sheet.colorSpace = T.SRGBColorSpace; sheet.anisotropy = 8; share(sheet);
  }
  return lamplit(T, 'copley-print', { color: '#ffffff', emissive: '#ffffff', map: sheet, d: .08, n: .8 });
}
// Cream paint that takes the light of its own lamps after dark.
const creamLit = T => lamplit(T, 'copley-cream', { color: '#c8bb9f', emissive: '#ffc27a', n: .3 });
const wallLit = T => lamplit(T, 'copley-wall', { color: '#85795f', emissive: '#c98f52', n: .22 });
// A printed rectangle, middle at x, y, z, facing n.
function print(S, name, x, y, z, w, h, n) {
  const [a, b, cw, ch] = SPOT[name], r = [n[1], -n[0]], p = (i, j) => [x + r[0] * i * w / 2, y + j * h / 2, z + r[1] * i * w / 2];
  const u0 = (a + 2) / W, u1 = (a + cw - 2) / W, v0 = 1 - (b + ch - 2) / H, v1 = 1 - (b + 2) / H;
  S.poly([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], [1, 1, 1], [n[0], 0, n[1]], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
}

// ---------- the 1914 ironwork: scrolls and rings cut out of a black sheet ----------
let lace = null;
function ironLace(T) {
  if (lace) return lace;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512;
  const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 256, 512); c.strokeStyle = '#ffffff'; c.lineCap = 'round';
  const line = (w, a, b, x, y) => { c.lineWidth = w; c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); };
  const ring = (x, y, r, w) => { c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
  const curl = (x, y, r, sx, sy) => { c.lineWidth = 9; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * 8.2, q = r * (1 - i / 48); c[i ? 'lineTo' : 'moveTo'](x + sx * Math.cos(t) * q, y + sy * Math.sin(t) * q); } c.stroke(); };
  line(16, 6, 0, 6, 512); line(16, 250, 0, 250, 512); line(14, 0, 6, 256, 6); line(14, 0, 506, 256, 506); line(12, 0, 150, 256, 150); line(12, 0, 392, 256, 392);
  for (const y of [78, 448]) {
    for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) ring(128 + a * 24, y + b * 24, 26, 8);
    ring(128, y, 58, 7); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) curl(128 + a * 88, y + b * 34, 26, a, b);
  }
  for (const x of [52, 90, 128, 166, 204]) line(9, x, 150, x, 392);
  for (const y of [196, 270, 346]) for (const x of [71, 109, 147, 185]) ring(x, y, 17, 7);
  for (const s of [-1, 1]) { curl(128 + s * 76, 180, 24, s, 1); curl(128 + s * 76, 362, 24, s, -1); }
  const t = new T.CanvasTexture(cv); t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  return lace = new T.MeshStandardMaterial({ color: '#24272c', metalness: .45, roughness: .42, alphaMap: t, alphaTest: .42, side: T.DoubleSide });
}
const grille = (S, a, b, y0, y1, n, rows = 1) => S.poly([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], [1, 1, 1], [n[0], 0, n[1]], [[0, 0], [1, 0], [1, rows], [0, rows]]);

// ========== the ticket kiosk ==========
const KIOSK = [62.5, 45], KR = 1.88;
const kiosk = {
  name: 'Copley Square kiosk', home: 'backbay', wide: true, ghost: true, open: true, height: 7.4, outline: [circle(...KIOSK, 3.6, 12)], walls: [closed(circle(...KIOSK, KR + .1, 12))], error: [.08, .5, 2],
  build(k, home, world) {
    const [x, z] = KIOSK, mid = k.lod < 2, near = k.lod === 0, wood = '#7b4526', dark = '#57301b', N = 12;
    // paving round it, and no grass blades through the bricks
    k.cap(circle(x, z, 5.6, mid ? 36 : 12), .05, '#8d5143', SURF.PAVING);
    if (mid) k.cyl(x, z, 5.85, 5.85, -.1, .06, '#a09b92', { seg: 40, cap: false });
    if (world) lawnCuts.set('copley-kiosk', { world, inside: (a, b) => Math.hypot(a - x, b - z) < 5.9 });
    k.cyl(x, z, KR + .1, KR + .1, 0, .36, '#aaa196', { seg: N * 2, finish: SURF.GRANITE });
    const ring = circle(x, z, KR, N), S = new Sheet(), C = new Sheet();
    k.prism(ring, .36, 2.62, wood, false);
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % N], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(m[0] - x, m[1] - z), n = [(m[0] - x) / l, (m[1] - z) / l], o = [m[0] + n[0] * .035, m[1] + n[1] * .035], shop = i % 6 === 1;
      if (mid) print(S, shop ? 'window' : ['poster', 'poster1', 'poster2', 'poster3'][i % 4], o[0], 1.55, o[1], .74, 1.62, n);
      if (!near) return;
      const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
      beam(k, [a[0], .36, a[1]], [a[0], 2.62, a[1]], .13, dark);
      for (const y of [.62, 2.42]) k.box(o[0], o[1], .86, .06, y - .04, y + .05, dark, { rot: t });
      if (shop) k.box(m[0] + n[0] * .18, m[1] + n[1] * .18, .8, .36, 1.02, 1.1, '#8a5430', { rot: t, bottom: true });
    });
    if (S.i.length) k.extras.push(S.mesh(k.T, prints(k.T)));
    k.cyl(x, z, KR + .1, KR + .1, 2.6, 2.74, dark, { seg: N * 2 });
    // the flare: a cream trumpet crossed by two sets of thin ribs
    const rib = t => [KR + .02 + 1.36 * Math.pow(t, 2.1), 2.74 + 1.2 * t], steps = near ? 8 : mid ? 4 : 1;
    for (let i = 0; i < steps; i++) { const [r0, y0] = rib(i / steps), [r1, y1] = rib((i + 1) / steps); 
      if (!mid) { k.cyl(x, z, r0, r1, y0, y1, '#ddd2bd', { seg: N * 2, cap: false }); continue; }
      for (let j = 0; j < N * 2; j++) { const a0 = j / N / 2 * 6.28319, a1 = (j + 1) / N / 2 * 6.28319, m = (a0 + a1) / 2, p = (r, y, a) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; C.poly([p(r0, y0, a0), p(r0, y0, a1), p(r1, y1, a1), p(r1, y1, a0)], [1, 1, 1], [Math.cos(m) * .8, -.6, Math.sin(m) * .8]); }
    }
    if (C.i.length) k.extras.push(C.mesh(k.T, creamLit(k.T)));
    if (near) for (let i = 0; i < N * 2; i++) for (const s of [-1, 1]) {
      let last = null;
      for (let j = 0; j <= 7; j++) { const t = j / 7, [r, y] = rib(t), a = (i + s * t * 1.5) / (N * 2) * Math.PI * 2, p = [x + Math.cos(a) * (r + .03), y, z + Math.sin(a) * (r + .03)]; if (last) beam(k, last, p, .05, dark); last = p; }
    }
    // the bell roof in stepped courses, and the tall finial
    const R = 3.42, bell = t => [R * Math.pow(1 - t, 1.22) + .1, 3.98 + 1.72 * t], rows = near ? 11 : mid ? 6 : 2, seg = near ? 40 : 24;
    k.cyl(x, z, R + .1, R + .1, 3.9, 4, '#5d8574', { seg, cap: false }); k.cap(circle(x, z, R + .08, seg), 3.92, '#cfc5b0', 0, true);
    for (let i = 0; i < rows; i++) {
      const [r0, y0] = bell(i / rows), [r1, y1] = bell((i + 1) / rows);
      k.cyl(x, z, r0, r1 + (i < rows - 1 && mid ? .05 : 0), y0, y1, i % 2 ? '#6f9a86' : '#678f7d', { seg, cap: false, finish: SURF.PAINT });
      if (near) k.cyl(x, z, r0, r0, y0 - .035, y0 + .01, '#456556', { seg, cap: false });
    }
    k.cyl(x, z, .13, .09, 5.66, 5.95, '#6b4a3d', { seg: 10 }); k.cyl(x, z, .09, .02, 5.95, 7.3, '#6b4a3d', { seg: 8 });
    if (mid) k.bulbs(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283; return [x + Math.cos(a) * 2.6, 3.84, z + Math.sin(a) * 2.6, '#ffd9a0']; }), .06, 1.5);
  },
};

// ========== the wrought-iron stair house (inbound) ==========
const IRON = metre([-22.15, 41.7], -.0535), IW = 2.8, ID = 2.4;      // u runs east; d is negative toward Boylston Street
const iron = {
  name: 'Copley station, iron stair house', home: 'backbay', wide: true, ghost: true, open: true, height: 4.8, outline: [block(IRON, -3.1, 3.1, -2.8, 2.8)], walls: [closed(block(IRON, -IW, IW, -ID, ID))], error: [.07, .45, 1.8],
  build(k) {
    const f = IRON, T = k.T, mid = k.lod < 2, near = k.lod === 0, ink = '#23262b', cream = '#c9bfa6', TOP = 3.55, S = new Sheet(), L = new Sheet(), C = new Sheet(), B = new Sheet(), P = .48;
    if (!mid) { k.prism(block(f, -IW, IW, -ID, ID), 0, TOP, ink, '#4b4e52'); return; }
    // granite plinth, open toward the street between the two front piers
    for (const [a, b, c, d] of [[-IW - .1, -IW + .86, -ID - .1, ID + .1], [IW - .86, IW + .1, -ID - .1, ID + .1], [-IW, IW, ID - .5, ID + .1]]) solid(k, f, a, b, c, d, 0, .5, '#b9b0a2', { finish: SURF.GRANITE });
    // dark stair well, a yellow edge, handrails and a cream back wall that catches the light
    k.cap(block(f, -IW + .86, IW - .86, -ID + .2, ID - .5), .03, '#0c0d0f'); solid(k, f, -IW + .86, IW - .86, -ID - .05, -ID + .22, 0, .05, '#c9a32c');
    B.poly([xyz(f, IW - .86, ID - .52, .03), xyz(f, -IW + .86, ID - .52, .03), xyz(f, -IW + .86, ID - .52, TOP - .1), xyz(f, IW - .86, ID - .52, TOP - .1)], [1, 1, 1], [-f.n[0], 0, -f.n[1]]);
    for (const s of [-1.55, 0, 1.55]) beam(k, xyz(f, s, -ID + .1, 1), xyz(f, s, ID - .7, .25), .06, '#8d9094', STEEL);
    const pier = (s, d) => {
      for (const e of [-1, 1]) {
        grille(S, at(f, s - P, d + e * P), at(f, s + P, d + e * P), .5, TOP - .12, [f.n[0] * e, f.n[1] * e], 1.5);
        grille(S, at(f, s + e * P, d - P), at(f, s + e * P, d + P), .5, TOP - .12, [f.u[0] * e, f.u[1] * e], 1.5);
      }
      solid(k, f, s - .3, s + .3, d - .3, d + .3, .5, TOP, '#14161a', STEEL);
      if (near) for (const a of [-1, 1]) for (const b of [-1, 1]) beam(k, xyz(f, s + a * P, d + b * P, .5), xyz(f, s + a * P, d + b * P, TOP), .09, ink, STEEL);
      solid(k, f, s - P - .05, s + P + .05, d - P - .05, d + P + .05, TOP - .16, TOP + .06, ink, STEEL); solid(k, f, s - P - .12, s + P + .12, d - P - .12, d + P + .12, TOP + .06, TOP + .14, ink, STEEL);
      // crown of scrolls round an urn
      const [x, z] = at(f, s, d);
      for (const [r0, r1, y0, y1] of [[.2, .1, .14, .5], [.1, .22, .5, .86], [.25, .22, .86, .94], [.1, .02, .94, 1.16]]) k.cyl(x, z, r0, r1, TOP + y0, TOP + y1, ink, { seg: 10, ...STEEL });
      if (near) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, c = Math.cos(a), e = Math.sin(a); let last = null; for (const [r, y] of [[.5, .14], [.56, .3], [.44, .42], [.3, .36], [.25, .52], [.34, .7]]) { const p = [x + c * r, TOP + y, z + e * r]; if (last) beam(k, last, p, .05, ink, STEEL); last = p; } }
    };
    for (const s of [-IW + P, IW - P]) for (const d of [-ID + P, ID - P]) pier(s, d);
    // a run of grilles between two piers, over a solid panel, with dark glass behind
    const run = (s0, d0, s1, d1, n, count) => {
      const q = t => [s0 + (s1 - s0) * t, d0 + (d1 - d0) * t], g = [n[0] * f.u[0] + n[1] * f.n[0], n[0] * f.u[1] + n[1] * f.n[1]];
      const lay = (y0, y1, c, back) => k.poly([[s0, d0, y0], [s1, d1, y0], [s1, d1, y1], [s0, d0, y1]].map(([s, d, y]) => xyz(f, s - n[0] * back, d - n[1] * back, y)), c, 0, [g[0], 0, g[1]], true);
      lay(.5, 1.12, ink, .03); lay(1.12, TOP - .3, '#3c434a', .14);
      for (let i = 0; i < count; i++) grille(S, at(f, ...q(i / count)), at(f, ...q((i + 1) / count)), 1.12, TOP - .3, g);
      for (let i = 0; i <= count; i++) { const a = q(i / count); beam(k, xyz(f, ...a, .5), xyz(f, ...a, TOP), .08, ink, STEEL); }
      for (const [y, w] of [[.56, .1], [1.1, .1], [TOP - .3, .1], [TOP - .02, .2]]) beam(k, xyz(f, s0, d0, y), xyz(f, s1, d1, y), w, ink, STEEL);
      if (near) for (let i = 0; i <= count * 2; i++) { const a = at(f, ...q(i / count / 2)); k.cyl(a[0], a[1], .07, .01, TOP + .06, TOP + .3, ink, { seg: 5, ...STEEL }); }
    };
    run(-IW + .05, ID - .96, -IW + .05, -ID + .96, [-1, 0], 4); run(IW - .05, -ID + .96, IW - .05, ID - .96, [1, 0], 4); run(IW - .96, ID - .05, -IW + .96, ID - .05, [0, 1], 5);
    // flat roof, and the signs standing on the east and west sides
    k.cap(block(f, -IW + .1, IW - .1, -ID + .1, ID - .1), TOP, '#53575b'); k.cap(block(f, -IW + .5, IW - .5, -ID + .1, ID - .5), TOP - .1, cream, 0, true);
    for (const s of [-1, 1]) { solid(k, f, s * (IW + .02) - .07, s * (IW + .02) + .07, -1.36, 1.36, TOP + .08, TOP + .68, BLACK, STEEL); const p = at(f, s * (IW + .1), 0); print(L, 'inbound', p[0], TOP + .38, p[1], 2.56, .525, [f.u[0] * s, f.u[1] * s]); }
    // the arched canopy over the stairs, cream beneath, on scroll brackets
    const A = IW - P * 2 + .12, arcY = s => 2.86 + .74 * Math.cos(s / A * Math.PI / 2), n = near ? 14 : 6, d0 = -ID + .1, d1 = -ID - 1.35;
    for (let i = 0; i < n; i++) {
      const a = -A + i / n * 2 * A, b = -A + (i + 1) / n * 2 * A, ya = arcY(a), yb = arcY(b), slope = (yb - ya) / (b - a), up = [-f.u[0] * slope, 1, -f.u[1] * slope];
      const strip = drop => [xyz(f, a, d0, ya - drop), xyz(f, b, d0, yb - drop), xyz(f, b, d1, yb - drop), xyz(f, a, d1, ya - drop)];
      k.poly(strip(0), '#3a3e43', 0, up, true); C.poly(strip(.07), [1, 1, 1], up.map(v => -v));
      beam(k, xyz(f, a, d1, ya - .04), xyz(f, b, d1, yb - .04), .17, ink, STEEL); beam(k, xyz(f, a, d0, ya - .04), xyz(f, b, d0, yb - .04), .12, ink, STEEL);
      // the fan of glass between the arch and the door head
      C.poly([xyz(f, a, d0, 2.62), xyz(f, b, d0, 2.62), xyz(f, b, d0, yb - .05), xyz(f, a, d0, ya - .05)], [1, 1, 1], [-f.n[0], 0, -f.n[1]]);
      if (near) { beam(k, xyz(f, a, d0 - .03, 2.62), xyz(f, a, d0 - .03, ya), .05, ink, STEEL); beam(k, xyz(f, a, d0, ya - .05), xyz(f, a, d1, ya - .05), .06, ink, STEEL); const p = at(f, (a + b) / 2, d1); k.cyl(p[0], p[1], .07, .01, (ya + yb) / 2 + .03, (ya + yb) / 2 + .24, ink, { seg: 5, ...STEEL }); }
    }
    beam(k, xyz(f, -A, d0, 2.6), xyz(f, A, d0, 2.6), .16, ink, STEEL);
    for (const s of [-A, A]) {
      const c = at(f, s, d1); k.cyl(c[0], c[1], .12, .16, 2.9, 3.1, ink, { seg: 8, ...STEEL }); k.cyl(c[0], c[1], .16, .02, 3.1, 3.5, ink, { seg: 8, ...STEEL });
      if (near) for (const [cx, cy, r, a0, a1] of [[-ID - .28, 2.55, .36, 1.2, 7], [-ID - .92, 2.72, .24, -.6, 5], [-ID - .7, 2.2, .85, 1.5, 3.1]]) { let last = null; for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12, p = xyz(f, s, cx - Math.cos(a) * r, cy + Math.sin(a) * r); if (last) beam(k, last, p, .055, ink, STEEL); last = p; } }
      else beam(k, xyz(f, s, -ID, 2.2), xyz(f, s, d1, 2.85), .12, ink, STEEL);
    }
    k.extras.push(S.mesh(T, ironLace(T)), L.mesh(T, prints(T)), C.mesh(T, creamLit(T)), B.mesh(T, wallLit(T)));
    k.bulbs([[-1.3, 3.1], [0, 3.35], [1.3, 3.1]].map(([s, y]) => [...xyz(f, s, -ID - .6, y), '#ffe2b0']), .07, 1.4);
  },
};

// ========== glass elevators and entrances of 2010 ==========
// street-blocks.js builds other stations from these parts, with its own printed signs as `ink`.
const COPLEY = { print, sheet: prints };
// f.u runs along the door side; the doors face +n. w along u, d deep.
export function elevator(k, f, w, d, words, ink = COPLEY) {
  const near = k.lod === 0, RAIL = 3.15, TOP = 5.35, a = w / 2, b = d / 2;
  if (k.lod > 1) { k.prism(block(f, -a, a, -b, b), 0, TOP, '#3d4d50', '#2b2f33'); return; }
  const G = new Glasshouse(k, 1), L = new Sheet(), C = block(f, -a, a, -b, b);
  solid(k, f, -a - .12, a + .12, -b - .12, b + .12, 0, .34, '#56585b', { finish: SURF.GRANITE });
  C.forEach((p, i) => {
    const q = C[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], front = i === 2;
    for (const [y0, y1] of [[.34, RAIL], [RAIL, TOP]]) if (!front || y0 > 1) G.pane([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], 'clear');
    for (const t of [.18, l * .5, l - .18]) { const x = p[0] + e[0] * t, z = p[1] + e[1] * t, half = t === l * .5; beam(k, [x, half && front ? RAIL : .34, z], [x, TOP + (half ? 0 : .34), z], half ? .08 : .17, BLACK, STEEL); }
    for (const [y, h] of [[.4, .12], [RAIL, .24], [TOP, .22]]) beam(k, [p[0] - e[0] * .12, y, p[1] - e[1] * .12], [q[0] + e[0] * .12, y, q[1] + e[1] * .12], h, BLACK, STEEL);
  });
  // the lift shaft inside, a lit car at street level, and a dark roof
  G.crate(...at(f, 0, -.15), w * .62, d * .55, .34, TOP - .4, [.16, .2, .2], { rot: f.t }); G.crate(...at(f, 0, b - .5), w * .5, .5, .34, 2.5, [.62, .6, .54], { rot: f.t });
  k.cap(C, TOP - .05, '#3a4246');
  // steel doors, the signs, and a glass canopy on three arms
  solid(k, f, -a + .25, a - .25, b - .1, b + .03, .34, 2.5, '#55595d', STEEL);
  for (const p of [-.56, .02]) k.poly([xyz(f, p, b + .05, .4), xyz(f, p + .54, b + .05, .4), xyz(f, p + .54, b + .05, 2.4), xyz(f, p, b + .05, 2.4)], '#a9a69c', 0, [f.n[0], 0, f.n[1]], true);
  solid(k, f, -a + .22, a - .22, b - .02, b + .1, 2.5, 3.04, BLACK, STEEL);
  for (const [s, o, n, l] of [[0, b + .12, f.n, w - .6], [a + .06, 0, f.u, d - .7], [-a - .06, 0, f.u.map(v => -v), d - .7]]) { const p = at(f, s, o), m = Math.min(l, 2.5); ink.print(L, words, p[0], 2.77, p[1], m, m * .205, n); }
  G.pane([xyz(f, -a + .1, b, 3.5), xyz(f, a - .1, b, 3.5), xyz(f, a - .1, b + 1.5, 3.5), xyz(f, -a + .1, b + 1.5, 3.5)], 'roof');
  for (const s of [-a + .3, 0, a - .3]) beam(k, xyz(f, s, b, 3.42), xyz(f, s, b + 1.4, 3.42), near ? .1 : .12, BLACK, STEEL);
  k.extras.push(L.mesh(k.T, ink.sheet(k.T))); G.finish();
}
// A stair and escalator house: a long glass box, doors on the +n end, a glass roof that rises toward the doors. w wide, l long.
export function entrance(k, f, w, l, words, ink = COPLEY) {
  const near = k.lod === 0, a = w / 2, b = l / 2, WALL = 2.75, lift = d => 3.2 + .55 * (d + b) / l;
  if (k.lod > 1) { k.prism(block(f, -a, a, -b, b), 0, 3.3, '#4a5c60', '#8fa5a8'); return; }
  const G = new Glasshouse(k, 1.1), L = new Sheet(), bays = Math.round(l / 2.45), granite = { finish: SURF.GRANITE }, DOOR = '#8d8779';
  for (const s of [-1, 1]) solid(k, f, s * a - .16, s * a + .16, -b - .16, b + .05, 0, .42, '#5b5d60', granite);
  solid(k, f, -a, a, -b - .16, -b + .16, 0, .42, '#5b5d60', granite);
  for (const s of [-1, 1]) {
    for (let i = 0; i < bays; i++) { const d0 = -b + i / bays * l, d1 = -b + (i + 1) / bays * l; G.pane([xyz(f, s * a, d0, .42), xyz(f, s * a, d1, .42), xyz(f, s * a, d1, WALL), xyz(f, s * a, d0, WALL)], 'clear'); G.pane([xyz(f, s * a, d0, WALL), xyz(f, s * a, d1, WALL), xyz(f, s * a, d1, lift(d1)), xyz(f, s * a, d0, lift(d0))], 'clear'); }
    for (let i = 0; i <= bays; i++) { const d = -b + i / bays * l; beam(k, xyz(f, s * a, d, .4), xyz(f, s * a, d, lift(d)), .15, BLACK, STEEL); if (near && i < bays) beam(k, xyz(f, s * (a + .02), d + l / bays / 2, .42), xyz(f, s * (a + .02), d + l / bays / 2, WALL), .05, BLACK, STEEL); }
    for (const [y, h] of [[.46, .1], [1.2, .06], [WALL, .22]]) beam(k, xyz(f, s * a, -b, y), xyz(f, s * a, b, y), h, BLACK, STEEL);
  }
  G.pane([xyz(f, -a, -b, .42), xyz(f, a, -b, .42), xyz(f, a, -b, lift(-b)), xyz(f, -a, -b, lift(-b))], 'clear'); beam(k, xyz(f, -a, -b, WALL), xyz(f, a, -b, WALL), .2, BLACK, STEEL);
  // roof: five strips of glass on steel ribs, oversailing the doors
  const e = .5, r0 = -b - .3, r1 = b + 1.15, y = d => lift(d) + .12, across = i => -a - e + i / 5 * (w + 2 * e);
  for (let i = 0; i < 5; i++) { const s0 = across(i) + .03, s1 = across(i + 1) - .03; for (const [p, q] of [[r0, 0], [.04, r1]]) G.pane([xyz(f, s0, p, y(p)), xyz(f, s1, p, y(p)), xyz(f, s1, q, y(q)), xyz(f, s0, q, y(q))], 'roof'); }
  for (let i = 0; i <= 5; i++) beam(k, xyz(f, across(i), r0, y(r0) + .01), xyz(f, across(i), r1, y(r1) + .01), .05, '#c3cccc', STEEL);
  for (let i = 0; i <= bays; i++) { const d = -b + i / bays * l; beam(k, xyz(f, -a - e + .1, d, y(d) - .1), xyz(f, a + e - .1, d, y(d) - .1), .12, BLACK, STEEL); }
  if (near) for (let i = 0; i < 6; i++) { const s = -a + .2 + i / 5 * (w - .4); beam(k, xyz(f, s, b, lift(b) - .02), xyz(f, s, r1 - .12, y(r1) - .09), .09, BLACK, STEEL); }
  beam(k, xyz(f, -a - e, r1, y(r1)), xyz(f, a + e, r1, y(r1)), .08, '#d4d9d8', STEEL);
  // the door end: steel and glass doors, the head beam and the sign
  beam(k, xyz(f, -a, b, 2.5), xyz(f, a, b, 2.5), .2, BLACK, STEEL); beam(k, xyz(f, -a, b, WALL), xyz(f, a, b, WALL), .22, BLACK, STEEL);
  G.pane([xyz(f, -a, b, WALL), xyz(f, a, b, WALL), xyz(f, a, b, lift(b)), xyz(f, -a, b, lift(b))], 'clear');
  const doors = w > 4 ? 4 : 3, dw = (w - .3) / doors;
  for (let i = 0; i < doors; i++) {
    const s0 = -a + .19 + i * dw, s1 = s0 + dw - .08;
    G.pane([xyz(f, s0, b, .1), xyz(f, s1, b, .1), xyz(f, s1, b, 2.4), xyz(f, s0, b, 2.4)], 'clear');
    for (const s of [s0, s1]) beam(k, xyz(f, s, b, .02), xyz(f, s, b, 2.42), .09, DOOR, STEEL);
    for (const [q, h] of [[.16, .3], [1.05, .12], [2.36, .12]]) beam(k, xyz(f, s0, b, q), xyz(f, s1, b, q), h, DOOR, STEEL);
    if (near) beam(k, xyz(f, s1 - .16, b + .08, .85), xyz(f, s1 - .16, b + .08, 1.35), .04, '#c8c9c6', STEEL);
  }
  const bw = Math.min(2.7, w * .62), p = at(f, 0, b + .22);
  solid(k, f, -bw / 2 - .05, bw / 2 + .05, b + .1, b + .2, 2.84, 2.94 + bw * .205, BLACK, STEEL); ink.print(L, words, p[0], 2.89 + bw * .1025, p[1], bw, bw * .205, f.n);
  // inside: a pale floor by the doors, the dark well with its stairs and escalator rails, light under the roof
  G.room([xyz(f, -a, b, .04), xyz(f, a, b, .04), xyz(f, a, b - 2, .04), xyz(f, -a, b - 2, .04)], [.5, .49, .46]); G.room([xyz(f, -a + .1, b - 2, .05), xyz(f, a - .1, b - 2, .05), xyz(f, a - .1, -b + .1, .05), xyz(f, -a + .1, -b + .1, .05)], [.05, .055, .06]);
  for (const s of [-a + .4, -.1, a - .5]) { beam(k, xyz(f, s, b - 1.9, .95), xyz(f, s, -b + .8, .5), .1, '#15171a', STEEL); beam(k, xyz(f, s, b - 1.9, .5), xyz(f, s, -b + .8, .1), .34, '#8f9498', STEEL); }
  G.crate(...at(f, 0, -b + .35), w - .5, .1, .05, 2.4, [.55, .54, .5], { rot: f.t });
  for (let d = b - 1; d > -b + 1; d -= 2.4) G.crate(...at(f, 0, d), 1.3, .14, WALL - .08, WALL, [1.7, 1.65, 1.5], { rot: f.t });
  k.extras.push(L.mesh(k.T, ink.sheet(k.T))); G.finish();
}
const house = (name, f, w, d, height, build) => ({ name, home: 'backbay', wide: true, ghost: true, open: true, height, outline: [block(f, -w / 2 - .5, w / 2 + .5, -d / 2 - .5, d / 2 + .5)], walls: [closed(block(f, -w / 2, w / 2, -d / 2, d / 2))], error: [.07, .45, 1.8], build });
const INLIFT = metre([-32.4, 42.75], -Math.PI / 2 - .0535);          // inbound elevator: doors toward the iron stair house
const OUTLIFT = metre([26.9, -15.9], -Math.PI / 2 - .06);            // outbound elevator: doors toward Dartmouth Street
const WESTDOOR = metre([26.65, 1.35], -.065), EASTDOOR = metre([44.95, -6.45], -.065);   // doors toward Boylston Street

// ========== bus shelters ==========
// f.u along the bench, +n toward the street.
export function shelter(k, f, l, d) {
  const a = l / 2, b = d / 2, TOP = 2.55;
  if (k.lod > 1) { solid(k, f, -a, a, -b, b, TOP - .1, TOP + .05, '#70787c'); solid(k, f, -a, a, -b, -b + .06, .1, TOP, '#5e6c70'); return; }
  const G = new Glasshouse(k, 1), L = new Sheet(), back = -b + .08, end = -a + .06;
  for (const s of [end, -a / 3, a / 3, -end]) beam(k, xyz(f, s, back, 0), xyz(f, s, back, TOP), .09, BLACK, STEEL);
  for (const s of [end, -end]) beam(k, xyz(f, s, b - .2, 0), xyz(f, s, b - .2, TOP), .09, BLACK, STEEL);
  for (const y of [.22, TOP - .12]) beam(k, xyz(f, end, back, y), xyz(f, -end, back, y), .07, BLACK, STEEL);
  G.pane([xyz(f, end, back, .22), xyz(f, -end, back, .22), xyz(f, -end, back, TOP - .12), xyz(f, end, back, TOP - .12)], 'roof');
  G.pane([xyz(f, end, back, .22), xyz(f, end, b - .2, .22), xyz(f, end, b - .2, TOP - .12), xyz(f, end, back, TOP - .12)], 'roof');
  // a lit poster case closes the other end
  solid(k, f, a - .15, a + .02, -b + .1, b - .18, .18, 2.2, BLACK, STEEL);
  for (const [s, n, w] of [[a + .035, 1, 'ad'], [a - .165, -1, 'map']]) { const p = at(f, s, -.04); print(L, w, p[0], 1.2, p[1], Math.min(1.1, d - .45), 1.78, [f.u[0] * n, f.u[1] * n]); }
  // a thin roof with a pale glass top, the yellow stop panel and the bench
  solid(k, f, -a - .1, a + .1, -b - .05, b + .15, TOP, TOP + .1, BLACK, STEEL); k.cap(block(f, -a, a, -b + .05, b + .05), TOP + .115, '#93a0a4');
  solid(k, f, -a + .5, a - .9, -b + .22, -b + .62, .42, .48, '#6d6f70', STEEL); for (const s of [-a + .7, 0, a - 1.1]) beam(k, xyz(f, s, -b + .42, 0), xyz(f, s, -b + .42, .42), .07, BLACK, STEEL);
  solid(k, f, -a + .3, -a + 1.5, b, b + .05, TOP - .18, TOP - .02, '#f1c21b');
  k.extras.push(L.mesh(k.T, prints(k.T))); G.finish();
}
const STOPS = [[[-.02, 37.25], Math.PI - .064, 4.6, 1.5], [[8.5, 36.6], Math.PI - .078, 5, 1.5], [[195.2, 23.25], Math.PI - .077, 5.2, 2.1]].map(([c, t, l, d]) => [metre(c, t), l, d]);

// ========== the fountain ==========
const FLOW = metre([133.4, 40.83], -.0724), BAY = 1.97, HALF = 13.75, WALL_TOP = 1.45;    // u runs east; +n toward the pool
let falls = null, foam = null;
function water(T) {
  if (falls) return;
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const g = c.getContext('2d'); let q = 7; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
  g.fillStyle = 'rgba(255,255,255,.34)'; g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${.15 + R() * .5})`; const y = R() * 256, h = 30 + R() * 90, x = R() * 62, w = 1 + R() * 3; for (const o of [0, -256]) g.fillRect(x, y + o, w, h); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapT = T.RepeatWrapping;
  falls = new T.MeshStandardMaterial({ map: t, color: '#e8f1f3', transparent: true, depthWrite: false, side: T.DoubleSide, roughness: .25 });
  const d = document.createElement('canvas'); d.width = d.height = 64;
  const e = d.getContext('2d'), gr = e.createRadialGradient(32, 32, 3, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.45, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); e.fillStyle = gr; e.fillRect(0, 0, 64, 64);
  foam = new T.MeshStandardMaterial({ map: new T.CanvasTexture(d), color: '#eef4f5', transparent: true, depthWrite: false, side: T.DoubleSide, roughness: .6 });
}
const fountain = {
  name: 'Copley Square Fountain', home: 'backbay', bare: true, ghost: true, open: true, height: 8.8, outline: [block(FLOW, -HALF, HALF, -1.15, 1.15)], walls: [closed(block(FLOW, -HALF, HALF, -1.12, 1.12))], error: [.09, .5, 2],
  build(k) {
    const f = FLOW, T = k.T, mid = k.lod < 2, near = k.lod === 0, tan = '#ab9a80', lit = '#bcae98', deep = '#6d604d', G = { finish: SURF.GRANITE }, D = 1.1, N = 5.5 * BAY, n = [f.n[0], 0, f.n[1]];
    const quad = (s0, s1, y0, y1) => k.poly([xyz(f, s0, D, y0), xyz(f, s1, D, y0), xyz(f, s1, D, y1), xyz(f, s0, D, y1)], tan, SURF.GRANITE, n);
    // the wall: solid ends, then eleven arched niches
    solid(k, f, -HALF, -N, -D, D, -.5, WALL_TOP, tan, G); solid(k, f, N, HALF, -D, D, -.5, WALL_TOP, tan, G);
    if (!mid) solid(k, f, -N, N, -D, D, -.5, WALL_TOP, tan, G);
    else {
      solid(k, f, -N, N, -D, 0, -.5, WALL_TOP, tan, G); solid(k, f, -N, N, 0, D - .6, -.5, WALL_TOP, deep, G);
      const r = .6, spring = .5, seg = near ? 10 : 5;
      for (let j = -5; j <= 5; j++) {
        const c = j * BAY, h = BAY / 2; quad(c - h, c - r, -.5, WALL_TOP); quad(c + r, c + h, -.5, WALL_TOP);
        for (const s of [-1, 1]) k.poly([xyz(f, c + s * r, D, -.5), xyz(f, c + s * r, D - .6, -.5), xyz(f, c + s * r, D - .6, spring), xyz(f, c + s * r, D, spring)], deep, SURF.GRANITE, [-f.u[0] * s, 0, -f.u[1] * s]);
        for (let i = 0; i < seg; i++) {
          const a0 = i / seg * Math.PI, a1 = (i + 1) / seg * Math.PI, x0 = c + Math.cos(a0) * r, x1 = c + Math.cos(a1) * r, y0 = spring + Math.sin(a0) * r, y1 = spring + Math.sin(a1) * r, m = (a0 + a1) / 2;
          k.poly([xyz(f, x1, D, y1), xyz(f, x0, D, y0), xyz(f, x0, D, WALL_TOP), xyz(f, x1, D, WALL_TOP)], tan, SURF.GRANITE, n);
          k.poly([xyz(f, x1, D, y1), xyz(f, x0, D, y0), xyz(f, x0, D - .6, y0), xyz(f, x1, D - .6, y1)], '#857662', SURF.GRANITE, [-f.u[0] * Math.cos(m), -Math.sin(m), -f.u[1] * Math.cos(m)]);
        }
      }
    }
    solid(k, f, -HALF - .06, HALF + .06, -D - .06, D + .05, WALL_TOP, WALL_TOP + .12, lit, G);   // coping
    // twelve chutes on corbels, with blocks at their feet and water falling from each
    if (mid) {
      water(T);
      const F = new Sheet(), P = new Sheet(), steps = near ? 8 : 4, w = .15, fall = t => [D + .95 + .62 * t, WALL_TOP + .16 - .12 * t - 1.5 * t * t];
      for (let j = -5.5; j <= 5.5; j++) {
        const s = j * BAY;
        solid(k, f, s - .24, s + .24, D - .4, D + .95, WALL_TOP - .06, WALL_TOP + .12, lit, G); for (const e of [-.2, .2]) solid(k, f, s + e - .05, s + e + .05, D - .4, D + .95, WALL_TOP + .12, WALL_TOP + .22, lit, G);
        solid(k, f, s - .2, s + .2, D, D + .55, WALL_TOP - .26, WALL_TOP - .06, tan, G); solid(k, f, s - .2, s + .2, D, D + .26, WALL_TOP - .46, WALL_TOP - .26, tan, G);
        solid(k, f, s - .42, s + .42, D, D + .5, -.5, .12, tan, G); solid(k, f, s - .3, s + .3, D, D + .28, .12, .42, tan, G);
        for (let i = 0; i < steps; i++) { const [d0, y0] = fall(i / steps), [d1, y1] = fall((i + 1) / steps), v0 = 1 - i / steps, v1 = 1 - (i + 1) / steps; F.poly([xyz(f, s - w, d1, y1), xyz(f, s + w, d1, y1), xyz(f, s + w, d0, y0), xyz(f, s - w, d0, y0)], [1, 1, 1], n, [[0, v1], [1, v1], [1, v0], [0, v0]]); }
        P.poly([xyz(f, s - .55, D + 1.1, .09), xyz(f, s + .55, D + 1.1, .09), xyz(f, s + .55, D + 2.1, .09), xyz(f, s - .55, D + 2.1, .09)], [1, 1, 1], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
      }
      const sheetOfWater = F.mesh(T, falls, { order: 2 });
      sheetOfWater.onBeforeRender = () => { falls.map.offset.y = performance.now() / 1000 * .9 % 1; };
      k.extras.push(sheetOfWater, P.mesh(T, foam, { order: 1 }));
    }
    // the two obelisks
    for (const e of [-1, 1]) {
      const [x, z] = at(f, e * 1.5 * BAY, -.12), y = WALL_TOP + .12, o = { rot: f.t, finish: SURF.GRANITE };
      const sq = r => tidy([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (f.u[0] * i + f.n[0] * j) * r, z + (f.u[1] * i + f.n[1] * j) * r]));
      k.box(x, z, 2.05, 2.05, y, y + .46, tan, o); k.box(x, z, 1.62, 1.62, y + .46, y + .86, lit, o); k.box(x, z, 1.34, 1.34, y + .86, y + 1.12, tan, o);
      if (near) for (const p of sq(.62)) k.cyl(p[0], p[1], .16, .16, y + .86, y + 1.3, lit, { seg: 10, finish: SURF.GRANITE });
      const y0 = y + 1.12, y1 = y0 + 5.05, courses = near ? 9 : 1, half = t => .53 - .165 * t, high = t => y0 + t * (y1 - y0);
      for (let i = 0; i < courses; i++) {
        const a = i / courses, b = (i + 1) / courses;
        k.loft(sq(half(a)), high(a) + (i ? .025 : 0), sq(half(b)), high(b), i % 2 ? lit : '#b4a68f', SURF.GRANITE);
        if (i) k.prism(sq(half(a) - .015), high(a) - .01, high(a) + .03, deep, false);
      }
      k.pyramid(sq(half(1)), y1, y1 + .85, lit, SURF.GRANITE);
    }
  },
};

export const copleySquare = [
  kiosk, iron, fountain,
  house('Copley station, inbound elevator', INLIFT, 3, 3.6, 5.8, k => elevator(k, INLIFT, 3, 3.6, 'inbound')),
  house('Copley station, outbound elevator', OUTLIFT, 2.6, 1.9, 5.8, k => elevator(k, OUTLIFT, 2.6, 1.9, 'outbound')),
  house('Copley station, west stair house', WESTDOOR, 4.8, 12, 4, k => entrance(k, WESTDOOR, 4.8, 12, 'outbound')),
  house('Copley station, east stair house', EASTDOOR, 3.5, 9.2, 4, k => entrance(k, EASTDOOR, 3.5, 9.2, 'outbound')),
  ...STOPS.map(([f, l, d], i) => ({ ...house(`Copley Square bus shelter ${i + 1}`, f, l, d, 2.8, k => shelter(k, f, l, d)), walls: [closed(block(f, -l / 2, l / 2, -d / 2, -d / 2 + .2)), closed(block(f, l / 2 - .15, l / 2, -d / 2, d / 2 - .2))] })),
];

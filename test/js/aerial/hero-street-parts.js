import { toS, toN, frame, box4, ellipse, tube, pad, cutout, fill, text, slab, tone, quad, beam, rng, SURF } from './corner-parts.js';
import { shrub, conifer } from './park-parts.js';
import { umbrella } from './west-parts.js';

const M = { metal: true }, IRON = '#20272a', GREEN = '#1f4a38', turned = (x, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return (a, b) => [x + a * c - b * s, z + a * s + b * c]; };
const facing = (x, z, rot, w, d) => { const p = turned(x, z, rot); return [frame(p(-w / 2, d), p(w / 2, d)), frame(p(w / 2, -d), p(-w / 2, -d))]; };
const block = (k, p, a, b, w, d, y0, y1, colour, rot, more = {}) => k.box(...p(a, b), w, d, y0, y1, colour, { rot, ...more });
const poster = (id, ground, draw) => [id, 150, 250, (c, w, h) => { fill(c, ground, 0, 0, w, h); draw(c, w, h); }];
const year = (y, base) => ['y' + y, 84, 210, (c, w, h) => { fill(c, base, 0, 0, w, h); fill(c, '#f3efe2', 0, 0, w, 7); fill(c, '#f3efe2', 0, h - 7, w, 7); [...String(y)].forEach((q, i) => text(c, q, w / 2, 34 + i * 47, 50, '#f3efe2', { font: 'Georgia, serif', weight: 800 })); }];
export const YEARS = [1912, 1915, 1916, 1918, 2004, 2007, 2013, 2018];
export const STREET_SIGNS = [
  ...YEARS.map((y, i) => year(y, i % 2 ? '#1b2a4a' : '#a8202c')),
  poster('show1', '#12324a', (c, w) => { c.fillStyle = '#f0b44c'; c.beginPath(); c.arc(w / 2, 92, 48, 0, 7); c.fill(); c.fillStyle = '#12324a'; for (let i = 0; i < 5; i++) c.fillRect(0, 84 + i * 13, w, 4 + i); text(c, 'SUMMER', w / 2, 168, 31, '#f6ead0', { weight: 900 }); text(c, 'NIGHTS', w / 2, 197, 31, '#f6ead0', { weight: 900 }); text(c, 'free music, every Friday', w / 2, 226, 14, '#f0b44c'); }),
  poster('show2', '#e7dcc4', (c, w) => { [['#c8452f', 30, 30, 90, 62], ['#2f6a6d', 52, 72, 78, 62], ['#e0a33a', 24, 112, 62, 44]].forEach(([q, ...r]) => fill(c, q, ...r)); text(c, 'WINTER ST', w / 2, 184, 27, '#22303a', { weight: 900, max: w - 14 }); text(c, 'MARKET', w / 2, 210, 27, '#c8452f', { weight: 900 }); text(c, 'noon to six', w / 2, 234, 15, '#22303a'); }),
  poster('map', '#f4f2ea', (c, w, h) => { fill(c, '#1f4a66', 0, 0, w, 34); text(c, 'DOWNTOWN', w / 2, 18, 20, '#fff', { weight: 800 }); c.strokeStyle = '#b9b3a4'; c.lineWidth = 9; for (const l of [[20, 60, 130, 230], [14, 150, 140, 90], [30, 236, 90, 50], [10, 110, 140, 200]]) { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); } c.fillStyle = '#7fae74'; c.beginPath(); c.moveTo(8, 48); c.lineTo(56, 52); c.lineTo(36, 104); c.lineTo(8, 96); c.fill(); c.fillStyle = '#d0392d'; c.beginPath(); c.arc(78, 138, 9, 0, 7); c.fill(); }),
  ['news1', 90, 60, (c, w, h) => { fill(c, '#f3f0e4', 0, 0, w, h); text(c, 'THE DAILY', w / 2, 12, 15, '#1b1d1e', { font: 'Georgia, serif', weight: 800 }); fill(c, '#8b9aa0', 8, 24, 40, 30); for (let i = 0; i < 5; i++) fill(c, '#7b7d7a', 54, 25 + i * 6, 28, 2); }],
  ['news2', 90, 60, (c, w, h) => { fill(c, '#f6d24a', 0, 0, w, h); text(c, 'CITY', w / 2, 17, 24, '#1b1d1e', { weight: 900 }); text(c, 'weekly', w / 2, 38, 17, '#b3262f', { weight: 800 }); }],
  ['belly', 100, 110, (c, w, h) => { fill(c, '#1d5a7a', 0, 0, w, h); c.fillStyle = '#e8c25a'; c.beginPath(); c.arc(w * .72, 30, 15, 0, 7); c.fill(); c.fillStyle = '#123c52'; for (let i = 0; i < 7; i++) c.fillRect(6 + i * 13, 74 - (i * 29 % 34), 11, 60); text(c, 'KEEP IT CLEAN', w / 2, 96, 13, '#fff', { weight: 800 }); }],
  ['pretzel', 200, 44, (c, w, h) => { fill(c, '#b3262f', 0, 0, w, h); text(c, 'HOT PRETZELS', w / 2, h * .55, 27, '#fbf0cf', { weight: 900, max: w - 12 }); }],
  ['fruit', 200, 44, (c, w, h) => { fill(c, '#2f6b3c', 0, 0, w, h); text(c, 'FRESH FRUIT', w / 2, h * .55, 27, '#fbf0cf', { weight: 900, max: w - 12 }); }],
  ['sausage', 200, 44, (c, w, h) => { fill(c, '#f2c230', 0, 0, w, h); text(c, 'SAUSAGE · PEPPERS', w / 2, h * .55, 23, '#a31f26', { weight: 900, max: w - 10 }); }],
  ['peanuts', 200, 44, (c, w, h) => { fill(c, '#1f4a38', 0, 0, w, h); text(c, 'PEANUTS · CAPS', w / 2, h * .55, 24, '#f6ead0', { weight: 900, max: w - 10 }); }],
  ['program', 200, 44, (c, w, h) => { fill(c, '#a8202c', 0, 0, w, h); text(c, 'PROGRAMS', w / 2, h * .55, 28, '#f6ead0', { weight: 900 }); }],
  ['jersey', 190, 44, (c, w, h) => { fill(c, '#1e6a46', 0, 0, w, h); c.strokeStyle = '#eef0ea'; c.lineWidth = 3; c.strokeRect(4, 4, w - 8, h - 8); text(c, 'Jersey St', w / 2, h * .55, 28, '#f4f5ef', { weight: 700 }); }],
  ['gate', 160, 40, (c, w, h) => { fill(c, '#1f4a38', 0, 0, w, h); text(c, 'TICKETS READY', w / 2, h * .55, 19, '#f6ead0', { weight: 800 }); }],
];

function flag(k, x, y, z, way, rot) {
  const p = turned(x, z, rot), P = (e, j) => { const q = p(way * (.1 + e * .5), Math.sin(e * 5) * .03); return [q[0], y + e * .14 - j * .3 * (1 - e * .1), q[1]]; }, n = p(0, 1), N = [n[0] - x, 0, n[1] - z];
  for (const g of [1, -1]) { for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) quad(k, [P(i / 2, j / 5), P((i + 1) / 2, j / 5), P((i + 1) / 2, (j + 1) / 5), P(i / 2, (j + 1) / 5)], [tone(k, i === 0 && j < 3 ? '#2a3a6e' : j % 2 ? '#f1efe8' : '#b3262f')], N.map(v => v * g), SURF.CANVAS); }
}
export const PARTS = {
  basketLamp({ k, glow, far }, x, z, rot, seed = 0) {
    const p = turned(x, z, rot), seg = k.mobile ? 9 : 14; k.cyl(x, z, .09, .065, .5, 4, IRON, { seg, metal: true, cap: false }); if (far) return;
    for (const [a, b, c, d] of [[.27, .25, 0, .16], [.22, .14, .16, .42], [.16, .1, .42, .62], [.12, .12, 2.9, 2.98], [.11, .05, 4, 4.3]]) k.cyl(x, z, a, b, c, d, IRON, { seg, metal: true }); const H = s => p(s * .52, 0);
    for (const s of [-1, 1]) {
      const h = H(s), q = e => { const r = p(s * e[0], 0); return [r[0], e[1], r[1]]; }; tube(k, [[.03, 3.5], [.28, 3.52], [.47, 3.66], [.52, 3.86]].map(q), .055, IRON, M); k.cyl(...h, .1, .13, 3.84, 3.94, IRON, { seg: 10, metal: true }); k.cyl(...h, .13, .19, 3.94, 4.1, '#f3f1e8', { seg: 12, cap: false }); k.dome(...h, .19, 4.1, .24, '#f3f1e8', { seg: 12, rings: 4 }); k.cyl(...h, .05, .01, 4.33, 4.46, IRON, { seg: 6, metal: true }); glow.push([h[0], 3.97, h[1], '#ffe7b4']);
      tube(k, [[.03, 3.02], [.5, 3.06]].map(q), .035, IRON, M); const b = p(s * .47, 0); k.cyl(...b, .1, .24, 2.36, 2.62, '#4b3a2b', { seg: 10 }); beam(k, [b[0], 2.62, b[1]], [b[0], 3.05, b[1]], .045, IRON, M); shrub(k, ...b, .4, .34, '#7fa33f', { y: 2.52, seed: seed + s, bloom: s > 0 ? '#c9519a' : '#e8e3ef', leaves: 14 }); shrub(k, ...b, .3, .3, '#9cbb3c', { y: 2.3, seed: seed + 5 + s, leaves: 9 }); if (!k.lod) flag(k, ...[p(s * .05, 0)].flatMap(v => [v[0], 3.34, v[1]]), s, rot);
    }
  },
  bowl({ k, far }, x, z, rot, seed = 0) {
    const r = .78, C = '#7b746a', seg = k.lod ? 12 : 22; k.cyl(x, z, .5, .56, 0, .1, C, { seg, finish: SURF.CONCRETE, cap: false }); k.cyl(x, z, .52, r, .1, .58, C, { seg, finish: SURF.CONCRETE, cap: false }); k.cyl(x, z, r + .04, r + .04, .58, .7, C, { seg, finish: SURF.CONCRETE }); k.cyl(x, z, r - .05, r - .05, .7, .715, '#46382b', { seg }); if (far) return k.dome(x, z, .6, .7, 1.2, '#4c6a45', { seg: 8, rings: 3 });
    conifer(k, x, z, 2.35, { r: .42, seed, colour: '#58786a' }); const n = k.mobile ? 5 : 7; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + seed; shrub(k, x + Math.cos(a) * .58, z + Math.sin(a) * .58, .29, .32, i % 2 ? '#9cbb3c' : '#6d8f43', { y: .62, seed: seed + i, leaves: 9, bloom: i % 3 ? null : ['#c9519a', '#e9e4ee', '#e5b13c'][seed % 3] }); }
  },
  news({ k, s, far }, x, z, rot, seed = 0) {
    const p = turned(x, z, rot), C = ['#2458a6', '#2f7d4b', '#e2b02e', '#b3322c']; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .54, c = C[(i + seed) % 4]; block(k, p, a, 0, .49, .42, .12, 1.02, c, rot); if (far) continue; block(k, p, a, -.02, .43, .36, 0, .12, '#25292b', rot); block(k, p, a, -.05, .47, .3, 1.02, 1.12, c, rot); const f = frame(p(a - .2, .21), p(a + .2, .21)); slab(k, f, .02, .38, .55, .97, 0, .012, '#1c2022'); s.on(f, i % 2 ? 'news2' : 'news1', .2, .016, .76, .33); slab(k, f, .05, .35, .44, .49, 0, .035, '#c5c9ca', M); slab(k, f, .31, .36, .2, .36, 0, .05, '#9aa0a2', M); }
  },
  relay({ k, far }, x, z, rot) {
    const p = turned(x, z, rot), C = '#3c4540'; for (const a of [-.3, .3]) for (const b of [-.24, .24]) block(k, p, a, b, .06, .06, 0, .16, '#2a2f2c', rot, M); block(k, p, 0, 0, .74, .62, .16, 1.05, C, rot, M); const [f, b] = facing(x, z, rot, .74, .31), n = far ? 4 : 9, A = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [-Math.cos(a) * .31, 1.05 + Math.sin(a) * .31]; });
    for (let i = 0; i < n; i++) { const V = (t, e) => { const q = p(t, e[0]); return [q[0], e[1], q[1]]; }, m = (i + .5) / n * Math.PI, c = p(0, -Math.cos(m)); quad(k, [V(-.37, A[i]), V(.37, A[i]), V(.37, A[i + 1]), V(-.37, A[i + 1])], [tone(k, C)], [c[0] - x, Math.sin(m), c[1] - z], 0, true); for (const t of [-.37, .37]) { const o = p(t, 0), N = [(o[0] - x), 0, (o[1] - z)]; k.poly([V(t, [0, 1.05]), V(t, A[i]), V(t, A[i + 1])], C, 0, N, true); } } if (!far) { slab(k, f, .06, .68, .3, .98, 0, .015, '#48524c', M); slab(k, f, .58, .63, .6, .72, .015, .05, '#a9aeaa', M); }
  },
  belly({ k, s, far }, x, z, rot) {
    const p = turned(x, z, rot); block(k, p, 0, 0, .7, .66, 0, 1.18, '#23282a', rot, M); block(k, p, 0, -.08, .66, .46, 1.18, 1.3, '#16191b', rot, M); if (far) return; for (const f of facing(x, z, rot, .7, .33)) { s.on(f, 'belly', .35, .012, .52, .6); slab(k, f, .1, .6, .94, 1.12, 0, .05, '#aeb3b4', M); slab(k, f, .14, .56, .97, 1, .05, .09, '#7d8385', M); }
  },
  kiosk({ k, s, far, glow }, x, z, rot, seed = 0) {
    const p = turned(x, z, rot); block(k, p, 0, 0, 1.36, .3, .28, 2.62, '#1e2325', rot, M); block(k, p, 0, 0, .9, .34, 0, .28, '#3a4043', rot, M); block(k, p, 0, 0, 1.46, .4, 2.62, 2.7, '#2c3235', rot, M); if (far) return; facing(x, z, rot, 1.36, .15).forEach((f, i) => { slab(k, f, .06, 1.3, .44, 2.52, 0, .02, '#0f1213'); s.on(f, i ? 'map' : seed % 2 ? 'show2' : 'show1', .68, .026, 1.48, 1.18); });
  },
  cart({ k, s, far, glow }, x, z, rot, seed = 0, what = 'pretzel') {
    const p = turned(x, z, rot), C = { pretzel: ['#b3262f', '#f2ead6'], fruit: ['#2f6b3c', '#f2ead6'], sausage: ['#e2b02e', '#b3262f'], peanuts: ['#1f4a38', '#f2ead6'], program: ['#a8202c', '#1b2a4a'] }[what], W = 2.1, D = 1; block(k, p, 0, 0, W, D, .42, .98, C[0], rot); block(k, p, 0, 0, W + .12, D + .12, .98, 1.04, '#c9cdcd', rot, M);
    const at = (a, y, b) => { const q = p(a, b); return [q[0], y, q[1]]; }; for (const a of [-.98, .98]) for (const b of [-.44, .44]) beam(k, at(a, 1, b), at(a, 2.25, b), .05, '#d5d8d7', M); const n = far ? 2 : 10, L = 2.6, e = L / n; for (let i = 0; i < n; i++) for (const g of [1, -1]) { const a = -L / 2 + i * e, c = C[i % 2]; quad(k, [at(a, 2.24, g * .82), at(a + e, 2.24, g * .82), at(a + e, 2.62, 0), at(a, 2.62, 0)], [tone(k, c)], [0, 1, 0], SURF.CANVAS); quad(k, [at(a, 2.23, g * .82), at(a + e, 2.23, g * .82), at(a + e, 2.61, 0), at(a, 2.61, 0)], [tone(k, c, .5)], [0, -1, 0], SURF.CANVAS); const N = p(0, g); quad(k, [at(a, 2.06, g * .83), at(a + e, 2.06, g * .83), at(a + e, 2.25, g * .83), at(a, 2.25, g * .83)], [tone(k, c)], [N[0] - x, 0, N[1] - z], SURF.CANVAS); } if (far) return;
    for (const f of facing(x, z, rot, W, D / 2)) s.on(f, what, W / 2, .012, .7, 1.7); for (const a of [-.72, .72]) for (const g of [-1, 1]) { const c = p(a, g * .53), f = frame(p(a - .4, g * .5), p(a + .4, g * .5)), q = g > 0 ? f : frame(p(a + .4, g * .5), p(a - .4, g * .5)); cutout(k, q, ellipse(.4, .36, .36, .36, 14), .02, .08, '#22282a', { metal: true }); cutout(k, q, ellipse(.4, .36, .25, .25, 12), .08, .095, '#c5382f', { back: false }); }
    const R = rng(seed + 3); if (what === 'fruit') for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const a = -.8 + i * .4, b = -.22 + j * .44, c = ['#d5762a', '#b8332c', '#8dae3a', '#e3bd3a', '#6b3d68'][(i + j * 2) % 5]; block(k, p, a, b, .36, .38, 1.04, 1.12, '#9a7a50', rot); for (let m = 0; m < 5; m++) { const q = p(a - .09 + (m % 2) * .18, b - .11 + (m >> 1) * .11); k.dome(q[0], q[1], .075, 1.11, .11, c, { seg: 6, rings: 2 }); } } else if (what === 'program' || what === 'peanuts') for (let i = 0; i < 6; i++) { const q = p(-.8 + i * .32, i % 2 * .3 - .15); k.dome(q[0], q[1], .12, 1.04, .13, i % 2 ? '#1b2a4a' : '#a8202c', { seg: 9, rings: 3 }); block(k, p, -.74 + i * .32, .3 - i % 2 * .3, .1, .1, 1.04, 1.08, '#f3efe2', rot); } else { block(k, p, -.4, 0, 1.1, .7, 1.04, 1.12, '#8e9496', rot, M); for (let i = 0; i < 6; i++) { const a = -.82 + i * .17; beam(k, at(a, 1.15, -.22), at(a + R() * .04, 1.15, .2), .07, what === 'sausage' ? '#8a4327' : '#b67a3c'); } block(k, p, .62, 0, .6, .5, 1.04, 1.5, '#c9cdcd', rot, M); }
    const g = p(0, 0); glow.push([g[0], 2.2, g[1], '#ffe2a6']);
  },
  table({ k, far }, x, z, rot, seed = 0) {
    const C = ['#c8452f', '#2f6a6d', '#e0a33a', '#2f6b3c'][seed % 4]; umbrella(k, x, z, C, { r: 1.3, h: 2.5 }); k.cyl(x, z, .42, .42, .7, .74, '#d2d4d0', { seg: k.lod ? 8 : 16, metal: true }); if (far) return; k.cyl(x, z, .26, .2, 0, .06, '#3b4144', { seg: 10, metal: true });
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + seed, q = turned(x + Math.cos(a) * .84, z + Math.sin(a) * .84, a - 1.571); block(k, q, 0, 0, .4, .4, .43, .47, C, a - 1.571); block(k, q, 0, .19, .4, .05, .5, .84, C, a - 1.571); for (const u of [-.17, .17]) for (const v of [-.17, .17]) block(k, q, u, v, .045, .045, 0, v > 0 ? .84 : .43, '#aeb3b3', a - 1.571, M); }
  },
  yearLamp({ k, s, far, glow }, x, z, rot, seed = 0) {
    const p = turned(x, z, rot), seg = k.mobile ? 9 : 14; k.cyl(x, z, .1, .07, .7, 4.5, GREEN, { seg, metal: true, cap: false }); if (far) return; for (const [a, b, c, d] of [[.3, .28, 0, .14], [.25, .16, .14, .5], [.17, .11, .5, .74], [.13, .13, 2.06, 2.12], [.12, .17, 4.42, 4.6]]) k.cyl(x, z, a, b, c, d, GREEN, { seg, metal: true });
    k.cyl(x, z, .15, .23, 4.6, 4.82, '#f3f1e8', { seg: 12, cap: false }); k.dome(x, z, .23, 4.82, .32, '#f3f1e8', { seg: 12, rings: 4 }); k.cyl(x, z, .07, .01, 5.1, 5.3, GREEN, { seg: 6, metal: true }); glow.push([x, 4.72, z, '#ffe7b4']);
    for (const y of [2.5, 4.1]) { const a = p(0, 0), b = p(.86, 0); beam(k, [a[0], y, a[1]], [b[0], y, b[1]], .045, GREEN, M); } for (const f of [frame(p(.14, .02), p(.82, .02)), frame(p(.82, -.02), p(.14, -.02))]) s.on(f, 'y' + YEARS[seed % 8], .34, 0, 3.3, .62);
  },
  redBin({ k, far }, x, z) { k.cyl(x, z, .25, .31, 0, .86, '#5d6567', { seg: k.lod ? 8 : 14, cap: false }); if (far) return; k.cyl(x, z, .34, .34, .8, .92, '#b3262f', { seg: 14 }); k.dome(x, z, .33, .92, .26, '#b3262f', { seg: 14, rings: 4 }); k.cyl(x, z, .1, .1, 1.17, 1.19, '#1d2022', { seg: 10 }); },
  barrier({ k, far }, x, z, rot, seed = 0) {
    const p = turned(x, z, rot), at = (a, y) => { const q = p(a, 0); return [q[0], y, q[1]]; }, C = '#aab0b2', b = k.lod ? 0 : k.mobile ? 8 : 14; tube(k, [at(-1.1, .04), at(-1.1, 1.06), at(1.1, 1.06), at(1.1, .04)], .05, C, M); beam(k, at(-1.1, .22), at(1.1, .22), .045, C, M); for (let i = 1; i < b; i++) beam(k, at(-1.1 + 2.2 * i / b, .22), at(-1.1 + 2.2 * i / b, 1.06), .022, C, M); if (far) return; for (const a of [-.85, .85]) block(k, p, a, 0, .07, .6, 0, .05, C, rot, M);
    if (seed % 2) for (const f of facing(x, z, rot, 2, .035)) slab(k, f, .05, 1.95, .3, .98, 0, .012, '#1b2a4a', { finish: SURF.CANVAS });
  },
  detector({ k, s, far }, x, z, rot) { const p = turned(x, z, rot); for (const a of [-.46, .46]) block(k, p, a, 0, .1, .52, 0, 2.1, '#e6e8e6', rot); block(k, p, 0, 0, 1.02, .52, 2.1, 2.34, '#e6e8e6', rot); if (far) return; for (const f of facing(x, z, rot, 1.02, .26)) { slab(k, f, .08, .94, 2.14, 2.3, 0, .012, '#2a3f5a'); for (const t of [.05, .97]) slab(k, f, t - .02, t + .02, .2, 2, 0, .012, '#7d8a94'); } },
  trough({ k, far }, x, z, rot, seed = 0) {
    const p = turned(x, z, rot); block(k, p, 0, 0, 2.2, .66, 0, .58, GREEN, rot); block(k, p, 0, 0, 2.28, .74, .58, .64, '#2a5f48', rot); block(k, p, 0, 0, 2.06, .52, .64, .655, '#46382b', rot); const n = far ? 2 : 5; for (let i = 0; i < n; i++) { const q = p(-.84 + 1.68 * i / (n - 1), 0); shrub(k, q[0], q[1], .3, .4, ['#5f8446', '#72974e'][i % 2], { y: .6, seed: seed + i, leaves: 12, bloom: ['#b3262f', '#f1efe8', '#3d55a0'][i % 3] }); }
  },
  blade({ k, s, far }, x, z, rot) { const p = turned(x, z, rot); k.cyl(x, z, .04, .035, 0, 3, '#8d9496', { seg: 8, metal: true }); if (!far) for (const f of [frame(p(-.5, .02), p(.5, .02)), frame(p(.5, -.02), p(-.5, -.02))]) { slab(k, f, .02, .98, 2.66, 2.94, -.02, 0, '#1e6a46'); s.on(f, 'jersey', .5, .006, 2.8, .95); } },
  rack({ k, far }, x, z, rot) { if (far) return; const p = turned(x, z, rot), at = (a, y) => { const q = p(a, 0); return [q[0], y, q[1]]; }; tube(k, Array.from({ length: k.mobile ? 9 : 15 }, (_, i, r) => { const a = Math.PI * i / ((k.mobile ? 9 : 15) - 1); return at(-Math.cos(a) * .36, .5 + Math.sin(a) * .36); }), .05, '#2b3134', M); for (const a of [-.36, .36]) beam(k, at(a, 0), at(a, .52), .05, '#2b3134', M); },
};
export const SIZE = { basketLamp: [.3, .3], bowl: [.84, .84], news: [1.1, .25], relay: [.4, .34], belly: [.38, .36], kiosk: [.72, .2], cart: [1.15, .62], table: [.5, .5], yearLamp: [.3, .3], redBin: [.34, .34], barrier: [1.1, .15], detector: [.52, .27], trough: [1.15, .38], blade: [.1, .1], rack: [.4, .1] };

export function lightLine(F, a, b, y, n = 14, sag = .55) {
  const { k } = F; if (k.lod > 1) return []; const P = Array.from({ length: n + 1 }, (_, i) => { const e = i / n; return [a[0] + (b[0] - a[0]) * e, y - Math.sin(e * Math.PI) * sag, a[1] + (b[1] - a[1]) * e]; });
  tube(k, k.lod ? P.filter((_, i) => i % 3 === 0 || i === n) : P, .018, '#1d2123'); return P.slice(1, -1).map(p => [p[0], p[1] - .06, p[2], '#ffe0a0']);
}
export function band(k, x0, x1, z0, z1, colour, { y = .02, joints = 0, finish = SURF.PAVING, step = 6 } = {}) { for (let x = x0; x < x1 - .01; x += step) pad(k, box4(x, Math.min(x1, x + step), z0, z1), colour, { y, joints, finish }); }

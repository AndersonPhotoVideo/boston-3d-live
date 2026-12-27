import { SURF, beam, rect, tidy, inside } from './kit.js';
import { front, xyz, pane, face } from './theatres-parts.js';

const stone = '#d5ccb8', copper = '#7d9b89', iron = '#25272a', concrete = '#a7a39a';
const near = (name, x, z, r, height, build, extra = {}) => ({ name, home: 'northeastern', outline: [rect(x, z, r * 2, r * 2)], height, open: true, bare: true, ghost: true, error: [.12, .6, 3], build, ...extra });
const text = (string, ink, bg = null, font = 'Georgia') => (c, w, h) => {
  c.clearRect(0, 0, w, h);
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${h * .74}px ${font}, serif`;
  c.fillText(string, w / 2, h * .54, w * .94);
};

function gate(x, z, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + c * u - s * v, z + s * u + c * v];
  const part = (w, d, y0, y1, colour = stone, finish = SURF.ASHLAR) => k => k.box(x, z, w, d, y0, y1, colour, { rot, finish, bottom: y0 > 2 });
  const blocks = [part(4.4, 3.9, 0, .5), part(3.9, 3.4, .5, 2.2), part(4.1, 3.6, 2.2, 2.5), part(2.7, 2.3, 2.5, 7.3), part(3.4, 3, 7.3, 7.6), part(3.15, 2.75, 7.6, 8.15, copper, SURF.COPPER), part(4, 3.6, 8.15, 8.55)];
  return {
    ...near('Westland Gate', x, z, 2.2, 10, k => {
      for (const b of blocks) b(k);
      k.pyramid([at(-1.8, -1.6), at(1.8, -1.6), at(1.8, 1.6), at(-1.8, 1.6)], 8.55, 9.7, stone);
      if (k.lod === 2) return;
      for (const i of [-1, 1]) for (const j of [-1, 1]) { const p = at(i * 1.45, j * 1.25); k.cyl(...p, .27, .23, 2.5, 7, stone, { seg: 12 }); k.cyl(...p, .24, .36, 7, 7.3, stone, { seg: 10 }); }
      for (const j of [-1, 1]) {
        const p = at(0, j * 2.1);
        k.cyl(...p, .95, 1.05, .25, .95, stone, { seg: 14, cap: false }); k.cyl(...p, .98, .98, .7, .78, '#4f6e70', { seg: 14 });
        k.box(...at(0, j * 1.76), .5, .25, 1.35, 1.85, copper, { rot, finish: SURF.COPPER });
        k.box(...at(0, j * 1.2), 1.3, .12, 3.6, 5.6, '#c5baa3', { rot, finish: SURF.ASHLAR });
      }
    }), open: false
  };
}

const wall = front([-429.8, -49.4], [-416, -56.6]);
const quad = {
  ...near('Krentzman Quadrangle', -430, -36, 26, 5, k => {
    const f = front(wall.b, wall.a), brick = '#94604c';
    const put = (s0, s1, d0, d1, y0, y1, colour, finish = SURF.BRICK) => k.box(...f.at((s0 + s1) / 2, (d0 + d1) / 2), s1 - s0, d1 - d0, y0, y1, colour, { rot: f.rot, finish });
    put(0, f.L, -.5, 0, 0, 1.75, brick); put(-.12, f.L + .12, -.62, .12, 1.75, 1.95, '#d9d2c1', SURF.ASHLAR);
    for (const s of [-.5, f.L]) { put(s, s + .5, -.7, .2, 0, 2.2, brick); put(s - .08, s + .58, -.78, .28, 2.2, 2.36, '#d9d2c1', SURF.ASHLAR); }
    if (k.lod === 2) return;
    face(k, f, f.L * .25, 1.05, .03, 6, .58, text('NORTHEASTERN', '#d8c9a2'), { glow: .08 });
    face(k, f, f.L * .78, 1.05, .03, 5, .58, text('UNIVERSITY', '#d8c9a2'), { glow: .08 });
    k.poly(Array.from({ length: 16 }, (_, i) => { const a = -i / 8 * Math.PI; return xyz(f, f.L * .5 + Math.cos(a) * .58, .05, 1 + Math.sin(a) * .58); }), '#b79a5c', 0, [f.n[0], 0, f.n[1]], true);
    for (let i = 0; i < 54; i++) { const p = f.at(.3 + i * .285, .45 + (i % 4) * .24); k.dome(...p, .17, 0, .3, ['#a8324a', '#e8e2d2', '#c9862f', '#5d7c42'][i % 4], { seg: 7, rings: 3 }); }
    const t = [-440, -40], g = front([t[0] - .75, t[1] + .42], [t[0] + .75, t[1] - .42]), h = front(g.b, g.a);
    k.box(...t, .95, .34, 0, 2.7, '#2a2b2d', { rot: g.rot }); k.box(...t, 1.75, .5, 2.7, 3.6, '#1d1e20', { rot: g.rot });
    face(k, h, h.L / 2 - .02, 3.15, .27, 1.55, .5, text('Northeastern University', '#f1f1ee', '#1d1e20', 'Arial'), { px: 256 });
    face(k, h, h.L / 2, 1.6, .2, .8, 1.5, (c, w, y) => { c.fillStyle = '#e9e7de'; c.fillRect(0, 0, w, y); c.fillStyle = '#a63a40'; c.fillRect(0, 0, w, y * .09); for (let i = 0; i < 26; i++) { c.fillStyle = ['#b9a184', '#8fa58b', '#9fb0bd'][i % 3]; c.fillRect(w * (.08 + (i * 37 % 70) / 100), y * (.14 + (i * 53 % 74) / 100), w * .16, y * .06); } }, { px: 256, glow: .2 });
    for (const [x, z] of [[-418, -44], [-446, -37], [-437, -21], [-411, -28]]) {
      k.cyl(x, z, .1, .06, 0, 4.4, iron, { seg: 7 });
      const b = front([x, z], [x + .86, z - .5]);
      for (const m of [b, front(b.b, b.a)]) pane(k, m, .1, .95, 2.4, 4.1, '#a92f39', { d: .02 });
    }
    for (const [x, z, rot] of [[-433, -31, .5], [-422, -36, .5], [-441, -43, -.6], [-414, -40, -.6]]) {
      for (const [d, y] of [[-.18, .45], [0, .45], [.18, .45]]) k.box(x - Math.sin(rot) * d, z + Math.cos(rot) * d, 1.8, .13, y, y + .06, '#7b5b3c', { rot });
      for (const y of [.62, .8]) k.box(x - Math.sin(rot) * .3, z + Math.cos(rot) * .3, 1.8, .06, y, y + .1, '#7b5b3c', { rot });
      for (const u of [-.75, .75]) k.box(x + Math.cos(rot) * u, z + Math.sin(rot) * u, .07, .5, 0, .45, iron, { rot });
    }
  }), walls: [[wall.a, wall.b]]
};

const site = [[-182.2, -118.2], [-132.6, -72.4], [-120.6, -78.1], [-110, -84.7], [-94.7, -103], [-73.1, -127.3], [-58.3, -143.4], [-40.1, -162.8], [-30.3, -174.1], [-32.7, -186.5], [-70.8, -223.4], [-81.7, -225.9]];
function works(k) {
  const r = tidy(site), clear = (x, z) => inside([x, z], r);
  k.cap(r, .03, '#877d6c', SURF.GRAVEL);
  const f = front([-131, -78], [-176, -119]), at = (s, d) => f.at(s, d), box = (s, d, w, l, y0, y1, colour, o = {}) => k.box(...at(s, d), w, l, y0, y1, colour, { rot: f.rot, ...o });
  box(30, 47, 42, 62, .05, .55, concrete, { finish: SURF.CONCRETE });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) {
    const s = 12 + i * 7.2, d = 20 + j * 7.8, high = j < 3 ? 8.6 : j < 5 ? 4.4 : 1.4; if (!clear(...at(s, d))) continue;
    box(s, d, .7, .7, .55, high, '#b0aca2', { finish: SURF.CONCRETE });
    if (!k.lod) for (const [u, v] of [[-.22, -.22], [.22, -.22], [.22, .22], [-.22, .22]]) { const p = at(s + u, d + v); beam(k, [p[0], high, p[1]], [p[0], high + 1.1, p[1]], .035, '#7a4a34'); }
  }
  box(30, 28, 38, 17, 4.4, 4.75, concrete, { finish: SURF.CONCRETE, bottom: true });
  box(12, 28, 7, 9, .55, 13.5, '#b0aca2', { finish: SURF.CONCRETE });
  for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) {
    const s = 5 + i * 8, d = 92 + j * 7.5; if (!clear(...at(s, d)) || !clear(...at(s + 3, d + 3))) continue;
    k.cyl(...at(s, d), .55, .55, .05, .9 + (i + j) % 3 * .5, '#b0aca2', { seg: 10, finish: SURF.CONCRETE });
  }
  if (k.lod === 2) return;
  const truck = (s, d, cab, bed) => { box(s, d, 6.4, 2.4, .7, 1.1, '#2c2d2f'); box(s - 2.3, d, 1.9, 2.4, 1.1, 3, cab); box(s + 1, d, 4.4, 2.5, 1.1, 2.7, bed); for (const u of [-2.2, .9, 2.3]) for (const v of [-1.1, 1.1]) box(s + u, d + v, 1, .35, .05, 1.05, '#1b1c1d'); };
  truck(22, 86, '#d9d5c8', '#a8562c'); truck(34, 140, '#3a5c7c', '#8d8f8d');
  for (let i = 0; i < r.length; i++) {
    const g = front(r[i], r[(i + 1) % r.length]), n = Math.max(1, Math.round(g.L / 3));
    for (const h of [g, front(g.b, g.a)]) pane(k, h, 0, h.L, .15, 2.3, '#2f4d42', { d: .02 });
    for (let j = 0; j < n; j++) { const p = g.at(j * g.L / n); k.box(...p, .1, .1, 0, 2.45, '#b9bdbc', { rot: g.rot, metal: true }); }
    if (g.L > 30) face(k, g, g.L / 2, 1.3, .06, 9, 1, text('CONSTRUCTION SITE  -  KEEP OUT', '#f3efe2', null, 'Arial'), { glow: .05 });
  }
  const yellow = '#d9a326', red = '#b63a2c', base = at(50, 34);
  const lattice = (a, b, w) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(L / (k.lod ? 5 : 2.4)), P = (t, i, j) => [a[0] + (b[0] - a[0]) * t + f.n[0] * i * w, a[1] + (b[1] - a[1]) * t + j * w * .8, a[2] + (b[2] - a[2]) * t + f.n[1] * i * w];
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) beam(k, P(0, i, j), P(1, i, j), .11, red);
    for (let q = 0; q < n; q++) for (const [i, j, u, v] of [[-1, -1, 1, 1], [1, -1, -1, 1], [-1, 1, -1, -1], [1, 1, 1, -1]]) beam(k, P(q / n, i, j), P((q + 1) / n, u, v), .055, red);
  };
  for (const e of [-2, 2]) k.box(...at(50, 34 + e), 7.6, 1.1, .1, 1.3, '#33322f', { rot: f.rot });
  k.box(...base, 6.2, 3.4, 1.3, 3.6, yellow, { rot: f.rot }); k.box(...at(47.4, 34), 2, 3.8, 1.5, 3.3, '#3b3a37', { rot: f.rot });
  k.box(...at(52, 35.6), 1.8, 1.3, 1.6, 4, '#8fa4aa', { rot: f.rot });
  const foot = at(52.6, 34), tip = at(26, 34), high = 47;
  lattice([foot[0], 2.4, foot[1]], [tip[0], high, tip[1]], .75);
  const back = at(47.5, 34); beam(k, [back[0], 3.6, back[1]], [tip[0], high, tip[1]], .06, iron); beam(k, [tip[0], high, tip[1]], [tip[0], 14, tip[1]], .05, iron); k.box(...tip, .5, .5, 13.2, 14, yellow, { rot: f.rot });
  const d = at(48, 70);
  k.box(...d, 3.6, 2.6, .1, 1, '#33322f', { rot: .4 }); k.box(...d, 2.8, 2.5, 1, 2.8, yellow, { rot: .4 });
  beam(k, [d[0] + 1, 2, d[1]], [d[0] + 4.4, 5, d[1] + 1.4], .45, yellow); beam(k, [d[0] + 4.4, 5, d[1] + 1.4], [d[0] + 6.6, 1.8, d[1] + 2.3], .34, yellow); k.box(d[0] + 6.6, d[1] + 2.3, 1.1, 1.1, .6, 1.7, '#4b4945', { rot: .4 });
  for (const [s, e, c] of [[6, 7, '#e6e4dc'], [6, 10.2, '#3f6b8a'], [15, 7, '#e6e4dc']]) if (clear(...at(s, e))) { box(s, e, 7.6, 2.6, .1, 2.8, c); box(s, e + 1.32, 1.6, .06, 1.1, 2, '#2c3a42'); }
  for (let i = 0; i < 5; i++) box(24 + i * 1.7, 8, 1.2, 6, .1, .5 + (i % 3) * .3, i % 2 ? '#a48258' : '#8b8f90');
  for (const [s, e, w] of [[52, 84, 5], [40, 86, 4]]) if (clear(...at(s, e))) { const p = at(s, e); k.cyl(...p, w, .3, .05, w * .5, '#8c7a5f', { seg: 10, finish: SURF.GRAVEL }); }
}
export const symphonyGrounds = [
  gate(-565.5, -475.5, .35), gate(-574.5, -450.5, .35),
  quad,
  { name: 'Arena construction site', home: 'northeastern', outline: [site], height: 47, bare: true, open: true, ghost: true, walls: [[...site, site[0]]], error: [.15, .8, 4], build: works }
];

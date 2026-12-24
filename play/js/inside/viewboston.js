import { rng } from './kit.js';

const { PI, cos, sin, hypot, atan2, abs, max, min, round } = Math;
const F0 = .24, F50 = 209.2, C50 = 212.95, F51 = 214, C51 = 218.1, F52 = 220, C52 = 227, LOW = 223.6;
const TOW = [-25.4, -27.5, 25.4, 27.5], DECK = [-24.5, -26.6, 24.5, 26.6], SLAB = [-21.8, -24.6, 20.6, 27.2], GLASS = [-20.3, -23.1, 19.1, 25.7], C1 = [-14.5, -20.4, 13.6, 23], C2 = [-10.5, -15.6, 9.6, 18.2], IN50 = [-24.9, -27, 24.9, 27];
const HALL = [-10.4, -14.6, -4.7, -6.6], WELL = [-10.4, -6.2, -4.7, 5.6], TOPEDGE = -2.5, MID = 2.9;
const WHITE = '#dcdfde', CONC = '#7d8183', DARK = '#23262c', PANEL = '#3b4043', GREY = '#a9adae', STEEL = '#9aa3a6', NAVY = '#33498f', BLUE = '#1450c8', DECKING = '#96806a', OAK = '#a5794e', TRAV = '#b7a487', AQUA = '#7fd0c4', NIGHTSKY = '#1c1e24';
const THX = 15.6, THZ = -18.4, THR = 6.2;
export const FROM_MALL = 'shops';
export const reach = 120;
export const view = (x, y, z) => {
  if (y < 200) return true;
  if (y > 213) return true;
  if (hypot(x - THX, z - THZ) < THR + .4) return false;
  if (z < -15) return false;
  return !(x < C2[0] + .2 && z < 8) && !(x > C2[0] && x < WELL[2] && z < WELL[3]);
};
export const lamps = (x, y, z) => y < 200 ? 1 : y > 218 ? .45 : .3;
export const hide = ['Prudential Tower'];

const rect = (k, r) => k.rect(...r);
function face(k, a, b, y0, y1, col, o = {}) {
  const i = abs(b[0] - a[0]) > abs(b[1] - a[1]) ? 0 : 1;
  k.wall(a, b, y0, y1, col, { ...o, holes: (o.holes || []).map(h => ({ deep: .1, ...h, s: abs(h.c - a[i]) })) });
}
function inner(k, [x0, z0, x1, z1], y0, y1, col, o = {}) {
  const s = o.sides || {}, f = (id, a, b) => { if (s[id] !== false) face(k, a, b, y0, y1, col, { ...o, holes: s[id] }); };
  f('n', [x0, z0], [x1, z0]); f('e', [x1, z0], [x1, z1]); f('s', [x1, z1], [x0, z1]); f('w', [x0, z1], [x0, z0]);
}
function outer(k, [x0, z0, x1, z1], y0, y1, col, o = {}) {
  const s = o.sides || {}, f = (id, a, b) => { if (s[id] !== false) face(k, a, b, y0, y1, col, { ...o, holes: s[id] }); };
  f('n', [x1, z0], [x0, z0]); f('e', [x1, z1], [x1, z0]); f('s', [x0, z1], [x1, z1]); f('w', [x0, z0], [x0, z1]);
}
const along = (k, a, b, y, fn) => k.at(a[0], y, a[1], atan2(b[1] - a[1], b[0] - a[0]), () => fn(hypot(b[0] - a[0], b[1] - a[1])));
const B = { bottom: true, seg: 2 };
function curtainWall(k, a, b, y0, y1, o = {}) {
  const { every = 1.97, trans = [], w = .11, d = .2, col = WHITE, fat = 4, gap = [], solid = true, from = 0 } = o;
  along(k, a, b, y0, L => {
    const n = round(L / every), h = y1 - y0, open = s => gap.some(g => s > g[0] + .01 && s < g[1] - .01);
    for (let i = 0; i <= n; i++) {
      const s = L * i / n, big = fat && i % fat === 0; if (open(s)) continue;
      k.box(s, 0, big ? .06 : 0, big ? w * 2.6 : w, h, big ? d * 1.7 : d, col, { seg: 1.2, gloss: .2 });
    }
    for (let i = 0; i < n; i++) {
      const s0 = L * i / n, s1 = L * (i + 1) / n, m = (s0 + s1) / 2; if (open(m)) continue;
      k.pane([s0, from, -.05], [s1, from, -.05], [s1, h, -.05], [s0, h, -.05], { op: o.op ?? .035, tint: '#cfe0e2' });
      for (const [y, t] of trans) k.box(m, y, 0, s1 - s0 - w, t, d * .8, col, { ...B, seg: 1.2, gloss: .2 });
    }
    if (solid) { let s = 0; for (const g of gap) { if (g[0] > s) k.solid([s, .12], [g[0], .12], 0, h); s = g[1]; } if (s < L) k.solid([s, .12], [L, .12], 0, h); }
  });
}
function glassRail(k, path, y, h = 1.05, o = {}) {
  for (let i = 0; i < path.length - 1; i++) {
    const [a, b] = [path[i], path[i + 1]];
    along(k, a, b, y, L => {
      const n = max(1, round(L / 1.5));
      for (let j = 0; j < n; j++) k.pane([L * j / n + .01, .03, 0], [L * (j + 1) / n - .01, .03, 0], [L * (j + 1) / n - .01, h, 0], [L * j / n + .01, h, 0], { op: .1, tint: '#a9cfca' });
      k.box(L / 2, h - .02, 0, L, .03, .04, o.top || STEEL, { ...B, kind: 'metal', gloss: .6 }); k.box(L / 2, 0, 0, L, .08, .06, o.foot || STEEL, { seg: 2, kind: 'metal', gloss: .4 });
      if (o.solid !== false) k.solid([0, 0], [L, 0], -.1, h);
    });
  }
}
function arc(k, cx, cz, rx, rz, a0, a1, n, fn) {
  const P = a => [cx + cos(a) * rx, cz + sin(a) * rz];
  for (let i = 0; i < n; i++) fn(P(a0 + (a1 - a0) * i / n), P(a0 + (a1 - a0) * (i + 1) / n), i / n, (i + 1) / n, i);
}
const oval = (cx, cz, rx, rz, n = 40) => Array.from({ length: n }, (_, i) => [cx + cos(i / n * 2 * PI) * rx, cz + sin(i / n * 2 * PI) * rz]);
function drum(k, ring, y0, y1, col, o = {}) { ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; k.quad([q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], col, { ...o, toward: [2 * p[0] - o.c[0], y0, 2 * p[1] - o.c[1]] }); if (o.solid) k.solid(p, q, y0, y1 + .3); }); }
const poster = (k, a, b, y0, y1, px, draw, o = {}) => k.sign([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], px, draw, o);
const words = (text, fg, bg, font = 700, size = .62) => (g, w, h) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = h * size; g.font = `${font} ${s}px Arial, sans-serif`; const m = g.measureText(text).width; if (m > w * .92) g.font = `${font} ${s * w * .92 / m}px Arial, sans-serif`; g.fillText(text, w / 2, h * .54); };
const spot = (k, x, y, z, power, col = '#fff1de', glow = 7) => { k.cyl(x, y - .025, z, .09, .09, .02, col, { n: 10, glow, cap: false }); k.poly(oval(x, z, .09, .09, 10), y - .025, false, col, { glow }); k.light(x, y - .55, z, { power: power * .8, col, r: .16 }); };

function liftDoor(k, a, b, y, label, o = {}) {
  along(k, a, b, y, L => {
    const m = L / 2;
    k.box(m, 0, .03, 1.7, 2.45, .06, '#5d6468', { kind: 'metal', gloss: .5, seg: 1 });
    for (const s of [-1, 1]) k.quad([m + s * .35 - .34, .03, .07], [m + s * .35 + .34, .03, .07], [m + s * .35 + .34, 2.3, .07], [m + s * .35 - .34, 2.3, .07], '#b9bfc2', { kind: 'metal', gloss: .8, n: [0, 0, 1] });
    k.sign([m - 1.1, 2.55, .03], [m + 1.1, 2.55, .03], [m + 1.1, 2.9, .03], [m - 1.1, 2.9, .03], [440, 70], words(label, o.ink || '#ffffff', o.bg || '#16181b', 700, .56), { glow: .8 });
    k.box(m + 1.12, 1.05, .02, .12, .24, .03, '#d8dcdd', { kind: 'metal', gloss: .7 }); k.box(m + 1.12, 1.15, .035, .04, .04, .02, '#7db7ff', { glow: 3 });
  });
}
function chair(k, x, y, z, rot, col, o = {}) {
  k.at(x, y, z, rot, () => {
    const h = o.h || .45;
    for (const [a, b] of [[-.19, -.19], [.19, -.19], [.19, .19], [-.19, .19]]) k.tube([a, 0, b], [a * .9, h, b * .9], .012, o.leg || '#e9ebea', { n: 4, seg: 3 });
    k.box(0, h, 0, .44, .05, .44, col, { ...B, kind: o.kind || 'plain', gloss: .2 }); k.box(0, h + .1, .2, .44, o.back || .36, .04, col, { ...B, kind: o.kind || 'plain', gloss: .2 });
    if (o.h) k.tube([-.17, .22, -.17], [.17, .22, -.17], .01, o.leg || STEEL, { n: 4 });
  });
}
function cafe(k, x, y, z, turn = 0) {
  k.at(x, y, z, turn, () => { k.cyl(0, 0, 0, .24, .22, .03, WHITE, { n: 16 }); k.cyl(0, .03, 0, .03, .03, .69, WHITE, { n: 8, cap: false }); k.cyl(0, .71, 0, .38, .38, .03, WHITE, { n: 20, gloss: .4 }); k.post(0, 0, .3, 0, .8); for (const a of [0, 2.1, 4.2]) chair(k, sin(a) * .72, 0, -cos(a) * .72, a, '#f2f3f2'); });
}
function sofa(k, x, y, z, w, rot, col, o = {}) {
  k.at(x, y, z, rot, () => {
    const s = { kind: 'fabric', seg: .7, solid: false };
    k.box(0, .08, 0, w, .34, .85, col, s); k.box(0, .42, .33, w, .4, .2, col, s); for (const q of [-1, 1]) k.box(q * (w / 2 - .09), .42, 0, .18, .2, .85, col, s);
    const n = max(1, round(w / .8)); for (let i = 0; i < n; i++) k.box(-w / 2 + .18 + (w - .36) * (i + .5) / n, .42, -.08, (w - .4) / n - .02, .1, .62, col, s);
    if (o.cushion) o.cushion.forEach((c, i) => k.box(-w / 2 + .45 + i * .5, .52, .16, .38, .34, .12, c, { ...s, rot: .2 }));
    k.block(-w / 2, -.42, w / 2, .43, 0, .8);
  });
}
function kiosk(k, x, y, z, rot) {
  k.at(x, y, z, rot, () => {
    k.cyl(0, 0, 0, .33, .31, .08, WHITE, { n: 24, gloss: .4 }); k.cyl(0, .08, 0, .06, .05, .95, WHITE, { n: 12, cap: false, gloss: .4 });
    const t = .5, Q = (a, b, d) => [a, 1.24 + b * cos(t) + d * sin(t), .02 - b * sin(t) + d * cos(t)], w = .42, h = .25, f = (...q) => k.quad(...q, WHITE, { gloss: .4, seg: 1 });
    f(Q(-w, -h, .05), Q(w, -h, .05), Q(w, h, .05), Q(-w, h, .05)); f(Q(w, -h, -.05), Q(-w, -h, -.05), Q(-w, h, -.05), Q(w, h, -.05));
    f(Q(-w, h, .05), Q(w, h, .05), Q(w, h, -.05), Q(-w, h, -.05)); f(Q(-w, -h, -.05), Q(w, -h, -.05), Q(w, -h, .05), Q(-w, -h, .05)); f(Q(w, -h, .05), Q(w, -h, -.05), Q(w, h, -.05), Q(w, h, .05)); f(Q(-w, -h, -.05), Q(-w, -h, .05), Q(-w, h, .05), Q(-w, h, -.05));
    k.sign(Q(-w + .06, -h + .05, .055), Q(w - .06, -h + .05, .055), Q(w - .06, h - .05, .055), Q(-w + .06, h - .05, .055), [256, 144], (g, W, H) => { skyline(g, W, H, .42, 1.7, x + z); g.fillStyle = 'rgba(20,60,150,.85)'; g.fillRect(0, 0, W, 16); for (let i = 0; i < 4; i++) g.fillRect(24 + i * 58, 40 + i % 2 * 14, 40, 10); }, { glow: .95 });
    k.post(0, 0, .34, 0, 1.4);
  });
}
function skyline(g, W, H, horizon, scale, seed, sky = ['#3f8fd6', '#a9d2ee', '#e9eef0']) {
  const r = rng(round(abs(seed) * 97) + 5), y = H * horizon, s = g.createLinearGradient(0, 0, 0, y); s.addColorStop(0, sky[0]); s.addColorStop(.7, sky[1]); s.addColorStop(1, sky[2]); g.fillStyle = s; g.fillRect(0, 0, W, y);
  const l = g.createLinearGradient(0, y, 0, H); l.addColorStop(0, '#7f97a6'); l.addColorStop(.4, '#4f6350'); l.addColorStop(1, '#3b4a35'); g.fillStyle = l; g.fillRect(0, y, W, H - y);
  for (let i = 0; i < 260; i++) { const t = r() ** 1.5, b = y + t * (H - y), w = (2 + t * 14) * scale, h = (2 + r() * 8 * (.4 + t) * 2) * scale; g.fillStyle = r() < .5 ? `hsl(${12 + r() * 14},${24 + r() * 16}%,${30 + r() * 18}%)` : `hsl(205,8%,${48 + r() * 30}%)`; g.fillRect(r() * W, b - h, w, h); }
}
const MODELS = {
  shell(k) {
    const C = '#8d999e', V = (t, q, d) => [cos(t) * q, sin(t) * q * 1.12, d], R = n => .4 - n * .055, Z = n => .16 - n * .075;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) {
      const a = j / 14 * PI, b = (j + 1) / 14 * PI, m = [cos((a + b) / 2), sin((a + b) / 2)];
      k.quad(V(a, R(i), Z(i)), V(b, R(i), Z(i)), V(b, R(i), Z(i + 1)), V(a, R(i), Z(i + 1)), '#a3aeb2', { n: [-m[0], -m[1], 0], seg: 1 }); k.quad(V(a, R(i + 1), Z(i + 1)), V(b, R(i + 1), Z(i + 1)), V(b, R(i), Z(i + 1)), V(a, R(i), Z(i + 1)), C, { n: [0, 0, 1], seg: 1 });
      k.quad(V(a, R(i) + .02, Z(i)), V(b, R(i) + .02, Z(i)), V(b, R(i + 1) + .02, Z(i + 1)), V(a, R(i + 1) + .02, Z(i + 1)), C, { n: [m[0] * .9, m[1] * .9, -.4], seg: 1 }); if (!i) k.quad(V(a, R(0), Z(0)), V(b, R(0), Z(0)), V(b, R(0) + .02, Z(0)), V(a, R(0) + .02, Z(0)), C, { n: [0, 0, 1], seg: 1 });
    }
    k.box(0, 0, .26, .74, .035, .2, '#7c888d', { seg: 1 }); k.poly(k.rect(-.4, -.29, .4, .16), .004, true, '#7c888d'); k.poly(oval(0, -.29, .09, .02, 8), .1, true, C);
  },
  zakim(k) { for (const s of [-1, 1]) { k.tube([s * .28, 0, -.08], [s * .28, .42, 0], .014, '#8d999e', { n: 5 }); k.tube([s * .28, 0, .08], [s * .28, .42, 0], .014, '#8d999e', { n: 5 }); k.tube([s * .28, .42, 0], [s * .28, .58, 0], .016, '#8d999e', { n: 5 }); for (let i = 1; i < 6; i++) for (const q of [-1, 1]) k.tube([s * .28, .35 + i * .035, 0], [s * .28 + q * i * .044, .1, q * .05], .003, '#7c888d', { n: 3 }); } k.box(0, .08, 0, 1, .02, .14, '#7c888d', B); },
  dome(k) { k.box(0, 0, 0, .7, .2, .26, '#8d999e', { seg: 1 }); k.box(0, 0, .1, .26, .26, .16, '#8d999e', { seg: 1 }); for (let i = 0; i < 6; i++) k.cyl(-.11 + i * .044, .06, .2, .01, .01, .16, '#a3aeb2', { n: 6 }); k.cyl(0, .26, 0, .1, .1, .08, '#8d999e', { n: 16 }); k.sphere(0, .34, 0, .1, '#b9a874', { squash: 1.1 }); k.cyl(0, .44, 0, .02, .01, .08, '#8d999e', { n: 6 }); },
  towers(k) { k.box(-.18, 0, 0, .13, .6, .13, '#8d999e', { seg: 1 }); k.box(-.18, .6, 0, .1, .03, .1, '#7c888d', { seg: 1 }); k.cyl(-.18, .63, 0, .006, .003, .14, '#7c888d', { n: 5 }); k.box(.16, 0, .05, .2, .64, .06, '#7f8f98', { seg: 1, rot: .5 }); const r = rng(9); for (let i = 0; i < 16; i++) k.box(-.4 + r() * .8, 0, -.25 + r() * .5, .08, .05 + r() * .14, .08, '#96a2a7', { seg: 1 }); },
  park(k) { k.at(0, 0, 0, 0, () => { for (let i = 0; i < 10; i++) { const a = -.7 + i * .28, x = cos(a) * .32, z = sin(a) * .3; k.box(x, 0, z, .14, .1 + i % 3 * .02, .13, '#8d999e', { rot: a, seg: 1 }); } k.box(-.22, 0, -.24, .3, .17, .02, '#5f8a68', { rot: -.5, seg: 1 }); k.poly(oval(0, 0, .27, .25, 20), .01, true, '#7f9a80'); for (const [x, z] of [[-.35, .1], [.3, -.32], [.35, .3]]) k.cyl(x, 0, z, .008, .008, .32, '#7c888d', { n: 5 }); }); },
};
function touch(k, x, y, z, what, name, rot = 0) {
  k.at(x, y, z, rot, () => {
    k.cyl(0, 0, 0, .3, .26, .84, WHITE, { n: 24, gloss: .3 }); k.cyl(0, .84, 0, .62, .62, .05, '#f6f7f6', { n: 32, gloss: .5 }); k.poly(oval(0, 0, .62, .62, 32), .84, false, WHITE);
    k.at(0, .89, 0, 0, () => MODELS[what](k)); k.sign([-.24, .893, .56], [.24, .893, .56], [.24, .893, .46], [-.24, .893, .46], [240, 50], words(name, '#30363a', '#dfe3e3', 700, .5)); k.post(0, 0, .66, 0, 1.2);
  });
}

function lobby(k) {
  const y = F0, H = 8, X = 22.6, N = -24.5, S = -11;
  k.room('lobby', () => {
    k.ground(k.rect(-X, N, X, S), y, '#c8c1b2', { kind: 'tiles', scale: 1.2, gloss: .35, seg: .8 }); k.ceiling(k.rect(-X, N, X, S), H, '#e6e2d8', { seg: 1 });
    for (const a of [-18, -12, -6, 0, 6, 12, 18]) { k.box(a, H - .06, (N + S) / 2, .24, .05, 12, '#fff0d8', { glow: 3.2, bottom: true, seg: 2 }); for (const z of [-22, -17.5, -13]) k.light(a, H - .5, z, { power: 85, col: '#ffeed6', r: .3 }); }
    face(k, [12, S], [-12, S], 0, H, TRAV, { kind: 'ashlar', scale: .75, gloss: .25 }); face(k, [-12, S], [-X, S], 0, H, '#d8d2c4', { kind: 'plaster' }); face(k, [X, S], [12, S], 0, H, '#d8d2c4', { kind: 'plaster' });
    curtainWall(k, [-X, S], [-X, N], y, H, { every: 2.1, trans: [[2.7, .12], [5.4, .12]], col: '#59605f', fat: 0 }); curtainWall(k, [X, N], [X, S], y, H, { every: 2.1, trans: [[2.7, .12], [5.4, .12]], col: '#59605f', fat: 0 });
    curtainWall(k, [-X, N], [-1.6, N], y, H, { every: 2.1, trans: [[2.7, .12], [5.4, .12]], col: '#59605f', fat: 0 }); curtainWall(k, [1.6, N], [X, N], y, H, { every: 2.1, trans: [[2.7, .12], [5.4, .12]], col: '#59605f', fat: 0 });
    along(k, [-1.6, N], [1.6, N], 2.7, L => { k.box(L / 2, 0, 0, L, .12, .2, '#59605f', B); k.pane([0, .12, 0], [L, .12, 0], [L, H - 2.7, 0], [0, H - 2.7, 0], { op: .04 }); });
    
    for (const s of [-1, 1]) { along(k, [s * 1.6, N], [s * 1.6, N + 1.5], y, L => { k.pane([0, .05, 0], [L, .05, 0], [L, 2.6, 0], [0, 2.6, 0], { op: .08 }); for (const h of [.02, 2.5]) k.box(L / 2, h, 0, L, .08, .05, '#4a4036', B); k.box(L, 0, 0, .06, 2.6, .05, '#4a4036', B); }); k.solid([s * 1.6, N], [s * 1.6, N + 1.5], 0, 2.6); }
    [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].forEach((a, i) => { if (i === 2) liftDoor(k, [a + 1.2, S], [a - 1.2, S], y, 'VIEW BOSTON  52', { bg: BLUE }); else if (i === 4) liftDoor(k, [a + 1.2, S], [a - 1.2, S], y, 'FLOOR 50 GIFT SHOP', { bg: BLUE }); else liftDoor(k, [a + 1.2, S], [a - 1.2, S], y, ['OFFICES 2-10', 'OFFICES 11-26', '', 'OFFICES 27-36', '', 'OFFICES 37-49'][i]); });
    poster(k, [6.2, S - .06], [-6.2, S - .06], 4.7, 6.9, [1240, 220], (g, w, h) => { g.fillStyle = BLUE; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `800 ${h * .56}px Arial, sans-serif`; g.fillText('VIEW BOSTON', w / 2, h * .43); g.font = `500 ${h * .13}px Arial, sans-serif`; g.fillText('THE 360 DEGREE VIEW FROM THE TOP OF THE PRUDENTIAL TOWER', w / 2, h * .84); }, { glow: .85 });
    for (const s of [-1, 1]) poster(k, s < 0 ? [-14.6, S - .05] : [20.6, S - .05], s < 0 ? [-20.6, S - .05] : [14.6, S - .05], 1.2, 4.8, [600, 360], (g, w, h) => { skyline(g, w, h, .45, 2, 7 + s, s < 0 ? ['#2f7ccb', '#8fc4ea', '#e7eef0'] : ['#3a2c66', '#d9698a', '#ffc58a']); }, { glow: .25 });
    for (const e of [-9, -5.4, -1.8, 1.8, 5.4, 9]) { k.box(e, y, -15.6, .3, 1, 1.6, '#c9ced0', { kind: 'metal', gloss: .6, solid: true, seg: .8 }); k.box(e, y + 1, -15.6, .3, .02, 1.6, '#23282b', { gloss: .5 }); k.box(e, y + 1.02, -16.1, .16, .02, .22, '#4fc3ff', { glow: 3 }); poster(k, [e + .13, -16.41], [e - .13, -16.41], y + .5, y + .8, [32, 32], words('>', '#fff', BLUE)); }
    glassRail(k, [[-X + .3, -15.6], [-9, -15.6]], y); glassRail(k, [[9, -15.6], [X - .3, -15.6]], y);
    for (const e of [-3.6, 0, 3.6]) k.sign([e + .8, y + 2.6, -15.68], [e - .8, y + 2.6, -15.68], [e - .8, y + 2.95, -15.68], [e + .8, y + 2.95, -15.68], [320, 70], words('SCAN TICKET', '#ffffff', '#16181b'), { glow: .8 });
    for (const e of [-3.6, 0, 3.6]) k.sign([e - .9, y + 2.6, -15.63], [e + .9, y + 2.6, -15.63], [e + .9, y + 2.95, -15.63], [e - .9, y + 2.95, -15.63], [360, 70], words('WAY OUT', '#ffffff', '#16181b'), { glow: .8 });
    for (const e of [-3.6, 0, 3.6]) k.box(e, y + 2.55, -15.655, 2, .45, .04, '#16181b', { bottom: true, seg: 2 }); for (const e of [-4.6, -2.6, -1, 1, 2.6, 4.6]) k.tube([e, y + 3, -15.65], [e, H, -15.65], .01, STEEL, { n: 4 });
    k.box(-13, y, -20, 5.4, 1.08, .9, '#f0f1f0', { solid: true, gloss: .4 }); k.box(-13, y + 1.08, -20, 5.6, .05, 1.05, '#2a2f33', { ...B, gloss: .5 }); poster(k, [-10.6, -20.47], [-15.4, -20.47], y + .25, y + .85, [480, 60], words('TICKETS', '#ffffff', BLUE), { glow: .7 }); for (const a of [-14.4, -11.6]) { k.box(a, y + 1.13, -20.1, .5, .34, .04, '#1b1e20', { bottom: true }); }
    for (const z of [-22, -18.6]) sofa(k, 13, y, z, 3.4, z < -20 ? PI : 0, '#4d6472'); k.box(13, y, -20.3, 1.5, .38, .8, '#8a7656', { kind: 'wood', solid: true, gloss: .3 });
    for (const [a, z] of [[19.6, -22], [-19.6, -22], [20, -13], [-20, -13]]) { k.box(a, y, z, .9, .7, .9, '#e4e1d8', { solid: true }); bush(k, a, y + .7, z, 1.1, 1.7, a + z); }
  });
  k.room('colonnade', () => {
    k.poly(rect(k, TOW), .02, true, '#a19d94', { kind: 'tiles', scale: 1.2, holes: [k.rect(-X, N, X, 24.5)], seg: 1.5 }); k.poly(rect(k, TOW), 14.3, false, '#b5afa0', { holes: [k.rect(-X, N, X, 24.5)], seg: 1.5 });
    for (let i = 0; i <= 5; i++) { k.box(-24.4 + 48.8 * i / 5, 0, -26.5, 1.25, 14.3, 1.25, '#c9c4b7', { seg: 1.5 }); if (i && i < 4) for (const s of [-1, 1]) k.box(s * 24.4, 0, -26.5 + 53 * i / 5, 1.25, 14.3, 1.25, '#c9c4b7', { seg: 1.5 }); }
    k.box(0, 4.1, -27.7, 17, .32, 6.4, '#3c4140', { bottom: true, seg: 1.5 }); outer(k, [-X, N - .1, X, 24.5], H, 14.3, '#8d8a80', { seg: 2, solid: false });
  });
  k.door('street', 0, y, N + 1.9, PI);
  liftDoor(k, [11.6, S], [9.2, S], y, 'PRUDENTIAL CENTER SHOPS', { bg: '#2f3a3c' }); k.lift(FROM_MALL, 'view', 10.4, y, S - 1.05, 0, 'To the shops', { place: 'mall' });
  k.lift('lobby', 'top', -1.5, y, S - 1.05, 0, 'Lift to floor 52, the View'); k.lift('lobby50', 'exit', 4.5, y, S - 1.05, 0, 'Lift to floor 50, the City');
  k.path([[0, y, -21], [0, y, -12.9], [-3.6, y, -12.9], [-3.6, y, -18], [-8, y, -18], [-8, y, -22], [8, y, -22], [8, y, -18], [0, y, -18], [0, y, -21]], 4);
}
function bush(k, x, y, z, r, h, seed) { const q = rng(round(abs(seed) * 10) + 1); for (let i = 0; i < 70; i++) { const a = q() * 6.28, t = q(), d = r * .5 * Math.sqrt(q()) * (1 - t * .5), px = x + cos(a) * d, pz = z + sin(a) * d, py = y + t * h, s = .16 + q() * .14, b = q() * 6.28, V = (u, v) => [px + cos(b) * u, py + v, pz + sin(b) * u]; for (const n of [1, -1]) k.quad(V(-s * n, 0), V(s * n, .05), V(s * n * .4, s * 1.7), V(-s * n * .4, s * 1.5), q() < .5 ? '#46683a' : '#5c7f48', { seg: 2 }); } k.cyl(x, y - .1, z, .05, .03, h * .7, '#5a4632', { n: 6 }); }

function wells(k) {
  const [x0, z0, x1, z1] = WELL, [hx0, hz0, hx1, hz1] = HALL, xw = -9.05, xe = -6.05, w = 2.66, side = { style: 'glass' };
  k.room('lifthall', () => {
    for (const [y, top, floor, names] of [[F50, C50 - .35, CONC, ['UP TO 51', 'STAFF']], [F51, 217.2, CONC, ['UP TO 52', 'DOWN TO 50']], [F52, 223.2, CONC, ['DOWN TO 51', 'LOBBY EXPRESS']]]) {
      k.ground([[C2[0], hz0], [hx1, hz0], [hx1, hz1], [C2[0], hz1]], y, floor, { kind: 'plaster', gloss: .45 }); k.ceiling(rect(k, HALL), top, WHITE);
      inner(k, HALL, y, top, y === F50 ? '#2a3550' : WHITE, { sides: { w: false }, kind: 'plaster' });
      liftDoor(k, [hx1, -13.9], [hx1, -11.5], y, names[1], { bg: BLUE }); liftDoor(k, [hx1, -10.1], [hx1, -7.7], y, names[0], { bg: BLUE });
      for (const z of [-12.7, -8.6]) spot(k, -7.6, top, z, 70);
      poster(k, [-9.6, hz0 + .02], [-5.6, hz0 + .02], y + .8, y + 2.6, [400, 180], (g, W, H) => { g.fillStyle = BLUE; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = '800 110px Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText(String(y === F50 ? 50 : y === F51 ? 51 : 52), 24, 74); g.font = '700 30px Arial, sans-serif'; g.fillText(y === F50 ? 'THE CITY' : y === F51 ? 'CLOUD TERRACE' : 'THE VIEW', 24, 148); }, { glow: .6 });
    }
  });
  k.room('stairs', () => {
    const door = [{ c: -4.35, w: 1.9, y1: 2.35 }];
    for (const [a, b, c] of [[F50, F51, '#26304a'], [F51, F52, '#dfe2e2'], [F52, 224, '#dfe2e2']]) { face(k, [x0, z1], [x0, z0], a, b, c, { kind: 'plaster', holes: door.map(h => ({ ...h, y0: a, y1: a + h.y1 })) }); face(k, [x0, z0], [x1, z0], a, b, c, { kind: 'plaster' }); face(k, [x1, z0], [x1, z1], a, b, c, { kind: 'plaster' }); face(k, [x1, z1], [x0, z1], a, b, c, { kind: 'plaster' }); }
    k.ceiling(rect(k, WELL), 224, WHITE);
    const st = { n: 18, open: true, kind: 'plaster', side: WHITE, riser: '#c4c8c9', gloss: .2 }, L = MID - TOPEDGE;
    const land = (y, a, b) => { k.ground([[C2[0], a], [x1, a], [x1, b], [C2[0], b]], y, CONC, { kind: 'plaster', gloss: .4 }); if (y > F50) { k.poly(k.rect(x0, a, x1, b), y - .25, false, WHITE); k.quad([x0, y - .25, a < 0 ? b : a], [x1, y - .25, a < 0 ? b : a], [x1, y, a < 0 ? b : a], [x0, y, a < 0 ? b : a], WHITE, { n: [0, 0, a < 0 ? 1 : -1] }); } };
    land(F52, z0, TOPEDGE); land(F51, z0, TOPEDGE); land(F50, z0, z1);
    for (const [hi, lo, n] of [[F52, F51, 18], [F51, F50, 15]]) {
      const m = (hi + lo) / 2; land(m, MID, z1);
      k.stairs([xw, MID], [xw, TOPEDGE], w, m, hi, CONC, { ...st, n }); k.stairs([xe, TOPEDGE], [xe, MID], w, lo, m, CONC, { ...st, n });
      for (const [x, ya, yb] of [[xw + w / 2, m, hi], [xe - w / 2, m, lo]]) k.rail([[x, ya, MID], [x, yb, TOPEDGE]], { style: 'glass', h: 1, op: .12, tint: '#a9cfca', solid: false });
      k.tube([x0 + .08, m + .95, MID], [x0 + .08, hi + .95, TOPEDGE], .022, STEEL, { kind: 'metal', gloss: .7 }); k.tube([x1 - .08, m + .95, MID], [x1 - .08, lo + .95, TOPEDGE], .022, STEEL, { kind: 'metal', gloss: .7 });
      const g = xw + w / 2 + .17; k.solid([g, TOPEDGE], [g, MID], lo + .7, hi + .9);
      k.light((x0 + x1) / 2, hi - .7, 4.4, { power: 60, col: '#fff1de', r: .2 }); k.sphere((x0 + x1) / 2, hi - .6, 4.6, .16, '#fff1de', { glow: 4 });
    }
    glassRail(k, [[xe - w / 2, TOPEDGE], [x1, TOPEDGE]], F52);
    face(k, [x0, TOPEDGE], [xe - w / 2 - .02, TOPEDGE], F50, 211.35, '#26304a', { holes: [] });
    for (const y of [F50 + 4.4, 223.9]) spot(k, -7.5, y, -4.4, 60);
    poster(k, [x0 + .02, 5.2], [x0 + .02, 3.3], F51 + .4 + 3, F51 + 5, [280, 230], words('51', '#c3c9cc', '#dfe2e2', 800, .8)); poster(k, [x0 + .02, 5.2], [x0 + .02, 3.3], 212, 213.6, [280, 230], words('50', '#5d78c4', '#26304a', 800, .8));
  });
}

function view52(k) {
  const y = F52, [gx0, gz0, gx1, gz1] = GLASS, [cx0, cz0, cx1, cz1] = C2, LX0 = -15.5, LX1 = 14.4;
  k.room('v-floor', () => {
    k.ground(rect(k, GLASS), y, CONC, { kind: 'plaster', gloss: .75, holes: [rect(k, C2)], seg: .55 });
    k.ceiling(rect(k, GLASS), C52, '#f1f2f1', { kind: 'tiles', scale: 1.2, holes: [k.rect(LX0, cz0, LX1, cz1)], seg: .9 });
  });
  const tr = [[.0, .42], [3.15, .12], [6.75, .25]];
  k.room('v-north', () => { curtainWall(k, [gx0, gz0], [gx1, gz0], y, C52, { trans: tr, from: 3.2 }); });
  k.room('v-south', () => { curtainWall(k, [gx1, gz1], [gx0, gz1], y, C52, { trans: tr, from: 3.2 }); });
  k.room('v-east', () => { curtainWall(k, [gx1, gz0], [gx1, gz1], y, C52, { trans: tr, from: 3.2 }); });
  k.room('v-west', () => { curtainWall(k, [gx0, gz1], [gx0, gz0], y, C52, { trans: tr, from: 3.2 }); });
  const letters = (g, w, h) => { g.save(); g.translate(w, 0); g.scale(-1, 1); g.fillStyle = '#c4c9ca'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${h * .8}px Georgia, serif`; if ('letterSpacing' in g) g.letterSpacing = `${h * .2}px`; g.fillText('PRUDENTIAL', w / 2 + h * .1, h * .54); g.restore(); };
  k.room('v-letters', () => { for (const [x, a, b] of [[gx1 + .35, -15.3, 17.9], [gx0 - .35, 17.9, -15.3]]) k.sign([x, 223.5, a], [x, 223.5, b], [x, 226.6, b], [x, 226.6, a], [1024, 96], letters, { clear: true, glow: .35 }); });
  k.room('v-core', () => {
    outer(k, C2, y, C52, '#c3c8c9', { kind: 'plaster', gloss: .1, sides: { e: false, w: false } });
    outer(k, C2, y, LOW, '#c3c8c9', { kind: 'plaster', gloss: .1, sides: { n: false, s: false, w: [{ c: -10.6, w: 7.4, y0: y, y1: 222.9 }, { c: -4.35, w: 1.9, y0: y, y1: 222.35 }] } });
    for (const [x0, x1] of [[LX0, cx0], [cx1, LX1]]) {
      k.ceiling(k.rect(x0, cz0, x1, cz1), LOW, '#7e8588', { kind: 'metal', gloss: .35 });
      const x = x0 === LX0 ? x0 : x1, s = x0 === LX0;
      face(k, s ? [x, cz0] : [x, cz1], s ? [x, cz1] : [x, cz0], LOW - .3, C52, '#f1f2f1', { solid: false }); face(k, [x1, cz0], [x0, cz0], LOW - .3, C52, '#f1f2f1', { solid: false }); face(k, [x0, cz1], [x1, cz1], LOW - .3, C52, '#f1f2f1', { solid: false });
      const b = s ? x + .12 : x - .12; k.quad([x, LOW - .3, cz0], [x, LOW - .3, cz1], [b, LOW - .3, cz1], [b, LOW - .3, cz0], '#5d6468', { n: [0, -1, 0] }); k.quad([b, LOW - .3, cz0], [b, LOW - .3, cz1], [b, LOW, cz1], [b, LOW, cz0], '#5d6468', { n: [s ? 1 : -1, 0, 0] });
      for (let z = cz0 + 1.5; z < cz1; z += 1.5) k.box((x0 + x1) / 2, LOW - .025, z, x1 - x0, .02, .02, '#565c5f', { bottom: true, seg: 3 });
      for (const z of [-12.8, -7, -1.2, 4.6, 10.4, 16]) { spot(k, (x0 + x1) / 2, LOW, z, 48); }
      for (const z of [-13, -4.2, 6.6, 16]) { const c = s ? LX0 + .5 : LX1 - .5; k.box(c, y, z, .75, LOW - y, .75, '#8b9194', { kind: 'metal', gloss: .3, solid: true, seg: .7 }); }
    }
    poster(k, [cx1 + .03, 17.4], [cx1 + .03, -14.8], y + .9, y + 2.7, [2048, 116], (g, w, h) => { g.fillStyle = '#eef1f1'; g.fillRect(0, 0, w, h); const r = rng(4); g.fillStyle = '#1450c8'; let x = 0; while (x < w) { const b = 8 + r() * 18, t = 14 + r() * 40 + 40 * Math.exp(-(((x - 1250) / 260) ** 2)); g.fillRect(x, h - t, b - 2, t); x += b; } g.fillRect(560, 18, 28, h); g.fillRect(573, 4, 2, 20); g.fillStyle = '#fff'; });
    poster(k, [cx0 - .03, 3], [cx0 - .03, 17], y + .9, y + 2.7, [1120, 144], (g, w, h) => { g.fillStyle = BLUE; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 62px Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('THE VIEW', 40, 50); g.font = '500 27px Arial, sans-serif'; g.fillText('750 feet up. On a clear day you can see for 100 miles.', 40, 108); }, { glow: .3 });
  });
  const stage = (x0, z0, x1, z1, north) => {
    const t = y + .54, f = north ? z0 : z1;
    k.ground(k.rect(x0, z0, x1, z1), t, '#8d9294', { kind: 'plaster', gloss: .6 });
    if (north) face(k, [x1, z0], [x0, z0], y, t, WHITE, { solid: false }); else face(k, [x0, z1], [x1, z1], y, t, WHITE, { solid: false });
    for (const [x, d] of [[x0, -1], [x1, 1]]) k.stairs([x + d * .9, (z0 + z1) / 2], [x, (z0 + z1) / 2], z1 - z0, y, t, '#b4b8b9', { n: 3, side: WHITE, riser: WHITE });
    glassRail(k, [[x0, f + (north ? .06 : -.06)], [x1, f + (north ? .06 : -.06)]], t, 1.05, { top: '#dfe4e4' });
    const zc = f + (north ? -.29 : .29); k.box((x0 + x1) / 2, y + .08, zc, x1 - x0 - .4, .38, .5, '#f4f5f4', { gloss: .5, seg: .5, solid: true }); k.box((x0 + x1) / 2, y, zc, x1 - x0 - .6, .08, .36, '#5d6468', { seg: 1 });
  };
  const wide = (word, line) => (g, w, h) => { g.fillStyle = '#c3c8c9'; g.fillRect(0, 0, w, h); g.fillStyle = BLUE; g.textBaseline = 'middle'; g.font = `800 ${h * .56}px Arial, sans-serif`; g.fillText(word, h * .12, h * .38); g.font = `500 ${h * .13}px Arial, sans-serif`; g.fillText(line, h * .15, h * .8); };
  poster(k, [cx1 - .6, cz0 - .02], [cx0 + .6, cz0 - .02], y + 2.1, y + 5.3, [1420, 240], wide('NORTH', 'Back Bay   |   Charles River   |   MIT   |   Cambridge'), {}); poster(k, [cx0 + .6, cz1 + .02], [cx1 - .6, cz1 + .02], y + 2.1, y + 5.3, [1420, 240], wide('SOUTH', 'South End   |   Christian Science Plaza   |   Blue Hills'), {});
  k.room('v-stagen', () => { stage(-7, -19.9, 7, -15.6, true); for (const a of [-4.6, 0, 4.6]) kiosk(k, a, y + .54, -19, 0); for (const a of [-5.5, -1.8, 1.8, 5.5]) spot(k, a, C52, -18, 62); });
  k.room('v-stages', () => { stage(-10, 18.2, 10, 22.8, false); for (const a of [-7, -2.4, 2.4, 7]) kiosk(k, a, y + .54, 21.8, PI); for (const a of [-7.5, -2.5, 2.5, 7.5]) spot(k, a, C52, 21, 62); });
  k.room('v-things', () => {
    for (const z of [-9.8, -7.2, .6, 3.4, 9.4, 12.2]) kiosk(k, LX1 - .5, y, z, PI / 2); for (const z of [-15, -1, 1.6, 9.6, 12.4]) kiosk(k, LX0 + .5, y, z, -PI / 2);
    touch(k, -13.6, y, -20, 'shell', 'HATCH SHELL', 0); touch(k, 12.6, y, -20, 'dome', 'STATE HOUSE', 0); touch(k, 16, y, -10.8, 'zakim', 'ZAKIM BRIDGE', PI / 2); touch(k, 16, y, 20.6, 'towers', 'BACK BAY', PI / 2); touch(k, -17.2, y, 14.4, 'park', 'FENWAY PARK', -PI / 2); touch(k, -14.4, y, 22, 'dome', 'MOTHER CHURCH', PI);
    for (const [x, z] of [[-18, -20.8], [16.8, -20.8], [16.8, 23.4], [-18, 23.4], [-18, -8], [-18, 2], [-18, 11], [17, -4], [17, 6], [17, 15]]) spot(k, x, C52, z, 60);
  });
  k.path([[-17.9, y, -21.2], [16.9, y, -21.3], [17.5, y, 0], [17.4, y, 23.8], [0, y, 24.4], [-17.8, y, 23.6], [-18, y, 0], [-17.9, y, -21.2]], 9); k.path([[-12.6, y, -6.6], [-12.6, y, -10.5], [-12.6, y, -17.4], [-17.6, y, -17.6], [-17.6, y, -6.6], [-12.6, y, -6.6]], 3); k.path([[-8.2, y + .54, -17.6], [6, y + .54, -17.6], [-6, y + .54, -17]], 2);
}

function terrace(k) {
  const y = F51, [dx0, dz0, dx1, dz1] = DECK, [cx0, cz0, cx1, cz1] = C1, gx = 24.85, gz = 26.95;
  k.room('t-deck', () => { k.ground(rect(k, DECK), y, DECKING, { kind: 'planks', scale: .12, gloss: .08, holes: [rect(k, C1)], seg: .8, turn: PI / 2 }); });
  k.room('t-edge', () => {
    const K = '#2b2f31', ring = [[dx0, dz0], [dx1, dz0], [dx1, dz1], [dx0, dz1]];
    inner(k, DECK, y, y + .26, K, { seg: 1.5, solid: false }); k.poly(k.rect(-gx, -gz, gx, gz), y + .26, true, K, { holes: [rect(k, DECK)], seg: 1.5 });
    outer(k, [-gx - .05, -gz - .05, gx + .05, gz + .05], y + .02, y + .26, '#c3c8c9', { seg: 1.5, solid: false, kind: 'metal' });
    k.poly(rect(k, TOW), y + .06, true, '#b4b9b8', { kind: 'metal', gloss: .3, holes: [k.rect(-gx, -gz, gx, gz)], seg: 1.2 });
    outer(k, TOW, y - .3, y + .06, '#a7aeaa', { seg: 2, solid: false }); outer(k, [-25.2, -27.3, 25.2, 27.3], y - 4.6, y - .3, '#59645f', { seg: 2, solid: false });
    for (const [a, b] of [[-gz, 1], [gz, -1]]) for (let x = -gx + .5; x < gx; x += .5) k.box(x, y + .061, a - b * .3, .03, .01, .3, '#6f7674', { seg: 2 }); for (const s of [-1, 1]) for (let z = -gz + .5; z < gz; z += .5) k.box(s * (gx + .3), y + .061, z, .3, .01, .03, '#6f7674', { seg: 2 });
    for (const [a, b] of [[[-gx, -gz], [gx, -gz]], [[gx, -gz], [gx, gz]], [[gx, gz], [-gx, gz]], [[-gx, gz], [-gx, -gz]]]) along(k, a, b, y + .26, L => {
      const n = round(L / 1.8), h = 2.14;
      for (let i = 0; i < n; i++) { const p = L * i / n + .012, q = L * (i + 1) / n - .012; k.pane([p, 0, 0], [q, 0, 0], [q, h, 0], [p, h, 0], { op: .045, tint: '#a9cfca' }); for (const e of [p, q]) k.box(e, 0, 0, .006, h, .012, '#a9ccc6', { seg: 3 }); }
      k.box(L / 2, h, 0, L, .012, .018, '#9fc9c2', { ...B, seg: 3 });
    });
    ring.forEach((p, i) => k.solid(p, ring[(i + 1) % 4], y - .5, y + 2.4));
  });
  k.room('t-core', () => {
    const pan = { kind: 'metal', gloss: .25, seg: .8 };
    outer(k, C1, y, 218.4, PANEL, { ...pan, sides: { n: [{ c: 9.05, w: 6.6, y0: y, y1: y + 3.3 }], e: [{ c: -13.6, w: 10, y0: y, y1: y + 3.3 }], w: [{ c: -4.35, w: 3, y0: y, y1: y + 2.7 }] } });
    for (const [x, z0, z1, s] of [[cx0 - .012, cz0, cz1, -1]]) for (let z = z0 + 1.45; z < z1; z += 1.45) if (abs(z + 4.35) > 1.7) k.box(x, y, z, .02, 4.4, .025, '#0d0f10', { seg: 5 });
    for (let x = cx0 + 1.45; x < cx1; x += 1.45) { k.box(x, y, cz1 + .012, .025, 4.4, .02, '#0d0f10', { seg: 5 }); if (x < 5) k.box(x, y, cz0 - .012, .025, 4.4, .02, '#0d0f10', { seg: 5 }); }
    for (const h of [2.2]) { k.box((cx0 + cx1) / 2, y + h, cz1 + .012, cx1 - cx0, .025, .02, '#0d0f10', B); k.box(cx0 - .012, y + 2.72, (cz0 + cz1) / 2, .02, .025, cz1 - cz0, '#0d0f10', B); }
    poster(k, [cx1 + .02, 22.4], [cx1 + .02, -7.4], y + .12, 218.2, [2048, 280], mural, {});
    curtainWall(k, [cx0 + .05, -2.85], [cx0 + .05, -5.85], y, y + 2.7, { every: 1, w: .06, d: .08, col: '#1b1e20', fat: 0, trans: [[2.55, .1]], gap: [[.9, 2.1]] });
    poster(k, [cx0 - .03, -8.6], [cx0 - .03, -6.4], y + 1, y + 2.5, [440, 300], (g, w, h) => { g.fillStyle = BLUE; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 58px Arial, sans-serif'; g.fillText('CLOUD', 26, 90); g.fillText('TERRACE', 26, 150); g.font = '500 28px Arial, sans-serif'; g.fillText('Floor 51', 26, 250); }, { glow: .4 });
  });
  k.room('t-soffit', () => {
    k.poly(rect(k, SLAB), 218.4, false, '#cfccc2', { holes: [rect(k, C1)], seg: 1, kind: 'plaster' }); outer(k, SLAB, 218.4, 220, '#cfccd6', { glow: .3, seg: 1.5, solid: false });
    k.poly(rect(k, SLAB), 220, true, '#a5a196', { holes: [rect(k, GLASS)], seg: 1.5 }); k.poly(rect(k, SLAB), C52, false, '#c9c4b6', { holes: [rect(k, GLASS)], seg: 1.5 }); outer(k, SLAB, C52, 228.6, '#cfccd6', { glow: .3, seg: 1.5, solid: false });
    for (const [x, z] of [[-18, -22], [-10, -22.4], [-2, -22.4], [6, -22.4], [17, -22], [17, -14], [17, -6], [17, 2], [17, 10], [17, 18], [16, 25], [8, 25], [0, 25], [-8, 25], [-17, 25], [-18, 18], [-18, 10], [-18, 2], [-18, -6], [-18, -14]]) spot(k, x, 218.4, z, 60, '#ffe2bd', 6);
    const led = (a, b) => { k.quad([a[0], F51 + .2, a[1]], [b[0], F51 + .2, b[1]], [b[0], F51 + .235, b[1]], [a[0], F51 + .235, a[1]], '#ffd9a6', { glow: 5, seg: 2, toward: [0, F51, 0] }); }, [dx0, dz0, dx1, dz1] = DECK.map(v => v - Math.sign(v) * .008);
    led([dx0, dz0], [dx1, dz0]); led([dx1, dz0], [dx1, dz1]); led([dx1, dz1], [dx0, dz1]); led([dx0, dz1], [dx0, dz0]);
    for (let i = -20; i <= 20; i += 8) { for (const z of [-25.9, 25.9]) k.light(i, F51 + .6, z, { power: 11, col: '#ffd9a6', r: .3 }); for (const x of [-23.9, 23.9]) k.light(x, F51 + .6, i, { power: 11, col: '#ffd9a6', r: .3 }); }
  });
  k.room('t-things', () => {
    for (const z of [1.5, 6.5, 11.5, 16.5]) { sofa(k, 15.2, y, z, 2.6, PI / 2, '#8d9599', { cushion: ['#d9b23c', '#3f7f8c'] }); k.cyl(16.5, y, z, .32, .32, .38, WHITE, { n: 20, solid: true, gloss: .3 }); }
    for (const [x, z] of [[17.4, -18], [17.8, -14.6], [17.4, -11.2], [20.6, -16.4], [20.7, -12.8], [12, -23], [8, -23]]) cafe(k, x, y, z, x + z);
    for (const [x, z] of [[-19, 24], [19.4, 24]]) sofa(k, x, y, z, 2.8, PI, '#8d9599');
    for (const [x, z] of [[-15.1, 20], [-15.1, 12], [-15.1, 4], [-15.1, -12]]) { k.box(x, y, z, .7, .75, 2.4, '#3a3f41', { solid: true, seg: .8 }); for (const d of [-.7, 0, .7]) bush(k, x, y + .75, z + d, .7, .75, z + d * 3); }
  });
  k.path([[-22.6, y, -24.6], [22.6, y, -24.6], [22.9, y, 0], [22.9, y, 25.6], [-22.9, y, 25.6], [-22.9, y, 0], [-22.6, y, -24.6]], 9);
}
function mural(g, w, h) {
  g.fillStyle = '#e9e6e0'; g.fillRect(0, 0, w, h); const C = ['#d9b23c', '#3f7f8c', '#7d5aa6', '#4a62b5', '#b04a8e', '#cf3b3b', '#e0763a', '#2f9a86', '#f0c7c0'], r = rng(12), n = 15;
  for (let i = 0; i < n; i++) { const x = w * i / n, d = w / n, l = (i % 2 ? 1 : -1) * d * .7; g.fillStyle = C[i % 9]; g.beginPath(); g.moveTo(x, h); g.lineTo(x + d, h); g.lineTo(x + d + l, 0); g.lineTo(x + l, 0); g.fill(); g.fillStyle = C[(i * 4 + 3) % 9]; g.beginPath(); g.moveTo(x, h); g.lineTo(x + d * .5, h * .5); g.lineTo(x + d, h); g.fill(); g.beginPath(); g.arc(x + d / 2 + l, 0, d * .42, 0, PI); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(x + j * 14, h); g.lineTo(x + l + j * 14, 0); g.stroke(); } }
  g.fillStyle = '#fff'; g.font = `800 ${h * .42}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#23336f'; g.strokeText('BOSTON', w / 2, h * .52); g.fillText('BOSTON', w / 2, h * .52);
}
function floor51(k) {
  const y = F51, V = [C1[0], -15.1, C2[0], 1.2], wall = '#e3e6e6';
  k.room('vestibule', () => {
    k.ground([[C1[0], V[1]], [C2[0], V[1]], [C2[0], V[3]], [C1[0], V[3]]], y, CONC, { kind: 'plaster', gloss: .6 }); k.ceiling(rect(k, V), C51, WHITE);
    inner(k, V, y, C51, wall, { kind: 'plaster', sides: { e: [{ c: -10.6, w: 7.4, y0: y, y1: y + 2.9 }, { c: -4.35, w: 1.9, y0: y, y1: y + 2.35 }], w: [{ c: -4.35, w: 3, y0: y, y1: y + 2.7 }] } });
    for (const z of [-13, -9, -4.4, -.6]) spot(k, -12.5, C51, z, 60);
    poster(k, [-13.8, V[1] + .02], [-11.2, V[1] + .02], y + .8, y + 2.8, [520, 400], (g, w, h) => { g.fillStyle = '#101820'; g.fillRect(0, 0, w, h); g.fillStyle = '#9fe0d6'; g.font = '300 88px Georgia, serif'; g.textAlign = 'center'; g.fillText('Stratus', w / 2, 180); g.font = '500 26px Arial, sans-serif'; g.fillText('BAR ON THE EAST TERRACE', w / 2, 260); }, { glow: .7 });
  });
  const R = [4.5, C1[1], C1[2], -7];
  k.room('stratus', () => {
    k.ground(k.rect(R[0], R[1], R[2], R[3]), y, OAK, { kind: 'planks', scale: .16, gloss: .3 }); k.ceiling(rect(k, R), C51, WHITE, { gloss: .15 });
    inner(k, R, y, C51, WHITE, { gloss: .1, sides: { n: [{ c: 9.05, w: 6.6, y0: y, y1: y + 3.3 }], e: [{ c: -13.6, w: 10, y0: y, y1: y + 3.3 }] } });
    curtainWall(k, [5.75, R[1] - .05], [12.35, R[1] - .05], y, y + 3.3, { every: 1.1, w: .07, d: .1, col: '#25292d', fat: 0, trans: [[2.4, .09], [3.2, .1], [0, .08]], gap: [[4.35, 5.55]], op: .04 });
    k.box(R[2] - .15, y + 3.1, -13.6, .3, .32, 10.2, '#3a4045', { ...B, kind: 'metal', gloss: .4 }); for (const z of [-18.5, -17.9, -9.3, -8.7]) { k.at(R[2] - .1, y, z, PI / 2, () => { k.pane([-.5, .05, 0], [.5, .05, 0], [.5, 3.1, 0], [-.5, 3.1, 0], { op: .08 }); for (const s of [-.5, .5]) k.box(s, 0, 0, .05, 3.1, .05, '#25292d', { seg: 2 }); }); }
    for (const z of [-18.6, -8.6]) k.box(R[2] - .35, y, z, .6, C51 - y, .5, WHITE, { solid: true });
    const q = rng(33), BC = ['#7a3b16', '#c9a24a', '#2f6b3f', '#dfe6e6', '#8f1f24', '#2c4f8a', '#d98a3a'];
    k.box(4.72, y, -13.6, .44, .95, 9.6, '#24282b', { gloss: .3, solid: true }); k.box(4.75, y + .95, -13.6, .5, .04, 9.6, '#c9ced0', { kind: 'metal', gloss: .6 });
    for (let j = 0; j < 5; j++) { const h = y + 1.45 + j * .5; k.box(4.68, h, -13.6, .36, .04, 9.6, WHITE, { ...B, gloss: .3 }); k.box(4.52, h + .04, -13.6, .02, .02, 9.5, '#fff1de', { glow: 2 }); }
    for (let j = -1; j < 5; j++) for (let i = 0; i < (j < 3 ? 34 : 20); i++) { const h = j < 0 ? y + .99 : y + 1.49 + j * .5, z = -18.2 + (j < 3 ? i * .275 : i * .47) + q() * .08, t = .22 + q() * .1; if (q() < .12) continue; if (j < 3) k.lathe(4.7 + q() * .1, h, z, [[.036, 0], [.036, t * .62], [.013, t * .8], [.013, t]], BC[q() * 7 | 0], { n: 6, gloss: .6, seg: 9 }); else k.lathe(4.7, h, z, [[.03, 0], [.006, .01], [.006, .1], [.04, .14], [.036, .2]], '#dfe8e8', { n: 6, gloss: .6, seg: 9 }); }
    for (const [z, t] of [[-10.6, 'VIEW BOSTON']]) k.sign([4.95, y + 2.05, z + .7], [4.95, y + 2.05, z - .7], [4.95, y + 2.85, z - .7], [4.95, y + 2.85, z + .7], [280, 160], words(t, '#fff', BLUE, 800, .3), { glow: .9 });
    k.box(6.75, y, -13.8, .62, 1.02, 8.6, '#e9ecec', { gloss: .3, seg: .6 }); k.box(6.85, y + 1.02, -13.8, .95, .08, 8.8, AQUA, { ...B, glow: .75, gloss: .9, seg: .6 }); k.box(7.08, y + .1, -13.8, .02, .86, 8.5, '#bfeee6', { glow: .8 }); k.block(6.35, -18.2, 7.35, -9.4, y, y + 1.1); k.box(6.4, y + .6, -13.8, .1, .1, 8.4, STEEL, { kind: 'metal', gloss: .6 });
    for (let i = 0; i < 9; i++) chair(k, 7.95, y, -17.6 + i * .95, PI / 2, '#dfe3e3', { h: .74, back: .26, leg: STEEL }); k.block(7.72, -17.9, 8.2, -9.7, y, y + .8);
    for (const [x, z] of [[11.6, -17.2], [11.6, -9.6]]) cafe(k, x, y, z, 1);
    const M = ['#d9dddd', '#b9bfc0', '#e9d9a8', '#8e9596'];
    for (let i = 0; i < 64; i++) {
      const x = 6.2 + q() * 3.2, z = -18 + q() * 8.8, t = C51 - .35 - q() ** .8 * 1.15 - .5 * sin((z + 18) / 8.8 * PI), r = .14 + q() * .1, c = M[q() * 4 | 0];
      k.tube([x, t + r, z], [x, C51, z], .004, '#8e9596', { n: 3, seg: 9 });
      k.at(x, t, z, q() * PI, () => { for (let j = 0; j < 8; j++) { const a = j / 8 * PI, b = (j + 1) / 8 * PI, V = (e, d, m) => [cos(e) * m, sin(e) * m, d], o = { kind: 'metal', gloss: .95, seg: 2 }; k.quad(V(b, .06, r), V(a, .06, r), V(a, -.06, r), V(b, -.06, r), c, { ...o, toward: [cos(a) * 9, sin(a) * 9, 0] }); k.quad(V(a, .06, r - .012), V(b, .06, r - .012), V(b, -.06, r - .012), V(a, -.06, r - .012), c, { ...o, toward: [0, -.05, 0] }); for (const s of [-1, 1]) k.quad(V(a, s * .06, r), V(b, s * .06, r), V(b, s * .06, r * .5), V(a, s * .06, r * .5), c, { ...o, n: [0, 0, s] }); } });
      if (i % 4 === 0) k.sphere(x, t + .03, z, .035, '#fff1de', { glow: 7, rings: 4, n: 8 });
    }
    for (const [x, z] of [[7.6, -17], [7.6, -13.6], [7.6, -10.2], [11.4, -17], [11.4, -13.6], [11.4, -9.4]]) k.light(x, C51 - .5, z, { power: 38, col: '#fff1de', r: .15 });
    poster(k, [11.4, R[3] - .02], [7.6, R[3] - .02], y + 1.1, y + 2.6, [500, 200], (g, w, h) => { g.fillStyle = '#e9efee'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b5a58'; g.font = '300 110px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Stratus', w / 2, h / 2); }, {});
  });
  k.path([[-12.5, y, -4.4], [-12.5, y, -10.6], [-12.5, y, -4.35], [-20, y, -4.35], [-20, y, -22.8], [-20, y, -4.35]], 3); k.path([[10, y, -9.2], [10, y, -18.6], [15.2, y, -16.4], [15.4, y, -9.4], [10, y, -9.2]], 4);
}

const PEOPLE = '#f3a21c';
function screenArt(a, b, W, seed) {
  return (g, w, h) => {
    g.save(); g.scale(w / ((b - a) * W), 1); g.translate(-a * W, 0); const bands = [['#f28a1b', '#ffc23d'], ['#143a9c', '#2f63d6'], ['#f0a51e', '#ffd75e'], ['#10307f', '#2a56c4']];
    for (let i = 0; i < 4; i++) { const x = W * i / 4, s = g.createLinearGradient(x, 0, x + W / 4, h); s.addColorStop(0, bands[i][0]); s.addColorStop(1, bands[i][1]); g.fillStyle = s; g.fillRect(x - 1, 0, W / 4 + 2, h); }
    const r = rng(seed); g.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const x = r() * W, s = h * (.22 + r() * .2), y = h * .96, t = r() * 6.28, blue = (x / W * 4 | 0) % 2; g.strokeStyle = g.fillStyle = blue ? 'rgba(255,205,60,.55)' : 'rgba(186,52,18,.42)'; g.lineWidth = s * .2; g.beginPath(); g.arc(x, y - s * 1.82, s * .16, 0, 7); g.fill(); g.beginPath(); g.moveTo(x, y - s * 1.5); g.lineTo(x - s * .08, y - s * .85); g.lineTo(x + sin(t) * s * .42, y - s * .45); g.lineTo(x + sin(t) * s * .3 - s * .25, y); g.moveTo(x - s * .08, y - s * .85); g.lineTo(x - sin(t) * s * .4, y - s * .42); g.lineTo(x - sin(t) * s * .62, y - s * .1); g.moveTo(x, y - s * 1.42); g.lineTo(x + s * .3, y - s * 1.15); g.lineTo(x + s * .48, y - s * 1.35); g.stroke(); }
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${h * .24}px Arial, sans-serif`; g.fillText('MARATHON MONDAY', W * .375, h * .28); g.fillText('26.2 MILES', W * .875, h * .28); g.fillText('BOSTON', W * .125, h * .28); g.fillText('SINCE 1897', W * .625, h * .28); g.restore();
  };
}
function panorama(a, b) {
  return (g, w, h) => {
    const W = w / (b - a), s = g.createLinearGradient(0, 0, 0, h * .52); s.addColorStop(0, '#8fa4d2'); s.addColorStop(.55, '#d9c3dc'); s.addColorStop(1, '#ffe3c4'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.save(); g.translate(-a * W, 0); const r = rng(77);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,240,235,${.12 + r() * .2})`; g.beginPath(); g.ellipse(r() * W, h * (.08 + r() * .36), W * (.02 + r() * .05), h * .02, 0, 0, 7); g.fill(); }
    const l = g.createLinearGradient(0, h * .5, 0, h); l.addColorStop(0, '#a99fb4'); l.addColorStop(.25, '#77706f'); l.addColorStop(1, '#3f3f38'); g.fillStyle = l; g.fillRect(0, h * .5, W, h * .5);
    g.fillStyle = '#c9b7c9'; g.beginPath(); g.moveTo(0, h * .62); g.bezierCurveTo(W * .1, h * .58, W * .2, h * .56, W * .34, h * .53); g.lineTo(W * .34, h * .55); g.bezierCurveTo(W * .2, h * .62, W * .12, h * .72, 0, h * .84); g.fill(); g.fillRect(W * .7, h * .505, W * .3, h * .03);
    const B2 = []; for (let i = 0; i < 15000; i++) { const t = r() ** 1.55, x = r() * W, p = r(), q = r(), u = r(); if (x > a * W - 30 && x < b * W + 4) B2.push([t, x, p, q, u]); } B2.sort((p, q) => p[0] - q[0]);
    for (const [t, x, p, q, u] of B2) {
      if (x < W * .2 && t < .58 - x / W && t > .04) continue; const yb = h * (.512 + t * .52), bw = 2 + t * 15, bh = (2 + t * 11) * (.6 + p), hue = u < .52;
      if (q < .16 && t > .1) { g.fillStyle = `hsl(${88 + p * 25},22%,${26 + u * 14}%)`; g.beginPath(); g.ellipse(x, yb, bw * .8, bw * .45, 0, 0, 7); g.fill(); continue; }
      const L = hue ? 34 + p * 14 : 46 + p * 20, c = hue ? `${12 + q * 14},${12 + q * 10}%` : `${235 + q * 40},8%`; g.fillStyle = `hsl(${c},${L * .72}%)`; g.fillRect(x, yb - bh, bw, bh); g.fillStyle = `hsl(${c},${L * 1.18}%)`; g.fillRect(x, yb - bh - bw * .28, bw, bw * .3);
    }
    const cx = W * .5, tw = W * .062, ty = h * .3; g.fillStyle = '#8d8a88'; g.fillRect(cx - tw, ty + h * .1, tw * 2, h); g.fillStyle = '#6d6b6c'; for (let i = 0; i < 40; i++) g.fillRect(cx - tw + i * tw / 20, ty + h * .1, tw / 45, h); g.fillStyle = '#5b6470'; g.fillRect(cx - tw * .85, ty + h * .055, tw * 1.7, h * .05); g.fillStyle = '#e9e3e6'; g.fillRect(cx - tw * .92, ty, tw * 1.84, h * .06); g.fillStyle = '#37405a'; g.font = `700 ${h * .036}px Georgia, serif`; g.textAlign = 'center'; g.fillText('PRUDENTIAL', cx, ty + h * .044); g.fillStyle = '#55525a'; g.fillRect(cx - tw * .5, ty - h * .03, tw, h * .03); g.fillRect(cx - 1.5, ty - h * .16, 3, h * .14); g.restore();
  };
}
function model(k, cx, cz, y) {
  const r = rng(51), LAND = [[-1.2, 4.6], [-2.4, 3], [-2.7, 1], [-2.2, -.7], [-1.5, -1.8], [-1.7, -3], [-.8, -4], [.3, -4.1], [1.1, -3.3], [1.5, -2.2], [1.9, -1], [1.6, .2], [2.3, 1.2], [2.6, 2.6], [1.6, 3.6], [.6, 4.6]];
  const inside = (x, z) => { let c = false; for (let i = 0, j = LAND.length - 1; i < LAND.length; j = i++) if ((LAND[i][1] > z) !== (LAND[j][1] > z) && x < (LAND[j][0] - LAND[i][0]) * (z - LAND[i][1]) / (LAND[j][1] - LAND[i][1]) + LAND[i][0]) c = !c; return c; };
  k.at(cx, y, cz, 0, () => {
    k.poly(LAND, .05, true, '#3a4bd0', { glow: .35, seg: .5 }); for (let i = 0; i < LAND.length; i++) { const a = LAND[i], b = LAND[(i + 1) % LAND.length]; k.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], .05, b[1]], [a[0], .05, a[1]], '#2e3a8f', { toward: [a[0] * 3, 0, a[1] * 3] }); }
    for (let x = -2.7; x < 2.7; x += .17) for (let z = -4.2; z < 4.7; z += .19) {
      if (!inside(x, z) || !inside(x + .1, z + .1) || r() < .13 || hypot(x + .3, z + .1) < .55 && z > -.45) continue;
      const core = Math.exp(-(((x - .9) / .55) ** 2) - ((z + .9) / .9) ** 2), bb = Math.exp(-(((x + .55) / .3) ** 2) - ((z - 1.7) / .7) ** 2), h = .06 + r() * .06 + (core * .62 + bb * .4) * (r() ** 1.4), w = h > .3 ? .09 : .12;
      k.box(x + r() * .04, .05, z + r() * .04, w, h, w + r() * .04, r() < .7 ? '#7f97ea' : '#a9b9f4', { glow: .16 + h * .5, seg: 2, rot: .12 });
    }
    k.poly(oval(-.3, .1, .5, .42, 18), .056, true, '#5fae7f', { glow: .5 });
    k.box(-.55, .05, 1.9, .16, .82, .16, '#d6ddff', { glow: .5, seg: 2 }); k.cyl(-.55, .87, 1.9, .008, .004, .16, '#d6ddff', { n: 5, glow: .6 }); k.box(-.2, .05, 1.45, .2, .86, .07, '#b5c6ff', { glow: .5, seg: 2, rot: .5 });
    for (let i = 0; i < 6; i++) k.box(1.9 + i * .04, .02, -1.2 + i * .42, .75, .05, .11, '#5d78e4', { glow: .3, seg: 2, rot: -.15 });
  });
}
const STORIES = [['HARBOR', '#0c6f8f', '#39c2c9'], ['SWAN BOATS', '#1c8f76', '#8fe0b0'], ['SUBWAY', '#184f9f', '#5fa9f0'], ['TEA PARTY', '#5a2f9f', '#b07ae8'], ['OLD NORTH', '#164a86', '#54c2e6'], ['FENWAY', '#13805a', '#7fe07a'], ['ICE', '#1a55b8', '#a9e0fa'], ['BRAINS', '#a02f7f', '#f59ac0'], ['CHOWDER', '#c4512d', '#ffc07a'], ['MARATHON', '#1d3fa8', '#ffd048'], ['TELEPHONE', '#6a2fa8', '#f08ad0'], ['MOLASSES', '#6d2f1b', '#e59a52'], ['LIBRARY', '#0f6a6a', '#8fe0d8'], ['WICKED', '#c02f55', '#ffb0a0']];
const shape = (g, d, line) => { const p = new Path2D(d); line ? g.stroke(p) : g.fill(p); }, cut = (g, d, c = 'rgba(20,30,70,.55)') => { g.fillStyle = c; g.fill(new Path2D(d)); g.fillStyle = '#fff'; };
const ICONS = [
  g => { shape(g, 'M-4-62L-4 22L-58 22Z M6-48L6 22L46 22Z M-62 32L58 32L40 56L-44 56Z'); },
  g => { shape(g, 'M-56 14C-40 54 34 58 58 6C38 14 20-6 4 6C-6 16-22 18-28 2C-32-14-8-22-10-44C-12-62-38-62-42-44L-60-36L-40-34C-38-20-60-6-56 14Z'); },
  g => { g.beginPath(); g.arc(0, 0, 56, 0, 7); g.fill(); cut(g, 'M-32-32H32V-14H9V38H-9V-14H-32Z', '#1b1e21'); },
  g => { shape(g, 'M-50-20H34V10C34 40 14 50-8 50C-30 50-50 40-50 10Z M-60 56H46V62H-60Z'); shape(g, 'M36-8C62-12 62 24 34 22 M-24-34C-34-46-14-50-24-62 M4-34C-6-46 14-50 4-62', true); },
  g => { shape(g, 'M-3-76H3V-58L16-22H22V4H28V62H-28V4H-22V-22H-16L-3-58Z'); cut(g, 'M-8 62V38C-8 26 8 26 8 38V62Z M-9-14H9V-2H-9Z M-6 8H6V20H-6Z'); },
  g => { shape(g, 'M0 58L-60-4C-40-52 40-52 60-4Z'); cut(g, 'M0 44L-24 20L0-4L24 20Z'); for (const [x, y] of [[0, 44], [-24, 20], [0, -4], [24, 20]]) g.fillRect(x - 5, y - 5, 10, 10); },
  g => { for (const [x, y, t] of [[-24, 22, .2], [26, 24, -.25], [0, -24, .1]]) { g.save(); g.translate(x, y); g.rotate(t); g.globalAlpha = .9; g.fillRect(-24, -24, 48, 48); g.fillStyle = 'rgba(90,170,230,.6)'; g.fillRect(-14, -14, 30, 30); g.fillStyle = '#fff'; g.restore(); } },
  g => { shape(g, 'M0-60C34-60 48-34 42-12C38 4 22 12 20 28H-20C-22 12-38 4-42-12C-48-34-34-60 0-60Z M-18 34H18V42H-18Z M-14 48H14L6 58H-6Z'); g.strokeStyle = 'rgba(160,47,127,.8)'; g.lineWidth = 5; shape(g, 'M-8 26V-6L-18-20 M8 26V-6L18-20 M-8-6H8', true); },
  g => { shape(g, 'M-58-4H58C58 34 34 54 0 54C-34 54-58 34-58-4Z'); shape(g, 'M-22-18C-34-32-10-40-22-56 M4-18C-8-32 16-40 4-56 M30-18C18-32 42-40 30-56', true); },
  g => { g.beginPath(); g.arc(14, -54, 13, 0, 7); g.fill(); g.lineWidth = 15; shape(g, 'M8-32L-6 6 M-6 6L22 24L12 56 M-6 6L-18 32L-48 34 M6-28L-26-20L-34 2 M8-28L28-10L46-18', true); },
  g => { g.lineWidth = 16; shape(g, 'M-44-28C-20-52 20-52 44-28', true); shape(g, 'M-58-32H-30V-12H-58Z M30-32H58V-12H30Z M-26-18H26L44 48H-44Z'); cut(g, 'M0-2A18 18 0 1 0 .1-2Z'); },
  g => { shape(g, 'M-34-52H34C48-20 48 20 34 52H-34C-48 20-48-20-34-52Z'); cut(g, 'M-41-26H41V-17H-41Z M-41 18H41V27H-41Z'); },
  g => { shape(g, 'M-4-34C-22-48-44-48-62-40V38C-44 30-22 30-4 44Z M4-34C22-48 44-48 62-40V38C44 30 22 30 4 44Z'); cut(g, 'M-52-24H-16V-18H-52Z M-52-8H-16V-2H-52Z M16-24H52V-18H16Z M16-8H52V-2H16Z'); },
  g => { shape(g, 'M-58-48H58V22H4L-22 52V22H-58Z'); g.fillStyle = '#c02f55'; g.font = '900 23px Arial, sans-serif'; g.fillText('AWESOME', 0, -12); },
];
function story(i) { const [t, a, b] = STORIES[i % 14]; return (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, i % 3 ? a : b); s.addColorStop(1, i % 3 ? b : a); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 44; g.font = `800 ${f}px Arial, sans-serif`; const m = g.measureText(t).width; if (m > w * .84) f *= w * .84 / m; g.font = `800 ${f}px Arial, sans-serif`; g.fillText(t, w / 2, h * .12); const r = rng(i + 3); g.save(); g.translate(w / 2, h * .42); g.scale(w / 192, w / 192); g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; ICONS[i % 14](g); g.restore(); g.globalAlpha = .8; for (let j = 0; j < 5; j++) g.fillRect(w * .16, h * (.68 + j * .028), w * (.5 + r() * .18), 5); g.globalAlpha = 1; g.fillRect(w * .3, h * .88, w * .4, 18); }; }

function floor50(k) {
  const y = F50, top = C50, [x0, z0, x1, z1] = IN50, [cx0, cz0, cx1, cz1] = C2, MX = -18.6, MZ = 1.6, RX = 3.5, RZ = 5.6, wz = -11.8, pz = 14.4;
  const dark = { kind: 'plaster', seg: .7 }, lamp = (x, z, p, c) => { k.cyl(x, top - .5, z, .07, .09, .2, '#16181b', { n: 10 }); k.poly(oval(x, z, .07, .07, 10), top - .5, false, c, { glow: 8 }); k.tube([x, top - .3, z], [x, top, z], .012, '#16181b', { n: 4 }); k.light(x, top - .65, z, { power: p, col: c, r: .08 }); };
  const ducts = list => { for (const [a, b, r] of list) k.tube([a[0], top - r - .05, a[1]], [b[0], top - r - .05, b[1]], r, '#3a3f47', { n: 10, kind: 'metal', gloss: .2 }); };
  const projector = (x, z, t) => k.at(x, top - .55, z, t, () => { k.box(0, 0, 0, .55, .2, .42, '#4a5058', { bottom: true }); k.cyl(0, .2, 0, .02, .02, .35, '#16181b', { n: 5 }); k.box(0, .05, -.22, .1, .1, .03, '#9fd0ff', { glow: 3 }); });
  k.room('c-shell', () => {
    outer(k, C2, y, top, '#232838', { ...dark, sides: { s: false, e: false, w: [{ c: -10.6, w: 7.4, y0: y, y1: y + 2.6 }, { c: -4.35, w: 1.9, y0: y, y1: y + 2.35 }] } });
    face(k, [x0, pz], [x0, z0], y, top, DARK, dark); face(k, [x0, z0], [x1, z0], y, top, DARK, dark); face(k, [x1, z0], [x1, wz], y, top, DARK, dark);
  });
  k.room('c-model', () => {
    const f = k.rect(x0, cz0, cx0, pz); k.ground(f, y, NAVY, { kind: 'carpet' }); k.ceiling(f, top, NIGHTSKY);
    const T = oval(MX, MZ, RX, RZ, 44), T2 = oval(MX, MZ, RX - .12, RZ - .12, 44); drum(k, T, y, y + .78, '#7d6f63', { c: [MX, MZ], solid: true, kind: 'metal', gloss: .4 }); k.poly(T, y + .78, true, '#3a3430', { gloss: .4, holes: [T2] }); k.poly(T2, y + .74, true, '#f3ead8', { glow: .55, seg: .5 });
    T.forEach((p, i) => { const q = T[(i + 1) % 44]; k.pane([p[0], y + .8, p[1]], [q[0], y + .8, q[1]], [q[0], y + 1.12, q[1]], [p[0], y + 1.12, p[1]], { op: .07, tint: '#cfe0e2' }); });
    model(k, MX, MZ, y + .74);
    const n = 14; arc(k, MX, MZ, 5.9, 9, .62 * PI, 1.4 * PI, n, (p, q, a, b, i) => { k.wall(p, q, y, top, DARK, { ...dark }); poster(k, p, q, y + .75, y + 3.35, [256, 300], screenArt(a, b, 3200, 8), { glow: .95 }); k.light((p[0] + q[0]) / 2 * .72 + MX * .28, y + 1.9, (p[1] + q[1]) / 2 * .72 + MZ * .28, { power: 34, col: (a * 4 | 0) % 2 ? '#5f8cff' : '#ffb04a', r: .5 }); });
    k.box(-12.3, y, 7.4, .8, top - y, .8, '#d8dbe0', { solid: true });
    for (const [x, z, t] of [[-18.6, -2.4, 0], [-18.6, 4.4, PI], [-15.6, 0, 1], [-15.8, 3.4, 2], [-20.6, 1.4, 4]]) projector(x, z, t);
    for (const [x, z] of [[-12.6, -13.4], [-12.6, -8], [-12.6, -2.4], [-12.6, 3], [-12.8, 10.6], [-17, -12.6], [-20.4, 12]]) lamp(x, z, 95, '#8fa6ff');
    ducts([[[-13.4, cz0], [-13.4, pz], .22], [[x0, -8.6], [cx0, -8.6], .16], [[x0, 9.6], [cx0, 9.6], .16], [[-16.4, cz0], [-16.4, pz], .06]]);
    face(k, [cx0, pz], [x0, pz], y, top, '#232838', { ...dark, holes: [{ c: -12.6, w: 2.2, y0: y, y1: y + 2.4 }] });
    poster(k, [-14.4, pz - .03], [-19.4, pz - .03], y + 1, y + 2.4, [500, 140], words('BOSTON, BLOCK BY BLOCK', '#cfe0ff', '#1a2140', 800, .4), { glow: .7 });
  });
  k.room('c-stories', () => {
    const f = k.rect(x0, z0, 9.6, cz0); k.ground(f, y, '#47528c', { kind: 'carpet' }); k.ceiling(f, top, NIGHTSKY);
    arc(k, -11.5, -6.2, 15.5, 18.6, 1.2 * PI, 1.79 * PI, 14, (p, q, a, b, i) => {
      const m = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; k.wall(p, q, y, top, '#121417', { ...dark }); const e = [(p[0] + q[0]) / 2 + 11.5, (p[1] + q[1]) / 2 + 6.2], l = hypot(...e), o = v => [v[0] - e[0] / l * .28, v[1] - e[1] / l * .28];
      k.quad([o(p)[0], y, o(p)[1]], [o(q)[0], y, o(q)[1]], [o(q)[0], y + .8, o(q)[1]], [o(p)[0], y + .8, o(p)[1]], '#eceeef', { gloss: .2 }); k.quad([o(p)[0], y + .8, o(p)[1]], [o(q)[0], y + .8, o(q)[1]], [q[0], y + .86, q[1]], [p[0], y + .86, p[1]], '#1d2024', {}); k.solid(o(p), o(q), y, y + 1);
      const c = v => [v[0] - e[0] / l * .03, v[1] - e[1] / l * .03]; poster(k, c(m(.03)), c(m(.97)), y + .9, y + 2.95, [192, 330], story(i), { glow: .95 }); k.light((p[0] + q[0]) / 2 - e[0] / l * 1.3, y + 1.8, (p[1] + q[1]) / 2 - e[1] / l * 1.3, { power: 24, col: STORIES[i][2], r: .5 });
    });
    for (const [x, z] of [[-20, -17.6], [-13, -18], [-6, -18], [1, -18], [6.6, -19.5]]) lamp(x, z, 95, '#97a2ff');
    ducts([[[x0, -20.4], [9.6, -20.4], .24], [[x0, -17], [9.6, -17], .07], [[-16, z0], [-16, cz0], .12], [[2, z0], [2, cz0], .16]]);
    poster(k, [4.2, cz0 - .03], [.2, cz0 - .03], y + 1, y + 2.4, [400, 140], words('THEATER  >', '#ffffff', '#3a1f7a', 800, .4), { glow: .8 });
  });
  k.room('c-theater', () => {
    const f = [[9.6, z0], [x1, z0], [x1, wz], [cx1, wz], [9.6, cz0]]; k.ground(f, y, '#2c47a8', { kind: 'carpet' }); k.ceiling(k.rect(9.6, z0, x1, wz), top, NIGHTSKY);
    const n = 16; arc(k, THX, THZ, THR, THR, 1.25 * PI, 2.4 * PI, n, (p, q, a, b) => { k.wall(p, q, y, top, '#101114', { ...dark }); poster(k, p, q, y + .25, y + 3.3, [256, 340], panorama(a, b), { glow: .95 }); });
    arc(k, THX, THZ, THR, THR, .57 * PI, .75 * PI, 4, (p, q) => k.wall(p, q, y, top, '#101114', dark));
    arc(k, THX, THZ, THR + .25, THR + .25, 1.25 * PI, 2.4 * PI, 16, (p, q) => k.wall(q, p, y, top, '#1a2140', dark)); arc(k, THX, THZ, THR + .25, THR + .25, .57 * PI, .75 * PI, 4, (p, q) => k.wall(q, p, y, top, '#1a2140', dark));
    const rail = []; arc(k, THX, THZ, 4.7, 4.7, 1.3 * PI, 2.33 * PI, 18, (p, q) => { for (const h of [.55, 1.02]) k.tube([p[0], y + h, p[1]], [q[0], y + h, q[1]], h > 1 ? .035 : .022, '#25292d', { gloss: .5, kind: 'metal' }); rail.push(p); k.solid(p, q, y, y + 1.05); }); rail.forEach((p, i) => { if (i % 3 === 0) k.tube([p[0], y, p[1]], [p[0], y + 1.02, p[1]], .025, '#25292d', { n: 8 }); });
    for (const [x, z, t] of [[THX, THZ - 2, 0], [THX + 2, THZ - .6, 1.3], [THX - 2, THZ - 1, -1], [THX + 1, THZ + 1.6, 2]]) projector(x, z, t); lamp(THX, THZ, 150, '#5474ff'); for (const [x, z] of [[THX + 3.6, THZ - 2], [THX - 2, THZ - 4], [THX, THZ + 3.6]]) k.light(x, y + 1.7, z, { power: 42, col: '#ffdcc8', r: .6 });
    ducts([[[10, THZ + 2.6], [x1, THZ + 2.6], .2], [[THX - 3, z0], [THX - 3, wz], .12]]);
    face(k, [x1, wz], [cx1, wz], y, top, '#1a2140', { ...dark, holes: [{ c: 15.8, w: 2, y0: y, y1: y + 2.3 }] });
  });
  const win = (a, b, col) => {
    const L = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, round(L / 5)), i = abs(b[0] - a[0]) > 1 ? 0 : 1, hs = Array.from({ length: n }, (_, j) => ({ c: a[i] + (b[i] - a[i]) * (j + .5) / n, w: L / n - .55, y0: y + .5, y1: y + 2.62, deep: .3 }));
    face(k, a, b, y, top, col, { holes: hs, gloss: .1 });
    along(k, a, b, y, () => { for (const h of hs) { const s = abs(h.c - a[i]), l = s - h.w / 2, r = s + h.w / 2; k.pane([l, .5, -.2], [r, .5, -.2], [r, 2.62, -.2], [l, 2.62, -.2], { op: 0, tint: '#cfe0e2' }); for (let j = 0; j <= 3; j++) k.box(l + h.w * j / 3, .5, -.18, .07, 2.12, .08, '#1b1e21', { seg: 2 }); for (const t of [.5, 2.55]) k.box(s, t, -.18, h.w, .07, .08, '#1b1e21', B); } });
  };
  k.room('c-beacon', () => {
    const z9 = 8, f = k.rect(cx1, wz, x1, z9); k.ground(f, y, '#c39a6c', { kind: 'planks', scale: .15, gloss: .25 }); k.poly(k.rect(12.4, wz + .6, 21.8, .4), y + .012, true, '#4c4f55', { kind: 'carpet' }); k.poly(k.rect(13, 1.6, 23.4, 7.2), y + .012, true, '#55585e', { kind: 'carpet' });
    k.ceiling(f, top, '#eceded'); k.box(16.4, top - .32, -5.6, 7, .3, 11, '#e9eceb', { ...B, gloss: .95, seg: .7 }); for (let i = 0; i < 6; i++) k.box(16.4, top - .335, -10.4 + i * 1.95, 7, .012, .05, '#1b1e21', B);
    for (const s of [-1, 1]) k.box(16.4 + s * 3.56, top - .2, -5.6, .04, .06, 11, '#b9a4ff', { glow: 2.4 });
    face(k, [cx1, wz], [x1, wz], y, top, '#3a332f', { kind: 'fabric', holes: [{ c: 15.8, w: 2, y0: y, y1: y + 2.3 }] }); face(k, [cx1, z9], [cx1, wz], y, top, '#e6e8e8', { gloss: .1 }); win([x1, wz], [x1, z9], WHITE);
    face(k, [x1, z9], [cx1, z9], y, top, WHITE, { holes: [{ c: 12, w: 2.4, y0: y, y1: y + 2.5 }] });
    k.box(21.4, y, -6, .6, 1.05, 9, '#8f9698', { kind: 'metal', gloss: .4 }); k.box(21.3, y + 1.05, -6, .95, .05, 9.2, '#e9ecec', { ...B, gloss: .6 }); k.box(21.08, y + .92, -6, .02, .06, 8.9, '#ffe2bd', { glow: 3 }); k.block(20.85, -10.6, 21.8, -1.4, y, y + 1.1);
    for (let i = 0; i < 10; i++) chair(k, 20.4, y, -10 + i * .9, -PI / 2, '#25292d', { h: .74, back: .3, leg: '#25292d' }); k.block(20.1, -10.3, 20.7, -1.6, y, y + .8);
    k.box(10, y, -5.6, .8, .45, 10, '#24489c', { kind: 'fabric', solid: true }); k.box(9.74, y + .45, -5.6, .26, .65, 10, '#24489c', { kind: 'fabric' });
    for (let i = 0; i < 5; i++) { const z = -9.8 + i * 2.1; k.box(11.05, y + .72, z, .95, .04, 1.7, '#f1f1ef', { ...B, gloss: .4 }); k.box(11.05, y, z, .1, .72, .1, '#3a3f41', { seg: 1 }); k.block(10.6, z - .85, 11.5, z + .85, y, y + .8); for (const d of [-.42, .42]) chair(k, 11.95, y, z + d, PI / 2, '#e9e2d4', { kind: 'fabric', leg: '#6b4a2c' }); for (const d of [-.4, .4]) { k.cyl(11.2, y + .76, z + d, .12, .13, .012, '#fdfdfb', { n: 14 }); k.box(10.85, y + .76, z + d, .14, .015, .2, '#2c4f8a', {}); } }
    for (const z of [-9.4, -6.2, -3]) k.sign([22.9, y + 2.3, z - .55], [22.9, y + 2.3, z + .55], [22.9, y + 2.95, z + .55], [22.9, y + 2.95, z - .55], [220, 130], words('VIEW BOSTON', '#fff', BLUE, 800, .3), { glow: .9 }), k.box(22.96, y + 2.27, z, .08, .72, 1.2, '#16181b', B);
    const q = rng(17); k.box(22.9, y, -1.1, .5, 2.2, 1.2, '#cfd6d6', { solid: true, gloss: .4 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) k.lathe(22.56, y + .4 + j * .45, -1.6 + i * .16, [[.035, 0], [.035, .16], [.012, .22], [.012, .28]], ['#7a3b16', '#c9a24a', '#2f6b3f', '#8f1f24'][q() * 4 | 0], { n: 6, gloss: .5, seg: 9 });
    sofa(k, 15.2, y, 5.9, 2.8, 0, '#a9adb0', { cushion: ['#f0eee8', '#d8d4c8'] }); sofa(k, 18.6, y, 3, 1, -PI / 2, '#c4147f', { cushion: ['#c26a3a'] }); sofa(k, 21.6, y, 3.4, 1, PI / 2, '#b3b31e'); sofa(k, 21.6, y, 5.8, 1, PI / 2, '#b3b31e'); k.cyl(16.2, y, 3.6, .5, .5, .36, '#e9e4da', { n: 24, solid: true, gloss: .3 }); k.cyl(19.7, y, 5, .4, .4, .42, '#d8c9b4', { n: 20, solid: true, kind: 'fabric' });
    for (const [x, z] of [[11, -9], [11, -5], [11, -1], [17.5, -10], [23, -8], [23, -4], [11, 4], [15, 2.4], [19, 5.6], [23, 3]]) spot(k, x, top, z, 34); for (const [x, z] of [[16, -8], [16, -3.4]]) spot(k, x, top - .33, z, 34);
  });
  k.room('c-shop', () => {
    const f = [[9.6, 8.2], [x1, 8.2], [x1, z1], [4, z1], [4, cz1], [9.6, cz1]]; k.ground(f, y, CONC, { kind: 'plaster', gloss: .5 }); k.ceiling(f, top, '#c9cdce');
    face(k, [cx1, 8.2], [x1, 8.2], y, top, WHITE, { holes: [{ c: 12, w: 2.4, y0: y, y1: y + 2.5 }] }); face(k, [cx1, cz1], [cx1, 8.2], y, top, WHITE); win([x1, 8.2], [x1, z1], WHITE); win([x1, z1], [4, z1], WHITE);
    for (const [a, b, r] of [[[9.8, 12], [24.6, 12], .26], [[14, 8.4], [14, 26.8], .2], [[4.2, 21], [24.6, 21], .16]]) k.tube([a[0], top - r - .1, a[1]], [b[0], top - r - .1, b[1]], r, '#dfe2e2', { n: 12, kind: 'metal', gloss: .2 });
    const q = rng(71), C = ['#1f2a44', '#1450c8', '#e9eaea', '#1b1e21', '#a9adb0', '#c02f35', '#2f9a86'];
    const shelfWall = (x, z, w, t) => k.at(x, y, z, t, () => {
      k.box(0, 0, .28, w, .85, .55, '#f3f4f3', { gloss: .3, solid: true }); for (let h = .95; h < 2.9; h += .14) k.box(0, h, .02, w, .015, .03, '#c4c8c9', { ...B, seg: 3 }); for (let i = -w / 2 + .5; i < w / 2; i += 1) k.box(i, .02, .56, .015, .8, .01, '#c4c8c9', { seg: 2 });
      k.box(0, 2.1, .2, w, .03, .36, '#dfe9e8', B); k.box(0, 2.72, .2, w, .03, .3, '#dfe9e8', B); for (let i = -w / 2 + .3; i < w / 2; i += .62) { if (q() < .4) k.sign([i - .24, 2.78, .2], [i + .24, 2.78, .2], [i + .24, 3.14, .2], [i - .24, 3.14, .2], [120, 90], words(['BOS', 'BOSTON', '617', 'WICKED'][q() * 4 | 0], '#fff', C[q() * 6 | 0], 800, .5)); else for (let j = 0; j < 5; j++) k.box(i - .2 + j * .09, 2.75, .2, .075, .12 + q() * .26, .05, ['#e0763a', '#35b8c8', '#d9b23c'][i * 7 & 1 ? 0 : 1], { seg: 2 }); }
      for (let i = -w / 2 + .25; i < w / 2 - .15; i += .4) { if (q() < .8) for (let j = 0; j < 3; j++) k.box(i, .85 + j * .05, .3, .3, .045, .3, C[q() * 7 | 0], { kind: 'fabric', seg: 2 }); const c = C[q() * 7 | 0]; for (let j = 0; j < 4; j++) { const a = i + (j - 1.5) * .045; k.box(a, 1.2, .24, .03, .62, .4, c, { ...B, kind: 'fabric', seg: 2 }); } k.box(i, 1.83, .24, .3, .015, .015, STEEL, B); if (q() < .5) { k.box(i, 2.13, .2, .3, .1, .26, C[q() * 7 | 0], { kind: 'fabric', seg: 2 }); k.box(i, 2.23, .2, .3, .09, .26, C[q() * 7 | 0], { kind: 'fabric', seg: 2 }); } else { k.lathe(i, 2.13, .2, [[.1, 0], [.16, .3], [.19, .42], [.07, .5], [.06, .56]], C[q() * 7 | 0], { n: 10, kind: 'fabric' }); } }
    });
    shelfWall(cx1 + .02, 13.4, 9, -PI / 2); shelfWall(19.4, 8.22, 9.4, 0);
      [[17.2, 14.2], [16.9, 17.8], [16.9, 21.4], [20.8, 14.4], [20.8, 18.2]].forEach(([x, z], i) => k.at(x, y, z, i % 2 * .12, () => {
      k.box(0, .06, 0, 1.7, .8, .8, '#f3f4f3', { gloss: .3 }); k.box(0, .92, 0, 1.9, .02, 1, '#cfe6e0', { ...B, glow: .1, gloss: .9 }); for (const s of [-1, 1]) { k.box(s * .94, .04, 0, .02, .88, .98, '#a9d8cc', { ...B, gloss: .8 }); } k.box(0, .3, .405, .8, .4, .01, ['#d8f03a', '#7a5cff', '#35c8ff', '#ff6fae', '#7dff9a'][i], { glow: .9 }); k.block(-.96, -.5, .96, .5, 0, 1);
      for (let j = 0; j < 30; j++) { const a = -.82 + (j % 10) * .18, b = [-.32, 0, .3][j / 10 | 0], u = q(); if (u < .4) k.cyl(a, .94, b, .045, .045, .1, C[q() * 7 | 0], { n: 10, gloss: .4 }); else if (u < .7) k.box(a, .94, b, .14, .03 + q() * .08, .2, C[q() * 7 | 0], { seg: 2 }); else k.box(a, .94, b, .05, .1 + q() * .14, .05, '#9fc3ff', { gloss: .5, seg: 2 }); }
    }));
    k.box(12.4, y, 24.4, 4.4, 1.02, .8, '#f3f4f3', { solid: true, gloss: .3 }); k.box(12.4, y + 1.02, 24.4, 4.6, .04, .95, '#25292d', { ...B, gloss: .5 }); poster(k, [14.4, 23.99], [10.4, 23.99], y + .3, y + .8, [400, 50], words('PAY HERE', '#fff', BLUE), { glow: .7 }); for (const a of [11.2, 13.4]) k.box(a, y + 1.06, 24.4, .36, .3, .05, '#1b1e21', {});
    poster(k, [cx1 + .04, 17.6], [cx1 + .04, 9.2], y + 2.95, y + 3.5, [840, 56], words('BOSTON GOODS', '#fff', BLUE), { glow: .8 });
    for (const [x, z] of [[12, 10.6], [12, 14.6], [12, 18.6], [17, 11], [17, 16], [17, 20], [21.6, 11], [21.6, 16], [21.6, 21], [17, 24.6], [12, 22], [7, 22], [7, 25]]) spot(k, x, top, z, 40, '#fff6ea');
  });
  k.room('c-studio', () => {
    const f = [[x0, pz + .2], [cx0, pz + .2], [cx0, cz1], [4, cz1], [4, z1], [x0, z1]]; k.ground(f, y, '#b08c62', { kind: 'planks', scale: .18, gloss: .3 }); k.ceiling(f, top, '#eceded');
    face(k, [x0, pz + .2], [cx0, pz + .2], y, top, WHITE, { holes: [{ c: -12.6, w: 2.2, y0: y, y1: y + 2.4 }] }); face(k, [cx0 - .06, pz + .2], [cx0 - .06, cz1 + .02], y, top, WHITE); face(k, [cx0 - .06, cz1 + .02], [cx1, cz1 + .02], y, top, WHITE);
    win([4, z1], [x0, z1], WHITE); win([x0, z1], [x0, pz + .2], WHITE);
    liftDoor(k, [.8, cz1 + .02], [3.2, cz1 + .02], y, 'LOBBY EXIT', { bg: BLUE }); poster(k, [-8.6, cz1 + .05], [-1, cz1 + .05], y + .9, y + 2.6, [760, 170], (g, w, h) => { skyline(g, w, h, .5, 1.6, 21, ['#24386f', '#c9728a', '#ffc48c']); g.fillStyle = 'rgba(255,255,255,.95)'; g.font = '800 54px Arial, sans-serif'; g.fillText('STUDIO 50', 26, 62); }, {});
    for (const x of [-21, -16, -9, -4]) { sofa(k, x, y, 24.6, 2.6, PI, '#5d7480', { cushion: ['#d9b23c', '#e9e4da'] }); k.cyl(x, y, 22.9, .4, .4, .38, '#e9ecec', { n: 20, solid: true, gloss: .4 }); }
    for (const [x, z] of [[-22.6, 17.4], [-18.6, 17.4]]) cafe(k, x, y, z, x);
    for (const [x, z] of [[-22, 17], [-17, 17], [-12.6, 17], [-22, 22], [-16, 21.4], [-10, 21.4], [-4, 21.4], [2, 21.4], [-13, 25.4], [-1, 25.4]]) spot(k, x, top, z, 40);
  });
  k.path([[-12.6, y, -4.4], [-12.6, y, 5.6], [-13.8, y, 9.4], [-18.6, y, 9], [-13.8, y, 9.4], [-12.6, y, 11.4], [-12.6, y, 20.6], [2, y, 20.6], [5.6, y, 22.4], [14.4, y, 22.6], [14.4, y, 12.4], [12, y, 11], [12, y, 1.4], [18.4, y, 1.2], [16, y, -4], [15.8, y, -10.6], [15.8, y, -16.4], [11, y, -18.4], [0, y, -18.4], [-12.6, y, -17.4], [-12.6, y, -4.4]], 10);
}

export function build(k) {
  lobby(k); wells(k); view52(k); terrace(k); floor51(k); floor50(k);
  const x = HALL[2] - 1.15, w = -PI / 2;
  k.lift('top', 'lobby', x, F52, -12.7, w, 'Lift to the lobby'); k.lift('d52', 'u51', x, F52, -8.9, w, 'Lift down to 51, Cloud Terrace');
  k.lift('u51', 'd52', x, F51, -8.9, w, 'Lift up to 52, the View'); k.lift('d51', 'u50', x, F51, -12.7, w, 'Lift down to 50, the City');
  k.lift('u50', 'd51', x, F50, -8.9, w, 'Lift up to 51, Cloud Terrace'); k.lift('exit', 'lobby50', 2, F50, C2[3] + 1.1, PI, 'Lift down to the lobby');
}
export const shots = [
  ['north', .385, F52, -22.6, -8, -.12], ['east', 18.6, F52, 1.3, 94, -.12], ['south', -1.58, F52, 25.2, 172, -.12], ['west', -19.8, F52, 1.3, 274, -.08],
  ['deck52', -17.4, F52, 12, 4, .12], ['kiosks52', 12, F52, 15.6, 12, .02], ['platform52', -10, F52, -22, 100, .1], ['touch52', -13.6, F52, -18.2, 0, -.35],
  ['terrace', -20, F51, -14, 24, .06], ['terrace-nw', -17.6, F51, -17, -30, -.05], ['bridge', -23.6, F51, -25.6, -38, -.2], ['down', 23.9, F51, -2, 90, -1.2], ['down-north', 3, F51, -26.1, 0, -1.15], ['mural', 22, F51, 0, 235, .08], ['couches', 21.6, F51, 20, -30, .02],
  ['stratus', 9.6, F51, -8.2, -8, .1], ['stratus-out', 9, F51, -11, 60, .02], ['vestibule', -13.6, F51, .4, 20, .05], ['stairs', -9, F52, -4.6, 165, -.35],
  ['model', -12.6, F50, 5, -72, -.12], ['stories', -20, F50, -17.6, 52, .02], ['theater', 14, F50, -16.6, 40, .04], ['beacon', 13.6, F50, 6.2, 8, .02], ['shop', 12, F50, 21.6, 40, .02], ['studio', -23, F50, 19.6, 100, 0],
  ['lobby', 2, F0, -20.6, 176, .06], ['lobby-out', 0, F0, -13, 0, .05],
];

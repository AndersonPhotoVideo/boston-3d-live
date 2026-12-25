import { TRIM, rng } from './kit.js';

export const WHITE = '#f3efe5', CREAM = '#ebe2d0', MARBLE = '#d8cfbf', VEIN = '#e6dcc9', GREY = '#a3a29e', SLATE = '#5d5f62', SIENA = '#b9854a', SIENA2 = '#96622f', GREEN = '#3f5a4b', NAVY = '#1f3a68', RED = '#9c1f2b', GOLD = '#c79a3c', BRASS = '#a97f35', BRONZE = '#4a3a28', WALNUT = '#4a2617', OAK = '#a9682f', HONEY = '#c4843f', INKY = '#1d1b1a';
const { sin, cos, PI, abs, hypot, max, min } = Math, TAU = PI * 2;

export function shell(k, [x0, z0, x1, z1], y0, y1, col, o = {}, open = {}) {
  const pick = (list, f) => (list || []).map(h => ({ ...h, s: f(h.at) }));
  if (open.n !== null) k.wall([x0, z0], [x1, z0], y0, y1, col, { ...o, holes: pick(open.n, x => x - x0) });
  if (open.e !== null) k.wall([x1, z0], [x1, z1], y0, y1, col, { ...o, holes: pick(open.e, z => z - z0) });
  if (open.s !== null) k.wall([x1, z1], [x0, z1], y0, y1, col, { ...o, holes: pick(open.s, x => x1 - x) });
  if (open.w !== null) k.wall([x0, z1], [x0, z0], y0, y1, col, { ...o, holes: pick(open.w, z => z1 - z) });
}
export const loop = ([x0, z0, x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const round = (cx, cz, rx, rz, n, off = 0) => Array.from({ length: n }, (_, i) => { const a = (i + off) / n * TAU; return [cx + sin(a) * rx, cz + cos(a) * rz]; });

export function ringWalls(k, cx, cz, rx, rz, n, y0, y1, col, o, holes = {}) {
  const at = a => [cx + sin(a) * rx, cz + cos(a) * rz], h = PI / n;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, p = at(a + h), q = at(a - h), L = hypot(p[0] - q[0], p[1] - q[1]), list = holes[i] || holes.all;
    k.wall(p, q, y0, y1, col, { ...o, holes: list ? list.map(v => ({ ...v, s: L / 2 + (v.off || 0) })) : [] });
  }
}
export const bay = (cx, cz, rx, rz, n, i, fn, k, inset = 0) => { const a = i / n * TAU, c = cos(PI / n), x = cx + sin(a) * (rx * c - inset), z = cz + cos(a) * (rz * c - inset); k.at(x, 0, z, -a, () => fn(a)); };

export function annulus(k, cx, cz, r0, r1, y, col, o = {}) { const n = o.n || 40; k.poly(round(cx, cz, r1, r1, n), y, true, col, { ...o, holes: r0 > 0 ? [round(cx, cz, r0, r0, n)] : [] }); }

export function inlay(k, x0, z0, x1, z1, y, cols, o = {}) {
  const [edge, band, field, heart] = cols, t = o.t || .28, b = o.b || .16, inner = k.rect(x0 + t, z0 + t, x1 - t, z1 - t), core = k.rect(x0 + t + b, z0 + t + b, x1 - t - b, z1 - t - b), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = min(x1 - x0, z1 - z0) / 2 - t - b - .18, m = { kind: 'marble', scale: 3, gloss: .6, ...o.look };
  k.poly(k.rect(x0, z0, x1, z1), y, true, edge, { ...m, holes: [inner] }); k.poly(inner, y, true, band, { ...m, holes: [core] });
  if (heart && r > .3) { const c = round(cx, cz, r, r, 20), d = round(cx, cz, r * .72, r * .72, 20); k.poly(core, y, true, field, { ...m, holes: [c] }); k.poly(c, y, true, band, { ...m, holes: [d] }); k.poly(d, y, true, heart, m); } else k.poly(core, y, true, field, m);
}

export function doric(k, x, y, z, h, r, o = {}) {
  const col = o.col || WHITE, p = o.pedestal || 0, look = o.look || {};
  if (p) { k.box(x, y, z, r * 3.5, .16, r * 3.5, o.foot || GREY, { kind: 'marble', scale: 2, gloss: .3 }); k.box(x, y + .16, z, r * 3.1, p - .28, r * 3.1, col); for (const [w, a] of [[r * 3.35, p - .12], [r * 3.2, .16]]) k.box(x, y + a, z, w, a < .2 ? .09 : .12, w, col, { bottom: true }); k.block(x - r * 1.5, z - r * 1.5, x + r * 1.5, z + r * 1.5, y, y + h); } else { k.box(x, y, z, r * 2.8, .12, r * 2.8, col, look); if (o.solid !== false) k.post(x, z, r * 1.15, y, y + h); }
  const b = y + (p || .12), H = h - (p || .12); k.lathe(x, b, z, [[r * 1.3, 0], [r * 1.3, .07], [r * 1.05, .14]], col, { n: 18, ...look });
  k.lathe(x, b + .14, z, [[r, 0], [r * .98, (H - .6) * .33], [r * .84, H - .52]], col, { ...(o.plain ? { n: 18 } : { flute: k.lean ? 10 : 14 }), seg: .8, ...look });
  k.lathe(x, b + H - .38, z, [[r * .86, 0], [r * .96, .04], [r * .96, .08], [r * 1.34, .2]], o.cap || col, { n: 18, ...look }); k.box(x, b + H - .18, z, r * 2.8, .18, r * 2.8, o.cap || col, { bottom: true, ...look });
}
export function ionic(k, x, y, z, h, r, col = VEIN, look = {}) {
  k.box(x, y, z, r * 2.7, .1, r * 2.7, col, look); k.lathe(x, y + .1, z, [[r * 1.28, 0], [r * 1.28, .06], [r * 1.05, .13]], col, { n: 16, ...look }); k.lathe(x, y + .23, z, [[r, 0], [r * .85, h - .6]], col, { n: 16, seg: .8, ...look });
  k.box(x, y + h - .37, z, r * 2, .2, r * 2, WHITE, { bottom: true }); for (const a of [-1, 1]) k.tube([x + a * r * 1.05, y + h - .3, z + r * 1.12], [x + a * r * 1.05, y + h - .3, z - r * 1.12], r * .42, WHITE, { n: 10 }); k.box(x, y + h - .17, z, r * 2.7, .17, r * 2.7, WHITE, { bottom: true });
}

export function figure(k, x, y, z, rot, o = {}) {
  const c = o.col || '#d9d2c4', s = o.size || 1, m = { kind: o.kind || 0, gloss: o.gloss || .1 };
  k.at(x, y, z, rot, () => {
    if (o.kneel) { k.lathe(0, 0, .1 * s, [[.34 * s, 0], [.36 * s, .12 * s], [.26 * s, .42 * s], [.17 * s, .6 * s], [.21 * s, .85 * s], [.19 * s, 1.0 * s], [.07 * s, 1.08 * s], [.06 * s, 1.14 * s]], c, { n: 14, smooth: true, ...m }); k.sphere(0, 1.24 * s, .06 * s, .115 * s, c, { squash: 1.18, rings: 7, ...m }); for (const a of [-1, 1]) { k.tube([a * .2 * s, .95 * s, .08 * s], [a * .22 * s, .68 * s, -.12 * s], .055 * s, c, m); k.tube([a * .22 * s, .68 * s, -.12 * s], [a * .1 * s, .55 * s, -.42 * s], .045 * s, c, m); } k.lathe(0, 1.24 * s, .1 * s, [[.15 * s, -.1 * s], [.14 * s, .06 * s], [.02 * s, .15 * s]], c, { n: 12, smooth: true, ...m }); return; }
    if (o.lie) { for (const [a, b, r] of [[[-.5, .16, 0], [.1, .24, .02], .17], [[.1, .2, .1], [.7, .3, .12], .1], [[.1, .2, -.1], [.75, .14, -.1], .1], [[.7, .3, .12], [1.05, .08, .12], .08], [[.75, .14, -.1], [1.2, .08, -.1], .075], [[-.45, .22, .16], [-.1, .1, .36], .055]]) k.tube(a.map(v => v * s), b.map(v => v * s), r * s, c, { n: 9, ...m }); k.sphere(-.72 * s, .32 * s, 0, .12 * s, c, { rings: 7, ...m }); return; }
    k.box(0, 0, 0, .5 * s, .06 * s, .5 * s, c, m); for (const a of [-1, 1]) k.lathe(a * .1 * s, .06 * s, a * .04 * s, [[.09 * s, 0], [.075 * s, .1 * s], [.09 * s, .4 * s], [.12 * s, .82 * s]], c, { n: 10, smooth: true, ...m });
    k.lathe(0, .5 * s, .03 * s, [[.27 * s, 0], [.23 * s, .32 * s], [.18 * s, .52 * s], [.23 * s, .8 * s], [.21 * s, .94 * s], [.08 * s, 1.02 * s], [.07 * s, 1.1 * s]], c, { n: 16, smooth: true, ...m }); k.sphere(0, 1.71 * s, 0, .115 * s, c, { squash: 1.22, rings: 8, ...m }); k.box(0, 1.68 * s, -.12 * s, .03 * s, .06 * s, .04 * s, c, m);
    k.tube([-.22 * s, 1.36 * s, 0], [-.31 * s, 1.08 * s, .02 * s], .062 * s, c, m); k.tube([-.31 * s, 1.08 * s, .02 * s], [-.2 * s, .92 * s, -.2 * s], .05 * s, c, m); k.tube([.22 * s, 1.36 * s, 0], [.32 * s, 1.1 * s, -.04 * s], .062 * s, c, m); k.tube([.32 * s, 1.1 * s, -.04 * s], [.12 * s, 1.18 * s, -.24 * s], .05 * s, c, m);
    if (o.cape) k.lathe(0, .32 * s, .06 * s, [[.36 * s, 0], [.3 * s, .5 * s], [.27 * s, 1.02 * s]], c, { n: 12, from: .1, to: PI - .1, smooth: true, ...m });
  });
}
export function plinth(k, x, y, z, w, h, d, col = WHITE, o = {}) { const m = { kind: 'marble', scale: 3, gloss: .3, ...o }; k.box(x, y, z, w * 1.24, .14, d * 1.24, col, m); k.box(x, y + .14, z, w, h - .24, d, col, m); k.box(x, y + h - .1, z, w * 1.14, .1, d * 1.14, col, { bottom: true, ...m }); if (o.solid !== false) k.block(x - w * .6, z - d * .6, x + w * .6, z + d * .6, y, y + h + 1.2); }

export function leaf(k, w, h, o = {}) {
  const col = o.col || WALNUT, m = { kind: 'wood', gloss: .4, seg: 1.4 }, n = o.pairs === false ? [0] : [-1, 1], W = n.length > 1 ? w / 2 : w;
  k.quad([-w / 2, .006, .6], [w / 2, .006, .6], [w / 2, .006, 0], [-w / 2, .006, 0], o.sill || GREY, { kind: 'marble', gloss: .3, n: [0, 1, 0] });
  k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], col, m);
  for (const s of n) { const c = s * W / 2; if (o.glass) { k.box(c, h * .42, .015, W * .7, h * .48, .02, '#b8c4c0', { gloss: .7, glow: .1 }); k.box(c, h * .08, .015, W * .7, h * .28, .03, o.panel || '#5b3220', m); } else for (const [a, b] of [[.07, .3], [.42, .5]]) k.box(c, h * a, .015, W * .72, h * b, .035, o.panel || '#5b3220', m); k.sphere(c + (s ? -s : 1) * W * .4, h * .42, .06, .035, BRASS, { kind: 'metal', gloss: .8, rings: 5 }); }
}
export function frame(k, x, y, z, rot, w, h, draw, o = {}) {
  const t = o.t || .1, px = o.px || 256;
  k.at(x, y, z, rot, () => {
    for (const [cx, cy, a, b] of [[0, -t, w + t * 2, t], [0, h, w + t * 2, t]]) k.box(cx, cy, .035, a, b, .07, GOLD, { kind: 'metal', gloss: .55, seg: 2, bottom: true, skip: 'n' });
    for (const s of [-1, 1]) k.box(s * (w + t) / 2, 0, .035, t, h, .07, GOLD, { kind: 'metal', gloss: .55, seg: 2, skip: 'ntb' });
    k.sign([-w / 2, 0, .03], [w / 2, 0, .03], [w / 2, h, .03], [-w / 2, h, .03], [px, Math.round(px * h / w)], draw);
  });
}
export const label = (text, o = {}) => (g, w, h) => {
  g.fillStyle = o.back || '#1c2b46'; g.fillRect(0, 0, w, h); if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = h * .04; g.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); }
  const rows = [].concat(text); g.fillStyle = o.ink || '#f4ecd8'; g.textAlign = 'center'; g.textBaseline = 'middle';
  rows.forEach((t, i) => { let s = h / rows.length * (o.size || .62); g.font = `${o.weight || 700} ${s}px ${o.face || 'Georgia'}`; const m = g.measureText(t).width; if (m > w * .9) { s *= w * .9 / m; g.font = `${o.weight || 700} ${s}px ${o.face || 'Georgia'}`; } g.fillText(t, w / 2, h * (i + .54) / rows.length); });
};
export function sign(k, x, y, z, rot, w, h, draw, px = 256, o = {}) { k.at(x, y, z, rot, () => k.sign([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], [px, Math.round(px * h / w)], draw, o)); }

export function portrait(seed) {
  return (g, w, h) => {
    const r = rng(seed), b = g.createRadialGradient(w * .55, h * .35, 6, w * .5, h * .5, h * .75); b.addColorStop(0, ['#6b5436', '#4d4a3c', '#5b3a2c'][seed % 3]); b.addColorStop(1, '#140f0b'); g.fillStyle = b; g.fillRect(0, 0, w, h);
    const x = w * .5, y = h * .34, s = w * .12; g.fillStyle = ['#15161c', '#241811', '#1a2230', '#3a1512'][seed % 4]; g.beginPath(); g.moveTo(x - s * 3, h); g.quadraticCurveTo(x - s * 2.8, y + s * 2, x - s * .7, y + s * 1.4); g.lineTo(x + s * .7, y + s * 1.4); g.quadraticCurveTo(x + s * 2.8, y + s * 2, x + s * 3, h); g.fill();
    g.fillStyle = '#ddd5c4'; g.beginPath(); g.moveTo(x - s * .5, y + s); g.lineTo(x + s * .5, y + s); g.lineTo(x, y + s * 2.8); g.fill(); g.fillStyle = ['#e0b58e', '#c08a62', '#8a5a3c', '#d9a884'][floor(r() * 4)]; g.beginPath(); g.ellipse(x, y, s * .82, s * 1.1, 0, 0, 7); g.fill();
    g.fillStyle = ['#cfc8ba', '#3b2a1c', '#7a6a55', '#1d1512'][seed % 4]; g.beginPath(); g.ellipse(x, y - s * .6, s * .95, s * .7, 0, PI, 0); g.fill(); if (r() > .5) { g.beginPath(); g.ellipse(x, y + s * .8, s * .6, s * .55, 0, 0, 7); g.fill(); }
    g.fillStyle = '#2e1c13'; g.fillRect(x - s * .45, y - s * .1, s * .26, s * .1); g.fillRect(x + s * .2, y - s * .1, s * .26, s * .1); g.fillRect(x - s * .22, y + s * .56, s * .46, s * .07);
  };
}
const floor = Math.floor;
export function mural(seed, o = {}) {
  return (g, w, h) => {
    const r = rng(seed), sky = g.createLinearGradient(0, 0, 0, h), P = [['#3d5a63', '#b59a62', '#5a4426'], ['#5d2c22', '#a06a3c', '#3a2316'], ['#27455a', '#7f9484', '#2d3a2a'], ['#6a5a3a', '#c9ad74', '#54401f']][seed % 4];
    if (o.arch) { g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .5); g.ellipse(w / 2, h * .5, w / 2, h * .5, 0, PI, 0); g.lineTo(w, h); g.closePath(); g.clip(); }
    sky.addColorStop(0, P[0]); sky.addColorStop(.6, P[1]); sky.addColorStop(1, P[2]); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(255,235,190,${.05 + r() * .09})`; g.beginPath(); g.ellipse(r() * w, h * (.08 + r() * .3), w * .16, h * .05, r() - .5, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(30,20,12,.4)'; for (let i = 0; i < 6; i++) { const x = r() * w, W = w * (.05 + r() * .07), H = h * (.14 + r() * .22); g.fillRect(x, h * .62 - H, W, H); }
    const man = (x, y, s, coat, skin) => {
      const lean = (r() - .5) * s * .5, kind = r(); g.fillStyle = coat; g.beginPath(); g.moveTo(x - s * 1.05, y + s * 5.4); g.quadraticCurveTo(x - s * 1.25, y + s * 1.1, x - s * .3, y + s * .7); g.lineTo(x + s * .3, y + s * .7); g.quadraticCurveTo(x + s * 1.25, y + s * 1.1, x + s * 1.05, y + s * 5.4); g.fill();
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + s * .15, y + s * 1.4, s * .9, s * 4); g.fillStyle = '#cfc3a4'; g.beginPath(); g.moveTo(x - s * .26, y + s * .72); g.lineTo(x + s * .26, y + s * .72); g.lineTo(x, y + s * 1.5); g.fill();
      if (kind > .5) { g.strokeStyle = coat; g.lineWidth = s * .46; g.lineCap = 'round'; const ex = x + s * (1.3 + r() * .5) * (r() > .5 ? 1 : -1), ey = y + s * (r() * 2.2 - .4); g.beginPath(); g.moveTo(x, y + s * 1.6); g.quadraticCurveTo((x + ex) / 2, y + s * 2.1, ex, ey); g.stroke(); g.fillStyle = skin; g.beginPath(); g.arc(ex, ey, s * .2, 0, 7); g.fill(); }
      g.fillStyle = skin; g.beginPath(); g.ellipse(x + lean * .3, y, s * .44, s * .58, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(40,16,6,.38)'; g.beginPath(); g.ellipse(x + lean * .3 + s * .2, y + s * .05, s * .26, s * .5, 0, 0, 7); g.fill();
      const hair = ['#1b130e', '#5b4128', '#8d8474', '#33241a'][floor(r() * 4)]; g.fillStyle = hair; g.beginPath(); g.ellipse(x + lean * .3, y - s * .22, s * .5, s * .46, 0, PI, 0); g.fill(); g.fillRect(x + lean * .3 - s * .5, y - s * .26, s * .14, s * .5);
      if (kind < .38) { g.fillStyle = '#17120e'; g.beginPath(); g.moveTo(x - s * .85, y - s * .3); g.quadraticCurveTo(x, y - s * 1.3, x + s * .85, y - s * .3); g.quadraticCurveTo(x, y - s * .55, x - s * .85, y - s * .3); g.fill(); }
    };
    const coats = ['#241a14', '#5a1d18', '#26344a', '#3c3a20', '#6b5a3a', '#17191f'], skins = ['#c08e66', '#a06e4a', '#744a30', '#c99a74'];
    for (let q = 0; q < 3; q++) for (let i = 0; i < 9; i++) man((i + .2 + r() * .7) / 9 * w, h * (.4 + q * .13 + r() * .03), h * (.045 + q * .014), coats[floor(r() * 6)], skins[floor(r() * 4)]);
    const l = g.createRadialGradient(w * .5, h * .4, 4, w * .5, h * .5, w * .4); l.addColorStop(0, 'rgba(255,225,160,.34)'); l.addColorStop(1, 'rgba(255,210,140,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,225,170' : '20,10,4'},.05)`; g.fillRect(r() * w, r() * h, r() * w * .05, 1 + r() * 2); }
  };
}
export const colours = seed => (g, w, h) => {
  const r = rng(seed), c = [NAVY, '#7c1f26', '#e6ddc6', '#24503c', '#b88c3a'], a = c[seed % 5], b = c[(seed * 3 + 2) % 5]; g.fillStyle = '#0d1512'; g.fillRect(0, 0, w, h); const x0 = w * .12, y0 = h * .16, W = w * .76, H = h * .6;
  for (let i = 0; i < 13; i++) { g.fillStyle = seed % 2 ? i % 2 ? '#e7dfcb' : '#9b2a2c' : a; g.fillRect(x0, y0 + H * i / 13, W, H / 13 + 1); } g.fillStyle = seed % 2 ? '#23406e' : b; if (seed % 2) g.fillRect(x0, y0, W * .42, H * .54); else { g.beginPath(); g.ellipse(w / 2, y0 + H / 2, W * .24, H * .34, 0, 0, 7); g.fill(); }
  g.fillStyle = '#f0e2b0'; if (seed % 2) for (let i = 0; i < 20; i++) g.fillRect(x0 + W * (.04 + (i % 5) * .078), y0 + H * (.06 + floor(i / 5) * .12), W * .02, H * .035); else { g.font = `700 ${H * .3}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(12 + seed * 3), w / 2, y0 + H / 2); }
  for (let i = 0; i < 26; i++) { g.fillStyle = '#0d1512'; const x = x0 + r() * W, y = y0 + H * (.5 + r() * .5); g.beginPath(); g.ellipse(x, y, 1 + r() * W * .03, 1 + r() * H * .05, r() * 3, 0, 7); g.fill(); } const s = g.createLinearGradient(x0, 0, x0 + W, 0); for (let i = 0; i <= 8; i++) s.addColorStop(i / 8, i % 2 ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.1)'); g.fillStyle = s; g.fillRect(x0, y0, W, H); g.fillStyle = '#d9c9a0'; g.fillRect(w * .3, h * .85, w * .4, h * .03); g.fillRect(w * .36, h * .91, w * .28, h * .02);
};

export function banner(k, x, y, z, rot, kind = 0) {
  k.at(x, y, z, rot, () => {
    k.cyl(0, 0, 0, .17, .13, .07, BRASS, { n: 12, kind: 'metal', gloss: .7 }); k.tube([0, .05, 0], [0, 2.5, 0], .017, '#6a4526', { n: 6 }); k.sphere(0, 2.56, 0, .045, GOLD, { kind: 'metal', gloss: .7, rings: 5 });
    for (let i = 0; i < 7; i++) { const a = -.6 + i * .2, b = a + .2, q = i % 2 ? .17 : .33, p = i % 2 ? .33 : .17; k.quad([sin(a) * q, .95, cos(a) * q], [sin(b) * p, .95, cos(b) * p], [sin(b) * .07, 2.42, cos(b) * .03], [sin(a) * .07, 2.42, cos(a) * .03], kind ? '#ece7da' : i < 2 ? '#22335f' : i % 2 ? '#e9e4da' : RED, { kind: 'fabric' }); }
  });
}
export function bench(k, x, y, z, rot, w = 1.7, col = WALNUT) { k.at(x, y, z, rot, () => { const m = { kind: 'wood', gloss: .45 }; k.box(0, .42, 0, w, .06, .46, col, { ...m, bottom: true }); k.box(0, .52, .2, w, .42, .05, col, m); for (const s of [-1, 1]) { k.box(s * (w / 2 - .08), 0, 0, .08, .42, .42, col, m); k.box(s * (w / 2 - .04), .48, 0, .07, .2, .42, col, m); } k.block(-w / 2, -.23, w / 2, .23, 0, .9); }); }
export function seat(k, x, y, z, rot, col = INKY) { k.at(x, y, z, rot, () => { const m = { gloss: .45, seg: 1 }; k.cyl(0, 0, 0, .24, .05, .08, '#26221f', { n: 8, kind: 'metal' }); k.box(0, .08, 0, .06, .34, .06, '#26221f', m); k.box(0, .42, 0, .5, .1, .48, col, { ...m, bottom: true }); k.box(0, .54, .23, .5, .48, .09, col, m); for (const s of [-1, 1]) k.box(s * .27, .56, .03, .05, .07, .4, col, m); }); }
export function sconce(k, x, y, z, rot, power = 0) { k.at(x, y, z, rot, () => { k.box(0, -.12, .02, .09, .26, .04, BRASS, { kind: 'metal', gloss: .7 }); k.tube([0, -.04, .03], [0, -.04, .16], .014, BRASS, { kind: 'metal', gloss: .7 }); k.lathe(0, 0, .16, [[.06, -.04], [.12, .13]], '#ffe2b0', { n: 10, glow: 4.5 }); if (power) k.light(0, .22, .3, { power, col: '#ffd9a4', r: .12 }); }); }
export function rope(k, pts, y) { for (const [x, z] of pts) { k.cyl(x, y, z, .15, .13, .03, BRASS, { n: 12, kind: 'metal', gloss: .7 }); k.cyl(x, y + .03, z, .022, .022, .9, BRASS, { n: 7, kind: 'metal', gloss: .7 }); k.sphere(x, y + .95, z, .035, BRASS, { kind: 'metal', gloss: .7, rings: 5 }); } for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; for (let j = 0; j < 6; j++) { const q = t => [a[0] + (b[0] - a[0]) * t, y + .86 - sin(t * PI) * .2, a[1] + (b[1] - a[1]) * t]; k.tube(q(j / 6), q((j + 1) / 6), .018, RED, { n: 5, kind: 'fabric' }); } k.solid(a, b, y, y + .9); } }
export function chandelier(k, x, y, z, drop, r, n, o = {}) {
  const m = { kind: 'metal', gloss: .75 }, c = o.col || BRASS; k.tube([x, y, z], [x, y - drop, z], .018, c, m); k.lathe(x, y - drop - .5, z, [[.02, 0], [.12, .08], [.05, .2], [.09, .34], [.03, .5]], c, { n: 12, smooth: true, ...m });
  for (const [q, R, h, N] of o.tiers || [[0, r, 0, n], [1, r * .6, .32, Math.round(n / 2)]]) for (let i = 0; i < N; i++) { const a = (i + q * .5) / N * TAU, X = x + cos(a) * R, Z = z + sin(a) * R, Y = y - drop - .28 + h; k.tube([x, Y - .1, z], [x + cos(a) * R * .55, Y - .22, z + sin(a) * R * .55], .013, c, { n: 5, ...m }); k.tube([x + cos(a) * R * .55, Y - .22, z + sin(a) * R * .55], [X, Y, Z], .013, c, { n: 5, ...m }); o.globe ? k.sphere(X, Y + .1, Z, .1, '#ffe8c4', { glow: 3.5, rings: 6 }) : (k.cyl(X, Y, Z, .018, .018, .11, '#f6efdc', { n: 6 }), k.sphere(X, Y + .14, Z, .024, '#ffd68f', { glow: 14, rings: 5, n: 6 })); }
  if (o.power) k.light(x, y - drop - .1, z, { power: o.power, col: '#ffdfae', r: r * .6 });
}
export function cod(k, x, y, z, rot, g = 1.55) {
  k.at(x, y, z, rot, () => {
    const q4 = (A, B, C, D, col, o) => k.quad(...[A, B, C, D].map(p => p.map(v => v * g)), col, o), P = [[-.8, .03, .05], [-.72, .09, .11], [-.55, .13, .17], [-.32, .15, .2], [-.05, .145, .19], [.22, .11, .145], [.45, .07, .09], [.62, .035, .055]], N = 14, V = (p, i) => { const a = i / N * TAU; return [p[0], cos(a) * p[2] - (p[0] < -.6 ? .02 : 0), sin(a) * p[1]]; };
    for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < N; i++) { const h = cos((i + .5) / N * TAU), c = h > .45 ? '#7d6a34' : h > -.1 ? '#b0923f' : h > -.5 ? '#d8c07a' : '#efe6c8'; q4(V(P[j], i), V(P[j + 1], i), V(P[j + 1], i + 1), V(P[j], i + 1), c, { gloss: .5, n: [0, cos((i + .5) / N * TAU), sin((i + .5) / N * TAU)] }); }
    const fin = pts => { for (const s of [.006, -.006]) q4(...pts.map(p => [p[0], p[1], (p[2] || 0) + s]), '#8a7434', { n: [0, 0, s > 0 ? 1 : -1], gloss: .3 }); };
    fin([[.58, 0], [.86, -.2], [.8, 0], [.86, .2]]); fin([[-.42, .17], [-.12, .18], [-.08, .3], [-.3, .33]]); fin([[-.02, .17], [.2, .13], [.24, .23], [.04, .28]]); fin([[.27, .1], [.48, .06], [.5, .15], [.32, .2]]); fin([[-.02, -.16], [.2, -.11], [.22, -.22], [.04, -.27]]); fin([[.26, -.1], [.46, -.06], [.48, -.15], [.3, -.18]]);
    for (const s of [-1, 1]) { k.sphere(-.66 * g, .05 * g, s * .1 * g, .026 * g, '#f3ecd6', { rings: 5, gloss: .6 }); k.sphere(-.665 * g, .05 * g, s * .118 * g, .014 * g, '#151210', { rings: 4, gloss: .8 }); q4([-.42, -.04, s * .15], [-.2, -.07, s * .24], [-.18, -.15, s * .24], [-.4, -.1, s * .15], '#8a7434', { n: [0, .3, s] }); } q4([-.8, -.04, .04], [-.8, -.04, -.04], [-.66, -.09, -.05], [-.66, -.09, .05], '#4a2d22', { n: [0, -1, 0] });
    for (const a of [-.45, .3]) k.tube([a * g, .12 * g, 0], [a * g, 3.4, 0], .008, '#2a2622', { n: 4 });
  });
}
export { TRIM, rng };

import { corner, frame, locate, fill, text, slab, tone, quad, rng, SURF } from './corner-parts.js';
import { letters, siren, measure } from './sign-letters.js';
import { awning } from './cambridge-parts.js';

const M = { metal: true }, LINE = [
  ['white', 8, 8, (c, w, h) => fill(c, '#f6f7f2', 0, 0, w, h)], ['green', 8, 8, (c, w, h) => fill(c, '#00754a', 0, 0, w, h)],
  ['inside', 1000, 250, (c, w, h) => {
    const R = rng(8); fill(c, '#a9825a', 0, 0, w, h); for (let x = 0; x < w; x += 25) { fill(c, `rgba(60,34,18,${.06 + R() * .16})`, x, 0, 24, 176); fill(c, 'rgba(40,20,10,.45)', x + 24, 0, 1, 176); } const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(20,10,5,.55)'); g.addColorStop(.35, 'rgba(255,214,150,.1)'); g.addColorStop(1, 'rgba(30,16,8,.35)'); c.fillStyle = g; c.fillRect(0, 0, w, h); fill(c, '#5a4a3c', 0, 206, w, 44);
    for (let i = 0; i < 4; i++) { const x = 250 + i * 104; fill(c, '#16211c', x, 24, 98, 54); fill(c, '#e9efe6', x + 8, 31, 44, 5); for (let j = 0; j < 6; j++) { fill(c, '#cfd8cc', x + 8, 41 + j * 6, 30 + R() * 22, 2.4); fill(c, '#cfd8cc', x + 80, 41 + j * 6, 9, 2.4); } }
    for (let j = 0; j < 2; j++) { fill(c, '#3c2818', 250, 112 + j * 30, 410, 4); for (let x = 254; x < 650; x += 10 + R() * 5) { const t = 12 + R() * 10; fill(c, ['#f3f1e7', '#00754a', '#d8b06a', '#b0482f', '#2a4f58', '#e7dcc3'][R() * 6 | 0], x, 112 + j * 30 - t, 8, t); } }
    for (const [x, q, s] of [[330, '#9a6547', '#1d1a19'], [455, '#e0b08c', '#6a4227'], [590, '#6b432e', '#141110']]) { c.fillStyle = '#1b1f1e'; c.beginPath(); c.moveTo(x - 24, 200); c.quadraticCurveTo(x - 24, 128, x, 126); c.quadraticCurveTo(x + 24, 128, x + 24, 200); c.fill(); fill(c, '#00754a', x - 14, 142, 28, 58); c.fillStyle = s; c.beginPath(); c.arc(x, 108, 15, 0, 7); c.fill(); c.fillStyle = q; c.beginPath(); c.ellipse(x, 112, 11, 13, 0, 0, 7); c.fill(); fill(c, '#1b1f1e', x - 13, 97, 26, 5); }
    fill(c, '#54392a', 236, 172, 440, 50); fill(c, '#e6ddca', 230, 167, 452, 7); fill(c, '#c4cacb', 500, 138, 62, 30); fill(c, '#3b4143', 506, 144, 50, 8); fill(c, '#e9f2f1', 250, 138, 88, 30); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) fill(c, ['#c98d4b', '#8d5a2f', '#e3bf82', '#a8483a'][R() * 4 | 0], 255 + i * 9, 143 + j * 13, 7, 8);
    for (const x of [20, 760]) { fill(c, '#1f3b31', x, 30, 190, 128); c.strokeStyle = '#d9c9a0'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { c.beginPath(); for (let u = 0; u <= 186; u += 6) c.lineTo(x + 2 + u, 48 + i * 15 + Math.sin(u / 24 + i * .8) * 9); c.stroke(); } c.fillStyle = '#c96f3b'; c.beginPath(); c.arc(x + 130, 78, 22, 0, 7); c.fill(); }
    for (const x of [60, 130, 800, 880, 950]) { c.fillStyle = '#2d2622'; c.beginPath(); c.ellipse(x, 192, 22, 6, 0, 0, 7); c.fill(); fill(c, '#2d2622', x - 2, 192, 4, 34); fill(c, '#f3f1e7', x - 4, 180, 8, 11); fill(c, '#00754a', x - 3, 184, 6, 4); }
  }],
  ['hours', 70, 84, (c, w, h) => { fill(c, '#f4f2e8', 0, 0, w, h); c.fillStyle = '#00754a'; c.beginPath(); c.arc(w / 2, 20, 12, 0, 7); c.fill(); text(c, 'OPEN', w / 2, 44, 15, '#1e3932'); for (let i = 0; i < 3; i++) fill(c, '#5d6a64', 14, 56 + i * 8, w - 28, 3); }],
  ['promo', 120, 150, (c, w, h) => { fill(c, '#1e3932', 0, 0, w, h); c.fillStyle = '#f3ead2'; c.beginPath(); c.moveTo(36, 48); c.lineTo(84, 48); c.lineTo(76, 124); c.lineTo(44, 124); c.fill(); fill(c, '#c9824a', 40, 72, 40, 26); fill(c, '#f6f7f2', 32, 40, 56, 9); text(c, 'COLD BREW', w / 2, 20, 18, '#f6f7f2', { max: w - 12 }); }],
  ['menu', 80, 110, (c, w, h) => { fill(c, '#1b211f', 0, 0, w, h); text(c, 'TODAY', w / 2, 20, 18, '#f3ead2'); for (let i = 0; i < 6; i++) fill(c, i % 2 ? '#8fc9a9' : '#e6e2d4', 12, 36 + i * 11, 56 - i % 3 * 12, 3.5); }],
];
const LOOK = { oak: ['#8f6a46', '#6f4f33', '#2a2e2c', '#4a4a47'], dark: ['#2f3532', '#242927', '#1d2120', '#5b5b57'], green: ['#1e4a3a', '#17392d', '#1a2521', '#8a857a'], stone: ['#c9c0ad', '#aaa08c', '#25302b', '#77736a'] };

function shopfront(F, P, { door = [0, .5], look = 'oak', shade = false, top = 3.72, blade = 0, big = true, deep: D = .9, seats = D > .8 }) {
  const { k, g, s, glow, far } = F, [WOOD, DEEP, METAL, BASE] = LOOK[look], n = P.length - 1, dir = i => frame(P[i], P[i + 1]), R = rng(P.length * 7 + Math.round(P[1][0]));
  const Q = P.map((p, i) => { const a = i ? dir(i - 1).n : dir(0).n, b = i < n ? dir(i).n : a, m = [a[0] + b[0], a[1] + b[1]], l = m[0] * m[0] + m[1] * m[1]; return [p[0] + m[0] * 2 * D / l, p[1] + m[1] * 2 * D / l]; }), deck = [...P, ...[...Q].reverse()].reverse(), G0 = .48, G1 = 2.78, SB = 2.9;
  const cheek = [frame(P[0], Q[0]), frame(Q[n], P[n])];
  if (far) { for (let i = 0; i < n; i++) { const f = frame(Q[i], Q[i + 1]); slab(k, f, 0, f.L, 0, SB, -.05, 0, '#39423f'); slab(k, f, 0, f.L, SB, top, -.05, .05, WOOD); } for (const f of cheek) slab(k, f, 0, f.L, 0, top, -.05, 0, WOOD); k.cap(deck, top, '#4b504e'); return; }
  k.cap(deck, .05, '#7d6a54', SURF.PAVING); k.cap(deck, G1 + .06, '#3a332c', 0, true); k.cap(deck, top, '#4b504e', SURF.MEMBRANE);
  for (const f of cheek) { slab(k, f, 0, f.L, 0, top, -.1, 0, WOOD, { rear: true }); if (!k.lod) for (let t = .1; t < f.L; t += .15) slab(k, f, t - .045, t + .045, 0, top - .04, 0, .03, DEEP); slab(k, f, 0, f.L, 0, .42, 0, .045, BASE, { finish: SURF.GRANITE }); }
  for (let i = 0; i < n; i++) {
    const f = frame(Q[i], Q[i + 1]), b = dir(i), here = door[0] === i, dt = here ? door[1] * f.L : -9, N = Math.max(1, Math.round((f.L - .4) / 1.25)), a0 = .2, a1 = f.L - .2, S = (t0, t1, y0, y1, o0 = -.1, o1 = 0, c = METAL, m = M) => slab(k, f, t0, t1, y0, y1, o0, o1, c, m);
    const r = [...s.rect('inside')], u = Math.min(1, b.L / 11), off = (1 - u) * .45, w0 = r[2] - r[0]; s.add([b.at(0, .03, .05), b.at(b.L, .03, .05), b.at(b.L, .03, G1 + .06), b.at(0, .03, G1 + .06)], [b.n[0], 0, b.n[1]], [r[0] + w0 * off, r[1], r[0] + w0 * (off + u), r[3]]);
    for (const [t0, t1] of [[0, a0], [a1, f.L]]) { S(t0, t1, 0, SB, -.2, .03, WOOD, { finish: SURF.PAINT }); S(t0 - .01, t1 + .01, 0, .42, -.2, .06, BASE, { finish: SURF.GRANITE }); }
    for (const [t0, t1] of here ? [[a0, dt - .62], [dt + .62, a1]] : [[a0, a1]]) if (t1 > t0) { S(t0, t1, 0, G0 - .06, -.16, 0, BASE, { finish: SURF.GRANITE, rear: true }); S(t0, t1, G0 - .06, G0, -.14, .03); g.pane([f.at(t0, -.05, G0), f.at(t1, -.05, G0), f.at(t1, -.05, G1), f.at(t0, -.05, G1)], 'shop'); }
    S(a0, a1, G1, SB + .02, -.14, .02); S(a0, a1, 2.3, 2.36, -.09, 0); for (let j = 0; j <= N; j++) { const t = a0 + (a1 - a0) * j / N; if (Math.abs(t - dt) > .7) S(Math.max(a0, t - .03), Math.min(a1, t + .03), G0, G1, -.1, .01); }
    if (here) { for (const e of [-1, 1]) { S(dt + e * .62 - .05, dt + e * .62 + .05, 0, G1, -.14, .03); S(dt + e * .52 - .05, dt + e * .52 + .05, .03, 2.28, -.08, -.02, '#31413a'); } S(dt - .57, dt + .57, .03, .28, -.08, -.02, '#31413a'); S(dt - .57, dt + .57, 2.18, 2.3, -.08, -.02, '#31413a'); g.pane([f.at(dt - .5, -.05, .28), f.at(dt + .5, -.05, .28), f.at(dt + .5, -.05, 2.18), f.at(dt - .5, -.05, 2.18)], 'shop'); S(dt + .36, dt + .4, .85, 1.55, 0, .07, '#cfd3d2'); S(dt + .34, dt + .42, .85, .9, -.04, .07, '#cfd3d2'); S(dt + .34, dt + .42, 1.5, 1.55, -.04, .07, '#cfd3d2'); s.on(f, 'hours', dt - .2, -.035, 1.45, .34); k.cap([f.p(dt - .7, .06), f.p(dt + .7, .06), f.p(dt + .7, .95), f.p(dt - .7, .95)], .022, '#2b2c2a'); S(dt - .62, dt + .62, 0, .05, -.5, .04, '#8b8f8d'); }
    S(0, f.L, SB, top, -.12, 0, DEEP, { finish: SURF.PAINT }); if (!k.lod) for (let t = .07; t < f.L; t += k.mobile ? .28 : .14) S(t - (k.mobile ? .1 : .048), t + (k.mobile ? .1 : .048), SB + .05, top - .05, 0, .035, WOOD, {}); S(-.06, f.L + .06, top - .06, top + .05, -.14, .1); S(0, f.L, SB - .04, SB + .05, -.1, .07);
    const H = .36, W = measure('STARBUCKS', H), full = f.L > W + 1.5, mid = f.L / 2 + (full ? .42 : 0), y = (SB + top) / 2; if (f.L > W + .5) letters(F, f, 'STARBUCKS', mid, y, H, { o0: .035, o1: .1, tile: look === 'stone' ? 'green' : 'white', side: look === 'stone' ? '#0b5b41' : '#dfe3dc' }); if (full && big || f.L <= W + .5) siren(F, f, f.L > W + .5 ? mid - W / 2 - .55 : f.L / 2, y, .36, { o0: .03 });
    if (shade) awning(k, f, .15, f.L - .15, SB - .02, { out: .85, drop: .42, colour: '#14573f' });
    if (k.lod) continue;
    for (let t = .9; t < f.L - .5; t += 1.7) { const q = f.at(t, -D * .47, 0); k.cyl(q[0], q[2], .012, .012, 2.25, G1, '#1b1b1b', { seg: 5, cap: false }); g.crate(q[0], q[2], .24, .24, 2.06, 2.25, [2.6, 2.1, 1.35], { rot: f.rot }); }
    if (!seats) continue; for (const [t0, t1] of here ? [[a0 + .1, dt - .85], [dt + .85, a1 - .1]] : [[a0 + .1, a1 - .1]]) if (t1 - t0 > .8) {
      S(t0, t1, .99, 1.05, -.48, -.13, '#a97d52', { rear: true }); for (let t = t0 + .4, j = 0; t < t1 - .2; t += .72, j++) { const q = f.at(t, -.66, 0); k.cyl(q[0], q[2], .16, .16, .7, .76, '#8a5f3c', { seg: 9 }); k.cyl(q[0], q[2], .025, .025, .05, .7, '#222624', { seg: 6, cap: false, metal: true }); k.cyl(q[0], q[2], .15, .15, .05, .07, '#222624', { seg: 9, metal: true }); if (R() < .75) { const c = f.at(t + .1, -.3, 0); k.cyl(c[0], c[2], .034, .045, 1.05, 1.19, '#f2f1ea', { seg: 8 }); k.cyl(c[0], c[2], .047, .047, 1.19, 1.205, j % 2 ? '#f2f1ea' : '#1d4d3b', { seg: 8 }); k.cyl(c[0], c[2], .041, .043, 1.1, 1.14, '#00754a', { seg: 8, cap: false }); } if (R() < .35) { const c = f.at(t - .12, -.28, 0); k.box(c[0], c[2], .3, .2, 1.05, 1.065, '#b9bec0', { rot: f.rot }); S(t - .27, t + .03, 1.065, 1.26, -.2, -.19, '#b9bec0', { rear: true }); } }
    }
    if (f.L > 4) s.on(f, 'promo', here && door[1] > .5 ? .2 + .55 : f.L - .75, -.035, 1.62, .62); for (const t of [f.L * .25, f.L * .75]) glow.push([...f.at(t, .35, SB - .1), '#ffe0ad']);
  }
  const f = frame(Q[blade < 0 ? n - 1 : 0], Q[blade < 0 ? n : 1]), t = blade < 0 ? f.L - .12 : .12, z = frame(f.p(t, 1.12), f.p(t, .02)), y = top + .55, r = .46; for (const e of [f.at(t, 1, y + r + .06)]) { quad(k, [f.at(t - .02, 0, y + r + .09), f.at(t - .02, 1.05, y + r + .09), f.at(t + .02, 1.05, y + r + .09), f.at(t + .02, 0, y + r + .09)], [tone(k, '#202422')], [0, 1, 0]); slab(k, z, .04, 1.1, y + r + .03, y + r + .09, -.025, .025, '#202422', { metal: true, rear: true }); slab(k, z, 1.02, 1.1, top - .3, y + r + .09, -.04, .04, '#202422', { metal: true, rear: true }); }
  siren(F, z, .55, y, r, { o0: 0, deep: .05 }); siren(F, frame(z.b, z.a), 1.1 - .55, y, r, { o0: 0, deep: .05 });
  if (!k.lod) { const q = frame(Q[door[0]], Q[door[0] + 1]), t = door[1] * q.L + (door[1] > .5 ? -1.25 : 1.25); for (const [a, b] of [[.35, .1], [.35, .6]]) slab(k, q, t - .26, t + .26, .02, .95, b === .1 ? .5 : .78, b === .1 ? .53 : .81, '#4a3526', { rear: true }); s.on(q, 'menu', t, .82, .52, .44); }
}
const sites = [
  { at: 'beacon', name: 'Starbucks, Charles and Beacon', P: [[-110.97, 207.18], [-108.2, 214.7], [-99.58, 212.12]], door: [1, .28], look: 'dark' },
  { at: 'common', name: 'Starbucks, Boylston and Tremont', P: [[88.9, 345.47], [78.7, 344.6]], door: [0, .8], look: 'stone', blade: -1, deep: .5 },
  { at: 'common', name: 'Starbucks, Winter Street', P: [[360.3, -25.92], [352.7, -30.77]], door: [0, .25], look: 'green' },
  { at: 'fenway', name: 'Starbucks, Commonwealth Avenue', P: [[-206.46, -605.91], [-197.57, -604.5]], door: [0, .5], look: 'oak' },
  { at: 'civic', name: 'Starbucks, Federal Street', P: [[-40.6, 528.4], [-39.3, 537.4]], door: [0, .2], look: 'dark' },
  { at: 'civic', name: 'Starbucks, State Street', P: [[94.4, 79.67], [103.2, 77.9]], door: [0, .8], look: 'oak', blade: -1, deep: .5 },
  { at: 'chinatown', name: 'Starbucks, Atlantic Avenue', P: [[254.43, -351.37], [256.48, -359.07]], door: [0, .5], look: 'green' },
  { at: 'kendall', name: 'Starbucks, Broadway', P: [[99.3, -180.2], [103.6, -188.1]], door: [0, .25], look: 'dark' },
  { at: 'civic', name: 'Starbucks, North Market Street', P: [[260.25, -86.2], [261.35, -77.3]], door: [0, .75], look: 'green' },
  { at: 'civic', name: 'Starbucks, International Place', P: [[335, 433.17], [341.3, 439.62]], door: [0, .5], look: 'stone' },
];
export const shopAt = ({ at, name, P, deep: D = .9, draw = null, height = 5.6, key = 'starbucks', signs = LINE, ...more }) => {
  const d = Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]), L = P.map(locate(P[0], d)), n = L.length - 1, ring = [...L, ...L.map((p, i) => { const a = frame(L[Math.max(0, i - 1)], L[Math.max(1, i)]).n, b = frame(L[Math.min(n - 1, i)], L[Math.min(n, i + 1)]).n, m = [a[0] + b[0], a[1] + b[1]], l = m[0] * m[0] + m[1] * m[1]; return [p[0] + m[0] * 2 * D / l, p[1] + m[1] * 2 * D / l]; }).reverse()].reverse();
  return corner({ name, home: at, key, signs, at: P[0], turn: d, outline: [ring], solid: [ring], height, draw: F => { shopfront(F, L, { deep: D, ...more }); draw?.(F, L); }, bulb: .04, pool: 2.4, error: [.12, .7, 2.5] });
};
export { LINE as starbucksSigns };
export const starbucks = sites.map(shopAt);

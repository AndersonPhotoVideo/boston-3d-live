import { SURF, beam, inset, tidy } from './kit.js';
import { frame, slab, quad, tone, awning, cafe, office, lobby } from './cambridge-parts.js';
import { clothes, bar } from './seaport-street-fronts.js';
import { upper, crown, piers, ground } from './summer-street-lofts.js';
import { snug } from './atlantic-towers.js';

const { BRICK, CONCRETE, LIMESTONE } = SURF, BASE = 5.1, STONE = '#c9bb9d', DINE = bar('#ffc98a', '#6b3a2c');
const row = (n, h, more = {}) => ({ n, h, ...more }), mid = f => f.p(f.L / 2);

export const BLOCKS = {
  oliver: { ring: [[339.6, 507.8], [355.3, 527.6], [379, 508.5], [359, 488.2], [351.5, 496.4]], brick: '#a04430', per: 2, glass: '#45525a', frame: '#2f5a4b', fascia: '#3c6e5b', stone: 0, pier: .7, cornice: ['#8d3c2b', 1.5, .8, 2],
    groups: [row(3, 3.75, { win: [.46, .62], arch: .42, sill: 1 }), row(1, 3.75, { win: [.46, .66], arch: .8, rim: 1, band: [.3, .16, STONE] })],
    faces: [{ at: [367.2, 518], bays: 6, units: [[0, 2, DINE, { door: 1 }], [2, 4, cafe], [4, 6, DINE, { door: 5 }]] }, { at: [369, 498.4], bays: 6, units: [[0, 2, DINE, { door: 0 }], [2, 3, lobby('#7d5b43', 0), { door: 2 }], [3, 6, office('#35618a')]] }, { at: [347.5, 517.7], bays: 5, units: [[0, 3, office('#4f7a6a')], [3, 5, cafe, { door: 3 }]] }] },
  wharf402: { ring: [[500.8, 475.9], [510.6, 446.1], [552.7, 454.5], [539.8, 490.2], [520.9, 483.5]], brick: '#8c4536', per: 2, glass: '#5b7f92', frame: '#1f2324', fascia: '#2b2e30', stone: 0, pier: 1, cornice: ['#7a3a2d', 1.1, .7, 2],
    groups: [row(1, 3.5, { per: 1, win: [.8, .62], bars: [3, 1], band: [.36, .26, '#2f3234'] }), row(3, 3.5, { win: [.46, .6], key: 1 })],
    faces: [{ at: [505.7, 461], bays: 7, sign: [['goulston', 5.4, 9.1, 3.1]], entry: [[3, 'round', '#8f4a3a']], units: [[0, 3, office('#35618a')], [3, 4, lobby('#7d5b43', 0), { door: 3 }], [4, 7, office('#4f7a6a')]] }, { at: [531.6, 450.3], bays: 9, units: [[0, 4, office('#35618a')], [4, 5, lobby('#8f6844', 0), { door: 4 }], [5, 9, office('#4f7a6a')]] }],
    after(k, o) { const a = inset(tidy(o.ring), .5), b = inset(tidy(o.ring), 3.4); k.loft(a, o.top, b, o.top + 4.1, '#54788a'); k.cap(b, o.top + 4.1, '#7e837f'); if (k.lod) return; tidy(o.ring).forEach((p, i, r) => { const q = r[(i + 1) % r.length], f = frame(p, q), n = Math.round(f.L / 2.1); for (let j = 1; j < n; j++) { const t = .6 + (f.L - 1.2) * j / n, u = 3.4 + (f.L - 6.8) * j / n; beam(k, f.at(t, -.46, o.top), f.at(u, -3.36, o.top + 4.12), .09, '#33444c'); } }); } },
  panera: { ring: [[396.6, 329.2], [408.6, 304], [423.4, 310.8], [423.4, 325.9], [419.2, 341.3], [385.5, 350.1], [382.2, 337.9], [393.8, 334.3]], brick: '#87402f', per: 2, glass: '#567384', frame: '#4b3d33', fascia: 0, stone: 1, pier: .9, cornice: ['#a79a84', 1.3, .7, 2],
    groups: [row(1, 3.6, { win: [.5, .62], bars: [1, 1], band: [.5, .2, STONE] }), row(3, 3.6, { win: [.5, .6], bars: [1, 1], sill: 1 }), row(1, 3.6, { win: [.5, .6], band: [.36, .2, STONE] })],
    faces: [{ at: [423.4, 318.3], bays: 3, sign: [['panera', 1.5, 4.64, 4.6]], units: [[0, 3, cafe, { door: 1 }]] }, { at: [421.3, 333.6], bays: 3, units: [[0, 2, cafe, { door: 1 }], [2, 3, lobby('#7d5b43', 0), { door: 2 }]] }, { at: [416, 307.4], bays: 3, units: [[0, 1, cafe], [1, 2, cafe, { door: 1 }], [2, 3, cafe]] }, { at: [402.3, 345.7], bays: 7, units: [[0, 2, clothes(), { door: 1 }], [2, 4, lobby('#8f6844', 1), { door: 3 }], [4, 7, office('#35618a'), { door: 5 }]] }],
    after(k, o) { const r = inset(tidy(o.ring), 3); k.prism(r, o.top, o.top + 3.8, { wall: '#3a4a57', glass: '#5d8296', refl: .6, bay: 2.4, floor: 3.8, win: [.84, .7], recess: .14, bars: [1, 0] }, '#85827b'); for (const q of o.faces.slice(0, 3)) { const f = edgeAt(o, q.at), W = f.L / q.bays; for (let i = 0; i < q.bays; i++) awning(k, f, i * W + .6, (i + 1) * W - .6, 4, { out: 1.3, drop: .95, colour: i % 2 ? '#c9a24e' : '#8d7a63', base: .26, valance: .3 }); } } },
  canopy: { ring: [[37.3, -221.9], [49.6, -232], [65, -222.7], [90.4, -191.5], [89.5, -189.8], [94, -187.1], [101.9, -200.2], [117.4, -190.8], [99.7, -160.3], [71.2, -181.4]], brick: '#97523c', per: 1, glass: '#5b7884', frame: '#1d2022', fascia: '#1f2325', stone: 0, pier: .9, cornice: ['#26292b', .9, .35, 2],
    groups: [row(4, 3.55, { win: [.62, .66], bars: [1, 0], lintel: '#7f4231' }), row(1, 3.55, { win: [.62, .62], bars: [1, 0] })],
    faces: [{ at: [109.6, -195.5], bays: 5, sign: [['canopy', 1.5, 4.64, 3.2]], units: [[0, 2, DINE, { door: 1 }], [2, 3, lobby('#8f6844', 1)], [3, 5, DINE, { door: 3 }]] }, { at: [108.5, -175.5], bays: 9, units: [[0, 3, DINE, { door: 2 }], [3, 6, cafe, { door: 4 }], [6, 9, clothes(), { door: 7 }]] }, { at: [85.5, -170.8], bays: 9, units: [[0, 3, cafe, { door: 1 }], [3, 6, office('#35618a')], [6, 9, DINE, { door: 8 }]] }, { at: [57.3, -227.3], bays: 5, units: [[0, 3, lobby('#8f6844', 2), { door: 1 }], [3, 5, cafe, { door: 4 }]] }, { at: [43.4, -227], bays: 5, units: [[0, 2, office('#4f7a6a')], [2, 3, lobby('#8f6844', 0), { door: 2 }], [3, 5, cafe]] }, { at: [54.2, -201.6], bays: 13, units: [[0, 4, DINE, { door: 2 }], [4, 9, office('#4f7a6a'), { door: 6 }], [9, 13, cafe, { door: 11 }]] }],
    after(k, o) { for (const q of o.faces) { const f = edgeAt(o, q.at); slab(k, f, 0, f.L, 4.25, 4.95, 0, 1.5, '#202426'); if (!k.lod) for (let t = .6; t < f.L; t += 1.2) slab(k, f, t - .04, t + .04, 4.25, 4.95, 1.5, 1.56, '#34393b'); } const r = inset(tidy(o.ring), 5); if (r.length > 3) k.prism([[100, -192], [111, -186], [102, -170], [92, -177]], o.top, o.top + 4, { wall: '#2b2f31', glass: '#54707c', refl: .6, bay: 2.6, floor: 4, win: [.8, .7], recess: .14, bars: [1, 0] }, '#6f716d'); } },
};
const edgeAt = (o, [x, z]) => tidy(o.ring).map((p, i, r) => frame(p, r[(i + 1) % r.length])).reduce((a, f) => { const d = g => Math.hypot(mid(g)[0] - x, mid(g)[1] - z); return d(f) < d(a) ? f : a; });
Object.values(BLOCKS).forEach((o, i) => { o.seed = 60 + i; o.top = BASE + o.groups.reduce((s, g) => s + g.n * g.h, 0) + o.cornice[1]; for (const q of o.faces) q.units = q.units.map(([a, b, theme, more]) => [a, b, snug(theme), more]); });

export function brick(F, S, o) {
  const { k } = F, r = tidy(o.ring), n = r.length, body = o.top - o.cornice[1], chosen = o.faces.map(q => [edgeAt(o, q.at), q]);
  k.prism(r, -.17, 0, '#7d766c', false);
  r.forEach((p, i) => {
    const f = frame(p, r[(i + 1) % n]), q = chosen.find(([g]) => g.a[0] === f.a[0] && g.a[1] === f.a[1])?.[1];
    if (!q) { k.wall(f.a, f.b, 0, body, f.L > 5 ? { wall: o.brick, finish: BRICK, glass: o.glass, refl: .45, bay: 3.4, floor: 3.9, win: [.4, .5], recess: .26, bars: [1, 1] } : { wall: o.brick, finish: BRICK, blank: true }, 0, o.seed); crown(k, f, o, body, 0, 0); return; }
    const front = g => chosen.some(([c]) => c.a[0] === g[0] && c.a[1] === g[1]), own = { ...o, sign: [], open: [front(r[(i + n - 1) % n]), front(r[(i + 1) % n])], ...q }, y = upper(k, f, own, q.bays); if (k.lod < 2) piers(k, f, own, q.bays, y, BASE, false); ground(F, S, f, own, true); crown(k, f, own, y, .2, .2);
  });
  k.roof(r, o.top, { floor: ['#8d8a84', '#a7a49c', '#77736c'][o.seed % 3], wall: o.brick, height: .8, finish: BRICK, coping: '#b9ae98' });
  o.after?.(k, o, S);
}

export const GABLE = [[272.6, -179], [280.3, -190.2], [296, -179.5], [288.2, -168.3]], PAINTED = [[271.5, -188.8], [267.4, -182.6], [251.2, -193.6], [255.3, -199.8]];
const pane = (k, f, t, y, w, h, frameColour = '#2b2f31', glass = '#4f6672') => { slab(k, f, t - w / 2 - .12, t + w / 2 + .12, y - .16, y, 0, .14, STONE, { finish: LIMESTONE }); slab(k, f, t - w / 2, t + w / 2, y, y + h, 0, .06, frameColour); if (k.lod > 1) return; for (const e of [-1, 1]) slab(k, f, t + e * w / 4 - w / 4 + .07, t + e * w / 4 + w / 4 - .05, y + .07, y + h - .07, .06, .075, glass, { metal: true }); };
export function gable(k) {
  const brickRed = '#94503a', eave = 13.4, peak = 20.2, r = tidy(GABLE), A = [272.6, -179], B = [288.2, -168.3], fs = r.map((p, i) => frame(p, r[(i + 1) % 4]));
  k.prism(r, -.17, 0, '#7d766c', false);
  const ends = fs.filter(f => Math.abs(f.L - 18.9) < .4), longs = fs.filter(f => !ends.includes(f)), N = f => [f.n[0], 0, f.n[1]];
  for (const f of longs) { k.wall(f.a, f.b, 4.2, eave, { wall: brickRed, finish: BRICK, glass: '#4b5c64', refl: .5, bay: f.L / 5, floor: 3.07, win: [.42, .58], recess: .28, bars: [1, 1] }, 0, 3); k.wall(f.a, f.b, 0, 4.2, { wall: '#a39d92', finish: CONCRETE, glass: '#3a464b', refl: .5, bay: f.L / 5, floor: 4.2, win: [.72, .76], recess: .4, bars: [1, 1] }, 0, 4); slab(k, f, -.1, f.L + .1, 4.1, 4.5, 0, .2, '#b7b0a3', { finish: LIMESTONE }); slab(k, f, -.1, f.L + .1, eave - .4, eave, 0, .35, '#7c4331', { finish: BRICK }); }
  for (const f of ends) {
    k.wall(f.a, f.b, 0, eave, { wall: brickRed, finish: BRICK, blank: true }); quad(k, [f.at(0, 0, eave), f.at(f.L, 0, eave), f.at(f.L / 2, 0, peak)], [tone(k, brickRed)], N(f), BRICK);
    for (const e of [0, 1]) { const P = (t, y, o) => f.at(e ? f.L - t : t, o, y); quad(k, [P(-.1, eave - .1, .22), P(f.L / 2, peak, .22), P(f.L / 2, peak + .4, .22), P(-.1, eave + .3, .22)], [tone(k, '#b7ab96')], N(f), LIMESTONE); }
    if (f.n[1] < 0 && f.n[0] > 0 && Math.hypot(mid(f)[0] - 280.4, mid(f)[1] + 173.6) > 4) continue;
    if (Math.hypot(mid(f)[0] - 280.4, mid(f)[1] + 173.6) > 4) continue;
    const s = Math.hypot(f.a[0] - A[0], f.a[1] - A[1]) < 1 ? 1 : -1, T = t => s > 0 ? t : f.L - t, c = f.L / 2;
    for (const y of [3.2, 6.3, 9.4, 12.4]) slab(k, f, 0, f.L, y, y + .2, 0, .06, '#8a4733', { finish: BRICK });
    if (k.lod > 1) continue;
    for (const [t, y, w, h] of [[8.6, 4, 1.25, 1.5], [8.4, 7.2, 1.25, 1.35], [8.2, 10.2, 1.25, 1.3], [8, 13.4, 1.25, 1.25]]) pane(k, f, T(t), y, w, h);
    for (const [t, y] of [[10.9, 4], [10.7, 7], [10.4, 10], [10.2, 13.2]]) for (const e of [-.2, .2]) slab(k, f, T(t) + e - .09, T(t) + e + .09, y, y + 1.5, 0, .03, '#3a211b');
    slab(k, f, T(12.9) - .6, T(12.9) + .6, .1, 2.35, 0, .08, '#4c3a2c'); slab(k, f, T(12.9) - .75, T(12.9) + .75, 2.35, 2.6, 0, .12, '#8a4733', { finish: BRICK });
    const n = k.lod ? 8 : 16, arc = (a, g) => [c + Math.cos(a) * (6.9 + g), 9.4 + Math.sin(a) * (7.2 + g)];
    for (let i = 0; i < n; i++) { const [a, b] = [i / n * Math.PI, (i + 1) / n * Math.PI], q = [arc(a, 0), arc(b, 0), arc(b, .5), arc(a, .5)]; quad(k, q.map(([t, y]) => f.at(t, .07, y)), [tone(k, '#7c3c2b', i % 2 ? .95 : 1.05)], N(f), BRICK); }
    for (const e of [-1, 1]) slab(k, f, c + e * 7.15 - .25, c + e * 7.15 + .25, 6.5, 9.4, 0, .07, '#7c3c2b', { finish: BRICK });
    for (const [t, y] of [[2, 3], [5, 3], [14, 3], [17, 3], [2, 6.1], [16.9, 6.1], [3, 9.2], [15.9, 9.2]]) k.box(...f.p(t, .04), .3, .3, y - .15, y + .15, '#2a2423', { rot: f.rot });
  }
  const [f] = ends, back = ends[1], top1 = f.at(f.L / 2, .1, peak + .1), top2 = back.at(back.L / 2, .1, peak + .1);
  for (const e of [0, 1]) { const a = f.at(e ? f.L + .15 : -.15, .1, eave + .05), b = back.at(e ? -.15 : back.L + .15, .1, eave + .05), m = f.u.map(v => v * (e ? 1 : -1)); quad(k, e ? [a, b, top2, top1] : [b, a, top1, top2], [tone(k, '#55575a')], [m[0] * .6, .8, m[1] * .6], SURF.NONE); if (!k.lod) for (const v of [.3, .7]) { const q = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * v + (top1[i] + (top2[i] - top1[i]) * v - a[i] - (b[i] - a[i]) * v) * .42); k.box(q[0], q[2], 1.3, 1.1, q[1] - .1, q[1] + .55, '#7f9aa6', { rot: f.rot, metal: true }); } }
}
export function painted(k) {
  const r = tidy(PAINTED), low = '#56636c', high = '#8b9ba5', top = 12.5; k.prism(r, -.17, 0, '#7d766c', false);
  r.forEach((p, i) => {
    const f = frame(p, r[(i + 1) % 4]), street = Math.hypot(mid(f)[0] - 259.3, mid(f)[1] + 188.1) < 2;
    k.wall(f.a, f.b, 0, 4, { wall: low, finish: BRICK, blank: true }); k.wall(f.a, f.b, 4, top, street || f.L > 12 ? { wall: high, finish: BRICK, blank: true } : { wall: high, finish: BRICK, glass: '#4b5c64', refl: .5, bay: f.L / 3, floor: 2.83, win: [.4, .56], recess: .22, bars: [1, 1] }, 0, 5);
    slab(k, f, -.05, f.L + .05, 3.9, 4.1, 0, .1, '#6d7b85'); slab(k, f, -.1, f.L + .1, top - .5, top, 0, .22, '#77868f'); if (!street || k.lod > 1) return;
    for (const t of [3, 8, 11, 16.4]) for (const y of [5.4, 9]) if (!(t === 8 && y > 6)) pane(k, f, t, y, 1.1, 1.3, '#3a4650'); pane(k, f, 5.4, 1.3, 1.6, 1.4, '#3a4650'); slab(k, f, 13.6, 14.9, .1, 2.5, 0, .08, '#27333b');
  });
  k.roof(r, top, { floor: '#a7a49c', wall: high, height: .6, finish: BRICK, coping: '#b6bec2' });
}

import { SURF, tidy } from './kit.js';
import { plan, front, slab, pane, face, letters, flag } from './shop-parts.js';
import { archway } from './arch-parts.js';

const ROWS = [[[511.9, -2.8], 227.7, 17.05], [[553.4, 18.9], 226.5, 17.4]], U = [.4914, -.8709], V = [.8709, .4914];
const EXCHANGE = [[650.9, -205.1], [646.1, -207.8], [656.4, -226.0], [682.3, -211.5], [672.0, -193.3], [667.9, -195.6], [666.1, -192.4], [649.1, -202.0]];
const cream = '#cfc4ab', trim = '#dcd3bf', brick = '#8a5545', copper = '#6f9a8b', dark = '#2f3a40';
const LOW = 4.7, TOP = 13, CAP = 15.6;
const store = { wall: brick, finish: SURF.BRICK, glass: '#39444a', refl: .25, bay: 6.2, floor: LOW, win: [.62, .74], recess: .3, bars: [3, 1] };
const upper = { wall: cream, finish: SURF.LIMESTONE, glass: '#3a464d', refl: .35, bay: 6.2, floor: 4.15, win: [.66, .56], recess: .25, bars: [2, 0] };
const passage = { wall: '#4a4239', glass: '#2c363c', refl: .35, bay: 1.3, floor: 2.2, win: [.88, .9], recess: .06, bars: [0, 0] };

function row(k, origin, L, W) {
  const p = plan(origin, U, V), out = (a, b, d) => { const f = p.side(a, b), o = p.dir(...d); return f.n[0] * o[0] + f.n[1] * o[1] > 0 ? f : p.side(b, a); };
  const sides = [out([0, 0], [L, 0], [0, -1]), out([0, W], [L, W], [0, 1])], ends = [out([0, 0], [0, W], [-1, 0]), out([L, 0], [L, W], [1, 0])];
  for (const f of sides) {
    const m = f.L / 2, gate = 7;
    for (const [a, b] of [[0, m - gate], [m + gate, f.L]]) {
      k.wall(f.at(a), f.at(b), 0, LOW, store); k.wall(f.at(a), f.at(b), LOW, TOP, upper);
      if (k.lod < 2) {
        slab(k, f, a, b, 0, .16, LOW - .2, LOW + .25, trim, { bottom: true }); slab(k, f, a, b, 0, .1, 8.75, 8.95, trim);
        for (let s = a + (b - a) / 16; s < b; s += (b - a) / 8) slab(k, f, s - .55, s + .55, 0, .2, 0, TOP, brick, { finish: SURF.BRICK });
        if (!k.lod) for (let s = a + 9; s < b - 6; s += 24.8) slab(k, f, s - 6, s + 6, .2, 2.4, 3.95, 4.15, '#4f5a58', { bottom: true });
      }
    }
    archway(k, f, m - gate, m + gate, 0, TOP + .8, { w: 6.4, spring: 4.6, rise: 3.2, depth: 1.1, colour: cream, finish: SURF.LIMESTONE, seg: 12, fill: passage, soffit: brick, rim: { w: .9, out: .16, colour: brick } });
    if (k.lod < 2) for (const s of [m - gate, m + gate - 1.6]) slab(k, f, s, s + 1.6, 0, .3, 0, TOP + .8, brick, { finish: SURF.BRICK });
  }
  for (const f of ends) {
    k.wall(f.a, f.b, 0, TOP, { wall: brick, finish: SURF.BRICK, blank: true });
    pane(k, f, 3.4, f.L - 3.4, LOW + .3, TOP - .5, cream, { d: .06, finish: SURF.LIMESTONE });
    if (k.lod < 2) {
      for (const s of [f.L / 2 - 3.2, f.L / 2, f.L / 2 + 3.2]) { for (const y of [5.7, 9.3]) { pane(k, f, s - .95, s + .95, y, y + 2.2, dark, { d: .1 }); if (!k.lod) { slab(k, f, s - .05, s + .05, .1, .15, y, y + 2.2, trim); slab(k, f, s - 1.1, s + 1.1, .06, .2, y - .2, y, trim); } } }
      pane(k, f, f.L / 2 - 2, f.L / 2 + 2, 0, 3.6, '#4d5a57', { d: .06 }); slab(k, f, 0, f.L, 0, .18, LOW - .2, LOW + .25, trim, { bottom: true });
    }
    const P = (s, y, d) => { const [x, z] = f.at(s, d); return [x, y, z]; };
    k.poly([P(0, CAP, -.7), P(f.L, CAP, -.7), P(f.L / 2, CAP + 1.3, -.7)], copper, SURF.COPPER, [f.n[0], 0, f.n[1]]);
    k.poly([P(0, CAP, -.72), P(f.L, CAP, -.72), P(f.L / 2, CAP + 1.3, -.72)], copper, SURF.COPPER, [-f.n[0], 0, -f.n[1]]);
  }
  const box = (g, y0, y1, c, o) => p.box(k, -g, L + g, -g, W + g, y0, y1, c, o);
  box(.45, TOP, TOP + .45, trim, { bottom: true, finish: SURF.LIMESTONE });
  k.prism([p.at(.7, .7), p.at(L - .7, .7), p.at(L - .7, W - .7), p.at(.7, W - .7)], TOP + .45, CAP, k.lod ? copper : { wall: copper, finish: SURF.COPPER, blank: true }, '#b9b8b1');
  if (k.lod < 2) { box(-.5, CAP, CAP + .12, '#7fa899', {}); p.box(k, 1.4, L - 1.4, 1.4, W - 1.4, CAP + .12, CAP + .16, '#b9b8b1', {}); for (let u = 20; u < L - 10; u += 27) p.box(k, u, u + 5, W / 2 - 2, W / 2 + 2, CAP, CAP + 1.9, '#9da19d'); }
}
function rows(k) {
  for (const r of ROWS) row(k, ...r);
  if (k.lod === 2) return;
  const p = plan(ROWS[0][0], U, V), f = p.side([0, 17.05], [0, 0]), g = f.n[0] * -U[0] + f.n[1] * -U[1] > 0 ? f : p.side([0, 0], [0, 17.05]);
  face(k, g, g.L / 2, LOW - .95, .1, 8, .72, letters('BOSTON FISH PIER', '#f0e6cf', { font: '700 # Georgia, serif', stretch: 2, back: '#23404f' }));
  for (const d of [2, 8.5, 15]) { const [x, z] = g.at(d, .7); k.cyl(x, z, .1, .06, 0, 20, '#e6e6e2', { seg: 6 }); }
}
function exchange(k) {
  const r = tidy(EXCHANGE), list = r.map((q, i) => front(q, r[(i + 1) % r.length])), H = 13.4, gate = list.reduce((a, f) => Math.abs(f.L - 19.5) < Math.abs(a.L - 19.5) && f.n[1] > 0 ? f : a, list[0]);
  for (const f of list) {
    if (f === gate) {
      const m = f.L / 2;
      archway(k, f, m - 5, m + 5, 0, H, { w: 5.6, spring: 5, rise: 2.8, depth: 1.2, colour: cream, finish: SURF.LIMESTONE, seg: 14, fill: passage, soffit: brick, rim: { w: 1.1, out: .2, colour: brick } });
      for (const [a, b] of [[0, m - 5], [m + 5, f.L]]) { k.wall(f.at(a), f.at(b), 0, 3.4, { wall: brick, finish: SURF.BRICK, blank: true }); k.wall(f.at(a), f.at(b), 3.4, H, { ...upper, bay: 4.6, floor: 5, win: [.4, .5], bars: [1, 1] }); }
      if (k.lod < 2) for (const s of [0, f.L - 1.4]) slab(k, f, s, s + 1.4, 0, .2, 0, H, brick, { finish: SURF.BRICK });
      continue;
    }
    k.wall(f.a, f.b, 0, 3.4, { wall: brick, finish: SURF.BRICK, blank: true });
    k.wall(f.a, f.b, 3.4, H, f.L < 5 ? { wall: brick, finish: SURF.BRICK, blank: true } : { ...upper, bay: 5, floor: 5, win: [.5, .55], bars: [1, 1] });
  }
  k.sweep(r, H, [[0, -.5], [.5, -.2], [.5, .2], [0, .2]], trim, { finish: SURF.LIMESTONE });
  k.roof(r, H, { floor: '#b9b8b1', wall: copper, height: 1.6, finish: SURF.COPPER, coping: copper });
  const P = (s, y, d) => { const [x, z] = gate.at(s, d); return [x, y, z]; }, m = gate.L / 2;
  k.poly([P(m - 6, H + 1.6, 0), P(m + 6, H + 1.6, 0), P(m, H + 3.2, 0)], copper, SURF.COPPER, [gate.n[0], 0, gate.n[1]]);
  k.poly([P(m - 6, H + 1.6, -.1), P(m + 6, H + 1.6, -.1), P(m, H + 3.2, -.1)], copper, SURF.COPPER, [-gate.n[0], 0, -gate.n[1]]);
  if (k.lod < 2) { const [x, z] = gate.at(m, -1.4); k.cyl(x, z, .11, .07, H, H + 14, '#dcdcd8', { seg: 6 }); flag(k, gate, m, -1.35, H + 13.6, 1.8, 3); }
}
const hold = ([o, L, W]) => { const p = plan(o, U, V); return [p.at(0, 0), p.at(L, 0), p.at(L, W), p.at(0, W)]; };
export const fishPier = [
  { name: 'Boston Fish Pier', home: 'seaport', wide: true, ghost: true, outline: ROWS.map(hold), height: 20, error: [.15, .8, 3], build: rows },
  { name: 'Exchange Conference Center', home: 'seaport', wide: true, ghost: true, outline: [EXCHANGE], height: 28, error: [.15, .8, 3], build: exchange },
];

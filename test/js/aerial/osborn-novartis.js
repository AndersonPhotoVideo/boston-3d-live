import { SURF, inset, rng } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { units, plant } from './westend-parts.js';
import { around, landmark } from './osborn-parts.js';

const LOW = [[-615.2, 103.1], [-571.1, 137.9], [-544.7, 122.85], [-535.9, 34.7], [-568, 31.5], [-576.8, 92.1], [-613.4, 87.8]], BEND = [4.5, 4.5, 4.5, 2, 0, 0, 3];
const SHAPE = [[-615.2, 103.1], [-575.4, 134.5], [-572.7, 135.8], [-569.9, 136.2], [-567.2, 135.7], [-547.1, 124.2], [-545.5, 122.7], [-544.5, 120.5], [-535.9, 34.7], [-562.1, 31.9], [-568, 31.5], [-569.4, 31.9], [-570.7, 32.9], [-576.8, 92.1], [-613.4, 87.8]];
const TOWER = [[-577.8, 104.9], [-552.7, 107.1], [-545.4, 33.7], [-569.4, 31.2]];
const STONE = '#dddcd6', GLASS = '#4b6470', FOOT = 4.9, LIFT = 16.8, LID = 19.3, ROOF = 20.5, TOP = 39.6;

const grow = (ring, d) => ring.map((p, i) => {
  const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length], side = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l]; }, m = side(a, p), n = side(p, b), w = 1 + m[0] * n[0] + m[1] * n[1];
  return [p[0] + (m[0] + n[0]) * d / w, p[1] + (m[1] + n[1]) * d / w];
});
const bend = (ring, radii, n) => ring.flatMap((p, i) => {
  const r = radii[i]; if (!r) return [p];
  const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], A = Math.hypot(...u), B = Math.hypot(...v), c = Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / A / B)), d = Math.min(A * .45, B * .45, r / Math.tan(Math.acos(c) / 2)), s = [p[0] + u[0] / A * d, p[1] + u[1] / A * d], e = [p[0] + v[0] / B * d, p[1] + v[1] / B * d];
  return Array.from({ length: n + 1 }, (_, j) => { const t = j / n, x = (1 - t) ** 2, y = 2 * t * (1 - t), z = t * t; return [s[0] * x + p[0] * y + e[0] * z, s[1] * x + p[1] * y + e[1] * z]; });
});
const shell = (k, d, n = k.lod > 1 ? 2 : k.lod || k.mobile ? 3 : 4) => bend(grow(LOW, d), BEND.map(r => r && Math.max(.6, r + d)), n);

function route(points) {
  const legs = []; let at = 0;
  for (let i = 1; i < points.length; i++) { const f = frame(points[i - 1], points[i]); legs.push({ f, s0: at, s1: at + f.L }); at += f.L; }
  return { legs, L: at, cut(a, b, put) { for (const { f, s0, s1 } of legs) { const p = Math.max(a, s0), q = Math.min(b, s1); if (q - p > .02) put(f, p - s0, q - s0, p <= a + .001, q >= b - .001); } } };
}

function screen(k, way, base) {
  const R = rng(211), S = rng(97), rows = [], stone = tone(k, STONE), low = tone(k, STONE, .82);
  for (let y = FOOT + .3; y < LIFT - .75;) { const h = .36 + R() * .32; rows.push([y, y + h]); y += h + .24 + R() * .12; }
  const face = (f, a, b, y0, y1, o, c, e = c) => quad(k, [f.at(a, o, y0), f.at(b, o, y0), f.at(b, o, y1), f.at(a, o, y1)], [c, c, e, e], [f.n[0], 0, f.n[1]], SURF.LIMESTONE);
  if (k.lod > 1) { for (const { f, s0 } of way.legs) k.wall(f.a, f.b, base(s0 + f.L / 2), LIFT, { wall: STONE, glass: '#566066', refl: .2, bay: 3.1, floor: 1.1, win: [.46, .36], recess: .1, bars: [0, 0], finish: SURF.LIMESTONE }, 0, 3); return; }
  const near = !k.lod, deep = .3, steps = [0, ...base.stops, way.L];
  if (near) { for (const { f, s0 } of way.legs) k.wall(f.p(0, -deep), f.p(f.L, -deep), base(s0 + f.L / 2), LIFT, { wall: '#3d474c', glass: '#3f5059', refl: .4, bay: 2.2, floor: 3.9, win: [.94, .92], recess: .05, bars: [0, 0], metal: .4 }, 0, 3); }
  else for (let i = 1; i < steps.length; i++) way.cut(steps[i - 1], steps[i], (f, a, b) => face(f, a, b, base((steps[i - 1] + steps[i]) / 2), LIFT, 0, low, stone));
  const shades = ['#3c464b', '#4c575c', '#5d686c', '#465156'];
  for (let i = 1; i < steps.length; i++) {
    const s0 = steps[i - 1], s1 = steps[i], y0 = base((s0 + s1) / 2), list = rows.filter(r => r[0] > y0 + .15);
    let under = y0;
    for (const [p, q] of list) {
      if (near) way.cut(s0, s1, (f, a, b) => slab(k, f, a, b, under, p, -deep, 0, STONE, { finish: SURF.LIMESTONE, left: false, right: false, top: true, bottom: true, lo: 1, hi: 1, under: .5 }));
      under = q;
      const gap = 2.1;
      let s = s0 + .3 + R() * 1.2, from = s0;
      while (s < s1 - .5) {
        const w = .5 + R() * R() * 2, e = Math.min(s1 - .3, s + w);
        if (near) way.cut(from, s, (f, a, b, l, r) => slab(k, f, a, b, p, q, -deep, 0, STONE, { finish: SURF.LIMESTONE, left: l, right: r, top: false, bottom: false, lo: 1, hi: 1 }));
        else way.cut(s, e, (f, a, b) => face(f, a, b, p, q, .03, tone(k, shades[Math.floor(S() * 4)])));
        from = e; s = e + .4 + R() * gap;
      }
      if (near) way.cut(from, s1, (f, a, b, l, r) => slab(k, f, a, b, p, q, -deep, 0, STONE, { finish: SURF.LIMESTONE, left: l, right: r, top: false, bottom: false, lo: 1, hi: 1 }));
    }
    way.cut(s0, s1, (f, a, b) => slab(k, f, a, b, near ? under : LIFT - .3, LIFT, -deep, near ? 0 : .03, STONE, { finish: SURF.LIMESTONE, left: false, right: false, lo: 1 }));
  }
}

function low(k) {
  const ring = shell(k, 0), eave = shell(k, 2), drip = shell(k, 2.15), n = ring.length, far = k.lod > 1;
  const turn = far ? 3 : k.lod || k.mobile ? 4 : 5, tail = [...ring.slice(-turn), ...ring.slice(0, n - turn)], open = tail.slice(0, n - 2), way = route(open), total = way.L;
  const west = way.legs.filter(l => l.f.a[0] < -610 && l.f.L < 20).reduce((a, l) => Math.max(a, l.s1), 0), south = way.legs.find(l => l.f.L > 60), two = south.s0 + 52, solid = [south.s0 + 27, two];
  const base = s => s > two ? 9.4 : FOOT; base.stops = [two];
  screen(k, way, base);
  for (const { f } of way.legs) k.wall(f.p(0, -.25), f.p(f.L, -.25), LIFT, LID, { wall: '#aeb7ba', glass: '#5f8ba3', refl: .6, bay: 1.7, floor: LID - LIFT, win: [.95, .9], recess: .05, bars: [0, 0], metal: .5 }, 0, 5);
  const rest = frame(open[open.length - 1], tail[n - 1]); for (const f of [frame(open[open.length - 1], tail[n - 2]), frame(tail[n - 2], tail[n - 1]), frame(tail[n - 1], tail[0])]) if (f.L > .1) k.wall(f.a, f.b, 0, LID, { wall: '#cfd0cc', glass: GLASS, refl: .45, bay: 3, floor: 4.8, win: [.7, .5], recess: .12, bars: [1, 0] }, 0, 7);
  const passage = west + 12, start = way.legs[0].s0;
  way.cut(passage, total, (f, a, b) => {
    const s = way.legs.find(l => l.f === f).s0;
    for (const [p, q, kind] of [[passage, solid[0], 'glass'], [solid[0], solid[1], 'stone'], [solid[1], two, 'glass'], [two, total, 'tall']]) {
      const x = Math.max(a, p - s), y = Math.min(b, q - s); if (y - x < .05) continue;
      if (kind === 'stone') { slab(k, f, x, y, 0, FOOT, -.5, 0, '#e2dfd6', { finish: SURF.COURSED, top: false }); continue; }
      const h = kind === 'tall' ? 9.4 : FOOT, o = kind === 'tall' ? -.12 : -.9;
      k.wall(f.p(x, o), f.p(y, o), 0, h, { wall: '#9aa4a7', glass: GLASS, refl: .42, bay: (y - x) / Math.max(1, Math.round((y - x) / 1.9)), floor: kind === 'tall' ? 4.7 : h, win: [.96, .94], recess: .05, bars: [0, 1], metal: .5 }, 0, 9);
      if (far) continue;
      if (kind === 'tall') slab(k, f, x, y, 4.35, 5.05, o, .04, '#a9b2b4', { finish: SURF.IRON, left: false, right: false });
      else { quad(k, [f.at(x, o, h), f.at(y, o, h), f.at(y, 0, h), f.at(x, 0, h)], [tone(k, '#c8c7c1')], [0, -1, 0], SURF.NONE); slab(k, f, x, y, 0, .3, o, o + .12, '#8c9193', { finish: SURF.IRON, left: false, right: false }); slab(k, f, x, y, 3.3, 3.45, o, o + .1, '#aab3b6', { finish: SURF.IRON, left: false, right: false }); }
    }
  });
  for (const t of [solid[0] + .3]) way.cut(t - .3, t, (f, a, b) => slab(k, f, a, b, 0, FOOT, -.9, 0, '#e2dfd6', { finish: SURF.COURSED, top: false }));
  const way2 = [way.legs.find(l => l.s1 >= passage)], p = way2[0], t = passage - p.s0, a = p.f.p(t, -.9), b = p.f.p(t, -14), c = [tail[n - 1][0] + 13, tail[n - 1][1] + 2.6];
  k.wall(b, a, 0, FOOT, { wall: '#9aa4a7', glass: GLASS, refl: .4, bay: 2, floor: FOOT, win: [.95, .92], recess: .06, bars: [0, 1], metal: .5 }, 0, 4); k.wall(c, b, 0, FOOT, '#8b7d68');
  if (!far) { k.cap([...tail.slice(0, 1), ...open.filter((_, i) => i && way.legs[i - 1].s1 < passage), p.f.p(t), b, c], FOOT, '#cfcec8', SURF.NONE, true); const q = p.f.p(5.5, -2.6); k.cyl(q[0], q[1], .62, .62, 0, FOOT, '#b7b4ab', { seg: 20, cap: false, finish: SURF.CONCRETE }); }
  if (!far) for (let s = passage + 3; s < two; s += 7.6) if (s < solid[0] || s > solid[1]) way.cut(s, s + .3, (f, x) => { const q = f.p(x, -.45); k.cyl(q[0], q[1], .24, .24, 0, FOOT, '#d6d5cf', { seg: 12, cap: false }); });
  k.loft(shell(k, -.32), LID - .04, eave, LID + .55, '#d3d3cd', SURF.PAINT); k.loft(eave, LID + .55, drip, LID + .75, '#c9c9c3', SURF.PAINT); k.loft(drip, LID + .75, drip.map(q => q), ROOF, '#dcdcd6', SURF.PAINT); k.cap(drip, ROOF, '#cfcfc8', SURF.MEMBRANE);
  if (far) return;
  const edge = route(eave); if (!k.lod) for (let s = 2; s < edge.L - 40; s += 3.4) edge.cut(s, s + .3, (f, x) => { const q = f.at(x, -.9, LID + .2); k.cyl(q[0], q[2], .11, .11, LID + .22, LID + .3, '#f4efe0', { seg: 8 }); });
  const beds = [[[-607, 96], [-583, 115]], [[-610, 92.5], [-582, 107]], [[-584, 127], [-571, 133.5]], [[-578, 126], [-557, 123]], [[-578, 120], [-552, 117.5]]];
  for (const [u, v] of beds) { const f = frame(u, v); quad(k, [f.at(0, -1.3, ROOF + .05), f.at(f.L, -1.3, ROOF + .05), f.at(f.L, 1.3, ROOF + .05), f.at(0, 1.3, ROOF + .05)], [tone(k, '#7b8a57')], [0, 1, 0], SURF.GRASS); }
}

function tower(k) {
  const far = k.lod > 1, ring = bend(TOWER, [3, 3, 3, 3], far ? 2 : 5), rows = 5, T = (TOP - ROOF) / rows, R = rng(77), white = '#e3e7e8';
  for (const f of around(ring)) {
    const cols = Math.max(1, Math.round(f.L / 1.55));
    k.wall(f.a, f.b, ROOF - .1, TOP, { wall: white, glass: '#5c8fb0', refl: .55, bay: f.L / cols, floor: T, win: [.97, .64], recess: .05, bars: [0, 0], metal: .25, finish: SURF.PAINT }, 0, 5);
    if (far) continue;
    for (let j = 0; j < rows; j++) { const y = ROOF + T * j; if (f.L > 3) for (let i = 0; i < cols; i++) if (R() < .24) { const a = f.L * i / cols + .04, b = f.L * (i + 1) / cols - .04; quad(k, [f.at(a, .03, y + T * .19), f.at(b, .03, y + T * .19), f.at(b, .03, y + T * .81), f.at(a, .03, y + T * .81)], [tone(k, R() < .5 ? '#d5dcdf' : '#aebfc8')], [f.n[0], 0, f.n[1]], SURF.PAINT); } if (!k.lod) slab(k, f, 0, f.L, y + T * .82, y + T * .87, 0, .07, '#c3cacc', { finish: SURF.IRON, left: false, right: false }); }
  }
  k.roof(ring, TOP, { floor: '#c9c9c3', wall: white, height: .7, thick: .3, finish: SURF.PAINT });
  const up = bend(grow(TOWER, -3.2), [3, 3, 2, 2], far ? 2 : 5);
  for (const f of around(up)) { k.wall(f.a, f.b, TOP, TOP + 4.2, { wall: '#c7cccc', finish: SURF.SHUTTER, blank: true }); if (!far) for (const q of [1.4, 2.8]) slab(k, f, 0, f.L, TOP + q - .05, TOP + q + .05, 0, .05, '#a8aeae', { left: false, right: false }); }
  k.cap(up, TOP + 4.2, '#b7b7b0', SURF.MEMBRANE);
  if (far) return;
  const rot = Math.atan2(73.4, -7.3); plant(k, -562, 62, 20, 8, TOP + 4.2, TOP + 6, rot, { wall: '#b2b7b7', fans: 4 }); units(k, up, TOP + 4.2, 4, rot, 3);
}

export const osbornNovartis = [landmark('Novartis 181 Massachusetts Avenue', [SHAPE], 44, k => { low(k); tower(k); }, { screens: [[shell({ lod: 1 }, 0), LIFT - .6]] })];

import { SURF, edges, plant, signOn, along, turn, span, inset, archWindow, strip } from './westend-parts.js';
import { obb } from './kit.js';
import { Elevation, moulding, EAVES, CROWN, BELT, COVE, STRING, ROUGH } from './rough-stone.js';

const WEST = [[-186.5, -419.6], [-187.8, -401.6], [-216.6, -404.4], [-214.9, -422.3]];
const SOUTH = [[-182.8, -395.9], [-184.2, -381.2], [-167.3, -379.6], [-165.9, -394]];
const NORTH = [[-180.2, -424.8], [-178.2, -439.8], [-161.3, -437.9], [-163.3, -422.7]];
const EAST = [[-160.3, -398.9], [-158.5, -416.8], [-145.5, -415.3], [-152.2, -397.7]];
const OCT = [[-182.8, -395.9], [-187.8, -401.6], [-186.5, -419.6], [-180.2, -424.8], [-163.3, -422.7], [-158.5, -416.8], [-160.3, -398.9], [-165.9, -394]];
const TOWER = [[-207.2, -443.2], [-210.3, -447.2], [-210.2, -448.3], [-211.5, -448.4], [-208.1, -461], [-203.6, -460.4], [-203.4, -461.4], [-159.8, -456.5], [-161.3, -437.9]];
const MID = [-174.1, -410.5], STONE = SURF.COURSED ? '#888d93' : '#858d97', TRIM = '#969b9e', CORNICE = '#6b6f73', ROOF = '#454a4f', CREAM = '#d9cdb0', FRAME = '#b3a684';
const FLOOR = 4.6, distant = { wall: STONE, finish: ROUGH, blank: true };
const joined = (e, ring) => ring.some((p, i) => { const q = ring[(i + 1) % ring.length]; return Math.min(Math.max(span(e.a, p), span(e.b, q)), Math.max(span(e.a, q), span(e.b, p))) < .8; });
const meets = (p, ring) => ring.some(q => span(p, q) < .8);
const elevation = (k, e, y0, y1, seed, more) => new Elevation(k, e.a, e.b, y0, y1, { stone: STONE, trim: TRIM, seed, ...more });

function wing(k, ring, eave, ridge, windows, seed) {
  const o = obb(ring), out = .74, roof = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => o.at(s * (o.a + out), t * (o.b + out)));
  k.cap(ring, eave, ROOF);
  k.pitched(ring, eave, ridge, ROOF, { hip: .55, eaves: out, gable: STONE, gableFinish: ROUGH });
  if (k.lod > 1) {
    k.prism(ring, 0, eave, distant, false);
    for (const e of edges(ring)) if (e.l > 9 && !joined(e, OCT)) far(k, e, eave, windows === 'tall' && e.l > 12 && e.l < 19);
    return;
  }
  k.cap(roof, eave, CORNICE, 0, true);
  moulding(k, ring, eave, EAVES, CORNICE);
  moulding(k, ring, FLOOR, BELT, TRIM);
  edges(ring).forEach((e, i) => {
    if (joined(e, OCT)) return;
    const wall = elevation(k, e, 0, eave, seed * 10 + i);
    if (e.l > 9) windows === 'tall' && e.l > 12 && e.l < 19 ? [.29, .71].forEach(f => { tall(wall, e.l * f, 3, 9.7); low(wall, e.l * f, 2.9); }) : cells(wall, e, eave, windows);
    wall.build(); wall.finish?.forEach(f => f());
    wall.patches(Math.round(e.l / 7), FLOOR);
    if (!meets(e.a, OCT)) for (const [a, b] of [[.05, FLOOR - .32], [FLOOR + .26, eave - 1.05]]) wall.quoins(0, a, b);
    if (!meets(e.b, OCT)) for (const [a, b] of [[.05, FLOOR - .32], [FLOOR + .26, eave - 1.05]]) wall.quoins(1, a, b);
  });
}
const later = (wall, f) => (wall.finish ||= []).push(f);
function far(k, e, eave, big) {
  const at = t => along(e.a, e.b, t, .05), spec = { wall: STONE, glass: '#39464e', refl: .4, recess: .3 };
  if (big) return k.wall(at(0), at(e.l), FLOOR + .3, eave - 1, { ...spec, bay: e.l / 2, floor: 12, win: [.38, .88] });
  const bay = (e.l - 2) / Math.round((e.l - 2) / 4.1);
  k.wall(at(1), at(e.l - 1), FLOOR + .3, 12.6, { ...spec, bay, floor: 3.85, win: [.46, .7] });
  k.wall(at(1), at(e.l - 1), 12.6, 15.8, { ...spec, bay, floor: 3.2, win: [.44, .66] });
}
function barred(wall, t, y, w, h, rise, across, up, more) {
  const hole = wall.open(t, y, w, h, { rise });
  later(wall, () => { wall.dress(hole, more); wall.glaze(hole, { bars: wall.k.lod ? [across - 1, up - 1] : [1, 1], seed: Math.round(t) % 13 }); wall.irons(hole, across, up); });
}
function low(wall, t, w = 2.5) { barred(wall, t, .95, w, 2.75, .8, 8, 4, { key: 0, jamb: .3 }); }
function cells(wall, e, eave) {
  const n = Math.round((e.l - 2) / 4.1), pitch = (e.l - 2) / n, door = e.n[1] > .7 && e.a[0] < -200;
  for (let i = 0; i < n; i++) {
    const t = 1 + pitch * (i + .5);
    barred(wall, t, eave - 3.8, 1.9, 2.1, .95, 6, 3, { key: .55 });
    for (const y of [9.1, 5.55]) barred(wall, t, y, 1.9, 2.55, 0, 7, 5);
    if (!door || t < e.l - 8.2) low(wall, t);
  }
  if (!door) return;
  const hole = wall.open(e.l - 4.2, .02, 5.1, 3.05, { depth: .36 });
  later(wall, () => {
    wall.dress(hole, { sill: false });
    for (const s of [-1.7, 0, 1.7]) wall.k.wall(along(e.a, e.b, hole.t + s - .85, -.35), along(e.a, e.b, hole.t + s + .85, -.35), .02, 3.07, { wall: '#2a2e30', glass: '#b0a27b', refl: .2, bay: 1.7, floor: 3.05, win: [.9, .93], recess: .05 });
  });
}
function tall(wall, t, w, h, y = FLOOR + .55) {
  const hole = wall.open(t, y, w, h, { rise: w / 2, depth: .42 }), r = w / 2, spring = y + h - r, k = wall.k, z = -.3;
  later(wall, () => {
    wall.dress(hole, { jamb: .32, key: 1 });
    wall.glaze(hole, { glass: '#3c4c55', refl: .62, bars: [3, 9], frame: '#2a2d2d' });
    const lean = c => wall.bar(...c, FRAME), pane = (c, rad, a0, a1, seg, b) => { let last; for (let i = 0; i <= seg; i++) { const s = a0 + (a1 - a0) * i / seg, p = [c[0] + Math.cos(s) * rad, c[1] + Math.sin(s) * rad]; if (last) lean([last, p, b, z]); last = p; } };
    lean([[t, y], [t, spring + r * .12], .17, z]);
    for (const s of [-1, 1]) { lean([[t + s * (r - .06), y], [t + s * (r - .06), spring], .13, z]); pane([t + s * r / 2, spring - r * .1], r * .47, 0, Math.PI, k.lod ? 5 : 8, .1); }
    pane([t, spring], r - .06, 0, Math.PI, k.lod ? 8 : 12, .13);
    pane([t, spring + r * .62], r * .3, 0, Math.PI * 2, k.lod ? 8 : 12, .09);
    for (let i = 1; i < 4; i++) lean([[t - r, y + (spring - y) * i / 4], [t + r, y + (spring - y) * i / 4], .08, z - .03]);
    if (!k.lod) for (let i = 0; i < 3; i++) { const s = i * Math.PI / 3, c = Math.cos(s) * r * .3, v = Math.sin(s) * r * .3; lean([[t - c, spring + r * .62 - v], [t + c, spring + r * .62 + v], .05, z - .02]); }
  });
}
function wheel(wall, t, y, r) {
  const hole = wall.open(t, y - r, r * 2, r * 2, { round: true, depth: .42 }), k = wall.k, z = -.28, n = k.lod ? 8 : 12;
  later(wall, () => {
    wall.dress(hole); wall.glaze(hole, { glass: '#36434a', refl: .5 });
    const hoop = (x, v, q, b) => { let last; for (let i = 0; i <= n; i++) { const s = i / n * Math.PI * 2, p = [x + Math.cos(s) * q, v + Math.sin(s) * q]; if (last) wall.bar(last, p, b, z, FRAME); last = p; } };
    hoop(t, y, r - .07, .16); hoop(t, y, r * .3, .12);
    for (let i = 0; i < 6; i++) { const s = i / 6 * Math.PI * 2, c = Math.cos(s), v = Math.sin(s); hoop(t + c * r * .62, y + v * r * .62, r * .3, .09); }
  });
}

const jail = {
  name: 'The Liberty Hotel', home: 'beacon', wide: true, ghost: true, height: 44, outline: [OCT, WEST, SOUTH, NORTH, EAST], error: [.15, .8, 3],
  build(k) {
    wing(k, WEST, 16.8, 22.4, 'cells', 1); wing(k, NORTH, 16.8, 22, 'cells', 2); wing(k, SOUTH, 16.8, 22.4, 'tall', 3); wing(k, EAST, 16.8, 22, 'cells', 4);
    if (k.lod > 1) k.prism(OCT, 0, 27.4, distant, false);
    else {
      moulding(k, OCT, 24.8, BELT, TRIM); moulding(k, OCT, 27.4, CROWN, CORNICE);
      edges(OCT).forEach((e, i) => {
        const whole = e.l < 10, wall = elevation(k, e, whole ? 0 : 16, 27.4, 50 + i, { ground: whole, soot: 3.4 });
        if (whole) { wheel(wall, e.l / 2, 22.2, 1.75); tall(wall, e.l / 2, 2.7, 10.6); low(wall, e.l / 2, 2.2); }
        wall.build(); wall.finish?.forEach(f => f()); wall.patches(3, 24.8);
        for (const end of [0, 1]) for (const [y0, y1] of [[17.4, 24.45], [25.1, 25.65]]) wall.quoins(end, y0, y1);
      });
    }
    const eave = inset(OCT, -.9), throat = OCT.map(p => [MID[0] + (p[0] - MID[0]) * .24, MID[1] + (p[1] - MID[1]) * .24]);
    k.cap(eave, 27.5, ROOF, SURF.SLATE, true); k.loft(eave, 27.5, inset(throat, 0).length === eave.length ? inset(throat, 0) : throat, 32.6, ROOF, SURF.SLATE);
    k.cap(throat, 32.6, ROOF);
    const drum = r => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4 + .09; return [MID[0] + Math.cos(a) * r, MID[1] + Math.sin(a) * r]; }), D = drum(3.35);
    k.prism(D, 31, 38.6, { wall: CREAM, blank: true }, false);
    moulding(k, D, 33.4, STRING, CREAM); moulding(k, D, 38.8, COVE, CREAM); k.cap(drum(3.7), 38.9, ROOF);
    k.dome(MID[0], MID[1], 3.7, 38.9, 2.7, '#6c757a', { seg: 16, rings: 6 });
    if (k.lod > 1) return;
    for (const e of edges(D)) for (const f of [.29, .71]) archWindow(k, e.a, e.b, e.l * f, 34, .82, 3.5, { trim: '#eadfc4', frame: '#4b4f4f', glass: '#343d42', bars: false });
    k.cyl(MID[0], MID[1], .3, .3, 41.5, 42.4, '#50585c', { seg: 8 }); k.cyl(MID[0], MID[1], .55, .1, 42.4, 43, '#50585c', { seg: 8 }); k.cyl(MID[0], MID[1], .05, .03, 43, 48.5, '#7a7f82', { seg: 5 });
    for (const e of edges(OCT)) if (e.l > 12) {
      const c = along(e.a, e.b, e.l / 2, -2.2), rot = turn(e.a, e.b);
      k.box(c[0], c[1], 3, 1.7, 26.4, 31.4, '#b9b6ab', { rot, finish: SURF.GRANITE }); k.box(c[0], c[1], 3.5, 2.1, 31.4, 31.9, '#a3a4a2', { rot }); k.box(c[0], c[1], 2.6, 1.5, 31.9, 33.6, '#b9b6ab', { rot, finish: SURF.GRANITE }); k.box(c[0], c[1], 3, 1.8, 33.6, 34, '#a3a4a2', { rot });
    }
    const w = edges(WEST).find(e => e.n[1] > .7), p = along(w.a, w.b, w.l - 4.2, 2.2), rot = turn(w.a, w.b);
    k.box(p[0], p[1], 8.4, 4.4, 3.3, 3.75, '#33383b', { rot, bottom: true });
    for (const s of [-3.8, 3.8]) { const q = along(w.a, w.b, w.l - 4.2 + s, 4.1); k.cyl(q[0], q[1], .1, .1, 0, 3.3, '#33383b', { seg: 6 }); }
    signOn(k, w.a, w.b, w.l - 4.2, 3.95 + .15, 5.6, .5, 'THE LIBERTY HOTEL', '#e8e4d8', { out: 4.45, bg: '#33383b', spread: '6px' });
  },
};

const tower = {
  name: 'The Liberty Hotel tower', home: 'beacon', wide: true, ghost: true, height: 55, outline: [TOWER], error: [.2, 1, 3],
  build(k) {
    const brick = { wall: '#935747', finish: SURF.BRICK, glass: '#3f4e57', refl: .34, bay: 3.55, floor: 3.05, win: [.52, .58], recess: .3, bars: [1, 0] }, base = { ...brick, floor: 5, bay: 5, win: [.6, .7] };
    k.prism(TOWER, 0, 5, base, false);
    const nose = e => e.n[0] < -.8;
    for (const e of edges(TOWER)) {
      if (e.l > 30) strip(k, e.a, e.b, 5, 45.5, e.n[1] > 0 ? [[10, brick], [e.l - 14, brick], [4, { wall: '#7f979c', glass: '#7fa3a8', refl: .55, floor: 3.05, bay: 1.4, win: [.95, .9], recess: .06 }]].reverse() : [[e.l, brick]], e.i);
      else k.wall(e.a, e.b, 5, 45.5, nose(e) ? { wall: '#7f979c', glass: '#7fa3a8', refl: .55, floor: 3.05, bay: 1.4, win: [.95, .9], recess: .06 } : brick, 0, e.i);
    }
    k.roof(TOWER, 45.5, { floor: '#8c8b86', wall: '#a36a57', height: 3.4, thick: .4, finish: SURF.BRICK });
    if (k.lod < 2) for (let y = 8.05; y < 45; y += 6.1) k.sweep(TOWER, y, [[0, -.22], [.09, -.08], [.09, .08], [0, .16]], '#a76e5b');
    moulding(k, TOWER, 5, STRING, '#b9b2a4'); moulding(k, TOWER, 48.9, STRING, '#6f7478');
    const pent = [[-186, -457.6], [-162, -455], [-163.5, -441], [-187.4, -443.7]];
    k.prism(pent, 45.5, 53.4, { wall: '#cbb594', blank: true }, '#a29f97');
    plant(k, -197, -452, 12, 9, 45.5, 50, .11, { wall: '#cbb594' });
    for (const e of edges(TOWER)) if (e.n[1] > .8 && e.l > 30) signOn(k, e.a, e.b, e.l * .55, 47.6, 19, 1.7, 'THE LIBERTY HOTEL', '#f4f1e8', { out: .3, glow: .7, spread: '14px', px: 1024 });
  },
};
export const westendLiberty = [jail, tower];

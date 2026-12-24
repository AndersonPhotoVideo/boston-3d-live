import { SURF, PROFILE, edges, plant, signOn, along, turn, facing, span, inset, archWindow, rose, strip } from './westend-parts.js';
import { beam } from './kit.js';

const WEST = [[-186.5, -419.6], [-187.8, -401.6], [-216.6, -404.4], [-214.9, -422.3]];
const SOUTH = [[-182.8, -395.9], [-184.2, -381.2], [-167.3, -379.6], [-165.9, -394]];
const NORTH = [[-180.2, -424.8], [-178.2, -439.8], [-161.3, -437.9], [-163.3, -422.7]];
const EAST = [[-160.3, -398.9], [-158.5, -416.8], [-145.5, -415.3], [-152.2, -397.7]];
const OCT = [[-182.8, -395.9], [-187.8, -401.6], [-186.5, -419.6], [-180.2, -424.8], [-163.3, -422.7], [-158.5, -416.8], [-160.3, -398.9], [-165.9, -394]];
const TOWER = [[-207.2, -443.2], [-210.3, -447.2], [-210.2, -448.3], [-211.5, -448.4], [-208.1, -461], [-203.6, -460.4], [-203.4, -461.4], [-159.8, -456.5], [-161.3, -437.9]];
const MID = [-174.1, -410.5], WALL = '#7f8183', TRIM = '#a3a4a2', ROOF = '#454a4f', CREAM = '#d9cdb0';
const granite = { wall: WALL, finish: SURF.ASHLAR, blank: true };

function wing(k, ring, eave, ridge, windows) {
  k.prism(ring, 0, eave, granite, false);
  k.cap(ring, eave, ROOF);
  k.pitched(ring, eave, ridge, ROOF, { hip: .55, eaves: .7, gable: WALL, gableFinish: SURF.ASHLAR });
  k.sweep(ring, eave, PROFILE.cornice, TRIM, { finish: SURF.GRANITE });
  if (k.lod > 1) { for (const e of edges(ring)) if (e.l > 12) k.wall(along(e.a, e.b, 0, .05), along(e.a, e.b, e.l, .05), 1, eave - 1, { wall: WALL, glass: '#3b454b', refl: .3, bay: windows === 'tall' ? 7 : 3.4, floor: windows === 'tall' ? eave - 2 : 5, win: windows === 'tall' ? [.42, .9] : [.45, .55], recess: .3 }); return; }
  for (const e of edges(ring)) windows === 'tall' && e.l > 12 && e.l < 19 ? [.29, .71].forEach(f => archWindow(k, e.a, e.b, e.l * f, 1.7, 3.1, eave - 4.2, { trim: TRIM })) : cells(k, e, eave);
}
function cells(k, e, eave) {
  if (e.l < 9) return;
  const n = Math.round((e.l - 2) / 4.1), pitch = (e.l - 2) / n;
  for (let i = 0; i < n; i++) {
    const t = 1 + pitch * (i + .5);
    archWindow(k, e.a, e.b, t, eave - 3.6, 1.8, 2.1, { trim: TRIM, bars: !k.lod, frame: '#23282b', glass: '#2c353a' });
    for (const [y, h] of [[eave - 8.2, 3], [eave - 13, 3.2]]) {
      if (y < .4) continue;
      k.wall(along(e.a, e.b, t - 1.15, .04), along(e.a, e.b, t + 1.15, .04), y - .2, y + h + .25, TRIM);
      k.wall(along(e.a, e.b, t - .9, .08), along(e.a, e.b, t + .9, .08), y, y + h, { wall: '#23282b', glass: '#39464d', refl: .3, bay: 1.8, floor: h, win: [.98, .98], recess: .05, bars: [3, 4] });
    }
  }
}

const jail = {
  name: 'The Liberty Hotel', home: 'beacon', wide: true, ghost: true, height: 44, outline: [OCT, WEST, SOUTH, NORTH, EAST], error: [.15, .8, 3],
  build(k) {
    wing(k, WEST, 16.8, 22.4, 'cells'); wing(k, NORTH, 16.8, 22, 'cells'); wing(k, SOUTH, 16.8, 22.4, 'tall'); wing(k, EAST, 16.8, 22, 'cells');
    k.prism(OCT, 0, 27.4, granite, false);
    k.sweep(OCT, 24.8, PROFILE.band, TRIM, { finish: SURF.GRANITE }); k.sweep(OCT, 27.4, PROFILE.grand, TRIM, { finish: SURF.GRANITE });
    for (const e of edges(OCT)) if (e.l < 10) { rose(k, e.a, e.b, e.l / 2, 22.2, 1.75); archWindow(k, e.a, e.b, e.l / 2, 2.2, 2.7, 13.6, { trim: TRIM }); }
    const eave = inset(OCT, -.9), throat = OCT.map(p => [MID[0] + (p[0] - MID[0]) * .24, MID[1] + (p[1] - MID[1]) * .24]);
    k.cap(eave, 27.5, ROOF, SURF.SLATE, true); k.loft(eave, 27.5, inset(throat, 0).length === eave.length ? inset(throat, 0) : throat, 32.6, ROOF, SURF.SLATE);
    k.cap(throat, 32.6, ROOF);
    const drum = r => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4 + .09; return [MID[0] + Math.cos(a) * r, MID[1] + Math.sin(a) * r]; }), D = drum(3.35);
    k.prism(D, 31, 38.6, { wall: CREAM, blank: true }, false);
    k.sweep(D, 33.4, PROFILE.band, CREAM); k.sweep(D, 38.8, PROFILE.cornice, CREAM); k.cap(drum(3.7), 38.9, ROOF);
    k.dome(MID[0], MID[1], 3.7, 38.9, 2.7, '#6c757a', { seg: 16, rings: 6 });
    if (k.lod > 1) return;
    for (const e of edges(D)) for (const f of [.29, .71]) archWindow(k, e.a, e.b, e.l * f, 34, .82, 3.5, { trim: '#eadfc4', frame: '#4b4f4f', glass: '#343d42', bars: false });
    k.cyl(MID[0], MID[1], .3, .3, 41.5, 42.4, '#50585c', { seg: 8 }); k.cyl(MID[0], MID[1], .55, .1, 42.4, 43, '#50585c', { seg: 8 }); k.cyl(MID[0], MID[1], .05, .03, 43, 48.5, '#7a7f82', { seg: 5 });
    for (const e of edges(OCT)) if (e.l > 12) {
      const c = along(e.a, e.b, e.l / 2, -2.2), rot = turn(e.a, e.b);
      k.box(c[0], c[1], 3, 1.7, 26.4, 31.4, '#b9b6ab', { rot, finish: SURF.GRANITE }); k.box(c[0], c[1], 3.5, 2.1, 31.4, 31.9, TRIM, { rot }); k.box(c[0], c[1], 2.6, 1.5, 31.9, 33.6, '#b9b6ab', { rot, finish: SURF.GRANITE }); k.box(c[0], c[1], 3, 1.8, 33.6, 34, TRIM, { rot });
    }
    const w = edges(WEST).find(e => e.n[1] > .7), p = along(w.a, w.b, w.l - 4.2, 2.2), rot = turn(w.a, w.b);
    k.box(p[0], p[1], 8.4, 4.4, 3.3, 3.75, '#33383b', { rot, bottom: true });
    for (const s of [-3.8, 3.8]) { const q = along(w.a, w.b, w.l - 4.2 + s, 4.1); k.cyl(q[0], q[1], .1, .1, 0, 3.3, '#33383b', { seg: 6 }); }
    signOn(k, w.a, w.b, w.l - 4.2, 3.95 + .15, 5.6, .5, 'THE LIBERTY HOTEL', '#e8e4d8', { out: 4.45, bg: '#33383b', spread: '6px' });
    for (const s of [-1.6, 0, 1.6]) k.wall(along(w.a, w.b, w.l - 4.2 + s - .75, .14), along(w.a, w.b, w.l - 4.2 + s + .75, .14), .05, 3, { wall: '#2a2e30', glass: '#b0a27b', refl: .2, bay: 1.5, floor: 3, win: [.9, .93], recess: .05 });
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
    if (k.lod < 2) for (let y = 8.05; y < 45; y += 6.1) k.sweep(TOWER, y, [[0, -.1], [.09, -.1], [.09, .1], [0, .1]], '#a76e5b');
    k.sweep(TOWER, 5, PROFILE.band, '#b9b2a4'); k.sweep(TOWER, 48.9, PROFILE.band, '#6f7478');
    const pent = [[-186, -457.6], [-162, -455], [-163.5, -441], [-187.4, -443.7]];
    k.prism(pent, 45.5, 53.4, { wall: '#cbb594', blank: true }, '#a29f97');
    plant(k, -197, -452, 12, 9, 45.5, 50, .11, { wall: '#cbb594' });
    for (const e of edges(TOWER)) if (e.n[1] > .8 && e.l > 30) signOn(k, e.a, e.b, e.l * .55, 47.6, 19, 1.7, 'THE LIBERTY HOTEL', '#f4f1e8', { out: .3, glow: .7, spread: '14px', px: 1024 });
  },
};
export const westendLiberty = [jail, tower];

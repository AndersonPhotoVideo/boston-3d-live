import { tidy, inset, inside, SURF } from './kit.js';
import { front, slab, pane } from './theatres-parts.js';
import { walls } from './south-parts.js';

const lens = tidy([[-321.7, 220.2], [-326.9, 222.7], [-331.1, 222.4], [-335, 223.7], [-337.3, 226.5], [-336.6, 231], [-328.6, 243], [-321.6, 253.5], [-313.8, 261.1], [-305.5, 265.7], [-295.5, 267.8], [-288.5, 267.2], [-283.1, 264.1], [-281.6, 260.2], [-280.1, 255.4], [-292.5, 241], [-308.4, 228.2]]);
const labs = tidy([[-323.4, 218.7], [-308.9, 197.5], [-292, 208.3], [-294.9, 212.3], [-282.8, 221.4], [-268.8, 233.9], [-250.1, 255.5], [-267.1, 269.9], [-280.1, 255.4], [-292.5, 241], [-308.4, 228.2]]);
const outline = tidy([[-323.4, 218.7], [-308.9, 197.5], [-292, 208.3], [-294.9, 212.3], [-282.8, 221.4], [-268.8, 233.9], [-250.1, 255.5], [-267.1, 269.9], [-280.1, 255.4], [-281.6, 260.2], [-283.1, 264.1], [-288.5, 267.2], [-295.5, 267.8], [-305.5, 265.7], [-313.8, 261.1], [-321.6, 253.5], [-328.6, 243], [-336.6, 231], [-337.3, 226.5], [-335, 223.7], [-331.1, 222.4], [-326.9, 222.7]]);
const bronze = '#8d7a62', white = '#dedfdb', panel = '#a9a49a', TOP = 30.2, FLOOR = 4.85;

function build(k) {
  const core = inset(lens, 1.5), skin = { wall: '#5a6468', glass: '#5d7c8a', refl: .65, bay: 2.4, floor: FLOOR, win: [.96, .88], recess: .05, bars: [0, 0] };
  k.prism(core, 0, 5.4, { ...skin, wall: '#3b4347', bay: 3.2, floor: 5.4, win: [.97, .96] }, false);
  k.prism(core, 5.4, 5.4 + FLOOR * 5, skin, white);
  k.prism(labs, 0, 28, { wall: panel, finish: SURF.CONCRETE, glass: '#4e6570', refl: .5, bay: 3.3, floor: 4.6, win: [.62, .52], recess: .16, bars: [1, 0] }, white);
  const outer = walls(lens, .4).filter(f => !inside(f.at(f.L / 2, 2), labs));
  if (k.lod === 2) {
    for (const f of outer) if (f.L > 5) k.wall(f.at(0, 0), f.at(f.L, 0), 5.6, TOP, { wall: bronze, metal: .5, glass: '#55707b', refl: .5, bay: 3, floor: FLOOR, win: [.8, .74], recess: .1, bars: [0, 0] });
    return;
  }
  for (const f of outer) {
    for (let i = 0; i <= 5; i++) slab(k, f, 0, f.L, -1.5, .06, 5.4 + i * FLOOR - .2, 5.4 + i * FLOOR + .16, i === 5 ? white : '#b7aa95', { bottom: true });
    const n = Math.max(1, Math.round(f.L / (k.lod ? 3 : 1.35)));
    for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) {
      const s = (i + .5) * f.L / n + (j % 2 ? .22 : -.22), y = 5.6 + j * FLOOR;
      const a = f.at(s - .07, -.42), b = f.at(s + .07, .3), q = [[a[0], y, a[1]], [a[0], y + FLOOR - .4, a[1]], [b[0], y + FLOOR - .4, b[1]], [b[0], y, b[1]]];
      for (const e of [-1, 1]) k.poly(q, bronze, 0, [f.u[0] * e, 0, f.u[1] * e], true);
    }
  }
  const roofs = [[-306.5, 231.5, 3.6], [-297, 240.5, 5], [-286.5, 249, 3.9]];
  for (const [x, z, r] of roofs) { k.cyl(x, z, r, r, 28, 30.4, white, { seg: 12, cap: false }); k.cyl(x, z, r - .1, .4, 30.4, 32, '#6d8f9a', { seg: 12, metal: .4 }); }
  k.box(-305.5, 212.5, 18, 15, 28, 33.6, '#8f9290', { rot: Math.atan2(-10.8, 16.9), finish: SURF.CONCRETE });
  for (const f of walls(labs, 14)) if (f.n[0] > .3 || f.n[1] > .5) for (let y = 4.4; y < 27; y += 4.6) slab(k, f, .05, f.L - .05, -.05, .22, y, y + .26, '#c6c1b6', { bottom: true });
  const e = walls(labs, 14).find(f => f.n[1] > .6);
  if (e) { pane(k, e, 1.2, e.L - 1.2, .3, 4, '#33414a', { d: .1 }); slab(k, e, .6, e.L - .6, 0, 2.2, 4.4, 4.7, white, { bottom: true }); }
}

export const isec = [{ name: 'Interdisciplinary Science and Engineering Complex', home: 'northeastern', outline: [outline], footing: [outline], height: 34, wide: true, error: [.17, .85, 3.5], build }];

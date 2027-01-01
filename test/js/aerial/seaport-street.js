import { SURF, beam } from './kit.js';
import { leafOut } from './park-parts.js';
import { frame, quad, slab, tone, rack, bike, seat, cabinet, post, swing } from './cambridge-parts.js';
import { IRON, merged, mast, median, bed, steelBins, cone, flexPost, blades } from './seaport-street-parts.js';
import { seaportStreet, DOCK, HOARDING, CANOPY, CABINS, TENTS, VENT, POSTS } from './seaport-street-plan.js';
import { MID, STRIP, WALK } from './seaport-street-paving.js';
import { FRONTS, SIGNS } from './seaport-street-fronts.js';
import { dressFronts } from './seaport-street-glow.js';

const centre = r => r.reduce((s, p) => s + p[0], 0) / r.length;

export function dock(k, at = DOCK) {
  const [x0, x1, z] = at, f = frame([x0, z], [x1, z]), n = 11;
  slab(k, f, 0, f.L, 0, .06, -.3, .3, '#8f9496', { rear: true, metal: true });
  for (let i = 0; i < n; i++) { const t = 1 + i * (f.L - 3) / (n - 1), p = f.p(t, .12); slab(k, f, t - .1, t + .1, .06, .82, -.14, .1, '#3f4548', { rear: true }); slab(k, f, t - .07, t + .07, .6, .78, .1, .13, '#2f8ecb'); if (i % 4 !== 2) bike(k, p[0] + .05, p[1] + .78, Math.PI / 2, '#2a7fbd', i); }
  slab(k, f, f.L - 1, f.L - .1, .06, 2.1, -.2, .2, '#33383b', { rear: true }); slab(k, f, f.L - .95, f.L - .15, 1, 2, .2, .23, '#2f8ecb'); slab(k, f, f.L - .85, f.L - .25, 1.5, 1.9, .23, .24, '#e9eef0');
}
function hoarding(k) {
  const f = frame([HOARDING[0], HOARDING[2]], [HOARDING[1], HOARDING[2]]), n = 30, w = f.L / n;
  for (let i = 0; i < n; i++) { slab(k, f, i * w + .02, (i + 1) * w - .02, .04, 2.5, -.03, .03, i > 9 && i < 22 ? '#1d4f72' : '#e9e7e0', { rear: true, lo: .84 }); }
  slab(k, f, 0, f.L, 2.5, 2.58, -.05, .05, '#c9c6bd', { rear: true });
  if (!k.lod) for (let i = 0; i <= n; i += 2) { const p = f.at(i * w, -.5, 0); beam(k, p, f.at(i * w, -.04, 2), .06, '#8d8a82'); }
}
function station(k) {
  const [x, z] = CANOPY, f = frame([x - 5, z], [x + 5, z]);
  slab(k, f, 0, 10, 3, 3.34, -1.7, 1.7, '#eceae4', { rear: true }); slab(k, f, .3, 9.7, 2.93, 3, -1.4, 1.4, '#c8c6be', { rear: true });
  for (const t of [1.4, 8.6]) k.cyl(...f.p(t, 0), .13, .13, 0, 3, '#dfddd6', { seg: 10, cap: false });
  slab(k, f, 2.2, 7.8, 0, 2.5, -1.25, -1.2, '#62757c', { metal: true, rear: true }); for (const t of [2.2, 4.07, 5.93, 7.8]) slab(k, f, t - .04, t + .04, 0, 2.6, -1.28, -1.16, '#d7d9d8', { rear: true });
  k.cyl(...f.p(10.8, .6), .06, .06, 0, 3.9, IRON, { seg: 6 });
}
function cabins(k) {
  CABINS.forEach(([x, z], i) => {
    const f = frame([x - 3.2, z + 1.3], [x + 3.2, z + 1.3]), c = ['#d4512c', '#c8452a', '#dd6031'][i];
    slab(k, f, 0, 6.4, .12, 2.9, -2.6, 0, c, { rear: true, lo: .84 }); slab(k, f, -.1, 6.5, 0, .12, -2.7, .5, '#8a6a4b', { rear: true }); slab(k, f, -.2, 6.6, 2.9, 3.05, -2.8, .7, '#2f3335', { rear: true });
    slab(k, f, .5, 3.9, .9, 2.45, 0, .02, '#f3d9a0'); for (const t of [.5, 1.6, 2.75, 3.9]) slab(k, f, t - .03, t + .03, .9, 2.45, .02, .06, '#2a2d2f'); slab(k, f, .4, 4, .82, .9, 0, .34, '#9b7650'); slab(k, f, 4.6, 5.6, .12, 2.3, 0, .03, '#332f2c'); slab(k, f, 4.7, 5.5, 1.1, 2.1, .03, .04, '#cfdde0');
    if (!k.lod) { for (let t = .46; t < 6.4; t += .46) slab(k, f, t, t + .02, .12, .82, 0, .012, '#8e3720', { left: false, right: false }); k.box(x - 1.6, z + 2.9, .7, .7, .68, .73, '#9b7650'); k.cyl(x - 1.6, z + 2.9, .04, .04, 0, .68, IRON, { seg: 5 }); for (const e of [-.7, .7]) k.box(x - 1.6 + e, z + 2.9, .36, .36, .42, .47, c); }
  });
}
function tents(k) {
  for (const [x, z] of TENTS) {
    const c = [[-2.9, -2.9], [2.9, -2.9], [2.9, 2.9], [-2.9, 2.9]];
    for (const [a, b] of c) k.cyl(x + a, z + b, .05, .05, 0, 2.5, '#dfe2e2', { seg: 6, metal: true });
    c.forEach((p, i) => { const q = c[(i + 1) % 4], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], P = [x + p[0], 2.5, z + p[1]], Q = [x + q[0], 2.5, z + q[1]], T = [x, 4.6, z], M = [x + p[0] * .42, 3.15, z + p[1] * .42], N = [x + q[0] * .42, 3.15, z + q[1] * .42]; k.poly([P, Q, N, M], '#f2f1ec', SURF.CANVAS, [m[0], 5, m[1]]); k.poly([M, N, T], '#f2f1ec', SURF.CANVAS, [m[0], 2, m[1]]); k.poly([P, Q, N, M], '#bdbcb6', SURF.CANVAS, [-m[0], -5, -m[1]]); k.poly([M, N, T], '#bdbcb6', SURF.CANVAS, [-m[0], -2, -m[1]]); for (const s of [1, -1]) k.poly([[P[0], 2.2, P[2]], [Q[0], 2.2, Q[2]], Q, P], '#e6e4dd', SURF.CANVAS, [m[0] * s, 0, m[1] * s]); });
  }
}
function vent(k) {
  const [a, b] = VENT, f = frame([a, -4.25], [b, -4.25]); slab(k, f, 0, b - a, 0, .3, -1.2, 1.2, '#a5a199', { rear: true, finish: SURF.CONCRETE });
  quad(k, [f.at(.25, -.95, .31), f.at(b - a - .25, -.95, .31), f.at(b - a - .25, .95, .31), f.at(.25, .95, .31)], [tone(k, '#232628')], [0, 1, 0]);
  if (!k.lod) for (let t = .4; t < b - a - .3; t += .22) slab(k, f, t, t + .05, .31, .33, -.95, .95, '#7c8386', { rear: true });
}
const SPECIAL = [[28.8, k => blades(k, 28.8, 0)], [DOCK[0], k => dock(k)], [HOARDING[0] + 30, hoarding], [CANOPY[0], station], [CABINS[1][0], cabins], [TENTS[1][0], tents], [VENT[0], vent], [POSTS[0][0], k => POSTS.forEach(p => cone(k, ...p))]];
const FLEX = [[451, -4.6], [455, -4.3], [459.8, -4.1], [464, -3.9], [468, -3.7], [472.4, -3.4], [476, -3], [480, -2.7], [488, -2], [494, -1.6], [500, -1.5], [512, -1.3], [518, -1.2], [524, -1.15], [25.2, .5], [416.2, -5.9], [422.6, -5.9]];

const stretch = (name, x0, x1, fronts) => {
  const { plan, beds, rows, axis, place } = seaportStreet, mine = x => x >= x0 && x < x1;
  return {
    name: 'Seaport Boulevard ' + name, home: 'seaport', bare: true, open: true, height: 7, error: [.2, .5, .78], outline: [[[x0, -26], [x1, -26], [x1, 18], [x0, 18]].map(place)],
    build(k) {
      const glow = [], each = (list, f) => list.forEach((p, i) => mine(p.x) && f(p, i));
      merged(k, () => {
        for (const [set, y, c, s] of [[WALK, .024, '#a29e95', SURF.CONCRETE], [STRIP, .025, '#77746f', SURF.PAVING], [MID, .024, '#8f8b84', SURF.CONCRETE]]) for (const r of set) if (mine(centre(r))) k.cap(r, y, c, s);
        beds.forEach((b, i) => b.x0 >= x0 && b.x0 < x1 && median(k, b, i, rows, plan.twins)); each(plan.trees, (p, i) => bed(k, p.x, p.z, i));
        each(plan.lamps, (p, i) => mast(k, p.x, p.z, glow, { banner: i, side: p.s })); each(plan.twins, (p, i) => mast(k, p.x, p.z, glow, { twin: true, h: 4.9 }));
        if (k.lod < 2) { each(plan.racks, (p, i) => rack(k, p, i)); each(plan.benches, p => seat(k, p)); each(plan.bins, p => steelBins(k, p.x, p.z)); each(plan.boxes, (p, i) => cabinet(k, p, i)); each(plan.posts, (p, i) => post(k, p, i)); }
        for (const [x, draw] of SPECIAL) if (mine(x)) draw(k);
        dressFronts(k, SIGNS, fronts, glow);
        for (const [x, z] of FLEX) if (mine(x)) flexPost(k, x, z);
      });
      leafOut(k); swing(k, axis);
    },
  };
};
export const seaportStretches = [stretch('at Fan Pier', -15, 172, FRONTS.west), stretch('at Courthouse Station', 172, 278, FRONTS.mid), stretch('at Seaport Common', 278, 432, FRONTS.common), stretch('at Pier 4', 432, 542, FRONTS.east)];

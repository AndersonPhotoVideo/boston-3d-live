// Art and Science (Bela Lyon Pratt, 1912): two seated, hooded bronze women on granite blocks either side of the steps of the Boston Public
// Library. The building itself is js/library.js. `after` also lets walkers climb the library's terrace, and hides the two mapped street lamps
// that stand in its front wall: they are the wrought-iron entrance lanterns, which library.js builds. Their pools of light stay.
import { SURF, rect, tidy } from './kit.js';
import { Pen, figure, tube, blob, STATUES_WEST } from './statues-west.js';
import { frontAxes, terrace } from '../library.js';

const BRONZE = '#6e553c', STONE = '#b9a894', FOOT = '#ab9a87';
const { o, u, n } = frontAxes, heading = Math.atan2(n[0], -n[1]), OUT = 5.1, LEN = 5.0, DEEP = 2.3;
const spot = a => [o[0] + u[0] * a + n[0] * OUT, o[1] + u[1] * a + n[1] * OUT];

// p: statue-local metres, f forward (to the square), y up, s to the statue's left
function seated(p, lod, science) {
  const k = p.k, bx = (f, s, w, d, y0, y1, c, metal) => { const q = p.P([f, 0, s]); k.box(q[0], q[2], w, d, y0, y1, c, { rot: p.rot, finish: metal ? 0 : SURF.GRANITE, metal }); };
  // long granite base, a block at each side of the figure
  bx(0, 0, DEEP + .3, LEN + .3, .45, .85, FOOT); bx(.05, 0, DEEP, 1.95, .85, 1.45, STONE);
  for (const s of [-1, 1]) { bx(0, s * 1.74, DEEP, 1.52, .85, 2.42, STONE); }
  const t = p.at([.1, 1.45, 0]), b = (f, s, w, d, y0, y1) => { const q = t.P([f, 0, s]); k.box(q[0], q[2], w, d, 1.45 + y0, 1.45 + y1, BRONZE, { rot: p.rot, metal: true }); };
  b(0, 0, 1.75, 1.8, 0, .16); b(-.72, 0, .16, 1.62, .16, 1.55); b(-.3, 0, .9, 1.4, .16, .85);             // plinth, back and seat of the throne
  for (const s of [-1, 1]) b(-.15, s * .76, 1.15, .17, .16, 1.28);                                         // arms
  const H = 2.75, side = science ? 1 : -1, yaw = science ? -.3 : .3;
  const hand = s => s === side ? [.42, 1.36, s * .82] : [.4, 1.33, s * .72];
  const f = figure(t, { H, bulk: 1.08, sleeve: 1.5, trouser: 1.5, pelvis: [-.22, 1.02, 0], lean: [.02, 0], head: { yaw, pitch: -.12 }, hat: 'hair', foot: { l: [.62, .26, .2], r: [.55, .26, -.22] }, hand: { l: hand(1), r: hand(-1) }, pole: { l: [-.5, -.2, 1], r: [-.5, -.2, -1] } }, BRONZE);
  // gown: over the lap, down from the knees and out over the plinth in folds
  const seg = lod ? 12 : 22, wave = { amp: .07, n: 9, from: .25 };
  tube(t, [[-.3, .98, 0], [.1, .98, 0], [.45, .95, 0], [.62, .88, 0]], [[.2, .4], [.24, .46], [.24, .47], [.12, .4]], BRONZE, { seg, div: lod ? 0 : 2, ref: [0, 1, 0] });
  tube(t, [[.4, 1.0, 0], [.48, .85, 0], [.53, .5, 0], [.58, .17, 0]], [[.2, .4], [.24, .47], [.22, .5], [.3, .62]], BRONZE, { seg, div: lod ? 0 : 2, ref: [1, 0, 0] });
  for (const s of [-1, 1]) tube(t, [[-.2, 1.06, s * .2], [.25, 1.1, s * .24], [.52, 1.04, s * .25], [.6, .86, s * .24], [.6, .5, s * .22], [.64, .18, s * .22]], [.18, .18, .17, .13, .08, .06], BRONZE, { seg: lod ? 8 : 14, div: lod ? 0 : 2 });
  // folds: ridges falling from the knees and the lap to the plinth, and swags slung between the knees (the helper shades ripples as smooth)
  for (let i = 0; i < (lod ? 7 : 15); i++) {
    const a = (i / (lod ? 6 : 14) - .5) * 2, w = Math.sin(i * 5.3), top = .98 - .1 * Math.abs(w), s = a * .42, hem = a * .7 + w * .03;
    tube(t, [[.6 - .16 * a * a, top, s], [.75 - .2 * a * a, .76, s * 1.04], [.78 - .22 * a * a, .45, s * 1.18], [.92 - .3 * a * a + w * .04, .175, hem]], [.02, .042 + .012 * w, .05, .062 + .015 * w], BRONZE, { seg: lod ? 5 : 8, div: lod ? 0 : 2 });
  }
  for (const [y, d] of [[1.14, .0], [1.03, .1], [.88, .15], [.7, .17]]) tube(t, [[.3 + d, y + .1, -.36], [.5 + d, y - .02, -.17], [.54 + d, y - .1, 0], [.5 + d, y - .02, .17], [.3 + d, y + .1, .36]], [.02, .036, .045, .036, .02], BRONZE, { seg: 6, div: lod ? 0 : 2 });
  // bodice: a girdle and gathers under the bust
  if (!lod) { tube(t, [[f.sh[0] + .2, 1.52, -.24], [f.sh[0] + .28, 1.5, 0], [f.sh[0] + .2, 1.52, .24]], .03, BRONZE, { seg: 6, div: 2 }); for (let i = -3; i <= 3; i++) tube(t, [[f.sh[0] + .16, f.sh[1] - .06, i * .05], [f.sh[0] + .25, 1.7, i * .06], [f.sh[0] + .24, 1.5, i * .055], [f.sh[0] + .2, 1.2, i * .075]], [.012, .03, .016, .03], BRONZE, { seg: 6, div: 1 }); }
  // mantle: a hood drawn over the head, falling behind the shoulders and across the arms
  const c = f.headC; blob(t, [c[0] - .1, c[1] + .06, c[2]], [.19, .24, .21], BRONZE, { rot: [yaw, -.1], seg: 14, rings: 8 });
  if (!lod) { const cy = Math.cos(yaw), sy = Math.sin(yaw), rim = Array.from({ length: 9 }, (_, i) => { const a = -.5 + i / 8 * (Math.PI + 1), f = .07, s = Math.cos(a) * .18; return [c[0] + f * cy - s * sy, c[1] + .03 + Math.sin(a) * .2, c[2] + f * sy + s * cy]; }); tube(t, rim, .035, BRONZE, { seg: 7, div: 1 }); }
  tube(t, [[c[0] - .06, c[1] + .14, 0], [c[0] - .13, c[1] - .16, 0], [f.sh[0] - .1, f.sh[1] - .02, 0], [f.sh[0] - .16, f.sh[1] - .4, 0], [-.42, 1.0, 0]], [[.12, .16], [.14, .24], [.16, .45], [.17, .52], [.2, .6]], BRONZE, { seg, div: lod ? 0 : 2, ref: [1, 0, 0], wave: { amp: .035, n: 7, from: .3 } });
  for (const s of [-1, 1]) tube(t, [[f.sh[0] + .08, f.sh[1] + .06, s * .16], [f.sh[0] + .19, f.sh[1] - .3, s * .2], [f.sh[0] + .16, 1.28, s * .3], [.22, 1.08, s * .5], [.4, .55, s * .56]], [.07, .085, .09, .1, .08], BRONZE, { seg: 8, div: lod ? 0 : 2 });
  if (science) blob(t, [.52, 1.55, side * .84], [.19, .19, .19], BRONZE, { seg: 16, rings: 10 });                   // a globe in her hand
  else { blob(t, [.5, 1.44, side * .84], [.3, .03, .22], BRONZE, { rot: [.3, .15], seg: 16, rings: 4 }); tube(t, [[.42, 1.36, .72], [.6, 1.72, .7]], [.016, .01], BRONZE, { seg: 5 }); }   // palette and brush
}

function make(name, a, science) {
  const [x, z] = spot(a), ring = rect(x, z, DEEP + .3, LEN + .3, heading - Math.PI / 2), h = {
    name, home: 'backbay', anchor: [x, z], outline: [ring], height: 4.6, error: [.03, .22, 1.0], open: true, bare: true,
    build(k) { seated(new Pen(k, x, z, heading), k.lod, science); },
  };
  STATUES_WEST.push({ h, home: 'backbay', x, z, ring: tidy(ring) });       // solid once the streets are laid out (statueObstacles)
  return h;
}
export const libraryStatues = [make('Science, Boston Public Library', -10.4, true), make('Art, Boston Public Library', 10.4, false)];
libraryStatues[0].after = (world, streets, to) => {
  const t = to(0, 0); if (t[0] || t[1]) return;
  const base = world.pavementY;
  world.pavementY = (x, z, ref) => base(x, z, ref) + terrace(x, z);
  for (const l of streets.lamps) { const d = (l.x - o[0]) * n[0] + (l.z - o[1]) * n[1], a = (l.x - o[0]) * u[0] + (l.z - o[1]) * u[1]; if (Math.abs(d) < 2 && Math.abs(a) < 12) l.y = -30; }
};

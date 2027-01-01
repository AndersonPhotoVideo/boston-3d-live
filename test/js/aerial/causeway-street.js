import { tidy, beam, SURF, rng } from './kit.js';
import { announce, frame, slab, quad, tone, atlas, sheet, streetStretch, swing } from './cambridge-parts.js';
import { shrub, globes } from './park-parts.js';
import { Glasshouse } from './glasshouse.js';
import { causeway, POSTS, BLOCKS } from './causeway-plan.js';
import { coneLamp, twinLamp, ribbed, pole, IRON } from './causeway-parts.js';
import { RINGS, west, east } from './causeway-buildings.js';
import { SIGNS } from './causeway-signs.js';

const WEST = ['touchstone', 'row', 'bar', 'harp', 'n97', 'n109'], EAST = ['halftime', 'n123', 'santander', 'avenir', 'tavern', 'courtyard', 'n239', 'n251', 'n226'];
const put = r => tidy(r).map(causeway.place);
const NOTCH = [[90, 55], [91.4, 55], [91.4, 56.4], [90, 56.4]];
const bare = { ...causeway, plan: { ...causeway.plan, lamps: [] } };

const furniture = {
  west(F, k) {
    for (const [s, z] of POSTS) ribbed(k, s, z);
    pole(k, 44.5, -14.6, 13.5, [0, 1]);
    const f = frame([131.9, 14.45], [127.2, 14.45]); for (let i = 0; i < 3; i++) { const t = .15 + i * 1.55; slab(k, f, t, t + 1.2, 0, .1, -.34, .34, '#a7a39a', { rear: true }); slab(k, f, t + .05, t + 1.15, .1, 1.5 - (i % 2) * .25, -.3, .3, '#8f9698', { rear: true, lo: .78 }); slab(k, f, t + .58, t + .62, .16, 1.2, .3, .31, '#565c5e'); slab(k, f, t + .66, t + .7, .6, .8, .3, .34, '#33373a'); }
  },
  east(F, k) {
    for (const [a, b] of BLOCKS) { const f = frame([a, -12.35], [b, -12.35]); slab(k, f, 0, b - a, 0, .5, -.65, 0, '#b3aea4', { finish: SURF.GRANITE, rear: true, lo: .76 }); if (!k.lod) for (let t = 1.4; t < b - a; t += 1.4) slab(k, f, t - .015, t + .015, .02, .5, 0, .008, '#6d6961'); }
    { const s = 216.5, z = 14.4; k.cyl(s, z, .5, .5, 0, .35, '#1e2322', { seg: 16 }); k.cyl(s, z, .42, .42, .35, 2.9, '#27302d', { seg: 16 }); k.cyl(s, z, .5, .5, 2.9, 3.05, '#1e2322', { seg: 16 }); k.dome(s, z, .46, 3.05, .45, '#2f5b4c', { seg: 16, rings: 5 }); k.cyl(s, z, .05, .01, 3.45, 3.95, '#c8a94f', { seg: 6 }); for (const [dx, dz] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const n = [dx, dz], u = [-dz, dx], c = [s + n[0] * .44, z + n[1] * .44], f = frame([c[0] - n[1] * -.42, c[1] + n[0] * -.42], [c[0] - n[1] * .42, c[1] + n[0] * .42]); F.s.on(f, 'canalst', .42, .02, 1.65, .82); } }
    for (const s of [459, 460.2]) { const f = frame([s + .32, 14.75], [s - .32, 14.75]); for (const t of [.06, .58]) slab(k, f, t - .04, t + .04, 0, .22, -.5, -.04, '#20386b'); slab(k, f, 0, .64, .22, 1.12, -.58, 0, '#28498c', { rear: true, lo: .8 }); k.cyl(s, 15.04, .01, .01, 1, 1.01, '#28498c'); slab(k, f, .02, .62, 1.12, 1.34, -.5, -.08, '#28498c', { rear: true }); slab(k, f, .14, .5, .96, 1.06, 0, .02, '#16264a'); slab(k, f, .1, .54, .55, .8, 0, .008, '#e9e6de'); }
    { const f = frame([261.9, -12.2], [260.1, -12.2]); for (const g of [f, frame(f.b, f.a)]) F.s.on(g, 'rail', .9, .05, 3.1, 1.9); slab(k, f, -.06, 1.86, 2.8, 3.4, -.035, .035, '#7b2f83', { rear: true, metal: true }); for (const t of [0, 1.8]) beam(k, f.at(t, 0, 0), f.at(t, 0, 2.85), .08, IRON, { metal: true }); }
  },
};

function half(name, from, to, s0, s1, draw, keys, extra = []) {
  const stretch = streetStretch(bare, name + ' street', s0, s1, -14, 17, {
    home: 'zakim', more(k) { const glow = []; for (const p of causeway.plan.lamps) if (p.x >= s0 && p.x < s1) (p.x > 334 ? twinLamp : coneLamp)(k, p.x, p.z, p.s, glow); furniture[from](to.F, k); globes(k, glow, .25, 5.5); },
  });
  return {
    name, home: 'zakim', wide: true, ghost: true, open: true, height: 49, error: [.1, .35, 2], outline: [...keys.map(q => put(RINGS[q])), ...extra.map(put)], walls: keys.map(q => put(RINGS[q])),
    build(k, at, world) {
      const A = k.lod > 1 ? null : atlas(k.T, 'causeway', SIGNS, { size: 1024, scale: k.mobile ? 1 : 2 }), S = sheet(k.T), g = new Glasshouse(k, 1.3);
      S.on = (f, sign, t, o, y, w, flip = false) => { const r = A.at[sign], h = w / r[4], n = [f.n[0], 0, f.n[1]], a = t - w / 2, b = t + w / 2, P = flip ? [b, a, a, b] : [a, b, b, a]; S.add([f.at(P[0], o, y - h / 2), f.at(P[1], o, y - h / 2), f.at(P[2], o, y + h / 2), f.at(P[3], o, y + h / 2)], flip ? n.map(v => -v) : n, r); };
      const F = to.F = { k, g, s: S };
      draw(F);
      if (k.lod > 1) return swing(k, causeway.axis);
      g.finish();
      const at2 = k.extras.length;
      stretch.build(k, at, world);
      if (S.size) { const m = S.mesh(A.material), B = { batches: {}, extras: [m], T: k.T }; swing(B, causeway.axis); k.extras.splice(at2, 0, m); }
    },
  };
}
export const causewayStreet = [half('Causeway Street west', 'west', {}, -10, 170, west, WEST, [NOTCH]), half('Causeway Street east', 'east', {}, 170, 495, east, EAST)];
announce('causeway', SIGNS, { size: 1024 });

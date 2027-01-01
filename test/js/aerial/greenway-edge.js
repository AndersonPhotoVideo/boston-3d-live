import { leafOut } from './park-parts.js';
import { frame, slab, pit, rack, bin, bike, cafeTables } from './cambridge-parts.js';
import { merged } from './seaport-street-parts.js';
import { dresser } from './seaport-street-glow.js';
import { LANTERN, lanterns, railing } from './summer-street-parts.js';
import { umbrella } from './west-parts.js';
import { TREES, LAMPS, BENCHES, BINS, RACKS, DOCK, PATIO } from './greenway-edge-plan.js';
import { SIGNS } from './greenway-edge-signs.js';
import { BLOCKS, GABLE, PAINTED, brick, gable, painted } from './greenway-edge-blocks.js';
import { COAST, COPPER, CORE, SLABS, NORTH, SOUTH, PORCHES, GARAGE, coast, copper, marketplace, garage } from './greenway-edge-towers.js';

const dress = dresser('greenedge', { shape: LANTERN, size: 2048 }), IRON = '#23282a';
const turn = ([x, z, d]) => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return (u, v = 0) => [x + u * c - v * s, z + u * s + v * c]; };
function settle(k, p) { const g = turn(p), f = frame(g(-.9), g(.9)); for (const o of [-.19, -.06, .07, .2]) slab(k, f, 0, 1.8, .42, .47, o - .05, o + .05, IRON, { rear: true, left: !k.lod, right: !k.lod }); for (const t of [.2, 1.6]) for (const o of [-.17, .17]) slab(k, f, t - .03, t + .03, 0, .42, o - .03, o + .03, IRON, { rear: true, top: false }); }
function docks(k, S) {
  const g = turn(DOCK), rot = DOCK[2] * Math.PI / 180; slab(k, frame(g(-7, .5), g(7, .5)), 0, 14, 0, .07, -.9, .1, '#7d8284', { rear: true }); if (k.lod > 1) return;
  for (let i = 0; i < 11; i++) { const u = -6.2 + i * 1.24; k.box(...g(u, .25), .22, .4, .07, .86, '#8d9598', { rot }); k.box(...g(u, .2), .16, .2, .86, 1.02, '#22282a', { rot }); if (![2, 5, 9].includes(i)) bike(k, ...g(u, -.75), rot + Math.PI / 2, '#2c6fa8', 1); }
  const f = frame(g(7.5, .1), g(8.5, .1)); slab(k, f, 0, 1, 0, 2.5, -.15, .15, '#3c464b', { rear: true }); for (const q of [f, frame(f.b, f.a)]) S.on(q, 'bikes', .5, .17, 1.45, .84);
}
function street(k, glow, keep) {
  LAMPS.filter(keep).forEach(([x, z]) => lanterns(k, x, z, glow)); if (k.lod > 1) return;
  TREES.filter(keep).forEach(([x, z], i) => pit(k, x, z, 1, 900 + i)); BENCHES.filter(keep).forEach(p => settle(k, p)); BINS.filter(keep).forEach(([x, z]) => bin(k, { x, z })); RACKS.filter(keep).forEach(([x, z], i) => rack(k, { x, z, bikes: 1 + i % 2 }, i));
}
function patio(k) {
  if (k.lod > 1) return; const f = frame([419.2, 341.3], [423.4, 325.9]), spots = [f.L - 1.9, f.L - 4.5]; cafeTables(k, frame(f.p(0, 1), f.p(f.L, 1)), spots, { colour: '#2f3a35' }); for (const t of spots) umbrella(k, ...f.p(t, 1.5), '#3d6b4c', { r: 1.2 });
  for (const [a, b] of [[0, 1], [1, 2], [2, 3]]) railing(k, PATIO[a], PATIO[b], { high: .95, every: .3 });
}
const hero = (name, rings, height, keep, draw) => ({
  name, home: 'civic', height, error: [.2, .5, 1.6], wide: true, ghost: true, outline: rings,
  build(k) { const glow = []; merged(k, () => { dress(k, SIGNS, (F, S) => { street(k, glow, keep); draw({ ...F, k }, S); }, glow); }); leafOut(k); },
});
const { oliver, wharf402, panera, canopy } = BLOCKS;
export const greenwayEdge = [
  hero('Greenway edge, Oliver Street to India Street', [oliver.ring, wharf402.ring, COAST, panera.ring, COPPER], 48, ([, z]) => z > 120, (F, S) => { for (const o of [oliver, wharf402, panera]) brick(F, S, o); coast(F); copper(F, S); patio(F.k); }),
  hero('Greenway edge, State Street to Commercial Street', [CORE, ...SLABS, NORTH, SOUTH, ...PORCHES, GARAGE, canopy.ring, GABLE, PAINTED], 56, ([, z]) => z <= 120, (F, S) => { marketplace(F, S); garage(F, S); brick(F, S, canopy); gable(F.k); painted(F.k); docks(F.k, S); }),
];

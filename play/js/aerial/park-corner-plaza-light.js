import { inside } from './kit.js';
import { nightOnly } from './hub.js';
import { onTod } from '../night.js';
import { share, makers } from './shared.js';
import { OUTLINE, heads, globeLamps } from './park-corner-plaza-plan.js';

const WARM = [1, .76, .47], GAIN = .95;
let lit = null, night = 0;
const follow = () => lit?.color.setScalar(GAIN * night);
onTod('park-corner-light', cur => { night = cur.night; follow(); });
makers.set('park-corner-light', T => {
  if (!lit) { lit = share(new T.MeshBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }), 'park-corner-light'); follow(); }
  return lit;
});

const LAMPS = [...heads.map(([x, z]) => [x, 9.5, z, 1, 10, 1]), ...globeLamps.map(([x, z]) => [x, 3.2, z, .6, 3.6, 0])];
const shine = (x, y, z, a, b, c, all = LAMPS) => all.reduce((sum, [u, v, w, power, reach, down]) => { const p = u - x, q = v - y, r = w - z, d = Math.hypot(p, q, r) || 1; return sum + power * (down ? Math.min(1, Math.max(0, q / d) * 1.6) : 1) * (.25 + .75 * Math.max(0, (p * a + q * b + r * c) / d)) / (1 + d * d / (reach * reach)); }, 0);

export function lamplight(k, from) {
  const { p, n, c, i } = k.batches.body;
  if (i.length <= from) return;
  const { T } = k, P = [], C = [], I = [], seen = new Map();
  const at = j => {
    if (seen.has(j)) return seen.get(j);
    const o = j * 3, e = shine(p[o], p[o + 1], p[o + 2], n[o] / 127, n[o + 1] / 127, n[o + 2] / 127), id = P.length / 3;
    P.push(p[o], p[o + 1], p[o + 2]); for (let q = 0; q < 3; q++) C.push((c[o + q] / 255 * .95 + .01) * e * WARM[q]);
    seen.set(j, id); return id;
  };
  for (let j = from; j < i.length; j += 3) { const t = [at(i[j]), at(i[j + 1]), at(i[j + 2])]; if (t.some(v => C[v * 3] > .003)) I.push(...t); }
  const X = (heads[0][0] + heads[1][0]) / 2, Z = (heads[0][1] + heads[1][1]) / 2, R = 15, step = k.lod ? 2.5 : 1.25, N = Math.ceil(R / step), cell = new Map(), key = (a, b) => a * 999 + b;
  for (let a = -N; a <= N; a++) for (let b = -N; b <= N; b++) {
    const x = X + a * step, z = Z + b * step, d = Math.hypot(a, b) * step; if (d > R + step * 1.5) continue;
    const fade = Math.max(0, 1 - (d / R) ** 2) ** 1.5, e = shine(x, .2, z, 0, 1, 0, LAMPS.slice(0, heads.length)) * fade * (inside([x, z], OUTLINE) ? .17 : .14);
    cell.set(key(a, b), P.length / 3); P.push(x, .21, z); C.push(...WARM.map(q => q * e));
  }
  for (const [id, v] of cell) { const r = cell.get(id + 999), s = cell.get(id + 1), t = cell.get(id + 1000); if (r !== undefined && s !== undefined && t !== undefined && C[v * 3] + C[r * 3] + C[s * 3] + C[t * 3] > .001) I.push(v, s, t, v, t, r); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3)); g.setIndex(new T.BufferAttribute(new (P.length > 196000 ? Uint32Array : Uint16Array)(I), 1)); g.computeBoundingSphere();
  const m = new T.Mesh(g, makers.get('park-corner-light')(T));
  m.name = 'park-corner-light'; m.renderOrder = 1; k.extras.push(m); nightOnly(k);
}

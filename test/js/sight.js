import * as T from '../vendor/three.module.min.js';
import { forget, hidden } from './horizon.js';
import { corners } from './pack.js';

export const sight = { on: true, ranges: true };
const planes = new Float64Array(24);
let live = 0, drawing = false, tick = 0;

const outside = (x0, y0, z0, x1, y1, z1) => {
  for (let i = 0; i < 24; i += 4) { const a = planes[i], b = planes[i + 1], c = planes[i + 2]; if (a * (a > 0 ? x1 : x0) + b * (b > 0 ? y1 : y0) + c * (c > 0 ? z1 : z0) + planes[i + 3] < 0) return true; }
  return false;
};

const BITE = 700, GROW = .35, LOOSE = 1.5;
export function bitten(geometry, size = BITE) {
  const p = geometry.attributes.position, index = geometry.index;
  if (!p?.array || !index?.array || p.isInterleavedBufferAttribute) return null;
  const total = index.count, n = Math.max(1, Math.round(total / size / 3)), box = new Float32Array(n * 6), at = new Uint32Array(n + 1), A = p.normalized ? null : p.array, I = index.array, w = p.itemSize;
  for (let k = 0; k <= n; k++) at[k] = Math.round(total / 3 * k / n) * 3;
  for (let k = 0; k < n; k++) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (let i = at[k]; i < at[k + 1]; i++) {
      const v = I[i], j = v * w, x = A ? A[j] : p.getX(v), y = A ? A[j + 1] : p.getY(v), z = A ? A[j + 2] : p.getZ(v);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    box.set([x0, y0, z0, x1, y1, z1], k * 6);
  }
  return { n, box, at, wide: I.BYTES_PER_ELEMENT === 4 };
}
export function bite(geometry, size) { geometry.userData.bites = bitten(geometry, size); }
export function portion(root) {
  root.traverse(o => {
    const g = o.geometry;
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !g?.index?.array || g.index.count < 6000 || g.userData.bites || g.userData.pack || g.isInstancedBufferGeometry || [o.material].flat().some(m => m.transparent)) return;
    const p = g.attributes.position;
    if (p?.array && !p.isInterleavedBufferAttribute && p.itemSize === 3) { bite(g); if (g.userData.bites) g.userData.bites.index = g.index; }
  });
}
export function rejoin(geometry, parts) {
  const all = parts.map(g => g.userData.bites);
  if (!all.every(Boolean)) return;
  const n = all.reduce((s, b) => s + b.n, 0), box = new Float32Array(n * 6), at = new Uint32Array(n + 1);
  let k = 0, base = 0;
  for (const b of all) { box.set(b.box, k * 6); for (let i = 0; i < b.n; i++) at[k + i] = base + b.at[i]; k += b.n; base += b.at[b.n]; }
  at[n] = base;
  geometry.userData.bites = { n, box, at, wide: geometry.index.array.BYTES_PER_ELEMENT === 4 };
}
export function* sorted(geometry, cell = 48) {
  const p = geometry.attributes.position.array, I = geometry.index.array, n = I.length / 3, key = new Float64Array(n);
  const mix = v => { v &= 1023; v = (v | v << 8) & 0xff00ff; v = (v | v << 4) & 0xf0f0f0f; v = (v | v << 2) & 0x33333333; return (v | v << 1) & 0x55555555; };
  for (let i = 0; i < n; i++) {
    const a = I[i * 3] * 3, b = I[i * 3 + 1] * 3, c = I[i * 3 + 2] * 3, x = Math.floor((p[a] + p[b] + p[c]) / 3 / cell) + 512, z = Math.floor((p[a + 2] + p[b + 2] + p[c + 2]) / 3 / cell) + 512;
    key[i] = (mix(x) + mix(z) * 2) * 1048576 + i;
    if (i % 20000 === 19999) yield;
  }
  key.sort();
  yield;
  const out = new I.constructor(I.length);
  for (let i = 0; i < n; i++) { const t = key[i] % 1048576 * 3; out[i * 3] = I[t]; out[i * 3 + 1] = I[t + 1]; out[i * 3 + 2] = I[t + 2]; }
  I.set(out);
  geometry.index.needsUpdate = true;
}
export function* ground(group) {
  const done = new Set();
  for (const o of group.children) {
    const g = o.geometry;
    if (!o.isMesh || o.isInstancedMesh || !g?.index?.array || done.has(g) || g.index.count < 6000 || /^(bld|ground|markings)/.test(o.name)) continue;
    done.add(g);
    yield* sorted(g);
    bite(g); g.userData.flat = true; if (g.userData.bites) g.userData.bites.index = g.index;
    yield;
  }
}

const box = new T.Box3(), side = new T.Vector3();
function turned(x0, y0, z0, x1, y1, z1, m, out, o, grow = GROW) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hy = (y1 - y0) / 2, hz = (z1 - z0) / 2;
  for (let r = 0; r < 3; r++) {
    const c = m[r] * cx + m[4 + r] * cy + m[8 + r] * cz + m[12 + r], h = Math.abs(m[r]) * hx + Math.abs(m[4 + r]) * hy + Math.abs(m[8 + r]) * hz + grow;
    out[o + r] = c - h; out[o + 3 + r] = c + h;
  }
}
const plainly = m => m.depthTest && m.depthFunc === T.LessEqualDepth;
function sized(o) {
  const g = o.geometry; let s = o.seen;
  if (!s || s.g !== g) {
    const ok = o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !g.morphAttributes?.position && (g.userData.flat || [o.material].flat().every(plainly)), known = g.userData.bites, bites = known && known.at.at(-1) === corners(g) && (!known.index || known.index === g.index) ? known : null;
    const own = !g.userData.flat && (g.isInstancedBufferGeometry || g.attributes.position?.itemSize !== 3 || [o.material].flat().some(m => m.isShaderMaterial));
    if (ok && !own && !g.boundingBox && g.attributes.position?.array) g.computeBoundingBox();
    s = o.seen = { g, ok, own, grow: known || g.userData.flat ? GROW : LOOSE, m: new Float64Array(16).fill(NaN), box: new Float32Array(6), bites: ok && bites ? new Float32Array(bites.box.length) : null, tick: -1, shown: false, runs: [] };
  }
  if (!s.ok) return null;
  const e = o.matrixWorld.elements, m = s.m;
  for (let i = 0; i < 15; i++) if (m[i] !== e[i]) {
    m.set(e);
    const q = g.boundingBox || box.setFromCenterAndSize(g.boundingSphere.center, side.setScalar(2 * g.boundingSphere.radius));
    turned(q.min.x, q.min.y, q.min.z, q.max.x, q.max.y, q.max.z, e, s.box, 0, s.grow);
    if (s.bites) { const f = g.userData.bites.box; for (let k = 0; k < f.length; k += 6) turned(f[k], f[k + 1], f[k + 2], f[k + 3], f[k + 4], f[k + 5], e, s.bites, k); }
    break;
  }
  return s;
}
const MOST = 4, still = T.Object3D.prototype.onBeforeRender;
function seen(o) {
  const s = o.onBeforeRender === still ? sized(o) : null; if (!s) return true;
  if (!s.shown) { s.shown = true; return true; }
  const b = s.box;
  if (hidden(b[0], b[1], b[2], b[3], b[4], b[5])) return false;
  if (!s.bites || !sight.ranges) return true;
  const f = s.bites, at = s.g.userData.bites.at, n = at.length - 1, runs = s.runs;
  let count = 0, open = false;
  for (let k = 0, i = 0; k < n; k++, i += 6) {
    const vis = !outside(f[i], f[i + 1], f[i + 2], f[i + 3], f[i + 4], f[i + 5]) && !hidden(f[i], f[i + 1], f[i + 2], f[i + 3], f[i + 4], f[i + 5]);
    if (!vis) { open = false; continue; }
    if (open || count && (s.g.userData.singleRange || at[k] - runs[count - 1] <= (s.g.userData.bites.gap ?? 2100))) runs[count - 1] = at[k + 1]; else { runs[count++] = at[k]; runs[count++] = at[k + 1]; open = true; }
  }
  if (!count) return false;
  while (count > (s.g.userData.bites.most || MOST) * 2) {
    let best = 2, gap = Infinity;
    for (let i = 2; i < count; i += 2) if (runs[i] - runs[i - 1] < gap) { gap = runs[i] - runs[i - 1]; best = i; }
    for (let i = best - 1; i < count - 2; i++) runs[i] = runs[i + 2];
    count -= 2;
  }
  runs.length = count;
  if (count === 2 && !runs[0] && runs[1] === at[n]) return true;
  s.tick = tick;
  return true;
}
const CROWD = 64, LEAN = .6;
export function sparse(o, reach) {
  o.sparse = { still: o.frustumCulled && !!o.boundingSphere, reach, shown: false, of: null, version: -1, count: -1, n: 0, box: null, m: new Float64Array(16).fill(NaN) };
  o.frustumCulled = true;
  return o;
}
function laid(o, s) {
  const a = o.instanceMatrix, e = o.matrixWorld.elements, m = s.m, A = a.array, total = o.count;
  let same = s.of === a && s.version === a.version && s.count === total;
  for (let i = 0; same && i < 15; i++) if (m[i] !== e[i]) same = false;
  if (same || !A) return !!s.box;
  m.set(e); s.of = a; s.version = a.version; s.count = total;
  if (!s.reach && !o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
  const q = s.reach || o.geometry.boundingSphere, cx = q.center.x, cy = q.center.y, cz = q.center.z, n = s.n = Math.min(CROWD, total), box = s.box ||= new Float32Array(CROWD * 6);
  const wide = Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10]));
  for (let k = 0, j = 0, b = 0; k < n; k++, b += 6) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (const to = Math.round((k + 1) * total / n); j < to; j++) {
      const i = j * 16, a0 = A[i], a1 = A[i + 1], a2 = A[i + 2], a4 = A[i + 4], a5 = A[i + 5], a6 = A[i + 6], a8 = A[i + 8], a9 = A[i + 9], a10 = A[i + 10];
      const big = Math.max(a0 * a0 + a1 * a1 + a2 * a2, a4 * a4 + a5 * a5 + a6 * a6, a8 * a8 + a9 * a9 + a10 * a10);
      if (big === 0) continue;
      const u = a0 * cx + a4 * cy + a8 * cz + A[i + 12], v = a1 * cx + a5 * cy + a9 * cz + A[i + 13], w = a2 * cx + a6 * cy + a10 * cz + A[i + 14];
      const x = e[0] * u + e[4] * v + e[8] * w + e[12], y = e[1] * u + e[5] * v + e[9] * w + e[13], z = e[2] * u + e[6] * v + e[10] * w + e[14], r = q.radius * Math.sqrt(big) * wide + LEAN;
      if (x - r < x0) x0 = x - r; if (x + r > x1) x1 = x + r; if (y - r < y0) y0 = y - r; if (y + r > y1) y1 = y + r; if (z - r < z0) z0 = z - r; if (z + r > z1) z1 = z + r;
    }
    box[b] = x0; box[b + 1] = y0; box[b + 2] = z0; box[b + 3] = x1; box[b + 4] = y1; box[b + 5] = z1;
  }
  return true;
}
function some(o) {
  const s = o.sparse;
  if (!o.isInstancedMesh) { if (s.shown) return o.geometry.instanceCount > 0; s.shown = true; return true; }
  const known = laid(o, s);
  if (!s.shown) { s.shown = true; return true; }
  if (!known) return true;
  const f = s.box;
  for (let k = 0, i = 0; k < s.n; k++, i += 6) if (f[i] <= f[i + 3] && !outside(f[i], f[i + 1], f[i + 2], f[i + 3], f[i + 4], f[i + 5]) && !hidden(f[i], f[i + 1], f[i + 2], f[i + 3], f[i + 4], f[i + 5])) return true;
  return false;
}
function start(frustum) {
  live = 2;
  for (let i = 0; i < 6; i++) { const p = frustum.planes[i]; planes[i * 4] = p.normal.x; planes[i * 4 + 1] = p.normal.y; planes[i * 4 + 2] = p.normal.z; planes[i * 4 + 3] = p.constant; }
}
const plain = T.Frustum.prototype.intersectsObject;
T.Frustum.prototype.intersectsObject = function (o) {
  if (o.sparse) {
    if (o.sparse.still && !plain.call(this, o)) return false;
    if (!live) return true;
    if (live === 1) start(this);
    return some(o);
  }
  if (o.fixedSphere ? !this.intersectsSphere(o.fixedSphere) : !plain.call(this, o)) return false;
  if (o.fixedSphere && !o.geometry.userData.bites) return true;
  if (!live) return true;
  if (live === 1) start(this);
  return seen(o);
};
export const rest = () => { live = 0; };
export function through(draw) { tick++; live = sight.on ? 1 : 0; drawing = sight.on; try { draw(); } finally { live = 0; drawing = false; forget(); } }
export function hook(renderer, main) {
  const direct = renderer.renderBufferDirect, gl = renderer.getContext();
  renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    const s = object.seen;
    if (!drawing || camera !== main || !s || s.tick !== tick || s.g !== geometry || group) { direct(camera, scene, geometry, material, object, group); return; }
    const r = s.runs, d = geometry.drawRange, a = d.start, n = d.count, info = renderer.info.render, wide = geometry.userData.bites.wide;
    d.start = r[0]; d.count = r[1] - r[0];
    direct(camera, scene, geometry, material, object, group);
    d.start = a; d.count = n;
    for (let i = 2; i < r.length; i += 2) { const k = r[i + 1] - r[i]; gl.drawElements(gl.TRIANGLES, k, wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, r[i] * (wide ? 4 : 2)); info.calls++; info.triangles += k / 3; }
  };
}

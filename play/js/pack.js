import * as T from '../vendor/three.module.min.js';
import { finish } from './steps.js';
import { portion } from './sight.js';

const FINE = 32, MOST = 16383, BITE = 700, UV = 512, UV0 = 2048, NEED = ['position', 'normal', 'uv', 'color', 'surf'];

export const FITS = new Set(['body', 'glass', 'shop', 'aerial-body', 'aerial-facade']);
export const UNPACK_PARS = 'attribute vec4 code; attribute vec4 fineA; attribute vec4 fineB;\n';
export const UNPACK = `if (code.w > 1.5) {
          float bits = code.w - 2., low = fineA.w + (fineA.w < 0. ? 256. : 0.) + 256. * fineB.w;
          vSurf = mod(bits, 32.); bits = floor(bits / 32.);
          vMUv = uv / ${UV}. + vec2(mod(bits, 32.), floor(bits / 32.)) * ${65536 / UV}. - ${UV0}.;
          transformed += vec3(mod(low, 32.), mod(floor(low / 32.), 32.), floor(low / 1024.)) / ${FINE}. - .5;
        }`;

let shared = null;
function common() {
  if (shared) return shared;
  const list = new Uint16Array(MOST * 6);
  for (let q = 0, i = 0, v = 0; q < MOST; q++, v += 4) { list[i++] = v; list[i++] = v + 1; list[i++] = v + 2; list[i++] = v; list[i++] = v + 2; list[i++] = v + 3; }
  return shared = new T.BufferAttribute(list, 1);
}
function letGo() {
  const index = this.index;
  this.index = null;
  T.BufferGeometry.prototype.dispose.call(this);
  this.index = index;
}
export const corners = g => g.userData.pack?.quads ? g.userData.pack.quads * 6 : g.index?.count || 0;

function pairs(I) {
  const out = new Uint32Array(I.length / 3 * 4);
  let n = 0;
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i], b = I[i + 1], c = I[i + 2];
    if (i + 5 < I.length) {
      const d = I[i + 3], e = I[i + 4], f = I[i + 5];
      let far = -1, x = 0, y = 0, w = 0;
      for (let k = 0; k < 3 && far < 0; k++) {
        if (k === 0) { x = c; y = a; w = b; } else if (k === 1) { x = a; y = b; w = c; } else { x = b; y = c; w = a; }
        if (d === y && e === x) far = f; else if (e === y && f === x) far = d; else if (f === y && d === x) far = e;
      }
      if (far >= 0) { out[n++] = y; out[n++] = w; out[n++] = x; out[n++] = far; i += 3; continue; }
    }
    out[n++] = a; out[n++] = b; out[n++] = c; out[n++] = c;
  }
  return out.subarray(0, n);
}
const pick = (a, size, from, count) => {
  if (!from) return a;
  const to = new a.constructor(count * size);
  for (let i = 0, o = 0; i < count; i++) for (let j = 0, s = from[i] * size; j < size; j++) to[o++] = a[s + j];
  return to;
};
function frame(low, high) {
  const at = low.map((v, j) => Math.round((v + high[j]) / 2)), half = Math.max(...low.map((v, j) => Math.max(high[j] - at[j], at[j] - v)));
  for (let scale = 256; scale > 32; scale /= 2) if (half * scale < 32740) return { at, scale };
  return null;
}

function chop(P, order, quads, wide, { at, scale }) {
  const step = quads ? 4 : 3, units = order.length / step, turn = quads ? 6 : 3, n = Math.max(1, Math.round(units * turn / 3 / BITE)), box = new Float32Array(n * 6), ends = new Uint32Array(n + 1);
  for (let k = 0; k <= n; k++) ends[k] = Math.round(units * k / n) * turn;
  for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) {
    let low = Infinity, high = -Infinity;
    for (let i = ends[k] / turn * step, end = ends[k + 1] / turn * step; i < end; i++) { const v = P[order[i] * 3 + j]; if (v < low) low = v; if (v > high) high = v; }
    box[k * 6 + j] = (low - at[j]) * scale; box[k * 6 + j + 3] = (high - at[j]) * scale;
  }
  return { n, box, at: ends, wide };
}
function chain(list, wide, { at, scale }) {
  const all = list.map(g => g.userData.bites);
  if (!all.every(Boolean)) return null;
  const n = all.reduce((s, b) => s + b.n, 0), box = new Float32Array(n * 6), ends = new Uint32Array(n + 1);
  let k = 0, base = 0;
  list.forEach((g, i) => {
    const b = all[i], p = g.userData.pack;
    for (let q = 0; q < b.box.length; q++) box[k * 6 + q] = (b.box[q] / p.scale + p.at[q % 3] - at[q % 3]) * scale;
    for (let q = 0; q < b.n; q++) ends[k + q] = base + b.at[q];
    k += b.n; base += b.at[b.n];
  });
  ends[n] = base;
  return { n, box, at: ends, wide };
}

export function squeeze(g, cut = false) {
  const A = g.attributes, count = A.position?.count, I = g.index?.array;
  if (!I || !count || I.length < 3 || NEED.some(k => !A[k]?.array || A[k].isInterleavedBufferAttribute || A[k].itemSize !== (k === 'uv' ? 2 : k === 'surf' ? 1 : 3))) return null;
  const P = A.position.array, N = A.normal.array, U = A.uv.array, C = A.color.array, S = A.surf.array;
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < P.length; i += 3) for (let j = 0; j < 3; j++) { const v = P[i + j]; if (v < low[j]) low[j] = v; if (v > high[j]) high[j] = v; }
  const box = frame(low, high);
  if (!box) return null;
  for (let i = 0; i < U.length; i++) if (!(U[i] > -UV0 && U[i] < UV0 - 129)) return null;
  for (let i = 0; i < S.length; i++) if (!(S[i] >= 0 && S[i] < 31.5)) return null;
  if (C instanceof Float32Array) for (let i = 0; i < C.length; i++) if (!(C[i] > -1e-6 && C[i] < 1.00001)) return null;
  const extra = Object.keys(A).filter(k => !NEED.includes(k)), small = N instanceof Int8Array, own = extra.reduce((s, k) => s + A[k].itemSize * A[k].array.BYTES_PER_ELEMENT, small ? 20 : 28);
  let from = pairs(I), quads = from.length / 4, index = null;
  if (quads > MOST || from.length * own > count * own + I.length * 2) { from = null; quads = 0; index = count > 65535 ? new Uint32Array(I) : new Uint16Array(I); }
  const n = from ? from.length : count, { at, scale } = box, k = scale * FINE;
  const place = new Int16Array(n * 4), turn = new (small ? Int8Array : Int16Array)(n * 4), tint = new (small ? Uint8Array : Uint16Array)(n * 4), wrap = new Uint16Array(n * 2);
  const up = small ? 1 : 32767, light = C instanceof Uint8Array ? small ? 1 : 257 : small ? 255 : 65535;
  for (let i = 0; i < n; i++) {
    const v = from ? from[i] : i, a = v * 3, o = i * 4;
    const x = Math.round((P[a] - at[0]) * k) + 16, y = Math.round((P[a + 1] - at[1]) * k) + 16, z = Math.round((P[a + 2] - at[2]) * k) + 16;
    const u = Math.round((U[v * 2] + UV0) * UV), w = Math.round((U[v * 2 + 1] + UV0) * UV), fine = x & 31 | (y & 31) << 5 | (z & 31) << 10;
    place[o] = x >> 5; place[o + 1] = y >> 5; place[o + 2] = z >> 5; place[o + 3] = 2 + Math.round(S[v]) + 32 * (u >> 16) + 1024 * (w >> 16);
    wrap[i * 2] = u & 65535; wrap[i * 2 + 1] = w & 65535;
    for (let j = 0; j < 3; j++) { turn[o + j] = Math.round(N[a + j] * up); tint[o + j] = Math.min(small ? 255 : 65535, Math.max(0, Math.round(C[a + j] * light))); }
    if (small) { turn[o + 3] = fine & 255; tint[o + 3] = fine >> 8; } else turn[o + 3] = fine;
  }
  if (!g.boundingSphere) g.computeBoundingSphere();
  const s = g.boundingSphere, ball = [...[s.center.x, s.center.y, s.center.z].map((v, j) => (v - at[j]) * scale), s.radius * scale];
  return { at, scale, low, high, quads, index, ball, bites: cut ? chop(P, from || I, quads, index instanceof Uint32Array, box) : null, views: [
    [place, 4, [['position', 3, 0, false], ['code', 4, 0, false]]], [turn, 4, [['normal', 3, 0, true], ['fineA', 4, 0, false]]],
    [tint, 4, [['color', 3, 0, true], ['fineB', 4, 0, false]]], [wrap, 2, [['uv', 2, 0, false]]],
    ...extra.map(name => [pick(A[name].array, A[name].itemSize, from, n), A[name].itemSize, [[name, A[name].itemSize, 0, A[name].normalized]]])] };
}
export const buffers = bag => [...bag.views.map(v => v[0].buffer), ...bag.index ? [bag.index.buffer] : []];

export function dress(bag) {
  const g = new T.BufferGeometry(), { at, scale, low, high, quads, index, ball, views, bites } = bag, edge = q => new T.Vector3(...q.map((v, j) => (v - at[j]) * scale));
  for (const [array, stride, names] of views) {
    if (names.length === 1) { const [name, size, , unit] = names[0]; g.setAttribute(name, new T.BufferAttribute(array, size, unit)); continue; }
    const data = new T.InterleavedBuffer(array, stride);
    for (const [name, size, offset, unit] of names) g.setAttribute(name, new T.InterleavedBufferAttribute(data, size, offset, unit));
  }
  if (quads) { g.setIndex(common()); g.setDrawRange(0, quads * 6); g.dispose = letGo; } else g.setIndex(new T.BufferAttribute(index, 1));
  g.boundingSphere = new T.Sphere(new T.Vector3(ball[0], ball[1], ball[2]), ball[3]);
  g.boundingBox = new T.Box3(edge(low), edge(high));
  g.userData.pack = { at, scale, low, high, quads };
  if (bites) g.userData.bites = bites;
  return g;
}
const shift = new T.Vector3();
export function seat(mesh) {
  const { at, scale } = mesh.geometry.userData.pack;
  mesh.updateMatrix();
  mesh.position.copy(shift.set(at[0], at[1], at[2]).applyMatrix4(mesh.matrix));
  mesh.scale.multiplyScalar(1 / scale);
  mesh.updateMatrix();
  return mesh;
}
export function shrink(mesh, cut) {
  const bag = squeeze(mesh.geometry, cut);
  if (!bag) return false;
  mesh.geometry = dress(bag);
  seat(mesh);
  return true;
}

function drop() { this.array = null; }
export function lighten(g) {
  if (!g.boundingSphere) g.computeBoundingSphere();
  for (const a of [g.index, ...Object.values(g.attributes)]) if (a && a !== shared && !a.isInstancedBufferAttribute) (a.isInterleavedBufferAttribute ? a.data : a).onUpload(drop);
}

export function* condenseSteps(root, fits = m => FITS.has(m.name)) {
  const list = [];
  root.traverse(m => { if (m.isMesh && !m.isInstancedMesh && !m.geometry.userData.pack && fits(m)) list.push(m); });
  for (const m of list) { yield; if (!shrink(m, true)) { portion(m); slim(m.geometry); } lighten(m.geometry); }
}
export const condense = root => finish(condenseSteps(root));
function slim(g) {
  for (const [name, Kind, most] of [['normal', Int16Array, 32767], ['color', Uint16Array, 65535]]) {
    const a = g.attributes[name], from = a?.array;
    if (!(from instanceof Float32Array) || a.itemSize !== 3 || from.some(v => !(v <= 1.00001 && v >= (name === 'color' ? 0 : -1.00001)))) continue;
    const to = new Kind(a.count * 4);
    for (let i = 0, o = 0; i < from.length; i += 3, o += 4) for (let j = 0; j < 3; j++) to[o + j] = Math.max(-most, Math.min(most, Math.round(from[i + j] * most)));
    g.setAttribute(name, new T.InterleavedBufferAttribute(new T.InterleavedBuffer(to, 4), 3, 0, true));
  }
}
const STREETS = ['kerbs', 'gutters', 'roads', 'street opening', 'markings-white', 'markings-yellow', 'parks', 'paths', 'ground', 'ground far'];
export function lightenStreets(world) {
  for (const n of STREETS) { const g = world.group?.getObjectByName(n)?.geometry; if (g?.attributes.position) { slim(g); lighten(g); } }
  for (const m of world.buildingGroup?.children || []) if (m.geometry) { slim(m.geometry); lighten(m.geometry); }
}

const source = a => a.isInterleavedBufferAttribute ? a.data.array : a.array;
export function join(list) {
  const packs = list.map(g => g.userData.pack);
  if (packs.some(p => !p)) return null;
  const names = Object.keys(list[0].attributes).filter(k => k !== 'aReach'), low = [0, 1, 2].map(j => Math.min(...packs.map(p => p.low[j]))), high = [0, 1, 2].map(j => Math.max(...packs.map(p => p.high[j]))), box = frame(low, high);
  if (!box || list.some(g => names.some(k => !g.attributes[k] || !source(g.attributes[k]) || source(g.attributes[k]).constructor !== source(list[0].attributes[k]).constructor))) return null;
  const total = list.reduce((s, g) => s + g.attributes.position.count, 0), quads = packs.every(p => p.quads) && total <= MOST * 4 ? total / 4 : 0, { at, scale } = box, views = [], done = new Map();
  for (const k of names) {
    const a = list[0].attributes[k], tag = a.isInterleavedBufferAttribute ? a.data : a, stride = a.isInterleavedBufferAttribute ? a.data.stride : a.itemSize;
    if (done.has(tag)) { done.get(tag)[2].push([k, a.itemSize, a.offset, a.normalized]); continue; }
    const to = new (source(a).constructor)(total * stride); let n = 0;
    for (const g of list) { const from = source(g.attributes[k]); to.set(from, n); n += from.length; }
    const view = [to, stride, [[k, a.itemSize, a.offset || 0, a.normalized]]];
    done.set(tag, view); views.push(view);
  }
  const place = views.find(v => v[2][0][0] === 'position')[0], turn = views.find(v => v[2][0][0] === 'normal')[0], tint = views.find(v => v[2][0][0] === 'color')[0], small = turn instanceof Int8Array;
  let v = 0, corner = 0;
  const index = quads ? null : new (total > 65535 ? Uint32Array : Uint16Array)(list.reduce((s, g) => s + corners(g), 0));
  list.forEach((g, i) => {
    const p = packs[i], end = v + g.attributes.position.count, by = p.at.map((q, j) => (q - at[j]) * p.scale);
    if (index) { const I = g.index.array; for (let j = 0, n = corners(g); j < n; j++) index[corner++] = I[j] + v; }
    for (; v < end; v++) {
      const o = v * 4;
      if (p.scale === scale) { for (let j = 0; j < 3; j++) place[o + j] += by[j]; continue; }
      const old = small ? turn[o + 3] & 255 | tint[o + 3] << 8 : turn[o + 3], ratio = scale / p.scale;
      let fine = 0;
      for (let j = 0; j < 3; j++) { const q = Math.round(((place[o + j] + by[j]) * FINE + (old >> 5 * j & 31) - 16) * ratio) + 16; place[o + j] = q >> 5; fine |= (q & 31) << 5 * j; }
      if (small) { turn[o + 3] = fine & 255; tint[o + 3] = fine >> 8; } else turn[o + 3] = fine;
    }
  });
  const [cx, cy, cz] = low.map((q, j) => ((q + high[j]) / 2 - at[j]) * scale);
  let most = 0;
  for (let o = 0; o < place.length; o += 4) most = Math.max(most, (place[o] - cx) ** 2 + (place[o + 1] - cy) ** 2 + (place[o + 2] - cz) ** 2);
  const ball = [cx, cy, cz, Math.sqrt(most) + 1];
  return dress({ at, scale, low, high, quads, index, ball, views, bites: chain(list, index instanceof Uint32Array, box) });
}

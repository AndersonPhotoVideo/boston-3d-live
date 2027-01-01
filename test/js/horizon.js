import * as T from '../vendor/three.module.min.js';
import { convert } from './aerial/maps.js';

const BINS = 1024, TAU = Math.PI * 2, STEP = TAU / BINS, SHELLS = [16, 26, 40, 60, 90, 135, 200, 320], RANGE = 210, BEHIND = 2.5, CLOSE = 5, REACH = 130, S = SHELLS.length, TILE = 100;
const COS = new Float64Array(BINS + 1), SIN = new Float64Array(BINS + 1);
for (let i = 0; i <= BINS; i++) { COS[i] = Math.cos(i * STEP); SIN[i] = Math.sin(i * STEP); }
const wall = new Float32Array(BINS * S), from = new Float32Array(BINS * S), upto = new Float32Array(BINS * S), low = new Float32Array(BINS * S);
const eye = new T.Vector3(), view = new T.Matrix4(), aim = new T.Frustum();
export const horizon = { on: true, used: 0 };
let ready = false;

const turnOf = (x, z) => { const a = Math.atan2(z, x); return a < 0 ? a + TAU : a; };
function piece(bin, f0, f1, near, slope) {
  let s = 0; while (s < S && SHELLS[s] < near + BEHIND) s++;
  const slip = Math.min(.02, near * .0008) / (near * STEP);
  for (let i = s * BINS + bin; s < S; s++, i += BINS) {
    if (upto[i] <= from[i]) { from[i] = f0; upto[i] = f1; low[i] = slope; }
    else if (f0 <= upto[i] + slip && f1 >= from[i] - slip) { if (f0 < from[i]) from[i] = f0; if (f1 > upto[i]) upto[i] = f1; if (slope < low[i]) low[i] = slope; }
    else if (f1 - f0 > upto[i] - from[i]) { from[i] = f0; upto[i] = f1; low[i] = slope; }
    if (from[i] <= 1e-4 && upto[i] >= .9999) { if (low[i] > wall[i]) wall[i] = low[i]; from[i] = 1; upto[i] = 0; }
  }
}
function raise(ax, az, bx, bz, nx, nz, top) {
  ax -= eye.x; az -= eye.z; bx -= eye.x; bz -= eye.z;
  const p = -(ax * nx + az * nz), dh = top - eye.y;
  if (p < CLOSE || dh < .3) return;
  let a = turnOf(ax, az), d = turnOf(bx, bz) - a;
  if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
  if (d < 0) { a += d; d = -d; if (a < 0) a += TAU; }
  if (d < 1e-7) return;
  const u0 = a / STEP, u1 = u0 + d / STEP, i0 = Math.floor(u0), i1 = Math.floor(u1), long = Math.max(Math.hypot(ax, az), Math.hypot(bx, bz));
  if (i0 === i1) { piece(i0 % BINS, u0 - i0, u1 - i0, long, dh / long); return; }
  const at = u => -(nx * Math.cos(u * STEP) + nz * Math.sin(u * STEP)) / p;
  let last = at(i0 + 1), m = Math.min(at(u0), last);
  if (m > 0) piece(i0 % BINS, u0 - i0, 1, 1 / m, dh * m);
  let s = 0;
  for (let i = i0 + 1; i < i1; i++) {
    const k = i >= BINS ? i - BINS : i, v = -(nx * COS[k + 1] + nz * SIN[k + 1]) / p;
    m = v < last ? v : last; last = v;
    if (m <= 0) continue;
    const near = 1 / m + BEHIND;
    while (s > 0 && SHELLS[s - 1] >= near) s--;
    while (s < S && SHELLS[s] < near) s++;
    if (s === S) { s--; continue; }
    const j = s * BINS + k, slope = dh * m; if (slope > wall[j]) wall[j] = slope;
  }
  m = Math.min(at(u1), last);
  if (m > 0 && u1 > i1) piece(i1 % BINS, 0, u1 - i1, 1 / m, dh * m);
}

export function veil(P, height) {
  const tall = P.H - P.y0, top = Math.min(P.Hw, P.kind === 'row' || tall < 60 ? P.H : P.y0 + tall * .55) - .25;
  if (P.y0 > 1 || top - P.y0 < 3.2) return null;
  const e = new Float32Array(P.edges.length * 7);
  P.edges.forEach((q, i) => {
    let low = Infinity;
    for (let k = 0; k <= 4; k++) low = Math.min(low, height(q.p0[0] + (q.p1[0] - q.p0[0]) * k / 4, q.p0[1] + (q.p1[1] - q.p0[1]) * k / 4));
    e.set([q.p0[0], q.p0[1], q.p1[0], q.p1[1], q.N[0], q.N[1], top + low], i * 7);
  });
  return { e, row: P.kind === 'row', whole: undefined, held: undefined };
}
function faces(x, z) {
  for (let i = 0; i < 4; i++) { const p = aim.planes[i], n = p.normal; if (n.x * x + n.z * z + p.constant + (n.y > 0 ? 400 * n.y : -20 * n.y) < -REACH * Math.hypot(n.x, n.z)) return false; }
  return true;
}
function stands(c, b, joined) {
  const v = b.veil;
  if (!v || b.detached || b.look || b.sealed) return false;
  if (!(v.whole ??= v.row || c.buildings.whole(b))) return false;
  return !joined || (v.held ??= !c.seam || c.seam.holds(v.e));
}

const screens = new WeakMap();
function screen(item, height) {
  const sides = [];
  for (const [ring, tall] of item.e.h.screens) {
    const pts = ring.map(p => convert(item.e.h.home, 'common', ...p));
    let area = 0; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; });
    const way = area > 0 ? 1 : -1;
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .5) return;
      let low = Infinity; for (let k = 0; k <= 4; k++) low = Math.min(low, height(a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4));
      sides.push([...a, ...b, (b[1] - a[1]) / l * way, (a[0] - b[0]) / l * way, low + tall - .25]);
    });
  }
  return sides;
}
function handmade(city) {
  let used = 0;
  for (const item of city.heroes?.choices?.values() || []) {
    const e = item.e; if (!e.h.screens || e.lod < 0 || !e.made[e.lod] || !e.holder.visible) continue;
    if (Math.abs(eye.x - item.x) > RANGE + e.half || Math.abs(eye.z - item.z) > RANGE + e.half) continue;
    let sides = screens.get(item); if (!sides) screens.set(item, sides = screen(item, city.height));
    for (const q of sides) if ((eye.x - q[0]) * q[4] + (eye.z - q[1]) * q[5] >= .3) { used++; raise(...q); }
  }
  return used;
}

export function look(camera, city, mates, mixed, open) {
  ready = false;
  if (!open || !horizon.on) return;
  eye.setFromMatrixPosition(camera.matrixWorld);
  wall.fill(0); from.fill(1); upto.fill(0);
  let used = 0;
  const joined = mates.length > 0;
  aim.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const c of city.one ? city.rooms : [city, ...mates]) {
    const lead = c === city;
    if (!lead && mixed(c.key) < 1 || !c.buildings.group.visible) continue;
    const m = c.group.matrixWorld.elements, ca = m[0], cb = m[8], cc = m[2], cd = m[10], ox = m[12], oz = m[14], det = ca * cd - cb * cc;
    const px = eye.x - ox, pz = eye.z - oz, ex = (px * cd - pz * cb) / det, ez = (pz * ca - px * cc) / det;
    for (const t of c.buildings.tiles) {
      if (t.lod > 1 || !t.obj || t.settle) continue;
      const x = t.i * TILE, z = t.j * TILE;
      if (ex < x - RANGE || ex > x + TILE + RANGE || ez < z - RANGE || ez > z + TILE + RANGE) continue;
      const mx = x + TILE / 2, mz = z + TILE / 2;
      if (!faces(ca * mx + cb * mz + ox, cc * mx + cd * mz + oz)) continue;
      for (const b of t.list) {
        if (!stands(c, b, joined)) continue;
        const e = b.veil.e;
        for (let i = 0; i < e.length; i += 7) {
          if ((ex - e[i]) * e[i + 4] + (ez - e[i + 1]) * e[i + 5] < .3) continue;
          used++;
          if (lead) raise(e[i], e[i + 1], e[i + 2], e[i + 3], e[i + 4], e[i + 5], e[i + 6]);
          else {
            const ax = ca * e[i] + cb * e[i + 1] + ox, az = cc * e[i] + cd * e[i + 1] + oz, bx = ca * e[i + 2] + cb * e[i + 3] + ox, bz = cc * e[i + 2] + cd * e[i + 3] + oz, l = Math.hypot(bx - ax, bz - az) || 1;
            let nx = (bz - az) / l, nz = (ax - bx) / l;
            if ((eye.x - ax) * nx + (eye.z - az) * nz < 0) { nx = -nx; nz = -nz; }
            raise(ax, az, bx, bz, nx, nz, e[i + 6]);
          }
        }
      }
    }
  }
  if (city.one) used += handmade(city);
  horizon.used = used;
  for (let i = BINS; i < wall.length; i++) if (wall[i - BINS] > wall[i]) wall[i] = wall[i - BINS];
  ready = true;
}
export const forget = () => { ready = false; };
export function hidden(x0, y0, z0, x1, y1, z1) {
  if (!ready || y0 < -1.5) return false;
  const ex = eye.x, ez = eye.z, dx = ex < x0 ? x0 - ex : ex > x1 ? ex - x1 : 0, dz = ez < z0 ? z0 - ez : ez > z1 ? ez - z1 : 0, near = Math.sqrt(dx * dx + dz * dz);
  let s = S - 1; while (s >= 0 && SHELLS[s] > near) s--;
  if (s < 0) return false;
  const rise = y1 - eye.y, slope = rise > 0 ? rise / near : 0;
  let ax, az, bx, bz;
  if (ex < x0) { if (ez < z0) { ax = x1; az = z0; bx = x0; bz = z1; } else if (ez > z1) { ax = x0; az = z0; bx = x1; bz = z1; } else { ax = x0; az = z0; bx = x0; bz = z1; } }
  else if (ex > x1) { if (ez < z0) { ax = x1; az = z1; bx = x0; bz = z0; } else if (ez > z1) { ax = x0; az = z1; bx = x1; bz = z0; } else { ax = x1; az = z1; bx = x1; bz = z0; } }
  else if (ez < z0) { ax = x1; az = z0; bx = x0; bz = z0; } else { ax = x0; az = z1; bx = x1; bz = z1; }
  const a = turnOf(ax - ex, az - ez); let d = turnOf(bx - ex, bz - ez) - a; if (d < 0) d += TAU;
  const i0 = Math.floor(a / STEP), i1 = Math.floor((a + d) / STEP), base = s * BINS;
  if (wall[base + i0 % BINS] <= slope || wall[base + i1 % BINS] <= slope) return false;
  for (let i = i0 + 1; i < i1; i++) if (wall[base + (i >= BINS ? i - BINS : i)] <= slope) return false;
  return true;
}

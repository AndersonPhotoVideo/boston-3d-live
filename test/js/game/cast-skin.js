import { SURF_U } from '../surfaces.js';
import { HEAD_TEXELS, STREET, ROOM, JAW } from '../life/people-draw.js';

const { min, max, abs, hypot, floor, ceil, exp } = Math;

export const FACE = { value: .05 };
const lift = head => `
  { float at = smoothstep(.3, 1., uNight) * (${head}) * (1. - smoothstep(6., 13., length(vViewPosition))); totalEmissiveRadiance += diffuseColor.rgb * uFace * at * (.55 + .45 * max(0., dot(normal, normalize(vViewPosition)))) / (.12 + dot(diffuseColor.rgb, vec3(.21, .72, .07))); }`;

export function faceLight(group) {
  group.traverse(o => {
    const m = o.material; if (!m?.isMeshStandardMaterial || m.userData.faced) return; m.userData.faced = true; const before = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (s, r) => { before.call(m, s, r); s.uniforms.uFace = FACE; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFace;').replace(/(totalEmissiveRadiance \+= diffuseColor\.rgb \* uRoom[^;]*;)/, q => q + lift('smoothstep(-.02, .03, vNeck)')); };
    m.customProgramCacheKey = () => key.call(m) + '-cast'; m.needsUpdate = true;
  });
}

export function skinMaterial(T, pose, map, look = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, map, ...look });
  const own = { pPose: { value: pose }, uRoom: ROOM, uFace: FACE }; for (const k of ['uAO', 'uIrradiance', 'uAOBox', 'uNight', 'uLampGain']) own[k] = SURF_U[k];
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform highp sampler2D pPose; attribute vec3 bone; attribute vec2 wt; attribute float row; attribute vec4 face; attribute vec4 gaze; varying vec3 vPWorld; varying float vHead; vec3 pPos, pNor;
vec3 pSpin(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec2 pTurn(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(v.x * c - v.y * s, v.x * s + v.y * c); }
void skinned() { vec3 P = position, N = normal, B = bone; vec2 W = wt;
  if (bone.x > 39.5) { vec3 c = vec3(wt.y, bone.y, bone.z), q = P - c; int m = int(bone.x + .5); B = vec3(4., 0., 0.); W = vec2(1., 0.);
    if (m == 40) { q.xz = vec2(q.x * cos(gaze.x) - q.z * sin(gaze.x), q.x * sin(gaze.x) + q.z * cos(gaze.x)); q.yz = pTurn(q.yz, gaze.y); }
    else if (m == 41 || m == 42) { float a = m == 41 ? face.x * wt.x : -face.y * wt.x; q.yz = pTurn(q.yz, a); N.yz = pTurn(N.yz, a); }
    else q.y += .0085 * face.z + .0052 * face.w * -wt.x;
    P = c + q; }
  int r = int(row); vec4 h0 = texelFetch(pPose, ivec2(0, r), 0); pPos = pNor = vec3(0.); vHead = 0.;
  float kid = texelFetch(pPose, ivec2(${HEAD_TEXELS + 11}, r), 0).w; vec3 big = kid > 0. ? P + kid * (P - vec3(0., texelFetch(pPose, ivec2(${HEAD_TEXELS + 13}, r), 0).w, 0.)) : P;
  for (int i = 0; i < 3; i++) { float w = i == 0 ? W.x : i == 1 ? W.y : 1. - W.x - W.y; if (w < .004) continue; if (int(B[i]) == 4) vHead += w; int k = ${HEAD_TEXELS} + int(B[i]) * 2; vec4 q = texelFetch(pPose, ivec2(k, r), 0); pPos += w * (texelFetch(pPose, ivec2(k + 1, r), 0).xyz + pSpin(q, int(B[i]) == 4 ? big : P)); pNor += w * pSpin(q, N); }
  pPos = pPos * h0.w + h0.xyz; pNor = normalize(pNor); vPWorld = pPos; }`)
      .replace('#include <beginnormal_vertex>', 'skinned(); vec3 objectNormal = pNor;').replace('#include <begin_vertex>', 'vec3 transformed = pPos;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAO, uIrradiance; uniform vec4 uAOBox; uniform float uNight, uLampGain, uRoom, uFace;\nvarying vec3 vPWorld; varying float vHead;')
      .replace('#include <lights_fragment_end>', STREET + '\ntotalEmissiveRadiance += diffuseColor.rgb * uRoom * (.75 + .25 * inverseTransformDirection(normal, viewMatrix).y);' + (map ? lift('vHead') : ''));
  };
  m.customProgramCacheKey = () => map ? 'cast-skin' : 'cast-beast';
  return m;
}

export function skinMesh(T, geo, mat, most, name) {
  const g = new T.InstancedBufferGeometry(); for (const k of Object.keys(geo.attributes)) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index);
  const row = new T.InstancedBufferAttribute(new Float32Array(most), 1); row.setUsage(T.DynamicDrawUsage); g.setAttribute('row', row); g.instanceCount = 0; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4);
  const live = geo.userData.face ? ['face', 'gaze'].map(k => { const a = new T.InstancedBufferAttribute(new Float32Array(most * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; }) : null;
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = true; m.visible = false; m.name = name;
  let n = 0;
  return { mesh: m, clear() { n = 0; }, add(r, f) { if (n >= most) return; if (live && f) { live[0].array.set([f.blink, f.open, f.brow, f.cross], n * 4); live[1].array.set([f.gx, f.gy, f.round, 0], n * 4); } row.array[n++] = r; }, flush() { g.instanceCount = n; m.visible = n > 0; if (n) { row.needsUpdate = true; if (live) live[0].needsUpdate = live[1].needsUpdate = true; } } };
}

export const WHITE = [.004, .004];

export function kit(T) {
  const C = new T.Color();
  function fit(g, hex, bone = 0, uv = false) {
    if (g.index) g = g.toNonIndexed(); const n = g.attributes.position.count, c = new Float32Array(n * 3), b = new Float32Array(n * 3), w = new Float32Array(n * 2), u = uv ? g.attributes.uv.array : new Float32Array(n * 2).fill(WHITE[0]);
    C.set(hex); for (let i = 0; i < n; i++) { c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b; b[i * 3] = bone; w[i * 2] = 1; }
    const o = new T.BufferGeometry(); o.setAttribute('position', g.attributes.position); o.setAttribute('normal', g.attributes.normal);
    o.setAttribute('color', new T.BufferAttribute(c, 3)); o.setAttribute('bone', new T.BufferAttribute(b, 3)); o.setAttribute('wt', new T.BufferAttribute(w, 2)); o.setAttribute('uv', new T.BufferAttribute(new Float32Array(u), 2)); return o;
  }
  function join(list) {
    list = list.flat(9).filter(Boolean).map(g => g.index ? g.toNonIndexed() : g); const o = new T.BufferGeometry();
    for (const [k, s] of [['position', 3], ['normal', 3], ['color', 3], ['bone', 3], ['wt', 2], ['uv', 2]]) { const a = new Float32Array(list.reduce((m, g) => m + g.attributes[k].array.length, 0)); let at = 0; for (const g of list) { a.set(g.attributes[k].array, at); at += g.attributes[k].array.length; } o.setAttribute(k, new T.BufferAttribute(a, s)); }
    { const b = o.attributes.bone.array; for (let i = 0; i < b.length; i += 3) if (b[i] > 39) { o.userData.face = true; break; } } return o;
  }
  const put = (g, { at = [0, 0, 0], turn = [0, 0, 0], size = 1 } = {}) => { const m = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), Array.isArray(size) ? new T.Vector3(...size) : new T.Vector3(size, size, size)); return g.applyMatrix4(m); };
  const ball = (r, hex, bone, o, seg = 16) => fit(put(new T.SphereGeometry(r, seg, max(6, seg * .65 | 0)), o), hex, bone);
  const box = (w, h, d, hex, bone, o) => fit(put(new T.BoxGeometry(w, h, d), o), hex, bone);
  const tube = (a, b, h, hex, bone, o, seg = 18, open = false) => fit(put(new T.CylinderGeometry(a, b, h, seg, 1, open), o), hex, bone);
  const ring = (r, t, hex, bone, o, seg = 22) => fit(put(new T.TorusGeometry(r, t, 7, seg), o), hex, bone);
  const spun = (pts, hex, bone, o, seg = 24) => fit(put(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), seg), o), hex, bone);
  const cord = (pts, r, hex, bone, o, n = 16) => fit(put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, 6), o), hex, bone);
  const card = (w, h, rect, bone, o, bend = 0) => { const g = new T.PlaneGeometry(w, h, 8, 2), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { u.setXY(i, rect[0] + u.getX(i) * (rect[2] - rect[0]), rect[1] + u.getY(i) * (rect[3] - rect[1])); if (bend) p.setZ(i, -(p.getX(i) ** 2) * bend); } g.computeVertexNormals(); return fit(put(g, o), 0xffffff, bone, true); };
  function loft(rings, hex, weigh, seg = 28, two = true) {
    const g = { p: [], i: [] }, n = rings.length; for (const r of rings) for (let j = 0; j <= seg; j++) { const a = r.from === undefined ? j / seg * 6.28319 : r.from + (r.to - r.from) * j / seg, q = r.fold ? 1 + r.fold * Math.cos(a * 9) : 1; g.p.push((r.x || 0) + Math.sin(a) * r.w * q, r.y, (r.z || 0) - Math.cos(a) * (Math.cos(a) > 0 ? r.f : r.b) * q); }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; g.i.push(a, a + 1, b, a + 1, b + 1, b); if (two) g.i.push(a, b, a + 1, a + 1, b, b + 1); }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); o.setIndex(g.i.filter((_, k) => !two || k % 12 < 6)); o.computeVertexNormals(); const one = fit(o, hex);
    const dress = q => { const p = q.attributes.position, B = q.attributes.bone, W = q.attributes.wt; for (let i = 0; i < p.count; i++) { const r = weigh(p.getX(i), p.getY(i), p.getZ(i)); B.setXYZ(i, r[0], r[1], r[2]); W.setXY(i, r[3], r[4]); } return q; };
    dress(one); if (!two) return one;
    const back = one.clone(); for (const k of ['position', 'normal', 'color', 'bone', 'wt', 'uv']) { const a = back.attributes[k].array, s = back.attributes[k].itemSize; for (let i = 0; i < a.length; i += s * 3) for (let m = 0; m < s; m++) { const t = a[i + s + m]; a[i + s + m] = a[i + s * 2 + m]; a[i + s * 2 + m] = t; } if (k === 'normal') for (let i = 0; i < a.length; i++) a[i] *= -1; if (k === 'color') for (let i = 0; i < a.length; i++) a[i] *= .5; }
    return [one, back];
  }
  return { fit, join, put, ball, box, tube, ring, spun, cord, card, loft };
}

export function figureShells(T, D) {
  const G = D.geo.image.data, I = D.idx.image.data, C = new T.Color();
  return function shell(fig, lod, { bones, clip = [], out = .012, ink = 0xffffff, shape, keep, bite }) {
    const [first, count, base] = D.tab.subarray((fig * 3 + lod) * 4), pick = new Set(bones), V = new Map();
    const read = v => { let r = V.get(v); if (r) return r; const o = v * 8, p = [G[o] / 65535 * 2.4 - 1.2, G[o + 1] / 65535 * 2.4 - .2, G[o + 2] / 65535 * 2.4 - 1.2], a = (G[o + 3] & 255) / 127.5 - 1, b = (G[o + 3] >> 8) / 127.5 - 1; let n = [a, b, 1 - abs(a) - abs(b)]; if (n[2] < 0) n = [(1 - abs(b)) * (a < 0 ? -1 : 1), (1 - abs(a)) * (b < 0 ? -1 : 1), n[2]]; const l = hypot(...n) || 1; n = n.map(q => q / l);
      const k = G[o + 6], w = G[o + 7], B = [k & 31, k >> 5 & 31, k >> 10 & 31], W = [(w & 255) / 255, (w >> 8) / 255], W3 = [...W, 1 - W[0] - W[1]]; let main = 0; for (let i = 1; i < 3; i++) if (W3[i] > W3[main]) main = i;
      const e = typeof out === 'function' ? out(p, n) : out; r = { p, q: [p[0] + n[0] * e, p[1] + n[1] * e, p[2] + n[2] * e], n, B, W, main: B[main] }; if (bite && k >> 15) { r.B = [42, bite.my + JAW.up, JAW.back]; r.W = [bite.bite(p), 0]; } if (shape) shape(r); V.set(v, r); return r; };
    const pos = [], nor = [], col = [], bon = [], wei = [], uv = [];
    const cut = (a, b, t) => { const m = (k, i) => a[k][i] + (b[k][i] - a[k][i]) * t, s = t < .5 ? a : b; return { p: [0, 1, 2].map(i => m('p', i)), q: [0, 1, 2].map(i => m('q', i)), n: [0, 1, 2].map(i => m('n', i)), B: s.B, W: s.W, main: s.main }; };
    for (let c = first; c < first + count; c += 3) {
      let poly = [read(base + I[c]), read(base + I[c + 1]), read(base + I[c + 2])]; if (!poly.every(v => pick.has(v.main))) continue; if (keep && !keep(poly)) continue;
      for (const f of clip) { const next = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = f(a.p, a.main), db = f(b.p, b.main); if (da >= 0) next.push(a); if ((da >= 0) !== (db >= 0)) next.push(cut(a, b, da / (da - db))); } poly = next; if (poly.length < 3) break; }
      for (let i = 1; i + 1 < poly.length; i++) for (const v of [poly[0], poly[i], poly[i + 1]]) { pos.push(...v.q); nor.push(...v.n); C.set(typeof ink === 'function' ? ink(v.p, v.main) : ink); col.push(C.r, C.g, C.b); bon.push(...v.B); wei.push(...v.W); uv.push(...WHITE); }
    }
    const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['bone', bon, 3], ['wt', wei, 2], ['uv', uv, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s)); return g;
  };
}

export function sculpt(...a) { const g = sculptSteps(...a); let r = g.next(); while (!r.done) r = g.next(); return r.value; }

export function* sculptSteps(T, parts, { cell = .03, paint, soft = .035 } = {}) {
  parts = parts.map(p => { const a = p.a, c = p.c || a, s = p.s || [1, 1, 1], r = p.r, e = p.e ?? r, R = max(r, e) * max(...s); return { ...p, a, c, s, r, e, k: p.k ?? .04, lo: [0, 1, 2].map(i => min(a[i], c[i]) - R), hi: [0, 1, 2].map(i => max(a[i], c[i]) + R) }; });
  const lo = [0, 1, 2].map(i => min(...parts.map(p => p.lo[i])) - cell * 2), n = [0, 1, 2].map(i => ceil((max(...parts.map(p => p.hi[i])) - lo[i]) / cell) + 3), F = new Float32Array(n[0] * n[1] * n[2]).fill(9), sx = 1, sy = n[0], sz = n[0] * n[1];
  const far = (p, x, y, z) => { const ax = p.a[0], ay = p.a[1], az = p.a[2], s = p.s, ux = (p.c[0] - ax) / s[0], uy = (p.c[1] - ay) / s[1], uz = (p.c[2] - az) / s[2], dx = (x - ax) / s[0], dy = (y - ay) / s[1], dz = (z - az) / s[2], l = ux * ux + uy * uy + uz * uz, t = l > 1e-9 ? max(0, min(1, (dx * ux + dy * uy + dz * uz) / l)) : 0, qx = dx - ux * t, qy = dy - uy * t, qz = dz - uz * t, k0 = hypot(qx, qy, qz), r = p.r + (p.e - p.r) * t; if (s[0] === 1 && s[1] === 1 && s[2] === 1) return k0 - r; const g = hypot(qx / s[0], qy / s[1], qz / s[2]) / (k0 || 1); return (k0 - r) / (g || 1); };
  const smin = (a, b, k) => { const h = max(0, k - abs(a - b)) / k; return min(a, b) - h * h * k * .25; };
  const field = (x, y, z) => { let d = 9; for (const p of parts) d = p.k > 0 ? smin(d, far(p, x, y, z), p.k) : min(d, far(p, x, y, z)); return d; };
  for (const p of parts) { yield; const m = .07 + p.k, i0 = [0, 1, 2].map(i => max(0, floor((p.lo[i] - m - lo[i]) / cell))), i1 = [0, 1, 2].map(i => min(n[i] - 1, ceil((p.hi[i] + m - lo[i]) / cell)));
    for (let k = i0[2]; k <= i1[2]; k++) for (let j = i0[1]; j <= i1[1]; j++) { let o = i0[0] + j * sy + k * sz; for (let i = i0[0]; i <= i1[0]; i++, o++) { const d = far(p, lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell); F[o] = p.k > 0 ? smin(F[o], d, p.k) : min(F[o], d); } } yield; }
  const at = new Int32Array(F.length).fill(-1), pos = [], idx = [], off = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz], EDGE = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    if (!i && !j && k % 12 === 0) yield;
    const o = i + j * sy + k * sz; let m = 0; for (let q = 0; q < 8; q++) if (F[o + off[q]] < 0) m |= 1 << q; if (!m || m === 255) continue;
    let x = 0, y = 0, z = 0, c = 0; for (let e = 0; e < 24; e += 2) { const a = EDGE[e], b = EDGE[e + 1]; if ((m >> a & 1) === (m >> b & 1)) continue; const fa = F[o + off[a]], t = fa / (fa - F[o + off[b]]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; }
    at[o] = pos.length / 3; pos.push(lo[0] + (i + x / c) * cell, lo[1] + (j + y / c) * cell, lo[2] + (k + z / c) * cell);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < n[2] - 1; k++, k % 12 || (yield)) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const o = i + j * sy + k * sz, s = F[o] < 0; if (s !== F[o + sx] < 0) quad(at[o - sy - sz], at[o - sz], at[o], at[o - sy], s); if (s !== F[o + sy] < 0) quad(at[o - sx - sz], at[o - sx], at[o], at[o - sz], s); if (s !== F[o + sz] < 0) quad(at[o - sx - sy], at[o - sy], at[o], at[o - sx], s); }
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), bon = new Float32Array(N * 3), wei = new Float32Array(N * 2), uv = new Float32Array(N * 2).fill(WHITE[0]), C = new T.Color(), e = cell * .35, inks = parts.map(p => new T.Color(p.ink ?? 0xffffff)), W = new Float64Array(40);
  for (let v = 0; v < N; v++) {
    if (v % 160 === 0) yield;
    let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], gx, gy, gz, l;
    for (let r = 0; r < 2; r++) { gx = field(x + e, y, z) - field(x - e, y, z); gy = field(x, y + e, z) - field(x, y - e, z); gz = field(x, y, z + e) - field(x, y, z - e); l = hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (!r) { const d = max(-cell, min(cell, field(x, y, z))); x -= gx * d; y -= gy * d; z -= gz * d; } }
    pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; nor[v * 3] = gx; nor[v * 3 + 1] = gy; nor[v * 3 + 2] = gz;
    W.fill(0); let cr = 0, cg = 0, cb = 0, cs = 0, near = 9; const ds = parts.map(p => { const d = far(p, x, y, z); if (d < near) near = d; return d; });
    parts.forEach((p, i) => { const d = ds[i] - near; if (d > .2) return; W[p.b] = max(W[p.b], exp(-d / (p.soft ?? soft))); const c = exp(-d / min(.006, cell * .2)); cr += inks[i].r * c; cg += inks[i].g * c; cb += inks[i].b * c; cs += c; });
    let i0 = 0, i1 = 0, i2 = 0, w0 = 0, w1 = 0, w2 = 0; for (let i = 0; i < 40; i++) { const w = W[i]; if (w > w0) { i2 = i1; w2 = w1; i1 = i0; w1 = w0; i0 = i; w0 = w; } else if (w > w1) { i2 = i1; w2 = w1; i1 = i; w1 = w; } else if (w > w2) { i2 = i; w2 = w; } } const s = w0 + w1 + w2;
    bon[v * 3] = i0; bon[v * 3 + 1] = i1; bon[v * 3 + 2] = i2; wei[v * 2] = w0 / s; wei[v * 2 + 1] = w1 / s;
    C.setRGB(cr / cs, cg / cs, cb / cs); if (paint) paint(C, x, y, z, i0, gx, gy, gz); col[v * 3] = C.r; col[v * 3 + 1] = C.g; col[v * 3 + 2] = C.b;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); for (const [k, a, s] of [['normal', nor, 3], ['color', col, 3], ['bone', bon, 3], ['wt', wei, 2], ['uv', uv, 2]]) g.setAttribute(k, new T.BufferAttribute(a, s)); g.setIndex(idx); return g;
}

// What people carry: a phone, a paper cup, a shoulder bag, a backpack. One small mesh of each, drawn once for all carriers.
import { SURF_U } from '../surfaces.js';
import { place, CHEST } from './people-motion.js';
import { HEAD_TEXELS, ROW, STREET } from './people-draw.js';

export const PHONE = 1, CUP = 2, TOTE = 3, PACK = 4;
const REACH = 45 * 45, INKS = [0x1d1f24, 0x3a2a20, 0x6b4a2f, 0x2c3a4c, 0x8b8f86, 0x7a2c2c, 0x4b5540, 0xc9bfa8];
let shared = null;

function shapes(T) {
  const C = new T.Color();
  const paint = (g, hex, own = 0) => { const n = g.attributes.position.count, c = new Float32Array(n * 3); C.setHex(hex); for (let i = 0; i < n; i++) c.set([C.r, C.g, C.b], i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('own', new T.BufferAttribute(new Float32Array(n).fill(own), 1)); g.deleteAttribute('uv'); return g; };   // own 1: takes the carrier's colour
  const join = list => { const g = new T.BufferGeometry(); list = list.map(q => q.index ? q.toNonIndexed() : q); for (const k of ['position', 'normal', 'color', 'own']) { const s = list[0].attributes[k].itemSize, a = new Float32Array(list.reduce((m, q) => m + q.attributes[k].array.length, 0)); let o = 0; for (const q of list) { a.set(q.attributes[k].array, o); o += q.attributes[k].array.length; } g.setAttribute(k, new T.BufferAttribute(a, s)); } return g; };
  const soft = (w, h, d, k, bulge = 0) => {    // a stuffed box: corners rounded by k, sides blown out
    const g = new T.BoxGeometry(w, h, d, 6, 7, 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w * 2, y = p.getY(i) / h * 2, z = p.getZ(i) / d * 2, l = Math.hypot(x, y, z) || 1, m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) / l, r = 1 - k + k * m * 1.2, b = 1 + bulge * (1 - x * x) * (1 - y * y); p.setXYZ(i, x * r * w / 2, y * r * h / 2, z * r * b * d / 2); }
    g.computeVertexNormals(); if (k < .1) return g;
    const N = g.attributes.normal, sum = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join();   // no hard edge where two sides meet
    for (let i = 0; i < p.count; i++) { const q = sum.get(key(i)) || [0, 0, 0]; q[0] += N.getX(i); q[1] += N.getY(i); q[2] += N.getZ(i); sum.set(key(i), q); }
    for (let i = 0; i < p.count; i++) { const q = sum.get(key(i)), l = Math.hypot(...q) || 1; N.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); }
    return g;
  };
  const strap = (pts, wide, n = 14) => {       // a flat band along a curve, its width along x or z
    const c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), v = [], at = new T.Vector3(), t = new T.Vector3(), s = new T.Vector3(...wide);
    const ring = i => { c.getPoint(i / n, at); c.getTangent(i / n, t); const o = new T.Vector3().crossVectors(t, s).normalize().multiplyScalar(.005), w = s.clone(); return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => at.clone().addScaledVector(w, a).addScaledVector(o, b)); };
    for (let i = 0; i < n; i++) { const a = ring(i), b = ring(i + 1); for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; for (const q of [a[k], a[l], b[l], a[k], b[l], b[k]]) v.push(q.x, q.y, q.z); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
  };
  const at = (g, x, y, z) => g.translate(x, y, z), cyl = (a, b, h, n = 18) => new T.CylinderGeometry(a, b, h, n, 1);
  return [null,
    join([paint(soft(.074, .152, .0095, .05), 0x15161a), paint(at(new T.BoxGeometry(.066, .140, .001), 0, 0, .0052), 0x4a6178)]),
    join([paint(cyl(.0405, .031, .108), 0xe9e4da), paint(at(cyl(.0415, .0362, .048), 0, .004, 0), 0xffffff, 1), paint(at(cyl(.0405, .0430, .009), 0, .057, 0), 0x26221f), paint(at(cyl(.034, .0385, .008), 0, .065, 0), 0x26221f)]),
    join([paint(at(soft(.095, .27, .33, .16, .25), .062, -.60, 0), 0xffffff, 1), paint(strap([[.065, -.47, .12], [.030, -.25, .075], [.004, -.02, .03], [-.012, .014, 0], [.004, -.02, -.03], [.030, -.25, -.075], [.065, -.47, -.12]], [.004, 0, .011], 22), 0xffffff, 1)]),
    join([paint(at(soft(.265, .40, .125, .62, .25), 0, -.195, .182), 0xffffff, 1), paint(at(soft(.20, .17, .05, .6, .3), 0, -.275, .243), 0xffffff, 1),
      ...[-1, 1].map(s => paint(strap([[s * .10, -.35, .13], [s * .150, -.31, .02], [s * .135, -.23, -.095], [s * .112, -.15, -.094], [s * .106, -.08, -.063], [s * .103, -.01, -.030], [s * .100, .036, .010], [s * .096, .022, .062], [s * .088, -.04, .122]]   // along the chest and shoulder as measured on the ten figures
     , [.020, 0, 0], 22), 0xffffff, 1))])];
}

export function* itemSteps(T, mobile, D) {
  const most = mobile ? 16 : 48;
  if (!shared) {
    const geos = shapes(T), mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: 0 }); yield;
    const own = {}; for (const k of ['uAO', 'uIrradiance', 'uAOBox', 'uNight', 'uLampGain']) own[k] = SURF_U[k];
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, own);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float own;\nvarying vec3 vPWorld;')
        .replace('#include <color_vertex>', 'vColor = color * mix(vec3(1.), instanceColor, own);').replace('#include <project_vertex>', '#include <project_vertex>\nvPWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAO, uIrradiance; uniform vec4 uAOBox; uniform float uNight, uLampGain;\nvarying vec3 vPWorld;').replace('#include <lights_fragment_end>', STREET);
    };
    mat.customProgramCacheKey = () => 'people-items';
    shared = { geos, mat };
  }
  const group = new T.Group(), M = [null], m = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), p = new T.Vector3(), k = new T.Vector3(1, 1, 1), X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), ink = new T.Color(), r = [0, 0, 0], used = [0, 0, 0, 0, 0];
  for (let i = 1; i < 5; i++) { const o = new T.InstancedMesh(shared.geos[i], shared.mat, most); o.setColorAt(0, ink); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.instanceColor.setUsage(T.DynamicDrawUsage); o.frustumCulled = false; o.receiveShadow = true; o.count = 0; o.visible = false; o.name = 'People items ' + i; group.add(o); M.push(o); }
  return { group, update(all, act, n, data) {
    used.fill(0);
    for (let i = 0; i < n; i++) {
      const a = all[act[i]]; if (a.row < 0 || !a.item || a.d2 > REACH || used[a.item] >= most) continue;
      const it = a.item, o = a.row * ROW + HEAD_TEXELS * 4, J = a.F.joints, left = a.left, body = a.F.body; k.set(1, 1, 1);
      if (it < 3) {                            // in the hand, upright, following the arm
        if (a.does === 4 && a.fall > .2) continue;                // dropped: out of the hand when they go down
        const b = left ? 7 : 10, w = b * 3, K = a.F.feet[left ? 0 : 1].knuckle, t = it === CUP ? .95 : 1.05; place(r, data, o, b, J[w] + (K[0] - J[w]) * t, J[w + 1] + (K[1] - J[w + 1]) * t, J[w + 2] + (K[2] - J[w + 2]) * t);
        const f = left ? 1 : -1, c = Math.cos(a.h), s = Math.sin(a.h), side = it === CUP ? .036 * f : .012 * f, up = it === CUP ? .012 : .045; r[0] += c * side; r[2] += s * side; r[1] += up;
        q.setFromAxisAngle(Y, -a.h + (it === PHONE ? .12 * f : 0)); if (it === PHONE) q.multiply(q2.setFromAxisAngle(X, -.62 - .9 * (1 - (left ? a.armL : a.armR).k))); else q.multiply(q2.setFromAxisAngle(X, Math.max(0, a.nod) * 3.4));
      } else {
        const z = (body[0] + body[1]) / 2, sh = (left ? 5 : 8) * 3;
        if (it === TOTE) { const f = left ? -1 : 1; place(r, data, o, CHEST, J[sh] * .80, J[sh + 1] + .058, J[sh + 2]); const tip = Math.atan2(Math.max(0, body[2] - Math.abs(J[sh] * .80)), .52); q.setFromAxisAngle(Y, -a.h + (left ? Math.PI : 0)); q.multiply(q2.setFromAxisAngle(Z3(T), tip * .9)); if (a.tilt > .1) continue; }
        else { place(r, data, o, CHEST, 0, J[sh + 1] + .035, z); const e = o + CHEST * 8; q.set(data[e], data[e + 1], data[e + 2], data[e + 3]); k.z = Math.max(.85, (body[0] - body[1]) / .235); k.x = k.y = Math.abs(J[sh]) / .165; }
      }
      p.set(a.x + r[0] * a.size, a.y + r[1] * a.size, a.z + r[2] * a.size); m.compose(p, q, k); const c = used[it]++; M[it].setMatrixAt(c, m); M[it].setColorAt(c, ink.setHex(it === CUP ? [0x9b7450, 0xffffff, 0x2f5a46, 0x8b2f2a][a.id & 3] : INKS[a.id % INKS.length]));
    }
    for (let i = 1; i < 5; i++) { const o = M[i]; o.count = used[i]; o.visible = used[i] > 0; if (used[i]) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; } }
  } };
}
let z3 = null; const Z3 = T => z3 ||= new T.Vector3(0, 0, 1);

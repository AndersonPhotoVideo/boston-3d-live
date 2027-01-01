import { SURF, beam, rng } from './kit.js';
import { nightOnly } from './hub.js';
import { share, makers } from './shared.js';

export const GRANITE = '#c3beb2', PAVER = '#c4866c', IRON = '#1e2422', WOOD = '#8a6644', LAWN = '#71904a';

export function bench(k, x, z, facing, { y = 0, w = 1.9, colour = WOOD } = {}) {
  const l = Math.hypot(...facing), n = [facing[0] / l, facing[1] / l], u = [-n[1], n[0]], rot = Math.atan2(u[1], u[0]);
  const slat = (d, lo, hi, t) => k.box(x + n[0] * d, z + n[1] * d, w, t, y + lo, y + hi, colour, { rot });
  if (k.lod) { slat(0, .4, .47, .5); slat(-.27, .47, .88, .06); return; }
  for (const d of [-.19, -.05, .09, .22]) slat(d, .42, .47, .115);
  for (const h of [.55, .69, .83]) slat(-.25 - (h - .55) * .25, h, h + .09, .045);
  for (const s of [-w / 2 + .12, w / 2 - .12]) {
    const at = (d, h) => [x + u[0] * s + n[0] * d, y + h, z + u[1] * s + n[1] * d];
    beam(k, at(.22, 0), at(.2, .62), .06, IRON); beam(k, at(-.25, 0), at(-.35, .94), .06, IRON); beam(k, at(-.27, .62), at(.24, .62), .06, IRON); beam(k, at(-.24, .4), at(.22, .4), .05, IRON);
  }
}

export function acorn(k, x, z, lights, { y = 0, h = 3.9 } = {}) {
  k.cyl(x, z, .23, .15, y, y + .75, IRON, { seg: 10 });
  k.cyl(x, z, .07, .055, y + .75, y + h, IRON, { seg: 8 });
  if (k.lod === 0) for (const e of [.8, h - .1]) k.cyl(x, z, .12, .12, y + e, y + e + .1, IRON, { seg: 10 });
  k.cyl(x, z, .11, .23, y + h, y + h + .34, '#efe6cf', { seg: 10, cap: false });
  k.dome(x, z, .235, y + h + .34, .27, '#efe6cf', { seg: 10, rings: 4 });
  k.cyl(x, z, .05, .01, y + h + .6, y + h + .78, IRON, { seg: 6 });
  lights.push([x, y + h + .3, z, '#ffd79a', y]);
}

const buds = new WeakMap();

export function shrub(k, x, z, r, h, colour, { y = 0, seed = 1, bloom = null, leaves = 20 } = {}) {
  if (k.lod > 1) return k.dome(x, z, r, y, h, colour, { seg: 8, rings: 3, finish: SURF.SHRUB });
  const R = rng(Math.round(x * 13 + z * 7) + seed), near = k.lod === 0, n = near ? (k.mobile ? 9 : leaves) : 11;
  k.dome(x, z, r * .74, y - .03, h * .78, new k.T.Color(colour).multiplyScalar(.5), { seg: 7, rings: 3, finish: SURF.SHRUB });
  const hsl = new k.T.Color(colour).getHSL({}), list = buds.get(k) || buds.set(k, []).get(k);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + R() * .6, up = Math.sqrt((i + .5) / n), d = Math.sin(Math.acos(1 - up * .98)), v = 1 - up * .92, g = .84 + R() * .2;
    list.push({ p: [x + Math.cos(a) * d * r * g, y + v * h * g, z + Math.sin(a) * d * r * g], n: [Math.cos(a) * d, v + .25, Math.sin(a) * d], q: R(), s: Math.min(1.35, .55 + r * .6), hue: hsl.h, sat: Math.min(.5, hsl.s * 1.15), light: hsl.l * .52 });
  }
  if (bloom && near) for (let i = 0; i < (k.mobile ? 4 : 8); i++) {
    const a = R() * 6.28, d = .2 + R() * .65;
    k.dome(x + Math.cos(a) * d * r, z + Math.sin(a) * d * r, .08 + R() * .05, y + h * Math.sqrt(1 - d * d * .8) - .02, .11, bloom, { seg: 5, rings: 2 });
  }
}

export function leafOut(k) {
  const list = buds.get(k);
  if (list?.length) foliage(k, list, k.lod === 0 ? .4 : .55);
  buds.delete(k);
}

export function conifer(k, x, z, h, { r = h * .24, colour = '#3f5a3c', seed = 0 } = {}) {
  const R = rng(Math.round(x * 31 + z * 17) + seed), tiers = k.lod === 0 ? 13 : k.lod < 2 ? 7 : 4, spikes = k.lod === 0 ? 15 : k.lod < 2 ? 9 : 6, dark = ['#35502f', colour, '#4a6844'];
  k.cyl(x, z, h * .017 + .06, h * .01, 0, h * .5, '#5a4838', { seg: 7, cap: false });
  for (let i = 0; i < tiers; i++) {
    const f = i / tiers, y = h * (.07 + .87 * f), rr = r * Math.pow(1 - f, .85) * (.92 + R() * .16), top = y + h * 1.75 / tiers * (1 - f * .35), turn = R() * 6.28;
    const ring = Array.from({ length: spikes * 2 }, (_, j) => { const a = turn + j / spikes * Math.PI, q = j % 2 ? rr * .58 : rr * (.86 + R() * .22); return [x + Math.cos(a) * q, y - (j % 2 ? -.12 : .1) * h / tiers, z + Math.sin(a) * q]; });
    ring.forEach((p, j) => { const q = ring[(j + 1) % ring.length], m = [(p[0] + q[0]) / 2 - x, (p[2] + q[2]) / 2 - z], c = dark[(i + j) % 3]; k.poly([p, q, [x, Math.min(h, top), z]], c, SURF.SHRUB, [m[0], rr * .55, m[1]]); if (k.lod === 0) k.poly([p, q, [x, y + h * .6 / tiers, z]], '#2b3f29', SURF.SHRUB, [m[0] * .2, -1, m[1] * .2]); });
  }
}

export function path(k, line, w, y, colour, { edge = .28, keep = () => true, finish = SURF.PAVING, edging = GRANITE } = {}) {
  const pts = [];
  line.forEach((p, i) => { if (!i) return pts.push(p); const q = line[i - 1], L = Math.hypot(p[0] - q[0], p[1] - q[1]), n = Math.max(1, Math.ceil(L / 2.5)); for (let j = 1; j <= n; j++) pts.push([q[0] + (p[0] - q[0]) * j / n, q[1] + (p[1] - q[1]) * j / n]); });
  const dir = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const at = (i, o, h = 0) => { const n = dir(i); return [pts[i][0] + n[0] * o, y + h, pts[i][1] + n[1] * o]; };
  for (let i = 0; i < pts.length - 1; i++) {
    if (!keep(...pts[i]) || !keep(...pts[i + 1])) continue;
    k.poly([at(i, -w / 2), at(i + 1, -w / 2), at(i + 1, w / 2), at(i, w / 2)], colour, finish, [0, 1, 0]);
    if (edge && k.lod < 2) for (const s of [-1, 1]) k.poly([at(i, s * w / 2, .02), at(i + 1, s * w / 2, .02), at(i + 1, s * (w / 2 + edge), .02), at(i, s * (w / 2 + edge), .02)], edging, SURF.GRANITE, [0, 1, 0]);
  }
}

export function spray(k, x, y, z, r, h) {
  if (k.lod > 1) return k.cyl(x, z, r * .5, r * .25, y, y + h, '#e9f2f5', { seg: 8 });
  const draw = (c, W, H) => {
    const R = rng(77);
    for (let i = 0; i < 2600; i++) {
      const f = Math.pow(R(), .7), a = (R() - .5) * 2, w = .34 + .5 * f * f, px = W / 2 + a * Math.abs(a) ** .4 * W / 2 * w, py = H * (.04 + .96 * f) + Math.abs(a) * H * .16;
      c.fillStyle = `rgba(${225 + R() * 30 | 0},${238 + R() * 17 | 0},250,1)`; c.beginPath(); c.arc(px, py, W * (.006 + R() * .016), 0, 7); c.fill();
    }
  };
  for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; for (const s of [0, Math.PI]) k.sign(x, y + h / 2, z, r * 2, h, [Math.cos(a + s), Math.sin(a + s)], draw, { px: 256, glow: .3 }); }
}

export function foliage(k, list, size, { hue = .245, sat = .42, light = .2 } = {}) {
  const T = k.T, g = new T.BufferGeometry(), pos = [], nor = [], col = [], idx = [], n = k.lod === 0 ? 7 : k.lod === 1 ? 5 : 3, up = [0, 1, 0];
  const leaf = (o, d, w, shade) => { const L = Math.hypot(...d), u = d.map(v => v / L), s = [u[2], 0, -u[0]], l = Math.hypot(s[0], s[2]) || 1, b = pos.length / 3; for (const [f, e] of [[0, 0], [.45, 1], [1, 0], [.45, -1]]) { pos.push(o[0] + d[0] * f + s[0] / l * w * e, o[1] + d[1] * f - (f > .9 ? .03 : 0), o[2] + d[2] * f + s[2] / l * w * e); nor.push(0, 1, 0); col.push(shade, 1, 0); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  for (let i = 0; i < n; i++) { const f = i / n, a = i * 2.39, r = .16 + .1 * f; leaf([Math.cos(a) * .05, -.08 * i / n, Math.sin(a) * .05], [Math.cos(a) * r * 1.9, .05 - .3 * f, Math.sin(a) * r * 1.9], n > 3 ? .08 : .15, 1 - f * .3); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new T.InstancedMesh(g, leafMaterial(T), list.length), o = new T.Object3D(), c = new T.Color(), y = new T.Vector3(...up), v = new T.Vector3();
  list.forEach((e, i) => { v.set(...e.n).normalize(); o.position.set(e.p[0], e.p[1] + .15, e.p[2]); o.quaternion.setFromUnitVectors(y, v); o.rotateY(e.q * 40); o.scale.setScalar(size * (e.s ?? 1) * (.8 + e.q * .5) / .5); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL((e.hue ?? hue) + .035 * Math.sin(e.q * 90), e.sat ?? sat, (e.light ?? light) + .12 * e.q)); });
  m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'foliage';
  k.extras.push(m);
}
let vine;
const leafMaterial = T => vine ||= share(new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8 }), 'leaf');
const globeMaterial = T => share(new T.MeshBasicMaterial(), 'globe');
export const poolMaterial = T => share(new T.MeshBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false }), 'globe-pool');
makers.set('leaf', leafMaterial); makers.set('globe', globeMaterial); makers.set('globe-pool', poolMaterial);

export function globes(k, list, r = .27, pool = 6) {
  if (k.lod > 1 || !list.length) return;
  const T = k.T, o = new T.Object3D(), c = new T.Color(), put = (m, f) => { list.forEach((p, i) => { f(p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p[3]).multiplyScalar(m.userData.gain)); }); m.computeBoundingSphere(); k.extras.push(m); nightOnly(k); };
  const g = new T.InstancedMesh(new T.IcosahedronGeometry(r, k.lod ? 0 : 2), globeMaterial(T), list.length); g.userData.gain = 2.1;
  put(g, p => { o.position.set(p[0], p[1] + .15, p[2]); o.scale.set(1, 1.25, 1); });
  if (!pool) return;
  const disc = new T.CircleGeometry(1, 24), n = disc.attributes.position.count, fall = new Float32Array(n * 3); fall.set([1, 1, 1]);
  disc.setAttribute('color', new T.BufferAttribute(fall, 3)); disc.rotateX(-Math.PI / 2);
  const m = new T.InstancedMesh(disc, poolMaterial(T), list.length); m.userData.gain = .17;
  put(m, p => { o.position.set(p[0], (p[4] ?? 0) + .27, p[2]); o.scale.set(pool, 1, pool); });
}

import { SURF, Kit, beam } from './kit.js';
import { applySurface } from '../surfaces.js';
import { nightOnly } from './hub.js';
import { quad, tone, spike } from './cambridge-parts.js';

const IRON = '#16191b', STONE = '#aaa79f', UP = .15;
export const KINDS = [
  { long: 5.5, high: 1.86, most: 40 },
  { long: 3, high: 1.2, most: 64 },
];
const m = { finish: SURF.IRON };
export function block(k, x, z, w, d, y0, y1, colour, { finish = 0, bottom = false } = {}) {
  const A = [tone(k, colour)], a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2;
  quad(k, [[a, y0, e], [b, y0, e], [b, y1, e], [a, y1, e]], A, [0, 0, 1], finish); quad(k, [[b, y0, c], [a, y0, c], [a, y1, c], [b, y1, c]], A, [0, 0, -1], finish);
  quad(k, [[b, y0, e], [b, y0, c], [b, y1, c], [b, y1, e]], A, [1, 0, 0], finish); quad(k, [[a, y0, c], [a, y0, e], [a, y1, e], [a, y1, c]], A, [-1, 0, 0], finish);
  quad(k, [[a, y1, e], [b, y1, e], [b, y1, c], [a, y1, c]], A, [0, 1, 0], finish); if (bottom) quad(k, [[a, y0, c], [b, y0, c], [b, y0, e], [a, y0, e]], A, [0, -1, 0], finish);
}

export function taper(k, x, z, r0, r1, y0, y1, colour, { finish = 0, rot = 0 } = {}) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (r, y) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [x + (u * c - v * s) * r * .7071, y, z + (u * s + v * c) * r * .7071]), A = at(r0, y0), B = at(r1, y1), C = [tone(k, colour)];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(k, [A[i], A[j], B[j], B[i]], C, [A[i][0] + A[j][0] - 2 * x, (r0 - r1) / (y1 - y0) * r0 * 2, A[i][2] + A[j][2] - 2 * z], finish); }
  if (r1 > .03) quad(k, B, C, [0, 1, 0], finish);
}
function stake(k, x, y0, y1, w, tip) {
  const g = k.batches.body, A = tone(k, IRON, .8), B = tone(k, IRON, 1.25), row = [[-.87, .5], [.87, .5], [0, -1]].map(([a, b]) => [[x + a * w, y0, b * w], [x + a * w, y1, b * w]]);
  for (let i = 0; i < 3; i++) {
    const [a, c] = row[i], [b, d] = row[(i + 1) % 3], n = [a[0] + b[0] - 2 * x, .12, a[2] + b[2]];
    quad(k, [a, b, d, c], [A, A, B, B], n, SURF.IRON);
    const e = (p, y, f) => [x + (p[0] - x) * f, y, p[2] * f], h = y1 + tip * .35;
    quad(k, [c, d, e(d, h, 2.1), e(c, h, 2.1)], [B], n, SURF.IRON); quad(k, [e(c, h, 2.1), e(d, h, 2.1), [x, y1 + tip, 0]], [B], [n[0], .4, n[2]], SURF.IRON);
  }
}
function hoop(k, x, y, r, a0, a1, n, w) {
  const c = [tone(k, IRON, 1.15)], p = (q, e) => { const a = a0 + (a1 - a0) * q / n; return [x + Math.cos(a) * (r + e), y + Math.sin(a) * (r + e), 0]; };
  for (let i = 0; i < n; i++) for (const z of [1, -1]) quad(k, [[p(i, -w), 1], [p(i + 1, -w), 1], [p(i + 1, w), 1], [p(i, w), 1]].map(([v]) => [v[0], v[1], z * .004]), c, [0, 0, z], SURF.IRON);
}
function panel(k, kind) {
  const { long } = KINDS[kind], bar = (y, w, h) => block(k, long / 2, 0, long, w, y - h / 2, y + h / 2, IRON, { ...m, bottom: true });
  if (kind) {
    const n = 26, step = long / n;
    bar(.13, .034, .034); bar(.8, .034, .034);
    for (let i = 1; i < n; i++) stake(k, i * step, .07, i % 2 ? .9 : .84, .0105, .1);
    block(k, 0, 0, .055, .055, .14, 1.06, IRON, m); block(k, 0, 0, .085, .085, 1.0, 1.04, IRON, m); spike(k, [0, 1.06, 0], [0, 1.2, 0], .032, IRON);
    block(k, 0, 0, .27, .27, -.05, .13, STONE, { finish: SURF.GRANITE }); taper(k, 0, 0, .15, .05, .13, .17, STONE, { finish: SURF.GRANITE });
    beam(k, [0, .62, .03], [0, .12, .36], .024, IRON, m);
    return;
  }
  const n = 40, step = long / n;
  for (const [y, h] of [[.14, .04], [.3, .03], [1.2, .04]]) bar(y, .04, h);
  for (let i = 1; i < n; i++) stake(k, i * step, .1, 1.3, .0115, .16);
  for (let i = 0; i < n; i++) { hoop(k, (i + .5) * step, .22, .056, 0, Math.PI * 2, 6, .0085); hoop(k, (i + .5) * step, 1.1, step / 2, Math.PI, Math.PI * 2, 4, .008); }
  for (const [x, z] of [[-.065, -.065], [.065, -.065], [.065, .065], [-.065, .065]]) { k.cyl(x, z, .02, .02, .28, 1.58, IRON, { ...m, seg: 5, cap: false }); spike(k, [x, 1.58, z], [x * .7, 1.76, z * .7], .03, IRON); }
  k.cyl(0, 0, .028, .028, .28, 1.66, IRON, { ...m, seg: 5, cap: false }); spike(k, [0, 1.66, 0], [0, 1.9, 0], .04, IRON);
  for (const y of [.34, .8, 1.2, 1.5]) block(k, 0, 0, .19, .19, y, y + .035, IRON, { ...m, bottom: true });
  block(k, 0, 0, .4, .4, -.05, .16, STONE, { finish: SURF.GRANITE }); taper(k, 0, 0, .283, .16, .16, .3, STONE, { finish: SURF.GRANITE });
}
function picture(T) {
  const c = document.createElement('canvas'), W = c.width = 1024, H = 128; c.height = H * 2;
  const g = c.getContext('2d');
  KINDS.forEach(({ long, high }, kind) => {
    const X = x => x / long * W, Y = y => H * kind + 4 + (1 - y / high) * (H - 8), line = (x0, y0, x1, y1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(X(x0), Y(y0)); g.lineTo(X(x1), Y(y1)); g.stroke(); };
    g.strokeStyle = '#1b1f21'; g.fillStyle = '#1b1f21';
    const px = W / long, n = kind ? 26 : 40, step = long / n;
    for (const y of kind ? [.13, .8] : [.14, .3, 1.2]) line(0, y, long, y, .04 * (H - 8) / high);
    for (let i = 1; i < n; i++) line(i * step, .08, i * step, kind ? .97 : 1.42, .024 * px);
    if (!kind) for (let i = 0; i < n; i++) { g.lineWidth = 2; g.beginPath(); g.ellipse(X((i + .5) * step), Y(.22), .056 * px, .056 * (H - 8) / high, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(X((i + .5) * step), Y(1.16), step / 2 * px, .07 * (H - 8) / high, 0, 0, Math.PI); g.stroke(); }
    const w = kind ? .032 : .085, s = kind ? .135 : .2, t = kind ? .13 : .24;
    for (const x of [0, long]) { g.fillStyle = '#1b1f21'; g.fillRect(X(x - w), Y(kind ? 1.14 : 1.72), X(w * 2), Y(.1) - Y(kind ? 1.14 : 1.72)); g.fillStyle = '#98958d'; g.fillRect(X(x - s), Y(t), X(s * 2), Y(0) - Y(t) + 2); }
  });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = T.ClampToEdgeWrapping;
  return t;
}
const kits = new Map();
function looks(T, mobile) {
  if (kits.has(T)) return kits.get(T);
  const near = mobile ? 17 : 34, far = near + 7, shapes = KINDS.map((_, i) => { const k = new Kit(T, 0, mobile); panel(k, i); const g = k.batches.body.geometry(); g.translate(0, -UP, 0); return g; });
  const solid = applySurface(T, new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), 'attr');
  const thin = new T.MeshStandardMaterial({ map: picture(T), transparent: true, side: T.DoubleSide, depthWrite: false, roughness: .8 });
  thin.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRail;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRail = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRail;').replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.a *= smoothstep(${near.toFixed(1)}, ${far.toFixed(1)}, distance(vRail, cameraPosition));\nif (diffuseColor.a < .02) discard;`);
  };
  thin.customProgramCacheKey = () => 'park-fence-' + near;
  const made = { shapes, solid, thin, reach: far + 1 };
  kits.set(T, made);
  return made;
}

function lights(k, list, r, pool) {
  if (!list.length) return;
  const T = k.T, c = new T.Color(), pos = [], col = [], idx = [], ball = new T.IcosahedronGeometry(1, k.mobile ? 0 : 1), B = ball.attributes.position, n = 16;
  for (const [x, y, z, tint, size] of list) {
    c.set(tint || '#ffd79a'); const s = size || r, v = pos.length / 3;
    for (let i = 0; i < B.count; i++) { pos.push(x + B.getX(i) * s, y + UP + B.getY(i) * s * 1.3, z + B.getZ(i) * s); col.push(c.r * 1.9, c.g * 1.9, c.b * 1.9); idx.push(v + i); }
    if (size || !pool) continue;
    const o = pos.length / 3; pos.push(x, UP + .1, z); col.push(c.r * .17, c.g * .17, c.b * .17);
    for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; pos.push(x + Math.cos(t) * pool, UP + .1, z + Math.sin(t) * pool); col.push(0, 0, 0); idx.push(o, o + 1 + (i + 1) % n, o + 1 + i); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const q = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); q.name = 'park lamps'; q.renderOrder = 2; k.extras.push(q); nightOnly(k);
}

export function parkFence(name, home, lines, { glow = () => [], more = () => {}, outline }) {
  return {
    name, home, bare: true, open: true, height: 3, error: [.1, 99, 99], outline,
    build(k, at, world) {
      more(k, world);
      const { T } = k, look = looks(T, k.mobile), pos = [], uv = [], nor = [], idx = [], bays = [];
      for (const [kind, base, line] of lines) for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), { long, high } = KINDS[kind], n = Math.max(1, Math.round(L / long)), N = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
        for (let j = 0; j < n; j++) {
          const v = pos.length / 3, p = q => [a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n], [c, d] = [p(j), p(j + 1)], lift = UP + base, top = 1 - kind / 2 - 4 / 256, low = top - 120 / 256;
          pos.push(c[0], lift, c[1], d[0], lift, d[1], d[0], lift + high, d[1], c[0], lift + high, c[1]); uv.push(0, low, 1, low, 1, top, 0, top);
          for (let q = 0; q < 4; q++) nor.push(N[0], 0, N[1]);
          idx.push(v, v + 1, v + 2, v, v + 2, v + 3); bays.push([kind, v, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2, L / n / 2]);
        }
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
      const strip = new T.Mesh(g, look.thin); strip.name = 'park fence'; strip.renderOrder = 1; k.extras.push(strip);
      if (!k.lod) {
        const near = KINDS.map(({ most }, kind) => { const q = new T.InstancedMesh(look.shapes[kind], look.solid, most); q.name = 'park fence near'; q.castShadow = !k.mobile; q.receiveShadow = true; q.count = 0; q.visible = false; k.extras.push(q); return q; });
        const at = new T.Matrix4(), eye = new T.Vector3(), last = new T.Vector3(1e9, 0, 0), P = g.attributes.position;
        strip.onBeforeRender = (r, s, camera) => {
          if (!camera.isPerspectiveCamera || r.getRenderTarget()?.isWebGLCubeRenderTarget) return;
          eye.setFromMatrixPosition(camera.matrixWorld); if (Math.hypot(eye.x - last.x, eye.z - last.z) < 1) return;
          last.copy(eye); strip.worldToLocal(eye); const count = [0, 0];
          for (const [kind, v, x, z, half] of bays) {
            if (Math.hypot(x - eye.x, z - eye.z) > look.reach + half || count[kind] >= KINDS[kind].most) continue;
            const x0 = P.getX(v), y0 = P.getY(v), z0 = P.getZ(v), X = P.getX(v + 1) - x0, Y = P.getY(v + 1) - y0, Z = P.getZ(v + 1) - z0, { long } = KINDS[kind], L = Math.hypot(X, Z);
            at.set(X / long, 0, -Z / L, x0, Y / long, 1, 0, y0, Z / long, 0, X / L, z0, 0, 0, 0, 1); near[kind].setMatrixAt(count[kind]++, at);
          }
          near.forEach((q, i) => { q.count = count[i]; q.visible = count[i] > 0; q.instanceMatrix.needsUpdate = true; if (count[i]) q.computeBoundingSphere(); });
        };
      }
      lights(k, glow(), .17, 5);
    },
  };
}

import { pathOf } from './motors-road.js';
import { LINES } from './hustle-lines.js';
import { margin } from '../aerial/maps.js';

const { min, max, hypot, atan2, abs, sin, cos, tan, PI } = Math, wrap = a => atan2(sin(a), cos(a));
export const STEP = 3, TAIL = 20;
const SHIFTS = [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap(k => [-k * .5, k * .5]);

export function districtOf(G, e, s) {
  const owner = G.city.world.district?.(e, s);
  if (owner) return owner;
  let best = null, top = 2;
  for (const k of G.KEYS) { const [x, z] = G.convert('common', k, e, s), m = margin(G.MAPS[k], x, z); if (m > top) { top = m; best = k; } }
  return best;
}
export function courseOf(G, id) {
  const flat = LINES[id], pts = [];
  for (let i = 0; i < flat.length; i += 4) pts.push({ e: flat[i], s: flat[i + 1], w: flat[i + 2], one: flat[i + 3] });
  function lay(lane = null) {
    const legs = [], at = pts.map(p => { const h = G.here({ k: 'common', x: p.e, z: p.s }); return [h.x, h.z]; });
    const bend = j => { const a = at[j - 1], b = at[j], c = at[j + 1]; return a && c ? wrap(atan2(c[0] - b[0], c[1] - b[1]) - atan2(b[0] - a[0], b[1] - a[1])) : 0; };
    for (let i = 1; i < at.length; i++) {
      const p = pts[i - 1], a = at[i - 1], b = at[i], len = hypot(b[0] - a[0], b[1] - a[1]); if (len < 1.2) { at[i] = a; continue; }
      const room = max(0, p.w / 2 - 1.6), split = p.w > 17, off = p.one && !split ? (lane || 0) * min(3.2, room) : split ? p.w * .21 + (lane || 0) * 1.8 : min(3.6, max(1.2, p.w * (.22 + (lane || 0) * .11))), nx = -(b[1] - a[1]) / len * off, nz = (b[0] - a[0]) / len * off, cut = j => min(len * .4, max(abs(off) + 4, abs(bend(j)) > 1.9 ? (abs(off) + 6) * tan(min(2.3, abs(bend(j))) / 2) : 0));
      legs.push({ e: { one: true, w: 0, pts: [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz]], len }, from: i > 1 ? cut(i - 1) : 0, to: i < at.length - 1 ? len - cut(i) : len });
    }
    return bends(dodge(round(pathOf(legs, 0), 3)));
  }
  function round(p, times) {
    for (let t = 0; t < times; t++) { const X = [...p.X], Z = [...p.Z]; for (let i = 1; i < p.n - 1; i++) { const r = min(3, i, p.n - 1 - i); let x = 0, z = 0, k = 0; for (let j = -r; j <= r; j++) { const w = 4 - abs(j); x += X[i + j] * w; z += Z[i + j] * w; k += w; } p.X[i] = x / k; p.Z[i] = z / k; } }
    return p;
  }
  function bends(p) {
    for (let i = 0; i < p.n; i++) { const a = max(0, i - 2), b = min(p.n - 1, i + 2), l = hypot(p.X[i] - p.X[a], p.Z[i] - p.Z[a]) + hypot(p.X[b] - p.X[i], p.Z[b] - p.Z[i]); p.K[i] = i === a || i === b ? 0 : abs(wrap(atan2(p.X[b] - p.X[i], p.Z[b] - p.Z[i]) - atan2(p.X[i] - p.X[a], p.Z[i] - p.Z[a]))) / max(1, l / 2); }
    return p;
  }
  function dodge(p) {
    const W = G.city.world; if (!W.collide) return p;
    for (let turn = 0; turn < 7; turn++) {
      const X = [...p.X], Z = [...p.Z], push = new Float32Array(p.n), side = i => { const h = atan2(X[i + 1] - X[i - 1], -(Z[i + 1] - Z[i - 1])); return [cos(h), sin(h)]; }, free = (i, m, r) => { const [c, q] = side(i); return !W.collide(X[i] + c * m, Z[i] + q * m, r).hit; }, cost = (i, m) => { const [c, q] = side(i), r = W.nearestRoadPoint?.(X[i] + c * m, Z[i] + q * m); return abs(m) + (r && r.dist > r.width / 2 + .5 ? 6 : 0) + (free(i, m, 1.4) ? 0 : 1); }; let any = false;
      for (let i = 1; i < p.n - 1; i++) {
        if (free(i, 0, 1.25)) continue; let ways = SHIFTS.filter(v => free(i, v, 1.25)).map(v => [cost(i, v), v]).sort((a, b) => a[0] - b[0]).map(w => w[1]), j = i; if (!ways.length) continue;
        for (let q = i + 1; q < min(p.n - 1, j + 5); q++) { const left = ways.filter(v => free(q, v, 1.25)); if (!left.length) break; if (!free(q, 0, 1.25)) { ways = left; j = q; } }
        any = true; for (let q = i; q <= j; q++) push[q] = ways[0]; i = j;
      }
      if (!any) break;
      for (let i = 1; i < p.n - 1; i++) { let m = 0; for (let j = max(1, i - 7); j <= min(p.n - 2, i + 7); j++) { const v = push[j] * (.5 + .5 * cos(PI * max(0, abs(j - i) - 1) / 7)); if (abs(v) > abs(m)) m = v; } if (!m) continue; const [c, q] = side(i); p.X[i] = X[i] + c * m; p.Z[i] = Z[i] + q * m; }
    }
    return p;
  }
  const c = { id, pts, lay, path: null, n: 0, end: 0, from: 8, gates: [], start: districtOf(G, pts[0].e, pts[0].s) };
  c.build = () => {
    const was = c.n, p = c.path = lay(); c.n = p.n; c.end = p.n - 1 - TAIL; c.length = (c.end - c.from) * STEP;
    if (was && c.gates.length) { for (const g of c.gates) g.i = min(c.end, Math.round(g.i * p.n / was)); } else {
      const many = max(5, Math.round(c.length / 215)); c.gates = [];
      for (let q = 1; q <= many; q++) {
        let i = Math.round(c.from + (c.end - c.from) * q / many), best = i, k = 9;
        if (q < many) for (let j = i - 12; j <= i + 12; j++) { let bend = abs(j - i) * .0008; for (let v = -2; v < 3; v++) bend += p.K[j + v] || 0; if (bend < k) { k = bend; best = j; } }
        c.gates.push({ i: best, last: q === many });
      }
    }
    for (const g of c.gates) { g.x = p.X[g.i]; g.z = p.Z[g.i]; g.h = c.head(g.i); g.w = c.wide(g.x, g.z); g.turn = g.last ? 0 : wrap(c.head(min(p.n - 2, g.i + 17)) - g.h); }
    return c;
  };
  c.head = i => { const p = c.path, a = max(0, i - 1), b = min(p.n - 1, i + 1); return atan2(p.X[b] - p.X[a], -(p.Z[b] - p.Z[a])); };
  c.wide = (x, z) => { const r = G.city.world.nearestRoadPoint(x, z); return r && r.dist < 12 ? max(7, min(16, r.width)) : 10; };
  c.find = (x, z, a, b) => { const p = c.path; let best = a, d = 1e9; for (let i = max(0, a); i <= min(p.n - 1, b); i++) { const q = hypot(p.X[i] - x, p.Z[i] - z); if (q < d) { d = q; best = i; } } c.off = d; return best; };
  return c;
}

export function createMarks(G) {
  const { T, scene } = G, geo = {}, live = new Set();
  let time = 0;
  const flat = (colour, o = {}) => new T.MeshBasicMaterial({ color: colour, fog: false, ...o });
  function sheet(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  const arrows = (g, w, h, way) => {
    g.fillStyle = '#ffb400'; g.fillRect(0, 0, w, h); g.strokeStyle = '#17120f'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); g.lineWidth = 26; g.lineCap = 'square'; g.lineJoin = 'miter';
    for (let i = 0; i < 5; i++) { const x = w / 2 + (i - 2) * 92; g.beginPath(); if (way) { g.moveTo(x - way * 17, 30); g.lineTo(x + way * 17, h / 2); g.lineTo(x - way * 17, h - 30); } else { g.moveTo(x - 27, h - 40); g.lineTo(x, 38); g.lineTo(x + 27, h - 40); } g.stroke(); }
  };
  let faces = null;
  const looks = () => faces ||= {
    left: sheet(512, 128, (g, w, h) => arrows(g, w, h, -1)), right: sheet(512, 128, (g, w, h) => arrows(g, w, h, 1)), on: sheet(512, 128, (g, w, h) => arrows(g, w, h, 0)),
    end: sheet(512, 128, (g, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = i + j & 1 ? '#17120f' : '#fff'; g.fillRect(i * 32, j * 32, 32, 32); } }),
    shade: sheet(4, 64, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = l; g.fillRect(0, 0, w, h); }),
  };
  function gate() {
    const f = looks(), g = new T.Group(), post = geo.post ||= new T.CylinderGeometry(.22, .28, 7.4, 10).translate(0, 3.7, 0), board = geo.board ||= new T.PlaneGeometry(1, 1), beam = geo.beam ||= new T.CylinderGeometry(1, 1, 1, 14, 1, true).translate(0, .5, 0);
    const pm = flat(0xffb400), bm = flat(0xffffff, { map: f.on, side: T.DoubleSide }), lm = flat(0xffb400, { map: f.shade, transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide });
    const a = new T.Mesh(post, pm), b = new T.Mesh(post, pm), s = new T.Mesh(board, bm), la = new T.Mesh(beam, lm), lb = new T.Mesh(beam, lm); g.add(a, b, s, la, lb); g.name = 'Race gate'; g.visible = false; scene.add(g);
    return { group: g, set(o, first) {
      if (!o) { g.visible = false; return; }
      const half = o.w / 2 + 1.4, y = G.ground(o.x, o.z); g.visible = true; g.position.set(o.x, y, o.z); g.rotation.y = -o.h; a.position.x = la.position.x = -half; b.position.x = lb.position.x = half; s.position.y = 6.1; s.scale.set(half * 2, first ? 2.3 : 1.7, 1);
      bm.map = o.last ? f.end : o.turn < -.45 ? f.left : o.turn > .45 ? f.right : f.on; const c = o.last ? 0xffffff : first ? 0xffb400 : 0x9d8a58; pm.color.set(c); bm.color.set(first ? 0xffffff : 0x9a9a9a); lm.color.set(o.last ? 0x7fffb0 : 0xffb400);
      la.visible = lb.visible = first; la.scale.set(.7, 46, .7); lb.scale.copy(la.scale); lm.opacity = .55;
    }, free() { g.removeFromParent(); pm.dispose(); bm.dispose(); lm.dispose(); } };
  }
  const N = 8;
  let trail = null;
  function chevrons() {
    if (trail) return trail;
    const s = new T.Shape(); s.moveTo(-1.7, -1.2); s.lineTo(0, .5); s.lineTo(1.7, -1.2); s.lineTo(1.7, 0); s.lineTo(0, 1.7); s.lineTo(-1.7, 0); s.closePath();
    const mesh = new T.InstancedMesh(new T.ShapeGeometry(s).rotateX(-PI / 2), flat(0xffd23c, { transparent: true, opacity: .85, depthWrite: false, side: T.DoubleSide }), N);
    mesh.name = 'Race trail'; mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 3; scene.add(mesh); const m = new T.Matrix4(), q = new T.Quaternion(), turn = new T.Euler(0, 0, 0, 'YXZ'), p = new T.Vector3(), size = new T.Vector3(); let at = -1, path = null;
    return trail = { mesh, set(course, i) {
      if (!course) { mesh.visible = false; at = -1; return; }
      const from = Math.ceil((i + 5) / 6) * 6; mesh.visible = true; if (from === at && path === course.path) return; at = from; path = course.path; let n = 0;
      for (let j = 0; j < N; j++) { const k = from + j * 6; if (k >= course.end) break; const x = path.X[k], z = path.Z[k]; q.setFromEuler(turn.set(.95, -course.head(min(course.end, k + 2)), 0)); p.set(x, G.ground(x, z) + 3.5, z); size.setScalar(.62 + j * .05); mesh.setMatrixAt(n++, m.compose(p, q, size)); }
      mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
    } };
  }
  function ring(spot, { r = 4.5, colour = '#ffd23c', tall = 3 } = {}) {
    const f = looks(), g = new T.Group(), wall = geo.wall ||= new T.CylinderGeometry(1, 1, 1, 36, 1, true).translate(0, .5, 0), disc = geo.disc ||= new T.RingGeometry(.82, 1, 40).rotateX(-PI / 2).translate(0, .08, 0);
    const a = flat(colour, { map: f.shade, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), b = flat(colour, { transparent: true, opacity: .85, depthWrite: false }), w = new T.Mesh(wall, a), d = new T.Mesh(disc, b); w.scale.set(r, tall, r); d.scale.set(r, 1, r); g.add(w, d); g.name = 'Hustle ring'; g.renderOrder = 4;
    const p = G.pin(g, spot), o = { spot, w, d, a, r, tall, g, move(s) { o.spot = s; p.move(s); }, free() { live.delete(o); p.free(); a.dispose(); b.dispose(); } }; live.add(o); return o;
  }
  return { gate, chevrons, ring, update(dt) {
    time += dt; const k = .5 + .5 * sin(time * 3.4); if (trail?.mesh.visible) trail.mesh.material.opacity = .55 + .35 * k;
    for (const o of live) { const d = G.dist(o.spot); o.g.visible = d < 420; if (!o.g.visible) continue; const far = min(1, max(0, (d - 16) / 70)), slim = o.r * (1 - .8 * far); o.w.scale.set(slim, o.tall * (.85 + .15 * k + far * 6), slim); o.a.opacity = d < 4 ? .2 : .3 + .22 * k; }
  } };
}

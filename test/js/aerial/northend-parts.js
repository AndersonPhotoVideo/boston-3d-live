import { SURF, beam, spare } from './kit.js';
import { front, xyz } from './theatres-parts.js';
import { LETTERS } from './northend-letters.js';
import { onTod, untilGone } from '../night.js';
import { applySurface, closes, NEVER } from '../surfaces.js';
import { canvasAwning } from './worn.js';

// Building blocks for the North End shopfronts (northend-shops.js).
//   Shop    the cladding of a ground floor: a skin standing D metres out from the map's wall, with real openings cut in it, so shop windows
//           and doors sit D deep behind its face. `F[i]` is the face of the i-th wall piece as a front() (theatres-parts.js):
//           s metres left to right, d metres out from the cladding (the glass is at -D), y up.
//   Signs   everything lettered or lit, as one mesh with one painted sheet, so a whole shop costs a single extra draw call.
//           Painted boards, raised letters (extruded outlines) and neon tubes share it; a second sheet says how much each part shines.
// Lettering comes from baked outlines (northend-letters.js), so it looks the same on every device.
// Night: sheets and halos follow ?tod= through onTod.

const GROUND = .15;            // pavement level in world.js (kit.js adds it to every y)
const DAY = .06, NIGHT = 1.7;  // emissive strength of a fully lit surface
const sheets = new Set();
let night = 0, haloMat = null;
const shine = m => { m.emissiveIntensity = DAY + (NIGHT - DAY) * night; };
const haze = () => { if (haloMat) { haloMat.opacity = .5 * night; haloMat.visible = night > .02; } };
onTod('northend-shops', cur => { night = cur.night; sheets.forEach(shine); haze(); });

// ---------- lettering ----------
// Places a line of text: height h of a capital, squeezed to width w. Returns the scale and each letter's offset from the middle.
function layout(font, text, { h, w = 1e9, track = 0 }) {
  const F = LETTERS[font], chars = [...text].map(c => [c, F.g[c]]).filter(([, g]) => g), t = track * 500;
  const total = chars.reduce((a, [, g]) => a + g[0] + t, -t), k = h / F.cap, sx = Math.min(k, w / total);
  let x = -total / 2;
  return { k, sx, cap: F.cap, width: total * sx, list: chars.map(([c, g]) => { const o = { c, x, path: g[1] }; x += g[0] + t; return o; }) };
}
const paths = new Map();
const path2d = p => paths.get(p) || paths.set(p, new Path2D(p)).get(p);
// Paints text centred on x, y (pixels). h = height of a capital, w = the most it may take.
export function paint(ctx, font, text, x, y, h, w, fill, { skew = 0, track = 0, line = null, lw = 0 } = {}) {
  const L = layout(font, text, { h, w, track });
  for (const { path, x: gx } of L.list) if (path) {
    ctx.save(); ctx.transform(L.sx, 0, skew * L.k, -L.k, x + gx * L.sx - skew * L.cap * L.k / 2, y + L.cap * L.k / 2);
    if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw / L.k; ctx.lineJoin = 'round'; ctx.stroke(path2d(path)); }
    ctx.fillStyle = fill; ctx.fill(path2d(path)); ctx.restore();
  }
  return L.width;
}
const shapes = new Map();
function glyph(T, path) {
  if (!shapes.has(path)) {
    const s = new T.ShapePath(), re = /([MLQCZ])([^MLQCZ]*)/g; let m;
    while ((m = re.exec(path))) {
      const q = m[2].trim().split(' ').map(Number);
      if (m[1] === 'M') s.moveTo(...q); else if (m[1] === 'L') s.lineTo(...q); else if (m[1] === 'Q') s.quadraticCurveTo(...q); else if (m[1] === 'C') s.bezierCurveTo(...q);
    }
    shapes.set(path, s);
  }
  return shapes.get(path);
}

// Small painting helpers for the boards: a filled box, a border.
export const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
export const rim = (c, W, H, col, lw, in_) => { c.strokeStyle = col; c.lineWidth = lw; c.strokeRect(in_, in_, W - 2 * in_, H - 2 * in_); };
// A menu in a frame, for the glass beside a door.
export const menu = (c, W, H) => { rect(c, 0, 0, W, H, '#1a1714'); rect(c, W * .08, H * .06, W * .84, H * .88, '#efe8d6'); for (let i = 0; i < 9; i++) rect(c, W * (.18 + (i % 3) * .03), H * (.16 + i * .08), W * (.6 - (i % 4) * .08), H * .022, '#4b4238'); };
// A closed curve through the points.
export const smooth = (P, n = 4) => P.flatMap((p, i) => {
  const q = j => P[(i + j + P.length) % P.length], [a, b, c, d] = [q(-1), p, q(1), q(2)];
  return Array.from({ length: n }, (_, j) => { const t = j / n; return [0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3)); });
});

// ---------- planes ----------
// A picture plane: o its middle, r to the right as the reader sees it, n toward the reader.
export const facing = (f, s, y, d) => ({ o: xyz(f, s, d, y), r: f.u, n: f.n });
export const along = (f, s, y, d, dir) => { const n = [f.u[0] * dir, f.u[1] * dir]; return { o: xyz(f, s, d, y), r: [n[1], -n[0]], n }; };     // looks along the street; dir +1 toward the right
const spot = (p, u, v, d = 0) => [p.o[0] + p.r[0] * u + p.n[0] * d, p.o[1] + v, p.o[2] + p.r[1] * u + p.n[1] * d];
export const shift = (p, u, v, d = 0) => ({ ...p, o: spot(p, u, v, d) });

export class Signs {
  constructor(k) { this.k = k; this.shut = NEVER; this.near = k.lod === 0; this.boards = []; this.inks = new Map(); this.P = []; this.N = []; this.UV = []; this.H = []; this.I = []; this.halos = []; }
  // A painted board, w x h metres. draw(ctx, W, H) paints a clear sheet; lit 0..1 = how brightly it shines at night.
  board(p, w, h, draw, { lit = .35, res = 1 } = {}) { this.boards.push({ p, w, h, draw, lit, res, shut: this.shut }); }
  ink(colour, lit) { const key = colour + lit; if (!this.inks.has(key)) this.inks.set(key, { colour, lit, at: this.inks.size }); return this.inks.get(key).at; }
  v(q, n, ink) { this.P.push(q[0], q[1] + GROUND, q[2]); this.N.push(...n); this.UV.push(-1 - ink, 0); this.H.push(this.shut); return this.P.length / 3 - 1; }
  // Raised letters standing `depth` off the plane. Seen from afar they are painted flat.
  words(p, font, text, { h, w, skew = 0, track = 0, depth = .08, col, side = col, lit = 1, sideLit = lit * .35 }) {
    if (!this.near) {
      const H = h * 1.9, W = layout(font, text, { h, w, track }).width + h;
      return this.board(shift(p, 0, 0, depth), W, H, (c, X, Y) => paint(c, font, text, X / 2, Y / 2, Y / 1.9, X, col, { skew, track }), { lit });
    }
    const T = this.k.T, L = layout(font, text, { h, w, track }), a = this.ink(col, lit), b = this.ink(side, sideLit), seg = this.k.mobile ? 2 : 4;
    const at = (x, y, d) => spot(p, x * L.sx + skew * (y - L.cap / 2) * L.k, (y - L.cap / 2) * L.k, d), n = [p.n[0], 0, p.n[1]];
    for (const { path, x: gx } of L.list) if (path) for (const sh of glyph(T, path).toShapes()) {
      const { shape, holes } = sh.extractPoints(seg), rings = [shape, ...holes];
      for (const r of rings) if (r.length > 2 && r[0].distanceTo(r[r.length - 1]) < .01) r.pop();
      const tris = T.ShapeUtils.triangulateShape(shape, holes), id = rings.flat().map(q => this.v(at(gx + q.x, q.y, depth), n, a));
      for (const t of tris) this.tri(id[t[0]], id[t[1]], id[t[2]], n);
      for (const r of rings) r.forEach((q, i) => {
        const e = r[(i + 1) % r.length], A = at(gx + q.x, q.y, 0), B = at(gx + e.x, e.y, 0), dx = (e.x - q.x) * L.sx, dy = (e.y - q.y) * L.k, l = Math.hypot(dx, dy) || 1;
        const turn = T.ShapeUtils.isClockWise(r) === (r === shape) ? -1 : 1, m = [p.r[0] * dy / l * turn, -dx / l * turn, p.r[1] * dy / l * turn];
        const z = [p.n[0] * depth, 0, p.n[1] * depth], C = B.map((c, j) => c + z[j]), D = A.map((c, j) => c + z[j]);
        const J = [A, B, C, D].map(c => this.v(c, m, b)); this.tri(J[0], J[1], J[2], m); this.tri(J[0], J[2], J[3], m);
      });
    }
  }
  // Neon following the outline of the letters, d off the plane.
  outline(p, font, text, { h, w, skew = 0, track = 0, d = .1, r = .014, col, lit = 1, seg = 3 }) {
    if (!this.near) return;
    const T = this.k.T, L = layout(font, text, { h, w, track });
    for (const { path, x: gx } of L.list) if (path) for (const s of glyph(T, path).subPaths) {
      const pts = s.getPoints(seg).map(q => [(gx + q.x) * L.sx + skew * (q.y - L.cap / 2) * L.k, (q.y - L.cap / 2) * L.k]);
      this.tube(p, pts, { d, r, col, lit, closed: true });
    }
  }
  // A glass tube through points [u, v] of the plane, d off it.
  tube(p, pts, { d = .06, r = .018, col, lit = 1, closed = false }) {
    if (!this.near) return;
    pts = pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > .004);
    if (closed && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < .004) pts.pop();
    const n = pts.length, ink = this.ink(col, lit), sides = this.k.mobile ? 3 : 5; if (n < 2) return;
    const rows = pts.map((q, i) => {
      const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, px = -(b[1] - a[1]) / l, py = (b[0] - a[0]) / l;
      return Array.from({ length: sides }, (_, j) => { const t = j / sides * Math.PI * 2 + .3, c = Math.cos(t), s = Math.sin(t); return this.v(spot(p, q[0] + px * c * r, q[1] + py * c * r, d + s * r), [p.r[0] * px * c + p.n[0] * s, py * c, p.r[1] * px * c + p.n[1] * s], ink); });
    });
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < sides; j++) {
      const A = rows[i], B = rows[(i + 1) % n], q = (j + 1) % sides, m = [0, 1, 2].map(c => this.N[A[j] * 3 + c] + this.N[A[q] * 3 + c]);
      this.tri(A[j], A[q], B[q], m); this.tri(A[j], B[q], B[j], m);
    }
  }
  // A small solid lamp glass that burns at night.
  bulb(x, y, z, r, col = '#fff0cf', lit = 1) {
    if (this.k.lod > 1) return;
    const g = new this.k.T.SphereGeometry(r, this.near ? 8 : 5, this.near ? 6 : 4), ink = this.ink(col, lit), q = g.attributes.position, n = g.attributes.normal, base = this.P.length / 3;
    for (let i = 0; i < q.count; i++) this.v([x + q.getX(i), y + q.getY(i), z + q.getZ(i)], [n.getX(i), n.getY(i), n.getZ(i)], ink);
    for (const i of g.index.array) this.I.push(base + i);
    g.dispose();
  }
  // A flat shape in the plane from points [u, v] (anticlockwise), one colour.
  shape(p, pts, col, lit = .3, d = 0) {
    const n = [p.n[0], 0, p.n[1]], ink = this.ink(col, lit), id = pts.map(q => this.v(spot(p, q[0], q[1], d), n, ink)), T = this.k.T;
    for (const t of T.ShapeUtils.triangulateShape(pts.map(q => new T.Vector2(...q)), [])) this.tri(id[t[0]], id[t[1]], id[t[2]], n);
  }
  // Soft light in the air round a sign or lamp, and on the pavement under it. Only seen after dark.
  halo(p, w, h, col, power = 1) { this.halos.push({ c: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => spot(p, i * w / 2, j * h / 2)), col, power, shut: this.shut }); }
  pool(f, s, d, w, deep, col = '#ffcf8a', power = .5) { this.halos.push({ c: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => xyz(f, s + i * w / 2, d - j * deep / 2, .03)), col, power, shut: this.shut }); }
  tri(a, b, c, n) {
    const P = this.P, A = a * 3, B = b * 3, C = c * 3, x = P[B] - P[A], y = P[B + 1] - P[A + 1], z = P[B + 2] - P[A + 2], X = P[C] - P[A], Y = P[C + 1] - P[A + 1], Z = P[C + 2] - P[A + 2];
    if ((y * Z - z * Y) * n[0] + (z * X - x * Z) * n[1] + (x * Y - y * X) * n[2] >= 0) this.I.push(a, b, c); else this.I.push(a, c, b);
  }
  done() {
    const k = this.k, T = k.T, per = [k.mobile ? 84 : 150, k.mobile ? 26 : 44, 12][k.lod], PAD = 3, CELL = 10;
    let W = k.mobile ? 1024 : 2048;
    const cells = this.boards.map(b => ({ b, w: Math.min(W - 2 * PAD, Math.max(8, Math.round(b.w * per * b.res))), h: Math.max(8, Math.round(b.h * per * b.res)) })).sort((a, b) => b.h - a.h);
    const area = cells.reduce((a, c) => a + (c.w + 2 * PAD) * (c.h + 2 * PAD), 0), wide = Math.max(64, ...cells.map(c => c.w + 2 * PAD), this.inks.size * CELL);
    W = Math.min(W, Math.max(wide, Math.ceil(Math.sqrt(area * 1.15))));
    let x = 0, y = CELL * Math.ceil(this.inks.size * CELL / W), row = 0;
    for (const c of cells) { if (x + c.w + 2 * PAD > W) { x = 0; y += row; row = 0; } c.x = x + PAD; c.y = y + PAD; x += c.w + 2 * PAD; row = Math.max(row, c.h + 2 * PAD); }
    const H = Math.max(CELL, y + row), sheet = lit => {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d'); if (lit) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
      for (const i of this.inks.values()) { const a = cell(i.at); g.fillStyle = i.colour; g.fillRect(...a, CELL, CELL); if (lit) { g.fillStyle = `rgba(0,0,0,${1 - i.lit})`; g.fillRect(...a, CELL, CELL); } }
      for (const c of cells) {
        g.save(); g.beginPath(); g.rect(c.x - 1, c.y - 1, c.w + 2, c.h + 2); g.clip(); g.translate(c.x, c.y); c.b.draw(g, c.w, c.h, lit); g.restore();
        if (lit && c.b.lit < 1) { g.fillStyle = `rgba(0,0,0,${1 - c.b.lit})`; g.fillRect(c.x - 1, c.y - 1, c.w + 2, c.h + 2); }
      }
      const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = k.mobile ? 4 : 8; return spare(t, k.mobile);
    }, cell = i => { const n = Math.floor(W / CELL); return [i % n * CELL, Math.floor(i / n) * CELL]; };
    const UV = this.UV;
    for (let i = 0; i < UV.length; i += 2) { const [a, b] = cell(-1 - UV[i]); UV[i] = (a + CELL / 2) / W; UV[i + 1] = 1 - (b + CELL / 2) / H; }
    for (const c of cells) {
      this.shut = c.b.shut; const { p, w, h } = c.b, n = [p.n[0], 0, p.n[1]], id = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const q = this.v(spot(p, i * w / 2, j * h / 2), n, 0); UV[q * 2] = (c.x + (i + 1) / 2 * c.w) / W; UV[q * 2 + 1] = 1 - (c.y + (1 - j) / 2 * c.h) / H; return q; });
      this.tri(id[0], id[1], id[2], n); this.tri(id[0], id[2], id[3], n);
    }
    for (let i = 0; i < UV.length; i += 2) UV[i] += this.H[i / 2] * 2;
    if (this.I.length) {
      const g = new T.BufferGeometry(), set = (a, l, s) => g.setAttribute(a, new T.BufferAttribute(new Float32Array(l), s));
      set('position', this.P, 3); set('normal', this.N, 3); set('uv', UV, 2);
      g.setIndex(new T.BufferAttribute(this.P.length / 3 > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1)); g.computeBoundingSphere();
      const m = new T.MeshStandardMaterial({ map: sheet(false), emissiveMap: sheet(true), emissive: 0xffffff, roughness: .85, alphaTest: .4 });
      m.onBeforeCompile = sh => closes(sh); m.customProgramCacheKey = () => 'northend-sign';
      sheets.add(m); shine(m); untilGone(sheets, m);
      const mesh = new T.Mesh(g, m); mesh.name = 'northend-signs'; mesh.receiveShadow = true; k.extras.push(mesh);
    }
    if (this.halos.length && k.lod < 2) k.extras.push(this.glowMesh());
  }
  glowMesh() {
    const T = this.k.T;
    if (!haloMat) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64;
      const g = cv.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      q.addColorStop(0, 'rgba(255,255,255,.8)'); q.addColorStop(.35, 'rgba(255,255,255,.34)'); q.addColorStop(.7, 'rgba(255,255,255,.07)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
      haloMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }); haloMat.onBeforeCompile = sh => closes(sh); haloMat.customProgramCacheKey = () => 'northend-glow'; haze();
    }
    const P = [], C = [], U = [], I = [], c = new T.Color();
    this.halos.forEach((h, i) => { c.set(h.col).multiplyScalar(h.power); h.c.forEach((q, j) => { P.push(q[0], q[1] + GROUND, q[2]); C.push(c.r, c.g, c.b); U.push((j === 1 || j === 2 ? 1 : 0) + h.shut * 2, j > 1 ? 1 : 0); }); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere();
    const m = new T.Mesh(g, haloMat); m.name = 'northend-glow'; m.renderOrder = 3; return m;
  }
}

// ---------- shop rooms ----------
// What is behind a pane: js/surfaces.js traces the view into a lit room. Which furniture it holds follows from the number.
export const CAFE = [.08, .092, .216, .224, .353], CASES = [.118, .129, .255, .263], SHELVES = [.041, .051, .18];
// One pane of shop glass from s0 to s1, uv in metres from its lower left corner. The traced room belongs to the glass shader, so panes get a
// mesh of their own with one shared material (as Newbury Street's shops do) instead of going into the kit's wall batch.
let paneMat = null, warmMat = null;
function paneMaterial(T, day = [.4, .37, .33], night = [.78, .5, .25]) {          // Newbury's glass with two changes: rooms lit warm and low like a cafe, and the pane's own normal, which does not shimmer
  const m = applySurface(T, new T.MeshStandardMaterial({ vertexColors: true, roughness: .06, metalness: .02 }), 'glass'), base = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    base(sh, r); sh.uniforms.uRoomDay = { value: day }; sh.uniforms.uRoomNight = { value: night };
    sh.fragmentShader = sh.fragmentShader.replace('sEmit = room * (0.38 + 2.2 * uNight)', 'sEmit = room * mix(uRoomDay, uRoomNight, uNight)').replace('#include <common>', 'uniform vec3 uRoomDay, uRoomNight;\n#include <common>')
      .replace('vec3 nW = normalize(cross(dFdx(vSWorld), dFdy(vSWorld)) + vec3(1e-7));', 'vec3 nW = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz);');
  };
  m.customProgramCacheKey = () => key() + '-northend'; return m;
}
function roomGlass(g, f, s0, s1, y0, y1, d, theme, shut = NEVER) {
  const w = s1 - s0, h = y1 - y0, n = [f.n[0], 0, f.n[1]], c = [theme, Math.min(1, w / 16), Math.min(1, h / 8)];
  const id = [[0, 0], [w, 0], [w, h], [0, h]].map(([u, v]) => g.v(xyz(f, s0 + u, d, y0 + v + GROUND), n, u, v + shut * 64, c, SURF.STORE));
  g.tri(id[0], id[1], id[2], n); g.tri(id[0], id[2], id[3], n);
}

export class Shop {
  // `gap` is the air between the map's wall and the glass: a shop that also stands in a neighbour district's map needs more, because that map
  // draws the same wall up to 7 cm (Bova's corner: 18 cm) off this one. The recess of the windows stays as deep as without it.
  constructor(k, line, deep, gap = .035) {
    const D = deep - .035 + gap; this.k = k; this.D = D; this.glass = gap - D;
    const W = line.slice(1).map((b, i) => front(line[i], b)), m = W.length;
    const out = line.map((p, i) => {          // the wall line moved D out, corners mitred
      const a = W[Math.max(0, i - 1)].n, b = W[Math.min(m - 1, i)].n, t = D / (1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * t, p[1] + (a[1] + b[1]) * t];
    });
    this.line = out; this.F = out.slice(1).map((b, i) => front(out[i], b)); this.f = this.F[0]; this.L = this.f.L;
    this.signs = new Signs(k); this.panes = new k.batches.body.constructor(false); this.near = k.lod === 0; this.mid = k.lod < 2; this.worn = false;
    this.closing = 9 + Math.floor(Math.abs(Math.sin(line[0][0] * 12.9898 + line[0][1] * 78.233)) * 43758.5 % 1 * 5);
  }
  set closing(v) { this.hour = v; this.signs.shut = v; }
  get closing() { return this.hour; }
  // A block standing on or out from a wall piece. Drawn face by face, because kit.box drops the corners of anything thinner than its tidy-up distance.
  box(s0, s1, d0, d1, y0, y1, col, { f = this.f, finish = 0, metal = false, bottom = y0 > .4 } = {}) {
    if (this.worn && !metal && (!finish || finish === SURF.PAINT)) finish = SURF.WORN;
    const k = this.k, P = (s, d, y) => xyz(f, s, d, y), n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], neg = v => v.map(c => -c), q = (a, b, c, e, m) => k.poly([a, b, c, e], col, finish, m, metal);
    q(P(s0, d1, y0), P(s1, d1, y0), P(s1, d1, y1), P(s0, d1, y1), n); q(P(s0, d0, y0), P(s0, d1, y0), P(s0, d1, y1), P(s0, d0, y1), neg(u)); q(P(s1, d1, y0), P(s1, d0, y0), P(s1, d0, y1), P(s1, d1, y1), u);
    q(P(s0, d1, y1), P(s1, d1, y1), P(s1, d0, y1), P(s0, d0, y1), [0, 1, 0]); if (bottom) q(P(s0, d0, y0), P(s1, d0, y0), P(s1, d1, y0), P(s0, d1, y0), [0, -1, 0]);
    if (d0 > 0) q(P(s1, d0, y0), P(s0, d0, y0), P(s0, d0, y1), P(s1, d0, y1), neg(n));
  }
  // Cladding of wall piece i from s0 to s1, y0 to y1, with openings [s0, s1, y0, y1] cut in it.
  skin(i, y0, y1, ops, col, { finish = 0, s0 = 0, s1 = this.F[i].L, reveal = col, ends = true } = {}) {
    if (this.worn && (!finish || finish === SURF.PAINT)) finish = SURF.WORN;
    const k = this.k, f = this.F[i], D = this.D, n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], P = (s, y, d) => xyz(f, s, d, y), neg = v => v.map(c => -c);
    const xs = [...new Set([s0, s1, ...ops.flatMap(o => [o[0], o[1]])])].sort((a, b) => a - b), ys = [...new Set([y0, y1, ...ops.flatMap(o => [o[2], o[3]])])].filter(y => y >= y0 && y <= y1).sort((a, b) => a - b);
    for (let j = 0; j < ys.length - 1; j++) {
      const ym = (ys[j] + ys[j + 1]) / 2, put = (a, b) => k.poly([P(a, ys[j], 0), P(b, ys[j], 0), P(b, ys[j + 1], 0), P(a, ys[j + 1], 0)], col, finish, n);
      let run = null;
      for (let q = 0; q < xs.length - 1; q++) {
        const m = (xs[q] + xs[q + 1]) / 2, hole = ops.some(o => m > o[0] && m < o[1] && ym > o[2] && ym < o[3]);
        if (!hole && run === null) run = xs[q];
        if (hole && run !== null) { put(run, xs[q]); run = null; }
      }
      if (run !== null) put(run, s1);
    }
    for (const [a, b, c, e] of ops) {
      k.poly([P(a, c, 0), P(a, c, -D), P(a, e, -D), P(a, e, 0)], reveal, finish, u); k.poly([P(b, c, 0), P(b, c, -D), P(b, e, -D), P(b, e, 0)], reveal, finish, neg(u));
      k.poly([P(a, e, 0), P(b, e, 0), P(b, e, -D), P(a, e, -D)], reveal, finish, [0, -1, 0]); k.poly([P(a, c, 0), P(b, c, 0), P(b, c, -D), P(a, c, -D)], reveal, finish, [0, 1, 0]);
    }
    k.poly([P(s0, y1, 0), P(s1, y1, 0), P(s1, y1, -D), P(s0, y1, -D)], col, finish, [0, 1, 0]);
    if (ends) for (const [s, v] of [[s0, neg(u)], [s1, u]]) if (!(s === 0 && i > 0) && !(s === f.L && i < this.F.length - 1)) k.poly([P(s, y0, 0), P(s, y0, -D), P(s, y1, -D), P(s, y1, 0)], col, finish, v);
  }
  // Glazing of an opening: shop glass at the back, a frame with `cols` lights and a transom bar at height `bar`.
  window(i, [a, b, c, e], { frame = '#2b2a28', theme = CAFE[0], cols = 1, bar = null, w = .06, metal = false, t = .07 } = {}) {
    const f = this.F[i], g = this.glass, o = { f, metal };
    roomGlass(this.panes, f, a, b, c, e, g, theme, this.closing);
    if (!this.mid) return;
    const v = (s0, s1, y0, y1) => this.box(s0, s1, g, g + t, y0, y1, frame, o);
    v(a, a + w, c, e); v(b - w, b, c, e); v(a + w, b - w, c, c + w); v(a + w, b - w, e - w, e);
    for (let q = 1; q < cols; q++) { const s = a + (b - a) * q / cols; v(s - w / 2, s + w / 2, c + w, e - w); }
    if (bar) v(a + w, b - w, bar - w / 2, bar + w / 2);
  }
  // A glazed door (leaves 1 or 2) with a transom light over it and a stone threshold.
  door(i, [a, b, , e], { frame = '#2b2a28', theme = CAFE[1], leaves = 1, h = 2.15, kick = .28, metal = false, handle = '#c9a75a', solid = null } = {}) {
    const f = this.F[i], g = this.glass, o = { f, metal };
    roomGlass(this.panes, f, a, b, 0, e, g, theme, this.closing);
    const v = (s0, s1, y0, y1, d = .09, c = frame) => this.box(s0, s1, g, g + d, y0, y1, c, o);
    v(a, a + .07, 0, e); v(b - .07, b, 0, e); v(a, b, Math.min(h, e - .08), Math.min(h, e - .08) + .08); if (e > h + .2) v(a, b, e - .06, e);
    const w = (b - a - .14) / leaves;
    for (let q = 0; q < leaves; q++) {
      const s = a + .07 + q * w; v(s + .01, s + .1, .02, h, .07); v(s + w - .1, s + w - .01, .02, h, .07); v(s + .1, s + w - .1, .02, kick, .07, solid || frame); v(s + .1, s + w - .1, h - .12, h, .07);
      if (this.near) { const x = leaves === 2 && q === 0 || leaves === 1 ? s + w - .06 : s + .06; this.box(x - .015, x + .015, g + .09, g + .13, .95, 1.35, handle, { f, metal: true }); }
    }
    this.box(a, b, -this.D, .03, 0, .035, '#8c857a', { f, finish: SURF.GRANITE });
  }
  // Cloth awning along wall pieces i0..i1 (mitred at the corners): from the wall at y1 down to y0 + v, d out, with a valance v deep.
  awning(i0, i1, y0, y1, d, { col, stripe = null, v = .26, s0 = 0, s1 = this.F[i1].L, under = '#2a2422', bow = 0, scallop = 0, every = .3 } = {}) {
    if (this.worn && this.mid) return canvasAwning(this, beam, i0, i1, y0, y1, d, { col, stripe, v, s0, s1, bow, scallop, every });
    const k = this.k, A = this.F[i0], B = this.F[i1], pts = [A.at(s0), ...this.line.slice(i0 + 1, i1 + 1), B.at(s1)], W = pts.slice(1).map((b, i) => front(pts[i], b)), m = W.length;
    const edge = (i, o) => { const a = W[Math.max(0, i - 1)].n, b = W[Math.min(m - 1, i)].n, t = o / (1 + a[0] * b[0] + a[1] * b[1]); return [pts[i][0] + (a[0] + b[0]) * t, pts[i][1] + (a[1] + b[1]) * t]; };
    const steps = bow && this.mid ? 4 : 1, prof = Array.from({ length: steps + 1 }, (_, j) => { const t = j / steps; return bow ? [d * Math.sin(t * Math.PI / 2), y0 + v + (y1 - y0 - v) * Math.cos(t * Math.PI / 2)] : [d * t, y1 + (y0 + v - y1) * t]; });
    const both = (P, c, n) => { k.poly(P, c, 0, n); k.poly(P.slice().reverse(), under, 0, n.map(q => -q)); };
    const mixAt = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    W.forEach((f, i) => {
      const n = this.near && (stripe || scallop) ? Math.max(2, Math.round(f.L / every)) : stripe && this.mid ? Math.max(2, Math.round(f.L / (every * 2))) : 1;
      for (let q = 0; q < n; q++) {
        const c = stripe && q % 2 ? stripe : col;
        for (let j = 0; j < steps; j++) {
          const [oa, ya] = prof[j], [ob, yb] = prof[j + 1], p = (o, y, t) => { const e = mixAt(edge(i, o), edge(i + 1, o), t); return [e[0], y, e[1]]; };
          both([p(oa, ya, q / n), p(oa, ya, (q + 1) / n), p(ob, yb, (q + 1) / n), p(ob, yb, q / n)], c, [f.n[0] * (ya - yb), ob - oa + .01, f.n[1] * (ya - yb)]);
        }
        const a = mixAt(edge(i, d), edge(i + 1, d), q / n), b = mixAt(edge(i, d), edge(i + 1, d), (q + 1) / n), mid = mixAt(a, b, .5), top = y0 + v, P = [[a[0], top, a[1]], [b[0], top, b[1]], [b[0], y0 + (scallop ? scallop : 0), b[1]]];
        if (scallop && this.near) P.push([mid[0], y0, mid[1]]);
        P.push([a[0], y0 + (scallop ? scallop : 0), a[1]]); both(P, stripe ? col : c, [f.n[0], 0, f.n[1]]);
      }
    });
    for (const [i, f, dir] of [[0, W[0], -1], [m, W[m - 1], 1]]) {       // the two cheeks
      const P = prof.map(([o, y]) => { const e = edge(i, o); return [e[0], y, e[1]]; }), e = edge(i, d), w = edge(i, 0); P.push([e[0], y0 + .02, e[1]], [w[0], y0 + v * .8, w[1]]);
      both(P, col, [f.u[0] * dir, 0, f.u[1] * dir]);
    }
    return W.map((f, i) => front(edge(i, d), edge(i + 1, d)));            // the valance faces, for lettering
  }
  // Gooseneck lamp over a sign: an arm out of the wall, a shade, the bulb in it.
  goose(f, s, y, { d0 = 0, reach = .55, drop = .1, col = '#1b1b1c', halo = true } = {}) {
    if (!this.mid) return;
    const k = this.k, a = xyz(f, s, d0, y), b = xyz(f, s, d0 + reach * .55, y + .22), c = xyz(f, s, d0 + reach, y - drop + .12);
    beam(k, a, b, .03, col, { metal: true }); beam(k, b, c, .03, col, { metal: true }); k.cyl(c[0], c[2], .11, .03, y - drop - .03, y - drop + .13, col, { seg: 10, metal: true, cap: false });
    this.signs.bulb(c[0], y - drop - .02, c[2], .05); if (halo && this.near) this.signs.halo(facing(f, s, y - drop - .25, d0 + reach), 1.1, 1.1, '#ffd79a', .55);
  }
  // Round bulkhead lamp on the wall.
  globe(f, s, y, r = .13, { d = 0, ring = '#1b1b1c', col = '#fff0cf' } = {}) {
    if (!this.mid) return;
    const k = this.k, c = xyz(f, s, d + r * .7, y);
    this.box(s - r * .5, s + r * .5, d, d + r * .4, y - r * .5, y + r * .5, ring, { f, metal: true }); this.signs.bulb(c[0], c[1], c[2], r, col, .9);
    if (this.near) { for (const t of [[-1, 0, 1, 0], [0, -1, 0, 1]]) beam(k, xyz(f, s + t[0] * r, d + r * 1.75, y + t[1] * r), xyz(f, s + t[2] * r, d + r * 1.75, y + t[3] * r), .02, ring, { metal: true }); this.signs.halo(facing(f, s, y, d + r * 2), 1.2, 1.2, '#ffdca0', .6); }
  }
  done(warm = this.worn ? this.panes : null, plain = this.worn ? null : this.panes) {
    const k = this.k, T = k.T; this.signs.done(); paneMat ||= paneMaterial(T); warmMat ||= paneMaterial(T, [.52, .4, .25], [.95, .56, .24]);
    for (const [panes, mat] of [[plain, paneMat], [warm, warmMat]]) if (panes?.i.length) { const m = new T.Mesh(panes.geometry(), mat); m.name = 'northend-panes'; m.receiveShadow = true; k.extras.push(m); }
  }
}
export { beam, front, xyz, SURF };

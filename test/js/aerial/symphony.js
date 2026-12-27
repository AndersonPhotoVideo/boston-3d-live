import { SURF, PROFILE, arc, beam, circle, disc, rect, tidy } from './kit.js';
import { front, xyz, pane, slab, face, archBand, bulbLine } from './theatres-parts.js';
import { onTod, tod } from '../night.js';

// Symphony Hall, 301 Massachusetts Avenue at Huntington Avenue (McKim, Mead & White, 1900): a brick and limestone box 63 m long by about
// 45 m wide. A 22 m auditorium block under a low copper gable stands between two 11 m wings; the Ionic portico and pediment face
// Huntington Avenue (south-east), the arched wall, marquee and banners face Massachusetts Avenue (north-east), the plain stage end
// faces north-west. Sources (Wikimedia Commons, see _review/symphony-hall/SOURCES.txt): 2018 Symphony Hall Boston, ...from southwest,
// Boston Symphony Hall from the south, Boston - buildings 51/52/54, Symphony Hall (Boston) (54954489204), Symphony Hall corner view,
// Symphony Hall front view, the 2017 Prudential Skywalk photo (roof, marquee and wing plan from above), Symphony Hall, Boston MA.
// Footprint and bearing are read off the MassGIS 2025 overhead photo drawn in our frame (_tools/topdown.py backbay -838 600 110): the
// north-east wall runs from (-834.4, 564.1) to (-801.6, 618.0); the width and the heights come from the BPDA 3D model
// (tile BOS_G_5: eaves 24.6, ridge 29.8, wings 15.1; here trimmed to what the photographs show) and the proportions of the front photos.
// The hall lies 100 m beyond the mapped data of backbay, so it is `wide` with `clear` (the distant boxes are left out).
const PI = Math.PI;
const TH = 58.4 * PI / 180, U = [Math.cos(TH), Math.sin(TH)], V = [-U[1], U[0]];   // U runs north-west to south-east, V north-east to south-west
const O = [-834.4, 564.1], L = 63.1, W = 45;   // O: the north corner; L along U; W along V
const WT = 10.35, CL = W - 2 * WT;   // the wings are 10.35 m deep, the auditorium block between them 24.3 m
const at = (s, t) => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];
const RING = [at(0, 0), at(0, W), at(L, W), at(L, 0)];
const PORT = [at(L, W / 2 - 13.2), at(L + 8.1, W / 2 - 13.2), at(L + 8.1, W / 2 + 13.2), at(L, W / 2 + 13.2)];   // the portico and its steps, the only part outside the wall line
// The four street fronts, each running left to right as seen from outside (s from the first point).
const NE = front(at(L, 0), at(0, 0)), NW = front(at(0, 0), at(0, W)), SW = front(at(0, W), at(L, W)), SE = front(at(L, W), at(L, 0));
const CNE = front(at(L, WT), at(0, WT)), CSW = front(at(0, W - WT), at(L, W - WT));      // the auditorium block above the wings
const CNW = front(at(0, WT), at(0, W - WT)), CSE = front(at(L, W - WT), at(L, WT));

const WING = 13.0, EAVE = 24.6, RIDGE = 29.75, APEX = 30.5;   // eaves and ridge from the BPDA mesh (its 34.1 m top is a 3 m plant box on the south wing roof, not built); the wing roof is the photographed height, 11.5 m over the portico floor
const STONE = SURF.NONE;
const brick = '#9a4f3b', brickDark = '#7f3f30', lime = '#dcc8a4', limeShade = '#c8b28c', limeWarm = '#d6c19b', limeSoil = '#c3ae89', limeSeam = '#9c8a69', granite = '#98978f', copper = '#8fc29d', iron = '#3d5a49', black = '#24262a', wood = '#8c5b2c';
const BRICK = { wall: brick, finish: SURF.BRICK, blank: true };

// ---------- glass: one instanced mesh per kind, so a hundred windows cost one draw call ----------
const glassMats = new Map(), lights = new Set();
function glassMat(T, key, paint, glow, aspect) {
  const id = key;
  if (!glassMats.has(id)) {
    const H = Math.round(128 * aspect), tex = fn => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = H; fn(cv.getContext('2d'), 128, H); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const m = new T.MeshStandardMaterial({ map: tex(paint.day), emissiveMap: tex(paint.night), emissive: 0xffffff, emissiveIntensity: glow[0], roughness: .28, metalness: .15, alphaTest: .4 });
    m.userData.glow = glow; glassMats.set(id, m); lights.add(m); if (tod.cur) m.emissiveIntensity = glow[0] + (glow[1] - glow[0]) * tod.cur.night;
  }
  return glassMats.get(id);
}
onTod('symphony-hall', cur => { for (const m of lights) { const [d, n] = m.userData.glow; m.emissiveIntensity = d + (n - d) * cur.night; } });
// list: [x, y, z, w, h, [nx, nz]] with y the middle of the pane.
function glassSet(k, key, paint, glow, list, aspect = 2) {
  if (!list.length) return;
  const T = k.T, m = new T.InstancedMesh(new T.PlaneGeometry(1, 1), glassMat(T, key, paint, glow, aspect), list.length), o = new T.Object3D();
  list.forEach(([x, y, z, w, h, f], i) => { o.position.set(x, y + .15, z); o.rotation.set(0, Math.atan2(f[0], f[1]), 0); o.scale.set(w, h, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.castShadow = false; m.receiveShadow = false;
  k.extras.push(m);
}
// Paint recipes. Both canvases are tall (128 x 256); the arch window fills it, a door is a pair of leaves.
const archPaint = {
  day(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#74889a'); g.addColorStop(1, '#2f3c48'); c.fillStyle = g; c.beginPath(); c.moveTo(0, h); c.lineTo(0, w / 2); c.arc(w / 2, w / 2, w / 2, PI, 0); c.lineTo(w, h); c.fill();
    c.strokeStyle = '#1f2326'; c.lineWidth = 5; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h * .58); c.lineTo(w, h * .58); c.moveTo(0, h * .3); c.lineTo(w, h * .3); c.stroke(); },
  night(c, w, h) { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2bd6c'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, w / 2); c.arc(w / 2, w / 2, w / 2, PI, 0); c.lineTo(w, h); c.fill();
    c.strokeStyle = '#000'; c.lineWidth = 5; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h * .58); c.lineTo(w, h * .58); c.moveTo(0, h * .3); c.lineTo(w, h * .3); c.stroke(); },
};
const squarePaint = {
  day(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6f8394'); g.addColorStop(1, '#2d3945'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2326'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); },
  night(c, w, h) { c.fillStyle = '#f0b868'; c.fillRect(0, 0, w, h); c.strokeStyle = '#000'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); },
};
const doorPaint = {      // varnished oak double doors with a glazed panel in each leaf; the glass shows a warm lobby by night
  day(c, w, h) { c.fillStyle = '#7d5128'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4b2f16'; c.lineWidth = 5; c.strokeRect(2, 2, w - 4, h - 4); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
    for (const x of [.1, .56]) { c.fillStyle = '#3a3f44'; c.fillRect(w * x, h * .08, w * .34, h * .34); c.fillStyle = '#9a6a34'; c.fillRect(w * x, h * .5, w * .34, h * .4); c.strokeRect(w * x, h * .5, w * .34, h * .4); } },
  night(c, w, h) { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (const x of [.1, .56]) { c.fillStyle = '#f6c878'; c.fillRect(w * x, h * .08, w * .34, h * .34); c.fillStyle = '#5a3a1c'; c.fillRect(w * x, h * .5, w * .34, h * .4); } },
};
const glassDay = [.02, .7];

// ---------- stone details ----------
const faceDir = f => [f.n[0], f.n[1]];
const stringCourse = (k, f, s0, s1, y, h = .32, d = .14, c = lime) => slab(k, f, s0, s1, 0, d, y, y + h, c, { finish: STONE });
// A brick panel stepped back behind a limestone-capped sill; the blank tablet that McKim Mead & White set in every brick bay.
function tablet(k, f, s, y0, w, h, stone = lime) {
  slab(k, f, s - w / 2 - .22, s + w / 2 + .22, 0, .07, y0 - .22, y0 + h + .22, brickDark, { finish: SURF.BRICK });
  slab(k, f, s - w / 2, s + w / 2, 0, .12, y0, y0 + h, stone, { finish: STONE });
}
// A round-headed recess with a limestone arch ring and a brick panel (the blind arches at the stage end).
function blindArch(k, f, s, y0, w, h) {
  const r = w / 2, yc = y0 + h - r;
  slab(k, f, s - r - .3, s - r, 0, .16, y0, yc, brickDark, { finish: SURF.BRICK }); slab(k, f, s + r, s + r + .3, 0, .16, y0, yc, brickDark, { finish: SURF.BRICK });
  archBand(k, f, s, yc, r, r + .34, 0, .16, brickDark, { finish: SURF.BRICK });
}
// The cornice of a straight run: bed course, modillion blocks, corona and cap. s0..s1 along the front, y the top of the wall below.
function cornice(k, f, s0, s1, y, big = 1, o = 0) {
  const B = { finish: STONE, bottom: true };
  slab(k, f, s0 - .1, s1 + .1, 0, o + .3 * big, y, y + .5 * big, lime, B);
  if (k.lod < 1) { const n = Math.round((s1 - s0) / .7); for (let i = 0; i < n; i++) slab(k, f, s0 + (i + .5) * (s1 - s0) / n - .16, s0 + (i + .5) * (s1 - s0) / n + .16, o + .2 * big, o + .8 * big, y + .1 * big, y + .5 * big, limeShade, B); }
  slab(k, f, s0 - .2, s1 + .2, 0, o + 1.0 * big, y + .5 * big, y + .95 * big, lime, B);
  slab(k, f, s0 - .25, s1 + .25, 0, o + 1.08 * big, y + .95 * big, y + 1.22 * big, lime, B);
}

// ---------- a Ionic column ----------
function column(k, x, z, y0, y1, f, r = .62) {
  const face = f.n, side = [-face[1], face[0]], body = y1 - y0 - 1.15, B = { finish: SURF.NONE }, foot = y0 + .62, yc = foot + body;
  const put = (s, d) => [x + side[0] * s + face[0] * d, z + side[1] * s + face[1] * d];
  k.box(x, z, r * 2.5, r * 2.5, y0, y0 + .24, lime, { rot: f.rot, ...B });
  k.cyl(x, z, r * 1.24, r * 1.2, y0 + .24, y0 + .4, lime, { seg: 20, ...B });
  k.cyl(x, z, r * 1.02, r * 1.02, y0 + .4, y0 + .46, limeSeam, { seg: 20, ...B });
  k.cyl(x, z, r * 1.14, r * 1.1, y0 + .46, foot, lime, { seg: 20, ...B });
  const cuts = [0, .018, .3, .55, .78, .975, 1], swell = t => r * (1 - .16 * t ** 1.7), tint = [limeSoil, lime, limeWarm, lime, limeWarm, limeSoil];
  if (k.lod > 1) { k.cyl(x, z, r, r * .84, foot, yc, lime, { seg: 12, ...B }); return; }
  cuts.slice(1).forEach((t, i) => {
    const a = foot + body * cuts[i], b = foot + body * t;
    k.cyl(x, z, swell(cuts[i]), swell(t), a, b, tint[i], { seg: 26, cap: false, ...B });
    if (i && i < 4 && k.lod === 0) k.cyl(x, z, swell(cuts[i]) + .003, swell(cuts[i]) + .003, a - .007, a + .007, limeSeam, { seg: 26, cap: false, ...B });
  });
  k.cyl(x, z, r * .88, r * .88, yc - .07, yc - .02, lime, { seg: 20, ...B });
  k.cyl(x, z, r * .86, r * 1.06, yc, yc + .2, limeWarm, { seg: 20, ...B });
  k.box(x, z, r * 2.05, r * 1.72, yc + .16, yc + .44, lime, { rot: f.rot, bottom: true, ...B });
  const R = r * .46, vy = yc + .16;
  for (const s of [-1, 1]) {
    const S = s * r * 1.12;
    const seg = k.lod ? 8 : 16, ring = Array.from({ length: seg }, (_, i) => { const a = i / seg * 2 * PI; return [Math.cos(a), Math.sin(a)]; });
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % seg], at = (c, d, w) => { const [px, pz] = put(S + c[0] * R * w, d); return [px, vy + c[1] * R * w, pz]; }, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n = [side[0] * m[0], m[1], side[1] * m[0]];
      for (const [d0, w0, d1, w1] of [[r * .9, 1, r * .3, .78], [r * .3, .78, -r * .3, .78], [-r * .3, .78, -r * .9, 1]]) k.poly([at(p, d0, w0), at(q, d0, w0), at(q, d1, w1), at(p, d1, w1)], limeWarm, SURF.NONE, n);
    });
    for (const d of [-1, 1]) {
      const out = [face[0] * d, face[1] * d], spot = o => { const [px, pz] = put(S, d * (r * .9 + o)); return [px, vy, pz]; };
      disc(k, ...spot(0), R, out, lime, { finish: SURF.NONE, seg: 16 });
      if (k.lod) continue;
      for (const [o, w, c] of [[.012, .8, limeSeam], [.024, .66, lime], [.036, .42, limeSeam], [.048, .3, lime], [.062, .13, limeSoil]]) disc(k, ...spot(o), R * w, out, c, { finish: SURF.NONE, seg: 14 });
    }
  }
  k.box(x, z, r * 2.5, r * 2.0, yc + .44, yc + .52, limeWarm, { rot: f.rot, bottom: true, ...B });
  k.box(x, z, r * 2.7, r * 2.15, yc + .52, yc + .66, lime, { rot: f.rot, bottom: true, ...B });
}

// ---------- the Huntington Avenue front: Ionic portico, doors, roundels, wing panels ----------
function southEast(k, glass) {
  const f = SE, mid = k.lod < 2, near = k.lod === 0;
  const cx = W / 2;                                           // the axis of the front, 22.5 m from either corner
  const COL = [-11.35, -9.7, -5.9, -2.05, 2.05, 5.9, 9.7, 11.35].map(o => cx + o), D = 5.2, FLOOR = 1.5;
  // steps and the deck of the portico
  const stepRows = 8;
  for (let i = 0; i < stepRows; i++) slab(k, f, cx - 13.2, cx + 13.2, 0, D + 2.9 - i * .36, 0, FLOOR - (stepRows - 1 - i) * .19 - .04, '#bdb9ae', { finish: SURF.GRANITE });
  slab(k, f, cx - 12.4, cx + 12.4, 0, D + .6, 0, FLOOR, '#bdb9ae', { finish: SURF.GRANITE });
  // the brick wall behind the columns: four limestone courses over the doors, medallions, and the five pairs of oak doors
  const doorsAt = [cx - 7.7, cx - 3.9, cx, cx + 3.9, cx + 7.7], doorW = 2.2, doorH = 4.1;
  for (const s of doorsAt) {
    slab(k, f, s - doorW / 2 - .25, s + doorW / 2 + .25, 0, .18, FLOOR + doorH, FLOOR + doorH + .5, lime, { finish: STONE });
    slab(k, f, s - doorW / 2 - .35, s + doorW / 2 + .35, 0, .12, FLOOR + doorH + .5, FLOOR + doorH + .78, limeShade, { finish: STONE });
    slab(k, f, s - doorW / 2 - .1, s + doorW / 2 + .1, 0, .06, FLOOR, FLOOR + doorH, black);
    glass.doors.push([...xyz(f, s, .1, FLOOR + doorH / 2), doorW, doorH, faceDir(f)]);
    if (mid) slab(k, f, s - doorW / 2 - .4, s + doorW / 2 + .4, 0, .5, FLOOR + doorH + .4, FLOOR + doorH + .52, lime, { finish: STONE });
  }
  for (const s of [cx - 7.7 + 0, cx, cx + 7.7]) if (mid) { disc(k, ...xyz(f, s, .08, FLOOR + 7.6), 1.05, faceDir(f), brickDark, { finish: SURF.BRICK }); disc(k, ...xyz(f, s, .14, FLOOR + 7.6), .72, faceDir(f), limeShade, { finish: STONE }); }
  for (const s of [cx - 3.9, cx + 3.9]) if (mid) slab(k, f, s - 1.6, s + 1.6, 0, .1, FLOOR + 5.9, FLOOR + 6.9, lime, { finish: STONE });
  // the entablature as a solid block carried on the columns, returned along the sides, with the attic and its scroll plaques over the middle
  const e0 = cx - 12.6, e1 = cx + 12.6;
  slab(k, f, e0, e1, 0, D + .6, FLOOR + 8.1, FLOOR + 9.0, lime, { finish: STONE });             // architrave
  // the ceiling of the portico: smooth cream plaster with a coffer grid of shallow ribs
  slab(k, f, e0, e1, 0, D + .55, FLOOR + 7.96, FLOOR + 8.1, '#eadfc4', { finish: STONE, bottom: true });
  if (near) { for (let s = e0 + 1.2; s < e1; s += 2.4) slab(k, f, s - .1, s + .1, 0, D + .55, FLOOR + 7.82, FLOOR + 7.96, lime, { finish: STONE, bottom: true }); for (let d = 1.4; d < D + .5; d += 1.7) slab(k, f, e0, e1, d - .1, d + .1, FLOOR + 7.82, FLOOR + 7.96, lime, { finish: STONE, bottom: true }); }
  slab(k, f, e0 - .05, e1 + .05, 0, D + .65, FLOOR + 9.0, FLOOR + 10.4, lime, { finish: STONE });              // frieze
  if (mid) cornice(k, f, e0 - .5, e1 + .5, FLOOR + 10.4, 1.15, D + .4);
  else slab(k, f, e0 - .4, e1 + .4, 0, D + 1.3, FLOOR + 10.4, FLOOR + 11.6, lime, { finish: STONE });
  slab(k, f, cx - 6.35, cx + 6.35, 0, D - .4, FLOOR + 11.6, FLOOR + 13.8, lime, { finish: STONE });             // attic block
  slab(k, f, e0 - .1, cx - 6.3, 0, D - .4, FLOOR + 11.6, FLOOR + 13.1, lime, { finish: STONE }); slab(k, f, cx + 6.3, e1 + .1, 0, D - .4, FLOOR + 11.6, FLOOR + 13.1, lime, { finish: STONE });
  if (near) for (const s of [cx - 2.7, cx + 2.7, cx - 10.5, cx + 10.5]) { slab(k, f, s - 1.0, s + 1.0, D - .5, D - .38, FLOOR + 12.0, FLOOR + 13.0, limeShade, { finish: STONE }); disc(k, ...xyz(f, s, D - .34, FLOOR + 12.5), .4, faceDir(f), lime, { finish: STONE, seg: 10 }); }
  // the columns, with the pair at each corner
  for (const s of COL) { const [x, , z] = xyz(f, s, D - .8, 0); column(k, x, z, FLOOR, FLOOR + 8.1, f); }
  // back wall pilasters either side of the deck
  for (const s of [e0 + .1, e1 - .1]) slab(k, f, s - .5, s + .5, 0, .5, 0, FLOOR + 8.1, lime, { finish: STONE });
  // the two wing ends, each a stepped brick panel with a limestone tablet, an oak door and a small arched window
  for (const [s, a, b] of [[cx - 18.8, 0, WT - .1], [cx + 18.8, W - WT + .1, W]]) {
    slab(k, f, s - 3.4, s + 3.4, 0, .1, 2.7, 11.2, brickDark, { finish: SURF.BRICK });
    slab(k, f, s - 2.7, s + 2.7, 0, .18, 3.2, 10.5, brick, { finish: SURF.BRICK });
    if (mid) tablet(k, f, s, 8.4, 2.6, 1.4);
    stringCourse(k, f, a, b, 4.15, .4, .14);
    stringCourse(k, f, a, b, 9.3, .35, .14);
  }
  // each wing end has an oak door at the portico side and a small arched window above it
  for (const s of [cx - 14.1, cx + 14.1]) {
    slab(k, f, s - 1.2, s + 1.2, 0, .18, 4.1, 4.5, lime, { finish: STONE }); glass.doors.push([...xyz(f, s, .1, 2.05), 2.0, 4.0, faceDir(f)]); slab(k, f, s - 1.15, s + 1.15, 0, .06, 0, 4.1, black);
    glass.arches.push([...xyz(f, s, .1, 8.0), 1.0, 1.9, faceDir(f)]);
    if (mid) { archBand(k, f, s, 8.45, .5, .88, 0, .22, lime, { finish: STONE }); slab(k, f, s - .88, s - .5, 0, .22, 7.1, 8.45, lime, { finish: STONE }); slab(k, f, s + .5, s + .88, 0, .22, 7.1, 8.45, lime, { finish: STONE }); slab(k, f, s - 1.1, s + 1.1, 0, .3, 6.8, 7.0, lime, { finish: STONE }); }
  }
}

// ---------- the Massachusetts Avenue front: brick arcade, limestone arch, marquee, banners ----------
function northEast(k, glass) {
  const f = NE, mid = k.lod < 2, near = k.lod === 0;
  // the walls of the wing: limestone base course, string courses at the sill, the springing and the frieze
  slab(k, f, -.15, L + .15, 0, .16, 0, 1.2, granite, { finish: SURF.GRANITE });
  slab(k, f, -.15, L + .15, 0, .22, 1.2, 1.5, '#aaa79d', { finish: SURF.GRANITE });
  if (mid) { stringCourse(k, f, 0, L, 3.35, .38, .18); stringCourse(k, f, 0, L, 7.5, .3, .14); stringCourse(k, f, 0, L, 10.7, .5, .16); }
  // the stepped corner piers
  for (const [a, b] of [[-.1, 2.6], [L - 2.6, L + .1]]) slab(k, f, a, b, 0, .12, 1.5, 11.0, brickDark, { finish: SURF.BRICK });
  cornice(k, f, -.2, L + .2, WING - 1.4, 1.2);
  // the south-east end of this side (s 0 to 13): an oak door under a limestone lintel, a big recessed panel with a tablet, a tall recess, the Symphony T shelter in front
  slab(k, f, 1.4, 3.8, 0, .14, 4.1, 4.5, lime, { finish: STONE }); slab(k, f, 1.5, 3.7, 0, .06, 1.5, 4.1, black); glass.doors.push([...xyz(f, 2.6, .1, 2.8), 2.0, 2.6, faceDir(f)]);
  slab(k, f, 4.4, 9.4, 0, .1, 2.2, 10.6, brickDark, { finish: SURF.BRICK }); if (mid) tablet(k, f, 6.9, 7.4, 2.4, 1.3); stringCourse(k, f, 4.2, 9.6, 5.4, .3, .16);
  slab(k, f, 10.4, 12.2, 0, .1, 1.6, 9.0, brickDark, { finish: SURF.BRICK });
  // the arched windows of the arcade: two bays, the grand entrance bay, then six more; the marquee runs over them
  const bays = Array.from({ length: 10 }, (_, i) => [15.2 + 4.4 * i, i === 3 ? 3.2 : 2.5]);
  for (const [s, w] of bays) {
    const grand = w > 3, y0 = grand ? 3.4 : 3.6, h = grand ? 7.3 : 6.1;
    glass.arches.push([...xyz(f, s, .1, y0 + h / 2), w - .05, h, faceDir(f)]);
    const r = w / 2, yc = y0 + h - r, ring = grand ? .75 : .42, dep = grand ? .34 : .22, fin = grand ? STONE : SURF.BRICK, col = grand ? lime : brickDark;
    archBand(k, f, s, yc, r, r + ring, 0, dep, col, { finish: fin, seg: mid ? 14 : 6 });
    slab(k, f, s - r - ring, s - r, 0, dep, y0 - .1, yc, col, { finish: fin });
    slab(k, f, s + r, s + r + ring, 0, dep, y0 - .1, yc, col, { finish: fin });
    slab(k, f, s - r - .7, s + r + .7, 0, .26, y0 - .26, y0 - .02, lime, { finish: STONE });
    if (near && !grand) slab(k, f, s - 1.2, s + 1.2, 0, .1, y0 - 1.9, y0 - .5, brickDark, { finish: SURF.BRICK });
    if (grand && mid) { slab(k, f, s - .5, s + .5, 0, .6, yc + r + .72, yc + r + 1.7, lime, { finish: STONE }); disc(k, ...xyz(f, s, .66, yc + r + 1.25), .35, faceDir(f), limeShade, { finish: STONE, seg: 8 }); }
  }
  // brick between the bays carries the little lobby windows and the lit oak doors under the marquee
  for (const s of [17.4, 26.2, 35.0, 43.8, 52.6]) glass.squares.push([...xyz(f, s, .08, 2.55), .8, 1.3, faceDir(f)]);
  for (const s of [21.6, 30.4, 39.2, 48.0]) { glass.doors.push([...xyz(f, s, .1, 1.5 + 1.55), 2.0, 3.1, faceDir(f)]); slab(k, f, s - 1.15, s + 1.15, 0, .06, 1.5, 4.6, black); slab(k, f, s - 1.2, s + 1.2, 0, .14, 4.6, 4.9, lime, { finish: STONE }); }
  if (mid) for (const [s] of bays) slab(k, f, s + 2.2 - .55, s + 2.2 + .55, 0, .14, 7.2, 7.7, lime, { finish: STONE });
  // past the marquee: a pair of narrow windows and the corner pier
  for (const d of [-.6, .6]) glass.squares.push([...xyz(f, 59.4 + d, .08, 6.2), .6, 1.7, faceDir(f)]);
  for (const d of [-.6, .6]) slab(k, f, 59.4 + d - .45, 59.4 + d + .45, 0, .12, 5.2, 5.38, lime, { finish: STONE });
  // the marquee: a flat black canopy hung from the wall on chains, its fascia hung with warm bulbs
  const m0 = 13.0, m1 = 57.0, D = 2.6, my = 4.3;
  slab(k, f, m0, m1, 0, D, my - .25, my - .13, '#2b2d30', { metal: true, bottom: true });                 // soffit
  slab(k, f, m0, m1, 0, D, my + .08, my + .16, '#aeb6b6', { metal: true });                                  // a thin light metal top
  slab(k, f, m0 - .04, m1 + .04, D - .1, D + .08, my - .42, my + .3, black, { metal: true });                // fascia
  for (const s of [m0, m1]) slab(k, f, s - .05, s + .05, 0, D, my - .25, my + .16, '#2b2d30', { metal: true });
  face(k, f, (m0 + m1) / 2, my - .02, D + .12, 13.0, .46, (c, w, h) => { c.fillStyle = '#17181a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f1dcae'; c.font = `bold ${h * .62}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SYMPHONY HALL', w / 2, h * .52); }, { px: 512, glow: .5 });
  glass.lit.push(k.extras[k.extras.length - 1]);
  if (mid) { const bulbs = []; bulbLine(bulbs, f, [m0 + .3, D + .12, my - .38], [m1 - .3, D + .12, my - .38], k.lod ? .9 : .5, ['#ffe2a2', '#ffd27a']); k.bulbs(bulbs, .075, 2.2); }
  if (near) for (let s = m0 + 2; s < m1; s += 4.2) { const a = xyz(f, s, .05, 8.4), b = xyz(f, s, D - .15, my + .25); beam(k, a, b, .06, '#2c2d2f', { metal: true }); }
  // banners on bracket arms, two cloths in the Orchestra's blues for each pier
  const bColours = [['#14264b', '#2f6fb5'], ['#2f8fd0', '#e8f2fb']];
  if (k.lod < 2) for (let i = 0, s = 17.4; s < 57; s += 4.4, i++) {
    const [c0, c1] = bColours[i % 2];
    const draw = (c, w, h) => { c.fillStyle = c0; c.fillRect(0, 0, w, h); c.fillStyle = c1; c.beginPath(); c.moveTo(0, h * .8); c.lineTo(w, h * .72); c.lineTo(w, h); c.lineTo(0, h); c.fill(); c.fillStyle = '#f3f7fb'; c.save(); c.translate(w * .55, h * .06); c.rotate(PI / 2); c.font = `bold ${w * .26}px Georgia, serif`; c.textBaseline = 'middle'; c.fillText('Boston Symphony Orchestra', 0, 0); c.restore(); c.beginPath(); c.arc(w * .5, h * .88, w * .17, 0, 7); c.fillStyle = '#e8eef7'; c.fill(); };
    for (const dir of [1, -1]) { const [x, y, z] = xyz(f, s, 1.15 + dir * .03, 8.2); k.sign(x, y, z, 1.15, 4.7, [f.u[0] * dir, f.u[1] * dir], draw, { px: 128, glow: .08 }); }
    slab(k, f, s - .03, s + .03, 0, 1.25, 10.75, 10.82, black, { metal: true });
    if (near) slab(k, f, s - .03, s + .03, 1.15, 1.3, 5.0, 10.82, black, { metal: true });
  }
  // the red BSO sign on its lattice, standing on the wing roof at the north-west end; it reads from the north-west, and from behind the letters run backwards
  { const [x, y, z] = xyz(f, 59.5, -2.0, WING + 2.6);
    const draw = back => (c, w, h) => { c.clearRect(0, 0, w, h); if (back) { c.translate(w, 0); c.scale(-1, 1); } c.fillStyle = '#c9262d'; c.font = `bold ${h * .95}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BSO', w / 2, h * .54); };
    if (k.lod < 2) { k.sign(x, y, z, 5.6, 2.4, f.u, draw(false), { px: 256, glow: .3 }); k.sign(x, y, z, 5.6, 2.4, [-f.u[0], -f.u[1]], draw(true), { px: 256, glow: .3 });
      if (near) for (const o of [-1.8, 1.8]) beam(k, xyz(f, 59.5 + o * 0, -2.0 + o, WING), xyz(f, 59.5, -2.0 + o, WING + 1.6), .12, '#55585b', { metal: true }); } }
}

// ---------- the north-west end: the stage wall ----------
function northWest(k, glass) {
  const f = NW, mid = k.lod < 2;
  slab(k, f, -.15, W + .15, 0, .16, 0, 1.2, granite, { finish: SURF.GRANITE });
  slab(k, f, -.15, W + .15, 0, .22, 1.2, 1.5, '#aaa79d', { finish: SURF.GRANITE });
  cornice(k, f, -.2, W + .2, WING - 1.4, 1.2);
  if (mid) { stringCourse(k, f, 0, W, 4.2, .35, .14); stringCourse(k, f, 0, W, 10.7, .5, .16); }
  for (const s of [W * .17, W * .5, W * .83]) { blindArch(k, f, s, 1.6, 4.6, 8.4); disc(k, ...xyz(f, s, .1, 7.3), .8, faceDir(f), limeShade, { finish: STONE }); }
  for (const [a, b] of [[-.1, 2.2], [W - 2.2, W + .1]]) slab(k, f, a, b, 0, .12, 1.5, 11.0, brickDark, { finish: SURF.BRICK });
  // the auditorium end above the wings: a row of slot windows under the pediment, limestone bands and two plaques
  const o = 11.0, p = 33.0;
  if (mid) { stringCourse(k, CNW, 0, CL, 15.1, .5, .14); stringCourse(k, CNW, 0, CL, 22.4, .4, .14); }
  const s9 = i => (CL - 17.6) / 2 + i * 2.2;
  for (let i = 0; i < 9; i++) glass.squares.push([...xyz(CNW, s9(i), .08, 19.6), .85, .85, faceDir(CNW)]);
  for (let i = 0; i < 9; i++) slab(k, CNW, s9(i) - .6, s9(i) + .6, 0, .12, 19.1, 19.2, lime, { finish: STONE });
  for (const s of [1.2, CL - 1.2]) if (mid) tablet(k, CNW, s, 17.2, .8, 1.6, limeShade);
  void o; void p;
}

// ---------- the south-west side: plain brick, the way a back wall is built ----------
function southWest(k, glass) {
  const f = SW, mid = k.lod < 2;
  slab(k, f, -.15, L + .15, 0, .16, 0, 1.2, granite, { finish: SURF.GRANITE });
  cornice(k, f, -.2, L + .2, WING - 1.4, 1.2);
  if (mid) { stringCourse(k, f, 0, L, 3.9, .3, .14); stringCourse(k, f, 0, L, 7.5, .3, .14); stringCourse(k, f, 0, L, 10.7, .45, .14); }
  for (let s = 3.6; s < L - 2; s += 4.6) { glass.squares.push([...xyz(f, s, .08, 5.5), 1.0, 1.7, faceDir(f)]); slab(k, f, s - .75, s + .75, 0, .12, 4.5, 4.7, lime, { finish: STONE }); slab(k, f, s - .62, s - .5, 0, .08, 4.5, 6.4, lime, { finish: STONE }); slab(k, f, s + .5, s + .62, 0, .08, 4.5, 6.4, lime, { finish: STONE }); }
}

// ---------- the clerestory of the auditorium: round-headed windows between roundels, under a brick corbel course ----------
function clerestory(k, f, glass, flip) {
  const mid = k.lod < 2, SM = 5.75, S0 = 14.3;
  for (let i = 0; i < 7; i++) {
    const s = flip ? L - (S0 + i * SM) : S0 + i * SM, w = 2.5, y0 = 16.8, h = 4.6, r = w / 2, yc = y0 + h - r;
    glass.arches.push([...xyz(f, s, .09, y0 + h / 2), w - .05, h, faceDir(f)]);
    archBand(k, f, s, yc, r, r + .4, 0, .2, brickDark, { finish: SURF.BRICK, seg: mid ? 12 : 5 });
    slab(k, f, s - r - .4, s - r, 0, .2, y0, yc, brickDark, { finish: SURF.BRICK }); slab(k, f, s + r, s + r + .4, 0, .2, y0, yc, brickDark, { finish: SURF.BRICK });
    slab(k, f, s - r - .7, s + r + .7, 0, .22, y0 - .26, y0 - .02, lime, { finish: STONE });
    if (mid && i < 6) { const m = flip ? s - SM / 2 : s + SM / 2; disc(k, ...xyz(f, m, .1, 19.7), .85, faceDir(f), brickDark, { finish: SURF.BRICK, seg: 14 }); disc(k, ...xyz(f, m, .16, 19.7), .55, faceDir(f), limeShade, { finish: STONE, seg: 10 }); }
  }
  if (mid) stringCourse(k, f, 0, L, 14.6, .4, .16);
  if (flip) {       // the great half-round window high in the south-west wall at the Huntington Avenue end, with a roundel to its left (2018 photograph from the south-west)
    const s = L - 4.6, r = 2.1;
    slab(k, f, s - r - .3, s + r + .3, 0, .12, 16.8, 19.3, brickDark, { finish: SURF.BRICK });
    glass.arches.push([...xyz(f, s, .22, 16.8 + r / 2 + .1), r * 2, r + .1, faceDir(f)]);
    if (mid) { archBand(k, f, s, 16.8, r, r + .45, 0, .3, lime, { finish: STONE, seg: 16 }); slab(k, f, s - r - .45, s + r + .45, 0, .3, 16.55, 16.8, lime, { finish: STONE }); disc(k, ...xyz(f, s - 5.6, .14, 18.6), .8, faceDir(f), brickDark, { finish: SURF.BRICK, seg: 12 }); disc(k, ...xyz(f, s - 5.6, .2, 18.6), .5, faceDir(f), limeShade, { finish: STONE, seg: 10 }); }
  }
  slab(k, f, -.4, L + .4, 0, .45, EAVE - .35, EAVE + .05, lime, { finish: STONE });
}

// ---------- Huntington Avenue: the green iron balustrade on granite piers above the Symphony T trench ----------
function balustrade(k) {
  const f = SE, D = 11.2, a = 0, b = W, mid = k.lod < 2;
  slab(k, f, a, b, D - .2, D + .25, 0, .45, '#9b9a92', { finish: SURF.GRANITE });                     // the granite kerb of the cutting
  slab(k, f, a, b, D - .05, D + .05, 1.0, 1.12, iron, { metal: true }); slab(k, f, a, b, D - .05, D + .05, .5, .62, iron, { metal: true });
  if (k.lod < 2) { const A = f.at(a, D), B = f.at(b, D); k.fins(A, B, .6, 1.02, { every: k.lod ? 1.3 : .17, w: .035, out: .03, colour: iron, metal: true, ends: false }); }
  for (const s of [0, W / 2 + 3.9 - 20.8, W / 2 + 3.9 - 10.4, W / 2 + 3.9, W / 2 + 3.9 + 10.4, W]) {
    const [x, z] = f.at(s, D);
    k.box(x, z, .85, .85, 0, 1.75, '#aaa89f', { rot: f.rot, finish: SURF.GRANITE });
    if (mid) { k.box(x, z, 1.05, 1.05, 1.75, 1.95, '#b6b4ab', { rot: f.rot, finish: SURF.GRANITE }); k.box(x, z, .6, .6, 1.95, 2.1, '#aaa89f', { rot: f.rot, finish: SURF.GRANITE }); }
  }
}

// ---------- the Symphony T head house: a black-framed glass shelter by the Mass Ave wall ----------
function headHouse(k) {
  if (k.lod > 1) return;
  const f = NE, s0 = 14.4, s1 = 17.4, d0 = 1.6, d1 = 5.6, y1 = 2.7, ridge = 3.5, black2 = '#26292c';
  for (const s of [s0, s1]) for (const d of [d0, d1]) { const [x, z] = f.at(s, d); k.box(x, z, .1, .1, 0, y1, black2, { rot: f.rot, metal: true }); }
  const m = (s0 + s1) / 2;
  const P = (s, d, y) => xyz(f, s, d, y);
  // two glass roof slopes along the length, dark glass, and a ridge beam
  k.poly([P(s0, d0, y1), P(s1, d0, y1), P(s1, (d0 + d1) / 2, ridge), P(s0, (d0 + d1) / 2, ridge)], '#33434d', 0, [-f.n[0] * -.3, 1, -f.n[1] * -.3], true);
  k.poly([P(s0, (d0 + d1) / 2, ridge), P(s1, (d0 + d1) / 2, ridge), P(s1, d1, y1), P(s0, d1, y1)], '#33434d', 0, [f.n[0] * .3, 1, f.n[1] * .3], true);
  for (const s of [s0, s1]) k.poly([P(s, d0, y1), P(s, d1, y1), P(s, (d0 + d1) / 2, ridge)], '#33434d', 0, [f.u[0] * (s === s1 ? 1 : -1), 0, f.u[1] * (s === s1 ? 1 : -1)], true);
  slab(k, f, s0 - .05, s1 + .05, d0 - .05, d1 + .05, y1 - .08, y1 + .02, black2, { metal: true });
  face(k, f, m, 2.25, d1 + .08, 2.4, .5, (c, w, h) => { c.fillStyle = '#1d6b45'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f4ee'; c.font = `bold ${h * .6}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SYMPHONY', w / 2, h * .54); }, { px: 128, glow: .12 });
}

// The far version: a handful of solids with the pediment, the portico and the green roof, well under the 800-triangle budget.
function far(k) {
  k.prism(RING, 0, WING, BRICK, lime);
  k.prism([at(0, WT), at(0, W - WT), at(L, W - WT), at(L, WT)], WING, EAVE, BRICK, false);
  k.pitched([at(0, WT), at(0, W - WT), at(L, W - WT), at(L, WT)], EAVE, RIDGE, copper, { hip: 0, finish: SURF.PAINT, gable: brick, gableFinish: SURF.BRICK, eaves: 0 });
  const f = SE, cx = W / 2;
  slab(k, f, cx - 13.2, cx + 13.2, 0, 8.1, 0, 1.5, '#bdb9ae', { finish: SURF.GRANITE });
  slab(k, f, cx - 12.6, cx + 12.6, 0, 5.8, 9.6, 12.9, lime, { finish: STONE });
  for (const o of [-11.35, -5.9, -2.05, 2.05, 5.9, 11.35]) { const [x, , z] = xyz(f, cx + o, 4.4, 0); k.cyl(x, z, .62, .52, 1.5, 9.6, lime, { seg: 6, finish: STONE }); }
  slab(k, f, cx - 6.35, cx + 6.35, 0, 4.8, 12.9, 15.3, lime, { finish: STONE });
}

export const symphonyHall = {
  name: 'Symphony Hall', home: 'backbay', wide: true, ghost: true, clear: true, height: APEX, outline: [RING, PORT], error: [.2, 1, 3.5],
  build(k) {
    if (k.lod > 1) return far(k);
    const glass = { arches: [], squares: [], doors: [], lit: [] }, mid = k.lod < 2, near = k.lod === 0;
    const quad = (x0, x1, y0, y1) => [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
    // ---- the wings: brick walls to the cornice, a flat roof with a parapet
    k.prism(RING, 0, WING, BRICK, false);
    k.roof(RING, WING, { floor: '#74726f', wall: lime, height: .9, thick: .4, finish: STONE });
    // ---- the auditorium block above them, then its copper roof
    const centre = [at(0, WT), at(0, W - WT), at(L, W - WT), at(L, WT)];
    k.prism(centre, WING, EAVE, BRICK, false);
    k.pitched(centre, EAVE, RIDGE, copper, { hip: 0, finish: SURF.PAINT, gable: brick, gableFinish: SURF.BRICK, eaves: 0 });
    // ---- the four street fronts
    southEast(k, glass); northEast(k, glass); northWest(k, glass); southWest(k, glass); balustrade(k); headHouse(k);
    clerestory(k, CNE, glass, false); clerestory(k, CSW, glass, true);
    // ---- pediments: stone raking cornice, brick tympanum with the roundel, the chimney block at the apex
    const apex = (s0, t) => at(s0, t);
    for (const [s0, c, e] of [[L, CSE, 1], [0, CNW, -1]]) {
      const a = [...at(s0 + e * .3, WT - .7), 0], b = [...at(s0 + e * .3, W / 2), 0], d = [...at(s0 + e * .3, W - WT + .7), 0];
      for (const [p, q] of [[a, b], [d, b]]) { const P = [p[0], EAVE - .1, p[1]], Q = [q[0], RIDGE + .1, q[1]]; beam(k, P, Q, .8, lime, { finish: STONE }); if (mid) beam(k, [P[0], P[1] + .5, P[2]], [Q[0], Q[1] + .5, Q[2]], .55, limeShade, { finish: STONE }); }
      slab(k, c, -.7, CL + .7, 0, .8, EAVE - .4, EAVE + .15, lime, { finish: STONE, bottom: true });
      if (k.lod < 1) for (let i = 0, n = Math.round(CL / .5); i < n; i++) slab(k, c, (i + .5) * CL / n - .14, (i + .5) * CL / n + .14, 0, .34, EAVE - .85, EAVE - .4, i % 2 ? brickDark : brick, { finish: SURF.BRICK });
      // the roundel
      const ry = EAVE + 1.9, [rx, , rz] = xyz(c, CL / 2, .0, 0);
      const out = c === CSE ? 1 : 1;
      disc(k, rx + c.n[0] * .12, ry, rz + c.n[1] * .12, 1.75, c.n, lime, { finish: STONE, seg: 24 });
      disc(k, rx + c.n[0] * .2, ry, rz + c.n[1] * .2, 1.25, c.n, '#6d6f6c', { finish: STONE, seg: 20 });
      void out;
    }
    // chimney blocks on the ridge
    for (const s of [.9, L - .9]) { const [x, z] = at(s, W / 2); k.box(x, z, 2.2, 1.7, RIDGE - .6, APEX + .2, lime, { rot: TH, finish: STONE }); }
    // limestone pier caps stand on the four corners of the auditorium block at the eaves
    for (const s of [.85, L - .85]) for (const t of [WT + .85, W - WT - .85]) { const [x, z] = at(s, t); k.box(x, z, 1.7, 1.7, EAVE - .1, EAVE + 1.3, lime, { rot: TH, finish: STONE }); k.box(x, z, 1.3, 1.3, EAVE + 1.3, EAVE + 1.6, limeShade, { rot: TH, finish: STONE }); }
    // ---- the front panel and the plaques on the south-east central wall
    if (mid) { slab(k, CSE, CL / 2 - 8.4, CL / 2 + 8.4, 0, .22, 18.8, 21.2, lime, { finish: STONE }); slab(k, CSE, CL / 2 - 8.7, CL / 2 + 8.7, 0, .1, 18.5, 21.5, limeShade, { finish: STONE }); stringCourse(k, CSE, 0, CL, 17.2, .45, .16); stringCourse(k, CSE, 0, CL, 22.4, .3, .16); for (const s of [CL / 2 - 10.1, CL / 2 + 10.1]) tablet(k, CSE, s, 19.2, .9, 1.5, limeShade); }
    // ---- glass, doors and little windows, one draw call per kind
    const byAspect = new Map();
    for (const a of glass.arches) { const q = Math.round(a[4] / a[3] * 5) / 5; if (!byAspect.has(q)) byAspect.set(q, []); byAspect.get(q).push(a); }
    for (const [q, list] of byAspect) glassSet(k, 'arch' + q, archPaint, glassDay.slice(), list, q);
    glassSet(k, 'square', squarePaint, glassDay.slice(), glass.squares, 1.6);
    glassSet(k, 'door', doorPaint, [.05, .9], glass.doors, 1.9);
    for (const m of glass.lit) if (m?.material) { const g = m.material.userData.glow = [.1, 1.4]; lights.add(m.material); if (tod.cur) m.material.emissiveIntensity = g[0] + (g[1] - g[0]) * tod.cur.night; }
    void quad; void apex; void near; void circle; void rect; void tidy; void arc; void PROFILE;
  },
};

export const symphony = [symphonyHall];

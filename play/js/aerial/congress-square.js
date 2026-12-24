import { SURF, tidy, inset, beam, inside, arch } from './kit.js';
import { Glasshouse, Sheet, lamplit, rgb } from './glasshouse.js';

// Congress Square, 40 Water Street (Arrowstreet, 2017-2019): a folded glass box of office floors set on top of the pale granite bank
// buildings of 1904 and 1906 at the north point of Post Office Square. The box comes to a sharp prow 24 ft out over the corner of Water
// and Congress Streets, folds inward half way along both streets, and rests on a recessed glass storey under a faceted timber-coloured soffit.
// Sources: the architects' published photographs (looked at only, not kept); the 2025 MassGIS overhead photo for the folded outline, the
// lower west volume, the mechanical yard and the roof terrace; OpenStreetMap footprint 976 and its parts (41.4 m stone, 64.8 m glass).
// Heights were checked on three photographs against the stone cornice: the prow stands at 1.55 times the cornice height, 64 m.
const STONE = [[-30.6, 197.4], [-32.5, 235.3], [-30.6, 238.8], [-16.6, 238.6], [-16.4, 231.8], [9.6, 231.7], [9.8, 238.1], [23.4, 237.8], [26.5, 234.7], [20.4, 210.4], [15.2, 191.5], [-13.6, 192.4], [-13.6, 197.8]];
const OUTLINE = [[20.4, 210.4], [15.2, 191.5], [-13.6, 192.4], [-13.6, 197.8], [-30.6, 197.4], [-32.5, 235.3], [-30.6, 238.8], [23.4, 237.8], [26.5, 234.7]];
const PORCH = [[-16.6, 238.6], [9.8, 238.1], [9.6, 231.7], [-16.4, 231.8]];          // the low middle of the Water Street front
const TOP = 41.4, GLASS = 64.8, LEDGE = 20.2;

// The folded box: [x, z, underside]. Prow, Congress Street fold, Congress end, round the back, Water Street fold.
const PROW = [26.2, 235.6, 47.4], CFOLD = [15.3, 212, 43.9], CEND = [16.9, 193.6, 42.9], WFOLD = [-17.2, 231.2, 44.2];
const BOX = [PROW, CFOLD, CEND, [-4, 194.2, 42.6], [-4, 197, 42.6], [-17, 197, 42.6], WFOLD];
// The recessed storey behind the soffit, corner for corner with BOX.
const BAND = [[17.5, 229.6, 44.9], [11, 212, 43.6], [12, 197, 42.7], [-4, 197, 42.6], [-4, 198, 42.6], [-16, 198, 42.6], [-16, 227.6, 43.9]];
const WEST = [[-17, 219.5, 42.6], [-30.4, 219.5, 42.6], [-30.4, 236.9, 42.8], WFOLD];  // the lower glass volume on the Devonshire side
const FLOORS = [46.4, 50.1, 53.8, 57.5, 61.2], WTOP = 57.5;

const granite = '#d0cabd', graniteDk = '#b9b2a4', copper = '#74a893', frame = '#39424a', slab = '#59636a';
const sash = { wall: granite, finish: SURF.LIMESTONE, glass: '#2a3640', refl: .42, bay: 3.25, floor: 3.6, win: [.52, .64], recess: .42, bars: [1, 1] };
const tall = { wall: granite, finish: SURF.LIMESTONE, glass: '#2b2a26', refl: .3, bay: 3.25, floor: 8.4, win: [.56, .74], recess: .6, bars: [1, 2] };
const rear = { wall: '#b9a58c', finish: SURF.BRICK, glass: '#2a323a', refl: .3, bay: 3.6, floor: 3.6, win: [.4, .5], recess: .2, bars: [0, 1] };

// Planks of the soffit, painted once.
let planks = null;
function timber(T) {
  if (!planks) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d'); g.fillStyle = '#b9783a'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 32; i++) { const v = (i * 37 % 17) / 17; g.fillStyle = `rgba(${v > .5 ? '255,205,130' : '92,48,16'},${.1 + .2 * Math.abs(v - .5)})`; g.fillRect(0, i * 8, 256, 7); g.fillStyle = 'rgba(60,30,10,.5)'; g.fillRect(0, i * 8 + 7, 256, 1); }
    planks = new T.CanvasTexture(c); planks.colorSpace = T.SRGBColorSpace; planks.wrapS = planks.wrapT = T.RepeatWrapping; planks.anisotropy = 8;
  }
  return lamplit(T, 'congress-soffit', { color: '#ffffff', emissive: '#ffb866', map: planks, d: .12, n: 1.15 });
}
const out = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };

// One folded face of the box, a to b left to right seen from outside, with a sloping underside: glass, dark slab edges, mullions.
function skin(k, G, a, b, top, every) {
  const n = out(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), low = t => a[2] + (b[2] - a[2]) * t;
  const P = (t, y, d = 0) => [a[0] + (b[0] - a[0]) * t + n[0] * d, y, a[1] + (b[1] - a[1]) * t + n[1] * d], N = [n[0], 0, n[1]];
  G.pane([P(0, a[2]), P(1, b[2]), P(1, top), P(0, top)], 'silver');
  for (const y of FLOORS) if (y < top) {                              // spandrels, cut where the underside rises past them
    const at = (h) => { const s = b[2] - a[2]; return Math.abs(s) < .01 ? null : (h - a[2]) / s; };
    let t0 = 0, t1 = 1; const c = at(y - .2);
    if (low(0) > y - .2 && low(1) > y - .2) continue;
    if (low(0) > y - .2) t0 = c; else if (low(1) > y - .2) t1 = c;
    k.poly([P(t0, y - .2, .03), P(t1, y - .2, .03), P(t1, y + .12, .03), P(t0, y + .12, .03)], slab, 0, N, true);
  }
  const m = Math.max(1, Math.round(L / every)), w = .024;
  for (let i = 0; i <= m; i++) {
    const t = i / m, d = w / L, y0 = low(t);
    k.poly([P(t - d, y0, .12), P(t + d, y0, .12), P(t + d, top, .12), P(t - d, top, .12)], frame, 0, N, true);
    if (!k.lod) for (const s of [-1, 1]) k.poly([P(t + s * d, y0, 0), P(t + s * d, y0, .12), P(t + s * d, top, .12), P(t + s * d, top, 0)], frame, 0, [(b[0] - a[0]) / L * s, 0, (b[1] - a[1]) / L * s], true);
  }
  for (const [y0, y1, h] of [[a[2], b[2], .22], [top - .18, top - .18, .18]]) k.poly([P(0, y0, .13), P(1, y1, .13), P(1, y1 + h, .13), P(0, y0 + h, .13)], frame, 0, N, true);
}
// Copper cresting: a cornice with a row of upright leaves on it.
function cresting(k, line, y) {
  k.sweep(line, y, [[0, -1.5], [.2, -1.5], [.25, -1], [.75, -.7], [.8, -.35], [1.05, -.2]], granite, { closed: false, finish: SURF.LIMESTONE });
  k.sweep(line, y, [[1.05, -.2], [1.12, .15], [.95, .28], [0, .28]], copper, { closed: false, finish: SURF.COPPER });
  if (k.lod) return;
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], n = out(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.round(L / 1.1), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    for (let j = 0; j < m; j++) {
      const s = (j + .5) * L / m, h = j % 2 ? .62 : .95, P = (d, e, v) => [a[0] + u[0] * (s + d) + n[0] * e, y + .28 + v, a[1] + u[1] * (s + d) + n[1] * e];
      for (const [e, g] of [[1, 1], [.82, -1]]) k.poly([P(-.36, e, 0), P(.36, e, 0), P(.3, e, h * .6), P(0, e, h), P(-.3, e, h * .6)], copper, SURF.COPPER, [n[0] * g, 0, n[1] * g]);
    }
  }
}

export const congressSquare = [{
  name: 'Congress Square, 40 Water Street', home: 'civic', wide: true, ghost: true, height: 66.5, outline: [OUTLINE], error: [.15, .8, 3.5],
  build(k) {
    const T = k.T, near = k.lod === 0, mid = k.lod < 2, S = tidy(STONE), W = tidy(OUTLINE);
    // ----- the two granite buildings -----
    const street = (a, b) => { const n = out(a, b); return n[1] > .5 || n[0] > .5 || n[0] < -.5; };
    // ring corners run left to right seen from outside; the Congress Street wall is one wall per building (1904 south of z 210, 1906 north of it)
    S.forEach((p, i) => {
      const q = S[(i + 1) % S.length], n = out(p, q), deep = Math.abs(p[1] - 231.7) < .3 && Math.abs(q[1] - 231.7) < .3;
      if (!street(p, q)) return k.wall(p, q, 0, TOP, rear);
      if (deep) return k.wall(p, q, LEDGE, TOP, sash);
      const water = n[1] > .9 && Math.abs(q[0] - p[0]) > 8, north = n[0] > .5 && Math.max(p[1], q[1]) < 212;              // the 1906 building
      k.wall(p, q, 0, 1.1, { ...tall, blank: true, wall: graniteDk });
      k.wall(p, q, 1.1, 9.1, { ...tall, wall: north ? '#c2b8a4' : granite, ...(water ? { bay: 4.5, win: [.44, .74] } : {}) });
      k.wall(p, q, 9.1, north ? 37.2 : TOP, north ? { ...sash, wall: '#c2b8a4', bay: 2.9, win: [.56, .62] } : water ? { ...sash, bay: 4.5, win: [.4, .64] } : sash);
      if (north) {                                                         // arched windows under its cornice
        k.wall(p, q, 37.2, TOP, { ...sash, blank: true, wall: '#c2b8a4' });
        const L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.round(L / 2.9);
        if (mid) for (let j = 0; j < m; j++) { const t = (j + .5) / m; arch(k, p[0] + (q[0] - p[0]) * t + n[0] * .02, 37.25, p[1] + (q[1] - p[1]) * t + n[1] * .02, 2.15, 3.25, n, '#cfc6b4', { rim: .2, foot: .15, out: .2 }); arch(k, p[0] + (q[0] - p[0]) * t + n[0] * .04, 37.4, p[1] + (q[1] - p[1]) * t + n[1] * .04, 1.75, 2.9, n, '#34414b'); }
      }
    });
    // the low middle of the Water Street front: four giant columns in front of tall lit windows, two office storeys, a terrace on top
    const a = [-16.6, 238.6], b = [9.8, 238.1], n = out(a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (s, d) => [a[0] + (b[0] - a[0]) * s / L + n[0] * d, a[1] + (b[1] - a[1]) * s / L + n[1] * d];
    k.wall(a, b, 12.6, LEDGE, { ...sash, floor: 3.8 });
    k.wall(a, b, 10.2, 12.6, { ...sash, floor: 2.4, win: [.62, .7], bars: [1, 0] });
    k.wall(at(0, -1.6), at(L, -1.6), 0, 9.6, { ...tall, glass: '#5b4526', win: [.7, .86], floor: 9.6, bay: 3.8 });
    k.wall(a, b, 9.6, 10.2, { ...sash, blank: true });
    if (mid) {
      k.poly([[...at(0, 0)], [...at(L, 0)], [...at(L, -1.6)], [...at(0, -1.6)]].map(p => [p[0], 9.6, p[1]]), graniteDk, 0, [0, -1, 0]);
      for (const s of [0, 1, 2, 3, 4, 5]) { const [x, z] = at(3.3 + s * (L - 6.6) / 5, -.75); k.cyl(x, z, .62, .54, .8, 9, granite, { seg: 16, finish: SURF.LIMESTONE }); if (near) { k.box(x, z, 1.5, 1.5, 0, .8, graniteDk); k.box(x, z, 1.45, 1.45, 9, 9.6, granite); } }
      for (const s of [.6, L - .6]) k.box(...at(s, -.8), 1.2, 1.6, 0, 9.6, granite, { finish: SURF.LIMESTONE });
    }
    k.roof(tidy(PORCH), LEDGE, { floor: '#8f8c84', wall: granite, height: 1, thick: .4, finish: SURF.LIMESTONE });
    k.cap(S, TOP, '#908d86');
    if (mid) {
      const bands = [[STONE[0], STONE[1], STONE[2], STONE[3]].reverse(), [STONE[9], STONE[8], STONE[7], STONE[6]].reverse(), [STONE[10], STONE[9]].reverse(), [a, b]];
      for (const y of [9.1, 34.2]) bands.forEach((l, i) => { if (i < 3 || y < 10) k.sweep(l, y, [[0, -.35], [.22, -.3], [.34, .1], [0, .22]], granite, { closed: false, finish: SURF.LIMESTONE }); });
      cresting(k, bands[0], TOP); cresting(k, bands[1], TOP);
      cresting(k, [STONE[4], STONE[5]], TOP); k.sweep([a, b], LEDGE, [[0, -1.2], [.2, -1.1], [.3, -.5], [.8, -.2], [.8, .2], [0, .3]], granite, { closed: false, finish: SURF.LIMESTONE });
      k.sweep(bands[2], TOP, [[0, -1.1], [.3, -1], [.5, -.5], [1, -.2], [1, .3], [0, .4]], '#c2b8a4', { closed: false, finish: SURF.LIMESTONE });
    }
    // ----- the glass box -----
    const flat = r => tidy(r.map(p => [p[0], p[1]]));
    if (!mid) {
      const far = { wall: '#5f6b74', glass: '#7d98ad', refl: .8, bay: 3, floor: 3.7, win: [.94, .78], recess: .05, bars: [0, 0], metal: 1 };
      k.prism(flat(BOX), 44, GLASS, far, '#b9b7b0'); k.prism(flat(WEST), 42.6, WTOP, far, '#b9b7b0'); k.prism(flat(BAND), TOP, 44, far, false);
      return;
    }
    const G = new Glasshouse(k), every = k.mobile || k.lod ? 3 : 1.5, warm = rgb(T, '#d9c7a2'), dark = rgb(T, '#4a4540'), core = rgb(T, '#b3a88f');
    const face = (a, b, top) => { const r = out(a, b), m = [(a[0] + b[0]) / 2 + r[0], (a[1] + b[1]) / 2 + r[1]]; return inside(m, BOX) || inside(m, WEST) ? skin(k, G, b, a, top, every) : skin(k, G, a, b, top, every); };
    BOX.forEach((p, i) => { const q = BOX[(i + 1) % BOX.length]; if (i < 4 || i === 6) face(p, q, GLASS); else if (i === 4) face(p, q, GLASS); });
    skinWest(BOX[5], BOX[6]);                                              // the wall above the mechanical yard and the lower volume
    function skinWest(p, q) { face([p[0], p[1], 42.6], [q[0], q[1] - 11.7, 42.6], GLASS); face([q[0], q[1] - 11.7, WTOP], [q[0], q[1], WTOP], GLASS); }
    face(WEST[0], WEST[1], WTOP); face(WEST[1], WEST[2], WTOP); face(WEST[2], WEST[3], WTOP);
    // recessed storey on the old roof, and the folded soffit from its head out to the underside of the box
    const soffit = new Sheet();
    BAND.forEach((p, i) => {
      const j = (i + 1) % BAND.length, q = BAND[j], A = BOX[i], B = BOX[j], P3 = v => [v[0], v[2], v[1]];
      G.pane([[p[0], TOP, p[1]], [q[0], TOP, q[1]], P3(q), P3(p)], 'clear');
      for (let s = 0, m = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3)); s < m && near; s++) { const t = s / m; k.box(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, .12, .12, TOP, p[2] + (q[2] - p[2]) * t, frame, { metal: true }); }
      const w = [P3(p), P3(q), P3(B), P3(A)], uv = v => [(v[0] + v[2]) / 9, (v[0] - v[2]) / 6];
      soffit.poly([w[0], w[1], w[2]], undefined, undefined, [w[0], w[1], w[2]].map(uv)); soffit.poly([w[0], w[2], w[3]], undefined, undefined, [w[0], w[2], w[3]].map(uv));
    });
    { const w = [WEST[0], WEST[1], WEST[2], WEST[3]].map(p => [p[0], Math.min(p[2], 43.2), p[1]]); soffit.poly(w, undefined, undefined, w.map(v => [v[0] / 9, v[2] / 6])); }
    k.extras.push(soffit.mesh(T, timber(T), { shadow: true }));
    // floors, ceilings and the core: what shows through the glass
    const inner = flat(inset(flat(BOX), .25)), wIn = flat(inset(flat(WEST), .25));
    const cut = (A, B, y) => { const t = (A[2] - y) / (A[2] - B[2]); return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; };
    const lowest = flat(inset(flat([cut(PROW, CFOLD, 45.5), ...BOX.slice(1), cut(PROW, WFOLD, 45.5)]), .25));   // this floor stops where the underside climbs past it
    FLOORS.slice(0, 4).forEach((y, i) => k.cap(i ? inner : lowest, y, '#8d8a84'));
    FLOORS.forEach((y, i) => ceiling(i ? inner : lowest, y - .5));
    for (const y of FLOORS.slice(0, 4)) if (y <= WTOP) ceiling(wIn, y - .5);
    function ceiling(ring, y) {
      const tri = T.ShapeUtils.triangulateShape(ring.map(p => new T.Vector2(...p)), []);
      for (const t of tri) G.room(t.map(i => [ring[i][0], y, ring[i][1]]), dark);
      if (k.mobile || k.lod) { for (const t of tri) G.room(t.map(i => [ring[i][0], y - .02, ring[i][1]]), warm.map(v => v * .4)); return; }
      const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z1 = Math.max(...zs), keep = inset(ring, .8);   // rows of strip lights
      for (let z = Math.min(...zs) + 1.4; z < z1; z += 3) for (let x = x0 + 1; x < x1; x += 2.6) if (inside([x, z], keep) && inside([x + 1.4, z], keep)) G.room([[x, y - .03, z], [x + 1.4, y - .03, z], [x + 1.4, y - .03, z + .16], [x, y - .03, z + .16]], [2.2, 2, 1.6]);
    }
    for (const y of [TOP, ...FLOORS.slice(0, 4)]) { const h = FLOORS.find(v => v > y + 1) - .5; G.crate(-3, 213, 17, 15, y + .02, h, core); if (near) for (const [x, z, c] of [[9, 222, '#7c8a90'], [13, 227, '#a8744a'], [-9, 225, '#8a8f86'], [3, 226, '#9a6b48'], [7, 206, '#7f8d94']]) G.crate(x, z, 4.4, 1.5, y + .02, y + 1.15, rgb(T, c)); }
    // ----- roofs: the terrace inside the glass screen, the set-back top floor, plant; the lower terrace and the cooling towers -----
    k.cap(inner, FLOORS[4], '#b8b2a6', SURF.CONCRETE);
    const PENT = tidy([[-15, 198], [11, 198], [10.4, 212], [13.4, 224.6], [-15, 223.4]]);
    PENT.forEach((p, i) => { const q = PENT[(i + 1) % PENT.length], t = out(p, q); G.pane([[p[0], 61.2, p[1]], [q[0], 61.2, q[1]], [q[0], 64.9, q[1]], [p[0], 64.9, p[1]]], 'silver'); if (near) k.fins(p, q, 61.2, 64.9, { every: 3, w: .07, out: .1, colour: frame, metal: true }); void t; });
    G.crate(-2, 211, 20, 18, 61.22, 64.7, core);
    k.cap(PENT, 64.9, '#8d8a84', 0, true);
    k.roof(PENT, 65, { floor: '#dcd9d2', wall: '#c9c8c3', height: .6, thick: .4 });
    k.box(-.5, 211, 18, 15.5, 65, 66.4, '#d3d1cb');
    if (near) { for (const [x, z] of [[-6, 204], [2, 203], [7, 208]]) k.box(x, z, 2.2, 1.6, 66.4, 67.3, '#a9abaa', { metal: true }); for (const [x, z] of [[-6, 229], [1, 229.4], [9, 230], [17, 231], [17, 222], [13.6, 214]]) k.box(x, z, 1.5, .8, 61.2, 61.8, '#f0ede6'); }
    k.cap(wIn, WTOP, '#a8a297', SURF.CONCRETE);
    if (near) { k.box(-24, 226.5, 1.6, 5.5, WTOP, WTOP + .75, '#54493f'); for (const [x, z] of [[-29, 222], [-28.6, 227], [-20, 222], [-19.5, 229], [-28, 232.4]]) k.box(x, z, 1.4, 1.4, WTOP, WTOP + .6, '#ece8e0'); }
    const YARD = tidy([[-29.6, 198.2], [-17.1, 198.2], [-17.1, 219.2], [-29.6, 219.2]]);
    k.roof(YARD, TOP, { floor: '#5c5a57', wall: '#5d666d', height: 7.2, thick: .6 });
    for (const [x, z] of [[-24.4, 201.8], [-19.8, 201.8], [-24.4, 206.2], [-19.8, 206.2]]) { k.box(x, z, 4.1, 3.6, TOP, 47, '#c8cac8'); k.cyl(x, z, 1.5, 1.6, 47, 47.7, '#70767a', { seg: 16, metal: true }); }
    k.box(-22.8, 214.8, 7.4, 6, TOP, 48, '#bfc1bf');
    // a thin steel edge down the prow, and the lip where the folds meet
    if (near) for (const p of [PROW, CFOLD, WFOLD]) beam(k, [p[0], p[2], p[1]], [p[0], GLASS, p[1]], .16, frame, { metal: true });
    G.finish(); void W;
  },
}];

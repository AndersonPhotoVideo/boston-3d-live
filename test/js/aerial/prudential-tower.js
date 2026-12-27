// The Prudential Tower (1964). Coordinates: the 'backbay' district. Built from the mapped outlines and photos taken from the Hancock
// roof, the Christian Science plaza, Huntington Avenue and the air:
//   shaft   51 x 55 m, up to the open terrace at 214 m. Floors are 4.1 m, with five dark plant storeys.
//   terrace the open deck on top of the shaft (floor 51), behind a glass screen
//   crown   floor 52, a smaller glass box between two thin lit slabs, standing on the core. PRUDENTIAL faces east and west only.
// `PRU` holds the places a walker needs to go in and up; the walking code does not use it yet.
import { inset, rect, tidy, beam } from './kit.js';
import { Glasshouse, Sheet, lamplit, rgb } from './glasshouse.js';

export const PRU_RING = [[-484.2, 192.0], [-432.9, 188.6], [-428.8, 243.4], [-479.4, 247.0]];
const SLAB = [[-479.9, 194.8], [-437.7, 191.7], [-433.7, 243.4], [-475.9, 246.5]];      // both crown slabs (mapped)
const CORE = [[-472.3, 198.5], [-444.3, 196.4], [-440.9, 239.8], [-468.9, 241.8]];      // the walls of floor 51 (mapped)
const C = [-456.3, 217.8], ROT = -.07, co = Math.cos(ROT), si = Math.sin(ROT);
// a = metres toward the east side, b = metres toward the south side, from the middle of the tower
const at = (a, b) => [C[0] + a * co - b * si, C[1] + a * si + b * co];
const A3 = (a, b, y) => { const p = at(a, b); return [p[0], y, p[1]]; };
const P3 = (p, y) => [p[0], y, p[1]];
const block = (a, b, w, d) => rect(...at(a, b), w, d, ROT);

const FLOOR = 4.1, SOFFIT = 14.3, SHAFT0 = 15.95, TOPWIN = 206.6, DECK = 214;
const SLAB1 = [218.4, 220], SLAB2 = [227, 228.6], ROOF = 228.6, MAST = 277;
const PLANT = [8, 18, 28, 37, 46];           // plant storeys, counted down from the top row of windows
const HW = 22.6, HD = 24.5, CEIL = 8;        // the lobby: half width, half depth, ceiling
const DOOR = 1.6, HEAD = 2.7, CB = 11;       // half the doorway, its height, half depth of the lift core

export const PRU = {
  door: [...at(0, -HD), ROT + Math.PI],      // middle of the open doorway in the north glass; heading of someone walking in (0 = north, clockwise)
  doorWidth: DOOR * 2, doorHeight: HEAD,
  lobby: { y: .03, ceiling: CEIL, outline: block(0, 0, HW * 2, HD * 2), core: block(0, 0, 24, CB * 2) },
  lift: at(0, -CB - 1.6),                    // standing in front of the lift doors
  deck: { y: DECK, outline: inset(PRU_RING, .9), core: CORE, arrive: at(17.5, -8) },   // the open terrace: between outline and core
  view: { y: SLAB1[1], ceiling: SLAB2[0], outline: inset(SLAB, 1.5) },                 // floor 52, behind the glass
};

const SAGE = '#87958c', DARK = '#283033', ALU = '#a3aca7', STONE = '#c9c4b7', BRONZE = '#4a4036', STEEL = '#59605f';
const GLASS = { wall: DARK, glass: '#8199a4', refl: .42, win: [.66, .97], recess: .12, bars: [1, 0] };
const FAR = { wall: '#7a8580', glass: '#748b96', refl: .45, bay: 2.08, floor: FLOOR, win: [.66, .51], recess: .12, bars: [0, 0] };
const VIEW = { wall: '#565e60', glass: '#5d757f', refl: .42, bay: 1.9, floor: 3.5, win: [.9, .93], recess: .12, bars: [0, 0] };
const LOW = { wall: '#6f716e', glass: '#4b5c65', refl: .35, bay: 3.6, floor: 7.2, win: [.94, .95], recess: .15, bars: [1, 1] };

const edges = ring => { const r = tidy(ring); return r.map((p, i) => { const q = r[(i + 1) % r.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; return { p, q, L, u, n: [-u[1], u[0]], i }; }); };
const round = (k, ring, y0, y1, spec) => { for (const e of edges(ring)) k.wall(e.p, e.q, y0, y1, spec, 0, e.i + 1); };
function annulus(k, outer, inner, y, colour, up = 1) {
  const o = tidy(outer), i = tidy(inner);
  o.forEach((p, a) => { const b = (a + 1) % o.length; k.poly([P3(p, y), P3(o[b], y), P3(i[b], y), P3(i[a], y)], colour, 0, [0, up, 0]); });
}
// A shelf round a ring: front and top, plus the underside when seen from below.
function shelf(k, ring, y, h, out, colour) {
  const o = inset(ring, -out);
  for (const e of edges(o)) k.poly([P3(e.p, y), P3(e.q, y), P3(e.q, y + h), P3(e.p, y + h)], colour, 0, [e.n[0], 0, e.n[1]]);
  annulus(k, o, ring, y + h, colour);
}

// ---------- the shaft ----------
// The panels between the windows: sage and black in a chequer, two rows to a storey, framed in aluminium. One small repeating tile.
let tile;
function chequer(T) {
  if (!tile) {
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = cv.height = 64;
    g.fillStyle = ALU; g.fillRect(0, 0, 64, 64);
    for (const [x, y, c] of [[0, 0, SAGE], [32, 0, DARK], [0, 32, DARK], [32, 32, SAGE]]) { g.fillStyle = c; g.fillRect(x + 2, y + 2, 28, 28); }
    tile = new T.CanvasTexture(cv);
    tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.colorSpace = T.SRGBColorSpace; tile.anisotropy = 8;
  }
  return lamplit(T, 'pru-panels', { color: '#ffffff', emissive: '#000000', map: tile, roughness: .55 });
}
function shaft(k) {
  const S = inset(PRU_RING, .32), E = edges(S), top = TOPWIN + 2.05;
  if (k.lod > 1) {
    let hi = top;
    for (const j of PLANT) { const y = TOPWIN - FLOOR * j; round(k, S, y + 2.05, hi, FAR); round(k, S, y - 2.05, y + 2.05, '#3d4544'); hi = y - 2.05; }
    round(k, S, top, DECK, FAR);
  } else {
    const panels = new Sheet(), rows = [];
    const band = (e, y0, y1, tiles) => {                       // tiles: how many pairs of rows fit in the height
      const w = e.L / Math.round(e.L / 2.08) * 2 / 3;
      panels.poly([P3(e.p, y0), P3(e.q, y0), P3(e.q, y1), P3(e.p, y1)], [1, 1, 1], [e.n[0], 0, e.n[1]], [[0, 0], [e.L / w, 0], [e.L / w, tiles], [0, tiles]]);
    };
    for (let j = 0; j <= 46; j++) {
      const y = TOPWIN - FLOOR * j;
      if (PLANT.includes(j)) { round(k, S, y - 1.05, y + 3.05, '#2b3132'); continue; }
      rows.push(y);
      for (const e of E) {
        const bay = e.L / Math.round(e.L / 2.08);
        k.wall(e.p, e.q, y - 1.05, y + 1.05, { ...GLASS, bay, floor: 2.1, fit: false, seed: j * 1.37 + e.i * 5.1 }, bay / 6);
        band(e, y + 1.05, y + 3.05, 1);
      }
    }
    round(k, S, SHAFT0 - 1.65, SHAFT0 + 1, '#2b3132');
    // floor 50: one long ribbon of glass in five parts, under a deep edge
    for (const e of E) {
      k.wall(e.p, e.q, 209.65, 211.75, { wall: '#3b4443', glass: '#6f8792', refl: .4, bay: 1.38, floor: 2.1, win: [.93, .95], recess: .12, bars: [0, 0], seed: 3 + e.i });
      band(e, 211.75, DECK, 1);
      k.fins(e.p, e.q, 209.65, 211.75, { every: e.L / 5, w: .7, out: .16, colour: DARK });
    }
    k.extras.push(panels.mesh(k.T, chequer(k.T), { shadow: true }));
    // aluminium fins from the soffit to the terrace: a deep one to each window bay, and shallow ones between them close to
    for (const e of E) {
      const unit = e.L / Math.round(e.L / 2.08);
      k.fins(e.p, e.q, SOFFIT, DECK, { every: unit, w: .16, out: .3, colour: ALU });
      if (!k.lod) k.fins(e.p, e.q, SOFFIT, DECK, { every: unit / 3, w: .07, out: .1, colour: ALU });
    }
    if (!k.lod) for (const y of rows) for (const s of [-1.1, 1.02]) shelf(k, S, y + s, .08, .1, ALU);
    shelf(k, S, DECK - .22, .3, .32, '#a7aeaa');
    shelf(k, S, SOFFIT, .5, .32, '#a7aeaa');
  }
}

// ---------- street level ----------
function base(k) {
  const lod = k.lod, S = inset(PRU_RING, .32), L = block(0, 0, HW * 2, HD * 2);
  if (lod > 1) { round(k, inset(PRU_RING, 1), 0, SOFFIT, LOW); annulus(k, S, inset(PRU_RING, 1), SOFFIT, '#8d8a80', -1); return; }
  annulus(k, S, L, SOFFIT, '#b5afa0', -1);
  annulus(k, PRU_RING, L, .03, '#a19d94');                                             // stone paving under the colonnade
  round(k, L, CEIL, CEIL + 1.1, '#b9b3a5');
  round(k, L, CEIL + 1.1, SOFFIT, { ...LOW, floor: 5.2, bars: [1, 0] });
  for (const e of edges(inset(PRU_RING, 1.05))) for (let i = 0; i < 5; i++) {          // five bays a side
    const t = e.L * i / 5; k.box(e.p[0] + e.u[0] * t, e.p[1] + e.u[1] * t, 1.25, 1.25, 0, SOFFIT, STONE, { rot: ROT });
  }
  if (lod) { round(k, L, 0, CEIL, LOW); return; }

  const g = new Glasshouse(k, 1.25), col = c => rgb(k.T, c);
  const pane = (a0, b0, a1, b1, y0, y1, look) => g.pane([A3(a0, b0, y0), A3(a1, b1, y0), A3(a1, b1, y1), A3(a0, b0, y1)], look);
  const crate = (a, b, w, d, y0, y1, c, top) => g.crate(...at(a, b), w, d, y0, y1, col(c), { rot: ROT, top: col(top || c) });
  // glass on four sides. The doorway in the north side is a real gap: no glass, no frame, no sill.
  pane(HW, -HD, DOOR, -HD, 0, CEIL); pane(-DOOR, -HD, -HW, -HD, 0, CEIL); pane(DOOR, -HD, -DOOR, -HD, HEAD, CEIL);
  pane(HW, HD, HW, -HD, 0, CEIL); pane(-HW, HD, HW, HD, 0, CEIL); pane(-HW, -HD, -HW, HD, 0, CEIL);
  const post = { every: 2.1, w: .09, out: .14, colour: STEEL, metal: true };
  for (const [p, q] of [[[HW, -HD], [DOOR, -HD]], [[-DOOR, -HD], [-HW, -HD]], [[HW, HD], [HW, -HD]], [[-HW, HD], [HW, HD]], [[-HW, -HD], [-HW, HD]]]) {
    k.fins(at(...p), at(...q), 0, CEIL, post);
    for (const y of [HEAD + .06, 5.4]) beam(k, A3(...p, y), A3(...q, y), .12, STEEL, { metal: true });
  }
  beam(k, A3(DOOR, -HD, HEAD + .06), A3(-DOOR, -HD, HEAD + .06), .12, STEEL, { metal: true });
  for (const s of [-1, 1]) {
    // the two leaves, standing open into the lobby
    pane(s * DOOR, -HD, s * DOOR, -HD + 1.5, .05, HEAD - .05, 'shop');
    for (const y of [.12, HEAD - .1]) beam(k, A3(s * DOOR, -HD, y), A3(s * DOOR, -HD + 1.5, y), .1, BRONZE, { metal: true });
    beam(k, A3(s * DOOR, -HD + 1.5, .05), A3(s * DOOR, -HD + 1.5, HEAD - .05), .07, BRONZE, { metal: true });
    beam(k, A3(s * (DOOR - .08), -HD + 1.25, .8), A3(s * (DOOR - .08), -HD + 1.25, 1.7), .05, '#c9c2b0', { metal: true });
    // a revolving door on each side
    const m = [s * 5.2, -HD], R = 1.25, ring = Array.from({ length: 10 }, (_, i) => [m[0] + Math.cos(i * Math.PI / 5) * R, m[1] + Math.sin(i * Math.PI / 5) * R]);
    ring.forEach((p, i) => { const q = ring[(i + 1) % 10]; if (i % 5 !== 2) pane(...p, ...q, .05, HEAD - .1, 'shop'); });
    for (let i = 0; i < 2; i++) { const c = Math.cos(.5 + i * Math.PI / 2) * R, d = Math.sin(.5 + i * Math.PI / 2) * R; pane(m[0] - c, m[1] - d, m[0] + c, m[1] + d, .05, HEAD - .1, 'shop'); }
    k.cyl(...at(...m), R + .06, R + .06, HEAD - .1, HEAD + .2, BRONZE, { seg: 16, metal: true });
  }
  // canopy over the three doors, hung out past the columns
  const cy = 4.1, cw = 17, front = -HD - 6.4;
  k.prism(block(0, (front - HD) / 2, cw, 6.4), cy, cy + .32, '#3c4140', '#6c7270');
  k.poly([A3(-cw / 2, front, cy), A3(cw / 2, front, cy), A3(cw / 2, -HD, cy), A3(-cw / 2, -HD, cy)], '#d8d2c2', 0, [0, -1, 0]);
  for (const a of [-7, 7]) beam(k, A3(a, front + .5, cy + .3), A3(a, -HD, CEIL + .4), .07, STEEL, { metal: true });
  for (const a of [-6, -3, 0, 3, 6]) g.room([A3(a - .2, front + 2, cy - .01), A3(a + .2, front + 2, cy - .01), A3(a + .2, front + 2.4, cy - .01), A3(a - .2, front + 2.4, cy - .01)], [1.6, 1.4, 1.1]);
  k.box(...at(0, front + .06), 9.2, .12, cy + .3, cy + 1.02, '#23282a', { rot: ROT });
  const s = at(0, front - .03);
  k.sign(s[0], cy + .66, s[1], 8.4, .6, [si, -co], (c, W, H) => {
    c.clearRect(0, 0, W, H); c.fillStyle = '#f1efe6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${Math.round(H * .8)}px Arial, sans-serif`; c.fillText('PRUDENTIAL TOWER', W / 2, H * .54);
  }, { glow: .5, px: 1024 });

  // the lobby: pale stone floor, white ceiling with light lines, a stone core with the lifts on its north side
  const flat = (a0, b0, a1, b1, y, c) => g.room([A3(a0, b0, y), A3(a1, b0, y), A3(a1, b1, y), A3(a0, b1, y)], typeof c === 'string' ? col(c) : c);
  flat(-HW, -HD, HW, HD, .03, '#c8c1b2'); flat(-HW, -HD, HW, HD, CEIL - .02, '#dcd8ce');
  for (const a of [-18, -12, -6, 0, 6, 12, 18]) flat(a - .12, -HD + 1, a + .12, -CB - .6, CEIL - .06, [1.5, 1.38, 1.15]);
  crate(0, 0, 24, CB * 2, 0, CEIL, '#b7a487');
  const wall = (a, w, y0, y1, c, off = .03) => g.room([A3(a + w / 2, -CB - off, y0), A3(a - w / 2, -CB - off, y0), A3(a - w / 2, -CB - off, y1), A3(a + w / 2, -CB - off, y1)], col(c));
  for (const a of [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]) { wall(a, 1.9, 0, 2.75, '#5c4e3e'); wall(a - .37, .7, .03, 2.45, '#b59f78', .05); wall(a + .37, .7, .03, 2.45, '#b59f78', .05); }
  for (const a of [-10.6, 10.6]) wall(a, .9, .5, 6.5, '#7f6f57');
  for (const e of [-9, -3, 3, 9]) crate(e, -CB - 3.4, .28, 1.5, 0, 1, '#8f979a', '#3c4548');       // ticket gates, the middle one left wide
  crate(-11.5, -HD + 6.4, 5.4, 1, 0, 1.1, '#6c5238', '#d9d4c8'); crate(-11.5, -HD + 7.6, 1, .7, 0, 1, '#33383a');   // reception desk
  for (const [a, b] of [[10.5, -HD + 4.6], [10.5, -HD + 8.2]]) { crate(a, b, 3.6, .95, 0, .45, '#4d5c62', '#62747b'); crate(a, b + (b < -19 ? -.4 : .4), 3.6, .2, .45, .85, '#4d5c62'); }
  crate(10.5, -HD + 6.4, 1.5, .8, 0, .38, '#8a7656');
  for (const [a, b] of [[16.8, -HD + 3], [-18.6, -HD + 3], [19, 6], [-19, 6]]) { crate(a, b, .9, .9, 0, .7, '#e4e1d8'); crate(a, b, 1.3, 1.3, .7, 2.1, '#46603a'); crate(a, b, .8, .8, 2.1, 2.8, '#557246'); }
  g.finish();
  // long planters between the columns, either side of the way in
  for (const a of [-15.4, 15.4]) { const p = at(a, -HD - 1.6); k.box(...p, 6.4, 1, 0, .55, '#8c8a82', { rot: ROT }); k.box(...p, 6, .7, .55, 1.15, '#4b6340', { rot: ROT }); }
}

// ---------- the open terrace, floor 52 and the roof ----------
// Timber decking: eight boards to a metre, each a slightly different grey-brown.
let boards;
function decking(T) {
  if (!boards) {
    const cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = cv.height = 128;
    ['#9c8c76', '#93836e', '#a3947e', '#8d7e6a', '#9f8f79', '#968772', '#a0917b', '#908069'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 16, 128, 16); g.fillStyle = '#4d453b'; g.fillRect(0, i * 16, 128, 2); g.fillRect((i * 53) % 128, i * 16, 2, 16); });
    boards = new T.CanvasTexture(cv);
    boards.wrapS = boards.wrapT = T.RepeatWrapping; boards.colorSpace = T.SRGBColorSpace; boards.anisotropy = 8;
  }
  return lamplit(T, 'pru-deck', { color: '#ffffff', emissive: '#000000', map: boards, roughness: .8 });
}
function letters(c, W, H) {
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `bold ${Math.round(H * .8)}px Georgia, "Times New Roman", serif`;
  if ('letterSpacing' in c) c.letterSpacing = `${Math.round(H * .2)}px`;
  c.fillText('PRUDENTIAL', W / 2 + H * .1, H * .54);
}
let word;
function crown(k) {
  const lod = k.lod, T = k.T, V = inset(SLAB, 1.5), lit = new Sheet(), under = new Sheet();
  // terrace floor, a dark kerb and the 2.4 m glass screen
  const edge = inset(PRU_RING, .5), inner = inset(PRU_RING, .75);
  if (lod > 1) annulus(k, inset(PRU_RING, .32), CORE, DECK, '#8b7d69');
  else {
    const o = tidy(inset(PRU_RING, .32)), n = tidy(CORE), wood = new Sheet(), uv = p => [(p[0] - C[0]) * co + (p[1] - C[1]) * si, (p[1] - C[1]) * co - (p[0] - C[0]) * si];
    o.forEach((p, a) => { const b = (a + 1) % 4, Q = [p, o[b], n[b], n[a]]; wood.poly(Q.map(q => P3(q, DECK)), [1, 1, 1], [0, 1, 0], Q.map(q => { const [u, v] = uv(q); return [v / 4, u]; })); });
    k.extras.push(wood.mesh(T, decking(T), { shadow: true }));
  }
  const g = new Glasshouse(k, 1.5), col = c => rgb(T, c);
  if (lod < 2) {
    for (const e of edges(inner)) k.poly([P3(e.p, DECK), P3(e.q, DECK), P3(e.q, DECK + .3), P3(e.p, DECK + .3)], '#34393a', 0, [-e.n[0], 0, -e.n[1]]);
    round(k, edge, DECK, DECK + .3, '#34393a'); annulus(k, edge, inner, DECK + .3, '#34393a');
    for (const e of edges(inset(PRU_RING, .62))) {
      g.pane([P3(e.p, DECK + .3), P3(e.q, DECK + .3), P3(e.q, DECK + 2.4), P3(e.p, DECK + 2.4)], 'shop');
      if (!lod) k.fins(e.p, e.q, DECK + .3, DECK + 2.4, { every: 2.2, w: .04, out: .04, colour: '#a9b4b6', metal: true });
    }
  }
  // floor 51: dark walls, glass at the north-east corner, a painted east wall
  for (const e of edges(CORE)) {
    const east = e.n[0] > .7, north = e.n[1] < -.7, cut = (f, h) => [[e.p[0] + e.u[0] * e.L * f, e.p[1] + e.u[1] * e.L * f], [e.p[0] + e.u[0] * e.L * h, e.p[1] + e.u[1] * e.L * h]];
    const w = { ...VIEW, floor: 4.4, seed: 4 };
    if (lod > 1 || !(east || north)) { k.wall(e.p, e.q, DECK, SLAB1[0], '#2c3134'); continue; }
    const f = east ? .78 : .3, glassy = east ? cut(f, 1) : cut(0, f), solid = east ? cut(0, f) : cut(f, 1);       // left to right, seen from outside
    k.wall(...glassy, DECK, SLAB1[0], w); k.wall(...solid, DECK, SLAB1[0], '#2c3134');
    if (east) ['#d9b23c', '#3f7f8c', '#7d5aa6', '#e9e6e0', '#4a62b5', '#b04a8e', '#cf3b3b', '#e0763a'].forEach((c, i) => {
      const Q = (t, y) => [e.p[0] + e.u[0] * t + e.n[0] * .04, y, e.p[1] + e.u[1] * t + e.n[1] * .04], t = 9 + i * 2.5, lean = i % 2 ? 1.6 : -1.3;
      k.poly([Q(t, DECK + .1), Q(t + 2.1, DECK + .1), Q(t + 2.1 + lean, SLAB1[0] - .3), Q(t + lean, SLAB1[0] - .3)], c, 0, [e.n[0], 0, e.n[1]]);
    });
  }
  // the two slabs: the edges carry the light bands
  for (const [y0, y1] of [SLAB1, SLAB2]) for (const e of edges(SLAB)) lit.poly([P3(e.p, y0), P3(e.q, y0), P3(e.q, y1), P3(e.p, y1)], [1, 1, 1], [e.n[0], 0, e.n[1]]);
  const ring = (o, i, y) => { const a = tidy(o), b = tidy(i); a.forEach((p, n) => { const m = (n + 1) % 4; under.poly([P3(p, y), P3(a[m], y), P3(b[m], y), P3(b[n], y)], [1, 1, 1], [0, -1, 0]); }); };
  ring(SLAB, CORE, SLAB1[0]); ring(SLAB, V, SLAB2[0]);
  annulus(k, SLAB, V, SLAB1[1], '#a5a196');
  k.extras.push(lit.mesh(T, lamplit(T, 'pru-edge', { color: '#cfccc6', emissive: '#d9ccff', d: 0, n: .95 }), { shadow: true }));
  k.extras.push(under.mesh(T, lamplit(T, 'pru-soffit', { color: '#c9c4b6', emissive: '#ffdca8', d: 0, n: .3 }), { shadow: true }));
  // floor 52
  if (lod) round(k, V, SLAB1[1], SLAB2[0], VIEW);
  else {
    const flat = (r, y, c) => g.room(tidy(r).map(p => P3(p, y)), col(c)), W = inset(CORE, 4);
    flat(V, SLAB1[1] + .02, '#8f877a'); flat(V, SLAB2[0] - .02, '#8e8f8d');
    for (const e of edges(W)) g.room([P3(e.p, SLAB1[1]), P3(e.q, SLAB1[1]), P3(e.q, SLAB2[0]), P3(e.p, SLAB2[0])], col(Math.abs(e.n[0]) > .7 ? '#34434c' : '#a5977f'));   // dark behind the letters
    for (const e of edges(V)) {
      g.pane([P3(e.p, SLAB1[1]), P3(e.q, SLAB1[1]), P3(e.q, SLAB2[0]), P3(e.p, SLAB2[0])], 'clear');
      k.fins(e.p, e.q, SLAB1[1], SLAB2[0], { every: 1.9, w: .12, out: .12, colour: '#757e80', metal: true });
      for (const y of [SLAB1[1] + .1, 223.2, SLAB2[0] - .1]) beam(k, P3(e.p, y), P3(e.q, y), .14, '#757e80', { metal: true });
    }
  }
  g.finish();
  // PRUDENTIAL in white on the glass, east and west
  if (!word) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 96; letters(cv.getContext('2d'), 1024, 96);
    word = new T.CanvasTexture(cv); word.colorSpace = T.SRGBColorSpace; word.anisotropy = 8;
  }
  const ink = lamplit(T, 'pru-letters', { color: '#ffffff', emissive: '#fff6e4', map: word, d: .12, n: 1.1 }), name = new Sheet();
  ink.alphaTest = .4;
  for (const e of edges(V)) if (Math.abs(e.n[0]) > .7) {
    const w = e.L * .68, Q = (t, y) => [e.p[0] + e.u[0] * t + e.n[0] * .3, y, e.p[1] + e.u[1] * t + e.n[1] * .3], a = (e.L - w) / 2, h = w * 96 / 1024;
    name.poly([Q(a, 223.5), Q(a + w, 223.5), Q(a + w, 223.5 + h), Q(a, 223.5 + h)], [1, 1, 1], [e.n[0], 0, e.n[1]], [[0, 0], [1, 0], [1, 1], [0, 1]]);
  }
  k.extras.push(name.mesh(T, ink));
  k.roof(inset(SLAB, .05), ROOF, { floor: '#6c6a63', wall: '#8f8d86', height: .35, thick: .25 });
  plant(k);
}

// A lattice mast: four legs, rings and braces, in red and white lengths.
function lattice(k, x, z, y0, y1, w0, w1, panels, red = '#b23a2a', white = '#d9d6cc') {
  const T = k.lod ? .34 : .2, corner = (t, c) => { const w = (w0 + (w1 - w0) * t) / 2; return [x + (c === 1 || c === 2 ? w : -w), y0 + (y1 - y0) * t, z + (c > 1 ? w : -w)]; };
  for (let i = 0; i < panels; i++) for (let c = 0; c < 4; c++) {
    const d = (c + 1) % 4, t = i / panels, v = (i + 1) / panels, colour = i % 2 ? white : red;
    beam(k, corner(t, c), corner(v, c), T, colour);
    if (k.lod) continue;
    beam(k, corner(t, c), corner(t, d), T * .6, colour); beam(k, corner(t, c), corner(v, d), T * .6, colour);
  }
}
function plant(k) {
  const y = ROOF, lod = k.lod, box = (a, b, w, d, h, c, y0 = 0) => k.box(...at(a, b), w, d, y + y0, y + h, c, { rot: ROT });
  const [mx, mz] = at(-1.5, 1), [sx, sz] = at(13.5, 18.5);
  // the black plant screen with the cooling fans inside it
  const screen = block(-4, .4, 23, 36);
  round(k, screen, y, y + 3.6, '#2b2f30');
  if (lod > 1) k.cap(screen, y + 3.6, '#55554f');
  else {
    for (const e of edges(screen)) k.wall(e.q, e.p, y, y + 3.6, '#2b2f30');
    annulus(k, screen, inset(screen, .01), y + 3.6, '#2b2f30');
    for (const b of [-11.5, 12.5]) for (const a of [-12, -5.5, 1]) { box(a, b, 5.4, 5.4, 2.7, '#8a867c'); k.cyl(...at(a, b), 2, 2, y + 2.7, y + 2.85, '#33332f', { seg: 12 }); }
    for (let i = 0; i < 7; i++) box(-12 + i * 2.9, -19.6, 2, 1.6, 1.5, '#a09d94');
  }
  box(14.6, 0, 4, 21, 2.2, '#9d9a90'); box(-2, 21, 17, 3.6, 2.4, '#8f8d86');
  if (lod > 1) {
    k.cyl(mx, mz, 1.5, .8, y + 3.6, y + 30, '#a8483a', { seg: 5 }); k.cyl(mx, mz, .5, .18, y + 30, MAST, '#d7d5cd', { seg: 4 });
    k.cyl(sx, sz, .7, .15, y, y + 22, '#c9c9c4', { seg: 4 });
    return;
  }
  box(-1.5, 1, 8, 8, 4.4, '#3a3d3c');
  for (const [a, b] of [[-3.6, -3.6], [3.6, -3.6], [3.6, 3.6], [-3.6, 3.6]]) { const p = at(-1.5 + a, 1 + b); beam(k, [p[0], y + 4.4, p[1]], [mx + a * .3, y + 9.5, mz + b * .3], .45, '#b3262a'); }
  lattice(k, mx, mz, y + 4.4, y + 31, 3, 1.3, lod ? 4 : 10);
  k.cyl(mx, mz, .8, .7, y + 31, y + 33, '#b3362a', { seg: 6 });
  for (let i = 0; i < 5; i++) { const a = y + 33 + i * 3.08; k.cyl(mx, mz, .5 - i * .07, .43 - i * .07, a, a + 3.08, i % 2 ? '#d7d5cd' : '#b3362a', { seg: 6 }); }
  lattice(k, sx, sz, y, y + 17, 1.1, .7, lod ? 3 : 8, '#8d8f8c', '#a5a7a3'); k.cyl(sx, sz, .16, .06, y + 17, y + 23, '#c9c9c4', { seg: 5 });
  if (lod) return;
  for (const [a, b] of [[-19, -24], [18, -24], [18, 24], [-19, 24]]) { const p = at(a, b); for (const h of [17, 30]) beam(k, [p[0], y + .3, p[1]], [mx, y + h, mz], .09, '#777b7a'); }
  // dishes, whips and a rail along the slab edge
  for (const e of edges(inset(SLAB, 1))) {
    k.fins(e.p, e.q, y, y + 1.35, { every: 3.4, w: .06, out: .06, colour: '#6f7472', metal: true });
    beam(k, P3(e.p, y + 1.3), P3(e.q, y + 1.3), .06, '#6f7472', { metal: true });
    for (let i = 1; i < 8; i++) {
      const t = e.L * (i + .3 * ((i * 7 + e.i * 3) % 3 - 1)) / 8, x = e.p[0] + e.u[0] * t, z = e.p[1] + e.u[1] * t;
      if ((i + e.i) % 3) k.cyl(x, z, .05, .03, y, y + 3 + (i * 5 + e.i) % 4, '#8d9193', { seg: 4, cap: false });
      else { k.cyl(x, z, .08, .08, y, y + 1.6, '#8d9193', { seg: 4 }); beam(k, [x, y + 1.6, z], [x + e.n[0] * .55, y + 1.7, z + e.n[1] * .55], 1.3, '#dcddd8', { ends: true }); }
    }
  }
}

export function tower(k) { shaft(k); base(k); crown(k); }

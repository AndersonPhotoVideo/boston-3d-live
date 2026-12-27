import { SURF, beam, rng } from './kit.js';
import { Glasshouse, Sheet, lamplit, rgb } from './glasshouse.js';
import { FRONT888 } from './prudential.js';
import { share } from '../squeeze.js';

// Three shops on Boylston Street.
//   Apple Boylston Street, 815 (2008, Bohlin Cywinski Jackson): OpenStreetMap footprint 815-825 with the shop's own pin inside it.
//   Tesla, 888: the street floors of the tower in prudential.js, which leaves its north wall open below FRONT888 for them.
//   Dick's House of Sport, 760 at Ring Road: the former Lord & Taylor, refaced in 2024.
// Plans and roofs: OpenStreetMap footprints and the MassGIS 2025 overhead photo. Fronts: measured on published photographs (looked at only,
// not kept): eight glass panels on the Apple front; the green portal of the House of Sport 19 to 37 m from the Ring Road corner.
// A front is a frame: s metres along it from the left end (seen from the street), d metres out of it, y up.
const frame = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return { a, u, n: [-u[1], u[0]], L, t: Math.atan2(u[1], u[0]) }; };
const at = (f, s, d) => [f.a[0] + f.u[0] * s + f.n[0] * d, f.a[1] + f.u[1] * s + f.n[1] * d];
const P = (f, s, d, y) => { const p = at(f, s, d); return [p[0], y, p[1]]; };
const upright = (f, s0, s1, y0, y1, d) => [P(f, s0, d, y0), P(f, s1, d, y0), P(f, s1, d, y1), P(f, s0, d, y1)];
const level = (f, s0, s1, d0, d1, y) => [P(f, s0, d0, y), P(f, s1, d0, y), P(f, s1, d1, y), P(f, s0, d1, y)];
const across = (f, s, d0, d1, y0, y1) => [P(f, s, d0, y0), P(f, s, d1, y0), P(f, s, d1, y1), P(f, s, d0, y1)];
const STEEL = { metal: true };
const shade = (c, k) => c.map(v => v * k);

// What every front needs, bound to one kit and one frame.
function tools(k, f, G) {
  const out = [f.n[0], 0, f.n[1]], middle = (s0, s1, d0, d1) => at(f, (s0 + s1) / 2, (d0 + d1) / 2);
  return {
    face: (s0, s1, y0, y1, d, colour, finish = 0, metal = false) => k.poly(upright(f, s0, s1, y0, y1, d), colour, finish, out, metal),
    block: (s0, s1, d0, d1, y0, y1, colour, o = {}) => { const m = middle(s0, s1, d0, d1); k.box(m[0], m[1], Math.abs(s1 - s0), Math.abs(d1 - d0), y0, y1, colour, { rot: f.t, bottom: y0 > .3, ...o }); },
    bar: (s0, d0, y0, s1, d1, y1, w, colour, o = STEEL) => beam(k, P(f, s0, d0, y0), P(f, s1, d1, y1), w, colour, o),
    pane: (s0, s1, y0, y1, d, look = 'shop') => G.pane(upright(f, s0, s1, y0, y1, d), look),
    crate: (s0, s1, d0, d1, y0, y1, colour, o = {}) => { const m = middle(s0, s1, d0, d1); G.crate(m[0], m[1], Math.abs(s1 - s0), Math.abs(d1 - d0), y0, y1, colour, { rot: f.t, ...o }); },
    room: (q, colour) => G.room(q, colour),
  };
}

// ---------- printed matter: one sheet of signs and pictures for all three ----------
const W = 2048, H = 1024;
const SPOT = { apple: [0, 0, 400, 480], dicks: [420, 0, 1100, 440], plate: [1530, 0, 500, 340], tesla: [0, 500, 1000, 150], armour: [0, 660, 900, 110], pru: [1020, 500, 300, 290], screen: [1340, 500, 400, 290], eights: [1760, 500, 270, 290], pics: [0, 800, 2048, 210] };
const APPLE = 'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701';
const DRAW = {
  apple(c, w, h) { if (typeof Path2D === 'undefined') return; c.scale(w / 22, h / 24); c.translate(-1.2, 0); c.fillStyle = '#ffffff'; c.fill(new Path2D(APPLE)); },
  dicks(c, w, h) { dicks(c, w, h * .74); words(c, 'HOUSE OF SPORT \u00b7 BOSTON', w / 2, h * .9, w * .98, h * .17); },
  plate(c, w, h) {
    c.fillStyle = '#14201d'; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w * .14, h * .12); dicks(c, w * .72, h * .56); c.restore();
    words(c, 'HOUSE OF SPORT', w / 2, h * .82, w * .72, h * .12);
  },
  tesla(c, w, h) {                                                       // the bars of the wordmark, letter by letter
    c.fillStyle = '#ffffff';
    const t = h * .17, l = w * .13, gap = (w - l * 5) / 4, x = i => i * (l + gap), r = (a, b, p, q) => c.fillRect(a, b, p, q);
    r(x(0), 0, l, t); r(x(0) + l / 2 - t * .55, t * 1.9, t * 1.1, h - t * 1.9);
    for (const y of [0, (h - t) / 2, h - t]) r(x(1), y, l, t);
    r(x(2), 0, l, t); r(x(2), 0, t * 1.1, h * .58); r(x(2), (h - t) / 2, l, t); r(x(2) + l - t * 1.1, h * .42, t * 1.1, h * .58); r(x(2), h - t, l, t);
    r(x(3), 0, t * 1.1, h); r(x(3), h - t, l, t);
    r(x(4), 0, l, t); r(x(4), h * .4, t * 1.1, h * .6); r(x(4) + l - t * 1.1, h * .4, t * 1.1, h * .6); r(x(4), h * .4, l, t);
  },
  armour(c, w, h) { c.fillStyle = '#16181b'; c.fillRect(0, 0, w, h); words(c, 'UNDER ARMOUR', w / 2, h * .54, w * .8, h * .6); },
  pru(c, w, h) {
    c.fillStyle = '#25282d'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f93a8';
    for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) if ((i < 3 && j > 7) || (i > 5 && j < 4)) c.fillRect(i * w / 9 + 3, j * h / 14 + 3, w / 9 - 6, h / 14 - 6);
    words(c, 'BACK BAY', w / 2, h * .36, w * .34, h * .07); words(c, 'PRUDENTIAL', w / 2, h * .47, w * .6, h * .1); words(c, 'CENTER', w / 2, h * .58, w * .4, h * .1);
  },
  screen(c, w, h) {                                                      // a runner at full stretch against bright stripes
    ['#0f6f78', '#1f9d94', '#37c2a8', '#f2e15c', '#ee9a58', '#e4577a'].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.moveTo(w * (i * .24 - .3), h); c.lineTo(w * (i * .24), 0); c.lineTo(w * 1.5, 0); c.lineTo(w * 1.5, h); c.fill(); });
    c.strokeStyle = '#10212a'; c.lineCap = 'round';
    const l = (a, b, p, q, s) => { c.lineWidth = w * s; c.beginPath(); c.moveTo(w * a, h * b); c.lineTo(w * p, h * q); c.stroke(); };
    l(.46, .34, .55, .58, .13); l(.55, .6, .74, .7, .08); l(.74, .7, .68, .92, .06); l(.53, .6, .38, .74, .08); l(.38, .74, .18, .7, .06); l(.46, .36, .64, .44, .05); l(.64, .44, .74, .34, .045); l(.44, .38, .3, .5, .05);
    c.fillStyle = '#10212a'; c.beginPath(); c.arc(w * .42, h * .19, w * .07, 0, 7); c.fill();
  },
  eights(c, w, h) { words(c, '888', w / 2, h * .36, w * .9, h * .5); words(c, 'BOYLSTON', w / 2, h * .78, w * .94, h * .15); },
  pics(c, w, h) {                                                        // eight lit pictures: screens and products
    const hue = [['#f4f4f2', '#2a2c30'], ['#1b1d22', '#e8e8ea'], ['#dfe9f2', '#3b78c4'], ['#f6e9de', '#d9653b'], ['#e7f0e4', '#4a9a55'], ['#20222b', '#8f6be0'], ['#f1f1ee', '#c43b4d'], ['#dde6ea', '#24343e']], s = w / 8;
    hue.forEach(([a, b], i) => { const x = i * s; c.fillStyle = a; c.fillRect(x, 0, s, h); c.fillStyle = b; if (i % 2) c.fillRect(x + s * .36, h * .2, s * .28, h * .6); else c.fillRect(x + s * .16, h * .24, s * .68, h * .46); c.fillStyle = a; c.fillRect(x + s * .4, h * .3, s * .2, h * .3); });
  },
};
function words(c, text, x, y, w, size) { c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${size}px "Arial Black", Arial, sans-serif`; c.fillText(text, x, y, w); }
function dicks(c, w, h) {                                                // tall heavy letters, set tight and centred; the apostrophe is a ball on a tee
  c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `${h * 1.04}px Impact, "Arial Narrow", "Arial Black", sans-serif`;
  const a = c.measureText('DICK').width || h * 1.9, b = c.measureText('S').width || h * .5, gap = h * .2, k = Math.min(1, w / (a + gap + b)), x0 = (w - (a + gap + b) * k) / 2;
  c.save(); c.translate(x0, 0); c.scale(k, 1);
  c.fillText('DICK', 0, h * .98); c.fillText('S', a + gap, h * .98);
  const x = a + gap * .45, y = h * .13, r = h * .13;
  c.fillRect(x - h * .022, h * .3, h * .044, h * .2); c.fillRect(x - h * .06, h * .28, h * .12, h * .045);
  c.fillStyle = '#e8642a'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#7d2c0c'; c.lineWidth = h * .014; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y + r); c.moveTo(x - r, y); c.lineTo(x + r, y); c.stroke();
  c.restore();
}
let sheet = null;
function print(T) {
  if (!sheet) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    for (const [key, [x, y, w, h]] of Object.entries(SPOT)) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); DRAW[key](c, w, h); c.restore(); }
    sheet = new T.CanvasTexture(cv); sheet.colorSpace = T.SRGBColorSpace; sheet.anisotropy = 8; share(sheet);
  }
  const m = lamplit(T, 'boylston-signs', { color: '#ffffff', emissive: '#ffffff', map: sheet, d: .35, n: 1.1 });
  if (!m.alphaTest) { m.alphaTest = .5; m.needsUpdate = true; }
  return m;
}
// A piece of the sheet on a front. part: [from, to] across the piece, 0 to 1.
function stick(signs, f, key, s0, s1, y0, y1, d, [p, q] = [0, 1]) {
  const [x, y, w, h] = SPOT[key], a = (x + w * p) / W, b = (x + w * q) / W, lo = 1 - (y + h) / H, hi = 1 - y / H;
  signs.poly(upright(f, s0, s1, y0, y1, d), [1, 1, 1], [f.n[0], 0, f.n[1]], [[a, lo], [b, lo], [b, hi], [a, hi]]);
}
const post = (k, s, material) => { if (s.i.length) k.extras.push(s.mesh(k.T, material)); };

// ---------- 1. Apple ----------
const ALOT = [[-404.2, 8], [-387.3, 6.9], [-385, 37.2], [-402.3, 38.5]], A = frame(ALOT[3], ALOT[2]);
const FLOORS = [[.06, 3.7], [5.2, 8.5], [10.1, 13.4]], ROOF = 15.3, BOX = [4.5, 17.6], STAIR = [8.7, -9.4];
function apple(k) {
  const near = k.lod === 0 && !k.mobile, mid = k.lod < 2, T = k.T, G = new Glasshouse(k, .66), L = A.L, signs = new Sheet(), q = tools(k, A, G);
  const steel = '#b1afa8', pale = rgb(T, '#efe2cb'), wood = rgb(T, '#c99c62'), lamp = [2, 1.95, 1.8], dark = rgb(T, '#26282b');
  // party walls and back, then the steel front: four piers and three bands, a metre behind the glass
  for (const i of [0, 1, 3]) k.wall(ALOT[(i + 1) % 4], ALOT[i], 0, ROOF, { wall: '#b9b6ae', finish: SURF.CONCRETE, blank: true });
  const PIERS = [[0, 1.35], [5.5, 6.15], [11.45, 12.1], [16.2, L]];
  for (const [a, b] of PIERS) q.block(a, b, -1.5, -1, 0, ROOF, steel, STEEL);
  for (const [a, b] of [[3.7, 5.2], [8.5, 10.1], [13.4, ROOF]]) q.block(0, L, -1.48, -1.06, a, b, steel, STEEL);
  // shop windows and doors
  for (let i = 0; i < 3; i++) q.pane(PIERS[i][1], PIERS[i + 1][0], 0, 3.7, -1.3);
  if (mid) {
    for (const s of [7.6, 8.8, 10]) q.bar(s, -1.28, 0, s, -1.28, 2.5, .05, '#d5d6d4');
    q.bar(7.6, -1.28, 2.5, 10, -1.28, 2.5, .06, '#d5d6d4'); q.bar(6.15, -1.28, 3.66, 11.45, -1.28, 3.66, .08, '#8d8c87');
    for (const s of [8.68, 8.92]) q.bar(s, -1.18, .7, s, -1.18, 1.9, .045, '#eceded');
    for (const y of [5.2, 10.1]) for (let i = 0; i < 3; i++) { q.pane(PIERS[i][1], PIERS[i + 1][0], y, y + 1.05, -1.5); q.bar(PIERS[i][1], -1.5, y + 1.07, PIERS[i + 1][0], -1.5, y + 1.07, .05, '#d9dad8'); }
  }
  // the glass box hung in front: eight panels, two courses, held by dark steel patches; its lid runs back over the roof
  const step = L / 8, LID = -3.4;
  for (let i = 0; i < (mid ? 8 : 1); i++) { const a = i * step, b = mid ? a + step : L; q.pane(a, b, BOX[0], BOX[1], 0); G.pane(level(A, a, b, 0, LID, BOX[1]), 'shop'); }
  G.pane(level(A, 0, L, 0, -1, BOX[0]), 'shop');
  for (const s of [0, L]) { G.pane(across(A, s, 0, -1.05, BOX[0], ROOF), 'shop'); G.pane(across(A, s, 0, LID, ROOF, BOX[1]), 'shop'); }
  if (mid) {
    const edge = '#4f7d74';
    for (let i = 0; i <= 8; i++) {
      const s = Math.min(L - .02, Math.max(.02, i * step));
      q.bar(s, 0, BOX[0], s, 0, BOX[1], .035, edge, {}); q.bar(s, 0, BOX[1], s, LID, BOX[1], .04, edge, {});
      if (!near) continue;
      G.pane(across(A, s, -.04, -.5, BOX[0], BOX[1]), 'shop'); q.bar(s, -.5, BOX[0], s, -.5, BOX[1], .025, '#6fa79b', {});          // the fins behind the joints
      for (const y of [4.75, 6.9, 8.9, 11, 12.9, 14.9, 17.3]) q.block(s - .07, s + .07, -.14, .05, y - .12, y + .12, '#1f2325', STEEL);
    }
    for (const y of [BOX[0], 11, BOX[1]]) q.bar(0, 0, y, L, 0, y, y === 11 ? .03 : .06, '#3d5752', {});
    q.bar(0, LID, BOX[1], L, LID, BOX[1], .08, '#777a78');
  }
  stick(signs, A, 'apple', 7.42, 10.02, 10.35, 13.5, -.62);
  // the rooms: three floors round the stair well, stone walls, rows of lit ceiling panels
  const D = -21, I0 = .3, I1 = L - .3, [h0, h1, hb, hf] = [5.6, 11.8, -12.5, -6.3];
  const slab = (y, colour) => { for (const [a, b, c, d] of [[I0, h0, -1.5, D], [h1, I1, -1.5, D], [h0, h1, -1.5, hf], [h0, h1, hb, D]]) q.room(level(A, a, b, c, d, y), colour); };
  const table = (s, d, y) => {
    q.crate(s - 1.35, s + 1.35, d - .6, d + .6, y + .82, y + .9, wood);
    if (!near) return;
    for (const a of [-1.2, 1.2]) for (const b of [-.48, .48]) q.crate(s + a - .05, s + a + .05, d + b - .05, d + b + .05, y, y + .82, shade(wood, .8));
    for (const a of [-.95, -.3, .35, 1]) for (const b of [-.28, .28]) q.crate(s + a - .13, s + a + .13, d + b - .02, d + b + .02, y + .9, y + 1.1, dark);
  };
  FLOORS.forEach(([lo, hi], i) => {
    const wall = shade(pale, 1.12 - i * .04);
    if (i) slab(lo, rgb(T, '#b4b1aa')); else q.room(level(A, I0, I1, -1.5, D, lo), rgb(T, '#a9a69f'));
    if (i < 2) slab(hi, rgb(T, '#e0d4be')); else q.room(level(A, I0, I1, -1.5, D, hi), rgb(T, '#e0d4be'));
    for (const s of [I0, I1]) q.room(across(A, s, -1.5, D, lo, hi), wall);
    q.room(upright(A, I0, I1, lo, hi, D), shade(wall, .94));
    if (i) {
      for (const d of [hf, hb]) q.room(upright(A, h0, h1, lo - 1.5, lo, d), rgb(T, '#c9c6be'));
      for (const s of [h0, h1]) q.room(across(A, s, hb, hf, lo - 1.5, lo), rgb(T, '#bdbab2'));
    }
    if (!mid) return;
    for (const s of [3.1, 8.8, 14.4]) for (const d of near ? [-2.9, -5, -14.5, -17.5] : [-3.6, -16]) q.room(level(A, s - 1.1, s + 1.1, d - .6, d + .6, hi - .04), lamp);
    for (let d = -2; near && d > D; d -= 1.1) for (const [a, b] of [[I0, h0], [h1, I1]]) q.room(level(A, a, b, d, d - .07, hi - .02), dark);   // dark joints between the ceiling strips
    for (const [s, m] of [[I0 + .04, 1], [I1 - .04, -1]]) {                                                                                  // lit pictures down both side walls over a wooden shelf
      const g = m > 0 ? frame(at(A, s, -2), at(A, s, -19.5)) : frame(at(A, s, -19.5), at(A, s, -2));
      for (let j = 0; j < 6; j++) { const e = (j + i) % 8; stick(signs, g, 'pics', 1 + j * 2.7, 3.2 + j * 2.7, lo + 1.2, lo + 2.6, 0, [e / 8 + .002, (e + 1) / 8 - .002]); }
      q.crate(s, s + m * .55, -2.2, -19, lo + .82, lo + .92, wood);
    }
    stick(signs, A, 'pics', 5.2, 12.2, lo + 1.2, lo + 2.6, D + .05, [.25, .75]);
    q.crate(4.6, 12.8, D + 1.6, D + 2.4, lo, lo + .95, wood);
    for (const s of near ? [2.9, 14.5] : [14.5]) for (const d of near ? [-3.6, -7.4, -11.2, -15] : [-3.6, -9]) table(s, d, lo);
    if (near && !i) table(8.8, -4.4, lo);
  });
  // the glass spiral: a clear drum with a turn of treads to each floor
  if (mid) {
    const turn = near ? 28 : 12, r0 = 1.15, r1 = 2.75, ice = shade(rgb(T, '#bfe6df'), 1.15), rim = rgb(T, '#4fa79b'), spot = (a, r, y) => P(A, STAIR[0] + Math.cos(a) * r, STAIR[1] + Math.sin(a) * r, y), w = Math.PI * 2 / turn;
    for (let i = 0; i < 2; i++) {
      const y0 = FLOORS[i][0], rise = FLOORS[i + 1][0] - y0, up = rise / turn;
      for (let j = 0; j < turn; j++) {
        const a = Math.PI / 2 + j * w, b = a + w * .86, o = a + w, y = y0 + up * (j + 1);
        G.room([spot(a, r0, y), spot(a, r1, y), spot(b, r1, y), spot(b, r0, y)], ice);
        G.room([spot(a, r0, y - .06), spot(a, r1, y - .06), spot(a, r1, y), spot(a, r0, y)], rim);
        G.pane([spot(a, r1, y - .2), spot(o, r1, y - .2 + up), spot(o, r1, y + .95 + up), spot(a, r1, y + .95)], 'shop');
        if (near) beam(k, spot(a, r1, y + .95), spot(o, r1, y + .95 + up), .045, '#d7dad9', STEEL);
      }
    }
    for (let j = 0, n = near ? 16 : 8; j < n; j++) {
      const a = j / n * Math.PI * 2, b = (j + 1) / n * Math.PI * 2;
      G.pane([spot(a, r0, .06), spot(b, r0, .06), spot(b, r0, 11.2), spot(a, r0, 11.2)], 'shop');
      for (const y of [3.7, 8.5, 11.2]) beam(k, spot(a, r0, y), spot(b, r0, y), .05, '#c5c9c8', STEEL);
    }
  }
  // roof: a lawn round a raised skylight, a path to it, the plant house at the back
  const up = [0, 1, 0];
  k.poly(level(A, 0, L, -1.06, -30.4, ROOF - .3), '#c8c5bc', 0, up);
  k.poly(level(A, .9, L - .7, -5.2, -20.9, ROOF - .22), '#5c7a38', SURF.GRASS, up);
  k.poly(level(A, 8, 9.4, -5.2, -10, ROOF - .16), '#cfccc3', SURF.CONCRETE, up);
  q.block(4, 13.2, -19.4, -9.6, ROOF - .3, ROOF + .35, '#d3d2cc'); q.block(4.3, 12.9, -19.1, -9.9, ROOF + .35, ROOF + .9, '#6f8087', STEEL);
  q.block(0, L, -30.35, -21, ROOF - .3, 19.6, '#bab7af', { finish: SURF.CONCRETE });
  if (mid) {
    for (const [a, b] of [[0, .35], [L - .35, L]]) q.block(a, b, -21, -1.5, ROOF - .3, ROOF + .1, '#c8c5bc');
    q.block(7.9, 9.3, -20.9, -19.9, ROOF - .3, ROOF + 1, '#d8d7d2', STEEL);
    for (let i = 1; i < 4; i++) { const s = 4.3 + i * 2.15, d = -19.1 + i * 2.3; q.bar(s, -19.1, ROOF + .93, s, -9.9, ROOF + .93, .06, '#4d585d'); q.bar(4.3, d, ROOF + .93, 12.9, d, ROOF + .93, .06, '#4d585d'); }
    for (const [a, b] of [[1.2, 5.6], [6.4, 11], [11.8, 16.2]]) { q.face(a, b, ROOF + .1, 18.6, -20.96, '#807f7a', 0, true); for (let y = ROOF + .5; near && y < 18.5; y += .5) q.bar(a, -20.94, y, b, -20.94, y, .06, '#9c9b95'); }
    q.block(.6, 11.4, -29.6, -22, 19.6, 19.72, '#7c8a92', STEEL); q.block(12.6, 16.6, -26.2, -23.2, 19.6, 20.5, '#9fa09c');
    for (const s of [13, 14.6, 16]) q.bar(s, -29.8, 19.75, s, -21.4, 19.75, .22, '#d9d7d0');
  }
  post(k, signs, print(T)); G.finish();
}

// ---------- 2. Tesla ----------
const BASE = FRONT888, E = frame([-435.5, 88.7], [-472, 91.5]);
const BAYS = [[1.8, 9.4], [12, 20.6], [23, 30.6]], TAPER = .7 / 15;       // three glass boxes between the leaning columns, east to west
function tesla(k) {
  const near = k.lod === 0 && !k.mobile, mid = k.lod < 2, T = k.T, G = new Glasshouse(k, .74), L = E.L, signs = new Sheet(), q = tools(k, E, G), BACK = -3.6;
  const black = '#1b1d20', white = '#e4e4e1', pale = rgb(T, '#e8e6e1'), lamp = [2, 1.97, 1.9], ink = rgb(T, '#202226');
  // the hollow under the tower: ceiling, ends, and the curtain wall at the back of it
  k.poly(level(E, 0, L, 0, BACK, BASE), '#d9d9d5', 0, [0, -1, 0]);
  k.poly(across(E, .02, 0, BACK, 0, BASE), '#c3bfb5', 0, [E.u[0], 0, E.u[1]]); k.poly(across(E, L - .02, 0, BACK, 0, BASE), '#c3bfb5', 0, [-E.u[0], 0, -E.u[1]]);
  const wall = { wall: '#3a3f44', glass: '#42545f', refl: .5, bay: 1.9, floor: 3.1, win: [.95, .95], recess: .08, bars: [0, 0], metal: 1 };
  k.wall(at(E, 0, BACK), at(E, L, BACK), 5, BASE, wall); k.wall(at(E, 0, BACK), at(E, 11.2, BACK), 0, 5, wall); k.wall(at(E, 31, BACK), at(E, L, BACK), 0, 5, wall);
  if (mid) for (let s = 2; s < L; s += near ? 2.9 : 8.7) q.room(level(E, s, s + .5, -1.6, -2.1, BASE - .03), lamp);
  // the showroom: the two western bays and the floor behind them
  const a0 = 11.2, a1 = 31, D = -13.5;
  for (const [s0, s1, d0, d1] of [[a0, a1, BACK, D], [...BAYS[1], -.1, BACK], [...BAYS[2], -.1, BACK]]) { q.room(level(E, s0, s1, d0, d1, .05), rgb(T, '#c9c7c2')); q.room(level(E, s0 + .2, s1 - .2, d0, d1, 4.9), rgb(T, '#d9d8d3')); }
  q.room(upright(E, a0, a1, .05, 4.9, D), pale); for (const s of [a0, a1]) q.room(across(E, s, BACK, D, .05, 4.9), shade(pale, .9));
  if (mid) {
    for (let s = 12.4; s < 30.5; s += near ? 2.4 : 4.8) q.room(level(E, s, s + .18, BACK - .2, -13, 4.86), lamp);
    q.crate(21.5, 29.8, D, D + .25, .8, 3.6, ink); stick(signs, E, 'tesla', 23.4, 27.9, 2.6, 3.27, D + .3);                  // the design studio: paint samples on a dark wall
    if (near) ['#e9eaeb', '#9a1e22', '#1f3d7a', '#2a2c30', '#8d9297', '#f2f2f0'].forEach((hue, i) => { const s = 22.4 + i * 1.3; q.crate(s, s + .9, D + .25, D + .32, 1.2, 2.3, rgb(T, hue)); });
    q.crate(13, 16.4, -11.6, -10.8, .05, 1.1, rgb(T, '#f2f1ee'));
    const paints = [['white', '#e6e8ea'], ['red', '#a3161d'], ['blue', '#16264d']];
    [[26.9, -2.9, -.32], [20.6, -7.6, .5], [27.6, -8.6, -.15]].forEach(([s, d, r], i) => car(k, T, at(E, s, d), E.t + r, paints[i], near));
  }
  for (const [a, b] of [[a0, 12.25], [20.35, 23.25], [30.35, a1]]) q.pane(a, b, 0, 5, BACK);                                        // clear glass between the boxes
  BAYS.forEach(([a, b], i) => {                                          // each box narrows as it rises, leaving room for the columns to spread
    const g = i ? 0 : 5, l = y => a + TAPER * y, r = y => b - TAPER * y, slab = (y, colour) => q.room(level(E, l(y) + .05, r(y) - .05, -.15, BACK, y), colour);
    const sheetOf = (u, v, d) => [P(E, u(g), d, g), P(E, v(g), d, g), P(E, v(15), d, 15), P(E, u(15), d, 15)];
    G.pane(sheetOf(l, r, 0), 'shop'); for (const e of [l, r]) G.pane([P(E, e(g), 0, g), P(E, e(g), BACK, g), P(E, e(15), BACK, 15), P(E, e(15), 0, 15)], 'shop');
    q.block(l(15) - .08, r(15) + .08, BACK, .08, 14.9, 15.15, black, STEEL);
    for (const y of [6.5, 10.9]) { slab(y + .06, rgb(T, '#a9a39a')); slab(y - .12, pale); }
    q.room([P(E, l(6.6), BACK + .06, 6.6), P(E, r(6.6), BACK + .06, 6.6), P(E, r(15), BACK + .06, 14.9), P(E, l(15), BACK + .06, 14.9)], shade(pale, .8));
    const c = (a + b) / 2; stick(signs, E, 'screen', c - 2.15, c + 2.15, 7.15, 10.25, -1.1);
    q.block(l(11) - .06, r(11) + .06, -.1, .12, 10.9, 12.2, black, STEEL); stick(signs, E, 'armour', l(12.1), r(12.1), 11, 12.1, .15);
    if (!mid) return;
    for (const y of [0, 2.9, 5, 6.5, 8.6, 10.9, 12.2, 13.6, 15].filter(y => y >= g)) { q.bar(l(y), .03, y, r(y), .03, y, .07, black); for (const e of [l, r]) q.bar(e(y), 0, y, e(y), BACK, y, .07, black); }
    for (let j = 0; j <= 4; j++) { const on = y => l(y) + (r(y) - l(y)) * j / 4, y0 = i === 1 && j === 2 ? 5 : g; q.bar(on(y0), .03, y0, on(15), .03, 15, .07, black); }
    for (let s = a + 1.2; s < b - 1.2; s += 1.5) for (const y of [10.75, 14.8, ...(i ? [4.86] : [])]) q.room(level(E, s, s + .5, -1.2, -2.2, y), lamp);
    for (let j = 0; near && j < 8; j++) { const s = a + 1 + j * (b - a - 2) / 8, hue = rgb(T, ['#2d3036', '#c73a3f', '#e8e6e1', '#2f93a8'][j % 4]); q.crate(s, s + .34, -2.6, -2.2, 11, 12.7, hue); q.crate(s, s + .34, -3.2, -2.9, 6.6, 8.1, hue); }
  });
  q.block(...BAYS[0], BACK, 0, 0, 5, '#25282d'); stick(signs, E, 'pru', BAYS[0][0] + 1.4, BAYS[0][1] - 1.4, .1, 4.9, .03);
  // the sign: white bars on a band of black glass over the doors; the western box has the band alone
  for (const i of [1, 2]) { const [a, b] = BAYS[i]; q.block(a + .18, b - .18, -.1, .12, 5, 6.5, black, STEEL); if (i === 1) stick(signs, E, 'tesla', 12.6, 20, 5.2, 6.31, .2); }
  {                                                                      // glass porch with double doors
    const a = 14.7, b = 17.9, m = (a + b) / 2, e = -1.7; q.block(a - .1, b + .1, e, .16, 2.75, 3, '#8f9294', STEEL);
    for (const s of [a, b]) { q.block(s - .06, s + .06, -.06, .1, 0, 2.75, '#8f9294', STEEL); G.pane(across(E, s, 0, e, 0, 2.75), 'shop'); }
    if (mid) { q.bar(m, .06, 0, m, .06, 2.75, .07, '#a7aaab'); for (const s of [m - .16, m + .16]) q.bar(s, .13, .8, s, .13, 1.9, .045, '#e3e5e5'); q.room(level(E, a, b, 0, e, 2.7), lamp); }
  }
  // white columns in pairs, close at the foot and spread at the top, tied together twice
  for (const [m, ...feet] of [[10.7, -1, 1], [21.8, -1, 1], [31.15, .25]]) for (const e of feet) tube(k, P(E, m + e * .48, -.75, 0), P(E, m + e * 1.6, -.75, BASE), .42, white, near ? 16 : mid ? 10 : 5, near);
  if (mid) for (const s of [10.7, 21.8]) for (const y of [6, 11.6]) { const w = .48 + 1.12 * y / BASE; q.block(s - w, s + w, -1.1, -.4, y, y + .7, white); }
  // the office door: a white wall with the number on it
  q.block(32.2, 36.3, BACK, -.4, 0, 8.4, '#dcdcd8'); q.block(32.3, 36.2, -.5, -.36, 4.1, 6.9, '#3c4247', STEEL); q.face(33.1, 35.4, 0, 3.2, -.37, '#2b3237', 0, true); stick(signs, E, 'eights', 33.2, 35.3, 4.35, 6.6, -.33);
  post(k, signs, print(T)); G.finish();
}
// A round column between any two points, with a joint ring every three metres.
function tube(k, a, b, r, colour, seg, rings) {
  const d = b.map((v, i) => v - a[i]), L = Math.hypot(...d), f = d.map(v => v / L), l = Math.hypot(f[0], f[1]) || 1;
  const s = [f[1] / l, -f[0] / l, 0], t = [f[1] * s[2] - f[2] * s[1], f[2] * s[0] - f[0] * s[2], f[0] * s[1] - f[1] * s[0]];
  const on = (p, w, q) => p.map((v, i) => v + (s[i] * Math.cos(w) + t[i] * Math.sin(w)) * q), go = q => a.map((v, i) => v + f[i] * q);
  const skin = (p, e, q, colour) => { for (let i = 0; i < seg; i++) { const u = i / seg * Math.PI * 2, v = (i + 1) / seg * Math.PI * 2, m = (u + v) / 2; k.poly([on(p, u, q), on(p, v, q), on(e, v, q), on(e, u, q)], colour, 0, [0, 1, 2].map(j => s[j] * Math.cos(m) + t[j] * Math.sin(m))); } };
  skin(a, b, r, colour); if (rings) for (let y = 3; y < L - 1; y += 3.4) skin(go(y), go(y + .04), r + .008, '#8f908d');
}
// A smooth five-door saloon. Stations from nose to tail: [z, half width, belt height, roof height (0: none)]; one skin of paint, one of dark glass and trim.
const LINE = [[-2.42, .55, .58, 0], [-2.36, .78, .68, 0], [-2.1, .9, .78, 0], [-1.5, .96, .88, 0], [-.98, .97, .95, .97], [-.35, .97, .97, 1.32], [.3, .98, .97, 1.44], [.95, .98, .98, 1.4], [1.6, .97, 1.0, 1.22], [2.1, .93, 1.02, 1.06], [2.38, .82, .98, 0], [2.46, .7, .84, 0]];
function car(k, T, [x, z], turn, [key, paint], near) {
  const body = [], trim = [], c = Math.cos(turn), s = Math.sin(turn), M = (p, m) => [p[0] * m, p[1], p[2]];
  const ribs = LINE.map(([q, w, b, r]) => [[w * .9, .2, q], [w, .42, q], [w, b - .14, q], [w * .93, b, q], [r ? w * .76 : w * .6, r ? r - .05 : b + .03, q], [r ? w * .55 : w * .3, r || b + .05, q], [0, r ? r + .02 : b + .06, q]]);
  for (const m of [-1, 1]) {
    const quad = (o, a, b, d, e) => { const v = m > 0 ? [a, d, b, a, e, d] : [a, b, d, a, d, e]; for (const p of v) o.push(...M(p, m)); };   // both sides wound outward
    for (let i = 0; i < ribs.length - 1; i++) for (let j = 0; j < 6; j++) {
      const cabin = LINE[i][3] && LINE[i + 1][3], glass = cabin && (j === 3 || (j > 3 && (i < 5 || i > 7)));
      quad(glass ? trim : body, ribs[i][j], ribs[i][j + 1], ribs[i + 1][j + 1], ribs[i + 1][j]);
    }
    for (const e of [0, ribs.length - 1]) for (let j = 0; j < 6; j++) { const r = ribs[e], a = [0, r[j][1], r[j][2]], b = [0, r[j + 1][1], r[j + 1][2]]; if (e) quad(body, a, r[j], r[j + 1], b); else quad(body, a, b, r[j + 1], r[j]); }
    for (const q of [-1.45, 1.48]) trim.push(...new T.CylinderGeometry(.35, .35, .22, near ? 20 : 8).toNonIndexed().rotateZ(Math.PI / 2).translate(m * .9, .35, q).attributes.position.array);
  }
  const lay = (from, material) => {
    const g = new T.BufferGeometry(), out = new Float32Array(from.length);
    for (let i = 0; i < from.length; i += 3) { out[i] = x + from[i + 2] * c - from[i] * s; out[i + 1] = from[i + 1] + .2; out[i + 2] = z + from[i + 2] * s + from[i] * c; }
    g.setAttribute('position', new T.BufferAttribute(out, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); k.extras.push(new T.Mesh(g, material));
  };
  lay(body, lamplit(T, 'saloon-' + key, { color: paint, emissive: paint, d: .18, n: .8, roughness: .22 })); lay(trim, lamplit(T, 'saloon-trim', { color: '#14171a', emissive: '#14171a', d: .1, n: .5, roughness: .12 }));
}

// ---------- 3. Dick's House of Sport ----------
const LOT = [[-245.9, 56.8], [-190.6, 53.5], [-186.7, 102.1], [-159.6, 100], [-158.5, 113.3], [-176.7, 114.6], [-174.9, 139.4], [-239.2, 143.9], [-242.9, 97.6], [-240.7, 97.4], [-242.2, 80.6], [-244.5, 80.6]];
const N = frame(LOT[1], LOT[0]), R = frame(LOT[0], LOT[11]), TOP = 12.2, EAVE = 11.5, SHOP = 3.15, BAND = 3.7;
const c = m => N.L - m;                                                  // metres from the Ring Road corner, along Boylston Street
const STRIPS = [[5.7, 7.3], [9, 10.6], [12.3, 13.9], [43.6, 45.2], [46.9, 48.5], [50.2, 51.8]], GATE = [19.2, 37];
// The tall windows change colour: green, red, blue, yellow, nine seconds each. With ?life=off they hold the green, so test pictures repeat.
const HUES = ['#06c95c', '#ff1a22', '#1f5cff', '#ffb60a'], still = typeof location === 'undefined' || /[?&]life=off/.test(location.search);
let hues = null;
function cycle(T, material) {
  hues ||= HUES.map(h => new T.Color(h));
  return () => { const t = still ? 0 : performance.now() / 9000, i = Math.floor(t), m = Math.max(0, (t - i - .8) / .2); material.emissive.copy(hues[i % 4]).lerp(hues[(i + 1) % 4], m); };
}
const BUMP = [[.1, .5, .9, .1], [.6, .2, 1, .5], [.1, .9, .3, .8], [.8, .4, .9, .2], [.2, .7, .4, .6], [.5, .1, .8, .3], [.1, .4, .6, .1]], CREST = [0, .5, .1, .9, .3, .7, 0];
function sport(k) {
  const near = k.lod === 0 && !k.mobile, mid = k.lod < 2, T = k.T, G = new Glasshouse(k, .74), signs = new Sheet(), glow = new Sheet(), q = tools(k, N, G), w = tools(k, R, G), rand = rng(760);
  const light = '#dcd2c2', dark = '#48454a', green = '#1f4238', black = '#24272a', alu = '#a5aaad', pale = rgb(T, '#d8d5cd'), lamp = [2, 1.95, 1.8], ink = rgb(T, '#2a2c30');
  const GOODS = ['#c8343b', '#1f4f9c', '#1d6b48', '#e0a52c', '#e9e7e2', '#2c2e33'].map(h => rgb(T, h)), any = list => list[rand() * list.length | 0];
  const brick = (t, s0, s1, y0, y1, colour) => t.face(s0, s1, y0, y1, 0, colour, SURF.BRICK);
  // ----- Boylston Street: brick between the windows, read from the Ring Road corner -----
  const solid = (a, b, colour) => brick(q, c(b), c(a), BAND, EAVE, colour);
  for (const [start, end, list] of [[4.9, 14.5, STRIPS.slice(0, 3)], [42, N.L, STRIPS.slice(3)]]) { let from = start; for (const [a, b] of list) { solid(from, a, light); from = b; } solid(from, end, light); }
  for (const [a, b] of [[14.5, GATE[0]], [GATE[1], 42]]) brick(q, c(b), c(a), 0, EAVE, dark);
  for (const [a, b] of STRIPS) {
    for (const [y0, y1] of [[BAND, 3.9], [11.1, EAVE]]) brick(q, c(b), c(a), y0, y1, light);
    glow.poly(upright(N, c(b), c(a), 3.9, 11.1, -.12), [1, 1, 1], [N.n[0], 0, N.n[1]]);
    if (mid) { for (const s of [a, (a + b) / 2, b]) q.bar(c(s), -.04, 3.9, c(s), -.04, 11.1, .08, '#d6dad8'); for (const y of [3.9, 6.3, 8.7, 11.1]) q.bar(c(b), -.04, y, c(a), -.04, y, .08, '#d6dad8'); }
  }
  // ----- Ring Road side: the sign on pale brick, then the dark end -----
  brick(w, 4.7, 20.2, BAND, EAVE, light); brick(w, 20.2, R.L, 0, EAVE, dark); brick(w, 15.2, 20.2, 0, BAND, dark);
  w.block(9.4, 15.4, 0, .18, 5.5, 9.6, black, STEEL); stick(signs, R, 'plate', 9.55, 15.25, 5.65, 9.45, .2);
  // ----- black band, overhanging roof edge -----
  for (const [a, b] of [[-.15, 14.6], [41.9, N.L]]) q.block(c(b), c(a), -.1, .22, SHOP, BAND, black, STEEL);
  w.block(-.15, 15.3, -.1, .22, SHOP, BAND, black, STEEL);
  q.block(-.2, N.L + .8, -.6, .8, EAVE, TOP, alu, STEEL); w.block(.6, R.L + .2, -.6, .8, EAVE, TOP, alu, STEEL);
  // ----- glass: the corner from pavement to roof, and the shop windows along the street -----
  const glaze = (t, a, b, y0, y1, step, rows) => {
    t.pane(a, b, y0, y1, 0); if (!mid) return;
    const n = Math.max(1, Math.round((b - a) / step));
    for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; t.bar(s, .02, y0, s, .02, y1, .09, '#cfd4d4'); }
    for (const y of rows) t.bar(a, .02, y, b, .02, y, .09, '#cfd4d4');
  };
  glaze(q, c(4.9), N.L, BAND, EAVE, 1.6, [BAND + .1, 6.3, 8.9, EAVE - .1]); glaze(w, 0, 4.7, BAND, EAVE, 1.6, [BAND + .1, 6.3, 8.9, EAVE - .1]);
  for (const [t, a, b] of [[q, c(14.5), N.L], [w, 0, 15.2], [q, 0, c(42)]]) { glaze(t, a, b, .3, SHOP, 1.65, [.35]); t.block(a, b, -.2, .06, 0, .3, '#3a3a3c', { finish: SURF.GRANITE }); }
  q.block(N.L - .12, N.L + .12, -.12, .12, 0, EAVE, '#cfd4d4', STEEL);
  // ----- rooms: the ground floor round the corner, the tall climbing hall inside it, the windows by the Lenox -----
  const B = -9.5, HALL = 9.2, LID = SHOP + .35, floor = rgb(T, '#8d8a84'), top = rgb(T, '#4a4d50'), hall = EAVE - .1;
  q.room(level(N, c(14.4), N.L - .2, -.15, B, .06), floor); q.room(upright(N, c(14.4), c(HALL), .06, LID, B), shade(pale, .8)); q.room(across(N, c(14.4), -.15, B, .06, LID), shade(pale, .7));
  q.room(level(N, c(14.4), c(HALL), -.15, B, LID), pale); q.room(across(N, c(HALL), -.15, B, LID, hall), shade(pale, .85)); q.room(upright(N, c(HALL), N.L - .2, .06, hall, B), shade(pale, .75)); q.room(level(N, c(HALL), N.L - .2, -.15, B, hall), top);
  q.room(across(N, N.L - .15, -4.8, B, BAND, hall), shade(pale, .7));
  w.room(level(R, 9.5, 15.1, -.15, -6, .06), floor); w.room(level(R, 9.5, 15.1, -.15, -6, LID), pale); w.room(upright(R, 9.5, 15.1, .06, LID, -6), shade(pale, .75)); w.room(across(R, 15.1, -.15, -6, .06, LID), shade(pale, .7));
  q.room(level(N, .2, c(42), -.15, -5, .06), floor); q.room(level(N, .2, c(42), -.15, -5, LID), pale); q.room(upright(N, .2, c(42), .06, LID, -5), shade(pale, .8)); for (const s of [.2, c(42)]) q.room(across(N, s, -.15, -5, .06, LID), shade(pale, .7));
  climb();
  if (mid) {
    for (const [a, b] of [[c(14), c(HALL + .5)], [.8, c(42.6)]]) for (let s = a; s < b; s += near ? 1.9 : 3.8) q.room(level(N, s, s + 1.1, -3, -3.3, LID - .05), lamp);
    for (let s = 10; s < 14.5; s += 1.9) w.room(level(R, s, s + 1.1, -2, -2.3, LID - .05), lamp);
    for (const [a, d] of [[1.8, -2], [5, -2], [1.8, -5.5], [5, -5.5], [7.8, -3.5]]) { const s = c(a); q.crate(s - .45, s + .45, d - .45, d + .45, 10, 10.18, lamp); if (near) q.bar(s, d, 10.2, s, d, 11.3, .04, black); }
  }
  if (near) {                                                            // dressed figures in the windows, shelves behind them
    const figure = (t, s, d) => { t.crate(s - .12, s + .12, d - .1, d + .1, .06, .95, ink); t.crate(s - .22, s + .22, d - .13, d + .13, .95, 1.6, any(GOODS)); t.crate(s - .09, s + .09, d - .09, d + .09, 1.64, 1.88, pale); };
    for (let s = 1.2; s < c(42.8); s += 1.45) figure(q, s, -1.1);
    for (let m = 9.6; m < 14; m += 1.45) figure(q, c(m), -1.1);
    for (let s = 9.9; s < 15; s += 1.45) figure(w, s, -1.1);
    for (const [a, b, d] of [[.6, c(42.6), -4.9], [c(14), c(9.8), B + .15]]) for (let s = a; s < b - 1; s += 1.15) for (const y of [.7, 1.25, 1.8, 2.35]) q.crate(s, s + .95, d, d + .3, y, y + .28, any(GOODS));
  }
  // Faceted panels from pavement to roof, set across the corner so the crossing sees them square on.
  function climb() {
    const g = frame(at(N, c(8.6), -2.1), at(N, c(1.9), -7.4)), hue = ['#d9cfbd', '#2a5fa8', '#e2d8c6', '#d2c6b1', '#23508f', '#d9cfbd'].map(v => rgb(T, v)), holds = ['#e23b35', '#f4b32a', '#2fa35a', '#f06aa0', '#1d1f24', '#2a6dd8'].map(v => rgb(T, v));
    const n = mid ? 6 : 2, lv = mid ? [.06, 2.6, 5.2, 7.9, 10.6] : [.06, 10.6], last = lv.length - 1;
    const p = (i, j) => P(g, g.L * i / n, mid ? BUMP[i][j % 4] * (j ? 1 : .2) : 0, lv[j] - (mid && j === last ? CREST[i] : 0));
    for (let i = 0; i < n; i++) for (let j = 0; j < last; j++) {
      const col = hue[mid ? (i + (j > 1 ? 1 : 0)) % 6 : 0], a = p(i, j), b = p(i + 1, j), d = p(i + 1, j + 1), e = p(i, j + 1);
      G.room([a, b, d], shade(col, 1.1)); G.room([a, d, e], shade(col, .86));
      for (let h = 0; near && h < 8; h++) {
        const x = .1 + rand() * .8, y = .08 + rand() * .84, r = .07 + rand() * .09, paint = any(holds);
        const m = [0, 1, 2].map(t => x > y ? a[t] + (b[t] - a[t]) * x + (d[t] - b[t]) * y : a[t] + (e[t] - a[t]) * y + (d[t] - e[t]) * x), o = (du, dy, dn) => [m[0] + g.u[0] * du + g.n[0] * dn, m[1] + dy, m[2] + g.u[1] * du + g.n[1] * dn];
        const tip = o(0, 0, r * 1.2), rim = [o(-r, 0, .01), o(0, -r * .8, .01), o(r, 0, .01), o(0, r * .8, .01)];
        for (let t = 0; t < 4; t++) G.room([rim[t], rim[(t + 1) % 4], tip], shade(paint, [.8, .7, 1, 1.15][t]));
      }
    }
    if (mid) for (let i = 0; i < 4; i++) { const s = 1 + i * 2; G.room([P(g, s - .65, 1.15, .07), P(g, s + .65, 1.15, .07), P(g, s, .75, 1.75)], rgb(T, '#f0562a')); }   // orange gates at the foot
    for (const s of [0, g.L]) G.room([P(g, s, .1, .06), P(g, s, -1.4, .06), P(g, s, -1.4, 10.4), P(g, s, .1, 10.4)], rgb(T, '#8f8a80'));
  }
  // a rail of clothes
  function rail(s, d, y) {
    for (const e of [s, s + 1.5]) q.crate(e - .02, e + .02, d - .25, d + .25, y, y + 1.5, ink);
    q.crate(s, s + 1.5, d - .02, d + .02, y + 1.46, y + 1.5, ink);
    const hue = any(GOODS), other = any(GOODS);
    for (let i = 0; i < 7; i++) q.crate(s + .1 + i * .19, s + .23 + i * .19, d - .24, d + .24, y + .55 + (i % 3) * .07, y + 1.42, shade(i < 4 ? hue : other, i % 2 ? 1 : .86));
  }
  // ----- the green gate -----
  const g0 = c(GATE[1]), g1 = c(GATE[0]), m = (g0 + g1) / 2, a = g0 + 1.1, b = g1 - 1.1, head = 8.9, HIGH = 13.5, OUT = 1.1;
  for (const s of [g0, b]) q.block(s, s + 1.1, -.6, OUT, 0, HIGH, green);
  q.block(a, b, -1.4, OUT - .12, head, HIGH - .12, green); q.block(a, b, -.6, OUT, HIGH - .35, HIGH, green); q.block(a, b, -.6, OUT, head - .05, head + .3, green);
  if (near) for (let i = 1; i < 6; i++) { const s = a + (b - a) * i / 6; q.bar(s, OUT - .11, head + .3, s, OUT - .11, HIGH - .35, .035, '#14302a', {}); }
  stick(signs, N, 'dicks', m - 4.9, m + 4.9, 9.23, 13.12, OUT + .03);
  glaze(q, a, b, 0, head, 1.95, [3.7, 6.3]);
  {                                                                      // the lobby: two storeys, the upper floor's edge, racks
    const D = -11; q.room(level(N, a, b, -.1, D, .06), floor); q.room(level(N, a, b, -.1, D, head), top); q.room(upright(N, a, b, .06, head, D), shade(pale, .85)); for (const s of [a, b]) q.room(across(N, s, -.1, D, .06, head), shade(pale, .72));
    q.crate(a, b, D, -6.5, 4, 4.5, pale);
    if (mid) { q.pane(a, b, 4.5, 5.5, -6.5); for (let d = -1.5; d > -10; d -= near ? 1.7 : 3.4) q.room(level(N, a + .5, b - .5, d, d - .16, head - .04), lamp); for (let s = a + 1; s < b - 1; s += 2) q.room(level(N, s, s + 1.2, -7.5, -7.8, 3.96), lamp); }
    if (mid) for (const [s, d0, d1] of [[a + .05, -1.2, -6], [b - .05, -6, -1.2]]) stick(signs, frame(at(N, s, d0), at(N, s, d1)), 'screen', .2, 4.6, 4.7, 7.9, 0);
    for (let i = 0; near && i < 12; i++) { const s = a + .7 + (i % 6) * 2.5, d = i < 6 ? -3.6 : -8.5; if (i < 6 && Math.abs(s + .75 - m) < 2) continue; rail(s, d, .06); }
    for (let i = 0; near && i < 5; i++) rail(a + 1 + i * 2.9, -8.2, 4.5);
    if (mid) for (const [s0, s1, y] of [[a + 1, b - 1, 1.1], [a + 1, b - 1, 5.7]]) stick(signs, N, 'pics', s0, s1, y, y + 1.75, D + .06);          // pictures along the back wall of both floors
  }
  for (const s of [m - 3, m + 2.5]) q.block(s, s + .5, 0, OUT + .5, 0, 3.7, green);                                          // the porch
  q.block(m - 2.5, m + 2.5, 0, OUT + .5, 3.1, 3.7, green); q.pane(m - 2.5, m + 2.5, 0, 3.1, OUT + .2);
  if (mid) { for (const s of [-2.45, -1.25, 0, 1.25, 2.45]) q.bar(m + s, OUT + .22, 0, m + s, OUT + .22, 3.1, .1, '#e8e9e6'); q.bar(m - 2.5, OUT + .22, 2.4, m + 2.5, OUT + .22, 2.4, .1, '#e8e9e6'); for (const s of [-1.4, -1.1, 1.1, 1.4]) q.bar(m + s, OUT + .34, .8, m + s, OUT + .34, 1.6, .045, '#9ba0a0'); }
  // ----- the other sides: brick over a dark foot; service doors to the alley, a glass entrance to the plaza at the back -----
  for (let i = 1; i < 11; i++) {
    const o = frame(LOT[i + 1], LOT[i]), t = tools(k, o, G), L = o.L;    // the lot runs clockwise on the map, so each side is read backwards
    brick(t, 0, L, .9, EAVE, light); t.face(0, L, 0, .9, 0, '#6d6963', SURF.GRANITE); t.block(0, L, -.5, .25, EAVE, TOP, alu, STEEL);
    if (mid && L > 20) for (let s = 3.2; s < L - 3; s += 6.4) t.block(s - .12, s + .12, -.1, .08, .9, EAVE, '#aaa59b');         // joints in the brick
    if (i === 1) for (const s of [4, 10]) { t.block(s, s + 4, -.1, .12, 0, 4, '#8b8d8d', STEEL); for (let y = .5; near && y < 4; y += .5) t.bar(s, .13, y, s + 4, .13, y, .04, '#6c6e6e'); }
    if (i !== 6) continue;
    const s0 = L * .42, s1 = s0 + 13; t.block(s0 - .7, s1 + .7, -.3, .5, 0, 7.4, green); G.room(upright(o, s0, s1, .2, 6.2, .52), shade(pale, .62)); t.pane(s0, s1, .2, 6.2, .57);
    if (mid) { for (let j = 0; j <= 8; j++) t.bar(s0 + j * 1.625, .6, 0, s0 + j * 1.625, .6, 6.2, .09, '#cfd4d4'); for (const y of [2.6, 4.4, 6.2]) t.bar(s0, .6, y, s1, .6, y, .09, '#cfd4d4'); }
    stick(signs, o, 'plate', (s0 + s1) / 2 - 2.6, (s0 + s1) / 2 + 2.6, 7.6, 11.1, .12);
  }
  // ----- roof: pale membrane behind a low edge, two long plant rooms, the cooling pit and the open shaft -----
  const rot = -.0596, plant = '#d4d1c9', R0 = TOP - .5;
  k.cap(LOT, R0, '#cfccc4'); k.box(-214.3, 95, 19.5, 45, R0, TOP + 2.9, plant, { rot }); k.box(-208.6, 123, 46.5, 10.4, R0, TOP + 2.2, plant, { rot });
  if (mid) {
    k.box(-235.2, 125.4, 7.6, 9.6, R0, TOP + .9, '#8c8b86', { rot }); k.box(-235.2, 125.4, 6.4, 8.4, TOP + .9, TOP + .94, '#2c3034', { rot }); k.box(-235.4, 125.2, 3.2, 6.6, TOP + .94, TOP + 1.8, '#dddcd7', { rot }); k.cyl(-235.4, 125.2, 1.3, 1.3, TOP + 1.8, TOP + 2.2, '#50565a', { seg: 14 });
    k.box(-172.4, 108, 9, 9.4, R0, TOP + .5, '#8a8880', { rot }); k.box(-172.4, 108, 7.8, 8.2, TOP + .5, TOP + .54, '#3d3a36', { rot }); for (const x of [-174.6, -172.4, -170.2]) k.box(x, 108, .3, 8.4, TOP + .54, TOP + .8, '#c9c4b8', { rot });
    for (const [x, z] of [[-198, 70], [-200, 88], [-230, 66], [-233, 86], [-197, 132], [-224, 134]]) k.box(x, z, 1.6, 1.3, R0, TOP + .5, '#b4b4ae', { rot });
  }
  const windows = lamplit(T, 'sport-windows', { color: '#8fbdb6', emissive: '#12c46a', d: .07, n: .62, roughness: .18 }), mesh = glow.mesh(T, windows);
  mesh.onBeforeRender = cycle(T, windows); k.extras.push(mesh);
  post(k, signs, print(T)); G.finish();
}

// Stoop, bay and fence rings that buildings.js planned for the two buildings replaced here. The street planner still lays trees, lamps and
// lamps round them (see pos-obstacles.js), so nothing on the street moves; they are lifted once the streets are laid out.
const APPLE_OBSTACLES = [
  [-384.42, 44.86, -401.72, 46.16, -401.71, 46.36, -384.41, 45.06],
];
const SPORT_OBSTACLES = [
  [-239.24, 143.45, -239.93, 143.13, -240.42, 142.18, -240.51, 140.96, -240.18, 139.94, -239.55, 139.52],
  [-239.61, 138.8, -239.76, 136.9, -240.18, 136.94, -240.03, 138.83],
  [-239.85, 135.74, -240.54, 135.41, -241.03, 134.46, -241.13, 133.25, -240.8, 132.23, -240.17, 131.8],
  [-240.22, 131.08, -240.38, 129.19, -240.79, 129.22, -240.64, 131.11],
  [-240.85, 123.22, -241, 121.32, -241.42, 121.36, -241.27, 123.25],
  [-241.32, 117.42, -242.01, 117.09, -242.5, 116.14, -242.59, 114.93, -242.26, 113.91, -241.63, 113.48],
  [-241.11, 120.03, -241.26, 118.14, -241.68, 118.17, -241.53, 120.06],
  [-241.71, 112.46, -241.86, 110.57, -242.28, 110.6, -242.13, 112.5],
  [-242.55, 101.98, -243.24, 101.66, -243.73, 100.71, -243.83, 99.49, -243.5, 98.48, -242.86, 98.05],
  [-242.34, 104.6, -242.49, 102.7, -242.91, 102.74, -242.76, 104.63],
  [-240.74, 96.95, -241.94, 96.21, -242.17, 93.61, -241.12, 92.67],
  [-241.2, 91.78, -241.37, 89.89, -241.79, 89.92, -241.62, 91.82],
  [-241.97, 83.18, -242.14, 81.29, -242.56, 81.32, -242.39, 83.22],
  [-244.7, 77.16, -245.39, 76.81, -245.86, 75.83, -245.93, 74.58, -245.58, 73.54, -244.94, 73.12],
  [-244.54, 79.83, -244.66, 77.93, -245.08, 77.96, -244.97, 79.85],
  [-245.17, 69.23, -245.85, 68.88, -246.32, 67.89, -246.4, 66.64, -246.05, 65.61, -245.41, 65.18],
  [-245.01, 71.9, -245.12, 70, -245.54, 70.02, -245.43, 71.92],
  [-245.46, 64.28, -246.15, 63.94, -246.62, 62.95, -246.69, 61.7, -246.34, 60.66, -245.7, 60.24],
  [-245.74, 59.47, -245.85, 57.57, -246.27, 57.59, -246.16, 59.49],
  [-246.22, 51.42, -190.92, 48.12, -190.93, 47.92, -246.23, 51.22],
  [-244.87, 144.35, -245.28, 139.28, -245.48, 139.3, -245.07, 144.37],
  [-245.44, 137.33, -245.9, 131.56, -246.09, 131.58, -245.63, 137.34],
  [-246.05, 129.61, -246.53, 123.7, -246.72, 123.72, -246.25, 129.62],
  [-246.68, 121.75, -246.78, 120.51, -246.98, 120.53, -246.88, 121.76],
  [-246.94, 118.56, -247.38, 112.94, -247.58, 112.96, -247.13, 118.58],
  [-247.54, 110.99, -248.01, 105.08, -248.21, 105.1, -247.74, 111.01],
  [-248.17, 103.13, -248.57, 98.05, -248.77, 98.07, -248.37, 103.14],
  [-248.26, 98.08, -248.76, 92.48, -248.96, 92.5, -248.46, 98.09],
  [-248.94, 90.53, -249.53, 83.88, -249.73, 83.9, -249.13, 90.55],
  [-249.7, 81.93, -249.76, 81.28, -249.96, 81.29, -249.9, 81.95],
  [-249.56, 80.9, -249.6, 80.16, -249.8, 80.17, -249.76, 80.91],
  [-249.72, 78.2, -250.07, 72.22, -250.27, 72.23, -249.92, 78.21],
  [-250.18, 70.27, -250.8, 59.8, -251, 59.81, -250.38, 70.28],
  [-250.92, 57.84, -250.96, 57.1, -251.16, 57.11, -251.12, 57.85],
];

const closed = r => [...r, r[0]];
const shop = { home: 'backbay', ghost: true, open: true, error: [.08, .5, 2.2] };
export const boylstonStores = [
  { name: 'Apple Boylston Street', ...shop, wide: true, height: 20.5, outline: [ALOT], walls: [closed(ALOT)], ghostObstacles: APPLE_OBSTACLES, build: apple },
  { name: 'Tesla, 888 Boylston', ...shop, bare: true, height: BASE, outline: [[at(E, 0, 0), at(E, E.L, 0), at(E, E.L, -13.5), at(E, 0, -13.5)]], build: tesla },
  { name: "Dick's House of Sport", ...shop, wide: true, height: 15.2, outline: [LOT], walls: [closed(LOT), closed([at(N, c(GATE[1]), 0), at(N, c(GATE[0]), 0), at(N, c(GATE[0]), 1.1), at(N, c(GATE[1]), 1.1)])], ghostObstacles: SPORT_OBSTACLES, build: sport },
];

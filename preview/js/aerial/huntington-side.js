import { SURF, circle, inset, rect, tidy, beam, disc, rng } from './kit.js';
import { Glasshouse, rgb } from './glasshouse.js';
import { BRICK, brickTower, glassPyramid, lobby, frame, bar } from './prudential.js';

const PI = Math.PI, P3 = (p, y) => [p[0], y, p[1]];
const steel = '#38403f', white = '#dbe3e0', precast = '#c3b7a2', joint = '#8e8372', silver = '#b4b9b9', stone = '#bcb8ae';
const face = f => [f.n[0], 0, f.n[1]];
const sheet = (k, f, s0, s1, d, y0, y1, c, finish = 0) => k.poly([f.at(s0, d, y0), f.at(s1, d, y0), f.at(s1, d, y1), f.at(s0, d, y1)], c, finish, face(f));

// ---------- the glass skywalk over Huntington Avenue ----------
const SKY = frame([-267.4, 277], [-184.85, 294.2]);
const HALF = 2.2, FLOOR = 5.75, UNDER = 5.05, EAVE = 8.3, RIDGE = 9.3, TOPW = 1.3;
const PAVILIONS = [20.95, 56.3], REACH = 3.7, SHORT = 2.6, DEEP = 3.55;
const far = d => 84.6 - 1.04 * d;
const SKYRING = [[-266.9, 274.8], [-249.5, 278.3], [-248.4, 277.8], [-243.3, 278.8], [-242.5, 280], [-215.3, 285.5], [-214.1, 284.8], [-209, 285.8], [-208.3, 286.9], [-181.9, 292.4], [-187.7, 296], [-209.2, 291.7], [-210.4, 292.4], [-215.5, 291.4], [-216.2, 290.3], [-243.5, 284.7], [-244.6, 285.5], [-249.7, 284.5], [-250.5, 283.1], [-267.9, 279.1]];
const eight = (c, w = 1) => [[-REACH, -HALF], [-SHORT, -DEEP], [SHORT, -DEEP], [REACH, -HALF], [REACH, HALF], [SHORT, DEEP], [-SHORT, DEEP], [-REACH, HALF]].map(([s, d]) => [c + s * w, d * w]);
const pierRing = c => [[-1.5, -.95], [1.5, -.95], [1.5, .95], [-1.5, .95]].map(([s, d]) => { const p = SKY.at(c + s, d, 0); return [p[0], p[2]]; });

function skywalk(k) {
  const near = k.lod === 0, mid = k.lod < 2, T = k.T, f = SKY, G = new Glasshouse(k, 1.05);
  const cream = rgb(T, '#cfc9ba'), lamp = rgb(T, '#fff3d6'), floor = rgb(T, '#a59c8c');
  const M = { metal: true }, up = [0, 1, 0], down = [0, -1, 0];
  const plane = (pts, y, c, n, finish = 0) => k.poly(pts.map(([s, d]) => f.at(s, d, y)), c, finish, n);
  const runs = [[-1, PAVILIONS[0] - REACH], [PAVILIONS[0] + REACH, PAVILIONS[1] - REACH], [PAVILIONS[1] + REACH, null]];
  for (const [a, e] of runs) {
    const end = d => e ?? far(d) + .3;
    const deck = w => [[a, -w], [end(-w), -w], [end(w), w], [a, w]];
    plane(deck(HALF + .12), UNDER, '#8d8f8b', down, SURF.CONCRETE);
    G.room(deck(HALF).map(([s, d]) => f.at(s, d, FLOOR + .02)), floor);
    plane(deck(TOPW + .08), RIDGE + .13, '#c4c8c4', up, SURF.MEMBRANE);
    G.room(deck(TOPW).map(([s, d]) => f.at(s, d, RIDGE - .02)), cream);
    if (mid) for (const d of [-.7, .7]) G.room([[a + .4, d - .09], [end(d) - .4, d - .09], [end(d) - .4, d + .09], [a + .4, d + .09]].map(([s, q]) => f.at(s, q, RIDGE - .05)), lamp);
    for (const w of [-1, 1]) {
      const D = w * HALF, b = end(D), n = [f.n[0] * w, 0, f.n[1] * w], q = (s, d, y) => f.at(s, w * d, y);
      k.poly([q(a, HALF + .12, UNDER), q(b, HALF + .12, UNDER), q(b, HALF + .12, FLOOR - .05), q(a, HALF + .12, FLOOR - .05)], '#a7a9a4', SURF.CONCRETE, n);
      k.poly([q(a, HALF - .05, FLOOR - .05), q(b, HALF - .05, FLOOR - .05), q(b, HALF + .12, FLOOR - .05), q(a, HALF + .12, FLOOR - .05)], '#b4b6b1', SURF.CONCRETE, up);
      G.pane([q(a, HALF, FLOOR), q(b, HALF, FLOOR), q(b, HALF, EAVE), q(a, HALF, EAVE)], 'clear');
      G.pane([q(a, HALF, EAVE), q(b, HALF, EAVE), q(b, TOPW, RIDGE), q(a, TOPW, RIDGE)], 'roof');
      k.poly([q(a, TOPW, RIDGE - .02), q(b, TOPW, RIDGE - .02), q(b, TOPW + .08, RIDGE + .13), q(a, TOPW + .08, RIDGE + .13)], '#b2b6b3', 0, n);
      const run = (d, y, t) => beam(k, q(a, d, y), q(b, d, y), t, steel, M);
      run(HALF + .02, FLOOR + .02, .16); run(HALF + .02, EAVE, .17);
      if (!mid) continue;
      run(HALF + .02, FLOOR + .92, .07); run(TOPW + .04, RIDGE, .1);
      const L = b - a, bays = Math.max(1, Math.round(L / 2.9)), step = L / bays;
      for (let i = 0; i <= bays; i++) {
        const s = a + step * i;
        beam(k, q(s, HALF + .02, FLOOR), q(s, HALF + .02, EAVE), .13, steel, M);
        beam(k, q(s, HALF + .02, EAVE), q(s, TOPW + .02, RIDGE + .02), .09, steel, M);
        if (i === bays) break;
        if (near) beam(k, q(s + step / 2, HALF + .02, EAVE), q(s + step / 2, TOPW + .02, RIDGE + .02), .06, steel, M);
        const [y0, y1] = i % 2 ? [EAVE - .12, FLOOR + .12] : [FLOOR + .12, EAVE - .12];
        beam(k, q(s, HALF - .24, y0), q(s + step, HALF - .24, y1), .15, white);
        if (near) beam(k, q(s, HALF - .24, FLOOR), q(s, HALF - .24, EAVE), .1, white);
      }
      if (near) { beam(k, q(a, HALF - .24, FLOOR + .1), q(b, HALF - .24, FLOOR + .1), .13, white); beam(k, q(a, HALF - .24, EAVE - .1), q(b, HALF - .24, EAVE - .1), .13, white); }
    }
  }
  for (const c of PAVILIONS) {
    const O = eight(c), I = eight(c, .2), H = 9, Y = 12.3, W = eight(c, 1.035);
    plane(W, UNDER, '#8d8f8b', down, SURF.CONCRETE);
    G.room(O.map(([s, d]) => f.at(s, d, FLOOR + .02)), floor);
    O.forEach((p, i) => {
      const j = (i + 1) % 8, q = O[j], [u, v] = [W[i], W[j]], [a, b] = [I[i], I[j]], m = [(p[0] + q[0]) / 2 - c, (p[1] + q[1]) / 2], n = [f.u[0] * m[0] + f.n[0] * m[1], 0, f.u[1] * m[0] + f.n[1] * m[1]], open = i === 3 || i === 7;
      k.poly([f.at(...u, UNDER), f.at(...v, UNDER), f.at(...v, FLOOR - .05), f.at(...u, FLOOR - .05)], '#a7a9a4', SURF.CONCRETE, n);
      k.poly([f.at(...p, FLOOR - .05), f.at(...q, FLOOR - .05), f.at(...v, FLOOR - .05), f.at(...u, FLOOR - .05)], '#b4b6b1', SURF.CONCRETE, up);
      if (!open) G.pane([f.at(...p, FLOOR), f.at(...q, FLOOR), f.at(...q, H), f.at(...p, H)], 'clear');
      else G.pane([f.at(...p, RIDGE - .3), f.at(...q, RIDGE - .3), f.at(...q, H), f.at(...p, H)].map((r, z) => z < 2 ? [r[0], EAVE, r[2]] : r), 'clear');
      G.pane([f.at(...p, H), f.at(...q, H), f.at(...b, Y), f.at(...a, Y)], 'roof');
      beam(k, f.at(...p, FLOOR - .05), f.at(...p, H), .19, steel, M);
      beam(k, f.at(...p, H), f.at(...q, H), .2, steel, M);
      beam(k, f.at(...p, H), f.at(...a, Y), .14, steel, M);
      if (!mid) return;
      const mix = t => [p, q].map((e, z) => { const g = z ? b : a; return f.at(e[0] + (g[0] - e[0]) * t, e[1] + (g[1] - e[1]) * t, H + (Y - H) * t); });
      beam(k, ...mix(.36), .07, steel, M); beam(k, ...mix(.7), .07, steel, M);
      if (!open) { beam(k, f.at(...p, FLOOR + .02), f.at(...q, FLOOR + .02), .14, steel, M); beam(k, f.at(...p, FLOOR + .92), f.at(...q, FLOOR + .92), .07, steel, M); beam(k, f.at(...p, EAVE), f.at(...q, EAVE), .08, steel, M); }
      if (near && !open && Math.abs(p[0] - q[0]) > 3) for (const t of [1 / 3, 2 / 3]) { const e = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], g = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; beam(k, f.at(...e, FLOOR), f.at(...e, H), .08, steel, M); beam(k, f.at(...e, H), f.at(...g, Y), .06, steel, M); }
      if (near) beam(k, f.at(p[0] + (c - p[0]) * .06, p[1] * .94, H - .25), f.at(c + (p[0] - c) * .1, p[1] * .1, H + .55), .11, white);
    });
    const [x, , z] = f.at(c, 0, 0), spin = f.rot + PI / 8;
    if (near) k.cyl(x, z, .3, .3, H + .4, H + .7, white, { seg: 10 });
    k.cyl(x, z, .98, .98, Y - .06, Y + .16, steel, { seg: 16, metal: true });
    const cage = circle(x, z, .74, 8, .74, spin);
    for (const [i, p] of cage.entries()) { const q = cage[(i + 1) % 8]; G.pane([P3(p, Y + .1), P3(q, Y + .1), P3(q, Y + 1.45), P3(p, Y + 1.45)], 'silver'); if (mid) k.box(p[0], p[1], .13, .13, Y + .1, Y + 1.45, steel, { rot: spin }); }
    k.cyl(x, z, 1.02, 1.02, Y + 1.45, Y + 1.6, steel, { seg: 16, metal: true });
    k.cyl(x, z, 1.0, .02, Y + 1.6, Y + 2.7, '#4a5452', { seg: 16, metal: true });
    const R = pierRing(c);
    k.prism(R, 0, UNDER, { wall: '#a39d92', finish: SURF.CONCRETE, blank: true }, false);
    k.prism(inset(R, -.55), UNDER - .55, UNDER, { wall: '#96918a', finish: SURF.CONCRETE, blank: true }, false);
    k.cap(inset(R, -.55), UNDER - .55, '#7d7973', SURF.CONCRETE, true);
    if (mid) {
      for (const [x1, z1] of R) k.box(x1, z1, .2, .2, 0, UNDER - .55, '#7a3a33', { rot: f.rot });
      for (const y of [.02, 2.25]) k.prism(inset(R, -.07), y, y + .16, '#7a3a33', false);
    }
  }
  G.finish();
}

// ---------- the bridge over Ring Road and the arcade behind the Mandarin ----------
const RB = frame([-269.55, 90.9], [-241.25, 88.75]), RW = 3.65;
const BRIDGE = [[-248.4, 93], [-269.2, 94.6], [-269.8, 87], [-248.9, 85.6]], STUB = [[-249.1, 83.5], [-249.4, 79.2], [-245.9, 78.9], [-245.4, 85.2], [-241.7, 85], [-241.1, 92.5], [-248.4, 93]], TOWER = [[-249.4, 79.2], [-245.9, 78.9], [-245.4, 85.2], [-249, 85.5]];
const ROOFY = 9.6;
function ringRoad(k) {
  const near = k.lod === 0, mid = k.lod < 2, T = k.T, f = RB, G = new Glasshouse(k, 1), L = f.L, pale = '#cbc5b6';
  const cast = { wall: pale, finish: SURF.NONE, blank: true }, q = (w, s, d, y) => f.at(s, d * w, y);
  k.poly([f.at(0, -RW, 4.7), f.at(L, -RW, 4.7), f.at(L, RW, 4.7), f.at(0, RW, 4.7)], '#98948a', SURF.CONCRETE, [0, -1, 0]);
  if (near) for (let s = 2.3; s < L - 1; s += 4.65) { bar(k, f, s - .22, s + .22, -RW + .1, RW - .1, 4.4, 4.72, '#a29d92', { bottom: true }); }
  G.room([[0, -RW], [L, -RW], [L, RW], [0, RW]].map(([s, d]) => f.at(s, d * .97, 5.32)), rgb(T, '#a79c88'));
  G.room([[0, -RW], [L, -RW], [L, RW], [0, RW]].map(([s, d]) => f.at(s, d * .97, 8.55)), rgb(T, '#d3cdbd'));
  if (mid) for (const d of [-1.5, 1.5]) G.room([[.5, d - .12], [L - .5, d - .12], [L - .5, d + .12], [.5, d + .12]].map(([s, e]) => f.at(s, e, 8.52)), rgb(T, '#fff0cf'));
  k.poly([f.at(0, -RW, ROOFY - .5), f.at(L, -RW, ROOFY - .5), f.at(L, RW, ROOFY - .5), f.at(0, RW, ROOFY - .5)], '#55595a', SURF.MEMBRANE, [0, 1, 0]);
  for (const w of [-1, 1]) {
    const n = [f.n[0] * w, 0, f.n[1] * w], strip = (d, y0, y1, c, m = n) => k.poly([q(w, 0, d, y0), q(w, L, d, y0), q(w, L, d, y1), q(w, 0, d, y1)], c, 0, m);
    const flat = (d0, d1, y, c, m = [0, 1, 0]) => k.poly([q(w, 0, d0, y), q(w, L, d0, y), q(w, L, d1, y), q(w, 0, d1, y)], c, 0, m);
    strip(RW, 4.7, 6.15, pale); flat(RW - .3, RW, 6.15, '#d5cfc1'); strip(RW - .3, 5.3, 6.15, '#b7b1a2', n.map(v => -v));
    strip(RW, 8.55, ROOFY, pale); flat(RW - .35, RW, ROOFY, '#d9d4c7'); flat(RW - .3, RW, 8.55, '#a8a293', [0, -1, 0]); strip(RW - .35, ROOFY - .5, ROOFY, '#a9a393', n.map(v => -v));
    G.pane([q(w, 0, RW - .16, 6.15), q(w, L, RW - .16, 6.15), q(w, L, RW - .16, 8.55), q(w, 0, RW - .16, 8.55)], 'clear');
    if (!mid) continue;
    const bays = Math.round(L / 4.65), st = L / bays;
    for (let i = 0; i <= bays; i++) {
      const s = Math.min(L - .3, Math.max(.3, i * st)), d = [w > 0 ? RW - .4 : -RW - .12, w > 0 ? RW + .12 : -RW + .4];
      bar(k, f, s - .3, s + .3, ...d, 4.62, ROOFY + .08, '#d3cdbf', { bottom: true });
      if (i < bays && near) for (const t of [.25, .5, .75]) beam(k, q(w, i * st + st * t, RW - .14, 6.15), q(w, i * st + st * t, RW - .14, 8.55), .08, steel, { metal: true });
    }
    beam(k, q(w, 0, RW - .14, 6.2), q(w, L, RW - .14, 6.2), .1, steel, { metal: true });
    beam(k, q(w, 0, RW - .14, 8.5), q(w, L, RW - .14, 8.5), .1, steel, { metal: true });
    if (near) { beam(k, q(w, 0, RW - .14, 6.95), q(w, L, RW - .14, 6.95), .06, steel, { metal: true }); strip(RW + .012, 5.38, 5.42, joint); strip(RW + .012, 9.1, 9.13, joint); }
  }
  for (const d of [-2.7, 2.7]) bar(k, f, 20.6, 21.7, d - .55, d + .55, 0, 4.7, '#bdb6a7');
  if (near) k.bulbs([5, 11, 17].flatMap(s => [-1.8, 1.8].map(d => [...f.at(s, d, 4.62), '#ffe9c4'])), .13, 1.6);

  k.prism(TOWER, 0, 11, cast, false);
  k.roof(TOWER, 11, { floor: '#6c6e6b', wall: pale, height: .5, thick: .3 });
  const t = tidy(TOWER);
  t.forEach((p, i) => {
    const e = frame(p, t[(i + 1) % 4]);
    if (mid) for (const y of [2.75, 5.5, 8.25]) sheet(k, e, 0, e.L, .012, y, y + .035, joint);
    if (e.n[1] > .8) return;
    for (const y of [1.0, 6.3]) { const c = e.L / 2; sheet(k, e, c - .95, c + .95, .02, y, y + 1.9, '#252b2e'); if (mid) { bar(k, e, c - 1.05, c - .95, -.05, .09, y - .1, y + 2, '#b9b3a4'); bar(k, e, c + .95, c + 1.05, -.05, .09, y - .1, y + 2, '#b9b3a4'); bar(k, e, c - 1.05, c + 1.05, -.05, .14, y - .12, y, '#d8d3c6'); bar(k, e, c - .03, c + .03, .02, .07, y, y + 1.9, steel); } }
  });
  const slot = frame([-242.3, 82.4], [-245.65, 82.6]);
  k.wall(slot.a, slot.b, 0, 9.6, { wall: steel, glass: '#3f5358', refl: .45, bay: 1.1, floor: 1.6, win: [.9, .92], recess: .08, bars: [0, 0] });
  k.cap([[-245.7, 82.6], [-242.2, 82.4], [-241.7, 85.2], [-245.4, 85.4]], 9.6, '#5d6060');
  G.finish();
}

const ARCADE = [[-374.7, 112.7], [-387.2, 113.6], [-388.7, 93.9], [-269.9, 85.2], [-269.1, 96.1], [-338.2, 100.8], [-350.5, 101.7], [-350.6, 100.4], [-371.4, 101.6], [-371.3, 102.6], [-375.3, 102.9]];
const SKYLIGHTS = [[-329.4, 94.3], [-320.4, 93.7], [-311.4, 93], [-302.4, 92.4], [-293.4, 91.7], [-284.4, 91.1], [-275.4, 90.5]];
function arcade(k) {
  const mid = k.lod < 2, near = k.lod === 0, r = tidy(ARCADE), pale = '#cbc5b6';
  r.forEach((p, i) => { const q = r[(i + 1) % r.length], f = frame(p, q); if (f.n[1] < -.9) return k.wall(p, q, 0, ROOFY, pale); if (f.L < 9) return k.wall(p, q, 0, ROOFY, { wall: pale, blank: true }); lobby(k, f, { y1: ROOFY, pale, bay: 5.75, doors: f.n[1] > .9 ? [2, 5, 9] : [1], ground: 4.4 }); });
  k.roof(ARCADE, ROOFY, { floor: '#5b5f60', wall: pale, height: .45, thick: .35 });
  const turn = Math.atan2(-8.7, 118.8);
  for (const [x, z] of SKYLIGHTS) {
    const R = rect(x, z, 6.4, 6.4, turn);
    k.prism(R, ROOFY, ROOFY + .5, '#c9ccc9', false);
    glassPyramid(k, inset(R, .12), ROOFY + .5, ROOFY + 2.5, { bands: [.35, .7] });
    if (near) for (const s of [-1, 1]) k.box(x + 4.5, z + s * 3.4, .5, .5, ROOFY, ROOFY + .5, '#a7aaa6');
  }
  if (mid) k.box(-380, 105, 5, 7, ROOFY, ROOFY + 2, '#9fa19c', { rot: turn });
}

// ---------- Star Market, 53 Huntington ----------
const DRUM = [-223.3, 253.9], DR = 9.35, DTOP = 10.6, ROOF_S = 7.4;
const LOT = [[-232.6, 248.3], [-233.2, 196.7], [-171.5, 191.8], [-172.5, 171.4], [-147.8, 169.3], [-144.2, 214.3], [-214.6, 258.1], [-216.3, 261.1], [-219.9, 263.5], [-223.2, 264.3], [-228.7, 263], [-232.3, 259.7], [-233.9, 256.4], [-233.6, 250.5]];
const LOW = [[-232.6, 253], [-233.2, 196.7], [-171.5, 191.8], [-172.5, 171.4], [-147.8, 169.3], [-144.2, 214.3], [-214.6, 258.1], [-222, 254.5]];
const HF = frame([-214.6, 258.1], [-144.2, 214.3]), RF = frame([-233.2, 196.7], [-232.6, 253]), EF = frame([-144.2, 214.3], [-147.8, 169.3]);
const PLANTERS = [[4, 9.5], [13.2, 18], [22, 27.5], [40.5, 45.5], [49.5, 54.5], [58.5, 63.5], [67.5, 73]];
const TRELLIS = [[-202.7, 246.7], [-203.4, 228.6], [-186, 227.4], [-186.6, 218.6], [-168.2, 217.2], [-168.8, 208.2], [-147.4, 206.7], [-146.8, 212.4]];
const starSign = (c, w, h) => {
  c.clearRect(0, 0, w, h); c.fillStyle = '#f7f5ee'; c.beginPath(); c.arc(w / 2, h / 2, w * .485, 0, 2 * PI); c.fill();
  c.strokeStyle = '#1f5fae'; c.lineWidth = w * .05; c.beginPath(); c.arc(w / 2, h / 2, w * .44, 0, 2 * PI); c.stroke();
  c.fillStyle = '#1f5fae'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${Math.round(w * .3)}px Arial, sans-serif`; c.fillText('star', w * .44, h * .43);
  c.font = `bold ${Math.round(w * .13)}px Arial, sans-serif`; c.fillText('market', w * .5, h * .65);
  c.fillStyle = '#f2b51f'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = w * (i % 2 ? .035 : .085), a = i / 10 * 2 * PI - PI / 2; c.lineTo(w * .76 + Math.cos(a) * r, h * .38 + Math.sin(a) * r); } c.fill();
};
const wordSign = (text, ink, font = 'Arial, sans-serif') => (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${Math.round(h * .78)}px ${font}`; c.fillText(text, w / 2, h * .54, w * .97); };

function precastWall(k, f, y1, { bay = 9.1, first = 2.1, glazed = 4.9, awn = null, doors = [] } = {}) {
  const near = k.lod === 0, mid = k.lod < 2, n = Math.floor((f.L - first) / bay);
  const holes = Array.from({ length: n }, (_, i) => [first + i * bay + 1.6, first + i * bay + 1.6 + glazed]);
  let s = 0;
  for (const [a, b] of holes) { sheet(k, f, s, a, 0, 0, y1, precast); sheet(k, f, a, b, 0, 6.35, y1, precast); s = b; }
  sheet(k, f, s, f.L, 0, 0, y1, precast);
  holes.forEach(([a, b], i) => {
    const A = f.at(a, -.5, 0), B = f.at(b, -.5, 0), c = (a + b) / 2, w = b - a;
    k.wall([A[0], A[2]], [B[0], B[2]], 0, 6.35, { wall: '#6f7472', glass: '#33424a', refl: .38, bay: w / 3, floor: 2.12, win: [.93, .93], recess: .1, bars: [0, 0] });
    for (const [e, m] of [[a, 1], [b, -1]]) k.poly([f.at(e, -.5, 0), f.at(e, 0, 0), f.at(e, 0, 6.35), f.at(e, -.5, 6.35)], '#aa9f8b', 0, [f.u[0] * m, 0, f.u[1] * m]);
    k.poly([f.at(a, -.5, 6.35), f.at(b, -.5, 6.35), f.at(b, 0, 6.35), f.at(a, 0, 6.35)], '#93897a', 0, [0, -1, 0]);
    if (!mid) return;
    bar(k, f, c - 1.75, c + 1.75, -.5, .55, 0, 4.15, '#3b4a50', { metal: true });
    for (const t of [-1.75, -.58, .58, 1.75]) bar(k, f, c + t - .06, c + t + .06, .5, .63, 0, 4.2, silver, { metal: true });
    for (const y of [.1, 2.9, 4.1]) bar(k, f, c - 1.75, c + 1.75, .52, .61, y, y + .1, silver, { metal: true });
    bar(k, f, c - 2.1, c + 2.1, -.5, 1.0, 4.25, 4.5, silver, { bottom: true });
    if (near) for (let y = 5.35; y < 6.3; y += .19) bar(k, f, a + .05, b - .05, -.42, -.18, y, y + .07, '#8c908e');
    if (doors.includes(i)) { sheet(k, f, c - .52, c + .52, .645, .1, 2.86, '#4d6068'); bar(k, f, c - .02, c + .02, .64, .7, .1, 2.86, steel); for (const t of [-.12, .12]) bar(k, f, c + t - .02, c + t + .02, .66, .74, .9, 1.4, '#d2d5d3', { metal: true }); }
    if (awn) { const y0 = 4.0, y1 = 4.95; k.poly([f.at(a - .2, 1.9, y0), f.at(b + .2, 1.9, y0), f.at(b + .2, .04, y1), f.at(a - .2, .04, y1)], awn, 0, [f.n[0], 1.8, f.n[1]]); k.poly([f.at(a - .2, 1.9, y0 - .28), f.at(b + .2, 1.9, y0 - .28), f.at(b + .2, 1.9, y0), f.at(a - .2, 1.9, y0)], awn, 0, face(f)); k.poly([f.at(a - .2, 1.88, y0 - .02), f.at(b + .2, 1.88, y0 - .02), f.at(b + .2, .04, y1 - .02), f.at(a - .2, .04, y1 - .02)], '#174c36', 0, [-f.n[0], -1.8, -f.n[1]]); }
  });
  if (mid) for (let i = 0; i <= n; i++) {
    const c = first + i * bay - .35;
    if (c > f.L - 1) break;
    bar(k, f, c - .75, c + .75, -.05, .26, 0, 6.75, '#cabfa9');
    if (near) for (let y = 1.3; y < 6.6; y += 1.3) sheet(k, f, c - .75, c + .75, .272, y, y + .045, joint);
  }
  if (mid) for (let y = 1.3; y < y1 - .2; y += 1.3) { let a = 0; for (const [p, q] of [...holes, [f.L, f.L]]) { sheet(k, f, a, p, .012, y, y + .045, joint); a = q; } }
  if (mid) bar(k, f, 0, f.L, -.3, .16, y1 - .35, y1 + .12, '#d0c6b1', { bottom: true });
}
function tree(k, x, z, y, h) { k.box(x, z, 1.5, 1.5, y, y + .55, '#aca79b'); k.cyl(x, z, .07, .06, y + .5, y + h * .55, '#4b3b2d', { seg: 5 }); k.dome(x, z, h * .28, y + h * .62, h * .36, '#4f6b34', { seg: 10, rings: 4, finish: SURF.SHRUB }); k.cyl(x, z, h * .1, h * .28, y + h * .42, y + h * .62, '#486230', { seg: 10, cap: false, finish: SURF.SHRUB }); }

function market(k) {
  const near = k.lod === 0, mid = k.lod < 2, T = k.T;
  precastWall(k, HF, ROOF_S, { doors: [0, 4] });
  precastWall(k, RF, ROOF_S, { bay: 8.2, first: 1.2, glazed: 4.6, awn: '#1f6b4a', doors: [2] });
  const rest = tidy(LOW);
  rest.forEach((p, i) => { const q = rest[(i + 1) % rest.length], f = frame(p, q); if (f.L < 11 && p[0] < -210) return; if ([HF, RF].some(g => g.n[0] * f.n[0] + g.n[1] * f.n[1] > .98) && f.L > 40) return; k.wall(p, q, 0, ROOF_S, precast); if (mid) for (let y = 1.3; y < ROOF_S; y += 1.3) sheet(k, f, 0, f.L, .012, y, y + .045, joint); });
  if (mid) for (let s = 5; s < EF.L - 4; s += 7.5) { sheet(k, EF, s, s + 3.6, .02, 3.2, 5.7, '#3b4246'); if (near) for (let y = 3.3; y < 5.6; y += .3) bar(k, EF, s, s + 3.6, .02, .1, y, y + .1, '#8f938f'); }
  k.roof(LOW, ROOF_S, { floor: '#7b7d79', wall: precast, height: .75, thick: .35 });
  if (mid) {
    const D = frame([-228.5, 199.5], [-176, 195.4]), top = ROOF_S + .05;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const a = D.at(1 + i * 9, 3 + j * 9.2, 0), b = D.at(8.6 + i * 9, 10.8 + j * 9.2, 0), c = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2]; if (c[1] > 262 + (c[0] + 214) * -.62 - 17 || Math.hypot(c[0] - DRUM[0], c[1] - DRUM[1]) < 16) continue; const R = [[1, 3], [8.6, 3], [8.6, 10.8], [1, 10.8]].map(([s, d]) => { const p = D.at(s + i * 9, d + j * 9.2, 0); return [p[0], p[2]]; }); k.cap(R, top, '#b9b7ac', SURF.CONCRETE); }
    if (near) for (let i = 0; i < 6; i++) for (const d of [7, 16.2]) { if (d > 10 && i > 4) continue; const p = D.at(4 + i * 9, d, 0); tree(k, p[0], p[2], ROOF_S, 3.4); }
    k.box(-207.5, 207.5, 9, 6, ROOF_S, ROOF_S + 2.6, '#b7b5ac', { rot: -.08 }); k.box(-207.5, 207.5, 7.6, 4.6, ROOF_S + 2.6, ROOF_S + 2.9, '#8f918d', { rot: -.08 });
    const lawn = circle(-158.8, 192.5, 7.6, 24, 9.4); k.cap(lawn, top, '#cfc8ba', SURF.PAVING); k.cap(circle(-158.8, 192.5, 5, 24, 6.6), top + .06, '#5d7a3d', SURF.GRASS);
    const t = tidy(TRELLIS), y = ROOF_S + 2.9;
    t.forEach((p, i) => { const q = t[(i + 1) % t.length]; beam(k, P3(p, y), P3(q, y), .42, white); k.box(p[0], p[1], .3, .3, ROOF_S, y, white); });
    const L = 72, g = near ? 1.5 : 4.5;
    for (let s = 3; s < L; s += g) {
      const a = [HF.at(12 + s, -.8, 0), HF.at(12 + s, -26, 0)].map(p => [p[0], p[2]]), hit = [];
      for (let i = 0; i < t.length; i++) { const p = t[i], q = t[(i + 1) % t.length], r = [a[1][0] - a[0][0], a[1][1] - a[0][1]], e = [q[0] - p[0], q[1] - p[1]], x = r[0] * e[1] - r[1] * e[0]; if (Math.abs(x) < 1e-6) continue; const u = ((p[0] - a[0][0]) * e[1] - (p[1] - a[0][1]) * e[0]) / x, v = ((p[0] - a[0][0]) * r[1] - (p[1] - a[0][1]) * r[0]) / x; if (v >= 0 && v <= 1 && u >= 0 && u <= 1) hit.push(u); }
      hit.sort((m, n) => m - n);
      for (let i = 0; i + 1 < hit.length; i += 2) beam(k, [a[0][0] + (a[1][0] - a[0][0]) * hit[i], y, a[0][1] + (a[1][1] - a[0][1]) * hit[i]], [a[0][0] + (a[1][0] - a[0][0]) * hit[i + 1], y, a[0][1] + (a[1][1] - a[0][1]) * hit[i + 1]], .1, white);
    }
    const S = frame([-203, 247.6], [-147.2, 212.9]);
    k.wall(S.a, S.b, ROOF_S, ROOF_S + 2.5, { wall: '#aeb4b4', glass: '#3a4b53', refl: .4, bay: 2.4, floor: 2.5, win: [.92, .6], recess: .1, bars: [0, 0] });
  }

  const G = new Glasshouse(k, 1.1), N = near ? 32 : 20, ring = circle(...DRUM, DR, N), cols = near ? 32 : 16;
  const warm = rgb(T, '#d8c9a6'), wood = rgb(T, '#7c5a3a'), pale = rgb(T, '#ece4d2');
  G.room(circle(...DRUM, DR - .1, N).map(p => P3(p, .12)), rgb(T, '#b8ab95'));
  G.room(circle(...DRUM, DR - .1, N).map(p => P3(p, DTOP - 1.7)), pale);
  const core = circle(...DRUM, 3.7, 14);
  core.forEach((p, i) => { const q = core[(i + 1) % 14]; G.room([P3(p, .1), P3(q, .1), P3(q, DTOP - 1.7), P3(p, DTOP - 1.7)], warm.map(v => v * (.8 + .2 * Math.sin(i)))); });
  if (near) { for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI + .2; G.crate(DRUM[0] + Math.cos(a) * 6.6, DRUM[1] + Math.sin(a) * 6.6, 2.1, .8, .12, i % 3 ? 1.15 : 1.9, [wood, rgb(T, '#5f8a3b'), rgb(T, '#b5452f'), rgb(T, '#d59a2c')][i % 4], { rot: a + PI / 2, top: rgb(T, ['#c94f33', '#7da144', '#e0b040', '#d8d0bc'][i % 4]) }); } }
  ring.forEach((p, i) => { const q = ring[(i + 1) % N]; G.pane([P3(p, .25), P3(q, .25), P3(q, DTOP - 1.5), P3(p, DTOP - 1.5)], 'shop'); });
  const hoop = (r, y0, y1, c, o = {}) => k.cyl(...DRUM, r, r, y0, y1, c, { seg: 48, cap: false, ...o });
  hoop(DR + .05, 0, .3, '#8f8b82');
  for (const y of [2.35, 4.55, 6.75]) hoop(DR + .05, y, y + .11, silver, { metal: true });
  if (mid) for (let i = 0; i < cols; i++) { const a = (i + .5) / cols * 2 * PI; k.box(DRUM[0] + Math.cos(a) * (DR + .02), DRUM[1] + Math.sin(a) * (DR + .02), i % 4 ? .12 : .26, .12, .25, DTOP - 1.5, silver, { rot: a, metal: true }); }
  const disk = (r0, r1, y, c, down) => { const m = 48, A = circle(...DRUM, r0, m), B = circle(...DRUM, r1, m); A.forEach((p, i) => { const j = (i + 1) % m; k.poly([P3(p, y), P3(A[j], y), P3(B[j], y), P3(B[i], y)], c, 0, [0, down ? -1 : 1, 0]); }); };
  disk(DR, DR + 1.35, 4.52, '#8d9393', true); disk(DR, DR + 1.35, 4.64, '#c0c5c4'); hoop(DR + 1.35, 4.52, 4.64, '#c0c5c4');
  hoop(DR + .12, DTOP - 1.5, DTOP - .45, '#c3c7c6'); hoop(DR + .14, DTOP - 1.0, DTOP - .96, '#878d8d');
  const eave = [[DR + .1, DTOP - .45], [DR + 1.5, DTOP - .1], [DR + 1.62, DTOP + .22], [DR + 1.2, DTOP + .3]], M = near ? 48 : 24;
  for (let e = 0; e < 3; e++) for (let i = 0; i < M; i++) { const [a, b] = [i / M * 2 * PI, (i + 1) / M * 2 * PI], m = (a + b) / 2, P = (t, [r, y]) => [DRUM[0] + Math.cos(t) * r, y, DRUM[1] + Math.sin(t) * r], [p, q] = [eave[e], eave[e + 1]], dy = q[1] - p[1], dr = q[0] - p[0]; k.poly([P(a, p), P(b, p), P(b, q), P(a, q)], ['#a9aeae', '#c9cdcc', '#c9cdcc'][e], 0, [Math.cos(m) * dy, -dr, Math.sin(m) * dy]); }
  k.cap(circle(...DRUM, DR + 1.2, 40), DTOP + .3, '#777a77', SURF.MEMBRANE);
  G.finish();

  if (near) {
    const spots = k.mobile ? [30.6] : [11.4, 30.6, 57];
    for (const s of spots) { bar(k, HF, s - .04, s + .04, .2, 1.05, 5.0, 5.1, steel); const p = HF.at(s, 1.15, 5.15); for (const d of [-1, 1]) { const n = [HF.u[0] * d, HF.u[1] * d]; disc(k, p[0] + n[0] * .1, p[1], p[2] + n[1] * .1, .82, n, '#1f5fae', { seg: 24 }); k.sign(p[0] + n[0] * .13, p[1], p[2] + n[1] * .13, 1.6, 1.6, n, starSign, { glow: .3, px: 256 }); } }
    const at = (t, y) => [DRUM[0] + Math.cos(t) * (DR + .22), y, DRUM[1] + Math.sin(t) * (DR + .22)];
    for (const t of [2.55, .75]) k.sign(...at(t, 5.65), 2.7, .85, [Math.cos(t), Math.sin(t)], wordSign('star market', '#f4f6f4'), { glow: .5, px: 512 });
  }
  if (mid) {
    PLANTERS.forEach(([a, b], i) => {
      bar(k, HF, a, b, .75, 2.05, 0, .62, '#9d978d', { finish: SURF.GRANITE }); bar(k, HF, a + .15, b - .15, .9, 1.9, .62, .68, '#4d3d2e');
      if (!near) return;
      for (let s = a + .55, j = 0; s < b - .3; s += .95, j++) { const p = HF.at(s, 1.4, 0), tall = j % 4 === 0; if (tall) k.box(p[0], p[2], .85, .75, .66, 2.35, '#3f5a30', { rot: HF.rot, finish: SURF.SHRUB }); else k.dome(p[0], p[2], .5, .66, .55, ['#8b9a45', '#6b8239', '#a08a3d'][(i + j) % 3], { seg: 8, rings: 3, finish: SURF.SHRUB }); }
    });
    if (near) for (const s of [11.3, 29.6, 47.5, 65.5]) { const p = HF.at(s, 1.3, 0); k.cyl(p[0], p[2], .3, .33, 0, .95, '#26292a', { seg: 12 }); k.cyl(p[0], p[2], .36, .3, .95, 1.1, '#313536', { seg: 12 }); }
  }
}

// ---------- the brick tower on Huntington Avenue and the pale tower on Exeter Street ----------
const AVALON = [[-228.3, 173.5], [-172.7, 169.5], [-171.5, 191.8], [-226.7, 196]], PLANT = [[-209.9, 174.8], [-190.9, 173.4], [-189.8, 188.6], [-208.7, 190]];
const EXETER = [[-176.7, 114.6], [-173.8, 154], [-149.1, 152.3], [-152, 112.9]];
function exeter(k) {
  const mid = k.lod < 2, near = k.lod === 0, r = tidy(EXETER), pale = '#cfcabd', H = 93;
  const grid = { wall: pale, glass: '#455b66', refl: .32, bay: 3.15, floor: 3.3, win: [.62, .68], recess: .4, bars: [1, 0] }, blue = { wall: '#8fa5ad', glass: '#4d7186', refl: .5, bay: 1.55, floor: 3.3, win: [.93, .8], recess: .06, bars: [0, 0] };
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length], f = frame(p, q), north = f.n[1] < -.9, west = f.n[0] < -.9;
    lobby(k, f, { y1: 6.6, pale: '#c2bcae', bay: 4.1, ground: 5.2, doors: west ? [4, 6] : [2] });
    if (north) k.wall(p, q, 6.6, H, blue);
    else if (west) { const first = p[1] < q[1], c = f.at(first ? 7.2 : f.L - 7.2, 0, 0), C = [c[0], c[2]]; k.wall(p, C, 6.6, H, first ? blue : grid); k.wall(C, q, 6.6, H, first ? grid : blue); }
    else k.wall(p, q, 6.6, H, grid);
    if (mid) for (let y = 6.6 + 3.3 * 6; y < H - 3; y += 3.3 * 7) bar(k, f, 0, f.L, -.05, .22, y - .3, y + .1, '#dad5c9', { bottom: true });
  });
  k.roof(EXETER, H, { floor: '#a9a8a2', wall: pale, height: 1.2, thick: .35 });
  k.prism(inset(EXETER, 5), H, H + 3.7, { wall: '#aeb3b2', glass: '#5b6a70', refl: .3, bay: 2, floor: 3.7, win: [.85, .5], recess: .1, bars: [0, 0] }, '#8b8e8b');
  if (near) for (const [x, z] of [[-166, 126], [-160, 141]]) k.cyl(x, z, 1.3, 1.3, H + 3.7, H + 4.6, '#8f938f', { seg: 14 });
}

// ---------- Porto under the canopy, and the ground between the towers ----------
const POR = frame([-264.95, 157.9], [-266.05, 140.7]);
function porto(k) {
  const near = k.lod === 0, mid = k.lod < 2, f = POR, blue = '#2c4f63';
  if (!mid) return;
  const w = 5.1;
  for (const s of [.4, 4.5, 8.6, 12.7, 16.8]) { bar(k, f, s - .1, s + .1, w - .2, w, 0, 3.05, steel); bar(k, f, s - .08, s + .08, .1, w + .3, 3.05, 3.3, steel, { bottom: true }); }
  bar(k, f, 0, f.L, w - .22, w + .02, 3.05, 3.35, steel, { bottom: true });
  if (near) for (let d = .5; d < w - .3; d += .42) bar(k, f, .1, f.L - .1, d, d + .07, 3.3, 3.42, '#59615f', { bottom: true });
  bar(k, f, 0, f.L, .02, .34, 3.35, 4.25, blue);
  if (near) {
    k.sign(...f.at(f.L / 2, w + .06, 3.72), 4.2, .8, f.n, wordSign('PORTO', '#f4efe2', 'Georgia, serif'), { glow: .45, px: 512 });
    bar(k, f, f.L / 2 - 2.2, f.L / 2 + 2.2, w - .06, w + .02, 3.35, 4.15, blue);
    for (const s of [2.4, 6.5, 10.6, 14.7]) { const p = f.at(s, 3.1, 0); k.cyl(p[0], p[2], .04, .04, 0, .72, steel, { seg: 6 }); k.cyl(p[0], p[2], .42, .42, .72, .76, '#d9d4c6', { seg: 14 }); for (const e of [-.75, .75]) { const c = f.at(s + e, 3.1, 0); k.box(c[0], c[2], .4, .4, .42, .47, '#47606b', { rot: f.rot }); k.box(c[0] + f.u[0] * Math.sign(e) * .19, c[2] + f.u[1] * Math.sign(e) * .19, .06, .4, .47, .88, '#47606b', { rot: f.rot }); for (const [i, j] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) k.box(c[0] + i * .16, c[2] + j * .16, .06, .06, 0, .42, steel); } }
    for (let s = .6; s < f.L; s += 2.3) { const p = f.at(s, w + .55, 0); if (Math.abs(s - f.L / 2) < 1.6) continue; k.box(p[0], p[2], 1.7, .5, 0, .6, '#4c5553', { rot: f.rot }); k.box(p[0], p[2], 1.55, .42, .6, 1.05, '#4a6a36', { rot: f.rot, finish: SURF.SHRUB }); }
    k.bulbs([2.4, 6.5, 10.6, 14.7].map(s => [...f.at(s, 2.6, 2.92), '#ffdca6']), .09, 1.8);
  }
}
const LEAF = ['#4c6a35', '#5a7a3b', '#3f5c2e', '#6b8440', '#557038'];
function shrub(k, x, z, r, h, seed) {
  const R = rng(seed);
  for (let i = 0; i < 6; i++) { const a = i * 2.4 + R() * .8, d = i ? r * (.35 + R() * .4) : 0; k.dome(x + Math.cos(a) * d, z + Math.sin(a) * d, r * (i ? .42 + R() * .22 : .7), .04, h * (i ? .5 + R() * .4 : 1), LEAF[Math.floor(R() * 5)], { rz: r * (i ? .4 + R() * .25 : .62), rot: R() * 3, seg: 7, rings: 3, finish: SURF.SHRUB }); }
}
const PF = frame([-243.6, 172.2], [-177.4, 167.4]), GF = frame([-317, 104.8], [-270.6, 101.9]);
const at2 = (f, s, d) => { const p = f.at(s, d, 0); return [p[0], p[2]]; };
const patch = (k, f, s0, s1, d0, d1, y, c, finish) => k.cap([at2(f, s0, d0), at2(f, s1, d0), at2(f, s1, d1), at2(f, s0, d1)], y, c, finish);
const RAMP = [[[-243, 157.4], [-228.8, 156.4]], [[-228.8, 156.4], [-228.2, 164.6]], [[-228.2, 164.6], [-237, 165.2]]];
const BENCHES = [[18.5, 25], [27, 25], [5, 15.8], [12, 15.8]], HEDGE = [[-267.2, 97.2], [-264.6, 97], [-263.9, 119.8], [-266.4, 120]];
const curb = (k, R, y, w, c) => k.sweep(R, 0, [[w, 0], [w, y], [0, y], [0, 0]], c, { finish: SURF.GRANITE });
function grounds(k) {
  const near = k.lod === 0, mid = k.lod < 2, pale = '#c7bfb0';
  if (!mid) return;
  const ramp = (s, d) => s < 17 && d > -15 && d < -4;
  for (let s = 8.6; s < 64; s += 8.8) for (const [d0, d1] of s < 17 ? [[-26.5, -15.2]] : [[-26.5, -1.2]]) patch(k, PF, s, s + .9, d0, d1, .05, pale, SURF.GRANITE);
  for (let d = -25; d < -1; d += 6.6) for (let s = 1; s < 66; s += 8.8) if (!ramp(s, d)) patch(k, PF, Math.max(1, s - .5), Math.min(66, s + 7.6), d, d + .9, .05, pale, SURF.GRANITE);
  for (const w of RAMP) { const f = frame(...w); bar(k, f, 0, f.L, -.17, .17, 0, .95, '#aca69a', { finish: SURF.CONCRETE }); bar(k, f, -.04, f.L + .04, -.23, .23, .95, 1.05, '#c6c0b3'); }
  const round = circle(-186.3, 156.6, 8.6, 32), fan = [[-242.9, 156.3], [-243.5, 149.3], [-239.4, 150.1], [-234.9, 152.3], [-231.4, 155.8]];
  for (const R of [round, fan]) { curb(k, R, .5, .35, '#b3ada2'); }
  if (near) for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI + .1, r = 6.7 + (i % 2) * .6; if (Math.abs(a - 3.6) < .35) continue; shrub(k, -186.3 + Math.cos(a) * r, 156.6 + Math.sin(a) * r, .8 + (i % 3) * .12, .75 + (i % 4) * .12, 40 + i); }
  if (near) for (const [x, z] of [[-240.5, 152], [-238, 154.4], [-235, 154.7]]) shrub(k, x, z, .9, .9, Math.round(-x * 7));

  const brick = '#a5695a';
  patch(k, GF, 0, 47, 17.2, 27.4, .06, brick, SURF.PAVING);
  patch(k, GF, 20.4, 23.4, -2, 17.2, .06, brick, SURF.PAVING);
  patch(k, GF, 23.4, 47, 12.2, 14.4, .06, brick, SURF.PAVING);
  for (let s = 0; s < 47; s += 7.8) patch(k, GF, s, s + .8, 17.2, 27.4, .09, pale, SURF.GRANITE);
  for (const d of [17.2, 22, 26.6]) for (let s = .8; s < 47; s += 7.8) patch(k, GF, s, Math.min(47, s + 7), d, d + .8, .09, pale, SURF.GRANITE);
  for (const [s0, s1, d0, d1] of [[1.6, 18.6, 1.4, 14.4]]) { const R = [[s0, d0], [s1, d0], [s1, d1], [s0, d1]].map(p => at2(GF, ...p)); curb(k, R, .32, .4, '#c0b9ab'); }
  const wall = (a, b, h = .85) => { const f = frame(a, b); bar(k, f, 0, f.L, -.2, .2, 0, h, stone, { finish: SURF.NONE }); bar(k, f, -.05, f.L + .05, -.27, .27, h, h + .1, '#cdc8bc'); };
  wall([-268.3, 97.2], [-267.4, 120.6]); wall([-267, 131.5], [-266.6, 138.2]);
  curb(k, HEDGE, .4, .25, '#b3ada2');
  const hf = frame([-265.9, 97.6], [-265.1, 119.5]); bar(k, hf, .2, hf.L - .2, -.9, .9, .2, 1.35, '#46632f', { finish: SURF.SHRUB });
  k.sweep(circle(-327.1, 122, 9.6, 36), 0, [[0, 0], [0, .48], [-.6, .48], [-.6, .1]], '#bdb7aa', { finish: SURF.GRANITE });
  if (near) {
    for (const [s, d] of BENCHES) { const p = GF.at(s, d, 0), o = { rot: GF.rot }; for (const t of [-.24, -.08, .08, .24]) { const q = GF.at(s, d + t, 0); k.box(q[0], q[2], 2, .11, .42, .47, '#8a6a45', o); } for (const e of [-.8, .8]) { const q = GF.at(s + e, d, 0); k.box(q[0], q[2], .08, .55, 0, .42, steel, o); } for (const y of [.6, .76]) { const q = GF.at(s, d + (d > 20 ? .32 : -.32), 0); k.box(q[0], q[2], 2, .06, y, y + .1, '#8a6a45', o); } }
    for (let i = 0; i < 9; i++) { const p = GF.at(25.5 + i * 2.4, 11 - (i % 2) * .5, 0); shrub(k, p[0], p[2], .8 + (i % 3) * .14, .7 + (i % 4) * .13, 80 + i); }
  }
}

const ERR = [.2, 1, 3.5], home = 'backbay';
const block = (f, s0, s1, d0, d1) => [at2(f, s0, d0), at2(f, s1, d0), at2(f, s1, d1), at2(f, s0, d1), at2(f, s0, d0)];
export const huntingtonSide = [
  { name: 'Huntington Avenue skywalk', home, clear: true, height: 15, open: true, outline: [SKYRING], error: [.12, .7, 3], walls: PAVILIONS.map(c => [...pierRing(c), pierRing(c)[0]]), build: skywalk },
  { name: 'Ring Road bridge', home, height: 11, open: true, outline: [BRIDGE, STUB], error: ERR, walls: [[...TOWER, TOWER[0]], block(RB, 20.6, 21.7, -3.25, -2.15), block(RB, 20.6, 21.7, 2.15, 3.25)], build: ringRoad },
  { name: 'Prudential garden arcade', home, height: 13, outline: [ARCADE], error: ERR, build: arcade },
  { name: 'Star Market', home, clear: true, height: 12, outline: [LOT], error: ERR, walls: PLANTERS.map(([a, b]) => block(HF, a, b, .75, 2.05)), build: market },
  { name: 'Avalon at Prudential Center', home, height: 100, outline: [AVALON], error: [.25, 1.2, 4], build: k => brickTower(k, AVALON, PLANT, 89.9, 6.5) },
  { name: '77 Exeter', home, height: 98, outline: [EXETER], error: [.25, 1.2, 4], build: exeter },
  { name: 'Porto', home, height: 5, open: true, outline: [[[-266, 140.8], [-260.7, 140.6], [-259.4, 157.7], [-264.9, 157.9]]], error: [.15, 1, 3], build: porto },
  { name: 'Ring Road gardens', home, height: 2, open: true, bare: true, outline: [[[-337, 97], [-178, 97], [-178, 172], [-337, 172]]], error: [.15, .9, 3], walls: [block(frame([-268.3, 97.2], [-267.4, 120.6]), 0, 23.4, -.2, .2), HEDGE, ...RAMP.map(w => block(frame(...w), 0, frame(...w).L, -.17, .17))], build: grounds },
];

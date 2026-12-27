import { SURF, PROFILE, obb, tidy } from './kit.js';

const OUTLINE = [[263.5, 109.6], [260.6, 98.6], [259.5, 98.8], [254.5, 79.6], [255.5, 79.3], [252.5, 68.0], [276.6, 61.7], [279.6, 73.1], [280.6, 72.8], [285.7, 92.0], [284.6, 92.3], [287.5, 103.3]];
const BODY = [[280.6, 72.8], [254.5, 79.6], [259.5, 98.8], [285.7, 92.0]];
const STONE = '#d2cdc1', PALE = '#ded9cd', SHADE = '#b8b3a7', DARK = '#23282b', BRONZE = '#35584b', COPPER = '#6fae98';
const FACES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const WINGS = { u: 9.45, v: 10.65, open: 4.65 };

const clockFace = (ctx, W) => {
  const c = W / 2, r = c - 2, turn = (a, d) => [c + Math.sin(a) * d, c - Math.cos(a) * d];
  const disc = (d, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(c, c, d, 0, 7); ctx.fill(); };
  disc(r, '#cfc9bb'); disc(r * .95, '#453d36'); disc(r * .6, '#8d877b'); disc(r * .575, '#f3f0e6');
  ctx.fillStyle = '#4a5557';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 6.2832, long = i % 3 ? .4 : .54;
    ctx.beginPath(); ctx.moveTo(...turn(a, r * long)); ctx.lineTo(...turn(a + .26, r * .13)); ctx.lineTo(...turn(a - .26, r * .13)); ctx.fill();
  }
  ctx.fillStyle = '#e3bd62'; ctx.font = `bold ${Math.round(W * .115)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) ctx.fillText(String(i), ...turn(i / 12 * 6.2832, r * .775));
  for (let i = 0; i < 60; i++) { const [x, y] = turn(i / 60 * 6.2832, r * .925); ctx.beginPath(); ctx.arc(x, y, W * (i % 5 ? .004 : .009), 0, 7); ctx.fill(); }
  const hand = (a, l, w) => { ctx.beginPath(); ctx.moveTo(...turn(a + 1.57, w)); ctx.lineTo(...turn(a + .035, l * .8)); ctx.lineTo(...turn(a, l)); ctx.lineTo(...turn(a - .035, l * .8)); ctx.lineTo(...turn(a - 1.57, w)); ctx.lineTo(...turn(a + 3.14, l * .2)); ctx.fill(); };
  ctx.strokeStyle = '#5b471c'; hand(5.17, r * .56, W * .022); hand(.94, r * .88, W * .016); disc(W * .03, '#c89c3f');
};

function maker(k) {
  const o = obb(BODY), long = o.a >= o.b, at = (s, t) => long ? o.at(s, t) : o.at(t, s);
  const u = long ? o.u : o.v, v = long ? o.v : o.u, rot = Math.atan2(u[1], u[0]);
  const ring = (a, b = a) => tidy([at(-a, -b), at(a, -b), at(a, b), at(-a, b)]);
  const spot = ([e, f], U, V, s, d) => e ? at(e * (U + d), s) : at(s, f * (V + d));
  const normal = ([e, f]) => [u[0] * e + v[0] * f, u[1] * e + v[1] * f];
  const block = (F, U, V, s, w, d0, d1, y0, y1, colour, opts = {}) => {
    const p = spot(F, U, V, s, (d0 + d1) / 2);
    k.box(p[0], p[1], F[0] ? d1 - d0 : w, F[0] ? w : d1 - d0, y0, y1, colour, { rot, ...opts });
  };
  const wall = (F, U, V, s0, s1, d, y0, y1, spec) => {
    const n = normal(F); let p = spot(F, U, V, s0, d), q = spot(F, U, V, s1, d);
    if (-(q[1] - p[1]) * n[0] + (q[0] - p[0]) * n[1] < 0) [p, q] = [q, p];
    k.wall(p, q, y0, y1, spec);
  };
  const pane = (F, U, V, s, w, d, y0, y1, colour) => {
    const p = spot(F, U, V, s - w / 2, d), q = spot(F, U, V, s + w / 2, d), n = normal(F);
    k.poly([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], colour, 0, [n[0], 0, n[1]]);
  };
  return { o, at, u, v, rot, ring, spot, normal, block, wall, pane };
}

function house(k, m) {
  const { at, ring, rot, block, wall } = m, near = k.lod < 2;
  const spec = { wall: STONE, finish: SURF.ASHLAR, glass: '#343c40', refl: .25, bars: [1, 1] };
  const base = { ...spec, bay: 3.9, floor: 3.4, win: [.42, .6], recess: .35 }, upper = { ...spec, bay: 3.9, floor: 4.9, win: [.36, .56], recess: .4 };
  k.prism(ring(13.5, 9.9), 0, 3.4, base, false);
  k.prism(ring(13, 9.9), 3.4, 13.2, upper, false);
  k.prism(ring(13.5, 9.9), 13.2, 16, STONE, '#8f9088');
  k.cap(ring(13.5, 9.9), 3.4, PALE); k.cap(ring(13.5, 9.9), 13.2, SHADE, 0, true);
  for (const e of [1, -1]) {
    const F = [e, 0];
    if (near) for (let i = 0; i < 6; i++) { const p = at(e * 13.05, -8.9 + i * 3.56); k.cyl(p[0], p[1], .78, .64, 3.4, 12.5, PALE, { seg: 14, cap: false }); block(F, 13.05, 0, -8.9 + i * 3.56, 1.8, -.4, .9, 12.5, 13.2, PALE); }
    if (near) block(F, 13.5, 0, 0, 19.8, -.1, .55, 15.5, 16.15, PALE, { bottom: true });
  }
  for (const f of [1, -1]) {
    const F = [0, f], W = 12.4, porch = tidy([at(-W, f * 9.9), at(W, f * 9.9), at(W, f * 21.2), at(-W, f * 21.2)]);
    const cella = tidy([at(-W + .5, f * 9.9), at(W - .5, f * 9.9), at(W - .5, f * 18.8), at(-W + .5, f * 18.8)]);
    k.prism(porch, 0, 3.4, base, PALE);
    k.prism(cella, 3.4, 13.2, upper, false);
    k.prism(porch, 13.2, 16, STONE, false);
    k.cap(porch, 13.2, SHADE, 0, true);
    k.pitched(porch, 16, 19.7, '#8c918b', { hip: 0, eaves: .55, gable: STONE, gableFinish: SURF.ASHLAR, finish: SURF.NONE });
    if (near) {
      for (let i = 0; i < 6; i++) {
        const s = -W + 1.05 + i * (2 * W - 2.1) / 5, p = at(s, f * 20.15);
        k.cyl(p[0], p[1], .82, .66, 3.4, 12.3, PALE, { seg: 16, cap: false });
        k.cyl(p[0], p[1], .7, .98, 12.3, 12.75, PALE, { seg: 16, cap: false });
        block(F, 0, 20.15, s, 2, -1, 1, 12.75, 13.2, PALE, { bottom: true });
      }
      block(F, 0, 21.2, 0, 2 * W, 0, .12, 14.35, 14.55, PALE);
      for (let i = 0; i < 16; i++) block(F, 0, 21.2, -W + .8 + i * (2 * W - 1.6) / 15, .72, 0, .1, 14.6, 15.4, PALE);
      block(F, 0, 21.2, 0, 2 * W + 1.1, -.2, .55, 15.5, 16.05, PALE, { bottom: true });
      block(F, 0, 21.2, 0, 2.6, .02, .1, 0, 2.7, DARK);
      block(F, 0, 21.2, 0, 3.3, .02, .16, 2.7, 3, PALE);
    }
  }
}

function plinth(k, m) {
  const { ring, block, pane } = m, { u: U, v: V } = WINGS;
  k.prism(ring(U + .25, V + .25), 15.5, 26, { wall: STONE, finish: SURF.ASHLAR, blank: true }, false);
  k.cap(ring(U + .3, V + .3), 26.3, PALE);
  if (k.lod > 1) return;
  k.sweep(ring(U + .25, V + .25), 26, PROFILE.cornice, PALE);
  k.sweep(ring(U + .25, V + .25), 23.9, PROFILE.band, PALE);
  for (const F of FACES) {
    const X = U + .25, Y = V + .25, edge = (F[0] ? Y : X) - 2.4;
    for (const s of [-3.1, 0, 3.1]) {
      pane(F, X, Y, s, 2.1, .05, 20, 23.3, DARK);
      for (const t of [-.7, 0, .7]) block(F, X, Y, s + t, .12, .04, .16, 20, 23.3, BRONZE);
      for (const h of [20.75, 21.65, 22.55]) block(F, X, Y, s, 2.1, .04, .15, h - .06, h + .06, BRONZE);
      block(F, X, Y, s, 2.6, 0, .22, 19.7, 20, PALE);
      block(F, X, Y, s, .9, 0, .18, 24.3, 24.9, PALE);
    }
    for (const e of [-1, 1]) {
      for (const t of [-1.35, 1.35]) block(F, X, Y, e * edge + t, .22, 0, .14, 19.9, 23.2, PALE);
      for (const h of [19.9, 23]) block(F, X, Y, e * edge, 2.9, 0, .14, h, h + .22, PALE);
      block(F, X, Y, e * edge, 3.1, 0, .16, 24.25, 25.05, SHADE);
    }
  }
}

function shaft(k, m) {
  const { ring, block, wall, pane } = m, { u: U, v: V, open } = WINGS, y0 = 26, y1 = 73;
  const spec = { wall: STONE, finish: SURF.ASHLAR, glass: '#3b454b', refl: .3, bay: 3.1, floor: 47 / 13, win: [.62, .56], recess: .35, bars: [1, 1] };
  if (k.lod > 1) return k.prism(ring(U, V), y0, y1, spec, false);
  for (const F of FACES) {
    const half = F[0] ? V : U, w = half - open;
    wall(F, U, V, -open, open, -.28, y0, y1, spec);
    for (const e of [-1, 1]) {
      wall(F, U, V, e < 0 ? -half : open, e < 0 ? -open : half, 0, y0, y1, { wall: STONE, finish: SURF.ASHLAR, blank: true });
      block(F, U, V, e * (open + .06), .12, -.3, .02, y0, y1, PALE);
      if (k.lod) continue;
      for (const t of [open + .75, half - .75]) block(F, U, V, e * t, .1, 0, .05, y0 + .5, y1 - 1.2, SHADE);
      for (let i = 0; i < 6; i++) pane(F, U, V, e * (open + w / 2), .42, .03, y0 + 3 + i * 7.23, y0 + 4.5 + i * 7.23, DARK);
    }
    if (!k.lod) for (let i = 0; i < 13; i++) for (const s of [-3.1, 0, 3.1]) block(F, U, V, s, 2.2, -.3, -.06, y0 + i * 47 / 13 + .56, y0 + i * 47 / 13 + .74, PALE);
  }
}

function colonnade(k, m) {
  const { ring, spot, block, wall, pane } = m, { u: U, v: V, open } = WINGS, y0 = 74.4, y1 = 86.2;
  k.prism(ring(U + .1, V + .1), 73, y0, STONE, PALE);
  k.sweep(ring(U + .1, V + .1), 73.9, PROFILE.cornice, PALE);
  k.prism(ring(U + .05, V + .05), y1, 90.3, { wall: STONE, finish: SURF.ASHLAR, blank: true }, PALE);
  const glass = { wall: BRONZE, finish: 0, glass: '#33443f', refl: .35, bay: 3.1, floor: (y1 - y0) / 3, win: [.7, .66], recess: .15, bars: [1, 1] };
  if (k.lod > 1) return k.prism(ring(U, V), y0, y1, { ...glass, wall: STONE, floor: y1 - y0, win: [.5, .9] }, false);
  k.sweep(ring(U + .05, V + .05), 90, PROFILE.grand, PALE);
  k.sweep(ring(U + .05, V + .05), 87.5, PROFILE.band, PALE);
  k.cap(ring(U, V), y1, SHADE, 0, true);
  for (const F of FACES) {
    const half = F[0] ? V : U, w = half - open;
    wall(F, U, V, -open, open, -1.7, y0, y1, glass);
    for (const e of [-1, 1]) {
      block(F, U, V, e * (open + w / 2), w, -1.7, 0, y0, y1, STONE, { finish: SURF.ASHLAR });
      for (const t of [open + .55, half - .55]) { block(F, U, V, e * t, 1, 0, .16, y0, y1 - .75, PALE); block(F, U, V, e * t, 1.2, 0, .26, y1 - .75, y1, PALE); }
      for (const h of [76.6, 80.4, 84]) pane(F, U, V, e * (open + w / 2), .42, .03, h, h + 1.3, DARK);
      const c = spot(F, U, V, e * 1.55, -.72);
      k.cyl(c[0], c[1], .86, .82, y0, y0 + .45, PALE, { seg: 16 });
      k.cyl(c[0], c[1], .7, .6, y0 + .45, y1 - .75, PALE, { seg: 16, cap: false });
      block(F, U, V, e * 1.55, 1.75, -1.28, -.16, y1 - .75, y1 - .3, PALE, { bottom: true });
      block(F, U, V, e * 1.55, 1.45, -1.4, -.04, y1 - .3, y1, PALE, { bottom: true });
    }
    if (!k.lod) for (let i = 0, n = Math.round(half * 2 / .95); i < n; i++) block(F, U + .05, V + .05, -half + (i + .5) * half * 2 / n, .42, 0, .95, 88.75, 89.2, PALE, { bottom: true });
  }
}

function eagle(k, m, a, b, e, f) {
  const { at, rot } = m, A = e * (a - .75), B = f * (b - .75), c = at(A, B), d = Math.SQRT1_2;
  const out = (l, y, s = 0) => { const p = at(A + e * d * l - f * d * s, B + f * d * l + e * d * s); return [p[0], y, p[1]]; };
  k.box(c[0], c[1], 1.7, 1.7, 94.4, 95.5, PALE, { rot });
  k.dome(c[0], c[1], .82, 95.5, 3.1, SHADE, { seg: 12, rings: 6 });
  const h = out(.55, 0); k.dome(h[0], h[2], .42, 98.1, .75, SHADE, { seg: 10, rings: 4 });
  const beak = out(1, 0); k.box(beak[0], beak[2], .26, .26, 98.3, 98.55, SHADE, { rot });
  for (const s of [-1, 1]) {
    const face = [out(.5, 95.7, s * .5), out(-.1, 95.4, s * 1.55), out(-.55, 98.9, s * 1.6), out(.15, 99.5, s * .75)];
    const n = [normalOf(face)[0], normalOf(face)[1], normalOf(face)[2]];
    k.poly(face, PALE, 0, n); k.poly(face, SHADE, 0, n.map(x => -x));
  }
}
const normalOf = ([a, b, c]) => [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];

function attic(k, m) {
  const { ring, block, pane } = m, a = 8.2, b = 8.9;
  k.loft(ring(9.1, 9.9), 90.3, ring(8.75, 9.5), 92.4, STONE, SURF.ASHLAR);
  k.prism(ring(8.75, 9.5), 92.4, 94.4, STONE, SHADE);
  k.prism(ring(a, b), 94.4, 99.4, { wall: STONE, finish: SURF.ASHLAR, blank: true }, PALE);
  if (k.lod > 1) return;
  for (const h of [92.5, 94.4]) k.sweep(ring(8.75, 9.5), h, PROFILE.band, PALE);
  k.sweep(ring(a, b), 99.2, PROFILE.cornice, PALE);
  for (const F of FACES) {
    const half = F[0] ? 9.5 : 8.75, n = Math.round(half * 2 / 1.25);
    if (!k.lod) for (let i = 0; i < n; i++) block(F, 8.75, 9.5, -half + (i + .5) * half * 2 / n, .62, 0, .12, 93, 93.8, i % 2 ? PALE : SHADE);
    for (const s of [-2.9, 0, 2.9]) {
      pane(F, a, b, s, 1.05, .05, 95.5, 97.7, DARK);
      for (const e of [-1, 1]) block(F, a, b, s + e * .64, .22, 0, .2, 95.3, 97.8, PALE);
      block(F, a, b, s, 1.6, 0, .28, 97.75, 98.05, PALE);
      block(F, a, b, s, 1.6, 0, .28, 95.2, 95.45, PALE);
    }
    for (const e of [-1, 1]) block(F, a, b, e * 1.35, .5, 0, .34, 94.4, 98.7, PALE);
    block(F, a, b, 0, 5, -.5, .35, 99.3, 100.1, PALE);
    const top = m.spot(F, a, b, 0, -.05), turn = F[0] ? m.rot + Math.PI / 2 : m.rot;
    k.dome(top[0], top[1], 1.15, 100.1, 1.75, PALE, { rz: .36, rot: turn, seg: 16, rings: 5 });
    for (const e of [-1, 1]) { const q = m.spot(F, a, b, e * 1.6, -.05); k.dome(q[0], q[1], .95, 100.1, .85, SHADE, { rz: .3, rot: turn, seg: 12, rings: 4 }); }
  }
  for (const e of [-1, 1]) for (const f of [-1, 1]) eagle(k, m, a + .3, b + .3, e, f);
}

function clock(k, m) {
  const { ring, spot, normal, block, pane } = m, a = 7.2, b = 7.7, g = SURF.ASHLAR;
  k.loft(ring(8.05, 8.65), 99.4, ring(7.75, 8.3), 101, STONE, g);
  k.loft(ring(7.75, 8.3), 101, ring(7.4, 7.9), 103, STONE, g);
  k.loft(ring(7.4, 7.9), 103, ring(a, b), 105.6, STONE, g);
  k.prism(ring(a, b), 105.6, 120, { wall: STONE, finish: g, blank: true }, false);
  k.prism(ring(8, 8.5), 119.9, 120.35, PALE, PALE); k.cap(ring(8, 8.5), 119.9, SHADE, 0, true);
  k.prism(ring(8.1, 8.6), 120.35, 121.5, COPPER, false);
  k.prism(ring(7.85, 8.35), 120.35, 121.5, COPPER, '#8e958e');
  if (k.lod > 1) return;
  k.sweep(ring(a, b), 118.4, PROFILE.band, PALE);
  for (const h of [120.45, 121.45]) k.sweep(ring(8.1, 8.6), h, PROFILE.band, '#7fbca6');
  for (const F of FACES) {
    const half = F[0] ? b : a, n = Math.round(half * 2 / 1.1);
    for (let i = 0; i < n; i++) { const s = -half + (i + .5) * half * 2 / n; block(F, a, b, s, .42, 0, .72, 119, 119.95, PALE); block(F, a, b, s, .42, 0, .36, 118.5, 119, PALE); }
    if (!k.lod) for (let i = 0, c = 16; i < c; i++) block(F, 8.1, 8.6, (i + .5 - c / 2) * (half * 2 + 1.6) / c, .55, 0, .07, 120.65, 121.25, '#5a9882');
    for (const e of [-1, 1]) {
      block(F, a, b, e * 3.75, .5, 0, .24, 103.4, 117.4, PALE);
      for (const h of [106.2, 110.4, 115.2]) pane(F, a, b, e * (half + 3.9) / 2, .42, .04, h, h + 1.4, DARK);
    }
    block(F, a, b, 0, 8, 0, .3, 117.2, 117.75, PALE);
    block(F, a, b, 0, 7, .02, .14, 108.55, 109, SHADE);
    block(F, a, b, 0, 7.3, .02, .2, 103.3, 103.75, PALE);
    pane(F, a, b, 0, 5.6, .06, 104.2, 108, DARK);
    for (let i = 0; i < 6; i++) block(F, a, b, -2.8 + i * 1.12, .34, 0, .2, 104, 108.2, PALE);
    for (const h of [104, 106.55, 108]) block(F, a, b, 0, 5.94, 0, .18, h, h + .28, PALE);
    const p = spot(F, a, b, 0, .16), nrm = normal(F);
    k.sign(p[0], 113, p[1], 6.9, 6.9, nrm, clockFace, { glow: .3, px: k.mobile ? 256 : 512 });
  }
  if (k.lod) return;
  for (const F of FACES) {
    const half = F[0] ? 8.5 : 8, n = 12;
    for (let i = 0; i <= n; i++) block(F, 8, 8.5, -half + i * half * 2 / n, .05, -.1, -.05, 121.5, 122.6, '#4b5552');
    for (const h of [122, 122.55]) block(F, 8, 8.5, 0, half * 2, -.1, -.05, h, h + .05, '#4b5552');
  }
}

function crown(k, m) {
  const { o, at, rot, ring, block, spot } = m, a = 6.45, b = 6.85, low = 127.1, high = 146.4, r0 = 5.75, r1 = 1.05;
  const rad = y => r0 + (r1 - r0) * (y - low) / (high - low);
  if (k.lod > 1) k.prism(ring(a, b), 121, 125, STONE, false);
  else {
    k.prism(ring(a - 1.6, b - 1.6), 121, 124.2, '#4b4943', false);
    k.prism(ring(a, b), 121, 121.9, STONE, PALE);
    k.prism(ring(a, b), 124, 125.4, STONE, false); k.cap(ring(a, b), 124, SHADE, 0, true);
    for (const F of FACES) for (const e of [-1, 1]) {
      const half = F[0] ? b : a;
      block(F, a, b, e * (half + 3.2) / 2, half - 3.2, -1.7, 0, 121.9, 124, STONE, { finish: SURF.ASHLAR });
      const c = spot(F, a, b, e * 1.1, -.45); k.cyl(c[0], c[1], .34, .3, 121.9, 124, PALE, { seg: 10, cap: false });
    }
    k.sweep(ring(a, b), 125.4, PROFILE.cornice, PALE);
  }
  k.prism(ring(a + .1, b + .1), 125.4, 127, STONE, SHADE);
  k.loft(ring(r0, r0 + .3), low - .1, ring(r1, r1), high, STONE, SURF.ASHLAR);
  k.prism(ring(1.4), high - .1, high + .35, '#efede6', '#efede6'); k.cap(ring(1.4), high - .1, SHADE, 0, true);
  k.loft(ring(1.1), high + .35, ring(.32), 150, '#efede6');
  k.cyl(o.c[0], o.c[1], .42, .42, 150, 150.25, '#efede6', { seg: 8 });
  k.dome(o.c[0], o.c[1], .32, 150.25, .75, '#efede6', { seg: 8, rings: 4 });
  if (k.lod > 1) return;
  for (const e of [-1, 1]) for (const f of [-1, 1]) {
    const c = at(e * (a - .6), f * (b - .6));
    k.box(c[0], c[1], 1.7, 1.7, 125.5, 127.5, PALE, { rot });
    for (const side of [0, 1]) {
      const q = side ? at(e * (a + .1), f * (b - .75)) : at(e * (a - .75), f * (b + .1));
      k.dome(q[0], q[1], .95, 127.3, 1.5, side ? SHADE : PALE, { rz: .3, rot: side ? rot + Math.PI / 2 : rot, seg: 14, rings: 5 });
    }
  }
  for (const F of FACES) {
    const half = F[0] ? b : a;
    if (!k.lod) for (let i = 0; i < 9; i++) block(F, a + .1, b + .1, (i - 4) * (half * 2 - 3.4) / 9, .7, 0, .1, 125.9, 126.6, i % 2 ? SHADE : PALE);
    const nrm = m.normal(F), P = (s, y, d) => { const q = spot(F, rad(y), rad(y) + .3 * (high - y) / (high - low), s, d); return [q[0], y, q[1]]; };
    for (const e of [-1, 1]) k.poly([P(e * rad(low) * .985, low, .05), P(e * rad(low) * .87, low, .05), P(e * rad(high) * .7, high, .05), P(e * rad(high) * .985, high, .05)], PALE, 0, [nrm[0], .24, nrm[1]]);
    for (const [y, spots] of [[130.6, [-2, 0, 2]], [135, [-1.05, 1.05]], [139.4, [0]]]) for (const s of spots) {
      const front = rad(y) + (F[1] ? .3 * (high - y) / (high - low) : 0) + .16, back = front - .85;
      block(F, 0, 0, s, 1.25, back, front, y, y + 2, PALE);
      block(F, 0, 0, s, 1.5, back, front + .12, y - .22, y, SHADE, { bottom: true });
      const q = spot(F, 0, 0, s, front - .42); k.dome(q[0], q[1], .75, y + 2, .72, SHADE, { rz: .52, rot: F[0] ? rot + Math.PI / 2 : rot, seg: 12, rings: 4 });
      m.pane(F, 0, 0, s, .56, front + .03, y + .25, y + 1.7, DARK);
    }
  }
}

export const customHouse = {
  name: 'Custom House Tower', home: 'civic', outline: [OUTLINE], height: 151, error: [.2, 1, 3.5],
  build(k) {
    const m = maker(k);
    for (const part of [house, plinth, shaft, colonnade, attic, clock, crown]) part(k, m);
  },
};

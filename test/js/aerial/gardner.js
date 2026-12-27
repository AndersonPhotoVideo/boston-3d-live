import { tidy, beam, inset, rng, SURF } from './kit.js';
import { front, pane, slab, face } from './theatres-parts.js';
import { plan, box4, walls, belt } from './south-parts.js';

const at = plan(-114.1, 621.9, .4447, -.8957), B = (a, b, c, d) => box4(at, a, b, c, d), rot = Math.atan2(-.8957, .4447);
const buff = '#cf8f5a', stone = '#cfc3ad', tile = '#a5563d', white = '#d9dad6', copper = '#84a594', greens = ['#84a594', '#92b09c', '#76998a', '#a3b8a2', '#6f9488', '#8aa996'], steel = '#c3c9c8', pit = '#273034', red = '#8c342b';

const rows = [[.9, 2.7, .55], [3.9, 7.7, .82], [9.5, 13.2, .82], [15, 17, .5]];
function openings(k, f, from, to, n, count = 4, skip = () => false) {
  const w = (to - from) / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < count; j++) {
    if (skip(i, j)) continue;
    const s = from + (i + .5) * w, [y0, y1, h] = rows[j];
    k.wall(f.at(s - h, .03), f.at(s + h, .03), y0, y1, { wall: '#2d3a37', glass: j ? '#53656a' : '#1f2628', refl: j ? .4 : .15, bay: h * 2, floor: y1 - y0, win: [.86, .94], recess: .03, bars: [1, j === 1 || j === 2 ? 3 : 1] });
    if (k.lod) continue;
    slab(k, f, s - h - .1, s + h + .1, 0, .14, y0 - .18, y0 - .02, '#a89d8d');
    if (j) pane(k, f, s - h - .12, s + h + .12, y1 + .02, y1 + .34, '#a8693f', { d: .02, finish: SURF.BRICK });
    if (j === 3 && i % 2) for (let q = 0; q < 5; q++) slab(k, f, s - h + q * h / 2 - .03, s - h + q * h / 2 + .03, .15, .21, y0, y0 + .95, '#23282a');
  }
}
function bay(k, f, s) {
  slab(k, f, s - 1.25, s + 1.25, 0, 1.05, 13.7, 14.6, '#d3c7ae', { bottom: true });
  const g = { wall: '#d3c7ae', glass: '#52656c', refl: .4, bay: 1.1, floor: 2.6, win: [.74, .86], recess: .05, bars: [0, 1] }, p = [f.at(s - 1.2, 0), f.at(s - .75, 1), f.at(s + .75, 1), f.at(s + 1.2, 0)];
  for (let i = 0; i < 3; i++) k.wall(p[i], p[i + 1], 14.6, 17.6, g);
}
function palace(k) {
  const ring = B(-.2, 48.4, 6.9, 31.6), low = B(-.1, 46.8, -.1, 6.9), top = 18.1, solid = { wall: buff, finish: SURF.BRICK, blank: true };
  k.prism(low, 0, 9.4, solid, '#bdbcb4');
  k.prism(ring, 0, top, solid, false);
  const out = inset(ring, -1.15), mid = inset(ring, 6.6);
  k.loft(out, top - .05, mid, top + 3.9, tile, 0);
  k.cap(out, top - .1, '#5f4b3c', 0, true);
  k.cap(mid, top + 3, '#76837b');
  k.pitched(B(12, 37, 15.2, 23.6), top + 3.1, top + 5.8, '#b9cdca', { finish: 0, gable: '#9fb5b3', gableFinish: 0, eaves: .2 });
  const stacks = [[46.6, 10.4, 1.3], [46.6, 16.4, 1.5], [46.6, 26, 1.5], [41, 30.4, 2.6], [22, 30.4, 1.4], [12.5, 30.4, 1.5], [8, 8.4, 1.4]];
  for (const [s, d, w] of stacks) {
    k.box(...at(s, d), w, 1.15, top - .3, top + 4.3, buff, { rot, finish: SURF.BRICK });
    if (k.lod < 2) k.box(...at(s, d), w + .24, 1.39, top + 4.3, top + 4.5, '#94775c', { rot });
  }
  const all = walls(ring), toward = (x, z) => all.reduce((p, q) => q.n[0] * x + q.n[1] * z > p.n[0] * x + p.n[1] * z ? q : p);
  const north = toward(.4447, -.8957), road = toward(-.8957, -.4447), south = toward(-.4447, .8957), side = toward(.8957, .4447);
  if (k.lod === 2) { for (const f of all) for (const [y0, y1] of rows) k.wall(f.at(0, .04), f.at(f.L, .04), y0, y1, { wall: buff, finish: SURF.BRICK, glass: '#46565a', refl: .3, bay: 4.05, floor: y1 - y0, win: [.4, 1], recess: .1, bars: [0, 0] }); return; }
  const c = north.L / 2;
  openings(k, north, .8, c - 1.3, 3); openings(k, north, c + 1.3, north.L - .8, 3);
  openings(k, road, .5, road.L - .5, 11, 4, (i, j) => i % 5 === 2 && j === 3); openings(k, south, 1, south.L - 1, 6);
  openings(k, side, .5, side.L - .5, 11, 4, (i, j) => j < 2);
  for (const f of walls(low, 5)) if (f.n[0] * -.8957 - f.n[1] * .4447 < .9) openings(k, f, .4, f.L - .4, Math.max(1, Math.round(f.L / 4.2)), 2);
  bay(k, north, c);
  for (const s of [2.5, 7.5]) bay(k, road, road.L * s / 11);
  const vee = '#ad7044', P = (s, y) => { const [x, z] = north.at(s, .16); return [x, y, z]; };
  slab(k, north, c - .42, c + .42, 0, .32, 4.4, 10.6, vee, { finish: SURF.BRICK });
  for (const e of [-1, 1]) k.poly([P(c + e * .42, 9.9), P(c - e * .3, 10.6), P(c + e * 2.1, 17.9), P(c + e * 2.9, 17.9)], vee, SURF.BRICK, [north.n[0], 0, north.n[1]]);
  pane(k, north, c - .3, c + .3, 9.6, 11.2, '#e3dcca', { d: .34 }); pane(k, north, c - .24, c + .24, 6.2, 7.6, '#e3dcca', { d: .34 });
  slab(k, north, c - 1.7, c + 1.7, 0, 2.3, 0, 4.5, '#dcd6c6');
  slab(k, north, c - 1.82, c + 1.82, 0, 2.42, 4.5, 4.7, '#b9ae99');
  pane(k, north, c - .75, c + .75, .35, 2.9, '#20201e', { d: 2.32 }); pane(k, north, c - 1.3, c + 1.3, 3.25, 4.2, '#c9b98f', { d: 2.33 });
  slab(k, north, c - 1.9, c + 1.9, 2.3, 3.4, 0, .3, '#a79f92');
  if (k.lod) return;
  for (const f of [north, road, south, side]) {
    for (let s = .6; s < f.L; s += 1.45) slab(k, f, s - .09, s + .09, -.05, 1, top - .45, top - .12, '#54402f', { bottom: true });
    belt(k, f, 0, .5, .08, '#8f867a');
  }
  for (const s of [9.2, 22.2, 35.2, 43.8]) slab(k, road, s - .07, s + .07, 0, .16, .4, top - .2, '#3c3a36');
  for (const s of [4.2, 17.1]) slab(k, north, s - .07, s + .07, 0, .16, 8.6, top - .2, '#3c3a36');
}

function clad(k, ring, y0, y1, seed) {
  k.prism(ring, y0, y1, { wall: copper, blank: true, finish: 0 }, white);
  if (k.lod === 2) return;
  const r = rng(seed), W = k.lod ? 5.2 : 2.6, H = k.lod ? 5.4 : 2.7;
  for (const f of walls(ring, 3)) {
    const n = Math.round(f.L / W), m = Math.round((y1 - y0) / H), w = f.L / n, h = (y1 - y0) / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) pane(k, f, i * w + .03, (i + 1) * w - .03, y0 + j * h + .03, y0 + (j + 1) * h - .03, greens[Math.floor(r() * greens.length)], { d: .05 });
  }
}

function wing(k) {
  const glazed = { wall: steel, glass: '#33434a', refl: .45, bay: 2.6, floor: 4.7, win: [.93, .94], recess: .05, bars: [0, 0] };
  k.prism(B(-45.2, -15.6, -4.4, 28.6), 0, 4.8, glazed, false);
  k.cap(B(-46.2, -14.7, -5.2, 29.3), 4.79, '#6d7c78', 0, true);
  clad(k, B(-36, -14.7, -5.2, 12.6), 4.8, 21, 3);
  clad(k, B(-46.2, -41.6, -5.2, 12.6), 4.8, 19.6, 4);
  clad(k, B(-46.2, -14.7, 16, 29.3), 4.8, 20.4, 5);
  k.prism(B(-45, -15.6, 12.5, 16.1), 0, 18.6, glazed, white);
  k.prism(B(-41.7, -35.9, -3.2, 12.5), 4.8, 19, { ...glazed, floor: 4.7, bay: 2.9 }, white);
  const e = front(at(-46.2, -5.2), at(-14.7, -5.2)), f = e.n[0] > 0 ? e : front(at(-14.7, -5.2), at(-46.2, -5.2)), S = s => f === e ? s : f.L - s;
  const X = (a, b) => [Math.min(S(a), S(b)), Math.max(S(a), S(b))];
  if (k.lod < 2) {
    const [a, b] = X(-.6, 13.4);
    slab(k, f, a, b, .1, 2.2, 18.1, 18.22, '#b9d2cb', { bottom: true });
    for (const y of [9.4, 14]) slab(k, f, a, b, .1, 1.5, y, y + .16, '#c9d5d1', { bottom: true });
    for (let i = 0; i <= (k.lod ? 5 : 10); i++) { const s = a + (b - a) * i / (k.lod ? 5 : 10); slab(k, f, s - .05, s + .05, 1.35, 1.48, 4.9, 18.1, steel); }
    if (!k.lod) {
      const q = X(1, 9.4), p = (s, y) => { const [x, z] = f.at(s, .95); return [x, y, z]; };
      beam(k, p(q[0], 5), p(q[1], 9.4), .3, '#8aa39c'); beam(k, p(q[1], 9.6), p(q[0], 14), .3, '#8aa39c');
      for (const y of [10.4, 15]) slab(k, f, a, b, 1.38, 1.45, y - .85, y, '#a8c4be');
    }
    const [c, d] = X(23.4, 28.2);
    pane(k, f, c, d, 7.2, 18.6, '#222c5a', { d: .3 });
    for (let i = 0; i < 6; i++) pane(k, f, c + .35, d - .35, 8.1 + i * 1.72, 9.1 + i * 1.72, i % 2 ? '#dfe0e4' : '#b9bfd2', { d: .33 });
    const g = walls(B(-36, -14.7, -5.2, 12.6)).find(w => w.n[0] * .4447 - w.n[1] * .8957 > .9);
    for (const y of [6.6, 13.4]) { pane(k, g, 3.4, 14.4, y, y + 6, '#4e656b', { d: .09 }); if (!k.lod) for (let i = 0; i <= 11; i++) slab(k, g, 3.4 + i - .05, 3.4 + i + .05, .09, .3, y, y + 6, white); }
  }
  const lobby = B(-50.1, -21.6, -19, -5.3);
  k.prism(lobby, 0, 4.7, { ...glazed, bay: 2.2 }, false);
  k.prism(B(-51.4, -19, -21.4, -5.3), 4.72, 5, { wall: '#b4b9b8', blank: true }, '#a9aeac');
  k.cap(B(-51.4, -19, -21.4, -5.3), 4.71, '#8f9694', 0, true);
  if (k.lod < 2) for (let s = -50; s < -18; s += 6.05) k.cyl(...at(s, -20.8), .11, .11, 0, 4.72, steel, { seg: 7, cap: false });
  if (!k.lod) {
    for (let s = -51; s <= -19; s += 1) k.box(...at(s, -13.4), .12, 15.6, 5, 5.2, '#cfd4d2', { rot });
    k.box(...at(-37.4, -21.9), 1, .16, 0, 2.5, '#4fae3a', { rot });
  }
}

function greenhouse(k) {
  const a = -86, b = -51.6, P = (s, d, y) => { const [x, z] = at(s, d); return [x, y, z]; }, up = [.8957 * 8.2, 8.6, .4447 * 8.2];
  k.box(...at((a + b) / 2, -9.7), b - a, 3.4, 0, 8.7, red, { rot, finish: SURF.BRICK });
  k.box(...at((a + b) / 2, -9.7), b - a + .3, 3.7, 8.7, 8.95, white, { rot });
  k.poly([P(a, -20, .7), P(b, -20, .7), P(b, -11.4, 9.2), P(a, -11.4, 9.2)], '#a9bcbf', 0, up);
  k.box(...at((a + b) / 2, -20), b - a, .35, 0, .7, '#8c8f8d', { rot });
  for (const s of [a, b]) k.poly([P(s, -20, 0), P(s, -11.3, 0), P(s, -11.3, 9.1), P(s, -20, .7)], '#7e9497', 0, [.4447 * (s === a ? -1 : 1), 0, -.8957 * (s === a ? -1 : 1)]);
  if (k.lod === 2) return;
  const n = k.lod ? 8 : 24;
  for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; beam(k, P(s, -20.1, .72), P(s, -10.9, 9.8), .13, '#e1e6e4'); }
  if (!k.lod) for (const t of [.25, .5, .75]) beam(k, P(a, -20 + 8.6 * t, .8 + 8.5 * t), P(b, -20 + 8.6 * t, .8 + 8.5 * t), .1, t === .75 ? '#4f9c5c' : '#d5dbd9');
}

const gate = [at(-9, -16.6), at(13, -16.6)];
function wall(k) {
  const f = gate[1][0] > 0 ? null : (e => e.n[0] > 0 ? e : front(gate[1], gate[0]))(front(...gate));
  slab(k, f, 0, f.L, -.45, 0, 0, 3.4, '#a08d78', { finish: SURF.BRICK });
  if (k.lod === 2) return;
  slab(k, f, -.08, f.L + .08, -.53, .08, 3.4, 3.55, stone);
  if (!k.lod) face(k, f, 5.2, 2.1, .03, 5.6, 1.5, (g, W, H) => { g.fillStyle = '#4a4138'; g.font = `${Math.round(H * .24)}px Georgia, serif`; g.textBaseline = 'middle'; ['ISABELLA', 'STEWART GARDNER', 'MUSEUM'].forEach((t, i) => g.fillText(t, 8, H * (.2 + i * .3))); }, { px: 512 });
}

const ring = [-.2, 31.6, 48.4, 31.6, 48.4, 6.9, 46.8, 6.9, 46.8, -.1, -.1, -.1, -.1, 6.9, -14.7, 6.9, -14.7, -5.3, -21.6, -5.3, -21.6, -19, -50.1, -19, -50.1, -20.2, -86, -20.2, -86, -8, -50.1, -8, -50.1, -5.3, -46.3, -5.3, -46.3, 29.4, -14.7, 29.4, -14.7, 13.4, -.2, 13.4];
export const gardner = [{ name: 'Isabella Stewart Gardner Museum', home: 'fenway', height: 24, wide: true, error: [.12, .7, 3],
  outline: [Array.from({ length: ring.length / 2 }, (_, i) => at(ring[2 * i], ring[2 * i + 1]))], walls: [gate],
  build(k) {
    palace(k); wing(k); greenhouse(k); wall(k);
    k.prism(B(-14.7, 0, 7, 13.4), 0, 4.2, { wall: steel, glass: '#5b7074', refl: .4, bay: 2.4, floor: 4.2, win: [.94, .95], recess: .04, bars: [0, 0] }, '#a9aeac');
  } }];

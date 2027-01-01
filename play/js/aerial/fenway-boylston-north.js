import { SURF } from './kit.js';
import { frame, slab, quad, tone, shop, cafe, lobby, office, awning, cafeTables, trough } from './cambridge-parts.js';
import { shrub } from './park-parts.js';
import { north, south, west, east, spaced, rect, openings, rail, steps, roofing, storefront, pier, belt, blind, umbrella, bar as beam } from './west-parts.js';

const BRICK = '#c4694a', STONE = '#d8d0c0', FRAME = '#2b2f31';

function corner(F) {
  const { k, s, far } = F, x0 = 467.5, x1 = 495.4, z0 = -48.9, z1 = -15.8, f = north(x0, x1, z1), e = east(x1, z0, z1), top = 13.2, ring = rect(x0, x1, z0, z1);
  const plain = { wall: BRICK, finish: SURF.BRICK, glass: '#3a4a54', refl: .45, bay: 3.4, floor: 3.9, win: [.72, .66], recess: .2, bars: [1, 0] };
  if (far) { k.prism(ring, 0, top, plain, '#aeada8'); return; }
  k.wall([x1, z0], [x0, z0], 0, top, { ...plain, bay: 4.6 }); k.wall([x0, z0], [x0, z1], 0, top, { ...plain, blank: true });
  roofing(k, ring, top, BRICK, { finish: SURF.BRICK, height: .7 }); k.box(480, -36, 5, 4, top, top + 2.2, '#9aa0a0', { finish: SURF.IRON }); k.box(473, -30, 2.6, 2.6, top, top + 1.5, '#a9adab', { finish: SURF.IRON });
  for (const [g, n] of [[f, 8], [e, 9]]) {
    const cols = spaced(.7, g.L - .7, n, 1);
    openings(k, g, { y0: 4.55, y1: top, cols, rows: [[5.5, 8.15], [9.35, 11.9]], wall: BRICK, trim: FRAME, sill: STONE, head: STONE, bay: 1.25, tall: 1.4, set: .28 });
    belt(k, g, 4.5, .28, .12, STONE, { finish: SURF.LIMESTONE }); belt(k, g, 12.55, .2, .14, STONE, { finish: SURF.LIMESTONE }); belt(k, g, 12.75, .22, .34, STONE, { finish: SURF.LIMESTONE }); belt(k, g, top + .7, .16, .1, STONE, { finish: SURF.LIMESTONE, deep: .4 });
    for (let i = 0; i <= n; i++) pier(k, g, Math.min(g.L - .5, Math.max(.5, .7 + (g.L - 1.4) * i / n)), 1, 4.5, BRICK, { finish: SURF.BRICK });
    if (!k.lod) for (const [a, b] of cols) for (const y of [5.5, 9.35]) slab(k, g, a + .12, b - .12, y + 1.5 + ((a * 7 | 0) % 4) * .22, y + 2.6, -.262, -.25, '#e6e5df', { left: false, right: false, top: false, bottom: false });
  }
  const mid = [f.L * .5 - 3.6, f.L * .5 + 3.6]; slab(k, f, ...mid, top + .7, top + 1.65, -.35, .06, BRICK, { finish: SURF.BRICK, rear: true }); slab(k, f, mid[0] - .15, mid[1] + .15, top + 1.65, top + 1.85, -.45, .2, STONE, { rear: true, finish: SURF.LIMESTONE });
  for (const [x, z] of [[x0 + .6, z1 - .5], [x1 - .6, z1 - .5], [475.2, z1 - .4], [487.8, z1 - .4], [x1 - .6, z0 + .6]]) { k.box(x, z, .7, .7, top + .7, top + 1.4, STONE, { finish: SURF.LIMESTONE }); k.cyl(x, z, .2, .14, top + 1.4, top + 1.62, STONE, { seg: 8, finish: SURF.LIMESTONE }); k.dome(x, z, .36, top + 1.9, .36, STONE, { seg: 10, rings: 4 }); k.cyl(x, z, .14, .36, top + 1.58, top + 1.9, STONE, { seg: 10, cap: false, finish: SURF.LIMESTONE }); }
  const o = { y1: 4.25, set: -.32, plinth: .55, transom: 3.1, cols: 2, bar: FRAME, depth: 7, wall: '#96918a', back: '#6f7478', floor: '#8f8a80' }, w = (f.L - 1.4) / 8, at = i => .7 + w * i;
  for (let i = 0; i < 8; i++) shop(F, f, at(i) + .5, at(i + 1) - .5, { ...o, room: i === 0 || i === 2, near: i ? at(2) + .5 : at(0) + .5, farther: i ? at(8) - .5 : at(2) - .5, theme: i === 0 ? lobby('#8d6a48', 1) : i === 2 ? office('#8e3a35') : null, doors: i === 1 ? [(at(1) + at(2)) / 2] : [], seed: 11 + i });
  const v = (e.L - 1.4) / 9; for (let i = 0; i < 9; i++) shop(F, e, .7 + v * i + .5, .7 + v * (i + 1) - .5, { ...o, depth: 3, room: true, theme: null, seed: 30 + i });
  slab(k, f, 3.2, f.L + 1.6, 4.3, 4.72, .05, 1.7, '#eceae4', { rear: false, finish: SURF.PAINT }); slab(k, e, e.L - 13, e.L, 4.3, 4.72, .05, 1.6, '#eceae4', { finish: SURF.PAINT });
  for (let i = 0; i < 6; i++) { const t = 5 + i * 4.2; beam(k, f.at(t, .06, 6.1), f.at(t, 1.5, 4.72), .045, '#c9c7c1'); }
  s.on(f, 'leasing', at(3) + w / 2, -.27, 1.75, 2.3); s.on(f, 'leasing', at(6) + w / 2, -.27, 1.75, 2.3);
  const q = frame([x1 - .9, z1 + .25], [x1 - .9, z1 + 1.65]); slab(k, q, .04, .12, 5.2, 12.4, -.09, .09, '#1c1f20', { rear: true, finish: SURF.IRON }); slab(k, q, 1.28, 1.36, 5.2, 12.4, -.09, .09, '#1c1f20', { rear: true, finish: SURF.IRON }); for (let i = 0; i < 9; i++) { slab(k, q, .1, 1.3, 5.2 + i * .88, 5.28 + i * .88, -.05, .05, '#1c1f20', { rear: true, finish: SURF.IRON }); if (i < 8 && !k.lod) for (const [a, b] of [[.1, 1.3], [1.3, .1]]) beam(k, q.at(a, 0, 5.24 + i * .88), q.at(b, 0, 6.1 + i * .88), .03, '#26292a'); }
  s.on(q, 'berklee', .7, .12, 8.8, .98); s.on(q, 'berklee', .7, -.12, 8.8, .98, true);
  steps(k, f, at(1) + .3, at(2) - .3, 3, .42, .34); slab(k, f, at(2), at(5.5), 0, .5, 0, 1.55, '#b9b4a9', { finish: SURF.CONCRETE }); rail(k, f, at(2), at(5.5), 1.5, 1.45, { y: .48, colour: '#9aa0a2' });
}

function music(F) {
  const { k, s, far } = F, x0 = 440.1, x1 = 467.4, z0 = -49, z1 = -16.5, f = north(x0, x1, z1), w = west(x0, z0, z1), top = 13, ring = rect(x0, x1, z0, z1), PALE = '#b9b6b0', RED = '#b85c44';
  const plain = { wall: RED, finish: SURF.BRICK, glass: '#39464d', refl: .4, bay: 3.9, floor: 4.3, win: [.6, .55], recess: .2 };
  if (far) { k.prism(ring, 0, 9, plain, false); k.prism(ring, 9, top, { ...plain, wall: PALE }, '#b2b1ab'); return; }
  k.wall([x1, z0], [x0, z0], 0, top, plain); k.wall(w.a, w.b, 0, 9, { ...plain, blank: true }); k.wall(w.a, w.b, 9, top, { ...plain, wall: PALE, blank: true });
  roofing(k, ring, top, PALE, { finish: SURF.BRICK, height: .8 }); k.box(450, -38, 6, 3, top, top + 1.8, '#9ea4a4', { finish: SURF.IRON }); k.box(460, -30, 2.4, 2.4, top, top + 1.4, '#8f9596', { finish: SURF.IRON });
  const cols = spaced(.6, f.L - .6, 7, 1.1), pics = ['musicA', 'musicB', 'musicC'];
  openings(k, f, { y0: 4.5, y1: 8.95, cols, rows: [[5.5, 8]], wall: RED, trim: FRAME, sill: STONE, head: STONE, set: .24 });
  openings(k, f, { y0: 8.95, y1: top, cols, rows: [[9.7, 12]], wall: PALE, trim: FRAME, sill: '#e3ded3', soot: .95, set: .24 });
  cols.forEach(([a, b], i) => i !== 3 && s.on(f, pics[i % 3], (a + b) / 2, -.2, 6.75, Math.min(b - a - .2, 2.6)));
  belt(k, f, 4.45, .25, .14, STONE, { finish: SURF.LIMESTONE }); belt(k, f, 8.8, .3, .18, STONE, { finish: SURF.LIMESTONE }); belt(k, f, top + .8, .18, .16, '#dcd7cb', { deep: .4, finish: SURF.LIMESTONE });
  const B = f.L / 7; for (let i = 0; i <= 7; i++) if (i !== 3 && i !== 4) pier(k, f, Math.min(f.L - .5, Math.max(.5, .6 + (f.L - 1.2) * i / 7)), 1, 4.5, RED, { finish: SURF.BRICK });
  const o = { y1: 3.6, set: -.3, plinth: .6, transom: 2.7, cols: 2, bar: FRAME, depth: 6.5, wall: '#d8cfbd', back: '#8c3b33', floor: '#8b6b4b' };
  blind(k, f, 0, f.L, 3.6, 4.5, '#d3c8b2', SURF.LIMESTONE); quad(k, [f.at(0, -.32, 3.6), f.at(f.L, -.32, 3.6), f.at(f.L, 0, 3.6), f.at(0, 0, 3.6)], [tone(k, '#5a5348')], [0, -1, 0]);
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]]) shop(F, f, i * B + .55, j * B - .55, { ...o, room: i === 0, near: .5, farther: f.L - .5, theme: i ? null : guitars, doors: i === 3 ? [3.5 * B] : [], seed: 51 });
  s.on(f, 'instruments', f.L * .2, .06, 4.06, 8); s.on(f, 'rentals', f.L * .8, .06, 4.06, 8);
  const c = 3.5 * B, arc = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return [c - Math.cos(a) * 2.3, Math.sin(a) * 1.7]; });
  for (let i = 0; i < 8; i++) { const [a, d] = arc[i], [b, e] = arc[i + 1], m = [(a + b) / 2 - c, (d + e) / 2], n = [f.u[0] * m[0] + f.n[0] * m[1], 0, f.u[1] * m[0] + f.n[1] * m[1]]; quad(k, [f.at(a, d, 3.65), f.at(b, e, 3.65), f.at(b, e, 4.3), f.at(a, d, 4.3)], [tone(k, '#dcd3bf', .85), tone(k, '#dcd3bf', .85), tone(k, '#e8dfcc')], n); }
  for (const [y, d, m] of [[4.3, 1, 1], [3.65, -1, .45]]) quad(k, arc.map(([a, e]) => f.at(a, e, y)), [tone(k, '#dcd3bf', m)], [0, d, 0]);
  s.on(f, 'pick', c, 1.74, 4.85, 1.5); quad(k, [f.at(c - .5, 1.7, 4.3), f.at(c + .5, 1.7, 4.3), f.at(c, 1.7, 5.4)], [tone(k, '#8a1f1f')], [-f.n[0], 0, -f.n[1]]);
  const q = frame([x0 + .5, z1 + .15], [x0 + .5, z1 + 2.05]); beam(k, q.at(0, 0, 8.3), q.at(1.9, 0, 8.3), .07, '#2a2c2d'); beam(k, q.at(0, 0, 6.3), q.at(1.5, 0, 6.3), .06, '#2a2c2d'); s.on(q, 'pick', .98, .05, 7.2, 1.9); s.on(q, 'pick', .98, -.05, 7.2, 1.9, true);
  steps(k, f, .8, f.L - .8, 4, .58, .36, '#b7b1a6'); for (const t of [c - 2.2, c + 2.2, 3, f.L - 3]) { beam(k, f.at(t, .1, 1.5), f.at(t, 1.5, .95), .05, '#8e9496'); beam(k, f.at(t, 1.5, 0), f.at(t, 1.5, .95), .05, '#8e9496'); }
}
const guitars = q => {
  const { a, b, depth, crate, R } = q, C = ['#8d4a22', '#c98b3c', '#1d1d1f', '#a32a24', '#2a4b6b', '#e1d5bd'];
  for (let t = a + 1; t < b - 1; t += .95) for (const y of [1.25, 2.45]) { const c = C[Math.floor(R() * 6)]; crate(t, depth - .15, .42, .12, y, y + .5, c, undefined, 1.2); crate(t, depth - .15, .07, .08, y + .5, y + 1, '#3b2a1d'); }
  for (let t = a + 3; t < b - 3; t += 4.2) { crate(t, 3.1, 2, .7, .03, .95, '#6d4a31', '#d9ccb2'); crate(t, 1.3, 1.4, .5, .75, .95, '#1a1a1b'); crate(t + .1, 1.05, 1.2, .16, .95, 1.02, '#f3f1ea', undefined, 1.3); }
};

function soju(F) {
  const { k, s, far } = F, x0 = 417.1, x1 = 439.9, z0 = -49.3, z1 = -17.1, f = north(x0, x1, z1), w = west(x0, z0, z1), top = 7.2, ring = rect(x0, x1, z0, z1), B = '#a0654f';
  const plain = { wall: B, finish: SURF.BRICK, glass: '#333e44', refl: .4, bay: 5, floor: 7, win: [.3, .2], recess: .2, bars: [1, 0] };
  if (far) return k.prism(ring, 0, top + .8, plain, '#8c8a84');
  k.wall([x1, z0], [x0, z0], 0, top, { ...plain, blank: true }); k.wall(w.a, w.b, 0, top, { ...plain, blank: true }); roofing(k, ring, top, B, { finish: SURF.BRICK, height: .9, floor: '#8f8d86' });
  for (const [x, z, h] of [[424, -38, 1.7], [432, -33, 1.3], [429, -42, 1]]) k.box(x, z, 2.6, 2.2, top, top + h, '#a3a7a6', { finish: SURF.IRON });
  const cols = [[1.6, 7], [8.7, 14.1], [15.8, 21.2]];
  openings(k, f, { y0: 0, y1: top, cols, rows: [[.05, 4.3]], wall: B, trim: FRAME, set: .1, head: '#b7a78e', soot: .95, fill: () => true });
  cols.forEach(([a, b], i) => shop(F, f, a, b, { y1: 4.3, set: -.3, plinth: .7, transom: 3, cols: 4, doors: i === 1 ? [11.4] : [], room: !i, near: 1.2, farther: 21.6, depth: 8, theme: i ? null : cafe, wall: '#5b3a2a', back: '#2f4f4c', floor: '#5e4634', bar: '#17191a', seed: 70 }));
  for (const t of [1, 7.85, 14.95, 21.8]) slab(k, f, t - .55, t + .55, 0, top + .5, .01, .13, '#96604b', { finish: SURF.BRICK, lo: .85 });
  slab(k, f, 7.3, 15.5, top + .85, top + 2, -.35, .05, B, { finish: SURF.BRICK, rear: true }); slab(k, f, 7.1, 15.7, top + 2, top + 2.18, -.45, .16, '#cfc4ae', { finish: SURF.LIMESTONE, rear: true }); belt(k, f, top + .78, .16, .15, '#cfc4ae', { deep: .4, finish: SURF.LIMESTONE });
  slab(k, f, 10.6, 12.2, top + 1, top + 1.8, .05, .16, '#d6ccb8', { finish: SURF.LIMESTONE });
  belt(k, f, 5.25, .16, .16, '#86523f', { finish: SURF.LIMESTONE }); s.on(f, 'sojuba', 11.4, .17, 6.2, 5.2); s.on(f, 'sportsbar', 4.3, .17, 5.9, 4.4); s.on(f, 'grill', 18.5, .17, 5.9, 2.9);
  for (const t of [3.2, 6.6, 9.6]) { const a = f.p(t, 3.4); trough(k, a[0] - 1.4, a[1], 2.8, .75, .62); }
  cafeTables(k, frame(f.p(1, 1.3), f.p(20, 1.3)), [1.4, 4.2, 7], { colour: '#a3231f' }); slab(k, f, 14.6, 20.8, 0, .36, 0, 2.2, '#aaa49a', { finish: SURF.CONCRETE }); rail(k, f, 14.7, 20.7, 2.15, 1, { y: .34 });
}

function verb(F) {
  const { k, s, far } = F, WHITE = '#e9e8e3', CHAR = '#34383a', ORANGE = '#c4692f', wings = [rect(362.6, 427.5, -78.3, -62.3), rect(365, 383, -62.3, -32.8), rect(394.7, 406.2, -62.3, -30)];
  const motel = { wall: WHITE, glass: '#3a4b55', refl: .4, bay: 4.1, floor: 3.9, win: [.66, .56], recess: .22, bars: [2, 0] };
  for (const [i, r] of wings.entries()) k.prism(r, 0, 7.6, motel, far || i === 9 ? '#c9c8c2' : { floor: '#c9c8c2', wall: WHITE, height: .5, thick: .3 });
  const x0 = 393.7, x1 = 406, z1 = -16.7, f = north(x0, x1, z1), e = east(x1, -30, z1), w = west(x0, -30, z1), ring = rect(x0, x1, -30, z1);
  if (far) { k.prism(ring, 0, 3.6, { wall: ORANGE, glass: '#46565c', bay: 3, floor: 3.6, win: [.85, .85] }, false); k.prism(ring, 3.6, 6.2, { wall: CHAR, blank: true }, '#85847f'); return; }
  for (const r of wings.slice(0, 2)) for (const y of [3.75, 7.35]) for (const q of [north(r[0][0], r[1][0], r[2][1]), east(r[1][0], r[0][1], r[2][1])]) { slab(k, q, 0, q.L, y, y + .22, 0, 1.25, '#d6d5cf', { finish: SURF.PAINT }); if (y < 5) rail(k, q, .1, q.L - .1, 1.2, 1.05, { y: y + .2, colour: '#3c8f97', bars: .5 }); for (let t = .1; t < q.L; t += 4.1) if (y < 5) slab(k, q, t, t + .1, 0, 7.35, 1.1, 1.2, WHITE, { rear: true, top: false, finish: SURF.PAINT }); }
  for (const q of [f, e, w]) { k.wall(q.a, q.b, 3.7, 6.2, { wall: CHAR, blank: true }); for (let t = .25; t < q.L - .1; t += k.lod ? .9 : .45) slab(k, q, t - .06, t + .06, 3.9, 6.15, 0, .07, '#42474a', { top: false, bottom: false, finish: SURF.PAINT }); slab(k, q, -.1, q.L + .1, 3.35, 3.85, -.2, .32, ORANGE, { lo: .9, finish: SURF.PAINT }); slab(k, q, -.1, q.L + .1, 6.15, 6.35, -.3, .2, '#26292a', { finish: SURF.PAINT }); }
  k.cap(ring, 6.2, '#8a8983');
  shop(F, f, .3, f.L - .3, { y1: 3.4, set: -.25, cols: 6, doors: [6.1], plinth: .1, transom: 2.6, depth: 9, theme: cafe, wall: '#c98c55', back: '#31565c', floor: '#8d7a63', bar: '#1d2022', seed: 81, left: false, right: false }); shop(F, e, .3, e.L - .3, { y1: 3.4, set: -.25, cols: 6, plinth: .1, room: false, bar: '#1d2022' }); shop(F, w, .3, w.L - .3, { y1: 3.4, set: -.25, cols: 6, plinth: .1, room: false, bar: '#1d2022' });
  for (const t of [.2, 4.2, 8, f.L - .2]) pier(k, f, t, .3, 3.4, ORANGE, { out: .3, deep: .3, finish: SURF.PAINT }); for (const q of [e, w]) for (let i = 0; i < 4; i++) pier(k, q, .2 + i * (q.L - .4) / 3, .3, 3.4, ORANGE, { out: .25, deep: .3, finish: SURF.PAINT });
  s.on(f, 'verb', 5.4, .12, 5, 6.2); s.on(w, 'verb', w.L - 4, .12, 5, 5.4);
  const P = north(387.3, 393.7, -11.6); rail(k, P, 0, 6, 0, 1.1); rail(k, west(387.4, -20, -11.6), 0, 8.4, 0, 1.1); cafeTables(k, north(387.8, 393, -17.4), [1.3, 4.1], { colour: '#d97a3a' }); umbrella(k, 389.1, -16.2, '#5b8f5a'); umbrella(k, 391.9, -16.2, '#ece3c8'); umbrella(k, 390.5, -13.4, '#5b8f5a');
  for (const [x, c] of [[399.2, '#d77f9c'], [401.3, '#5aa5b5'], [404.4, '#d77f9c'], [395, '#5aa5b5']]) { k.cyl(x, -13.5, .3, .42, 0, .72, c, { seg: 12, cap: false }); k.cyl(x, -13.5, .36, .36, .62, .66, '#47372b', { seg: 10 }); shrub(k, x, -13.5, .42, .7, '#56763d', { y: .62, seed: x | 0, leaves: 14 }); }
  const b = west(388.2, -18.6, -12.6), high = Array.from({ length: 7 }, (_, i) => [i, 8.4 + Math.sin(i / 6 * Math.PI * .62) * 1.9]);
  for (const t of [1.1, 4.9]) k.box(388, b.p(t, 0)[1], .28, .28, 0, 4.4, '#2c3032', { finish: SURF.IRON }); for (const [o, n, q] of [[0, 1, b], [-.45, -1, b]]) for (let i = 0; i < 6; i++) quad(k, [q.at(i, o, 4.3), q.at(i + 1, o, 4.3), q.at(i + 1, o, high[i + 1][1]), q.at(i, o, high[i][1])], [tone(k, '#26292b')], [q.n[0] * n, 0, q.n[1] * n]);
  for (let i = 0; i < 6; i++) quad(k, [b.at(i, 0, high[i][1]), b.at(i + 1, 0, high[i + 1][1]), b.at(i + 1, -.45, high[i + 1][1]), b.at(i, -.45, high[i][1])], [tone(k, '#3c4042')], [0, 1, 0]); for (const [t, n] of [[0, -1], [6, 1]]) quad(k, [b.at(t, 0, 4.3), b.at(t, -.45, 4.3), b.at(t, -.45, high[t][1]), b.at(t, 0, high[t][1])], [tone(k, '#33373a')], [b.u[0] * n, 0, b.u[1] * n]); quad(k, [b.at(0, 0, 4.3), b.at(6, 0, 4.3), b.at(6, -.45, 4.3), b.at(0, -.45, 4.3)], [tone(k, '#17191a')], [0, -1, 0]);
  s.on(b, 'board', 3, .03, 6.35, 5.2); s.on(b, 'board', 3, -.48, 6.35, 5.2, true);
  rail(k, north(337, 356.5, -15.2), 0, 19.5, 0, 1.25, { bars: .16 }); rail(k, north(362.8, 386, -15.2), 0, 23.2, 0, 1.25, { bars: .16 });
}

function precast(F) {
  const { k, s, far } = F, x0 = 299.3, x1 = 332.8, z0 = -92, z1 = -15.6, f = north(x0, x1, z1), w = west(x0, z0, z1), e = east(x1, z0, z1), top = 16.6, C = '#cfc0a6', B = '#b0634c', G = '#22302c', ring = rect(x0, x1, z0, z1);
  const side = { wall: C, finish: SURF.CONCRETE, glass: '#36494f', refl: .5, bay: 6.3, floor: 4.15, win: [.84, .56], recess: .25, bars: [3, 1] };
  if (far) return k.prism(ring, 0, top, side, '#b5b2aa');
  k.wall([x1, z0], [x0, z0], 0, top, side); roofing(k, ring, top, C, { height: .8, finish: SURF.CONCRETE }); k.box(316, -60, 14, 9, top, top + 3, '#a8a69e', { finish: SURF.IRON }); k.box(312, -35, 5, 4, top, top + 2, '#8f9596', { finish: SURF.IRON }); k.box(322, -78, 6, 5, top, top + 2.2, '#b4b2aa', { finish: SURF.IRON });
  for (const q of [w, e]) { k.wall(q.a, q.b, 0, top, side); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const a = q.L * i / 12; slab(k, q, a + .6, a + q.L / 12 - .6, j * 4.15 + .08, j * 4.15 + .72, 0, .035, B, { finish: SURF.BRICK, left: false, right: false }); if (!j) pier(k, q, Math.max(.5, a), 1, top, C, { out: .16, deep: 0, finish: SURF.CONCRETE }); } belt(k, q, 8.1, .3, .22, '#ddd0b8', { finish: SURF.LIMESTONE }); }
  const cols = [[1.6, 3.9], [5.2, 10], [12.1, 21.4], [23.5, 28.3], [29.6, 31.9]], rows = [[.9, 3.5], [5, 7.6], [9.2, 11.7], [13.1, 15.5]];
  openings(k, f, { y0: 0, y1: top, cols, rows, wall: C, finish: SURF.CONCRETE, trim: G, glass: '#33474c', bay: 1.35, tall: 1.3, set: .3, soot: .95, fill: (i, j) => j === 0 && i === 2 ? true : null });
  shop(F, f, 12.1, 21.4, { y1: 3.5, set: -.3, plinth: .1, cols: 6, doors: [16.75], depth: 7, theme: lobby('#7d5b43', 1), wall: '#d8cfbd', floor: '#a59b8b', bar: G, seed: 91 }); slab(k, f, 12.1, 21.4, 0, .9, -.34, -.3, C, { top: false, finish: SURF.PAINT });
  for (const [a, b] of [[10.35, 11.75], [21.75, 23.15]]) for (const [y0, y1] of [[4.9, 7.7], [9.1, 11.8], [13, 15.6]]) slab(k, f, a, b, y0, y1, 0, .05, B, { finish: SURF.BRICK });
  for (const y of [7.68, 11.8, 15.6]) for (let t = 12.4; t < 21.2; t += .62) slab(k, f, t, t + .3, y + .12, y + .42, 0, .05, B, { left: false, right: false, finish: SURF.PAINT });
  belt(k, f, 8.15, .32, .3, '#ddd0b8', { finish: SURF.LIMESTONE }); belt(k, f, 4.35, .2, .1, '#ddd0b8', { finish: SURF.LIMESTONE });
  const g = [[7, .8], [11.4, 1.5], [14, 2.6], [19.5, 2.6], [22.1, 1.5], [26.5, .8]]; for (let i = 0; i < 5; i++) { const [a, h] = g[i], [b, m] = g[i + 1], y = Math.max(h, m); slab(k, f, a, b, top + .8, top + .8 + y, -.4, .05, C, { finish: SURF.CONCRETE, rear: true }); slab(k, f, a - .08, b + .08, top + .8 + y, top + .98 + y, -.5, .16, '#ddd0b8', { rear: true, finish: SURF.LIMESTONE }); } slab(k, f, 14.6, 18.9, top + .9, top + 3, .05, .1, B, { finish: SURF.BRICK });
  awning(k, f, 14.2, 19.3, 3.75, { out: 2, drop: .75, colour: '#1c1f20', valance: .45 }); s.on(f, 'n1295', 16.75, 2.02, 2.78, 3.7);
  slab(k, f, 1, 11.6, 0, .6, 1.5, 1.85, B, { finish: SURF.BRICK, rear: true }); slab(k, f, 22, 32.4, 0, .6, 1.5, 1.85, B, { finish: SURF.BRICK, rear: true }); for (let i = 0; i < 9; i++) { shrub(k, x0 + 1.7 + i * 1.12, z1 + .85, .5, .85, ['#4f6f3a', '#607d42'][i % 2], { seed: i }); shrub(k, x0 + 22.7 + i * 1.12, z1 + .85, .5, .85, ['#607d42', '#4f6f3a'][i % 2], { seed: i + 20 }); }
  for (const x of [334.4, 336.4]) { k.box(x, -15.2, .6, .6, 0, 1.9, B, { finish: SURF.BRICK }); k.box(x, -15.2, .76, .76, 1.9, 2.05, '#ddd0b8', { finish: SURF.LIMESTONE }); }
}

function garden(F) {
  const { k, s, far } = F, f = north(240.8, 279, -15); k.prism(rect(246.2, 254.6, -46.5, -25.8), 0, 4.2, { wall: '#4a4f50', blank: true }, '#6c6f6d'); k.prism(rect(254.6, 267, -41.4, -32.2), 0, 3.6, { wall: '#5d4a3a', blank: true }, '#6c6f6d'); if (far) return;
  const W = ['#a67a4e', '#94693f', '#b18658', '#9d7148']; for (let y = 0, j = 0; y < 1.75; y += .25, j++) for (let t = .05, i = j; t < f.L - .1; i++) { const n = Math.min(f.L - .05, t + 3.1 + (i * 7 % 3) * .5); slab(k, f, t, n - .02, y + .06, y + .285, -.02, .03, W[(i * 3 + j) % 4], { left: false, right: false, rear: true, finish: SURF.PAINT }); t = n; } for (let t = .1; t <= f.L; t += 3.15) slab(k, f, t - .06, t + .06, 0, 1.95, -.12, -.02, '#6f4d30', { rear: true, finish: SURF.PAINT });
  for (const [x, z, w, d, c] of [[252, -20, 7, 5, '#3f6ea8'], [261, -21, 6.5, 5, '#6a4d8f'], [271, -21, 6.5, 5, '#3f6ea8']]) {
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(x + a * (w / 2 - .1), z + b * (d / 2 - .1), .05, .05, 0, 2.5, '#d5d6d3', { seg: 6, cap: false, finish: SURF.IRON });
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * w / 2, 2.5, z + b * d / 2]); q.forEach((p, i) => { const r = q[(i + 1) % 4], m = [(p[0] + r[0]) / 2 - x, (p[2] + r[2]) / 2 - z], l = Math.hypot(...m), n = [m[0] / l, 1, m[1] / l]; k.poly([p, r, [x, 4, z]], tone(k, c, i % 2 ? .9 : 1.05), SURF.CANVAS, n); k.poly([p, r, [x, 3.97, z]], tone(k, c, .5), SURF.CANVAS, n.map(v => -v)); k.poly([p, r, [r[0], 2.25, r[2]], [p[0], 2.25, p[2]]], tone(k, c, .85), SURF.CANVAS, [n[0], 0, n[2]]); });
    cafeTables(k, north(x - 3, x + 3, z - .5), [1.4, 4.4], { colour: '#8d5a34' });
  }
  beam(k, [275.6, 0, -16], [275.6, 6, -16], .08, '#c9cbca'); k.poly([[275.6, 5.9, -16], [277.5, 5.7, -15.9], [277.5, 4.7, -15.9], [275.6, 4.8, -16]], '#b5222a', SURF.CANVAS, [0, 0, 1]); k.poly([[275.6, 5.9, -16], [277.5, 5.7, -15.9], [277.5, 4.7, -15.9], [275.6, 4.8, -16]], '#9a1d24', SURF.CANVAS, [0, 0, -1]);
}

function garage(F) {
  const { k, s, far } = F, x0 = 215.3, x1 = 240.4, z0 = -50.5, z1 = -17.9, f = north(x0, x1, z1), e = east(x1, z0, z1), w = west(x0, z0, z1), ring = rect(x0, x1, z0, z1), top = 8, T = '#b39b78', BLUE = '#2f6da3';
  const plain = { wall: T, finish: SURF.BRICK, glass: '#3f6a6c', refl: .35, bay: 5, floor: 4, win: [.62, .5], recess: .2, bars: [4, 3] };
  if (far) return k.prism(ring, 0, top, plain, '#8f8d86');
  k.wall([x1, z0], [x0, z0], 0, top, plain); for (const q of [e, w]) k.wall(q.a, q.b, 0, top, plain); roofing(k, ring, top, T, { finish: SURF.BRICK, height: .8, floor: '#8f8d86' });
  const cols = spaced(.6, f.L - .6, 5, 1); openings(k, f, { y0: 4.1, y1: top, cols, rows: [[4.9, 7.1]], wall: T, trim: '#2f5f60', glass: '#4b7c7c', bay: .68, tall: .72, sill: '#cfc3aa', set: .22 }); belt(k, f, 3.75, .42, .1, BLUE, { finish: SURF.PAINT }); belt(k, f, top + .8, .16, .12, '#cfc3aa', { deep: .4, finish: SURF.LIMESTONE });
  for (let i = 0; i <= 5; i++) pier(k, f, Math.min(f.L - .5, Math.max(.5, .6 + (f.L - 1.2) * i / 5)), 1, 3.8, BLUE, { out: .08, finish: SURF.PAINT });
  const W = (f.L - 1.2) / 5, at = i => .6 + W * i, o = { y1: 3.75, set: -.3, depth: 12, glass: false, wall: '#6d675c', back: '#2e2c2a', floor: '#55524c', ceiling: '#4b4842' };
  shop(F, f, at(1) + .5, at(3) - .5, { ...o, theme: cars }); blind(k, frame(f.p(0, -.25), f.p(f.L, -.25)), at(3) + .5, at(4) - .5, 0, 3.75, '#8f9698'); if (!k.lod) for (let y = .2; y < 3.7; y += .28) slab(k, f, at(3) + .5, at(4) - .5, y, y + .04, -.25, -.22, '#72797b', { left: false, right: false, finish: SURF.IRON });
  for (const i of [0, 4]) shop(F, f, at(i) + .5, at(i + 1) - .5, { y1: 3.75, set: -.3, plinth: .9, transom: 2.7, cols: 4, bar: BLUE, depth: 4, wall: '#cfc6b2', back: '#a79d89', theme: office('#3c4b55'), doors: [], seed: 98 + i });
  for (const t of [at(1) + .4, at(2), at(3) - .4, at(4) - .4]) { const q = f.p(t, .5); k.cyl(...q, .11, .11, 0, 1.05, '#e0b02d', { seg: 9, finish: SURF.PAINT }); }
  for (let t = .2; t < f.L; t += .7) if (Math.sin(t * 1.3) > -.35) shrub(k, x0 + t, z1 + .1, .45, .5 + .4 * Math.abs(Math.sin(t)), ['#4c6b38', '#5d7c3f'][(t * 3 | 0) % 2], { y: top + .1 - .5 * Math.abs(Math.sin(t * 2)), seed: t * 9 | 0, leaves: 12 });
  const a = north(217, 227.5, -24), b = north(229, 239.5, -23); for (const [q, id, lift] of [[a, 'billA', 1.6], [b, 'billB', 2.1]]) { const y = top + lift; slab(k, q, 0, 10.5, y, y + 4.3, -.4, 0, '#d9dad7', { rear: true, finish: SURF.IRON }); s.on(q, id, 5.25, .03, y + 2.15, 10.1); for (const t of [1, 4, 6.5, 9.5]) { beam(k, q.at(t, -.2, top), q.at(t, -.2, y), .18, '#4a5052'); beam(k, q.at(t, -2.6, top), q.at(t, -.4, y + 3), .12, '#4a5052'); } slab(k, q, -.2, 10.7, y - .25, y - .15, -.5, .9, '#5a6062', { rear: true, finish: SURF.IRON }); }
}
const cars = q => { const { a, b, depth, crate } = q; for (const [t, d, c] of [[a + 2.1, 5, '#7f1f1c'], [b - 2.2, 7, '#c9ccce']]) { crate(t, d, 1.85, 4.3, .35, 1.02, c); crate(t, d + .2, 1.55, 2.2, 1.02, 1.48, '#1d2226'); for (const e of [-.66, .66]) crate(t + e, d - 2.17, .34, .05, .62, .78, '#fff3d6', undefined, 1.4); } for (const t of [a + .4, b - .4]) for (let d = 3; d < depth; d += 4) crate(t, d, .4, .4, .03, 3.7, '#8d877c'); };

export const NORTH_EAST = [corner, music, soju, verb, precast], NORTH_WEST = [garden, garage];

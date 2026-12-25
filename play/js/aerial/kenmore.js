import { SURF, beam } from './kit.js';
import { archWindow } from './theatres-parts.js';
import { front, xyz, pane, face, slab, letters, glass, awning, bollard } from './shop-parts.js';

const HOME = 'fenway', brick = '#9a5f45', stone = '#aeaca4', cream = '#cfc5aa', slate = '#403a39', cap = '#33241f', trim = '#8b8679', pale = '#c4c0b4';
const A = [201.6, -517.1], Z = [173, -516.5], WEST = [101.3, -508.2];
const F = front(A, Z), G = front([173.1, -510.8], WEST), E = front([202.9, -479.5], A);
const HOTEL = [[101.3, -476.8], [101.1, -487.4], [102, -487.4], [101.3, -508.2], [173.1, -510.8], [173, -516.5], [201.6, -517.1], [202.9, -479.5], [160.3, -478.6]];
const LIFT = [[156.8, -514.7], [156.9, -513.5], [158.3, -512], [159.7, -512.1], [160.2, -513], [160.2, -514.5], [158.7, -515.8], [157.8, -515.8]];
const EAVE = 18.9, WINGEAVE = 15.8, base = 6.6, step = 3.05;

function sash(k, f, s, y, w, h) {
  pane(k, f, s - w / 2 - .14, s + w / 2 + .14, y - .14, y + h + .14, pale, { d: .05 }); pane(k, f, s - w / 2, s + w / 2, y, y + h, '#7f93a8', { d: .07 });
  if (k.lod) return;
  slab(k, f, s - .03, s + .03, 0, .1, y, y + h, '#e6e4dc'); slab(k, f, s - w / 2, s + w / 2, 0, .1, y + h * .62, y + h * .62 + .05, '#e6e4dc');
}
function bow(k, f, s, w, y0, floors, out) {
  const ring = [[-w / 2, 0], [-w / 2 + .15, out * .55], [-w * .28, out], [w * .28, out], [w / 2 - .15, out * .55], [w / 2, 0]].map(([a, d]) => f.at(s + a, d));
  const y1 = y0 + floors * step;
  k.prism(ring, y0 - .9, y1, stone, stone);
  if (k.lod === 2) return;
  k.cap(ring, y0 - .9, stone, 0, true);
  for (let i = 0; i < floors; i++) {
    const y = y0 + i * step + .35;
    for (const [a, b] of [[1, 2], [2, 3], [3, 4]]) { const g = front(ring[a], ring[b]), m = a === 2 ? .18 : .22; glass(k, g, m, g.L - m, y, y + 1.75, a === 2 ? 2 : 1, 2, { frame: '#dcdad2', pane: '#7f93a8', w: .06, out: .06 }); }
    k.sweep(ring, y0 + (i + 1) * step - .12, [[0, 0], [.14, .04], [.14, .16], [0, .2]], pale, { closed: false });
  }
  k.sweep(ring, y1, [[0, 0], [.2, .08], [.2, .2], [0, .2]], pale, { closed: false });
  for (let i = 0; i + 1 < ring.length; i++) { const g = front(ring[i], ring[i + 1]); slab(k, g, 0, g.L, -.12, .02, y1 + .75, y1 + .88, pale); if (!k.lod) for (let q = .15; q < g.L; q += .3) slab(k, g, q - .05, q + .05, -.1, 0, y1 + .2, y1 + .75, pale); }
}
function dormer(k, f, s, y, w, h, round = true) {
  slab(k, f, s - w / 2, s + w / 2, -2.4, .12, y, y + h, stone); glass(k, { ...f, at: (a, d = 0) => f.at(a, d + .12) }, s - w * .3, s + w * .3, y + .7, y + h - .5, 3, 2, { frame: '#dcdad2', pane: '#7f93a8' });
  const n = round ? 8 : 2, P = (i, d) => { const t = -1 + 2 * i / n; return xyz(f, s + t * (w / 2 + .25), d, y + h + (round ? .75 * Math.sqrt(Math.max(0, 1 - t * t)) : .95 * (1 - Math.abs(t)))); };
  for (let i = 0; i < n; i++) { const a = P(i, .3), b = P(i + 1, .3); k.poly([a, b, P(i + 1, -2.4), P(i, -2.4)], pale, 0, [0, 1, 0]); }
  k.poly([...Array.from({ length: n + 1 }, (_, i) => P(i, .3))], pale, 0, [f.n[0], 0, f.n[1]]);
  slab(k, f, s - w / 2 - .25, s + w / 2 + .25, -2.4, .3, y + h - .12, y + h + .02, pale, { bottom: true });
}
function mansard(k, ring, y0, y1, lean, peak = true) {
  const mid = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]), pull = d => ring.map(([x, z]) => [x + Math.sign(mid[0] - x) * d, z + Math.sign(mid[1] - z) * d]);
  k.sweep(ring, y0, [[0, -.5], [.18, -.4], [.18, -.2], [.42, -.05], [.42, .1], [0, .1]], pale);
  k.loft(ring, y0 + .1, pull(lean), y1, slate, SURF.SLATE);
  if (peak) { k.loft(pull(lean), y1, pull(lean - .55), y1 + .75, cap); k.cap(pull(lean - .55), y1 + .75, '#4a4644'); } else k.cap(pull(lean), y1, '#d9d9d5');
}
function wallOf(k, f, s0, s1, floors, eave, windows) {
  slab(k, f, s0, s1, 0, .1, eave - step - .1, eave - .4, cream);
  slab(k, f, s0, s1, 0, .16, eave - step - .25, eave - step - .1, trim);
  if (k.lod === 2) return;
  for (const s of windows) for (let i = 0; i < floors; i++) {
    const y = base + .55 + i * step, top = i === floors - 1;
    sash(k, top ? { ...f, at: (a, d = 0) => f.at(a, d + .1) } : f, s, y, 1.05, 1.75);
    if (!top) { slab(k, f, s - .7, s + .7, 0, .05, y + 1.95, y + 2.95, '#a08f7a'); slab(k, f, s - .75, s + .75, 0, .1, y - .22, y - .12, trim); }
  }
  if (!k.lod) for (const s of [s0 + .28, s1 - .28]) for (let y = base; y < eave - step; y += .62) slab(k, f, s - .28, s + .28, 0, .09, y, y + .5, trim);
}
function hotel(k) {
  k.prism(HOTEL, 0, WINGEAVE, (i, p, q) => ({ wall: brick, finish: SURF.BRICK, glass: '#5d6d7c', bay: 3.6, floor: step + .1, win: [.36, .56], recess: .12, blank: Math.max(p[1], q[1]) < -505 }), '#d6d5cf');
  const towers = [[A, F.at(11.2), F.at(11.2, -11), F.at(0, -11)], [F.at(18), F.at(F.L), F.at(F.L, -11), F.at(18, -11)]], mid = [F.at(11.2, -2.6), F.at(18, -2.6), F.at(18, -11), F.at(11.2, -11)];
  for (const r of [...towers, mid]) k.prism(r, WINGEAVE, EAVE, { wall: brick, finish: SURF.BRICK, blank: true }, false);
  k.prism([F.at(0, -11), F.at(F.L, -11), [173.6, -481], [202.3, -481]], WINGEAVE, EAVE + 2.9, { wall: brick, finish: SURF.BRICK, glass: '#5d6d7c', bay: 3.6, floor: 3, win: [.36, .56], recess: .12 }, '#d9d8d3');
  for (const r of towers) mansard(k, r, EAVE, EAVE + 5.2, 1.7); mansard(k, mid, EAVE, EAVE + 4.2, 1.4);
  const long = [G.at(.1), G.at(G.L), G.at(G.L, -9), G.at(.1, -9)];
  mansard(k, long, WINGEAVE, WINGEAVE + 3.9, 2.2, false);
  for (const [f, s0, s1] of [[F, -.12, F.L + .12], [G, .1, G.L + .1], [E, 0, E.L + .12]]) {
    slab(k, f, s0, s1, 0, .22, 0, base - .5, stone, { finish: SURF.ASHLAR }); slab(k, f, s0, s1, 0, .4, base - .5, base - .2, pale, { bottom: true }); slab(k, f, s0, s1, 0, .3, 0, .9, '#8f7669');
    if (!k.lod) for (let y = 1.5; y < base - 1; y += .62) slab(k, f, s0, s1, .2, .25, y, y + .05, '#8c8a83');
  }
  wallOf(k, F, 0, 11.2, 4, EAVE, [1.7, 9.5]); wallOf(k, F, 18, F.L, 4, EAVE, [19.7, F.L - 1.7]);
  const M = { ...F, at: (s, d = 0) => F.at(s, d - 2.6) };
  k.prism(mid.map((p, i) => i < 2 ? F.at(i ? 18 : 11.2, 0) : F.at(i === 2 ? 18 : 11.2, -2.6)), 0, base + 1, stone, pale);
  wallOf(k, M, 11.2, 18, 4, EAVE, [12, 17.2]);
  bow(k, F, 5.6, 4.7, base + 1 + step, 2, 1); bow(k, F, 23.3, 4.7, base + 1 + step, 2, 1); bow(k, M, 14.6, 3.7, base + 1 + step, 2, .9);
  for (const s of [5.6, 23.3]) { slab(k, F, s - 1.9, s + 1.9, 0, .5, base - 1, base + 3.1, stone); if (k.lod < 2) glass(k, { ...F, at: (a, d = 0) => F.at(a, d + .5) }, s - 1.5, s + 1.5, base + .55, base + 2.3, 4, 2, { frame: '#dcdad2', pane: '#7f93a8' }); }
  for (const s of [5.6, 23.3]) dormer(k, F, s, EAVE - 2.6, 3.2, 3.6); dormer(k, M, 14.6, EAVE - 2.4, 3.6, 3.2, false);
  const bays = [6.2, 18.2, 30.2, 42.2, 54.2, 66];
  wallOf(k, G, 0, G.L, 3, WINGEAVE, bays.flatMap(s => [s - 4.2, s + 4.2]).filter(s => s > .8 && s < G.L - .8));
  for (const s of bays) { if (k.lod < 2) bow(k, G, s, 4.4, base + 1, 2, 1); dormer(k, G, s, WINGEAVE - 2.6, 3, 3.3); }
  wallOf(k, E, 0, E.L, 3, WINGEAVE, [3, 7.4, 11.8, 16.2, 20.6, 25, 29.4, 33.8]);
  if (k.lod === 2) return;
  archWindow(k, F, 14.6, 0, 4.1, 5.3, { glass: '#3e4a54', stone: pale, ring: .3, depth: .3, sill: false, finish: 0 });
  awning(k, F, 11.7, 17.5, 3, 3.7, 3.2, '#1c1b22', { valance: .7 });
  for (const s of [11.8, 17.4]) slab(k, F, s - .05, s + .05, 3.05, 3.15, 0, 3, '#1c1b22');
  slab(k, F, 12.8, 16.4, 0, .3, 0, 2.7, '#1b1a1a');
  face(k, F, 14.6, base + .35, .06, 5.8, .5, letters('HOTEL COMMONWEALTH', '#b98f45', { font: '400 # Georgia, serif', size: .8 }), { px: 512, glow: .2 });
  for (const s of [2.6, 8.6, 20.3, 26.3]) glass(k, { ...F, at: (a, d = 0) => F.at(a, d + .24) }, s - 1.3, s + 1.3, .95, 4.9, 2, 3, { frame: '#d3cfb8', pane: '#4c5c66' });
  face(k, F, 8.6, 3.3, .36, 2.6, .5, letters('ROW 34', '#f0eee6', { back: '#1a1a1c', size: .7 }), { px: 256, glow: .3 });
  for (const s of bays) archWindow(k, { ...G, at: (a, d = 0) => G.at(a, d + .22) }, s, .9, 4.6, 4.4, { glass: '#47565f', stone: pale, ring: .25, depth: .12, sill: false, finish: 0 });
  for (const s of bays.slice(1, -1)) glass(k, { ...G, at: (a, d = 0) => G.at(a, d + .24) }, s + 4.6, s + 7.4, .95, 4.5, 2, 3, { frame: '#d3cfb8', pane: '#4c5c66' });
  const door = { ...G, at: (a, d = 0) => G.at(a, d + .24) };
  slab(k, door, 9.7, 14.7, 0, .5, 3.1, 3.9, '#5a4b42'); face(k, door, 12.2, 3.5, .54, 3.6, .5, letters('KENMORE', '#f4f6f2', { back: '#16784c', size: .72 }), { px: 256, glow: .3 }); pane(k, door, 9.9, 14.5, 0, 3.1, '#201f20', { d: .12 });
  k.cyl(158.5, -513.9, 1.75, 1.75, 0, 4, '#4f5d60', { seg: 14 }); k.cyl(158.5, -513.9, 1.95, 1.95, 4, 4.45, '#5a4b42', { seg: 14 }); k.cyl(158.5, -513.9, 1.85, 1.85, 0, .8, '#8f7669', { seg: 14 }); k.cyl(158.5, -513.9, 1.8, 1.8, 2.6, 3.1, '#16784c', { seg: 14 });
  if (k.lod) return;
  for (const s of [12.4, 16.8]) { slab(k, F, s - .14, s + .14, .3, .55, 3.9, 4.6, '#26221f'); slab(k, F, s - .1, s + .1, .33, .52, 4, 4.45, '#f2dda0'); }
  for (const p of [F.at(11.2, 2.6), F.at(18, 2.6)]) { k.cyl(...p, .42, .5, 0, .6, '#25262a', { seg: 9 }); k.dome(...p, .62, .6, .95, '#46552f', { seg: 9, rings: 4, finish: SURF.SHRUB }); }
}

const S0 = [128.2, -538.6], S1 = [168.7, -542.6], C = front(S0, S1), steel = '#a9b0b4';
function busway(k) {
  const L = C.L, W = s => 3.2 + 3.4 * s / L, rise = s => 3.5 + 1.3 * s / L;
  const rib = (s, t) => { const a = Math.PI * (1 - t) * .92, w = W(s), h = rise(s); return xyz(C, s, Math.cos(a) * w, Math.max(.4, Math.sin(a) * h + .55 * t)); };
  k.poly([xyz(C, -1, 3, .02), xyz(C, L + 2, 5.4, .02), xyz(C, L + 2, -5.4, .02), xyz(C, -1, -3, .02)], '#96604f', SURF.BRICK, [0, 1, 0]);
  const n = k.lod === 2 ? 3 : 11, m = k.lod ? 6 : 12;
  for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) beam(k, rib(L * i / n, j / m), rib(L * i / n, (j + 1) / m), .17, steel, { metal: true });
  if (k.lod === 2) return;
  for (const t of [.12, .3, .5, .7, .88, 1]) for (let i = 0; i < n; i++) beam(k, rib(L * i / n, t), rib(L * (i + 1) / n, t), .09, steel, { metal: true });
  if (!k.mobile || !k.lod) {
    const T = k.T, pts = [], idx = [], q = 10;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= q; j++) { const p = rib(L * i / n, .12 + .88 * j / q); pts.push(p[0], p[1] + .22, p[2]); }
    for (let i = 0; i < n; i++) for (let j = 0; j < q; j++) { const a = i * (q + 1) + j, b = a + q + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setIndex(idx); g.computeVertexNormals();
    const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#a8cfc9', transparent: true, opacity: .3, roughness: .12, metalness: .1, side: T.DoubleSide, depthWrite: false })); mesh.castShadow = false; k.extras.push(mesh);
  }
  for (const s of [9, 22, 35]) {
    slab(k, C, s - .06, s + .06, -.06, .06, 0, 3, '#7c8386'); slab(k, C, s - 1, s + 1, -.05, .05, 2.45, 2.85, '#1b7a4d');
    for (const [f, d] of [[C, .07], [front(C.b, C.a), .07]]) face(k, f, f === C ? s : L - s, 2.65, d, 1.9, .36, letters('KENMORE', '#ffffff', { back: '#1b7a4d', size: .78 }), { px: 256, glow: .35 });
    slab(k, C, s + 2, s + 5, -.35, .35, .4, .52, '#3c3f41', { bottom: true }); for (const q of [2.3, 4.7]) slab(k, C, s + q - .05, s + q + .05, -.3, .3, 0, .4, '#3c3f41');
  }
  if (!k.lod) for (let s = 0; s <= L; s += 3.7) bollard(k, ...C.at(s, W(s) + 1), '#777c7e', .95);
}
const pad = [[127.3, -536.2], [169.1, -536.7], [168.8, -548.9], [127.4, -541.9]];
export const kenmore = [
  { name: 'Hotel Commonwealth', home: HOME, outline: [HOTEL, LIFT], height: 25, wide: true, ghost: true, error: [.12, .7, 3], build: hotel },
  { name: 'Kenmore busway', home: HOME, outline: [pad], height: 5.6, wide: true, ghost: true, open: true, error: [.12, .7, 3], build: busway, walls: [9, 22, 35].map(s => { const r = [C.at(s + 2, -.4), C.at(s + 5, -.4), C.at(s + 5, .4), C.at(s + 2, .4)]; return [...r, r[0]]; }) }
];

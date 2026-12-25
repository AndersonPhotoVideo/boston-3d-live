import { SURF, beam, tidy } from './kit.js';
import { front, edges, pane, slab, awning, face, letters, xyz } from './shop-parts.js';

const B = [[538.8, -415.1], [574, -455], [560.4, -464.7], [558.8, -472.3], [548, -487], [514, -466], [504.5, -459.5]], C = [[498.3, -467.3], [485.9, -483.2], [491.7, -486.3], [496.7, -490.2], [488.3, -499.1], [511.9, -518.2], [516, -513], [518, -496], [505, -485], [507.6, -476]];
const O = [522.9, -443.3], u = [-.591, -.807], v = [.778, -.628], at = (a, b) => [O[0] + u[0] * a + v[0] * b, O[1] + u[1] * a + v[1] * b];
const TOWER = [at(0, 0), at(27, 0), at(27, 14), at(50.8, 14), at(50.8, 44.6), at(0, 44.6)];
const brick = '#a35b3f', sill = '#d3c6b2', black = '#25282a', green = '#2f6d58', H = 26.6;
const upper = n => ({ wall: brick, finish: SURF.BRICK, glass: '#33424c', refl: .35, bay: n, floor: 3.85, win: [.42, .58], recess: .25, bars: [1, 1], metal: 0 });
const curtain = { wall: '#72858f', glass: '#48667a', refl: .55, bay: 1.6, floor: 3.95, win: [.94, .9], recess: .08, bars: [0, 1], metal: .4 };

function block(k, ring, shops) {
  const list = edges(tidy(ring)), long = list.filter(f => f.L > 14);
  k.prism(ring, 0, 6.2, { wall: black, glass: '#34444a', refl: .4, bay: 3.3, floor: 3.1, win: [.8, .78], recess: .2, bars: [1, 0], metal: 0 }, false);
  k.prism(ring, 6.2, H, upper(3.3), { floor: '#7b766e', wall: brick, height: .5, finish: SURF.BRICK });
  for (const f of long) {
    slab(k, f, 0, f.L, 0, .3, 5.9, 6.5, black);
    if (k.lod === 2) continue;
    const n = Math.round(f.L / 3.3), w = f.L / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) slab(k, f, w * (i + .5) - .85, w * (i + .5) + .85, 0, .12, 7.05 + j * 4.08, 7.2 + j * 4.08, sill);
  }
  const heavy = shops ? [front(ring[6], ring[0])] : [front(ring[1], ring[0])];
  for (const q of heavy) {
    const f = q.n[0] * (q.at(q.L / 2)[0] - ring.reduce((a, p) => a + p[0] / ring.length, 0)) + q.n[1] * (q.at(q.L / 2)[1] - ring.reduce((a, p) => a + p[1] / ring.length, 0)) > 0 ? q : front(q.b || ring[0], q.a || ring[6]);
    slab(k, f, -.6, f.L + .6, 0, .9, 26.1, 26.9, black, { bottom: true }); slab(k, f, -.3, f.L + .3, 0, .45, 25.4, 26.1, black);
    if (k.lod < 2) for (let s = .4; s < f.L; s += k.lod ? 2.6 : 1.3) slab(k, f, s - .14, s + .14, .4, .82, 25.5, 26.1, black);
    if (shops && k.lod < 2) { const n = Math.round(f.L / 3.3), w = f.L / n; for (let i = 0; i < n; i++) if (i % 4 !== 2) awning(k, f, w * i + .3, w * (i + 1) - .3, 2.7, 3.5, 1.3, green); if (!k.lod) face(k, f, f.L * .5, 5.6, .34, 9, .55, letters('ATLANTIC WHARF', '#d8d2c2', { font: '600 # Georgia, serif', stretch: 2 })); }
  }
}
function tower(k) {
  k.prism(TOWER, 0, 6, { ...curtain, floor: 6, bay: 3.2 }, false); k.prism(TOWER, 6, 113, curtain, '#8b9094');
  const I = [at(4, 4), at(46.8, 18), at(46.8, 40.6), at(4, 40.6)];
  k.prism(I, 113, 121, { ...curtain, wall: '#b7c5cb', glass: '#93abb7' }, '#a7adb0');
  if (k.lod === 2) return;
  for (const f of edges(tidy(TOWER))) if (f.L > 20) for (let i = 0; i <= 3; i++) { const s = f.L * i / 3; slab(k, f, Math.max(0, s - .16), Math.min(f.L, s + .16), 0, .5, H, 114.5, '#dfe4e5'); }
}
export const atlanticWharf = [{ name: 'Atlantic Wharf', home: 'chinatown', outline: [[[508.5, -475.8], [515.1, -467.3], [504.8, -459.3], [536.9, -418.5], [580.7, -452.5], [531.0, -515.5], [523.6, -509.7], [515.4, -520.2], [489.1, -499.7], [497.3, -489.3], [487.0, -481.3], [497.9, -467.6]]], height: 121, wide: true, ghost: true, error: [.25, 1, 4], build(k) { block(k, B, true); block(k, C, false); tower(k); } }];

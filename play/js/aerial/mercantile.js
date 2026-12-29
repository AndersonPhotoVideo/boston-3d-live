import { SURF, inset, tidy } from './kit.js';
import { front, pane, slab, xyz, face } from './theatres-parts.js';
import { loopSides } from './wharves.js';
import { brackets, granite } from './stateblock.js';

const M = [[330, -139.7], [303.9, -157.5], [354.6, -230.9], [380.7, -213]], stone = '#66635d', band = '#807b71', slate = '#565b5f', glass = '#28323a';
function build(k) {
  const near = k.lod === 0, run = 11.4, sides = loopSides(M), rise = 4.6;
  let top = 0;
  for (const f of sides) { top = granite(k, f, { base: 4.4, fl: 3.75, floors: 4, bay: 2.95, piers: true, face: stone, lintel: band, arches: false, pier: 3 }); brackets(k, f, top, 1.05, band, .95); }
  const y0 = top + .22, y1 = y0 + rise, R = tidy(M), U = inset(M, run);
  k.loft(R, y0, tidy(U), y1, slate, k.lod === 2 ? 0 : SURF.SLATE);
  const long = sides.filter(f => f.L > 50), short = sides.filter(f => f.L < 50);
  for (const f of long) {
    const n = 10, w = f.L / n;
    for (let i = 1; i < n; i++) {
      const s = w * i, reach = Math.min(run, s, f.L - s);
      if (k.lod === 2) continue;
      const P = (d, t) => y0 + rise * d / run + t, e = .24, A = (q, d, t) => xyz(f, s + q, -d, P(d, t));
      k.poly([A(-e, 0, .7), A(e, 0, .7), A(e, reach, .7), A(-e, reach, .7)], '#7b7f80', 0, [f.n[0], 2, f.n[1]]);
      for (const q of [-1, 1]) k.poly([A(q * e, 0, -.1), A(q * e, 0, .7), A(q * e, reach, .7), A(q * e, reach, -.1)], '#6b4a40', near ? SURF.BRICK : 0, [f.u[0] * q, 0, f.u[1] * q]);
      k.poly([A(-e, 0, -.1), A(e, 0, -.1), A(e, 0, .7), A(-e, 0, .7)], '#7b7f80', 0, [f.n[0], 0, f.n[1]]);
    }
    if (k.lod < 2) for (let i = 1; i < n - 1; i++) for (const [t, d] of near ? [[.3, 3], [.68, 3], [.34, 7.2], [.7, 7.2]] : [[.5, 3]]) {
      const s = w * (i + t), h = q => y0 + rise * q / run + .12, z = near ? .55 : 1.7, a = d - .8, b = d + .8;
      k.poly([xyz(f, s - z, -a, h(a)), xyz(f, s + z, -a, h(a)), xyz(f, s + z, -b, h(b)), xyz(f, s - z, -b, h(b))], '#8c9da3', 0, [f.n[0] * rise, run, f.n[1] * rise]);
    }
  }
  const f = long[0], g = f.L - run, mid = -15.8, peak = y1 + 1.5, rib = '#b9bab4';
  k.wall(...[[run, g]].flatMap(([a, b]) => [f.at(a, -run), f.at(b, -run)]), y1, y1 + .5, rib);
  const o = long[1];
  k.wall(o.at(run, -run), o.at(o.L - run, -run), y1, y1 + .5, rib);
  const V = (s, d, y) => xyz(f, s, d, y), far = -(2 * -mid - run);
  for (const [a, b, c] of [[run, f.L * .52, rib], [f.L * .52, f.L * .74, '#7fa09f'], [f.L * .74, g, rib]]) {
    k.poly([V(a, -run, y1 + .5), V(b, -run, y1 + .5), V(b, mid, peak), V(a, mid, peak)], c, 0, [f.n[0], 4, f.n[1]], c !== rib);
    k.poly([V(b, far, y1 + .5), V(a, far, y1 + .5), V(a, mid, peak), V(b, mid, peak)], c, 0, [-f.n[0], 4, -f.n[1]], c !== rib);
  }
  for (const [s, e] of [[run, -1], [g, 1]]) k.poly([V(s, -run, y1), V(s, far, y1), V(s, far, y1 + .5), V(s, mid, peak), V(s, -run, y1 + .5)], '#a3a49e', 0, [f.u[0] * e, 0, f.u[1] * e]);
  if (near) for (let i = 1; i < 34; i++) { const s = run + (g - run) * i / 34; for (const [d, n] of [[-run, 1], [far, -1]]) k.poly([V(s - .05, d, y1 + .55), V(s + .05, d, y1 + .55), V(s + .05, mid, peak + .05), V(s - .05, mid, peak + .05)], '#8d8f8b', 0, [f.n[0] * n, 4, f.n[1] * n]); }
  k.box(...f.at(g + 3, mid), 5, 4, y1 - 3, y1 + 1.6, '#9c9d98', { rot: f.rot });
  for (const e of short) {
    const c = e.L / 2;
    slab(k, e, c - 1.9, c + 1.9, 0, 1.9, 3.3, 3.65, '#2c3034', { bottom: true });
    if (k.lod < 2) pane(k, e, c - 1.4, c + 1.4, .1, 3.1, '#3c4348', { d: .16 });
    if (near) for (const q of [-.68, .68]) pane(k, e, c + q - .58, c + q + .58, .25, 2.9, glass, { d: .19 });
  }
  const east = long.find(q => q.n[0] > 0);
  face(k, east, east.L / 2, 8.12, .12, 17, .5, (ctx, w, h) => {
    ctx.fillStyle = '#b6ad9b'; ctx.font = `700 ${h * .9}px Georgia,serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MERCANTILE  WHARF  BUILDINGS', w / 2, h * .55, w * .98);
  });
}
export const mercantile = [{ name: 'Mercantile Wharf Building', home: 'civic', wide: true, ghost: true, outline: [M], height: 26.5, error: [.12, .7, 3], build }];

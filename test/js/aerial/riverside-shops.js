import { inset, tidy, SURF } from './kit.js';
import { front, pane, slab } from './theatres-parts.js';

const ring = tidy([[-709.7, 63.7], [-717.3, 23.8], [-694.7, 19.6], [-687.1, 59.5]]);
function build(k) {
  k.prism(ring, 0, 4.45, '#dfcdab', false);
  const eave = inset(ring, -.45), ridge = inset(ring, 1.35);
  k.loft(eave, 4.45, ridge, 6.15, '#35604e');
  k.cap(eave, 4.45, '#c5b899', 0, true);
  k.cap(ridge, 6.15, '#726e66');
  for (const [i, a] of ring.entries()) {
    const f = front(a, ring[(i + 1) % ring.length]), n = Math.round(f.L / 5.8), w = f.L / n;
    pane(k, f, .35, f.L - .35, .24, 3.15, '#293c42');
    if (k.lod === 2) continue;
    slab(k, f, 0, f.L, -.04, .49, 4.23, 4.47, '#274738');
    for (let j = 0; j < n; j++) {
      const s = j * w;
      slab(k, f, s, s + .48, 0, .31, 0, 4.23, '#dbc69d');
      if (k.lod) continue;
      for (let t = 1; t < 4; t++) pane(k, f, s + w*t/4, s + w*t/4 + .07, .21, 3.16, '#bdbaa7', { d: .12 });
      pane(k, f, s + .49, s + w, 2.49, 2.59, '#aaa997', { d: .16 });
      slab(k, f, s + .48, s + w, 0, .19, 3.14, 3.32, '#fcf0ce');
      pane(k, f, s + .51, s + w/4, 0, 2.47, '#17282d', { d: .11 });
    }
    if (!k.lod) for (let t = .6; t < f.L - .3; t += .75) {
      const p = (s, d, y) => { const [x,z] = f.at(s,d); return [x,y,z]; };
      k.poly([p(t,.47,4.49),p(t+.045,.47,4.49),p(t+.045,-1.34,6.19),p(t,-1.34,6.19)], '#537660', 0, [f.n[0],1,f.n[1]]);
    }
  }
  if (k.lod < 2) for (const z of [33, 49]) k.box(-702, z, 4, 2.5, 6.15, 7.16, '#b9b5a9', { rot: -.19, finish: SURF.CONCRETE });
}
export const riversideShops = [{ name: 'Memorial Drive shops', home: 'cambridgeport', outline: [ring], height: 7.2, error: [.12,.7,3], build }];

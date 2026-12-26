import { tidy, SURF } from './kit.js';
import { front, pane, slab } from './theatres-parts.js';

const ring = tidy([[-713.4, 9.4], [-718.7, -14.2], [-716.2, -14.7], [-717.9, -22.5], [-707.9, -24.7], [-708.5, -27.2], [-698.9, -29.4], [-699.4, -31.4], [-682.4, -35.2], [-680.3, -26.0], [-678.3, -26.5], [-676.3, -17.6], [-678.3, -17.2], [-675.7, -5.7], [-677.5, -5.3], [-676.0, 1.1]]);
function build(k) {
  k.prism(ring, 0, 3.1, '#463833', false);
  k.prism(ring, 3.1, 46.6, { wall: '#9d5133', finish: SURF.BRICK, glass: '#273a48', win: [.69,.7], floor: 2.9, bay: 3.3, bars: [1,0] }, { wall: '#623c30', floor: '#88847b', height: .6 });
  for (const [i, a] of ring.entries()) {
    const f = front(a, ring[(i+1)%ring.length]);
    if (f.L < 8) continue;
    const w = f.L / Math.max(1, Math.round(f.L / 10));
    for (let s = 0; s < f.L - .1; s += w) {
      pane(k, f, s, s + w*.24, 0, 46.62, '#663e32', { d: .09, finish: SURF.BRICK });
      if (k.lod === 2) continue;
      slab(k, f, s+w*.24, s+w*.24+.38, 0, .26, .02, 46.63, '#c46e3c', { finish: SURF.BRICK });
      pane(k, f, s+w*.31, s+w*.94, .1, 2.76, '#21333b');
      if (!k.lod) for (let j = 0; j < 15; j++) {
        const y = 3.1 + j*2.9;
        pane(k, f, s+w*.3, s+w*.96, y+.24, y+.41, '#c59776', { d: .13 });
        pane(k, f, s+w*.86, s+w*.96, y+.48, y+2.49, '#473f3b', { d: .14 });
      }
    }
    if (k.lod < 2) slab(k, f, 0, f.L, 0, .32, 2.8, 3.13, '#b9a184');
  }
  if (k.lod < 2) {
    k.box(-693, -15, 14, 9, 46.6, 49.4, '#755347', { rot: -.22 });
    if (!k.lod) for (let i = 0; i < 4; i++) k.box(-708+i*5, -6-i, 3, 2, 46.6, 48, '#aca79b', { rot: -.22 });
  }
}
export const memorialTower = [{ name: '808 Memorial Drive', home: 'cambridgeport', outline: [ring], height: 49.4, error: [.12,.7,3], build }];

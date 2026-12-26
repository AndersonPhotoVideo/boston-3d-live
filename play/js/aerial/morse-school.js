import { tidy, SURF } from './kit.js';
import { front, pane, slab, face } from './theatres-parts.js';

const ring = tidy([[-452.9, 363.6], [-434.8, 340.9], [-441.1, 335.9], [-437.3, 331.2], [-433.4, 334.3], [-420.4, 318.0], [-433.3, 307.7], [-439.2, 315.1], [-478.4, 284.1], [-473.9, 278.4], [-482.3, 271.7], [-481.5, 270.7], [-489.0, 264.7], [-494.3, 271.4], [-505.9, 262.2], [-509.2, 266.3], [-519.5, 258.1], [-515.8, 253.4], [-537.4, 236.3], [-545.1, 246.1], [-550.3, 242.0], [-544.0, 234.2], [-572.9, 211.3], [-577.3, 216.9], [-590.8, 206.2], [-600.6, 218.5], [-557.9, 252.3], [-568.3, 265.3], [-550.7, 279.1], [-553.3, 282.3], [-538.9, 293.7], [-540.2, 295.3], [-534.5, 299.8], [-537.4, 303.5], [-524.7, 313.6], [-522.4, 310.8], [-504.7, 324.9], [-489.2, 305.4], [-462.4, 326.7], [-456.5, 319.2], [-450.7, 323.8], [-471.0, 348.8]]);
function build(k) {
  k.prism(ring, 0, 6.6, { wall: '#944e3b', finish: SURF.BRICK, blank: true }, '#bdbab0');
  for (const [i,a] of ring.entries()) {
    const f = front(a, ring[(i+1)%ring.length]);
    if (f.L < 4) continue;
    pane(k, f, 0, f.L, 6.28, 6.66, '#e2d9be');
    if (f.L < 9) continue;
    const n = Math.floor(f.L/5.2), w = f.L/n;
    for (let j = 0; j < n; j++) {
      const s = j*w, entry = a[0] === -600.6 && j === 4;
      const l = s+.7, r = s+w-.7, y = entry ? 0 : 1.24;
      pane(k, f, l, r, y, 4.24, '#293c42');
      if (k.lod === 2) continue;
      slab(k, f, l-.1, r+.1, 0, entry ? 1.6 : .19, 4.25, 4.54, '#d6c7ac', { bottom: entry });
      if (!entry) slab(k, f, l-.08, r+.08, 0, .2, 1.08, 1.25, '#b9af9c');
      if (k.lod) continue;
      for (let t = 0; t <= 4; t++) {
        const u = l+(r-l)*t/4;
        pane(k, f, u-.048, u+.048, y, 4.24, '#bbb9ae', { d: .11 });
      }
      pane(k, f, l, r, 3.13, 3.23, '#b2afa2', { d: .15 });
      if (entry) face(k,f,s+w/2,5.35,.09,5,.66,(c,w,h) => {
        c.fillStyle = '#f2e9d8'; c.font = 'bold '+h*.84+'px Arial'; c.textAlign = 'center'; c.fillText('MORSE SCHOOL',w/2,h*.82,w);
      });
    }
  }
  if (k.lod < 2) for (const [x,z] of [[-567,235],[-541,269],[-514,286],[-481,300],[-447,337]]) {
    k.box(x,z,6,3.6,6.6,7.85,'#aaa99f',{rot:.67});
    if (!k.lod) for (const t of [-1,1]) k.cyl(x+t,z,.68,.68,7.85,8.13,'#625f58',{seg:10});
  }
}
export const morseSchool = [{ name: 'Morse School', home: 'cambridgeport', outline: [ring],
  trees: [[-535,308.7],[-523,315.6],[-499,330.5],[-487,339.4],[-475,348.4],[-451,366.2],[-439,375.1],[-427,393.1]],
  height: 8.2, error: [.12,.7,3], build }];

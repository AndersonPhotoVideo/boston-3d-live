import { SURF } from './kit.js';

// Bunker Hill Monument, 1843: a plain granite obelisk, 221 ft (67.4 m) tall, about 30 ft square at
// the foot and 15 ft at the top. The foot is the mapped footprint; the lodge beside it stays as mapped.
// This is also the worked example for a hero file: real size, mapped outline, three versions.
const foot = [[-233.1, -91.3], [-230.5, -99.8], [-222, -97.1], [-224.7, -88.7]];
const c = [-227.6, -94.2], top = 67.4, shoulder = 62.6;
const square = s => foot.map(([x, z]) => [c[0] + (x - c[0]) * s, c[1] + (z - c[1]) * s]);
const granite = '#b9b5aa', course = '#a9a59a', dark = '#23262a';
export const bunkerhill = [{
  name: 'Bunker Hill Monument', home: 'charlestown', anchor: c, height: top, outline: [foot],
  build(k) {
    const at = y => 1 - .48 * y / shoulder;
    if (k.lod < 2) {                                        // two broad steps at the foot
      k.prism(square(1.42), 0, .45, { wall: course, finish: SURF.ASHLAR, win: [0, 0] }, false);
      k.cap(square(1.42), .45, course, SURF.ASHLAR);
      k.prism(square(1.2), .45, .9, { wall: granite, finish: SURF.ASHLAR, win: [0, 0] }, false);
      k.cap(square(1.2), .9, granite, SURF.ASHLAR);
    }
    const bands = k.lod ? 1 : 16;                           // tall granite courses, slightly uneven in tone
    for (let i = 0; i < bands; i++) {
      const a = shoulder * i / bands, b = shoulder * (i + 1) / bands;
      k.loft(square(at(a)), a, square(at(b)), b, i % 2 ? granite : '#b4b0a5', SURF.ASHLAR);
    }
    k.pyramid(square(at(shoulder)), shoulder, top, granite, SURF.ASHLAR);
    if (k.lod < 2) {                                        // the small lookout window on each face, and the door
      const r = square(at(59.5) * 1.004), rot = Math.atan2(foot[1][1] - foot[0][1], foot[1][0] - foot[0][0]);
      for (let i = 0; i < 4; i++) {
        const p = r[i], q = r[(i + 1) % 4], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        k.box(...m, i % 2 ? .16 : .75, i % 2 ? .75 : .16, 59, 60.2, dark, { rot });
      }
    }
  },
}];

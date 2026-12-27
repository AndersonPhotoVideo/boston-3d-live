import { SURF, PROFILE } from './kit.js';
import { plan, front, slab, pane, gabled } from './shop-parts.js';

// Bunker Hill Monument, 1843: a plain granite obelisk, 221 ft (67.4 m) tall, about 30 ft square at
// the foot and 15 ft at the top. The foot is the mapped footprint; the lodge beside it stays as mapped.
// This is also the worked example for a hero file: real size, mapped outline, three versions.
const foot = [[-233.1, -91.3], [-230.5, -99.8], [-222, -97.1], [-224.7, -88.7]];
const c = [-227.6, -94.2], top = 67.4, shoulder = 62.6;
const square = s => foot.map(([x, z]) => [c[0] + (x - c[0]) * s, c[1] + (z - c[1]) * s]);
const granite = '#b9b5aa', course = '#a9a59a', dark = '#23262a';
const hill = plan(c, [.9531, .3027], [-.3027, .9531]);
const quad = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(p => hill.at(...p));
const hall = quad(-5.3, 6.5, -25.4, -10.3), porch = quad(6.5, 9.2, -21.5, -15.1);
const pale = '#b3aea3', bright = '#bfbab0', bronze = '#3a4038', roofing = '#5b5f61', iron = '#17191b';
function lodge(k) {
  const plain = { wall: pale, finish: SURF.ASHLAR, blank: true }, mid = quad(-5.6, 6.5, -21.7, -14.9), roof = { over: .15, roof: roofing, wall: pale, trim: bright, finish: SURF.ASHLAR };
  k.prism(hall, 0, 4.6, plain, k.lod < 2 ? { floor: roofing, wall: pale, height: .55, finish: SURF.ASHLAR } : roofing); k.prism(mid, 0, 5.4, plain, k.lod < 2 ? { floor: roofing, wall: pale, height: .8, finish: SURF.ASHLAR } : roofing);
  gabled(k, hill, 5.8, 9.2, -21.7, -14.9, 5.4, 5.5, 7.1, 'u', roof); if (k.lod < 2) for (const u of [-2.2, 2.8]) hill.box(k, u - .9, u + .9, -18.6, -17, 5.4, 5.9, '#a9b5b8');
  if (k.lod === 2) { k.prism(porch, 0, 5.4, plain, false); return; }
  k.prism(quad(-5.9, 7.1, -26, -9.7), 0, .5, plain, pale); k.prism(quad(6.5, 9.4, -21.9, -14.7), 0, .9, plain, pale); k.prism(quad(9.4, 9.9, -20.6, -16), 0, .6, plain, pale); k.prism(quad(9.9, 10.4, -20.6, -16), 0, .3, plain, pale);
  k.prism(quad(6.5, 9.2, -21.7, -14.9), 4.7, 5.4, plain, false); k.cap(quad(6.5, 9.2, -21.7, -14.9), 4.7, pale, 0, true);
  k.sweep(hall, 4, PROFILE.band, bright, { finish: SURF.ASHLAR, closed: true });
  for (const v of [-21.2, -19.2, -17.4, -15.4]) { const [x, z] = hill.at(8.8, v); k.cyl(x, z, .31, .26, .9, 4.4, bright, { seg: k.lod ? 6 : 14, cap: false }); if (!k.lod) for (const [y0, y1, w] of [[.9, 1.08, .4], [4.4, 4.7, .38]]) hill.box(k, 8.8 - w, 8.8 + w, v - w, v + w, y0, y1, bright); }
  const east = front(hill.at(6.5, -21.5), hill.at(6.5, -15.1)), f = east.n[0] * hill.U[0] + east.n[1] * hill.U[1] > 0 ? east : front(east.b, east.a), m = f.L / 2;
  pane(k, f, m - .95, m + .95, .9, 3.9, bronze, { d: .05 }); slab(k, f, m - 1.25, m - .95, .02, .2, .9, 3.9, bright); slab(k, f, m + .95, m + 1.25, .02, .2, .9, 3.9, bright); slab(k, f, m - 1.45, m + 1.45, .02, .34, 3.9, 4.25, bright); pane(k, f, m - .03, m + .03, .9, 3.9, '#171a16', { d: .08 });
  const wall = (a, b, n) => {
    const g = front(hill.at(...a), hill.at(...b)), w = g.L / n;
    for (let i = 0; i <= n; i++) slab(k, g, Math.max(0, i * w - .28), Math.min(g.L, i * w + .28), .02, .2, .5, 4, bright, { finish: SURF.ASHLAR });
    for (let i = 0; i < n; i++) {
      const s = (i + .5) * w; pane(k, g, s - .6, s + .6, 1.3, 3.4, '#3d4a50', { d: .05 }); if (k.lod) continue;
      for (const e of [-.78, .6]) slab(k, g, s + e, s + e + .18, .02, .14, 1.3, 3.4, bright); slab(k, g, s - .9, s + .9, .02, .26, 3.4, 3.66, bright); slab(k, g, s - .85, s + .85, .02, .2, 1.1, 1.3, bright);
      pane(k, g, s - .035, s + .035, 1.3, 3.4, '#cfd3cf', { d: .08 }); pane(k, g, s - .6, s + .6, 2.5, 2.57, '#cfd3cf', { d: .08 });
    }
  };
  wall([-5.3, -10.3], [6.5, -10.3], 3); wall([6.5, -25.4], [-5.3, -25.4], 3);
  for (const [a, b] of [[-10.3, -14.7], [-21.9, -25.4]]) wall([6.5, a], [6.5, b], 1);
  for (const [a, b] of [[-25.4, -21.9], [-14.7, -10.3]]) wall([-5.3, a], [-5.3, b], 1); wall([-5.6, -21.7], [-5.6, -14.9], 3);
}
function railing(k) {
  if (k.lod === 2) { k.cap(quad(-7.3, 7.3, -7, 8), .05, pale); return; }
  const P = [[-7.3, -7], [7.3, -7], [7.3, 8], [-7.3, 8]];
  P.forEach((a, i) => {
    const b = P[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], at = s => [a[0] + t[0] * s, a[1] + t[1] * s], gap = i === 0 ? [L / 2 - 1, L / 2 + 1] : [L, L];
    for (const [s0, s1] of [[0, gap[0]], [gap[1], L]]) {
      if (s1 - s0 < .5) continue;
      const p = at(s0), q = at(s1), box = (w, y0, y1, colour) => hill.box(k, Math.min(p[0], q[0]) - w, Math.max(p[0], q[0]) + w, Math.min(p[1], q[1]) - w, Math.max(p[1], q[1]) + w, y0, y1, colour);
      box(.2, 0, .3, pale); for (const y of [.45, 1.5]) box(.03, y, y + .05, iron);
      const step = k.lod ? 1.5 : .3, n = Math.max(1, Math.round((s1 - s0) / step));
      for (let j = 0; j <= n; j++) { const m = at(s0 + (s1 - s0) * j / n), post = !k.lod && j % 8 === 0, w = post ? .055 : .02, [x, z] = hill.at(...m); k.cyl(x, z, w, w, .3, post ? 1.9 : 1.68, iron, { seg: post ? 6 : 3, cap: post }); }
    }
  });
}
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
}, {
  name: 'Bunker Hill lodge', home: 'charlestown', wide: true, height: 7.1, outline: [hall, porch, quad(-5.5, 7.4, -26, -9.8)], error: [.12, .7, 3], build: lodge,
}, {
  name: 'Bunker Hill railing', home: 'charlestown', height: 1.9, outline: [[[-7.3, -7], [7.3, -7], [7.3, 8], [-7.3, 8]].map(p => hill.at(...p))], bare: true, open: true, error: [.1, .5, 2], build: railing,
}];

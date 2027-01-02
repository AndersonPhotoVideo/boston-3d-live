import { SURF, beam } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { steel } from './main-kendall-north.js';
import { globes } from './park-parts.js';
import { plan, closed, slope, eaves, write, bollard, cleat, quay, turnQuay, rail, bench, seat, apron, post, plank, cast } from './museum-dam-parts.js';

const P = plan([533.4, 263.9], [.8163, .5777]), LONG = 31.85, DEEP = 10.18, EAVE = 3.05, RISE = 2.75, H = DEEP / 2;
const MAPPED = [[553.5, 290.6], [527.5, 272.2], [533.4, 263.9], [559.4, 282.3]];
const ROOF = '#8ba798', SEAM = '#708f80', POST = '#2c4438', WOOD = '#8a7358', PALE = '#c9c3b6';
const CLUSTERS = [2.6, 9.25, 15.9, 22.6, 29.25].flatMap(u => [1.55, DEEP - 1.55].map(v => [u, v]));

function roof(k) {
  const Y = (u, v, y) => P.at(u, v, y), top = EAVE + RISE, a = [Y(0, 0, EAVE), Y(LONG, 0, EAVE), Y(LONG, DEEP, EAVE), Y(0, DEEP, EAVE)], A = Y(H, H, top), B = Y(LONG - H, H, top);
  slope(k, [a[1], a[0], A, B], ROOF, SURF.COPPER, .97); slope(k, [a[3], a[2], B, A], ROOF, SURF.COPPER); slope(k, [a[2], a[1], B], ROOF, SURF.COPPER, 1.05); slope(k, [a[0], a[3], A], ROOF, SURF.COPPER, .93);
  eaves(k, P.ring([[0, 0], [LONG, 0], [LONG, DEEP], [0, DEEP]]), 1.2, EAVE, { gutter: '#3f6455', soffit: '#7b6a54', tail: '#4b5d4f', every: 1.05, w: .1, h: .2, high: .22, lip: .1 });
  if (k.lod > 1) return;
  for (const [p, q] of [[a[0], A], [a[3], A], [a[1], B], [a[2], B], [A, B]]) beam(k, p, q, k.lod ? .16 : .13, SEAM, { finish: SURF.COPPER });
  const step = k.lod ? 1.6 : k.mobile ? .95 : .55, high = k.lod ? .03 : .055, w = k.lod ? .05 : .022;
  const seam = (p, q, side) => {
    const s = [side[0] * w, 0, side[1] * w], put = (e, m, h) => [e[0] + s[0] * m, e[1] + h, e[2] + s[2] * m], c = [tone(k, SEAM)], d = [tone(k, SEAM, .8)];
    quad(k, [put(p, -1, .005), put(q, -1, .005), put(q, 0, high), put(p, 0, high)], c, [-side[0], .6, -side[1]], SURF.COPPER);
    quad(k, [put(p, 1, .005), put(q, 1, .005), put(q, 0, high), put(p, 0, high)], d, [side[0], .6, side[1]], SURF.COPPER);
  };
  const reach = u => Math.min(H, u, LONG - u), up = d => EAVE + RISE * d / H;
  for (let i = 1, n = Math.round(LONG / step); i < n; i++) { const u = LONG * i / n, d = reach(u); if (d < .15) continue; seam(Y(u, 0, EAVE), Y(u, d, up(d)), P.U); seam(Y(u, DEEP, EAVE), Y(u, DEEP - d, up(d)), P.U); }
  for (let i = 1, n = Math.round(DEEP / step); i < n; i++) { const v = DEEP * i / n, d = Math.min(v, DEEP - v); if (d < .15) continue; seam(Y(0, v, EAVE), Y(d, v, up(d)), P.V); seam(Y(LONG, v, EAVE), Y(LONG - d, v, up(d)), P.V); }
}

function table(k, u, v) {
  const at = (a, b) => P.p(u + a, v + b), put = (a, b, w, d, y0, y1, c = WOOD) => plank(k, at(a, b), w, d, y0, y1, c, { rot: P.rot, finish: SURF.WORN });
  if (k.lod) { put(0, 0, 1.8, 1.4, .42, .74); return; }
  for (const b of [-.28, 0, .28]) put(0, b, 1.85, .25, .7, .75);
  for (const s of [-1, 1]) { put(0, s * .68, 1.85, .27, .42, .47); for (const e of [-.62, .62]) beam(k, P.at(u + e, v + s * .2, .72), P.at(u + e, v + s * .62, .02), .08, POST, { finish: SURF.IRON }); }
  for (const e of [-.62, .62]) beam(k, P.at(u + e, v - .72, .4), P.at(u + e, v + .72, .4), .07, POST, { finish: SURF.IRON });
}

function pavilion(k) {
  roof(k);
  if (k.lod > 1) return CLUSTERS.forEach(([u, v]) => k.box(...P.p(u, v), .7, .7, 0, EAVE - .1, POST, { rot: P.rot, finish: SURF.PAINT }));
  apron(k, P, [[.3, .3], [LONG - .3, .3], [LONG - .3, DEEP - .3], [.3, DEEP - .3]], .03, '#b3ada0', [1.015, 1.019]);
  for (const [u, v] of CLUSTERS) {
    const s = v < H ? 1 : -1;
    post(k, P.p(u, v), .86, .86, .03, .2, PALE, { rot: P.rot });
    for (const [a, b] of [[-.27, -.27], [.27, -.27], [-.27, .27], [.27, .27]]) k.box(...P.p(u + a, v + b), .15, .15, .2, EAVE - .1, POST, { rot: P.rot, finish: SURF.PAINT });
    if (k.lod) continue;
    for (const y of [.62, 2.3]) { k.box(...P.p(u, v - .27), .4, .06, y, y + .12, POST, { rot: P.rot, finish: SURF.PAINT }); k.box(...P.p(u, v + .27), .4, .06, y, y + .12, POST, { rot: P.rot, finish: SURF.PAINT }); k.box(...P.p(u - .27, v), .06, .4, y, y + .12, POST, { rot: P.rot, finish: SURF.PAINT }); k.box(...P.p(u + .27, v), .06, .4, y, y + .12, POST, { rot: P.rot, finish: SURF.PAINT }); }
    for (const e of [-1, 1]) beam(k, P.at(u + .27 * e, v, 2.1), P.at(u + 1.15 * e, v, EAVE - .22), .11, POST, { finish: SURF.PAINT });
    beam(k, P.at(u, v + .27 * s, 2.1), P.at(u, v + 1.5 * s, EAVE + .3), .11, POST, { finish: SURF.PAINT });
  }
  for (const v of [1.55, DEEP - 1.55]) { const f = P.face([1.2, v], [LONG - 1.2, v]); slab(k, f, 0, f.L, EAVE - .3, EAVE - .1, -.09, .09, POST, { finish: SURF.PAINT, rear: true }); }
  for (const u of [5.9, 12.6, 19.25, 25.9]) { table(k, u, 3.2); table(k, u, DEEP - 3.2); }
  for (const [u, v] of [[-.9, 1.2], [-.9, DEEP - 1.2], [LONG + .9, 1.2], [LONG + .9, DEEP - 1.2], [15.9, H]]) {
    const c = P.p(u, v), seg = k.mobile || k.lod ? 10 : 18;
    cast(k, c, () => { k.cyl(...c, .5, .62, .02, .62, PALE, { seg, finish: SURF.LIMESTONE, cap: false }); k.cyl(...c, .66, .66, .56, .66, PALE, { seg, finish: SURF.LIMESTONE }); });
    k.dome(...c, .54, .62, .5, '#46693a', { seg: 9, rings: 4, finish: SURF.SHRUB });
    if (!k.lod) for (let i = 0; i < 5; i++) k.dome(c[0] + Math.cos(i * 1.257) * .36, c[1] + Math.sin(i * 1.257) * .36, .24, .68, .34, ['#58803f', '#4c7239'][i % 2], { seg: 6, rings: 3, finish: SURF.SHRUB });
  }
  if (!k.mobile) globes(k, [5.9, 12.6, 19.25, 25.9].map(u => { const q = P.p(u, H); return [q[0], 2.72, q[1], '#ffd9a2', .03]; }), .13, 4);
}

const BANK = frame([567.04, 310.94], [634.88, 213]), RIVER = frame([509.4, 271], [564.5, 308.9]), NOSE = [RIVER.p(RIVER.L - 1.4), RIVER.b, [564.4, 309.9], [565.3, 311.1], BANK.a, BANK.p(1.4)], SLOT = [13.4, 14.7];
function point(k) {
  quay(k, BANK.p(1.4), BANK.p(SLOT[0]), { seed: 41 }); quay(k, BANK.p(SLOT[1]), BANK.b, { seed: 42, mend: .04 });
  quay(k, RIVER.a, NOSE[0], { seed: 43 }); turnQuay(k, NOSE, { seed: 44 });
  if (k.lod > 1) return;
  slab(k, BANK, ...SLOT, -1, 0, 0, .335, '#26241f', { finish: SURF.QUARRY, left: false, right: false });
  const o = k.lod ? 0 : .505; write(k, BANK, 'fira', 'NO WAKE AREA', 6.3, -.33, .33, o, '#d9d4c6', { track: .05 });
  rail(k, BANK, 3.2, BANK.L - 6, { colour: '#5a4034', every: 2.6, gap: k.mobile ? .22 : .16 }); rail(k, RIVER, 0, RIVER.L - 3.2, { colour: '#5a4034', every: 2.6, gap: k.mobile ? .22 : .16 });
  const turn = Math.atan2(BANK.u[1], BANK.u[0]);
  for (const t of [8.25, 24.75, 41.25, 57.75, 74.25, 90.75]) bollard(k, ...BANK.p(t, -.1), turn);
  for (const t of [2.7, 19.2, 35.7, 52.2, 68.7, 85.2]) cleat(k, ...BANK.p(t, -.05));
  for (const t of SEATS) bench(k, ...RIVER.p(t, -2.4), RIVER.n);
}

const SEATS = [16, 34, 47];
export const washburnPavilion = {
  name: 'Washburn Pavilion and the lock point', home: 'eastcambridge', wide: true, ghost: true, open: true, error: [.15, .9, 3], height: EAVE + RISE,
  outline: [MAPPED], walls: CLUSTERS.map(([u, v]) => closed(P.ring([[u - .43, v - .43], [u + .43, v - .43], [u + .43, v + .43], [u - .43, v + .43]]))).concat(SEATS.map(t => seat(RIVER.p(t, -2.4), RIVER.n))),
  build: steel((k) => { pavilion(k); point(k); }),
};

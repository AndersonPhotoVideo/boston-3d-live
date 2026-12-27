import { SURF, PROFILE, tidy, inset, circle, disc } from './kit.js';
import { front, xyz, slab, pane, face, letters } from './shop-parts.js';
import { archway } from './arch-parts.js';

const WEST = [[-132, -438.7], [-146.7, -415.5], [-155.9, -421.2], [-154.3, -423.8], [-158.7, -426.6], [-160.4, -424], [-179.8, -436.1], [-178.2, -438.7], [-182.6, -441.5], [-184.3, -438.9], [-203.8, -451.1], [-202.2, -453.7], [-206.7, -456.5], [-208.3, -453.9], [-223.7, -463.5], [-220.2, -469.1], [-211, -479.6], [-192.4, -495.6], [-181.8, -489], [-184.8, -484.3], [-135.1, -453.5]];
const EAST = [[-112.6, -458.5], [-84.4, -503.4], [-95.8, -510.4], [-90.4, -519], [-66.6, -512.7], [-53.8, -507.3], [-48.2, -503.8], [-57.8, -488.5], [-60.4, -490.1], [-63.2, -485.6], [-60.6, -484], [-72.8, -464.5], [-75.4, -466.1], [-78.2, -461.7], [-75.6, -460.1], [-87.8, -440.7], [-90.4, -442.3], [-93.2, -437.8], [-90.6, -436.2], [-96.3, -427.1], [-112.9, -437.6]];
const BOWL = [[-178, -495.1], [-175.7, -488.6], [-173.5, -484.5], [-170.8, -480.6], [-168.1, -477.6], [-165.1, -474.9], [-160.2, -471.5], [-153.5, -468.4], [-149, -467.1], [-144.3, -466.4], [-138.3, -466.3], [-131, -467.5], [-124.1, -470], [-120, -472.3], [-115.2, -475.9], [-111, -480.3], [-106.9, -486.4], [-104.7, -491.2], [-103.5, -495.1], [-102.7, -499], [-102.3, -503.7], [-102.5, -508.3], [-103.1, -512.3]];
const HUB = [-121.9, -447.6], FOCUS = [-140.4, -504.8], CORNER = [[-144.5, -418.3], [-116.7, -401.2], [-99.2, -429], [-112.9, -437.6], [-132, -438.7]];
const lean = p => { const d = [FOCUS[0] - p[0], FOCUS[1] - p[1]], l = Math.hypot(...d); return [p[0] + d[0] / l * 3.6, p[1] + d[1] / l * 3.6]; }, FOOT = BOWL.map(lean);
const TOP = 44, SKY = 36, PLINTH = 7;
const brick = '#8c4d3d', dark = '#7a4235', pale = '#c9b8a4', granite = '#66686a', steel = '#8b9498', roof = '#cbc8bf';
const rooms = { wall: brick, finish: SURF.BRICK, glass: '#39454d', refl: .4, bay: 6.1, floor: 4.15, win: [.66, .42], recess: .22, bars: [2, 0] };
const attic = { ...rooms, bay: 3.05, floor: 3, win: [.32, .42], bars: [0, 0] }, solid = { wall: brick, blank: true, finish: SURF.BRICK };

function wing(k, ring) {
  const r = tidy(ring), line = k.lod === 2 ? r.filter((p, i) => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length]; return Math.hypot(a[0] - p[0], a[1] - p[1]) > 5.4 || Math.hypot(b[0] - p[0], b[1] - p[1]) > 5.4; }) : r;
  line.forEach((p, i) => {
    const f = front(p, line[(i + 1) % line.length]), n = Math.round(f.L / 6.1), plain = f.L < 5.4;
    if (plain || k.lod === 2) k.wall(f.a, f.b, 0, PLINTH, solid);
    else if (k.lod) k.wall(f.a, f.b, 0, PLINTH, { ...rooms, floor: 7, win: [.72, .7], bars: [3, 1] });
    else for (let j = 0; j < n; j++) archway(k, f, j * f.L / n, (j + 1) * f.L / n, 0, PLINTH, { w: 4.5, spring: 3, rise: 2.25, depth: 1, colour: brick, finish: SURF.BRICK, seg: 8, fill: { wall: '#3b4043', glass: '#26313a', refl: .3, bay: 1.5, floor: 2.7, win: [.9, .92], recess: .05, bars: [0, 0] }, soffit: dark, rim: { w: .4, out: .06, colour: '#9d5b48' } });
    k.wall(f.a, f.b, PLINTH, SKY, plain ? { ...rooms, bay: 2.2, win: [.4, .42], bars: [0, 0] } : rooms);
    if (k.lod === 2) { k.wall(f.a, f.b, SKY, TOP, solid); return; }
    k.wall(f.a, f.b, SKY, 38.7, solid); k.wall(f.a, f.b, 38.7, 41.7, plain ? solid : attic); k.wall(f.a, f.b, 41.7, TOP, solid);
    if (k.lod < 2 && f.L > 5.4) for (let j = 0; j <= 7; j++) { const y = PLINTH + j * 29 / 7 - .55; k.lod ? pane(k, f, 0, f.L, y, y + .3, pale, { d: .05 }) : slab(k, f, 0, f.L, 0, .07, y, y + .24, pale); }
  });
  k.roof(line, TOP, { floor: roof, wall: brick, height: 1.1, finish: SURF.BRICK, coping: '#b8a898' });
}
function bowl(k) {
  const g = k.batches.facade, step = k.lod === 2 ? 3 : 1, at = BOWL.map((p, i) => i).filter(i => i % step === 0 || i === BOWL.length - 1);
  const skin = { wall: steel, glass: '#5f7478', refl: .85, bay: 4.2, floor: 4, win: [.94, .92], recess: .08, bars: [2, 0], metal: .7 };
  const m = [FOCUS[0] - BOWL[10][0], FOCUS[1] - BOWL[10][1]], first = front(BOWL[10], BOWL[11]), turn = first.n[0] * m[0] + first.n[1] * m[1] > 0;
  for (let j = 0; j < at.length - 1; j++) {
    const [i, h] = turn ? [at[j], at[j + 1]] : [at[j + 1], at[j]], from = g.p.length;
    k.wall(FOOT[i], FOOT[h], 0, SKY - 1.2, { ...skin, bay: 2.2, bars: [1, 0] });
    for (const [n, q] of [[2, BOWL[h]], [3, BOWL[i]]]) { g.p[from + n * 3] = q[0]; g.p[from + n * 3 + 2] = q[1]; }
    const f = front(BOWL[i], BOWL[h]);
    if (k.lod === 2) { k.wall(f.a, f.b, SKY - 1.2, SKY + .3, steel); continue; }
    slab(k, f, -.05, f.L + .05, -.6, .5, SKY - 1.2, SKY + .3, steel, { bottom: true });
    const e = front(FOOT[i], FOOT[h]); slab(k, e, 0, e.L, 0, .35, 0, 1, granite, { finish: SURF.GRANITE });
  }
  const V = (p, y) => [p[0], y, p[1]], side = (a, b, away) => { const f = front(a, b), s = f.n[0] * (away[0] - a[0]) + f.n[1] * (away[1] - a[1]) > 0 ? -1 : 1; return [f.n[0] * s, 0, f.n[1] * s]; };
  for (const [e, w] of [[0, [-184.8, -484.3]], [BOWL.length - 1, [-95.8, -510.4]]]) {
    const n = side(BOWL[e], w, FOCUS);
    k.poly([V(FOOT[e], 0), V(w, 0), V(w, SKY + 1.5), V(BOWL[e], SKY + 1.5)], granite, SURF.CONCRETE, n);
    const u = [BOWL[e][0] - w[0], BOWL[e][1] - w[1]], l = Math.hypot(...u), s = front(w, BOWL[e]), o = s.n[0] * n[0] + s.n[1] * n[2] > 0 ? s : front(BOWL[e], w);
    if (k.lod < 2) for (let y = 5; y < 32; y += 4.15) pane(k, o, o.L / 2 - .8, o.L / 2 + .8, y, y + 3.2, '#35444c', { d: .06 });
    k.poly([V(w, SKY + 1.5), V(BOWL[e], SKY + 1.5), V([BOWL[e][0] - n[0], BOWL[e][1] - n[2]], SKY + 1.5), V([w[0] - n[0], w[1] - n[2]], SKY + 1.5)], steel, 0, [0, 1, 0]);
  }
  k.cap([...BOWL, [-95.8, -510.4], [-84.4, -503.4], [-112.6, -458.5], [-135.1, -453.5], [-184.8, -484.3]], SKY, '#8f979a');
}
function hub(k) {
  const [x, z] = HUB, n = k.lod === 2 ? 10 : k.lod ? 18 : 30, ring = r => tidy(circle(x, z, r, n)), fit = r => 2 * r * Math.sin(Math.PI / n);
  k.prism(ring(13.4), 0, 46.8, { ...solid, fit: false }, dark);
  const open = { wall: brick, finish: SURF.BRICK, glass: '#a9b7bb', refl: .55, bay: fit(12.2) * (k.lod === 2 ? 1 : 2), floor: 3.6, win: [.74, .72], recess: .7, bars: [1, 1], fit: false };
  k.prism(ring(12.2), 46.8, 50.4, open, false);
  k.prism(ring(12.7), 50.4, 52, solid, false);
  k.cap(ring(12.7), 52, k.lod === 2 ? roof : '#b8a898');
  if (k.lod === 2) return;
  k.dome(x, z, 10.4, 52, 1.5, '#9fb2b6', { seg: 20, rings: 3, metal: true });
  for (const [r, y] of [[13.4, 44.9], [13.4, 46.8], [12.7, 50.5]]) k.sweep(ring(r), y, PROFILE.band, pale);
}
function entrance(k) {
  const r = tidy(CORNER), H = 15;
  r.forEach((p, i) => {
    const f = front(p, r[(i + 1) % r.length]);
    if (f.L < 28) return k.wall(f.a, f.b, 0, H, solid);
    const w = (f.L - 13) / 2, m = f.L / 2;
    archway(k, f, w, f.L - w, 0, H, { w: 9.4, spring: 6.4, rise: 4.7, depth: 1.6, colour: brick, finish: SURF.BRICK, seg: 14, fill: { wall: '#454b4e', glass: '#31424b', refl: .5, bay: 1.9, floor: 2.8, win: [.92, .93], recess: .05, bars: [0, 0] }, soffit: dark, rim: { w: .8, out: .14, colour: pale } });
    for (const s of [0, f.L - w]) { k.wall(f.at(s), f.at(s + w), 0, H, { ...rooms, bay: 4, floor: 5, win: [.6, .5] }); if (k.lod < 2) for (const y of [4.4, 9.4]) slab(k, f, s, s + w, 0, .07, y, y + .24, pale); }
    if (k.lod === 2) return;
    slab(k, f, m - 4.6, m + 4.6, -1.5, .9, 3.3, 3.6, granite, { bottom: true });
    face(k, f, m, 12.05, .06, 12, .95, letters('UNITED STATES COURTHOUSE', '#d8cbb6', { font: '600 # Georgia, serif', stretch: 2 }));
    for (const d of [-3.2, -1.1, 1.1, 3.2]) pane(k, f, m + d - .85, m + d + .85, .1, 3.1, '#1c2428', { d: -1.5 });
  });
  k.roof(r, H, { floor: roof, wall: brick, height: 1.1, finish: SURF.BRICK, coping: '#b8a898' });
}
function build(k) {
  wing(k, WEST); wing(k, EAST); bowl(k); hub(k); entrance(k);
  if (k.lod < 2) for (const [x, z, w, d, rot] of [[-172, -452, 20, 8, .56], [-198, -468, 12, 9, .56], [-82, -480, 20, 8, -1.01], [-72, -499, 10, 8, -1.01]]) k.box(x, z, w, d, TOP, TOP + 3, '#a9a59c', { rot });
}
const outline = [...FOOT, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(i => EAST[i]), [-116.7, -401.2], ...WEST.slice(1, 19)];
export const moakley = [{
  name: 'Moakley Courthouse', home: 'seaport', height: 54, wide: true, ghost: true, outline: [outline, [[-131, -479], [-129, -479], [-129, -477], [-131, -477]]], open: true, walls: [tidy(outline)], error: [.15, .8, 3], build,
  trees: [[-168, -500], [-160, -492], [-150, -487], [-128, -487], [-118, -494], [-113, -503], [-172, -510], [-120, -513]],
}];

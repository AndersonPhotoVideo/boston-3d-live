import { SURF, circle, inset } from './kit.js';
import { bench } from './park-parts.js';
import { front, pane, slab, xyz } from './theatres-parts.js';

const HURLEY = [[-519.6, -341.1], [-523.4, -232.8], [-511.4, -230.4], [-508.6, -237.5], [-513.1, -239.7], [-513.6, -242], [-510.1, -244.4], [-509.6, -261.1], [-492.4, -264.5], [-484.5, -247.5], [-511.3, -183.1], [-553.2, -191.7], [-552.4, -229.5], [-560, -229.9], [-560.3, -281.8], [-558.4, -338.3], [-544.9, -337.8], [-544.7, -342.7]];
const LINDEMANN = [[-433.2, -364.9], [-487.9, -383.9], [-520.7, -373.1], [-521.9, -341.1], [-544.7, -342.7], [-544.6, -346.9], [-549.4, -346.9], [-548.2, -390], [-473.7, -413], [-473.6, -415.2], [-471.3, -417.1], [-468.4, -417.6], [-465.6, -417.1], [-462.9, -414.9], [-424, -401], [-427, -390.7], [-424.7, -389.9]];
const CAST = SURF.NONE, CONCRETE = '#a2977f', LIGHT = '#b3a990', SHADE = '#857b67', GLASS = '#3a434a', ROOF = '#c4c1b6', COPPER = '#86aa97', FRAME = '#4b4a45', TAN = '#bfae90', SHRUB = '#4e6b38';
const TOP = 21, SILL = 13.6, BACK = 2.4, STEP = [6.6, 10.2, 13.8, 17.4], solid = { wall: CONCRETE, finish: CAST, blank: true };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const facing = f => [f.n[0], 0, f.n[1]];

function ribs(k, f, s0, s1, y0, y1, gap, colour = LIGHT) {
  if (k.lod) return;
  const n = Math.max(1, Math.round((s1 - s0) / gap));
  for (let i = 0; i < n; i++) {
    const s = s0 + (s1 - s0) * (i + .5) / n, a = xyz(f, s - .16, .02, y0), b = xyz(f, s, .17, y0), c = xyz(f, s + .16, .02, y0), up = p => [p[0], y1, p[2]];
    k.poly([a, b, up(b), up(a)], colour, CAST, [f.n[0] - f.u[0], 0, f.n[1] - f.u[1]]); k.poly([b, c, up(c), up(b)], colour, CAST, [f.n[0] + f.u[0], 0, f.n[1] + f.u[1]]);
  }
}
function street(k, a, b, { doors = [], bay = 6.2, whole = false } = {}) {
  const f = front(a, b), n = Math.max(1, Math.round(f.L / bay)), w = f.L / n;
  if (k.lod === 2) { k.wall(a, b, 0, SILL, { wall: SHADE, glass: GLASS, bay: w, floor: SILL / 2, win: [.72, .82], recess: .2, finish: CAST }); k.wall(a, b, SILL, TOP, { ...solid, wall: LIGHT }); return; }
  k.wall(f.at(0, -BACK), f.at(f.L, -BACK), 0, SILL, { wall: SHADE, glass: GLASS, refl: .3, bay: w / 3, floor: SILL / 4, win: [.86, .74], recess: .12, finish: CAST });
  k.poly([xyz(f, 0, 0, SILL), xyz(f, f.L, 0, SILL), xyz(f, f.L, -BACK, SILL), xyz(f, 0, -BACK, SILL)], SHADE, CAST, [0, -1, 0]);
  k.wall(a, b, SILL, TOP, solid);
  slab(k, f, 0, f.L, -.05, .22, TOP - .55, TOP + .9, LIGHT, { finish: CAST });
  if (k.lod === 0) { pane(k, f, .4, f.L - .4, SILL + 1.2, SILL + 1.75, FRAME, { d: .04 }); slab(k, f, 0, f.L, 0, .24, SILL, SILL + .4, LIGHT, { finish: CAST }); }
  for (let i = 0; i <= n; i++) { const s = Math.min(f.L - .55, Math.max(.55, i * w)); slab(k, f, s - .55, s + .55, -BACK + .1, .12, 0, SILL, CONCRETE, { finish: CAST }); if (!k.lod) ribs(k, f, s - .5, s + .5, 0, SILL, .5); }
  if (!k.lod) for (const y of [SILL * .25, SILL * .5, SILL * .75]) slab(k, f, .5, f.L - .5, -BACK, -BACK + .75, y - .22, y + .22, CONCRETE, { finish: CAST });
  for (let i = 0; i < n; i++) ribs(k, f, i * w + .15, (i + 1) * w - .15, SILL + 1.85, TOP - .6, 1.35);
  if (!k.lod) for (const i of doors) {
    const s = (i + .5) * w, g = { ...f, at: (p, d = 0) => f.at(p, d - BACK) };
    slab(k, g, s - 1.9, s + 1.9, .1, 1.9, 2.75, 3.05, LIGHT, { bottom: true, finish: CAST });
    pane(k, g, s - 1.7, s + 1.7, .04, 2.75, FRAME, { d: .14 });
    for (const q of [-1.55, -.75, .05, .85]) { pane(k, g, s + q, s + q + .7, .14, 2.62, '#5b7078', { d: .17 }); slab(k, g, s + q + .56, s + q + .61, .17, .24, .95, 1.5, '#c9c6bd'); }
    slab(k, g, s - 2.2, s + 2.2, 0, 1.9, 0, .1, LIGHT, { finish: SURF.GRANITE });
  }
}
function terrace(k, lower, upper, open) {
  const low = [...lower].reverse(), high = [...upper].reverse(), legs = open.map(i => low.length - 1 - i);
  const line = t => low.map((p, i) => mix(p, high[i], t));
  for (let i = 0; i < 4; i++) {
    const A = line(i / 4), B = line((i + 1) / 4), y1 = STEP[i], y0 = i ? STEP[i - 1] : 0;
    for (let j = 0; j < A.length - 1; j++) {
      const a = A[j], b = A[j + 1], f = front(a, b);
      if (k.lod === 2) { k.poly([[a[0], y1, a[1]], [b[0], y1, b[1]], [B[j + 1][0], y1, B[j + 1][1]], [B[j][0], y1, B[j][1]]], ROOF, 0, [0, 1, 0]); k.wall(a, b, y0, y1, { wall: LIGHT, glass: GLASS, bay: 7.4, floor: y1 - y0, win: [.94, .5], recess: .3, finish: CAST }); if (!i) for (const [p, q, h] of [[a, high[j], 0], [b, high[j + 1], 1]]) if (legs.includes(h ? j + 1 : j)) k.wall(h ? p : q, h ? q : p, 0, STEP[1], solid); continue; }
      k.prism([a, b, B[j + 1], B[j]], y0 ? y0 - .1 : 0, y1, solid, ROOF);
      const n = Math.max(1, Math.round(f.L / 7.4)), w = f.L / n, tall = i ? y1 - y0 : y1;
      pane(k, f, .3, f.L - .3, y0 + (i ? 1 : .3), y1 - 1.15, GLASS, { d: .05 });
      slab(k, f, 0, f.L, -.1, i ? .75 : 1.5, y1 - .75, y1 + .55, LIGHT, { finish: CAST, bottom: true });
      for (let m = 0; m <= n; m++) { const s = Math.min(f.L - .3, Math.max(.3, m * w)); if (k.lod && m % 2) continue; slab(k, f, s - .3, s + .3, 0, i ? 1.9 : 2.3, y0, y1 - .75 + (i ? .5 : 0), CONCRETE, { finish: CAST }); }
      if (k.lod) continue;
      for (let m = 0; m < n * 2; m++) { const s = (m + .5) * w / 2; pane(k, f, s - .06, s + .06, y0 + (i ? 1 : .3), y1 - 1.15, FRAME, { d: .08 }); }
      if (i) slab(k, f, .3, f.L - .3, .05, .3, y0 + .55, y0 + 1, LIGHT, { finish: CAST }); else for (const y of [tall * .5]) slab(k, f, .3, f.L - .3, .05, .5, y, y + .35, LIGHT, { finish: CAST });
    }
  }
}
function drum(k, x, z, rx, rz, turn, y0, y1, copper = true) {
  const n = k.lod === 2 ? 6 : k.lod ? 9 : 17, r = circle(x, z, rx, n, rz, turn);
  const ring = k.lod ? r : r.flatMap((p, i) => { const q = r[(i + 1) % n], m = mix(p, q, .5), l = Math.hypot(m[0] - x, m[1] - z); return [p, mix(m, [x, z], .24 / l)]; });
  k.prism(ring, y0, y1, solid, ROOF);
  if (k.lod === 2) return;
  if (copper) { const cap = circle(x, z, rx * .93, n, rz * .93, turn), tip = circle(x + rx * .3 * Math.cos(turn), z + rx * .3 * Math.sin(turn), rx * .3, n, rz * .3, turn); k.loft(cap, y1 + .02, tip, y1 + 1.05, COPPER, SURF.COPPER); k.cap(tip, y1 + 1.05, COPPER, SURF.COPPER); }
  else if (!k.lod) k.prism(circle(x, z, rx * .8, n, rz * .8, turn), y1, y1 + .5, { ...solid, wall: LIGHT }, ROOF);
}
const PILLS = [[-516.6, -341, 0], [-516.8, -333, 0], [-517.6, -319, 0], [-518, -307, 0], [-518.4, -295, 0], [-519, -283, 0], [-476.4, -372.4, 1.236], [-469, -369.8, 1.236], [-461.6, -367.2, 1.236], [-454.2, -364.6, 1.236]];
const pill = ([x, z, turn]) => circle(x, z, 3.2, 12, 2, turn);
function plaza(k) {
  const c = [-470, -312], at = (r, a) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r], a0 = 2.55, a1 = 4.76, n = k.lod ? 10 : 22;
  for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; k.poly([at(43.4, p), at(43.4, q), at(51.2, q), at(51.2, p)].map(([x, z]) => [x, .03, z]), TAN, SURF.PAVING, [0, 1, 0]); }
  if (k.lod) return;
  for (let i = 0; i <= 30; i++) { const a = a0 + (a1 - a0) * i / 30, w = .16; k.poly([at(43.6, a - w / 47), at(51, a - w / 47), at(51, a + w / 47), at(43.6, a + w / 47)].map(([x, z]) => [x, .055, z]), '#ded5c0', 0, [0, 1, 0]); }
  for (const p of PILLS) { const r = pill(p); k.prism(r, 0, .62, { ...solid, wall: LIGHT }, LIGHT); k.cap(inset(r, .4), .66, SHRUB, SURF.SHRUB); for (const d of [-1.3, .5]) k.dome(p[0] + Math.cos(p[2]) * d, p[1] + Math.sin(p[2]) * d, 1, .6, .95, SHRUB, { seg: 8, rings: 3, finish: SURF.SHRUB }); }
  for (const [x, z, to] of [[-512.8, -300, [1, 0]], [-511.6, -325, [1, -.2]], [-490.4, -354.4, [.5, 1]]]) bench(k, x, z, to);
}

const H_LOW = [[-521.9, -341.1], [-525.8, -230.8], [-510.4, -227.8], [-506.7, -236.8]], H_HIGH = [[-540.5, -341.1], [-540.5, -207], [-520, -204.5], [-503.4, -239]];
function hurley(k) {
  const roof = [[-540.5, -341.1], [-544.7, -342.7], [-544.9, -337.8], [-558.4, -338.3], [-560.3, -281.8], [-560, -229.9], [-552.4, -229.5], [-553.2, -191.7], [-511.3, -183.1], [-484.5, -247.5], [-492.4, -264.5], [-509.6, -261.1], [-510.1, -244.4], [-503.4, -239], [-520, -204.5], [-540.5, -207]];
  k.cap(roof, TOP, ROOF);
  terrace(k, H_LOW, H_HIGH, [0, 3]);
  for (let i = 0; i < 3; i++) k.wall(H_HIGH[i + 1], H_HIGH[i], STEP[3], TOP, { wall: CONCRETE, glass: GLASS, bay: 7.4, floor: TOP - STEP[3], win: [.88, .42], recess: .2, finish: CAST });
  street(k, [-558.4, -338.3], [-560.3, -281.8]); street(k, [-560.3, -281.8], [-560, -229.9], { doors: [4] });
  street(k, [-552.4, -229.5], [-553.2, -191.7], { doors: [2] }); street(k, [-553.2, -191.7], [-511.3, -183.1], { doors: [3] });
  street(k, [-511.3, -183.1], [-484.5, -247.5], { doors: [5] }); street(k, [-484.5, -247.5], [-492.4, -264.5]);
  street(k, [-492.4, -264.5], [-509.6, -261.1]); k.wall([-509.6, -261.1], [-510.1, -244.4], 0, TOP, solid); k.wall([-510.1, -244.4], [-503.4, -239], 0, TOP, solid);
  k.wall([-560, -229.9], [-552.4, -229.5], 0, TOP, solid); k.wall([-544.9, -337.8], [-558.4, -338.3], 0, TOP, solid);
  drum(k, -557, -233.4, 3.7, 4.2, 0, 0, 26.4); drum(k, -510.6, -240.6, 4.1, 3.6, .3, 0, 28.6); drum(k, -554, -341, 4.1, 2.8, 0, 0, 24.6);
  drum(k, -553.6, -270, 6.4, 6, .3, TOP, 24.2); drum(k, -550.2, -254.2, 5.2, 5.2, 0, TOP, 28.4, false);
  if (k.lod) return;
  k.prism([[-558, -335], [-551.5, -335], [-552.5, -317], [-558.6, -317]], TOP, 22.7, { wall: '#9d9a92', blank: true }, '#7d7d79');
  for (let i = 0; i < 5; i++) k.cyl(-555, -333 + i * 3.6, 1.35, 1.35, 22.7, 23.3, '#6d7071', { seg: 10 });
  for (const [x, z] of [[-535, -196], [-520, -192], [-504, -212], [-548, -290]]) k.box(x, z, 2.4, 2.4, TOP, TOP + 1, '#a5a298');
}
const L_WEST = [[-520.7, -373.1], [-521.9, -341.1]], L_WHIGH = [[-540.5, -374], [-540.5, -341.1]], L_EAST = [[-433.2, -364.9], [-487.9, -383.9]], L_EHIGH = [[-427.6, -381], [-478.4, -398.5]];
function lindemann(k) {
  const roof = [[-540.5, -341.1], [-544.7, -342.7], [-544.6, -346.9], [-549.4, -346.9], [-548.2, -390], [-473.7, -413], [-468.4, -417.6], [-462.9, -414.9], [-424, -401], [-427, -390.7], [-424.7, -389.9], [-427.6, -381], [-478.4, -398.5], [-490.4, -391.5], [-523.2, -380.7], [-540.5, -374]];
  k.cap(roof, TOP, ROOF);
  terrace(k, L_WEST, L_WHIGH, []); terrace(k, L_EAST, L_EHIGH, [0, 1]);
  for (const [a, b] of [L_WHIGH, L_EHIGH, [[-490.4, -391.5], [-523.2, -380.7]]]) k.wall(b, a, 13.8, TOP, { wall: CONCRETE, glass: GLASS, bay: 7.4, floor: (TOP - 13.8) / 2, win: [.9, .5], recess: .2, finish: CAST });
  k.wall([-490.4, -391.5], [-478.4, -398.5], 13.8, TOP, solid); k.wall([-540.5, -374], [-523.2, -380.7], 13.8, TOP, solid);
  k.cap([[-487.9, -383.9], [-520.7, -373.1], [-540.5, -374], [-523.2, -380.7], [-490.4, -391.5], [-478.4, -398.5]], 13.8, ROOF);
  const court = front([-520.7, -373.1], [-487.9, -383.9]);
  k.wall(court.a, court.b, 0, 13.8, { wall: LIGHT, glass: GLASS, bay: 4.9, floor: 4.6, win: [.84, .52], recess: .3, finish: CAST });
  if (k.lod < 2) { for (let i = 0; i <= 5; i++) { const s = Math.min(court.L - .4, Math.max(.4, court.L * i / 5)); slab(k, court, s - .35, s + .35, 0, 1.2, 0, 14.4, CONCRETE, { finish: CAST }); } for (const y of [4.6, 9.2, 13.8]) slab(k, court, 0, court.L, 0, .8, y - .5, y + .5, LIGHT, { finish: CAST, bottom: true }); }
  street(k, [-548.2, -390], [-549.4, -346.9], { doors: [3] }); street(k, [-473.7, -413], [-548.2, -390], { doors: [6] });
  street(k, [-424, -401], [-462.9, -414.9], { doors: [2] });
  for (const [a, b] of [[[-473.7, -413], [-468.4, -417.6]], [[-468.4, -417.6], [-462.9, -414.9]], [[-424, -401], [-427, -390.7]], [[-427, -390.7], [-424.7, -389.9]], [[-424.7, -389.9], [-427.6, -381]], [[-544.6, -346.9], [-549.4, -346.9]], [[-544.7, -342.7], [-544.6, -346.9]]]) k.wall(b, a, 0, TOP, solid);
  drum(k, -544.6, -388, 4.6, 4.4, .5, 0, 25.6); drum(k, -470.6, -414, 3.3, 3.3, 0, 0, 27.4); drum(k, -460.6, -409.6, 4.4, 5.2, .4, TOP, 26.4);
  drum(k, -474, -396.4, 5.2, 4.8, .3, 0, 27.2); drum(k, -527, -379.4, 4.4, 5, -.4, 0, 25.4); drum(k, -487.6, -380.4, 4.2, 6.4, -.45, 0, 5.4, false);
  if (k.lod) return;
  drum(k, -466.4, -404.6, 2.2, 2.2, 0, TOP, 23.6);
  for (let i = 0; i < 9; i++) k.box(-448.4 + i * 2.35, -404.6 + i * .84, 1.5, 7.2, TOP, TOP + .45, i % 2 ? '#8aa9a0' : '#6f8f8a', { rot: .345 });
  for (const [x, z] of [[-508, -391], [-496, -395], [-530, -385]]) k.dome(x, z, .9, TOP, .55, '#dcdcd6', { seg: 9, rings: 3 });
}

const TREES = [[-502, -321.5], [-498.6, -327], [-494.4, -334], [-488, -326.4], [-494.8, -318.4], [-483.4, -349], [-476.4, -343.4], [-470, -350.4], [-463, -344.6], [-458, -350.6], [-468, -340.4], [-504.4, -307], [-503.8, -298], [-497.4, -302.4], [-491.6, -289.6], [-498.6, -290.4], [-481, -314], [-477.4, -323.6], [-468, -328], [-458.6, -325.8], [-446.4, -348.6]];
const hero = (name, outline, build, more = {}) => ({ name, home: 'civic', outline: [outline], height: TOP, error: [.12, .7, 3], build, ...more });
export const hurleyBuilding = [
  hero('Hurley Building', HURLEY, hurley, { wide: true }), hero('Lindemann Center', LINDEMANN, lindemann, { wide: true }),
  hero('Government Service Center plaza', [[-520, -375], [-446, -375], [-446, -276], [-520, -276]], plaza, { bare: true, open: true, height: 1, walls: PILLS.map(pill), trees: TREES }),
];

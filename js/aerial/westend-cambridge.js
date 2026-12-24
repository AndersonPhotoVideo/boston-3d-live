import { SURF, PROFILE, place, edges, strip, plant, units, signOn, along, turn, facing, span, tidy, inset, archWindow, gableWindow } from './westend-parts.js';
import { disc, arch, beam, ledge } from './kit.js';

const roof = (k, ring, y, wall, floor = '#c6c7c3', height = 1.1) => k.roof(ring, y, { floor, wall, height, thick: .35 });
const base = { home: 'beacon', wide: true, ghost: true, error: [.15, .8, 3] };
const BRICK = '#8c4a3a', WHITE = '#e6e1d3', STONE = '#d3cab6';

const CO = [314.9, -363.4], CU = [.9994, -.034], CN = [.034, .9994];
const cp = (s, d) => [CO[0] + CU[0] * s + CN[0] * d, CO[1] + CU[1] * s + CN[1] * d];
const cbox = (a, b, c, d) => [cp(a, c), cp(b, c), cp(b, d), cp(a, d)];
const oldWest = {
  ...base, name: 'Old West Church', height: 35, outline: [[[301.9, -391.4], [325.7, -392.4], [326.7, -369.3], [320.7, -369.1], [320.9, -363.6], [309.2, -363.2], [308.9, -368.6], [302.9, -368.3]]],
  build(k) {
    const body = cbox(-12, 12, -28.6, -5.4), front = cbox(-6, 6, -9, 0), brick = { wall: BRICK, finish: SURF.FLEMISH, blank: true }, slate = '#3f474d', rot = Math.atan2(CU[1], CU[0]);
    const E = 12.6;
    k.prism(body, 0, E, brick, false); k.cap(body, E, slate);
    const R = (s, d, y) => { const p = cp(s, d); return [p[0], y, p[1]]; };
    for (const s of [-1, 1]) k.poly([R(s * 12.5, -29, E), R(s * 12.5, -5, E), R(0, -5, 19.4), R(0, -29, 19.4)], slate, SURF.SLATE, [CU[0] * s * 6.8, 12.5, CU[1] * s * 6.8]);
    k.poly([R(-12, -28.6, E), R(12, -28.6, E), R(0, -28.6, 19.2)], BRICK, SURF.FLEMISH, [-CN[0], 0, -CN[1]]);
    k.poly([R(-12, -5.4, E), R(12, -5.4, E), R(6.5, -5.4, 17.4), R(-6.5, -5.4, 17.4)], BRICK, SURF.FLEMISH, [CN[0], 0, CN[1]]);
    k.prism(front, 0, 13.6, brick, false);
    const second = cbox(-5.6, 5.6, -8.4, -.35), third = cbox(-4.7, 4.7, -7.8, -.9), bell = cbox(-3, 3, -7.2, -1.5);
    k.prism(second, 13.6, 19, brick, false); k.prism(third, 19, 22.2, brick, false); k.cap(third, 22.2, WHITE);
    k.prism(bell, 22.2, 27.6, { wall: WHITE, blank: true }, WHITE);
    const [bx, bz] = cp(0, -4.35);
    k.dome(bx, bz, 2.7, 28, 2.5, '#8fb3a2', { seg: 20, rings: 7 });
    if (k.lod > 1) return;
    k.sweep(body, E, PROFILE.cornice, WHITE); k.sweep(body, 6.6, PROFILE.band, STONE);
    k.sweep(front, 13.6, PROFILE.cornice, WHITE); k.sweep(second, 19, PROFILE.cornice, WHITE); k.sweep(third, 22.2, PROFILE.cornice, WHITE); k.sweep(bell, 27.7, PROFILE.cornice, WHITE);
    for (const e of edges(body)) if (e.l > 20) { const n = 5; for (let i = 0; i < n; i++) { const t = e.l * (i + .6) / (n + .2); if (e.n[1] > .8 && Math.abs(t - e.l / 2) < 8) continue; gableWindow(k, e.a, e.b, t, 1.8, 1.5, 3, { trim: STONE, bars: [2, 4] }); gableWindow(k, e.a, e.b, t, 7.7, 1.5, 3.4, { trim: STONE, bars: [2, 5] }); } }
    for (const [t] of [[-9.2], [9.2]]) { const a = cp(-12, -5.4), b = cp(12, -5.4); gableWindow(k, a, b, t + 12, 1.8, 1.4, 2.8, { trim: STONE, bars: [2, 4] }); gableWindow(k, a, b, t + 12, 7.7, 1.4, 3.2, { trim: STONE, bars: [2, 5] }); }
    const a = cp(-6, 0), b = cp(6, 0);
    for (const t of [.45, 3.15, 4.15, 7.85, 8.85, 11.55]) { const c = along(a, b, t, .14); k.box(c[0], c[1], .62, .28, 1.4, 12.9, '#9b5644', { rot, finish: SURF.FLEMISH }); k.box(c[0], c[1], .8, .4, 12.5, 12.95, STONE, { rot }); }
    for (const [t, w] of [[1.8, 1.7], [6, 2.4], [10.2, 1.7]]) {
      k.wall(along(a, b, t - w / 2 - .15, .05), along(a, b, t + w / 2 + .15, .05), 1.4, 5.5, STONE); k.wall(along(a, b, t - w / 2, .1), along(a, b, t + w / 2, .1), 1.4, 5.3, { wall: '#2f7168', glass: '#28625a', refl: 0, bay: w / 2, floor: 1.95, win: [.78, .78], recess: .05, bars: [0, 0] });
      ledge(k, along(a, b, t - .8), along(a, b, t + .8), .08, 6.5, 7.4, STONE); gableWindow(k, a, b, t, 8.4, 1.75, 3.6, { trim: STONE, bars: [2, 5] });
    }
    for (const e of edges(second)) { const L = e.l, n = L > 10 ? 3 : 2; for (let i = 0; i < n; i++) archWindow(k, e.a, e.b, L * (i + .5) / n, 14.7, 1.35, 3.2, { trim: WHITE, frame: WHITE, glass: '#48545c' }); for (let i = 0; i <= n; i++) for (const s of n === 3 && i > 0 && i < n ? [-.5, .5] : [0]) { const c = along(e.a, e.b, Math.min(L - .3, Math.max(.3, L * i / n + s)), .12); k.box(c[0], c[1], .46, .24, 13.9, 18.4, WHITE, { rot: turn(e.a, e.b) }); } }
    for (const e of edges(third)) { const c = along(e.a, e.b, e.l / 2, .08), d = along(e.a, e.b, e.l / 2, .14), h = along(e.a, e.b, e.l / 2, .2); disc(k, c[0], 20.6, c[1], 1.35, e.n, '#d8c78c', { seg: 24 }); disc(k, d[0], 20.6, d[1], 1.22, e.n, '#262c31', { seg: 24 }); if (!k.lod) for (const [q, l] of [[1.1, .95], [-.5, .66]]) beam(k, [h[0], 20.6, h[1]], [h[0] + -e.n[1] * -Math.sin(q) * l, 20.6 + Math.cos(q) * l, h[1] + e.n[0] * -Math.sin(q) * l], .09, '#e0cd8a'); if (e.l > 9) for (const t of [1.5, e.l - 1.5]) gableWindow(k, e.a, e.b, t, 20, 1.3, .95, { trim: WHITE, bars: [2, 1], sill: false, lintel: false }); }
    const f = cp(-2.9, -.1), g = cp(2.9, -.1); k.poly([[f[0], 22.4, f[1]], [g[0], 22.4, g[1]], [(f[0] + g[0]) / 2, 23.7, (f[1] + g[1]) / 2]], WHITE, 0, [CN[0], 0, CN[1]]);
    for (const e of edges(bell)) { archWindow(k, e.a, e.b, e.l / 2, 23.6, 1.7, 3.2, { trim: WHITE, glass: '#20262a', bars: false }); for (const t of [.45, 1.15, e.l - 1.15, e.l - .45]) { const c = along(e.a, e.b, t, .32); k.cyl(c[0], c[1], .23, .2, 22.7, 27.1, WHITE, { seg: 8 }); } }
    k.cyl(bx, bz, .16, .05, 30.4, 34, '#8b7d4c', { seg: 6 }); const v = [bx, bz]; k.box(v[0], v[1], 1.9, .08, 32.6, 33.1, '#c8a94f', { rot: .5 }); k.box(v[0], v[1], 1.2, .06, 31.6, 31.7, '#5c553f', { rot: 0 }); k.box(v[0], v[1], .06, 1.2, 31.6, 31.7, '#5c553f', { rot: 0 });
    for (let i = 0; i < 7; i++) { const c = cp(0, .25 + (7 - i) * .36); k.box(c[0], c[1], 9.6, .4, 0, .2 * (i + 1), '#aaa79f', { rot }); }
    const pad = cp(0, .15); k.box(pad[0], pad[1], 9.6, .5, 0, 1.4, '#aaa79f', { rot });
  },
};
const fence = {
  name: 'Old West Church fence', home: 'beacon', bare: true, open: true, height: 3, outline: [cbox(-13, 13, 6, 19)], error: [.1, .5, 2],
  build(k) {
    if (k.lod > 1) return;
    const iron = '#25292b', rail = (a, b) => { k.fins(a, b, .15, 1.75, { every: k.lod || k.mobile ? .9 : .22, w: .04, out: .04, colour: iron }); for (const y of [.35, 1.55]) { const c = along(a, b, span(a, b) / 2, .02); k.box(c[0], c[1], span(a, b), .06, y, y + .07, iron, { rot: turn(a, b) }); } };
    for (const s of [-1, 1]) { const x = s * 1.9; rail(cp(x, 18.6), cp(x, 6)); rail(cp(Math.min(x, s * 12.5), 18.6), cp(Math.max(x, s * 12.5), 18.6)); }
    k.poly([cp(-1.7, 3.2), cp(1.7, 3.2), cp(1.7, 19), cp(-1.7, 19)].map(p => [p[0], .03, p[1]]), '#a8a49a', SURF.NONE, [0, 1, 0]);
  },
};

const OA = [279.8, -347.4], OB = [295.7, -348];
const otis = {
  ...base, name: 'First Harrison Gray Otis House', height: 19, outline: [[[295.7, -348], [279.8, -347.4], [279.1, -365.1], [282.6, -365.3], [282.5, -369.6], [278.4, -369.5], [278.2, -374.6], [282.5, -374.7], [282.4, -379.1], [293.8, -379.5], [294.3, -365.8], [286.6, -365.5], [286.9, -358.4], [295.4, -358.7]]],
  build(k) {
    const L = span(OA, OB), main = [OA, OB, along(OA, OB, L, -11.6), along(OA, OB, 0, -11.6)], brick = { wall: '#85483a', finish: SURF.FLEMISH, glass: '#8f9a93', refl: .25, bay: 3.2, floor: 4.1, win: [.42, .5], recess: .16, bars: [1, 3] }, blank = { ...brick, blank: true }, E = 12.4, rot = turn(OA, OB);
    k.prism(main, 0, E, (i, a, b) => facing(a, b)[1] > .9 ? blank : brick, false); k.cap(main, E, '#4d4f52'); k.pitched(main, E, 15.4, '#575b5f', { hip: .9, eaves: .55 });
    k.prism([along(OA, OB, 1, -11.6), along(OA, OB, 7.3, -11.6), along(OA, OB, 7.1, -18), along(OA, OB, .8, -18)], 0, 10.6, brick, '#6a6a6a');
    k.prism([along(OA, OB, 2.6, -18), along(OA, OB, 14.2, -18), along(OA, OB, 14, -31.6), along(OA, OB, 2.4, -31.6)], 0, 11.4, brick, '#6a6a6a');
    for (const [s, d] of [[.7, -3.4], [L - .7, -3.4], [.7, -9], [L - .7, -9]]) { const c = along(OA, OB, s, d); k.box(c[0], c[1], .95, 1.7, E - .5, 17.6, '#8c4c3c', { rot, finish: SURF.BRICK }); k.box(c[0], c[1], 1.15, 1.9, 17.6, 17.85, STONE, { rot }); }
    if (k.lod > 1) return;
    k.sweep(main, E, PROFILE.cornice, '#4b403a'); k.sweep(main, E - .75, PROFILE.band, WHITE); k.sweep(main, 4.55, PROFILE.band, WHITE); k.sweep(main, 9.15, PROFILE.band, WHITE);
    for (const t of [2.1, 5, L - 5, L - 2.1]) { gableWindow(k, OA, OB, t, 1.35, 1.15, 2.3, { trim: WHITE, bars: [2, 5] }); gableWindow(k, OA, OB, t, 5.6, 1.15, 2.3, { trim: WHITE, bars: [2, 5] }); gableWindow(k, OA, OB, t, 9.7, 1.15, 1.15, { trim: WHITE, bars: [2, 2] }); }
    const m = L / 2, n = facing(OA, OB), fan = (y, w, glass) => { const p = along(OA, OB, m, .06), q = along(OA, OB, m, .12); arch(k, p[0], y, p[1], w + .5, w / 2 + .3, n, WHITE, { rim: .25, foot: .04, out: .16 }); arch(k, q[0], y + .04, q[1], w, w / 2, n, glass); };
    fan(9.65, 2.1, '#69757a');
    k.wall(along(OA, OB, m - 1.35, .05), along(OA, OB, m + 1.35, .05), 5.3, 7.9, WHITE); archWindow(k, OA, OB, m, 5.5, 1.1, 3, { trim: WHITE, frame: WHITE, glass: '#4c585e' }); for (const s of [-1.02, 1.02]) k.wall(along(OA, OB, m + s - .22, .12), along(OA, OB, m + s + .22, .12), 5.6, 7.5, { wall: WHITE, glass: '#4c585e', refl: .3, bay: .44, floor: 1.9, win: [.85, .95], recess: .04, bars: [0, 4] });
    k.wall(along(OA, OB, m - 1.45, .05), along(OA, OB, m + 1.45, .05), .5, 3.1, WHITE); fan(3.05, 2.4, '#39444a');
    k.wall(along(OA, OB, m - .55, .1), along(OA, OB, m + .55, .1), .5, 2.95, '#d3c493'); for (const s of [-1.02, 1.02]) k.wall(along(OA, OB, m + s - .24, .08), along(OA, OB, m + s + .24, .08), 1.1, 2.9, '#2c363c');
    for (const s of [0, 1, 2]) { const c = along(OA, OB, m, .5 + s * .34); k.box(c[0], c[1], 3 + s * .3, .36, 0, .5 - s * .16, '#b5b1a5', { rot }); }
  },
};

const block = (name, rings, height, build, more = {}) => ({ ...base, error: [.2, 1, 3], name, outline: rings, height, build(k) { build(k, tidy(rings[0])); }, ...more });
const shopSpec = (wall = '#4a4d4e') => ({ wall, glass: '#5b6c73', refl: .35, bay: 4.6, floor: 5, win: [.88, .74], recess: .35, bars: [2, 0] });

const wyndham = block('Wyndham Boston Beacon Hill', [[[108.6, -348.1], [107.5, -407.3], [129.1, -407.6], [130.6, -348.5]]], 47, (k, r) => {
  const w = { wall: '#d8d5cb', finish: SURF.NONE, glass: '#3b464d', refl: .34, floor: 2.72, bay: 3.7, win: [.44, .52], recess: .38, bars: [1, 0] };
  k.prism(inset(r, .8), 0, 5.4, { ...shopSpec('#8d8a82'), floor: 5.4 }, false); k.cap(r, 5.4, '#d8d5cb', 0, true);
  k.prism(r, 5.4, 41, (i, a, b) => span(a, b) < 25 ? { ...w, bay: 7, win: [.2, .5] } : w, false); roof(k, r, 41, '#d8d5cb', '#66686b');
  for (const e of edges(r)) if (e.l > 30) k.fins(e.a, e.b, 5.4, 41.6, { every: 3.7, w: .55, out: .32, colour: '#e2dfd5', finish: SURF.NONE });
  plant(k, 121, -381, 9, 14, 41, 46, .02, { wall: '#c9c6bc', fans: 2 }); units(k, r, 41, 6, 0);
  for (const e of edges(r)) if (e.l < 25 && e.n[1] > .8) signOn(k, e.a, e.b, e.l / 2, 38.6, 9, 1.6, 'WYNDHAM', '#33506e', { spread: '6px' });
});
const wyndhamShops = block('Cambridge Street at Blossom', [[[108.6, -348.1], [108.8, -337.7], [131.7, -337.7], [132.3, -348.5]]], 9, (k, r) => { k.prism(r, 0, 7.4, { ...shopSpec('#a39f94'), floor: 3.7 }, { floor: '#8c8c88', wall: '#a39f94', height: .9 }); k.sweep(r, 4.4, PROFILE.band, '#d8d5cb'); });

const PLAZA = [[181.5, -340.6], [145.5, -339.9], [145.5, -339.2], [137.5, -339.2], [137.3, -360], [143.7, -360.2], [143.5, -370], [182.9, -370.8], [183, -366.5], [191.5, -366.7], [191.6, -365.5], [202, -365.6], [202.5, -343.3], [192.2, -343.1], [192.2, -342.1], [181.6, -341.7]];
const plaza = block('Charles River Plaza, 175 Cambridge Street', [PLAZA], 26, (k, r) => {
  const w = { wall: '#96604c', finish: SURF.BRICK, glass: '#3d4b53', refl: .38, bay: 4.5, floor: 4.05, win: [.78, .5], recess: .3, bars: [2, 0] };
  k.prism(r, 0, 5, shopSpec(), false); k.prism(r, 5, 21.2, w, false); roof(k, r, 21.2, '#96604c', '#85868a');
  k.sweep(r, 5, PROFILE.cornice, '#cfc6b4'); k.sweep(r, 21.2, PROFILE.cornice, '#cfc6b4');
  k.prism([[179, -368], [190, -366], [190, -344], [179, -343]], 21.2, 25, '#a5a7a5', '#a5a7a5'); units(k, r, 21.2, 8, 0);
  if (k.lod > 1) return;
  for (const e of edges(r)) if (e.n[1] > .8 && e.l > 9) for (let t = 2.6; t < e.l - 1; t += 4.5) { const c = along(e.a, e.b, t, .75); k.box(c[0], c[1], 3.9, 1.4, 3.5, 3.72, ['#3e5b52', '#5a2d2a', '#33445a'][Math.round(t) % 3], { rot: turn(e.a, e.b), bottom: true }); }
});

const SIM = [[211.9, -402.7], [205.6, -410.3], [202.2, -410.2], [202.2, -409.1], [160, -405.4], [137.1, -407.7], [136.8, -409.5], [130.9, -409.5], [129.3, -412.2], [127.7, -412.1], [127.7, -437.9], [128.6, -437.9], [128.6, -448.8], [153.7, -449.2], [153.6, -449.8], [235.9, -451.4], [239.4, -448.1], [242.6, -443.2], [244.4, -439.2], [245.5, -434.7], [245.6, -433], [263.4, -433.4], [264.8, -406.4], [234.6, -405.7], [234.7, -403.1]];
const simches = block('Simches Research Center', [SIM], 52, (k, r) => {
  const T = tidy([[205.6, -410.3], [160, -405.4], [137.1, -407.7], [130.9, -409.5], [127.7, -412.1], [127.7, -437.9], [128.6, -448.8], [153.6, -449.8], [235.9, -451.4], [239.4, -448.1], [242.6, -443.2], [244.4, -439.2], [245.5, -434.7], [246, -411]]);
  const rib = { wall: '#c4c5c1', finish: SURF.NONE, glass: '#4b5c65', refl: .4, bay: 9, floor: 4.6, win: [.97, .46], recess: .3, bars: [5, 0] }, green = { wall: '#5e7d72', glass: '#6f9a8a', refl: .62, bay: 1.7, floor: 4.6, win: [.96, .84], recess: .08 };
  k.prism(r, 0, 9.4, { ...shopSpec('#a5a49d'), floor: 4.7 }, { floor: '#9a9a96', wall: '#a5a49d', height: 1.1 });
  k.prism([[246, -432], [263.4, -433.4], [264.8, -406.4], [246, -406]], 9.4, 16, { ...rib, floor: 3.3 }, '#8d8f8e');
  for (const e of edges(T)) if (e.n[1] < -.8 && e.l > 60) strip(k, e.a, e.b, 9.4, 42, [[18, rib], [46, green], [18, rib]], e.i); else if (e.n[1] > .8 && e.l > 40) strip(k, e.a, e.b, 9.4, 42, [[12, rib], [24, green], [10, rib]], e.i); else k.wall(e.a, e.b, 9.4, 42, rib, 0, e.i);
  roof(k, T, 42, '#c4c5c1', '#5c5f63');
  k.prism([[148, -441], [240, -443], [240, -412], [150, -409]], 42, 50, { wall: '#8ba0ad', glass: '#7890a0', refl: .2, bay: 1.4, floor: 8, win: [.7, .9], recess: .12, metal: .6 }, '#77797c');
  for (const x of [170, 201]) plant(k, x, -437, 13, 12, 50, 52.5, 0, { wall: '#e2e3df', fans: 0, louvre: false });
  plant(k, 226, -420, 26, 8, 50, 52, 0, { fans: 6 });
}, {});

const one65 = block('165 Cambridge Street', [[[234.7, -403.1], [236, -341], [229.1, -340.9], [213.2, -343.2], [211.9, -402.7]]], 47, (k, r) => {
  const w = { wall: '#b9ad99', finish: SURF.NONE, glass: '#3a474f', refl: .4, bay: 7.4, floor: 4, win: [.94, .46], recess: .35, bars: [4, 0] };
  k.prism(r, 0, 5, shopSpec('#77726a'), false); k.prism(r, 5, 40, w, false); roof(k, r, 40, '#b9ad99', '#77797a');
  for (const e of edges(r)) k.fins(e.a, e.b, 5, 40.4, { every: 7.4, w: .7, out: .35, colour: '#c4b9a5', finish: SURF.NONE });
  k.sweep(r, 5, PROFILE.band, '#d0c6b3'); plant(k, 223.5, -382, 16, 26, 40, 45, .02, { wall: '#a59d8d', fans: 4 });
});

const LIB = [[265.5, -369.6], [265.9, -356.4], [254.2, -349.4], [250.4, -351.3], [244.7, -347.7], [235.8, -347.6], [235.2, -375.6], [249.5, -376], [249.5, -373.7], [253.6, -376.2]];
const library = block('West End Branch Library', [LIB], 10, (k, r) => {
  k.prism(r, 0, 6.4, { wall: '#8d5a47', finish: SURF.BRICK, glass: '#5b6d73', refl: .35, bay: 4.4, floor: 6.4, win: [.62, .66], recess: .35, bars: [3, 1] }, { floor: '#d6d6d1', wall: '#c9bfae', height: .9 });
  k.sweep(r, 6.4, PROFILE.band, '#d8cfbd');
  for (const e of edges(r)) if (e.n[1] > .6 && e.l > 8) signOn(k, e.a, e.b, e.l / 2, 5.8, Math.min(7.4, e.l * .85), .5, 'WEST END BRANCH LIBRARY', '#efe8d8', { font: 'Georgia, serif' });
});
const st20 = block('20 Staniford Street', [[[269.4, -386.7], [267.2, -437], [295.6, -438.2], [297.8, -387.9]]], 21, (k, r) => {
  k.prism(r, 0, 16, { wall: '#8e5644', finish: SURF.BRICK, glass: '#404e55', refl: .32, bay: 3.8, floor: 4, win: [.6, .5], recess: .28, bars: [1, 0] }, { floor: '#d2d2cc', wall: '#8e5644', height: 1.1 });
  k.sweep(r, 16, PROFILE.band, '#cbbfa8'); plant(k, 283, -412, 9, 24, 16, 20, .04, { fans: 5 }); units(k, r, 16, 6, 0);
});
const REG = [[175, -460.5], [174.9, -468.8], [173.7, -468.7], [173.7, -472.4], [174.9, -472.4], [174.8, -483.8], [173.3, -483.8], [173.3, -487.6], [174.8, -487.6], [174.7, -490.3], [173.2, -490.3], [173.2, -493.8], [174.7, -493.8], [174.6, -505.1], [172.9, -505.1], [172.8, -519.6], [184.8, -519.7], [184.9, -516], [188.9, -516.1], [189, -509.5], [187.3, -509.4], [187.4, -506.7], [189, -506.7], [189.1, -503.1], [187.4, -503.1], [187.5, -492], [189.6, -492], [189.7, -481.1], [187.6, -481.1], [187.7, -470.3], [189.7, -470.4], [189.7, -466.1], [187.8, -466.1], [187.8, -460.6]];
const regina = block('Regina Cleri Residence', [REG], 31, (k, r) => {
  k.prism(r, 0, 26, { wall: '#8b5341', finish: SURF.BRICK, glass: '#414e55', refl: .3, bay: 3.2, floor: 3.4, win: [.5, .54], recess: .26, bars: [1, 1] }, { floor: '#5b5d60', wall: '#8b5341', height: 1 });
  k.sweep(r, 3.6, PROFILE.band, '#cdc2ad'); k.sweep(r, 26, PROFILE.cornice, '#cdc2ad'); plant(k, 180, -514, 6, 6, 26, 30, 0, { fans: 1 }); units(k, r, 26, 6, 0);
});
const shriners = { ...block('Shriners Children\'s Boston', [place('zakim', [[109.7, -510.3], [109.2, -557.3], [156, -557.8], [156.5, -510.8]])], 53, (k, R) => {
  const at = r => place('zakim', r), D = tidy(at([[120.4, -510.5], [109.7, -510.3], [109.2, -557.3], [156, -557.8], [156.1, -549.4], [155.1, -541], [151.4, -531.4], [147, -524.8], [139.3, -517.7], [128.8, -512.6]]));
  const w = { wall: '#b7ab98', finish: SURF.NONE, glass: '#35434b', refl: .42, bay: 9, floor: 4.3, win: [.97, .44], recess: .4, bars: [5, 0], fit: true };
  k.prism(R, 0, 15.4, { ...w, bay: 5, win: [.8, .5], floor: 5 }, { floor: '#a5a49d', wall: '#b7ab98', height: 1.1 }); k.prism(D, 15.4, 48, w, false); roof(k, D, 48, '#b7ab98', '#9c968a');
  const c = at([[122, -548], [140, -546], [122, -528]]); for (const [x, z] of c) plant(k, x, z, 10, 9, 48, 52, 0, { wall: '#d5d4cd', fans: 2 });
}), home: 'zakim' };
const church = { ...block('Saint Joseph Church', [place('zakim', [[202.7, -554.4], [237.1, -544.8], [230.8, -522.5], [196.4, -532.1]])], 20, (k, r) => {
  const w = { wall: '#8d8a83', finish: SURF.ASHLAR, blank: true };
  k.prism(r, 0, 12.6, w, false); k.cap(r, 12.6, '#5a5d60'); k.pitched(r, 12.6, 18.6, '#8f8f8a', { hip: 0, gable: '#8d8a83', gableFinish: SURF.ASHLAR, eaves: .5 });
  k.sweep(r, 12.6, PROFILE.cornice, '#bab6ab');
  for (const e of edges(r)) if (e.l > 30) for (let i = 0; i < 6; i++) archWindow(k, e.a, e.b, e.l * (i + .5) / 6, 3.4, 1.9, 6.4, { trim: '#bab6ab', frame: '#c9c4b4', glass: '#4b4d5a' });
  else for (const f of [.2, .5, .8]) archWindow(k, e.a, e.b, e.l * f, f === .5 ? .4 : 1.2, f === .5 ? 2.8 : 1.9, f === .5 ? 5.2 : 4.2, { trim: '#bab6ab', glass: f === .5 ? '#4a3a2c' : '#4b4d5a', bars: false });
}), home: 'zakim' };

const NAMES = [[[120.1, -307], [106.3, -306.7], 'THE HILL TAVERN', '#ecd08a'], [[83.1, -306.8], [71.2, -306.5], "ANNA'S TAQUERIA", '#ffe9b8'], [[10.4, -304.5], [4, -304.4], 'MA MAISON', '#f3ead6']];
const shops = NAMES.map(([a, b, name, ink]) => ({
  name: `${name} sign`, home: 'beacon', bare: true, open: true, height: 5, error: [.1, .6, 2], outline: [[a, b, along(a, b, span(a, b), .5), along(a, b, 0, .5)]],
  build(k) { signOn(k, a, b, span(a, b) / 2, 3.86, Math.min(span(a, b) * .8, 6.2), .5, name, ink, { out: .4, glow: .6, weight: 700 }); },
}));

const GARDENS = [[-82.8, -290.4], [-83.2, -303], [-62.7, -303.7], [-62.3, -291]];
const gardens = { ...base, name: 'Harvard Gardens', height: 10, outline: [GARDENS], build(k) {
  const r = tidy(GARDENS), brick = '#6b3a31', cream = '#dcd3c0';
  k.prism(r, 0, 7.9, { wall: brick, finish: SURF.BRICK, blank: true }, { floor: '#5c5d5f', wall: brick, height: .7 });
  if (k.lod > 1) return;
  k.sweep(r, 4, PROFILE.band, cream); k.sweep(r, 7.9, PROFILE.cornice, cream);
  for (const e of edges(r)) if (e.n[1] < -.9 || e.n[0] > .9) { const n = Math.round(e.l / 4.2), w = e.l / n; for (let i = 0; i < n; i++) {
    const t = w * (i + .5); k.wall(along(e.a, e.b, t - 1.5, .05), along(e.a, e.b, t + 1.5, .05), .75, 3.2, cream); k.wall(along(e.a, e.b, t - 1.28, .1), along(e.a, e.b, t + 1.28, .1), .95, 3, { wall: '#1f2223', glass: '#59645f', refl: .28, bay: 2.56, floor: 2.05, win: [.96, .95], recess: .05, bars: [1, 0] });
    k.wall(along(e.a, e.b, t - 1.6, .06), along(e.a, e.b, t + 1.6, .06), 4.7, 7, { wall: '#2a2d2e', glass: '#4f5d63', refl: .34, bay: 1.6, floor: 2.3, win: [.95, .95], recess: .05 });
  } if (e.n[1] < -.9) signOn(k, e.a, e.b, e.l * .45, 3.62, 9, .62, 'HARVARD GARDENS', '#e0b04a', { out: .14, font: 'Georgia, serif', glow: .5 }); }
} };
const C296 = [[-49.7, -286.4], [-50.5, -303.9], [-20.6, -305.7], [-19.9, -288.1]];
const c296 = { ...base, name: '296 Cambridge Street', height: 23, outline: [C296], build(k) {
  const r = tidy(C296), lime = '#c9c0b0', red = '#8e4b3a', bronze = '#4a302c', top = 18;
  const win = { wall: red, finish: SURF.BRICK, glass: '#53646a', refl: .36, bay: 2.1, floor: 3.35, win: [.62, .58], recess: .22, bars: [1, 0] }, slot = { ...win, wall: bronze, finish: SURF.NONE, bay: 1.7, win: [.86, .56] }, frame = { wall: lime, blank: true };
  for (const e of edges(r)) {
    if (e.n[1] > .9) { k.wall(e.a, e.b, 0, top, { ...win, bay: 3 }); continue; }
    k.wall(e.a, e.b, 0, 4.6, { wall: lime, glass: '#5a676a', refl: .3, bay: 4.2, floor: 4.6, win: [.82, .72], recess: .4, bars: [2, 0] });
    strip(k, e.a, e.b, 4.6, top - 1, e.l > 25 ? [[.7, frame], [7.4, win], [.6, frame], [3.4, slot], [.6, frame], [6.6, win], [.6, frame], [3.4, slot], [.6, frame], [5, win], [.7, frame]] : [[.8, frame], [6, { ...win, wall: lime, finish: SURF.NONE }], [2.6, slot], [6, { ...win, wall: lime, finish: SURF.NONE }], [.8, frame]], e.i);
    k.wall(e.a, e.b, top - 1, top, frame);
  }
  roof(k, r, top, lime, '#76787a', .9);
  k.prism(inset(r, 3.6), top, top + 2.8, { wall: '#3f6656', glass: '#3f6656', refl: 0, bay: .9, floor: 2.8, win: [.8, .98], recess: .12 }, '#7d8080');
  if (k.lod > 1) return;
  k.sweep(r, 4.6, PROFILE.band, lime); k.sweep(r, top, PROFILE.cornice, lime);
  for (const e of edges(r)) if (e.n[1] < -.9) { signOn(k, e.a, e.b, e.l - 5.4, 4.05, 4.4, .75, "DUNKIN'", '#ef6a1a', { weight: 900, glow: .7 }); signOn(k, e.a, e.b, 7, 4.05, 4.2, .6, 'sweetgreen', '#2b3f30', { glow: .3 }); }
} };

const market = {
  name: 'Whole Foods and CVS at Charles River Plaza', home: 'beacon', bare: true, open: true, height: 9, outline: [[[203, -405], [236, -403], [236, -401], [203, -403]]], error: [.1, .6, 2],
  build(k) {
    if (k.lod > 1) return;
    const a = [160, -405.4], b = [202, -409], g = '#1d5c3c', face = (t0, t1, col) => { k.wall(along(a, b, t0, .25), along(a, b, t1, .25), 0, 4.6, { wall: '#3d4241', glass: '#7a8a86', refl: .3, bay: 2.4, floor: 4.6, win: [.92, .9], recess: .1, bars: [1, 1] }); k.wall(along(a, b, t0, .4), along(a, b, t1, .4), 4.6, 6.4, col); const c = along(a, b, (t0 + t1) / 2, 1.2); k.box(c[0], c[1], t1 - t0, 2.2, 4.35, 4.6, col, { rot: turn(a, b), bottom: true }); };
    face(17, 40, g); signOn(k, a, b, 28.5, 5.5, 11, 1.3, 'WHOLE FOODS MARKET', '#f3f1e6', { out: .5, glow: .5, px: 1024 });
    face(2, 15, '#e9e6df'); signOn(k, a, b, 8.5, 5.5, 7, 1.3, 'CVS pharmacy', '#c1231f', { out: .5, glow: .5, weight: 800 });
  },
};
export const westendCambridge = [oldWest, fence, otis, wyndham, wyndhamShops, plaza, simches, one65, library, st20, regina, shriners, church, market, ...shops, gardens, c296];

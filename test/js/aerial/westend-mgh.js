import { SURF, PROFILE, place, edges, strip, plant, units, signOn, along, turn, facing, span, tidy, inset, circle } from './westend-parts.js';
import { disc, beam, arch, rng } from './kit.js';
import { frame, slab, quad, tone, pleat, panels, awning } from './cambridge-parts.js';

const hero = (name, home, rings, height, build, more = {}) => {
  const outline = rings.map(r => place(home, r));
  return { name, home, wide: true, ghost: true, height, outline, error: [.2, 1, 3], build: k => build(k, outline, p => place(home, p)), ...more };
};
const roof = (k, ring, y, wall, floor = '#c6c7c3', height = 1.1) => k.roof(ring, y, { floor, wall, height, thick: .35 });
const street = { wall: '#5a5f61', glass: '#3f4e56', refl: .4, bay: 3, floor: 4.4, win: [.88, .84], recess: .45, bars: [1, 0] };
const ribbon = (wall, finish, more = {}) => ({ wall, finish, glass: '#2c3a43', refl: .42, bay: 9, floor: 4.1, win: [.96, .42], recess: .28, bars: [5, 0], ...more });

const EYE = [[-180.9, -528.5], [-167.2, -523.6], [-165.9, -527], [-139.5, -517.5], [-156.7, -470.4], [-163.2, -472.7], [-165.5, -466.4], [-202.7, -479.9], [-189.2, -516.5], [-185.8, -515.3]];
const eyeAndEar = hero('Mass Eye and Ear', 'beacon', [EYE], 78, (k, [r], at) => {
  const wall = '#b9ae9d', solid = { wall, finish: SURF.NONE, blank: true }, small = { wall, finish: SURF.NONE, glass: '#2d373e', refl: .3, bay: 2.55, floor: 3.9, win: [.74, .6], recess: .6, bars: [1, 0] };
  const body = [[-202.7, -479.9], [-189.2, -516.5], [-172.4, -510.4], [-167.2, -523.6], [-165.9, -527], [-139.5, -517.5], [-156.7, -470.4], [-163.2, -472.7], [-165.5, -466.4]], annex = [[-189.2, -516.5], [-185.8, -515.3], [-180.9, -528.5], [-167.2, -523.6], [-172.4, -510.4]];
  for (const e of edges(at(body))) {
    if (e.l < 12) { strip(k, e.a, e.b, 0, 76, [[1, solid]], e.i); continue; }
    const wide = c => e.l > 45 ? [[7.5, solid], [15.5, c], [7, solid], [12.5, c], [6, solid]] : [[7, solid], [16, c], [6, solid]];
    k.wall(e.a, e.b, 0, 5.4, { ...street, wall, finish: SURF.NONE, bay: 5, floor: 5.4, win: [.6, .8], recess: .9 }, 0, 2);
    strip(k, e.a, e.b, 5.4, 25, wide(small), e.i);
    k.wall(e.a, e.b, 25, 36, solid);
    strip(k, e.a, e.b, 36, 44, wide({ ...small, floor: 8, win: [.7, .86] }), e.i);
    strip(k, e.a, e.b, 44, 67, wide(small), e.i);
    k.wall(e.a, e.b, 67, 76, solid);
  }
  k.cap(at(body), 68, '#a9a69e');
  if (k.lod < 2) for (const e of edges(at(body))) k.poly([[e.b[0], 68, e.b[1]], [e.a[0], 68, e.a[1]], [e.a[0], 76, e.a[1]], [e.b[0], 76, e.b[1]]], wall, SURF.NONE, [-e.n[0], 0, -e.n[1]]); else k.cap(at(body), 75.9, '#a9a69e');
  k.prism(at(annex), 0, 27, { ...small, bay: 3.4 }, { floor: '#9b9a94', wall, height: 1 });
  const [c] = at([[-170, -494]]); plant(k, c[0], c[1], 17, 12, 68, 73, .35, { wall: '#a8a59d', fans: 3 });
  for (const e of edges(at(body))) if (e.l > 25 && (e.n[1] > .6 || e.n[0] < -.6)) { signOn(k, e.a, e.b, e.l * .32, 30.6, 13, 2.2, 'Mass Eye and Ear', '#23607e', { out: .15 }); }
});

const LOW = [[-65.1, -512.9], [-84.1, -464.4], [-132.3, -464.5], [-142.8, -464.9], [-165.5, -466.4], [-163.2, -472.7], [-156.7, -470.4], [-148.4, -493.1], [-130.8, -492.8], [-125.9, -529.4], [-121, -528.6], [-87.7, -520.1], [-64.6, -516.2]];
const UP = [[-126, -529], [-64.5, -518], [-65.5, -505], [-70, -493], [-111, -492], [-129, -493]], WEDGE = [[-111, -492], [-70, -493], [-79, -464.6], [-127.5, -470]];
const lunder = hero('Lunder Building', 'beacon', [[...LOW.slice(0, 10), [-121, -528.6], [-119.5, -537.6], [-111.9, -542.9], [-105.9, -541.8], [-104.1, -551.4], [-92.2, -558.2], [-86.2, -557.2], [-87.7, -548.1], [-83, -547.3], [-87.7, -520.1], [-64.6, -516.2]]], 64, (k, r, at) => {
  const curtain = { wall: '#4d666c', glass: '#769aa0', refl: .68, bay: 1.6, floor: 4.15, win: [.96, .8], recess: .1, bars: [0, 0] };
  k.prism(at(LOW), 0, 6, { ...street, bay: 4, floor: 6, win: [.86, .88], recess: 1 }, false);
  k.prism(at(LOW), 6, 19, { wall: '#aebabb', glass: '#93a9ab', refl: .5, bay: 1.35, floor: 4.3, win: [.84, .94], recess: .15 }, { floor: '#8f9a83', wall: '#aab4b4', height: 1 });
  k.prism(at(WEDGE), 19, 53, curtain, false); roof(k, at(WEDGE), 53, '#5d7478', '#776f69');
  k.prism(at(UP), 19, 59, { ...curtain, glass: '#668c98' }, false); roof(k, at(UP), 59, '#5d7478', '#6d6863');
  k.prism(at([[-121, -528.6], [-119.5, -537.6], [-111.9, -542.9], [-105.9, -541.8], [-104.1, -551.4], [-92.2, -558.2], [-86.2, -557.2], [-87.7, -548.1], [-83, -547.3], [-87.7, -520.1]]), 0, 32, ribbon('#8f9797', SURF.NONE), { floor: '#9b9d9b', wall: '#8f9797', height: 1 });
  if (k.lod < 2) for (const e of edges(at(LOW))) if (e.l > 12 && (e.n[0] > .5 || e.n[1] > .6)) {
    k.fins(e.a, e.b, 6.2, 19.4, { every: 1.35, w: .08, out: .55, colour: '#c5d3d2' });
    const c = along(e.a, e.b, e.l * .66, 1.6); k.box(c[0], c[1], e.l * .6, 3.2, 5.3, 5.6, '#a9b8b8', { rot: turn(e.a, e.b), metal: true, bottom: true });
  }
  const [c, d] = at([[-103, -508], [-92, -480]]); plant(k, c[0], c[1], 26, 9, 59, 63, .18, { wall: '#b3b7b5', fans: 4 }); units(k, at(WEDGE), 53, 4, .2);
});

const YAWKEY = [[-85.5, -450], [-124.5, -350.5], [-162, -356], [-125.5, -457], [-103, -457], [-103, -452.6]];
const yawkey = hero('Yawkey Center', 'beacon', [[[-125, -349.7], [-121.9, -357.3], [-117, -367.9], [-102.3, -407.2], [-98.4, -448], [-103.3, -448.6], [-105.9, -448.6], [-112.1, -449.5], [-110.9, -456.9], [-130.8, -457.3], [-145.5, -415.3], [-152.2, -397.7], [-169.2, -355.9]]], 52, (k, _, at) => {
  const r = at(YAWKEY), glass = { wall: '#8ea3a5', glass: '#83a5a8', refl: .55, bay: 1.7, floor: 4.2, win: [.95, .9], recess: .08 }, metal = ribbon('#737b7f', SURF.NONE, { metal: .6, glass: '#2f434e', win: [.97, .5], floor: 4.2 });
  k.prism(inset(r, 1.2), 0, 5, { ...street, floor: 5, bay: 4 }, false); k.cap(r, 5, '#8d9496', 0, true);
  for (const e of edges(r)) {
    if (e.n[1] > .7 && e.l > 30) strip(k, e.a, e.b, 5, 43.5, [[12, metal], [18, { ...metal, glass: '#4a6a80', win: [.97, .62] }], [8, glass]], e.i);
    else if (e.n[0] > .6 && e.l > 60) strip(k, e.a, e.b, 5, 43.5, [[70, { ...metal, wall: '#a4abad' }], [28, { ...metal, glass: '#4a6a80', win: [.97, .62] }], [9, glass]].reverse(), e.i);
    else if (e.n[0] < -.6 && e.l > 60) strip(k, e.a, e.b, 5, 43.5, [[70, metal], [30, { ...metal, wall: '#5f686d' }], [8, glass]], e.i);
    else k.wall(e.a, e.b, 5, 43.5, e.l < 8 ? glass : metal, 0, e.i);
    if (k.lod < 2 && e.l > 25) for (let y = 13.4; y < 43; y += 4.2) { const c = along(e.a, e.b, e.l / 2, .5); k.box(c[0], c[1], e.l * .8, .9, y + 1.3, y + 1.42, '#b6bfc0', { rot: turn(e.a, e.b), metal: true }); }
  }
  roof(k, r, 43.5, '#9da5a7', '#7b7e7e');
  const wing = at([[-154, -455], [-125.5, -457], [-137, -425], [-154, -423]]);
  k.prism(wing, 0, 32, { ...metal, floor: 4 }, { floor: '#75805f', wall: '#8b9396', height: 1.2 });
  k.prism(at([[-139, -408], [-104, -404], [-98, -418], [-134, -422]]), 43.5, 51, '#8d9598', '#a3a7a6');
  const [p, q] = at([[-128, -383], [-134, -368]]); for (const c of [p, q]) plant(k, c[0], c[1], 17, 12, 43.5, 47, .12, { wall: '#d8dad6', fans: 0, louvre: false });
  for (const e of edges(r)) if (e.n[1] > .7 && e.l > 30) {
    if (k.lod < 2) {
      const A = [.22, .36, .5, .64].map(f => [along(e.a, e.b, e.l * f, .1), along(e.a, e.b, e.l * f, 6.4)]);
      for (const [m, n] of A) { beam(k, [m[0], 5.2, m[1]], [n[0], 7.4, n[1]], .26, '#dfe5e4', { metal: true }); beam(k, [m[0], 13, m[1]], [n[0], 7.4, n[1]], .09, '#d5dcdc', { metal: true }); }
      const c = [A[0][0], A[3][0], A[3][1], A[0][1]];
      k.poly([[c[0][0], 5.3, c[0][1]], [c[1][0], 5.3, c[1][1]], [c[2][0], 7.5, c[2][1]], [c[3][0], 7.5, c[3][1]]], '#8fb0ae', 0, [0, 1, 0], true);
      k.poly([[c[0][0], 5.25, c[0][1]], [c[1][0], 5.25, c[1][1]], [c[2][0], 7.45, c[2][1]], [c[3][0], 7.45, c[3][1]]], '#8fb0ae', 0, [0, -1, 0], true);
    }
    signOn(k, e.a, e.b, e.l * .43, 4.5, 11, .8, 'YAWKEY CENTER FOR OUTPATIENT CARE', '#2b3236', { out: .1, bg: '#d9dcda' });
  }
});

const garage = (name, ring, top, wall = '#aaa294', more = null) => hero(name, 'beacon', [ring], top + 3, (k, [r]) => {
  const n = Math.round(top / 3.1), h = top / n;
  if (k.lod > 1) k.prism(r, 0, top, { wall, finish: SURF.NONE, glass: '#1d1f20', refl: .02, bay: 9, floor: h, win: [.96, .5], recess: 1.1, bars: [0, 0] }, false);
  else {
    k.prism(inset(r, 5.2), 0, top, '#35332f', false);
    for (const e of edges(r)) {
      if (e.l < 3.5) { k.wall(e.a, e.b, 0, top, wall); continue; }
      const f = frame(e.a, e.b), m = Math.max(1, Math.round(e.l / 8.6)), W = f.L / m, R = rng(e.i * 7 + Math.round(top)), up = [0, 1, 0], down = [0, -1, 0], near = e.n[1] > .8 || e.n[0] > .8 && e.l > 60;
      for (let j = 0; j <= n; j++) {
        const y = j * h, lo = j ? y - .42 : 0, hi = Math.min(top, y + .82);
        for (let i = 0; i < m; i++) { const d = .66 + R() * .16; slab(k, f, i * W, (i + 1) * W, lo, hi, -.3, 0, wall, { finish: SURF.CONCRETE, left: false, right: false, lo: d, hi: .9 + R() * .12, under: .3 }); }
        if (j < n) quad(k, [f.at(0, -.3, y + .02), f.at(f.L, -.3, y + .02), f.at(f.L, -5.3, y + .02), f.at(0, -5.3, y + .02)], [tone(k, wall, .7), tone(k, wall, .7), tone(k, wall, .28), tone(k, wall, .28)], up);
        if (j) quad(k, [f.at(0, -.3, y - .4), f.at(f.L, -.3, y - .4), f.at(f.L, -5.3, y - .4), f.at(0, -5.3, y - .4)], [tone(k, wall, .38), tone(k, wall, .38), tone(k, wall, .16), tone(k, wall, .16)], down);
        if (near && j < n) for (let i = 0; i < m; i++) for (let c = 0; c < 3; c++) if (R() < .68) {
          const t = (i + .2 + c * .3) * W, col = ['#d9dbda', '#3b4148', '#8f969b', '#7a2f2a', '#2f4058', '#b9bbb7'][Math.floor(R() * 6)];
          slab(k, f, t - .9, t + .9, y + .3, y + 1.02, -4.9, -.75, col, { bottom: false, lo: .7 }); slab(k, f, t - .74, t + .74, y + 1.02, y + 1.52, -3.9, -1.9, '#272d32', { bottom: false });
        }
      }
      for (let i = 0; i <= m; i++) { const t = Math.min(f.L - .35, Math.max(.35, i * W)); slab(k, f, t - .35, t + .35, 0, top, -1, -.12, wall, { finish: SURF.CONCRETE, top: false, bottom: false, lo: .62, hi: .86 }); }
    }
  }
  k.roof(r, top, { floor: '#a8a49b', wall, height: 1.1, thick: .3, finish: SURF.NONE });
  if (k.lod > 1) return;
  more?.(k);
  const e = edges(r).reduce((a, b) => b.l > a.l ? b : a), rot = turn(e.a, e.b), deep = Math.abs(edges(r).reduce((a, q) => Math.max(a, Math.abs((q.a[0] - e.a[0]) * e.n[0] + (q.a[1] - e.a[1]) * e.n[1])), 0));
  const deck = inset(r, 1.1), held = p => { let c = false; for (let i = 0, j = deck.length - 1; i < deck.length; j = i++) { const [x, z] = deck[i], [u, v] = deck[j]; if ((z > p[1]) !== (v > p[1]) && p[0] < (u - x) * (p[1] - z) / (v - z) + x) c = !c; } return c; };
  const room = (t, d, half, wide) => [-wide, wide].every(w => [-half, half].every(h => held(along(e.a, e.b, t + w, d + h))));
  for (const row of [.2, .5, .8]) for (let t = 5; t < e.l - 5; t += 2.8) {
    const c = along(e.a, e.b, t, -deep * row);
    if (!k.lod && room(t, -deep * row, 4.8, .1)) k.box(c[0], c[1], .1, 9.6, top + .02, top + .04, '#d9d6ca', { rot });
    if ((Math.round(t * 7 + row * 31) % 5) > 1) for (const s of [-2.5, 2.5]) if (room(t + 1.4, -deep * row + s, 2.15, .9)) {
      const p = along(e.a, e.b, t + 1.4, -deep * row + s), col = ['#d9dbda', '#3b4148', '#8f969b', '#7a2f2a', '#2f4058', '#b9bbb7'][Math.round(t * 3 + s + row * 11 + 40) % 6];
      k.box(p[0], p[1], 1.8, 4.3, top + .25, top + .95, col, { rot });
      if (!k.lod) k.box(p[0], p[1], 1.5, 2.2, top + .95, top + 1.45, '#2a3036', { rot });
    }
  }
});
const FRUIT = [[-69.5, -355.4], [-99, -358.2], [-99.6, -404], [-86, -450], [-86, -452.4], [-60.4, -450.1]];
const fruit = garage('Fruit Street Garage', FRUIT, 17, '#a39786', k => {
  const e = edges(FRUIT).find(q => q.n[0] > .8 && q.l > 50), f = frame(e.a, e.b);
  awning(k, f, 22, f.L - 14, 4, { out: 2.1, drop: .5, colour: '#1f62b4', valance: .3 });
  signOn(k, e.a, e.b, f.L - 12, 15.2, 16, 1.7, 'Massachusetts General Hospital', '#5c5f60', { out: .1, font: 'Georgia, serif', weight: 500 });
});
const grove = garage('North Grove Street Garage', [[-28.8, -350.5], [-30.7, -423.2], [4.2, -424.4], [7, -351.1]], 16.5, '#9d958a');

const WANG = [[-31.7, -521.2], [-31.6, -523.9], [-18.8, -521.9], [-18.5, -523.9], [2.7, -520.2], [4.3, -448.4], [.7, -448.3], [.9, -443.2], [-19.2, -442.7], [-19.2, -444.9], [-33.5, -444.8], [-33.5, -447.4], [-36.4, -447.5], [-37.2, -477.5], [-37.6, -506.4], [-34.2, -506.5]];
const wang = hero('Wang Ambulatory Care Center', 'beacon', [WANG], 46, (k, [r], at) => {
  const brick = ribbon('#9a5038', SURF.BRICK, { floor: 4.25, win: [.95, .36], glass: '#222b31' });
  k.prism(r, 0, 5, { ...street, wall: '#7e4434', finish: SURF.BRICK, bay: 5.2, floor: 5, win: [.82, .8], recess: 1.4 }, false);
  k.prism(r, 5, 39, brick, false);
  k.prism(inset(r, 2.4), 39, 42.6, { ...brick, floor: 3.6 }, false); k.cap(r, 39, '#5b5c5e'); roof(k, inset(r, 2.4), 42.6, '#8c4a36', '#56585b');
  if (k.lod < 2) for (const e of edges(r)) if (e.n[0] < -.9 && e.l > 20) {
    const a = along(e.a, e.b, 1, .1), b = along(e.a, e.b, e.l - 1, .1), c = along(e.a, e.b, e.l - 1, 6), d = along(e.a, e.b, 1, 6);
    k.poly([[a[0], 5.3, a[1]], [b[0], 5.3, b[1]], [c[0], 6.7, c[1]], [d[0], 6.7, d[1]]], '#9db5b4', 0, [0, 1, 0], true);
    k.poly([[a[0], 5.25, a[1]], [b[0], 5.25, b[1]], [c[0], 6.65, c[1]], [d[0], 6.65, d[1]]], '#9db5b4', 0, [0, -1, 0], true);
    for (let t = 2; t < e.l; t += 5) { const p = along(e.a, e.b, t, .1), q = along(e.a, e.b, t, 6.1); beam(k, [p[0], 5.4, p[1]], [q[0], 6.8, q[1]], .28, '#e2e6e4', { metal: true }); k.cyl(...along(e.a, e.b, t, 5.2), .13, .13, 0, 6.4, '#d8dcda', { seg: 6 }); }
  }
  units(k, inset(r, 2.4), 42.6, 9, 0, 4);
});

const CHAMBERS = [[27, -426.2], [78, -428], [80.6, -340.6], [12, -340], [12, -367.3], [25, -367.4]];
const CLAY = ['#8a4733', '#7c3f2d', '#96513b', '#844029'];
function folds(k, f, t0, t1, y0, y1, rows, seed, solid = () => false) {
  const R = rng(seed), H = (y1 - y0) / rows, n = Math.max(1, Math.round((t1 - t0) / 1.45)), W = (t1 - t0) / n;
  k.wall(f.p(t0, -.4), f.p(t1, -.4), y0, y1, { wall: '#332b28', glass: '#3f6d8c', refl: .5, bay: W * 2, floor: H, win: [.97, .9], recess: .04, bars: [1, 1] }, 0, seed);
  for (let j = 0; j < rows; j++) {
    const a = y0 + j * H + .1, b = y0 + (j + 1) * H - .08;
    for (let i = 0; i < n;) {
      const q = R(), t = t0 + i * W;
      if (q < .17 && i < n - 1 && !solid(t, j)) { for (const [s, c] of [[t, 1], [t + 2 * W, -1]]) quad(k, [f.at(s, -.4, a), f.at(s, 0, a), f.at(s, 0, b), f.at(s, -.4, b)], [tone(k, CLAY[0], .4), tone(k, CLAY[0], .8), tone(k, CLAY[0], .8), tone(k, CLAY[0], .4)], [f.u[0] * c, 0, f.u[1] * c]); slab(k, f, t, t + 2 * W, a - .02, a + .9, -.4, -.12, '#5c3226', { left: false, right: false }); i += 2; continue; }
      if (q < .26 && !solid(t, j)) { slab(k, f, t, t + W, a, b, -.4, -.28, '#3a2d29', { left: false, right: false, top: false, bottom: false, lo: .6 }); i++; continue; }
      pleat(k, f, t, t + W, a, b, .5, R() < .55 ? .86 : .14, CLAY[Math.floor(R() * 4)], { lo: .8, second: CLAY[1] }); i++;
    }
    slab(k, f, t0, t1, y0 + j * H - .08, y0 + j * H + .1, -.4, .06, '#4a2a20', { left: false, right: false });
  }
}
const chambers = hero('Herb Chambers Tower', 'beacon', [[[32.1, -426.6], [30.1, -404.2], [25.1, -404.4], [26.1, -367.3], [12, -367.3], [12, -340], [80.6, -340.6], [78.1, -427.9]]], 72, (k, _, at) => {
  const r = at(CHAMBERS), clay = { wall: '#7f4839', glass: '#4b6472', refl: .4, bay: 2.9, floor: 4.5, win: [.34, .72], recess: .25 }, far = k.lod > 1;
  const T = at([[29, -424], [76, -425.6], [77.4, -353], [31.5, -352]]), skin = { wall: '#40474b', glass: '#4a7592', refl: .5, bay: 3.35, floor: 4.3, win: [.96, .62], recess: .08, metal: .3 };
  if (far) { k.prism(r, 0, 24, clay, { floor: '#a2a29c', wall: '#7f4839', height: 1.1 }); k.prism(T, 24, 69, { ...skin, wall: '#d6d9da', win: [.42, .6] }, false); }
  else {
    for (const e of edges(r)) {
      const f = frame(e.a, e.b), south = e.n[1] > .8 && e.l > 40, east = e.n[0] > .8;
      if (!south && !east) { k.wall(e.a, e.b, 0, 24, clay, 0, e.i); k.fins(e.a, e.b, 3, 24.6, { every: 2.9, w: .5, out: .4, colour: '#8d5343' }); continue; }
      const t0 = south ? 0 : 14, t1 = south ? f.L - 14.6 : f.L, w0 = south ? f.L - 14.6 : 0, w1 = south ? f.L : 14;
      folds(k, f, t0, t1, 5.2, 24, 3, 17 + e.i, (t, j) => south && j === 2 && t > 38.5);
      slab(k, f, t0, t1, 24, 24.9, -.4, .12, '#6f3a2b', { left: false, right: false });
      quad(k, [f.at(t0, -2.2, 5.1), f.at(t1, -2.2, 5.1), f.at(t1, .05, 5.1), f.at(t0, .05, 5.1)], [tone(k, '#a59a8d', .4), tone(k, '#a59a8d', .4), tone(k, '#a59a8d', .75), tone(k, '#a59a8d', .75)], [0, -1, 0]);
      if (!south) k.wall(f.p(t0, -1.6), f.p(t1, -1.6), 0, 5.2, { wall: '#3d3a38', glass: '#5b7078', refl: .4, bay: 2.9, floor: 5.2, win: [.95, .84], recess: .1, bars: [1, 1], metal: .4 }, 0, 4);
      for (let t = t0 + 4.2; t < t1 - 2; t += 8.7) slab(k, f, t - .36, t + .36, 0, 5.2, -1.5, -.55, '#6b3b2c', { lo: .7, top: false });
      panels(k, f, { t0: w0, t1: w1, y0: 0, y1: 11.4, cols: 7, rows: 3, colour: '#dfe0dc', seed: 9 + e.i, streak: .07 });
      for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) if ((i * 5 + j * 3) % 7 < 2) { const t = w0 + (w1 - w0) * (i + .5) / 7; slab(k, f, t - .16, t + .16, j * 3.8 + .5, j * 3.8 + 3.3, -.1, .09, '#2b3236', { top: false, bottom: false }); }
      const W = (w1 - w0) / 9;
      k.wall(f.p(w0, -.5), f.p(w1, -.5), 11.4, 32, { wall: '#3a2f2c', glass: '#4b7c99', refl: .55, bay: W * 3, floor: 6.8, win: [.95, .93], recess: .05, bars: [0, 0] }, 0, 8);
      slab(k, f, w0, w1, 11.4, 12.2, -.5, .35, '#5d3327'); slab(k, f, w0, w1, 31.2, 32.4, -.5, .35, '#5d3327');
      for (let i = 0; i <= 9; i++) { const t = Math.min(w1 - .14, Math.max(w0 + .14, w0 + i * W)); slab(k, f, t - .14, t + .14, 12.2, 31.2, -.5, .3, '#6a3b2d', { top: false, bottom: false, lo: .85 }); }
    }
    k.cap(r, 24, '#a2a29c');
    const [a, b, c, d] = at([[66, -340.5], [80.6, -340.6], [80.2, -354.6], [66, -354.6]]);
    k.wall(c, d, 24, 32.4, '#6a3b2d'); k.wall(d, a, 11.4, 32.4, '#6a3b2d'); k.cap([a, b, c, d], 32.4, '#55504c');
    k.prism(inset(T, .1), 24, 69, skin, false);
    for (const e of edges(T)) { const f = frame(e.a, e.b), n = Math.round(e.l / 3.35), R = rng(40 + e.i), W = f.L / n; for (let i = 0; i < n; i++) { const t = i * W, w = W * (.52 + R() * .16); pleat(k, f, t, t + w, 23.9, 69.6, .7, R() < .5 ? .78 : .3, '#e4e6e4', { second: '#c3c8c9', lo: .94 }); } slab(k, f, 0, f.L, 68.6, 69.4, -.2, .1, '#b9bfc0', { left: false, right: false }); }
  }
  roof(k, inset(T, .2), 68.5, '#d6d9da', '#c9cac6');
  const [c] = at([[53, -398]]); plant(k, c[0], c[1], 26, 18, 68.5, 73.5, 0, { wall: '#bcc0c0', fans: 6 });
});

const POB = [[7, -351.1], [7.6, -335.2], [-28.7, -334.3], [-29, -342.8], [-33.8, -342.8], [-33.9, -339.4], [-36.7, -339.3], [-37.3, -338.2], [-38.4, -337.6], [-40.2, -337.9], [-41.4, -339.2], [-43.9, -339.2], [-44.5, -357.7], [-41.4, -360.1], [-37.4, -360.3], [-34.5, -357.8], [-33.9, -350.3]];
const pob = hero('MGH Professional Office Building', 'beacon', [POB], 24, (k, [r], at) => {
  const brick = { wall: '#8c4536', finish: SURF.BRICK, glass: '#8fa7ad', refl: .35, bay: 2.9, floor: 3.35, win: [.5, .56], recess: .28, bars: [1, 1] }, stone = '#cfc6b4';
  k.prism(r, 0, 4.6, { ...brick, bay: 4.4, floor: 4.6, win: [.56, .62] }, false); k.prism(r, 4.6, 18, brick, false);
  k.cap(r, 18, '#55575b');
  k.pitched(at([[7, -351.1], [7.6, -335.2], [-29, -334.3], [-29.4, -350]]), 18, 22.6, '#54565b', { hip: .5, gable: '#8c4536', eaves: .5 });
  const [d] = at([[-39.2, -348.8]]); k.pyramid(inset(at([[-44.5, -341], [-34, -341], [-34, -357.5], [-44.5, -357.5]]), -.5), 18, 23.5, '#54565b', SURF.SLATE, d);
  if (k.lod > 1) return;
  k.sweep(r, 5, PROFILE.band, stone); k.sweep(r, 18, PROFILE.cornice, stone);
  for (const e of edges(r)) if (e.n[1] > .9 && e.l > 30) {
    for (const t of [e.l - 15.5, e.l - 10.5, e.l - 5.5]) { const c = o => along(e.a, e.b, t, o), n = facing(e.a, e.b); disc(k, c(.05)[0], 2.4, c(.05)[1], 2.35, n, stone, { seg: 22 }); disc(k, c(.1)[0], 2.4, c(.1)[1], 1.85, n, '#4c3329', { seg: 22 }); k.wall(along(e.a, e.b, t - 2.35, .08), along(e.a, e.b, t + 2.35, .08), 0, 2.4, '#7b3c30'); k.wall(along(e.a, e.b, t - 1.75, .13), along(e.a, e.b, t + 1.75, .13), 0, 3.4, { wall: '#4c3329', glass: '#7d8f90', refl: .3, bay: 3.5, floor: 3.4, win: [.92, .95], recess: .08, bars: [2, 1] }); }
    signOn(k, e.a, e.b, e.l - 10.5, 5.75, 6.4, .6, 'The MGH Professional Office Building', '#e4d6b8', { out: .18, bg: '#33241f', font: 'Georgia, serif' });
  }
});

const MUSEUM = [[-66.8, -339], [-66.9, -335.3], [-63.4, -335.1], [-63.5, -333.8], [-101.4, -332.6], [-100.5, -341.8], [-99.7, -341.7], [-99.4, -346.5], [-80.2, -345.2], [-80.9, -339]];
const museum = hero('Russell Museum', 'beacon', [MUSEUM], 16, (k, [r], at) => {
  const main = at([[-63.5, -333.8], [-101.4, -332.6], [-99.6, -346], [-80.4, -345], [-66.8, -345.4], [-66.8, -335.2]]), copper = '#59403c';
  k.prism(main, 0, 4.4, { wall: '#5b6364', glass: '#8d8468', refl: .22, bay: 1.7, floor: 4.4, win: [.93, .92], recess: .2 }, false);
  k.prism(main, 4.4, 10.6, { wall: copper, blank: true }, { floor: '#6d7a5a', wall: '#a9c2c4', height: 1.3 });
  if (!k.lod) for (let y = 4.4; y < 10.7; y += .62) k.sweep(main, y, [[0, -.03], [.05, -.03], [.05, .03], [0, .03]], '#6d5049');
  for (const e of edges(main)) if (e.n[1] > .9 && e.l > 30) {
    const p = along(e.a, e.b, e.l - 7.6, .2), q = along(e.a, e.b, e.l, .2); k.wall(p, q, 4.4, 11.8, { wall: '#a9b9ba', glass: '#8fabb1', refl: .55, bay: 1.9, floor: 3.7, win: [.95, .94], recess: .05 });
    if (k.lod > 1) continue;
    const c = along(e.a, e.b, 6, .8); k.prism([along(e.a, e.b, 3.6, 0), along(e.a, e.b, 8.8, 0), along(e.a, e.b, 8, 1.9), along(e.a, e.b, 4.2, 1.9)], 5.4, 9.4, { wall: '#4a3532', glass: '#c3cdcb', refl: .5, bay: 1.3, floor: 4, win: [.9, .88], recess: .1 }, '#4a3532');
    signOn(k, e.a, e.b, e.l - 13.6, 5.1, 9.6, .55, 'MASSACHUSETTS GENERAL HOSPITAL', '#d9d0c4', { font: 'Georgia, serif', out: .25 });
    signOn(k, e.a, e.b, e.l - 13, 9.7, 8.6, .5, 'MUSEUM OF MEDICAL HISTORY AND INNOVATION', '#d9d0c4', { font: 'Georgia, serif', out: .25 });
    const white = '#d5dad9', A = [1, 9, 18, 27, e.l - .6];
    for (const t of A) for (const d of [-.5, -9]) k.cyl(...along(e.a, e.b, t, d), .14, .14, 10.6, 14.6, white, { seg: 6 });
    for (const d of [.4, -9.6]) { const m = along(e.a, e.b, e.l / 2, d); k.box(m[0], m[1], e.l + 1.6, .22, 14.4, 14.8, white, { rot: turn(e.a, e.b) }); }
    for (let t = 0; t < e.l + .5; t += 1.6) { const m = along(e.a, e.b, t, -4.6); k.box(m[0], m[1], .12, 10.4, 14.8, 15, white, { rot: turn(e.a, e.b) }); }
  }
});

const brickBlock = (name, ring, top, more = {}) => hero(name, more.home || 'beacon', more.also ? [ring, more.also] : [ring], top + 4, (k, [r]) => {
  const w = { wall: more.wall || '#8a4b3a', finish: more.finish ?? SURF.BRICK, glass: '#414e55', refl: .3, bay: more.bay || 2.9, floor: more.floor || 3.7, win: more.win || [.46, .56], recess: .28, bars: [1, 1] }, stone = more.stone || '#cbbfa8';
  const shop = more.shop ? { wall: '#3c3d3c', glass: '#4b5a60', refl: .35, bay: 4, floor: 4.4, win: [.86, .8], recess: .35, bars: [1, 0] } : { ...w, floor: 4.4, win: [.52, .6] };
  k.prism(r, 0, 4.4, shop, false); k.prism(r, 4.4, top, w, false);
  roof(k, r, top, w.wall, '#8d8e8c');
  if (k.lod < 2) { k.sweep(r, 4.4, PROFILE.band, stone); k.sweep(r, top, PROFILE.cornice, stone); }
  units(k, r, top, 4, .1, ring.length);
  more.extra?.(k, r);
});
const c317 = brickBlock('317 Cambridge Street', [[-134, -331.1], [-158, -331], [-156.4, -350], [-132.2, -347.7]], 31, { shop: true, wall: '#8f4e3c', extra: (k, r) => { const q = inset(r, 3.5); k.prism(q, 31, 36.5, ribbon('#5d6468', SURF.NONE, { floor: 2.7 }), '#7d8081'); } });
const c313 = brickBlock('313 Cambridge Street', [[-127.7, -331.1], [-134, -331.1], [-132.5, -345.1], [-126.3, -344.6]], 17.5, { shop: true, wall: '#74463a', floor: 3.3 });
const c309 = brickBlock('309 Cambridge Street', [[-127.7, -331.1], [-126, -346.6], [-119.2, -345.9], [-121.1, -331.2]], 8, { shop: true, wall: '#a09a8f', finish: SURF.NONE, floor: 3.6 });

const AUSTEN = [[-130.4, -579], [-132.3, -567.9], [-139.6, -569.3], [-147.7, -541.5], [-154.1, -522.8], [-165.9, -527.1], [-167.2, -523.6], [-173.6, -525.9], [-170.1, -536.7], [-152.5, -586.8]];
const austen = brickBlock('Vincent Burnham and Austen', AUSTEN, 33, { home: 'zakim', wall: '#835044', floor: 3.8, stone: '#cfc5b2', extra: (k, r) => { const o = place('zakim', [[-164, -541], [-157, -538.6], [-146, -567.5], [-153, -570]]); k.prism(o, 33, 40, { wall: '#c9bfab', finish: SURF.NONE, glass: '#414e55', refl: .3, bay: 3, floor: 3.5, win: [.5, .5], recess: .2 }, '#a9a7a0'); } });
const warren = brickBlock('Warren Building', [[-146.2, -608.1], [-143.8, -623.2], [-105.2, -617.4], [-106.1, -611.4], [-102.4, -610.8], [-104.1, -601.7]], 45, { home: 'zakim', wall: '#874a39', floor: 3.55, extra: (k, r) => { k.prism(inset(r, 2.6), 45, 49, { wall: '#d6d0c0', glass: '#4a565c', refl: .3, bay: 3, floor: 4, win: [.5, .5], recess: .2 }, '#b3b2ac'); } });

const ELLISON = [[-132.3, -567.9], [-129.9, -581.8], [-78.6, -572.8], [-83, -547.4], [-87.7, -548.2], [-86.2, -557.2], [-92.2, -558.2], [-104.1, -551.5], [-105.9, -541.8], [-111.9, -542.9], [-119.4, -537.7], [-121, -528.6], [-145, -532.6], [-144.3, -536.8], [-141.1, -536.2], [-135.6, -568.5]];
const ellison = hero('Ellison Building', 'zakim', [ELLISON], 109, (k, [r], at) => {
  const blue = { wall: '#486273', glass: '#6796b2', refl: .82, bay: 1.6, floor: 4.1, win: [.97, .93], recess: .06 }, dark = ribbon('#3b4347', SURF.NONE, { glass: '#4d6470', refl: .55, win: [.98, .5], floor: 4.1 });
  const body = at([[-111.9, -542.9], [-121.8, -536.1], [-136.5, -538.5], [-129.3, -581.8], [-81, -573.4], [-83.5, -557], [-92.2, -558.2]]), top = at([[-117, -546], [-123.5, -541.6], [-131.5, -543], [-124.5, -580.9], [-119.5, -580.1], [-81.6, -573], [-84, -557], [-92.2, -558.2]]), peak = at([[-113.5, -579.3], [-81.2, -573.2], [-83.4, -557.8], [-92.2, -558.2], [-112, -548.6]]);
  k.prism(r, 0, 14, { ...street, floor: 4.6 }, { floor: '#8f9290', wall: '#6b7274', height: 1 });
  k.prism(body, 14, 47, dark, false);
  k.prism(body, 47, 92, blue, '#7f8b90');
  k.prism(top, 92, 97, blue, '#7f8b90');
  k.prism(peak, 97, 103, blue, { floor: '#8a9497', wall: '#5e8095', height: 4.5, thick: .3 });
  if (k.lod < 2) { k.sweep(body, 47, PROFILE.band, '#2f383d'); for (const e of edges(body)) if (e.l > 24) { const p = along(e.a, e.b, e.l * .16, .1), q = along(e.a, e.b, e.l * .8, .1); k.wall(p, q, 71, 73.4, '#2b3339'); } }
  const [c] = at([[-98, -567]]); plant(k, c[0], c[1], 18, 8, 103, 107, .18, { wall: '#a9b1b3', fans: 3 });
});

const BLAKE = [[-103.6, -627.4], [-92, -625.4], [-67.6, -591], [-70.4, -572.6], [-111, -579.6]];
const blake = hero('Blake Building', 'zakim', [[[-60.2, -628.2], [-70.1, -571.3], [-108.3, -578], [-99.8, -625.5], [-77.3, -621.5], [-69.9, -630.5]]], 68, (k, [r], at) => {
  k.prism(r, 0, 24, ribbon('#8f8a80', SURF.NONE), { floor: '#96958f', wall: '#8f8a80', height: 1 });
  const b = at(BLAKE);
  k.prism(b, 0, 63.5, ribbon('#9b9385', SURF.NONE, { win: [.97, .46], glass: '#242d33' }), { floor: '#7c7e7e', wall: '#9b9385', height: .8 });
  if (k.lod > 1) return;
  const [c] = at([[-90, -597]]);
  k.cap(circle(c[0], c[1], 9, 32), 63.62, '#6b6f70'); k.cap(circle(c[0], c[1], 8.6, 32), 63.66, '#c9cac6'); k.cap(circle(c[0], c[1], 8.1, 32), 63.7, '#6b6f70');
  for (const [u, v, w, d] of [[-2.2, 0, 1.1, 7], [2.2, 0, 1.1, 7], [0, 0, 3.4, 1.1]]) k.box(c[0] + u, c[1] + v, w, d, 63.7, 63.74, '#e8e8e2');
});

const GRAYRING = [[-60, -629.8], [-23, -623.4], [-32.3, -571], [-69.2, -577.4]];
const buff = { wall: '#c2a779', finish: SURF.BRICK, glass: '#46525a', refl: .3, bay: 3.1, floor: 3.95, win: [.5, .56], recess: .28, bars: [1, 1] };
const gray = hero('Gray and Bigelow Buildings', 'zakim', [GRAYRING], 72, (k, [r], at) => {
  k.prism(r, 0, 24, ribbon('#a9a294', SURF.NONE), { floor: '#9a9993', wall: '#a9a294', height: 1 });
  const G = at([[-48.8, -624.7], [-24, -620.4], [-32.5, -571.2], [-56.5, -575.4]]);
  k.prism(G, 24, 58, { ...buff, wall: '#bfae90' }, false);
  k.prism(inset(G, 2.2), 58, 65, { ...buff, wall: '#c9c4b6', win: [.6, .4] }, { floor: '#c4c4be', wall: '#bfae90', height: 1 }); k.cap(G, 58, '#a9a79f');
  k.prism(at([[-69.2, -577.4], [-56.5, -575.2], [-53.5, -593], [-66, -595]]), 24, 38, buff, '#a2a19a');
  if (k.lod < 2) k.sweep(G, 58, PROFILE.cornice, '#d6ccb4');
  const [c, d] = at([[-42, -607], [-46, -585]]); plant(k, c[0], c[1], 6, 26, 65, 70, .17, { wall: '#d4d5d0', fans: 4 }); units(k, inset(G, 2.2), 65, 6, .17);
});
const jackson = hero('Jackson Building', 'zakim', [[[25.9, -592.2], [-22, -600], [-19.3, -616.4], [28.5, -608.6]], [[-23, -623.4], [29.2, -614.7], [28.3, -608.7], [-22, -617]]], 68, (k, outs, at) => {
  const J = at([[26.4, -591.6], [-21, -599.6], [-18.6, -616.4], [28.8, -608.6]]);
  k.prism(outs[1], 0, 24, ribbon('#a9a294', SURF.NONE), '#9a9993');
  k.prism(J, 0, 59, buff, false); roof(k, J, 59, '#b79d72', '#b9b9b3');
  if (k.lod < 2) { k.sweep(J, 7.5, PROFILE.band, '#d8cdb3'); k.sweep(J, 55, PROFILE.band, '#d8cdb3'); k.sweep(J, 59, PROFILE.cornice, '#d8cdb3'); }
  const [c] = at([[4, -604]]); plant(k, c[0], c[1], 30, 7, 59, 63, .17, { wall: '#c7c8c2', fans: 5 }); units(k, J, 59, 5, .17);
});

const COXPLAN = [[-137, -654.4], [-71, -636.6], [-76.4, -627], [-133.4, -637.5]];
const cox = hero('Cox Building', 'zakim', [[[-134.1, -639.1], [-141.1, -641.1], [-137.6, -651], [-131.3, -653.5], [-66.5, -634.7], [-77.3, -621.5], [-99.8, -625.5], [-100.2, -623.1], [-136.1, -633.4]]], 46, (k, _, at) => {
  const r = at(COXPLAN), wall = '#d6cbb6', w = { wall, finish: SURF.NONE, glass: '#33414a', refl: .4, bay: 4.4, floor: 4.3, win: [.86, .46], recess: .35, bars: [2, 0] };
  k.prism(r, 0, 38.5, w, false); roof(k, r, 38.5, wall, '#c9a99a');
  for (const p of at([[-131, -652.6], [-112, -647], [-94, -642], [-77.5, -637], [-77.6, -628.6], [-131.6, -637.6]])) { k.cyl(p[0], p[1], 2.3, 2.3, 0, 40.5, wall, { seg: 18, finish: SURF.NONE }); }
  const [c] = at([[-88, -635.4]]); plant(k, c[0], c[1], 13, 6.5, 38.5, 43, .27, { wall: '#c4c5c0', fans: 2 });
  const [d] = at([[-126, -646.6]]); plant(k, d[0], d[1], 10, 5, 38.5, 40.4, .27, { fans: 2 });
});

const WHITE = [[-19.8, -546.7], [-20, -545.2], [-18.6, -544.9], [-17.2, -544.2], [-16.2, -543.1], [-15.6, -541.7], [-15.5, -540.2], [-16.4, -537.3], [-17.3, -536.1], [-18.6, -535.2], [-20.1, -534.8], [-21.8, -535.1], [-22.1, -533.2], [-38.5, -535.9], [-41.3, -520.1], [-43.1, -520.4], [-43.5, -518.4], [-44.6, -517.2], [-46, -516.5], [-47.6, -516.2], [-49.2, -516.5], [-50.7, -517.3], [-51.7, -518.5], [-52.3, -520.1], [-52, -522], [-54, -522.3], [-51.2, -538.4], [-67.8, -541.3], [-67.5, -543], [-69.4, -543.4], [-70.7, -544.4], [-71.7, -545.7], [-72.2, -547.3], [-72.1, -549], [-71.6, -550.5], [-70.5, -551.9], [-69.2, -552.8], [-67.5, -553.2], [-65.7, -552.9], [-65.5, -554.3], [-49.3, -551.6], [-45.6, -573.3], [-32.3, -571], [-32.9, -565.7], [-35.6, -549.4]];
const ENTRY = [[-65.1, -512.9], [-45.9, -509.7], [-46.9, -503.7], [-44.3, -503.3], [-43.5, -508], [-34.2, -506.5], [-31.7, -521.2], [-41, -522.6], [-41.3, -520.1], [-54, -522.3], [-55, -516.5], [-64.6, -516.2]];
const white = hero('White Building and the main entrance', 'zakim', [WHITE, [[-78.6, -572.7], [-87.7, -520.1], [-64.6, -516.2], [-65.1, -512.9], [-45.9, -509.7], [-46.9, -503.7], [-44.3, -503.3], [-43.5, -508], [-34.2, -506.5], [-31.7, -521.2], [-54, -522.3], [-51.2, -538.4], [-67.8, -541.3], [-72.1, -549], [-65.5, -554.3], [-49.3, -551.6], [-45.6, -573.3], [-69.2, -577.3], [-70.1, -571.2]]], 74, (k, [r, low], at) => {
  const stone = '#c6bda9', plain = { wall: stone, blank: true }, win = { wall: '#8b8376', glass: '#4a575f', refl: .3, bay: 2.4, floor: 3.85, win: [.84, .5], recess: .3, bars: [2, 1] }, round = { ...win, bay: 2.1, win: [.86, .5] };
  k.prism(low, 0, 9.4, { ...street, wall: '#9aa09e', floor: 4.7 }, { floor: '#a7a8a2', wall: '#9aa09e', height: 1 });
  const dress = (ring, y0, y1) => edges(ring).forEach(e => e.l < 3.6 ? k.wall(e.a, e.b, y0, y1, round, 0, e.i) : strip(k, e.a, e.b, y0, y1, e.l < 8 ? [[1.6, plain], [e.l - 3.2, win], [1.6, plain]] : Array.from({ length: Math.round(e.l / 5) }, () => [[1.5, plain], [3.5, win]]).flat().concat([[1.5, plain]]), e.i));
  const R = tidy(r);
  dress(R, 0, 43);
  roof(k, R, 43, stone, '#a9a79e', 1.2);
  const mid = at([[-22, -545], [-20.6, -541], [-23, -536.6], [-39, -537.4], [-41.6, -521.4], [-44, -518.6], [-49, -518.6], [-51.8, -522], [-49.6, -540], [-64, -542.4], [-66.6, -546], [-65, -551], [-48, -549.6], [-45.6, -573.3], [-32.3, -571], [-36, -547.6]]);
  dress(mid, 43, 53); roof(k, mid, 53, stone, '#a9a79e', 1.2);
  const core = at([[-37.2, -551.8], [-39.6, -534.8], [-41.8, -524], [-51.4, -525.6], [-49.8, -537], [-47.4, -553.4]]);
  dress(core, 53, 67); roof(k, core, 67, stone, '#a9a79e', 1.4);
  const [c] = at([[-43.6, -543]]); plant(k, c[0], c[1], 7, 12, 67, 72.5, .17, { wall: '#a89f8f', fans: 0 });
  if (k.lod < 2) { for (const [q, y] of [[R, 43], [mid, 53], [core, 67]]) k.sweep(q, y, PROFILE.band, '#d8d0bd'); k.cyl(c[0], c[1], .12, .05, 72.5, 80, '#8a8f92', { seg: 6 }); }
  const E = at([[-56.6, -504], [-44, -501.8], [-43.4, -521], [-57.4, -522]]);
  for (const e of edges(E)) if (e.n[1] > .8) {
    const p = along(e.a, e.b, -4, .2), q = along(e.a, e.b, e.l + 5, .2);
    k.wall(p, q, 0, 4.4, { ...street, wall: '#cfd4d3', bay: 1.7, floor: 4.4 }); k.wall(p, q, 4.4, 6.4, '#c3c9ca'); k.wall(p, q, 6.4, 10.6, { wall: '#a8b7bb', glass: '#6f8b98', refl: .6, bay: 1.8, floor: 4.2, win: [.94, .9], recess: .06 });
    k.cap([p, q, along(e.a, e.b, e.l + 5, -14), along(e.a, e.b, -4, -14)], 10.6, '#a7a8a2');
    signOn(k, p, q, span(p, q) / 2, 5.4, 13, .95, 'MASSACHUSETTS GENERAL HOSPITAL', '#26343c', { font: 'Georgia, serif' });
    if (k.lod < 2) for (const t of [span(p, q) * .25, span(p, q) * .75]) { const m = along(p, q, t, 2.2); k.box(m[0], m[1], 6.4, 4.4, 3, 3.5, '#223049', { rot: turn(p, q), bottom: true }); signOn(k, p, q, t, 3.24, 3.2, .42, 'ENTRANCE', '#e9ecee', { out: 4.45 }); }
  }
});

const thier = hero('Thier Building', 'zakim', [[[76.5, -544.4], [77.3, -504.5], [49.8, -503.9], [49.2, -503.7], [48.4, -543.8]]], 50, (k, [r], at) => {
  k.prism(r, 0, 43.5, ribbon('#a39a8b', SURF.NONE, { bay: 6.6, bars: [3, 0], win: [.86, .46] }), { floor: '#77797a', wall: '#a39a8b', height: 1.1 });
  if (k.lod < 2) for (const e of edges(r)) k.fins(e.a, e.b, 0, 44.4, { every: 6.6, w: .9, out: .5, colour: '#b0a797', finish: SURF.NONE });
  const [c, d] = at([[62, -533], [62, -515]]); plant(k, c[0], c[1], 12, 10, 43.5, 48.5, 0, { fans: 2 }); plant(k, d[0], d[1], 10, 14, 43.5, 47, 0, { wall: '#8e9294', fans: 2 });
});
const bartlett = brickBlock('Bartlett Building', [[78.1, -464.8], [54.3, -464.4], [54, -478.6], [50.3, -478.5], [49.8, -503.9], [77.3, -504.5]], 26, { wall: '#8a5342', floor: 3.7, extra: (k, r) => plant(k, 63, -485, 8, 20, 26, 30.6, 0, { wall: '#9a9c9b', fans: 4 }) });
const edwards = brickBlock('Edwards Research Building', [[62.7, -593.4], [75.6, -593.2], [76.4, -544.4], [62.3, -544.1]], 29.5, { also: [[60.2, -576], [61.4, -576], [61.4, -574.6], [60.2, -574.6]], home: 'zakim', wall: '#9a6a52', floor: 3.6, extra: (k, r) => { const [c] = place('zakim', [[69.4, -571]]); plant(k, c[0], c[1], 7, 24, 29.5, 33.5, 0, { wall: '#9da0a0', fans: 4 }); } });

const BUL = { o: [-.7, -567.7], u: [.9857, .1683], n: [-.1683, .9857] };
const bp = (s, d = 0) => [BUL.o[0] + BUL.u[0] * s + BUL.n[0] * d, BUL.o[1] + BUL.u[1] * s + BUL.n[1] * d];
const bulfinch = hero('Bulfinch Building and the Ether Dome', 'zakim', [[[-.7, -567.7], [19.8, -564.2], [20.9, -570.2], [52.2, -564.9], [55, -581.7], [47.7, -583], [51.2, -600.6], [34.7, -605.7], [31.9, -589.4], [-10.3, -596.6], [-10.8, -593.6], [-27.8, -596.4], [-30.8, -579.1], [.3, -573.8]]], 27, (k, _, at) => {
  const W = '#c3c1b9', T = '#d3d1c8', g = SURF.NONE, box = (a, b, c, d) => at([bp(a, c), bp(b, c), bp(b, d), bp(a, d)]), slate = '#565c5e', EAVE = 14.2;
  const stone = { wall: W, glass: '#3a454c', refl: .28, bay: 3.35, floor: 4.6, win: [.34, .56], recess: .4, bars: [1, 3] }, wing = [box(-31.4, .4, -23.2, -6.2), box(20.2, 53, -23.2, -6.2)], core = box(.2, 20.4, -24.6, -5.4);
  for (const r of wing) {
    k.prism(r, 0, 4.2, { ...stone, floor: 4.2, win: [.34, .4] }, false); k.prism(r, 4.2, EAVE, { ...stone, floor: 5 }, false); k.cap(r, EAVE, slate);
    k.pitched(r, EAVE, EAVE + 4, slate, { hip: 1, eaves: .5 }); k.sweep(r, 4.2, PROFILE.band, T, { finish: g }); k.sweep(r, EAVE, PROFILE.cornice, T, { finish: g });
  }
  k.prism(box(36, 52.5, -40, -22), 0, 20, { ...stone, floor: 4.4 }, '#8c8d89');
  k.prism(box(-29, 30, -29, -22.8), 0, 18.5, { ...stone, floor: 4.4 }, '#8c8d89');
  k.prism(core, 0, EAVE + 1.5, { ...stone, bay: 4 }, false); k.cap(core, EAVE + 1.5, slate);
  k.prism(box(-.3, 20.8, -5.6, 1.4), 0, 3.6, { ...stone, floor: 3.6, bay: 3.5, win: [.42, .6] }, T);
  const front = [-.3, 20.8], cols = 6, P = (s, d, y) => { const [q] = at([bp(s, d)]); return [q[0], y, q[1]]; }, rot = Math.atan2(BUL.u[1], BUL.u[0]);
  const top = 13.4, ent = 15.4, apex = 20.6;
  for (let i = 0; i < cols; i++) {
    const s = 1.1 + i * (18.3 / (cols - 1)), [p] = at([bp(s, .4)]);
    if (k.lod < 2) k.box(p[0], p[1], 1.5, 1.5, 3.6, 3.95, T, { rot, finish: g });
    k.cyl(p[0], p[1], .56, .47, 3.95, top - .55, T, { seg: 14, finish: g });
    if (k.lod < 2) k.box(p[0], p[1], 1.55, 1.1, top - .55, top, T, { rot, finish: g });
  }
  k.prism(box(-.3, 20.8, -5.6, 1.2), top, ent, { wall: T, finish: g, blank: true }, false);
  k.poly([P(-.9, 1.7, ent), P(21.4, 1.7, ent), P(10.25, 1.7, apex)], W, g, [BUL.n[0], 0, BUL.n[1]]);
  for (const s of [-.9, 21.4]) { k.poly([P(s, 1.9, ent), P(10.25, 1.9, apex + .15), P(10.25, -22, apex + .15), P(s, -22, ent)], slate, SURF.SLATE, [s < 0 ? -BUL.u[0] : BUL.u[0], 2, s < 0 ? -BUL.u[1] : BUL.u[1]]); if (k.lod < 2) beam(k, P(s, 2, ent + .1), P(10.25, 2, apex + .1), .55, T, { finish: g }); }
  k.poly([P(-.3, -22, ent), P(20.8, -22, ent), P(10.25, -22, apex)], W, g, [-BUL.n[0], 0, -BUL.n[1]]);
  const dais = box(4.4, 16.4, -17, -6.6), [c] = at([bp(10.4, -11.8)]);
  k.prism(dais, ent, 21.4, { wall: W, finish: g, blank: true }, { floor: T, wall: T, height: .5 });
  k.cyl(c[0], c[1], 4.6, 4.6, 21.4, 22.6, T, { seg: 24, finish: g }); k.cyl(c[0], c[1], 4.2, 4.2, 22.6, 23.4, '#5d6d68', { seg: 24 });
  k.dome(c[0], c[1], 4.3, 23.4, 2.8, '#7c9c90', { seg: 24, rings: 7 }); k.cyl(c[0], c[1], .9, .9, 26, 26.8, '#a7bab0', { seg: 10 });
  if (k.lod > 1) return;
  for (const [s, y0, y1] of [[2.8, 21.4, 25.6], [18, 21.4, 25.6]]) { const [p] = at([bp(s, -12)]); k.box(p[0], p[1], 1.6, 3, ent, y1, W, { rot, finish: g }); }
  k.sweep(box(-.3, 20.8, -5.6, 1.2), ent, PROFILE.cornice, T, { finish: g });
  const F = at([bp(-.3, 1.75), bp(20.8, 1.75)]);
  for (const [w, d, c] of [[3.2, .06, T], [2.6, .12, '#4b5458']]) { const q = along(F[0], F[1], 10.55, d); arch(k, q[0], ent + 1.2, q[1], w, w / 2 + .02, BUL.n, c, { seg: 12, rim: c === T ? .3 : 0, out: .22 }); }
  for (const s of [2.4, 18.1]) for (let i = 0; i < 9; i++) { const [p] = at([bp(s, 1.4 + (9 - i) * .36)]); k.box(p[0], p[1], 3.2, .42, 0, .4 * (i + 1), T, { rot, finish: g }); }
  const B = at([bp(.4, -5.3), bp(20.2, -5.3)]);
  for (const t of [3.2, 16.6]) { const q = along(B[0], B[1], t, .1); disc(k, q[0], 7.4, q[1], 1, BUL.n, '#2f4140'); k.wall(along(B[0], B[1], t - 1, .1), along(B[0], B[1], t + 1, .1), 3.6, 7.4, '#2f4140'); }
  if (!k.lod) for (const r of [at([bp(3.9, 1.35), bp(16.6, 1.35)])]) { k.fins(r[0], r[1], 3.6, 4.5, { every: .28, w: .04, out: .05, colour: '#26292a' }); const m = along(r[0], r[1], span(...r) / 2, .03); k.box(m[0], m[1], span(...r), .08, 4.5, 4.58, '#26292a', { rot }); }
});

const lawn = {
  name: 'Bulfinch lawn', home: 'zakim', bare: true, open: true, height: 5, error: [.2, 1, 4],
  outline: [place('zakim', [[-12, -561.5], [20, -556], [46, -551.5], [30, -530], [23, -514], [6, -519], [-4, -524], [-10, -530]])],
  trees: place('zakim', [[-7, -553], [0, -533], [19, -527], [37, -547], [27, -553]]),
  build(k) {
    const at = r => place('zakim', r), flat = (r, y, c, f) => k.cap(at(r), y, c, f), path = '#b0aca2';
    flat([[-12, -561.5], [20, -556], [46, -551.5], [30, -530], [23, -514], [6, -519], [-4, -524], [-10, -530]], .03, '#4c6a30', SURF.GRASS);
    flat([[9, -561], [12.2, -560.4], [23.6, -515.4], [20.2, -515.8]], .05, path, SURF.NONE); flat([[-10.6, -534], [-10.2, -537], [35.4, -537], [33.4, -534.4]], .055, path, SURF.NONE);
    if (k.lod > 1) return;
    for (const [x, z] of at([[3, -544], [25, -541], [12, -529]])) { k.box(x, z, 1.8, .5, .4, .5, '#5a4433'); k.box(x, z + .22, 1.8, .06, .5, .95, '#5a4433'); for (const s of [-.8, .8]) k.box(x + s, z, .08, .5, 0, .42, '#2c2f30'); }
  },
};
const canopies = hero('Hospital driveway', 'beacon', [[[-61.4, -506.5], [-55.6, -504.3], [-65.7, -478.7], [-71.5, -480.9]], [[-43.5, -506.3], [-37.6, -506.4], [-36.9, -464.7], [-42.8, -464.6]]], 7, () => {}, { open: true });

export const westendHospital = [lawn, canopies, eyeAndEar, lunder, yawkey, fruit, grove, wang, chambers, pob, museum, c317, c313, c309, austen, warren, ellison, blake, gray, jackson, cox, white, thier, bartlett, edwards, bulfinch];

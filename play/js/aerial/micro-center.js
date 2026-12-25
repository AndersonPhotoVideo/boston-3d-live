import { SURF, beam, rect, rng, tidy } from './kit.js';
import { front, xyz, pane, face } from './theatres-parts.js';

const HOME = 'cambridgeport', ROAD = -.15;
const stucco = '#a89b8d', rear = '#b8aea3', tone = '#a29384', metal = '#96989a', dark = '#2f2b28', coping = '#8d8a83', roofing = '#5b5b5a';
const F = front([-628.4, 109.5], [-662.2, 127]), W = front([-668.8, 114.3], [-690.7, 125.6]), E = front([-662.2, 127], [-668.8, 114.3]), T = front([-670.6, 141.1], [-676.1, 143.8]);
const at = u => F.L - u;
function slab(k, f, s0, s1, d0, d1, y0, y1, colour, { finish = 0, metal = false, bottom = false } = {}) {
  const P = (s, d, y) => xyz(f, s, d, y), n = (s, d) => [f.u[0] * s + f.n[0] * d, 0, f.u[1] * s + f.n[1] * d];
  k.poly([P(s0, d1, y0), P(s1, d1, y0), P(s1, d1, y1), P(s0, d1, y1)], colour, finish, n(0, 1), metal);
  k.poly([P(s0, d0, y1), P(s1, d0, y1), P(s1, d1, y1), P(s0, d1, y1)], colour, finish, [0, 1, 0], metal);
  if (d1 - d0 > .03) for (const [s, g] of [[s0, -1], [s1, 1]]) k.poly([P(s, d0, y0), P(s, d1, y0), P(s, d1, y1), P(s, d0, y1)], colour, finish, n(g, 0), metal);
  if (d0 !== 0) k.poly([P(s1, d0, y0), P(s0, d0, y0), P(s0, d0, y1), P(s1, d0, y1)], colour, finish, n(0, -1), metal);
  if (bottom) k.poly([P(s0, d0, y0), P(s1, d0, y0), P(s1, d1, y0), P(s0, d1, y0)], colour, finish, [0, -1, 0], metal);
}

const letters = (string, ink, edge = null, weight = 900) => (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.font = `${weight} ${h * .92}px "Arial Black", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const s = Math.min(1.6, w * .97 / c.measureText(string).width);
  c.save(); c.translate(w / 2, h * .54); c.scale(s, 1);
  if (edge) { c.lineWidth = h * .1; c.strokeStyle = edge; c.lineJoin = 'round'; c.strokeText(string, 0, 0); }
  c.fillStyle = ink; c.fillText(string, 0, 0); c.restore();
};
function aisles(seed) {
  return (c, w, h) => {
    const r = rng(seed), g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f3e3b4'); g.addColorStop(.35, '#c9b27e'); g.addColorStop(1, '#4b4031'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(255,250,225,.9)'; c.fillRect(w * (.04 + i * .14), h * (.05 + (i % 2) * .05), w * .08, h * .025); }
    for (let i = 0; i < 5; i++) {
      const x = w * (i + .08) / 5, y = h * (.36 + r() * .1);
      c.fillStyle = '#3a332a'; c.fillRect(x, y, w * .16, h * .6);
      for (let j = 0; j < 4; j++) for (let q = 0; q < 6; q++) { c.fillStyle = ['#d9d4c6', '#2d5f8a', '#b3402f', '#e0b23c', '#4e7a4f', '#1f2226', '#8f9aa3'][r() * 7 | 0]; c.fillRect(x + w * .16 * (q + .12) / 6, y + h * (.03 + j * .14), w * .021, h * (.06 + r() * .05)); }
    }
    c.fillStyle = 'rgba(40,52,62,.3)'; c.fillRect(0, 0, w, h);
  };
}
function windows(k, f, s0, s1, y0, y1, panes, seed) {
  pane(k, f, s0, s1, y0, y1, '#2d3338', { d: .02 });
  if (k.lod === 2) return;
  if (!k.lod) face(k, f, (s0 + s1) / 2, (y0 + y1) / 2, .035, s1 - s0, y1 - y0, aisles(seed), { glow: .42 });
  for (let i = 0; i <= panes; i++) slab(k, f, s0 + (s1 - s0) * i / panes - .04, s0 + (s1 - s0) * i / panes + .04, 0, .1, y0, y1, dark);
  for (const y of [y0, y1 - .08]) slab(k, f, s0, s1, 0, .1, y, y + .08, dark);
}
function doors(k, f, s0, s1, seed) {
  windows(k, f, s0, s1, 0, 2.88, 4, seed);
  if (k.lod) return;
  slab(k, f, s0, s1, 0, .14, 2.2, 2.36, dark);
  for (const t of [.45, .55]) slab(k, f, s0 + (s1 - s0) * t - .02, s0 + (s1 - s0) * t + .02, .1, .16, .85, 1.35, '#b9bcbe', { metal: true });
}
function ribs(k, f, s0, s1, y0, y1, out = .34) {
  slab(k, f, s0, s1, 0, out, y0, y1, metal, { bottom: true });
  if (k.lod === 2) return;
  slab(k, f, s0 - .03, s1 + .03, 0, out + .06, y1, y1 + .09, '#c2c4c4');
  if (k.lod) return;
  for (let y = y0 + .08; y < y1 - .1; y += .2) pane(k, f, s0, s1, y, y + .09, '#85888b', { d: out + .02 });
}
function parapet(k, f, s0, s1, d0, d1, y0, y1, colour) {
  slab(k, f, s0, s1, d0, d1, y0, y1, colour, { bottom: true });
  if (k.lod < 2) slab(k, f, s0 - .05, s1 + .05, d0 - .05, d1 + .05, y1, y1 + .1, coping);
}
function picket(k, f, s0, s1, d) {
  const n = Math.max(1, Math.round((s1 - s0) / 2.2));
  for (const y of [.35, .95]) slab(k, f, s0, s1, d - .02, d + .02, y, y + .08, '#e9e7e0');
  for (let i = 0; i <= n; i++) slab(k, f, s0 + (s1 - s0) * i / n - .06, s0 + (s1 - s0) * i / n + .06, d - .06, d + .06, 0, 1.42, '#f1efe9');
  if (!k.lod) for (let i = 0; i < n; i++) for (let j = 1; j < 14; j++) { const t = j / 14, s = s0 + (s1 - s0) * (i + t) / n; slab(k, f, s - .035, s + .035, d + .02, d + .04, .1, 1.3 - .26 * Math.sin(t * Math.PI), '#f4f2ec'); }
}
const shrub = (k, x, z, r, h, colour) => k.dome(x, z, r, 0, h, colour, { seg: 9, rings: 4, finish: SURF.SHRUB });

function store(k) {
  const main = [[-675.9, 144.6], [-624, 117.4], [-608.5, 147], [-660.6, 173.3]];
  k.prism(main, 0, 8.7, rear, { floor: '#46474a', wall: rear, height: .4, coping });
  k.prism([[-662.2, 127], [-628.4, 109.5], [-624, 117.4], [-657.4, 134.9]], 0, 5.05, stucco, roofing);
  k.prism([[-690.7, 125.6], [-668.8, 114.3], [-662.2, 127], [-657.4, 134.9], [-675.9, 144.6], [-679.8, 146.4]], 0, 5, stucco, roofing);
  k.prism([[-608.5, 147], [-593, 177.3], [-608.4, 185.3], [-612.8, 176.9], [-615.3, 178.2], [-626.6, 156.4]], 0, 5.8, rear, { floor: '#d9d9d4', wall: '#d2cdc4', height: .35 });
  k.prism([[-648.9, 167.9], [-646.1, 173.4], [-662.3, 181.8], [-666.5, 173.7], [-661.9, 171.4]], 0, 4.4, rear, { floor: '#d9d9d4', wall: '#d2cdc4', height: .3 });
  parapet(k, F, at(20.6), at(0), 0, .42, 2.92, 5.85, stucco);
  parapet(k, F, at(16.7), at(3.4), 0, .42, 5.95, 7.1, stucco);
  for (const u of [16.7, 3.4]) parapet(k, F, at(u) - .18, at(u) + .18, -7, 0, 5.05, 7.1, stucco);
  parapet(k, F, at(20.2) - .18, at(20.2) + .18, -7, 0, 5.05, 5.85, stucco);
  ribs(k, F, 0, at(20.6), 2.75, 5.2);
  ribs(k, W, -.34, W.L, 2.97, 5.42); ribs(k, E, 0, E.L, 2.97, 5.42);
  const shaft = [T.at(0, 0), T.at(T.L, 0), T.at(T.L, -1.95), T.at(0, -1.95)];
  k.prism(shaft, 0, 19.25, tone, tone); k.prism([T.at(-.08, .08), T.at(T.L + .08, .08), T.at(T.L + .08, -2.03), T.at(-.08, -2.03)], 19.25, 19.42, coping, coping);
  const B = front(T.at(T.L, -1.95), T.at(0, -1.95));
  for (const f of [T, B]) {
    const s = f === T ? 3.25 : T.L - 3.25, half = y => 1.95 - .3 * Math.pow(Math.abs(y - 16.2) / 2.8, 2.6), edge = [];
    for (let i = 0; i <= 10; i++) edge.push([half(13.4 + i * .56), 13.4 + i * .56]);
    const out = grow => [...edge.map(([w, y]) => xyz(f, s - w - grow, .32 + grow / 4, y + (y - 16.2) / 2.8 * grow)), ...edge.slice().reverse().map(([w, y]) => xyz(f, s + w + grow, .32 + grow / 4, y + (y - 16.2) / 2.8 * grow))];
    slab(k, f, s - 1.6, s + 1.6, 0, .3, 13.5, 18.9, dark);
    k.poly(out(.12), '#201d1b', 0, [f.n[0], 0, f.n[1]]); k.poly(out(0).map(p => [p[0] + f.n[0] * .06, p[1], p[2] + f.n[1] * .06]), '#49423c', 0, [f.n[0], 0, f.n[1]]);
    if (k.lod === 2) continue;
    for (const y of [14.75, 16.05, 17.35]) slab(k, f, s - half(y), s + half(y), .38, .42, y - .04, y + .04, '#1d1a18');
    face(k, f, s, 18.05, .43, 2.9, .82, letters('MICRO', '#f4f1ea'), { px: 256, glow: .5 });
    face(k, f, s, 16.7, .43, 3.1, .82, letters('CENTER', '#f4f1ea'), { px: 256, glow: .5 });
    const small = string => (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#f1eee6'; c.font = `${h * .8}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(string, w / 2, h * .52, w * .98); };
    face(k, f, s, 15.4, .43, 2.9, .62, small('computers &'), { px: 256, glow: .4 });
    face(k, f, s, 14.1, .43, 2.5, .62, small('electronics'), { px: 256, glow: .4 });
  }
  const box = [[-643.5, 118.6], [-637, 115.2], [-633.6, 121.8], [-640.2, 125.2]];
  k.prism(box, 5.05, 7, metal, false);
  if (k.lod === 2) return;
  for (let y = 5.3; !k.lod && y < 6.9; y += .24) k.sweep(box, y, [[0, 0], [.04, .02], [.04, .1], [0, .12]], '#85888b');
  for (const [x, z, w, d] of [[-672, 136, 2.6, 2], [-668, 137.4, 2, 2], [-618.6, 131.6, 3.4, 2.2], [-610.6, 151.8, 3, 3]]) k.box(x, z, w, d, x < -615 && x > -620 ? 8.7 : x < -660 ? 5 : 5.8, x < -615 && x > -620 ? 10.2 : x < -660 ? 6.4 : 7.2, '#b2b1aa', { rot: F.rot });
  slab(k, F, at(14.6), at(6.1), .42, .435, 3.3, 3.34, '#7f7468'); slab(k, F, at(14.6), at(6.1), .42, .435, 6, 6.04, '#7f7468');
  for (const u of [14.6, 6.1]) slab(k, F, at(u) - .02, at(u) + .02, .42, .435, 3.3, 6.04, '#7f7468');
  face(k, F, at(10.2), 4.68, .5, 7.2, .88, letters('MICRO CENTER', '#35322f', '#1c1a18'), { px: 1024, glow: .06 });
  face(k, W, 20.4, 4.2, .42, 8, .92, letters('MICRO CENTER', '#35322f', '#1c1a18'), { px: 1024, glow: .06 });
  doors(k, F, at(3.2), at(.6), 11); windows(k, F, at(9.7), at(5), .45, 2.9, 4, 12); windows(k, F, at(15.9), at(10.5), .45, 2.9, 4, 13); doors(k, F, at(20.4), at(17.2), 14);
  windows(k, E, 1.6, 4.4, .45, 2.94, 2, 15); windows(k, E, 5.7, 12.9, .45, 2.94, 6, 16);
  slab(k, W, 15.45, 15.5, 0, .02, 0, 2.95, '#7f7468'); slab(k, W, 0, W.L, 0, .05, 2.86, 2.97, '#dcdad2');
  if (k.lod) return;
  for (const s of [4.5, 11.5]) { pane(k, F, s, s + 1.8, 0, 2.3, '#6f675e', { d: .03 }); slab(k, F, s + .1, s + 1.7, 0, .3, 2.4, 2.5, dark); }
  for (const s of [3, 7.8, 13.2, 20]) slab(k, W, s, s + .5, .34, .6, 2.78, 2.9, '#efe7c8');
  for (const s of [2.4, 3.6]) pane(k, W, s, s + .34, 1.6, 2.1, '#2f6fb0', { d: .04 });
}

const plaza = [[-705, 100], [-560, 40], [-560, 190], [-600, 200], [-705, 160]];
function grounds(k) {
  k.poly([F.at(at(34), .1), F.at(at(1), .1), F.at(at(1), 8), F.at(at(34), 8)].map(p => [p[0], .012, p[1]]), '#b5b0a4', SURF.CONCRETE, [0, 1, 0]);
  if (k.lod === 2) return;
  picket(k, F, at(16.6), at(3.6), 3.6); picket(k, F, at(33), at(21.6), 3.6);
  const r = rng(5), green = ['#4b6236', '#5a6e3d', '#6a7440'];
  for (let i = 0; i < 16; i++) { const u = i < 9 ? 4.4 + i * 1.4 : 22.4 + (i - 9) * 1.6, p = F.at(at(u), 4.5 + r() * .5); shrub(k, ...p, .5 + r() * .2, .7 + r() * .3, i % 5 === 2 ? '#c5a869' : green[i % 3]); }
  for (let s = 1; s < E.L; s += 1.5) shrub(k, ...E.at(s, 1.1), .55, .8, green[s * 2 % 3 | 0]);
  const Y = '#c99b2c', strip = (a, b, w) => { const f = front(a, b); k.poly([[-w / 2, 0], [-w / 2, f.L], [w / 2, f.L], [w / 2, 0]].map(([d, s]) => { const p = f.at(s, d); return [p[0], ROAD + .035, p[1]]; }), Y, 0, [0, 1, 0]); };
  const walk = front([-655.4, 111.2], [-660.3, 97.8]);
  strip(walk.at(0, -1.1), walk.at(walk.L, -1.1), .12); strip(walk.at(0, 1.1), walk.at(walk.L, 1.1), .12);
  for (let s = .6; s < walk.L; s += 1.1) strip(walk.at(s, -1.1), walk.at(s, 1.1), .3);
  for (let i = 0; i < 17; i++) { const p = F.at(3 + i * 1.7, 9.4); strip(p, [p[0] + F.n[0] * 2.1 + F.u[0] * 1.6, p[1] + F.n[1] * 2.1 + F.u[1] * 1.6], .11); }
  strip(F.at(2.6, 11.7), F.at(32.4, 11.7), .11);
  for (const line of [[[-616.5, 91], [-608.5, 113], [-598, 135.5], [-586, 159]], [[-620.5, 53], [-612, 84]]]) for (let i = 1; i < line.length; i++) {
    const f = front(line[i - 1], line[i]);
    slab(k, f, .3, f.L - .3, -.6, .6, ROAD, .02, '#a9a69d', { finish: SURF.CONCRETE }); slab(k, f, .42, f.L - .42, -.48, .48, .02, .06, '#5b4a36');
    for (let s = 1.2; s < f.L - .8; s += k.lod ? 2.4 : 1.2) shrub(k, ...f.at(s), .48, .75, green[s * 3 % 3 | 0]);
  }
  for (const [x, z] of [[-690, 92], [-655, 80], [-622, 74], [-607, 106], [-588, 146]]) {
    k.cyl(x, z, .3, .3, ROAD, .75, '#b9b5ab', { seg: 10 }); k.cyl(x, z, .09, .07, .75, 8.6, '#3b3c3e', { seg: 7 });
    k.box(x, z, 2.4, .32, 8.55, 8.75, '#3b3c3e', { rot: F.rot, bottom: true });
  }
  if (!k.lod) for (const [u, d] of [[1.2, 3], [3.1, 6.6]]) { const p = F.at(at(u), d); k.cyl(...p, .28, .3, 0, .95, '#3d4246', { seg: 10 }); }
}

const S = front([-654.4, 189.3], [-646.9, 184.3]), sign = { low: 9.7, high: 19.7, wide: 8.7 };
function shell(k) {
  const mid = S.L / 2, wide = sign.wide, y0 = sign.low, H = sign.high - y0, B = front(S.b, S.a);
  const outline = [];
  for (let i = 0; i <= 60; i++) {
    const a = Math.PI * (-.17 + 1.34 * i / 60), lobe = 1 + .035 * Math.abs(Math.sin((a + .17 * Math.PI) / (1.34 * Math.PI) * Math.PI * 9));
    outline.push([Math.cos(a) * wide * .485 * lobe, H * .515 + Math.sin(a) * H * .46 * lobe]);
  }
  const loop = [...outline, [-wide * .27, H * .13], [-wide * .27, H * .015], [wide * .27, H * .015], [wide * .27, H * .13], outline[0]];
  const P = ([s, y], d = 0) => { const p = S.at(mid + s, d); return [p[0], y0 + y, p[1]]; };
  const yellow = '#e2a81c', step = k.lod ? 3 : 1, thin = [];
  for (let i = 0; i < loop.length; i += step) thin.push(loop[i]);
  thin.push(loop[loop.length - 1]);
  for (let i = 1; i < thin.length; i++) beam(k, P(thin[i - 1], .3), P(thin[i], .3), .26, yellow);
  for (const s of [-wide * .46, 0, wide * .46]) for (const d of [-.5, -2.1]) { const a = S.at(mid + s, d); beam(k, [a[0], ROAD, a[1]], [a[0], y0 + H * .84, a[1]], .16, '#33363a'); }
  if (k.lod === 2) return;
  for (let i = 1; i < 9; i++) {
    const a = Math.PI * (-.17 + 1.34 * i / 9), c = Math.cos(a), s = Math.sin(a);
    beam(k, P([c * wide * .47, H * .515 + s * H * .45], .3), P([c * wide * .3 + 0, H * .56 + s * H * .2 + (s > .4 ? H * .04 : 0)], .3), .15, yellow);
  }
  for (let i = 0; i <= 12; i++) { const a = Math.PI * (.12 + .76 * i / 12); beam(k, P([Math.cos(a) * wide * .06, H * .05], .3), P([Math.cos(a) * wide * .25, H * .06 + Math.sin(a) * H * .27], .3), .12, yellow); }
  for (let j = 0; j < 6; j++) for (const d of [-.5, -2.1]) {
    const y = -8.5 + j * 3.2, a = [-wide * .46, y], b = [wide * .46, y];
    beam(k, P(a, d), P(b, d), .09, '#3f4247');
    if (!k.lod) for (const [s, t] of [[-.46, 0], [0, .46]]) { beam(k, P([s * wide, y], d), P([t * wide, y + 3.2 > H * .84 ? H * .84 : y + 3.2], d), .06, '#3f4247'); beam(k, P([t * wide, y], d), P([s * wide, y + 3.2 > H * .84 ? H * .84 : y + 3.2], d), .06, '#3f4247'); }
  }
  const word = (c, w, h) => letters('SHELL', '#e0321f', '#ff8d6d', 700)(c, w, h), flip = (c, w, h) => { c.translate(w, 0); c.scale(-1, 1); letters('SHELL', '#a5281b', '#7a2218', 700)(c, w, h); };
  face(k, S, mid, y0 + H * .555, .5, 7.1, 2.5, word, { glow: .85 }); face(k, B, mid, y0 + H * .555, -.42, 7.1, 2.5, flip, { glow: .3 });
  const lamps = [];
  for (let i = 0; i < loop.length; i++) lamps.push([...P(loop[i], .48), i % 2 ? '#ffb33a' : '#ff7a2a']);
  k.bulbs(lamps, .07, 1.7);
}
const APRON = [[-609, 186.5], [-597.1, 186.5], [-618.7, 213.7], [-629, 227.5], [-651.5, 203.5], [-656.5, 195.5], [-644.5, 182.5], [-636, 177.5], [-621.8, 194], [-612.2, 186]];
const shade = [[-643.4, 210.6], [-648.8, 203.5], [-637, 194.7], [-631.6, 201.8]];
function pumps(k) {
  k.cap(APRON, .02, '#5d5e5f', SURF.ASPHALT);
  k.prism(shade, 4.5, 5.15, '#e8e6df', '#cfcdc6'); k.cap(shade, 4.5, '#f4f1e4', 0, true);
  const f = front(shade[1], shade[2]), g = front(f.b, f.a);
  for (const s of [2.4, f.L - 2.4]) for (const d of [-2, -6.6]) k.box(...f.at(s, d), .3, .3, ROAD, 4.5, '#dcd9d0', { rot: f.rot });
  if (k.lod === 2) return;
  k.box(...f.at(f.L * .5, -4.3), 3, 2.4, ROAD, 2.7, '#ece9e0', { rot: f.rot });
  for (const s of [2.4, f.L - 2.4]) for (const d of [-2, -6.6]) {
    k.box(...f.at(s, d), 1.6, 1.1, ROAD, 0, '#b5b2a8', { rot: f.rot });
    k.box(...f.at(s + .55, d), .55, .8, 0, 1.75, '#f0c62f', { rot: f.rot }); k.box(...f.at(s + .55, d), .57, .82, 1.35, 1.75, '#c5311f', { rot: f.rot });
  }
  for (const m of [f, g]) slab(k, m, 0, m.L, m === f ? 0 : 8.8, m === f ? .05 : 8.85, 4.75, 4.95, '#d9a91f');
}
const BATH = [[-723.6, 176.0], [-722.4, 178.2], [-721.3, 178.4], [-706.9, 203.2], [-698.3, 198.2], [-709.8, 178.4], [-708.2, 177.5], [-715.3, 165.3], [-716.8, 166.2], [-728.7, 145.8], [-737.3, 150.7], [-723.4, 174.8]], GARAGE = [[-621.8, 194.0], [-635.4, 177.7], [-625.8, 169.8], [-612.2, 186.0]];
const POOL = [[-759.9, 158.1], [-745.9, 150.1], [-719.9, 193.5], [-734.9, 201.5]], DECK = [[-763.9, 157.7], [-741.6, 144.4], [-706.3, 203.9], [-733.6, 210.8]];
const edges = ring => tidy(ring).map((p, i, r) => front(p, r[(i + 1) % r.length]));
function bath(k) {
  k.prism(BATH, 0, 4.7, { colour: '#8d5a45', finish: SURF.BRICK }, { floor: '#4a4b4d', wall: '#8d5a45', height: .35, coping: '#b9b3a6' });
  if (k.lod === 2) return;
  for (const f of edges(BATH)) {
    if (f.L < 5) continue;
    slab(k, f, 0, f.L, 0, .05, 0, .5, '#9a958b', { finish: SURF.CONCRETE });
    const n = Math.floor(f.L / 3.4);
    for (let i = 0; i < n; i++) { const s = f.L * (i + .5) / n; pane(k, f, s - 1.15, s + 1.15, 2.7, 3.7, '#39454c', { d: .03 }); if (!k.lod) for (const t of [-1.15, -.38, .38, 1.15]) slab(k, f, s + t - .04, s + t + .04, 0, .08, 2.7, 3.7, '#d9d6cc'); slab(k, f, s - 1.25, s + 1.25, 0, .12, 2.6, 2.7, '#b9b3a6'); }
  }
}
function pool(k) {
  k.poly(DECK.map(p => [p[0], .02, p[1]]), '#bdb9ae', SURF.CONCRETE, [0, 1, 0]); k.poly(POOL.map(p => [p[0], .05, p[1]]), '#58b9d6', 0, [0, 1, 0]);
  if (k.lod === 2) return;
  const at = (s, t, y) => { const m = (p, q, v) => [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v], p = m(m(POOL[0], POOL[1], s), m(POOL[3], POOL[2], s), t); return [p[0], y, p[1]]; };
  for (let i = 1; i < 7; i++) k.poly([at(i / 7 - .008, .06, .06), at(i / 7 + .008, .06, .06), at(i / 7 + .008, .94, .06), at(i / 7 - .008, .94, .06)], '#1d3f63', 0, [0, 1, 0]);
}
function garage(k) {
  k.prism(GARAGE, 0, 4.2, '#e2e1da', '#8b8c8b');
  if (k.lod === 2) return;
  for (const f of edges(GARAGE)) {
    slab(k, f, -.4, f.L + .4, 0, .5, 4.05, 4.3, '#7d7f80', { bottom: true });
    if (!k.lod) for (let s = .3; s < f.L; s += .6) slab(k, f, s, s + .06, 0, .04, 0, 4.05, '#c9c9c2');
    if (f.L > 15 && f.n[0] < 0) { for (const s of [5.2, 9.4, 13.6]) pane(k, f, s, s + 3.2, 0, 3, '#b9bdc0', { d: .06 }); slab(k, f, .4, 4.4, 0, .1, 2.8, 3.9, '#efb924'); pane(k, f, .8, 2, 0, 2.2, '#4b5359', { d: .06 }); }
  }
}
const solid = (x, z, w, d, rot) => { const r = rect(x, z, w, d, rot); return [...r, r[0]]; };
const near = (name, ring, height, build, extra = {}) => ({ name, home: HOME, outline: [ring], height, open: true, bare: true, ghost: true, error: [.12, .7, 3], build, ...extra });
const fence = (u0, u1) => [F.at(at(u0), 3.6), F.at(at(u1), 3.6)];

export const microCenter = [
  { name: 'Micro Center', home: HOME, height: 19.4, error: [.12, .7, 3], build: store,
    outline: [[[-608.4, 185.3], [-612.8, 176.9], [-615.3, 178.2], [-626.6, 156.4], [-648.9, 168], [-646.1, 173.4], [-662.3, 181.8], [-666.5, 173.7], [-661.9, 171.4], [-676, 144.5], [-679.8, 146.4], [-690.7, 125.6], [-668.8, 114.3], [-662.2, 127], [-628.4, 109.5], [-593, 177.3]]] },
  near('Micro Center plaza', plaza, 9, grounds, { trees: [[-718.9, 134.1], [-712.9, 140.8], [-739.6, 122.1], [-738.3, 128.8], [-715.6, 154.8], [-710.9, 147.5], [-710.3, 162.8], [-696.9, 173.5], [-697.6, 140.1], [-687.6, 156.1], [-696.9, 189.5], [-692.3, 200.1], [-676.9, 214.1], [-668.9, 190.1], [-656.9, 209.5], [-664.9, 226.8], [-678.3, 228.1], [-712.9, 214.8], [-726.3, 228.1], [-712.9, 226.8]], walls: [fence(16.6, 3.6), fence(33, 21.6)] }),
  { name: 'Veterans Memorial Bath House', home: HOME, height: 5, error: [.12, .7, 3], outline: [BATH], build: bath },
  { name: 'Magazine Beach Shell garage', home: HOME, height: 4.3, error: [.12, .7, 3], outline: [GARAGE], build: garage },
  near('Veterans Memorial Pool', DECK, .3, pool, { walls: [[...POOL, POOL[0]]] }),
  near('Shell spectacular sign', rect(-650.6, 186.4, 10, 6, S.rot), 19.7, shell, { walls: [solid(...S.at(S.L / 2, -1.3), 8.4, 2, S.rot)] }),
  near('Magazine Beach Shell canopy', shade, 5.2, pumps, { walls: [solid(...front(shade[1], shade[2]).at(7.3, -4.3), 3, 2.4, front(shade[1], shade[2]).rot)] })
];

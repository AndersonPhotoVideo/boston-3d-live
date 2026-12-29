import { SURF, PROFILE, beam, inset, rng } from './kit.js';
import { plan, front, xyz, slab, pane, face } from './shop-parts.js';
import { archway } from './arch-parts.js';
import { opening, grid } from './building-149.js';

const HOME = 'charlestown', brick = '#8b4738', dim = '#7a3e33', red = '#794348', deep = '#673b40', cream = '#c9b78f', stone = '#b9b1a0', green = '#7fa896', corrugated = '#7c7a73', dark = '#2b3338';
const C = plan([460.3, -140.1], [.76188, -.64772], [.64772, .76188]), at = C.at, U = 99.9, V = 41.7;
const ring = (a, b, c, d) => [at(a, c), at(b, c), at(b, d), at(a, d)];
const PAV = [-37.2, -6.9, 7.2, 42.4], LINK = [-6.9, 0, 10, 39];
const boards = { wall: red, glass: red, finish: 0, blank: true }, shade = { wall: dark, glass: dark, blank: true };
const skin = (k, f, s0, s1, y0, y1, colour, finish = SURF.BRICK, d = 0) => pane(k, f, s0, s1, y0, y1, colour, { d, finish });
function sheet(k, pts, colour, finish = 0) {
  const q = pts.map(p => C.P(...p)), [a, b, c] = q, e = b.map((v, i) => v - a[i]), g = c.map((v, i) => v - a[i]), n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
  k.poly(q, colour, finish, n[1] < 0 ? n.map(v => -v) : n);
}
const end = (k, u, g, pts, colour, finish = SURF.BRICK) => { const n = C.dir(g, 0); k.poly(pts.map(([v, y]) => C.P(u, v, y)), colour, finish, [n[0], 0, n[1]]); };
const gable = (k, v, g, pts, colour, finish = SURF.BRICK) => { const n = C.dir(0, g); k.poly(pts.map(([u, y]) => C.P(u, v, y)), colour, finish, [n[0], 0, n[1]]); };
const under = (k, pts) => { if (k.lod < 2) k.poly(pts.map(([u, v, y]) => C.P(u, v, y - .1)), '#5f5c55', 0, [0, -1, 0]); };
function panes(k, f, s0, s1, y0, y1, w, tints, d = .04) {
  const n = k.lod === 2 ? 1 : Math.max(1, Math.round((s1 - s0) / w)), step = (s1 - s0) / n;
  pane(k, f, s0, s1, y0, y1, '#a39a8d', { d });
  for (let i = 0; i < n; i++) { const a = s0 + step * i, t = tints[(i * 7 + (i >> 2) * 3) % tints.length]; pane(k, f, a + .08, a + step - .08, y0 + .1, y1 - .1, t, { d: d + .03, finish: 0 }); if (!k.lod) pane(k, f, a + .08, a + step - .08, (y0 + y1) / 2 - .04, (y0 + y1) / 2 + .04, '#a39a8d', { d: d + .05 }); }
}
const RUST = ['#a05a3c', '#a75f40', '#a46446', '#ab6a49', '#a56c50', '#a8755a', '#a67d65', '#a3856f'], FADED = ['#b09a66', '#b3a06c', '#b6a472', '#b8a878', '#b5a87e', '#b3a884'];
const north = v => 12.56 + (v - 15.7) * 4.74 / 9.4, south = v => 12.8 + (33.3 - v) * 4.5 / 8.2;
function metal(k, a, b, stops, height, tints, seed) {
  const far = k.lod === 2, n = far ? 1 : Math.max(1, Math.round((b - a) / (k.lod ? .9 : .82))), w = (b - a) / n, r = rng(seed), last = stops.length - 1;
  if (far) { sheet(k, [[a, stops[0], height(stops[0])], [b, stops[0], height(stops[0])], [b, stops[last], height(stops[last])], [a, stops[last], height(stops[last])]], tints[3], SURF.COPPER); return; }
  let drift = r();
  for (let i = 0; i < n; i++) {
    drift = Math.min(1, Math.max(0, drift + (r() - .5) * .8));
    for (let j = 0; j < last; j++) { const t = Math.min(.999, Math.max(0, drift * .86 + r() * .26 - .06)), [v, q] = [stops[j], stops[j + 1]]; sheet(k, [[a + w * i, v, height(v)], [a + w * (i + 1), v, height(v)], [a + w * (i + 1), q, height(q)], [a + w * i, q, height(q)]], tints[Math.floor(t * tints.length)], SURF.COPPER); }
  }
}
const PINK = ['#7f5358', '#77494d', '#875d60', '#724549'], OLD = ['#7f5358', '#a0958f', '#77494d', '#875d60', '#948985', '#724549', '#83555a'];
function stack(k, u, v, y, r = 1.12) {
  const [x, z] = at(u, v), o = { seg: 14 };
  if (k.lod === 2) { k.box(x, z, r * 1.8, r * 1.8, y, y + 3.4, '#7d3f33', { rot: C.rot }); return; }
  k.cyl(x, z, r * .66, r * .62, y, y + 1, '#6b3a30', { ...o, cap: false }); k.cyl(x, z, r * .62, r, y + 1, y + 1.6, '#7d3f33', { ...o, cap: false }); k.cyl(x, z, r, r, y + 1.6, y + 3, '#7d3f33', { ...o, cap: false }); k.cyl(x, z, r * 1.08, r * 1.02, y + 3, y + 3.2, '#8b5344', o);
}
function vent(k, u, v, y, s = 1) {
  const [x, z] = at(u, v);
  if (k.lod === 2) return;
  k.cyl(x, z, .62 * s, .5 * s, y, y + .9 * s, green, { seg: 12, cap: false }); k.cyl(x, z, .5 * s, .82 * s, y + .9 * s, y + 1.2 * s, green, { seg: 12, cap: false }); k.cyl(x, z, .82 * s, .74 * s, y + 1.2 * s, y + 1.75 * s, '#8fb5a4', { seg: 12 });
}
function forge(k) {
  const near = !k.lod, far = k.lod === 2, A = 46.3, B = 64.3, M = 55.3;
  const nw = C.side([U, .2], [-.2, .2]), ne = C.side([U, 15.7], [U, .2]), sw = C.side([-.2, .2], [-.2, 15.7]);
  for (const f of [nw, ne, sw]) {
    skin(k, f, 0, f.L, 0, 3.8, brick); skin(k, f, 0, f.L, far ? 3.8 : 3.95, 12.25, corrugated, SURF.CLAPBOARD); panes(k, f, .3, f.L - .3, 7.5, 10.4, 1.75, PINK);
    if (far) continue;
    slab(k, f, 0, f.L, 0, .18, 3.6, 3.95, stone); slab(k, f, -.15, f.L + .15, 0, .25, 12.05, 12.6, '#7c7a72');
    const n = Math.round(f.L / 7.7), b = f.L / n;
    for (let i = 0; i <= n; i++) { const s = Math.min(f.L - .4, Math.max(.4, b * i)); slab(k, f, s - .4, s + .4, 0, .16, 0, 3.6, brick, { finish: SURF.BRICK }); if (near) slab(k, f, s - .07, s + .07, .04, .18, 4, 12.05, '#6f6d66'); }
    for (let i = 0; i < n; i++) { const c = b * (i + .5), gate = i % 4 === 1; if (gate) { slab(k, f, c - 2.2, c + 2.2, 0, .1, 3.15, 3.45, stone); pane(k, f, c - 2, c + 2, 0, 3.15, '#7c7974', { d: .05, finish: SURF.SHUTTER }); } else for (const e of [-1.5, 1.5]) { pane(k, f, c + e - .75, c + e + .75, 1, 3, deep, { d: .05, finish: 0 }); slab(k, f, c + e - .9, c + e + .9, 0, .14, .82, 1, stone); slab(k, f, c + e - .9, c + e + .9, 0, .12, 3, 3.25, stone); } }
  }
  k.cap(ring(-.2, U, .2, 15.7), 12.52, '#a08f70', SURF.WORN);
  const R = 25.1, top = 17.3, a = -1, b = U + .5;
  for (const [i, [u0, u1, up, down]] of [[a, 9.1, [R], [R]], [9.1, 45.5, [], []], [45.5, 93.4, [23.2], [27.3]], [93.4, b, [R], [R]]].entries()) { metal(k, u0, u1, [15.7, 19, 22, ...up], north, RUST, 11 + i); metal(k, u0, u1, [33.3, 30.6, 28.2, ...down], south, RUST, 21 + i); }
  for (const [u0, u1, y] of [[a, A, 9.5], [B, b, 10.6]]) metal(k, u0, u1, [42.2, 37.6, 33.3], v => 12.8 - (v - 33.3) * (12.95 - y) / 8.9, FADED, y > 10 ? 32 : 31);
  for (const [p, q, y] of [[a, 0, 9.5], [U, b, 10.6]]) { under(k, [[p, 15.7, 12.56], [q, 15.7, 12.56], [q, R, top], [p, R, top]]); under(k, [[p, 33.3, 12.8], [q, 33.3, 12.8], [q, R, top], [p, R, top]]); under(k, [[p, 33.3, 12.78], [q, 33.3, 12.78], [q, 42.2, y - .15], [p, 42.2, y - .15]]); }
  if (!far) for (const [u, e, y] of [[a, -1, 9.5], [b, 1, 10.6]]) end(k, u, e, [[33.3, 12.78], [42.2, y - .15], [42.2, y - .32], [33.3, 12.61]], '#7c7a72', 0);
  for (const [u, g, y] of [[U, 1, 10.6], [0, -1, 9.5]]) {
    end(k, u, g, [[33.3, g > 0 ? 5.7 : 0], [V, g > 0 ? 5.7 : 0], [V, y - .06], [33.3, 12.7]], g > 0 ? '#9a978d' : brick, g > 0 ? SURF.COPPER : SURF.BRICK); end(k, u, g, [[15.7, 12.5], [33.3, 12.5], [R, 17.15]], dim);
    const f = g > 0 ? C.side([U, 33.3], [U, 15.7]) : C.side([0, 15.7], [0, 33.3]), m = f.L / 2;
    if (g > 0) {
      if (far) { skin(k, f, 0, f.L, 0, 12.5, brick); skin(k, f, m - 4, m + 4, 1.4, 9.6, '#8d9c9f', 0, .05); }
      else archway(k, f, 0, f.L, 0, 12.5, { w: 8.4, spring: 6.4, rise: 3.6, sill: 1.4, depth: .55, colour: brick, finish: SURF.BRICK, seg: 14, fill: { wall: '#a9afab', glass: '#3b484c', refl: .14, bay: 8.6, floor: 8.6, win: [.99, .99], recess: .05, bars: [7, 6] }, rim: { w: .6, out: .16, colour: dim } });
      const lean = C.side([U, V], [U, 33.3]), w = lean.L / 3; skin(k, lean, 0, lean.L, 5.7, 7.3, cream, SURF.CONCRETE, .04); panes(k, lean, .2, lean.L - .2, 7.4, 9.7, 1.9, PINK, .04);
      for (let i = 0; i < 3; i++) archway(k, lean, w * i, w * (i + 1), 0, 5.7, { w: 1.6, spring: 4.2, sill: 1, depth: .35, colour: brick, finish: SURF.BRICK, seg: 8, fill: boards, rim: { w: .26, out: .1, colour: dim } });
    } else skin(k, f, 0, f.L, 0, 12.5, brick);
    if (far) continue;
    for (const s of [.55, 3.3, f.L - 3.3, f.L - .55]) { slab(k, f, s - .5, s + .5, 0, .28, 0, 10.9, brick, { finish: SURF.BRICK }); slab(k, f, s - .62, s + .62, 0, .4, 10.9, 11.3, stone); }
    slab(k, f, -.4, f.L + .4, 0, .75, 11.95, 12.5, green, { bottom: true });
    for (const e of [-1, 1]) { const w = m + .5, p = (s, y, d) => xyz(f, m + e * s, d, y); k.poly([p(w, 12.5, .8), p(0, 17.35, .8), p(0, 16.65, .8), p(w - 1.9, 12.5, .8)], green, 0, [f.n[0], 0, f.n[1]]); k.poly([p(w - 1.9, 12.5, 0), p(0, 16.65, 0), p(0, 16.65, .8), p(w - 1.9, 12.5, .8)], green, 0, [f.u[0] * -e * .5, -1, f.u[1] * -e * .5]); }
    const fan = (r, d, c) => k.poly(Array.from({ length: near ? 18 : 10 }, (_, i) => { const t = i / (near ? 18 : 10) * Math.PI * 2; return xyz(f, m + Math.cos(t) * r, d, 14.5 + Math.sin(t) * r); }), c, 0, [f.n[0], 0, f.n[1]]);
    fan(.95, .05, '#d9dbd6'); fan(.72, .08, '#8ea1a8'); if (near) for (let i = 0; i < 4; i++) { const t = i * Math.PI / 4; beam(k, xyz(f, m - Math.cos(t) * .75, .1, 14.5 - Math.sin(t) * .75), xyz(f, m + Math.cos(t) * .75, .1, 14.5 + Math.sin(t) * .75), .07, '#d9dbd6'); }
  }
  for (const [u0, u1, y, groups, gate] of [[0, A, 9.5, 5, 4], [B, U, 10.6, 4, -1]]) {
    const f = C.side([u0, V], [u1, V]), g = f.L / groups, t = y - 4.9;
    skin(k, f, 0, f.L, t, y - .06, cream, SURF.CONCRETE); panes(k, f, .2, f.L - .2, y - 3.2, y - .9, 1.72, OLD);
    if (!far) { slab(k, f, 0, f.L, 0, .16, y - 3.4, y - 3.22, '#a89a7c'); slab(k, f, 0, f.L, 0, .2, t - .1, t + .2, '#a89a7c'); slab(k, f, 0, f.L, .1, .55, y - .42, y - .2, green, { bottom: true }); slab(k, f, 0, f.L, 0, .2, 0, .75, stone, { finish: SURF.ASHLAR }); }
    for (let i = 0; i < groups; i++) {
      const s = g * i;
      if (far) { skin(k, f, s, s + g, 0, t, brick); skin(k, f, s + .9, s + g - .9, 1, t - .6, red, 0, .05); continue; }
      const h = t - 1.2;
      if (i === gate) archway(k, f, s, s + g, 0, t, { w: 5.2, spring: 2.4, rise: 1.5, sill: 0, depth: .5, colour: brick, finish: SURF.BRICK, seg: 12, fill: { ...boards, wall: deep }, rim: { w: .45, out: .12, colour: dim } });
      else for (let j = 0; j < 3; j++) { const w = (g - 1.3) / 3, p = s + .65 + w * j; archway(k, f, j ? p : s, j < 2 ? p + w : s + g, 0, t, { w: 1.6, spring: h - .3, sill: .9, depth: .35, colour: brick, finish: SURF.BRICK, seg: 8, fill: boards, rim: { w: .26, out: .1, colour: dim }, c: p + w / 2 }); if (near) { pane(k, f, p + w / 2 - .03, p + w / 2 + .03, .9, h + .45, deep, { d: -.32 }); for (const q of [2.2]) pane(k, f, p + w / 2 - .8, p + w / 2 + .8, q - .05, q + .05, deep, { d: -.32 }); slab(k, f, p + w / 2 - 1.05, p + w / 2 + 1.05, 0, .14, .74, .9, stone); } }
      for (const q of i ? [s] : [.35]) slab(k, f, q - .35, q + .35, 0, .22, .75, t - .1, brick, { finish: SURF.BRICK });
      if (near && i % 2) beam(k, xyz(f, s + .5, .16, .3), xyz(f, s + .5, .16, y - .4), .12, '#6b706c');
    }
    if (!far) slab(k, f, f.L - .7, f.L, 0, .22, .75, t - .1, brick, { finish: SURF.BRICK });
  }
  const F = 42.6, x = C.side([A, F], [B, F]), eave = 12.8, o = .6, lift = o * (top - eave) / 9;
  for (const [u, e] of [[A, -1], [B, 1]]) { end(k, u, e, [[15.8, 9], [F, 9], [F, eave], [15.8, eave]], brick); end(k, u, e, [[33.3, 0], [F, 0], [F, 9], [33.3, 9]], brick); sheet(k, [[u + e * o, 15.2, eave - lift], [u + e * o, F + .7, eave - lift], [M, F + .7, top + .12], [M, 15.2, top + .12]], '#979286', SURF.WORN); }
  for (const [u, e] of [[A, -1], [B, 1]]) under(k, [[u, 25, eave], [u, F + .7, eave], [u + e * o, F + .7, eave - lift], [u + e * o, 25, eave - lift]]);
  gable(k, 15.8, -1, [[A, 12.5], [B, 12.5], [M, top]], '#6d6a62', 0);
  if (far) { gable(k, F, 1, [[A, 0], [B, 0], [B, eave], [M, top], [A, eave]], brick); pane(k, x, 5.7, 12.3, 0, 8.6, red, { d: .06 }); pane(k, x, 6.4, 11.6, 9.9, 15.1, '#6f7274', { d: .06 }); }
  else {
    opening(k, x, 0, x.L, 0, 9.5, { a: 5.7, b: 12.3, top: 8.6, depth: .6, colour: brick, finish: SURF.BRICK, back: red }); gable(k, F, 1, [[A, 9.5], [B, 9.5], [B, eave], [M, top], [A, eave]], brick);
    grid(k, x, 5.7, 12.3, 0, 8.6, 6, 5, -.55, '#662a32', .1); slab(k, x, 5.3, 12.7, 0, .22, 8.6, 9.15, stone);
    for (const s of [.6, 4.4, 13.6, 17.4]) { slab(k, x, s - .55, s + .55, 0, .35, 0, 10.9, brick, { finish: SURF.BRICK }); slab(k, x, s - .65, s + .65, 0, .45, 10.9, 11.3, stone); slab(k, x, s - .65, s + .65, 0, .45, 0, .9, stone, { finish: SURF.ASHLAR }); }
    for (const e of [-1, 1]) { const p = (s, y, d) => xyz(x, 9 + e * s, d, y); k.poly([p(9.6, eave - lift - .5, .72), p(9.6, eave - lift, .72), p(0, top + .12, .72), p(0, top - .5, .72)], '#a4a79f', 0, [x.n[0], 0, x.n[1]]); k.poly([p(9.6, eave - lift - .5, 0), p(0, top - .5, 0), p(0, top - .5, .72), p(9.6, eave - lift - .5, .72)], '#6d6a62', 0, [0, -1, 0]); if (near) for (let i = 0; i < 6; i++) { const s = 1.4 + i * 1.5; beam(k, p(s, top - .7 - s * .5, 0), p(s, top - .7 - s * .5, .68), .22, '#6d6a62', { ends: true }); } }
    slab(k, x, 6.2, 11.8, 0, .16, 9.75, 15.35, '#8d9291', { bottom: true });
    face(k, x, 9, 12.55, .2, 5.2, 5.2, (c, w, h) => {
      const m = w / 2, disc = (r, q) => { c.fillStyle = q; c.beginPath(); c.arc(m, m, w * r, 0, 7); c.fill(); };
      c.fillStyle = '#26262a'; c.fillRect(0, 0, w, h); disc(.44, '#cfcac8'); disc(.4, '#26262a'); disc(.35, '#cfc3c4');
      for (let i = 0; i < 24; i++) { const t = i * Math.PI / 12; c.fillStyle = '#26262a'; c.beginPath(); c.arc(m + Math.cos(t) * w * .42, m + Math.sin(t) * w * .42, w * .014, 0, 7); c.fill(); }
      c.strokeStyle = '#26262a'; c.lineWidth = w * .045; c.lineCap = 'round'; c.beginPath(); c.moveTo(m, h * .27); c.lineTo(m, h * .75); c.moveTo(w * .38, h * .36); c.lineTo(w * .62, h * .36); c.stroke(); c.beginPath(); c.arc(m, h * .55, w * .2, .25, Math.PI - .25); c.stroke();
      for (const [q, r] of [[.07, .07], [.93, .07], [.07, .93], [.93, .93]]) { c.fillStyle = '#cfcac8'; c.beginPath(); c.arc(w * q, h * r, w * .022, 0, 7); c.fill(); }
    }, { px: 256 });
  }
  const g0 = 45.5, g1 = 93.4, body = [[23.2, -1], [27.3, 1]];
  for (const [v, e] of body) { const f = e < 0 ? C.side([g1, v], [g0, v]) : C.side([g0, v], [g1, v]); const foot = e < 0 ? north(v) : south(v); skin(k, f, 0, f.L, foot, 17.7, '#6d7470', 0); if (!far) panes(k, f, .2, f.L - .2, foot + .15, 17.55, 1.3, ['#5f6e72', '#7e8f90', '#4e585b', '#8b8478', '#66777a'], .02); sheet(k, [[g0, v + e * .35, 17.6], [g1 + .4, v + e * .35, 17.6], [g1 + .4, 25.25, 19], [g0, 25.25, 19]], '#a3b89c', SURF.COPPER); }
  end(k, g1, 1, [[23.2, 15.8], [27.3, 15.8], [27.3, 17.7], [25.25, 18.9], [23.2, 17.7]], '#79a096', 0);
  for (let i = 0; i < 8; i++) stack(k, 50.3 + i * 5.75, 25.25, 18.5);
  stack(k, M, 20.2, 17); stack(k, M, 31.4, 17);
  const h0 = 9.1, h1 = 45.5;
  for (const [v, w, e] of [[22, 22.8, -1], [28.2, 27.4, 1]]) {
    const lower = e < 0 ? C.side([h1, v], [h0, v]) : C.side([h0, v], [h1, v]), upper = e < 0 ? C.side([h1, w], [h0, w]) : C.side([h0, w], [h1, w]);
    skin(k, lower, 0, lower.L, e < 0 ? north(v) : south(v), 17.8, '#4e4a49', SURF.COPPER); sheet(k, [[h0 - .3, v + e * .5, 17.7], [h1, v + e * .5, 17.7], [h1, w, 19.7], [h0 - .3, w, 19.7]], '#45464c', SURF.SLATE); skin(k, upper, 0, upper.L, 19.7, 21.5, '#a88f82', SURF.COPPER);
    if (!far) { slab(k, upper, -.1, upper.L, 0, .18, 21.25, 21.6, '#6a3a30'); slab(k, upper, 0, upper.L, 0, .12, 19.7, 19.92, '#c9c2b6'); }
  }
  k.cap(ring(h0, h1, 22.8, 27.4), 21.5, '#3b3536');
  for (const [u, g] of [[h0, -1], [h1, 1]]) { end(k, u, g, [[22, 15.2], [28.2, 15.2], [28.2, 17.8], [27.4, 19.7], [22.8, 19.7], [22, 17.8]], '#5a5654', 0); end(k, u, g, [[22.8, 19.7], [27.4, 19.7], [27.4, 21.5], [22.8, 21.5]], '#8c7468', 0); }
  const ribs = far ? 0 : 12, w = (h1 - h0) / 12;
  if (far) C.box(k, h0, h1, 23.2, 27, 21.5, 22.3, '#7d4437');
  for (let i = 0; i < ribs; i++) { const u = h0 + w * i, n = near ? 6 : 3, p = j => { const t = j / n * Math.PI; return [u + w / 2 - Math.cos(t) * w * .47, 21.5 + Math.sin(t) * .95]; }; for (let j = 0; j < n; j++) { const [q, r] = [p(j), p(j + 1)]; sheet(k, [[q[0], 23.1, q[1]], [q[0], 27.1, q[1]], [r[0], 27.1, r[1]], [r[0], 23.1, r[1]]], i % 3 ? '#7d4437' : '#8b5344', 0); } for (const [v, g] of [[23.1, -1], [27.1, 1]]) gable(k, v, g, Array.from({ length: n + 1 }, (_, j) => p(j)), '#5c352d', 0); }
  C.box(k, 5.4, 9, 23.4, 26.8, 15.8, 18.2, green); sheet(k, [[5.1, 23.1, 18.2], [9, 23.1, 18.2], [9, 25.1, 19.1], [5.1, 25.1, 19.1]], '#8fb5a4', SURF.COPPER); sheet(k, [[5.1, 27.1, 18.2], [9, 27.1, 18.2], [9, 25.1, 19.1], [5.1, 25.1, 19.1]], '#8fb5a4', SURF.COPPER); end(k, 5.4, -1, [[23.4, 18.2], [26.8, 18.2], [25.1, 19]], green, 0);
}
function grille(k, f, s0, s1) {
  if (k.lod === 2) return;
  const a = s0 + .75, b = s1 - .75; pane(k, f, a, b, 9.35, 10.15, '#40261f', { d: .03 });
  if (k.lod) return;
  for (const [p, q, y, z] of [[a - .25, b + .25, 9.15, 9.35], [a - .25, b + .25, 10.15, 10.35], [a - .25, a, 9.35, 10.15], [b, b + .25, 9.35, 10.15]]) slab(k, f, p, q, 0, .16, y, z, dim, { finish: SURF.BRICK, bottom: true });
  const n = Math.round((b - a) / .42); for (let i = 1; i < n; i++) pane(k, f, a + (b - a) * i / n - .09, a + (b - a) * i / n + .09, 9.35, 10.15, dim, { d: .07 }); for (const y of [9.55, 9.75, 9.95]) pane(k, f, a, b, y - .05, y + .05, dim, { d: .08 });
}
function pavilion(k) {
  const [u0, u1, v0, v1] = PAV, near = !k.lod, far = k.lod === 2, T = 11, G = 9.05;
  const faces = [[C.side([u0, v0], [u0, v1]), 'G11111G'], [C.side([u0, v1], [u1, v1]), '2222A'], [C.side([u1, v1], [u1, v0]), '2.....2'], [C.side([u1, v0], [u0, v0]), 'G222G']];
  for (const [f, kinds] of faces) {
    const n = kinds.length, b = f.L / n;
    skin(k, f, 0, f.L, T, 12.4, brick);
    [...kinds].forEach((kind, i) => {
      const s = b * i, e = s + b, c = s + b / 2, door = kind === 'G' || kind === '1';
      if (far) { skin(k, f, s, e, 0, T, brick); if (kind !== '.') skin(k, f, s + .9, e - .9, door ? 0 : 1, 9, red, 0, .05); return; }
      if (kind === '.') { skin(k, f, s, e, 0, T, brick); grille(k, f, s, e); return; }
      const rim = { w: .34, out: .13, colour: dim };
      if (door) {
        const w = b - 1.5; opening(k, f, s, e, 0, 7.2, { a: c - w / 2, b: c + w / 2, top: 6.5, depth: .55, colour: brick, finish: SURF.BRICK, back: red });
        if (near) { const a = c - w / 2, m = w / 4, d = -.5; for (let q = 0; q < 4; q++) { pane(k, f, a + m * q + .1, a + m * (q + 1) - .1, .25, 3.1, deep, { d }); pane(k, f, a + m * q + .18, a + m * (q + 1) - .18, .35, 3, red, { d: d + .02 }); } pane(k, f, a, a + w, 3.35, 3.5, deep, { d }); pane(k, f, c - .03, c + .03, 0, 6.5, '#4c2229', { d: d + .03 }); for (const q of [1, 3]) pane(k, f, a + m * q - .03, a + m * q + .03, 3.5, 6.5, deep, { d }); }
        slab(k, f, c - w / 2 - .3, c + w / 2 + .3, 0, .2, 6.5, 7.15, cream, { bottom: true });
        if (kind === 'G') archway(k, f, s, e, 7.2, T, { w: b - 2.1, spring: 7.6, sill: 7.2, depth: .45, colour: brick, finish: SURF.BRICK, seg: 12, fill: boards, rim: { w: .6, out: .14, colour: dim } });
        else for (const [p, q] of [[s, c], [c, e]]) archway(k, f, p, q, 7.2, G, { w: 1.35, spring: 7.85, sill: 7.25, depth: .4, colour: brick, finish: SURF.BRICK, seg: 8, fill: boards, rim, c: (p + q) / 2 + (p === s ? .22 : -.22) });
      } else if (kind === 'A') archway(k, f, s, e, 0, T, { w: b - 2, spring: 7, sill: 0, depth: .9, colour: brick, finish: SURF.BRICK, seg: 14, fill: shade, rim: { w: .6, out: .14, colour: dim } });
      else for (const [p, q] of [[s, c], [c, e]]) { const m = (p + q) / 2 + (p === s ? .22 : -.22); archway(k, f, p, q, 0, G, { w: 1.65, spring: 7.7, sill: 1.1, depth: .4, colour: brick, finish: SURF.BRICK, seg: 8, fill: boards, rim, c: m }); if (near) { slab(k, f, m - 1, m + 1, 0, .16, .92, 1.1, stone); pane(k, f, m - .03, m + .03, 1.1, 8.45, deep, { d: -.37 }); for (const y of [3.6, 6.1]) pane(k, f, m - .82, m + .82, y - .05, y + .05, deep, { d: -.37 }); } }
      if (kind === '1' || kind === '2') { skin(k, f, s, e, G, T, brick); grille(k, f, s, e); }
    });
    if (far) continue;
    for (let i = 0; i <= n; i++) {
      const s = Math.min(f.L - .55, Math.max(.55, b * i)), yellow = kinds.includes('1') && i > 0 && i < n;
      slab(k, f, s - .5, s + .5, 0, .38, 1.9, 10.7, brick, { finish: SURF.BRICK }); slab(k, f, s - .62, s + .62, 0, .5, 0, 1.65, yellow ? '#8f7d4c' : '#a29a8b', { finish: SURF.ASHLAR }); slab(k, f, s - .7, s + .7, 0, .58, 1.65, 1.9, stone);
      slab(k, f, s - .62, s + .62, 0, .48, 10.7, 11, dim, { finish: SURF.BRICK, bottom: near });
      if (near && (i === 0 || i === n || i === n >> 1)) { const q = s + .75; for (const [p, r] of [[[q, .8, 12.3], [q, .3, 11]], [[q, .3, 11], [q, .3, 2.2]], [[q, .3, 2.2], [q, .6, 1.8]], [[q, .6, 1.8], [q, .6, .15]]]) beam(k, xyz(f, ...p), xyz(f, ...r), .13, '#8c918e'); }
    }
    if (near) for (let i = 0, m = Math.round(f.L / .8); i < m; i++) { const s = f.L * (i + .5) / m; slab(k, f, s - .16, s + .16, 0, .52, 11.55, 11.9, brick, { finish: SURF.BRICK, bottom: true }); }
  }
  const wall = ring(u0, u1, v0, v1);
  k.sweep(wall, 12.45, [[0, -1.45], [.14, -1.45], [.14, -1.2], [.32, -1.1], [.32, -.92], [0, -.92]], dim, { finish: SURF.BRICK }); k.sweep(wall, 12.45, [[0, -.54], [.56, -.54], [.56, -.38], [.74, -.28], [.74, -.08], [0, -.08]], brick, { finish: SURF.BRICK });
  const e = 1, a = 12.5, top = 20.6, m = (u0 + u1) / 2, p = [m, 21.8, top], q = [m, 27.6, top], slate = '#6c6f73', A = [u0 - e, v0 - e, a], B = [u1 + e, v0 - e, a], D = [u1 + e, v1 + e, a], E = [u0 - e, v1 + e, a];
  sheet(k, [A, E, q, p], slate, SURF.SLATE); sheet(k, [B, D, q, p], slate, SURF.SLATE); sheet(k, [E, D, q], slate, SURF.SLATE); sheet(k, [A, B, p], slate, SURF.SLATE);
  if (far) return;
  const lip = inset(wall, -e); k.sweep(lip, a, [[-.8, -.1], [-.1, -.28], [.16, -.2], [.16, .06], [0, .06]], '#5f7f74');
  for (const [s, t] of [[A, p], [B, p], [D, q], [E, q], [p, q]]) beam(k, C.P(...s), C.P(...t), .3, green);
  vent(k, m, 22.2, 20.4); vent(k, m, 27.2, 20.4); stack(k, m + 1.5, 14, 16.2, .85);
}
function link(k) {
  const [u0, u1, v0, v1] = LINK, m = 24.7, y = 5.6, f = C.side([u0, v1], [u1, v1]), g = C.side([u1, v0], [u0, v0]), slate = '#4a4b50';
  skin(k, f, 0, f.L, 0, y, brick); skin(k, g, 0, g.L, 0, y, brick);
  sheet(k, [[u0, v0 - .4, y], [u1, v0 - .4, y], [u1, m, 9.8], [u0, m, 9.8]], slate, SURF.SLATE); sheet(k, [[u0, v1 + .4, y], [u1, v1 + .4, y], [u1, m, 9.8], [u0, m, 9.8]], slate, SURF.SLATE);
  if (k.lod === 2) return;
  for (const [v, e] of [[19.4, -1], [30.2, 1]]) { const w = e < 0 ? C.side([u1, v], [u0, v]) : C.side([u0, v], [u1, v]); skin(k, w, 0, w.L, 8.2, 9.9, '#5b5c5f', 0); sheet(k, [[u0, v + e * .3, 9.8], [u1, v + e * .3, 9.8], [u1, m, 11.2], [u0, m, 11.2]], slate, SURF.SLATE); }
  vent(k, -3.4, 21.6, 10.2);
  for (const w of [f, g]) {
    slab(k, w, 0, w.L, 0, .3, y - .35, y + .05, green, { bottom: true }); slab(k, w, 0, w.L, 0, .16, 0, .7, stone, { finish: SURF.ASHLAR });
    const c = w.L / 2; pane(k, w, c - .75, c + .75, .16, 3, red, { d: .05 }); slab(k, w, c - 1, c - .75, 0, .22, .7, 3, '#cfc9ba'); slab(k, w, c + .75, c + 1, 0, .22, .7, 3, '#cfc9ba'); slab(k, w, c - 1.25, c + 1.25, 0, .6, 3, 3.35, '#cfc9ba', { bottom: true }); slab(k, w, c - .9, c + .9, 0, .5, 0, .16, stone);
    const N = [w.n[0], 0, w.n[1]]; k.poly(Array.from({ length: 9 }, (_, i) => xyz(w, c - Math.cos(i * Math.PI / 8) * 1.1, .45, 3.35 + Math.sin(i * Math.PI / 8) * .65)), '#cfc9ba', 0, N);
    for (const s of [c - 2.2, c + 2.2]) { pane(k, w, s - .5, s + .5, 1.4, 3.4, dark, { d: .05 }); slab(k, w, s - .65, s + .65, 0, .14, 1.22, 1.4, stone); slab(k, w, s - .65, s + .65, 0, .12, 3.4, 3.65, stone); }
  }
}
export const chainForge = [
  { name: 'Chain Forge', home: HOME, outline: [ring(-.2, U, .2, V), ring(46.3, 64.3, 41, 42.6), ring(...PAV), ring(...LINK)], height: 22.5, wide: true, ghost: true, error: [.12, .7, 3], build: k => { forge(k); pavilion(k); link(k); } }
];

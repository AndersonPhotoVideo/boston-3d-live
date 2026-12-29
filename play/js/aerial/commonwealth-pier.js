import { SURF, PROFILE } from './kit.js';
import { plan, slab, pane, face, letters, flag } from './shop-parts.js';
import { archway } from './arch-parts.js';

const p = plan([380.8, 19.6], [.4851, -.8745], [-.8745, -.4851]);
const V0 = 8, V1 = 116, MID = 62, FRONT = 13, UP = 19, BACK = 38, END = 334;
const stone = '#aca493', trim = '#bdb5a4', shade = '#978f7f', panel = '#a59d8d', post = '#dcd8cd', roof = '#d3d4d1', glass = '#33454f';
const TERRACE = 8.2, TOP = 17.6, EAVE = 13.4, DECK = 8.4;
const pane_ = { wall: '#3c4346', glass, refl: .45, bay: 1.9, floor: 3.4, win: [.92, .9], recess: .06, bars: [0, 0], metal: .5 };
const rect = (u0, u1, v0, v1) => [p.at(u0, v0), p.at(u1, v0), p.at(u1, v1), p.at(u0, v1)];
const triple = (k, f, s, y, h) => { for (const d of [-1.35, 0, 1.35]) { pane(k, f, s + d - .46, s + d + .46, y, y + h, '#2f3c44', { d: .03 }); if (!k.lod) { slab(k, f, s + d - .46, s + d + .46, 0, .08, y + h * .68, y + h * .68 + .08, '#8d8f88'); slab(k, f, s + d - .56, s + d + .56, 0, .14, y - .16, y, trim); } } if (!k.lod) slab(k, f, s - 1.95, s + 1.95, 0, .12, y + h, y + h + .22, trim); };

function headhouse(k) {
  const lower = p.side([FRONT, V1], [FRONT, V0]), upper = p.side([UP, V1], [UP, V0]), n = 11, w = lower.L / n;
  const F = lower.n[0] * p.dir(-1, 0)[0] + lower.n[1] * p.dir(-1, 0)[1] > 0 ? lower : p.side([FRONT, V0], [FRONT, V1]);
  const G = F === lower ? upper : p.side([UP, V0], [UP, V1]);
  k.prism(rect(FRONT + 2.6, UP, V0 + .8, V1 - .8), 0, TERRACE - .1, '#4c4a45', false);
  k.cap(rect(FRONT, UP, V0, V1), TERRACE, '#8f8a80', SURF.PAVING);
  for (let i = 0; i < n; i++) {
    const open = i % 2 === 1, s = i * w, c = s + w / 2;
    archway(k, F, s, s + w, 0, TERRACE, { w: 7.3, spring: 4.1, rise: 2.5, depth: open ? 2.4 : .5, colour: stone, finish: SURF.LIMESTONE, seg: 10, fill: open ? { ...pane_, wall: '#23272a', glass: '#1b242a', refl: .15 } : pane_, soffit: shade });
    if (k.lod < 2) slab(k, F, s - .32, s + .32, 0, .3, 0, 7, trim, { finish: SURF.LIMESTONE });
    if (!open && k.lod < 2) {
      const m = k.lod ? 3 : 7, P = (t, d) => { const a = Math.PI * t; return [...F.at(c - Math.cos(a) * 2.7, d), 3.15 + Math.sin(a) * .85]; };
      for (let j = 0; j < m; j++) { const [a, b] = [j / m, (j + 1) / m], q = [P(a, 0), P(b, 0), P(b, 1.9), P(a, 1.9)].map(([x, z, y]) => [x, y, z]), o = Math.PI * (a + b) / 2; k.poly(q, '#8c4a33', 0, [-F.u[0] * Math.cos(o), Math.sin(o) + .3, -F.u[1] * Math.cos(o)]); k.poly(q.map(([x, y, z]) => [x, y - .06, z]), '#4d2f25', 0, [F.u[0] * Math.cos(o), -Math.sin(o) - .3, F.u[1] * Math.cos(o)]); }
      if (!k.lod) for (const t of [-1.1, 1.1]) slab(k, F, c + t - .06, c + t + .06, -.45, -.3, 0, 3, '#d5d2c8');
    }
    if (!k.lod && i) slab(k, F, s - .42, s + .42, .42, .48, 3.4, 6.7, '#23457a');
  }
  slab(k, F, F.L - .32, F.L, 0, .3, 0, 7, trim, { finish: SURF.LIMESTONE });
  slab(k, F, -.2, F.L + .2, -.5, .34, TERRACE - .5, TERRACE + 1, trim, { finish: SURF.LIMESTONE, bottom: true });
  for (const [a, b] of [[[UP, V0], [FRONT, V0]], [[FRONT, V1], [UP, V1]]]) { let f = p.side(a, b); const o = p.dir(0, a[1] === V0 ? -1 : 1); if (f.n[0] * o[0] + f.n[1] * o[1] < 0) f = p.side(b, a); archway(k, f, 0, f.L, 0, TERRACE, { w: 4.6, spring: 4.1, rise: 2, depth: .4, colour: stone, finish: SURF.LIMESTONE, seg: 8, fill: pane_, soffit: shade }); slab(k, f, 0, f.L, -.4, .3, TERRACE - .5, TERRACE + 1, trim, { finish: SURF.LIMESTONE, bottom: true }); }
  const body = rect(UP + 1.1, BACK, V0 + .02, V1 - .02);
  k.prism(body, 0, TOP, { blank: true, wall: stone, finish: SURF.LIMESTONE }, false);
  k.cap(rect(UP, BACK, V0, V1), TOP, '#8d8b84');
  const HALF = F.L / 2, wing = 11, gate = 9.4, bay = (HALF - wing - gate) / 3, base = TERRACE;
  for (const g of [-1, 1]) {
    const at = (a, b) => g < 0 ? [HALF - b, HALF - a] : [HALF + a, HALF + b];
    const [e0, e1] = at(HALF - wing, HALF);
    pane(k, G, e0, e1, base, TOP, stone, { d: 0, finish: SURF.LIMESTONE });
    for (const [y, h] of [[base + 1.9, 2.3], [base + 5.3, 2.9]]) triple(k, G, (e0 + e1) / 2, y, h);
    for (let i = 0; i < 3; i++) { const [a, b] = at(gate + i * bay, gate + (i + 1) * bay); archway(k, G, a, b, base, TOP, { w: 7, sill: base + 1.2, spring: base + 4, rise: 3.5, depth: 1, colour: stone, finish: SURF.LIMESTONE, seg: 12, fill: pane_, soffit: shade, rim: { w: .75, out: .14, colour: trim } }); }
    const [q0, q1] = at(6.6, gate); pane(k, G, q0, q1, base, TOP, stone, { d: 0, finish: SURF.LIMESTONE });
  }
  archway(k, G, HALF - 6.6, HALF + 6.6, base, TOP, { w: 7, spring: base + 4, rise: 3.5, depth: 1.05, colour: stone, finish: SURF.LIMESTONE, seg: 12, fill: { ...pane_, wall: '#23272a' }, soffit: shade, rim: { w: .8, out: .2, colour: trim } });
  for (const v of [[UP, UP + 1.2]]) for (const t of [V0, V1]) { let f = p.side([v[0], t], [v[1], t]); const o = p.dir(0, t === V0 ? -1 : 1); if (f.n[0] * o[0] + f.n[1] * o[1] < 0) f = p.side([v[1], t], [v[0], t]); pane(k, f, 0, f.L, 0, TOP, stone, { d: 0, finish: SURF.LIMESTONE }); }
  if (k.lod < 2) for (const t of [V0, V1]) {
    const o = p.dir(0, t === V0 ? -1 : 1), v = t === V0 ? t + .02 : t - .02;
    let f = p.side([UP + 1.2, v], [BACK, v]); if (f.n[0] * o[0] + f.n[1] * o[1] < 0) f = p.side([BACK, v], [UP + 1.2, v]);
    for (let i = 0; i < 4; i++) for (const [y, h] of [[1.7, 2.6], [base - 2.4, 2.2], [base + 1.9, 2.3], [base + 5.3, 2.9]]) triple(k, f, (i + .5) * f.L / 4, y, h);
    slab(k, f, 0, f.L, 0, .22, TERRACE + .2, TERRACE + .7, trim, { finish: SURF.LIMESTONE, bottom: true });
  }
  for (const g of [-1, 1]) for (const d of [5.2, 8]) {
    const [x, z] = G.at(HALF + g * d, .95);
    if (k.lod === 2) { k.box(x, z, 1.3, 1.3, base, TOP - .2, trim, { rot: G.rot }); continue; }
    k.box(x, z, 1.7, 1.7, base, base + 1.1, trim, { rot: G.rot, finish: SURF.LIMESTONE });
    k.cyl(x, z, .68, .6, base + 1.1, TOP - 1, trim, { seg: 12, finish: SURF.LIMESTONE });
    k.box(x, z, 1.7, 1.7, TOP - 1, TOP - .2, trim, { rot: G.rot, finish: SURF.LIMESTONE });
  }
  slab(k, G, HALF - 9.4, HALF + 9.4, -1.5, 1.9, TOP - .2, TOP + 1.1, trim, { finish: SURF.LIMESTONE, bottom: true });
  slab(k, G, HALF - 8.8, HALF + 8.8, -1.2, 1.3, TOP + 1.1, TOP + 3.7, stone, { finish: SURF.LIMESTONE });
  slab(k, G, HALF - 9.1, HALF + 9.1, -1.4, 1.55, TOP + 3.7, TOP + 4.15, trim, { finish: SURF.LIMESTONE, bottom: true });
  if (k.lod < 2) {
    face(k, G, HALF, TOP + .46, 1.94, 15, 1, letters('COMMONWEALTH PIER', '#5a5348', { font: '700 # Georgia, serif', stretch: 2 }));
    k.sweep(rect(UP, BACK, V0, V1), TOP, PROFILE.cornice, trim, { finish: SURF.LIMESTONE });
    for (const g of [-1, 1]) slab(k, G, HALF + g * 7.9 - 1, HALF + g * 7.9 + 1, 1.3, 1.5, TOP + 1.6, TOP + 3.3, trim);
  }
  for (const g of [-1, 1]) { const [x, z] = G.at(HALF + g * 6.6, 1.2); if (k.lod < 2) { k.cyl(x, z, .12, .07, TOP + 1.1, TOP + 13, '#d9dad6', { seg: 6 }); flag(k, G, HALF + g * 6.6, 1.25, TOP + 12.6, 2, 3.2); } }
}

function shed(k, v0, v1, far) {
  const mid = (v0 + v1) / 2, r = rect(BACK, END, v0, v1);
  const skin = { wall: panel, finish: SURF.CONCRETE, glass: '#3a4a51', refl: .35, bay: 6.17, floor: EAVE / 2, win: [.88, .3], recess: .12, bars: [3, 0], metal: .1 };
  k.prism(r, 0, EAVE, skin, { floor: roof, wall: post, height: .7, thick: .5 });
  k.prism(rect(BACK + 10, END - 10, mid - 6, mid + 6), EAVE, EAVE + 2.9, { wall: '#c6c5be', glass: '#4b5a61', refl: .35, bay: 6, floor: 2.9, win: [.86, .5], recess: .08, bars: [2, 0], metal: .2 }, '#dcddda');
  const out = p.dir(0, far ? 1 : -1), v = far ? v1 : v0;
  let f = p.side([BACK, v], [END, v]); if (f.n[0] * out[0] + f.n[1] * out[1] < 0) f = p.side([END, v], [BACK, v]);
  k.fins(f.a, f.b, 0, EAVE + .7, { every: k.lod ? 12.33 : 6.17, w: .7, out: .45, colour: post });
  if (k.lod < 2) {
    slab(k, f, 0, f.L, 0, .3, EAVE / 2 - .25, EAVE / 2 + .1, post); slab(k, f, 0, f.L, 0, .55, EAVE + .1, EAVE + .75, post, { bottom: true });
    const e = f;
    if (!k.lod) for (let s = 9.3; s < e.L - 6; s += 24.7) { pane(k, e, s - 2, s + 2, 0, 4.2, '#4a5357', { d: .06 }); slab(k, e, s - 2.4, s + 2.4, .05, 1.5, 4.2, 4.45, '#2f3d47', { bottom: true }); }
  }
}
function pier(k) {
  headhouse(k);
  shed(k, V0, 47, false); shed(k, 77, V1, true);
  k.prism(rect(BACK, END - 26, 47, 77), 0, DECK, '#77736b', false);
  k.cap(rect(BACK, END - 26, 47, 77), DECK, '#98938a', SURF.PAVING);
  for (const [a, b] of [[47, 53.5], [70.5, 77]]) k.prism(rect(BACK + 4, END - 30, a, b), DECK, DECK + 3.6, { wall: '#83786a', glass: '#36454d', refl: .4, bay: 5, floor: 3.6, win: [.9, .66], recess: .15, bars: [3, 0], metal: .2 }, '#6a6f72');
  if (!k.lod) for (let u = BACK + 14; u < END - 40; u += 26) for (const v of [56, 68]) { const [x, z] = p.at(u, v); k.cyl(x, z, .3, .3, DECK, DECK + 7.5, '#cdc7b6', { seg: 8 }); }
}
export const commonwealthPier = [{
  name: 'Commonwealth Pier', home: 'seaport', outline: [rect(FRONT, END, V0, V1)], height: 31, wide: true, ghost: true, error: [.15, .8, 3], build: pier,
}];

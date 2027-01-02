import { SURF, tidy } from './kit.js';
import { frame, quad, tone } from './cambridge-parts.js';
import { cut } from './causeway-parts.js';
import { slab, beam, cornice, flatRoof, coat } from './nashua-materials.js';
import { letters } from './sign-letters.js';
import { JAIL, WEST, EAST, GYM, LOW, PORCH, BAY, RECESS, HIP, RIDGE } from './nashua-rings.js';

export const BRICK = '#9a5948', PALE = '#cfc6b8', ROOF = '#e3e2dd', STONE = '#b3aaa0', DARK = '#2f363b', STEEL = '#a9afb1', WHITE = '#e4e6e3';
const H = 23.4, BASE = 3.4, FLOOR = (H - BASE) / 6, GLASS = '#3c5563', INNER = '#6d665f';
export const sides = ring => tidy(ring).map((p, i, r) => frame(p, r[(i + 1) % r.length]));
const lid = (k, ring, y, colour) => flatRoof(k, ring, y, colour, { wall: BRICK, finish: SURF.BRICK });
export const FRONT = () => frame([-254, 116], [-289.3, 136.9]);
export const DECK = 1.05;

const inside = (x, z, ring) => { let hit = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) hit = !hit; } return hit; };
const outer = f => { const [x, z] = f.p(f.L / 2, .6); return !inside(x, z, JAIL); };

export function splay(k, f, t, y, w, h, m, out, colour, flat = k.lod > 0) {
  if (flat) return k.wall(f.p(t - w / 2 - m, .05), f.p(t + w / 2 + m, .05), y - h / 2 - m, y + h / 2 + m, { wall: colour, finish: SURF.GRANITE, glass: GLASS, refl: .34, bay: w + m * 2, floor: h + m * 2, win: [w / (w + m * 2), h / (h + m * 2)], recess: .2, bars: [0, 0] });
  const P = f.at, a = t - w / 2, b = t + w / 2, c = y - h / 2, d = y + h / 2, n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], A = tone(k, colour, 1.02), B = tone(k, colour, .68);
  quad(k, [P(a - m, out, c - m), P(a, .015, c), P(a, .015, d), P(a - m, out, d + m)], [A, B, B, A], [n[0] * .8 + u[0] * .5, 0, n[2] * .8 + u[2] * .5], SURF.GRANITE);
  quad(k, [P(b, .015, c), P(b + m, out, c - m), P(b + m, out, d + m), P(b, .015, d)], [B, A, A, B], [n[0] * .8 - u[0] * .5, 0, n[2] * .8 - u[2] * .5], SURF.GRANITE);
  quad(k, [P(a - m, out, c - m), P(b + m, out, c - m), P(b, .015, c), P(a, .015, c)], [A, A, B, B], [n[0] * .7, .7, n[2] * .7], SURF.GRANITE);
  quad(k, [P(a, .015, d), P(b, .015, d), P(b + m, out, d + m), P(a - m, out, d + m)], [B, B, A, A], [n[0] * .7, -.7, n[2] * .7], SURF.GRANITE);
  const E = tone(k, colour, .85);
  quad(k, [P(a - m, 0, c - m), P(a - m, out, c - m), P(a - m, out, d + m), P(a - m, 0, d + m)], [E], u.map(q => -q), SURF.GRANITE);
  quad(k, [P(b + m, out, c - m), P(b + m, 0, c - m), P(b + m, 0, d + m), P(b + m, out, d + m)], [E], u, SURF.GRANITE);
  quad(k, [P(a - m, 0, c - m), P(b + m, 0, c - m), P(b + m, out, c - m), P(a - m, out, c - m)], [tone(k, colour, .4)], [0, -1, 0], SURF.GRANITE);
}

const count = (L, bay) => Math.max(1, Math.round(L / bay));
function cells(k, ring) {
  const spec = { wall: BRICK, finish: SURF.BRICK, glass: GLASS, refl: .34, floor: FLOOR, recess: .16, bars: [0, 0] };
  const open = new Map();
  for (const f of sides(ring)) {
    const n = count(f.L, 2.9), bay = f.L / n, clear = f.L > 2.2 && outer(f);
    open.set(f, clear && n);
    k.wall(f.a, f.b, BASE, H, clear ? { ...spec, bay, win: [1.12 / bay, 1.46 / FLOOR] } : { wall: BRICK, finish: SURF.BRICK, blank: true }, 0, 3);
    k.wall(f.a, f.b, 0, BASE, clear ? { wall: STONE, finish: SURF.GRANITE, glass: '#33393a', refl: .12, bay, floor: BASE, win: [.62, .46], recess: .12, bars: [0, 7] } : { wall: STONE, finish: SURF.GRANITE, blank: true }, 0, 5);
  }
  lid(k, ring, H, ROOF);
  if (k.lod > 1) return;
  for (const [f, n] of open) {
    if (!outer(f) || f.L < 1) continue;
    const north = f.n[1] < .35, bottom = !k.lod;
    if (north || bottom) slab(k, f, -.1, f.L + .1, BASE - .28, BASE + .14, 0, .14, STONE, { finish: SURF.GRANITE, left: false, right: false, bottom });
    if (north || bottom) slab(k, f, -.06, f.L + .06, H - FLOOR - .12, H - FLOOR + .16, 0, .08, PALE, { left: false, right: false, bottom });
    slab(k, f, -.2, f.L + .2, H + .42, H + .93, 0, .22, PALE, { lo: .9, bottom });
    if (!k.lod && north) slab(k, f, -.1, f.L + .1, H + .1, H + .3, 0, .1, PALE, { left: false, right: false });
    if (!n) continue;
    for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) if (!k.lod || north) splay(k, f, f.L * (i + .5) / n, BASE + (j + .5) * FLOOR, 1.12, 1.46, k.lod ? .24 : .27, .13, STONE, k.lod > 0 || !north);
    if (!k.lod && north) for (let i = 1; i < n; i++) slab(k, f, f.L * i / n - .09, f.L * i / n + .09, BASE + .3, H - FLOOR - .2, 0, .05, tint, { finish: SURF.BRICK, bottom: false, top: false });
  }
}
const tint = '#8d4f40';

function corner(k, ring) {
  const spec = { wall: BRICK, finish: SURF.BRICK, glass: GLASS, refl: .34, floor: 3.35, recess: .16, bars: [0, 0] }, all = sides(ring), on = all.map(f => outer(f) && f.L > 2.2), G = { finish: SURF.GRANITE }, deep = 1.7, low = .35, high = 6.64;
  const miter = (f, g) => { const c = f.u[0] * g.u[0] + f.u[1] * g.u[1], s = Math.abs(f.u[0] * g.u[1] - f.u[1] * g.u[0]) || 1, turn = f.n[0] * g.u[0] + f.n[1] * g.u[1]; return -Math.sign(turn) * deep * (1 - c) / s; };
  all.forEach((f, i) => {
    const n = count(f.L, 3), bay = f.L / n, p = (i + all.length - 1) % all.length, q = (i + 1) % all.length;
    if (!on[i]) { k.wall(f.a, f.b, 0, 14.6, { wall: BRICK, finish: SURF.BRICK, blank: true }, 0, 3); return; }
    const glazed = { wall: INNER, finish: SURF.GRANITE, glass: '#4d7480', refl: .42, floor: 3.1, win: [.8, .6], recess: .14, bars: [1, 0] };
    if (k.lod > 1) k.wall(f.a, f.b, 0, 7.9, { ...glazed, wall: STONE, bay, floor: 3.95 }, 0, 2);
    else {
      const a = on[p] ? miter(all[p], f) : 0, b = f.L - (on[q] ? miter(f, all[q]) : 0), flat = (y, c, d, up) => quad(k, [f.at(a, -deep, y), f.at(b, -deep, y), f.at(f.L, 0, y), f.at(0, 0, y)], [tone(k, STONE, c), tone(k, STONE, c), tone(k, STONE, d), tone(k, STONE, d)], [0, up, 0], SURF.GRANITE);
      k.wall(f.p(a, -deep), f.p(b, -deep), low, low + 6.2, { ...glazed, bay: (b - a) / 2 }, 0, 2); flat(high, .55, .8, -1); flat(low, .6, 1, 1);
      slab(k, f, 0, f.L, 0, low, -.2, .04, STONE, { ...G, left: false, right: false, bottom: false });
      for (const t of on[p] ? [f.L - .42] : [.42, f.L - .42]) k.box(...f.p(t, -.42), .84, .84, low, high, STONE, { rot: Math.atan2(f.u[1], f.u[0]), ...G, top: false });
    }
    k.wall(f.a, f.b, 7.9, 14.6, { ...spec, bay, win: [1.2 / bay, 1.5 / 3.35] }, 0, 7);
    if (k.lod > 1) return;
    slab(k, f, -.05, f.L + .05, 6.6, 7.9, 0, .16, STONE, G); slab(k, f, 0, f.L, 11.05, 11.4, 0, .1, STONE, { ...G, left: false, right: false });
    cornice(k, f, 15.5, PALE, { h: .9, out: .3 });
    for (let j = 0; j < n; j++) for (const y of [9.575, 12.925]) splay(k, f, f.L * (j + .5) / n, y, 1.2, 1.5, .3, .14, STONE);
  });
  lid(k, ring, 14.6, ROOF);
}

function disc(k, f, t, y, r, o, colour, finish = coat(colour)) {
  const m = k.lod ? 12 : 24;
  quad(k, Array.from({ length: m }, (_, i) => { const a = i / m * 6.2832; return f.at(t + Math.cos(a) * r, o, y + Math.sin(a) * r); }), [tone(k, colour)], [f.n[0], 0, f.n[1]], finish);
}

function seal(k, f, t, y, r, o) {
  disc(k, f, t, y, r, o, '#c9c3b8'); disc(k, f, t, y, r * .86, o + .03, '#6f6a63'); disc(k, f, t, y, r * .62, o + .06, '#d8d2c6');
  if (k.lod) return;
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, c = Math.cos(a) * r * .74, s = Math.sin(a) * r * .74; slab(k, f, t + c - .035, t + c + .035, y + s - .035, y + s + .035, o + .03, o + .07, '#e6e0d3', { bottom: false }); }
  slab(k, f, t - r * .08, t + r * .08, y - r * .42, y + r * .46, o + .05, o + .1, '#6f6a63'); slab(k, f, t - r * .36, t + r * .36, y + r * .12, y + r * .24, o + .05, o + .1, '#6f6a63');
  for (const s of [-1, 1]) slab(k, f, t + s * r * .3 - .07, t + s * r * .3 + .07, y - r * .1, y + r * .12, o + .05, o + .1, '#6f6a63');
}

function entrance(k) {
  const f = FRONT(), L = f.L, b = L / 9, near = !k.lod, S = (...a) => slab(k, f, ...a), G = { finish: SURF.GRANITE }, back = -4.4, line = i => i * b;
  const q = (t0, o0, t1, o1, y, c, down) => quad(k, [f.at(t0, o0, y), f.at(t1, o0, y), f.at(t1, o1, y), f.at(t0, o1, y)], c, [0, down ? -1 : 1, 0], SURF.GRANITE);
  const wall = { wall: INNER, finish: SURF.GRANITE, glass: '#4d7480', refl: .42, bay: b, floor: 2.9, win: [.7, .56], recess: .14, bars: [2, 0] }, W = (t0, t1, y0, y1, o, s) => k.wall(f.p(t0, o), f.p(t1, o), y0, y1, s, 0, 4);
  W(0, 3 * b, DECK, 7.9, back, wall); W(6 * b, 7 * b, DECK, 7.9, back, wall); W(8 * b, L, DECK, 7.9, back, wall); W(7 * b, 8 * b, DECK, DECK + 2.9, back, { ...wall, win: [0, 0], bars: [0, 0] }); W(7 * b, 8 * b, DECK + 2.9, 7.9, back, wall);
  W(3 * b, 6 * b, DECK, 7.9, back + .5, { wall: '#3a4145', finish: SURF.IRON, glass: '#4f7580', refl: .46, bay: 1.52, floor: 2.28, win: [.94, .95], recess: .05, bars: [0, 0], metal: .3 });
  for (const e of [3, 6]) S(line(e) - .35, line(e) + .35, DECK, 7.9, back, back + .8, STONE, { ...G, top: false });
  q(0, back, L, 0, DECK, [tone(k, '#a59e95', .62), tone(k, '#a59e95', .62), tone(k, '#a59e95', 1.04), tone(k, '#a59e95', 1.04)]); S(0, L, 0, DECK, -.2, 0, STONE, { ...G, top: false });
  q(0, back, L, 0, 6.75, [tone(k, '#8f877e', .6), tone(k, '#8f877e', .6), tone(k, '#8f877e', .85), tone(k, '#8f877e', .85)], true);
  for (const i of [0, 2, 3, 4, 5, 6, 7, 9]) {
    const c = Math.min(L - .48, Math.max(.48, line(i)));
    S(c - .46, c + .46, DECK, 6.7, -1.0, -.08, STONE, { ...G, rear: true, top: false, bottom: false, lo: .86 }); if (near) S(c - .54, c + .54, DECK, DECK + .32, -1.08, 0, STONE, { ...G, rear: true, bottom: false });
    if (near && i) beam(k, f.at(c, -.5, 6.95), f.at(c, back, 6.95), .5, '#9b938a', { finish: SURF.GRANITE });
  }
  if (near) for (const i of [1, 8]) S(line(i) - .22, line(i) + .22, DECK, 6.75, back, back + .45, STONE, { ...G, top: false });
  S(-.1, L + .1, 6.65, 7.9, -1.1, .12, STONE, { ...G, rear: true, lo: .9 }); S(-.1, L + .1, 7.72, 7.94, -.2, .24, STONE, G);
  if (near) for (const i of [3, 4, 5, 6]) { S(line(i) - .09, line(i) + .09, 6.95, 7.6, .12, .28, '#f4ead2', {}); S(line(i) - .12, line(i) + .12, 6.88, 6.95, .12, .31, '#3b4043', {}); S(line(i) - .12, line(i) + .12, 7.6, 7.67, .12, .31, '#3b4043', {}); }
  if (near) { const d = f.L / 2; for (const t of [d - 1.9, d, d + 1.9]) { S(t - .92, t + .92, DECK, 3.32, back + .5, back + .54, '#22282b', { top: false, bottom: false }); k.wall(f.p(t - .88, back + .56), f.p(t + .88, back + .56), DECK, 3.28, { wall: '#22282b', finish: SURF.IRON, glass: '#55747d', refl: .46, bay: .88, floor: 2.23, win: [.82, .88], recess: .04, bars: [0, 0], fit: false }, 0, 9); for (const g of [-.1, .1]) S(t + g - .025, t + g + .025, DECK + .75, DECK + 1.55, back + .6, back + .65, STEEL); } S(d - 3.4, d + 3.4, 3.35, 3.6, back + .5, back + 1.5, '#3b4247'); }
  if (near) seal(k, f, line(2) + b * .34, 3.1, .85, back + .02);
  if (near || k.mobile) ['SUFFOLK COUNTY', "SHERIFF'S", 'DEPARTMENT'].forEach((text, i) => letters({ k }, f, text, 7.435 * b, 3.74 - i * .7, .49, { o0: back + .02, o1: back + .07, side: '#f3ede0', tile: 'plain', trim: true, weight: .145, squeeze: i ? .72 : .665, curve: near ? 2 : 1 }));

  W(0, L, 7.9, 11.1, -2.6, { wall: '#4a423d', finish: SURF.BRICK, glass: '#2c353a', refl: .25, bay: b, floor: 3.2, win: [.5, .5], recess: .1, bars: [1, 0] });
  q(0, -2.6, L, 0, 7.92, [tone(k, STONE, .5), tone(k, STONE, .5), tone(k, STONE, .95), tone(k, STONE, .95)]); q(0, -2.6, L, 0, 10.85, [tone(k, '#8b8279', .5), tone(k, '#8b8279', .5), tone(k, '#8b8279', .8), tone(k, '#8b8279', .8)], true);
  for (let i = 0; i <= 9; i++) {
    const c = Math.min(L - .5, Math.max(.5, line(i)));
    S(c - .5, c + .5, 8.55, 10.9, -.9, 0, BRICK, { finish: SURF.BRICK, rear: true, top: false, bottom: false }); S(c - .58, c + .58, 7.92, 8.55, -.98, .07, STONE, { ...G, rear: true, bottom: false });
    if (near) { beam(k, f.at(c, -.8, 10.6), f.at(c, -2.6, 10.6), .42, '#a39a8f', { finish: SURF.GRANITE }); }
  }
  S(0, L, 10.8, 11.2, -.9, .08, STONE, { ...G, rear: true });
  const m = 4.5 * b, g = b / 2 - .5;
  S(m - g, m + g, 7.94, 8.75, -.5, .06, STONE, G); S(m - g, m + g, 10.55, 11.45, -.5, .06, STONE, G); for (const s of [-1, 1]) S(m + s * (g + .95) / 2 - (g - .95) / 2, m + s * (g + .95) / 2 + (g - .95) / 2, 8.75, 10.55, -.5, .06, STONE, { ...G, top: false, bottom: false });
  quad(k, [f.at(m - .95, -.45, 8.75), f.at(m + .95, -.45, 8.75), f.at(m + .95, -.45, 10.55), f.at(m - .95, -.45, 10.55)], [tone(k, '#23292c')], [f.n[0], 0, f.n[1]]);

  const cols = Array.from({ length: 9 }, (_, i) => [line(i + .5), 1.45]);
  cut(k, f, { y0: 11.2, y1: 14.6, cols, rows: [{ y: 12.05, h: 1.6 }], colour: BRICK, set: .42, sash: '#8f8a83', glass: '#5d8ea6', refl: .5, bars: [1, 0] });
  for (const [t] of cols) {
    const a = t - .725, c = t + .725;
    S(a - .34, c + .34, 13.65, 13.95, 0, .1, STONE, { ...G, top: near }); S(a - .34, c + .34, 11.72, 12.05, 0, .14, STONE, G); S(a - .34, a, 12.05, 13.65, 0, .1, STONE, { ...G, top: false, bottom: false }); S(c, c + .34, 12.05, 13.65, 0, .1, STONE, { ...G, top: false, bottom: false });
  }
  if (near) for (let i = 1; i < 9; i++) S(line(i) - .09, line(i) + .09, 11.9, 14.0, 0, .07, STONE, { ...G, bottom: false });
  for (const e of [frame([-250.6, 122.2], [-254, 116]), frame([-289.3, 136.9], [-285.6, 143])]) {
    k.wall(e.a, e.b, 7.9, 14.6, { wall: BRICK, finish: SURF.BRICK, glass: GLASS, refl: .34, bay: 3.4, floor: 3.35, win: [.36, .45], recess: .2, bars: [0, 0] }, 0, 6);
    slab(k, e, 0, e.L, 6.65, 7.9, 0, .1, STONE, G); slab(k, e, 0, e.L, 10.95, 11.25, 0, .06, STONE, G); cornice(k, e, 15.5, PALE, { h: .95, out: .42 });
  }
  for (const [e, t0, t1] of [[frame([-289.3, 136.9], [-285.6, 143]), -back, 0], [frame([-250.6, 122.2], [-254, 116]), 0, back]]) { k.wall(e.p(t0, 0), e.p(e.L + t1, 0), 0, 6.7, { wall: INNER, finish: SURF.GRANITE, blank: true }); slab(k, e, t0 ? 0 : e.L + back, t0 || e.L, 0, DECK, -.2, 0, STONE, { ...G, top: false, left: false, right: false }); }
  cornice(k, f, 15.5, PALE, { h: .95, out: .42 });
  lid(k, LOW, 14.6, '#a5a39c');
}

function attic(k) {
  const f = frame([-250.6, 122.2], [-285.6, 143]), L = f.L, m = L / 2, top = 21.9, half = 13.5, peak = 25, o = .06, P = f.at, n = [f.n[0], 0, f.n[1]], S = (...a) => slab(k, f, ...a);
  for (const i of [-1, 0, 1]) { const t = m + i * 6.6; k.wall(f.p(t - 2.5, .03), f.p(t + 2.5, .03), 17.1, 18.9, { wall: '#5b6468', finish: SURF.PAINT, glass: '#5f93ab', refl: .5, bay: 1.25, floor: 1.8, win: [.9, .86], recess: .06, bars: [0, 0], metal: .2 }); S(t - 2.7, t + 2.7, 16.9, 17.1, 0, .14, STONE); S(t - 2.7, t + 2.7, 18.9, 19.15, 0, .12, STONE); }
  if (!k.lod) S(0, L, 19.9, 20.15, 0, .08, STONE, { left: false, right: false });
  quad(k, [P(m - half, o, top - 1.6), P(m + half, o, top - 1.6), P(m + half, o, top), P(m, o, peak), P(m - half, o, top)], [tone(k, BRICK)], n, SURF.BRICK);
  for (const s of [-1, 1]) {
    const A = [m + s * half, top], B = [m, peak], rise = [f.u[0] * -s * -(peak - top), half, f.u[1] * -s * -(peak - top)];
    quad(k, [P(A[0], .16, A[1]), P(B[0], .16, B[1]), P(B[0], .16, B[1] + .34), P(A[0], .16, A[1] + .34)], [tone(k, PALE)], n, SURF.LIMESTONE);
    quad(k, [P(A[0], .16, A[1] + .34), P(B[0], .16, B[1] + .34), P(B[0], -.5, B[1] + .34), P(A[0], -.5, A[1] + .34)], [tone(k, PALE, 1.05)], rise, SURF.LIMESTONE);
    quad(k, [P(A[0], -.3, A[1] + .1), P(B[0], -.3, B[1] + .1), P(B[0], -7.5, B[1] + .1), P(A[0], -7.5, A[1] + .1)], [tone(k, '#7e8990')], rise, SURF.SLATE);
    quad(k, [P(A[0], .16, A[1]), P(B[0], .16, B[1]), P(B[0], 0, B[1]), P(A[0], 0, A[1])], [tone(k, PALE, .4)], [0, -1, 0], SURF.LIMESTONE);
  }
  disc(k, f, m, 22.7, 1.05, .1, STONE, SURF.GRANITE); disc(k, f, m, 22.7, .86, .14, '#7b4638', SURF.BRICK);
}

function trellis(k) {
  const f = frame([-209.3, 120.8], [-212.7, 133.7]), P = f.at, t0 = 2.1, t1 = f.L - .25, n = k.lod ? 2 : 4, bar = (a, b, w) => beam(k, a, b, w, WHITE);
  slab(k, f, t0 - .3, f.L, 0, 3.6, 0, 3.75, STONE, { finish: SURF.GRANITE, right: false });
  k.wall(f.p(t0, 3.78), f.p(t1, 3.78), .5, 3.1, { wall: STONE, finish: SURF.GRANITE, glass: '#4f8378', refl: .42, bay: (t1 - t0) / n, floor: 2.6, win: [.86, .84], recess: .08, bars: [1, 1] });
  for (const [y0, y1, d, back] of [[3.6, 9.2, 3.6, 2.5], [9.2, 14.8, 2.5, 1.35], [14.8, 20.2, 1.35, 0]]) {
    const at = i => t0 + (t1 - t0) * i / n, mid = (y0 + y1) / 2;
    for (let i = 0; i <= n; i++) {
      bar(P(at(i), d, y0), P(at(i), d, y1), .13); if (!k.lod) { bar(P(at(i), d, y1), P(at(i), back, y1), .1); bar(P(at(i), d, mid), P(at(i), 0, mid), .08); }
      if (i < n) { bar(P(at(i), d, i % 2 ? y0 : y1), P(at(i + 1), d, i % 2 ? y1 : y0), .07); if (!k.lod) bar(P(at(i), d, i % 2 ? y1 : y0), P(at(i + 1), d, i % 2 ? y0 : y1), .07); }
    }
    for (const y of k.lod ? [y1] : [y0 + .1, mid, y1]) bar(P(t0, d, y), P(t1, d, y), .1);
  }
}

export function jail(k) {
  for (const r of [WEST, EAST]) cells(k, r);
  k.prism(GYM, 0, 21, { wall: BRICK, finish: SURF.BRICK, blank: true }, false); if (k.lod) k.cap(GYM, 21, '#8c8b88', SURF.MEMBRANE); else lid(k, GYM, 21, '#8c8b88');
  k.loft(HIP, 21, RIDGE, 28.2, '#7e8990', SURF.SLATE); k.cap(RIDGE, 28.2, '#7e8990', SURF.SLATE);
  for (const r of [PORCH, BAY]) corner(k, r);
  if (k.lod === 2) {
    k.prism(LOW, 7.2, 14.6, { wall: BRICK, finish: SURF.BRICK, glass: GLASS, refl: .3, bay: 4.5, floor: 3.7, win: [.34, .46], recess: .22, bars: [0, 0] }, false); k.cap(LOW, 14.6, '#a5a39c', SURF.MEMBRANE);
    k.prism(RECESS, 0, 7.2, { wall: '#8d8478', finish: SURF.GRANITE, glass: DARK, refl: .3, bay: 4.5, floor: 7.2, win: [.8, .8], recess: .1, bars: [1, 2] }, false);
    return;
  }
  entrance(k); attic(k); trellis(k);
}

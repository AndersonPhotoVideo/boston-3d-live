import { SURF, PROFILE, tidy } from './kit.js';
import { frame } from './cambridge-parts.js';
import { slab, flatRoof } from './nashua-materials.js';
import { ribbon, letters } from './sign-letters.js';
import { WARDS, STEPS, NOSE, PLANT, TERRACE, NOTCH } from './nashua-rings.js';

const RED = '#8c4436', PALE = '#cfc6b8', PANEL = '#d3cbbc', WHITE = '#e6e7e3', FLOOR = 31.4 / 9, ROOF = '#c9c5ba', GLASS = '#4f6672';
const sides = ring => tidy(ring).map((p, i, r) => frame(p, r[(i + 1) % r.length]));
const near = (f, x, z) => Math.hypot(f.p(f.L / 2)[0] - x, f.p(f.L / 2)[1] - z);

function ward(k, f, street) {
  const n = Math.round(f.L / 3.1), bay = f.L / n;
  if (k.lod > 1) return k.wall(f.a, f.b, 0, 31.4, { wall: '#a8705f', finish: SURF.BRICK, glass: GLASS, refl: .35, bay: 3.1, floor: FLOOR, win: [.72, .42], recess: .12, bars: [1, 0] });
  k.wall(f.a, f.b, street ? 3.9 : 0, 31.4, { wall: PANEL, finish: SURF.CONCRETE, glass: GLASS, refl: .4, bay: 3.1, floor: street ? (31.4 - 3.9) / 8 : FLOOR, win: [.5, .46], recess: .14, bars: [1, 0] }, 0, 4);
  const step = street ? (31.4 - 3.9) / 8 : FLOOR, y0 = street ? 3.9 : 0;
  for (let j = 0; j <= 8 + !street; j++) {
    const a = Math.max(y0, y0 + j * step - .78), b = Math.min(31.4, y0 + j * step + .8);
    slab(k, f, 0, f.L, a, b, 0, .06, RED, { finish: SURF.BRICK, left: false, right: false, top: !k.lod, bottom: !k.lod && j > 0 });
    if (!k.lod && j < 8 + !street) slab(k, f, .05, f.L - .05, b, b + .09, 0, .1, PALE, { left: false, right: false, bottom: false });
  }
  if (k.lod) return;
  for (let j = 0; j < 8 + !street; j++) for (let i = 0; i < n; i++) {
    const t = (i + .5) * bay, y = y0 + (j + .5) * step, w = bay * .25, h = step * .23;
    for (const s of [-1, 1]) slab(k, f, t + s * (w + .05) - .05, t + s * (w + .05) + .05, y - h - .06, y + h + .06, 0, .07, WHITE, { top: false, bottom: false });
    slab(k, f, t - w - .1, t + w + .1, y + h, y + h + .1, 0, .07, WHITE, { left: false, right: false, bottom: false, top: false });
  }
}

function gable(k, f) {
  k.wall(f.a, f.b, 0, 31.4, { wall: RED, finish: SURF.BRICK, blank: true });
  if (k.lod > 1 || f.L < 3) return;
  slab(k, f, 0, f.L, 30.9, 31.5, 0, .1, '#b9a08f', { left: false, right: false }); slab(k, f, 0, f.L, 0, .9, 0, .08, '#a89d90', { finish: SURF.GRANITE });
}

function slot(k, f, t, w) {
  if (k.lod > 1) return;
  k.wall(f.p(t - w / 2, .05), f.p(t + w / 2, .05), 4.6, 30.2, { wall: '#3b4145', finish: SURF.IRON, glass: '#587682', refl: .45, bay: w, floor: 1.72, win: [.84, .9], recess: .05, bars: [1, 0], metal: .3 }, 0, 2);
  for (const s of [-1, 1]) slab(k, f, t + s * (w / 2 + .07) - .07, t + s * (w / 2 + .07) + .07, 4.5, 30.3, 0, .16, PALE, { bottom: false });
  slab(k, f, t - w / 2 - .14, t + w / 2 + .14, 30.2, 30.45, 0, .18, PALE); slab(k, f, t - w / 2 - .14, t + w / 2 + .14, 4.3, 4.5, 0, .18, PALE);
}

const DIGIT = { 1: [[[.15, .78], [.5, 1], [.5, 0]]], 2: [[[0, .78], [.2, 1], [.8, 1], [1, .78], [1, .6], [0, 0], [1, 0]]], 5: [[[1, 1], [.1, 1], [0, .55], [.7, .58], [1, .42], [1, .18], [.75, 0], [0, .06]]] };
function number(k, f, text, t, y, h, o) {
  for (const q of text) { for (const P of DIGIT[q]) ribbon({ k }, f, P.map(p => [t + p[0] * h * .55, y + p[1] * h]), h * .17, o, o + .06, 'plain', '#efe9dc'); t += h * (q === '1' ? .62 : .78); }
}

function front(k, f, flip) {
  const S = (...a) => slab(k, f, ...a), bay = f.L / Math.round(f.L / 3.1), out = 2.5;
  k.wall(f.a, f.b, 0, 3.9, { wall: '#b9afa1', finish: SURF.CONCRETE, glass: '#3f545c', refl: .4, bay: 3.1, floor: 3.9, win: [.74, .62], recess: .2, bars: [2, 1] }, 0, 6);
  if (k.lod > 1) return;
  const a = flip ? .2 : 0, b = flip ? f.L : f.L - .2;
  S(a, b, 3.55, 4.0, 0, out, WHITE, { rear: false, under: .7 }); S(a, b, 3.48, 3.56, .1, out - .12, '#b8bbb8', { top: false, under: .6 });
  const n = Math.round((b - a) / bay);
  for (let i = 0; i <= n; i++) { const t = Math.min(b - .14, Math.max(a + .14, a + (b - a) * i / n)); S(t - .11, t + .11, .1, 3.5, out - .42, out - .2, WHITE, { rear: true, top: false, bottom: false }); if (!k.lod) S(t - .2, t + .2, 0, .24, out - .5, out - .12, '#a89d90', { rear: true, bottom: false }); }
  for (const [y, w] of [[4.98, .06], [4.16, .04]]) S(a, b, y, y + w, out - .1, out - .05, WHITE, { rear: true, metal: true });
  const step = k.lod ? 1.3 : .17;
  for (let t = a + .04; t < b; t += step) S(t - .014, t + .014, 4.02, 4.98, out - .09, out - .062, WHITE, { rear: true, top: false, bottom: false, metal: true });
}

function lobby(k) {
  const ring = sides(NOTCH);
  for (const f of ring) k.wall(f.a, f.b, 0, 3.9, { wall: '#2b3134', finish: SURF.IRON, glass: '#56737e', refl: .45, bay: 1.3, floor: 3.9, win: [.9, .9], recess: .05, bars: [0, 2], metal: .4 });
  k.cap(NOTCH, 3.95, WHITE, SURF.MEMBRANE);
}

export function hospital(k) {
  const all = sides(WARDS);
  for (const f of all) {
    const street = near(f, -174.3, 81.2) < 3 || near(f, -160.4, 99.2) < 3;
    if (f.L < 11) gable(k, f); else { ward(k, f, street); if (street) front(k, f, near(f, -160.4, 99.2) < 3); }
  }
  flatRoof(k, WARDS, 31.4, ROOF, { wall: RED, finish: SURF.BRICK });
  k.prism(PLANT, 31.4, 38.1, { wall: '#dcdcd6', finish: SURF.PAINT, blank: k.lod > 1, glass: '#b9bcb8', refl: 0, bay: .62, floor: 6.7, win: [.34, 1], recess: .05, bars: [0, 0], metal: .2 }, false); k.cap(PLANT, 38.1, '#b7bbb9', SURF.MEMBRANE);
  k.prism(TERRACE, 0, 5.2, { wall: '#b5aa9a', finish: SURF.CONCRETE, glass: '#4a5f68', refl: .35, bay: 3.6, floor: 5.2, win: [.7, .5], recess: .16, bars: [2, 0] }, false); flatRoof(k, TERRACE, 5.2, '#8d9096', { wall: PALE, finish: SURF.CONCRETE });
  const white = { wall: '#e0e2df', finish: SURF.CONCRETE, glass: '#6f97a6', refl: .5, bay: 2.2, floor: 3.4, win: [.92, .52], recess: .1, bars: [0, 0], metal: .2 }, n = k.lod === 2 ? 3 : 9, h = 34 / n, a = [-141.6, 71], step = f => STEPS.map(([x, z], i) => i === 0 || i === 5 ? [x, z] : [x + (a[0] - x) * f, z + (a[1] - z) * f]);
  for (let j = 0; j < n; j++) { const r = step(.62 * j / n), y = (j + 1) * h; k.prism(r, j * h, y, { ...white, floor: k.lod === 2 ? 3.8 : h }, false); flatRoof(k, r, y, '#cfd2cf', { wall: '#e8eae7', height: .55, finish: SURF.CONCRETE }); }
  k.prism(NOSE, 0, 10.4, white, false); flatRoof(k, NOSE, 10.4, '#cfd2cf', { wall: '#e8eae7', finish: SURF.CONCRETE });
  if (k.lod === 2) return;
  lobby(k);
  for (const [x, z, cx, cz] of [[-188.1, 73.2, -186.6, 69.8], [-157.1, 114.7, -153.7, 114.3]]) {
    const f = all.find(q => near(q, x, z) < .6), start = Math.hypot(f.a[0] - cx, f.a[1] - cz) < .2, t = start ? f.L / 2 + .9 : f.L / 2 - .9;
    slot(k, f, start ? 1 : f.L - 1, 1.3);
    if (!k.lod) { number(k, f, '125', t - .62, 3.35, .6, .02); letters({ k }, f, 'NASHUA STREET', t, 2.85, .34, { o0: .02, o1: .07, side: '#efe9dc', tile: 'plain', trim: true }); }
  }
  k.sweep(WARDS, 31.95, PROFILE.band, PALE, { finish: SURF.LIMESTONE });
  for (const [x, z, w, d, y, t] of [[-176, 70, 9, 3.4, 31.4, 2.2], [-153, 100, 3.4, 10, 31.4, 2], [-156, 78, 5, 4, 38.1, 2.4], [-150, 73, 3, 3, 38.1, 1.6]]) k.box(x, z, w, d, y, y + t, '#9fa5a6', { metal: true, finish: SURF.PAINT, rot: w > 5 ? .4 : 0 });
}

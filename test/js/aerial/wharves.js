import { SURF, PROFILE, area, inset, tidy } from './kit.js';
import { front, pane, slab, xyz, archBand } from './theatres-parts.js';

const granite = '#7f796f', trim = '#a09a8e', slate = '#4b4a4b', shingle = '#56524f', brick = '#7d4636', glass = '#3a4854', white = '#e6e3db', iron = '#24272a', cap = '#c9c3b6';
export const loopSides = r => r.map((p, i) => { const q = r[(i + 1) % r.length]; return area(r) > 0 ? front(q, p) : front(p, q); });

export function balcony(k, f, s, y, w, out = 1.15) {
  slab(k, f, s - w / 2, s + w / 2, 0, out, y - .14, y, iron, { bottom: true });
  if (k.lod) { pane(k, f, s - w / 2, s + w / 2, y + .86, y + .98, iron, { d: out }); pane(k, f, s - w / 2, s + w / 2, y + .4, y + .46, iron, { d: out }); return; }
  slab(k, f, s - w / 2, s + w / 2, out - .1, out, y + .94, y + 1, iron, { bottom: true });
  for (const e of [-1, 1]) for (const [d0, d1, a, b] of [[0, out, .94, 1], [.02, .06, 0, .94], [out * .33, out * .33 + .04, 0, .94], [out * .66, out * .66 + .04, 0, .94]]) k.poly([xyz(f, s + e * w / 2, d0, y + a), xyz(f, s + e * w / 2, d1, y + a), xyz(f, s + e * w / 2, d1, y + b), xyz(f, s + e * w / 2, d0, y + b)], iron, 0, [f.u[0] * e, 0, f.u[1] * e]);
  const n = Math.round(w / .36);
  for (let i = 0; i <= n; i++) { const q = s - w / 2 + .03 + (w - .06) * i / n; pane(k, f, q - .018, q + .018, y, y + .94, iron, { d: out - .02 }); }
}
export function glazed(k, f, s0, s1, y0, y1, d, n, frame = white) {
  pane(k, f, s0, s1, y0, y1, glass, { d });
  if (k.lod === 2) return;
  const e = d + .03, t = .1;
  pane(k, f, s0, s1, y1 - t, y1, frame, { d: e }); pane(k, f, s0, s1, y0, y0 + t, frame, { d: e });
  for (let i = 0; i <= n; i++) { const s = s0 + t / 2 + (s1 - s0 - t) * i / n; pane(k, f, s - t / 2, s + t / 2, y0 + t, y1 - t, frame, { d: e }); }
}
export function windowTrim(k, f, n, y0, fl, floors, w, h, colour) {
  if (k.lod === 2) return;
  const bay = f.L / n, ww = bay * w / 2, hh = fl * h / 2;
  for (let j = 0; j < floors; j++) for (let i = 0; i < n; i++) {
    const s = bay * (i + .5), y = y0 + fl * (j + .5);
    pane(k, f, s - ww - .16, s + ww + .16, y + hh, y + hh + .3, colour, { d: .05 });
    if (!k.lod) slab(k, f, s - ww - .16, s + ww + .16, 0, .12, y - hh - .16, y - hh, colour);
  }
}
export const stack = (k, p, rot, w, d, y0, y1, colour = brick) => {
  k.box(...p, w, d, y0, y1, colour, { rot, finish: k.lod === 2 ? 0 : SURF.BRICK });
  if (!k.lod) k.box(...p, w + .2, d + .2, y1, y1 + .16, cap, { rot });
};

const CW = [[634.2, -216.2], [498.8, -270.1], [498.7, -288.9], [641.0, -233.3]];
function commercial(k) {
  const [SE, SW, NW, NE] = CW, S = front(SW, SE), N = front(NE, NW), eave = 13.2, ridge = 18.6, fl = 3.3, near = k.lod === 0;
  for (const f of [S, N]) {
    const P = 13, B = f.L / P;
    k.wall(f.a, f.b, 0, 3.4, { wall: granite, finish: SURF.LIMESTONE, glass, refl: .3, bay: B / 3, floor: 3.4, win: [.7, .7], recess: .35, bars: [2, 1], seed: -3 });
    k.wall(f.a, f.b, 3.4, 6.6, { wall: granite, finish: SURF.LIMESTONE, blank: true });
    k.wall(f.a, f.b, 6.6, eave, { wall: granite, finish: SURF.LIMESTONE, glass, refl: .28, bay: B / 3, floor: fl, win: [.37, .54], recess: .28, bars: [1, 1], seed: -4 });
    windowTrim(k, f, P * 3, 6.6, fl, 2, .37, .54, trim);
    for (let i = 0; i < P; i++) {
      const s = B * i, w = B - 1.5;
      if (k.lod < 2) glazed(k, f, s + .75, s + .75 + w, 3.9, 6, .05, near ? 9 : 6);
      if (k.lod < 2) {
        pane(k, f, s + .6, s + B - .6, 6.05, 6.4, trim, { d: .07 });
        pane(k, f, s + .02, s + .14, .2, eave - .3, white, { d: .09 });
        for (let j = 0; j < 2; j++) { const y = 6.75 + fl * j, c = s + B / 2 + ((i * 7 + j * 3) % 5 - 2) * .12; balcony(k, f, c, y, near ? 3 : 3.1); if (near) { pane(k, f, c - .75, c + .75, y, y + 2.45, white, { d: .05 }); pane(k, f, c - .62, c - .05, y + .1, y + 2.33, glass, { d: .075 }); pane(k, f, c + .05, c + .62, y + .1, y + 2.33, glass, { d: .075 }); } }
      }
      const up = f === S ? i === 2 || i === 4 : i === 9 || i === 11, red = up || (f === S ? i < 6 && i % 2 === 1 : i > 9 && i % 2 === 0);
      const top = up ? 19.4 : 16.3, back = up ? -8.4 : -5.6;
      slab(k, f, s + .9, s + B - .9, back, -.7, eave - .3, top, red ? '#94503b' : shingle, { finish: red && k.lod < 2 ? SURF.BRICK : 0 });
      glazed(k, f, s + 1.35, s + B - 1.35, eave + .35, 15.9, -.66, 5, red ? iron : white);
      if (up) glazed(k, f, s + 2.2, s + B - 2.2, 16.7, 18.9, -.66, 5);
      if (near) balcony(k, f, s + B / 2, eave + .28, B - 2.6, .5);
    }
    if (k.lod < 2) k.sweep([f.a, f.b], eave, PROFILE.band, trim, { closed: false });
    else pane(k, f, 1, f.L - 1, 4.1, 5.8, '#8b8c89', { d: .05 });
  }
  for (const f of [front(NW, SW), front(SE, NE)]) {
    k.wall(f.a, f.b, 0, eave, { wall: granite, finish: SURF.LIMESTONE, glass, refl: .28, bay: 3.6, floor: fl, win: [.37, .54], recess: .28, bars: [1, 1], seed: -5 });
    windowTrim(k, f, Math.round(f.L / 3.6), 0, fl, 4, .37, .54, trim);
    if (k.lod < 2) { const c = f.L / 2; glazed(k, f, c - 1.5, c + 1.5, 14.1, 16.3, .06, 3); }
  }
  k.pitched(CW, eave, ridge, shingle, { hip: 0, eaves: .35, gable: granite, gableFinish: SURF.LIMESTONE });
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], R = front(mid(SW, NW), mid(SE, NE));
  for (let i = 0; i <= 13; i += k.lod === 2 ? 3 : 1) k.box(...R.at(Math.min(R.L - .8, Math.max(.8, R.L * i / 13))), .9, .75, ridge - .5, ridge + 1.6, '#4d4b4a', { rot: R.rot });
}

const LW = [[604.3, -353.3], [495.7, -385.9], [494.4, -408.1], [610.4, -373.3]];
function lewis(k) {
  const eave = 13.5, top = 19.4, fl = eave / 4, near = k.lod === 0, U = inset(LW, 1.7), tan = 1.7 / (top - eave);
  loopSides(LW).forEach((g, q) => {
    const f = front(g.a, g.b), n = Math.round(f.L / 2.9), B = f.L / n;
    k.wall(f.a, f.b, 0, eave, { wall: '#857c6e', finish: SURF.LIMESTONE, glass, refl: .28, bay: B, floor: fl, win: [.4, .55], recess: .28, bars: [1, 1], seed: -(q + 2) });
    windowTrim(k, f, n, 0, fl, 4, .4, .55, '#b7ae9d');
    if (k.lod < 2) k.sweep([f.a, f.b], eave, PROFILE.cornice, '#a39a8b', { closed: false });
    for (const y of [eave + .75, eave + 3.55]) {
      const h = 1.75, lean = -(y - eave) * tan;
      if (k.lod === 2) { pane(k, f, 3, f.L - 3, y + .3, y + h - .2, '#3a3d40', { d: lean + .05 }); continue; }
      for (let i = 1; i < n - 1; i++) {
        const s = B * (i + .5);
        if (near) slab(k, f, s - .72, s + .72, lean - 1.2, lean + .1, y - .1, y + h + .12, slate);
        pane(k, f, s - .62, s + .62, y, y + h, white, { d: lean + .14 });
        pane(k, f, s - .5, s + .5, y + .12, y + h - .12, glass, { d: lean + .17 });
        if (near) pane(k, f, s - .5, s + .5, y + h / 2 - .04, y + h / 2 + .04, white, { d: lean + .2 });
      }
    }
    if (k.lod < 2 && f.L > 40) for (let i = 2; i < n - 2; i += 4) for (const [y, e] of [[fl * 2, 0], [fl * 3, 0], [eave + .5, 1]]) { balcony(k, f, B * (i + 1), y + .28, 4.6, e ? 1 : 1.2); if (near && !e) for (const o of [.5, 1.5]) { pane(k, f, B * (i + o) - .6, B * (i + o) + .6, y + .28, y + 2.6, white, { d: .05 }); pane(k, f, B * (i + o) - .48, B * (i + o) + .48, y + .4, y + 2.48, glass, { d: .075 }); } }
  });
  k.loft(tidy(LW), eave, tidy(U), top, slate, k.lod === 2 ? 0 : SURF.SLATE);
  k.roof(tidy(U), top, { floor: '#6d6b67', wall: slate, height: .4, thick: .3 });
  const S = front(LW[1], LW[0]);
  for (let i = 0; i < 8; i++) for (const d of i % 2 ? [-4.6] : [-15.8]) stack(k, S.at(7 + 14.2 * i, d), S.rot, 1.9, 1.1, top - .6, 21.9);
  slab(k, S, 46, 62, -15, -6, top, 22.4, '#8d908e');
  if (k.lod < 2) { glazed(k, S, 47, 61, top + .8, 21.8, -5.96, 7); slab(k, S, 12, 19, -13, -8, top, 21.2, '#77797a'); slab(k, S, 88, 94, -13, -9, top, 21, '#77797a'); }
  const door = S.L * .5;
  slab(k, S, door - 1.7, door + 1.7, 0, 2.6, 2.75, 3.05, '#27483c', { bottom: true });
  if (near) { pane(k, S, door - 1.1, door + 1.1, 0, 2.6, white, { d: .05 }); for (const e of [-1, 1]) { pane(k, S, door + e * .52 - .44, door + e * .52 + .44, .2, 2.45, glass, { d: .08 }); slab(k, S, door + e * 1.6 - .06, door + e * 1.6 + .06, 2.4, 2.52, 0, 2.75, iron); } }
}

const PH = [[581.7, -433.9], [558.0, -437.1], [559.4, -447.2], [554.2, -447.9], [552.0, -466.2], [585.5, -461.6]];
const GH = [[581.7, -433.9], [558.0, -437.1], [559.4, -447.2], [583.4, -444]], PB = [[583.4, -444], [554.2, -447.9], [552.0, -466.2], [585.5, -461.6]];
const SB = [[554.2, -447.9], [493.7, -456.1], [494.6, -463.1], [491.9, -463.4], [493.4, -474.2], [552.0, -466.2]];
export function arched(k, f, s, y, w, h, colour) {
  const r = w / 2, P = [[s - r, y], [s + r, y], [s + r, y + h - r * .5], [s + r * .6, y + h - .1 * r], [s, y + h], [s - r * .6, y + h - .1 * r], [s - r, y + h - r * .5]];
  const grow = 1 + .3 / w;
  if (k.lod < 2) k.poly(P.map(([a, b]) => xyz(f, s + (a - s) * grow, .04, y - .1 + (b - y) * (1 + .3 / h))), colour, 0, [f.n[0], 0, f.n[1]]);
  k.poly(P.map(([a, b]) => xyz(f, a, .07, b)), glass, 0, [f.n[0], 0, f.n[1]]);
  if (!k.lod) { pane(k, f, s - .04, s + .04, y, y + h - .08, white, { d: .1 }); pane(k, f, s - r, s + r, y + h * .5, y + h * .5 + .07, white, { d: .1 }); }
}
function pilot(k) {
  const eave = 12, ridge = 17.2, red = '#80483a', fin = k.lod === 2 ? 0 : SURF.BRICK;
  loopSides(PB).forEach((f, q) => {
    k.wall(f.a, f.b, 0, eave, { wall: red, finish: SURF.BRICK, blank: true });
    if (q === 1) return;
    const n = Math.round(f.L / 3.3), B = f.L / n;
    for (let j = q === 0 ? 1 : 0; j < 4; j++) for (let i = 0; i < n; i++) if (k.lod < 2) arched(k, f, B * (i + .5), .7 + 2.95 * j, 1.25, 1.95, cap);
      else if (!i) pane(k, f, 1, f.L - 1, 1 + 2.95 * j, 2.2 + 2.95 * j, '#54393a', { d: .05 });
    if (k.lod < 2) k.sweep([f.a, f.b], eave, PROFILE.cornice, '#9a5a47', { closed: false, finish: fin });
  });
  k.pitched(PB, eave, ridge, slate, { hip: 0, eaves: .3, gable: red, gableFinish: SURF.BRICK });
  const S = front(PB[1], PB[0]);
  slab(k, S, 14, 25.5, -14.6, -3.6, 13.5, 17.6, '#5b5b5c');
  if (k.lod < 2) { glazed(k, S, 14.6, 24.9, 15.2, 17.2, -3.56, 6); const N = front(PB[3], PB[2]); glazed(k, N, N.L - 24.5, N.L - 15, 15.2, 17.2, -3.5, 6); }
  for (const s of [3, 27.6]) stack(k, S.at(s, -9.2), S.rot, 1.6, 1.1, 15.4, 19);
  const [a, b, c, d] = GH, frame = '#7b9189', gl = '#a3bab4';
  for (const [p, q] of [[b, a], [c, b], [a, d]]) k.wall(p, q, 0, 4.2, { wall: frame, glass: '#3b4f4c', refl: .35, bay: 1.9, floor: 4.2, win: [.88, .86], recess: .12, bars: [0, 2], metal: .4, seed: 7 });
  k.poly([[a[0], 4.2, a[1]], [b[0], 4.2, b[1]], [c[0], 7.2, c[1]], [d[0], 7.2, d[1]]], gl, 0, [.05, 1, .3], true);
  for (const [p, q] of [[b, c], [a, d]]) k.poly([[p[0], 4.2, p[1]], [q[0], 4.2, q[1]], [q[0], 7.2, q[1]]], frame, 0, p === b ? [-1, 0, .1] : [1, 0, -.1]);
  if (!k.lod) for (let i = 0; i <= 12; i++) { const m = (p, q) => [p[0] + (q[0] - p[0]) * i / 12, p[1] + (q[1] - p[1]) * i / 12], [p, q] = [m(b, a), m(c, d)]; k.poly([[p[0] - .05, 4.26, p[1]], [p[0] + .05, 4.26, p[1]], [q[0] + .05, 7.26, q[1]], [q[0] - .05, 7.26, q[1]]], '#5f8379', 0, [.05, 1, .3]); }
}
function sargent(k) {
  const red = '#7b4335', h = 14.6, fl = 3.65;
  loopSides(SB).forEach((f, q) => {
    if (q === 5) return;
    const long = f.L > 30, n = Math.max(1, Math.round(f.L / 3.6)), B = f.L / n;
    k.wall(f.a, f.b, 0, fl, { wall: red, finish: SURF.BRICK, glass, refl: .25, bay: B, floor: fl, win: [.72, .74], recess: .6, bars: [1, 0], seed: 5 });
    k.wall(f.a, f.b, fl, h, { wall: red, finish: SURF.BRICK, glass, refl: .3, bay: B, floor: fl, win: [.5, .56], recess: .25, bars: [1, 1], seed: -6 });
    windowTrim(k, f, n, fl, fl, 3, .5, .56, '#a9705c');
    if (k.lod < 2) { pane(k, f, 0, f.L, fl - .1, fl + .22, cap, { d: .05 }); k.sweep([f.a, f.b], h, PROFILE.band, cap, { closed: false }); }
    if (!long) return;
    for (const t of [.24, .56, .84]) {
      const s = f.L * t;
      slab(k, f, s - 1.9, s + 1.9, 0, 1, fl, h + 1.2, '#5d6468');
      for (let j = 0; j < 3; j++) glazed(k, f, s - 1.7, s + 1.7, fl + .3 + fl * j, fl * 2 - .25 + fl * j, 1.04, 3);
    }
    if (f.n[1] < 0) {
      const c = f.L * .4, r = 3.6;
      pane(k, f, c - r, c + r, .1, fl, glass, { d: .2 });
      archBand(k, f, c, fl, r - .1, r + .55, .02, .32, white, { seg: 14 });
      const P = [];
      for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; P.push(xyz(f, c + Math.cos(a) * r, .22, fl + Math.sin(a) * r)); }
      k.poly(P, glass, 0, [f.n[0], 0, f.n[1]]);
      if (k.lod < 2) for (const t of [-1.8, 0, 1.8]) pane(k, f, c + t - .08, c + t + .08, .1, fl + Math.sqrt(r * r - t * t) - .1, white, { d: .25 });
      for (const e of [-1, 1]) pane(k, f, c + e * (r + .22) - .32, c + e * (r + .22) + .32, .1, fl, white, { d: .3 });
    }
    if (k.lod < 2) for (let i = 0; i < n; i += 2) if ([.24, .56, .84, f.n[1] < 0 ? .4 : .56].every(t => Math.abs(B * (i + .5) - f.L * t) > 4)) for (let j = 1; j < 4; j++) balcony(k, f, B * (i + .5), fl * j + .25, 2.6, 1);
  });
  k.roof(SB, h, { floor: '#67676a', wall: red, height: .9, thick: .35, finish: SURF.BRICK });
  const top = [[551, -450.4], [496.4, -457.8], [497.6, -470.9], [550, -463.8]];
  k.prism(top, h, 18.2, { wall: '#7c8286', glass, refl: .3, bay: 2.6, floor: 3.6, win: [.62, .6], recess: .12, bars: [0, 0], metal: .4, seed: -7 }, { floor: '#5f6062', wall: '#6d7276', height: .4 });
  const S = front(SB[1], SB[0]);
  for (const [a, b, d, e, t, c] of [[25, 36, -14, -8, 20.6, '#8c9093'], [37, 46, -14.5, -9, 20, '#a3a6a6'], [4, 24, -15, -10, 19.4, '#6b6e70']]) slab(k, S, a, b, d, e, 18.2, t, c);
}

const UW = [[571.3, -618.9], [548.0, -619.2], [484.5, -620.9], [484.9, -645.1], [571.7, -644.6]];
function union(k) {
  const E = 533.4, S0 = [E, -619.6], N0 = [E, -644.8], west = [S0, UW[2], UW[3], N0], east = [UW[0], UW[1], S0, N0, UW[4]], fl = 3.3, h = 10, ridge = 14.4;
  const skin = (f, y1, floors, i, wall) => {
    const n = Math.max(1, Math.round(f.L / 3.3));
    k.wall(f.a, f.b, 0, y1, { wall, finish: wall === granite ? SURF.LIMESTONE : SURF.BRICK, glass, refl: .28, bay: 3.3, floor: y1 / floors, win: [.4, .56], recess: .28, bars: [1, 1], seed: -(i + 2) });
    windowTrim(k, f, n, 0, y1 / floors, floors, .4, .56, trim);
    if (k.lod < 2 && f.L > 20) for (let i = 1; i < n; i += 3) for (let j = 1; j < floors; j++) balcony(k, f, f.L / n * (i + .5), y1 / floors * j + .3, 2.5, 1);
  };
  loopSides(west).forEach((f, i) => { if (i !== 3) skin(f, h, 3, i, granite); });
  loopSides(east).forEach((f, i) => { if (i !== 2) skin(f, 11.4, 3, i, '#83503f'); });
  k.wall(N0, S0, h, 11.4, '#83503f');
  k.roof(east, 11.4, { floor: '#5b5752', wall: '#83503f', height: .9, thick: .35, finish: SURF.BRICK, coping: cap });
  k.pitched(west, h, ridge, '#5d5f61', { hip: 0, eaves: .25, gable: granite, gableFinish: SURF.LIMESTONE });
  const S = front(UW[2], S0), N = front(N0, UW[3]);
  for (const s of [.4, 9.9, 23.3, 35.8, S.L - .4]) { slab(k, S, s - .3, s + .3, -24.6, -.2, h, 11.4, brick, { finish: SURF.BRICK }); slab(k, S, s - .3, s + .3, -19.5, -5.5, 11.4, 14.9, brick, { finish: SURF.BRICK }); if (k.lod < 2) stack(k, S.at(s, -9.4), S.rot, 1.2, 2, 14, 16.4); }
  for (const [a, b] of [[1.2, 9], [11, 22.2], [24.6, 34.6], [37, 47.6]]) {
    slab(k, S, a, b, -10.8, -4.4, 11, 13.9, '#6b6d6f');
    glazed(k, S, a + .4, b - .4, 11.5, 13.5, -4.36, 5);
    if (k.lod < 2) { slab(k, N, S.L - b + 1.5, S.L - a - 1.5, -8, -3, 11, 13.2, '#6b6d6f'); glazed(k, N, S.L - b + 1.9, S.L - a - 1.9, 11.3, 12.9, -2.96, 4); }
  }
  k.box(562, -631.8, 9, 24.2, 11.4, 11.62, '#c1ab8c', { rot: 0 });
  k.box(555.6, -637.5, 4.6, 5, 11.4, 14, '#7fa396');
  for (const x of [540, 548]) k.box(x, -630.6, 2.2, 1.6, 11.4, 12.9, '#8b8f90');
}

const ROWS = [
  { w: [[547.4, -586.5], [572, -585.8]], n: 4, d: 10.95 },
  { w: [[577.7, -583.6], [607.2, -576.4]], n: 5, d: 12.35 },
  { w: [[612.9, -575.1], [658.8, -564.6]], n: 8, d: 12.1 },
  { w: [[623.8, -602.2], [658.3, -594.7]], n: 6, d: 12.2 },
];
for (const r of ROWS) { const f = front(...r.w); r.f = f; r.ring = [f.at(-.35, .3), f.at(f.L + .35, .3), f.at(f.L + .35, -r.d - .3), f.at(-.35, -r.d - .3)]; }
function townhouses(k) {
  const red = '#8a4c3c', eave = 8.6, ridge = 12.6;
  ROWS.forEach(({ f, n, d }, r) => {
    const A = f.at(0), B = f.at(f.L), C = f.at(f.L, -d), D = f.at(0, -d), back = front(C, D), w = f.L / n;
    for (const [g, m] of [[f, n * 2], [back, n * 2], [front(B, C), 3], [front(D, A), 3]]) {
      k.wall(g.a, g.b, 0, eave, { wall: red, finish: SURF.BRICK, glass, refl: .28, bay: g.L / m, floor: eave / 3, win: [.34, .55], recess: .16, bars: [1, 2], seed: -(r + 3) });
      windowTrim(k, g, m, 0, eave / 3, 3, .34, .55, cap);
      if (k.lod < 2) pane(k, g, 0, g.L, eave - .32, eave, white, { d: .06 });
    }
    k.pitched([A, B, C, D], eave, ridge, '#5b5752', { hip: 0, eaves: .3, gable: red, gableFinish: SURF.BRICK });
    for (let i = 0; i <= n; i += k.lod === 2 ? 2 : 1) stack(k, f.at(Math.min(f.L - .5, Math.max(.5, w * i)), -d / 2 - 1.6), f.rot, .9, 1.8, 11, 14.1);
    const sea = r === 3 ? back : f;
    if (k.lod === 2) { slab(k, sea, 1, f.L - 1, -3.6, -.9, eave + .4, 11.2, '#5b5752'); pane(k, sea, 1.4, f.L - 1.4, eave + .75, 10.9, '#6b7072', { d: -.86 }); }
    else for (let i = 0; i < n; i++) {
      const s = w * (i + .5);
      slab(k, sea, s - 1.5, s + 1.5, -3.6, -.9, eave + .4, 11.2, '#5b5752');
      glazed(k, sea, s - 1.3, s + 1.3, eave + .75, 10.9, -.86, 3);
      if (k.lod < 2) { slab(k, sea, s - w / 2 + .5, s + w / 2 - .5, 0, 1.5, 2.95, 3.1, white, { bottom: true }); pane(k, sea, s - w / 2 + .5, s + w / 2 - .5, 3.95, 4.05, white, { d: 1.5 }); if (!k.lod) for (let q = 0; q <= 10; q++) { const t = s - w / 2 + .55 + (w - 1.1) * q / 10; pane(k, sea, t - .025, t + .025, 3.1, 3.95, white, { d: 1.48 }); } }
      const land = sea === f ? back : f;
      if (k.lod < 2) { pane(k, land, s - w / 4 - .75, s - w / 4 + .75, 0, 2.75, white, { d: .05 }); pane(k, land, s - w / 4 - .48, s - w / 4 + .48, 0, 2.2, ['#23382f', '#5a2222', '#22303f', '#2b2b2b'][i % 4], { d: .08 }); }
    }
    for (const g of [front(B, C), front(D, A)]) {
      const s = g.L / 2;
      slab(k, g, s - 1.35, s + 1.35, 0, .9, 2.7, 7.6, white, { bottom: true });
      if (k.lod < 2) for (const y of [3.1, 5.5]) for (let i = 0; i < 3; i++) pane(k, g, s - 1.2 + .82 * i, s - .44 + .82 * i, y, y + 1.75, glass, { d: .94 });
      if (k.lod < 2) { pane(k, g, s - .6, s + .6, 9.4, 11, white, { d: .06 }); pane(k, g, s - .48, s + .48, 9.5, 10.9, glass, { d: .09 }); }
    }
  });
}

const entry = (name, outline, height, build) => ({ name, home: 'civic', outline, height, error: [.12, .7, 3], build });
export const wharves = [
  entry('Commercial Wharf building', [CW], 20.5, commercial),
  entry('Lewis Wharf building', [LW], 23, lewis),
  entry('Pilot House and Sargent\'s Wharf', [[...PH.slice(0, 3), ...SB.slice(1, 5), PH[5]]], 21, k => { pilot(k); sargent(k); }),
  entry('Union Wharf warehouse', [UW], 17, union),
  { ...entry('Union Wharf townhouses', ROWS.map(r => r.ring), 14.5, townhouses), wide: true, ghost: true },
];

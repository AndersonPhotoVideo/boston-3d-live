const { sin, cos, min, max, abs, PI, floor } = Math, TAU = PI * 2;
const mix = (a, b, t) => a + (b - a) * t, sat = t => t < 0 ? 0 : t > 1 ? 1 : t, smooth = t => (t = sat(t), t * t * (3 - 2 * t)), bell = (t, a, b, c, d) => smooth((t - a) / (b - a)) * (1 - smooth((t - c) / (d - c)));
const keys = (t, rows) => { let i = 0; while (i < rows.length - 1 && t > rows[i + 1][0]) i++; const a = rows[i], b = rows[min(rows.length - 1, i + 1)], u = b === a ? 0 : smooth((t - a[0]) / (b[0] - a[0])); return k => mix(a[k], b[k], u); };
const L = (o, k, x, y, z, out = .5) => { o.L[0] = k; o.L[1] = x; o.L[2] = y; o.L[3] = z; o.L[4] = out; }, R = (o, k, x, y, z, out = .5) => { o.R[0] = k; o.R[1] = x; o.R[2] = y; o.R[3] = z; o.R[4] = out; };

export const blank = () => ({ L: [0, .1, -.1, -.2, .5], R: [0, .1, -.1, -.2, .5], F: [0, 0, 0, 0, 0, 0], look: 0, nod: 0, chest: 0, crouch: 0, lean: 0, dx: 0, dz: 0, up: 0, rate: 7 });
export function reset(o) { o.L[0] = o.R[0] = 0; o.F.fill(0); o.look = o.nod = o.chest = o.crouch = o.lean = o.dx = o.dz = o.up = 0; o.rate = 7; }

const STANCE = {
  loose() {},
  hips(o) { L(o, .95, .235, -.27, -.03, 1.6); R(o, .95, .235, -.27, -.03, 1.6); },
  hip(o) { R(o, .95, .235, -.27, -.03, 1.6); },
  belt(o) { L(o, .95, .165, -.25, -.14, 1.5); R(o, .95, .165, -.25, -.14, 1.5); },
  crossed(o) { L(o, .97, .045, -.035, -.165, .75); R(o, .97, .02, -.075, -.200, .85); },
  behind(o) { L(o, .9, .03, -.27, .17, 1); R(o, .9, .03, -.24, .19, 1); },
  bag(o) { R(o, .95, .17, -.10, -.22, .5); L(o, .5, .05, -.14, -.24, .5); },
  vape(o) { R(o, .92, .16, -.02, -.25, .7); },
  notes(o) { L(o, .95, .04, -.04, -.27, .7); R(o, .95, .03, .0, -.29, .7); },
  guard(o, t) { o.crouch = .07; L(o, .97, .15, .20 + .015 * sin(t * 6), -.34, .55); R(o, .97, .15, .16 + .015 * sin(t * 6 + 1), -.23, .55); o.chest = -.22; o.rate = 12; },
  aim(o) { R(o, 1, .02, .19, -.54, .4); L(o, 1, -.045, .165, -.47, .5); o.crouch = .04; o.rate = 14; },
};

function held(o, a) { const g = a.rim || 0; if (g < 0) { L(o, .95, .12, -.26, -.34, .6); R(o, .95, .12, -.26, -.34, .6); } else { L(o, 1, .13 + .04 * g, .02 - .17 * g, -.42 - .06 * g, .5 + .3 * g); R(o, 1, .13 + .04 * g, .02 - .17 * g, -.42 - .06 * g, .5 + .3 * g); } }

export const ACTS = {
  idle(o, a, t) { STANCE[a.stance]?.(o, a.t); o.dx = .022 * sin(a.t * .55 + a.seed); o.look += .28 * sin(a.t * .37 + a.seed) * max(0, sin(a.t * .13 + a.seed * 3)); o.nod += .03 * sin(a.t * .8); },
  talk(o, a, t) {
    const s = a.t * .62 + a.seed, i = floor(s), f = s - i, r = (i * 7919 + floor(a.seed * 97)) % 6, w = bell(f, .02, .25, .75, .98), b = sin(a.t * 7.4) * .035;
    STANCE[a.stance]?.(o); o.dx = .025 * sin(a.t * .8); o.nod = -.03 + .055 * sin(a.t * 5.1) * w; o.chest = .10 * sin(a.t * .9); o.look = .1 * sin(a.t * 1.1);
    const g = [[.22, -.03 + b, -.30], [.33, .04 + b, -.20], [.15, -.05 + b, -.36], [.25, -.12 + b, -.26], [.30, .13 + b * 1.4, -.20], [.35, -.02 + b, -.12]][r], k = max(.0, w) * .97;
    if (a.prop) { if (r % 2) L(o, k, ...g, .8); } else { if (r !== 2) R(o, max(o.R[0] * (1 - w), k), ...g, .8); if (r > 1) L(o, max(o.L[0] * (1 - w), k * .95), g[0] + .02, g[1] - .02, g[2], .8); }
    if (r === 5) { o.up = .012 * w; o.nod -= .06 * w; }
    o.rate = 8;
  },
  wave(o, a, t) { const w = bell(t, 0, .25, 1.75, 2.1); R(o, w, .36 + .10 * sin(t * 11), .56 - .03 * abs(sin(t * 11)), -.17, .9); o.look = 0; o.nod = -.05; o.dx = .02 * sin(t * 5); o.rate = 14; return t < 2.1; },
  point(o, a, t) { const w = bell(t, 0, .22, 1.5, 1.9), j = .025 * sin(t * 9) * w; R(o, w, .03, .19 + j, -.56, .5); L(o, w * .9, .235, -.27, -.03, 1.6); o.chest = .22 * w; o.lean = .05 * w; o.rate = 15; return t < 1.9; },
  cheer(o, a, t) { const w = bell(t, 0, .2, 2.2, 2.6), h = abs(sin(t * 7)); L(o, w, .27 + .03 * sin(t * 9), .62 + .08 * h, -.12, .9); R(o, w, .27 + .03 * cos(t * 8), .62 + .08 * h, -.12, .9); o.up = .09 * h * w; o.F[2] = o.F[5] = .085 * h * w; o.crouch = .05 * (1 - h) * w; o.nod = .18 * w; o.rate = 16; return t < 2.6; },
  shrug(o, a, t) { const w = bell(t, 0, .25, .9, 1.3); L(o, w, .33, -.02, -.20, .2); R(o, w, .33, -.02, -.20, .2); o.up = .012 * w; o.nod = -.05 * w; o.look = .2 * w; o.rate = 12; return t < 1.3; },
  phone(o, a, t) { R(o, .97, .075, .30, -.055, 1); o.look = -.1; o.dx = .03 * sin(a.t * .7); o.nod = -.05 + .03 * sin(a.t * 3); L(o, .5 + .4 * sin(a.t * .9), .18, .0, -.28, .7); },
  sit(o, a, t) { a.sitTo = 1; L(o, .95, .12, -.30, -.30, .6); R(o, .95, .12, -.30, -.30, .6); o.F[1] = o.F[4] = .40; o.F[0] = -.03; o.F[3] = .03; o.look = .3 * sin(a.t * .4); o.lean = -.03; },
  drink(o, a, t) { const w = bell(t, 0, .3, 1.0, 1.4); R(o, .97, mix(.17, .04, w), mix(-.05, .24, w), mix(-.27, -.17, w), .6 + w * .6); o.nod = .2 * w; o.rate = 10; return t < 1.4; },
  puff(o, a, t) { const w = bell(t, 0, .3, .8, 1.15); R(o, .97, mix(.16, .02, w), mix(-.02, .27, w), mix(-.25, -.17, w), .9); o.nod = .16 * smooth((t - .9) / .3) * (1 - smooth((t - 1.7) / .3)); o.rate = 10; return t < 2; },
  jab(o, a, t) { const k = keys(t, [[0, .10, .17, -.30, -.1], [.09, .12, .14, -.20, .25], [.17, -.04, .19, -.60, -.5], [.24, -.04, .19, -.60, -.5], [.40, .09, .19, -.32, -.1]]); STANCE.guard(o, t); L(o, 1, k(1), k(2), k(3), .8); o.chest = k(4); o.lean = .10 * bell(t, .08, .17, .24, .4); o.dz = .10 * bell(t, .08, .17, .22, .4); o.rate = 34; return t < .42; },
  punch(o, a, t) { const k = keys(t, [[0, .08, .17, -.24, -.1], [.13, .26, .10, -.02, -.65], [.24, -.08, .20, -.60, .75], [.32, -.09, .19, -.58, .75], [.55, .08, .17, -.25, -.1]]); STANCE.guard(o, t); R(o, 1, k(1), k(2), k(3), 1.1); o.chest = k(4); o.lean = .16 * bell(t, .12, .24, .32, .55); o.dz = .16 * bell(t, .1, .24, .3, .55); o.rate = 34; return t < .58; },
  hook(o, a, t) { const k = keys(t, [[0, .08, .17, -.24, 0], [.24, .42, -.12, .22, -1.05], [.38, .02, .26, -.56, 1], [.48, -.24, .30, -.42, 1.15], [.85, .08, .17, -.25, -.1]]); STANCE.guard(o, t); R(o, 1, k(1), k(2), k(3), 1.4); o.chest = k(4); o.crouch = .10 * bell(t, .05, .22, .3, .5); o.lean = .2 * bell(t, .22, .38, .5, .85); o.dz = .24 * bell(t, .2, .38, .5, .85); o.rate = 34; return t < .88; },
  shove(o, a, t) { const w = bell(t, .12, .24, .34, .6), p = bell(t, 0, .1, .14, .26); L(o, 1, .12, .10, -.24 - .33 * w + .1 * p, .8); R(o, 1, .12, .10, -.24 - .33 * w + .1 * p, .8); o.lean = .22 * w - .05 * p; o.dz = .16 * w; o.crouch = .05; o.rate = 32; return t < .62; },
  windup(o, a, t) { STANCE.guard(o, t); R(o, 1, .34, .13 + .02 * sin(t * 30), .06, 1.4); o.chest = -.75; o.lean = -.04; o.rate = 16; },
  swing(o, a, t) { const k = keys(t, [[0, .30, .05, .10, -.8], [.22, .36, .48, .06, -1], [.42, .12, .28, -.52, .7], [.54, -.10, -.02, -.48, 1.0], [.95, .2, -.2, -.1, 0]]); R(o, 1, k(1), k(2), k(3), .9); L(o, .9, .18, .04, -.25, 1); o.chest = k(4); o.lean = .12 * bell(t, .25, .42, .6, .95); o.up = .0; o.dz = .12 * bell(t, .2, .42, .55, .95); o.rate = 30; return t < 1; },
  aim(o, a, t) { STANCE.aim(o); },
  shoot(o, a, t) { STANCE.aim(o); const w = bell(t, .0, .04, .06, .26); o.R[2] += .06 * w; o.R[3] += .06 * w; o.L[2] += .05 * w; o.L[3] += .05 * w; o.lean = -.05 * w; o.rate = 40; return t < .34; },
  throw(o, a, t) { const k = keys(t, [[0, .2, .0, -.2, 0], [.18, .30, .34, .12, -.6], [.30, .08, .42, -.48, .5], [.55, .1, -.05, -.4, .4]]); R(o, 1, k(1), k(2), k(3), 1); L(o, .8, .2, .05, -.35, .8); o.chest = k(4); o.rate = 30; return t < .6; },
  guard(o, a, t) { STANCE.guard(o, a.t + a.seed); o.dx = .03 * sin(a.t * 5 + a.seed); o.up = -.01 * abs(sin(a.t * 5 + a.seed)); },
  hurt(o, a, t) { const w = bell(t, 0, .07, .16, .5), s = a.hitSide || 1; L(o, .9, .16, .12, -.20, 1); R(o, .9, .16, .12, -.20, 1); o.chest = .55 * s * w; o.look = .7 * s * w; o.nod = .32 * w; o.lean = -.26 * w; o.dz = -.13 * w; o.rate = 30; return t < .52; },
  hot(o, a, t) { const h = abs(sin(t * 10)), s = sin(t * 26); L(o, 1, .08 + .03 * s, .04 + .10 * s, -.24, .9); R(o, 1, .08 - .03 * s, .02 - .10 * s, -.24, .9); o.F[2] = max(0, sin(t * 10)) * .22; o.F[5] = max(0, -sin(t * 10)) * .22; o.nod = -.25; o.look = .3 * s; o.up = .03 * h; o.rate = 26; return t < 1.9; },
  dizzy(o, a, t) { o.dx = .10 * sin(t * 3.1); o.dz = .06 * cos(t * 3.1); o.look = .5 * sin(t * 2.6); o.nod = -.1 + .2 * cos(t * 2.6); L(o, .7, .3, .0, -.2, .8); R(o, .95, .06, .33, -.08, 1); o.crouch = .05; return t < 2.4; },
  dance(o, a, t) {
    const b = a.t * TAU * 1.02, step = floor(a.t * 1.02 / 4 + a.seed) % 4, q = sin(b), h = abs(sin(b)), v = cos(b / 2);
    o.crouch = .05 + .07 * h; o.dx = .085 * sin(b / 2); o.rate = 16;
    if (step === 0) { L(o, 1, .20 + .07 * q, .40 + .14 * v, -.18, 1); R(o, 1, .20 - .07 * q, .40 - .14 * v, -.18, 1); o.chest = .25 * v; o.F[2] = max(0, q) * .10; o.F[5] = max(0, -q) * .10; o.nod = .12 * q; }
    else if (step === 1) { L(o, 1, .235, -.27, -.03, 1.6); R(o, 1, v > 0 ? .34 : -.16, v > 0 ? .58 : -.18, v > 0 ? -.10 : -.26, .9); o.chest = v > 0 ? -.2 : .3; o.dx = .11 * v; o.look = v > 0 ? -.35 : .2; o.F[5] = max(0, -v) * .04; }
    else if (step === 2) { const f = .06 * sin(b * 2); L(o, 1, .10, -.10 + f, -.24, 1.7); R(o, 1, .10, -.10 - f, -.24, 1.7); o.chest = .35 * v; o.nod = -.2 + .22 * h; o.F[2] = max(0, v) * .2; o.F[5] = max(0, -v) * .2; o.lean = .08; }
    else { const s = b * 1.0; L(o, 1, .16 + .10 * cos(s), .02 + .10 * sin(s), -.30, .9); R(o, 1, .16 + .10 * cos(s), .02 + .10 * sin(s), -.30, .9); o.dx = .10 * sin(b); o.dz = .05 * cos(b * 2); o.look = .3 * v; o.crouch = .10 + .05 * h; }
  },
  floss(o, a, t) { const v = sin(a.t * 9.4), s = v > 0 ? 1 : -1, f = floor(a.t * 9.4 / TAU) & 1; o.dx = -.12 * v; L(o, 1, .20 + .2 * v, -.24, f ? .14 : -.24, .3); R(o, 1, .20 - .2 * v, -.24, f ? .14 : -.24, .3); o.crouch = .05; o.rate = 24; },
  argue(o, a, t) { const s = sin(a.t * 5.2), q = sin(a.t * 2.1 + a.seed); L(o, .95, .30, .02 + .16 * s, -.28, .9); R(o, .95, .22 + .1 * q, .12 - .14 * s, -.38, .8); o.lean = .06; o.chest = .18 * q; o.nod = .06 * s; o.rate = 13; },
  text(o, a, t) { R(o, .97, .09, .02, -.30, .55); o.nod = -.38; o.dx = .02 * sin(a.t * .5 + a.seed); o.rate = 8; },
  drunk(o, a, t) { ACTS.dizzy(o, a, a.t); },
  laugh(o, a, t) { const w = bell(t, 0, .3, 2.6, 3.1), h = abs(sin(t * 9)); L(o, w, .06, -.20, -.22, 1); R(o, w, .06, -.17, -.24, 1); o.lean = (.10 + .16 * smooth(sin(t * 2.4))) * w; o.nod = (.22 * cos(t * 2.4) - .05 * h) * w; o.up = .012 * h * w; o.rate = 14; return t < 3.1; },
  win(o, a, t) { ACTS.cheer(o, a, Math.min(t, 2.1)); return t < 3; },
  cower(o, a, t) { o.crouch = .30; L(o, 1, .05, .34, -.14, 1.3); R(o, 1, .05, .36, -.10, 1.3); o.nod = -.5; o.dx = .012 * sin(a.t * 34); o.rate = 12; },
  hands(o, a, t) { L(o, 1, .30, .47, -.14, 1.2); R(o, 1, .30, .47, -.14, 1.2); o.dx = .01 * sin(a.t * 13); o.rate = 12; },
  ride(o, a, t) { a.sitTo = 1; const g = a.rein || 0; L(o, 1, .05, -.17 + .05 * g, -.31, .5); R(o, 1, .05, -.17 + .05 * g, -.31, .5); o.F[0] = -.29; o.F[3] = .29; o.F[1] = o.F[4] = .13; o.F[2] = o.F[5] = a.stirrup || .62; o.lean = a.rideLean || 0; if (a.sidearm) { R(o, 1, .02 + a.aimTurn * .28, .19 + a.shotKick * .09, -.54, .4); o.twist = a.aimTurn * .65; } },
  hamper(o, a, t) { a.sitTo = 1; const s = a.sway || 0, j = .012 * sin(t * 23); L(o, 1, .17, -.36 + j, -.20, .5); R(o, 1, .17, -.36 - j, -.20, .5); o.F[0] = .02; o.F[3] = -.02; o.F[1] = o.F[4] = .60; o.F[2] = .52 + j; o.F[5] = .52 - j; o.lean = -.16; o.chest = -.16 * s; o.look = .1 * s; o.nod = -.12; },
  steer(o, a, t) { a.sitTo = 1; held(o, a); o.F[1] = o.F[4] = .55; o.F[2] = o.F[5] = .05; if (a.rim < 0) o.look = .12 * sin(a.t * .6); },
  push(o, a, t) { const h = a.haste || 0, w = a.load || 0; L(o, 1, .21, -.31 + .03 * h, -.40 - .05 * h, .75); R(o, 1, .21, -.31 + .03 * h, -.40 - .05 * h, .75); o.lean = .07 + .13 * h + .07 * w; o.crouch = .02 + .03 * w; o.nod = -.03 - .1 * h; o.rate = 14; },
  fetch(o, a, t) { const w = bell(a.reach ?? 9, 0, .1, .2, .5), i = .015 * sin(t * 2.3); L(o, 1, .16, -.16 + i, -.34 - .24 * w, .8); R(o, 1, .12, -.14 - i - .10 * w, -.36 - .30 * w, .8); o.lean = .12 + .2 * w; o.nod = -.3; o.crouch = .04 + .04 * w; o.rate = 26; },
  offer(o, a, t) { const w = bell(t, 0, .35, 2.1, 2.6); held(o, a); R(o, 1, .12 - .30 * w, -.22 + .22 * w, -.34 - .14 * w, .7); o.chest = .46 * w; o.look = .55 * w; o.lean = .04 * w; o.rate = 12; return t < 2.6; },
  accept(o, a, t) { const w = bell(t, 0, .3, .9, 1.5); held(o, a); R(o, 1, .17 + .14 * w, -.15 + .14 * w, -.48 + .10 * w, .7); o.chest = -.30 * w; o.look = -.6 * w; o.nod = -.1 * w; o.rate = 12; return t < 1.5; },
  press(o, a, t) { const w = bell(t, .1, .35, .5, .9); held(o, a); L(o, 1, .14 + .05 * w, -.18 + .17 * w, -.32 - .24 * w, .5); o.lean = .16 * w; o.nod = -.2 * w; o.look = .2 * w; o.rate = 20; return t < .9; },
  holler(o, a, t) { const w = bell(t, 0, .18, 1.9, 2.3), j = .03 * sin(t * 13) * w; held(o, a); L(o, 1, .14 + .16 * w, -.16 + .36 * w + j, -.42 + .10 * w, .9); o.chest = .25 * w; o.look = .6 * w; o.nod = .08 * w + j; o.lean = .05 * w; o.rate = 16; return t < 2.3; },
  gab(o, a, t) { const w = bell(t, 0, .25, 1.5, 1.9), b = .035 * sin(t * 7.4) * w, H = a.who === 'mack' ? R : L; held(o, a); H(o, 1, .15 + .09 * w, -.18 + .17 * w + b, -.40 + .08 * w, .8); o.look = (a.who === 'mack' ? -.35 : .35) * w; o.nod = -.02 + .05 * sin(t * 5.1) * w; o.chest = (a.who === 'mack' ? -.1 : .1) * w; o.rate = 9; return t < 1.9; },
  lost(o, a, t) { const w = bell(t, 0, .3, 1.7, 2.1); L(o, 1, .20, .00 - .04 * w, -.38, .5); R(o, 1, .20, .00 - .04 * w, -.38, .5); o.nod = -.34 * w; o.look = .1 * sin(t * 5) * w; o.rate = 12; return t < 2.1; },
  mirror(o, a, t) { const w = bell(t, 0, .25, 1.4, 1.9); held(o, a); o.look = .62 * w; o.nod = .04 * w; o.lean = .05 * w; o.rate = 9; return t < 1.9; },
  stir(o, a, t) { STANCE.hip?.(o); R(o, 1, .1 + .09 * sin(t * 3), -.1, -.36 + .07 * cos(t * 3), 1); o.nod = -.2; },
  tote(o, a) { const h = a.haste || 0, j = .01 * sin(a.t * 7); L(o, 1, .25, -.33 + j, -.47, .7); R(o, 1, .25, -.33 - j, -.47, .7); o.lean = -.05 + .05 * h; o.crouch = .05; o.nod = -.06; o.rate = 16; },
  despair(o, a) { a.sitTo = 1; held(o, a); o.F[1] = o.F[4] = .55; o.F[2] = o.F[5] = .05; o.lean = .52; o.nod = -.5; o.rate = 7; },
  lick(o, a, t) { const w = bell(t, 0, .5, 2.3, 2.9), u = smooth((t - .6) / 1.6); L(o, w, .24, -.16 + .1 * u, -.40, .8); R(o, w, .24, -.16 + .1 * u, -.40, .8); o.lean = (.40 - .16 * u) * w; o.nod = mix(-.42, .46, u) * w; o.crouch = .46 - .1 * u * w; o.rate = 12; return t < 3.3; },
  headlock(o, a) { const s = .012 * sin(a.t * 9); R(o, 1, -.06, .0 + s, -.40, 1.1); L(o, 1, .05, .07 + s, -.34, 1.2); o.lean = .04; o.dx = .03 * sin(a.t * 3.1); o.rate = 14; },
  choked(o, a) { const s = .02 * sin(a.t * 11); L(o, 1, .09, -.01 + s, -.17, 1.3); R(o, 1, .09, .0 - s, -.17, 1.3); o.crouch = .13; o.lean = -.10; o.nod = .12 + .06 * sin(a.t * 7); o.dx = .03 * sin(a.t * 3.1); o.look = .18 * sin(a.t * 4.3); o.rate = 14; },
  lean(o, a, t) { o.lean = -.09; STANCE.crossed(o); o.F[4] = .10; o.look = .25 * sin(a.t * .5 + a.seed); },
};
export const LOOPS = new Set(['idle', 'stir', 'talk', 'argue', 'text', 'drunk', 'phone', 'sit', 'dance', 'floss', 'cower', 'hands', 'ride', 'steer', 'lean', 'aim', 'guard', 'windup', 'push', 'hamper', 'fetch', 'despair', 'tote', 'headlock', 'choked']);
export { mix, sat, smooth, bell };

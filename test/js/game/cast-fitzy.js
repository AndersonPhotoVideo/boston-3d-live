import { ACTS } from './cast-acts.js';

const { sin, abs, max, min } = Math, mix = (a, b, t) => a + (b - a) * t, smooth = t => (t = max(0, min(1, t)), t * t * (3 - 2 * t)), bell = (t, a, b, c, d) => smooth((t - a) / (b - a)) * (1 - smooth((t - c) / (d - c)));
const L = (o, ...v) => v.forEach((q, i) => { o.L[i] = q; }), R = (o, ...v) => v.forEach((q, i) => { o.R[i] = q; }), F = (o, ...v) => v.forEach((q, i) => { o.F[i] = q; });
const planted = o => { F(o, -.05, .17, 0, .07, -.19, 0); o.crouch = max(o.crouch, .075); };
const fight = name => (o, a, t) => { const on = ACTS[name](o, a, t); planted(o); return on; };

export const FITZY = {
  ...ACTS,
  sit(o, a, t) { const b = .5 + .5 * sin(a.t * 1.1); a.sitTo = 1; o.lean = .30 + .012 * b; L(o, .97, .055, -.13 + .004 * b, -.37, 1.5); R(o, .97, .035, -.10 + .004 * b, -.39, 1.5); F(o, -.13, .40, 0, .13, .40, 0); o.look = .3 * sin(a.t * .4); o.nod = .16 + .03 * sin(a.t * .7); },
  point(o, a, t) { const w = bell(t, 0, .22, 1.5, 1.9), j = .02 * sin(t * 9) * w; R(o, w, .31, .20 + j, -.45, .7); o.chest = .34 * w; o.look = -.12 * w; o.lean = .09 * w; o.nod = -.04 * w; F(o, -.03 * w, -.07 * w, 0, .04 * w, .11 * w, 0); o.rate = 15; return t < 1.9; },
  phone(o, a, t) { R(o, .97, .165, .335, -.105, .9); o.look = -.08 + .10 * sin(a.t * .5); o.dx = .025 * sin(a.t * .7); o.nod = -.05 + .03 * sin(a.t * 3); },
  drink(o, a, t) { const w = bell(t, 0, .35, 1.0, 1.4); R(o, .97, mix(.17, .05, w), mix(-.05, .33, w), mix(-.27, -.235, w), .6 + w * 2.4); L(o, .6 * w, .33, -.30, -.04, .8); o.nod = .34 * w; o.lean = -.10 * w; o.rate = 10; return t < 1.4; },
  cheer(o, a, t) { const w = bell(t, 0, .2, 2.2, 2.6), h = abs(sin(t * 7)); L(o, w, .45 + .02 * sin(t * 9), .54 + .05 * h, -.08, .9); R(o, w, .45 + .02 * sin(t * 8 + 1), .55 + .05 * h, -.08, .9); F(o, -.06 * w, 0, .05 * h * w, .06 * w, 0, .05 * h * w); o.up = .055 * h * w; o.nod = .12 * w; o.crouch = .05 * (1 - h) * w; o.rate = 15; return t < 2.6; },
  guard(o, a, t) { const s = a.t + a.seed; L(o, .97, .30, .17 + .015 * sin(s * 6), -.36, .55); R(o, .97, .10, .185 + .015 * sin(s * 6 + 1), -.245, .7); o.chest = -.42; o.look = .20; o.lean = .08; o.rate = 12; planted(o); o.dx = .03 * sin(s * 5); o.up = -.01 * abs(sin(s * 5)); },
  text(o, a, t) { ACTS.text(o, a, t); R(o, .97, .13, .03, -.36, .8); o.nod = -.24; },
  puff(o, a, t) { const on = ACTS.puff(o, a, t); o.R[3] -= .05; return on; },
  jab(o, a, t) { const on = ACTS.jab(o, a, t), k = max(0, -o.L[3] - .2) / .4; o.L[1] = mix(.14, .10, k); o.L[2] = .20; planted(o); return on; }, punch: fight('punch'), hook: fight('hook'),
};

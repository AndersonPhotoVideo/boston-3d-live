import { ACTS, LOOPS, mix, sat, smooth, bell } from './cast-acts.js';
import { place as at, spin } from '../life/people-motion.js';

const { sin, cos, hypot, max, floor, PI } = Math;
const L = (o, x, y, z, out = .5, k = 1) => { o.L[0] = k; o.L[1] = x; o.L[2] = y; o.L[3] = z; o.L[4] = out; }, R = (o, x, y, z, out = .5, k = 1) => { o.R[0] = k; o.R[1] = x; o.R[2] = y; o.R[3] = z; o.R[4] = out; };
const lay = (o, a, left, right) => { const f = o.F; f[0] = left[0]; f[1] = left[1]; f[2] = left[2] || 0; f[3] = right[0]; f[4] = right[1]; f[5] = right[2] || 0; a.sitTo = 1; }, wide = (o, l = .035, r = .035) => { o.F[0] = -l; o.F[3] = r; };
const flinch = (o, a) => { const w = bell(a.flinch || 0, 0, .08, .2, .55); if (!(a.flinch > 0) || w <= 0) return; const s = a.hitSide || 1; o.look += .5 * s * w; o.nod += .25 * w; o.lean -= .05 * w; o.rate = 24; };
const tell = a => a.telling || 0;

const FOLK = {
  folkWall(o, a) {
    const t = a.t, w = tell(a), b = sin(t * 5.3) * .02 * w, g = .5 + .5 * sin(t * 1.7);
    lay(o, a, [.0, .47], [.05, .80, -.068]); o.lean = -.035 + .03 * w; o.rate = 5;
    L(o, .10, .152 + b, -.41, .9); R(o, mix(.19, .25, w), mix(-.165, .0 + .07 * g, w) + b, mix(-.27, -.35, w), .9);
    o.nod = -.04 + .04 * sin(t * .7) + .04 * sin(t * 4.9) * w; o.look = .25 * sin(t * .31 + a.seed) * (1 - w); flinch(o, a);
  },
  folkHand(o, a) {
    const t = a.t, w = tell(a), p = max(0, sin(t * 2.2)) * (sin(t * .37) > .1 ? 1 : 0) * (1 - w);
    lay(o, a, [.0, .50], [.06, .43]); o.lean = -.03 + .02 * w; o.chest = .10; o.rate = 6;
    L(o, .12, .10 + .03 * sin(t * 4.7) * w, -.38, .9); R(o, .33, -.225 + .03 * p, -.04, .5);
    o.nod = -.06 - .10 * (1 - w) + .04 * sin(t * 4.2) * w; o.look = -.18 * (1 - w) + .1 * sin(t * .4); flinch(o, a);
  },
  folkCrate(o, a) {
    const t = a.t, w = tell(a), h = smooth(sat(sin(t * .33 + a.seed) * 2)) * (1 - w), b = .03 * sin(t * 5) * w;
    lay(o, a, [-.05, .40], [.05, .36]); o.lean = mix(.115, .085, w) + .03 * h; o.rate = 5;
    L(o, .095, -.052, -.41, .9); R(o, mix(.085, .17, w), mix(-.022, .05, w) + b, mix(-.42, -.40, w), .9);
    o.nod = .06 - .22 * h + .05 * sin(t * 4.4) * w; o.look = .42 * h; flinch(o, a);
  },
  folkBench(o, a) {
    const t = a.t, w = tell(a), c = (t * .21 + a.seed) % 1, d = bell(c, 0, .12, .2, .3), s = bell(c, .34, .46, .52, .7) * (1 - w * .5), b = .03 * sin(t * 5.2) * w;
    lay(o, a, [.035, .42], [.035, .47]); o.lean = .012 + .03 * s; o.rate = 7;
    L(o, .135, -.162, -.285, 1.2); R(o, mix(mix(.155, .36, d), .27, s) + .07 * w, mix(mix(-.165, -.02, d), .0, s) + b + .06 * w, mix(mix(-.29, -.15, d), -.43, s), 1.1);
    o.chest = .12 * s; o.nod = -.13 * (1 - w) + .04 * sin(t * 4) * w; o.look = .28 * sin(t * .5) * (1 - w); flinch(o, a);
  },
  folkSign(o, a) {
    const t = a.t, w = tell(a), b = .012 * sin(t * 6) * w;
    wide(o); L(o, .195, -.20, -.215, .9); R(o, .195, -.20, -.215, .9); o.chest = b * 3; o.dx = .022 * sin(t * .5); o.lean = .05 * w; o.nod = -.02 + .05 * sin(t * 5) * w; o.look = .34 * sin(t * .6 + a.seed) * (1 - w); o.rate = 8; flinch(o, a);
  },
  folkSweep(o, a) {
    const t = a.t, w = tell(a), q = sin(t * 2.3) * (1 - w * .85);
    wide(o); R(o, .05, .045, -.235, 1.3); L(o, .0, -.20, -.36, 1.2); o.chest = .05 + .24 * q; o.dx = .02 * q; o.lean = .045; o.nod = -.20 * (1 - w) + .05 * sin(t * 5) * w; o.look = -.1 * q; o.rate = 9; flinch(o, a);
  },
  folkList(o, a) {
    const t = a.t, w = tell(a), s = floor(t * .33 + a.seed) % 3, n = s ? 1 : 0, f = sin(t * 11) * .012 * n * (1 - w);
    wide(o); L(o, .055, -.125, -.305, 1.1); R(o, mix(.055 + f, .20, w), mix(-.04 + f * .5, .02 + .04 * sin(t * 5), w), mix(-.285, -.35, w), .9);
    o.dx = .018 * sin(t * .55); o.nod = mix(n ? -.26 : -.02, .05 * sin(t * 4.6), w); o.look = n ? 0 : .42 * sin(t * .9) * (1 - w); o.rate = 8; flinch(o, a);
  },
  folkMeasure(o, a) {
    const t = a.t, w = tell(a), s = sin(t * .28 + a.seed);
    wide(o); R(o, .25, .03, -.28, 1.35); L(o, mix(.335, .25, w), mix(-.29, -.01 + .05 * sin(t * 4.8), w), mix(-.10, -.35, w), .9); o.nod = mix(s > 0 ? -.3 : -.05, .04 * sin(t * 4.3), w); o.look = mix(-.12, 0, w); o.rate = 6; flinch(o, a);
  },
  folkConduct(o, a) {
    const t = a.t, w = tell(a), p = (t * .62) % 1 * 4, i = floor(p), u = smooth(p - i), P = [[.14, -.10], [.02, -.02], [.31, -.01], [.17, .20]], A = P[(i + 3) % 4], B = P[i], x = mix(A[0], B[0], u), y = mix(A[1], B[1], u) + .03 * sin(u * PI), q = sin(t * .62 * PI), big = .72 + .28 * sin(t * .4);
    wide(o); R(o, .17 + (x - .17) * big, .03 + (y - .03) * big, -.34, 1.2); L(o, .20 + .05 * q, -.04 + .11 * q * (1 - w * .5), -.33, 1.3);
    o.chest = .10 * sin(t * 1.95); o.dx = .025 * sin(t * 1.95); o.nod = .03 + .06 * cos(t * 3.9); o.look = .35 * sin(t * .6) * (1 - w); o.rate = 15; flinch(o, a);
  },
};
Object.assign(ACTS, FOLK); for (const k in FOLK) LOOPS.add(k);

const p = [0, 0, 0], e = [0, 0, 0], g = [0, 0, 0];
function swing(d, o, b, J, sx, sy, sz, sw) {
  const k = o + b * 8, j = b * 3; at(p, d, o, b, J[j], J[j + 1], J[j + 2]);
  const x = d[k], y = d[k + 1], z = d[k + 2], w = d[k + 3];
  d[k] = sw * x + sx * w + sy * z - sz * y; d[k + 1] = sw * y - sx * z + sy * w + sz * x; d[k + 2] = sw * z + sx * y - sy * x + sz * w; d[k + 3] = sw * w - sx * x - sy * y - sz * z;
  spin(e, d[k], d[k + 1], d[k + 2], d[k + 3], J[j], J[j + 1], J[j + 2]); d[k + 4] = p[0] - e[0]; d[k + 5] = p[1] - e[1]; d[k + 6] = p[2] - e[2];
}
function turnTo(d, o, b, J, from, to) {
  let x = from[1] * to[2] - from[2] * to[1], y = from[2] * to[0] - from[0] * to[2], z = from[0] * to[1] - from[1] * to[0], w = 1 + from[0] * to[0] + from[1] * to[1] + from[2] * to[2]; const l = hypot(x, y, z, w) || 1;
  swing(d, o, b, J, x / l, y / l, z / l, w / l);
}

const unit = v => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const along = (d, o, b) => { const k = o + b * 8; spin(g, d[k], d[k + 1], d[k + 2], d[k + 3], 0, 0, -1); return [g[0], g[1], g[2]]; };

export const FIT = {
  toes(a, d, o, M, side, up) {
    const b = side ? 17 : 13, c = cos(a.h), s = sin(a.h), h = up / 2; swing(d, o, b, a.B.J, sin(h) * c, 0, sin(h) * s, cos(h));
    const J = a.B.J, j = (b + 1) * 3, n = at([0, 0, 0], d, o, b, J[j], J[j + 1], J[j + 2]), k = o + (b + 1) * 8, f = o + b * 8; for (let i = 0; i < 4; i++) d[k + i] = d[f + i];
    spin(e, d[k], d[k + 1], d[k + 2], d[k + 3], J[j], J[j + 1], J[j + 2]); for (let i = 0; i < 3; i++) d[k + 4 + i] = n[i] - e[i];
  },
  pole(a, d, o, M) {
    const l = at([0, 0, 0], d, o, 7, ...M.grip[0]); for (let n = 0; n < 3; n++) { const r = at([0, 0, 0], d, o, 10, ...M.grip[1]); turnTo(d, o, 10, a.B.J, along(d, o, 10), unit([r[0] - l[0], r[1] - l[1], r[2] - l[2]])); }
  },
  baton(a, d, o) { const q = .25 * sin(a.t * 3.9), c = cos(a.h), s = sin(a.h); turnTo(d, o, 10, a.B.J, along(d, o, 10), unit([s * .62 + c * (q - .22), .78, -c * .62 + s * (q - .22)])); },
  upright(a, d, o) { turnTo(d, o, 10, a.B.J, along(d, o, 10), unit([sin(a.h) * -.04, 1, cos(a.h) * .04])); },
};

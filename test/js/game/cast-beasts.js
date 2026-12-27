import { HEAD_TEXELS } from '../life/people-draw.js';
import { skinMaterial, skinMesh, kit, sculptSteps } from './cast-skin.js';

const { sin, cos, abs, hypot, min, max, atan2, exp, sqrt, random, PI, floor } = Math, TAU = PI * 2;
const near = a => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; }, mix = (a, b, t) => a + (b - a) * t, sat = t => t < 0 ? 0 : t > 1 ? 1 : t, smooth = t => (t = sat(t), t * t * (3 - 2 * t)), bell = (t, a, b, c, d) => smooth((t - a) / (b - a)) * (1 - smooth((t - c) / (d - c)));
const NB = 30, WIDE = HEAD_TEXELS + NB * 2, ROW = WIDE * 4;
const both = f => [f(-1, 0), f(1, 1)].flat(9);

function horse() {
  const C = 0x5c2913, D = 0x1c0e0b, H = 0x1c1715, S = 0xf0e9dd, fl = s => 5 + (s > 0 ? 3 : 0), bl = s => 11 + (s > 0 ? 3 : 0);
  return {
    r: .52, mass: .5, height: 2.3, soft: .06, cell: [.034, .05], turn: 2.6, accel: 3.4, hp: 400, seat: [0, 1.52, -.10], look: 1, brave: true,
    J: { 0: [0, 1.25, .05], 1: [0, 1.36, -.55], 2: [0, 1.76, -.86], 3: [0, 2.04, -1.02], 4: [0, 1.93, -1.12], 17: [0, 1.42, .82], 18: [0, 1.02, .98], ...Object.assign({}, ...[-1, 1].map(s => ({ [fl(s)]: [s * .16, 1.02, -.55], [fl(s) + 1]: [s * .155, .56, -.56], [fl(s) + 2]: [s * .155, .17, -.55], [bl(s)]: [s * .15, 1.12, .52], [bl(s) + 1]: [s * .155, .60, .76], [bl(s) + 2]: [s * .155, .18, .68] }))) },
    up: { 1: 0, 2: 1, 3: 2, 4: 3, 17: 0, 18: 17 },
    legs: [[fl(-1), 0, -1, 0], [fl(1), 0, 1, 0], [bl(-1), 1, -1, 0], [bl(1), 1, 1, 0]].map(([b, back, side]) => ({ b, par: 0, bend: back ? 1 : -1, back, side, hoof: true })),
    parts: [
      { b: 0, a: [0, 1.21, -.42], c: [0, 1.20, .36], r: .30, e: .295, s: [.92, 1.03, 1], ink: C }, { b: 0, a: [0, 1.19, -.60], r: .235, s: [.92, 1.05, .8], ink: C }, { b: 0, a: [0, 1.30, .52], r: .275, s: [.92, .98, 1.02], ink: C }, { b: 0, a: [0, 1.46, -.40], c: [0, 1.42, .1], r: .11, e: .10, s: [.7, 1, 1], ink: C, k: .12 },
      { b: 1, a: [0, 1.36, -.60], c: [0, 1.74, -.86], r: .205, e: .135, s: [.62, 1, 1], ink: C, k: .12 }, { b: 2, a: [0, 1.74, -.86], c: [0, 2.0, -1.01], r: .135, e: .115, s: [.68, 1, 1], ink: C, k: .06 },
      { b: 3, a: [0, 2.03, -1.05], c: [0, 1.73, -1.40], r: .115, e: .066, s: [.80, 1, 1], ink: C, k: .05 }, ...both(s => ({ b: 3, a: [s * .045, 1.95, -1.10], r: .085, s: [.7, 1, 1], ink: C, k: .04 })), { b: 3, a: [0, 1.715, -1.415], r: .070, s: [.9, 1, 1], ink: 0x3b2220, k: .03 }, { b: 4, a: [0, 1.80, -1.22], c: [0, 1.665, -1.375], r: .045, e: .04, s: [.8, 1, 1], ink: 0x4a2a20, k: .02 },
      ...both(s => [{ b: 3, a: [s * .055, 2.12, -1.0], c: [s * .068, 2.27, -1.01], r: .033, e: .008, s: [1, 1, .6], ink: C, k: .02 }, { b: 3, a: [s * .042, 1.735, -1.462], r: .013, ink: 0x120a0a, k: .004 }]),
      { b: 1, a: [0, 1.52, -.50], c: [0, 1.83, -.73], r: .045, e: .052, s: [.7, 1, 1], ink: D, k: .02 }, { b: 2, a: [0, 1.83, -.73], c: [0, 2.13, -.94], r: .052, e: .045, s: [.7, 1, 1], ink: D, k: .02 }, ...[...Array(9)].map((_, i) => { const u = i / 8; return { b: u < .5 ? 1 : 2, a: [.03, 1.53 + u * .58, -.52 - u * .41], c: [.118 - .02 * u, 1.36 + u * .55, -.53 - u * .40 + .02 * (i % 2)], r: .042, e: .020, s: [.6, 1, 1], ink: D, k: .035 }; }), { b: 3, a: [0, 2.15, -1.03], c: [.012, 2.00, -1.20], r: .040, e: .012, s: [.9, 1, .8], ink: D, k: .015 },
      { b: 17, a: [0, 1.44, .74], c: [0, 1.30, .90], r: .05, e: .062, ink: D, k: .05 }, { b: 17, a: [0, 1.30, .90], c: [0, 1.02, .98], r: .062, e: .085, ink: D, k: .05 }, { b: 18, a: [0, 1.02, .98], c: [0, .72, .99], r: .085, e: .075, ink: D, k: .05 }, { b: 18, a: [0, .72, .99], c: [0, .40, .95], r: .075, e: .015, ink: D, k: .05 },
      ...both(s => [{ b: 0, a: [s * .13, 1.22, -.54], c: [s * .16, .98, -.54], r: .155, e: .10, s: [.8, 1, 1], ink: C, k: .08 }, { b: fl(s), a: [s * .16, 1.0, -.55], c: [s * .155, .60, -.56], r: .098, e: .054, ink: C, k: .04 }, { b: fl(s) + 1, a: [s * .155, .565, -.565], r: .060, ink: C, k: .03 }, { b: fl(s) + 1, a: [s * .155, .53, -.56], c: [s * .155, .19, -.55], r: .043, e: .036, ink: D, k: .02 }, { b: fl(s) + 1, a: [s * .155, .175, -.55], r: .048, ink: s > 0 ? S : D, k: .02 }, { b: fl(s) + 2, a: [s * .155, .14, -.565], c: [s * .155, .055, -.60], r: .042, e: .056, ink: s > 0 ? S : D, k: .02 }, { b: fl(s) + 2, a: [s * .155, .032, -.605], r: .066, s: [1, .55, 1.12], ink: H, k: .008 },
        { b: 0, a: [s * .13, 1.24, .50], c: [s * .15, .98, .56], r: .21, e: .15, s: [.72, 1, 1], ink: C, k: .08 }, { b: bl(s), a: [s * .148, 1.06, .53], c: [s * .155, .65, .735], r: .165, e: .060, s: [.8, 1, 1], ink: C, k: .05 }, { b: bl(s) + 1, a: [s * .155, .61, .76], r: .062, s: [.8, 1, 1.1], ink: C, k: .03 }, { b: bl(s) + 1, a: [s * .155, .56, .755], c: [s * .155, .20, .69], r: .046, e: .039, ink: D, k: .02 }, { b: bl(s) + 1, a: [s * .155, .18, .685], r: .050, ink: s < 0 ? S : D, k: .02 }, { b: bl(s) + 2, a: [s * .155, .145, .67], c: [s * .155, .055, .635], r: .043, e: .056, ink: s < 0 ? S : D, k: .02 }, { b: bl(s) + 2, a: [s * .155, .032, .63], r: .066, s: [1, .55, 1.12], ink: H, k: .008 }]),
    ],
    paint(c, x, y, z, b, nx, ny, nz) { if (b === 3 && abs(x) < .022 + .012 * sat((y - 1.8) * 5) && nz < -.15 && y < 2.06 && y > 1.74) c.setHex(0xf3eee6); else { const k = .86 + .22 * sat(.5 + ny * .5); c.multiplyScalar(k); } },
    more(T, K) {
      const navy = 0x17233f, gold = 0xe2b13c, hide = 0x2a1710, g = [];
      const cloth = (r, l, z, ink, w = 1.05) => { const o = new T.CylinderGeometry(r, r, l, 26, 1, true, PI / 2 - w - PI / 2, w * 2); return K.fit(K.put(o, { at: [0, 1.235, z], turn: [PI / 2, 0, 0], size: [.9, 1, 1.02] }), ink, 0); };
      const arch = (r, l, z, ink, w) => { const N = 22, p = [], f = (a, q) => [sin(a) * r * .9, 1.235 + cos(a) * r * 1.02 + (abs(a) < .3 ? .025 * (1 - abs(a) / .3) : 0), z + q]; for (let i = 0; i < N; i++) { const a = -w + i / N * w * 2, b = -w + (i + 1) / N * w * 2, A = f(a, -l / 2), B = f(b, -l / 2), C = f(b, l / 2), D = f(a, l / 2); p.push(...A, ...D, ...B, ...B, ...D, ...C); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.computeVertexNormals(); return K.fit(o, ink, 0); };
      g.push(arch(.327, .74, -.08, gold, 1.36), arch(.332, .68, -.08, navy, 1.32), arch(.341, .44, -.12, hide, .95));
      for (const s of [-1, 1]) { g.push(K.cord([[s * .22, 1.47, -.13], [s * .30, 1.32, -.13], [s * .325, 1.12, -.13], [s * .335, .86, -.13]], .011, hide, 0), K.ring(.052, .008, 0xb9bcc2, 0, { at: [s * .335, .815, -.13], turn: [0, PI / 2 + .2, 0] })); g.push(K.cord([[s * .072, 1.79, -1.335], [s * .098, 1.89, -1.19], [s * .102, 2.03, -1.045], [s * .058, 2.142, -.985]], .0075, hide, 3), K.ring(.02, .004, 0xb9bcc2, 3, { at: [s * .062, 1.755, -1.345], turn: [0, PI / 2, 0] })); }
      g.push(K.fit(K.put(new T.TorusGeometry(1, .11, 6, 22), { at: [0, 1.835, -1.285], turn: [-.86 + PI / 2, 0, 0], size: [.074, .088, .07] }), hide, 3), K.ball(.035, 0xe2b13c, 0, { at: [0, 1.20, -.792], size: [1, 1, .4] }), ...eyes(K, .080, 1.985, -1.145, .030, { lid: 0x5a2814 }));
      return g;
    },
    late: (K, sculpt) => [{ b: 0, a: [0, 1.575, .05], c: [0, 1.535, -.18], r: .115, e: .10, s: [1.25, .42, 1], ink: 0x3a2014, k: .06 }, { b: 0, a: [0, 1.60, .13], r: .09, s: [1.35, .65, .5], ink: 0x3a2014, k: .06 }, { b: 0, a: [0, 1.60, -.285], r: .06, s: [.8, 1.05, .6], ink: 0x3a2014, k: .06 }],
    gait(v) { return v < 2.3 ? { hz: .52 + v * .22, duty: .62, lift: .13, ph: [.25, .75, 0, .5], bob: .018, pitch: .012, neck: .05 } : v < 6 ? { hz: 1.12 + v * .07, duty: .42, lift: .20, ph: [.5, 0, 0, .5], bob: .055, pitch: .01, neck: .02 } : { hz: 1.72 + v * .035, duty: .24, lift: .30, ph: [.58, .72, .02, .16], bob: .10, pitch: .10, neck: .13 }; },
  };
}
const wing = (T, K, b, s, { at, inner, outer, chord, ink, tip, band }) => {
  const x = at[0], y = at[1], z = at[2], out = [];
  const Cs = new T.Color(ink), Ct = new T.Color(tip), Cb = new T.Color(band);
  const slab = (bone, x0, x1, c0, c1, n) => { const P = [], C = [], M = 6, at = (i, j, side) => { const u = i / n, w = mix(x0, x1, u), c = mix(c0, c1, u), q = mix(-.36, .64, j / M) * c + (bone === b ? 0 : .10 * u) + (j === M ? .018 * (i % 2 ? 1 : -.6) : 0); return [x + s * w, y - 3.1 * (q - .035) ** 2 + (side ? .007 : -.007) * (1 - j / M * .8), z + q]; };
    const ink = j => j >= M - 1 && bone !== b ? Ct : j < 1 ? Cb : Cs; for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) for (const side of [1, 0]) { const A = at(i, j, side), B = at(i + 1, j, side), D = at(i, j + 1, side), E = at(i + 1, j + 1, side), k = ink(j), f = (side ? 1 : -1) * s > 0; P.push(...(f ? [...A, ...D, ...B, ...B, ...D, ...E] : [...A, ...B, ...D, ...B, ...E, ...D])); const d = 1 - .10 * (i % 2); for (let v = 0; v < 6; v++) C.push(k.r * d, k.g * d, k.b * d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const f = K.fit(g, ink, bone); f.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return f; };
  out.push(slab(b, 0, inner, chord, chord * .98, 5), slab(b + 1, inner - .01, inner + outer, chord * .98, chord * .34, 9)); return out;
};
function goose() {
  const K0 = 0x15151b, B = 0x7f6a55, L = 0xb8a58a, W = 0xf1ede3, lg = s => s > 0 ? 12 : 9;
  return {
    r: .24, mass: .02, height: .95, soft: .02, cell: [.0145, .021], turn: 7, accel: 7, hp: 34, bird: true, wings: 5, bite: 5, biteAt: 1.75, chase: 4.6, noise: 'honk',
    J: { 0: [0, .40, .02], 1: [0, .45, -.24], 2: [0, .66, -.34], 3: [0, .87, -.345], 4: [0, .872, -.40], 5: [-.10, .47, -.13], 6: [-.32, .47, -.13], 7: [.10, .47, -.13], 8: [.32, .47, -.13], 15: [0, .45, .30], ...Object.assign({}, ...[-1, 1].map(s => ({ [lg(s)]: [s * .072, .33, .03], [lg(s) + 1]: [s * .075, .19, .06], [lg(s) + 2]: [s * .075, .035, .02] }))) },
    up: { 1: 0, 2: 1, 3: 2, 4: 3, 5: 0, 6: 5, 7: 0, 8: 7, 15: 0 },
    legs: both(s => ({ b: lg(s), par: 0, bend: 1, back: 0, side: s })),
    parts: [{ b: 0, a: [0, .40, -.14], c: [0, .43, .18], r: .155, e: .125, s: [.95, 1, 1], ink: B }, { b: 0, a: [0, .385, -.20], r: .135, ink: L, k: .05 }, { b: 0, a: [0, .40, .27], r: .088, ink: W, k: .05 }, { b: 15, a: [0, .445, .30], c: [0, .465, .47], r: .06, e: .035, s: [1.3, .4, 1], ink: 0x241f1d, k: .03 },
      { b: 1, a: [0, .45, -.25], c: [0, .66, -.335], r: .080, e: .046, ink: K0, k: .06 }, { b: 2, a: [0, .66, -.34], c: [0, .86, -.345], r: .046, e: .043, ink: K0, k: .03 }, { b: 3, a: [0, .895, -.352], c: [0, .888, -.42], r: .058, e: .042, ink: K0, k: .02 }, ...both(s => [{ b: 3, a: [s * .030, .872, -.352], r: .040, s: [.75, 1.15, 1], ink: W, k: .003 }]), { b: 3, a: [0, .889, -.445], c: [0, .874, -.53], r: .027, e: .015, s: [1, .75, 1], ink: 0x2b2b31, k: .008 }, { b: 4, a: [0, .866, -.42], c: [0, .857, -.515], r: .016, e: .010, s: [1.2, .7, 1], ink: 0x2b2b31, k: .004 }, { b: 4, a: [0, .874, -.43], c: [0, .868, -.50], r: .008, e: .006, ink: 0xe0607a, k: 0 },
      ...both(s => [{ b: lg(s), a: [s * .072, .34, .03], c: [s * .075, .21, .055], r: .052, e: .020, ink: B, k: .03 }, { b: lg(s) + 1, a: [s * .075, .20, .06], c: [s * .075, .045, .022], r: .0165, e: .0145, ink: 0x26241f, k: .01 }, { b: lg(s) + 2, a: [s * .075, .022, .02], c: [s * .078, .012, -.075], r: .017, e: .046, s: [1, .26, 1], ink: 0x26241f, k: .01 }])],
    paint(c, x, y, z, b, nx, ny) { if (b === 0 && y > .3 && abs(x) > .02 && (z * 26 % 1 + 1) % 1 < .3 && c.r > .1 && c.r < .3) c.multiplyScalar(1.28); c.multiplyScalar(.88 + .18 * sat(.5 + ny * .5)); },
    more: (T, K) => [...both((s, i) => wing(T, K, 5 + i * 2, s, { at: [s * .10, .47, -.13], inner: .22, outer: .46, chord: .27, ink: 0x6d5a48, tip: 0x2a2320, band: 0xa08d74 })), ...eyes(K, .044, .916, -.388, .0165, { white: 0xf4f1ea, lid: 0x131217 })],
    gait(v) { return { hz: 1.25 + v * .62, duty: v > 2.2 ? .42 : .60, lift: .055 + min(.05, v * .015), ph: [0, .5], bob: .014, pitch: .02, neck: .05, roll: v > 2.2 ? .10 : .13 }; },
  };
}
function turkey() {
  const B = 0x4a3325, Dk = 0x2a1c15, lg = s => s > 0 ? 12 : 9;
  return {
    r: .28, mass: .03, height: 1.1, soft: .025, cell: [.017, .025], turn: 6, accel: 6, hp: 44, bird: true, wings: 5, bite: 6, biteAt: 1.8, chase: 4.2, noise: 'gobble', fan: true,
    J: { 0: [0, .60, .02], 1: [0, .68, -.24], 2: [0, .86, -.33], 3: [0, 1.02, -.34], 4: [0, 1.0, -.38], 5: [-.15, .66, -.13], 6: [-.36, .66, -.13], 7: [.15, .66, -.13], 8: [.36, .66, -.13], 15: [0, .66, .24], ...Object.assign({}, ...[-1, 1].map(s => ({ [lg(s)]: [s * .085, .46, .03], [lg(s) + 1]: [s * .088, .27, .07], [lg(s) + 2]: [s * .088, .035, .02] }))) },
    up: { 1: 0, 2: 1, 3: 2, 4: 3, 5: 0, 6: 5, 7: 0, 8: 7, 15: 0 }, legs: both(s => ({ b: lg(s), par: 0, bend: 1, back: 0, side: s })),
    parts: [{ b: 0, a: [0, .58, -.12], c: [0, .63, .16], r: .215, e: .16, s: [.95, 1, 1], ink: B }, { b: 0, a: [0, .60, -.20], r: .175, ink: Dk, k: .08 }, { b: 0, a: [0, .50, -.335], c: [0, .37, -.36], r: .014, e: .006, ink: 0x0c0a0a, k: .01 }, { b: 1, a: [0, .68, -.24], c: [0, .85, -.325], r: .085, e: .042, ink: Dk, k: .06 }, { b: 2, a: [0, .85, -.33], c: [0, 1.0, -.34], r: .038, e: .034, ink: 0xb5302a, k: .02 }, { b: 3, a: [0, 1.03, -.345], c: [0, 1.02, -.385], r: .045, e: .034, ink: 0x86a9cf, k: .015 }, { b: 3, a: [0, 1.012, -.41], c: [0, .99, -.465], r: .017, e: .007, ink: 0xd9b77a, k: .004 }, { b: 4, a: [0, .995, -.40], c: [0, .982, -.445], r: .011, e: .006, ink: 0xc79f60, k: .003 }, { b: 4, a: [0, .97, -.375], c: [0, .885, -.375], r: .018, e: .022, s: [.6, 1, 1], ink: 0xd0261f, k: .01 }, { b: 3, a: [.006, 1.045, -.405], c: [.018, .955, -.445], r: .010, e: .008, ink: 0xe0372d, k: .004 }, ...both(s => [{ b: 3, a: [s * .043, 1.041, -.377], r: .006, ink: 0x050507, k: 0 }]),
      ...both(s => [{ b: lg(s), a: [s * .085, .50, .02], c: [s * .088, .29, .065], r: .080, e: .026, ink: B, k: .04 }, { b: lg(s) + 1, a: [s * .088, .28, .07], c: [s * .088, .045, .022], r: .017, e: .015, ink: 0xc08a7c, k: .01 }, ...[-.5, 0, .5].map(q => ({ b: lg(s) + 2, a: [s * .088, .022, .015], c: [s * .088 + q * .075, .010, -.095 + abs(q) * .03], r: .013, e: .007, ink: 0xc08a7c, k: .006 })), { b: lg(s) + 2, a: [s * .088, .022, .02], c: [s * .088, .010, .07], r: .011, e: .006, ink: 0xc08a7c, k: .005 }])],
    paint(c, x, y, z, b, nx, ny) { if (b === 0 && c.r < .12) { const w = (sin(y * 60 + z * 25) + sin(z * 70)) * .5; if (w > .3) c.setHex(0x8a5a2a); else if (w < -.5) c.setHex(0x2f3a2a); } c.multiplyScalar(.86 + .2 * sat(.5 + ny * .5)); },
    more(T, K) { const g = both((s, i) => wing(T, K, 5 + i * 2, s, { at: [s * .15, .66, -.13], inner: .21, outer: .34, chord: .30, ink: 0x4a3626, tip: 0xcdbfa6, band: 0x6b4a2c })); g.push(...eyes(K, .033, 1.04, -.372, .0115, { white: 0xf4f1ea, lid: 0x5f86a8 }));
      for (let i = 0; i < 15; i++) { const a = (i / 14 - .5) * 2.75, z = .24 + (i % 2) * .008; for (const [r0, r1, w0, w1, c] of [[.05, .34, .018, .055, 0x5a3a22], [.34, .385, .055, .056, 0x15100d], [.385, .43, .056, .046, 0xd9b98a]]) for (const f of [1, -1]) { const u = [sin(a), cos(a)], n = [cos(a), -sin(a)], P = (r, w, s) => [u[0] * r + n[0] * w * s, .66 + u[1] * r + n[1] * w * s, z + r * .10], A = P(r0, w0, -1), B = P(r0, w0, 1), C = P(r1, w1, 1), E = P(r1, w1, -1), o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(f > 0 ? [...A, ...B, ...C, ...A, ...C, ...E] : [...A, ...C, ...B, ...A, ...E, ...C], 3)); o.computeVertexNormals(); g.push(K.fit(o, c, 15)); } } return g; },
    gait(v) { return { hz: 1.1 + v * .5, duty: v > 2.2 ? .42 : .60, lift: .08 + min(.06, v * .015), ph: [0, .5], bob: .016, pitch: .02, neck: .10, roll: .06 }; },
  };
}
function quad(o) {
  const { bodyY: y, len: l, leg, fw = .8, br } = o, F = -l * .42, Bk = l * .40, w = o.wide, up = leg / 2, li = [[5, F, 0, -1], [8, F, 0, 1], [11, Bk, 1, -1], [14, Bk, 1, 1]], J = {};
  for (const [b, z, back, s] of li) { J[b] = [s * w, leg, z]; J[b + 1] = [s * w, leg * .52, z + (back ? leg * .22 : leg * .06)]; J[b + 2] = [s * w, leg * .14, z + (back ? leg * .06 : 0)]; }
  return { J, legs: li.map(([b, , back, side]) => ({ b, par: 0, bend: back ? 1 : -1, back, side })) };
}
function dog() {
  const q = quad({ len: .42, leg: .27, wide: .075 }), K0 = 0x1d1a1c, W = 0xf4f0e8;
  return {
    r: .22, mass: .02, height: .62, soft: .02, cell: [.0135, .02], turn: 7, accel: 8, hp: 999, pet: true, chase: 6, noise: 'bark',
    J: { 0: [0, .33, 0], 1: [0, .37, -.19], 2: [0, .45, -.26], 3: [0, .52, -.30], 4: [0, .485, -.34], 17: [0, .39, .21], 18: [-.055, .60, -.285], 19: [.055, .60, -.285], ...q.J }, up: { 1: 0, 2: 1, 3: 2, 4: 3, 17: 0, 18: 3, 19: 3 }, legs: q.legs,
    parts: [{ b: 0, a: [0, .335, -.15], c: [0, .345, .15], r: .118, e: .095, s: [.92, 1, 1], ink: K0 }, { b: 0, a: [0, .32, -.185], r: .108, ink: W, k: .03 }, { b: 1, a: [0, .37, -.20], c: [0, .46, -.265], r: .080, e: .066, ink: K0, k: .04 }, { b: 3, a: [0, .545, -.295], r: .096, s: [1, .92, .95], ink: K0, k: .03 }, { b: 3, a: [0, .512, -.375], r: .058, s: [1.18, .78, .9], ink: W, k: .02 }, { b: 4, a: [0, .478, -.345], c: [0, .474, -.395], r: .036, e: .034, s: [1.2, .6, 1], ink: W, k: .012 }, { b: 4, a: [0, .492, -.36], c: [0, .489, -.418], r: .018, e: .016, s: [1.2, .5, 1], ink: 0xf08095, k: 0 }, { b: 3, a: [0, .538, -.425], r: .0165, s: [1.3, .9, .8], ink: 0x0b0a0b, k: .002 }, ...both((s, i) => [{ b: 18 + i, a: [s * .056, .60, -.28], c: [s * .080, .715, -.275], r: .036, e: .009, s: [1, 1, .4], ink: K0, k: .015 }]), { b: 17, a: [0, .39, .22], c: [0, .43, .275], r: .024, e: .012, ink: K0, k: .02 },
      ...q.legs.flatMap(L => { const a = q.J[L.b], b = q.J[L.b + 1], c = q.J[L.b + 2]; return [{ b: L.b, a: [a[0], a[1] + .02, a[2]], c: b, r: L.back ? .062 : .045, e: .026, s: [.75, 1, 1], ink: K0, k: .03 }, { b: L.b + 1, a: b, c, r: .025, e: .021, ink: L.back ? K0 : W, k: .012 }, { b: L.b + 2, a: [c[0], .026, c[2] - .012], c: [c[0], .020, c[2] - .035], r: .026, e: .022, s: [1, .8, 1], ink: W, k: .012 }]; })],
    paint(c, x, y, z, b) { if (b === 3 && abs(x) < .019 && z < -.30 && y > .52) c.setHex(W); },
    more: (T, K) => [K.fit(K.put(new T.TorusGeometry(1, .13, 6, 24), { at: [0, .425, -.238], turn: [PI / 2 + .62, 0, 0], size: [.079, .079, .085] }), 0xd4262c, 1), K.ball(.013, 0xe9c04a, 1, { at: [0, .372, -.305] }, 10), ...eyes(K, .060, .558, -.366, .030)],
    gait(v) { return v < 1.5 ? { hz: 1.3 + v * .5, duty: .6, lift: .04, ph: [.25, .75, 0, .5], bob: .006, pitch: .01, neck: .03 } : v < 4 ? { hz: 2 + v * .25, duty: .42, lift: .06, ph: [.5, 0, 0, .5], bob: .018, pitch: .01, neck: .02 } : { hz: 2.6 + v * .08, duty: .26, lift: .08, ph: [.5, .6, 0, .1], bob: .04, pitch: .16, neck: .1 }; },
  };
}
function rat() {
  const q = quad({ len: .20, leg: .075, wide: .042 }), G0 = 0x5b5048, P = 0xd99a94;
  return {
    r: .14, mass: .005, height: .24, soft: .012, cell: [.0085, .013], turn: 10, accel: 14, hp: 12, bite: 3, biteAt: 1.3, chase: 4.4, noise: 'squeak',
    J: { 0: [0, .085, 0], 1: [0, .10, -.10], 2: [0, .11, -.13], 3: [0, .12, -.155], 4: [0, .10, -.19], 17: [0, .085, .14], 18: [0, .06, .26], 19: [0, .045, .38], ...q.J }, up: { 1: 0, 2: 1, 3: 2, 4: 3, 17: 0, 18: 17, 19: 18 }, legs: q.legs,
    parts: [{ b: 0, a: [0, .09, .06], c: [0, .085, -.07], r: .070, e: .052, ink: G0 }, { b: 3, a: [0, .115, -.15], c: [0, .098, -.225], r: .044, e: .016, ink: G0, k: .03 }, { b: 3, a: [0, .098, -.238], r: .009, ink: P, k: .003 }, { b: 4, a: [0, .090, -.19], c: [0, .086, -.215], r: .011, e: .008, ink: P, k: .004 }, ...both(s => [{ b: 3, a: [s * .036, .150, -.142], r: .024, s: [1, 1, .35], ink: P, k: .006 }]), { b: 17, a: [0, .08, .12], c: [0, .06, .26], r: .016, e: .010, ink: P, k: .012 }, { b: 18, a: [0, .06, .26], c: [0, .045, .38], r: .011, e: .0098, ink: P, k: .004 }, { b: 19, a: [0, .045, .38], c: [0, .055, .50], r: .0098, e: .0085, ink: P, k: .004 },
      ...q.legs.flatMap(L => { const a = q.J[L.b], b = q.J[L.b + 1], c = q.J[L.b + 2]; return [{ b: L.b, a, c: b, r: L.back ? .030 : .02, e: .011, ink: G0, k: .015 }, { b: L.b + 1, a: b, c, r: .010, e: .008, ink: P, k: .006 }, { b: L.b + 2, a: [c[0], .009, c[2]], c: [c[0], .007, c[2] - .026], r: .009, e: .010, s: [1, .6, 1], ink: P, k: .004 }]; })],
    more: (T, K) => eyes(K, .027, .122, -.190, .0085),
    gait(v) { return { hz: 3 + v * .9, duty: .45, lift: .02, ph: [.5, 0, 0, .5], bob: .005, pitch: .03, neck: .02 }; },
  };
}
function lobster() {
  const R = 0xc4291b, Dk = 0x8a170f, O = 0xe86a3a, J = { 0: [0, .82, 0], 1: [0, .80, .58], 2: [0, .74, 1.0], 3: [0, .64, 1.38], 28: [-.12, 1.0, -1.08], 29: [.12, 1.0, -1.08] }, up = { 1: 0, 2: 1, 3: 2, 28: 0, 29: 0 }, legs = [], parts = [];
  [-1, 1].forEach((s, i) => { const b = 4 + i * 4, big = s > 0 ? 1.16 : .96; Object.assign(J, { [b]: [s * .34, .72, -.72], [b + 1]: [s * .92, .82, -1.05], [b + 2]: [s * .86, .86, -1.52], [b + 3]: [s * .71, .86, -1.94] }); up[b] = 0; up[b + 1] = b; up[b + 2] = b + 1; up[b + 3] = b + 2;
    parts.push({ b, a: J[b], c: J[b + 1], r: .11, e: .13, ink: R, k: .04 }, { b: b + 1, a: J[b + 1], c: J[b + 2], r: .13, e: .14, ink: R, k: .04 }, { b: b + 1, a: [s * 1.0, .93, -1.1], c: [s * 1.07, 1.02, -1.12], r: .05, e: .012, ink: O, k: .02 },
      { b: b + 2, a: [s * .87, .86, -1.62], c: [s * .93, .86, -2.02], r: .18 * big, e: .31 * big, s: [1.16, .66, 1], ink: R, k: .06 }, { b: b + 2, a: [s * 1.13, .86, -2.10], c: [s * 1.10, .90, -2.52], r: .19 * big, e: .12 * big, s: [1, .75, 1], ink: R, k: .08 }, { b: b + 2, a: [s * 1.10, .90, -2.52], c: [s * .95, .92, -2.80], r: .12 * big, e: .045, s: [1, .8, 1], ink: Dk, k: .06 }, ...[0, 1, 2, 3].map(n => ({ b: b + 2, a: [s * (.93 + n * .012), .89, -2.26 - n * .10], r: .042, ink: 0xf4dcc0, k: .01 })), { b: b + 3, a: [s * .69, .86, -1.98], c: [s * .66, .89, -2.36], r: .135 * big, e: .10 * big, s: [1, .8, 1], ink: R, k: .05 }, { b: b + 3, a: [s * .66, .89, -2.36], c: [s * .78, .91, -2.68], r: .10 * big, e: .042, s: [1, .8, 1], ink: Dk, k: .05 }); });
  for (let n = 0; n < 4; n++) for (const s of [-1, 1]) { const b = 12 + n * 4 + (s > 0 ? 2 : 0), z = -.42 + n * .27, o = (n - 1.2) * .16; J[b] = [s * .30, .66, z]; J[b + 1] = [s * .92, .98, z + o]; J[b + 2] = undefined; delete J[b + 2]; legs.push({ b, par: 0, tip: [s * 1.28, 0, z + o * 2.2], spider: true, side: s, back: 0, n }); parts.push({ b, a: J[b], c: J[b + 1], r: .068, e: .058, ink: R, k: .03 }, { b: b + 1, a: J[b + 1], c: [s * 1.28, .035, z + o * 2.2], r: .054, e: .036, ink: O, k: .02 }); }
  return {
    r: 1.0, mass: 1, height: 1.35, soft: .05, cell: [.045, .068], turn: 2.2, accel: 3, hp: 420, bite: 16, biteAt: 3, chase: 2.6, slam: true, noise: 'claw', J, up, legs,
    parts: [{ b: 0, a: [0, .82, -.62], c: [0, .82, .40], r: .36, e: .41, s: [.95, .88, 1], ink: R }, { b: 0, a: [0, .90, -.85], c: [0, 1.0, -1.34], r: .20, e: .02, s: [.8, .7, 1], ink: R, k: .12 }, { b: 0, a: [0, .72, -.86], r: .17, s: [1.1, .8, 1], ink: Dk, k: .06 }, { b: 0, a: [0, .60, -.3], c: [0, .60, .35], r: .24, e: .26, ink: O, k: .08 }, ...both(s => [{ b: 0, a: [s * .16, .98, -.98], c: [s * .23, 1.13, -1.08], r: .04, e: .036, ink: Dk, k: .03 }]),
      { b: 1, a: [0, .80, .62], c: [0, .77, .95], r: .37, e: .34, s: [.98, .82, 1], ink: Dk, k: .03 }, { b: 2, a: [0, .74, 1.02], c: [0, .68, 1.32], r: .33, e: .29, s: [1, .8, 1], ink: R, k: .03 }, { b: 3, a: [0, .63, 1.40], c: [0, .56, 1.66], r: .27, e: .22, s: [1, .78, 1], ink: Dk, k: .03 }, ...[-2, -1, 0, 1, 2].map(n => ({ b: 3, a: [n * .10, .54, 1.72], c: [n * .24, .48, 2.05 - abs(n) * .07], r: .10, e: .14, s: [1, .3, 1], ink: n % 2 ? R : Dk, k: .02 })), ...parts],
    paint(c, x, y, z, b, nx, ny) { const n = sin(x * 31) * sin(z * 27 + x * 9) * sin(y * 33); if (n > .45) c.multiplyScalar(.72); c.multiplyScalar(.80 + .32 * sat(.5 + ny * .5)); if (b === 0 && abs(z - .02) < .014 + .1 * x * x) c.multiplyScalar(.55); },
    more: (T, K) => both((s, i) => [K.ball(.085, 0xf6f3ea, 0, { at: [s * .24, 1.17, -1.10] }, 20), K.ball(.05, 0x07070a, 0, { at: [s * .252, 1.172, -1.148] }, 16), K.ball(.014, 0xffffff, 0, { at: [s * .262 + .016, 1.198, -1.190] }, 8), K.ball(.096, 0x8a170f, 0, { at: [s * .24, 1.202, -1.092], size: [1, .70, 1.0], turn: [.25, 0, s * .42] }, 18), K.cord([[s * .12, 1.0, -1.08], [s * .30, 1.55, -1.55], [s * .75, 1.95, -1.7], [s * 1.35, 1.9, -1.3], [s * 1.85, 1.6, -.6]], .014, 0x8a170f, 28 + i, {}, 26), K.cord([[s * .06, .98, -1.18], [s * .10, 1.2, -1.45], [s * .22, 1.25, -1.62]], .012, 0xe86a3a, 28 + i, {}, 10)]),
    gait(v) { return { hz: .7 + v * .42, duty: .58, lift: .20, ph: [0, .5, .5, 0, .12, .62, .62, .12], bob: .02, pitch: .01, neck: 0 }; },
  };
}
const MAKE = { horse, goose, turkey, dog, rat, lobster };

const eyes = (K, x, y, z, r, o = {}) => both(s => { const g = [K.ball(r, o.white ?? 0x0c0808, 3, { at: [s * x, y, z] }, 14)]; if (o.white) g.push(K.ball(r * .66, 0x060507, 3, { at: [s * (x + r * .50), y, z - r * .36] }, 12)); g.push(K.ball(r * .24, 0xffffff, 3, { at: [s * (x + r * .86), y + r * .46, z - r * .62] }, 8)); if (o.lid) g.push(K.ball(r * 1.16, o.lid, 3, { at: [s * (x - r * .10), y + r * .52, z + r * .12], size: [1, .62, 1.12], turn: [.45, 0, s * .32] }, 14)); return g; });

export function createBeasts(G, people) {
  const { T, mobile } = G, rows = mobile ? 8 : 12, all = [], kinds = new Map(), K = kit(T), data = new Float32Array(ROW * rows), tex = new T.DataTexture(data, WIDE, rows, T.RGBAFormat, T.FloatType), group = new T.Group();
  tex.minFilter = tex.magFilter = T.NearestFilter; tex.generateMipmaps = false; group.name = 'Beasts'; group.userData.indoors = true; G.scene.add(group);
  const mat = skinMaterial(T, tex, null, { roughness: .9 }); let ids = 0, fight = null;
  const spotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(0,0,0,.62)'); q.addColorStop(.55, 'rgba(0,0,0,.34)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const blob = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: spotTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 32), M = new T.Matrix4(), Qm = new T.Quaternion(), Pm = new T.Vector3(), Sm = new T.Vector3(), Em = new T.Euler(0, 0, 0, 'YXZ'); blob.frustumCulled = false; blob.count = 0; blob.renderOrder = 1; group.add(blob);

  async function breathe(g) { let t = performance.now(), r = g.next(); while (!r.done) { if (performance.now() - t > (mobile ? 3 : 6)) { await new Promise(requestAnimationFrame); t = performance.now(); } r = g.next(); } return r.value; }
  function kind(name) {
    let k = kinds.get(name); if (k) return k; const spec = MAKE[name](); k = { spec, mesh: null, ready: null }; kinds.set(name, k); const J = k.J = new Float32Array(NB * 3); for (const [b, p] of Object.entries(spec.J)) J.set(p, b * 3);
    k.order = Object.keys(spec.up).map(Number); const seen = new Set([0]), list = []; while (list.length < k.order.length) for (const b of k.order) if (!seen.has(b) && seen.has(spec.up[b])) { seen.add(b); list.push(b); } k.order = list;
    k.ready = (async () => { const parts = [...spec.parts, ...(spec.late?.() || [])], geo = await breathe(sculptSteps(T, parts, { cell: spec.cell[mobile ? 1 : 0], paint: spec.paint, soft: spec.soft })), extra = spec.more ? K.join(spec.more(T, K)) : null; k.mesh = skinMesh(T, geo, mat, rows, 'Beast ' + name); group.add(k.mesh.mesh); if (extra) { k.extra = skinMesh(T, extra, mat, rows, 'Beast kit ' + name); group.add(k.extra.mesh); } G.light.wire?.(group); })().catch(e => console.error('beast', name, e)); return k;
  }

  const Q = new Float32Array(NB * 4), P = new Float32Array(NB * 3), v3 = [0, 0, 0], q4 = [0, 0, 0, 1];
  const spin = (o, x, y, z, w, a, b, c) => { const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); o[0] = a + w * tx + y * tz - z * ty; o[1] = b + w * ty + z * tx - x * tz; o[2] = c + w * tz + x * ty - y * tx; return o; };
  const euler = (x, y, z) => { const a = sin(x / 2), A = cos(x / 2), b = sin(y / 2), B = cos(y / 2), c = sin(z / 2), C = cos(z / 2); q4[0] = a * B * C + A * b * c; q4[1] = A * b * C - a * B * c; q4[2] = A * B * c - a * b * C; q4[3] = A * B * C + a * b * c; return q4; };
  const times = (o, i, ax, ay, az, aw, b) => { const [bx, by, bz, bw] = b; Q[i] = aw * bx + ax * bw + ay * bz - az * by; Q[i + 1] = aw * by - ax * bz + ay * bw + az * bx; Q[i + 2] = aw * bz + ax * by - ay * bx + az * bw; Q[i + 3] = aw * bw - ax * bx - ay * by - az * bz; };
  const hang = (J, b, p) => { const i = p * 4; spin(v3, Q[i], Q[i + 1], Q[i + 2], Q[i + 3], J[b * 3] - J[p * 3], J[b * 3 + 1] - J[p * 3 + 1], J[b * 3 + 2] - J[p * 3 + 2]); P[b * 3] = P[p * 3] + v3[0]; P[b * 3 + 1] = P[p * 3 + 1] + v3[1]; P[b * 3 + 2] = P[p * 3 + 2] + v3[2]; };
  const joint = (J, b, p, q) => { hang(J, b, p); const i = p * 4; times(Q, b * 4, Q[i], Q[i + 1], Q[i + 2], Q[i + 3], q); };
  const swing = (b, ax, ay, az, bx, by, bz) => { const la = hypot(ax, ay, az) || 1, lb = hypot(bx, by, bz) || 1; ax /= la; ay /= la; az /= la; bx /= lb; by /= lb; bz /= lb; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, w = 1 + ax * bx + ay * by + az * bz; const l = hypot(x, y, z, w) || 1; Q[b * 4] = x / l; Q[b * 4 + 1] = y / l; Q[b * 4 + 2] = z / l; Q[b * 4 + 3] = w / l; };
  function limb(J, L, tx, ty, tz, pitch, end) {
    const b = L.b, i = b * 3; hang(J, b, L.par); const hx = P[i], hy = P[i + 1], hz = P[i + 2], ex = end ? end[0] : J[i + 6], ey = end ? end[1] : J[i + 7], ez = end ? end[2] : J[i + 8], l1 = hypot(J[i + 3] - J[i], J[i + 4] - J[i + 1], J[i + 5] - J[i + 2]), l2 = hypot(ex - J[i + 3], ey - J[i + 4], ez - J[i + 5]);
    let dx = tx - hx, dy = ty - hy, dz = tz - hz, d = hypot(dx, dy, dz); const far = (l1 + l2) * .998, close = abs(l1 - l2) * 1.05 + .001; if (d > far) { const f = far / d; dx *= f; dy *= f; dz *= f; d = far; } else if (d < close) { d = close; }
    const ux = dx / d, uy = dy / d, uz = dz / d, c = max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), along = l1 * c, side = l1 * sqrt(max(0, 1 - c * c)); let fx = L.spider ? L.side * .25 : 0, fy = L.spider ? 1 : 0, fz = L.spider ? 0 : L.bend; const k = fx * ux + fy * uy + fz * uz; fx -= k * ux; fy -= k * uy; fz -= k * uz; const l = hypot(fx, fy, fz) || 1; const kx = hx + ux * along + fx / l * side, ky = hy + uy * along + fy / l * side, kz = hz + uz * along + fz / l * side;
    swing(b, J[i + 3] - J[i], J[i + 4] - J[i + 1], J[i + 5] - J[i + 2], kx - hx, ky - hy, kz - hz); P[i + 3] = kx; P[i + 4] = ky; P[i + 5] = kz; swing(b + 1, ex - J[i + 3], ey - J[i + 4], ez - J[i + 5], hx + dx - kx, hy + dy - ky, hz + dz - kz);
    if (!end) { P[i + 6] = hx + dx; P[i + 7] = hy + dy; P[i + 8] = hz + dz; const e = euler(pitch, 0, 0); Q.set(e, (b + 2) * 4); }
  }

  const A = people.Actor.prototype;
  class Beast {
    constructor(who, o) {
      if (!MAKE[who]) who = 'goose'; const k = kind(who), s = k.spec, size = o.size || 1; Object.assign(this, { id: 'beast-' + ++ids, kind: 'beast', who, k, spec: s, size, r: s.r * size, mass: s.mass, height: s.height * size, x: 0, y: 0, z: 0, h: 0, v: 0, vx: 0, vz: 0, wh: 0, ph: random(), t: random() * 50, seed: random() * 6, way: null, faceTo: null, gaze: null, act: null, base: 'idle', actT: 0, hp: o.hp ?? s.hp, most: o.hp ?? s.hp, down: false, ko: null, solid: true, hidden: false, freed: false, fade: 1, indoors: o.indoors ?? G.me.inside, floor: null, mind: null, steer_: null, angry: null, tough: !!o.tough, warm: false, rider: null, d2: 0, body: null,
        g: null, amp: 0, wing: 0, flap: 0, neck: 0, headY: 0, headX: 0, jaw: 0, tail: 0, pitch: 0, roll: 0, lift: 0, rear: 0, fan: 0, crouch: 0, claw: [0, 0], clawO: [0, 0], slope: 0, step_: 0, head: { x: 0, y: 0, z: 0 }, cash: o.cash || 0, roamR: o.roam || 0, roamT: random() * 4, home: null, lie: 0, hurtT: 0 });
      this.place(o.spot || G.there(G.me.x + sin(G.me.yaw) * 4, G.me.z - cos(G.me.yaw) * 4), o.yaw || 0); this.home = this.spot; if (o.walk) this.to(o.walk, o); if (o.play) this.play(o.play);
    }
    get spot() { return G.there(this.x, this.z); } get yaw() { return this.h; } get speed() { return this.v; } get busy() { return !!this.way || !!this.act; }
    ground(x, z) { return A.ground.call(this, x, z); }
    place(s, y) { return A.place.call(this, s, y); }
    to(s, o = {}) { return A.to.call(this, s, { speed: { horse: 1.7, goose: .8, turkey: .9, rat: 2.6, dog: 1.6, lobster: 1.2 }[this.who], stop: this.who === 'horse' ? .8 : .35, ...o }); }
    stopWay(ok) { A.stopWay.call(this, ok); } halt() { this.stopWay(false); return this; } face(a) { return A.face.call(this, a); } watch(a) { return A.watch.call(this, a); }
    hold() { return this; }
    play(name = 'idle') { this.actDone?.(false); this.actDone = null; const L = { idle: 1, graze: 1, peck: 1, display: 1, sit: 1, spread: 1, angry: 1 }; if (L[name] || !ACT[name]) { this.base = L[name] ? name : 'idle'; this.act = null; return Promise.resolve(true); } this.act = name; this.actT = 0; if (ACT[name].noise !== false && this.spec.noise) sound(this.spec.noise, this); return new Promise(ok => { this.actDone = ok; }); }
    set onDown(fn) { this.on = fn; } get onDown() { return fn => { this.on = fn; return this; }; }
    roam(r = 8) { this.roamR = r; this.home = this.spot; return this; }
    mount(who) { if (this.who !== 'horse') return false; if (who === 'player' || who === G.me) return G.mods.cast.ride.mount(this); this.rider?.mount_ && dismount(this); this.rider = who; who.stopWay?.(false); who.mount_ = this; who.play('ride'); who.stirrup = -.27; return true; }
    dismount() { return dismount(this); }
    hurtBy(n, dx = 0, dz = 0, { push = 2, by = 'you' } = {}) {
      if (this.freed || this.down) return false; const s = this.spec; if (s.pet) { this.play('spin'); this.scare(dx, dz); return false; } if (this.tough) n = 0; this.hp = max(0, this.hp - n); this.hurtT = .3; const out = this.hp <= 0 && !this.tough && this.who !== 'horse'; G.emit('struck', { beast: this, amount: n, by, down: out }); if (s.noise) sound(s.noise, this);
      if (this.who === 'horse') { this.play('rear'); if (n > 30 || this.hp <= 0) { this.hp = max(this.hp, 60); if (this.rider) { const a = this.rider; dismount(this); a.knock?.(-sin(this.h), cos(this.h), 3.5); } this.scare(dx, dz); } return true; }
      if (out) { this.down = true; this.angry = null; this.steer_ = null; this.stopWay(false); this.lie = 0; this.ko = { vx: dx * min(7, push * 1.1), vz: dz * min(7, push * 1.1), vy: s.slam ? 1.4 : 2.6 + min(3, push * .4), y: 0, roll: 0, to: (random() < .5 ? -1 : 1) * (s.slam ? .35 : PI), wake: 7 + random() * 4 }; const f = this.on; f?.(this); G.emit('down', { actor: this, beast: this, by, spot: this.spot }); if (this.cash) fight?.drop(this.spot, this.cash); return true; }
      this.vx += dx * push * .6 / (1 + s.mass * 4); this.vz += dz * push * .6 / (1 + s.mass * 4); if (!s.slam) this.play('flinch'); if (!this.angry && s.bite && by === 'you') this.fight({}); return true;
    }
    scare(dx, dz) { const a = dx || dz ? atan2(dx, -dz) : this.h, d = this.who === 'horse' ? 34 : 14; this.angry = null; this.steer_ = null; this.faceTo = null; this.to(G.there(this.x + sin(a) * d, this.z - cos(a) * d), { speed: this.who === 'horse' ? 9 : this.spec.chase || 4 }); return this; }
    fight(o = {}) { if (this.spec.pet || this.who === 'horse') return this; this.angry = { t: 0, wait: random() * .5, state: 'charge', power: o.power ?? this.spec.bite, leash: o.leash ?? 40, side: random() < .5 ? -1 : 1, ...o }; this.stopWay(false); this.gaze = 'you'; this.steer_ = [0, 0, null]; this.down = false; return this; }
    end() { this.angry = null; this.steer_ = null; this.base = 'idle'; return this; }
    revive(hp = this.most) { this.hp = hp; this.down = false; this.ko && (this.ko.wake = 0); return this; }
    free() { if (this.freed) return; this.stopWay(false); this.actDone?.(false); this.freed = true; if (this.rider) dismount(this); const i = all.indexOf(this); if (i >= 0) all.splice(i, 1); }
  }
  function dismount(b) { const a = b.rider; b.rider = null; if (!a || !a.mount_) return false; a.mount_ = null; a.sitTo = a.sit = 0; a.x = b.x - cos(b.h) * .75; a.z = b.z - sin(b.h) * .75; a.warm = false; a.play('idle'); return true; }
  const sound = (n, b) => fight?.sound(n, b.spot);

  const ACT = {
    rear: { len: 1.9, f(b, t, o) { const w = bell(t, 0, .45, 1.2, 1.9); o.rear = w; o.neck = .35 * w; o.headX = -.35 * w; o.jaw = .5 * w; } },
    leap: { len: .95, f(b, t, o) { o.lift = max(0, 1.05 * sin(PI * sat((t - .08) / .78))); o.pitch = .30 * cos(PI * sat((t - .05) / .8)) * bell(t, 0, .12, .8, .95); }, noise: false },
    whinny: { len: 1.2, f(b, t, o) { const w = bell(t, 0, .2, .9, 1.2); o.neck = .3 * w; o.headX = .35 * w + .05 * sin(t * 40) * w; o.jaw = .45 * w; } },
    honk: { len: .8, f(b, t, o) { const w = bell(t, 0, .1, .5, .8); o.jaw = w * (.6 + .4 * sin(t * 24)); o.neck = .1 * w; } }, bark: { len: .55, f(b, t, o) { const w = abs(sin(t * 11.4)); o.jaw = w; o.headX = .25 * w; o.lift = .03 * w; } },
    hiss: { len: 1.6, f(b, t, o) { const w = bell(t, 0, .2, 1.3, 1.6); o.neck = -1 * w; o.jaw = w; o.wing = .75 * w; o.headY = .12 * sin(t * 9) * w; o.crouch = .3 * w; } },
    flap: { len: 1.7, f(b, t, o) { const w = bell(t, 0, .18, 1.35, 1.7); o.wing = w; o.flap = w; o.lift = .22 * w * (1 + .3 * sin(t * 20)); o.pitch = .45 * w; o.jaw = .7 * w; } },
    bite: { len: .5, f(b, t, o) { const w = bell(t, .06, .17, .22, .5); o.neck = -1.05 * w; o.jaw = bell(t, 0, .1, .14, .19); o.wing = .9; o.flap = .6; o.pitch = .22 * bell(t, 0, .12, .2, .4); o.lift = (b.spec.bird ? .62 : .42) * bell(t, .02, .16, .24, .48); o.flap = 1; } },
    peckone: { len: .7, f(b, t, o) { o.neck = -1.7 * bell(t, 0, .2, .35, .7); }, noise: false },
    flinch: { len: .4, f(b, t, o) { const w = bell(t, 0, .06, .15, .4); o.neck = .5 * w; o.headY = .6 * w; o.pitch = .25 * w; o.wing = .8 * w; o.jaw = w; }, noise: false },
    spin: { len: 1, f(b, t, o, dt) { b.h += dt * TAU * (1.3 * bell(t, 0, .1, .85, 1)); o.lift = .05 * abs(sin(t * 16)); o.jaw = .8; }, noise: false },
    snap: { len: .7, f(b, t, o) { o.clawO[0] = abs(sin(t * 14)); o.clawO[1] = abs(cos(t * 14)); } },
    slamL: { len: 1.25, f(b, t, o) { slam(o, 0, t); }, noise: false }, slamR: { len: 1.25, f(b, t, o) { slam(o, 1, t); }, noise: false },
  };
  function slam(o, i, t) { o.claw[i] = t < .62 ? smooth(t / .55) : t < .74 ? mix(1, -.42, ((t - .62) / .12) ** 2) : mix(-.42, 0, smooth((t - .85) / .4)); o.clawO[i] = t < .62 ? 1 : 0; o.pitch = t < .62 ? .10 * smooth(t / .5) : -.05 * (1 - smooth((t - .74) / .4)); }

  function think(b, dt) {
    const a = b.angry, m = G.me; if (!a) { if (b.roamR && !b.way && !b.act && !b.rider) { b.roamT -= dt; if (b.roamT < 0) { b.roamT = 2 + random() * 6; if (random() < .55) { const h = G.here(b.home), q = random() * TAU, r = sqrt(random()) * b.roamR, x = h.x + cos(q) * r, z = h.z + sin(q) * r; if (!G.city.world.buildingAt(x, z) && !G.city.world.submerged?.(x, z)) b.to(G.there(x, z)); } else b.base = random() < .5 ? 'idle' : b.spec.bird || b.who === 'horse' ? 'graze' : 'sit'; } if (b.way) b.base = 'idle'; } return; }
    const s = b.steer_, dx = m.x - b.x, dz = m.z - b.z, d = hypot(dx, dz) || 1e-3, ux = dx / d, uz = dz / d, spec = b.spec, reach = spec.biteAt * (spec.slam ? b.size : 1) + (m.car ? .9 : .25); a.t += dt; a.wait -= dt; s[0] = s[1] = 0; s[2] = atan2(dx, -dz);
    if (m.inside !== b.indoors || d > a.leash) { b.base = 'idle'; if ((a.lost = (a.lost || 0) + dt) > 5) { b.end(); b.gaze = null; a.onLose?.(b); } return; } a.lost = 0; if (b.act === 'flinch') return;
    if (a.state === 'strike') { if (!a.hit && a.t > a.at) { a.hit = true; if (d < (spec.slam ? reach + .35 : 1.25 + (m.car ? .9 : 0)) && abs(near(s[2] - b.h)) < (spec.slam ? .7 : 1)) { fight.hurt(b, a.power * (m.car ? .4 : 1), ux, uz); fight.sound(spec.slam ? 'slam' : 'peck', b.spot); } if (spec.slam) { const f = 2.5 * b.size; fight.burst(b.x + sin(b.h) * f, b.y + .1, b.z - cos(b.h) * f, 16, [0xb8ab98, 0x8f8576, 0xd8cdb8], { speed: 4, size: .06, life: .6 }); fight.shake = min(1, fight.shake + .5 * sat(1 - (d - 2) / 10)); if (!a.once) fight.sound('slam', b.spot); } } if (!b.act) { a.state = spec.slam ? 'charge' : 'back'; a.t = 0; a.wait = spec.slam ? .5 + random() * .9 : .8 + random(); a.side *= random() < .5 ? -1 : 1; } if (!spec.slam && a.t < .22 && d > .85) { const v = min(6, (d - .7) / .2); b.vx = s[0] = ux * v; b.vz = s[1] = uz * v; } return; }
    if (a.state === 'back') { s[0] = -ux * 1.6 - uz * a.side * 1.9; s[1] = -uz * 1.6 + ux * a.side * 1.9; b.base = 'spread'; if (a.t > a.wait) { a.state = 'charge'; a.t = 0; if (random() < .5) b.play(spec.bird ? 'hiss' : 'idle'); } return; }
    b.base = spec.bird ? 'angry' : 'idle'; if (a.t < .02 && spec.bird) b.play('hiss'); const slow = b.act === 'hiss' ? .15 : 1, v = spec.chase * slow * (spec.slam ? min(1, .35 + d / 12) : 1);
    if (d > reach) { const w = .25 * a.side * sin(a.t * 2); s[0] = (ux - uz * w) * v; s[1] = (uz + ux * w) * v; } else if (a.wait <= 0 && !b.act && abs(near(s[2] - b.h)) < .5) { a.state = 'strike'; a.t = 0; a.hit = false; if (spec.slam) { a.at = .72; b.play(random() < .5 ? 'slamL' : 'slamR'); } else { a.at = .2; b.play('bite'); } }
  }

  const want = { rear: 0, neck: 0, headX: 0, headY: 0, jaw: 0, wing: 0, flap: 0, lift: 0, pitch: 0, crouch: 0, fan: 0, claw: [0, 0], clawO: [0, 0] };
  function act(b, dt) {
    const o = want, s = b.spec; o.rear = o.neck = o.headX = o.headY = o.jaw = o.wing = o.flap = o.lift = o.pitch = o.crouch = 0; o.fan = b.angry ? 1 : 0; o.claw[0] = o.claw[1] = o.clawO[0] = o.clawO[1] = 0; b.t += dt; b.actT += dt; const t = b.t + b.seed;
    if (b.base === 'graze' || b.base === 'peck') { const c = t * .22 % 1, w = bell(c, .05, .15, .75, .88); o.neck = -(b.who === 'horse' ? 1.55 : 1.75) * w * (1 - sat(b.v)); o.jaw = .3 * abs(sin(t * 7)) * w; o.headX = .06 * sin(t * 6) * w; } else if (b.base === 'display') { o.fan = 1; o.neck = .25; o.crouch = .15; o.wing = .12; } else if (b.base === 'spread') { o.wing = .8; o.flap = .35; o.neck = -.35; o.jaw = .5; } else if (b.base === 'angry') { o.wing = .62; o.flap = b.v > 1.5 ? .5 : .12; o.neck = -.95; o.jaw = .55 + .3 * sin(t * 18); o.crouch = .2; } else if (b.base === 'sit') { o.pitch = .55; o.crouch = .5; }
    if (b.base === 'idle') { o.headY = .35 * sin(t * .5) * max(0, sin(t * .23)); o.neck += .06 * sin(t * .7); if (s.slam) { o.clawO[0] = .25 + .25 * sin(t * 1.1); o.clawO[1] = .25 + .25 * sin(t * .9 + 1); o.claw[0] = .08 * sin(t * .8); o.claw[1] = .08 * sin(t * .7 + 2); } }
    if (s.slam && b.angry) { o.clawO[0] = .6 + .4 * sin(t * 5); o.clawO[1] = .6 + .4 * sin(t * 5 + 2); o.claw[0] = .22 + .1 * sin(t * 2.2); o.claw[1] = .22 + .1 * sin(t * 2.2 + 2); }
    if (b.act) { const a = ACT[b.act]; a.f(b, b.actT, o, dt); if (b.actT > a.len) { const d = b.actDone; b.act = null; b.actDone = null; d?.(true); } }
    if (b.gaze) { const g = b.gaze === 'you' ? G.me : b.gaze.k ? G.here(b.gaze) : b.gaze, d = near(atan2(g.x - b.x, -(g.z - b.z)) - b.h); if (abs(d) < 2) o.headY -= max(-.9, min(.9, d)); }
    if (b.ko) { o.wing = .7; o.flap = 0; o.neck = -1.05 + .1 * sin(t * 2); o.jaw = .3; o.fan = 0; }
    const q = 1 - exp(-dt * 13), qq = 1 - exp(-dt * 26); for (const k of ['neck', 'headX', 'headY', 'wing', 'flap', 'lift', 'pitch', 'crouch', 'fan', 'rear']) b[k] += (o[k] - b[k]) * (b.act === 'bite' || b.act === 'leap' ? qq : q); b.jaw += (o.jaw - b.jaw) * qq; for (const i of [0, 1]) { b.claw[i] += (o.claw[i] - b.claw[i]) * qq; b.clawO[i] += (o.clawO[i] - b.clawO[i]) * qq; }
  }

  function move(b, dt) {
    if (b.ko) { const k = b.ko; b.lie += dt; k.vy -= 9.8 * dt; k.y += k.vy * dt; if (k.y < 0) { k.y = 0; if (k.vy < -1.2) { k.vy *= -.35; fight?.sound('thump', b.spot); } else k.vy = 0; k.vx *= exp(-dt * 7); k.vz *= exp(-dt * 7); } people.slide(b, k.vx * dt, k.vz * dt, b.r); if (b.lie > k.wake) k.to = 0; k.roll += (k.to - k.roll) * (1 - exp(-dt * (k.to ? 9 : 5))); if (k.to === 0 && abs(k.roll) < .06) { b.ko = null; b.down = false; b.hp = b.most; if (!b.rider) b.scare(b.x - G.me.x, b.z - G.me.z); } b.v = 0; return; }
    if (b.steered) { b.steered(b, dt); return; }
    people.wish(b, dt); const s = b.spec, w = hypot(b.wx, b.wz), face = b.want !== null && b.want !== undefined; let to = w > .15 && !(face && w < 2.2 && s.bird) ? atan2(b.wx, -b.wz) : face ? b.want : w > .15 ? atan2(b.wx, -b.wz) : null; if (b.act === 'rear' || s.slam && b.act) to = null; const off = to === null ? 0 : near(to - b.h); if (to === null && b.faceTo && !b.way) { const p = b.faceTo === 'you' ? G.me : b.faceTo.h !== undefined ? null : b.faceTo.k ? G.here(b.faceTo) : b.faceTo; to = p ? atan2(p.x - b.x, -(p.z - b.z)) : b.faceTo.h; }
    const turn = to === null ? 0 : near(to - b.h), rate = max(-s.turn, min(s.turn, turn * 5)); b.wh += (rate - b.wh) * (1 - exp(-dt * 9)); b.h = near(b.h + b.wh * dt);
    if (s.bird || s.slam || b.who === 'rat') { const q = 1 - exp(-dt * s.accel), stop = b.act === 'hiss' || s.slam && b.act ? .1 : 1; b.vx += (b.wx * stop - b.vx) * q; b.vz += (b.wz * stop - b.vz) * q; } else { const aim = b.act === 'rear' ? 0 : w * max(.12, cos(off)), have = hypot(b.vx, b.vz), v = have + max(-s.accel * 2 * dt, min(s.accel * dt, aim - have)); b.vx = sin(b.h) * v; b.vz = -cos(b.h) * v; }
    const ox = b.x, oz = b.z; if (hypot(b.vx, b.vz) > .01) people.slide(b, b.vx * dt, b.vz * dt, min(.6, b.r)); b.v = hypot(b.x - ox, b.z - oz) / (dt || 1); b.mx = (b.x - ox) / (dt || 1); b.mz = (b.z - oz) / (dt || 1);
  }

  const fold = [[0, 0], [0, 0]].map((_, i) => { const m = new T.Matrix4(), s = i ? 1 : -1; const z = new T.Vector3(-s * .30, .94, .04).normalize(), x = new T.Vector3(-s * .10, -.05, s); x.set(-.10, -.05 * s, s).addScaledVector(z, -x.dot(z)).normalize(); m.makeBasis(x, new T.Vector3().crossVectors(z, x), z); return new T.Quaternion().setFromRotationMatrix(m); }), qa = new T.Quaternion(), qb = new T.Quaternion(), ea = new T.Euler();
  function pose(b, dt, o) {
    const { spec: s, k } = b, J = k.J, v = b.v, f = b.mx !== undefined ? (b.mx * sin(b.h) - b.mz * cos(b.h)) : v, slip = b.mx !== undefined ? (b.mx * cos(b.h) + b.mz * sin(b.h)) : 0, want = s.gait(v / b.size ** .5), g = b.g ||= { ...want, ph: [...want.ph] }, q = 1 - exp(-dt * 7);
    for (const n of ['hz', 'duty', 'lift', 'bob', 'pitch', 'neck']) g[n] += (want[n] - g[n]) * q; g.roll = want.roll || 0; for (let i = 0; i < want.ph.length; i++) { const d = ((want.ph[i] - g.ph[i] + 1.5) % 1) - .5; g.ph[i] += d * q; }
    b.amp += (sat(max(v, abs(b.wh) * .25 * b.r * 2) * 3) - b.amp) * (1 - exp(-dt * 10)); if (b.ko) b.amp = 0; const hz = g.hz / b.size ** .5; b.ph = (b.ph + dt * hz * (b.amp > .02 ? 1 : 0)) % 1; const w = b.amp, ph = b.ph * TAU, rear = b.rear, gallop = b.who === 'horse' || b.who === 'dog' ? smooth((v - (b.who === 'horse' ? 5.4 : 3.6)) / 1.4) : 0;
    if (b.who === 'horse' && w > .3) { const beat = floor(b.ph * (gallop > .5 ? 3 : v > 2.3 ? 2 : 4)); if (beat !== b.beat) { b.beat = beat; if (b.d2 < 1600) fight?.sound('hoof', b.spot, { vol: min(1, .25 + v * .07) }); } }
    const stand = J[1], bobAt = gallop > .5 ? sin(ph - .9) : cos(ph * 2 + .6), ko = b.ko, floorY = ko ? ko.y + (abs(ko.roll) > 1 ? .02 : 0) : 0, lean = max(-.16, min(.16, -b.wh * v * .022)); let pitch = b.pitch + rear * .82 + b.slope + g.pitch * w * (gallop > .3 ? sin(ph + 1.2) : sin(ph * 2)); const roll = (g.roll || 0) * w * sin(ph) + lean + (ko ? ko.roll : 0) + (b.who === 'horse' ? 0 : -slip * .03), dip = b.crouch * (s.bird ? .10 : s.slam ? .1 : .16) * J[1];
    const e = euler(pitch, s.bird ? .05 * w * sin(ph) : .03 * w * sin(ph) * (1 - gallop), roll); Q.set(e, 0); P[0] = -(g.roll || 0) * .10 * w * sin(ph); P[1] = J[1] + g.bob * w * bobAt - dip + b.lift + floorY; P[2] = J[2]; if (ko) { const r = 1 - cos(ko.roll); P[1] = J[1] + floorY - r * .5 * (s.slam ? 0 : J[1] - s.r * .65); if (s.slam) { ko.sag = (ko.sag || 0) + ((ko.to ? .40 : 0) - (ko.sag || 0)) * (1 - exp(-dt * 5)); P[1] -= ko.sag; } }
    if (rear > .01) { const hy = J[11 * 3 + 1] - J[1], hz = J[11 * 3 + 2] - J[2], c = cos(pitch), n = sin(pitch); P[1] += hy * (1 - c) + hz * n; P[2] += hz * (1 - c) - hy * n; P[1] -= .10 * rear; } if (b.base === 'sit' && !s.bird && !s.slam) { P[1] -= .06 * J[1] * b.pitch; P[2] += .1 * J[1] * b.pitch; }
    const lv = s.bird || b.who === 'horse' || b.who === 'dog' || b.who === 'rat', nk = b.neck, down = max(0, -nk), high = max(0, nk), nod = g.neck * w * (gallop > .3 ? sin(ph + 2.3) : cos(ph * 2 + 1.1)), still = -pitch * .75;
    for (const i of k.order) { const p = s.up[i]; let x = 0, y = 0, z = 0;
      if (lv) {
        if (s.bird) { if (i === 1) { x = -down * .85 + high * .1 + nod * 1.6; y = b.headY * .25; } else if (i === 2) { x = (down > 1.2 ? -down * .75 : -down * .18) - nod * 1.2 + still * .3; y = b.headY * .35; } else if (i === 3) { x = (down > 1.2 ? down * .4 : down * 1.0) - nod * .4 + still * .5 + b.headX; y = b.headY * .4; } else if (i === 4) x = -.55 * b.jaw; else if (i === 15) { if (s.fan) x = (1 - b.fan) * 1.32 - .1; else x = .12 * sin(b.t * 9) * sat(sin(b.t * .7) * 3 - 2) - pitch * .4; } }
        else { if (i === 1) { x = -down * .72 + high * .5 + nod + still * .45 + gallop * -.28; y = b.headY * .3 - b.wh * .05; } else if (i === 2) { x = -down * .42 + high * .2 + nod * .5 + still * .3 - gallop * .16; y = b.headY * .3 - b.wh * .05; } else if (i === 3) { x = down * .18 - high * .45 - nod * .8 + b.headX + gallop * .28; y = b.headY * .45; } else if (i === 4) x = -.45 * b.jaw; else if (i === 17) { if (b.who === 'horse') { x = -gallop * .95 - rear * .3 + .05 * sin(b.t * 1.3); z = .22 * sin(b.t * 1.7) * (1 - gallop) + .1 * sin(ph) * w; } else if (b.who === 'dog') { y = .75 * sin(b.t * 17); x = .2; } else y = .3 * sin(b.t * 3) + .25 * sin(ph) * w; } else if (i === 18) { if (b.who === 'horse') { x = -gallop * .35 + .10 * sin(b.t * 2.1); z = .16 * sin(b.t * 1.7 - .8); } else if (b.who === 'rat') y = .35 * sin(b.t * 3 - 1) + .3 * sin(ph - 1) * w; else { z = .12 * sat(sin(b.t * .9) * 4 - 3); } } else if (i === 19) { if (b.who === 'rat') y = .4 * sin(b.t * 3 - 2); else z = -.12 * sat(sin(b.t * 1.1 + 1) * 4 - 3); } }
      } else if (s.slam) { if (i <= 3) { x = -.05 - .07 * sin(b.t * 1.5 - i * .6) - (ko ? .28 : 0); } else if (i >= 28) { y = .16 * sin(b.t * 1.7 + i); x = .10 * sin(b.t * 2.3 + i * 2); } else { const c = i >= 8 ? 1 : 0, n = (i - 4) % 4, sd = c ? 1 : -1, r = b.claw[c]; if (n === 0) { x = r * 1.05 - (ko ? .35 : 0); y = -sd * r * .35; z = sd * r * .25; } else if (n === 1) { x = r * .75; y = sd * .12 * sin(b.t * 1.3 + c); } else if (n === 2) { x = -r * .35; y = sd * .1; } else y = sd * (.10 + .55 * b.clawO[c]); } }
      if (s.wings && i >= 5 && i <= 8) { const R = i >= 7 ? 1 : 0, sd = R ? 1 : -1, outer = (i - 5) % 2, fl = b.flap, beat = sin(b.t * 21 - (outer ? .9 : 0)), up = outer ? .30 * beat * fl : (.18 + .62 * beat) * fl + .28 * (1 - fl); if (!outer) { qb.setFromEuler(ea.set(.1, sd * -.12, sd * up)); qa.copy(fold[R]).slerp(qb, smooth(b.wing)); } else qa.setFromEuler(ea.set(0, 0, sd * up * b.wing)); q4[0] = qa.x; q4[1] = qa.y; q4[2] = qa.z; q4[3] = qa.w; joint(J, i, p, q4); if (!outer) { const u = 1 - smooth(b.wing); spin(v3, Q[0], Q[1], Q[2], Q[3], sd * .052 * u, -.050 * u, -.02 * u); P[i * 3] += v3[0]; P[i * 3 + 1] += v3[1]; P[i * 3 + 2] += v3[2]; } continue; }
      joint(J, i, p, euler(x, y, z)); }
    const reach = f / b.size * g.duty / max(.3, hz), sideways = slip / b.size * g.duty / max(.3, hz), curve = -b.wh * g.duty / max(.3, hz);
    s.legs.forEach((L, n) => {
      const i = L.b * 3, rest = L.tip || [J[i + 6], J[i + 7], J[i + 8]], p = (b.ph + g.ph[n] + 1) % 1; let u, y = 0, pt = 0; if (p < g.duty) u = p / g.duty - .5; else { const c = (p - g.duty) / (1 - g.duty); u = .5 - smooth(c); y = sin(PI * c) * g.lift * w * (L.back ? .8 : 1); pt = L.hoof ? -1.1 * sin(PI * min(1, c * 1.25)) * w : s.bird ? -.9 * sin(PI * c) * w : -.8 * sin(PI * c) * w; }
      const cx = rest[0], cz = rest[2], step = min(1, abs(reach) + abs(sideways) + abs(curve)) ? 1 : 0; let x = cx + (-sideways * u + -curve * u * cz) * step * w, z = cz + (reach * u + curve * u * cx) * step * w, base = rest[1]; y *= sat(.35 + v / b.size); 
      if (b.uneven && !b.floor && !b.indoors && b.d2 < 900) { const X = b.x + (x * cos(b.h) - z * sin(b.h)) * b.size, Z = b.z + (x * sin(b.h) + z * cos(b.h)) * b.size; y += (b.ground(X, Z) - b.y) / b.size; }
      if (ko) { const j = Q, r = L.spider ? 1 : 0; const t = b.t * 5 + n * 1.7; const lx = rest[0] - J[0], ly = rest[1] * (L.spider ? .35 : .55) - J[1] + .05 * sin(t), lz = rest[2] - J[2] + .06 * sin(t * 1.3); spin(v3, Q[0], Q[1], Q[2], Q[3], lx, ly, lz); limb(J, L, P[0] + v3[0], P[1] + v3[1], P[2] + v3[2], ko.roll, L.tip ? L.tip : null); return; }
      if (b.lift > .03 && b.who === 'horse') { const u = sat(b.lift * 2); y = b.lift * .95 + .12 * u; z = mix(z, cz + (L.back ? .22 : -.12), u); pt = mix(pt, -.9, u); }
      if (b.lift > .03 && s.bird) { y += b.lift * .8; z += .05; pt = -.6; }
      if (rear > .01) { if (!L.back) { const t = b.t * 7 + n * 2.4, lx = J[i], ly = J[i + 1] - .46 + .12 * sin(t), lz = J[i + 2] - .34 + .14 * cos(t); spin(v3, Q[0], Q[1], Q[2], Q[3], lx - J[0], ly - J[1], lz - J[2]); x = mix(x, P[0] + v3[0], rear); y = mix(y + base, P[1] + v3[1], rear) - base; z = mix(z, P[2] + v3[2], rear); pt = mix(pt, -.7, rear); } }
      if (gallop > .01 && p >= g.duty) y += (L.back ? .04 : .10) * gallop * sin(PI * (p - g.duty) / (1 - g.duty)) * J[1] / 1.25;
      limb(J, L, x, base + y, z, pt, L.tip ? L.tip : null);
    });
    const yh = sin(-b.h / 2), yc = cos(-b.h / 2);
    for (let i = 0; i < NB; i++) { const j = i * 4, m = i * 3; if (!(i in s.J)) { continue; } const x = Q[j], y = Q[j + 1], z = Q[j + 2], c = Q[j + 3]; spin(v3, x, y, z, c, J[m], J[m + 1], J[m + 2]); const ax = P[m] - v3[0], ay = P[m + 1] - v3[1], az = P[m + 2] - v3[2], d = o + HEAD_TEXELS * 4 + i * 8; data[d] = yc * x + yh * z; data[d + 1] = yc * y + yh * c; data[d + 2] = yc * z - yh * x; data[d + 3] = yc * c - yh * y; spin(v3, 0, yh, 0, yc, ax, ay, az); data[d + 4] = v3[0]; data[d + 5] = v3[1]; data[d + 6] = v3[2]; }
    const hi = s.slam ? 0 : 3; spin(v3, 0, yh, 0, yc, P[hi * 3], P[hi * 3 + 1], P[hi * 3 + 2]); b.head.x = b.x + v3[0] * b.size; b.head.y = b.y + v3[1] * b.size; b.head.z = b.z + v3[2] * b.size;
    if (s.seat) { spin(v3, Q[0], Q[1], Q[2], Q[3], s.seat[0] - J[0], s.seat[1] - J[1], s.seat[2] - J[2]); const sx = P[0] + v3[0], sy = P[1] + v3[1], sz = P[2] + v3[2]; spin(v3, 0, yh, 0, yc, sx, sy, sz); b.seatX = b.x + v3[0] * b.size; b.seatY = b.y + v3[1] * b.size; b.seatZ = b.z + v3[2] * b.size; b.seatPitch = pitch; }
  }

  const order = [];
  function update(dt) {
    if (!all.length) { if (group.visible) group.visible = false; return; } group.visible = true; const cam = G.camera.position; order.length = 0; for (const k of kinds.values()) { k.mesh?.clear(); k.extra?.clear(); }
    for (const b of [...all]) {
      if (!b.ko) think(b, dt); move(b, dt); act(b, dt);
      const g = b.ground(b.x, b.z); b.y = b.warm ? b.y + (g - b.y) * (1 - exp(-dt * 14)) : g; b.warm = true; b.d2 = (b.x - cam.x) ** 2 + (b.z - cam.z) ** 2 + (b.y + 1 - cam.y) ** 2;
      if (b.r > .4 && !b.floor && !b.indoors) { const l = b.size * .7, a = b.ground(b.x + sin(b.h) * l, b.z - cos(b.h) * l), c = b.ground(b.x - sin(b.h) * l, b.z + cos(b.h) * l), s = max(-.35, min(.35, atan2(a - c, l * 2))); b.uneven = abs(a - g) + abs(c - g) > .03; b.slope += (s * .85 - b.slope) * (1 - exp(-dt * 8)); }
      if (b.k.mesh && !b.hidden && b.indoors === !!G.me.inside && b.d2 < 230 * 230) order.push(b);
    }
    order.sort((a, b) => a.d2 - b.d2); let n = 0, bn = 0;
    for (const b of order) { if (n >= rows) break; const o = n * ROW; pose(b, dt, o); data[o] = b.x; data[o + 1] = b.y; data[o + 2] = b.z; data[o + 3] = b.size; data[o + 8] = 1; b.k.mesh.add(n); if (b.d2 < 6400) b.k.extra?.add(n); n++;
      if (bn < 30) { const s = b.spec, l = b.who === 'horse' ? 2.3 : s.slam ? 3.4 : b.r * 3.4, w = b.who === 'horse' ? 1.05 : s.slam ? 2.6 : b.r * 2.3, lift = b.ko ? b.ko.y : b.lift; Pm.set(b.x, b.y + .02, b.z); Qm.setFromEuler(Em.set(b.slope, -b.h, 0)); Sm.set(w * b.size / (1 + lift), 1, l * b.size / (1 + lift)); if (b.r > 1) { Sm.x /= 1; } blob.setMatrixAt(bn++, M.compose(Pm, Qm, Sm)); } }
    if (n) { tex.needsUpdate = true; } blob.count = bn; if (bn) blob.instanceMatrix.needsUpdate = true; for (const k of kinds.values()) { k.mesh?.flush(); k.extra?.flush(); }
    for (const b of all) if (b.rider?.mount_ === b) { const a = b.rider; if (a.freed) { b.rider = null; continue; } a.x = b.seatX ?? b.x; a.z = b.seatZ ?? b.z; a.h = b.h; a.y = (b.seatY ?? b.y + 1.5) - .39 * a.size; a.v = a.gv = 0; a.rideLean = -(b.seatPitch || 0) * .9 + smooth((b.v - 5) / 4) * .22; a.rein = sin(b.ph * TAU) * min(1, b.v * .1); a.stirrup = -.27; }
  }
  G.on('home', ({ move: mv, turn }) => { for (const b of all) { [b.x, b.z] = mv(b.x, b.z); b.h = near(b.h + turn); const c = cos(turn), s = sin(turn), x = b.vx; b.vx = x * c - b.vz * s; b.vz = x * s + b.vz * c; b.warm = false; } });
  return {
    all, update, kind, group, dismount, set fight(f) { fight = f; }, ACT,
    spawn(who, o = {}) { const b = new Beast(who, o); all.push(b); return b; }, load: (...names) => Promise.all((names.length ? names : Object.keys(MAKE)).map(n => kind(n).ready)),
    hit(x, z, r) { for (const b of all) { if (!b.solid || b.ko || b.hidden || b.spec.pet || b.indoors !== !!G.me.inside) continue; const dx = x - b.x, dz = z - b.z, q = r + b.r; if (b.who === 'horse' || b.spec.slam) { const f = dx * sin(b.h) - dz * cos(b.h), l = dx * cos(b.h) + dz * sin(b.h), L = (b.who === 'horse' ? 1.25 : 1.9) * b.size, W = (b.who === 'horse' ? .34 : .75) * b.size; if (abs(f) < L + r && abs(l) < W + r) return b.rider || b; } else if (dx * dx + dz * dz < q * q) return b; } return null; },
  };
}

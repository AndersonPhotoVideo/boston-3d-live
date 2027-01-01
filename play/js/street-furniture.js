import { share } from './squeeze.js';
import { SURF_U, microFinish } from './surfaces.js';

export const KIND = { bin: 0, mail: 1, relay: 2, pay: 3, bag: 4, carton: 5, hydrant: 6 };
const SIZE = 1024, PI = Math.PI;
export const CELL = {
  wear: [0, 0, 512, 512], side: [512, 0, 256, 600], front: [768, 0, 256, 600], pay: [0, 512, 256, 384],
  face: [256, 512, 256, 192], sticker: [256, 704, 128, 176], park: [384, 704, 128, 128], coin: [384, 832, 64, 64], cards: [448, 832, 64, 64],
  plate: [512, 600, 256, 256], card: [768, 600, 256, 256], solar: [512, 856, 128, 128], olive: [640, 856, 128, 128], film: [0, 896, 512, 128], dial: [768, 856, 128, 128], notice: [896, 856, 128, 128], lot: [512, 984, 256, 40], fee: [768, 984, 256, 40],
};
const DARK = { c: '#34373a', r: .5, m: .25 }, SILVER = { c: '#a9adb0', r: .36, m: .55 }, PIPE = { c: '#8d9193', r: .42, m: .7 }, STEEL = { c: '#b4b2ab', r: .3, m: .85 };
const STONE = { c: '#87837a', r: .92, m: 0 }, IRON = { c: '#17181a', r: .42, m: .25, role: 4 }, CAP = { c: '#e9ae00', r: .4, m: .05, role: 1 }, NOSE = { c: '#9c9f9f', r: .45, m: .3 };
const BLUE = { c: '#123c78', r: .36, m: .1 }, OLIVE = { c: '#3d4630', r: .55, m: .1 }, INK = { c: '#1d1f21', r: .46, m: .25 }, WHITE = { c: '#ffffff', r: .4, m: .05 }, SLOT = { c: '#050506', r: .8, m: 0 };
const PLASTIC = { c: '#0b0c0e', r: .3, m: 0, role: 1 }, BOARD = { c: '#ffffff', r: .92, m: 0 };

export class Form {
  constructor(T, kind = 0) { this.T = T; this.kind = kind; this.p = []; this.n = []; this.u = []; this.c = []; this.f = []; this.a = []; this.i = []; this.tones = new Map(); }
  tone(c) { if (!this.tones.has(c)) { const q = new this.T.Color(c); this.tones.set(c, [q.r, q.g, q.b]); } return this.tones.get(c); }
  v(p, n, paint, uv, shade = 1) {
    const l = Math.hypot(...n) || 1, c = this.tone(paint.c), [x, y, w, h] = CELL.wear;
    const a = uv || [x + w * (.5 + (Math.abs(n[0]) > Math.abs(n[2]) ? p[2] : p[0]) * .68), y + h * (.97 - Math.min(1.34, Math.max(0, p[1])) * .68)];
    this.p.push(...p); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.u.push(a[0] / SIZE, 1 - a[1] / SIZE);
    this.c.push(c[0] * shade, c[1] * shade, c[2] * shade); this.f.push(paint.r, paint.m); this.a.push(this.kind, paint.role || 0);
    return this.p.length / 3 - 1;
  }
  tri(a, b, c) { this.i.push(a, b, c); }
  quad(P, paint, { uv, shade = [1, 1, 1, 1] } = {}) {
    const [a, b, c, d] = P, s = c.map((v, k) => v - a[k]), t = d.map((v, k) => v - b[k]), n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]];
    const id = P.map((p, k) => this.v(p, n, paint, uv?.[k], shade[k]));
    this.tri(id[0], id[1], id[2]); this.tri(id[0], id[2], id[3]);
  }
  box(w, h, d, x, y, z, paint, { uv, skip = '' } = {}) {
    const X = w / 2, Y = h / 2, Z = d / 2, q = (sx, sy, sz) => [x + sx * X, y + sy * Y, z + sz * Z];
    const F = { f: [q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1)], b: [q(1, -1, -1), q(-1, -1, -1), q(-1, 1, -1), q(1, 1, -1)], r: [q(1, -1, 1), q(1, -1, -1), q(1, 1, -1), q(1, 1, 1)],
      l: [q(-1, -1, -1), q(-1, -1, 1), q(-1, 1, 1), q(-1, 1, -1)], t: [q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1)], d: [q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1)] };
    for (const k in F) if (!skip.includes(k)) this.quad(F[k], paint, { uv: uv && cell(uv) });
  }
  lathe(rows, seg, paint, { at = [0, 0, 0], axis = 'y', turn = 0, flat = false } = {}) {
    const put = (r, h, a) => { const c = Math.cos(a) * r, s = Math.sin(a) * r; return axis === 'y' ? [c, h, s] : axis === 'z' ? [c, -s, h] : axis === '-z' ? [-c, -s, -h] : axis === 'x' ? [h, c, -s] : [-h, c, s]; };
    const P = (r, h, a) => put(r, h, a).map((v, k) => v + at[k]);
    for (let j = 0; j < rows.length - 1; j++) {
      const [r0, h0, own] = rows[j], [r1, h1] = rows[j + 1], k = own || paint, slope = [h1 - h0, r0 - r1];
      if (!flat) {
        const ring = [0, 1].map(e => Array.from({ length: seg + 1 }, (_, i) => { const a = turn + i / seg * 2 * PI; return this.v(P(e ? r1 : r0, e ? h1 : h0, a), put(slope[0], slope[1], a), k); }));
        for (let i = 0; i < seg; i++) { if (r0 > 1e-4) this.tri(ring[0][i], ring[1][i], ring[0][i + 1]); if (r1 > 1e-4) this.tri(ring[0][i + 1], ring[1][i], ring[1][i + 1]); }
      } else for (let i = 0; i < seg; i++) {
        const a = turn + i / seg * 2 * PI, b = turn + (i + 1) / seg * 2 * PI;
        this.quad([P(r0, h0, b), P(r0, h0, a), P(r1, h1, a), P(r1, h1, b)], k);
      }
    }
  }
  loft(rows, { top, sides = 8 } = {}) {
    const ring = ({ y, w, zf, zb, c = 0 }) => { const X = w / 2; return sides === 8 ? [[-X + c, y, zf], [X - c, y, zf], [X, y, zf - c], [X, y, zb + c], [X - c, y, zb], [-X + c, y, zb], [-X, y, zb + c], [-X, y, zf - c]] : [[-X, y, zf], [X, y, zf], [X, y, zb], [-X, y, zb]]; };
    for (let j = 0; j < rows.length - 1; j++) {
      const A = ring(rows[j]), B = ring(rows[j + 1]), k = rows[j].k;
      for (let i = 0; i < sides; i++) { const e = (i + 1) % sides; this.quad([A[i], A[e], B[e], B[i]], k); }
    }
    if (top) { const R = ring(rows.at(-1)), id = R.map(p => this.v(p, [0, 1, 0], top)); for (let i = 1; i < sides - 1; i++) this.tri(id[0], id[i], id[i + 1]); }
  }
  geometry() {
    const { T } = this, g = new T.BufferGeometry(), f = (a, n) => new T.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aFinish', f(this.f, 2)); g.setAttribute('aPart', f(this.a, 2));
    g.setIndex(this.i); g.computeBoundingSphere();
    return g;
  }
}
export const cell = (name, a = 0, b = 0, c = 1, d = 1) => { const [x, y, w, h] = CELL[name]; return [[x + w * a, y + h * d], [x + w * c, y + h * d], [x + w * c, y + h * b], [x + w * a, y + h * b]]; };
function join(T, list) {
  const g = new T.BufferGeometry(), index = []; let base = 0;
  for (const k of list) { for (const i of k.index.array) index.push(i + base); base += k.attributes.position.count; }
  for (const name in list[0].attributes) {
    const n = list[0].attributes[name].itemSize, a = new Float32Array(base * n); let at = 0;
    for (const k of list) { a.set(k.attributes[name].array, at); at += k.attributes[name].array.length; }
    g.setAttribute(name, new T.BufferAttribute(a, n));
  }
  g.setIndex(index); g.computeBoundingSphere();
  return g;
}

const HEAD = [
  { y: .885, w: .105, zf: .05, zb: -.05, c: .016 }, { y: .915, w: .13, zf: .06, zb: -.06, c: .02 }, { y: 1.0, w: .182, zf: .078, zb: -.078, c: .026 }, { y: 1.085, w: .152, zf: .07, zb: -.07, c: .02 },
  { y: 1.096, w: .146, zf: .066, zb: -.066, c: .018 }, { y: 1.19, w: .172, zf: .078, zb: -.078, c: .02 }, { y: 1.212, w: .186, zf: .088, zb: -.084, c: .022 },
  { y: 1.262, w: .184, zf: .09, zb: -.084, c: .024 }, { y: 1.276, w: .176, zf: .08, zb: -.08, c: .024 }, { y: 1.39, w: .134, zf: .034, zb: -.036, c: .02 }, { y: 1.402, w: .112, zf: .022, zb: -.024, c: .016 },
];
const lean = (rows, y, side) => { const i = Math.max(0, rows.findIndex(r => r.y >= y) - 1), a = rows[i], b = rows[i + 1], k = (y - a.y) / (b.y - a.y), q = side > 0 ? 'zf' : 'zb'; return a[q] + (b[q] - a[q]) * k; };
function patch(f, name, x0, x1, y0, y1, side, paint = WHITE, out = .0016, rows = HEAD, part = [0, 0, 1, 1]) {
  const cuts = [y0, ...rows.map(r => r.y).filter(y => y > y0 + .002 && y < y1 - .002), y1], at = y => part[3] + (part[1] - part[3]) * (y - y0) / (y1 - y0);
  for (let i = 0; i < cuts.length - 1; i++) {
    const lo = cuts[i], hi = cuts[i + 1], a = lean(rows, lo + 1e-4, side) + side * out, b = lean(rows, hi - 1e-4, side) + side * out;
    f.quad(side > 0 ? [[x0, lo, a], [x1, lo, a], [x1, hi, b], [x0, hi, b]] : [[x1, lo, a], [x0, lo, a], [x0, hi, b], [x1, hi, b]], paint, { uv: name && cell(name, part[0], at(hi), part[2], at(lo)) });
  }
}
const PLATE = { c: '#ffffff', r: .5, m: .1, role: 2 };
export function meterGeometry(T, far = false) {
  const f = new Form(T);
  if (far) {
    f.lathe([[.034, 0], [.034, .89]], 5, PIPE);
    f.loft([{ y: .89, w: .1, zf: .05, zb: -.05, k: DARK }, { y: 1, w: .172, zf: .072, zb: -.072, k: DARK }, { y: 1.09, w: .146, zf: .064, zb: -.064, k: DARK }, { y: 1.215, w: .18, zf: .08, zb: -.08, k: SILVER }, { y: 1.395, w: .12, zf: .026, zb: -.028 }], { top: SILVER, sides: 4 });
    patch(f, 'face', -.052, .052, 1.277, 1.376, 1); patch(f, 'solar', -.045, .045, 1.285, 1.376, -1); patch(f, 'sticker', -.038, .038, .955, 1.06, -1);
    return f.geometry();
  }
  f.lathe([[.086, -.02], [.083, .07], [.068, .1], [.036, .104]], 10, STONE);
  f.lathe([[.0365, .1], [.0365, .842], [.046, .846], [.046, .888], [.02, .892]], 10, PIPE);
  const k = (i, paint) => ({ ...HEAD[i], k: paint });
  f.loft([...[0, 1, 2, 3, 4, 5].map(i => k(i, DARK)), ...[6, 7, 8, 9, 10].map(i => k(i, SILVER))], { top: SILVER });
  for (const s of ['x', '-x']) f.lathe([[.07, .062], [.064, .096], [.036, .112], [0, .116]], 10, SILVER, { at: [0, 1.236, 0], axis: s });
  patch(f, 'face', -.053, .053, 1.28, 1.382, 1); patch(f, 'solar', -.05, .05, 1.283, 1.384, -1);
  f.loft([{ y: 1.214, w: .042, zf: .112, zb: .08, c: .008, k: STEEL }, { y: 1.243, w: .036, zf: .108, zb: .08, c: .008, k: STEEL }, { y: 1.262, w: .022, zf: .092, zb: .08, c: .005 }], { top: STEEL });
  f.quad([[-.012, 1.226, .1122], [.012, 1.226, .1122], [.012, 1.231, .1115], [-.012, 1.231, .1115]], SLOT);
  f.quad([[-.021, 1.214, .08], [.021, 1.214, .08], [.013, 1.214, .112], [-.013, 1.214, .112]].reverse(), STEEL);
  patch(f, 'cards', -.078, -.034, 1.218, 1.258, 1); patch(f, 'coin', -.034, .03, 1.142, 1.196, 1, STEEL, .004);
  patch(f, 'notice', -.05, .044, 1.1, 1.139, 1);
  f.lathe([[.062, -.005], [.062, .009], [.056, .0135]], 14, INK, { at: [0, 1.0, .076], axis: 'z' });
  const [dx, dy, dw] = CELL.dial, hub = f.v([0, 1, .0895], [0, 0, 1], WHITE, [dx + dw / 2, dy + dw / 2]), rim = Array.from({ length: 15 }, (_, i) => { const a = i / 7 * PI, c = Math.cos(a), q = Math.sin(a); return f.v([c * .056, 1 + q * .056, .0895], [0, 0, 1], WHITE, [dx + dw * (.5 + c * .47), dy + dw * (.5 - q * .47)]); });
  for (let i = 0; i < 14; i++) f.tri(hub, rim[i], rim[i + 1]);
  patch(f, 'plate', -.045, .045, 1.155, 1.1805, -1, PLATE, .003, HEAD, [0, 0, .5, .125]); patch(f, 'sticker', -.043, .043, .94, 1.062, -1);
  f.lathe([[.0135, 0], [.0125, .009], [0, .009]], 8, STEEL, { at: [0, 1.123, -.07], axis: '-z' });
  return f.geometry();
}

export function hydrantGeometry(T, far = false) {
  const f = new Form(T, KIND.hydrant);
  if (far) {
    f.lathe([[.09, 0], [.136, .15], [.134, .2], [.09, .21], [.09, .6, CAP], [.145, .61, CAP], [.06, .742, NOSE], [.02, .84, NOSE], [0, .84]], 6, IRON);
    f.lathe([[.072, .07], [.072, .19], [0, .19]], 4, IRON, { at: [0, .46, 0], axis: 'z' });
    for (const s of ['x', '-x']) f.lathe([[.05, .07], [.05, .17], [0, .17]], 4, IRON, { at: [0, .48, 0], axis: s });
    return f.geometry();
  }
  f.lathe([[.094, -.02], [.094, .132], [.1, .138], [.142, .142], [.142, .164], [.137, .168], [.142, .172], [.142, .197], [.108, .204], [.097, .235], [.097, .58], [.13, .6], [.13, .606]], 12, IRON);
  f.lathe([[.147, .606], [.152, .63], [.142, .641], [.112, .645], [.107, .682], [.09, .716], [.062, .738, NOSE], [.055, .75, NOSE], [.044, .79, NOSE], [0, .802]], 12, CAP);
  f.lathe([[.023, .796], [.02, .852], [0, .853]], 5, STEEL, { flat: true });
  for (let i = 0; i < 6; i++) {
    const a = (i + .5) * PI / 3, c = Math.cos(a), s = Math.sin(a);
    f.lathe([[.013, .637], [.012, .653], [0, .653]], 4, { ...CAP, m: .3 }, { at: [c * .131, 0, s * .131], turn: a });
    f.lathe([[.012, .194], [.011, .21], [0, .21]], 4, STEEL, { at: [c * .124, 0, s * .124], turn: a });
  }
  f.lathe([[.09, .05], [.072, .11], [.09, .13], [.092, .172], [.082, .181], [.03, .186], [0, .188]], 12, IRON, { at: [0, .45, 0], axis: 'z' });
  f.lathe([[.02, .184], [.017, .226], [0, .227]], 5, STEEL, { at: [0, .45, 0], axis: 'z', flat: true });
  for (const s of ['x', '-x']) {
    f.lathe([[.062, .05], [.048, .112], [.064, .124], [.065, .16], [.056, .168], [0, .172]], 9, IRON, { at: [0, .47, 0], axis: s });
    f.lathe([[.016, .166], [.0135, .2], [0, .201]], 5, STEEL, { at: [0, .47, 0], axis: s, flat: true });
  }
  for (const s of [1, -1]) {
    const P = t => { const a = t * PI / 2, r = .152 + .012 * Math.sin(t * PI); return [s * Math.cos(a) * r, .42 - .15 * Math.sin(t * PI), Math.sin(a) * r]; };
    for (let i = 0; i < 11; i++) {
      const a = P(i / 11), b = P((i + 1.15) / 11), d = b.map((v, k) => v - a[k]), h = Math.hypot(d[0], d[2]) || 1, w = .0065;
      const o = i % 2 ? [0, w, 0] : [d[2] / h * w, 0, -d[0] / h * w], L = [a.map((v, k) => v - o[k]), b.map((v, k) => v - o[k]), b.map((v, k) => v + o[k]), a.map((v, k) => v + o[k])];
      f.quad(L, STEEL); f.quad([...L].reverse(), STEEL);
    }
  }
  return f.geometry();
}

function postbox(T, kind, paint, name, far) {
  const f = new Form(T, KIND[kind]), mail = kind === 'mail', R = .262, Y = 1.015, X = .236, O = .258, G = .3, N = far ? 6 : 14, skin = mail ? WHITE : paint;
  const at = a => [Math.cos(a) * R, Y + Math.sin(a) * R], uvS = (z, y) => { const [x, t, w, h] = CELL.side; return [x + w * (.5 + z / .54), t + h * (1 - y / 1.29)]; }, uv = mail ? uvS : () => null;
  const arc = Array.from({ length: N + 1 }, (_, i) => at(i / N * PI));
  for (const s of [1, -1]) {
    const q = P => f.quad(s > 0 ? P.map(([z, y]) => [O, y, z]) : [...P].reverse().map(([z, y]) => [-O, y, z]), skin, { uv: mail && (s > 0 ? P : [...P].reverse()).map(([z, y]) => uvS(-z * s, y)) });
    q([[R, G], [-R, G], [-R, Y], [R, Y]]);
    const mid = f.v([s * O, Y, 0], [s, 0, 0], skin, uv(0, Y)), id = arc.map(([z, y]) => f.v([s * O, y, z], [s, 0, 0], skin, uv(-z * s, y)));
    for (let i = 0; i < N; i++) s > 0 ? f.tri(mid, id[i + 1], id[i]) : f.tri(mid, id[i], id[i + 1]);
    for (const e of [1, -1]) { const a = e > 0 ? [R - .062, R] : [-R, -R + .062]; q([[a[1], 0], [a[0], 0], [a[0], G], [a[1], G]]); }
  }
  const rim = [[-R, 0], [-R, Y], ...arc.slice(1, -1).reverse(), [R, Y], [R, 0]], W = far ? O * 2 : .03;
  for (const s of far ? [0] : [1, -1]) for (let i = 0; i < rim.length - 1; i++) {
    const [z0, y0] = rim[i], [z1, y1] = rim[i + 1], a = s ? s * O : O, b = s ? a - s * W : -O, lo = Math.min(a, b), hi = Math.max(a, b);
    if (far && (i === 0 || i === rim.length - 2)) { for (const e of [1, -1]) f.quad(z0 < 0 ? [[e * O, 0, z0], [e * (O - .06), 0, z0], [e * (O - .06), Y, z1], [e * O, Y, z1]][e > 0 ? 'slice' : 'reverse']() : [[e * O, 0, z1], [e * (O - .06), 0, z1], [e * (O - .06), Y, z0], [e * O, Y, z0]][e > 0 ? 'reverse' : 'slice'](), paint); continue; }
    if (far && mail && z0 > .1 && y0 > .9) continue;
    const n = (z, y) => y > Y ? [0, y - Y, z] : [0, 0, Math.sign(z)], id = [[lo, y0, z0], [hi, y0, z0], [hi, y1, z1], [lo, y1, z1]].map((p, k) => f.v(p, n(p[2], p[1]), paint, null, 1.1));
    f.tri(id[0], id[2], id[1]); f.tri(id[0], id[3], id[2]);
  }
  const hood = mail ? 50 : 0, r = R - .012, bends = far ? 4 : 9, cut = Array.from({ length: bends }, (_, i) => { const t = PI + (hood * PI / 180 - PI) * i / (bends - 1); return [Math.cos(t) * r, Y + Math.sin(t) * r]; });
  const strip = (P, pa, smooth) => { for (let i = 0; i < P.length - 1; i++) {
    const [z0, y0, v0] = P[i], [z1, y1, v1] = P[i + 1], [x, t, w, h] = CELL.front, flat = [0, z1 - z0, y0 - y1], n = (z, y) => smooth && y > Y ? [0, y - Y, z] : flat;
    const id = [[-X, y0, z0], [X, y0, z0], [X, y1, z1], [-X, y1, z1]].map((p, k) => f.v(p, n(p[2], p[1]), pa, v0 === undefined ? null : [x + w * (k === 1 || k === 2), t + h * (k < 2 ? v0 : v1)]));
    f.tri(id[0], id[2], id[1]); f.tri(id[0], id[3], id[2]);
  } };
  strip(far ? [[-r, G], ...cut] : [[-r, G], ...cut], paint, true);
  if (mail) {
    const [hz, hy] = cut.at(-1);
    strip([[hz, hy], [hz - .03, hy - .012], [hz - .062, hy - .02]], { ...paint, c: '#0a2448' });
    strip([[hz - .062, hy - .02, .0], [.088, 1.01, .26], [.258, .968, .38], [.262, .79, .6], [.276, .782, .61], [.276, .768, .625], [.254, .758, .64], [.254, G, 1]], WHITE);
    for (const s of [1, -1]) { const B = [[.088, 1.01], [.258, .968], ...arc.slice(0, Math.ceil(N * .3) + 1), [hz - .062, hy - .02]], id = B.map(([z, y]) => f.v([s * X, y, z], [-s, 0, 0], { ...paint, c: '#0e2f60' })); for (let i = 1; i < B.length - 1; i++) s > 0 ? f.tri(id[0], id[i], id[i + 1]) : f.tri(id[0], id[i + 1], id[i]); }
    if (!far) { f.box(.35, .022, .03, 0, 1.135, .118, { ...paint, c: '#1a4a8c' }, { skip: 'b' }); f.lathe([[.016, 0], [.016, .012], [0, .012]], 8, STEEL, { at: [0, .69, .254], axis: 'z' }); }
  } else {
    strip([[r, Y], [r, G]], paint);
    if (!far) {
      f.box(.4, .6, .012, 0, .7, r + .004, { ...paint, c: '#434d35' }, { skip: 'b' }); f.box(.05, .09, .02, .15, .72, r + .014, { ...paint, c: '#2b3222' }, { skip: 'b' }); f.lathe([[.014, 0], [.014, .01], [0, .01]], 8, STEEL, { at: [.15, .735, r + .024], axis: 'z' });
      for (const y of [.5, .9]) f.lathe([[.011, -.035], [.011, .035]], 6, paint, { at: [-.205, y, r + .012] });
      f.quad([[-.06, .84, r + .0115], [.06, .84, r + .0115], [.06, .96, r + .0115], [-.06, .96, r + .0115]], WHITE, { uv: cell('olive') });
    }
  }
  f.quad([[-X, G, -r], [X, G, -r], [X, G, .255], [-X, G, .255]], paint, { shade: [.5, .5, .5, .5] });
  if (!far) for (const s of [1, -1]) for (const e of [1, -1]) {
    f.box(.03, .008, .09, s * (O - .012), .004, e * (R - .03), paint, { skip: 'd' });
    f.quad([[s * (O - .03), 0, e * (R - .004)], [s * O, 0, e * (R - .004)], [s * O, G, e * (R - .004)], [s * (O - .03), G, e * (R - .004)]][s * e > 0 ? 'slice' : 'reverse'](), paint);
    const a = [[s * (O - .004), 0, e * (R - .062)], [s * (O - .004), 0, e * R], [s * (O - .004), G, e * R], [s * (O - .004), G, e * (R - .062)]]; f.quad(s * e > 0 ? a : a.reverse(), paint, { shade: [.7, .7, .7, .7] });
  }
  return f.geometry();
}
export const mailboxGeometry = (T, far = false) => postbox(T, 'mail', BLUE, 'side', far);
export const relayGeometry = (T, far = false) => postbox(T, 'relay', OLIVE, 'side', far);

export function payStationGeometry(T, far = false) {
  const f = new Form(T, KIND.pay), A = { zf: .13, zb: -.13 }, rows = [{ y: .03, w: .32, ...A }, { y: 1.44, w: .32, ...A }];
  if (!far) f.box(.38, .03, .32, 0, .015, 0, { c: '#25272a', r: .5, m: .5 }, { skip: 'd' });
  if (!far) f.quad([[-.19, .002, -.16], [.19, .002, -.16], [.19, .002, .16], [-.19, .002, .16]], INK, { shade: [.5, .5, .5, .5] });
  f.loft([{ ...rows[0], y: far ? 0 : .03, c: .014, k: INK }, { ...rows[1], c: .014 }], { sides: far ? 4 : 8 });
  f.box(.35, .035, .34, 0, 1.457, .022, INK);
  f.quad([[-.15, 1.4755, .18], [.15, 1.4755, .18], [.15, 1.4755, -.13], [-.15, 1.4755, -.13]], WHITE, { uv: cell('solar') });
  patch(f, 'pay', -.128, .128, .88, 1.42, 1, { ...WHITE, r: .32 }, .002, rows);
  for (const s of [1, -1]) { const P = [[s * .1615, 1.1, .085], [s * .1615, 1.1, -.085], [s * .1615, 1.27, -.085], [s * .1615, 1.27, .085]]; f.quad(s > 0 ? P : [P[1], P[0], P[3], P[2]], WHITE, { uv: cell('park') }); }
  if (!far) {
    f.box(.272, .7, .008, 0, .47, .133, { ...INK, c: '#26292c' }, { skip: 'b' }); f.lathe([[.014, 0], [.013, .01], [0, .01]], 8, STEEL, { at: [.1, .74, .137], axis: 'z' });
    f.box(.11, .05, .03, .055, .93, .142, STEEL, { skip: 'b' }); f.quad([[.015, .918, .1575], [.095, .918, .1575], [.095, .944, .1575], [.015, .944, .1575]], SLOT);
  }
  return f.geometry();
}

export function bagGeometry(T, far = false) {
  const f = new Form(T, KIND.bag), N = far ? 6 : 22, rows = far ? [0, .14, .45, .78, .88, 1] : [0, .05, .15, .26, .38, .5, .61, .7, .77, .825, .86, .9, 1], H = .56, S = Math.sin;
  const fold = (a, v) => { const k = Math.max(0, v - .25) / .62; return .17 * k * k * S(a * 7 + 1.3 * S(a * 2)) + .09 * k * S(a * 11 + v * 9) + .055 * S(a * 3 + v * 5 + 1) + .05 * S(a * 5 - v * 11) + .03 * S(a * 9 + v * 23) + .05 * S(a * 2 + 2); };
  const size = v => v < .87 ? .31 * Math.pow(Math.max(0, S(Math.min(1, (v + .1) / .97) * PI)), .62) * (1 - .1 * v) + .02 : .03 + .55 * (v - .87);
  const P = (a, v) => { const r = v === 0 ? .22 : size(v) * (1 + (far ? .05 * S(a * 2 + 2) : fold(a, v) * (v > .87 ? 2.2 : 1))), droop = v > .87 ? (v - .87) * .5 : 0, lop = .05 * S(v * 3); return [Math.cos(a) * r + droop - lop, Math.max(0, v * H - .012 + (v > .9 ? .025 * S(a * 3) : .03 * S(a + 1) * v)), S(a) * r * .94 + droop * .6]; };
  const normal = (a, v, i, j) => {
    const e = .05, p = P(a + e, v), q = P(a - e, v), s = P(a, Math.min(1, v + e)), t = P(a, Math.max(.012, v - e)), A = p.map((w, k) => w - q[k]), B = s.map((w, k) => w - t[k]), n = [B[1] * A[2] - B[2] * A[1], B[2] * A[0] - B[0] * A[2], B[0] * A[1] - B[1] * A[0]], l = Math.hypot(...n) || 1;
    return n.map((w, k) => w / l + (far ? 0 : .42 * S(i % N * (2.1 + k) * 1.7 + j * (3.3 - k) + k * 2)));
  };
  const [x, y, w, h] = CELL.film;
  const grid = rows.map((v, j) => Array.from({ length: N + 1 }, (_, i) => { const a = (i % N) / N * 2 * PI; return f.v(P(a, v), normal(a, v, i, j), PLASTIC, [x + w * (.01 + .98 * i / N), y + h * (.97 - .94 * v)], far ? 1 : v < .06 ? .5 : 1); }));
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { f.tri(grid[j][i], grid[j + 1][i], grid[j][i + 1]); f.tri(grid[j][i + 1], grid[j + 1][i], grid[j + 1][i + 1]); }
  if (!far) { const seat = f.v([0, .004, 0], [0, -1, 0], PLASTIC, [x + w / 2, y + h * .97]); for (let i = 0; i < N; i++) f.tri(seat, grid[0][i], grid[0][i + 1]); }
  const tip = f.v([.05, H * .955, .03], [0, 1, 0], PLASTIC, [x + w / 2, y + 4], .6);
  for (let i = 0; i < N; i++) f.tri(grid.at(-1)[i], tip, grid.at(-1)[i + 1]);
  return f.geometry();
}
export function cartonGeometry(T, far = false) {
  const f = new Form(T, KIND.carton);
  f.box(.46, .32, .34, 0, .16, 0, BOARD, { uv: 'card', skip: 'd' });
  if (!far) { const flap = [[-.23, .32, .17], [.23, .32, .17], [.22, .385, .29], [-.215, .38, .285]]; f.quad(flap, BOARD, { uv: cell('card', 0, 0, 1, .4) }); f.quad([...flap].reverse(), BOARD, { uv: cell('card', 0, 0, 1, .4), shade: [.7, .7, .7, .7] }); }
  return f.geometry();
}
export function binGeometry(T) {
  const f = new Form(T), own = c => ({ c: c.join(), r: .55, m: .35, role: 3 }), put = (w, h, d, x, y, z, c) => { const k = own(c); f.tones.set(k.c, c); f.box(w, h, d, x, y, z, k); };
  const G = [.08, .16, .12], P = [.03, .05, .09], S = [.6, .6, .58];
  put(.64, 1.2, .66, 0, .6, 0, G); put(.66, .04, .68, 0, 1.22, 0, S); put(.42, .2, .01, 0, .92, .335, [.02, .02, .02]); put(.5, .12, .01, 0, .35, .335, S);
  const k = own(P), a = .35, at = (x, y, z) => [x, 1.32 + y * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - y * Math.sin(a)], q = (x, y, z) => at(x * .3, y * .015, z * .3); f.tones.set(k.c, P);
  for (const n of [[q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1)], [q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1)], [q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1)], [q(1, -1, -1), q(-1, -1, -1), q(-1, 1, -1), q(1, 1, -1)], [q(1, -1, 1), q(1, -1, -1), q(1, 1, -1), q(1, 1, 1)], [q(-1, -1, -1), q(-1, -1, 1), q(-1, 1, 1), q(-1, 1, -1)]]) f.quad(n, k);
  return f.geometry();
}

function draw(size) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); g.scale(size / SIZE, size / SIZE);
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const into = (name, f) => { const [x, y, w, h] = CELL[name]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); f(w, h); g.restore(); };
  const fill = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, round = (c, x, y, w, h, q) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, q); g.fill(); };
  const say = (t, x, y, size, c = '#fff', align = 'center', font = 'bold') => { g.fillStyle = c; g.font = `${font} ${size}px Arial, Helvetica, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  const grime = (w, h, n, dark, light) => { for (let i = 0; i < n; i++) { const a = r(); g.fillStyle = a < .6 ? `rgba(20,16,12,${dark * r()})` : `rgba(255,250,240,${light * r()})`; const q = .5 + r() * r() * 5; g.fillRect(r() * w, r() * h, q * (1 + r()), q); } };
  const streaks = (w, h, n, a) => { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h * .8, l = 20 + r() * 110, q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, `rgba(30,22,14,${a * r()})`); q.addColorStop(1, 'rgba(30,22,14,0)'); g.fillStyle = q; g.fillRect(x, y, 1 + r() * 4, l); } };
  const foot = (w, h, a, k = .22) => { const q = g.createLinearGradient(0, h, 0, h * (1 - k)); q.addColorStop(0, `rgba(44,36,27,${a})`); q.addColorStop(1, 'rgba(44,36,27,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); };
  fill('#e9e9e9', 0, 0, SIZE, SIZE);
  into('wear', (w, h) => { fill('#f2f2f0', 0, 0, w, h); grime(w, h, 2600, .22, .4); streaks(w, h, 60, .24); for (let i = 0; i < 34; i++) { const x = r() * w, y = r() * h; g.strokeStyle = `rgba(255,255,255,${.3 + r() * .4})`; g.lineWidth = .7 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 34, y + (r() - .5) * 20); g.stroke(); } foot(w, h, .55, .2); });
  const rivet = (x, y, c = '#1c4b8e') => { g.fillStyle = '#071c3d'; g.beginPath(); g.arc(x + .8, y + 1.4, 3.2, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); g.fillStyle = 'rgba(190,215,255,.7)'; g.fillRect(x - 1, y - 1.6, 1.4, 1.2); };
  const steel = (w, h) => { fill('#123c78', 0, 0, w, h); grime(w, h, 380, .2, .1); streaks(w, h, 24, .22); };
  into('side', (w, h) => {
    steel(w, h); const k = h / 1.29, Y = h - 1.015 * k, R = .235 * k * .93;
    g.strokeStyle = 'rgba(4,18,42,.6)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(w / 2 - R, h * .99); g.lineTo(w / 2 - R, Y); g.arc(w / 2, Y, R, PI, 0); g.lineTo(w / 2 + R, h * .99); g.stroke();
    for (let i = 0; i < 13; i++) { const a = PI * (i + .5) / 13; rivet(w / 2 - Math.cos(a) * (R + 7), Y - Math.sin(a) * (R + 7)); } for (let y = Y + 16; y < h - 8; y += 34) { rivet(w / 2 - R - 7, y); rivet(w / 2 + R + 7, y); }
    fill('rgba(4,16,38,.55)', 0, h - .3 * k - 1.5, w, 3);
    g.save(); g.translate(w / 2, h * .535); g.transform(1, 0, -.14, 1, 0, 0);
    round('#eef1f4', -66, -58, 132, 116, 9); round('#143f7e', -58, -50, 116, 66, 4);
    g.fillStyle = '#eef1f4'; g.beginPath(); g.moveTo(-58, -36); g.lineTo(20, -36); g.quadraticCurveTo(52, -34, 46, -14); g.lineTo(34, -20); g.quadraticCurveTo(0, -24, -40, 12); g.lineTo(-20, -12); g.quadraticCurveTo(-34, -24, -58, -26); g.fill();
    fill('#c8202c', -58, 20, 116, 2.5); say('UNITED STATES', 0, 32, 14.5, '#12366e'); say('POSTAL SERVICE', 0, 47, 14, '#12366e'); g.restore();
    say('U.S. MAIL', w / 2, h * .675, 15, 'rgba(6,24,56,.5)'); foot(w, h, .5, .16);
  });
  into('front', (w, h) => {
    steel(w, h); const a = h * .26, b = h * .38, e = h * .6;
    let q = g.createLinearGradient(0, 0, 0, a); q.addColorStop(0, 'rgba(2,10,26,.82)'); q.addColorStop(1, 'rgba(2,10,26,.3)'); g.fillStyle = q; g.fillRect(0, 0, w, a);
    round('#0a2a58', 26, 26, w - 52, 74, 5); g.strokeStyle = 'rgba(120,160,220,.4)'; g.lineWidth = 2; g.strokeRect(30, 30, w - 60, 66);
    g.fillStyle = '#eef1f4'; g.beginPath(); g.moveTo(w / 2, 104); g.lineTo(w / 2 + 40, 126); g.lineTo(w / 2 - 40, 126); g.fill(); say('MAIL', w / 2, 120, 11, '#12366e');
    fill('rgba(180,205,245,.16)', 0, a, w, b - a); for (let i = 0; i < 6; i++) rivet(22 + i * (w - 44) / 5, b - 9);
    round('#e9edf1', 34, b + 16, w - 68, 96, 4); fill('#143f7e', 34, b + 16, w - 68, 22); say('COLLECTION TIMES', w / 2, b + 28, 14.5);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) fill('#5a6b86', 44 + j * 58, b + 46 + i * 15, 30 + (i * 7 + j * 5) % 17, 5); fill('#16181b', w - 72, b + 78, 26, 26); fill('#e9edf1', w - 66, b + 84, 6, 6); fill('#e9edf1', w - 56, b + 92, 6, 6);
    fill('rgba(4,16,38,.6)', 0, e + 18, w, 5); g.strokeStyle = 'rgba(4,18,42,.6)'; g.lineWidth = 2.5; g.strokeRect(9, e + 28, w - 18, h - e - 38);
    for (const [x, y] of [[0, -22], [19, -11], [19, 11], [0, 22], [-19, 11], [-19, -11]]) rivet(w / 2 + x, h * .7 + y); foot(w, h, .45, .12);
  });
  into('face', (w, h) => {
    fill('#15171a', 0, 0, w, h); round('#25282c', 6, 6, w - 12, h - 12, 14); round('#0d0e10', 14, 12, w - 28, h - 24, 10);
    const q = g.createLinearGradient(0, 20, 0, 118); q.addColorStop(0, '#9aa692'); q.addColorStop(1, '#7d8a78'); round('#2c302f', 26, 20, w - 52, 100, 5); g.fillStyle = q; g.fillRect(32, 26, w - 64, 88);
    say('1:45', w / 2, 62, 52, '#22281f'); say('PAY AT METER OR APP', w / 2, 98, 13, '#22281f');
    ['#2b62b4', '#2b62b4', '#b52f33', '#2f8f4e'].forEach((c, i) => { const x = 46 + i * 54.6; g.fillStyle = '#000'; g.beginPath(); g.arc(x, 148, 15, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, 147, 12, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - 3, 143, 4, 0, 7); g.fill(); say(['+', '-', 'x', 'ok'][i], x, 147, i > 2 ? 12 : 17); });
    say('INSERT COIN OR CARD TO START', w / 2, 173, 10.5, '#d8c04a');
  });
  into('solar', (w, h) => { fill('#9a9d9f', 0, 0, w, h); round('#141b28', 6, 6, w - 12, h - 12, 9); g.strokeStyle = 'rgba(120,145,185,.5)'; g.lineWidth = 1.2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(6 + i * 19.3, 8); g.lineTo(6 + i * 19.3, h - 8); g.stroke(); } for (const y of [44, 84]) { g.beginPath(); g.moveTo(8, y); g.lineTo(w - 8, y); g.stroke(); } grime(w, h, 160, .1, .3); });
  into('sticker', (w, h) => {
    fill('#34373a', 0, 0, w, h); round('#eceeea', 3, 3, w - 6, h - 6, 10); g.fillStyle = '#23466f'; g.beginPath(); g.arc(25, 26, 13, 0, 7); g.fill(); say('P', 25, 27, 18); say('ParkBoston', 80, 27, 14.5, '#23466f');
    fill('#3c9a63', 3, 45, w - 6, 17); say('PAY WITH YOUR PHONE', w / 2, 54, 9.6); say('Get the free app', w / 2, 73, 9, '#333'); round('#1b2c55', 14, 82, w - 28, 17, 3); say('PARKBOSTON', w / 2, 91, 11); say('or visit', w / 2, 108, 9, '#333'); round('#1b2c55', 14, 116, w - 28, 17, 3); say('PARK.BOSTON.GOV', w / 2, 125, 10); say('ZONE 224', w / 2, 154, 21, '#1b2c55');
    grime(w, h, 90, .3, .1);
  });
  into('park', (w, h) => { fill('#1d1f21', 0, 0, w, h); g.fillStyle = '#eef0f2'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.fillStyle = '#1d5fa8'; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); say('P', 64, 69, 82); });
  into('coin', (w, h) => { fill('#e8e8e6', 0, 0, w, h); round('#c9cac8', 3, 3, w - 6, h - 6, 7); round('#16181a', 7, 8, 27, 48, 3); say('25¢', 20, 21, 12); say('10¢', 20, 35, 12); say('5¢', 20, 49, 12); round('#08090a', 44, 13, 6, 38, 2); });
  into('cards', (w, h) => { fill('#c6c9cb', 0, 0, w, h); round('#f4f4f2', 5, 5, 54, 24, 3); say('CREDIT', 32, 13, 11, '#1b3f86'); say('DEBIT', 32, 23, 9, '#c0392b'); round('#f4f4f2', 5, 34, 54, 24, 3); g.fillStyle = '#d23b31'; g.beginPath(); g.arc(25, 46, 8, 0, 7); g.fill(); g.fillStyle = 'rgba(240,160,40,.9)'; g.beginPath(); g.arc(37, 46, 8, 0, 7); g.fill(); });
  into('plate', () => { for (let i = 0; i < 16; i++) { const x = i % 2 * 128, y = (i >> 1) * 32; fill('#c9cbc8', x, y, 128, 32); round('#eceeea', x + 3, y + 3, 122, 26, 3); say(['BE', 'NB', 'BY', 'TR', 'HN', 'WA', 'CH', 'ST'][i >> 1] + ' ' + (104 + i * 37), x + 64, y + 17, 24, '#26282a'); } });
  into('card', (w, h) => { fill('#a07a4c', 0, 0, w, h); for (let i = 0; i < 128; i++) fill(`rgba(70,44,18,${.02 + .05 * r()})`, i * 2, 0, 1, h); grime(w, h, 200, .16, .12); fill('rgba(208,186,140,.75)', w / 2 - 20, 0, 40, h); fill('rgba(60,38,16,.5)', 0, h / 2 - 1, w, 2); g.save(); g.globalAlpha = .6; say('THIS SIDE UP', 62, 210, 14, '#4a2f14'); g.fillStyle = '#4a2f14'; for (const x of [40, 74]) { g.beginPath(); g.moveTo(x, 160); g.lineTo(x + 11, 176); g.lineTo(x - 11, 176); g.fill(); g.fillRect(x - 4, 175, 8, 18); } g.restore(); });
  into('film', (w, h) => { fill('#dcdcdc', 0, 0, w, h); for (let i = 0; i < 150; i++) { const x = r() * w, y = r() * h * .9, l = 12 + r() * 50; g.strokeStyle = i % 3 ? `rgba(90,94,100,${.12 + r() * .25})` : `rgba(255,255,255,${.4 + r() * .5})`; g.lineWidth = .8 + r() * 2.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * 22, y + l / 2, x + (r() - .5) * 34, y + l); g.stroke(); } });
  into('olive', (w, h) => { fill('#434d35', 0, 0, w, h); round('#d8dacb', 10, 20, w - 20, h - 40, 5); say('U.S. MAIL', w / 2, 46, 18, '#2f3826'); say('RELAY BOX', w / 2, 66, 14, '#2f3826'); say('CARRIER USE ONLY', w / 2, 86, 9.5, '#2f3826'); });
  into('dial', (w, h) => { fill('#1d1f21', 0, 0, w, h); g.fillStyle = '#8b8e8c'; g.beginPath(); g.arc(64, 84, 58, PI * 1.12, PI * 1.88); g.arc(64, 84, 26, PI * 1.88, PI * 1.12, true); g.fill(); say('CITY OF', 64, 36, 9, '#222'); say('BOSTON', 64, 48, 13, '#222'); for (const x of [18, 110]) { g.fillStyle = '#c9cac6'; g.beginPath(); g.arc(x, 70, 3, 0, 7); g.fill(); } g.fillStyle = '#9fa1a0'; g.beginPath(); g.arc(64, 88, 9, 0, 7); g.fill(); g.fillStyle = '#0a0a0b'; g.beginPath(); g.arc(64, 88, 4.5, 0, 7); g.fill(); });
  into('notice', (w, h) => { fill('#ecebe4', 0, 0, w, h); fill('#a92a2a', 0, 0, w, 50); say('2 HOUR', w / 2, 27, 30); say('8AM - 8PM', w / 2, 72, 21, '#26282a'); say('MON - SAT', w / 2, 102, 20, '#26282a'); });
  into('lot', (w, h) => { fill('#1d5fa8', 0, 0, w, h); say('PUBLIC PARKING', w / 2, h / 2 + 1, 27); });
  into('fee', (w, h) => { fill('#f1f1ec', 0, 0, w, h); say('PAY AT KIOSK', w / 2, h / 2 + 1, 28, '#1d5fa8'); });
  into('pay', (w, h) => {
    fill('#1b1d20', 0, 0, w, h); round('#0c0d0f', 8, 8, w - 16, h - 16, 8); fill('#a92a2a', 16, 18, w - 32, 30); say('PAY FOR PARKING HERE', w / 2, 34, 16.5); round('#33383a', 40, 60, w - 80, 74, 5); fill('#8fa08a', 48, 67, w - 96, 60); say('WELCOME', w / 2, 84, 20, '#20261e'); say('PRESS ANY KEY', w / 2, 108, 14, '#20261e');
    for (let i = 0; i < 12; i++) { const x = 34 + i % 3 * 32, y = 152 + (i / 3 | 0) * 27; round('#b9bcbd', x, y, 26, 21, 4); say('123456789*0#'[i], x + 13, y + 11, 14, '#1b1d20'); }
    round('#2f8f4e', 146, 152, 76, 28, 5); say('OK', 184, 167, 17); round('#b52f33', 146, 188, 76, 28, 5); say('CANCEL', 184, 203, 14); round('#2b62b4', 146, 224, 76, 28, 5); say('MAX', 184, 239, 15);
    round('#d9dbd8', 24, 274, 92, 58, 4); say('COINS', 70, 289, 14, '#1b1d20'); round('#08090a', 46, 300, 48, 7, 3); say('NO BILLS', 70, 320, 11, '#1b1d20'); round('#d9dbd8', 132, 274, 92, 58, 4); say('CARDS', 178, 289, 14, '#1b1d20'); round('#08090a', 146, 302, 64, 6, 3); say('CREDIT DEBIT', 178, 320, 10.5, '#1b1d20'); say('TAKE RECEIPT BELOW', w / 2, 355, 13, '#d8c04a');
  });
  return c;
}

const SAME = 'if (abs(aPart.x - cellOrigin.x) > .5) transformed = vec3(0.);';
export function furnitureMaterial(T, mobile = false) {
  const map = new T.CanvasTexture(draw(mobile ? 512 : 1024)); map.colorSpace = T.SRGBColorSpace; map.anisotropy = mobile ? 2 : 8; share(map);
  const mat = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 1, metalness: 1 });
  mat.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute vec2 aFinish, aPart, cellOrigin; varying vec2 vFinish;\n' + sh.vertexShader
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vFinish = aFinish;
        #ifdef USE_INSTANCING
          if (abs(aPart.y - 2.) < .5) { float n = floor(fract(sin(dot(fract(instanceMatrix[3].xz * .137), vec2(12.9898, 78.233))) * 437.58) * 16.); vMapUv += vec2(mod(n, 2.) * .125, -floor(n * .5) * .03125); }
        #endif`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        if (cellOrigin.y > .5) {
          if (abs(aPart.y - 1.) < .5) vColor = abs(aPart.x - 4.) < .5 ? vColor * 190. + .03 : cellOrigin.y < 1.5 ? vec3(.38, .022, .016) : cellOrigin.y < 2.5 ? vec3(.07, .2, .5) : vec3(.52, .05, .014);
          if (abs(aPart.y - 4.) < .5 && cellOrigin.y > 1.5) { vColor = vec3(.42, .42, .41); vFinish = vec2(.45, .35); }
        }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${SAME}
        if (abs(aPart.y - 3.) < .5) vReach.x = 1.;`);
    sh.fragmentShader = 'varying vec2 vFinish;\n' + sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor *= vFinish.x;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor *= vFinish.y;');
  };
  return microFinish(T, mat, { scale: 2.4, slope: .07, tone: .07, rough: .14, pits: .18, wave: .025 });
}
function shadeOf(T) {
  const mat = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  mat.onBeforeCompile = sh => { sh.vertexShader = 'attribute vec2 aPart, cellOrigin;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SAME); };
  return mat;
}

const REST = { bag: { lift: .2, soft: true }, carton: { lift: .17, soft: true }, bin: { flat: true }, mail: { flat: true }, relay: { flat: true }, pay: { flat: true } };
export function furnitureKit(T, mobile) {
  const MAKE = { bin: binGeometry, mail: mailboxGeometry, relay: relayGeometry, pay: payStationGeometry, bag: bagGeometry, carton: cartonGeometry, hydrant: hydrantGeometry, meter: meterGeometry }, names = Object.keys(KIND), solo = new Map();
  const mat = furnitureMaterial(T, mobile), near = {}, one = name => near[name] ??= MAKE[name](T);
  const pick = (g, n) => g.setAttribute('cellOrigin', new T.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 2), 2));
  function model(name, tone = 0) {
    const key = name + tone;
    if (!solo.has(key)) {
      const g = new T.BufferGeometry(), from = one(name); for (const k in from.attributes) if (k !== 'cellOrigin') g.setAttribute(k, from.attributes[k]); g.setIndex(from.index);
      g.setAttribute('cellOrigin', new T.InstancedBufferAttribute(new Float32Array([from.attributes.aPart.array[0], tone]), 2, false, 1e6)); g.boundingSphere = from.boundingSphere;
      solo.set(key, { geometry: g, ...REST[name], jet: name === 'hydrant' });
    }
    return solo.get(key);
  }
  return {
    mat, model,
    mesh(list, far, n) { const g = list.length > 1 ? join(T, list.map(k => far ? MAKE[k](T, true) : one(k))) : far ? MAKE[list[0]](T, true) : one(list[0]).clone(); pick(g, n); return g; },
    shade: shadeOf(T), nameOf: it => names[it.cell?.[0] || 0],
  };
}

const ROWS = { hyd: 4, mail: 3, relay: 3, pay: 3, bag: 9, carton: 7 };
export function extras(t) {
  const out = { hyd: null, stock: [], face: t?.face || [] };
  for (const name in ROWS) {
    const w = ROWS[name], rows = t?.[name];
    if (!rows) continue;
    const list = [];
    for (let i = 0; i < rows.length; i += w) {
      const [x, z, rot, a = 0, b, c, d, e, y] = rows.slice(i, i + w), it = { x: x / 100, z: z / 100, rot: rot / 1000, cell: [KIND[name === 'hyd' ? 'hydrant' : name], name === 'hyd' || name === 'bag' ? a : 0] };
      if (name === 'bag') Object.assign(it, { sx: b / 100, sy: c / 100, sz: d / 100, lean: e / 1000, y: .15 + y / 100 });
      if (name === 'carton') Object.assign(it, { sx: a / 100, sy: b / 100, sz: c / 100, y: .15 + d / 100 });
      list.push(it);
    }
    if (name === 'hyd') out.hyd = list; else out.stock.push(...list);
  }
  return out;
}
export const HALF = { bin: .4, mail: .28, relay: .28, pay: .18, bag: .22, carton: .2 };

export function jets(T, group) {
  const live = [], clock = { value: 0 }, N = 1100, seed = new Float32Array(N * 3), dot = new Uint8Array(32 * 32 * 4), geometry = new T.BufferGeometry();
  for (let i = 0; i < N * 3; i++) { const q = Math.sin(i * 12.9898 + 4.1) * 43758.5453; seed[i] = q - Math.floor(q); }
  for (let i = 0; i < 1024; i++) { const x = (i % 32 - 15.5) / 16, y = ((i >> 5) - 15.5) / 16, k = Math.max(0, 1 - Math.hypot(x, y)); dot.set([255, 255, 255, 255 * k * k * (3 - 2 * k)], i * 4); }
  geometry.setAttribute('position', new T.BufferAttribute(seed, 3));
  const map = new T.DataTexture(dot, 32, 32); map.needsUpdate = true;
  const mat = new T.PointsMaterial({ color: 0xdbe7ee, map, size: 1, transparent: true, opacity: .42, depthWrite: false });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uRun = clock; sh.uniforms.uNight = SURF_U.uNight;
    sh.vertexShader = 'uniform float uRun; varying float vThin;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
      float t = fract(position.y * 7.13 + uRun * .68), s = t * 1.47, turn = position.x * 6.2832;
      float push = 6.9 + .8 * fract(position.z * 5.7), out1 = (.04 + .5 * position.z * position.z) * s;
      vec3 transformed = vec3(cos(turn) * out1, max(.03, push * s - 4.9 * s * s), sin(turn) * out1);
      vThin = (1. - .55 * t) * smoothstep(0., .04, t) * smoothstep(1., .9, t);`)
      .replace('gl_PointSize = size;', 'gl_PointSize = size * (.06 + .15 * t);');
    sh.fragmentShader = 'uniform float uNight; varying float vThin;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= vThin; diffuseColor.rgb *= 1. - .86 * uNight;');
  };
  const make = name => { const m = new T.Points(geometry, mat); m.name = name; m.frustumCulled = false; group.add(m); return m; };
  make('jet shader').visible = false;
  return {
    burst(x, y, z) {
      const m = make('hydrant jet'); m.position.set(x, y, z); m.scale.setScalar(.01); live.push({ m, age: 0 });
      if (live.length > 2) group.remove(live.shift().m);
    },
    step(dt) {
      if (live.length) clock.value = (clock.value + dt) % 100;
      for (let i = live.length - 1; i >= 0; i--) {
        const j = live[i], a = j.age += dt, k = Math.min(1, a * 4) * Math.min(1, Math.max(0, (9 - a) / 1.5));
        if (a > 9) { group.remove(j.m); live.splice(i, 1); continue; }
        j.m.scale.set(.4 + .6 * k, Math.max(.01, k), .4 + .6 * k); j.m.updateMatrixWorld();
      }
    },
  };
}

import { SURF } from './kit.js';
import { shape } from './stonework.js';
import { front } from './shop-parts.js';

const lengthwise = side => side === 'S' || side === 'E' ? 1 : -1;
export const spec = (wall, finish = SURF.BRICK) => ({ wall, finish, blank: true });
export const line = (M, side, at) => { const g = lengthwise(side), p = t => side === 'S' || side === 'N' ? M.F.xz(t, at) : M.F.xz(at, t); return front(p(0), p(g)); };
export const holes = (centres, w, y0, y1, more = {}) => centres.map(c => ({ c, w, y0, y1, ...more }));

export function extrude(M, side, at, c, pts, d0, d1, colour, finish = 0, back = false) {
  const k = M.k, out = M.F.face(side), P = ([t, y], d) => M.at(side, at, c + t, d, y), turn = Math.sign(pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0));
  k.poly(pts.map(p => P(p, d1)), colour, finish, [out[0], 0, out[1]]);
  if (back) k.poly(pts.map(p => P(p, d0)), colour, finish, [-out[0], 0, -out[1]]);
  if (k.lod > 1) return;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < .01) return;
    const n = [(q[1] - p[1]) / l * turn, (p[0] - q[0]) / l * turn], u = M.along(side, n[0]);
    k.poly([P(p, d0), P(q, d0), P(q, d1), P(p, d1)], colour, finish, [u[0], n[1], u[1]]);
  });
}

export function lining(M, side, at, h, back, colour, finish) {
  const k = M.k, l = h.c - h.w / 2, r = h.c + h.w / 2, R = h.w / 2, top = h.arch ? h.y1 - R : h.y1, P = (t, d, y) => M.at(side, at, t, d, y);
  for (const [t, g] of [[l, 1], [r, -1]]) { const u = M.along(side, g); k.poly([P(t, -back, h.y0), P(t, 0, h.y0), P(t, 0, top), P(t, -back, top)], colour, finish, [u[0], 0, u[1]]); }
  k.poly([P(l, -back, h.y0), P(r, -back, h.y0), P(r, 0, h.y0), P(l, 0, h.y0)], colour, finish, [0, 1, 0]);
  if (!h.arch) return k.poly([P(l, -back, top), P(r, -back, top), P(r, 0, top), P(l, 0, top)], colour, finish, [0, -1, 0]);
  const n = k.lod ? 6 : 14, Q = a => [h.c - Math.cos(a) * R, top + Math.sin(a) * R];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, m = (a + b) / 2, u = M.along(side, Math.cos(m)), p = Q(a), q = Q(b);
    k.poly([P(p[0], -back, p[1]), P(q[0], -back, q[1]), P(q[0], 0, q[1]), P(p[0], 0, p[1])], colour, finish, [u[0], -Math.sin(m), u[1]]);
  }
}

export function elevation(M, side, at, c0, c1, y0, y1, wall, rows, { back = .26, frame = '#4c5054', glass = '#36434b', bars = [2, 3], refl = .4, sill = null } = {}) {
  const k = M.k;
  if (k.lod === 2) {
    M.plain(side, at, c0, c1, y0, y1, wall);
    for (const h of rows.flat()) {
      if (h.far) shape(M.F, k, side, h.c, at, [[-h.w / 2, h.y0], [h.w / 2, h.y0], [h.w / 2, h.y1], [-h.w / 2, h.y1]], h.far, { off: .07 });
      else M.pane(side, at, h.c - h.w / 2, h.c + h.w / 2, h.y0, h.y1, { back: -.07, frame, glass, refl });
    }
    return;
  }
  let from = y0;
  rows.forEach((row, i) => {
    const next = rows[i + 1], to = next ? (Math.max(...row.map(h => h.y1)) + Math.min(...next.map(h => h.y0))) / 2 : y1;
    M.band(side, at, c0, c1, from, to, wall, [...row].sort((a, b) => a.c - b.c));
    from = to;
    for (const h of row) {
      const deep = h.back ?? back, stone = h.sill === undefined ? sill : h.sill;
      lining(M, side, at, h, deep, h.jamb || wall.wall, h.jambFinish ?? wall.finish);
      if (h.fill) h.fill(h, deep);
      else if (h.fill !== null) {
        const lights = h.lights || 1, gap = lights > 1 ? .2 : 0, w = (h.w - gap * (lights - 1)) / lights;
        for (let j = 0; j < lights; j++) {
          const a = h.c - h.w / 2 + j * (w + gap);
          M.pane(side, at, a, a + w, h.y0, h.y1, { back: deep, frame: h.frame || frame, glass, bars: h.bars || bars, refl });
          if (!k.lod) M.block(side, at, a, a + w, -deep, -deep + .05, (h.y0 + h.y1) / 2 - .035, (h.y0 + h.y1) / 2 + .035, h.frame || frame, { bottom: true });
          if (j) M.block(side, at, a - gap, a, -deep, -.08, h.y0, h.y1, h.frame || frame);
        }
      }
      if (stone) M.block(side, at, h.c - h.w / 2 - .1, h.c + h.w / 2 + .1, -.06, .12, h.y0 - .17, h.y0 + .035, stone, { finish: SURF.LIMESTONE, bottom: true });
    }
  });
  if (!rows.length) M.plain(side, at, c0, c1, y0, y1, wall);
}

export const splay = (M, side, at, h, colour, { rise = .42, flare = .22, out = .07 } = {}) =>
  extrude(M, side, at, h.c, [[-h.w / 2 - .04, h.y1 - .025], [h.w / 2 + .04, h.y1 - .025], [h.w / 2 + flare, h.y1 + rise], [-h.w / 2 - flare, h.y1 + rise]], -.05, out, colour, SURF.LIMESTONE);
export const keystone = (M, side, at, h, colour, { w = .2, rise = .4, out = .1 } = {}) =>
  extrude(M, side, at, h.c, [[-w * .38, h.y1 - .02], [w * .38, h.y1 - .02], [w * .62, h.y1 + rise], [-w * .62, h.y1 + rise]], -.05, out, colour, SURF.LIMESTONE);

const hash = (i, j, seed) => { const v = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };
export const grain = seed => (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (a, b) => hash(i + a, j + b, seed);
  return (h(0, 0) * (1 - s) + h(1, 0) * s) * (1 - t) + (h(0, 1) * (1 - s) + h(1, 1) * s) * t;
};
export const steps = (a, b, size, marks = []) => {
  const n = Math.max(1, Math.round((b - a) / size)), keep = marks.filter(m => m > a + .02 && m < b - .02), all = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n).filter((v, i) => !i || i === n || !keep.some(m => Math.abs(m - v) < size * .3));
  return [...all, ...keep].sort((p, q) => p - q);
};
export function mottle(M, side, at, cs, ys, d, tone, finish = SURF.BRICK) {
  const g = M.k.batches.body, f = M.F.face(side), n = [f[0], 0, f[1]];
  const id = ys.map(y => cs.map(c => { const p = M.at(side, at, c, d, y); return g.v([p[0], p[1] + .15, p[2]], n, p[0] * n[2] - p[2] * n[0], p[1], tone(c, y), finish); }));
  for (let j = 1; j < ys.length; j++) for (let i = 1; i < cs.length; i++) { const [a, b, c, e] = [id[j - 1][i - 1], id[j - 1][i], id[j][i], id[j][i - 1]]; g.tri(a, b, c, n); g.tri(a, c, e, n); }
}

export function clip(poly, tile) {
  const turn = Math.sign(tile.reduce((s, p, i) => { const q = tile[(i + 1) % tile.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
  return tile.reduce((out, a, i) => {
    const b = tile[(i + 1) % tile.length], away = p => turn * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    return out.flatMap((p, j) => {
      const q = out[(j + 1) % out.length], u = away(p), v = away(q), cut = u / (u - v), mid = [p[0] + (q[0] - p[0]) * cut, p[1] + (q[1] - p[1]) * cut];
      return u >= 0 ? v >= 0 ? [p] : [p, mid] : v > 0 ? [mid] : [];
    });
  }, poly);
}

export function capEnd(M, side, at, wall, sign, y, profile, colour, finish) {
  for (let i = 1; i < profile.length; i++) {
    const [ra, a] = profile[i - 1], [rb, b] = profile[i], pts = [[0, a], [sign * ra, a], [sign * rb, b], [0, b]].filter((p, j, all) => !j || p[0] !== all[j - 1][0] || p[1] !== all[j - 1][1]);
    if (b > a) M.k.poly(pts.map(([t, h]) => M.at(side, at, wall + t, 0, y + h)), colour, finish, [M.F.face(side)[0], 0, M.F.face(side)[1]]);
  }
}

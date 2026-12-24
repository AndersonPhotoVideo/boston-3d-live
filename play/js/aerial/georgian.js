// Brick Georgian parts shared by the Old State House and Faneuil Hall: a wall seen from outside, with
// windows (flat or round headed), round windows, pilasters, mouldings and balusters drawn as real
// geometry on top of a plain brick wall (kit.js has no recessed openings, so every opening is a
// dark pane with a proud white frame, a sill and a lintel: the shadows do the rest).
//
//   const b = house(k, cx, cz, rot, W, D)     b.E b.W b.N b.S are Faces; b.at(u, v) turns plan metres into x, z
//   Face: t runs left to right as seen from outside, measured from the middle of the wall; y is height;
//         d is distance out from the wall (negative goes into the wall). rot 0 means W runs along +x.
import { SURF, reveal } from './kit.js';

export const arcPath = (t, y0, w, h, seg, grow = 0) => {     // outline of a round-headed opening, left foot to right foot
  const r = w / 2 + grow, ys = y0 + h - w / 2, p = [[t - r, y0], [t - r, ys]];
  for (let i = 1; i < seg; i++) { const a = Math.PI - i / seg * Math.PI; p.push([t + Math.cos(a) * r, ys + Math.sin(a) * r]); }
  p.push([t + r, ys], [t + r, y0]);
  return p;
};

export function face(k, a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz, nz = ux, rot = Math.atan2(uz, ux);
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
  const F = { k, L, a, b, rot, n: [nx, nz], u: [ux, uz] };
  const P = F.P = (t, d = 0) => [mx + ux * t + nx * d, mz + uz * t + nz * d];
  F.P3 = (t, y, d = 0) => { const [x, z] = P(t, d); return [x, y, z]; };
  // A box standing on the wall: centre t, width w along the wall, from d0 to d1 out.
  F.box = (t, w, y0, y1, d0, d1, col, o = {}) => { const [x, z] = P(t, (d0 + d1) / 2); k.box(x, z, w, d1 - d0, y0, y1, col, { rot, ...o }); };
  F.quad = (t0, t1, y0, y1, d, col, fin = 0, metal = false) => F.poly([[t0, y0], [t1, y0], [t1, y1], [t0, y1]], d, col, fin, metal);
  // A flat shape drawn in the plane d, points [t, y]; flip faces it into the wall (backs of gables).
  F.poly = (pts, d, col, fin = 0, metal = false, flip = false) => {
    const s = flip ? -1 : 1;
    k.poly(pts.map(([t, y]) => F.P3(t, y, d)), col, fin, [nx * s, 0, nz * s], metal);
  };
  F.arch = (t, y0, w, h, d, col, seg = 10, fin = 0) => F.poly(arcPath(t, y0, w, h, seg), d, col, fin);
  // A frame around a round-headed opening, th thick.
  F.band = (t, y0, w, h, th, d, col, seg = 10) => {
    const A = arcPath(t, y0, w, h, seg), B = arcPath(t, y0, w, h, seg, th);
    for (let i = 0; i < A.length - 1; i++) F.poly([A[i], A[i + 1], B[i + 1], B[i]], d, col);
  };
  F.surround = (t, y0, w, h, th, d, out, col, seg = 10, fin = 0) => {
    if (k.lod) return F.band(t, y0, w, h, th, d + .04, col, seg);
    reveal(k, F.P3, F.n, arcPath(t, y0, w, h, seg, th).reverse(), arcPath(t, y0, w, h, seg).reverse(), d, d + out, col, fin, true);
  };
  F.disc = (t, y, r, d, col, seg = 14) => F.poly(Array.from({ length: seg }, (_, i) => { const q = i / seg * Math.PI * 2; return [t + Math.cos(q) * r, y + Math.sin(q) * r]; }), d, col);
  F.ring = (t, y, r0, r1, d, col, seg = 14) => {
    for (let i = 0; i < seg; i++) {
      const q0 = i / seg * Math.PI * 2, q1 = (i + 1) / seg * Math.PI * 2, c = (q, r) => [t + Math.cos(q) * r, y + Math.sin(q) * r];
      F.poly([c(q0, r0), c(q1, r0), c(q1, r1), c(q0, r1)], d, col);
    }
  };
  // A window with square corners: dark pane, white frame and bars, sill, lintel. bars = [columns, rows].
  F.sash = (t, y0, w, h, o = {}) => {
    if (k.lod > 1) return;
    const { glass = '#2b3743', trim = '#e6dfcc', bars = [2, 6], lintel = null, sill = true, fw = .1, d = 0, fin = 0 } = o;
    F.quad(t - w / 2, t + w / 2, y0, y0 + h, d + .03, glass);
    F.quad(t - w / 2 - fw, t - w / 2, y0, y0 + h, d + .07, trim, fin); F.quad(t + w / 2, t + w / 2 + fw, y0, y0 + h, d + .07, trim, fin);
    F.quad(t - w / 2 - fw, t + w / 2 + fw, y0 + h, y0 + h + fw, d + .07, trim, fin); F.quad(t - w / 2 - fw, t + w / 2 + fw, y0 - fw * .6, y0, d + .07, trim, fin);
    if (k.lod < 1) {
      for (let i = 1; i < bars[0]; i++) F.quad(t - w / 2 + w * i / bars[0] - .02, t - w / 2 + w * i / bars[0] + .02, y0, y0 + h, d + .06, trim, fin);
      for (let i = 1; i < bars[1]; i++) F.quad(t - w / 2, t + w / 2, y0 + h * i / bars[1] - .02, y0 + h * i / bars[1] + .02, d + .06, trim, fin);
    }
    if (sill) F.box(t, w + .3, y0 - fw * .6 - .1, y0 - fw * .6, 0, .2, o.sillColour || trim);
    if (lintel) F.box(t, w + .44, y0 + h + fw, y0 + h + fw + (o.lintelH || .3), 0, .12, lintel);
  };
  // A round-headed window: pane, frame, bars, keystone and sill.
  F.archWin = (t, y0, w, h, o = {}) => {
    if (k.lod > 1) return;
    const { glass = '#2b3743', trim = '#e6dfcc', bars = [3, 7], keystone = true, fw = .14, d = 0, fin = 0, seg = k.lod ? 6 : 12 } = o;
    F.arch(t, y0, w, h, d + .03, glass, seg);
    F.surround(t, y0, w, h, fw, d + .03, Math.min(.16, .03 + fw * .9), trim, seg, fin);
    const r = w / 2, ys = y0 + h - r;
    if (k.lod < 1) {
      const top = x => ys + Math.sqrt(Math.max(0, r * r - x * x));
      for (let i = 1; i < bars[0]; i++) { const x = -r + w * i / bars[0]; F.quad(t + x - .02, t + x + .02, y0, top(x), d + .06, trim, fin); }
      for (let i = 1; i < bars[1]; i++) { const y = y0 + (ys - y0) * i / bars[1]; F.quad(t - r, t + r, y - .02, y + .02, d + .06, trim, fin); }
      for (const q of [-.5, 0, .5]) { const a = Math.PI / 2 + q * 1.15; F.poly([[t, ys - .02], [t + Math.cos(a) * r, ys + Math.sin(a) * r - .02], [t + Math.cos(a) * r, ys + Math.sin(a) * r + .02], [t, ys + .02]], d + .06, trim, fin); }
    }
    if (keystone) F.box(t, .34, y0 + h + fw * .3, y0 + h + fw + .26, 0, .22, trim);
    if (o.sill !== false) F.box(t, w + .5, y0 - .14, y0, 0, .28, o.sillColour || trim);
  };
  // A round window with a brick-red or white ring and spokes.
  F.round = (t, y, r, o = {}) => {
    if (k.lod > 1) return;
    const { glass = '#2b3743', trim = '#e6dfcc', fw = .09, d = 0, spokes = 8 } = o, seg = k.lod ? 8 : 14;
    F.disc(t, y, r, d + .03, glass, seg);
    F.ring(t, y, r, r + fw, d + .07, trim, seg);
    if (k.lod < 1) for (let i = 0; i < spokes / 2; i++) { const a = i / spokes * Math.PI * 2 + .2, c = Math.cos(a) * r, s = Math.sin(a) * r, q = .018; F.poly([[t - c - q, y - s], [t + c - q, y + s], [t + c + q, y + s], [t - c + q, y - s]], d + .06, trim); }
  };
  // Balusters between two rails, t0..t1 along the wall, standing on y0, h tall, out at d.
  F.balustrade = (t0, t1, y0, h, d, col, every = .36, w = .09) => {
    const n = Math.max(1, Math.round((t1 - t0) / every));
    F.box((t0 + t1) / 2, t1 - t0 + .1, y0, y0 + .1, d - .09, d + .09, col);
    F.box((t0 + t1) / 2, t1 - t0 + .14, y0 + h - .12, y0 + h, d - .1, d + .1, col);
    if (k.lod > 0) return;
    for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; F.box(t, w, y0 + .1, y0 + h - .12, d - w / 2, d + w / 2, col); }
  };
  return F;
}

export function house(k, cx, cz, rot, W, D) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [cx + u * c - v * s, cz + u * s + v * c];
  const A = (u1, v1, u2, v2) => face(k, at(u1, v1), at(u2, v2));
  // v grows toward +z (south). Each wall runs left to right as seen from outside.
  return { at, rot, W, D, S: A(-W / 2, D / 2, W / 2, D / 2), E: A(W / 2, D / 2, W / 2, -D / 2), N: A(W / 2, -D / 2, -W / 2, -D / 2), Wst: A(-W / 2, -D / 2, -W / 2, D / 2) };
}

// A square-section run between two points, for rakes and rails that are not level.
export { beam } from './kit.js';
export { SURF };

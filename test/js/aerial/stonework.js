import { SURF, rect, tidy, reveal } from './kit.js';

// Gothic and Romanesque stonework for the Newbury Street landmarks. Buildings here are drawn in a small
// frame of their own: u runs east along the street, n runs north away from it (u = 0, n = 0 is the
// south-west corner of the footprint) and y is height. The frame is turned to the street's own bearing,
// so a wall is a straight line in it even though Back Bay's grid is rotated against the map.
//   side 'S' faces Newbury (-n), 'N' faces away (+n), 'E' faces +u, 'W' faces -u.
const SIDE = { S: [0, -1], N: [0, 1], E: [1, 0], W: [-1, 0] };
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };

export class Frame {
  constructor(origin, deg) { const a = deg * Math.PI / 180; this.o = origin; this.c = Math.cos(a); this.s = Math.sin(a); this.rot = a; }
  xz(u, n) { return [this.o[0] + u * this.c + n * this.s, this.o[1] + u * this.s - n * this.c]; }
  p(u, n, y) { const [x, z] = this.xz(u, n); return [x, y, z]; }
  dir(a, b) { return [a * this.c + b * this.s, a * this.s - b * this.c]; }            // a local (u, n) vector in map terms
  face(side) { return this.dir(...SIDE[side]); }
  ring(pts) { return pts.map(([u, n]) => this.xz(u, n)); }
  box(k, u0, u1, n0, n1, y0, y1, colour, o = {}) {                                      // upright block with a flat top
    const c = this.xz((u0 + u1) / 2, (n0 + n1) / 2);
    k.box(c[0], c[1], u1 - u0, n1 - n0, y0, y1, colour, { rot: this.rot, ...o });
  }
}

// A wall seen from outside, running along the side from c0 to c1 (ascending) at distance c across.
export function wall(F, k, side, c0, c1, c, y0, y1, spec) {
  const along = side === 'S' || side === 'N';
  const A = t => along ? F.xz(t, c) : F.xz(c, t);
  if (side === 'S' || side === 'E') k.wall(A(c0), A(c1), y0, y1, spec);
  else k.wall(A(c1), A(c0), y0, y1, spec);
}

// A flat shape on a wall, given as [across, up] points. `off` is how far it stands proud of the wall plane.
export function shape(F, k, side, c, at, pts, colour, { finish = 0, off = .06, metal = false } = {}) {
  const along = side === 'S' || side === 'N', d = SIDE[side], f = F.face(side);
  // "across" runs left to right as seen from outside: ascending for S and E, descending for N and W.
  const Q = ([t, y]) => {
    const s = side === 'S' || side === 'E' ? t : -t;
    return along ? F.p(c + s, at + d[1] * off, y) : F.p(at + d[0] * off, c + s, y);
  };
  k.poly(pts.map(Q), colour, finish, [f[0], 0, f[1]], metal);
}

// Outline of a pointed (equilateral) arch opening w wide whose sill is at 0 and whose crown is h above it.
export function pointed(w, h, steps = 5) {
  const rise = w * Math.sin(Math.PI / 3), spring = Math.max(0, h - rise), right = [], left = [];
  for (let i = 1; i < steps; i++) {
    const a = (Math.PI / 3) * i / steps;
    right.push([-w / 2 + w * Math.cos(a), spring + w * Math.sin(a)]);          // right-hand arc, centred on the left springing point
    left.push([w / 2 - w * Math.cos(a), spring + w * Math.sin(a)]);
  }
  return [[-w / 2, 0], [w / 2, 0], [w / 2, spring], ...right, [0, spring + rise], ...left.reverse(), [-w / 2, spring]];
}
export const round = (w, h, steps = 6) => {                                                      // round-headed opening
  const r = w / 2, spring = Math.max(0, h - r), P = [[-r, 0], [r, 0], [r, spring]];
  for (let i = 1; i < steps; i++) { const a = i / steps * Math.PI; P.push([Math.cos(a) * r, spring + Math.sin(a) * r]); }
  P.push([-r, spring]);
  return P;
};

const deep = (F, k, side, c, at, y0, outer, inner, stone, finish, out) => {
  const along = side === 'S' || side === 'N', d = SIDE[side], g = side === 'S' || side === 'E' ? 1 : -1;
  reveal(k, (t, y, o) => along ? F.p(c + t * g, at + d[1] * o, y0 + y) : F.p(at + d[0] * o, c + t * g, y0 + y), F.face(side), outer, inner, .1, out, stone, finish);
};
// A pointed window or doorway: stone surround, dark glazing, mullions that rise into a Y or a trefoil.
// c = centre across, at = wall position, y0 = sill. `glass` is the leading colour (Tiffany blue, black for a door).
export function lancet(F, k, side, c, at, y0, w, h, { stone, glass = '#233049', lights = 2, jamb = .26, round: rnd = false, finish = SURF.ASHLAR, bars = true } = {}) {
  if (k.lod > 1) return;
  const outer = (rnd ? round : pointed)(w + 2 * jamb, h + jamb * .9), inner = (rnd ? round : pointed)(w, h);
  const lift = ([t, y]) => [t, y + y0];
  shape(F, k, side, c, at, outer.map(lift), stone, { finish, off: .05 });
  shape(F, k, side, c, at, inner.map(lift), glass, { off: .1 });
  if (k.lod > 0) return;
  if (w > .2) deep(F, k, side, c, at, y0, outer.map(([t, y]) => [t, y || -.14]), inner, stone, finish, Math.min(.34, .2 + w * .05));
  if (!bars) return;
  const f = F.face(side), spring = Math.max(0, h - (rnd ? w / 2 : w * .866));
  for (let i = 1; i < lights; i++) {                                                          // mullions
    const t = -w / 2 + w * i / lights;
    shape(F, k, side, c, at, [[t - .05, y0], [t + .05, y0], [t + .05, y0 + spring + .2], [t - .05, y0 + spring + .2]], stone, { finish, off: .14 });
  }
  shape(F, k, side, c, at, [[-w / 2, y0 + spring * .55 - .05], [w / 2, y0 + spring * .55 - .05], [w / 2, y0 + spring * .55 + .05], [-w / 2, y0 + spring * .55 + .05]], stone, { finish, off: .14 });
}

// A round window (rose or wheel) with spokes.
export function rose(F, k, side, c, at, y, r, { stone, glass = '#233049', spokes = 8, finish = SURF.ASHLAR } = {}) {
  if (k.lod > 1) return;
  const ring = (rad, n = 24) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * rad, y + Math.sin(a) * rad]; });
  shape(F, k, side, c, at, ring(r + .32), stone, { finish, off: .05 });
  shape(F, k, side, c, at, ring(r), glass, { off: .1 });
  if (k.lod > 0) return;
  deep(F, k, side, c, at, 0, ring(r + .32), ring(r), stone, finish, .32);
  for (let i = 0; i < spokes; i++) {
    const a = i / spokes * Math.PI, cs = Math.cos(a), sn = Math.sin(a), w = .06;
    shape(F, k, side, c, at, [[-cs * r - sn * w, y - sn * r + cs * w], [cs * r - sn * w, y + sn * r + cs * w], [cs * r + sn * w, y + sn * r - cs * w], [-cs * r + sn * w, y - sn * r - cs * w]], stone, { finish, off: .14 });
  }
  shape(F, k, side, c, at, ring(r * .26, 12), stone, { finish, off: .15 });
}

// A triangular gable wall closing the end of a roof, with its base at yBase and the eaves at yEave.
export function gable(F, k, side, c0, c1, at, yBase, yEave, yApex, colour, finish = 0) {
  const along = side === 'S' || side === 'N', f = F.face(side), m = (c0 + c1) / 2;
  const A = t => along ? F.p(t, at, 0) : F.p(at, t, 0);
  const pt = (t, y) => { const p = A(t); p[1] = y; return p; };
  k.poly([pt(c0, yBase), pt(c1, yBase), pt(c1, yEave), pt(m, yApex), pt(c0, yEave)], colour, finish, [f[0], 0, f[1]]);
}

// A gabled roof with its ridge along u (ridge 'u', slopes face S and N) or along n (slopes face W and E).
// Rectangle u0..u1, n0..n1; eaves yEave, ridge yRidge; o is the eave overhang. The gable ends are not drawn.
export function roof(F, k, { u0, u1, n0, n1, ridge = 'u', yEave, yRidge, colour, finish = SURF.SLATE, o = .35, verge = .12 }) {
  const rise = yRidge - yEave;
  if (ridge === 'u') {
    const m = (n0 + n1) / 2, run = m - n0, drop = rise * o / run;
    for (const s of [-1, 1]) {
      const e = s < 0 ? n0 - o : n1 + o, nrm = F.dir(0, s * rise);
      k.poly([F.p(u0 - verge, e, yEave - drop), F.p(u1 + verge, e, yEave - drop), F.p(u1 + verge, m, yRidge), F.p(u0 - verge, m, yRidge)], colour, finish, [nrm[0], run, nrm[1]]);
    }
  } else {
    const m = (u0 + u1) / 2, run = m - u0, drop = rise * o / run;
    for (const s of [-1, 1]) {
      const e = s < 0 ? u0 - o : u1 + o, nrm = F.dir(s * rise, 0);
      k.poly([F.p(e, n0 - verge, yEave - drop), F.p(e, n1 + verge, yEave - drop), F.p(m, n1 + verge, yRidge), F.p(m, n0 - verge, yRidge)], colour, finish, [nrm[0], run, nrm[1]]);
    }
  }
}

// A lean-to roof rising from the eave at n = n0 (y0) to the wall at n = n1 (y1), or the same along u.
export function lean(F, k, { u0, u1, n0, n1, y0, y1, colour, finish = SURF.SLATE, axis = 'n' }) {
  if (axis === 'n') {
    const nrm = F.dir(0, -(y1 - y0)), run = n1 - n0;
    k.poly([F.p(u0, n0, y0), F.p(u1, n0, y0), F.p(u1, n1, y1), F.p(u0, n1, y1)], colour, finish, [nrm[0], run, nrm[1]]);
  } else {
    const nrm = F.dir(-(y1 - y0), 0), run = u1 - u0;
    k.poly([F.p(u0, n0, y0), F.p(u0, n1, y0), F.p(u1, n1, y1), F.p(u1, n0, y1)], colour, finish, [nrm[0], run, nrm[1]]);
  }
}

// A buttress standing out from a wall, in steps that narrow as they rise. at is the wall position, out the
// depth at the foot; goes up to y1 in `steps` stages, each pulled in by `out / steps`.
export function buttress(F, k, side, c, at, w, out, y0, y1, colour, { steps = 3, cap = true } = {}) {
  const along = side === 'S' || side === 'N', d = SIDE[side];
  for (let i = 0; i < steps; i++) {
    const depth = out * (1 - i / (steps + .6)), ya = y0 + (y1 - y0) * i / steps, yb = y0 + (y1 - y0) * (i + 1) / steps;
    const mid = at + (along ? d[1] : d[0]) * depth / 2;
    const [cu, cn] = along ? [c, mid] : [mid, c];
    F.box(k, cu - (along ? w : depth) / 2, cu + (along ? w : depth) / 2, cn - (along ? depth : w) / 2, cn + (along ? depth : w) / 2, ya, yb, colour, { finish: SURF.ASHLAR });
  }
}

// A slender pinnacle: a square shaft with a spirelet, tip at yTip.
export function pinnacle(F, k, u, n, w, y0, y1, yTip, colour, { finish = SURF.ASHLAR, tipColour = colour } = {}) {
  F.box(k, u - w / 2, u + w / 2, n - w / 2, n + w / 2, y0, y1, colour, { finish });
  const [x, z] = F.xz(u, n);
  k.pyramid(rect(x, z, w * 1.04, w * 1.04, F.rot), y1, yTip, tipColour, finish);
}

// A pyramid spire taken up in bands of two alternating tones, from a square of side w at yBase to a point.
export function spire(F, k, u, n, w, yBase, yTip, colours, { finish = SURF.ASHLAR, bands = 7 } = {}) {
  const [x, z] = F.xz(u, n);
  const at = t => rect(x, z, w * (1 - t), w * (1 - t), F.rot);
  const steps = k.lod === 0 ? bands : k.lod === 1 ? 3 : 1;
  for (let i = 0; i < steps; i++) {
    const a = i / steps, b = (i + 1) / steps, colour = colours[i % colours.length];
    const A = tidy(at(a)), B = b >= 1 ? A.map(() => [x, z]) : tidy(at(b));
    k.loft(A, yBase + (yTip - yBase) * a, B, yBase + (yTip - yBase) * b, colour, finish);
  }
}

// Rubble masonry in mixed tones (puddingstone, field stone): courses of blocks, each in one of the palette's
// colours, laid over a wall. Hash-driven, so the same wall is the same every time. Near detail only.
export function mottle(F, k, side, c0, c1, at, y0, y1, palette, { seed = 1, course = .5, finish = SURF.RUSTIC, off = .035 } = {}) {
  if (k.lod > 0) return;
  let a = (seed * 2654435761) >>> 0;
  const rnd = () => { a = (Math.imul(a ^ (a >>> 15), 2246822519) + 0x9E3779B9) >>> 0; return ((a ^ (a >>> 13)) >>> 0) / 4294967296; };
  for (let y = y0; y < y1 - .05; ) {
    const h = Math.min(y1 - y, course * (.75 + rnd() * .6));
    for (let c = c0; c < c1 - .05; ) {
      const w = Math.min(c1 - c, .55 + rnd() * .9);
      const col = palette[Math.floor(rnd() * palette.length)];
      shape(F, k, side, c + w / 2, at, [[-w / 2 + .02, y + .02], [w / 2 - .02, y + .02], [w / 2 - .02, y + h - .02], [-w / 2 + .02, y + h - .02]], col, { finish, off });
      c += w;
    }
    y += h;
  }
}

// A small iron-and-stone cross on a gable apex.
export function cross(F, k, u, n, y, colour, axis = 'u') {
  F.box(k, u - .07, u + .07, n - .07, n + .07, y, y + 1.3, colour, {});
  if (axis === 'u') F.box(k, u - .4, u + .4, n - .07, n + .07, y + .75, y + .9, colour, {});
  else F.box(k, u - .07, u + .07, n - .4, n + .4, y + .75, y + .9, colour, {});
}

// Perpendicular window head: the pointed opening's top filled with small pointed lights under a circle,
// drawn over a `lancet` of the same width and height.
export function tracery(F, k, side, c, at, y0, w, h, { stone, glass = '#233049', lights = 4 } = {}) {
  if (k.lod > 0) return;
  const spring = Math.max(0, h - w * .866), lw = (w - .12) / lights;
  for (let i = 0; i < lights; i++) {
    const t = -w / 2 + .06 + lw * (i + .5), lh = Math.min(w * .52, h - spring + .6);
    shape(F, k, side, c + t, at, pointed(lw, lh, 3).map(([x, y]) => [x, y + y0 + spring - .5]), stone, { finish: SURF.ASHLAR, off: .13 });
    shape(F, k, side, c + t, at, pointed(lw - .16, lh - .12, 3).map(([x, y]) => [x, y + y0 + spring - .46]), glass, { off: .16 });
  }
  const r = Math.min(w * .17, (h - spring) * .2), cy = y0 + h - r * 1.7;
  const ring = (rad) => Array.from({ length: 16 }, (_, i) => { const t = i / 16 * Math.PI * 2; return [Math.cos(t) * rad, cy + Math.sin(t) * rad]; });
  shape(F, k, side, c, at, ring(r + .1), stone, { finish: SURF.ASHLAR, off: .13 });
  shape(F, k, side, c, at, ring(r - .02), glass, { off: .16 });
}

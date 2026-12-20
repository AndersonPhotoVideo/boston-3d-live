import { SURF } from './kit.js';
import { wall, shape } from './stonework.js';

// Walls with real openings for the masonry landmarks (the Lenox Hotel, the old Museum of Natural History). Positions are in a Frame
// (stonework.js): `side` names the wall, `at` its line, c runs along it and d outward from it, all in metres.
const OUT = { S: -1, W: -1, N: 1, E: 1 }, flat = s => s === 'S' || s === 'N';
export class Masonry {
  constructor(F, k) { this.F = F; this.k = k; this.n = 1; }
  // A point on a wall: t along it, d out of it, y up.
  at(side, at, t, d, y) { const q = at + OUT[side] * d; return flat(side) ? this.F.p(t, q, y) : this.F.p(q, t, y); }
  along(side, s = 1) { return this.F.dir(...(flat(side) ? [s, 0] : [0, s])); }
  // Block on a wall from c0 to c1, standing from d0 to d1 out of it.
  block(side, at, c0, c1, d0, d1, y0, y1, colour, o) {
    if (d1 - d0 < .06) d0 = d1 - .12;                                                                // thin lines start inside the wall: the kit drops slivers
    const a = at + OUT[side] * d0, b = at + OUT[side] * d1, lo = Math.min(a, b), hi = Math.max(a, b);
    flat(side) ? this.F.box(this.k, c0, c1, lo, hi, y0, y1, colour, o) : this.F.box(this.k, lo, hi, c0, c1, y0, y1, colour, o);
  }
  plain(side, at, c0, c1, y0, y1, spec) { if (c1 - c0 > .03 && y1 - y0 > .03) wall(this.F, this.k, side, c0, c1, at, y0, y1, { ...spec, blank: true }); }
  // One window, set back; it lights up at night like every other window of the city.
  pane(side, at, c0, c1, y0, y1, { back = .3, frame = '#2b2723', glass = '#33424e', bars = [1, 1], refl = .5 } = {}) {
    this.n = (this.n * 7 + 3) % 101;
    wall(this.F, this.k, side, c0, c1, at - OUT[side] * back, y0, y1, { wall: frame, glass, refl, bay: c1 - c0, floor: y1 - y0, win: [.9, .93], recess: .06, bars: this.k.lod ? [0, 0] : bars, seed: this.n / 7 });
  }
  // A band of wall with openings cut out of it: holes = [{ c, w, y0, y1, arch }], in order along the wall.
  band(side, at, c0, c1, y0, y1, spec, holes) {
    let from = c0;
    for (const h of holes) {
      const l = h.c - h.w / 2, r = h.c + h.w / 2;
      this.plain(side, at, from, l, y0, y1, spec); this.plain(side, at, l, r, y0, h.y0, spec); this.plain(side, at, l, r, h.y1, y1, spec);
      if (h.arch) {                                                                                // the corners over a round head
        const R = h.w / 2, spring = h.y1 - R, n = this.k.lod ? 3 : 7;
        for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI / 2, b = (i + 1) / n * Math.PI / 2, P = t => [s * Math.cos(t) * R, spring + Math.sin(t) * R];
          shape(this.F, this.k, side, h.c, at, [P(a), [P(a)[0], h.y1], [P(b)[0], h.y1], P(b)], spec.wall, { finish: spec.finish, off: 0 });
        }
      }
      from = r;
    }
    this.plain(side, at, from, c1, y0, y1, spec);
  }
  // Stone lining and surround of a rectangular opening: j wide on the wall, p proud of it.
  frame(side, at, h, colour, { j = .18, p = .08, back = .32, finish = SURF.ASHLAR, sill = .14 } = {}) {
    const l = h.c - h.w / 2, r = h.c + h.w / 2, o = { finish };
    this.block(side, at, l - j, l + .04, -back, p, h.y0, h.y1, colour, o); this.block(side, at, r - .04, r + j, -back, p, h.y0, h.y1, colour, o);
    this.block(side, at, l - j, r + j, -back, p, h.y1 - .04, h.y1 + j, colour, { ...o, bottom: true });
    if (sill) this.block(side, at, l - j, r + j, -back, p + .08, h.y0 - sill, h.y0 + .04, colour, o);
  }
  // Round-headed surround.
  arch(side, at, h, colour, { j = .22, p = .1, finish = SURF.ASHLAR, back = .32 } = {}) {
    const R = h.w / 2, spring = h.y1 - R, o = { finish }, n = this.k.lod ? 4 : 8, f = this.F.face(side);
    const Q = (r, a, d) => this.at(side, at, h.c + Math.cos(a) * r, d, spring + Math.sin(a) * r);
    this.block(side, at, h.c - R - j, h.c - R + .03, -back, p, h.y0, spring, colour, o); this.block(side, at, h.c + R - .03, h.c + R + j, -back, p, h.y0, spring, colour, o);
    this.block(side, at, h.c - R - j, h.c + R + j, -back, p + .08, h.y0 - .16, h.y0 + .03, colour, o);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, m = (a + b) / 2, u = this.along(side, Math.cos(m)), s = Math.sin(m);
      this.k.poly([Q(R, a, p), Q(R + j, a, p), Q(R + j, b, p), Q(R, b, p)], colour, finish, [f[0], 0, f[1]]);
      this.k.poly([Q(R, a, -back), Q(R, a, p), Q(R, b, p), Q(R, b, -back)], colour, finish, [-u[0], -s, -u[1]]);
      this.k.poly([Q(R + j, a, 0), Q(R + j, a, p), Q(R + j, b, p), Q(R + j, b, 0)], colour, finish, [u[0], s, u[1]]);
    }
    if (!this.k.lod) this.block(side, at, h.c - .17, h.c + .17, 0, p + .1, h.y1 - .05, h.y1 + j + .16, colour, o);
  }
  // Low triangular hood over a window.
  hood(side, at, c, w, y, rise, colour, { p = .34, finish = SURF.ASHLAR } = {}) {
    this.block(side, at, c - w / 2, c + w / 2, 0, p, y, y + .16, colour, { finish, bottom: true });
    const P = (t, d, h) => this.at(side, at, c + t, d, y + h), f = this.F.face(side);
    this.k.poly([P(-w / 2, p - .1, .16), P(w / 2, p - .1, .16), P(0, p - .1, rise)], colour, finish, [f[0], 0, f[1]]);
    for (const s of [-1, 1]) { const u = this.along(side, s); this.k.poly([P(s * w / 2, 0, .16), P(s * w / 2, p, .16), P(0, p, rise + .12), P(0, 0, rise + .12)], colour, finish, [u[0] * rise, w / 2, u[1] * rise]); }
  }
  pilaster(side, at, c, w, y0, y1, shaft, stone, { p = .22, cap = .9, foot = .5, finish = SURF.BRICK } = {}) {
    const ash = { finish: SURF.ASHLAR };
    this.block(side, at, c - w / 2, c + w / 2, 0, p, y0 + foot, y1 - cap, shaft, { finish });
    this.block(side, at, c - w / 2 - .08, c + w / 2 + .08, 0, p + .1, y0, y0 + foot, stone, ash);
    if (this.k.lod) return this.block(side, at, c - w / 2 - .08, c + w / 2 + .08, 0, p + .12, y1 - cap, y1, stone, ash);
    for (const [a, o, b] of [[0, .03, .34], [.34, .12, .66], [.66, .22, 1]]) this.block(side, at, c - w / 2 - o, c + w / 2 + o, 0, p + o, y1 - cap * (1 - a), y1 - cap * (1 - b), stone, { ...ash, bottom: true });
    for (const t of [-.32, 0, .32]) this.block(side, at, c + t * w - .09, c + t * w + .09, 0, p + .2, y1 - cap * .8, y1 - cap * .42, stone, { bottom: true });   // leaves
  }
  // Small blocks in a row under a cornice.
  teeth(side, at, c0, c1, every, w, d, y0, y1, colour) {
    if (this.k.lod) return;
    const n = Math.max(1, Math.round((c1 - c0) / every));
    for (let i = 0; i <= n; i++) { const c = c0 + (c1 - c0) * i / n; this.block(side, at, c - w / 2, c + w / 2, 0, d, y0, y1, colour, { bottom: true }); }
  }
  // Painted or lit lettering on a wall, middle at c and y.
  letters(side, at, c, y, w, h, d, draw, o) { const [x, , z] = this.at(side, at, c, d, 0); this.k.sign(x, y, z, w, h, this.F.face(side), draw, o); }
}
// Draws one word to fill a sign. `font` holds $ where the size goes.
export const word = (text, font, colour, { back = null, spacing = 0, line = null } = {}) => (g, W, H) => {
  if (back) { g.fillStyle = back; g.fillRect(0, 0, W, H); }
  if (line) { g.strokeStyle = line; g.lineWidth = H * .03; g.strokeRect(H * .06, H * .06, W - H * .12, H * .88); }
  const set = s => { g.letterSpacing = `${spacing * s}px`; g.font = font.replace('$', s); };
  let s = H * .78; g.textAlign = 'center'; g.textBaseline = 'middle'; set(s);
  const m = g.measureText(text).width; if (m > W * .92) set(s *= W * .92 / m);
  g.fillStyle = colour; g.fillText(text, W / 2 + spacing * s / 2, H * .53);
};

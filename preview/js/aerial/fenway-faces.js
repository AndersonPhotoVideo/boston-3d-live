import { SURF, PROFILE, arch, beam } from './kit.js';
import { onTod } from '../night.js';

// Fenway Park, the faces people see from the street. References (Wikimedia Commons, see _review/fenway/SOURCES.txt):
//   Jersey St / Yawkey Way: red brick, three storeys, round-headed ground windows with green sash, brick piers hung
//     with World Series pennants, green steel portals for Gate D, the 1912 limestone "FENWAY PARK" plaque and ticket
//     windows at Gate A on the Van Ness corner.
//   Van Ness St and Ipswich St: a 4-5 m brick base with dark green roll-up gates and ticket windows; the grandstand
//     above is green-painted steel with open decks; white "FENWAY PARK / GATE B" board over the Teammates statue.
//   Lansdowne St / Brookline Ave corner: brick and green base, the tall green steel sign frame at the corner.
// All measurements are metres in the Fenway district frame. A "face" is an open polyline whose outside is on the
// left of the direction of travel (the way Kit.wall wants it).

const brick = '#93503f', brickDk = '#7d4234', cream = '#d3c9b1', green = '#2a6554', greenDk = '#1f4a3d', glass = '#18231f';
const door = '#2f6e5a', void_ = '#10151a', white = '#f0ebdd', red = '#bd2a33', navy = '#1c2747', bronze = '#6b5a3c', granite = '#8d8a84';
const mixp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

// Move an open polyline sideways by d (positive = to the outside), mitring the corners.
export function shift(P, d) {
  const n = P.length - 1, U = [], N = [];
  for (let i = 0; i < n; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); const u = [(P[i + 1][0] - P[i][0]) / l, (P[i + 1][1] - P[i][1]) / l]; U.push(u); N.push([-u[1], u[0]]); }
  return P.map((p, i) => {
    const a = N[Math.max(0, i - 1)], b = N[Math.min(n - 1, i)], s = d / Math.max(.4, 1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * s, p[1] + (a[1] + b[1]) * s];
  });
}

class Face {
  constructor(P) {
    this.P = P; this.n = P.length - 1; this.len = []; this.U = []; this.N = []; this.layers = new Map();
    for (let i = 0; i < this.n; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); this.len.push(l); const u = [(P[i + 1][0] - P[i][0]) / l, (P[i + 1][1] - P[i][1]) / l]; this.U.push(u); this.N.push([-u[1], u[0]]); }
  }
  lay(d) { if (!this.layers.has(d)) this.layers.set(d, d ? shift(this.P, d) : this.P); return this.layers.get(d); }
  at(i, s, d = 0) { const Q = this.lay(d); return mixp(Q[i], Q[i + 1], s / this.len[i]); }
  rot(i) { return Math.atan2(this.U[i][1], this.U[i][0]); }
  // Spans of edge i left over once the gaps [s0, s1] are taken out.
  runs(i, gaps = []) {
    const out = []; let s = 0;
    for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) { if (a - s > .5) out.push([s, a]); s = Math.max(s, b); }
    if (this.len[i] - s > .5) out.push([s, this.len[i]]);
    return out;
  }
}

const lettering = (lines, { bg = '#efe9db', rim = '#8a1f27', ink = '#bd2a33' } = {}) => (g, W, H) => {
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = rim; g.lineWidth = H * .03; g.strokeRect(H * .05, H * .05, W - H * .1, H - H * .1);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let y = 0; const total = lines.reduce((a, l) => a + l.h, 0);
  for (const l of lines) {
    const cy = H * (.5 - total / 2 + y + l.h / 2); y += l.h;
    g.fillStyle = l.ink || ink; g.font = `${l.weight || 'bold'} ${Math.round(H * l.h * (l.fit || .78))}px ${l.font || 'Georgia, "Times New Roman", serif'}`;
    g.letterSpacing = (l.space || 0) + 'px';
    g.fillText(l.t, W / 2, cy, W * .93);
  }
};
const GEORGIA = 'Georgia, "Times New Roman", serif';

// ---------- the grandstand's outer skin ----------
// Returns the open polyline of the backing wall so the building behind it stays hidden.
export function skins(k, S) {
  const L0 = k.lod === 0, L1 = k.lod < 2;
  const sign = (f, i, s, y, w, h, d, lines, opt) => {
    if (!L1) return;
    const [x, z] = f.at(i, s, d), n = f.N[i];
    k.sign(x, y, z, w, h, n, lettering(lines, opt), { glow: .12, px: 1024 });
  };
  // a post, beam or rail of square section along the face
  const bar = (f, i, s, d, y0, y1, w, col) => { const [x, z] = f.at(i, s, d); k.box(x, z, w, w, y0, y1, col, { rot: f.rot(i) }); };
  const slab = (f, i, s0, s1, d, y0, y1, w, col, o = {}) => { const [x, z] = f.at(i, (s0 + s1) / 2, d); k.box(x, z, s1 - s0, w, y0, y1, col, { rot: f.rot(i), ...o }); };
  const ledge = (f, i, s0, s1, y, d0, d1, col) => k.poly([[...f.at(i, s0, d0)], [...f.at(i, s1, d0)], [...f.at(i, s1, d1)], [...f.at(i, s0, d1)]].map(p => [p[0], y, p[1]]), col, 0, [0, 1, 0]);
  const run = (f, i, s0, s1, y, prof, col, o = {}) => k.sweep([f.at(i, s0), f.at(i, s1)], y, prof, col, { closed: false, ...o });
  const piers = (f, i, s0, s1, y1, every, out = .2) => k.fins(f.at(i, s0), f.at(i, s1), 0, y1, { every, w: .6, out, colour: brick, finish: SURF.BRICK });
  const BRICKWALL = { wall: brick, finish: SURF.BRICK, blank: true };

  // Round-headed ground window with a cream surround and green sash (Jersey St / Yawkey Way).
  const archedWindow = (f, i, s, y0, w, h) => {
    const n = f.N[i], p = d => f.at(i, s, d);
    arch(k, ...[p(.03)[0], y0 - .3, p(.03)[1]], w + .6, h + .55, n, cream, { rim: .3, foot: .3 });
    arch(k, ...[p(.07)[0], y0, p(.07)[1]], w, h, n, glass);
    if (L0) {
      const spring = h - w / 2, rot = f.rot(i);
      k.box(...p(.11), .12, .06, y0, y0 + spring, door, { rot });
      k.box(...p(.11), w, .06, y0 + h * .42, y0 + h * .42 + .1, door, { rot });
      k.box(...p(.11), w, .06, y0 + spring - .1, y0 + spring, door, { rot });
      k.box(...p(.18), w + .9, .4, y0 - .42, y0 - .22, cream, { rot });
    }
  };
  const rect = (f, i, s, y0, w, h, col, d = .07) => { const a = f.at(i, s - w / 2, d), b = f.at(i, s + w / 2, d); k.wall(a, b, y0, y0 + h, col); };
  // Green steel portal with a roll-up door (Gates C, D and the Van Ness gates).
  const portal = (f, i, s, w, hOpen, tall = true) => {
    const rot = f.rot(i);
    rect(f, i, s, 0, w, hOpen, void_, .06);
    rect(f, i, s, 0, w - .6, hOpen - 1.1, door, .14);
    if (L0) for (let y = .6; y < hOpen - 1.2; y += .62) rect(f, i, s, y, w - .6, .07, greenDk, .16);
    for (const e of [-1, 1]) bar(f, i, s + e * (w / 2 + .1), .4, 0, hOpen + .6, .6, green);
    slab(f, i, s - w / 2 - .4, s + w / 2 + .4, .4, hOpen, hOpen + .75, .7, green);
    if (L1 && tall) slab(f, i, s - w / 2 - .4, s + w / 2 + .4, 1.0, hOpen + .75, hOpen + 1.0, 1.4, greenDk);   // canopy
  };
  const ticketWindows = (f, i, s0, s1, n) => {
    const step = (s1 - s0) / n;
    for (let j = 0; j < n; j++) {
      const s = s0 + step * (j + .5);
      rect(f, i, s, 1.2, 1.9, 1.5, green, .06);
      rect(f, i, s, 1.35, 1.6, 1.2, glass, .1);
      if (L0) { rect(f, i, s, 1.9, 1.6, .06, white, .13); slab(f, i, s - 1.1, s + 1.1, .2, .95, 1.2, .4, cream); }
    }
  };
  const pennants = (f, i, s0, s1, every, y0 = 5.4, y1 = 9.6) => {
    if (!L0) return;
    const nb = Math.round((s1 - s0) / every);
    for (let j = 1; j < nb; j++) { const s = s0 + (s1 - s0) * j / nb; const [x, z] = f.at(i, s, .32); k.box(x, z, .95, .05, y0 - (j % 3) * .2, y1 - (j % 3) * .2, (j + i) % 3 === 0 ? navy : red, { rot: f.rot(i) }); }
  };
  const diamonds = (f, i, s0, s1, y) => {
    if (!L0) return;
    const nb = Math.round((s1 - s0) / 1.1);
    for (let j = 0; j < nb; j++) {
      const s = s0 + (s1 - s0) * (j + .5) / nb, n = f.N[i], u = f.U[i], [x, z] = f.at(i, s, .06), h = .5, w = .5;
      k.poly([[x - u[0] * w, y, z - u[1] * w], [x, y + h, z], [x + u[0] * w, y, z + u[1] * w], [x, y - h, z]], cream, 0, [n[0], 0, n[1]]);
    }
  };

  // ----- Jersey St (Yawkey Way): brick, arches, Gate D, Gate A -----
  const J = new Face(S.slice(0, 5)), HJ = 11.6, GA = 12.6;
  const gateD = [[J.len[1] * .5 - 5.5, J.len[1] * .5 + 5.5]];
  const gateA = [[J.len[3] - 27, J.len[3] - 1.5]];
  for (let i = 0; i < J.n; i++) {
    const gaps = i === 1 ? gateD : i === 3 ? gateA : [];
    for (const [s0, s1] of J.runs(i, gaps)) {
      const nb = Math.max(1, Math.round((s1 - s0) / 3.7)), bw = (s1 - s0) / nb;
      J.seg = (a, b, y0, y1, spec) => k.wall(J.at(i, a), J.at(i, b), y0, y1, spec);
      J.seg(s0, s1, 0, 4.4, BRICKWALL);
      J.seg(s0, s1, 4.4, HJ, { wall: brick, finish: SURF.BRICK, glass, bay: bw, floor: 3.6, win: [.5, .6], recess: .35, bars: [2, 1] });
      for (let b = 0; b < nb; b++) archedWindow(J, i, s0 + bw * (b + .5), .9, 2.0, 3.0);
      piers(J, i, s0, s1, HJ - .3, bw);
      run(J, i, s0, s1, 4.45, PROFILE.band, cream, { finish: SURF.ASHLAR });
      run(J, i, s0, s1, 8.1, PROFILE.band, cream, { finish: SURF.ASHLAR });
      run(J, i, s0, s1, HJ, PROFILE.cornice, cream, { finish: SURF.ASHLAR });
      ledge(J, i, s0, s1, HJ, 0, -1.6, '#6e6a62');
      pennants(J, i, s0, s1, bw * 2);
    }
  }
  // Gate D: green portal, white board with red lettering, brick above.
  {
    const i = 1, s = J.len[1] * .5, [a, b] = gateD[0];
    J.seg = (p, q, y0, y1, spec) => k.wall(J.at(i, p), J.at(i, q), y0, y1, spec);
    J.seg(a, b, 0, 6.6, BRICKWALL);
    J.seg(a, b, 6.6, HJ, { wall: brick, finish: SURF.BRICK, glass, bay: (b - a) / 3, floor: 2.5, win: [.5, .6], recess: .35, bars: [2, 1] });
    portal(J, i, s - 2.3, 4.2, 5.8); portal(J, i, s + 2.5, 3.2, 5.8, false);
    run(J, i, a, b, HJ, PROFILE.cornice, cream, { finish: SURF.ASHLAR }); ledge(J, i, a, b, HJ, 0, -1.6, '#6e6a62');
    bar(J, i, s - 4.6, .8, 7.0, 9.4, .35, green); bar(J, i, s + 4.6, .8, 7.0, 9.4, .35, green);
    sign(J, i, s, 8.6, 10.5, 2.7, 1.3, [{ t: 'FENWAY PARK', h: .5, font: GEORGIA, space: 3 }, { t: 'GATE D STAIRS  •  ENTRANCE ALL SECTIONS', h: .25, fit: .7, space: 2 }, { t: 'YAWKEY WAY  •  VAN NESS STREET', h: .25, fit: .7, space: 2 }]);
  }
  // Gate A and the ticket windows: the 1912 front. Brick, diamond frieze, carved limestone plaque.
  {
    const i = 3, [a, b] = gateA[0], c = (a + b) / 2, spec = (bay, win) => ({ wall: brick, finish: SURF.BRICK, glass, bay, floor: 3.4, win, recess: .4, bars: [3, 1] });
    const seg = (p, q, y0, y1, sp) => k.wall(J.at(i, p), J.at(i, q), y0, y1, sp);
    seg(a, b, 0, 4.2, BRICKWALL);
    seg(a, b, 4.2, 7.6, spec((b - a) / 6, [.72, .62]));
    seg(a, b, 7.6, 11.0, spec((b - a) / 6, [.72, .62]));
    seg(a, b, 11.0, GA, BRICKWALL);
    ticketWindows(J, i, a + 2, b - 6, 5);
    portal(J, i, b - 3.4, 4.2, 5.4, false);
    piers(J, i, a, b, GA - .3, (b - a) / 6, .3);
    run(J, i, a, b, 4.25, PROFILE.band, cream, { finish: SURF.ASHLAR }); run(J, i, a, b, 7.65, PROFILE.band, cream, { finish: SURF.ASHLAR });
    diamonds(J, i, a + .6, b - .6, 11.5);
    run(J, i, a, b, GA, PROFILE.cornice, cream, { finish: SURF.ASHLAR }); ledge(J, i, a, b, GA, 0, -1.6, '#6e6a62');
    // the limestone plaque, standing proud of the parapet with stepped ends
    const [px, pz] = J.at(i, c, .12), r = J.rot(i);
    k.box(px, pz, 10.2, .4, GA, GA + 2.8, cream, { rot: r, finish: SURF.ASHLAR });
    k.box(px, pz, 12.2, .4, GA, GA + 1.7, cream, { rot: r, finish: SURF.ASHLAR });
    if (L1) {
      const [sx, sz] = J.at(i, c, .34);
      k.sign(sx, GA + 1.55, sz, 8.2, 1.9, J.N[i], (g, W, H) => {
        g.fillStyle = '#cfc6b0'; g.fillRect(0, 0, W, H);
        g.strokeStyle = '#a89d85'; g.lineWidth = H * .04; g.strokeRect(H * .06, H * .08, W - H * .12, H * .84);
        g.fillStyle = '#7d6f5a'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = `bold ${Math.round(H * .13)}px ${GEORGIA}`; g.fillText('1912', W / 2, H * .17);
        g.font = `bold ${Math.round(H * .46)}px ${GEORGIA}`; g.letterSpacing = '8px'; g.fillText('FENWAY PARK', W / 2, H * .6, W * .86);
      }, { glow: 0, px: 1024 });
    }
    if (L0) for (let j = 0; j < 5; j++) { const [bx, bz] = J.at(i, a + (b - a) * (j + .5) / 5 - 2.2 * 0, .3); k.box(bx, bz, 1.0, .06, 5.0 - (j % 2) * .3, 10.6 - (j % 2) * .3, j % 2 ? navy : red, { rot: J.rot(i) }); }
    sign(J, i, a + 8.4, 3.55, 6.2, .8, .3, [{ t: 'TICKETS', h: 1, font: GEORGIA, space: 6 }], { bg: '#2a6554', rim: '#d3c9b1', ink: '#f0ebdd' });
  }

  // ----- Van Ness St (south) and Ipswich St (east): brick base, green steel above -----
  const steel = (f, base, top, gateEvery, bay) => {
    for (let i = 0; i < f.n; i++) {
      const len = f.len[i], nb = Math.max(1, Math.round(len / gateEvery)), gw = len / nb;
      f.seg = (a, b, y0, y1, spec, d = 0) => k.wall(f.at(i, a, d), f.at(i, b, d), y0, y1, spec);
      f.seg(0, len, 0, base, BRICKWALL);
      // the steel grandstand stands a step behind the brick
      f.seg(0, len, base, top, { wall: green, glass, bay, floor: 3.7, win: [.9, .52], recess: .6, bars: [3, 0], refl: .1 }, -1.2);
      ledge(f, i, 0, len, base, 0, -1.2, '#6e6a62');
      run(f, i, 0, len, base, PROFILE.cornice, cream, { finish: SURF.ASHLAR });
      if (L1) { run(f, i, 0, len, base + 3.7, PROFILE.band, green); run(f, i, 0, len, base + 7.4, PROFILE.band, green); }
      piers(f, i, 0, len, base - .2, gw, .15);
      for (let g = 0; g < nb; g++) { const s = gw * (g + .5); if (!(f.noGates === i)) portal(f, i, s, 4.8, 3.9, false); }
      if (L1) k.fins(f.at(i, 0, -1.2), f.at(i, len, -1.2), base, top, { every: bay, w: .45, out: .5, colour: greenDk });
    }
  };
  const V = new Face(S.slice(4, 9)), F = new Face(S.slice(8, 12));
  V.noGates = 0;
  steel(V, 4.6, 16, 11, 4.2); steel(F, 4.2, 11, 12, 4.2);
  // the Lansdowne end of the right-field stand, in front of the end cap of the stand behind it
  steel(new Face([[90.4, -343.4], [49.5, -343.4]]), 4.2, 11, 10, 4.2);
  // Van Ness ticket windows beside the first gate and Gate B's white board over the Teammates statue.
  ticketWindows(V, 0, 4, 28, 5);
  {
    const i = 3, s = V.len[3] * .55;
    for (const e of [-1, 1]) bar(V, i, s + e * 7, .7, 4.6, 8.4, .35, green);
    slab(V, i, s - 7.4, s + 7.4, 1.0, 8.2, 8.5, .5, green);
    sign(V, i, s, 6.45, 14.6, 3.5, 1.0, [{ t: 'FENWAY PARK', h: .5, font: GEORGIA, space: 4 }, { t: 'GATE B  •  ENTRANCE ALL SECTIONS', h: .25, fit: .7, space: 2 }, { t: 'VAN NESS STREET  •  IPSWICH STREET', h: .25, fit: .7, space: 2 }]);
    if (L0) {   // Teammates: four bronzes on a granite plinth
      const [cx, cz] = V.at(i, s, 3.6), r = V.rot(i), u = V.U[i];
      k.box(cx, cz, 4.4, 1.5, 0, .7, granite, { rot: r });
      for (let j = 0; j < 4; j++) { const x = cx + u[0] * (j - 1.5) * .9, z = cz + u[1] * (j - 1.5) * .9; k.cyl(x, z, .3, .25, .7, 1.95, bronze, { seg: 7 }); k.cyl(x, z, .17, .17, 1.95, 2.3, bronze, { seg: 7 }); }
    }
  }
  // ----- the Lansdowne / Brookline corner: brick base, green steel above, Gate C -----
  const NWP = [[-24, -344], [-82, -341], [-95, -321]];
  const C = new Face(NWP);
  for (let i = 0; i < C.n; i++) {
    const len = C.len[i], nb = Math.max(1, Math.round(len / 11)), gw = len / nb;
    C.seg = (a, b, y0, y1, spec, d = 0) => k.wall(C.at(i, a, d), C.at(i, b, d), y0, y1, spec);
    C.seg(0, len, 0, 4.4, BRICKWALL);
    C.seg(0, len, 4.4, 10, { wall: green, glass, bay: 4.2, floor: 3.7, win: [.9, .52], recess: .6, bars: [3, 0], refl: .1 }, -1.2);
    ledge(C, i, 0, len, 4.4, 0, -1.2, '#6e6a62'); run(C, i, 0, len, 4.4, PROFILE.cornice, cream, { finish: SURF.ASHLAR });
    piers(C, i, 0, len, 4.2, gw, .15);
    for (let g = 0; g < nb; g++) portal(C, i, gw * (g + .5), 4.8, 3.9, false);
  }
  {   // Gate C board on the Brookline corner
    const i = 1;
    for (const e of [-1, 1]) bar(C, i, C.len[1] / 2 + e * 5.6, .7, 4.4, 8.0, .35, green);
    sign(C, i, C.len[1] / 2, 6.2, 11.6, 3.0, 1.0, [{ t: 'FENWAY PARK', h: .5, font: GEORGIA, space: 3 }, { t: 'GATE C  •  ENTRANCE ALL SECTIONS', h: .25, fit: .7, space: 2 }, { t: 'IPSWICH STREET  •  LANSDOWNE STREET', h: .25, fit: .7, space: 2 }]);
  }
  return { jersey: shift(S, -1.6), nw: shift(NWP, -1.4) };
}

// ---------- tall steel sign frame at the Lansdowne / Jersey corner ----------
export function signFrame(k, x, z) {
  const W = 13, H = 10.5, y0 = 12.2;
  for (const dx of [-W / 2 + .4, W / 2 - .4]) for (const dz of [-.8, .8]) k.box(x + dx, z + dz, .55, .55, 10, y0 + H, green);
  k.box(x, z, W + 2.4, 1.6, y0 - .6, y0, green);                     // deck under the board
  k.box(x, z, W, 1.3, y0, y0 + H, green);
  if (k.lod < 2) {
    k.sign(x, y0 + H / 2, z + .67, W - .6, H - .6, [0, 1], (g, w, h) => {
      g.fillStyle = '#2d6a57'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9e5d6'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `bold ${Math.round(h * .12)}px ${GEORGIA}`; g.letterSpacing = '3px'; g.fillText('FENWAY PARK', w / 2, h * .2, w * .8);
      g.font = `bold ${Math.round(h * .08)}px ${GEORGIA}`; g.fillText('HOME OF THE', w / 2, h * .36, w * .7);
      g.font = `bold ${Math.round(h * .16)}px ${GEORGIA}`; g.fillText('BOSTON RED SOX', w / 2, h * .54, w * .9);
      g.fillStyle = '#c33'; g.beginPath(); g.ellipse(w * .5, h * .8, h * .11, h * .09, 0, 0, 7); g.fill();
    }, { glow: 0, px: 1024 });
  }
  if (k.lod < 1) {                                                   // stair towers each side and the lattice above the board
    for (const sx of [-1, 1]) for (let y = y0; y < y0 + H - 2; y += 2.6) { beam(k, [x + sx * (W / 2 + .9), y, z - .6], [x + sx * (W / 2 + .9), y + 2.6, z + .6], .18, green, { metal: true }); beam(k, [x + sx * (W / 2 + .9), y, z + .6], [x + sx * (W / 2 + .9), y + 2.6, z - .6], .18, green, { metal: true }); }
    for (const sx of [-1, 1]) for (const dz of [-.7, .7]) k.box(x + sx * (W / 2 + .9), z + dz, .3, .3, y0, y0 + H - 1, green);
    for (let j = 0; j < 8; j++) { const xa = x - W / 2 + 1 + j * 1.6; beam(k, [xa, y0 + H, z], [xa + .8, y0 + H + 2.4, z], .2, green, { metal: true }); beam(k, [xa + .8, y0 + H + 2.4, z], [xa + 1.6, y0 + H, z], .2, green, { metal: true }); }
    k.box(x, z, W, .3, y0 + H, y0 + H + .3, green); k.box(x, z, W, .3, y0 + H + 2.4, y0 + H + 2.7, green);
  }
}

// ---------- light towers: steel lattice with banks of lamps ----------
// One lamp-face material and one glow material for all seven towers; onTod lights them from dusk on.
let lamps = null, glow = null;
function lampMat(T) {
  if (lamps) return lamps;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#5a666c'; g.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) { const x = 22 + c * 46.8, y = 34 + r * 62, q = g.createRadialGradient(x, y, 2, x, y, 20); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#f4f0dc'); q.addColorStop(1, '#8f9a9b'); g.fillStyle = q; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  lamps = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .05, roughness: .5 });
  onTod('fenway-lamps', cur => { lamps.emissiveIntensity = .05 + 2.6 * cur.night; if (glow) glow.opacity = .35 * cur.night; });
  return lamps;
}
function glowMat(T) {
  if (glow) return glow;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  q.addColorStop(0, 'rgba(255,248,225,.9)'); q.addColorStop(.25, 'rgba(255,240,200,.38)'); q.addColorStop(1, 'rgba(255,235,190,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
  glow = new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 });
  onTod('fenway-lamps', cur => { lamps.emissiveIntensity = .05 + 2.6 * cur.night; glow.opacity = .35 * cur.night; });
  return glow;
}

export function lightTower(k, x, z, rot) {
  const cream = '#c9cdca', steel = '#8d9697', u = [Math.cos(rot), Math.sin(rot)], len = Math.hypot(x, z + 276) || 1, f = [-x / len, -(z + 276) / len];
  const top = 36, base = 1.8, tip = .85;
  if (k.lod === 2) {
    for (const s of [-1, 1]) k.cyl(x + s * u[0] * 1.6, z + s * u[1] * 1.6, .39, .27, 0, 39, cream, { seg: 6 });
  } else {
    const at = (sx, sz, y) => { const r = base + (tip - base) * y / top; return [x + u[0] * sx * r + f[0] * sz * r, y, z + u[1] * sx * r + f[1] * sz * r]; };
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (const [sx, sz] of corners) beam(k, at(sx, sz, 0), at(sx, sz, top), .3, cream, { metal: true });
    const step = k.lod ? 12 : 4;
    for (let y = 0; y < top; y += step) for (let c = 0; c < 4; c++) {
      const [ax, az] = corners[c], [bx, bz] = corners[(c + 1) % 4], y2 = Math.min(top, y + step);
      beam(k, at(ax, az, y), at(bx, bz, y2), .12, steel, { metal: true });
      if (!k.lod) beam(k, at(ax, az, y2), at(bx, bz, y2), .12, steel, { metal: true });
    }
  }
  // the lamp rack: a steel frame with a ruled grid of lamps that burn at night, and a soft glow thrown over the field
  const cols = k.lod ? 6 : 11, rows = k.lod ? 2 : 4, W = 13, RH = rows * 1.6 + .6;
  k.box(x + f[0] * .35, z + f[1] * .35, W, .5, 36, 36 + RH, '#59646a', { rot });
  if (k.lod < 2) {
    const T = k.T, face = Math.atan2(f[0], f[1]), m = new T.Mesh(new T.PlaneGeometry(W - .5, RH - .3), lampMat(T));
    m.position.set(x + f[0] * .65, 36 + RH / 2 + .15, z + f[1] * .65); m.rotation.y = face; k.extras.push(m);
    const g = new T.Sprite(glowMat(T)); g.scale.set(46, 46, 1); g.position.set(x + f[0] * 3, 36 + RH / 2, z + f[1] * 3); g.renderOrder = 3; k.extras.push(g);
  }
  if (k.lod === 2) k.box(x, z, W, 1.2, 37, 42, '#b6bfc0', { rot });
}

// A soft pool of light over the field at night, one wide additive disc just above the grass.
let pool = null;
export function fieldGlow(k) {
  if (k.lod > 1) return;
  const T = k.T;
  if (!pool) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,246,215,.75)'); q.addColorStop(.55, 'rgba(255,240,200,.35)'); q.addColorStop(1, 'rgba(255,235,190,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
    pool = new T.MeshBasicMaterial({ map: t, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 });
    onTod('fenway-field', cur => { pool.opacity = .3 * cur.night; });
  }
  const m = new T.Mesh(new T.PlaneGeometry(170, 150), pool);
  m.rotation.x = -Math.PI / 2; m.position.set(18, 1.2, -285); m.renderOrder = 2; k.extras.push(m);
}

// ---------- the Green Monster: Lansdowne face and the field face with its hand-worked scoreboard ----------
export function monster(k) {
  const L1 = k.lod < 2, X0 = -24, X1 = 49, zb = x => -344 - .01 * (x - 13), zf = x => -340 - .01 * (x - 13);
  // The mapped building (11.3 m, brick rows of windows) stands on the Lansdowne side of the wall, so the Monster's back is drawn
  // 0.35 m proud of it: a plain green slab, slightly taller than the building, from the street to the roof of the stand.
  const zL = x => -346.35 - (x - X0) / (X1 - X0);
  k.box(13, -342, 73, 4, 0, 11.4, green, { rot: -.01 });
  k.box(12.5, -345.1, 73.2, 3.5, 0, 12.5, green, { rot: -.0137 });
  k.box(12.5, -345.1, 73.6, 3.9, 12.5, 12.8, '#4a8574', { rot: -.0137 });
  k.box(13, -342, 74, 5, 11.4, 12.2, '#4a8574', { rot: -.01 });
  if (!L1) return;
  const nf = [.01, 1];
  // Lansdowne side: plain green wall with panel seams over a brick base
  k.wall([X1, zL(X1) - .03], [X0, zL(X0) - .03], 0, 1.2, { wall: brick, finish: SURF.BRICK, blank: true });
  k.fins([X1, zL(X1) - .02], [X0, zL(X0) - .02], 1.2, 12.4, { every: 2.4, w: .22, out: .1, colour: greenDk });
  k.sweep([[X1, zL(X1) - .04], [X0, zL(X0) - .04]], 1.2, PROFILE.band, '#cfd6cf', { closed: false });
  // Street-side cross bracing, catwalk, and the opening under the seats.
  for (let i=0;i<12;i++) {
    const x=X0+i*6, at=(s,h)=>[x+s,h,zL(x+s)-.42];
    k.box(x,zL(x)-.28,.34,.62,0,13.5,greenDk);
    for (const h of [4.4,8.5,12.5]) {
      beam(k,at(0,h),at(6,h),.24,greenDk);
      if(h<12) for(const s of [0,6]) beam(k,at(s,h),at(6-s,h+4),.15,'#43816d');
    }
  }
  for(const h of [12.93,13.52])beam(k,[-24,h,-347.1],[49,h,-348.1],.085,greenDk);
  for (const [x,z,w,label,col] of [[36,-347.8,11,'BLEACHER BAR',greenDk],[22,-360.3,23,'HOUSE OF BLUES',navy],[-44,-359.6,15,'LANSDOWNE PUB',greenDk]]) {
    const s=x===36?-1:1;
    k.box(x,z,w,.78,0,4.7,col);
    const bays=Math.round(w/2.5);
    for(let i=0;i<bays;i++){
      const u=x+w*((i+.5)/bays-.5);
      k.box(u,z+s*.41,w/bays-.23,.13,.24,3.05,glass);
      k.box(u,z+s*.49,w/bays-.23,.09,2.36,2.45,cream);
    }
    k.box(x,z+s*.76,w+.45,1.75,3.1,3.32,col);
    k.sign(x,3.99,z+s*.43,w-.4,1.17,[0,s],(g,W,H)=>{
      g.fillStyle=col;g.fillRect(0,0,W,H);g.fillStyle=white;g.textAlign='center';
      g.font='bold '+H*.84+'px Georgia';g.fillText(label,W/2,H*.81,W*.94);
    },{glow:.65,px:768});
  }
  // field side: the hand-worked scoreboard, white seam lines and the advertising panels
  const board = (g, W, H) => {
    // the hand-worked line score: white numbers in a ruled grid on the dark-green wall
    g.fillStyle = '#1b3f35'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#eef0e8'; g.fillStyle = '#eef0e8'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = H * .02; g.strokeRect(H * .02, H * .03, W - H * .04, H * .94);
    const split = W * .64, labelW = W * .16, cw = (split - labelW) / 12, rh = H * .94 / 5, top = H * .03;
    g.lineWidth = H * .012;
    for (let r = 0; r <= 5; r++) { g.beginPath(); g.moveTo(H * .02, top + r * rh); g.lineTo(split, top + r * rh); g.stroke(); }
    for (let c = 0; c <= 12; c++) { const x = labelW + c * cw; g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + 5 * rh); g.stroke(); }
    g.beginPath(); g.moveTo(labelW + 9 * cw, top); g.lineTo(labelW + 9 * cw, top + 5 * rh); g.lineWidth = H * .03; g.stroke();
    g.font = `bold ${Math.round(rh * .62)}px Arial, sans-serif`;
    for (let c = 0; c < 9; c++) g.fillText(String(c + 1), labelW + (c + .5) * cw, top + rh * .5);
    for (const [c, t] of [[9, 'R'], [10, 'H'], [11, 'E']]) g.fillText(t, labelW + (c + .5) * cw, top + rh * .5);
    const rows = [['NYY', [0, 0, 2, 0, 0, 1, 0, 0, 1], 4, 7, 0], ['BOS', [0, 1, 0, 0, 3, 0, 0, 0, 0], 4, 9, 1], ['', [], 0, 0, 0], ['', [], 0, 0, 0]];
    g.font = `bold ${Math.round(rh * .55)}px Arial, sans-serif`;
    for (let r = 0; r < 4; r++) {
      const [n, inn, R, Hh, E] = rows[r], y = top + rh * (r + 1.5);
      g.fillText(n, labelW * .5, y);
      if (n) { inn.forEach((v, c) => g.fillText(String(v), labelW + (c + .5) * cw, y)); [R, Hh, E].forEach((v, c) => g.fillText(String(v), labelW + (9.5 + c) * cw, y)); }
    }
    g.font = `bold ${Math.round(rh * .42)}px Arial, sans-serif`;
    g.fillText('B   S   O', labelW * .5, top + rh * 4.5);
    // league standings on the right half
    g.lineWidth = H * .012; g.beginPath(); g.moveTo(split + W * .01, top); g.lineTo(split + W * .01, top + 5 * rh); g.stroke();
    g.font = `bold ${Math.round(rh * .4)}px Arial, sans-serif`;
    for (const [cx, t, tm] of [[.745, 'AMERICAN LEAGUE', ['NYY', 'BAL', 'TOR', 'TB', 'BOS']], [.9, 'NATIONAL LEAGUE', ['ATL', 'PHI', 'NYM', 'MIA', 'WSH']]]) {
      g.fillText(t, W * cx, top + rh * .45);
      tm.forEach((n, j) => { const y = top + rh * (1.45 + j * .72); g.fillText(n, W * (cx - .045), y); g.fillText(String(88 - j * 4), W * (cx + .004), y); g.fillText(String(52 + j * 4), W * (cx + .05), y); });
    }
  };
  const flat = (x, y, w, h, draw, px) => k.sign(x, y, zf(x) + .04, w, h, nf, draw, { glow: .04, px });
  flat(-4, 3.5, 36, 4.9, board, 2048);
  k.box(13, -339.7, 73, .08, 6.15, 6.25, '#d8e2dc', { rot: -.01 });                 // the white line across the wall
  const panel = (x, w, t) => flat(x, 9.0, w, 3.4, (g, W, H) => { g.fillStyle = '#25574a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e4e9e2'; g.lineWidth = H * .03; g.strokeRect(H * .08, H * .08, W - H * .16, H * .84); g.fillStyle = '#e4e9e2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${Math.round(H * .3)}px ${GEORGIA}`; g.fillText(t, W / 2, H * .42, W * .85); g.font = `${Math.round(H * .14)}px ${GEORGIA}`; g.fillText('EST. 1912', W / 2, H * .72); }, 1024);
  panel(-9, 11, 'FENWAY PARK'); panel(19, 11, 'RED SOX'); panel(41, 8, 'BOSTON');
  // the big advertising box on top of the wall, on two posts
  if (L1) {
    const ax = 20, az = zf(ax) - 1.2;
    k.sign(ax, 16.3, az, 12, 4.2, nf, (g, W, H) => { g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, W, H); g.fillStyle = '#13357a'; g.fillRect(0, 0, W, H * .16); g.fillRect(0, H * .84, W, H * .16); g.fillStyle = '#c8202f'; g.font = `bold ${Math.round(H * .46)}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COVIDIEN', W / 2, H * .52, W * .86); }, { glow: .05, px: 1024 });
    for (const sx of [-5, 5]) k.box(ax + sx, az - .1, .35, .35, 12.2, 14.3, '#25574a');
    k.box(ax, az - .25, 12.4, .3, 14.1, 18.5, '#d9dad5');
  }
  // Monster seats: three stepped rows above the wall, a rail, a netting post at each end
  if (k.lod < 1) {
    for (let r = 0; r < 3; r++) k.box(13, -341.0 - r * 1.05, 73, 1.05, 12.2, 12.8 + r * .6, '#2c5446', { rot: -.01 });
    for (let a = 0; a < 46; a++) for (let r = 0; r < 3; r++) k.box(X0 + 1 + a * 1.55, -341.0 - r * 1.05 + .02 * a, .75, .5, 12.8 + r * .6, 13.5 + r * .6, '#18362d', { rot: -.01 });
  }
  k.box(13, -339.9, 73, .1, 12.2, 13.2, '#d6dcd6', { rot: -.01 });
}

import { SURF, PROFILE, tidy, arch, arc, beam, circle, rect, disc, rng, inside } from './kit.js';

// Park Street Church, Park and Tremont Streets (Peter Banner, 1809): a red-brick meeting house whose
// 66 m white wooden steeple has been the landmark of the Common's north-east corner ever since.
// The map had the church as a plain brick box and the steeple as a stack of blocks capped with a glass
// stub (they were separate building parts 32, 40, 46, 52 and 66 m high), so the steeple read as an office
// tower. This replaces both.
// Sources (Wikimedia Commons, kept in refs/park-street-church/): the steeple stage heights come from
// photo 02 (a 27 mm frame taken from the Common, fixed vertical scale from the 21 m eaves) and agree with the
// map's own part heights (40 / 46 / 52 / 66 m); the plan comes from the map's footprints (hall 31.7 x 23.4 m,
// tower 8.85 x 10.85 m, two curved colonnades each 3 m deep, 4 columns); the two-storey window rhythm, the
// blind arch and round window on the tower front and the clock faces are read from photos 02, 10, 27 and 28.
// Everything is written in a frame that follows the church: u runs along the nave toward the tower (south-east,
// along Park Street), v across it from the Common side to the burying-ground side, y is height.
const O = [257.7, -164.1], U = [.622, .783], V = [.783, -.622];
const at = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const pt = (u, v, y) => { const p = at(u, v); return [p[0], y, p[1]]; };
const dir = (du, dv) => [U[0] * du + V[0] * dv, U[1] * du + V[1] * dv];
const L = 31.7, W = 23.4;                              // hall: length along the nave, width
const TU0 = 25.8, TU1 = 34.65, TV0 = 5.85, TV1 = 16.7;  // brick tower
const CU = (TU0 + TU1) / 2, CV = (TV0 + TV1) / 2;      // the steeple's axis
const ROT = Math.atan2(U[1], U[0]);

// Colours: daylight surface colours, a little cooler than the sunny photos.
const brick = '#7c4336', shade = '#66362e', white = '#e9e5da', trim = '#e4dfd2', slate = '#464b53', granite = '#8d8982', gold = '#c19b44', iron = '#25282b', glass = '#2f3d49', louvre = '#8e8a82';
const EAVES = 20.6, RIDGE = 25.4, TOWER = 31;
// The steeple: top of each stage, from the photos (and the map's parts).
const S1 = 38.2, S1P = 40.2, S2 = 46.0, S3 = 50.2, LANT = 52.6, SPIRE = 64.3;

const ell = (cu, cv, au, av, n, flip = false) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI / 2; return at(cu + au * Math.sin(t), cv + (flip ? av : -av) * Math.cos(t)); });
// Quarter-ellipse porches: the south-west one springs from the Common-side wall, the north-east one from the other.
const SWR = [...ell(31.6, TV0, 3, TV0, 8), at(31.6, TV0)];
const NER = [...ell(31.6, TV1, 3, W - TV1, 8, true), at(31.6, TV1)];
const HALL = [at(0, 0), at(L, 0), at(L, W), at(0, W)];
const TOWERR = [at(TU0, TV0), at(TU1, TV0), at(TU1, TV1), at(TU0, TV1)];

// An upright frame on a wall from a to b (left to right seen from outside), for hanging windows on it.
function frame(a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l;
  return { l, n: [-uz, 0, ux], P: (s, y, d = 0) => [a[0] + ux * s - uz * d, y, a[1] + uz * s + ux * d] };
}
const flat2 = p => [p[0], p[2]];
// A frame on a face whose middle is c (x, z), looking along out (x, z), h either side of the middle.
const faceAt = (c, out, h) => { const l = Math.hypot(out[0], out[1]), o = [out[0] / l, out[1] / l], t = [o[1], -o[0]]; return frame([c[0] - t[0] * h, c[1] - t[1] * h], [c[0] + t[0] * h, c[1] + t[1] * h]); };

export const parkstreet = [{
  name: 'Park Street Church', home: 'common', wide: true, anchor: at(CU, CV), height: 66, outline: [HALL, TOWERR, SWR, NER], error: [.2, 1, 3.5],
  build(k) {
    const lod = k.lod, mid = lod < 2, near = lod === 0 && !k.mobile, T = n => k.mobile ? Math.ceil(n / 2) : n;
    const off = lod === 0 ? .04 : .12;
    const bricks = (a, b, y0, y1, c = brick) => k.wall(a, b, y0, y1, { blank: true, wall: c, finish: SURF.BRICK });
    const stone = (a, b, y0, y1, c = granite) => k.wall(a, b, y0, y1, { blank: true, wall: c, finish: SURF.GRANITE });
    const paint = (a, b, y0, y1, c = white) => k.wall(a, b, y0, y1, { blank: true, wall: c, finish: SURF.PAINT });
    // A sash window whose white surround is the rest of the cell. bars = mullions across, down.
    const sash = (f, s, y0, y1, w, bars = [2, 4], d = off) => {
      if (!mid) return;
      k.wall(flat2(f.P(s - w / 2, 0, d)), flat2(f.P(s + w / 2, 0, d)), y0, y1, { wall: trim, finish: SURF.PAINT, glass, refl: .3, bay: w, floor: y1 - y0, win: [.84, .93], recess: .16, bars, fit: false });
    };
    // A round head on a tall window: white surround, glass, spokes.
    const head = (f, s, y, r, d = off) => {
      if (!mid) return;
      const P = (a, rr = r) => f.P(s + Math.cos(a) * rr, y + Math.sin(a) * rr, d);
      const n = T(12), half = Array.from({ length: n + 1 }, (_, i) => i / n * Math.PI);
      k.poly(half.map(a => P(a)), trim, SURF.PAINT, f.n);
      const inner = r - .16;
      k.poly(half.map(a => f.P(s + Math.cos(a) * inner, y + Math.sin(a) * inner * .96, d + .012)), glass, 0, f.n);
      if (near) {
        for (let i = 1; i < 5; i++) { const a = i * Math.PI / 5; beam(k, f.P(s, y, d + .02), f.P(s + Math.cos(a) * inner, y + Math.sin(a) * inner, d + .02), .07, trim, { finish: SURF.PAINT }); }
        beam(k, f.P(s - inner, y + .55, d + .02), f.P(s + inner, y + .55, d + .02), .07, trim, { finish: SURF.PAINT });
      }
    };
    // Brick spandrels over the round head are drawn as the plain wall; nothing to cut.

    // ---------- the hall ----------
    const sides = [
      { name: 'sw', a: at(0, 0), b: at(L, 0), s: u => u },
      { name: 'ne', a: at(L, W), b: at(0, W), s: u => L - u },
      { name: 'nw', a: at(0, W), b: at(0, 0), s: v => W - v },
      { name: 'se', a: at(L, 0), b: at(L, W), s: v => v },
    ];
    for (const e of sides) { stone(e.a, e.b, -2.5, .9); bricks(e.a, e.b, .9, EAVES); }
    if (mid) {
      for (const e of sides.slice(0, 2)) {
        const f = frame(e.a, e.b);
        for (let i = 0; i < 6; i++) {
          const s = e.s(2.9 + 4.9 * i);
          sash(f, s, 3.0, 5.9, 1.75, [2, 4]);                     // ground-floor windows
          sash(f, s, 9.2, 13.6, 2.1, [3, 6]);                     // the tall windows of the meeting room
          head(f, s, 13.6, 1.05);
        }
        const door = e.s(14.7);                                    // the side door, a little left of middle
        if (e.name === 'sw') {
          k.wall(flat2(f.P(door - .95, 0, off)), flat2(f.P(door + .95, 0, off)), .9, 3.9, { wall: trim, finish: SURF.PAINT, glass: '#3b2c25', refl: .05, bay: 1.9, floor: 3, win: [.8, .92], recess: .1, bars: [1, 3], fit: false });
          if (near) k.poly([f.P(door - 1.3, 4.0, off), f.P(door + 1.3, 4.0, off), f.P(door, 5.0, off)], trim, SURF.PAINT, f.n);
        }
      }
      // The rear (north-west) end: the same two storeys of windows, five bays across, no door.
      {
        const e = sides[2], f = frame(e.a, e.b);
        for (let i = 0; i < 5; i++) {
          const s = W / 2 + (i - 2) * 4.6;
          sash(f, s, 3.0, 5.9, 1.75, [2, 4]);
          sash(f, s, 9.2, 13.6, 2.1, [3, 6]);
          head(f, s, 13.6, 1.05);
        }
      }
      // Stringcourse between the storeys and the deep modillioned cornice, all the way round.
      const ring = tidy(HALL);
      k.sweep(ring, 8.55, PROFILE.band, trim, { finish: SURF.PAINT });
      k.sweep(ring, 5.95, PROFILE.band, trim, { finish: SURF.PAINT });
      k.sweep(ring, EAVES, [[0, -1.25], [.1, -1.25], [.1, -1.05], [.55, -.95], [.55, -.7], [1.0, -.35], [1.0, .05], [0, .05]], trim, { finish: SURF.PAINT });
    }
    // Low slate roof, hipped at the Park Street end.
    k.pitched(HALL, EAVES, RIDGE, slate, { hip: .85, finish: SURF.SLATE, eaves: 1.0 });
    if (near) {
      for (const [u, v] of [[8, 6.6], [21, 15.6]]) { const [x, z] = at(u, v); k.cyl(x, z, .55, .55, 21.7, 22.9, iron, { seg: 10, metal: true }); }
      for (const [u, v] of [[15, 5.7], [15, 17.6], [6, 17.6]]) k.box(...at(u, v), 1.6, 1.0, 21.4, 22.3, iron, { rot: ROT });
    }

    // ---------- the brick tower ----------
    const tw = [
      { a: at(TU0, TV0), b: at(TU1, TV0), n: 'sw', s: u => u - TU0 },
      { a: at(TU1, TV1), b: at(TU0, TV1), n: 'ne', s: u => TU1 - u },
      { a: at(TU0, TV1), b: at(TU0, TV0), n: 'nw', s: v => TV1 - v },
      { a: at(TU1, TV0), b: at(TU1, TV1), n: 'se', s: v => v - TV0 },
    ];
    for (const e of tw) { stone(e.a, e.b, -2.5, 1.0); bricks(e.a, e.b, 1.0, TOWER); }
    // Cornice under the white stages, a deep entablature that turns the corner.
    k.sweep(tidy(TOWERR), TOWER, [[0, -1.4], [.18, -1.4], [.18, -1.1], [.6, -1.0], [.6, -.7], [1.0, -.4], [1.0, 0], [.3, 0], [.3, .12], [0, .12]], trim, { finish: SURF.PAINT });
    k.cap(tidy(TOWERR.map(p => p)), TOWER + .12, white, SURF.PAINT);
    if (mid) {
      for (const side of ['sw', 'ne']) {
        const e = tw.find(q => q.n === side), f = frame(e.a, e.b), s = f.l / 2;
        // Clock: white surround, black dial, gold numerals read as a ring, two hands.
        const cy = 27.2;
        k.poly([f.P(s - 1.7, cy - 1.7, off), f.P(s + 1.7, cy - 1.7, off), f.P(s + 1.7, cy + 1.7, off), f.P(s - 1.7, cy + 1.7, off)], trim, SURF.PAINT, f.n);
        const fa = f.P(s, cy, off + .02); // dial
        k.poly(Array.from({ length: T(20) }, (_, i) => { const a = i / T(20) * Math.PI * 2, q = f.P(s + Math.cos(a) * 1.3, cy + Math.sin(a) * 1.3, off + .02); return q; }), '#1b1b1d', 0, f.n);
        if (near) {
          k.poly(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2; return f.P(s + Math.cos(a) * 1.0, cy + Math.sin(a) * 1.0, off + .03); }), '#242426', 0, f.n);
          beam(k, fa, f.P(s + .45, cy + .75, off + .05), .07, gold, { metal: true });
          beam(k, fa, f.P(s - .7, cy + .2, off + .05), .07, gold, { metal: true });
        }
        // Tall arched window above the roof, with a brick arch.
        sash(f, s, 17.6, 21.6, 1.7, [2, 5], off);
        head(f, s, 21.6, .85, off);
      }
      // Front: round window with a white surround, the big blind arch holding the tall window, the doorway.
      {
        const e = tw.find(q => q.n === 'se'), f = frame(e.a, e.b), s = f.l / 2;
        const r = 1.35, cy = 27.1, n = T(20);
        k.poly(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return f.P(s + Math.cos(a) * (r + .35), cy + Math.sin(a) * (r + .35), off); }), trim, SURF.PAINT, f.n);
        k.poly(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return f.P(s + Math.cos(a) * r, cy + Math.sin(a) * r, off + .02); }), '#1d2125', 0, f.n);
        // blind arch (darker brick) from 8.5 to the crown at 20
        const rw = 2.7, pts = [f.P(s - rw, 8.5, off), f.P(s + rw, 8.5, off), f.P(s + rw, 17.3, off), ...Array.from({ length: T(10) - 1 }, (_, i) => { const a = (i + 1) / T(10) * Math.PI; return f.P(s + Math.cos(a) * -rw, 17.3 + Math.sin(a) * rw, off); }).reverse(), f.P(s - rw, 17.3, off)];
        const arc10 = Array.from({ length: T(10) + 1 }, (_, i) => f.P(s + Math.cos(i / T(10) * Math.PI) * rw, 17.3 + Math.sin(i / T(10) * Math.PI) * rw, off));
        k.poly([f.P(s - rw, 8.5, off), f.P(s + rw, 8.5, off), ...arc10], shade, SURF.BRICK, f.n);
        sash(f, s, 11.4, 16.6, 2.3, [3, 6], off + .02);
        head(f, s, 16.6, 1.15, off + .02);
        // doorway portico: two columns, a flat canopy, and the steps
        k.wall(flat2(f.P(s - 1.2, 0, off + .02)), flat2(f.P(s + 1.2, 0, off + .02)), 1.0, 5.2, { wall: trim, finish: SURF.PAINT, glass: '#2b2420', refl: .05, bay: 2.4, floor: 4.2, win: [.82, .92], recess: .1, bars: [1, 3], fit: false });
        if (mid) for (const x of [-1.9, 1.9]) { const [px, , pz] = f.P(s + x, 0, 1.0); k.cyl(px, pz, .27, .24, 0, 5.4, trim, { seg: 10, finish: SURF.PAINT }); }
        k.sweep([f.P(s - 2.6, 5.6, 1.2), f.P(s + 2.6, 5.6, 1.2)].map(flat2), 5.6, PROFILE.band, trim, { closed: false, finish: SURF.PAINT });
        const [bx, , bz] = f.P(s, 0, 2.0);
        for (let i = 0; i < 5; i++) { const [sx, , sz] = f.P(s, 0, 1.4 + i * .42 + .3); k.box(sx, sz, 5.4, .9, -2.5, .86 - i * .18, granite, { rot: ROT + Math.PI / 2 * 0 , finish: SURF.GRANITE }); }
      }
    }

    // ---------- the two curved colonnades ----------
    const porch = (cu, cv, au, av, flip) => {
      const n = 8, p = t => at(cu + au * Math.sin(t), cv + (flip ? av : -av) * Math.cos(t));
      const q = t => at(cu + (au - 1.2) * Math.sin(t), cv + (flip ? (av - 1.2) : -(av - 1.2)) * Math.cos(t));   // the brick wall behind the columns
      const outer = Array.from({ length: n + 1 }, (_, i) => p(i / n * Math.PI / 2)), inner = Array.from({ length: n + 1 }, (_, i) => q(i / n * Math.PI / 2));
      const apex = at(cu, cv);
      // Order a segment so its wall faces away from the middle of the porch.
      const face = (a, b) => (-(b[1] - a[1]) * ((a[0] + b[0]) / 2 - apex[0]) + (b[0] - a[0]) * ((a[1] + b[1]) / 2 - apex[1])) > 0 ? [a, b] : [b, a];
      for (let i = 0; i < n; i++) { const [a, b] = face(inner[i], inner[i + 1]); stone(a, b, -2.5, 1.0); bricks(a, b, 1.0, 11.6); }
      const run = face(outer[0], outer[1])[0] === outer[0] ? outer : outer.slice().reverse();
      if (mid) {
        for (const t0 of [.2, .5, .8]) {                             // windows between the columns
          const t = t0 * Math.PI / 2, [A, B] = face(q(t - .12), q(t + .12)), f = frame(A, B), s = f.l / 2;
          sash(f, s, 2.9, 5.7, 1.25, [2, 3]);
          sash(f, s, 6.9, 9.8, 1.25, [2, 3]);
        }
        k.sweep(run, 11.6, [[0, -.95], [.12, -.95], [.12, -.75], [.4, -.65], [.4, -.4], [.75, -.15], [.75, .1], [0, .1]], trim, { closed: false, finish: SURF.PAINT });
        for (let i = 0; i < 4; i++) { const t = i / 3 * Math.PI / 2, [x, z] = p(t); k.cyl(x, z, .42, .36, 0, 10.7, white, { seg: 12, finish: SURF.PAINT }); k.cyl(x, z, .6, .6, -.3, .55, white, { seg: 10, finish: SURF.PAINT }); k.cyl(x, z, .5, .5, 10.7, 11.15, white, { seg: 10, finish: SURF.PAINT }); }
      } else for (let i = 0; i < 4; i++) { const [x, z] = p(i / 3 * Math.PI / 2); k.cyl(x, z, .4, .4, 0, 11.4, white, { seg: 6 }); }
      // Slate cone rising to the tower wall.
      for (let i = 0; i < n; i++) {
        const a = outer[i], b = outer[i + 1], mx = (a[0] + b[0]) / 2 - apex[0], mz = (a[1] + b[1]) / 2 - apex[1];
        k.poly([[a[0], 11.6, a[1]], [b[0], 11.6, b[1]], [apex[0], 15.6, apex[1]]], slate, SURF.SLATE, [mx, 2.6, mz]);
      }
    };
    porch(31.6, TV0, 3, TV0, false);
    porch(31.6, TV1, 3, W - TV1, true);

    // ---------- the white steeple ----------
    const C = at(CU, CV);
    const oct = (R, rot = 0) => Array.from({ length: 8 }, (_, i) => { const a = rot + Math.PI / 8 + i * Math.PI / 4; return at(CU + Math.cos(a) * R, CV + Math.sin(a) * R); });
    const shaft = (ring, y0, y1, c = white) => { const r = tidy(ring); r.forEach((p, i) => { const q = r[(i + 1) % r.length]; paint(p, q, y0, y1, c); }); };
    const sqRing = h => [at(CU - h, CV - h), at(CU + h, CV - h), at(CU + h, CV + h), at(CU - h, CV + h)];
    const faces = [[0, -1], [1, 0], [0, 1], [-1, 0]];       // the four main faces, outward in (u, v)
    // In an octagon whose corners sit at 22.5 degrees, the faces that line up with the belfry are the odd ones.
    const octFace = (R, i) => { const am = (i + 1) * Math.PI / 4, ap = R * Math.cos(Math.PI / 8); return { am, main: i % 2 === 1, g: faceAt(at(CU + Math.cos(am) * ap, CV + Math.sin(am) * ap), dir(Math.cos(am), Math.sin(am)), R * Math.sin(Math.PI / 8)) }; };
    const boxOn = (x, z, w, d, y0, y1, nrm, c = white) => k.box(x, z, w, d, y0, y1, c, { rot: Math.atan2(nrm[0], -nrm[1]), finish: SURF.PAINT });
    // A row of modillion blocks hanging under a cornice, `out` from the wall line of the ring.
    const modillions = (ring, y, out, step) => {
      if (!near) return;
      const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length, cz = ring.reduce((a, p) => a + p[1], 0) / ring.length;
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        let n = [t[1], -t[0]]; if (n[0] * ((a[0] + b[0]) / 2 - cx) + n[1] * ((a[1] + b[1]) / 2 - cz) < 0) n = [-n[0], -n[1]];
        const m = Math.max(2, Math.round(l / step));
        for (let j = 0; j < m; j++) { const s = (j + .5) * l / m; boxOn(a[0] + t[0] * s + n[0] * out, a[1] + t[1] * s + n[1] * out, .2, .3, y, y + .26, n); }
      });
    };
    // A low balustrade round a ring: rails top and bottom, turned balusters between.
    const balustrade = (ring, y, h = .6) => {
      if (!mid) return;
      k.sweep(ring, y + h, [[-.08, -.07], [.08, -.07], [.08, .07], [-.08, .07], [-.08, -.07]], trim, { finish: SURF.PAINT });
      k.sweep(ring, y, [[-.1, 0], [.1, 0], [.1, .1], [-.1, .1], [-.1, 0]], trim, { finish: SURF.PAINT });
      if (!near) { k.sweep(ring, y + .1, [[-.04, 0], [.04, 0], [.04, h - .17], [-.04, h - .17], [-.04, 0]], '#cfcabd', { finish: SURF.PAINT }); return; }
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(2, Math.round(l / .38));
        for (let j = 1; j < m; j++) { const s = j / m; k.cyl(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, .06, .045, y + .1, y + h - .07, white, { seg: 6, finish: SURF.PAINT }); }
      });
    };
    // An urn on a small plinth.
    const urn = (x, z, y, s = 1) => {
      k.box(x, z, .5 * s, .5 * s, y, y + .22 * s, white, { rot: ROT, finish: SURF.PAINT });
      k.cyl(x, z, .2 * s, .2 * s, y + .22 * s, y + .37 * s, white, { seg: 8, finish: SURF.PAINT });
      k.cyl(x, z, .1 * s, .27 * s, y + .37 * s, y + .9 * s, white, { seg: 8, finish: SURF.PAINT, cap: false });
      k.cyl(x, z, .27 * s, .13 * s, y + .9 * s, y + 1.2 * s, white, { seg: 8, finish: SURF.PAINT });
      k.cyl(x, z, .06 * s, .02 * s, y + 1.2 * s, y + 1.6 * s, white, { seg: 5, cap: false });
    };
    // A free-standing Ionic column facing nrm: torus base, fluted-looking shaft, echinus, volute block with scrolls, abacus. y1 is the top of the capital.
    const ionic = (x, z, nrm, r, y0, y1) => {
      const t = [nrm[1], -nrm[0]];
      k.cyl(x, z, r * 1.4, r * 1.3, y0, y0 + .2, white, { seg: T(14), finish: SURF.PAINT });
      k.cyl(x, z, r, r * .84, y0 + .2, y1 - .85, white, { seg: T(14), finish: SURF.PAINT });
      k.cyl(x, z, r * .84, r * .95, y1 - .85, y1 - .72, white, { seg: T(14), finish: SURF.PAINT });
      k.cyl(x, z, r * .95, r * 1.25, y1 - .72, y1 - .5, white, { seg: T(14), finish: SURF.PAINT });
      boxOn(x, z, r * 3.5, r * 2.2, y1 - .5, y1 - .24, nrm);
      boxOn(x, z, r * 3.9, r * 2.5, y1 - .24, y1, nrm);
      if (near) for (const sg of [-1, 1]) {
        const cx = x + t[0] * sg * r * 1.45 + nrm[0] * r * 1.12, cz = z + t[1] * sg * r * 1.45 + nrm[1] * r * 1.12;
        disc(k, cx, y1 - .38, cz, r * .62, nrm, trim, { seg: 14, finish: SURF.PAINT });
        disc(k, cx, y1 - .38, cz, r * .26, nrm, shade2, { seg: 10, finish: SURF.PAINT });
      }
    };
    // Corinthian colonnette on an octagon corner: base, shaft, a flared leafy capital under a square abacus.
    const corinthian = (x, z, ang, r, y0, y1) => {
      k.cyl(x, z, r * 1.45, r * 1.3, y0, y0 + .16, white, { seg: T(10), finish: SURF.PAINT });
      k.cyl(x, z, r, r * .82, y0 + .16, y1 - .55, white, { seg: T(10), finish: SURF.PAINT });
      k.cyl(x, z, r * .85, r * 1.6, y1 - .55, y1 - .12, white, { seg: T(10), finish: SURF.PAINT });
      k.box(x, z, r * 3.6, r * 3.6, y1 - .12, y1, white, { rot: ang, finish: SURF.PAINT });
    };
    // An arched louvre in a face, with a moulded archivolt, jamb strips and a keystone.
    const louvreArch = (g, s, y0, w, rect_, louv = louvre) => {
      const off2 = off + .03, spring = y0 + rect_, hseg = T(12);
      k.poly([g.P(s - w, y0, off), g.P(s + w, y0, off), g.P(s + w, spring, off), g.P(s - w, spring, off)], louv, SURF.PAINT, g.n);
      k.poly([g.P(s - w, spring, off), ...Array.from({ length: hseg + 1 }, (_, i) => g.P(s + Math.cos(Math.PI - i / hseg * Math.PI) * w, spring + Math.sin(i / hseg * Math.PI) * w, off))], louv, SURF.PAINT, g.n);
      const wo = w + .26;
      for (let i = 0; i < hseg; i++) {
        const a0 = Math.PI - i / hseg * Math.PI, a1 = Math.PI - (i + 1) / hseg * Math.PI;
        k.poly([g.P(s + Math.cos(a0) * w, spring + Math.sin(a0) * w, off2), g.P(s + Math.cos(a0) * wo, spring + Math.sin(a0) * wo, off2), g.P(s + Math.cos(a1) * wo, spring + Math.sin(a1) * wo, off2), g.P(s + Math.cos(a1) * w, spring + Math.sin(a1) * w, off2)], white, SURF.PAINT, g.n);
      }
      for (const sg of [-1, 1]) k.poly([g.P(s + sg * w, y0, off2), g.P(s + sg * wo, y0, off2), g.P(s + sg * wo, spring, off2), g.P(s + sg * w, spring, off2)], white, SURF.PAINT, g.n);
      const top = spring + wo;
      k.poly([g.P(s - .13, top - .3, off2 + .02), g.P(s + .13, top - .3, off2 + .02), g.P(s + .18, top + .12, off2 + .02), g.P(s - .18, top + .12, off2 + .02)], white, SURF.PAINT, g.n);
      if (near) for (let i = 0; i < Math.floor(rect_ / .34); i++) { const y = y0 + .2 + i * .34, [x, , z] = g.P(s, y, off + .05); k.box(x, z, w * 2 - .1, .08, y, y + .1, white, { rot: Math.atan2(g.n[0], -g.n[2]), finish: SURF.PAINT }); }
    };
    const shade2 = '#c9c4b6';

    // Stage one: a square belfry. Each face has a louvred arch between a pair of free-standing Ionic columns, a balustrade below, and a pediment on the entablature.
    const sq = (h, y0, y1) => shaft(sqRing(h), y0, y1);
    sq(3.3, TOWER + .1, TOWER + 1.5);
    sq(2.75, TOWER + 1.4, S1);
    k.cap(sqRing(3.3), TOWER + 1.5, white, SURF.PAINT);
    if (mid) {
      for (const [fu, fv] of faces) {
        const nrm = dir(fu, fv), g = faceAt(at(CU + fu * 2.76, CV + fv * 2.76), nrm, 2.75), s = 2.75;
        louvreArch(g, s, TOWER + 2.8, 1.1, 2.3);
        // pilaster strips either side of the arch
        for (const sg of [-1, 1]) k.poly([g.P(s + sg * 1.75, TOWER + 1.6, off), g.P(s + sg * 2.4, TOWER + 1.6, off), g.P(s + sg * 2.4, S1 - .9, off), g.P(s + sg * 1.75, S1 - .9, off)], '#d6d1c4', SURF.PAINT, g.n);
        // the balustrade under the opening
        const y0 = TOWER + 1.7, y1 = TOWER + 2.7;
        k.poly([g.P(.4, y1, .06), g.P(g.l - .4, y1, .06), g.P(g.l - .4, y1 + .12, .06), g.P(.4, y1 + .12, .06)], white, SURF.PAINT, g.n);
        if (near) for (let i = 0; i < 9; i++) { const [x, , z] = g.P(.8 + i * (g.l - 1.6) / 8, y0, .06); k.cyl(x, z, .08, .08, y0, y1, white, { seg: 6, finish: SURF.PAINT }); }
        else k.poly([g.P(.4, y0, .06), g.P(g.l - .4, y0, .06), g.P(g.l - .4, y1, .06), g.P(.4, y1, .06)], '#c9c5ba', SURF.PAINT, g.n);
        // the pair of Ionic columns, on pedestals, and the pilasters behind them at the corners
        for (const sg of [-1, 1]) {
          const [x, , z] = g.P(s + sg * 1.95, 0, .35);
          boxOn(x, z, .95, .95, TOWER + 1.5, TOWER + 3.3, nrm);
          boxOn(x, z, 1.1, 1.1, TOWER + 3.3, TOWER + 3.5, nrm);
          ionic(x, z, nrm, .3, TOWER + 3.5, S1 - .9);
        }
        // pediment on the entablature: raking cornice, a darker tympanum, an oculus
        const base = S1 + .1, hw = 2.7, pl = 3.45, along = [-fv, fu];
        const A = at(CU + fu * pl + along[0] * hw, CV + fv * pl + along[1] * hw), B = at(CU + fu * pl - along[0] * hw, CV + fv * pl - along[1] * hw), M = at(CU + fu * pl, CV + fv * pl);
        k.poly([[A[0], base, A[1]], [B[0], base, B[1]], [M[0], S1P, M[1]]], '#d8d3c6', SURF.PAINT, [nrm[0], 0, nrm[1]]);
        k.poly([[A[0], base, A[1]], [B[0], base, B[1]], [B[0] - nrm[0] * pl, base, B[1] - nrm[1] * pl], [A[0] - nrm[0] * pl, base, A[1] - nrm[1] * pl]], white, SURF.PAINT, [0, 1, 0]);
        if (near) {
          beam(k, [A[0], base + .08, A[1]], [M[0], S1P + .08, M[1]], .26, white, { finish: SURF.PAINT });
          beam(k, [B[0], base + .08, B[1]], [M[0], S1P + .08, M[1]], .26, white, { finish: SURF.PAINT });
          disc(k, M[0] + nrm[0] * .03, base + .78, M[1] + nrm[1] * .03, .33, nrm, '#1d2125');
        }
      }
      // corner pilasters
      for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const [x, z] = at(CU + su * 3.0, CV + sv * 3.0), nrm = dir(su, sv);
        k.box(x, z, .85, .85, TOWER + 1.5, S1 - .9, '#d6d1c4', { rot: ROT, finish: SURF.PAINT });
        k.box(x, z, 1.0, 1.0, TOWER + 1.5, TOWER + 1.85, white, { rot: ROT, finish: SURF.PAINT });
        k.box(x, z, 1.05, 1.05, S1 - 1.15, S1 - .9, white, { rot: ROT, finish: SURF.PAINT });
      }
    }
    modillions(TOWERR, TOWER - 1.0, .38, .6);     // under the tower's own cornice
    // the belfry cornice: deeper, with modillions under it
    k.sweep(sqRing(3.4), S1, [[0, -1.1], [.15, -1.1], [.15, -.85], [.6, -.75], [.6, -.45], [1.05, -.2], [1.05, .1], [0, .1]], trim, { finish: SURF.PAINT });
    k.cap(sqRing(4.45), S1 + .1, white, SURF.PAINT);
    modillions(sqRing(3.4), S1 - .78, .36, .55);
    if (mid) for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) urn(...at(CU + su * 3.95, CV + sv * 3.95), S1 + .1, 1);

    // Stage two: octagonal. A louvred arch with an archivolt on each main face, framed panels on the others, Corinthian colonnettes on the corners.
    const rr = 2.45;
    shaft(oct(rr + .35), S1 + .1, S1 + 1.0);
    shaft(oct(rr), S1 + .9, S2);
    if (mid) {
      for (let i = 0; i < 8; i++) {
        const { main, g } = octFace(rr, i), s = g.l / 2;
        if (main) { louvreArch(g, s, S1 + 1.9, .82, 2.3); continue; }
        k.poly([g.P(s - .8, S1 + 1.7, off), g.P(s + .8, S1 + 1.7, off), g.P(s + .8, S2 - 1.0, off), g.P(s - .8, S2 - 1.0, off)], trim, SURF.PAINT, g.n);
        k.poly([g.P(s - .62, S1 + 1.9, off + .02), g.P(s + .62, S1 + 1.9, off + .02), g.P(s + .62, S2 - 1.2, off + .02), g.P(s - .62, S2 - 1.2, off + .02)], '#d6d1c4', SURF.PAINT, g.n);
      }
      for (let i = 0; i < 8; i++) {
        const a = Math.PI / 8 + i * Math.PI / 4, [x, z] = at(CU + Math.cos(a) * (rr + .06), CV + Math.sin(a) * (rr + .06));
        corinthian(x, z, ROT + a, .24, S1 + 1.0, S2 - .1);
      }
    }
    k.sweep(oct(rr + .05), S2, [[0, -.95], [.14, -.95], [.14, -.72], [.55, -.62], [.55, -.35], [.95, -.15], [.95, .08], [0, .08]], trim, { finish: SURF.PAINT });
    modillions(oct(rr + .05), S2 - .66, .34, .5);
    k.cap(oct(rr + .95), S2 + .08, white, SURF.PAINT);
    balustrade(oct(rr + .6), S2 + .08, .55);
    if (mid) for (let i = 0; i < 4; i++) { const a = (i + .5) * Math.PI / 2; urn(...at(CU + Math.cos(a) * (rr + .7), CV + Math.sin(a) * (rr + .7)), S2 + .08, .85); }

    // Stage three: a smaller octagon with a glazed arched window on each main face and its own colonnettes.
    const r3 = 1.9;
    shaft(oct(r3 + .5), S2 + .1, S2 + .6);
    shaft(oct(r3), S2 + .5, S3);
    if (mid) {
      for (let i = 0; i < 8; i++) {
        const { main, g } = octFace(r3, i), s = g.l / 2;
        if (!main) { k.poly([g.P(s - .5, S2 + 1.1, off), g.P(s + .5, S2 + 1.1, off), g.P(s + .5, S3 - .9, off), g.P(s - .5, S3 - .9, off)], '#d6d1c4', SURF.PAINT, g.n); continue; }
        const w = .62, y0 = S2 + 1.3, sp = y0 + 1.1, n = T(10);
        k.poly([g.P(s - w, y0, off), g.P(s + w, y0, off), g.P(s + w, sp, off), g.P(s - w, sp, off)], glass, 0, g.n);
        k.poly([g.P(s - w, sp, off), ...Array.from({ length: n + 1 }, (_, j) => g.P(s + Math.cos(Math.PI - j / n * Math.PI) * w, sp + Math.sin(j / n * Math.PI) * w, off))], glass, 0, g.n);
        for (let j = 0; j < n; j++) { const a0 = Math.PI - j / n * Math.PI, a1 = Math.PI - (j + 1) / n * Math.PI, wo = w + .2; k.poly([g.P(s + Math.cos(a0) * w, sp + Math.sin(a0) * w, off + .03), g.P(s + Math.cos(a0) * wo, sp + Math.sin(a0) * wo, off + .03), g.P(s + Math.cos(a1) * wo, sp + Math.sin(a1) * wo, off + .03), g.P(s + Math.cos(a1) * w, sp + Math.sin(a1) * w, off + .03)], white, SURF.PAINT, g.n); }
        for (const sg of [-1, 1]) k.poly([g.P(s + sg * w, y0, off + .03), g.P(s + sg * (w + .2), y0, off + .03), g.P(s + sg * (w + .2), sp, off + .03), g.P(s + sg * w, sp, off + .03)], white, SURF.PAINT, g.n);
      }
      for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4, [x, z] = at(CU + Math.cos(a) * (r3 + .05), CV + Math.sin(a) * (r3 + .05)); corinthian(x, z, ROT + a, .16, S2 + .6, S3 - .1); }
    }
    k.sweep(oct(r3 + .05), S3, [[0, -.7], [.12, -.7], [.12, -.5], [.45, -.42], [.45, -.2], [.8, -.05], [.8, .08], [0, .08]], trim, { finish: SURF.PAINT });
    modillions(oct(r3 + .05), S3 - .5, .27, .45);
    k.cap(oct(r3 + .75), S3 + .08, white, SURF.PAINT);
    balustrade(oct(r3 + .4), S3 + .08, .5);
    if (mid && (lod === 0 || !k.mobile)) for (let i = 0; i < 4; i++) { const a = (i + .5) * Math.PI / 2; urn(...at(CU + Math.cos(a) * (r3 + .45), CV + Math.sin(a) * (r3 + .45)), S3 + .08, .7); }

    // Lantern: an octagon with a round clock face on each main face.
    const rl = 1.4;
    shaft(oct(rl), S3 + .05, LANT);
    if (mid) {
      for (let i = 0; i < 8; i++) {
        const { main, g } = octFace(rl, i);
        if (!main) continue;
        const s = g.l / 2, cy = S3 + 1.25, [dx, , dz] = g.P(s, cy, off + .02);
        disc(k, dx, cy, dz, .66, [g.n[0], g.n[2]], trim, { seg: 16, finish: SURF.PAINT });
        disc(k, dx + g.n[0] * .02, cy, dz + g.n[2] * .02, .5, [g.n[0], g.n[2]], '#e2ddd0', { seg: 16, finish: SURF.PAINT });
        if (near) {
          for (let j = 0; j < 12; j++) { const a = j / 12 * Math.PI * 2; beam(k, g.P(s + Math.cos(a) * .36, cy + Math.sin(a) * .36, off + .05), g.P(s + Math.cos(a) * .46, cy + Math.sin(a) * .46, off + .05), .05, iron, { finish: 0 }); }
          beam(k, g.P(s, cy, off + .06), g.P(s + .05, cy + .33, off + .06), .05, iron);
          beam(k, g.P(s, cy, off + .06), g.P(s - .24, cy - .1, off + .06), .05, iron);
        }
      }
      k.sweep(oct(rl + .05), LANT, [[0, -.45], [.1, -.45], [.1, -.28], [.32, -.22], [.32, -.1], [.5, -.03], [.5, .06], [0, .06]], trim, { finish: SURF.PAINT });
    }
    k.cap(oct(rl + .5), LANT + .06, white, SURF.PAINT);
    // The needle: an eight-sided spire, slender from its foot, with a collar partway up, a gilt ball and the weathervane.
    const R0 = 1.0, R1 = .5, R2 = .44, R3 = .1, Y1 = 58.3;
    k.loft(tidy(oct(R0)), LANT + .05, tidy(oct(R1)), Y1, white, SURF.PAINT);
    shaft(oct(R1 + .16), Y1 - .15, Y1 + .4);
    k.cap(oct(R1 + .16), Y1 + .4, white, SURF.PAINT);
    k.loft(tidy(oct(R2)), Y1 + .35, tidy(oct(R3)), SPIRE, white, SURF.PAINT);
    k.cyl(...C, .34, .34, SPIRE - .05, SPIRE + .6, gold, { seg: 10, metal: true });
    k.cyl(...C, .06, .03, SPIRE + .55, SPIRE + 1.3, iron, { seg: 5, metal: true, cap: false });
    if (mid) {
      const d = dir(1, 0);
      beam(k, [C[0] - d[0] * 1.2, SPIRE + 1.2, C[1] - d[1] * 1.2], [C[0] + d[0] * 1.5, SPIRE + 1.2, C[1] + d[1] * 1.5], .1, gold, { metal: true });
      k.poly([[C[0] + d[0] * 1.5, SPIRE + 1.2 - .35, C[1] + d[1] * 1.5], [C[0] + d[0] * 1.5, SPIRE + 1.2 + .35, C[1] + d[1] * 1.5], [C[0] + d[0] * 2.1, SPIRE + 1.2, C[1] + d[1] * 2.1]], gold, 0, [-d[1], 0, d[0]], true);
    }
  },
}];

// ---------- Granary Burying Ground (1660), next door on Tremont Street ----------
// The map has the lot as bare ground with its paths and 21 trees. Here it gets a lawn, the iron fence on its low granite
// wall along Tremont Street, the Egyptian Revival granite gate (1840) and a field of slate headstones. Coordinates are
// common-district metres, read off the map's footpaths (the lot is bounded by them) and the building edges behind it.
const LOT = [[254, -223], [262, -230], [268, -234], [275, -242], [280, -250], [288, -269], [325, -254], [350, -245], [351, -235], [351, -229], [349, -225], [334, -214], [328, -207], [311, -183], [310, -176], [305, -170], [298, -170], [289, -172], [286, -176], [285, -182], [284, -186]];
const LAWN_PATHS = [
  [[249, -230], [254, -223], [284, -186], [285, -180], [286, -176], [289, -172], [298, -170], [305, -170], [310, -176], [311, -183], [328, -207], [335, -202]],
  [[328, -207], [334, -214], [349, -225], [351, -229], [351, -235], [350, -245], [325, -254], [318, -238], [308, -219], [314, -215]],
  [[328, -207], [314, -215], [302, -201], [299, -199], [295, -198], [287, -188], [284, -186]],
  [[288, -269], [325, -254]], [[304, -225], [277, -195]],
  [[280, -250], [295, -238], [302, -230], [304, -225], [304, -222], [308, -219]],
  [[288, -269], [280, -250], [275, -242], [268, -234], [262, -230], [254, -223]],
  [[297, -234], [290, -222], [297, -217]], [[288, -243], [298, -258], [301, -261], [303, -263]],
];
const LOT_TREES = [[297, -174], [304, -179], [282, -185], [300, -190], [315, -195], [297, -195], [307, -200], [322, -204], [312, -210], [330, -212], [336, -220], [320, -219], [280, -222], [342, -227], [347, -232], [326, -245], [294, -249], [282, -258], [290, -262]];
// Along Tremont Street: the fence line, south to north, and the gate in the middle.
const FRONT_S = [[298, -170], [305, -170], [310, -176], [311, -183], [328, -207]];
const FRONT_N = [[328, -207], [334, -214], [349, -225], [351, -229], [351, -235], [350, -245]];
const GATE = [328.5, -207];
const slab = '#70767a', slab2 = '#82827a', slab3 = '#9a968b';

const segDist = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
const nearLine = (p, line, d) => line.some((a, i) => i && segDist(p, line[i - 1], a) < d);
const unit2 = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
// A polyline shortened by d at one end or the other.
const trimEnd = (line, d) => { const a = line[line.length - 2], b = line[line.length - 1], u = unit2(a, b); return [...line.slice(0, -1), [b[0] - u[0] * d, b[1] - u[1] * d]]; };
const fine = line => line.flatMap((b, i) => { if (!i) return [b]; const a = line[i - 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); return Array.from({ length: n }, (_, j) => [a[0] + (b[0] - a[0]) * (j + 1) / n, a[1] + (b[1] - a[1]) * (j + 1) / n]); });
const trimStart = (line, d) => { const a = line[0], b = line[1], u = unit2(a, b); return [[a[0] + u[0] * d, a[1] + u[1] * d], ...line.slice(1)]; };

parkstreet.push({
  name: 'Granary Burying Ground', home: 'common', wide: true, open: true, anchor: [318, -215], height: 8, outline: [LOT], lawn: [LOT], drape: true, error: [.25, 1.2, 5],
  build(k) {
    const lod = k.lod, mid = lod < 2, near = lod === 0 && !k.mobile;

    // ---- headstones: rows running along Tremont Street, facing it, each kept clear of paths and trees ----
    const R = rng(1660), T = [.71, -.71], N = [.71, .71];
    const step = k.mobile ? 2.6 : lod === 0 ? 1.9 : 2.5, keep = lod === 0 ? .42 : .28;
    const rot = Math.atan2(N[0], -N[1]);
    if (mid) for (let b = -64; b <= 64; b += 2.5) for (let a = -112; a <= 112; a += step) {
      const x = 305 + T[0] * a + N[0] * b + (R() - .5) * .5, z = -222 + T[1] * a + N[1] * b + (R() - .5) * .5, p = [x, z], r1 = R(), r2 = R();
      if (r1 > keep || !inside(p, LOT) || LAWN_PATHS.some(l => nearLine(p, l, 1.5)) || LOT_TREES.some(t => Math.hypot(t[0] - x, t[1] - z) < 2.6) || nearLine(p, FRONT_S, 2.2) || nearLine(p, FRONT_N, 2.2)) continue;
      const w = .55 + r2 * .25, h = .6 + R() * .5, c = r2 < .45 ? slab : r2 < .8 ? slab2 : slab3, ang = rot + (R() - .5) * .22;
      k.box(x, z, w, .13, 0, h, c, { rot: ang, finish: SURF.GRANITE });
      if (near) k.box(x, z, w * .8, .16, h, h + .12, c, { rot: ang, finish: SURF.GRANITE });
      if (near && R() < .15) k.box(x + N[0] * .9, z + N[1] * .9, .55, 1.5, 0, .35, slab3, { rot: ang + Math.PI / 2, finish: SURF.GRANITE });   // a table tomb
    }
    // obelisk of the Franklin family, on the middle path
    {
      const [x, z] = [316, -228], h = 6.2, w0 = .9, w1 = .35;
      k.box(x, z, 1.6, 1.6, 0, .6, slab3, { rot, finish: SURF.GRANITE });
      k.loft(rect(x, z, w0, w0, rot), .6, rect(x, z, w1, w1, rot), h, slab3, SURF.GRANITE);
      k.loft(rect(x, z, w1, w1, rot), h, rect(x, z, .02, .02, rot), h + .5, slab3, SURF.GRANITE);
    }
    if (!mid) return;

    // ---- fence along Tremont Street: low granite wall, iron rail and bars, granite posts ----
    const fence = line => {
      k.sweep(fine(line), -.3, [[-.16, 0], [.16, 0], [.16, .85], [-.16, .85], [-.16, 0]], '#8d8982', { finish: SURF.GRANITE, closed: false });
      k.sweep(fine(line), 1.9, [[-.04, -.05], [.04, -.05], [.04, .05], [-.04, .05], [-.04, -.05]], iron, { closed: false, metal: true });
      k.sweep(fine(line), .95, [[-.04, -.05], [.04, -.05], [.04, .05], [-.04, .05], [-.04, -.05]], iron, { closed: false, metal: true });
      if (!k.mobile || lod === 0) line.forEach((a, i) => {
        if (!i) return;
        const b = line[i - 1], l = Math.hypot(a[0] - b[0], a[1] - b[1]), u = unit2(b, a), m = Math.floor(l / (near ? .42 : 1.2));
        for (let j = 0; j <= m; j++) { const s = j * l / (m || 1); k.box(b[0] + u[0] * s, b[1] + u[1] * s, .06, .06, .55, 1.9, iron, { rot: Math.atan2(u[0], -u[1]), metal: true }); }
        const n = Math.max(1, Math.round(l / 4.5));
        for (let j = 0; j <= n; j++) { const s = j * l / n; k.box(b[0] + u[0] * s, b[1] + u[1] * s, .4, .4, .55, 2.1, '#8d8982', { rot: Math.atan2(u[0], -u[1]), finish: SURF.GRANITE }); }
      });
    };
    fence(trimEnd(FRONT_S, 4.6));
    fence(trimStart(FRONT_N, 4.6));
  },
});

parkstreet.push({
  name: 'Granary Burying Ground gate', home: 'common', bare: true, open: true, anchor: GATE, height: 7, outline: [rect(...GATE, 9.6, 3, Math.PI / 4)], error: [.12, .7, 3],
  build(k) {
    const near = k.lod === 0 && !k.mobile;
    const dA = unit2(FRONT_S[FRONT_S.length - 2], FRONT_S[FRONT_S.length - 1]), dB = unit2(FRONT_N[0], FRONT_N[1]);
    const pylon = (x, z, d) => {
      const rt = Math.atan2(d[1], d[0]), n = [-d[1], d[0]];
      k.loft(rect(x, z, 2.7, 2.2, rt), -1.4, rect(x, z, 2.1, 1.7, rt), 5.9, '#8a867e', SURF.GRANITE);
      k.loft(rect(x, z, 2.2, 1.8, rt), 5.9, rect(x, z, 3.1, 2.5, rt), 6.5, '#8a867e', SURF.GRANITE);   // the flared cavetto cornice
      k.box(x, z, 3.2, 2.6, 6.5, 6.75, '#8a867e', { rot: rt, finish: SURF.GRANITE });
      if (near) { k.box(x + n[0] * 1.15, z + n[1] * 1.15, 1.3, .08, 1.6, 5.0, '#7a766f', { rot: rt, finish: SURF.GRANITE }); }
    };
    const PA = [GATE[0] - dA[0] * 3.4, GATE[1] - dA[1] * 3.4], PB = [GATE[0] + dB[0] * 3.4, GATE[1] + dB[1] * 3.4];
    pylon(PA[0], PA[1], dA); pylon(PB[0], PB[1], dB);
    const GD = unit2(PA, PB), gl = Math.hypot(PB[0] - PA[0], PB[1] - PA[1]), grot = Math.atan2(GD[1], GD[0]);
    k.box((PA[0] + PB[0]) / 2, (PA[1] + PB[1]) / 2, gl - 1.9, 1.4, 5.0, 5.95, '#8a867e', { rot: grot, finish: SURF.GRANITE });       // the lintel with its cornice
    k.box((PA[0] + PB[0]) / 2, (PA[1] + PB[1]) / 2, gl - 1.3, 1.8, 5.95, 6.4, '#8a867e', { rot: grot, finish: SURF.GRANITE });
    {
      const m = near ? Math.floor((gl - 2.6) / .22) : 8;
      for (let j = 0; j <= m; j++) { const s = 1.3 + j * (gl - 2.6) / m; k.box(PA[0] + GD[0] * s, PA[1] + GD[1] * s, .06, .06, .4, 5.0, iron, { rot: grot, metal: true }); }
      k.box((PA[0] + PB[0]) / 2, (PA[1] + PB[1]) / 2, gl - 2.6, .1, 2.4, 2.5, iron, { rot: grot, metal: true });
    }
  },
});

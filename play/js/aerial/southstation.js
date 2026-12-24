import { SURF, PROFILE, tidy, inside, disc, arch, arc } from './kit.js';

// South Station headhouse (Shepley, Rutan & Coolidge, 1899) and the platforms behind it.
// Sources: Wikipedia "South Station" (granite Classical Revival front curving round Dewey Square,
// unfluted Ionic columns above the arched doorways, a third-floor balustrade, hand-wound clock with a
// 12 ft / 3.7 m face, a stone eagle 8 ft / 2.4 m wide over it, 13 tracks on 6 island platforms + 1 side
// platform; the train shed was taken down in 1930). Footprints: docs/duet/footprints.json.
// Heights: the map gives 21.3 m to the roof; no published figure found, so storeys are estimated from
// photos (two-storey rusticated base 9 m, colonnade 9-18 m, attic to 21.3 m, clock attic and eagle above).
// Google Earth view Tylers_205624: pale stone front, low flat roofs and open tracks behind.
const HEAD = [[268.2, -286.6], [287.5, -278.9], [307.4, -328.2], [331.5, -335.9], [372.6, -305.5], [386.0, -324.4], [382.2, -327.0], [381.8, -326.6], [354.8, -345.6], [355.2, -346.1], [343.2, -354.8], [342.8, -354.1], [340.5, -355.9], [334.9, -358.7], [331.7, -359.9], [328.7, -360.4], [328.9, -361.3], [325.9, -361.9], [325.8, -360.9], [323.0, -361.3], [318.3, -361.2], [314.8, -360.8], [307.1, -359.1], [300.3, -355.9], [297.2, -354.2], [295.5, -352.9], [294.8, -353.8], [292.0, -351.4], [292.4, -351.0], [291.6, -350.4], [291.8, -350.0], [287.4, -344.4], [286.3, -342.5], [284.8, -338.8], [284.1, -339.0], [278.6, -324.4], [279.0, -324.2], [278.2, -322.4], [278.6, -322.2], [268.1, -294.4], [267.7, -294.6], [267.3, -293.7], [266.8, -293.8], [266.3, -292.0], [266.0, -290.1], [266.5, -287.9]];
// The curved front is a circle round C (fitted to the mapped corner): radius R from -155 to -54 degrees.
const C = [319.9, -322.2], R = 39.5, D = Math.PI / 180, A0 = -150 * D, A1 = -58 * D, MID = -106 * D;
const polar = p => [Math.atan2(p[1] - C[1], p[0] - C[0]), Math.hypot(p[0] - C[0], p[1] - C[1])];
const curved = p => { const [a, r] = polar(p); return a > -156 * D && a < -53 * D && Math.abs(r - R) < 1.6; };
const pull = (p, d) => { const [a, r] = polar(p); return [C[0] + Math.cos(a) * (r - d), C[1] + Math.sin(a) * (r - d)]; };
const at = (a, r = R) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r], out = a => [Math.cos(a), Math.sin(a)];
const ring = tidy(HEAD), deep = ring.map(p => curved(p) ? pull(p, 2.4) : p);
const granite = '#cbc3b1', trim = '#ddd6c6', shade = '#a69e8d', dark = '#1e2226', roofing = '#8a8780';
const BASE = 9, COLS = 18, ROOF = 21.3, TOP = 28.8;
const stone = (floor, win) => ({ wall: granite, finish: SURF.GRANITE, glass: '#2c353e', refl: .25, bay: 3.4, floor, win, recess: .4, bars: [1, 1] });

// The platform yard behind it, cut off where the bus terminal deck begins (about z -195).
const YARD = [[231.5, -195], [234.5, -203.6], [239.6, -202.1], [250.6, -231.6], [245.3, -233.7], [252.6, -253.7], [250.9, -254.3], [264.0, -289.2], [264.8, -288.9], [268.2, -286.6], [287.5, -278.9], [307.4, -328.2], [331.5, -335.9], [372.6, -305.5], [352.7, -299.4], [351.6, -300.9], [337.3, -311.4], [331.3, -312.6], [324.5, -312.1], [318.2, -309.1], [313.3, -305.3], [307.3, -288.7], [315.2, -263.6], [335.4, -249.4], [341.5, -246.6], [343.5, -246.4], [345.5, -247.2], [347.4, -248.4], [348.7, -249.7], [353.9, -262.1], [366.2, -257.7], [358.3, -237.7], [365.4, -235.3], [354.8, -207.1], [350.5, -195]];
// The concourse: glass-roofed hall between the headhouse, the new tower and the platform ends.
const HALL = [[258.7, -275], [264.0, -289.2], [264.8, -288.9], [268.2, -286.6], [287.5, -278.9], [307.4, -328.2], [331.5, -335.9], [372.6, -305.5], [352.7, -299.4], [351.6, -300.9], [337.3, -311.4], [331.3, -312.6], [324.5, -312.1], [318.2, -309.1], [313.3, -305.3], [307.3, -288.7], [303.0, -275]];
const U = [-.287, .958], V = [.958, .287];                 // along the tracks (south-south-west) and across them
const O = [264.0, -289.2];                                   // west corner of the yard
const yard = tidy(YARD), hall = tidy(HALL), lid = hall.map(p => [p[0] + (300 - p[0]) * .08, p[1] + (-300 - p[1]) * .08]);

const edgesOf = r => r.map((p, i) => {
  const q = r[(i + 1) % r.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-u[1], u[0]];
  return { p, q, L, u, n: n[0] * (p[0] - C[0]) + n[1] * (p[1] - C[1]) > 0 ? n : [u[1], -u[0]] };
});

export const southstation = [{
  name: 'South Station', home: 'chinatown', anchor: at(MID), height: TOP, outline: [HEAD],
  build(k) {
    const near = k.lod === 0, mid = k.lod < 2;
    // Base, recessed colonnade storey on the curve, attic.
    const base = stone(4.5, [.42, .5]), plain = { ...base, blank: true, finish: SURF.ASHLAR };
    k.prism(ring, 0, BASE, (i, p, q) => near && curved(p) && curved(q) ? plain : base, false);
    k.prism(mid ? deep : ring, BASE, COLS, stone(4.5, [.5, .62]), false);
    k.prism(ring, COLS, ROOF, stone(3.3, [.4, .45]), { floor: roofing, wall: granite, height: 1.1, finish: SURF.GRANITE, coping: trim });
    if (mid) {
      for (let i = 0; i < ring.length; i++) {                // ledge over the base and soffit under the entablature
        const j = (i + 1) % ring.length, p = ring[i], q = ring[j];
        if (!curved(p) || !curved(q)) continue;
        const P = (r, y) => [r[0], y, r[1]];
        k.poly([P(p, BASE), P(q, BASE), P(deep[j], BASE), P(deep[i], BASE)], shade, SURF.GRANITE, [0, 1, 0]);
        k.poly([P(p, COLS), P(q, COLS), P(deep[j], COLS), P(deep[i], COLS)], shade, SURF.GRANITE, [0, -1, 0]);
      }
      k.sweep(ring, ROOF, PROFILE.cornice, trim, { finish: SURF.GRANITE });
      k.sweep(ring, COLS + .6, PROFILE.band, trim, { finish: SURF.GRANITE });
      k.sweep(ring, BASE, PROFILE.band, trim, { finish: SURF.GRANITE });
      if (!near) k.sweep(ring, 4.6, PROFILE.band, shade, { finish: SURF.GRANITE });
      // Unfluted Ionic columns across the curve, a balustrade between their feet.
      const n = 14;
      for (let i = 0; i <= n; i++) {
        const a = A0 + (A1 - A0) * i / n, [x, z] = at(a, R - 1.05);
        k.box(x, z, 1.5, 1.5, BASE, BASE + .7, trim, { rot: a });
        k.cyl(x, z, .62, .54, BASE + .7, COLS - .7, granite, { seg: 12, finish: SURF.GRANITE });
        k.box(x, z, 1.6, 1.25, COLS - .7, COLS, trim, { rot: a + Math.PI / 2 });
      }
      const rail = arc(C, R - 1.05, A0, A1, near ? 28 : 10);
      k.sweep(rail, BASE + 1.05, [[-.15, -1.05], [.15, -1.05], [.15, 0], [-.15, 0]], trim, { closed: false });
      k.sweep(rail, BASE + 1.15, [[-.25, -.1], [.25, -.1], [.25, .1], [-.25, .1]], trim, { closed: false });
    }
    // Clock attic at the middle of the curve, the clock, and the eagle on top.
    const n = out(MID), t = MID + Math.PI / 2, [cx, cz] = at(MID, R - 2.6), [fx, fz] = at(MID, R - .55);
    k.box(cx, cz, 12, 4.2, ROOF, 25.6, granite, { rot: t, finish: SURF.GRANITE });
    k.box(cx, cz, 13, 4.6, 25.6, 26.4, trim, { rot: t, finish: SURF.GRANITE });
    k.box(cx, cz, 6, 3.4, 26.4, 27, trim, { rot: t, finish: SURF.GRANITE });
    disc(k, fx + n[0] * .04, 23.4, fz + n[1] * .04, 2.2, n, '#3b3730', { seg: 28 });
    disc(k, fx + n[0] * .1, 23.4, fz + n[1] * .1, 1.83, n, '#ece6d3', { seg: 28 });
    if (mid) {
      const T = [n[1], -n[0]], hand = (len, wid, ang) => {      // clock hands, ten past ten
        const s = [Math.sin(ang), Math.cos(ang)], q = (u, v) => [fx + n[0] * .16 + T[0] * (s[0] * v + s[1] * u), 23.4 + s[1] * v - s[0] * u, fz + n[1] * .16 + T[1] * (s[0] * v + s[1] * u)];
        k.poly([q(-wid, -.2), q(wid, -.2), q(wid * .4, len), q(-wid * .4, len)], '#25221d', 0, [n[0], 0, n[1]]);
      };
      hand(1.15, .09, -.52); hand(1.6, .06, 1.05);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = fx + n[0] * .14 + T[0] * Math.sin(a) * 1.6, z = fz + n[1] * .14 + T[1] * Math.sin(a) * 1.6; k.box(x, z, .14, .08, 23.4 + Math.cos(a) * 1.6 - .12, 23.4 + Math.cos(a) * 1.6 + .12, '#25221d', { rot: t }); }
    }
    // The eagle: body, raised half-open wings 2.4 m across, head turned out over the square.
    const [ex, ez] = at(MID, R - 2.2), E = (u, y, v) => [ex + Math.cos(t) * u + n[0] * v, y, ez + Math.sin(t) * u + n[1] * v];
    k.box(ex, ez, .7, .9, 27, 28, shade, { rot: t, finish: SURF.GRANITE });
    for (const s of [-1, 1]) k.poly([E(s * .3, 27.3, 0), E(s * 1.22, 27.6, -.2), E(s * 1.1, TOP, -.35), E(s * .35, 28.1, -.1)], shade, SURF.GRANITE, [n[0], 0, n[1]]);
    if (mid) k.box(ex + n[0] * .35, ez + n[1] * .35, .32, .4, 27.9, 28.35, shade, { rot: t });
    if (!near) return;
    // Arched doorways in the entrance bay, arched windows along the rest of the curve, steps to the square.
    const gaps = new Map(), opening = (e, s, w, h, foot, out, sill, glass) => {
      gaps.set(e.p, [...gaps.get(e.p) || [], [s - w / 2 + .05, s + w / 2 - .05]]);
      const P = d => [e.p[0] + e.u[0] * s + e.n[0] * d, e.p[1] + e.u[1] * s + e.n[1] * d], [u, v] = P(.02), [x, z] = P(.05);
      arch(k, u, sill, v, w, h, e.n, trim, { rim: .3, foot, out }); arch(k, x, sill + foot, z, w - .6, h - foot - .3, e.n, glass);
      const a = P(.04).map((c, i) => c - e.u[i] * .7), b = P(.04).map((c, i) => c + e.u[i] * .7);
      k.wall(...(e.u[0] * e.n[1] - e.u[1] * e.n[0] > 0 ? [a, b] : [b, a]), 7, 8.4, { wall: trim, finish: SURF.GRANITE, glass: '#2c353e', refl: .25, bay: 1.4, floor: 1.4, win: [.76, .76], recess: .12, bars: [1, 1] });
    };
    const bent = edgesOf(ring).filter(e => curved(e.p) && curved(e.q) && e.L > 2.95), spot = p => bent.map(e => { const s = (p[0] - e.p[0]) * e.u[0] + (p[1] - e.p[1]) * e.u[1], t = Math.max(1.92, Math.min(e.L - 1.92, s)); return { e, s: t, off: Math.abs(s - t) + Math.abs((p[0] - e.p[0]) * e.n[0] + (p[1] - e.p[1]) * e.n[1]) }; }).sort((a, b) => a.off - b.off)[0];
    const doors = new Map();
    for (let i = -1; i <= 1; i++) {
      const a = MID + i * 4 / R, { e, s } = spot(at(a));
      doors.set(e, Math.max(s, doors.get(e) || 0)); opening(e, s, 3.8, 6.3, .04, .32, .45, dark);
      for (let s = 0; s < 3; s++) k.prism(arc(C, R + 2.2 - s * .7, a - 2 / R, a + 2 / R, 3).concat(arc(C, R - .9, a + 2 / R, a - 2 / R, 3)), 0, .15 * (s + 1), trim, trim);
    }
    for (const e of bent) { const from = doors.has(e) ? doors.get(e) + 1.92 : 0, room = e.L - from, n = from ? Math.floor(room / 3.2) : Math.max(1, Math.round(room / 3.7)); for (let i = 0; i < n; i++) opening(e, from + room * (i + .5) / n, 2.8, 5.1, .2, .26, 1.2, '#2c353e'); }
    const course = p => k.sweep(p, 4.6, PROFILE.band, shade, { finish: SURF.GRANITE, closed: false });
    let run = [];
    for (const e of [...edgesOf(ring), null]) {
      if (!e) { run.push(ring[0]); course(run); break; }
      run.push(e.p);
      for (const [from, to] of (gaps.get(e.p) || []).sort((a, b) => a[0] - b[0])) { const P = s => [e.p[0] + e.u[0] * s, e.p[1] + e.u[1] * s]; if (from > .06) course([...run, P(from)]); run = [P(to)]; }
    }
  },
}, {
  // Takes away only the map's one big 21 m block over the tracks (its middle is at 292.7, -263.8);
  // the bus terminal deck and the new tower stay as mapped.
  name: 'South Station platforms', home: 'chinatown', height: 12.4, outline: [[[286, -270], [300, -270], [300, -257], [286, -257]]], open: true, error: [.2, 1, 3.5],
  build(k) {
    k.cap(yard, .04, '#4a4640', SURF.GRAVEL);
    // Concourse: glass walls under a flat, lightly raised glass roof.
    k.prism(hall, 0, 11, { wall: '#9ea4a6', glass: '#55646c', refl: .5, bay: 3, floor: 5.5, win: [.85, .85], recess: .1, bars: [2, 1], metal: .6 }, false);
    k.prism(hall, 11, 11.6, '#c9ccc9', false);
    if (k.lod < 2) { k.loft(hall, 11.6, lid, 12.4, '#8fa3a8', 0, true); k.cap(lid, 12.4, '#7f9298'); } else k.cap(hall, 11.6, '#7f9298');
    // Seven platforms with their canopies, two tracks between each pair, laid out from the west corner.
    const line = t => {                                        // longest stretch of a line inside the yard and clear of the hall
      let best = null, run = null;
      for (let s = -20; s <= 130; s += 1) {
        const p = [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];
        if (inside(p, yard) && !inside(p, hall)) { run ??= [s, s]; run[1] = s; if (!best || run[1] - run[0] > best[1] - best[0]) best = [...run]; } else run = null;
      }
      return best && best[1] - best[0] > 12 ? best : null;
    };
    const strip = (t, w, [s0, s1]) => [[s0, t - w / 2], [s1, t - w / 2], [s1, t + w / 2], [s0, t + w / 2]].map(([s, v]) => [O[0] + U[0] * s + V[0] * v, O[1] + U[1] * s + V[1] * v]);
    let t = 3;
    for (let i = 0; i < 7; i++) {
      const w = i ? 9 : 6, s = line(t + w / 2);
      if (s) {
        const top = i ? 1.1 : .9;
        k.prism(strip(t + w / 2, w, s), 0, top, '#8c877e', '#a7a297');
        k.prism(strip(t + w / 2, w - 2, [s[0] + 2, s[1] - 2]), 4.6, 5.1, '#5c6266', '#d2d4d0');
        if (k.lod < 2) for (let q = s[0] + 4; q < s[1] - 2; q += 9) k.cyl(O[0] + U[0] * q + V[0] * (t + w / 2), O[1] + U[1] * q + V[1] * (t + w / 2), .14, .14, top, 4.6, '#4f5659', { seg: 6, metal: true });
      }
      t += w;
      if (i < 6) for (const tr of [0, 1]) {                    // two tracks after each island platform
        const c = t + 2.25 + tr * 4.5, r = line(c);
        if (r && k.lod < 2) k.prism(strip(c, 2.6, r), .04, .16, '#5a5249', false);
        if (r && k.lod === 0) for (const e of [-.72, .72]) k.prism(strip(c + e, .08, r), .16, .3, '#6d6a66', '#8e8b86');
      }
      if (i < 6) t += 9;
    }
  },
}];

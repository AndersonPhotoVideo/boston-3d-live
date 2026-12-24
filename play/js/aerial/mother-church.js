import { SURF, PROFILE, arch, disc, arc, rect, circle, inset, tidy } from './kit.js';

// The First Church of Christ, Scientist: the Mother Church Extension (Solon S. Beman, 1906) and the Original Church
// (Franklin Welch, 1894) beside the Christian Science Plaza.
//
// Footprints are the OpenStreetMap parts in landmarks-data.js checked against the MassGIS 2025 overhead photograph
// (_tools/topdown.py backbay -735 455 110): an extension block 35 x 34.5 m with a half-round apse on the north and on
// the south, four corner pavilions, and on the WEST (the Massachusetts Avenue lawn) the round portico of nine Corinthian
// columns, centred 24 m west of the dome. The 1894 church sits on the east flank with its bell tower facing the pool.
// (The earlier model put the portico on the south side, where the small south dome is; the OSM wedge south of the block
// is paving, not building.)
//
// Heights are read off the straight-on photograph "Looking across the Reflecting Pool toward the Mother Church"
// (dome and tower 14 px a metre at the dome, tower width 7 m = 130 px): bell tower 34 m to the spire tip, drum cornice 41.4 m,
// dome crown 51.7 m, lantern tip 61 m (the photograph gives dome/tower pixel ratio 1.41 at the camera's depths; the published figure is 224 ft / 68 m, which the photograph does not support, so 61 is held and is the one number worth a surveyor).
const PI = Math.PI;
const lime = '#cbb690', limeLit = '#d3c0a0', limeDark = '#b9a47f', granite = '#8d8a84', graniteHi = '#9b978f', lead = '#8c9298', slate = '#464c55',
  copper = '#6d8c7b', dark = '#232a2f', cream = '#d6cdbb';
const C = [-734, 453.8];                       // the dome's axis
const BLOCK = rect(-734, 453.25, 35, 34.5);    // extension block, x -751.5..-716.5, z 436..470.5
const NA = [-734, 436.0], SA = [-734, 470.5], APSE = 10.4;
const PC = [-758.0, 454.3], PR = 12.9;         // portico: centre of the round porch, column radius
const CHURCH = rect(-704.7, 453, 15.5, 24), LINK = rect(-714.6, 453, 4.4, 24);
const TOWER = [-693.4, 453.1], TURRET = [-689.4, 453.2];
const Y_WING = 22, Y_ATTIC = 30, Y_DRUM = 41.4, Y_CROWN = 51.7, Y_TIP = 64.6;
const apseRing = (c, north) => [...arc(c, APSE, north ? 2 * PI : PI, north ? PI : 0, 14)];
const colAt = k => PC.map((v, i) => v), unit = a => [Math.cos(a), Math.sin(a)];
const porchPoint = (th, R) => [PC[0] - Math.cos(th) * R, PC[1] + Math.sin(th) * R];

// Posts and rail along a line, or a plain band when far away.
function rail(k, pts, y, h, colour, closed = true, every = .8) {
  if (k.lod > 1) return;
  if (k.lod === 0) {
    const n = pts.length, m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.max(1, Math.round(L / every)), rot = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let j = 0; j < c; j++) { const t = (j + .5) / c; k.box(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, .24, .24, y, y + h, colour, { rot }); }
    }
    k.sweep(pts, y + h, [[.18, -.1], [.18, .1], [-.18, .1], [-.18, -.1]], colour, { closed });
  } else k.sweep(pts, y, [[0, 0], [.18, 0], [.18, h], [0, h]], colour, { closed });
}

// A dome built from gores with a raised rib between each pair, the way the Extension's shell is ribbed.
function ribbed(k, [cx, cz], r, y0, h, gores, panel, rib) {
  if (k.lod > 1) { k.dome(cx, cz, r, y0, h, panel, { seg: 24, rings: 6 }); return; }
  const n = k.lod ? Math.round(gores / 2) : gores, R = k.lod ? 5 : 8, up = (a, f, e) => [cx + Math.cos(a) * (r * Math.cos(f) + e * Math.cos(f)), y0 + h * Math.sin(f) + e * Math.sin(f), cz + Math.sin(a) * (r * Math.cos(f) + e * Math.cos(f))];
  for (let i = 0; i < n; i++) {
    const cuts = k.lod ? [0, 1] : [0, .09, .91, 1];
    for (let s = 0; s < cuts.length - 1; s++) {
      const a0 = (i + cuts[s]) / n * 2 * PI, a1 = (i + cuts[s + 1]) / n * 2 * PI, am = (a0 + a1) / 2, edge = !k.lod && s !== 1;
      for (let j = 0; j < R; j++) {
        const f0 = j / R * PI / 2, f1 = (j + 1) / R * PI / 2, fm = (f0 + f1) / 2, nn = [Math.cos(am) * Math.cos(fm) / r, Math.sin(fm) / h, Math.sin(am) * Math.cos(fm) / r];
        const e = edge ? Math.max(.07, r * .006) : 0, P = (a, f) => up(a, f, e);
        k.poly([P(a0, f0), P(a1, f0), P(a1, f1), P(a0, f1)], edge ? rib : (j % 2 ? panel : '#cfb689'), SURF.NONE, nn);
      }
    }
  }
}

// Arched windows at stations on a wall a -> b (outward normal (-dz, dx)).
function arches(k, a, b, stations, y0, w, h, colour = dark) {
  if (k.lod > 0) return;
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = [-dz / L, dx / L];
  for (const t of stations) arch(k, a[0] + dx * t / L + n[0] * .08, y0, a[1] + dz * t / L + n[1] * .08, w, h, n, colour);
}

export const motherChurch = [{
  name: 'First Church of Christ, Scientist', home: 'backbay', height: Y_TIP, wide: true, replaces: 'first-church-christ-scientist', error: [.12, .6, 2.5],
  outline: [BLOCK, apseRing(NA, true).concat([[NA[0] + APSE, NA[1]]]), apseRing(SA, false), circle(PC[0], PC[1], PR + .9, 24), CHURCH, LINK, rect(...TOWER, 7.4, 7.4), circle(...TURRET, 3.5, 12)],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0;
    const stone = { wall: lime, finish: SURF.ASHLAR, blank: true }, stoneL = { wall: limeLit, finish: SURF.ASHLAR, blank: true }, gran = { wall: granite, finish: SURF.RUSTIC, blank: true };

    // ---------- the Extension: block, water table, string courses, cornice ----------
    k.prism(BLOCK, 0, Y_WING, stone, false);
    k.prism(inset(BLOCK, -.3), 0, 2.4, { wall: granite, finish: SURF.GRANITE, blank: true }, granite);
    k.cap(BLOCK, Y_WING, lead);
    if (mid) { k.sweep(BLOCK, 7.4, PROFILE.band, limeDark, { finish: SURF.ASHLAR }); k.sweep(BLOCK, 14.6, PROFILE.band, limeDark, { finish: SURF.ASHLAR }); k.sweep(BLOCK, Y_WING, PROFILE.grand, limeLit, { finish: SURF.ASHLAR }); }
    rail(k, inset(BLOCK, .7), Y_WING, 1.15, limeLit);
    // Arched windows in two rows on the long walls, kept clear of the apses and the portico.
    const t = tidy(BLOCK);
    for (let i = 0; i < 4; i++) {
      const a = t[i], b = t[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), horizontal = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
      const st = [];
      for (let s = 8.5; s < L - 8; s += 3.9) {
        const m = [a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L];
        if (horizontal ? Math.abs(m[0] - C[0]) > APSE + 1.6 : (m[0] > -730 ? Math.abs(m[1] - 453.5) < 9 : Math.abs(m[1] - PC[1]) > PR + 2)) st.push(s);
      }
      arches(k, a, b, st, 4.2, 1.5, 4.6); arches(k, a, b, st, 11.2, 1.7, 5.6);
    }

    // ---------- corner pavilions: arcaded top stage, cornice, low lead hip ----------
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = -734 + sx * 14.0, z = 453.25 + sz * 14.3, ring = rect(x, z, 8.2, 8.2);
      k.prism(ring, 0, 27.4, stone, false);
      if (mid) { k.sweep(ring, 27.4, PROFILE.grand, limeLit, { finish: SURF.ASHLAR }); k.sweep(ring, 18, PROFILE.band, limeDark, { finish: SURF.ASHLAR }); }
      k.pyramid(inset(ring, .2), 27.4, 29.6, lead);
      const rr = tidy(ring);
      for (let i = 0; i < 4; i++) {
        const a = rr[i], b = rr[(i + 1) % 4], nrm = [-(b[1] - a[1]) / 8.2, (b[0] - a[0]) / 8.2];
        if (nrm[0] * sx > .5 || nrm[1] * sz > .5) arches(k, a, b, [1.6, 2.9, 4.1, 5.4, 6.6], 19.4, 1.0, 4.4);
      }
    }

    // ---------- attic and the gabled arms ----------
    const attic = rect(-734, 453.4, 29, 28.5);
    k.prism(attic, Y_WING, Y_ATTIC, stoneL, false);
    k.cap(attic, Y_ATTIC, lead);
    if (mid) k.sweep(attic, Y_ATTIC, PROFILE.grand, limeLit, { finish: SURF.ASHLAR });
    rail(k, inset(attic, .7), Y_ATTIC, 1.15, limeLit);
    for (const [cx, face] of [[-739, -1], [-729, 1]]) {
      const g = rect(cx, 453.5, 26, 23);
      k.pitched(g, Y_WING, 28.2, lead, { hip: 0, finish: SURF.NONE, gable: lime, gableFinish: SURF.ASHLAR, eaves: .5 });
      if (near) {
        const gx = cx + face * 13.05;
        disc(k, gx, 24.6, 453.5, 1.7, [face, 0], dark);
        disc(k, gx + face * .02, 24.6, 453.5, 2.15, [face, 0], limeDark);
      }
    }

    // ---------- drum: sixteen bays of an arched window between paired columns, then the ribbed dome and its lantern ----------
    const NB = 16;
    k.cyl(C[0], C[1], 13.2, 13.2, Y_ATTIC, 34.6, lime, { seg: 48, finish: SURF.ASHLAR, cap: false });
    k.cyl(C[0], C[1], 13.45, 13.45, 34.4, 35.1, limeDark, { seg: 48 });
    k.cyl(C[0], C[1], 13.2, 13.2, 35.1, 40.1, lime, { seg: 48, finish: SURF.ASHLAR, cap: false });
    if (near) for (let i = 0; i < NB; i++) {
      const a = (i + .5) / NB * 2 * PI, u = unit(a);
      arch(k, C[0] + u[0] * 13.28, 35.6, C[1] + u[1] * 13.28, 1.5, 4.0, u, dark);
      for (const d of [-.145, -.1, .1, .145]) { const v = unit(a + d); k.cyl(C[0] + v[0] * 13.45, C[1] + v[1] * 13.45, .2, .2, 35.7, 39.2, limeLit, { seg: 6 }); }
      const e = unit(a + PI / NB);
      k.box(C[0] + e[0] * 13.35, C[1] + e[1] * 13.35, .9, .5, 35.3, 40.1, limeLit, { rot: a + PI / NB + PI / 2 });
      disc(k, C[0] + e[0] * 13.62, 39.3, C[1] + e[1] * 13.62, .42, e, limeDark);
    } else if (mid) k.cyl(C[0], C[1], 13.28, 13.28, 35.6, 39.7, '#3b3a36', { seg: 48, cap: false });
    k.cyl(C[0], C[1], 14.0, 14.0, 40.1, 41.4, limeLit, { seg: 48 });
    rail(k, circle(C[0], C[1], 13.5, 48), Y_DRUM, 1.25, limeLit);
    ribbed(k, C, 13.0, Y_DRUM + 1.25, 9.0, NB, '#c7aa7e', '#d8c49e');
    // lantern: plinth and cornice, eight pairs of columns round a dark core, entablature and balustrade, a small ribbed dome and a finial
    k.cyl(C[0], C[1], 3.6, 3.6, Y_CROWN, 53.0, limeLit, { seg: 24 });
    k.cyl(C[0], C[1], 4.0, 4.0, 53.0, 53.6, limeDark, { seg: 24 });
    k.cyl(C[0], C[1], 2.3, 2.3, 53.6, 57.6, dark, { seg: 16, cap: false });
    for (let i = 0; i < 8; i++) for (const d of [-.1, .1]) { const u = unit(i / 8 * 2 * PI + d); k.cyl(C[0] + u[0] * 2.8, C[1] + u[1] * 2.8, .27, .27, 53.6, 57.6, limeLit, { seg: 6 }); }
    for (let i = 0; i < 8; i++) { const u = unit(i / 8 * 2 * PI); k.box(C[0] + u[0] * 2.5, C[1] + u[1] * 2.5, .6, .8, 53.6, 57.6, lime, { rot: i / 8 * 2 * PI + PI / 2 }); }
    k.cyl(C[0], C[1], 3.5, 3.5, 57.6, 58.5, limeLit, { seg: 24 });
    k.cyl(C[0], C[1], 3.9, 3.9, 58.5, 58.9, limeDark, { seg: 24 });
    if (near) rail(k, circle(C[0], C[1], 3.5, 24), 58.9, .7, limeLit);
    k.cyl(C[0], C[1], 2.4, 2.2, 58.9, 60.4, lime, { seg: 16 });
    ribbed(k, [C[0], C[1]], 2.6, 60.4, 2.3, 8, '#c7aa7e', '#d8c49e');
    k.cyl(C[0], C[1], .4, .08, 62.6, Y_TIP, '#dccfa4', { seg: 6 });
    k.cyl(C[0], C[1], .5, .5, 63.1, 63.5, '#dccfa4', { seg: 8 });

    // ---------- north and south apses with their shallow ribbed domes ----------
    for (const [c, north] of [[NA, true], [SA, false]]) {
      const pts = arc(c, APSE, north ? 2 * PI : PI, north ? PI : 0, near ? 16 : 8);
      for (let i = 0; i < pts.length - 1; i++) k.wall(pts[i], pts[i + 1], 0, 20, stone);
      if (mid) { k.sweep(pts, 20, PROFILE.grand, limeLit, { closed: false, finish: SURF.ASHLAR }); k.sweep(pts, 7.4, PROFILE.band, limeDark, { closed: false, finish: SURF.ASHLAR }); }
      if (near) for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [(m[0] - c[0]) / APSE, (m[1] - c[1]) / APSE];
        arch(k, m[0] + n[0] * .08, 4.2, m[1] + n[1] * .08, 1.3, 4.0, n, dark);
        arch(k, m[0] + n[0] * .08, 12, m[1] + n[1] * .08, 1.5, 5.4, n, dark);
      }
      k.cap(circle(c[0], c[1], APSE, 20), 21.4, lead);
      rail(k, circle(c[0], c[1], APSE - .5, 28), 21.2, 1.1, limeLit);
      ribbed(k, c, APSE - 1.2, 22.2, 5.6, 12, '#c7aa7e', '#d8c49e');
    }

    // ---------- the west portico: nine Corinthian columns on a round plan ----------
    const TH = 100 * PI / 180, N = near ? 24 : 12;
    const inner = Array.from({ length: N + 1 }, (_, i) => porchPoint(-TH + 2 * TH * i / N, 10.8));
    for (let i = 0; i < N; i++) k.wall(inner[i], inner[i + 1], .5, 14, { wall: lime, finish: SURF.ASHLAR, glass: '#1c262c', refl: .45, bay: 2.6, floor: 4.5, win: [.84, .9], recess: .35, bars: [1, 1] });
    // steps
    for (const [r, y] of [[16.6, .3], [15.6, .6], [14.7, .9]]) { const o = arc(PC, r, PI + TH, PI - TH, N); /* west is angle PI */ k.cap(o.concat([[PC[0] + 4, PC[1]]]), y, granite, SURF.GRANITE); }
    const colonnade = Array.from({ length: 9 }, (_, i) => -TH * .9 + i * (TH * .9 * 2 / 8));
    for (const th of colonnade) {
      const [x, z] = porchPoint(th, PR), u = [-Math.cos(th), Math.sin(th)];
      k.cyl(x, z, .82, .82, .9, 1.9, limeDark, { seg: 10 });
      k.cyl(x, z, .72, .62, 1.9, 13.0, lime, { seg: 12, finish: SURF.ASHLAR, cap: false });
      k.cyl(x, z, .86, .74, 13.0, 14.3, limeLit, { seg: 10 });
      k.box(x, z, 1.9, 1.9, 14.3, 14.9, limeLit, { rot: Math.atan2(u[1], u[0]) + PI / 2 });
    }
    const front = Array.from({ length: N + 1 }, (_, i) => porchPoint(-TH + 2 * TH * i / N, PR + .1));
    if (mid) k.sweep(front, 14.9, [[-.2, 0], [.2, 0], [.2, 1], [.5, 1], [.5, 2.0], [1.5, 2.15], [1.7, 2.6], [1.7, 3.1], [-.2, 3.1]], lime, { closed: false, finish: SURF.ASHLAR });
    const sector = front.map(([x, z]) => [x, z]).concat(inner.slice().reverse());
    k.cap(sector, 14.9, limeDark, SURF.ASHLAR, true);
    k.cap(sector, 18.0, lead);
    const drum = inner.concat([[-751.4, inner[N][1]], [-751.4, inner[0][1]]]);
    k.prism(drum, 14, 17.9, stone, lead);
    k.cap(drum, 14, limeDark, SURF.ASHLAR, true);
    for (const [i, e] of [[0, -1], [N, 1]]) { const p = inner[i], q = porchPoint(e * TH, PR + 1.8), n = [-Math.sin(TH) * .17, 0, e]; for (const o of [n, n.map(v => -v)]) k.poly([[p[0], 14.9, p[1]], [q[0], 14.9, q[1]], [q[0], 18, q[1]], [p[0], 18, p[1]]], lime, SURF.ASHLAR, o); }
    rail(k, front.map((p, i) => porchPoint(-TH + 2 * TH * i / N, PR + 1.5)), 18.0, 1.3, limeLit, false);
    // pilasters where the porch meets the block
    for (const sgn of [-1, 1]) { const [x, z] = porchPoint(sgn * TH, PR - .2); k.box(x, z, 1.5, 1.5, .9, 14.3, limeLit, { rot: 0 }); }

    // ---------- the Original Church (1894): rough granite, steep slate roof, bell tower, round porch ----------
    const rough = { wall: granite, finish: SURF.RUSTIC, glass: '#2a3138', refl: .3, bay: 3.4, floor: 4.5, win: [.36, .52], recess: .5, bars: [1, 0] };
    k.prism(CHURCH, 0, 13.6, rough, false);
    k.pitched(CHURCH, 13.6, 22.0, slate, { hip: .28, finish: SURF.SLATE, gable: granite, gableFinish: SURF.RUSTIC, eaves: .4 });
    k.pitched(rect(-704.7, 453, 24, 11), 13.6, 19.4, slate, { hip: 0, finish: SURF.SLATE, gable: granite, gableFinish: SURF.RUSTIC, eaves: .4 });
    k.prism(LINK, 0, 17, stone, lead);
    if (mid) k.sweep(CHURCH, 13.6, PROFILE.cornice, graniteHi, { finish: SURF.RUSTIC });
    // chimneys
    for (const [x, z] of [[-708.5, 445], [-700.5, 461]]) k.box(x, z, 2, 2, 13.6, 24, granite, { finish: SURF.RUSTIC });
    // bell tower: belfry of three arches a side and a steep slate spire
    const tw = rect(...TOWER, 7.2, 7.2), tr = tidy(tw);
    k.prism(tw, 0, 26.4, { ...rough, bay: 3.6, floor: 6.5, win: [.14, .45], recess: .4 }, false);
    if (mid) { k.sweep(tw, 12.5, PROFILE.band, graniteHi, { finish: SURF.RUSTIC }); k.sweep(tw, 26.4, PROFILE.cornice, graniteHi, { finish: SURF.RUSTIC }); }
    for (let i = 0; i < 4; i++) {
      const a = tr[i], b = tr[(i + 1) % 4], n = [-(b[1] - a[1]) / 7.2, (b[0] - a[0]) / 7.2];
      if (near) arches(k, a, b, [1.5, 3.6, 5.7], 19.4, 1.1, 4.8);
    }
    k.pyramid(inset(tw, .15), 26.4, 34.4, slate, SURF.SLATE);
    k.cyl(TOWER[0], TOWER[1], .22, .04, 34.3, 36.0, '#2b2f34', { seg: 5, metal: true });
    // round porch on the east face with its pale conical roof
    k.cyl(TURRET[0], TURRET[1], 3.3, 3.3, 0, 10.2, granite, { seg: 14, finish: SURF.RUSTIC });
    k.cyl(TURRET[0], TURRET[1], 3.7, .1, 10.2, 14.4, cream, { seg: 14, finish: SURF.SLATE });
    if (near) for (let i = 0; i < 5; i++) { const a = -.9 + i * .45, u = unit(a); arch(k, TURRET[0] + u[0] * 3.36, 3.8, TURRET[1] + u[1] * 3.36, .9, 3.6, u, dark); }
  },
}];

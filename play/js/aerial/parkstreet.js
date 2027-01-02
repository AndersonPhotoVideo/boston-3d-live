import { SURF, tidy, inset, beam, rect, disc, rng, inside } from './kit.js';
import { frame as span, slab as block, quad, tone } from './cambridge-parts.js';
import { Wash, pierced, hoop, sash, clock, lug, gutter, lintel, doors, palladian, entrance, lanterns, stoop, CORNICE, GREYLEAD } from './park-corner-church.js';
import { WOOD, SANDSTONE, GRANITEWALL, LEAD, lay, loop, bond, beds, sheet, cut, courses, turned, pillar, mould, bay, slates, flashing, glazed, rim } from './park-corner-church-finish.js';

// Park Street Church, Park and Tremont Streets (Peter Banner, 1809): a red-brick meeting house whose
// 66 m white wooden steeple has been the landmark of the Common's north-east corner ever since.
// The map had the church as a plain brick box and the steeple as a stack of blocks capped with a glass
// stub (they were separate building parts 32, 40, 46, 52 and 66 m high), so the steeple read as an office
// tower. This replaces both.
// Sources: Wikimedia Commons photos 02, 10, 17, 27 and 28, and Google Street View from three sides. Heights were solved from
// five views with every height left free, then scaled 2.6 % so the tip stays at 66 m; see _review/areas/streets/park-street.md.
// The plan is the map's: hall 31.7 x 23.4 m, tower 8.85 x 10.85 m, two curved colonnades each 3 m deep.
// Everything is written in a frame that follows the church: u runs along the nave toward the tower (south-east,
// along Park Street), v across it from the Common side to the burying-ground side, y is height.
const O = [257.7, -164.1], U = [.622, .783], V = [.783, -.622];
const at = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const pt = (u, v, y) => { const p = at(u, v); return [p[0], y, p[1]]; };
const dir = (du, dv) => [U[0] * du + V[0] * dv, U[1] * du + V[1] * dv];
const L = 31.7, W = 23.4, HF = L, PU = HF - .1, PA = 34.6 - PU;   // the map's hall; HF is the hall's front wall, the porches curve from there to the tower's front
const LEAF = .18, TU0 = 25.8 + LEAF, TU1 = 34.65 - LEAF, TV0 = 5.85 + LEAF, TV1 = 16.7 - LEAF;
const CU = (TU0 + TU1) / 2, CV = (TV0 + TV1) / 2;      // the steeple's axis
const ROT = Math.atan2(U[1], U[0]);

// Colours: daylight surface colours, a little cooler than the sunny photos.
const brick = '#904a30', recess = '#874630', course = '#9b5139', belt = '#9f8477', white = '#e9e5da', trim = '#e4dfd2', slate = '#464b53', granite = '#b4afa4', gold = '#c19b44', iron = '#25282b', glass = '#2f3d49', louvre = '#8e8a82';
const BASE = 1.95, BELT = 5.6, STRING = 11.1, EAVES = 15.7, RIDGE = 21.9, TOWER = 24.35;
const LOW = [2.9, 5.05], HIGH = [7.2, STRING], BAYS = [3.3, 8, 11.9, 15.85, 19.8, 23.85, 28.5].map(u => u * HF / L), DOORBAY = 3;
const PORCH = 10.4, PORCHTOP = 12.75, TBELT = 10.45, TWINDOW = [14.7, 18.22], CLOCK = 21.78;
const S1 = 32.85, S1P = 34.6, S2 = 40.15, S3 = 46.25, LANT = 49.2, RING = 54.1, NECK = 62.4, SPIRE = 63.9, TIP = 65.85;
const STAGE2 = 2.45, STAGE3 = 1.9, NEEDLE = 1;
const DOOR = at(TU1 + 1.5, CV), FRONT = span(at(TU1, TV0), at(TU1, TV1)), LANTERNS = lanterns(FRONT, FRONT.L / 2);
const STAGES = [[LANT + .05, SPIRE, .12], [S3 + .06, LANT, .17], [S2 + .07, S3, .14], [S1 + .09, S2, .13], [TOWER + .1, S1, .12]];
const shine = lod => (p, n, c) => {
  const y = p[1] - .15, tier = STAGES.find(t => y >= t[0] - .005);
  if (tier) { const g = tier[2] * (n[1] < -.5 ? .7 : n[1] > .5 ? 0 : .3 + .7 * Math.exp((tier[0] - y) / (tier[1] - tier[0]) * 2)); return [g, g * .8, g * .52]; }
  let g = .06 * Math.exp(-Math.max(0, y) / 7) * (n[1] > .5 ? .5 : 1) + (c[0] > .6 && c[2] < .1 ? .15 : y > CLOCK - 1.9 && c[2] > .1 * c[0] + .03 && c[0] > .3 ? .05 : 0);
  if (lod < 2) for (const l of LANTERNS) { const d = [l[0] - p[0], l[1] + .15 - p[1], l[2] - p[2]], r = Math.hypot(...d); g += .55 * Math.max(0, (d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / r) / (.5 + r * r * .6); }
  return [g, g * .74, g * .42];
};

const ell = (cu, cv, au, av, n, flip = false) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI / 2; return at(cu + au * Math.sin(t), cv + (flip ? av : -av) * Math.cos(t)); });
// Quarter-ellipse porches: the south-west one springs from the Common-side wall, the north-east one from the other.
const PV0 = TV0 - LEAF, PV1 = TV1 + LEAF, SWR = [...ell(PU, PV0, PA, PV0, 8), at(PU, PV0)];
const NER = [...ell(PU, PV1, PA, W - PV1, 8, true), at(PU, PV1)];
const HALL = [at(0, 0), at(HF, 0), at(HF, W), at(0, W)];
const roofTop = (u, v) => EAVES + (RIDGE - EAVES) * Math.min(1 - Math.abs(v - W / 2) / (W / 2 + .82), (L + .82 - u) / (.85 * (W / 2 + .82)));
const porchTop = (du, dv, av) => PORCHTOP - (PORCHTOP - PORCH - .08) * Math.hypot(du / (PA + .66), dv / (av + .66));
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const KNEE = .85 * (W / 2 + .82), RA = L + .82 - KNEE, RB = KNEE - .82;
const ROOFLINES = [[pt(RB, W / 2, RIDGE), pt(RA, W / 2, RIDGE)], ...[[RB, -.82, -.82], [RB, -.82, W + .82], [RA, L + .82, -.82], [RA, L + .82, W + .82]].map(([u, eu, ev]) => [pt(u, W / 2, RIDGE + .02), pt(eu, ev, EAVES + .04)])];
const FACE = HF + .26, TUN = TU0 - LEAF - .02, APRONS = [
  [steps(PV1 + .02, PV0 - .02, 8).map(v => pt(TUN, v, roofTop(TUN, v) - .04)), dir(-1, 0)],
  [[TUN, 26.85, L + .2].map(u => pt(u, PV0 - .02, roofTop(u, PV0) - .04)), dir(0, -1)],
  [[L + .2, 26.6, TUN].map(u => pt(u, PV1 + .02, roofTop(u, PV1) - .04)), dir(0, 1)],
  [steps(-.2, PV0, 6).map(v => pt(FACE, v, porchTop(FACE - PU, PV0 - v, PV0) - .04)), dir(1, 0)],
  [steps(PV1, W + .2, 6).map(v => pt(FACE, v, porchTop(FACE - PU, v - PV1, W - PV1) - .04)), dir(1, 0)],
  [steps(FACE, TU1 + LEAF, 4).map(u => pt(u, PV0 - .02, porchTop(u - PU, .02, PV0) - .04)), dir(0, -1)],
  [steps(TU1 + LEAF, FACE, 4).map(u => pt(u, PV1 + .02, porchTop(u - PU, .02, W - PV1) - .04)), dir(0, 1)],
];
const TOWERR = [at(TU0, TV0), at(TU1, TV0), at(TU1, TV1), at(TU0, TV1)], PLOT = inset(tidy(TOWERR), -LEAF);

// An upright frame on a wall from a to b (left to right seen from outside), for hanging windows on it.
function frame(a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l;
  return { l, n: [-uz, 0, ux], P: (s, y, d = 0) => [a[0] + ux * s - uz * d, y, a[1] + uz * s + ux * d] };
}
const flat2 = p => [p[0], p[2]];
// A frame on a face whose middle is c (x, z), looking along out (x, z), h either side of the middle.
const faceAt = (c, out, h) => { const l = Math.hypot(out[0], out[1]), o = [out[0] / l, out[1] / l], t = [o[1], -o[0]]; return frame([c[0] - t[0] * h, c[1] - t[1] * h], [c[0] + t[0] * h, c[1] + t[1] * h]); };

export const parkstreet = [{
  name: 'Park Street Church', home: 'common', wide: true, anchor: at(CU, CV), height: 66, outline: [HALL, PLOT, SWR, NER], walls: stoop(FRONT, FRONT.L / 2), error: [.2, 1, 3.5],
  build(k) {
    const lod = k.lod, mid = lod < 2, near = lod === 0, T = n => k.mobile ? Math.ceil(n / 2) : n;
    const off = lod === 0 ? .04 : .12;
    const modillions = (ring, y, out, step, h = .26, c = white) => {
      if (!near) return;
      const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length, cz = ring.reduce((a, p) => a + p[1], 0) / ring.length;
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        let n = [t[1], -t[0]]; if (n[0] * ((a[0] + b[0]) / 2 - cx) + n[1] * ((a[1] + b[1]) / 2 - cz) < 0) n = [-n[0], -n[1]];
        const m = Math.max(2, Math.round(l / step));
        for (let j = 0; j < m; j++) { const s = (j + .5) * l / m; lug(k, a[0] + t[0] * s + n[0] * out, a[1] + t[1] * s + n[1] * out, n, .22, .34, y, y + h, c); }
      });
    };
    const timber = (f, t0, t1, y0, y1, o, c, { ledge = y1, foot = false, board = 0 } = {}) => {
      if (near && board) {
        const n = Math.max(2, Math.round((y1 - y0) / board));
        courses(k, [{ f, t0, t1, out: o }], Array.from({ length: n + 1 }, (_, i) => y1 - (y1 - y0) * i / n), { colour: c, finish: WOOD, gap: .016, deep: .02, back: .5, vary: .035, ledge, seed: Math.round(y0 * 7 + f.a[0] * 3) });
        return;
      }
      const h = foot ? y0 : y0 - 30, mark = Math.max(y0, Math.min(y1, ledge)), low = Math.max(y0, mark - .8), part = (a, b, m) => b - a > .01 && sheet(k, f, t0, t1, a, b, o, c, WOOD, (t, y) => [t, y - h], m);
      if (!mid) { part(y0, y1, 1); return; }
      part(y0, low, 1); part(low, mark, [1, .74]); part(mark, y1, .72);
    };
    const wash = new Wash(k, shine(lod), (a, b, c) => Math.min(a[1], b[1], c[1]) < 9 && Math.hypot((a[0] + b[0] + c[0]) / 3 - DOOR[0], (a[2] + b[2] + c[2]) / 3 - DOOR[1]) < 9 ? (!lod && !k.mobile ? 1.3 : 2.4) : 60);
    const seg = lod ? 6 : k.mobile ? 8 : 10, skin = { colour: brick, seg, deep: !lod }, GR = { finish: SURF.GRANITE, bottom: !lod, left: !lod, right: !lod }, BR = { ...GR, finish: SANDSTONE }, OW = { finish: WOOD }, FE = { finish: SURF.IRON }, top = EAVES - .75;
    const grow = (ring, d) => inset(tidy(ring), -d);

    const sides = [
      { name: 'sw', a: at(0, 0), b: at(HF, 0), s: u => u },
      { name: 'se', a: at(HF, 0), b: at(HF, W), s: v => v },
      { name: 'ne', a: at(HF, W), b: at(0, W), s: u => HF - u },
      { name: 'nw', a: at(0, W), b: at(0, 0), s: v => W - v },
    ].map(e => ({ ...e, f: span(e.a, e.b) }));
    loop(sides.map(e => e.f), .24).forEach((r, i) => { sides[i].turn = r; });
    const ROWS = [BASE, 1.375, .8, .2, -.4], stones = [];
    for (const e of sides) if (!mid) { sheet(k, e.f, 0, e.f.L, -2.5, BASE, 0, granite, GRANITEWALL, beds(e.turn)); if (e.name === 'se') sheet(k, e.f, 0, e.f.L, BASE, EAVES, 0, brick, SURF.BRICK, bond(e.turn)); else for (const [y0, y1, win] of [[BASE, BELT, [.34, .58]], [BELT, EAVES, [.34, .48]]]) k.wall(e.a, e.b, y0, y1, { wall: brick, finish: SURF.BRICK, glass, refl: .3, bay: 4.5, floor: y1 - y0, win, recess: .3, bars: [1, 2] }); }
    if (mid) {
      for (const e of sides) {
        const f = e.f, map = bond(e.turn), wall = { ...skin, map };
        if (e.name === 'se') {
          sheet(k, f, -.3, f.L + .3, -2.5, BASE, .3, granite, GRANITEWALL, beds(e.turn));
          pierced(k, f, BASE, top, [], wall);
          cut(k, f, -.3, f.L + .3, STRING - .12, STRING + .1, .2, .31, belt, BR);
          stones.push({ f, t0: -.3, t1: f.L + .3, out: .3, hide: true });
          continue;
        }
        const end = e.name === 'nw', mids = end ? Array.from({ length: 5 }, (_, i) => W / 2 + (i - 2) * 4.6) : BAYS.map(e.s), park = e.name === 'sw', door = mids[DOORBAY], zero = mids[0];
        const low = mids.filter((_, i) => !park || i && i !== DOORBAY), near7 = end ? null : mids[BAYS.length - 1], wide = t => t === near7 ? 1.34 : 1, cellar = park ? low.filter((_, i) => i !== 0) : [];
        const ways = [...(park ? [{ t: door, w: .9, y0: .8, y1: BASE }, { t: zero, w: 1.15, y0: .8, y1: BASE }] : []), ...cellar.map(t => ({ t, w: 1.24, y0: .8, y1: BASE }))];
        pierced(k, f, -2.5, BASE, ways, { ...skin, out: .3, colour: granite, finish: GRANITEWALL, map: beds(e.turn), face: !near });
        if (near) { sheet(k, f, -.3, f.L + .3, -2.5, -.4, .3, granite, GRANITEWALL, beds(e.turn), .8); stones.push({ f, t0: -.3, t1: f.L + .3, out: .3, holes: ways.map(h => ({ a: h.t - h.w, b: h.t + h.w, y0: h.y0, y1: h.y1 })) }); }
        pierced(k, f, BASE, BELT, [...low.map(t => t === near7 ? { t, w: 1.34, y0: BASE, y1: BELT } : { t, w: .72, y0: LOW[0], y1: LOW[1] }), ...(park ? [{ t: door, w: .9, y0: BASE, y1: 4.95 }, { t: zero, w: 1.15, y0: BASE, y1: 4.2, arch: true }] : [])], wall);
        pierced(k, f, BELT, top, mids.map(t => ({ t, w: wide(t), y0: BELT, y1: HIGH[1], arch: true })), wall);
        if (near7 !== null) bay(k, f, near7, 1.34, BASE, BELT, .72 - off * 1.5, LOW[0], LOW[1], recess, map, { arch: false });
        for (const t of mids) bay(k, f, t, wide(t), BELT, 0, .7 - off * 1.5, HIGH[0] + .1, HIGH[1], recess, map, { seg });
        const sill = park ? [-.31, zero - 1.15, zero + 1.15, door - .9, door + .9, f.L + .31] : [-.31, f.L + .31];
        for (let i = 0; i < sill.length; i += 2) cut(k, f, sill[i], sill[i + 1], BASE - .02, BASE + .06, .2, .33, granite, GR);
        const cuts = near7 === null ? [-.32, f.L + .32] : [-.32, near7 - 1.34, near7 + 1.34, f.L + .32];
        for (let i = 0; i < cuts.length; i += 2) cut(k, f, cuts[i], cuts[i + 1], BELT - .15, BELT + .1, 0, .31, belt, BR);
        if (near7 !== null) cut(k, f, near7 - 1.34, near7 + 1.34, BELT - .15, BELT + .1, 0, .09, belt, BR);
        for (const t of low) {
          const o = t === near7 ? 0 : .24, i = mids.indexOf(t);
          sash(k, f, t, LOW[0], LOW[1], 1.44, off, { bars: [4, 6], id: [i * 3, 1 + sides.indexOf(e)] });
          cut(k, f, t - .84, t + .84, LOW[0] - .16, LOW[0] + .02, 0, o + .1, belt, BR);
          lintel(k, f, t, LOW[1] - .02, .74, .36, o, belt);
        }
        const gaps = [-.3, ...mids.slice().sort((a, b) => a - b).flatMap(t => [t - wide(t), t + wide(t)]), f.L + .3];
        for (let i = 0; i < gaps.length; i += 2) cut(k, f, gaps[i], gaps[i + 1], STRING - .12, STRING + .08, .2, .29, belt, BR);
        for (const t of mids) {
          const w = wide(t);
          sash(k, f, t, HIGH[0] + .16, HIGH[1], 1.4, off, { bars: [4, 9], arch: true, id: [mids.indexOf(t) * 3, 5 + sides.indexOf(e)] });
          cut(k, f, t - .84, t + .84, HIGH[0], HIGH[0] + .16, 0, .15, belt, BR);
          if (lod) continue;
          hoop(k, f, t, STRING, w, w + .21, .24, .27, course, { seg, finish: SURF.BRICK, inner: false });
          hoop(k, f, t, STRING, .69, .9, 0, .1, belt, { seg, finish: SANDSTONE });
          for (const x of [-1, 1]) cut(k, f, t + Math.min(x * .9, x * w), t + Math.max(x * .9, x * w), STRING - .12, STRING + .08, 0, .09, belt, { ...BR, left: false, right: false });
        }
        if (!lod) sheet(k, f, -.27, f.L + .27, 13.811, 13.946, .27, recess, SURF.BRICK, map);
        if (!lod) for (const [y, d, m] of [[13.811, -1, .5], [13.946, 1, 1]]) lay(k, [f.at(-.27, .2, y), f.at(f.L + .27, .2, y), f.at(f.L + .27, .27, y), f.at(-.27, .27, y)], [[-.27, y + d * .07], [f.L + .27, y + d * .07], [f.L + .27, y], [-.27, y]].map(q => map(...q)), [tone(k, recess, m)], [0, d, 0], SURF.BRICK);
        if (park) {
          for (const t of cellar) for (let i = 0; i < 3; i++) rim(k, f, t - 1.24 + i * 2.48 / 3, t - 1.24 + (i + 1) * 2.48 / 3, .78, BASE, .091, .094, off + .02, trim);
          for (const x of [-.9, 0]) rim(k, f, door + x, door + x + .9, .75, 4.95, .153, .294, off + .02, trim);
          cellar.forEach((t, i) => glazed(k, f, [[t - 1.24, .78], [t + 1.24, .78], [t + 1.24, BASE], [t - 1.24, BASE]], off, { at: [t - 1.24, .78], bay: 2.48 / 3, floor: BASE - .78, win: [.78, .84], recess: .12, bars: [2, 1], id: [i * 3, 9] }));
          glazed(k, f, [[door - .9, .75], [door + .9, .75], [door + .9, 4.95], [door - .9, 4.95]], off, { at: [door - .9, .75], bay: .9, floor: 4.2, win: [.66, .86], recess: .1, bars: [1, 4], refl: .2, id: [6, 0] });
          cut(k, f, door - 1.1, door + 1.1, 4.95, 5.28, .2, .32, belt, BR);
          sash(k, f, zero, .75, 4.2, 2.3, off, { bars: [3, 3], arch: true, id: [0, 4] });
          hoop(k, f, zero, 4.2, 1.15, BELT - 4.35, .24, .3, belt, { seg, finish: SANDSTONE, inner: false });
          if (!lod) gutter(k, f, f.L - .06, .36, .2, top);
        }
        for (const t of end ? [.5, f.L - .5] : [e.s((BAYS[0] + BAYS[1]) / 2), e.s(BAYS[6] - 2.2)]) gutter(k, f, t, .36, .2, top, park ? undefined : '#87604c');
      }
      if (near) courses(k, stones.filter(r => !r.hide), ROWS, { colour: granite, seed: 5 });
      mould(k, grow(HALL, .24), EAVES, [[0, -.8], [.08, -.8], [.08, -.62], [.28, -.56], [.28, -.4], [.6, -.18], [.6, .05], [0, .05]], CORNICE);
      if (near) mould(k, grow(HALL, .24), EAVES, [[.55, -.03], [.66, -.03], [.66, .1], [.3, .14]], GREYLEAD, { finish: LEAD, dirt: .1 });
      modillions(grow(HALL, .24), EAVES - .54, .36, .95, .18, CORNICE);
    }
    const slateFrom = k.batches.body.s.length;
    k.pitched(HALL, EAVES, RIDGE, slate, { hip: .85, finish: SURF.SLATE, eaves: .82 });
    slates(k, slateFrom, EAVES);
    if (near) ROOFLINES.forEach(([a, b], i) => beam(k, a, b, i ? .2 : .3, GREYLEAD, { finish: LEAD }));
    if (mid) {
      for (const u of lod ? [21.2] : [21.2, 10.4]) { const [x, z] = at(u, W / 2); k.cyl(x, z, .62, .62, RIDGE - .4, RIDGE + .6, '#6f7574', { seg: 10, finish: LEAD, cap: false }); k.cyl(x, z, .86, .8, RIDGE + .6, RIDGE + 1.15, '#5b6160', { seg: 10, finish: LEAD }); }
    }
    if (near) for (const [u, v] of [[9.5, 4.6], [22.4, 4.6], [13, W - 4.6]]) k.box(...at(u, v), 1.5, .8, 18.1, 18.72, '#5b6160', { rot: ROT, finish: LEAD });

    const tw = [
      { a: at(TU0, TV0), b: at(TU1, TV0), n: 'sw' },
      { a: at(TU1, TV0), b: at(TU1, TV1), n: 'se' },
      { a: at(TU1, TV1), b: at(TU0, TV1), n: 'ne' },
      { a: at(TU0, TV1), b: at(TU0, TV0), n: 'nw' },
    ].map(e => ({ ...e, f: span(e.a, e.b) }));
    loop(tw.map(e => e.f), LEAF).forEach((r, i) => { tw[i].map = bond(r); tw[i].turn = r; });
    if (!mid) for (const e of tw) { sheet(k, e.f, 0, e.f.L, -2.5, 1.3, 0, granite, GRANITEWALL, beds(e.turn)); sheet(k, e.f, 0, e.f.L, 1.3, TOWER, 0, mid && e.n !== 'nw' ? recess : brick, SURF.BRICK, e.map); }
    const capring = mid ? grow(TOWERR, LEAF) : tidy(TOWERR);
    mould(k, capring, TOWER, [[0, -.85], [.1, -.85], [.1, -.66], [.34, -.58], [.34, -.42], [.68, -.2], [.68, 0], [.25, 0], [.25, .12], [0, .12]], CORNICE);
    if (near) mould(k, capring, TOWER, [[.64, -.06], [.72, -.06], [.72, .03], [.25, .06]], GREYLEAD, { finish: LEAD, dirt: .1 });
    k.cap(capring, TOWER + .12, GREYLEAD, LEAD);
    if (mid) {
      const high = TOWER - .8;
      for (const e of tw) {
        const f = e.f, s = f.L / 2, wall = { ...skin, out: LEAF, map: e.map };
        if (e.n === 'nw') { pierced(k, f, EAVES, high, [], wall); continue; }
        clock(k, f, s, CLOCK, LEAF);
        if (e.n !== 'se') {
          pierced(k, f, 1.3, 14, [], wall);
          pierced(k, f, 14, high, [{ t: s, w: 1.56, y0: TWINDOW[0], y1: TWINDOW[1], arch: true }], wall);
          bay(k, f, s, 1.56, TWINDOW[0], 0, .83 - off * 1.5, TWINDOW[0] + .1, TWINDOW[1], recess, e.map, { seg });
          sash(k, f, s, TWINDOW[0] + .15, TWINDOW[1], 1.66, off, { bars: [4, 8], arch: true, gothic: true, id: [9, e.n === 'sw' ? 2 : 3] });
          cut(k, f, s - 1.6, s + 1.6, TWINDOW[0] - .05, TWINDOW[0] + .15, 0, .28, belt, BR);
          if (lod) continue;
          hoop(k, f, s, TWINDOW[1], 1.56, 1.77, LEAF, LEAF + .03, course, { seg, finish: SURF.BRICK, inner: false });
          hoop(k, f, s, TWINDOW[1], .82, 1.04, 0, .1, belt, { seg, finish: SANDSTONE });
          for (const x of [-1, 1]) { cut(k, f, s + Math.min(x * 1.04, x * 1.56), s + Math.max(x * 1.04, x * 1.56), TWINDOW[1] - .12, TWINDOW[1] + .08, 0, .09, belt, { ...BR, left: false, right: false }); cut(k, f, s + x * 1.72 - .16, s + x * 1.72 + .16, TWINDOW[1] - .12, TWINDOW[1] + .08, LEAF - .04, LEAF + .05, belt, BR); }
          if (e.n === 'sw') gutter(k, f, f.L - .7, LEAF + .1, PORCH + .2, high);
          continue;
        }
        if (near) { courses(k, [{ f, t0: -.24, t1: f.L + .24, out: .24 }], [1.66, ...ROWS.slice(1)], { colour: granite, seed: 11 }); sheet(k, f, -.24, f.L + .24, -2.5, -.4, .24, granite, GRANITEWALL, beds(e.turn), .8); cut(k, f, -.24, f.L + .24, 1.6, 1.64, 0, .27, granite, { ...GR, bottom: false }); }
        else sheet(k, f, -.24, f.L + .24, -2.5, 1.66, .24, granite, GRANITEWALL, beds(e.turn));
        for (const [t, d] of [[-.24, -1], [f.L + .24, 1]]) lay(k, [f.at(t, 0, -2.5), f.at(t, .24, -2.5), f.at(t, .24, 1.66), f.at(t, 0, 1.66)], [[0, -2.5], [.24, -2.5], [.24, 1.66], [0, 1.66]].map(q => beds(e.turn)(t + d * (.24 - q[0]), q[1])), [tone(k, granite, .85)], [f.u[0] * d, 0, f.u[1] * d], GRANITEWALL);
        pierced(k, f, 1.66, 6.3, [{ t: s, w: 1.25, y0: 1.66, y1: 4.7 }], { ...wall, back: -.5, deep: true });
        pierced(k, f, 6.3, high, [{ t: s, w: 2.33, y0: 6.55, y1: TBELT, arch: true }], { ...wall, back: -.95, deep: true });
        const niche = [[s - 2.33, 6.55], [s + 2.33, 6.55], ...Array.from({ length: seg + 1 }, (_, i) => [s + Math.cos(i / seg * Math.PI) * 2.33, TBELT + Math.sin(i / seg * Math.PI) * 2.33])];
        lay(k, niche.map(([t, y]) => f.at(t, -.95, y)), niche.map(q => e.map(...q)), [tone(k, recess, .8)], [f.n[0], 0, f.n[1]], SURF.BRICK);
        if (near) hoop(k, f, s, TBELT, 2.33, 2.54, LEAF, LEAF + .025, course, { seg, finish: SURF.BRICK, inner: false });
        for (const x of [-1, 1]) cut(k, f, x < 0 ? -.3 : s + 2.56, x < 0 ? s - 2.56 : f.L + .3, TBELT - .22, TBELT, .1, .28, belt, BR);
        palladian(k, f, s, { back: -.95, spring: TBELT + .3 });
        entrance(k, f, s, { face: LEAF, back: -.5 });
      }
      if (near) for (const [q, n] of APRONS) flashing(k, q, n, .26, GREYLEAD);
    }

    const porch = (cu, cv, au, av, flip) => {
      const n = mid ? 9 : 4, Q = Math.PI / 2, r = (t, e) => at(cu + (au + e) * Math.sin(t), cv + (flip ? av + e : -(av + e)) * Math.cos(t)), apex = at(cu, cv), turn = l => flip ? l : l.slice().reverse();
      const road = e => { const q = [0]; for (let i = 1; i < 49; i++) { const a = r((i - 1) / 48 * Q, e), b = r(i / 48 * Q, e); q.push(q[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } return q; };
      const angle = (q, s) => { let i = 1; while (i < 48 && q[i] < s) i++; return (i - 1 + (s - q[i - 1]) / (q[i] - q[i - 1])) / 48 * Q; }, reach = (q, t) => { const x = t / Q * 48, i = Math.min(47, Math.floor(x)); return q[i] + (q[i + 1] - q[i]) * (x - i); };
      const main = road(0), post = i => angle(main, .7 + (main[48] - 1.12) * i / 3), mids = [.5, 1.5, 2.5].map(post);
      const ring = (e, h) => {
        if (!mid) return Array.from({ length: n + 1 }, (_, i) => r(i / n * Q, e));
        const q = road(e), m = mids.map(t => reach(q, t));
        return [0, m[0] - h, m[0] + h, (m[0] + m[1]) / 2, m[1] - h, m[1] + h, (m[1] + m[2]) / 2, m[2] - h, m[2] + h, q[48]].map(v => r(angle(q, v), e));
      };
      const outer = ring(0, .5), inner = ring(-1.2, .62), plinth = ring(.5, .56);
      const pairs = l => { const q = turn(l); return q.slice(1).map((b, i) => { const a = q[i], o = [-(b[1] - a[1]), b[0] - a[0]]; return o[0] * ((a[0] + b[0]) / 2 - apex[0]) + o[1] * ((a[1] + b[1]) / 2 - apex[1]) > 0 ? [a, b] : [b, a]; }); };
      const chain = l => { const q = pairs(l).map(([a, b], i) => ({ f: span(a, b), i })), back = q[0].f.b !== q[1].f.a, go = back ? q.slice().reverse() : q; let s = 0; for (const e of go) { e.run = s; s += e.f.L; } return go; };
      const run = pairs(outer)[0][0] === turn(outer)[0] ? turn(outer) : turn(outer).slice().reverse(), out = t => { const a = r(t, 0), b = r(t, .5), d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); return [d[0] / l, d[1] / l]; };
      for (const { f, i, run: from } of chain(inner)) {
        sheet(k, f, 0, f.L, mid ? BASE : 1, PORCH, 0, brick, SURF.BRICK, bond({ run: from }), near ? [1, .82] : 1);
        if (!mid || i % 3 !== 1) continue;
        const s = f.L / 2, tall = i === 4 && flip, id = 12 + i + (flip ? 9 : 0);
        sash(k, f, s, tall ? 2.95 : 3.4, 5.6, 1.16, off, { bars: [3, 5], id: [id, 2] });
        sash(k, f, s, 7.05, 8.8, 1.16, off, { bars: [3, 4], id: [id, 3] });
        for (const y of tall ? [7.05] : [3.4, 7.05]) cut(k, f, s - .7, s + .7, y - .16, y, 0, off + .12, belt, BR);
        for (const y of lod ? [5.6] : [5.6, 8.8]) lintel(k, f, s, y, .56, .26, 0, belt);
      }
      const plinths = chain(plinth);
      for (const { f, i, run: from } of plinths) {
        sheet(k, f, 0, f.L, -2.5, near ? -.4 : BASE, 0, granite, GRANITEWALL, beds({ run: from }), near ? .8 : 1);
        if (!mid || i % 3 !== 1) continue;
        const gate = i === 4 && !flip, half = gate ? .56 : .54;
        if (near) { cut(k, f, f.L / 2 - half, f.L / 2 + half, 1.79, BASE - .005, -.1, .03, granite, { ...GR, top: false }); cut(k, f, f.L / 2 - half, f.L / 2 + half, gate ? -.4 : .19, gate ? .05 : .3, -.1, gate ? .16 : .06, granite, GR); }
        if (gate) doors(k, f, f.L / 2, .05, 1.8, 1.04, off); else sash(k, f, f.L / 2, .3, 1.8, 1, off, { bars: [2, 4], id: [12 + i + (flip ? 9 : 0), 1] });
      }
      if (near) courses(k, plinths.map(({ f, i }) => ({ f, t0: 0, t1: f.L, out: 0, holes: i % 3 === 1 ? [i === 4 && !flip ? { a: f.L / 2 - .5, b: f.L / 2 + .5, y0: -.4, y1: 1.8 } : { a: f.L / 2 - .48, b: f.L / 2 + .48, y0: .3, y1: 1.8 }] : [] })), ROWS, { colour: granite, seed: flip ? 31 : 23 });
      for (let i = 0; i < n; i++) k.poly([[plinth[i][0], BASE, plinth[i][1]], [plinth[i + 1][0], BASE, plinth[i + 1][1]], [inner[i + 1][0], BASE, inner[i + 1][1]], [inner[i][0], BASE, inner[i][1]]], granite, SURF.GRANITE, [0, 1, 0]);
      for (const i of [0, n]) { const a = plinth[i], b = inner[i], o = [b[1] - a[1], a[0] - b[0]], c = outer[i ? n - 1 : 1], s = o[0] * (a[0] - c[0]) + o[1] * (a[1] - c[1]) > 0 ? 1 : -1, w = Math.hypot(...o); lay(k, [[a[0], -2.5, a[1]], [b[0], -2.5, b[1]], [b[0], BASE, b[1]], [a[0], BASE, a[1]]], [[0, -2.5], [w, -2.5], [w, BASE], [0, BASE]].map(q => beds()(...q)), [tone(k, granite, .9)], [o[0] * s, 0, o[1] * s], GRANITEWALL); }
      if (mid) {
        mould(k, run, PORCH, [[0, -.95], [.12, -.95], [.12, -.62], [.34, -.54], [.34, -.38], [.68, -.14], [.68, .1], [0, .1]], CORNICE, { closed: false, long: 2.2 });
        if (near) mould(k, run, PORCH, [[.64, .02], [.73, .02], [.73, .13], [.5, .15]], GREYLEAD, { closed: false, finish: LEAD, dirt: .1 });
        for (let i = 0; i < n; i++) lay(k, [[outer[i][0], PORCH - .95, outer[i][1]], [outer[i + 1][0], PORCH - .95, outer[i + 1][1]], [inner[i + 1][0], PORCH - .95, inner[i + 1][1]], [inner[i][0], PORCH - .95, inner[i][1]]], [[30, i], [30, i + 1], [31.7, i + 1], [31.7, i]], [tone(k, CORNICE, .82), tone(k, CORNICE, .82), tone(k, CORNICE, .5), tone(k, CORNICE, .5)], [0, -1, 0], WOOD);
        if (near) for (let i = 0; i < 24; i++) { const t = angle(main, main[48] * (i + .5) / 24), [x, z] = r(t, .52); lug(k, x, z, out(t), .18, .3, PORCH - .52, PORCH - .34, CORNICE); }
        for (let i = 0; i < 4; i++) {
          const t = post(i), [x, z] = r(t, 0), d = out(t), f = span([x - d[1] * .5, z + d[0] * .5], [x + d[1] * .5, z - d[0] * .5]), tile = (h, y0, y1, c, o) => cut(k, f, .5 - h, .5 + h, y0, y1, -h, h, c, { rear: true, ...o });
          pillar(k, x, z, d, .36, BASE + .1, PORCH - 1.07, white, { seg: k.mobile ? 12 : 16 });
          tile(.49, BASE, BASE + .1, white, { finish: WOOD, lo: .8 }); tile(.45, PORCH - 1.07, PORCH - .94, white, { finish: WOOD, hi: .8, under: .6 });
          const rows = near ? ROWS : [BASE, -1.5];
          for (let j = 0; j < rows.length - 1; j++) cut(k, f, -.01, 1.01, rows[j + 1] + (near ? .011 : 0), rows[j] + (j ? -.011 : .03), .2, .6, granite, { ...GR, bottom: false, top: !j, hi: .97 + .07 * (j % 2), lo: .93 + .07 * (j % 2) });
        }
      } else for (let i = 0; i < 4; i++) { const [x, z] = r(post(i), 0); k.cyl(x, z, .4, .4, BASE, PORCH, white, { seg: 5, finish: WOOD, cap: false }); }
      const lip = mid ? ring(.66, .6) : outer, tiles = k.batches.body.s.length;
      for (let i = 0; i < n; i++) {
        const a = [lip[i][0], PORCH + .08, lip[i][1]], b = [lip[i + 1][0], PORCH + .08, lip[i + 1][1]], c = [apex[0], PORCHTOP, apex[1]], [p, q] = [b, c].map(e => e.map((v, j) => v - a[j])), m = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
        k.poly([a, b, c], slate, SURF.SLATE, m[1] < 0 ? m.map(v => -v) : m);
        if (near && i) beam(k, a, c, .06, '#5f6669', { finish: LEAD });
      }
      slates(k, tiles, PORCH + .08);
    };
    porch(PU, PV0, PA, PV0, false);
    porch(PU, PV1, PA, W - PV1, true);

    // ---------- the white steeple ----------
    const C = at(CU, CV);
    const oct = (R, rot = 0) => Array.from({ length: 8 }, (_, i) => { const a = rot + Math.PI / 8 + i * Math.PI / 4; return at(CU + Math.cos(a) * R, CV + Math.sin(a) * R); });
    const shaft = (ring, y0, y1, c = white, o = {}) => { const r = tidy(ring); r.forEach((p, i) => { const f = span(p, r[(i + 1) % r.length]); timber(f, 0, f.L, y0, y1, 0, c, o); }); }, BOARD = k.mobile ? 0 : .5;
    const sqRing = h => [at(CU - h, CV - h), at(CU + h, CV - h), at(CU + h, CV + h), at(CU - h, CV + h)];
    const faces = [[0, -1], [1, 0], [0, 1], [-1, 0]];       // the four main faces, outward in (u, v)
    // In an octagon whose corners sit at 22.5 degrees, the faces that line up with the belfry are the odd ones.
    const octFace = (R, i) => { const am = (i + 1) * Math.PI / 4, ap = R * Math.cos(Math.PI / 8); return { am, main: i % 2 === 1, g: faceAt(at(CU + Math.cos(am) * ap, CV + Math.sin(am) * ap), dir(Math.cos(am), Math.sin(am)), R * Math.sin(Math.PI / 8)) }; };
    const boxOn = (x, z, w, d, y0, y1, nrm, c = white) => k.box(x, z, w, d, y0, y1, c, { rot: Math.atan2(nrm[0], -nrm[1]), finish: WOOD });
    // A low balustrade round a ring: rails top and bottom, turned balusters between.
    const balustrade = (ring, y, h = .6) => {
      if (!mid) return;
      mould(k, ring, y + h, [[-.08, -.07], [.08, -.07], [.08, .07], [-.08, .07], [-.08, -.07]], trim, { dirt: 0 });
      mould(k, ring, y, [[-.1, 0], [.1, 0], [.1, .1], [-.1, .1], [-.1, 0]], trim, { dirt: 0 });
      if (!near) { k.sweep(ring, y + .1, [[-.04, 0], [.04, 0], [.04, h - .17], [-.04, h - .17], [-.04, 0]], '#cfcabd', OW); return; }
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length], f = span(a, b), m = Math.max(2, Math.round(f.L / .38));
        for (let j = 1; j < m; j++) for (const d of [-1, 1]) quad(k, [[-.07, .1], [.07, .1], [.04, h - .07], [-.04, h - .07]].map(([o, v]) => f.at(j * f.L / m + o, d * .045, y + v)), [tone(k, white, .96)], [f.n[0] * d, 0, f.n[1] * d], WOOD);
      });
    };
    // An urn on a small plinth.
    const urn = (x, z, y, s = 1) => {
      if (!near) { k.cyl(x, z, .25 * s, .25 * s, y, y + .4 * s, white, { seg: 5, finish: WOOD, cap: false }); k.cyl(x, z, .27 * s, .03 * s, y + .4 * s, y + 1.5 * s, white, { seg: 5, finish: WOOD, cap: false }); return; }
      k.box(x, z, .5 * s, .5 * s, y, y + .22 * s, white, { rot: ROT, finish: WOOD });
      k.cyl(x, z, .2 * s, .2 * s, y + .22 * s, y + .37 * s, white, { seg: 8, finish: WOOD });
      k.cyl(x, z, .1 * s, .27 * s, y + .37 * s, y + .9 * s, white, { seg: 8, finish: WOOD, cap: false });
      k.cyl(x, z, .27 * s, .13 * s, y + .9 * s, y + 1.2 * s, white, { seg: 8, finish: WOOD });
      k.cyl(x, z, .06 * s, .02 * s, y + 1.2 * s, y + 1.6 * s, white, { seg: 5, cap: false });
    };
    // A free-standing Ionic column facing nrm: torus base, fluted-looking shaft, echinus, volute block with scrolls, abacus. y1 is the top of the capital.
    const ionic = (x, z, nrm, r, y0, y1) => {
      const t = [nrm[1], -nrm[0]];
      pillar(k, x, z, nrm, r, y0, y1 - .5, white, { seg: k.mobile ? 8 : 12, base: .2, neck: .35 });
      boxOn(x, z, r * 3.5, r * 2.2, y1 - .5, y1 - .24, nrm);
      boxOn(x, z, r * 3.9, r * 2.5, y1 - .24, y1, nrm);
      if (near) for (const sg of [-1, 1]) {
        const cx = x + t[0] * sg * r * 1.45 + nrm[0] * r * 1.18, cz = z + t[1] * sg * r * 1.45 + nrm[1] * r * 1.18;
        disc(k, cx, y1 - .38, cz, r * .62, nrm, trim, { seg: 8, finish: WOOD });
        disc(k, cx + nrm[0] * .02, y1 - .38, cz + nrm[1] * .02, r * .26, nrm, shade2, { seg: 6, finish: WOOD });
      }
    };
    // Corinthian colonnette on an octagon corner: base, shaft, a flared leafy capital under a square abacus.
    const corinthian = (x, z, ang, r, y0, y1) => {
      turned(k, x, z, [...(lod ? [] : [[r * 1.45, y0, .82], [r * 1.3, y0 + .16, .9]]), [r, y0 + .16, .86], [r, y0 + .5], [r * .82, y1 - .55, .88], [r * .85, y1 - .55, .72], [r * 1.6, y1 - .12, .84]], white, { seg: k.mobile ? 6 : 8 });
      k.box(x, z, r * 3.6, r * 3.6, y1 - .12, y1, white, { rot: ang, finish: WOOD });
    };
    // An arched louvre in a face, with a moulded archivolt, jamb strips and a keystone.
    const louvreArch = (g, s, y0, w, rect_, louv = near ? '#4b463f' : louvre) => {
      const off2 = off + .03, spring = y0 + rect_, hseg = T(12);
      k.poly([g.P(s - w, y0, off), g.P(s + w, y0, off), g.P(s + w, spring, off), g.P(s - w, spring, off)], louv, WOOD, g.n);
      k.poly([g.P(s - w, spring, off), ...Array.from({ length: hseg + 1 }, (_, i) => g.P(s + Math.cos(Math.PI - i / hseg * Math.PI) * w, spring + Math.sin(i / hseg * Math.PI) * w, off))], louv, WOOD, g.n);
      const wo = w + .26;
      for (let i = 0; i < hseg; i++) {
        const a0 = Math.PI - i / hseg * Math.PI, a1 = Math.PI - (i + 1) / hseg * Math.PI;
        k.poly([g.P(s + Math.cos(a0) * w, spring + Math.sin(a0) * w, off2), g.P(s + Math.cos(a0) * wo, spring + Math.sin(a0) * wo, off2), g.P(s + Math.cos(a1) * wo, spring + Math.sin(a1) * wo, off2), g.P(s + Math.cos(a1) * w, spring + Math.sin(a1) * w, off2)], white, WOOD, g.n);
      }
      for (const sg of [-1, 1]) k.poly([g.P(s + sg * w, y0, off2), g.P(s + sg * wo, y0, off2), g.P(s + sg * wo, spring, off2), g.P(s + sg * w, spring, off2)], white, WOOD, g.n);
      const top = spring + wo;
      k.poly([g.P(s - .13, top - .3, off2 + .02), g.P(s + .13, top - .3, off2 + .02), g.P(s + .18, top + .12, off2 + .02), g.P(s - .18, top + .12, off2 + .02)], white, WOOD, g.n);
      if (near) for (let i = 0; i < Math.floor((rect_ + w - .3) / .34); i++) { const y = y0 + .2 + i * .34, [x, , z] = g.P(s, y, off + .05), over = Math.max(0, y + .17 - spring); k.box(x, z, 2 * Math.sqrt(w * w - over * over) - .06, .1, y, y + .17, '#b0a692', { rot: Math.atan2(g.n[0], -g.n[2]), finish: WOOD }); }
    };
    const shade2 = '#c9c4b6';

    // Stage one: a square belfry. Each face has a louvred arch between a pair of free-standing Ionic columns, a balustrade below, and a pediment on the entablature.
    const sq = (h, y0, y1, o) => shaft(sqRing(h), y0, y1, white, o);
    sq(3.3, TOWER + .1, TOWER + .7, { ledge: TOWER });
    sq(2.75, TOWER + .7, S1, { ledge: S1 - 1.1, board: BOARD });
    k.cap(sqRing(3.3), TOWER + .7, GREYLEAD, LEAD);
    if (mid) {
      for (const [fu, fv] of faces) {
        const nrm = dir(fu, fv), g = faceAt(at(CU + fu * 2.76, CV + fv * 2.76), nrm, 2.75), s = 2.75;
        louvreArch(g, s, TOWER + 2.7, 1.1, 2.75);
        // pilaster strips either side of the arch
        for (const sg of [-1, 1]) k.poly([g.P(s + sg * 1.75, TOWER + .8, off), g.P(s + sg * 2.4, TOWER + .8, off), g.P(s + sg * 2.4, S1 - .9, off), g.P(s + sg * 1.75, S1 - .9, off)], '#d6d1c4', WOOD, g.n);
        // the balustrade under the opening
        const y0 = TOWER + 1.5, y1 = TOWER + 2.5;
        if (!near) k.poly([g.P(.4, y1, .06), g.P(g.l - .4, y1, .06), g.P(g.l - .4, y1 + .12, .06), g.P(.4, y1 + .12, .06)], white, WOOD, g.n);
        if (near) {
          k.poly([g.P(s - 1.3, y0 - .1, off), g.P(s + 1.3, y0 - .1, off), g.P(s + 1.3, TOWER + 2.7, off), g.P(s - 1.3, TOWER + 2.7, off)], '#4b463f', WOOD, g.n);
          for (let i = 0; i < 10; i++) { const [x, , z] = g.P(s - 1.13 + i * 2.26 / 9, y0, .14); k.cyl(x, z, .07, .07, y0, y1, white, { seg: 5, finish: WOOD, cap: false }); }
          for (const [a, b] of [[y0 - .12, y0], [y1, y1 + .14]]) { const [x, , z] = g.P(s, a, .16); boxOn(x, z, 2.7, .24, a, b, nrm); }
        }
        else k.poly([g.P(.4, y0, .06), g.P(g.l - .4, y0, .06), g.P(g.l - .4, y1, .06), g.P(.4, y1, .06)], '#c9c5ba', WOOD, g.n);
        // the pair of Ionic columns, on pedestals, and the pilasters behind them at the corners
        for (const sg of [-1, 1]) {
          const [x, , z] = g.P(s + sg * 1.95, 0, .35);
          boxOn(x, z, .95, .95, TOWER + .7, TOWER + 1.95, nrm);
          boxOn(x, z, 1.1, 1.1, TOWER + 1.95, TOWER + 2.12, nrm);
          ionic(x, z, nrm, .3, TOWER + 2.12, S1 - .9);
        }
        // pediment on the entablature: raking cornice, a darker tympanum, an oculus
        const base = S1 + .1, hw = 2.7, pl = 3.45, along = [-fv, fu];
        const A = at(CU + fu * pl + along[0] * hw, CV + fv * pl + along[1] * hw), B = at(CU + fu * pl - along[0] * hw, CV + fv * pl - along[1] * hw), M = at(CU + fu * pl, CV + fv * pl);
        k.poly([[A[0], base, A[1]], [B[0], base, B[1]], [M[0], S1P, M[1]]], '#d8d3c6', WOOD, [nrm[0], 0, nrm[1]]);
        for (const [E, sg] of [[A, 1], [B, -1]]) { const q = pl - 2.2, V = (c, y, d) => [c[0] - nrm[0] * d, y, c[1] - nrm[1] * d]; k.poly([V(E, base, 0), V(M, S1P, 0), V(M, S1P, q), V(E, base, q)], '#d6d1c4', WOOD, [along[0] * sg * 1.5, hw, along[1] * sg * 1.5]); }
        if (near) {
          beam(k, [A[0], base + .08, A[1]], [M[0], S1P + .08, M[1]], .26, white, { finish: WOOD });
          beam(k, [B[0], base + .08, B[1]], [M[0], S1P + .08, M[1]], .26, white, { finish: WOOD });
          const q = (x, y) => [M[0] + along[0] * x + nrm[0] * .03, y, M[1] + along[1] * x + nrm[1] * .03];
          k.poly([q(1.75, base + .28), q(-1.75, base + .28), q(0, S1P - .42)], '#c9c4b6', WOOD, [nrm[0], 0, nrm[1]]);
        }
      }
      // corner pilasters
      for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const [x, z] = at(CU + su * 3.0, CV + sv * 3.0), nrm = dir(su, sv);
        k.box(x, z, .85, .85, TOWER + .7, S1 - .9, '#d6d1c4', { rot: ROT, finish: WOOD });
        k.box(x, z, 1.0, 1.0, TOWER + .7, TOWER + 1.05, white, { rot: ROT, finish: WOOD });
        k.box(x, z, 1.05, 1.05, S1 - 1.15, S1 - .9, white, { rot: ROT, finish: WOOD });
      }
    }
    modillions(capring, TOWER - .56, .42, .7, .18);
    // the belfry cornice: deeper, with modillions under it
    mould(k, sqRing(3.4), S1, [[0, -1.1], [.15, -1.1], [.15, -.85], [.6, -.75], [.6, -.45], [1.05, -.2], [1.05, .1]], trim);
    mould(k, sqRing(2.75), S1 - 1.1, [[0, 0], [.65, 0]], trim);
    k.cap(sqRing(4.45), S1 + .1, GREYLEAD, LEAD);
    modillions(sqRing(3.4), S1 - .78, .36, .55);
    if (mid) for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) urn(...at(CU + su * 3.95, CV + sv * 3.95), S1 + .1, 1);

    // Stage two: octagonal. A louvred arch with an archivolt on each main face, framed panels on the others, Corinthian colonnettes on the corners.
    const rr = STAGE2;
    shaft(oct(rr + .35), S1 + .1, S1 + 1.0, white, { ledge: S1 });
    k.cap(oct(rr + .35), S1 + 1, GREYLEAD, LEAD);
    shaft(oct(rr), S1 + 1, S2, white, { ledge: S2 - .95, board: BOARD });
    if (mid) {
      for (let i = 0; i < 8; i++) {
        const { main, g } = octFace(rr, i), s = g.l / 2;
        if (main) { louvreArch(g, s, S1 + 1.9, .82, 2.9); continue; }
        k.poly([g.P(s - .8, S1 + 1.7, off), g.P(s + .8, S1 + 1.7, off), g.P(s + .8, S2 - 1.0, off), g.P(s - .8, S2 - 1.0, off)], trim, WOOD, g.n);
        k.poly([g.P(s - .62, S1 + 1.9, off + .02), g.P(s + .62, S1 + 1.9, off + .02), g.P(s + .62, S2 - 1.2, off + .02), g.P(s - .62, S2 - 1.2, off + .02)], '#d6d1c4', WOOD, g.n);
        if (near) k.poly([g.P(s - .8, S1 + 4.5, off + .04), g.P(s + .8, S1 + 4.5, off + .04), g.P(s + .8, S1 + 4.72, off + .04), g.P(s - .8, S1 + 4.72, off + .04)], white, WOOD, g.n);
      }
      for (let i = 0; i < 8; i++) {
        const a = Math.PI / 8 + i * Math.PI / 4, [x, z] = at(CU + Math.cos(a) * (rr + .06), CV + Math.sin(a) * (rr + .06));
        corinthian(x, z, ROT + a, .24, S1 + 1.0, S2 - .1);
      }
    }
    mould(k, oct(rr + .05), S2, [[0, -.95], [.14, -.95], [.14, -.72], [.55, -.62], [.55, -.35], [.95, -.15], [.95, .08]], trim);
    modillions(oct(rr + .05), S2 - .66, .34, .5);
    k.cap(oct(rr + 1.078), S2 + .08, GREYLEAD, LEAD);
    balustrade(oct(rr + .6), S2 + .08, .55);
    if (mid) for (let i = 0; i < 4; i++) { const a = (i + .5) * Math.PI / 2; urn(...at(CU + Math.cos(a) * (rr + .7), CV + Math.sin(a) * (rr + .7)), S2 + .08, .85); }

    // Stage three: a smaller octagon with a glazed arched window on each main face and its own colonnettes.
    const r3 = STAGE3;
    shaft(oct(r3 + .5), S2 + .1, S2 + 1.2, white, { ledge: S2 });
    k.cap(oct(r3 + .5), S2 + 1.2, GREYLEAD, LEAD);
    shaft(oct(r3), S2 + 1.2, S3, white, { ledge: S3 - .7, board: BOARD });
    if (mid) {
      for (let i = 0; i < 8; i++) {
        const { main, g } = octFace(r3, i), s = g.l / 2;
        if (!main) { k.poly([g.P(s - .5, S2 + 1.5, off), g.P(s + .5, S2 + 1.5, off), g.P(s + .5, S3 - .9, off), g.P(s - .5, S3 - .9, off)], '#d6d1c4', WOOD, g.n); continue; }
        const w = .62, y0 = S2 + 1.85, sp = y0 + 2.1, n = T(10), a = flat2(g.P(0, 0)), b = flat2(g.P(g.l, 0)), q = span(a, b), f = q.n[0] * g.n[0] + q.n[1] * g.n[2] > 0 ? q : span(b, a);
        sash(k, f, s, y0, sp, w * 2, off, { bars: [3, 5], arch: true, id: [30 + i, 2] });
        for (let j = 0; j < n; j++) { const a0 = Math.PI - j / n * Math.PI, a1 = Math.PI - (j + 1) / n * Math.PI, wo = w + .2; k.poly([g.P(s + Math.cos(a0) * w, sp + Math.sin(a0) * w, off + .03), g.P(s + Math.cos(a0) * wo, sp + Math.sin(a0) * wo, off + .03), g.P(s + Math.cos(a1) * wo, sp + Math.sin(a1) * wo, off + .03), g.P(s + Math.cos(a1) * w, sp + Math.sin(a1) * w, off + .03)], white, WOOD, g.n); }
        for (const sg of [-1, 1]) k.poly([g.P(s + sg * w, y0, off + .03), g.P(s + sg * (w + .2), y0, off + .03), g.P(s + sg * (w + .2), sp, off + .03), g.P(s + sg * w, sp, off + .03)], white, WOOD, g.n);
      }
      for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4, [x, z] = at(CU + Math.cos(a) * (r3 + .05), CV + Math.sin(a) * (r3 + .05)); corinthian(x, z, ROT + a, .16, S2 + 1.2, S3 - .1); }
    }
    mould(k, oct(r3 + .05), S3, [[0, -.7], [.12, -.7], [.12, -.5], [.45, -.42], [.45, -.2], [.8, -.05], [.8, .08]], trim);
    modillions(oct(r3 + .05), S3 - .5, .27, .45);
    k.cap(oct(r3 + .916), S3 + .08, GREYLEAD, LEAD);
    balustrade(oct(r3 + .4), S3 + .08, .5);
    if (mid && (lod === 0 || !k.mobile)) for (let i = 0; i < 4; i++) { const a = (i + .5) * Math.PI / 2; urn(...at(CU + Math.cos(a) * (r3 + .45), CV + Math.sin(a) * (r3 + .45)), S3 + .08, .7); }

    const rl = 1.4;
    shaft(oct(rl), S3 + .05, LANT, white, { ledge: LANT - .45 });
    if (mid) {
      for (let i = 0; i < 8; i++) {
        const { main } = octFace(rl, i), am = (i + 1) * Math.PI / 4, r0 = rl * Math.cos(Math.PI / 8), h = rl * Math.sin(Math.PI / 8), o = dir(Math.cos(am), Math.sin(am)), t = dir(-Math.sin(am), Math.cos(am)), c = at(CU + Math.cos(am) * r0, CV + Math.sin(am) * r0);
        if (!main && lod) continue;
        const q = span([c[0] - t[0] * h, c[1] - t[1] * h], [c[0] + t[0] * h, c[1] + t[1] * h]), f = q.n[0] * o[0] + q.n[1] * o[1] > 0 ? q : span(q.b, q.a), cy = S3 + 1.85, ring = lod ? 10 : 16;
        glazed(k, f, Array.from({ length: ring }, (_, j) => [h + Math.cos(j / ring * Math.PI * 2) * .44, cy + Math.sin(j / ring * Math.PI * 2) * .44]), off, { at: [h - .5, cy - .5], bay: 1, floor: 1, win: [.94, .94], id: [40 + i, 2] });
        hoop(k, f, h, cy, .43, .53, 0, off + .09, trim, { a1: Math.PI * 2, seg: ring, inner: !lod });
        if (near) for (let j = 0; j < 4; j++) { const a = j / 4 * Math.PI; beam(k, f.at(h - Math.cos(a) * .43, off + .03, cy - Math.sin(a) * .43), f.at(h + Math.cos(a) * .43, off + .03, cy + Math.sin(a) * .43), .05, trim, { finish: WOOD }); }
      }
      mould(k, oct(rl + .05), LANT, [[0, -.45], [.1, -.45], [.1, -.28], [.32, -.22], [.32, -.1], [.5, -.03], [.5, .06]], trim);
    }
    k.cap(oct(rl + .591), LANT + .06, GREYLEAD, LEAD);
    // The needle: an eight-sided spire, slender from its foot, with a collar partway up, a gilt ball and the weathervane.
    const R0 = NEEDLE, R1 = R0 * .76, R2 = R0 * .7, R3 = R0 * .24;
    k.loft(tidy(oct(R0)), LANT + .05, tidy(oct(R1)), RING, white, WOOD);
    shaft(oct(R1 + .1), RING - .12, RING + .18);
    k.cap(oct(R1 + .1), RING + .18, GREYLEAD, LEAD);
    k.loft(tidy(oct(R2)), RING + .15, tidy(oct(R3)), NECK, white, WOOD);
    k.cyl(...C, R3 + .14, R3 + .1, NECK - .05, NECK + .2, white, { seg: 8, finish: WOOD });
    k.cyl(...C, .2, .17, NECK + .2, SPIRE - .25, white, { seg: 8, finish: WOOD, cap: false });
    k.cyl(...C, .14, .32, SPIRE - .3, SPIRE, gold, { seg: 10, finish: SURF.BRASS, cap: false }); k.cyl(...C, .32, .1, SPIRE, SPIRE + .3, gold, { seg: 10, finish: SURF.BRASS });
    k.cyl(...C, .06, .03, SPIRE + .25, TIP, iron, { seg: 5, finish: SURF.IRON, cap: false });
    if (mid) {
      const d = dir(1, 0);
      beam(k, [C[0] - d[0] * 1.2, TIP - .6, C[1] - d[1] * 1.2], [C[0] + d[0] * 1.5, TIP - .6, C[1] + d[1] * 1.5], .1, gold, { finish: SURF.BRASS });
      k.poly([[C[0] + d[0] * 1.5, TIP - .6 - .35, C[1] + d[1] * 1.5], [C[0] + d[0] * 1.5, TIP - .6 + .35, C[1] + d[1] * 1.5], [C[0] + d[0] * 2.1, TIP - .6, C[1] + d[1] * 2.1]], gold, SURF.BRASS, [-d[1], 0, d[0]]);
    }
    wash.body();
    if (!lod) for (const l of LANTERNS) for (const [x, z] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) wash.face([[-.1, -.2], [.1, -.2], [.14, .18], [-.14, .18]].map(([q, y]) => [l[0] + x * .15 - z * q, l[1] + y, l[2] + z * .15 + x * q]), [1, .78, .42]);
    wash.finish();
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

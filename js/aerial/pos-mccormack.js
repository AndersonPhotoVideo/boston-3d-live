import { SURF, PROFILE, tidy, inset } from './kit.js';
import { onTod, untilGone } from '../night.js';

// John W. McCormack Post Office and Courthouse, 5 Post Office Square (Cram & Ferguson, 1931-33), civic metres.
// It stands on the block between Milk (south), Water (north), Devonshire (west) and Congress Street (east); the old hero on the
// other side of Pearl Street was 260 Franklin Street. Sources: Commons photographs mc1-mc19 (_review/post-office-square/SOURCES-mccormack.txt),
// the 1930s postcard (two towers round a low crenellated entrance wing) and the BPDA 3D Smart Model '5 POST OFFICE SQ' (tile BOS_H_4).
//
// Mass (BPDA roof raster, _review/post-office-square/mccormack/bpda-heights.png): an H-shaped block.
//   north wing  x -31..28, z 256..273 (23 m deep east of x 10)   flat 80 m, the east end a 85 m tower
//   south wing  x -31..28, z 310..326 (23 m deep east of x 10)   flat 80 m, the east end a 85 m tower
//   west tower  x -31..-11, z 273..310                           105 m, the crown block to 107.6 m
//   court       x -11..10, z 273..310                            27 m, the light court (dark in the aerial photo)
//   entrance wing x 10..28, z 279..303                           30 m, crenellated, the portal on Congress Street
// Photos: pale grey-blue limestone shafts of long dark window strips between flat piers; the tops step back in tiers with
// stepped corners and eagle reliefs; a black granite base with a Greek-key band and green bronze grilles; the Congress Street
// portal is three bays of stepped piers over bronze-framed three-storey windows.
const NW = [-32.2, 257.1], NE = [27.7, 255.6], SE = [29.3, 325.3], SW = [-30.5, 326.7];
// The block drawn on a plain rectangle x -31.5..28.5, z 256..326.5 and laid onto the mapped (slightly skewed) outline.
const X0 = -31.5, X1 = 28.5, Z0 = 256, Z1 = 326.5;
const Q = ([x, z]) => {
  const s = (x - X0) / (X1 - X0), t = (z - Z0) / (Z1 - Z0);
  const n = [NW[0] + (NE[0] - NW[0]) * s, NW[1] + (NE[1] - NW[1]) * s], m = [SW[0] + (SE[0] - SW[0]) * s, SW[1] + (SE[1] - SW[1]) * s];
  return [n[0] + (m[0] - n[0]) * t, n[1] + (m[1] - n[1]) * t];
};
const ring = pts => pts.map(Q);
const OUT = [NW, NE, SE, SW];

const NORTH = ring([[X0, Z0], [X1, Z0], [X1, 279], [10, 279], [10, 273], [X0, 273]]);
const SOUTH = ring([[X0, 310], [10, 310], [10, 303], [X1, 303], [X1, Z1], [X0, Z1]]);
const WEST = ring([[X0, 273], [-11, 273], [-11, 310], [X0, 310]]);
const COURT = ring([[-11, 273], [10, 273], [10, 310], [-11, 310]]);
const ENTRY = ring([[10, 279], [X1, 279], [X1, 303], [10, 303]]);

// Smooth pale limestone: PAINT is a plain tinted wall with only broad weathering, so no block checkerboard (the ASHLAR texture's per-block tone reads blotchy on this building).
const lime = '#c3c1b9', limeLit = '#cecbc2', granite = '#5f6a68', buff = '#b6ad98', roofing = '#6d6c68', bronze = '#4f8f80';
// The long vertical window strips: dark glass between flat piers, two narrow lights to a bay.
const strips = { wall: lime, finish: SURF.PAINT, glass: '#1c2429', refl: .28, bay: 2.05, floor: 20, win: [.5, .97], recess: .5, bars: [0, 4] };
const podium = { wall: lime, finish: SURF.PAINT, glass: '#1e262b', refl: .3, bay: 4.6, floor: 5.8, win: [.62, .86], recess: .5, bars: [2, 1], metal: .25 };
const topWin = { wall: lime, finish: SURF.PAINT, glass: '#1c2429', refl: .28, bay: 4.1, floor: 12, win: [.3, .96], recess: .5, bars: [0, 3] };
const base = { wall: granite, finish: SURF.GRANITE, blank: true };
const PORTAL_BAY = 6;
const court = { wall: buff, finish: SURF.PAINT, glass: '#242a2d', refl: .22, bay: 3.2, floor: 3.9, win: [.45, .8], recess: .3, bars: [1, 1] };

const lamps = [], glow = new Set();
const relight = () => onTod('pos-mccormack-lights', cur => { for (const m of glow) m.visible = cur.night > .15; });
function nightOnly(k) {
  const m = k.extras[k.extras.length - 1];
  if (!m) return;
  m.visible = false; glow.add(m); untilGone(glow, m, m.geometry); relight();
}

export const pos_mccormack = [{
  name: 'McCormack Post Office and Courthouse', home: 'civic', wide: true, ghost: true, anchor: [-1, 291], height: 107.6, outline: [OUT], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0;
    const B = 4.4, KEY = 5.0, POD = 16.5, SHAFT = 62, T2 = 74, TOP = 80;
    const roof = { floor: roofing, wall: limeLit, height: .9, finish: SURF.PAINT, coping: limeLit };
    // Walls by height band: the black granite base, the podium of big bronze windows, then the shaft of strips.
    const wings = [NORTH, SOUTH];
    for (const r of wings) {
      const t = tidy(r);
      k.prism(t, 0, B, base, false);
      k.prism(t, B, POD, podium, false);
      k.prism(t, POD, SHAFT, strips, false);
      const t2 = tidy(inset(r, 1.2)), t3 = tidy(inset(r, 2.6));
      k.prism(t2, SHAFT, T2, topWin, false);
      k.prism(t3, T2, TOP, topWin, roof);
      // the stepped corners of the crown: a second, narrower stub at each corner reads as the step in the photographs
      if (mid) { k.cap(t, SHAFT, roofing); k.cap(t2, T2, roofing); }
    }
    // The two east towers carry a slightly higher crown block (BPDA 85-87 m).
    for (const z of [[259.5, 275.5], [306.5, 323.0]]) k.prism(ring([[13.5, z[0]], [25.5, z[0]], [25.5, z[1]], [13.5, z[1]]]), TOP, 85, { ...topWin, win: [.3, .6] }, roof);
    // West tower: shaft to 92, then two tiers, the pale crown block and the flag mast.
    const w = tidy(WEST), w2 = tidy(inset(WEST, 2.2)), w3 = tidy(inset(WEST, 4.4));
    k.prism(w, 0, B, base, false);
    k.prism(w, B, POD, podium, false);
    k.prism(w, POD, 92, strips, false);
    k.prism(w2, 92, 100, topWin, false);
    k.prism(w3, 100, 105, topWin, roof);
    k.cap(w, 92, roofing); k.cap(w2, 100, roofing);
    k.prism(ring([[-19.5, 283], [-12.5, 283], [-12.5, 294], [-19.5, 294]]), 105, 107.6, { wall: limeLit, finish: SURF.PAINT, blank: true }, roof);
    k.cyl(...Q([-16, 288.5]), .2, .1, 107.6, 117, '#5d5f5f', { seg: 6, metal: true });
    k.box(...Q([-16, 288.5]), 3.2, .16, 113.6, 113.8, '#5d5f5f', { metal: true });
    // The light court: buff walls to 27 m, a dark floor.
    k.prism(tidy(COURT), 0, 27, court, { floor: '#3a3b3b', wall: buff, height: .8 });
    // Entrance wing: granite base, three bays of bronze windows between stepped piers, the crenellated parapet at 30 m.
    const e = tidy(ENTRY);
    k.prism(e, 0, B, base, false);
    k.prism(e, B, 30, { ...podium, glass: '#0f171b', refl: .22, floor: 25.6, win: [.8, .94], bay: PORTAL_BAY, recess: 1.1, bars: [2, 7], metal: .35 }, roof);
    if (!mid) return;
    // Bands: the Greek key course on the base, the relief course at the top of the podium, cornices under each setback.
    for (const r of [NORTH, SOUTH, WEST, ENTRY]) {
      k.sweep(tidy(r), KEY, [[0, -.25], [.16, -.25], [.16, .25], [0, .3]], '#c3c6c5', { finish: SURF.PAINT });
      k.sweep(tidy(r), POD, PROFILE.band, limeLit, { finish: SURF.PAINT });
    }
    for (const [r, y] of [[NORTH, SHAFT], [SOUTH, SHAFT], [NORTH, T2], [SOUTH, T2]]) k.sweep(tidy(inset(r, r === NORTH || r === SOUTH ? (y === SHAFT ? 1.2 : 2.6) : 0)), y - .3, PROFILE.band, limeLit, { finish: SURF.PAINT });
    k.sweep(w, 92, PROFILE.band, limeLit, { finish: SURF.PAINT });
    // Parapet piers on the entrance wing, 30 to 33.4 m, every 3 m along the Congress and Milk-Water faces.
    const ec = tidy(ENTRY);
    for (let i = 0; i < ec.length; i++) {
      const p = ec[i], q = ec[(i + 1) % ec.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (L > 12) k.fins(p, q, 30, 33.4, { every: 3.1, w: 1.1, out: .15, colour: limeLit, finish: SURF.PAINT, ends: true });
    }
    // The Congress Street portal: five tall stepped piers from the base cornice to the parapet, each with a narrower stepped face and
    // three flutes, framing four recessed three-storey bays of dark bronze-framed glass (photographs mc1, mc2).
    const [pa, pb] = [Q([X1, 303]), Q([X1, 279])];
    const PL = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]), pu = [(pb[0] - pa[0]) / PL, (pb[1] - pa[1]) / PL];
    const shift = (pt, d) => [pt[0] + pu[0] * d, pt[1] + pu[1] * d];
    const pier = { every: PL / 4, ends: true, finish: SURF.PAINT };
    k.fins(pa, pb, B, 33.4, { ...pier, w: 2.4, out: 1.0, colour: limeLit });
    k.fins(pa, pb, B + 1, 31.2, { ...pier, w: 1.5, out: 1.7, colour: lime });
    for (const d of [-.5, 0, .5]) k.fins(shift(pa, d), shift(pb, d), B + 2, 29.6, { ...pier, w: .22, out: 2.0, colour: limeLit });
    // Deep fluted piers on the long Milk Street and Water Street faces: the strips sit between them.
    for (const [r, y0, y1] of [[NORTH, POD, SHAFT], [SOUTH, POD, SHAFT], [WEST, POD, 92]]) {
      const t = tidy(r);
      for (let i = 0; i < t.length; i++) {
        const p = t[i], q = t[(i + 1) % t.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (L > 14) k.fins(p, q, y0, y1, { every: L / Math.max(1, Math.round(L / 4.1)), w: .55, out: .3, colour: limeLit, finish: SURF.PAINT, ends: false });
      }
    }
    // Recessed bronze doors and stepped transoms between the five
    // Congress Street piers. Carry the vertical rhythm down to the kerb.
    const normal=[-pu[1],pu[0]], rot=Math.atan2(pu[1],pu[0]);
    for(let i=0;i<4;i++){
      const c=shift(pa,PL*(i+.5)/4);
      const at=(u,d)=>[c[0]+pu[0]*u+normal[0]*d,c[1]+pu[1]*u+normal[1]*d];
      k.box(...at(0,.14),3.9,.4,0,B,'#1b292b',{rot});
      for(const u of [-1.72,0,1.72])k.box(...at(u,.43),.14,.2,0,B,bronze,{rot,metal:true});
      for(const y of [3,3.55,4.1])k.box(...at(0,.42),3.55,.19,y,y+.12,bronze,{rot,metal:true});
      for(let j=0;j<3;j++)k.box(...at(0,.31+j*.17),4.6-j*.4,.42,B+j*.25,B+.26+j*.25,limeLit,{rot});
    }
    if (!near) return;
    // Green bronze grilles in the black granite, as on the Milk and Devonshire Street faces.
    for (const [r] of [[SOUTH], [NORTH], [WEST]]) {
      const t = tidy(r);
      for (let i = 0; i < t.length; i++) {
        const p = t[i], q = t[(i + 1) % t.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (L < 14) continue;
        const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-u[1], u[0]], rot = Math.atan2(u[1], u[0]);
        for (let s = 9; s < L - 5; s += 14) {
          const at = (d, o) => [p[0] + u[0] * (s + o) + n[0] * d, p[1] + u[1] * (s + o) + n[1] * d];
          k.box(...at(.08, 0), 1.9, .2, .7, 3.6, bronze, { rot, metal: true });
          k.box(...at(.14, 0), 1.5, .2, 1.0, 3.3, '#27433d', { rot });
          for (const o of [-.45, 0, .45]) k.box(...at(.2, o), .09, .1, 1.0, 3.3, bronze, { rot, metal: true });
        }
      }
    }
    // Night: warm lamps in the portal bays and over the Milk Street door.
    const pts = [];
    for (let i = 0; i < 4; i++) { const [x, z] = Q([X1 - .6, 282 + i * 6]); pts.push([x, 6.2, z, '#ffd9a0']); }
    for (let i = 0; i < 6; i++) { const [x, z] = Q([-24 + i * 9, Z1 + .5]); pts.push([x, 4.8, z, '#ffd9a0']); }
    k.bulbs(pts, .16, 1.6); nightOnly(k);
  },
}];

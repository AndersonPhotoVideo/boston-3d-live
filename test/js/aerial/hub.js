import { SURF, tidy, beam, inset, rng } from './kit.js';
import { onTod, untilGone } from '../night.js';

// The Hub on Causeway and the North Station entrance on Causeway Street, built over the old Boston Garden site.
// Sources (Wikimedia Commons, listed in _review/td-garden/SOURCES.txt): Hub on Causeway Residential Tower and Office Tower
// (Percival Kestreltail), "Hub on Causeway and North Station entrance, October 2020" and "Causeway Street entrance to North
// Station complex, April 2022", "The Hub on Causeway (54960894394)", "TD Garden Entrance, Boston (50203127996)".
// Footprints: OpenStreetMap ways 660623142 (Hub50House), 660623149 (citizenM), 813262900 (office tower) and the podium parts, which
// match the BPDA 3D model (BOS_H_3, "Nashua Street Residences") to about a metre. Heights are read off that model:
// podium 35.6 m, citizenM 65 m, passage roof 32 m, office base 40 m, office tower 156 m, Hub50House 145.4 m to its roof.
// Everything sits on one grid turned like the arena: a runs along Causeway Street (north-east), b runs out toward the street.
// The Causeway Street Elevated came down in 2004 (Commons: "Causeway Street Elevated under deconstruction, September 2004"),
// so nothing is drawn over the street. The Green Line now runs on the Lechmere viaduct, which belongs to the rail layer.
const rot = -.622, COS = Math.cos(rot), SIN = Math.sin(rot);
export const AX = [COS, SIN], AZ = [-SIN, COS];
const G = [140.65, 324.9];                                    // middle of the North Station gate on Causeway Street
export const at = (a, b) => [G[0] + AX[0] * a + AZ[0] * b, G[1] + AX[1] * a + AZ[1] * b];
const quad = (a0, a1, b0, b1) => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];
// Which way a wall of a tidied ring looks: front (toward Causeway), back, east (toward the office tower) or west.
const face = (p, q) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
  const v = n[0] * AZ[0] + n[1] * AZ[1], u = n[0] * AX[0] + n[1] * AX[1];
  return v > .7 ? 'front' : v < -.7 ? 'back' : u > 0 ? 'east' : 'west';
};

// ---------- night: lit signs and glass ----------
const lamps = new Map(), lights = new Set();
const relight = () => onTod('td-garden-lights', cur => {
  for (const [m, [base, gain]] of lamps) m.emissiveIntensity = base + gain * cur.night;
  for (const m of lights) m.visible = cur.night > .15;
});
// Call right after k.sign(): the sign glows at its day level and brightens as the light goes.
export function lit(k, base, gain) {
  const m = k.extras[k.extras.length - 1]?.material;
  if (!m) return;
  m.emissiveIntensity = base;
  lamps.set(m, [base, gain]);
  untilGone(lamps, m);
  relight();
}
// Call right after k.bulbs(): the lamps are only shown at night.
export function nightOnly(k) {
  const m = k.extras[k.extras.length - 1];
  if (!m) return;
  m.visible = false; m.userData.night = true;
  lights.add(m);
  untilGone(lights, m, m.geometry);
  relight();
}
// The green TD square beside the yellow name, as on the entrances (Commons "West entrance to North Station, October 2020").
export function tdGarden(c, W, H) {
  const s = H * .9;
  c.font = `900 ${H * .78}px Arial, sans-serif`;
  const tw = c.measureText('GARDEN').width, x0 = (W - s * 1.12 - tw) / 2;
  c.fillStyle = '#35a43a'; c.fillRect(x0, (H - s) / 2, s, s);
  c.fillStyle = '#fff'; c.font = `900 ${s * .55}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('TD', x0 + s / 2, H / 2 + s * .03);
  c.font = `900 ${H * .78}px Arial, sans-serif`; c.textAlign = 'left';
  c.lineWidth = H * .05; c.strokeStyle = '#2b2410'; c.strokeText('GARDEN', x0 + s * 1.12, H / 2 + H * .03);
  c.fillStyle = '#f0b400'; c.fillText('GARDEN', x0 + s * 1.12, H / 2 + H * .03);
}
const lettering = (text, colour, weight = 700) => (c, W, H) => {
  c.font = `${weight} ${H * .8}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = colour; c.fillText(text, W / 2, H / 2 + H * .03, W * .98);
};

// ---------- footprints ----------
const PODIUM = [[148.9, 318.9], [115.2, 271.6], [98.2, 284.4], [42.7, 323.6], [76.4, 371.3], [93.5, 358.7]];       // OSM podium part, 8 storeys + base
const PASSAGE = quad(-10.2, 10.2, -58, .3);                                                                         // the gate and the atrium behind it
const CITIZEN = [[125.2, 320.7], [115.6, 307.2], [78.8, 334.5], [86.9, 347.8]];                                      // citizenM
const R22 = [[93.5, 358.7], [78.8, 334.5], [60.2, 311.2], [42.7, 323.6], [76.4, 371.3]];                            // Hub50House
const BASE = [[115.2, 271.6], [168.3, 234.3], [203.8, 284.2], [150.7, 321.5]];                                      // office tower base
const TOWER = [[146.0, 314.8], [151.7, 311.0], [154.5, 314.4], [189.6, 289.4], [165.7, 256.0], [160.2, 259.8], [156.3, 255.1], [121.0, 279.8]];
const POD = 35.6, CITY = 62, ATRIUM = 32, MID = 40, OFFICE = 156;      // office tower: BPDA 156 m, CTBUH 155 m, 31 floors (it looks shorter in the Portland St photo because it stands further back)

const store = { wall: '#2d3033', glass: '#4f6270', refl: .32, bay: 4.2, floor: 6, win: [.88, .84], recess: .2, bars: [2, 0] };
const tan = { wall: '#c3ab82', finish: SURF.BRICK, glass: '#2f3a43', refl: .25, bay: 3.6, floor: 4.2, win: [.5, .58], recess: .3, bars: [1, 1] };      // the Banners building beside the gate
const lime = { wall: '#d8cdb2', glass: '#3a4a56', refl: .3, bay: 4.2, floor: 4.6, win: [.66, .8], recess: .35, bars: [1, 1] };                      // Hub50House podium, cream limestone
const dark = { wall: '#2b2b2e', finish: SURF.BRICK, glass: '#2c3a44', refl: .25, bay: 4, floor: 4.2, win: [.5, .6], recess: .3, bars: [1, 1] };
const band = { wall: '#2a2d31', glass: '#33414c', refl: .3, bay: 4.4, floor: 4, win: [.7, .7], recess: .5, bars: [2, 0] };                          // the dark recessed band under the tower
// Hub50House reads as dark blue glass with thin white frame lines (Commons "The Hub on Causeway (54960894394)").
const tower = { wall: '#e4e8ea', glass: '#22405c', refl: .55, bay: 3.3, floor: 3.45, win: [.98, .95], recess: .08, bars: [0, 0] };   // big panes: the white mullions are drawn on top

// Drawing helpers for the lit shop windows and signs.
const bays = (n, warm, frame = '#1b1e21', top = .16) => (c, W, H) => {
  c.fillStyle = frame; c.fillRect(0, 0, W, H);
  const w = W / n;
  for (let i = 0; i < n; i++) {
    const g = c.createLinearGradient(0, H * top, 0, H); g.addColorStop(0, warm[0]); g.addColorStop(1, warm[1]);
    c.fillStyle = g; c.fillRect(i * w + 5, H * top, w - 10, H * (1 - top) - 3);
  }
  c.fillStyle = 'rgba(0,0,0,.28)';
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) c.fillRect(i * w + w * (.18 + j * .27), H * .62, w * .12, H * .38);     // diners and shelves as dark shapes
};
const shopSign = (a, b, bg, fg, small) => (c, W, H) => {
  c.fillStyle = bg; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fg;
  c.font = `700 ${H * (small ? .52 : .7)}px Arial, sans-serif`; c.fillText(a, W / 2, small ? H * .36 : H / 2, W * .94);
  if (small) { c.font = `700 ${H * .3}px Arial, sans-serif`; c.fillText(b, W / 2, H * .78, W * .9); }
};
const verizon = (c, W, H) => {
  c.fillStyle = '#17191b'; c.fillRect(0, 0, W, H); c.textBaseline = 'middle'; c.textAlign = 'left';
  c.font = `700 ${H * .6}px Arial, sans-serif`; const tw = c.measureText('verizon').width, x0 = (W - tw - H * .5) / 2;
  c.fillStyle = '#f4f4f2'; c.fillText('verizon', x0, H / 2);
  c.strokeStyle = '#ee0000'; c.lineWidth = H * .13; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 + tw + H * .06, H * .3); c.lineTo(x0 + tw + H * .24, H * .62); c.lineTo(x0 + tw + H * .52, H * .12); c.stroke();
};
const banner = (c, W, H) => {                                           // the tall black BANNERS flag on the tan wall
  c.fillStyle = '#1d1d20'; c.fillRect(0, 0, W, H); c.fillStyle = '#f1ece0'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 ${W * .62}px Arial, sans-serif`; const t = 'BANNERS';
  for (let i = 0; i < t.length; i++) c.fillText(t[i], W / 2, H * (.07 + i * .085));
  c.font = `700 ${W * .19}px Arial, sans-serif`; c.fillText('KITCHEN', W / 2, H * .8); c.fillText('& TAP', W / 2, H * .86);
};

const blade = (c, W, H) => {                                            // the tall black theatre blade sign with its red disc
  c.fillStyle = '#17181a'; c.fillRect(0, 0, W, H); c.fillStyle = '#c4161c'; c.beginPath(); c.arc(W / 2, W * .62, W * .42, 0, 7); c.fill();
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${W * .34}px Arial, sans-serif`; c.fillText('amc', W / 2, W * .62, W * .78);
  c.font = `700 ${W * .46}px Arial, sans-serif`; const t = 'THEATRES';
  for (let i = 0; i < t.length; i++) c.fillText(t[i], W / 2, W * 1.35 + i * (H - W * 1.5) / 7.5);
};

export const hubPodium = {
  name: 'The Hub on Causeway podium', home: 'zakim', wide: true, ghost: true, height: CITY, outline: [PODIUM], error: [.2, 1, 3.5],
  // The podium takes over buildings whose stoops and bays were solids on origin/main. One of them kept a street lamp off the kerb at the
  // Portland Street corner; without it the generator puts a lamp there. Taken out here, after the layout, so no tree, lamp or car moves.
  after(world, streets, to) {
    const [x, z] = to(98.46, 356.2);
    dropLamps(streets, l => Math.hypot(l.x - x, l.z - z) < .6);
  },
  build(k) {
    const near = k.lod === 0, mid = k.lod < 2;
    const WEST = tidy(quad(-79.4, -57, -58, .2)), BAN = tidy(quad(-57, -10.2, -58, .2));
    // Hub50House podium: a glazed street floor in dark frames, cream limestone and dark glazed bays in layers on the Causeway face, black louvres
    // on the Portland side, up to the dark recessed band that the tower's open pillar level stands on.
    const bigGlass = { wall: '#25282b', glass: '#6f8ea4', refl: .4, bay: 5.5, floor: 7.2, win: [.9, .9], recess: .22, bars: [1, 0] };
    const louver = { wall: '#2a2c2f', glass: '#555b61', refl: .25, bay: 4, floor: 1.3, win: [.96, .55], recess: .25, bars: [0, 0], metal: .7 };
    k.prism(WEST, 0, 7.2, (i, p, q) => face(p, q) === 'front' ? bigGlass : store, false);
    k.prism(WEST, 7.2, 28, (i, p, q) => face(p, q) === 'front' ? lime : face(p, q) === 'west' ? louver : dark, false);
    k.cap(WEST, 28, '#6a6a6c');
    const BA = tidy(inset(WEST, 1.5));
    k.prism(BA, 28, POD, band, false);
    k.cap(BA, POD, '#5c5c5e');
    // The Banners building: tan brick, big dark glass bays, up to the 35.6 m cornice, and citizenM on top of its back half.
    k.prism(BAN, 0, 6.2, (i, p, q) => face(p, q) === 'east' ? { ...tan, win: [.6, .5], floor: 6.2 } : store, false);
    k.prism(BAN, 6.2, POD, (i, p, q) => face(p, q) === 'back' ? dark : tan, false);
    k.cap(BAN, POD, '#78746c');
    k.prism(tidy(quad(-57, -10.2, -29, -12.6)), POD, CITY, { wall: '#2c3034', glass: '#445560', refl: .35, bay: 3.6, floor: 3.3, win: [.8, .78], recess: .25, bars: [1, 1] }, { floor: '#77736b', wall: '#3a3d40', height: .9 });
    if (!mid) return;
    k.sweep(BAN, 6.2, [[0, -.25], [.2, -.25], [.2, 0], [0, 0]], '#8a826f');
    // The black canopy over the Banners shopfront, with its teal edge.
    k.box(...at(-34.1, 1.7), 47.8, 3, 5.4, 5.9, '#26292c', { rot, metal: true });
    k.box(...at(-34.1, 3.2), 47.8, .22, 5.2, 5.9, '#2f7f6f', { rot });
    // Banners Kitchen & Tap: lit window under the canopy, the sign over it and the black flag up the tan wall.
    const [wx, wz] = at(-23.5, .32);
    k.sign(wx, 2.8, wz, 25, 4.8, AZ, bays(6, ['#f6c97c', '#d89a4a']), { glow: .25, px: 1024 }); lit(k, .25, 1.4);
    const [sx, sz] = at(-23.5, .34);
    k.sign(sx, 7.5, sz, 12, 1.7, AZ, shopSign('BANNERS', 'KITCHEN & TAP', '#1c1c1f', '#f1ece0', true), { glow: .3, px: 512 }); lit(k, .3, 1.8);
    const [fx, fz] = at(-15.5, .34);
    k.sign(fx, 17, fz, 1.5, 11, AZ, banner, { glow: .3, px: 256 }); lit(k, .3, 1.6);
    // The Causeway face of the Hub50House podium: three tall dark-framed glazed bays standing proud of the cream stone, and the vertical theatre sign.
    for (const a of [-75.6, -68.3, -61.0]) k.prism(tidy(quad(a - 2.2, a + 2.2, .2, .5)), 8.4, 26, { wall: '#202326', glass: '#4f7088', refl: .5, bay: 2.2, floor: 4.4, win: [.86, .92], recess: .2, bars: [1, 1] }, '#1d2023');
    k.sweep(WEST, 7.4, [[0, -.2], [.28, -.2], [.28, 0], [0, 0]], '#1d2023');
    k.sweep(WEST, 27.2, [[0, -.2], [.28, -.2], [.28, 0], [0, 0]], '#1d2023');
    const [bx, bz] = at(-79.6, .9), diag = [AZ[0] - AX[0], AZ[1] - AX[1]], dl = Math.hypot(...diag);
    k.sign(bx, 15.5, bz, 2.3, 13, [diag[0] / dl, diag[1] / dl], blade, { glow: .3, px: 256 }); lit(k, .3, 1.5);
    if (!near) return;
    // Cream stone piers on the Hub50House podium front and the Banners cornice; rooftop plant on the podium.
    k.fins(at(-79.4, .2), at(-57, .2), 6.2, 28, { every: 4.2, w: .5, out: .3, colour: '#e6dcc4', ends: true });
    k.fins(at(-57, .2), at(-10.2, .2), 6.2, POD, { every: 3.6, w: .4, out: .22, colour: '#cdb88f', ends: true });
    for (let i = 0; i < 4; i++) { const [x, z] = at(-48 + i * 8, -46 + (i % 2) * 6); k.box(x, z, 4, 3, POD, POD + 2.6 + (i % 3) * .5, '#9a9da0', { rot, metal: true }); }
  },
};

// Hub50House: a slim slab of dark blue glass with white mullion lines that run the full height and shift sideways between zones, a dark
// balcony slot, notched corners, and a crown that slopes up along the length to one corner, where an open white frame stands.
const unit2 = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
// Cut a square notch of side d out of every corner listed (ring points in order, so the notch is stepped).
function notch(ring, picks, d) {
  const n = ring.length, out = [];
  ring.forEach((p, i) => {
    if (!picks.includes(i)) return out.push(p);
    const ua = unit2(p, ring[(i + n - 1) % n]), ub = unit2(p, ring[(i + 1) % n]);
    out.push([p[0] + ua[0] * d, p[1] + ua[1] * d], [p[0] + (ua[0] + ub[0]) * d, p[1] + (ua[1] + ub[1]) * d], [p[0] + ub[0] * d, p[1] + ub[1] * d]);
  });
  return out;
}
const nearest = (ring, pt) => ring.reduce((m, p, i) => Math.hypot(p[0] - pt[0], p[1] - pt[1]) < Math.hypot(ring[m][0] - pt[0], ring[m][1] - pt[1]) ? i : m, 0);
// The corner square cut out by notch(): the corner point and the three points that replace it.
const notchSquare = (ring, i, d) => {
  const n = ring.length, p = ring[i], ua = unit2(p, ring[(i + n - 1) % n]), ub = unit2(p, ring[(i + 1) % n]);
  return [p, [p[0] + ua[0] * d, p[1] + ua[1] * d], [p[0] + (ua[0] + ub[0]) * d, p[1] + (ua[1] + ub[1]) * d], [p[0] + ub[0] * d, p[1] + ub[1] * d]];
};
export const hub50 = {
  name: 'Hub50House', home: 'zakim', wide: true, ghost: true, height: 156, outline: [R22], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2, TW0 = 43.6, top1 = 104, top0 = 132, rise = 14, white = '#f4f6f7';
    const ring = tidy(inset(tidy(R22), 1.2)), di = nearest(ring, R22[3]);
    const ringN = tidy(notch(ring, [di], 5.5));                                        // the block notch at the top corner facing the street
    const lo = [(R22[2][0] + R22[3][0]) / 2, (R22[2][1] + R22[3][1]) / 2], hi = [(R22[4][0] + R22[0][0]) / 2, (R22[4][1] + R22[0][1]) / 2], SL = unit2(lo, hi);
    const pr = p => p[0] * SL[0] + p[1] * SL[1], pa = ring.map(pr), p0 = Math.min(...pa), p1 = Math.max(...pa);
    const h = (x, z) => top0 + rise * (pr([x, z]) - p0) / (p1 - p0), g = rise / (p1 - p0);
    // Open pillar level: the tower stands on round columns over a dark recessed core, between the podium roof and the glass.
    k.prism(tidy(inset(ring, 3.4)), POD, TW0, '#1c1e21', false);
    k.cap(ring, TW0, '#4a4b4e', 0, true);
    if (mid) {
      const cr = tidy(inset(ring, 1.7));
      cr.forEach((p, i) => {
        const q = cr[(i + 1) % cr.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 8.5)), u = unit2(p, q);
        for (let j = 0; j < n; j++) k.cyl(p[0] + u[0] * L * j / n, p[1] + u[1] * L * j / n, .62, .62, POD, TW0, '#9a9da0', { seg: 14 });
      });
    }
    // Glass shaft: the full plan up to the notch, the notched plan above; wall columns whose tops follow the slope (so the crown keeps its windows).
    k.prism(ring, TW0, top1, tower, false);
    k.cap(notchSquare(ring, di, 5.5), top1, '#6d7073');
    const cols = k.lod === 0 ? 3.3 : 6.6;
    ringN.forEach((p, i) => {
      const q = ringN[(i + 1) % ringN.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / cols));
      for (let j = 0; j < n; j++) {
        const u = j / n, v = (j + 1) / n, A = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], B = [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v];
        k.wall(A, B, top1, (h(...A) + h(...B)) / 2, tower, 0, i + 1);
      }
    });
    for (const t of T3tri(k.T, ringN)) k.poly(t.map(p => [p[0], h(p[0], p[1]), p[1]]), '#cfd4d7', 0, [-g * SL[0], 1, -g * SL[1]]);
    if (!mid) return;
    // White mullions the full height of the long walls, at uneven spacing (panels of one, two or three bays) that shifts between zones, as in the photo.
    const w = .3, out = .22, rand = rng(7), zones = [[TW0, 66, 0], [66, 92, 1], [92, 999, 2]];
    const pass = (rg, ylo, yhi, seed) => rg.forEach((p, i) => {
      const q = rg[(i + 1) % rg.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (L < 7) return;
      const u = unit2(p, q), N = [-u[1], u[0]], at2 = (t, d, y) => [p[0] + u[0] * t + N[0] * d, y, p[1] + u[1] * t + N[1] * d];
      const fin = (t, y0, y1, colour, o = out, ww = w) => {
        const l = t - ww / 2, r = t + ww / 2;
        k.poly([at2(l, o, y0), at2(r, o, y0), at2(r, o, y1), at2(l, o, y1)], colour, 0, [N[0], 0, N[1]]);
        for (const [tt, e] of [[l, -1], [r, 1]]) k.poly([at2(tt, 0, y0), at2(tt, o, y0), at2(tt, o, y1), at2(tt, 0, y1)], colour, 0, [u[0] * e, 0, u[1] * e]);
      };
      for (const [za, zb, zi] of zones) {
        const a = Math.max(za, ylo), b = Math.min(zb, yhi);
        if (b <= a) continue;
        const rr = rng(seed + i * 7 + zi * 31);
        let t = 1 + rr() * 3;
        while (t < L - .8) {
          const x = p[0] + u[0] * t, z = p[1] + u[1] * t, top = Math.min(b, h(x, z));
          if (top > a) fin(t, a, top, white);
          // short horizontal white lines between this mullion and the next, on some floors only
          const gap = 3.3 * (1 + Math.floor(rr() * 3)), t2 = Math.min(L - .5, t + gap);
          for (let y = a + 3.45 * (1 + Math.floor(rr() * 3)); y < top - 1; y += 3.45 * (2 + Math.floor(rr() * 4)))
            k.poly([at2(t, out, y), at2(t2, out, y), at2(t2, out, y + .22), at2(t, out, y + .22)], white, 0, [N[0], 0, N[1]]);
          t += gap;
        }
      }
      // the dark balcony slots: full-height strips on the long walls
      if (L > 40 && rg === ring) for (const f of [.3, .66]) { const t = L * f, x = p[0] + u[0] * t, z = p[1] + u[1] * t; fin(t, TW0, h(x, z), '#10151a', .08, 1.0); }
    });
    pass(ring, TW0, top1, 3);
    pass(ringN, top1, 999, 11);
    // Slab lines at the zone joins, and the white edge round the sloping crown.
    for (const y of [66, 92]) k.sweep(ring, y, [[0, -.2], [.16, -.2], [.16, 0], [0, 0]], white);
    ringN.forEach((p, i) => {
      const q = ringN[(i + 1) % ringN.length];
      beam(k, [p[0], h(p[0], p[1]) + .15, p[1]], [q[0], h(q[0], q[1]) + .15, q[1]], .5, white, { ends: true });
    });
    // The open frame standing on the apex corner.
    const ai = pa.indexOf(p1), V = ring[ai], nx = ring[(ai + 1) % ring.length], pv = ring[(ai + ring.length - 1) % ring.length];
    const W2 = Math.hypot(nx[0] - V[0], nx[1] - V[1]) > Math.hypot(pv[0] - V[0], pv[1] - V[1]) ? nx : pv, d = unit2(V, W2);
    const E = [V[0] + d[0] * 9, V[1] + d[1] * 9], hv = h(V[0], V[1]), he = h(E[0], E[1]);
    for (const [a, b] of [[[V[0], hv, V[1]], [V[0], hv + 8, V[1]]], [[E[0], he, E[1]], [E[0], he + 8, E[1]]], [[V[0], hv + 8, V[1]], [E[0], he + 8, E[1]]]]) beam(k, a, b, .5, white, { ends: true });
  },
};
// A ring cut into triangles (any simple polygon), each a list of three [x, z].
const T3tri = (T, ring) => T.ShapeUtils.triangulateShape(ring.map(p => new T.Vector2(p[0], p[1])), []).map(t => t.map(i => ring[i]));

export const hubOffice = {
  name: 'The Hub on Causeway Office Tower', home: 'zakim', wide: true, ghost: true, height: 158, outline: [BASE], error: [.2, 1, 3.5],
  build(k) {
    const near = k.lod === 0, mid = k.lod < 2, base = tidy(BASE), shaft = tidy(TOWER);
    // Six-storey mirror-glass base, black steel and copper on the side that faces the gate.
    k.prism(base, 0, 6.2, (i, p, q) => face(p, q) === 'west' ? { ...store, wall: '#2a2d30' } : store, false);
    k.prism(base, 6.2, MID, (i, p, q) => face(p, q) === 'west'
      ? { wall: '#3a312c', glass: '#3b4750', refl: .3, bay: 5.5, floor: 4.3, win: [.62, .7], recess: .3, bars: [1, 1] }
      : { wall: '#8a9096', glass: '#46657f', refl: .8, bay: 1.7, floor: 4.2, win: [.92, .94], recess: .1, bars: [0, 0] }, { floor: '#77736b', wall: '#6f757a', height: 1 });
    // The stacked glass cube, a dark frame round cells two storeys tall.
    k.prism(shaft, MID, OFFICE, { wall: '#1d2227', glass: '#37608a', refl: .62, bay: 10, floor: 8.5, win: [.93, .93], recess: .35, bars: [3, 1] }, false);   // two-storey cells in a thick black frame, as in the photo
    // Roof plate, overhanging on the west with a copper soffit.
    k.prism(shaft, OFFICE, OFFICE + 1.2, '#23272b', '#2d3237');
    k.box(...at(7, -24), 8, 47, OFFICE - .4, OFFICE + .8, '#23272b', { rot });
    k.box(...at(7, -24), 7.6, 46.6, OFFICE - .9, OFFICE - .4, '#a85f35', { rot });
    if (!mid) return;
    // Glass terraces that stand out from the faces, a storey and a half tall, each over a warm wood soffit, stacked at different cells.
    for (const [a, y, w] of [[60.5, 57, 14], [60.5, 74, 14], [60.5, 91, 14], [60.5, 108, 12], [10.2, 66, 12], [10.2, 83, 12], [10.2, 100, 12]]) {
      const e = a > 30 ? 1 : -1, d = 4.4;
      k.box(...at(a + e * d / 2, e > 0 ? -18 : -30), d, w, y - .9, y, '#c4743a', { rot });
      k.prism(tidy(rect2(a + e * d / 2, e > 0 ? -18 : -30, d, w)), y, y + 7.2, { wall: '#1d2227', glass: '#4a7090', refl: .5, bay: 3.5, floor: 3.6, win: [.92, .92], recess: .15, bars: [1, 1] }, '#1d2227');
    }
    // The name on the roof corner, facing Causeway Street.
    const [sx, sz] = at(22, .6);
    k.sign(sx, OFFICE - 3.2, sz, 13, 3.1, AZ, lettering('verizon', '#f4f4f2', 700), { glow: .3, px: 512 });
    lit(k, .3, 2.2);
    // The Verizon shop at the foot: black canopy with a teal edge, lit window, and the sign.
    const BF = 3.35;
    k.box(...at(23.2, BF + 1.3), 26, 2.6, 5.6, 6.1, '#24272a', { rot, metal: true });
    k.box(...at(23.2, BF + 2.65), 26, .22, 5.4, 6.1, '#2f7f6f', { rot });
    const [vx, vz] = at(23.2, BF + .1);
    k.sign(vx, 2.9, vz, 24, 4.9, AZ, bays(5, ['#f4f6f7', '#c9d3d9'], '#1b1e21', .12), { glow: .25, px: 1024 }); lit(k, .25, 1.2);
    const [tx, tz] = at(23.2, BF + .12);
    k.sign(tx, 7.5, tz, 10, 1.7, AZ, verizon, { glow: .3, px: 512 }); lit(k, .3, 1.8);
    if (!near) return;
    // Piers on the base facing the street.
    k.fins(at(10.2, 3.5), at(75.2, 3.5), 6.2, MID, { every: 3.4, w: .34, out: .25, colour: '#7d848a', ends: true });
  },
};
const rect2 = (a, b, w, d) => quad(a - w / 2, a + w / 2, b - d / 2, b + d / 2);

// The gate on Causeway Street: an open steel cage over the opening with the station name on it, the glass-roofed passage behind,
// and the stairs and escalators up to the arena concourse.
export const northStation = {
  name: 'North Station entrance', home: 'zakim', wide: true, ghost: true, open: true, height: 47, outline: [PASSAGE], error: [.2, 1, 3.5],
  build(k) {
    const near = k.lod === 0, mid = k.lod < 2, ring = tidy(PASSAGE);
    const steel = '#4a4f55', black = '#24272a', T = .3;
    k.cap(ring, .05, '#8a857b', SURF.PAVING);
    // The glass roof of the passage at 32 m (pale glass, bright underside) and the trusses under it. The ceiling is lit.
    const roofA = tidy(quad(-10.2, 10.2, -58, -3.8));
    k.cap(roofA, ATRIUM, '#b9d3e3');
    if (mid) {
      k.cap(roofA, ATRIUM - .05, '#dfe7ec', 0, true);
      for (let b = -57; b < -4; b += near ? 4.5 : 9) k.box(...at(0, b), 20.4, .4, ATRIUM - .6, ATRIUM - .2, steel, { rot, metal: true });
      for (const a of [-8, -2.7, 2.7, 8]) k.box(...at(a, -30.6), .4, 52.4, ATRIUM - .9, ATRIUM - .5, steel, { rot, metal: true });
      const pts = [];
      for (let b = -7; b > -57; b -= near ? 4.5 : 9) for (let a = -8; a <= 8; a += 4) pts.push([...at(a, b), ATRIUM - 1.3, '#fff3d6']);
      k.bulbs(pts, .16, 3);
    }
    // Lit side walls of the passage: tall warm windows between pale fins (tan brick on the west, black steel and copper on the east).
    if (mid) {
      const wallDraw = (fin, glass, lamp) => (c, W, H) => {
        c.fillStyle = fin; c.fillRect(0, 0, W, H);
        const n = 11, w = W / n;
        for (let i = 0; i < n; i++) { c.fillStyle = glass; c.fillRect(i * w + w * .28, 0, w * .6, H); c.fillStyle = lamp; for (let j = 0; j < 6; j++) if ((i * 7 + j * 3) % 5 > 1) c.fillRect(i * w + w * .32, H * (j / 6 + .02), w * .52, H * .12); }
      };
      const [lx, lz] = at(-10.12, -31), [rx, rz] = at(10.12, -31);
      k.sign(lx, 19, lz, 52, 25, AX, wallDraw('#b9a37a', '#3f4a52', '#ffd596'), { glow: .22, px: 1024 }); lit(k, .22, 1.3);
      k.sign(rx, 19, rz, 52, 25, [-AX[0], -AX[1]], wallDraw('#2b2d30', '#3d4b55', '#ffcf8c'), { glow: .22, px: 1024 }); lit(k, .22, 1.3);
    }
    // The cage: header beam, then thin members you can see the sky through (beam underside 17.6 m, letters about 24 m, up to 36.4 m).
    const lo = 17.6, top = 36.4, step = k.lod === 0 ? 2.9 : 5.8, rails = k.lod === 0 ? [21.2, 24.8, 28.4, 32, top - .15] : [24.8, 32, top - .15];
    k.box(...at(0, -1.7), 23.4, 3.8, lo - 1.7, lo, black, { rot, metal: true });
    const posts = []; for (let a = -11.6; a < 11.7; a += step) posts.push(a);
    if (k.lod < 2) {
      for (const b of [.1, -3.6]) for (const a of posts) k.box(...at(a, b), T, T, lo, top, steel, { rot, metal: true });
      for (const b of [.1, -3.6]) for (const y of rails) k.box(...at(0, b), 23.4, T, y - T / 2, y + T / 2, steel, { rot, metal: true });
      for (const a of [-11.6, 11.6]) for (const y of rails) k.box(...at(a, -1.75), T, 3.8, y - T / 2, y + T / 2, steel, { rot, metal: true });
      for (const y of rails) for (const a of posts.filter((_, i) => i % 2 === 0)) k.box(...at(a, -1.75), T, 3.8, y - T / 2, y + T / 2, steel, { rot, metal: true });
      if (mid) for (const a of [-11.6, 11.6]) for (let j = 0; j < rails.length - 1; j++) {
        const P = (b, y) => { const [x, z] = at(a, b); return [x, y, z]; };
        beam(k, P(.1, rails[j]), P(-3.6, rails[j + 1]), .2, steel, { metal: true });
      }
      if (mid && near) for (let j = 0; j < rails.length - 1; j++) for (const a of [-5.8, 0, 5.8]) {
        const P = (y) => { const [x, z] = at(a, .1); return [x, y, z]; };
        beam(k, P(rails[j]), [P(rails[j + 1])[0] + AX[0] * 2.9, rails[j + 1], P(rails[j + 1])[2] + AX[1] * 2.9], .18, steel, { metal: true });
      }
    } else for (const a of [-11.6, 11.6]) k.box(...at(a, -1.75), T * 2, 3.8, lo, top, steel, { rot, metal: true });
    // NORTH STATION: big white letters standing on the cage front.
    if (k.lod < 2) {
      const [sx, sz] = at(0, .7);
      k.sign(sx, 24.2, sz, 22.4, 2.6, AZ, lettering('NORTH STATION', '#f6f6f4', 800), { glow: .55, px: 1024 });
      lit(k, .55, 2.6);
    }
    if (!mid) return;
    // Stairs and escalators up to the concourse at 8.6 m, the landing, and the board over it.
    const run = near ? 16 : 8, rise = 8.6, b0 = -41;
    for (let j = 0; j < run; j++) {
      const d = 16 / run, y1 = rise * (j + 1) / run;
      k.box(...at(-5, b0 - d * (j + .5)), 8.4, d, 0, y1, '#4e5256', { rot });
    }
    k.box(...at(0, -57), 20.2, 2, 0, rise, '#3b3e41', { rot });
    for (const a0 of [1.4, 5.2]) {
      const P = (a, b, y) => { const [x, z] = at(a, b); return [x, y, z]; };
      k.poly([P(a0, b0, .5), P(a0 + 2.6, b0, .5), P(a0 + 2.6, -57, rise + .5), P(a0, -57, rise + .5)], '#5d666b', 0, [AZ[0] * .54, 1, AZ[1] * .54], true);
      for (const a of [a0, a0 + 2.6]) beam(k, P(a, b0, 1.4), P(a, -57, rise + 1.4), .12, '#202326', { metal: true });
    }
    if (k.lod < 2) {
      const [bx, bz] = at(0, -57.3);
      k.sign(bx, rise + 2.7, bz, 17, 4.6, AZ, (c, W, H) => {
        c.fillStyle = '#1b1722'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#e9e5f1'; c.font = `700 ${H * .22}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('WELCOME TO', W / 2, H * .22);
        const s = H * .42; c.fillStyle = '#35a43a'; c.fillRect(W * .5 - s * 1.95, H * .5, s, s);
        c.fillStyle = '#fff'; c.font = `900 ${s * .55}px Arial, sans-serif`; c.fillText('TD', W * .5 - s * 1.45, H * .5 + s * .52);
        c.fillStyle = '#f0b400'; c.font = `900 ${s * .85}px Arial, sans-serif`; c.textAlign = 'left'; c.fillText('GARDEN', W * .5 - s * .8, H * .5 + s * .55);
      }, { glow: .7, px: 512 });
      lit(k, .7, 1.4);
      // The glass wall of the concourse above the board: pale sky-blue glass in dark mullions by day, warm by night.
      const [gx, gz] = at(0, -57.2);
      k.sign(gx, 23.4, gz, 20, 17.6, AZ, (c, W, H) => {
        const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#cfe3f0'); g.addColorStop(1, '#8fb2c8');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = '#2a2f34'; for (let q = 0; q <= 8; q++) c.fillRect(q * W / 8 - 3, 0, 6, H); for (let r = 0; r <= 4; r++) c.fillRect(0, r * H / 4 - 3, W, 6);
      }, { glow: .45, px: 512 });
      lit(k, .45, 1.1);
    }
  },
};

// Distance from a point to a polyline (closed when `loop`).
function lineDist(pts, x, z, loop) {
  let best = Infinity;
  for (let i = 0; i < pts.length - (loop ? 0 : 1); i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t));
  }
  return best;
}
// Takes lamps out of the streetscape's list after it has run (so nothing else moves).
const dropLamps = (streets, test) => { for (const l of streets.lamps.filter(test)) streets.lamps.splice(streets.lamps.indexOf(l), 1); };

// Black bollards along the mouth of the gate (they are in the photos). They are added after the streetscape has run (`late`), so no tree,
// lamp or car moves; the one generated street lamp that stands in the opening is then taken out of the lamp list.
const BOLLARDS = [-9.4, -6.4, -3.4, -.4, 2.6, 5.6, 8.6].map(a => { const [x, z] = at(a, .93); return rect2s(x, z); });
function rect2s(x, z) { return [[x - .22, z - .22], [x + .22, z - .22], [x + .22, z + .22], [x - .22, z + .22]]; }
export const northStationBollards = {
  name: 'North Station bollards', home: 'zakim', bare: true, open: true, ghost: true, walls: BOLLARDS, height: 1.1, outline: BOLLARDS, error: [.1, .5, 2],
  after(world, streets, to) {
    const line = [at(-10.2, .93), at(10.2, .93)].map(p => to(...p));
    dropLamps(streets, l => lineDist(line, l.x, l.z, false) < 3);
  },
  build(k) {
    if (k.lod > 1) return;
    for (const r of BOLLARDS) { const x = (r[0][0] + r[2][0]) / 2, z = (r[0][1] + r[2][1]) / 2; k.box(x, z, .36, .36, 0, 1.05, '#1f2124', { metal: true }); k.box(x, z, .38, .38, .95, 1.05, '#9b2020'); }
  },
};

export const hub = [hubPodium, hub50, hubOffice, northStation, northStationBollards];

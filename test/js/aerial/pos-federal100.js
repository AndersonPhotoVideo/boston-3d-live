import { SURF, tidy, inset } from './kit.js';
import { onTod } from '../night.js';

// 100 Federal Street, "the pregnant building" (First National Bank of Boston, Pietro Belluschi with Hugh Stubbins, 1971).
// A tower of warm grey precast frames round deep-set dark glass (photos fd2, fedA, fedC) whose lowest floors, in bronze-brown granite and glass, flare outward over a recessed lobby on stout pylons, then a tower of
// deep horizontal window bands with two vertical slots down its sides and fan vents round the crown.
// Sources: Commons photographs fed1, fedA, fedC, fedE..fedH, fd1, fd2 (fedB and fedD show the Federal Reserve Bank, not this tower) (_review/post-office-square/SOURCES-100federal.txt), OpenStreetMap
// footprint (civic 181, 4 points, h 180) and the City of Boston 3D Smart Model (BPDA tile BOS_I_4, "100 FEDERAL ST"): flared base
// roof 74 m, tower 174 m at the slots and 187 m over the rest, crown boxes to 190.2 m.
const RING = [[51.3, 571.5], [40.2, 487.6], [95.4, 480.4], [106.4, 564.2]];
// Frame: A is the north-west corner, u runs east along the north face, v runs south.
const A = [40.2, 487.6], U = [.991, -.129], V = [.129, .991];
const P = (u, v) => [A[0] + U[0] * u + V[0] * v, A[1] + U[1] * u + V[1] * v];
const R = (u0, u1, v0, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
const ROT = Math.atan2(U[1], U[0]);

const bronze = '#8d6f53', bronzeDark = '#6c5646', band = '#b1a9a3', roofing = '#8a8782', steel = '#a3a6a8';
const bands = floor => ({ wall: band, finish: SURF.CONCRETE, glass: '#1b2227', refl: .35, bay: 6.8, floor, win: [.94, .5], recess: .4, bars: [3, 0] });
const skin = { wall: bronze, finish: SURF.GRANITE, glass: '#2a3238', refl: .35, bay: 4.4, floor: 4.6, win: [.7, .42], recess: .7, bars: [1, 0] };
const flare = { wall: bronze, finish: SURF.GRANITE, glass: '#262c30', refl: .5, bay: 4.4, floor: 5.4, win: [.86, .6], recess: .7, bars: [2, 0] };
const flat = { floor: roofing, wall: band, height: .9, finish: SURF.CONCRETE };

// Night: the lobby glass glows with the time of day (js/night.js).
const glows = new Map();
onTod('pos-federal-glow', cur => { for (const [m, [base, gain]] of glows) m.emissiveIntensity = base + gain * cur.night; });
function lit(k, base, gain) {
  const m = k.extras[k.extras.length - 1]?.material;
  if (!m) return;
  m.emissiveIntensity = base; glows.set(m, [base, gain]);
}
const lobby = (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a89868'); g.addColorStop(1, '#73673f');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#3a3128'; c.lineWidth = W * .012;
  for (let i = 0; i <= 12; i++) { c.beginPath(); c.moveTo(W * i / 12, 0); c.lineTo(W * i / 12, H); c.stroke(); }
  c.beginPath(); c.moveTo(0, H * .5); c.lineTo(W, H * .5); c.stroke();
};

const BASE = tidy(RING);
const CORE = tidy(inset(BASE, 11));                       // the recessed ground floor, behind the pylons
const TOWER = tidy(R(7.7, 46.5, 8.6, 74.1));
const CROWN = tidy(R(10, 44.2, 11, 71.7));
const BOX = tidy(R(12.4, 41.4, 11.4, 21.1));

export const pos_federal100 = [{
  name: '100 Federal Street', home: 'civic', wide: true, ghost: true, height: 190.2, outline: [RING], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0;
    // The recessed lobby, then the bronze skin flaring out from it to the full footprint, then banded floors to the 74 m roof.
    k.prism(CORE, 0, 9, { wall: bronze, finish: SURF.GRANITE, glass: '#25292c', refl: .3, bay: 3.3, floor: 4.5, win: [.8, .75], recess: .6, bars: [2, 0] }, false);
    // The flare, five tiers each a little wider than the one below: deep window bays between bronze granite spandrels.
    for (let j = 0; j < 5; j++) {
      const ring = j === 4 ? BASE : tidy(inset(BASE, 3 * (4 - j) / 4)), y = 9 + j * 5.4;
      k.prism(ring, y, y + 5.4, flare, false);
      k.cap(ring, y, bronzeDark, SURF.GRANITE, true);
    }
    k.prism(BASE, 36, 74, (i, p, q) => bands(4.4), flat);
    // The tower, 174 m to the slots and 187 m over the rest; the crown steps in with the vent boxes on top.
    k.prism(TOWER, 74, 174, bands(4.2), false);
    k.prism(CROWN, 174, 187, { wall: '#a39b95', finish: SURF.CONCRETE, glass: '#1b2227', refl: .2, bay: 2.6, floor: 6.5, win: [.62, .75], recess: .4, bars: [3, 0] }, flat);
    k.cap(TOWER, 174, roofing);
    k.prism(BOX, 187, 190.2, { wall: steel, finish: SURF.CONCRETE, blank: true }, flat);
    if (!mid) return;
    // Pylons that carry the flare, a pair on every face, and the heavy corner piers.
    for (let i = 0; i < CORE.length; i++) {
      const p = CORE[i], q = CORE[(i + 1) % CORE.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      k.fins(p, q, 0, 9, { every: Math.max(8, L / 5), w: 3.4, out: 8, colour: bronze, finish: SURF.GRANITE, ends: true });
    }
    // The fan vents round the top.
    k.sweep(CROWN, 187, [[0, -.5], [.5, -.5], [.5, .3], [0, .3]], steel, { finish: SURF.CONCRETE });
    for (let i = 0; i < 6; i++) k.box(...P(14 + i * 4.8, 16), 3.2, 4, 187, 189.4 + (i % 2) * .8, steel, { rot: ROT, metal: true });
    // The lit entrance: a wide glass bay under the flare on the north face, and the same on the south.
    for (const [v, face] of [[10.5, [-V[0], -V[1]]], [74, V]]) {
      const [x, z] = P(27, v);
      k.sign(x, 4.6, z, 16, 6.6, [face[0], face[1]], lobby, { glow: .3, px: 256 }); lit(k, .3, 3.2);
    }
    if (!near) return;
    // Window ledges and spandrels of the flare read as stacked bands; hang a dark soffit under its overhang.
    k.cap(BASE, 36, bronzeDark, SURF.GRANITE, true);
  },
}];

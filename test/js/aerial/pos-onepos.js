import { SURF, tidy, rng, beam } from './kit.js';
import { lit } from './hub.js';

// One Post Office Square (1981, Graham Gund / Skidmore Owings & Merrill; reclad in glass 2019-2021): a 41-storey tower that steps down in
// three tiers from the north-west end toward the Langham, with a notch where the north-east wall steps in. The new skin is silvered
// glass with a thin silver frame, a band of red louvres half way up, and a red-and-white steel lattice up the notch.
// Sources (Wikimedia Commons, listed in _review/post-office-square/SOURCES-onepos.txt): one1 (reclad glass, notch and red lattice, from the
// park), one2 (the earlier stepped grey tower), one3 (reclad), one4 and one5-one10 (skyline views for the height of each tier).
// Footprint: OpenStreetMap building record 126 and its parts 795-805, 1001, 1002 (about 50 x 45 m, SW wall bulging 4.6 m). Heights are read off
// the BPDA model "One Post Office Square" (BOS_I_4): roof 154 m over the north-west half with a 161 m core (stair and machine rooms to 163 m),
// 146 m over the middle, 128 m over the south-east end.
// Everything sits on one grid turned with the tower: s runs north-west to south-east along it, t from its north-east to its south-west wall.
const U = [.5862, .8101], V = [-.8101, .5862];
const at = (s, t) => [U[0] * s + V[0] * t, U[1] * s + V[1] * t];
const ring = pts => pts.map(([s, t]) => at(s, t));
const OUT = ring([[328.7, 56.1], [368.4, 56.1], [368.4, 61.1], [379.1, 60.9], [379.1, 96.4], [368.5, 96.4], [368.5, 101], [335.6, 101], [335.6, 97.4], [329.4, 97.4]]);

// the skin: silvered glass in a thin pale frame, a dark spandrel band under each window
const glass = (floor, o = {}) => ({ wall: '#aeb7be', finish: SURF.NONE, glass: '#6f8ea8', refl: .8, bay: 1.5, floor, win: [.94, .73], recess: .06, bars: [0, 0], ...o });
const lobby = { wall: '#9aa4ab', finish: SURF.NONE, glass: '#1f2b33', refl: .35, bay: 3, floor: 7, win: [.88, .86], recess: .3, bars: [1, 0] };
const louvre = { wall: '#d6d2c8', finish: SURF.NONE, glass: '#c4281f', refl: .05, bay: 3, floor: 8, win: [.86, .9], recess: .12, bars: [0, 0], metal: 0 };
const ROOF = { floor: '#6d6d6b', wall: '#9aa2a8', height: 1.1, thick: .35 };

const floors = (y0, y1, f = 3.85) => (y1 - y0) / Math.max(1, Math.round((y1 - y0) / f));

export const pos_onepos = [{
  name: 'One Post Office Square', home: 'civic', wide: true, ghost: true, height: 163, outline: [OUT], error: [.2, 1, 3.5],
  build(k) {
    const R = rng(9917), mid = k.lod < 2;
    // one box per tier, each from the pavement up; walls hidden inside the block are never seen
    const zone = (s0, s1, t0, t1, y1, roof = true) => {
      const r = tidy(ring([[s0, t0], [s1, t0], [s1, t1], [s0, t1]])), f = floors(7, y1);
      r.forEach((p, i) => { const q = r[(i + 1) % r.length]; k.wall(p, q, 0, 7, lobby); k.wall(p, q, 7, y1, glass(f)); });
      if (roof) k.roof(r, y1, ROOF);
      return r;
    };
    zone(328.7, 355, 56.1, 97.4, 154);               // north-west half
    zone(355, 368.4, 56.1, 97.4, 146);               // middle
    zone(335.6, 368.5, 97.4, 101, 146);              // the bulge on the south-west wall
    zone(368.4, 379.1, 61.1, 96.4, 128);             // south-east end
    // the notch: a 5 m step at the north-east wall, 56.1 -> 61.1, built as the end of the middle tier. Its face gets the lattice below.
    zone(332, 352, 59.6, 93, 161.4, false);           // core above the 154 m roof (set in 3 m)
    k.roof(tidy(ring([[332, 59.6], [352, 59.6], [352, 93], [332, 93]])), 161.4, ROOF);
    // crown: machine rooms to 163 m
    if (mid) for (const [s0, s1, t0, t1, h] of [[341.5, 346.5, 67, 75, 163.1], [345.5, 350, 76, 83, 162.4]]) { const a = at((s0 + s1) / 2, (t0 + t1) / 2); k.box(a[0], a[1], s1 - s0, t1 - t0, 161.4, h, '#a8aeb3', { rot: Math.atan2(U[1], U[0]) }); }
    // step walls above the lower roofs: the 154 m face over the 146 m middle and the 146 m face over the 128 m end are drawn by the tiers' own walls
    // (each tier is a full box), so only the corner posts are added here.
    // Silver mullions and each tier's projecting cap catch light even
    // when the individual curtain wall panes are only a pixel wide.
    for(const [a,b,t,h] of [[328.7,335.6,97.4,154],[335.6,368.5,101,146],[368.4,379.1,96.4,128]]){
      const rot=Math.atan2(U[1],U[0]);
      k.box(...at((a+b)/2,t+.19),b-a,.55,h-1,h+.12,'#c6cdd1',{rot,metal:true});
      k.fins(at(a,t),at(b,t),7,h,{every:3,w:.14,out:.24,colour:'#c3cdd3',metal:true});
      k.box(...at((a+b)/2,t+.55),b-a,1.16,6.55,7.1,'#a7b1b7',{rot,bottom:true});
    }
    if (!mid) return;
    // ----- the red louvre band, two floors tall, on the south-west wall: counted off photo one1 it starts 15.7 floors under the 154 m roof (about 85 m) -----
    const y0 = 85.5, y1 = 93.5;
    { const a = at(336, 101.06), b = at(368, 101.06), n = [V[0], V[1]];
      k.wall(a, b, y0, y1, louvre);
      k.fins(a, b, y0, y1, { every: 3, w: .22, out: .32, colour: '#d9d6cf', metal: true, ends: true });
      void n; }
    // ----- the notch: vertical posts, a red lattice and X-braces up the step -----
    const n0 = at(368.4, 56.1), n1 = at(368.4, 61.1), out = [U[0], U[1]], top = 146, RED = '#dc3a24';
    const P = (pt, o, y) => [pt[0] + out[0] * o, y, pt[1] + out[1] * o];
    // red vertical members up both sides of the notch (photo one1), not metal so they stay red in daylight
    beam(k, P(n0, 1.0, 7), P(n0, 1.0, top), .7, RED, { ends: true });
    beam(k, P(n1, 1.0, 7), P(n1, 1.0, top), .7, RED, { ends: true });
    const step = 7.7;
    for (let y = 7 + step; y <= top; y += step) {
      beam(k, P(n0, 1.0, y), P(n1, 1.0, y), .5, RED, { ends: true });
      beam(k, P(n0, 1.0, y - step), P(n1, 1.0, y), .3, RED);
      beam(k, P(n1, 1.0, y - step), P(n0, 1.0, y), .3, RED);
    }
    // ----- the lobby on the south-west wall: a lit glass front and the building name over the door -----
    const lc = at(352, 101.06), nn = [V[0], V[1]];
    k.sign(lc[0] + nn[0] * .12, 3.0, lc[1] + nn[1] * .12, 12, 5, nn, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8b7a58'); g.addColorStop(1, '#5e5038'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#22292e'; for (let i = 0; i <= 8; i++) c.fillRect(i * W / 8 - 3, 0, 6, H); c.fillRect(0, H * .55 - 3, W, 6);
    }, { glow: .1, px: 768 }); lit(k, .1, 2.6);
    k.sign(lc[0] + nn[0] * .2, 6.9, lc[1] + nn[1] * .2, 9, 1, nn, (c, W, H) => {
      c.fillStyle = '#1d2327'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2f2ee'; c.font = `500 ${H * .52}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('ONE POST OFFICE SQUARE', W / 2, H / 2 + H * .03);
    }, { glow: .3, px: 768 }); lit(k, .3, 1.8);
    void R;
  },
}];

import { SURF, beam, inset, tidy } from './kit.js';
import { frame, slab, quad, tone, awning } from './cambridge-parts.js';
import { building } from './glass-block.js';
import { merged } from './seaport-street-parts.js';

const ENVOY = [[-259.4, -383.0], [-239.8, -372.3], [-209.8, -424.2], [-228.6, -435.4]], LANE = [[258.2, -0.3], [213.8, 78.9], [178.4, 59.1], [176.9, 57.6], [176.0, 55.7], [175.8, 53.2], [176.6, 51.0], [188.5, 29.4], [193.6, 21.3], [198.8, 13.8], [209.2, 1.4], [214.4, -3.7], [228.9, -16.6]];
const long = (r, least) => tidy(r).map((p, i, a) => frame(p, a[(i + 1) % a.length])).filter(f => f.L > least);

function envoy(k) {
  const r = tidy(ENVOY), base = 4.6, floor = 3.35, n = 5, top = base + n * floor, panel = { wall: '#8b9a95', glass: '#587069', refl: .82, floor, win: [.95, .93], recess: .03, bars: [0, 0], metal: .5 }, tints = ['#8fa39c', '#7b918b', '#a3b3ac', '#6d837d'];
  k.prism(r, 0, base, { wall: '#3a4043', glass: '#46565c', refl: .55, bay: 2.9, floor: base, win: [.95, .92], recess: .14, bars: [1, 0], metal: .5 }, false);
  if (k.lod > 1) { k.prism(r, base, top, { ...panel, bay: 3 }, false); k.roof(r, top, { floor: '#9b938a', wall: '#3a4043', height: 1.1, coping: '#2b2f31' }); return; }
  k.prism(r, base, top, '#4b5855', false); k.roof(r, top, { floor: '#9d7f60', wall: '#3a4043', height: .5, coping: '#2b2f31' });
  for (const f of long(ENVOY, 3)) {
    const cols = Math.max(1, Math.round(f.L / 3)), w = f.L / cols;
    for (let j = 0; j < n; j++) for (let i = 0; i < cols; i++) {
      const a = i * w + .04, b = (i + 1) * w - .04, m = a + (b - a) * ((i * 2 + j) % 3 === 0 ? .78 : (i + j) % 2 ? .24 : .5), y0 = base + j * floor + .12, y1 = y0 + floor - .2, s = { ...panel, wall: tints[(i * 3 + j * 5) % 4] };
      k.wall(f.p(a, .06), f.p(m, .62), y0, y1, { ...s, bay: m - a }, 0, 3); k.wall(f.p(m, .62), f.p(b, .06), y0, y1, { ...s, bay: b - m, glass: '#6b837c' }, 0, 5);
      for (const [y, e] of [[y0, -1], [y1, 1]]) quad(k, [f.at(a, .04, y), f.at(m, .62, y), f.at(b, .04, y)], [tone(k, '#56635f', e < 0 ? .6 : 1)], [0, e, 0]);
    }
    slab(k, f, -.1, f.L + .1, base - .5, base, -.1, .5, '#2c3133');
    if (f.L > 10) for (let t = w; t < f.L - 1; t += w * 2) slab(k, f, t - .18, t + .18, 0, base - .5, 0, .2, '#2c3133');
    quad(k, [f.at(.2, -.5, top + .5), f.at(f.L - .2, -.5, top + .5), f.at(f.L - .2, -.5, top + 1.5), f.at(.2, -.5, top + 1.5)], [tone(k, '#9fb6b6')], [f.n[0], 0, f.n[1]], 0, true);
  }
  const lid = top + 4, out = r.map(p => p), inner = inset(r, 3.4);
  out.forEach((p, i) => { const j = (i + 1) % out.length, q = out[j], a = inner[i], b = inner[j], f = frame(p, q); for (const [y, e] of [[lid, -1], [lid + .55, 1]]) quad(k, [[p[0], y, p[1]], [q[0], y, q[1]], [b[0], y, b[1]], [a[0], y, a[1]]], [tone(k, '#24282a', e < 0 ? .8 : 1.1)], [0, e, 0]); if (f.L > .05) { slab(k, f, 0, f.L, lid, lid + .55, -.05, 0, '#24282a', { top: false, bottom: false }); const g = frame(b, a); if (g.L > .05) slab(k, g, 0, g.L, lid, lid + .55, -.05, 0, '#24282a', { top: false, bottom: false }); } });
  for (const f of long(ENVOY, 10)) for (let t = .4; t < f.L; t += Math.max(4, (f.L - .8) / Math.round((f.L - .8) / 7))) beam(k, f.at(t, -.25, top), f.at(t, -.25, lid), .22, '#24282a');
  const c = inner.reduce((s, p) => [s[0] + p[0] / inner.length, s[1] + p[1] / inner.length], [0, 0]), e = long(ENVOY, 30)[0]; if (e) k.box(c[0], c[1], 17, 6, top, top + 3.2, '#4d5557', { rot: e.rot });
}
function lane(k) {
  const r = tidy(LANE), base = 8.2, top = 57.6, brick = { wall: '#a75a3f', glass: '#3c4b53', refl: .55, bay: 3.1, floor: 3.53, win: [.66, .56], recess: .26, bars: [1, 0], finish: SURF.BRICK };
  const fitted = (spec, per) => (i, p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return L < 12 ? spec : { ...spec, bay: L / Math.round(L / 6.2) / per }; };
  k.prism(r, 0, base, fitted({ wall: '#c9bca6', glass: '#3f4e55', refl: .55, bay: 4.4, floor: base, win: [.8, .86], recess: .5, bars: [2, 1], finish: SURF.LIMESTONE }, 1), false);
  k.prism(r, base, top, fitted(brick, 2), false);
  const crown = inset(r, 2.2);
  k.roof(r, top, { floor: '#a59d92', wall: '#a75a3f', height: 1, coping: '#cbbda6' }); k.prism(crown, top, 61.6, { wall: '#8b9498', glass: '#5a6a72', refl: .7, bay: 2.4, floor: 4, win: [.9, .8], recess: .1, metal: .5 }, false); k.cap(inset(r, .9), 61.9, '#6f7a7e'); k.cap(inset(r, .9), 61.6, '#4c5457', 0, true);
  for (const f of long(LANE, .5)) {
    for (const [y, h, o, c] of [[base - .2, .7, .32, '#cdbfa8'], [base + 3.53 * 2, .35, .16, '#c6b69e'], [top - 4.2, .4, .18, '#c6b69e'], [top - .3, .7, .4, '#cbbda6']]) slab(k, f, -.05, f.L + .05, y, y + h, -.05, o, c, { finish: SURF.LIMESTONE, left: false, right: false });
    if (k.lod > 1 || f.L < 12) continue;
    const n = Math.round(f.L / 6.2), w = f.L / n;
    for (let i = 0; i <= n; i++) { slab(k, f, Math.max(0, i * w - .42), Math.min(f.L, i * w + .42), base + .5, top - .3, -.1, .24, '#9c5239', { finish: SURF.BRICK, top: false, bottom: false }); slab(k, f, Math.max(0, i * w - .6), Math.min(f.L, i * w + .6), 0, base - .2, -.1, .38, '#c4b69f', { finish: SURF.LIMESTONE, top: false }); }
  }
  const rim = tidy(inset(r, .9)); rim.forEach((p, i) => { const f = frame(p, rim[(i + 1) % rim.length]); if (f.L > .1) slab(k, f, 0, f.L, 61.6, 61.9, -.05, 0, '#6f7a7e', { top: false, bottom: false, left: false, right: false }); });
  if (k.lod > 1) return;
  const f = long(LANE, 25).sort((a, b) => a.n[1] * .842 - a.n[0] * .54 - b.n[1] * .842 + b.n[0] * .54)[0], m = f.L / 2;
  slab(k, f, m - 6, m + 6, 4.7, 4.85, .4, 4.6, '#b9c7cb', { metal: true, rear: true }); for (let t = m - 6; t <= m + 6.01; t += 2) { slab(k, f, t - .05, t + .05, 4.5, 4.7, .4, 4.7, '#50585c'); if (!k.lod) { beam(k, f.at(t, .4, 7), f.at(t, 3.6, 4.85), .07, '#50585c'); beam(k, f.at(t, .4, 2.9), f.at(t, 2.6, 4.5), .09, '#50585c'); } }
  for (const t of [1.2, 5.4, f.L - 9.4, f.L - 5.2]) awning(k, f, t, t + 3.8, 4.3, { out: 1.5, drop: .8, colour: '#23508c', base: .4 });
}
export const seaportCorners = [
  building('Envoy Hotel', [ENVOY], 27, k => merged(k, () => envoy(k))),
  building('2 Seaport Lane', [LANE], 63, k => merged(k, () => lane(k))),
];

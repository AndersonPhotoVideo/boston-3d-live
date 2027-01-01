// The bridges of the Charles River basin, built once in shared metres (maps.js out()) and seen from every district:
//   Longfellow Bridge    eleven steel arches on granite piers, the four "salt and pepper" towers, the Red Line between the
//                        two carriageways, and a train now and then
//   Harvard Bridge       Massachusetts Avenue: low haunched steel girders on granite piers
//   Lechmere Viaduct     the concrete arches of the Green Line beside the Charles River Dam
//   BU Bridge            upstream, past the maps: only ever seen from far away
// The Zakim is not here: its own district builds it (river-parks.js) and far.js holds its far copy.
// Where the decks lie is in decks.js. Near and far are the same model, so nothing changes as you come closer: only the thin
// parts (railings, stiffeners, road paint) are left out past a few hundred metres.
import { Kit, createMaterials, SURF, circle } from './kit.js';
import { SURF_U } from '../surfaces.js';
import { onTod } from '../night.js';
import { MAPS, convert, out, within } from './maps.js';
import { LONG, HARV, PARAPETS, axis, deck, edge } from './decks.js';
import { surfaces } from './flyovers.js';
import { sparse } from '../sight.js';

const UP = .15;      // the kit stands everything on the pavement, this far up; heights here are above the street
const GRANITE = '#aaa497', WARM = '#9d9484', STEEL = '#3b403f', RIB = '#a7aaa6', BLUE = '#56646f', FASCIA = '#b3a88f', ROAD = '#4b4b4d', WALK = '#77746e', IRON = '#262a2b', PAINT = '#c9c7bf', YELLOW = '#c79a35';

export function anchor(T, m) {
  const paint = m.onBeforeCompile, name = m.customProgramCacheKey(), n = v => v.toFixed(6);
  const [near, far] = [MAPS.beacon, MAPS.backbay].map(o => { const c = Math.cos(o.angle), d = Math.sin(o.angle); return `mat2(${[c / o.k, d / o.k, -d, c].map(n)}) * (surfacePos.xz - vec2(${n(o.e)}, ${n(o.s)}))`; });
  m.onBeforeCompile = (sh, r) => {
    paint(sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vDeck;')
      .replace('vSWorld = (modelMatrix * surfacePos).xyz;', `vSWorld = (modelMatrix * surfacePos).xyz; vDeck = surfacePos.x > -1300. ? ${near} : ${far};`);
    sh.fragmentShader = sh.fragmentShader.replace(/vSWorld\.(xz|x|z)\b(?! - uAOBox)/g, (_, k) => ({ xz: 'vDeck', x: 'vDeck.x', z: 'vDeck.y' })[k])
      .replace('#include <common>', '#include <common>\nvarying vec2 vDeck;');
  };
  m.customProgramCacheKey = () => name + '|deck';
}
// A pen that draws in the frame of an axis: s along, t across, y above the street.
export function pen(kit, A) {
  const P = (s, t, y) => { const p = A.at(s, t); return [p[0], y - UP, p[1]]; };
  const N = (a, b) => [A.u[0] * a + A.v[0] * b, A.u[1] * a + A.v[1] * b];
  const o = {
    quad(a, b, c, d, n, colour, finish = 0) { const w = N(n[0], n[2]); kit.poly([P(...a), P(...b), P(...c), P(...d)], colour, finish, [w[0], n[1], w[1]]); },
    // A bar from a to b, w across and h high around its line.
    bar(a, b, w, h, colour, finish = 0, faces = 15) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * w / 2, z = (b[0] - a[0]) / l * w / 2, k = h / 2;
      const q = (p, i, j) => [p[0] + x * i, p[1] + z * i, p[2] + k * j];
      if (faces & 1) o.quad(q(a, -1, 1), q(a, 1, 1), q(b, 1, 1), q(b, -1, 1), [0, 1, 0], colour, finish);
      if (faces & 2) o.quad(q(a, -1, -1), q(a, 1, -1), q(b, 1, -1), q(b, -1, -1), [0, -1, 0], colour, finish);
      if (faces & 4) o.quad(q(a, 1, -1), q(b, 1, -1), q(b, 1, 1), q(a, 1, 1), [x, 0, z], colour, finish);
      if (faces & 8) o.quad(q(a, -1, -1), q(b, -1, -1), q(b, -1, 1), q(a, -1, 1), [-x, 0, -z], colour, finish);
    },
    post(s, t, w, d, y0, y1, colour, finish = 0) { const r = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => A.at(s + i * w / 2, t + j * d / 2)); o.block(r, y0, y1, colour, finish); },
    block(ring, y0, y1, colour, finish = 0) { kit.prism(ring, y0 - UP, y1 - UP, Array.isArray(colour) || typeof colour === 'string' ? { wall: colour, finish, blank: true } : colour, colour); },
    ring: r => r.map(([s, t]) => A.at(s, t)),
    P, N,
  };
  return o;
}
// Steps along [a, b] of about `step` metres.
const steps = (a, b, step) => { const n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };

export function createBridges(T, { mobile, light }) {
  const root = new T.Group(), mirror = new T.Group(), near = [], lamps = [], made = [];
  root.name = 'Charles River bridges';
  const M = createMaterials(T, mobile); anchor(T, M.body);
  const glow = { value: 0 };       // 0 by day .. 1 by night

  // Railings: one picture of bars, repeated; the posts and the top rail are solid.
  const bars = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(5 + i * 16, 0, 5, 64); g.fillRect(0, 3, 64, 6); g.fillRect(0, 54, 64, 6);
    const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t;
  })();
  const fence = { [STEEL]: [], [BLUE]: [] };
  const fenceMat = c => new T.MeshStandardMaterial({ color: c, alphaMap: bars, alphaTest: .42, side: T.DoubleSide, roughness: .6, metalness: .25 });
  function rail(A, list, t, y, h, colour, d, post = 2.6, sides = 0) {
    const Q = pen(d, A), P = list.map(s => [s, typeof t === 'function' ? t(s) : t, y(s)]);
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], w = [A.at(a[0], a[1]), A.at(b[0], b[1])], f = fence[colour];
      f.push(w[0][0], a[2] + .06, w[0][1], a[0] / .55, 0, w[1][0], b[2] + .06, w[1][1], b[0] / .55, 0, w[1][0], b[2] + h, w[1][1], b[0] / .55, 1, w[0][0], a[2] + h, w[0][1], a[0] / .55, 1);
      Q.bar([a[0], a[1], a[2] + h], [b[0], b[1], b[2] + h], .12, .09, colour);
      const n = Math.max(1, Math.round((b[0] - a[0]) / post));
      for (let k = 0; k < n; k++) { const q = k / n, s = a[0] + (b[0] - a[0]) * q, tt = a[1] + (b[1] - a[1]) * q, yy = a[2] + (b[2] - a[2]) * q; Q.post(s, tt, .13, .13, yy - .1, yy + h + .1, colour); }
    }
  }
  // A lamp: post, arm and head at (s, t), leaning over the road by `arm`.
  function lamp(Q, A, s, t, y, h, arm) {
    Q.post(s, t, .16, .16, y, y + h, IRON); Q.bar([s, t, y + h - .1], [s, t + arm, y + h], .09, .09, IRON);
    const p = A.at(s, t + arm); lamps.push([p[0], y + h - .12, p[1], y, A.at(s, t + arm * 1.6)]);
  }

  // Built a stretch at a time so a view of one end does not draw (or shadow) the whole bridge.
  const cells = [];
  function stretch(name, box, body, thin) {
    const a = new Kit(T, mobile ? 1 : 0, mobile), b = new Kit(T, mobile ? 1 : 0, mobile);
    body(a, b); thin?.(b, a); cells.push({ name, a, b });
  }

  // ---------------------------------------------------------------- Longfellow Bridge
  {
    const A = LONG, ends = [A.shore[0], A.shore[1]], ratio = [111, 130, 145, 161, 177, 188, 177, 161, 145, 130, 111], wide = i => i === 5 || i === 6 ? 8.8 : 4.4;
    let free = ends[1] - ends[0]; for (let i = 1; i < 11; i++) free -= wide(i);
    const k = free / ratio.reduce((a, b) => a + b), spans = []; let s = ends[0];
    ratio.forEach((r, i) => { spans.push([s, s + r * k]); s += r * k + wide(i + 1); });
    const y = A.h, seg = mobile ? 10 : 16;
    // Road, walks and the steel under them between two stations.
    const floor = (Q, a, b, under = true) => {
      for (const list = steps(a, b, 9), i = { n: 1 }; i.n < list.length; i.n++) {
        const p = list[i.n - 1], q = list[i.n], Y = y(p), Z = y(q), top = (t0, t1, c, f, up = 0) => Q.quad([p, t0, Y + up], [p, t1, Y + up], [q, t1, Z + up], [q, t0, Z + up], [0, 1, 0], c, f);
        for (const g of [-1, 1]) { top(g * 4.4, g * 13.2, ROAD, SURF.ASPHALT); top(g * 13.2, g * 16, WALK, SURF.PAVING, .14); Q.quad([p, g * 13.2, Y], [q, g * 13.2, Z], [q, g * 13.2, Z + .14], [p, g * 13.2, Y + .14], [0, 0, -g], GRANITE);
          Q.quad([p, g * 16, Y + .16], [q, g * 16, Z + .16], [q, g * 16, Z - 1.05], [p, g * 16, Y - 1.05], [0, 0, g], STEEL);
          Q.bar([p, g * 16.08, Y + .05], [q, g * 16.08, Z + .05], .4, .26, RIB); }
        top(-4.4, 4.4, '#55504a', SURF.GRAVEL);
        for (const t of [-2.6, -1.2, 1.2, 2.6]) Q.bar([p, t, Y + .12], [q, t, Z + .12], .09, .14, '#6f6a64', 0, 13);
        for (const g of [-1, 1]) Q.bar([p, g * 4.4, Y + .35], [q, g * 4.4, Z + .35], .3, .7, WARM, SURF.CONCRETE, 13);
        if (under) Q.quad([p, -16, Y - 1.05], [p, 16, Y - 1.05], [q, 16, Z - 1.05], [q, -16, Z - 1.05], [0, -1, 0], '#2b2e2d');
      }
    };
    const trim = (kit, a, b) => {
      const Q = pen(kit, A), list = steps(a, b, 9);
      for (const g of [-1, 1]) { rail(A, list, g * 15.85, x => y(x) + .14, 1.12, STEEL, kit); rail(A, list, g * 4.4, x => y(x) + .7, .95, STEEL, kit, 4.5); }
      for (let i = 1; i < list.length; i++) for (const g of [-1, 1]) {
        Q.bar([list[i - 1], g * 4.95, y(list[i - 1]) + .02], [list[i], g * 4.95, y(list[i]) + .02], .13, .02, YELLOW, 0, 1);
        Q.bar([list[i - 1], g * 11.6, y(list[i - 1]) + .02], [list[i], g * 11.6, y(list[i]) + .02], .13, .02, PAINT, 0, 1);
      }
      for (let x = a + 2; x < b - 3; x += 9) for (const g of [-1, 1]) Q.bar([x, g * 8.3, y(x) + .02], [x + 3, g * 8.3, y(x + 3) + .02], .13, .02, PAINT, 0, 1);
      for (let x = Math.ceil(a / 34) * 34, g; x < b; x += 34) { g = Math.round(x / 34) % 2 ? 1 : -1; for (const j of [g, -g]) lamp(Q, A, x, j * 15.4, y(x) + .14, 5.2, -j * 1.1); }
    };
    const arch = (Q, [a, b], i) => {
      const mid = (a + b) / 2, half = (b - a) / 2, foot = 1.15, crown = y(mid) - 1.2, at = x => foot + (crown - foot) * (1 - ((x - mid) / half) ** 2), ribs = mobile ? [-15.7, 0, 15.7] : [-15.7, -10.4, -5.2, 0, 5.2, 10.4, 15.7], X = steps(a, b, (b - a) / seg);
      for (const t of ribs) {
        const face = Math.abs(t) > 15, c = face ? RIB : '#6d7170';
        for (let n = 1; n < X.length; n++) { const p = X[n - 1], q = X[n], d = .95; Q.bar([p, t, at(p) - d / 2 + .1], [q, t, at(q) - d / 2 + .1], .55, d, c, 0, face ? 15 : 14); }
        const cols = Math.round((b - a) / (face ? 2.3 : 4.6));
        for (let n = 1; n < cols; n++) { const x = a + (b - a) * n / cols, lo = at(x), hi = y(x) - 1; if (hi - lo > .3) Q.post(x, t, .28, .3, lo, hi, face ? STEEL : '#2f3332'); }
      }
    };
    const nose = (Q, s, w, t0, t1, y0, y1, colour = GRANITE) => { for (const g of [-1, 1]) Q.block(Q.ring([[s - w / 2, g * t0], [s + w / 2, g * t0], [s + w / 2, g * (t1 - w * .34)], [s, g * t1], [s - w / 2, g * (t1 - w * .34)]]), y0, y1, colour, SURF.ASHLAR); };
    const pier = (Q, s, w) => {
      const Y = y(s), main = w > 6;
      Q.post(s, 0, w, 31.4, -1.5, Y - 1, GRANITE, SURF.ASHLAR);
      Q.post(s, 0, w + .9, 32.4, -1.5, .9, WARM, SURF.ASHLAR);
      nose(Q, s, w, 15.7, main ? 25.4 : 18.2, -1.5, Y + (main ? 1.35 : 1.3)); nose(Q, s, w + .9, 15.7, main ? 26.4 : 18.9, -1.5, .9, WARM);
      nose(Q, s, w + .5, 15.75, main ? 25.8 : 18.5, Y + (main ? 1.35 : 1.3), Y + (main ? 1.75 : 1.6));
      if (main) for (const g of [-1, 1]) {          // the carved prow under each tower: a ship's bow and the city's shield
        Q.block(Q.ring([[s - 1.5, g * 24.1], [s + 1.5, g * 24.1], [s, g * 27]]), 2.2, 5, GRANITE, SURF.ASHLAR);
        Q.block(Q.ring([[s - 1.9, g * 23.6], [s + 1.9, g * 23.6], [s + 1.2, g * 25.4], [s - 1.2, g * 25.4]]), 5.2, Y - .1, WARM, SURF.ASHLAR);
      }
    };
    // A tower: eight-sided, tapering to a moulded ledge, a windowed storey, a ribbed dome and a knob.
    const tower = (kit, s, t, big) => {
      const Q = pen(kit, A), Y = y(s) + (big ? 1.75 : .2), w = big ? 3.3 : 2.9, f = big ? 1 : .62;
      const oct = r => { const c = r * .46; return Q.ring([[-r, -c], [-c, -r], [c, -r], [r, -c], [r, c], [c, r], [-c, r], [-r, c]].map(([i, j]) => [s + i, t + j])); };
      const body = (r0, y0, r1, y1, c = GRANITE) => kit.loft(oct(r0), Y + y0 * f - UP, oct(r1), Y + y1 * f - UP, c, SURF.ASHLAR);
      const ledge = (r0, r1, y0, y1) => { body(r0, y0, r1, (y0 + y1) / 2); body(r1, (y0 + y1) / 2, r1, y1); kit.cap(oct(r1), Y + y1 * f - UP, GRANITE); };
      body(w + .25, -.4, w + .25, .7); kit.cap(oct(w + .25), Y + .7 * f - UP, GRANITE); body(w, .7, w - .42, 9.1);
      ledge(w - .42, w + .12, 9.1, 9.9);
      if (big) { body(w - .5, 9.9, w - .62, 12.9); ledge(w - .62, w - .18, 12.9, 13.6); body(w - .72, 13.6, w - .8, 14.2); }
      const top = big ? 14.2 : 9.9, c = A.at(s, t), r = big ? w - .78 : w - .35;
      if (big) {
        kit.dome(c[0], c[1], r, Y + top - UP, 2.05, GRANITE, { seg: 16, rings: 5, finish: SURF.ASHLAR });
        kit.cyl(c[0], c[1], .62, .5, Y + top + 1.9 - UP, Y + top + 2.2 - UP, GRANITE, { seg: 10 }); kit.cyl(c[0], c[1], .4, .4, Y + top + 2.2 - UP, Y + top + 2.9 - UP, GRANITE, { seg: 10 });
        kit.dome(c[0], c[1], .5, Y + top + 2.9 - UP, .35, GRANITE, { seg: 10, rings: 3 });
      } else kit.pyramid(oct(r), Y + top * f - UP, Y + (top + 2.4) * f - UP, GRANITE, SURF.SLATE);
      for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const [y0, y1, half] of big ? [[3.4, 5.5, .28], [10.5, 12.3, .42]] : [[5.6, 7.4, .25]]) {
        const mid = (y0 + y1) / 2, d = (mid > 9 ? w - .55 : w - .42 * (y0 - .7) / 8.4) + .03, e = (mid > 9 ? w - .58 : w - .42 * (y1 - .7) / 8.4) + .03;
        const q = (r, k, h) => [s + i * r + j * k, t + j * r + i * k, Y + h * f];
        Q.quad(q(d, -half, y0), q(d, half, y0), q(e, half, y1), q(e, -half, y1), [i, 0, j], '#1b1f22');
        if (!mobile) { for (const g of [-1, 1]) Q.bar(q(d + .02, g * (half + .12), y0), q(e + .02, g * (half + .12), y1), .2, .2, WARM); }
      }
    };
    spans.forEach((sp, i) => stretch('Longfellow ' + i, sp, (body, thin) => {
      const Q = pen(body, A), next = spans[i + 1]?.[0] ?? A.shore[1], w = wide(i + 1);
      floor(Q, sp[0], next); arch(Q, sp, i); trim(thin, sp[0], next);
      if (i < 10) { pier(Q, sp[1] + w / 2, w); if (w > 6) for (const g of [-1, 1]) tower(body, sp[1] + w / 2, g * 20.2, true); }
    }));
    // Cambridge: the abutment, its two plain towers, and the ramp down to Main Street between stone walls.
    stretch('Longfellow Cambridge', null, (body, thin) => {
      const Q = pen(body, A), a = A.shore[1], b = A.end;
      floor(Q, a, b, false); trim(thin, a, b - 8);
      Q.post(a + 1.6, 0, 3.2, 32.4, -1.5, y(a + 3.2) - .2, GRANITE, SURF.ASHLAR);
      for (const g of [-1, 1]) { for (const L = steps(a, b, 6), i = { n: 1 }; i.n < L.length; i.n++) { const p = L[i.n - 1], q = L[i.n]; Q.quad([p, g * 16.02, -.3], [q, g * 16.02, -.3], [q, g * 16.02, y(q) + .14], [p, g * 16.02, y(p) + .14], [0, 0, g], GRANITE, SURF.ASHLAR); }
        Q.post(a + 4, g * 19, 6.6, 6.2, -1, y(a + 4) + .2, GRANITE, SURF.ASHLAR); tower(body, a + 4, g * 19, false); }
    });
    // Boston: over Storrow Drive, then down on either side of the station.
    stretch('Longfellow Boston', null, (body, thin) => {
      const Q = pen(body, A), a = A.from, b = A.shore[0];
      floor(Q, a, b); trim(thin, a, b); arch(Q, [a + 1.5, b - 5]);
      Q.post(b - 2.5, 0, 5, 31.4, -1, y(b) - 1, GRANITE, SURF.ASHLAR); nose(Q, b - 2.5, 5, 15.7, 18.6, -1, y(b) + 1.3); nose(Q, b - 2.5, 5.5, 15.75, 18.9, y(b) + 1.3, y(b) + 1.6);
      Q.post(a, 0, 3, 31.6, -1, y(a) - 1, GRANITE, SURF.ASHLAR); nose(Q, a, 3, 15.7, 17.6, -1, y(a) + 1.3);
      A.ramps.forEach((R, side) => {
        for (let i = 1; i < R.length; i++) {
          const p = R[i - 1], q = R[i], d = axis(p, q), Z = pen(body, d), g = p[2], l = d.L, open = i < 3, lie = ([e, n, y], drop = 0) => [...d.to(e, n), y - drop];
          const [a, b, c, e] = [edge(side, -1, i - 1), edge(side, 1, i - 1), edge(side, 1, i), edge(side, -1, i)].map(v => lie(v)), under = v => [v[0], v[1], v[2] - 1], foot = v => [v[0], v[1], -.3];
          if (i === 1) { a[0] = b[0] = -1.3; a[2] = b[2] = p[3] - .013; }
          Z.quad(a, b, c, e, [0, 1, 0], ROAD, SURF.ASPHALT);
          for (const [k, v, w] of [[-1, a, e], [1, b, c]]) if (q[3] >= .05 || p[3] >= .5) Z.quad(open ? under(v) : foot(v), open ? under(w) : foot(w), w, v, [0, 0, k], open ? STEEL : GRANITE, open ? 0 : SURF.ASHLAR);
          if (open) Z.quad(under(a), under(b), under(c), under(e), [0, -1, 0], '#2b2e2d');
          if (i === 3) Z.quad([0, -g, -.3], [0, g, -.3], [0, g, p[3]], [0, -g, p[3]], [-1, 0, 0], GRANITE, SURF.ASHLAR);
        }
      });
      for (const o of PARAPETS) {
        const d = axis(...o.mid), Z = pen(body, d), lie = ([e, n, y], up) => [...d.to(e, n), y + up], [a0, b0, a1, b1] = [...o.out, ...o.back], g = Math.sign(d.to(...a0)[1]), top = o.mid[1][2] + 1.24;
        Z.quad(lie(a0, 1), lie(a1, 1), lie(b1, 1), lie(b0, 1), [0, 1, 0], GRANITE, SURF.ASHLAR);
        for (const [a, b, s] of [[a0, b0, g], [a1, b1, -g]]) Z.quad(lie(a, 0), lie(b, 0), lie(b, 1), lie(a, 1), [0, 0, s], GRANITE, SURF.ASHLAR);
        if (!o.last) continue;
        Z.post(d.L, 0, .78, .78, -.3, top, GRANITE, SURF.ASHLAR);
        Z.post(d.L, 0, .98, .98, top, top + .16, GRANITE, SURF.GRANITE);
        if (o.cut) {
          const R = A.ramps[o.side], q = R.at(-1), Y = axis(R.at(-2), q), f = Y.to(...b0);
          body.poly([f, [f[0] + 4.8, f[1] + o.k * 2.4], [Y.L, o.k * q[2]]].map(([x, t], j) => { const [e, n] = Y.at(x, t); return [e, A.apron[j][2] - .15, n]; }), ROAD, SURF.ASPHALT, [0, 1, 0]);
        }
      }
      for (let i = 1; i < A.track.length; i++) {          // the Red Line on its own steel viaduct into the station
        const d = axis(A.track[i - 1], A.track[i]), Z = pen(body, d), w = 2.75, H = 6.2;
        Z.quad([0, -w, H], [0, w, H], [d.L, w, H], [d.L, -w, H], [0, 1, 0], '#55504a', SURF.GRAVEL); Z.quad([0, -w, H - .9], [0, w, H - .9], [d.L, w, H - .9], [d.L, -w, H - .9], [0, -1, 0], '#2b2e2d');
        for (const k of [-1, 1]) { Z.bar([0, k * w, H - .3], [d.L, k * w, H - .3], .2, 1.4, STEEL); for (const r of [.55, 1.95]) Z.bar([0, k * r, H + .1], [d.L, k * r, H + .1], .09, .14, '#6f6a64', 0, 13); }
        for (let x = 8; x < d.L; x += i < 4 ? 14 : 28) for (const k of [-1, 1]) Z.post(x, k * 2.2, .5, .5, 0, H - .9, STEEL);
      }
    });
  }

  // ---------------------------------------------------------------- Harvard Bridge
  {
    const A = HARV, y = A.h, at = [26]; for (let i = 0; at[at.length - 1] < 528; i++) at.push(at[at.length - 1] + (i % 2 ? 32.2 : 22.9));
    const last = at[at.length - 1], W = A.walk, half = A.half, [m0, m1, m2, m3] = A.mouth, [b0, b1] = A.barrier, CURB = .4, PIPE = .84;
    const ramp = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
    const guard = (x, g) => Math.min(ramp(b0, b0 + 3, x), ramp(b1, b1 - 3, x), g > 0 ? Math.max(ramp(m0 - 1.5, m0 - 4.5, x), ramp(m3 + 1.5, m3 + 4.5, x)) : 1);
    const curb = (x, g) => { const lip = W(x) - y(x); return lip + (CURB - lip) * guard(x, g); };
    const marks = [-116, b0, b0 + 3, m0 - 4.5, m0 - 1.5, m0, m1, m2, m3, m3 + 1.5, m3 + 4.5, b1 - 3, b1, 585, 587, 588.5, 590, 591.5, 594.4];
    const cut = (a, b, step, extra = marks) => { const r = [a, ...extra.filter(v => v > a + .2 && v < b - .2), b]; return r.flatMap((v, i) => i ? steps(r[i - 1], v, step).slice(1) : [v]); };
    const G = [...cut(A.from, -36, 4), ...cut(-36, last, 8).slice(1), ...cut(last, A.end, 4).slice(1)], on = (a, b) => [a, ...G.filter(v => v > a + .05 && v < b - .05), b];
    const flat = x => { let i = 1; while (i < G.length - 1 && G[i] < x) i++; const p = G[i - 1], q = G[i]; return y(p) + (y(q) - y(p)) * Math.max(0, Math.min(1, (x - p) / (q - p))); };
    const floor = (Q, a, b) => {
      for (const L = on(a, b), i = { n: 1 }; i.n < L.length; i.n++) {
        const p = L[i.n - 1], q = L[i.n], Y = y(p), Z = y(q), kp = g => A.kerb(p + 1e-3, g), kq = g => A.kerb(q - 1e-3, g);
        Q.quad([p, -kp(-1), Y], [p, kp(1), Y], [q, kq(1), Z], [q, -kq(-1), Z], [0, 1, 0], ROAD, SURF.ASPHALT);
        for (const g of [-1, 1]) {
          if (p >= A.ends[g < 0 ? 0 : 1] - .01) continue;
          const u = kp(g), v = kq(g), U = Math.min(half, u + .3), V = Math.min(half, v + .3), cp = Y + curb(p, g), cq = Z + curb(q, g), wp = u > half - .01 ? Y : W(p), wq = v > half - .01 ? Z : W(q);
          Q.quad([p, g * half, wp], [q, g * half, wq], [q, g * half, Z - .42], [p, g * half, Y - .42], [0, 0, g], FASCIA, SURF.CONCRETE);
          if (u > half - .01 && v > half - .01) continue;
          Q.quad([p, g * U, wp], [p, g * half, wp], [q, g * half, wq], [q, g * V, wq], [0, 1, 0], WALK, SURF.CONCRETE);
          Q.quad([p, g * u, Y], [q, g * v, Z], [q, g * v, cq], [p, g * u, cp], [0, 0, -g], FASCIA, SURF.CONCRETE);
          Q.quad([p, g * u, cp], [p, g * U, cp], [q, g * V, cq], [q, g * v, cq], [0, 1, 0], FASCIA, SURF.CONCRETE);
          if (cp > wp + .01 || cq > wq + .01) Q.quad([p, g * U, wp], [q, g * V, wq], [q, g * V, cq], [p, g * U, cp], [0, 0, g], FASCIA, SURF.CONCRETE);
        }
        if (q > A.wall) Q.quad([p, -half, Y - .42], [p, half, Y - .42], [q, half, Z - .42], [q, -half, Z - .42], [0, -1, 0], '#3a4148');
      }
    };
    const spans = (a, b, ...runs) => runs.map(([p, q]) => [Math.max(a, p), Math.min(b, q)]).filter(([p, q]) => q > p + .5);
    const line = (Q, a, b, t, w, colour) => { for (const L = on(a, b), i = { n: 1 }; i.n < L.length; i.n++) Q.bar([L[i.n - 1], t, flat(L[i.n - 1]) + .02], [L[i.n], t, flat(L[i.n]) + .02], w, .02, colour, 0, 1); };
    const every = (a, b, step, f) => { for (let k = Math.ceil(a / step - 1e-6); k * step < b - 1e-6; k++) f(k * step, k); };
    const FIRST = -115.6, LAST = 587.2;
    const trim = (kit, a, b) => {
      const Q = pen(kit, A);
      for (const g of [-1, 1]) {
        for (const [p, q] of spans(a, b, ...(g > 0 ? [[A.rail[0], m1], [m2, A.gate[0]], [A.gate[1], A.rail[1]]] : [A.rail]))) {
          rail(A, on(p, q), g * 10.45, W, 1.12, BLUE, kit, 2.9);
          if ([A.rail[1], m1, A.gate[0]].includes(q)) Q.post(q, g * 10.45, .13, .13, W(q) - .1, W(q) + 1.22, BLUE);
        }
        const ends = g > 0 ? [b0 + 3, m0 - 4.5, m3 + 4.5, b1 - 3] : [b0 + 3, b1 - 3];
        for (const [p, q] of spans(a, b, ...(g > 0 ? [[ends[0], ends[1]], [ends[2], ends[3]]] : [ends]))) {
          const t = x => g * (A.kerb(x, g) + .15);
          for (const L = on(p, q), i = { n: 1 }; i.n < L.length; i.n++) Q.bar([L[i.n - 1], t(L[i.n - 1]), y(L[i.n - 1]) + PIPE], [L[i.n], t(L[i.n]), y(L[i.n]) + PIPE], .1, .1, BLUE);
          every(p, q, mobile ? 3.9 : 2.6, x => Q.post(x, t(x), .07, .12, y(x) + CURB, y(x) + PIPE, BLUE));
          for (const [x, d] of [[p, -1], [q, 1]]) if (ends.includes(x)) { Q.bar([x, t(x), y(x) + PIPE], [x + d * .7, t(x), y(x) + PIPE - .12], .1, .1, BLUE); Q.bar([x + d * .7, t(x), y(x) + PIPE - .12], [x + d * 1.1, t(x), y(x) + curb(x + d * 1.1, g)], .1, .1, BLUE); }
        }
        for (const [p, q] of spans(a, b, ...(g > 0 ? [[FIRST, m0], [m3, LAST]] : [[FIRST, LAST]]))) line(Q, p, q, g * 6.4, .12, PAINT);
        if (g > 0) for (const [p, q] of spans(a, b, [m0, m3])) every(p, q, 2.4, x => line(Q, x, x + 1.2, 6.4, .12, PAINT));
      }
      for (const [p, q] of spans(a, b, [FIRST, LAST])) { for (const t of [-.14, .14]) line(Q, p, q, t, .12, YELLOW); every(p, q, 12, x => { if (x + 3 < LAST) for (const t of [-3.2, 3.2]) line(Q, x, x + 3, t, .12, PAINT); }); }
      for (const [s0, s1, stop, g] of [[-120.2, -117.4, -116.2, -1], [589, 591.8, 587.9, 1]]) if (s0 > a && s1 < b) {
        for (let t = -6.9; t < 7; t += 1) Q.quad([s0, t - .22, flat(s0) + .03], [s0, t + .22, flat(s0) + .03], [s1, t + .22, flat(s1) + .03], [s1, t - .22, flat(s1) + .03], [0, 1, 0], PAINT);
        Q.quad([stop - .2, g * .3, flat(stop) + .035], [stop - .2, g * 7.1, flat(stop) + .035], [stop + .2, g * 7.1, flat(stop) + .035], [stop + .2, g * .3, flat(stop) + .035], [0, 1, 0], PAINT);
      }
      for (const [p, q] of spans(a, b, [m1 + .3, m2])) every(p, q, 1, x => Q.quad([x, 8.7, flat(x) + .03], [x, 10.3, flat(x) + .03], [x + .45, 10.3, flat(x) + .03], [x + .45, 8.7, flat(x) + .03], [0, 1, 0], PAINT));
      every(a - 14.5, b - 14.5, 29, (v, k) => {
        const x = v + 14.5, g = k % 2 ? 1 : -1, Y = W(x); if (x < A.rail[0] || x > b1) return;
        Q.post(x, g * 8.62, .3, .3, Y, Y + .7, IRON); lamp(Q, A, x, g * 8.62, Y, 7.8, -g * 2.1);
        Q.bar([x, g * 8.62, Y + 6.7], [x, g * 7.5, Y + 7.6], .06, .06, IRON); Q.post(x, g * 8.62, .24, .24, Y + 7.8, Y + 8.05, IRON);
      });
    };
    // Plate girders, deep over the piers and shallow between them, with their stiffeners and the brackets under the walks.
    const girders = (Q, R, a, b, flat) => {
      const dep = x => { const q = Math.abs((x - (a + b) / 2) / ((b - a) / 2)); return flat || 1.05 + 1.25 * q ** 2.4; }, X = steps(a, b, flat ? 5 : mobile ? 4 : 2.6);
      for (const t of mobile ? [-9.5, 9.5] : [-9.5, -4.8, 0, 4.8, 9.5]) for (let i = 1; i < X.length; i++) {
        const p = X[i - 1], q = X[i], Y = y(p) - .4, Z = y(q) - .4, c = Math.abs(t) > 9 ? BLUE : '#3f4a52';
        for (const g of [-1, 1]) Q.quad([p, t + g * .12, Y - dep(p)], [q, t + g * .12, Z - dep(q)], [q, t + g * .12, Z], [p, t + g * .12, Y], [0, 0, g], c);
        Q.bar([p, t, Y - dep(p)], [q, t, Z - dep(q)], .62, .12, c);
        if (Math.abs(t) > 9) { const g = Math.sign(t), Y1 = Z - .04; R.bar([q, t + g * .2, Z - dep(q)], [q, t + g * .21, Z], .12, .16, BLUE); R.bar([q, t, Y1 - .5], [q, t + g * 1.15, Y1 - .12], .1, .2, BLUE); }
      }
    };
    const pier = (Q, s) => {
      const Y = y(s) - 2.75, ring = (w, l) => { const r = []; for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + Math.PI * i / 6; r.push([s + Math.sin(a) * w / 2, l + Math.cos(a) * w * .42]); } for (let i = 0; i <= 6; i++) { const a = Math.PI / 2 - Math.PI * i / 6; r.push([s + Math.sin(a) * w / 2, -l - Math.cos(a) * w * .42]); } return Q.ring(r); };
      Q.block(ring(4.2, 11.4), -1.5, Math.min(.75, Y - .2), WARM, SURF.ASHLAR); Q.block(ring(3.5, 11), -1.5, Y, GRANITE, SURF.ASHLAR);
      for (const t of [-9.5, -4.8, 0, 4.8, 9.5]) Q.post(s, t, .9, .9, Y, Y + .12, BLUE);
    };
    const group = mobile ? 5 : 4;
    for (let i = 0; i < at.length - 1; i += group) stretch('Harvard ' + i, null, (body, thin) => {
      const Q = pen(body, A), R = pen(thin, A), to = Math.min(at.length - 1, i + group), a = at[i], b = at[to];
      floor(Q, a, b); trim(thin, a, b);
      for (let n = i; n < to; n++) { girders(Q, R, at[n], at[n + 1]); pier(Q, at[n]); }
    });
    stretch('Harvard Cambridge', null, (body, thin) => {
      const Q = pen(body, A); floor(Q, last, A.end); trim(thin, last, A.end);
      Q.post(last + 1.4, 0, 2.8, 22.6, -1.5, y(last) - .4, GRANITE, SURF.ASHLAR);
      for (const g of [-1, 1]) for (const L = steps(last, 592, 6), i = { n: 1 }; i.n < L.length; i.n++) { const p = L[i.n - 1], q = L[i.n]; Q.quad([p, g * 10.65, -1.2], [q, g * 10.65, -1.2], [q, g * 10.65, y(q) + .1], [p, g * 10.65, y(p) + .1], [0, 0, g], GRANITE, SURF.ASHLAR); }
    });
    stretch('Harvard Boston', null, (body, thin) => {
      const Q = pen(body, A), R = pen(thin, A), rests = [A.wall, ...LEGS.map(([a, b]) => (a + b) / 2), at[0]]; floor(Q, A.from, at[0]); trim(thin, A.from, at[0]);
      for (const g of [-1, 1]) for (const L = cut(A.from, A.wall, 6, []), i = { n: 1 }; i.n < L.length; i.n++) { const p = L[i.n - 1], q = L[i.n]; Q.quad([p, g * (half - .04), -.3], [q, g * (half - .04), -.3], [q, g * (half - .04), y(q) - .3], [p, g * (half - .04), y(p) - .3], [0, 0, g], GRANITE, SURF.ASHLAR); }
      Q.quad([A.wall, -half, -.3], [A.wall, half, -.3], [A.wall, half, y(A.wall) - .3], [A.wall, -half, y(A.wall) - .3], [1, 0, 0], GRANITE, SURF.ASHLAR);
      for (let i = 1; i < rests.length; i++) girders(Q, R, rests[i - 1], rests[i], .68);
      for (const [a, b] of LEGS) {
        const top = y((a + b) / 2) - 1.08, on = t => a + (b - a) * (t + 10) / 20;
        Q.block(Q.ring([[a - .55, -10], [a + .55, -10], [b + .55, 10], [b - .55, 10]]), top - .75, top, FASCIA, SURF.CONCRETE);
        for (const t of LEG) Q.block(Q.ring([[on(t) - .5, t - .6], [on(t) + .5, t - .6], [on(t) + .5, t + .6], [on(t) - .5, t + .6]]), -1, top - .75, FASCIA, SURF.CONCRETE);
      }
    });
    if (typeof document !== 'undefined') smoots();
    function smoots() {
      const size = mobile ? 512 : 1024, k = size / 1024, c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.scale(k, k);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const p = [], uv = [], idx = [], ink = ['#1f4a86', '#a8382a', '#f0c040', '#2f6a45', '#f2efe6'];
      const stamp = (s, t, along, across, [u, v, w, h], turn = 1) => {
        const n = p.length / 3; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const S = s + j * along / 2 * turn, X = t + i * across / 2 * turn, q = A.at(S, X); p.push(q[0], (Math.abs(t) > 8 ? W(S) : y(S)) + .028, q[1]); uv.push((u + (i + 1) / 2 * w) / 1024, 1 - (v + (1 - j) / 2 * h) / 1024); }
        idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
      };
      const words = (text, colour, px, [u, v, w, h]) => { g.fillStyle = colour; g.font = `900 ${px}px "Arial Narrow", Arial, sans-serif`; g.fillText(text, u + w / 2, v + h / 2 + 3, w - 6); };
      const spot = n => A.smoot + n * 1.7018;
      for (let i = 1; i <= 36; i++) { const box = [(i - 1) % 8 * 128, Math.floor((i - 1) / 8) * 80, 128, 80]; words(String(i * 10), ink[i % 5], 82, box); stamp(spot(i * 10) + .5, 9.55, .72, 1.15, box); }
      const last = [0, 400, 640, 90], hell = [0, 490, 640, 90];
      words('364.4 SMOOTS + 1 EAR', '#1f4a86', 74, last); stamp(spot(364.4) - .6, 9.45, .5, 1.75, last); words('HALFWAY TO HELL', '#c5523f', 78, hell); stamp(spot(182.2) + .9, 9.45, .5, 1.75, hell);
      const bike = [0, 600, 200, 330], arrow = [220, 600, 160, 330]; g.strokeStyle = g.fillStyle = '#d5d2c8'; g.lineWidth = 15; g.lineCap = 'round'; g.lineJoin = 'round';
      const wheel = x => { g.beginPath(); g.ellipse(x, 850, 40, 66, 0, 0, 7); g.stroke(); }; wheel(50); wheel(150);
      g.beginPath(); g.moveTo(50, 850); g.lineTo(80, 745); g.lineTo(132, 745); g.lineTo(100, 850); g.lineTo(80, 745); g.moveTo(100, 850); g.lineTo(50, 850); g.moveTo(150, 850); g.lineTo(126, 700); g.lineTo(146, 690); g.moveTo(66, 722); g.lineTo(94, 722); g.stroke();
      g.fillRect(291, 690, 18, 220); g.beginPath(); g.moveTo(300, 610); g.lineTo(345, 730); g.lineTo(255, 730); g.fill();
      for (const turn of [-1, 1]) for (let s = -96; s < 580; s += 96) { if (turn > 0 && s > m0 - 8 && s < m3 + 4) continue; stamp(s, turn * 7.2, 2, 1.05, bike, turn); stamp(s + turn * 2.6, turn * 7.2, 2, .8, arrow, turn); }
      const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); o.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => +(i % 3 === 1)), 3)); o.setIndex(idx.flatMap((_, i) => i % 3 ? [] : [idx[i], idx[i + 2], idx[i + 1]])); o.computeBoundingSphere();
      const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
      const mesh = new T.Mesh(o, new T.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: .85, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); mesh.name = 'Harvard paint'; mesh.receiveShadow = true; root.add(mesh); made.push(o); near.push(mesh);
      paintOf = mesh;
    }
  }

  // ---------------------------------------------------------------- Lechmere Viaduct, in front of the Charles River Dam
  {
    const A = LECH, top = 9.4, C = '#b0aa9c', half = 1.1, foot = 3.1, w = 4.1;
    for (let c = 0; c + 1 < A.piers.length; c += 7) stretch('Lechmere ' + c, null, (body, thin) => {
      const Q = pen(body, A), e = Math.min(A.piers.length - 1, c + 7);
      for (let i = c; i < e; i++) {
        const a = A.piers[i], b = A.piers[i + 1], p = half, mid = (a + b) / 2, long = (b - a) / 2 - p, X = steps(a + p, b - p, mobile ? 1.9 : 1.25), at = x => foot + (top - 1.7 - foot) * Math.sqrt(Math.max(0, 1 - ((x - mid) / long) ** 2));
        Q.post(a, 0, p * 2, w * 2, -1.5, foot, C, SURF.CONCRETE); Q.post(a, 0, p * 2 + .7, w * 2 + 1, -1.5, .9, C, SURF.CONCRETE);
        if (i + 2 === A.piers.length) Q.post(b, 0, p * 2, w * 2 + .6, -1.5, top + 1.2, C, SURF.CONCRETE);
        for (const g of [-1, 1]) {
          for (let k = 1; k < X.length; k++) Q.quad([X[k - 1], g * w, at(X[k - 1])], [X[k], g * w, at(X[k])], [X[k], g * w, top], [X[k - 1], g * w, top], [0, 0, g], C, SURF.CONCRETE);
          Q.quad([a - p, g * w, foot], [a + p, g * w, foot], [a + p, g * w, top], [a - p, g * w, top], [0, 0, g], C, SURF.CONCRETE);
          Q.bar([a, g * (w + .2), top - .1], [b, g * (w + .2), top - .1], .6, .4, C, SURF.CONCRETE); Q.bar([a, g * w, top + .65], [b, g * w, top + .65], .3, 1.1, C, SURF.CONCRETE, 13);
          Q.post(a, g * (w + .1), 1.5, .5, foot, top + 1.4, C, SURF.CONCRETE);
        }
        for (let k = 1; k < X.length; k++) Q.quad([X[k - 1], -w, at(X[k - 1])], [X[k - 1], w, at(X[k - 1])], [X[k], w, at(X[k])], [X[k], -w, at(X[k])], [0, -1, 0], '#8d887c', SURF.CONCRETE);
        Q.quad([a, -w, top], [a, w, top], [b, w, top], [b, -w, top], [0, 1, 0], '#6a655d', SURF.GRAVEL);
      }
    });
    viaduct = A.piers.map((s, i) => ({ p: A.at(s, 0), u: A.u, v: A.v, w: half * 2 + .7, d: 9.2 }));
  }

  // ---------------------------------------------------------------- BU Bridge, a low steel arch between concrete ones
  stretch('BU', null, body => {
    const A = axis([-3711, 212], [-3736, 453]), Q = pen(body, A), C = '#a39b8c', IRON = '#6c5a4c', deckY = x => { const [e, s] = A.at(x, 0), f = surfaces(e, s).find(f => f.S.name === 'bu-bridge'); return f ? f.y : 0; };
    const a = 70, b = 154, mid = (a + b) / 2, h = (b - a) / 2, X = steps(a, b, 6), at = x => 1.6 + 10.4 * (1 - ((x - mid) / h) ** 2);
    for (const g of [-1, 1]) {
      for (let k = 1; k < X.length; k++) for (const w of [9.75, 10.35]) Q.quad([X[k - 1], g * w, at(X[k - 1])], [X[k], g * w, at(X[k])], [X[k], g * w, at(X[k]) + 1.1], [X[k - 1], g * w, at(X[k - 1]) + 1.1], [0, 0, w > 10 ? g : -g], IRON, SURF.CONCRETE);
      for (let k = 1; k < X.length; k++) for (const up of [0, 1.1]) Q.quad([X[k - 1], g * 9.75, at(X[k - 1]) + up], [X[k - 1], g * 10.35, at(X[k - 1]) + up], [X[k], g * 10.35, at(X[k]) + up], [X[k], g * 9.75, at(X[k]) + up], [0, up ? 1 : -1, 0], IRON, SURF.CONCRETE);
      for (let x = a + 6; x < b - 3; x += 6) { const y = deckY(x) - .9, q = at(x) + .2; if (Math.abs(y - q) > .4) Q.post(x, g * 10.05, .3, .3, Math.min(y, q), Math.max(y, q), IRON); }
    }
    for (const x of [a - 2, b + 2, 180]) Q.post(x, 0, 4, 22, -1.5, deckY(x) - 1.2, C, SURF.CONCRETE);
  });

  // ---------------------------------------------------------------- meshes
  const night = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });      // in the water
  const thinAt = mobile ? 260 : 520;
  for (const { name, a, b } of cells) for (const [kit, thin] of [[a, false], [b, true]]) for (const [part, batch] of Object.entries(kit.batches)) {
    if (!batch.i.length) continue;
    const mesh = new T.Mesh(batch.geometry(), M[part]); mesh.name = name + (thin ? ' trim' : '');
    mesh.receiveShadow = true; mesh.castShadow = !mobile && !thin; root.add(mesh); made.push(mesh.geometry);
    if (thin) near.push(mesh); else { const m = new T.Mesh(mesh.geometry, night); mirror.add(m); }
  }
  for (const [c, f] of Object.entries(fence)) {
    if (!f.length) continue;
    const n = f.length / 20, pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), nor = new Float32Array(n * 12), idx = [];
    for (let i = 0; i < n * 4; i++) { pos.set(f.slice(i * 5, i * 5 + 3), i * 3); uv.set(f.slice(i * 5 + 3, i * 5 + 5), i * 2); nor[i * 3 + 1] = 1; }
    for (let i = 0; i < n; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
    const m = new T.Mesh(g, fenceMat(c)); m.name = 'Bridge railings'; m.receiveShadow = true; root.add(m); made.push(g);
  }

  // ---------------------------------------------------------------- lamps: heads, their light on the deck, and the glow from afar
  const headMat = new T.MeshBasicMaterial({ color: 0xbfb9a8 }), heads = new T.InstancedMesh(new T.BoxGeometry(.5, .16, .3), headMat, lamps.length), M4 = new T.Matrix4();
  const spot = []; lamps.forEach(([x, y, z, floor, on], i) => { heads.setMatrixAt(i, M4.makeTranslation(x, y, z)); spot.push(on[0], floor + .2, on[1]); });
  heads.computeBoundingSphere(); root.add(heads);
  const add = { blending: T.AdditiveBlending, transparent: true, depthWrite: false, uniforms: { glow, hazed: { value: 5200 }, pixels: { value: 900 } } };
  const pools = new T.InstancedMesh(new T.PlaneGeometry(19, 19).rotateX(-Math.PI / 2), new T.ShaderMaterial({ ...add, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 q; uniform float glow; void main(){ float r = length(q), k = max(0., 1. - r); gl_FragColor = vec4(vec3(1., .66, .34) * (.2 * glow * k * k * (3. - 2. * k)), 1.); }' }), lamps.length);
  lamps.forEach((_, i) => pools.setMatrixAt(i, M4.makeTranslation(spot[i * 3], spot[i * 3 + 1], spot[i * 3 + 2]))); pools.computeBoundingSphere(); pools.renderOrder = 2;
  const points = new T.BufferGeometry(); points.setAttribute('position', new T.Float32BufferAttribute(lamps.flatMap(l => [l[0], l[1], l[2]]), 3)); points.computeBoundingSphere();
  const glowMat = new T.ShaderMaterial({ ...add,
    vertexShader: 'uniform float pixels; varying float b; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z -= .0002 * gl_Position.w; float s = 1.5 * pixels / gl_Position.w; gl_PointSize = clamp(s * 2., 3., 60.); b = min(1., s * s / 4. + .2); }',
    fragmentShader: 'varying float b; uniform float glow; void main(){ float k = max(0., 1. - length(gl_PointCoord - .5) * 2.); gl_FragColor = vec4(vec3(1., .7, .4) * (glow * b * (.95 * smoothstep(.45, .9, k) + .42 * k * k * k)), 1.); }' });
  const halo = new T.Points(points, glowMat); halo.renderOrder = 3; root.add(pools, halo); mirror.add(new T.Points(points, glowMat));

  // ---------------------------------------------------------------- the Red Line
  const CARS = 6, LONGCAR = 21, train = redLine(T, mobile), cars = new T.InstancedMesh(train.geometry, train.material, CARS), wet = new T.InstancedMesh(train.geometry, train.water, CARS);
  sparse(cars); wet.frustumCulled = false; cars.castShadow = !mobile; cars.receiveShadow = true; cars.name = 'Red Line train';
  // Its way: up out of the cutting in Main Street, over the river, into the station between the two ramps.
  const way = [], w0 = LONG.end - 26;
  for (let s = w0 + 130; s > LONG.from; s -= 4) { const p = LONG.at(s, -1.9), y = LONG.h(Math.min(s, LONG.end)) + .2 - Math.max(0, Math.min(5.2, (s - LONG.shore[1]) * .082)); way.push([p[0], y, p[1]]); }
  LONG.track.forEach((p, i) => { const q = LONG.track[Math.min(i + 1, LONG.track.length - 1)], o = LONG.track[Math.max(0, i - 1)], d = axis(o, q); way.push([p[0] - d.v[0] * -1.25, 6.4, p[1] - d.v[1] * -1.25]); });
  const run = [0]; for (let i = 1; i < way.length; i++) run.push(run[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][2] - way[i - 1][2]));
  const whole = run[run.length - 1], spotOn = d => { d = Math.max(0, Math.min(whole, d)); let a = 0, b = run.length - 1; while (b - a > 1) { const m = a + b >> 1; if (run[m] > d) b = m; else a = m; } const k = (d - run[a]) / (run[b] - run[a] || 1); return way[a].map((v, i) => v + (way[b][i] - v) * k); };
  const span = CARS * (LONGCAR + .5), reach = whole - 4 - span, TRIP = reach / 15 + 8, STOP = 24, GAP = 34, CYCLE = 2 * TRIP + STOP + GAP;
  const ease = t => { const a = 4; return t < a ? t * t / (2 * a) : t > TRIP - a ? TRIP - a - (TRIP - t) ** 2 / (2 * a) : t - a / 2; }, full = ease(TRIP);
  const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
  function move(clock) {
    const t = (clock + TRIP * .45) % CYCLE;
    const k = t < TRIP ? ease(t) / full : t < TRIP + STOP ? 1 : t < 2 * TRIP + STOP ? 1 - ease(t - TRIP - STOP) / full : 0;
    cars.visible = wet.visible = k > 0;
    if (!cars.visible) return;
    for (let i = 0; i < CARS; i++) {
      const d = reach * k + i * (LONGCAR + .5), a = spotOn(d + 3), b = spotOn(d + LONGCAR - 3);
      X.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); Z.set(-X.z, 0, X.x).normalize(); Y.crossVectors(Z, X);
      M4.makeBasis(X, Y, Z).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      cars.setMatrixAt(i, M4); wet.setMatrixAt(i, M4);
    }
    cars.instanceMatrix.needsUpdate = wet.instanceMatrix.needsUpdate = true;
  }
  root.add(cars); mirror.add(wet);

  light.wire(root);
  const tone = new T.Color();
  onTod('bridges', cur => {
    glow.value = cur.night; headMat.color.setHex(0xbfb9a8).lerp(tone.setRGB(1.5, 1.2, .8), cur.night); pools.visible = halo.visible = cur.night > .02;
    night.color.setRGB(.72, .76, .82).multiplyScalar(1 - .94 * cur.night); train.water.color.setRGB(.8, .8, .82).multiplyScalar(1 - .6 * cur.night); train.material.emissiveIntensity = .1 + 2.2 * cur.night;
  });

  let here = null; const eye = new T.Vector3();
  return {
    root, mirror, piers: viaduct,
    enter(key) {
      here = key; const m = MAPS[key], [x, z] = convert('common', key, 0, 0);
      root.position.set(x, 0, z); root.rotation.y = -m.angle; root.scale.set(1 / m.k, 1, 1); root.updateMatrixWorld(true);    // mirror hangs in far.js' own, already turned
    },
    // The viaduct's piers are solid. Added once the streetscape stands, so no tree, lamp or car rolls another place.
    solid(world, key, streets) {
      const m = MAPS[key];
      for (const [list, pad] of [[streets.trees, 7.5], [streets.lamps, 5]]) for (let i = list.length - 1; i >= 0; i--) {
        const o = list[i], [e, s] = out(m, o.x, o.z), x = e - LECH.p[0], z = s - LECH.p[1], along = x * LECH.u[0] + z * LECH.u[1];
        if (along < 0 || along > LECH.L || Math.abs(x * LECH.v[0] + z * LECH.v[1]) > pad) continue;
        if (o.solid) { o.solid.minH = 99; o.solid.gone = true; }
        list.splice(i, 1);
      }
      for (const { p, u, v, w, d } of viaduct) { const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => convert('common', key, ...[0, 1].map(i => p[i] + u[i] * a * w / 2 + v[i] * b * d / 2))); if (ring.every(q => within(m, ...q))) world.addObstacle(ring); }
      for (const [a, b] of LEGS) for (const t of LEG) { const s = a + (b - a) * (t + 10) / 20, ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => convert('common', key, ...HARV.at(s + i * .5, t + j * .6))); if (ring.every(q => within(m, ...q))) world.addObstacle(ring); }
    },
    // Once a frame. Away from the river nothing here is drawn or moved.
    update(camera, clock, away, pixels) {
      const on = !!here && away < 3800; root.visible = on; if (!on) return;
      glowMat.uniforms.pixels.value = pixels; root.worldToLocal(eye.copy(camera.position));
      for (const m of near) { const c = m.geometry.boundingSphere; m.visible = m === paintOf ? eye.distanceTo(c.center) - c.radius < 60 : eye.distanceTo(c.center) - c.radius < thinAt; }
      move(clock);
    },
    get triangles() { let n = 0; root.traverse(o => { if (o.isMesh) n += (o.geometry.index?.count || 0) / 3 * (o.isInstancedMesh ? o.count : 1); }); return n; },
  };
}
let viaduct = [], paintOf = null;
const LEGS = [[-62.6, -62.6], [-49, -49], [-35.6, -35.6], [-18.5, -18.5], [.2, -3.6], [14.8, 11.9]], LEG = [-9.2, -3.1, 3.1, 9.2];
const LECH = { ...axis([-206, -1259.2], [-633.7, -1553]), p: [-206, -1259.2], piers: [0, ...Array.from({ length: 22 }, (_, i) => 41.5 + i * 17.6), 439, 456, 473, 489, 521.5] };

// One car of the Red Line: white over grey, the red band, dark windows that light up at night.
function redLine(T, mobile) {
  const W = mobile ? 512 : 1024, H = W / 8, c = document.createElement('canvas'), e = document.createElement('canvas'); for (const k of [c, e]) { k.width = W; k.height = H * 2; }
  const g = c.getContext('2d'), n = e.getContext('2d'), u = W / 21, v = H / 3.3, box = (x, y, w, h, col, ctx = g) => { ctx.fillStyle = col; ctx.fillRect(x * u, y * v, w * u, h * v); };
  n.fillStyle = '#000'; n.fillRect(0, 0, W, H * 2);
  box(0, 0, 21, 3.3, '#d9dad8'); box(0, 2.1, 21, .62, '#b3262b'); box(0, 2.72, 21, .58, '#8b8f90'); box(0, 0, 21, .3, '#9fa3a3');
  for (let i = 0; i < 4; i++) { const x = 1.9 + i * 5; for (const k of [0, .68]) { box(x + k, .62, .62, 2.2, '#b3262b'); box(x + k + .1, .78, .42, 1, '#1d2226'); box(x + k + .1, .78, .42, 1, '#ffe9c4', n); } if (i < 3) for (const k of [1.75, 3.3]) { box(x + k, .78, 1.35, .98, '#1d2226'); box(x + k, .78, 1.35, .98, '#ffe6bd', n); } }
  // Below: the ends and the roof.
  g.fillStyle = '#b3262b'; g.fillRect(0, H, W / 2, H); g.fillStyle = '#1d2226'; g.fillRect(W * .04, H * 1.14, W * .42, H * .34); g.fillStyle = '#a9adad'; g.fillRect(W / 2, H, W / 2, H);
  n.fillStyle = '#8a7a60'; n.fillRect(W * .04, H * 1.14, W * .42, H * .34);
  const tex = k => { const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }, map = tex(c), emissiveMap = tex(e);
  // Cross-section, then swept from end to end: side, shoulder, roof, shoulder, side.
  const S = [[-1.55, .75], [-1.55, 3.3], [-1.15, 3.85], [1.15, 3.85], [1.55, 3.3], [1.55, .75]], p = [], q = [], uv = [], ix = [], L = 10.5;
  const face = (P, N, U) => { const b = p.length / 3; P.forEach((a, i) => { p.push(...a); q.push(...N); uv.push(...U[i]); }); for (let i = 2; i < P.length; i++) ix.push(b, b + i - 1, b + i); };
  for (let i = 0; i < 5; i++) {
    const a = S[i], b = S[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), N = [0, (b[0] - a[0]) / l, -(b[1] - a[1]) / l], side = i === 0 || i === 4, lo = side ? .5 + .0 : .2, hi = side ? 1 : .45;
    const y0 = side ? (i ? hi : lo) : lo, y1 = side ? (i ? lo : hi) : hi, x0 = side ? 0 : .55, x1 = side ? 1 : .95;
    face([[-L, a[1], a[0]], [L, a[1], a[0]], [L, b[1], b[0]], [-L, b[1], b[0]]], N, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  }
  for (const k of [-1, 1]) face(S.map(([z, y]) => [k * L, y, z]), [k, 0, 0], S.map(([z, y]) => [.25 + z / 3.1 * .46, .02 + (y - .75) / 3.1 * .46]));
  face([[-L + 1, .35, -1.2], [L - 1, .35, -1.2], [L - 1, .75, -1.3], [-L + 1, .75, -1.3]], [0, 0, -1], [[.6, .02], [.6, .02], [.6, .02], [.6, .02]]); face([[-L + 1, .35, 1.2], [L - 1, .35, 1.2], [L - 1, .75, 1.3], [-L + 1, .75, 1.3]], [0, 0, 1], [[.6, .02], [.6, .02], [.6, .02], [.6, .02]]);
  const geometry = new T.BufferGeometry(); geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geometry.setAttribute('normal', new T.Float32BufferAttribute(q, 3)); geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geometry.setIndex(ix); geometry.computeBoundingSphere();
  return { geometry, material: new T.MeshStandardMaterial({ map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 0, roughness: .5, metalness: .2, side: T.DoubleSide }), water: new T.MeshBasicMaterial({ map, side: T.DoubleSide }) };
}

import { SURF, beam } from './kit.js';
import { onTod } from '../night.js';
import { lawnCuts } from '../lawns.js';

// Chinatown Gate (Paifang), Beach Street at the Rose Kennedy Greenway, 1982, gift of Taiwan. Sources: the Commons photographs in
// _refs/photos/chinatown (gate_*: Boston Chinatown gate front 01/02/03, gate back, Paifang Boston Chinatown 1, Boston Chinatown Paifang,
// Boston Chinatown September 2023, the two plaques) and Chinatown Park, Boston (park_*), listed in SOURCES.txt.
// Measured from the straight-on photograph (about 75 px a metre with the 11.8 m ridge as the scale): two round white granite columns 9.0 m
// apart on grey granite bases, a carved lintel at 5.3-6.4 m, a carved panel to 9.0 m holding the dark green plaque (gold characters, read
// right to left; 天下為公 on the park face, 禮義廉恥 on the street face), a green glazed hip roof over it (eaves 10.9 m wide, ridge 11.2,
// ridge ornaments 11.8) and a lower green roof on each side reaching 7.6 m either way of the centre. The two white lions stand on tall
// plinths outside the columns.
// Frame: G is the middle of the gate on the Beach Street pedestrian way, S runs along the street toward the park (east), E across it.
const G = [-61.5, -242.3], S = [.970, .243], E = [-S[1], S[0]];
const ROT = Math.atan2(E[1], E[0]);
const at = (u, v) => [G[0] + u * E[0] + v * S[0], G[1] + u * E[1] + v * S[1]];
const P = (u, y, v) => { const [x, z] = at(u, v); return [x, y, z]; };

const stone = '#dcd8cf', stoneDark = '#8f8c86', granite = '#a8a49d', green = '#2f9a5c', green2 = '#23814b', wood = '#b5652b', gold = '#d9b455', woodDark = '#7d4520', red = '#a85a28', steel = '#a3161a';

// Night: the plaque and the eave lights burn. Materials of every built version are kept here and set together.
const lit = new Set();
const dim = (m, day, night) => { m.userData.glow = [day, night]; lit.add(m); if (lit.size > 40) lit.delete(lit.values().next().value); if (tod) m.emissiveIntensity = day + (night - day) * tod.night; };
let tod = null;
onTod('chinatown-gate', cur => { tod = cur; for (const m of lit) { const [d, n] = m.userData.glow; if (m.isPointsMaterial) m.opacity = .15 + .85 * cur.night; else m.emissiveIntensity = d + (n - d) * cur.night; } });

// The plaque images are crops of the Commons photographs (assets/chinatown), drawn over a painted stand-in so the plaque never reads blank.
const pics = {};
function picture(name, redraw) {
  if (!pics[name]) { const im = new Image(); pics[name] = { im, done: false, redraw: [] }; im.onload = () => { pics[name].done = true; pics[name].redraw.splice(0).forEach(f => f()); }; im.src = `assets/chinatown/${name}.jpg`; }
  const p = pics[name];
  if (p.done) return p.im;
  p.redraw.push(redraw);
  return null;
}
function carved(c, W, H, border, medallions) {
  c.fillStyle = '#d4cfc4'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#9d978b'; c.lineWidth = Math.max(2, H * .012);
  const key = (x0, y0, x1, y1, s) => {   // a Greek key (meander) band
    for (let x = x0; x < x1 - s; x += s * 2) { c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y0); c.lineTo(x + s * 1.4, y0); c.lineTo(x + s * 1.4, y1 - s * .5); c.lineTo(x + s * .5, y1 - s * .5); c.lineTo(x + s * .5, y0 + s * .5); c.stroke(); }
  };
  if (border) { key(W * .03, H * .04, W * .97, H * .16, H * .08); key(W * .03, H * .84, W * .97, H * .96, H * .08); }
  if (medallions) for (let i = 0; i < medallions; i++) {
    const x = W * (i + .5) / medallions, y = H / 2, r = H * .36;
    c.beginPath(); c.arc(x, y, r, 0, 6.283); c.stroke();
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; c.beginPath(); c.arc(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, r * .32, 0, 6.283); c.stroke(); }
  }
}

// A rooflike skin: rings shrinking from the eave to the ridge, concave, with the corners lifted. cu is the centre across, A/B the half width
// and depth of the eave, a the half length of the ridge.
function hip(k, { cu = 0, A, B, a, yE, yR, lift = .5, tile = [green, green2] }) {
  const n = k.lod === 2 ? 4 : 7, rings = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, hu = A - (A - a) * t, hv = B * (1 - t) + .04, y = yE + (yR - yE) * Math.pow(t, 1.25), L = lift * (1 - t) * (1 - t);
    rings.push([[-hu, y + L, -hv], [0, y, -hv], [hu, y + L, -hv], [hu, y + L * .5, 0], [hu, y + L, hv], [0, y, hv], [-hu, y + L, hv], [-hu, y + L * .5, 0]].map(([u, yy, v]) => [cu + u, yy, v]));
  }
  const inner = P(cu, yE - 1.2, 0);
  for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) {
    const p = rings[i][j], q = rings[i][(j + 1) % 8], r = rings[i + 1][(j + 1) % 8], s = rings[i + 1][j];
    const ptsAt = x => P(x[0], x[1], x[2]);
    const m = [ptsAt(p), ptsAt(q), ptsAt(r), ptsAt(s)];
    const nrm = (a, b, c) => { const v = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]; const g = [(a[0] + b[0] + c[0]) / 3 - inner[0], (a[1] + b[1] + c[1]) / 3 - inner[1], (a[2] + b[2] + c[2]) / 3 - inner[2]]; return v[0] * g[0] + v[1] * g[1] + v[2] * g[2] < 0 ? v.map(x => -x) : v; };
    const col = tile[(i + j) % 2];
    k.poly([m[0], m[1], m[2]], col, 0, nrm(m[0], m[1], m[2]));
    k.poly([m[0], m[2], m[3]], col, 0, nrm(m[0], m[2], m[3]));
  }
  // the underside of the roof follows the tiles 0.3 m below them (what you see from the street), with the fascia board closing the eave
  const dn = (p, d) => [p[0], p[1] - d, p[2]];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < 8; j++) {
    const m = [rings[i][j], rings[i][(j + 1) % 8], rings[i + 1][(j + 1) % 8], rings[i + 1][j]].map(x => dn(P(x[0], x[1], x[2]), .22 + .02 * i));
    const c = (i + j) % 2 ? wood : woodDark;
    k.poly([m[0], m[2], m[1]], c, 0, [0, -1, 0]); k.poly([m[0], m[3], m[2]], c, 0, [0, -1, 0]);
  }
  const e = rings[0];
  for (let j = 0; j < 8; j++) {
    const p = e[j], q = e[(j + 1) % 8], d = .14;
    const A3 = P(p[0], p[1], p[2]), B3 = P(q[0], q[1], q[2]);
    const dx = B3[0] - A3[0], dz = B3[2] - A3[2], l = Math.hypot(dx, dz) || 1, c = at(cu, 0), mid = [(A3[0] + B3[0]) / 2, (A3[2] + B3[2]) / 2];
    let nx = dz / l, nz = -dx / l; if (nx * (mid[0] - c[0]) + nz * (mid[1] - c[1]) < 0) { nx = -nx; nz = -nz; }
    k.poly([A3, B3, dn(B3, d), dn(A3, d)], gold, 0, [nx, 0, nz]);
  }
  // ridge, ridge cap and the beasts that sit on it
  const ridge = rings[n][0], hu = ridge[0] - cu < 0 ? -(ridge[0] - cu) : ridge[0] - cu, y = rings[n][0][1];
  k.box(...at(cu, 0), a * 2, .34, y, y + .38, green, { rot: ROT });
  if (k.lod < 2) for (const s of [-1, 1]) {
    const [x, z] = at(cu + s * (a + .05), 0);
    k.box(x, z, .5, .34, y, y + .85, green, { rot: ROT });
    k.dome(x, z, .26, y + .85, .3, gold, { seg: 8, rings: 3 });
    for (const t of [.25, .5, .75]) for (const v of [-1, 1]) {
      const hx = cu + s * (a + (A - a) * t), hv = v * B * t, hy = yR + (yE - yR) * Math.pow(t, 1.25) + lift * t * t * .6;
      const [px, pz] = at(hx, hv);
      k.box(px, pz, .18, .18, hy - .24, hy + .3 + .12 * (1 - t), green, { rot: ROT });
    }
  }
}

// Rows of bracket sets (dougong) and the beam they carry, under the eave on both faces.
function brackets(k, { cu = 0, half, y, v, count, h = .7 }) {
  for (const s of [-1, 1]) {
    k.box(...at(cu, s * v), half * 2, .38, y - .14, y + .38, red, { rot: ROT });
    k.box(...at(cu, s * (v + .02)), half * 2, .3, y + .38, y + .44, gold, { rot: ROT });
    if (k.lod > 1) continue;
    for (let i = 0; i < count; i++) {
      const u = cu + (-half + (i + .5) * 2 * half / count);
      k.box(...at(u, s * (v + .18)), .34, .5, y + .44, y + .5 + h, wood, { rot: ROT });
      k.box(...at(u, s * (v + .3)), .56, .8, y + .5 + h, y + .62 + h, gold, { rot: ROT });
      if (k.lod === 0) k.box(...at(u, s * (v + .6)), .2, .9, y + .62 + h, y + .78 + h, woodDark, { rot: ROT });
    }
  }
}

function lion(k, u, v) {
  const bx = (uu, vv, w, d, y0, y1, c) => k.box(...at(uu, vv), w, d, y0, y1, c, { rot: ROT });
  const c = '#e6e2d8';
  bx(u, v, 1.35, 1.35, 0, .5, '#d6d2c8'); bx(u, v, .95, .95, .5, 1.5, '#e1ddd3'); bx(u, v, 1.2, 1.2, 1.5, 1.66, '#d6d2c8');
  const y = 1.66;
  bx(u, v - .2, .66, .62, y, y + .62, c);                       // haunches
  bx(u, v + .1, .5, .44, y + .1, y + 1.12, c);                  // chest and shoulders
  if (k.lod > 1) { bx(u, v + .1, .62, .5, y + 1.12, y + 1.62, c); return; }
  { const [hx, hz] = at(u, v - .02);
    k.dome(hx, hz, .44, y + .95, .6, '#d9d4c8', { seg: 14, rings: 4 });         // mane: a rounded ruff behind and round the head
    const [qx, qz] = at(u, v + .26);
    k.dome(qx, qz, .3, y + 1.12, .42, c, { seg: 12, rings: 4 });               // rounded head
    k.dome(...at(u, v + .52), .17, y + 1.14, .26, '#d9d4c8', { seg: 8, rings: 3 }); }   // muzzle
  for (const s of [-1, 1]) { bx(u + s * .31, v + .38, .13, .14, y, y + .48, c); bx(u + s * .24, v + .2, .1, .1, y + 1.3, y + 1.6, c); bx(u + s * .13, v + .68, .1, .06, y + 1.36, y + 1.44, '#3b3a38'); }
  const [bxm, bzm] = at(u + .31, v + .5); k.dome(bxm, bzm, .2, y, .2, c, { seg: 8, rings: 3 });
}

function bamboo(k, [u, v], seed) {
  const r = (() => { let a = seed * 9301 + 49297; return () => ((a = (a * 9301 + 49297) % 233280) / 233280); })();
  const n = k.lod === 0 ? 12 : k.lod === 1 ? 7 : 4;
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = .1 + r() * .8, h = 2.8 + r() * 1.7, lean = (r() - .5) * .8, la = r() * 6.283;
    const bu = u + Math.cos(a) * d, bv = v + Math.sin(a) * d;
    beam(k, P(bu, 0, bv), P(bu + Math.cos(la) * lean, h, bv + Math.sin(la) * lean), .045, '#93ad55');
    if (k.lod > 1) continue;
    for (let j = 0; j < (k.lod ? 4 : 9); j++) {
      const t = .4 + j * .07, cx = bu + Math.cos(la) * lean * t, cz = bv + Math.sin(la) * lean * t, y = h * t, w = r() * 6.283, l = .5 + r() * .35;
      const A = P(cx, y, cz), B = P(cx + Math.cos(w) * l, y - .3, cz + Math.sin(w) * l), C = P(cx + Math.cos(w) * l * .5 - Math.sin(w) * .1, y - .1, cz + Math.sin(w) * l * .5 + Math.cos(w) * .1);
      const D = P(cx + Math.cos(w) * l * .5 + Math.sin(w) * .1, y - .1, cz + Math.sin(w) * l * .5 - Math.cos(w) * .1);
      const c1 = j % 2 ? '#6f9d3a' : '#86ad45';
      k.poly([A, C, B], c1, 0, [0, 1, 0]); k.poly([A, B, C], '#587f2e', 0, [0, -1, 0]); k.poly([A, B, D], c1, 0, [0, 1, 0]); k.poly([A, D, B], '#587f2e', 0, [0, -1, 0]);
    }
  }
}

function plaza(k) {
  const tile = (u0, u1, v0, v1, c, seed) => {
    const nu = Math.max(1, Math.round((u1 - u0) / 1.8)), nv = Math.max(1, Math.round((v1 - v0) / 1.8));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const f = 1 + .09 * Math.sin((i * 7 + j * 13 + seed) * 1.7), cc = c.map(x => Math.min(1, x * f));
      const a = u0 + (u1 - u0) * i / nu + .02, b = u0 + (u1 - u0) * (i + 1) / nu - .02, d = v0 + (v1 - v0) * j / nv + .02, e = v0 + (v1 - v0) * (j + 1) / nv - .02;
      k.poly([P(a, .03, d), P(b, .03, d), P(b, .03, e), P(a, .03, e)], cc, SURF.PAVING, [0, 1, 0]);
    }
  };
  // grey brick under and before the gate, then two halves of the park paving, pale green-grey granite and red granite, with the runnel between
  tile(-13, 13, -4.5, 3.8, [.26, .22, .21], 1);
  tile(-13, -1.9, 3.8, 23, [.3, .36, .3], 2); tile(1.9, 13, 3.8, 23, [.42, .16, .12], 3);
  // the runnel: a bed of river pebbles with a meandering strip of water and rough granite along it
  const V0 = 3.8, V1 = 23, N = k.lod ? 14 : 28, cu = v => 1.0 * Math.sin((v - V0) * .45) * Math.min(1, (v - V0) / 3);
  k.poly([P(-1.9, .05, V0), P(1.9, .05, V0), P(1.9, .05, V1), P(-1.9, .05, V1)], [.2, .19, .19], SURF.GRAVEL, [0, 1, 0]);
  for (let i = 0; i < N; i++) {
    const v0 = V0 + (V1 - V0) * i / N, v1 = V0 + (V1 - V0) * (i + 1) / N, w = .5;
    k.poly([P(cu(v0) - w, .08, v0), P(cu(v0) + w, .08, v0), P(cu(v1) + w, .08, v1), P(cu(v1) - w, .08, v1)], '#3f8394', 0, [0, 1, 0], true);
    if (k.lod < 2 && i % 2 === 0) for (const s of [-1, 1]) {
      const vm = (v0 + v1) / 2, h = .12 + .12 * Math.abs(Math.sin(i * 2.3));
      k.box(...at(cu(vm) + s * (w + .2), vm), .3 + .12 * Math.abs(Math.sin(i * 1.7)), .75, .02, h + .04, granite, { rot: ROT + .3 * Math.sin(i) });
    }
  }
  if (k.lod < 2) for (const v of [8.4, 14.6, 19.8]) { const q = cu(v); k.box(...at(q, v), .6, .5, .02, .09, stoneDark, { rot: ROT }); }
}

export const chinatown = [{
  // open: the columns and lions are made solid by js/chinatown.js after the streetscape is laid out, so the trees and lamps placed
  // around them (which depend on every obstacle already in the world) come out exactly as they did before the gate.
  name: 'Chinatown Gate', home: 'chinatown', height: 12, wide: true, open: true,
  outline: [[-4.5, 0], [4.5, 0], [-6.2, .3], [6.2, .3]].map(([u, v]) => { const w = Math.abs(u) > 5 ? .7 : .78; return [[u - w, v - w], [u + w, v - w], [u + w, v + w], [u - w, v + w]].map(([a, b]) => at(a, b)); }),
  error: [.2, 1, 3.5],
  build(k, home, world) {
    if (world) lawnCuts.set('chinatown-park', { world, inside: (x, z) => { const a = x - G[0], b = z - G[1], u = a * E[0] + b * E[1], v = a * S[0] + b * S[1]; return Math.abs(u) < 13 && v > -4.5 && v < 23; } });
    const bx = (u, v, w, d, y0, y1, c, o = {}) => k.box(...at(u, v), w, d, y0, y1, c, { rot: ROT, ...o });
    const mid = k.lod < 2;
    // columns on grey granite bases with plaques
    for (const u of [-4.5, 4.5]) {
      bx(u, 0, 1.45, 1.45, 0, 1.3, stoneDark); bx(u, 0, 1.6, 1.6, 1.3, 1.45, granite);
      k.cyl(...at(u, 0), .46, .4, 1.45, 5.3, stone, { seg: 16 });
      if (mid) k.cyl(...at(u, 0), .5, .5, 1.45, 1.75, stone, { seg: 16 });
      if (mid) bx(u, 0, 1.0, 1.0, 5.2, 5.4, stone);
    }
    // lintel with the carved faces, and the corbels under its ends
    bx(0, 0, 9.9, 1.0, 5.3, 6.4, stone);
    for (const s of [-1, 1]) { bx(s * 3.4, 0, 1.3, .5, 4.85, 5.3, stone); bx(s * 3.3, 0, .8, .3, 4.65, 4.85, stone); }
    bx(0, 0, 5.7, .9, 6.4, 9.0, stone);
    // carved faces: the lintel, the panel and the plaque (a crop of the photograph) on each side
    for (const s of [-1, 1]) {
      const f = [S[0] * s, S[1] * s], name = s > 0 ? 'plaque-tianxia' : 'plaque-liyi';
      if (k.lod < 2) {
        const sh = (x, y, w, h, off, draw, glow = .06) => { const [px, pz] = at(0, s * off); k.sign(px, y, pz, w, h, f, draw, { glow, px: 512 }); const m = k.extras[k.extras.length - 1].material; dim(m, glow, glow + .5 * (draw.night ?? .25)); return k.extras[k.extras.length - 1]; };
        sh(0, 5.85, 9.7, 1.0, .505, (c, W, H) => carved(c, W, H, false, 5));
        const paint = (c, W, H) => {
          carved(c, W, H, true, 0);
          const px = W * .06, py = H * .3, pw = W * .88, ph = H * .4;
          c.fillStyle = '#22362f'; c.fillRect(px, py, pw, ph);
          const im = picture(name, () => { paint(c, W, H); const me = panel.material.map; me.needsUpdate = true; });
          if (im) c.drawImage(im, px, py, pw, ph); else { c.fillStyle = '#d9b04a'; c.font = `bold ${ph * .75}px "Microsoft YaHei","Noto Sans CJK SC","SimSun",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s > 0 ? '公為下天' : '恥廉義禮', W / 2, py + ph / 2); }
        };
        paint.night = .35;
        const panel = sh(0, 7.7, 5.5, 2.6, .455, paint, .08);
        // the plaque lives in the same texture; redraw once the photograph has loaded
        panel.material.map.needsUpdate = true;
        panel.material.map.anisotropy = 8;
      } else bx(0, s * .46, 3.9, .04, 7.0, 8.0, '#22362f');
    }
    // roofs: the high one over the panel, a low one each side
    brackets(k, { cu: 0, half: 4.7, y: 8.1, v: 1.15, count: 14 });
    hip(k, { cu: 0, A: 5.7, B: 3.0, a: 2.35, yE: 8.85, yR: 11.5, lift: 1.0 });
    for (const s of [-1, 1]) {
      brackets(k, { cu: s * 4.9, half: 2.3, y: 6.25, v: .95, count: 6, h: .5 });
      hip(k, { cu: s * 4.85, A: 3.0, B: 2.4, a: .95, yE: 6.85, yR: 8.8, lift: .8 });
    }
    // lions on their plinths, outside the columns, and the granite bollards before them
    for (const s of [-1, 1]) lion(k, s * 6.2, .3);
    if (mid) for (const s of [-1, 1]) for (const u of [5.5, 7.3, 9.1]) bx(s * u, 2.4, .5, .5, 0, .85, granite);
    if (k.lod < 2) {
      // eave lights: a string of warm bulbs along the front and back of the high roof and the wings
      const pts = [];
      for (const s of [-1, 1]) { for (let i = 0; i <= 28; i++) pts.push(...P(-5.3 + i * .379, 8.95, s * 3.0)); for (const c of [-1, 1]) for (let i = 0; i <= 10; i++) pts.push(...P(c * (4.9 + 2.8) + (i - 5) * 0 - c * i * .46, 6.95, s * 2.5)); }
      const g = new k.T.BufferGeometry(); g.setAttribute('position', new k.T.Float32BufferAttribute(pts.map((x, i) => x + (i % 3 === 1 ? .15 : 0)), 3));
      const m = new k.T.PointsMaterial({ color: 0xffd28a, size: 3, sizeAttenuation: false, transparent: true, opacity: .15, depthWrite: false });
      dim(m, 0, 1); k.extras.push(new k.T.Points(g, m));
    }
    // the Chinatown Park around the gate: paving, runnel, bamboo, the red steel frames, granite seats
    plaza(k);
    const planters = [[-9, 9], [9, 12.5], [-9.5, 19]];
    planters.forEach(([u, v], i) => {
      bx(u, v, 4.2, 2.4, 0, .45, granite); bx(u, v, 3.7, 1.9, .45, .5, '#4a3b2e');
      bamboo(k, [u - 1, v], i * 3 + 1); bamboo(k, [u + 1, v], i * 3 + 2);
    });
    if (mid) for (const [u, v] of [[-7.5, 14], [8, 17.5]]) {
      for (const du of [-1.6, 1.6]) for (const dv of [-1.6, 1.6]) beam(k, P(u + du, 0, v + dv), P(u + du, 5.2, v + dv), .14, steel, { metal: true });
      for (const y of [5.2, 4.7]) { beam(k, P(u - 1.8, y, v - 1.6), P(u + 1.8, y, v - 1.6), .12, steel, { metal: true }); beam(k, P(u - 1.8, y, v + 1.6), P(u + 1.8, y, v + 1.6), .12, steel, { metal: true }); }
      beam(k, P(u, 5.3, v - 1.8), P(u, 5.3, v + 1.8), .12, steel, { metal: true });
      bx(u, v + 3.4, 3.0, .7, 0, .45, granite);
    }
  }
}, {
  // The map holds the gate as a grey 9 m arrow-shaped slab; this claims it (its middle is inside this ring) so only the hand-built gate stands there.
  // Open, so it adds no collision across the passage.
  name: 'Chinatown Gate site', home: 'chinatown', height: 1, wide: true, open: true,
  outline: [[[.5, -.7], [1.1, -.7], [1.1, -.1], [.5, -.1]].map(([a, b]) => at(a, b))],
  build(k) { k.box(...at(0, 0), .05, .05, -.3, -.25, stoneDark, { rot: ROT }); }
}];

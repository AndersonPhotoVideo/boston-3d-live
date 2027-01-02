import { skinMaterial, skinMesh, kit, figureShells, sculptSteps } from './cast-skin.js';
import { faces, BROW as BROW_ } from './cast-face.js';
import { share } from '../squeeze.js';
import { folkWear, LOOKS as FOLK } from './corner-folk-wear.js';

const TORSO = [0, 1, 2], UP = [5, 8], FORE = [6, 9], HAND = [7, 10], THIGH = [11, 15], SHIN = [12, 16], FOOT = [13, 14, 17, 18], NECK = 3, HEAD = 4, { sin, cos, min, max, abs, hypot, sqrt, PI } = Math;
const PINK = 0xe79a93, NAVY = 0x243560, POLO = 0xd9788a, KHAKI = 0xb7a27c;

export const OVER = new Set(['volunteer']);

export const LOOKS = {
  mack: { name: 'Mack', fig: 'm1', size: 1.05 },
  fitzy: { name: 'Fitzy', fig: 'm5', size: 1.125, girth: .36, hull: 1.35, top: 0x118a4d, low: 0x8f9499, hair: 0x12281c, wear: 'fitzy', stance: 'hip', gait: { sway: 1.35, foot: 1.3, swing: 1.15, stride: 1.03 } },
  dot: { name: 'Nana Dot', fig: 'f3', size: .9, girth: .29, hull: 1.15, low: 0x201e26, top: 0x25232c, wear: 'dot', hold: 'bag', stance: 'bag', gait: { stride: .66, foot: 1.1, sway: 1.5, lean: .07, swing: .5 } },
  prof: { name: 'Prof', fig: 'm2', top: 0xc3d0e6, low: 0x4a4038, wear: 'prof', gait: { stride: 1.02, swing: 1.2, lean: .05 } },
  duggan: { name: 'Sgt. Duggan', fig: 'f2', size: 1.04, top: NAVY, low: 0x18213a, hair: 0x8a3210, wear: 'duggan', stance: 'belt', hp: 200 },
  chip: { name: 'Chip Worthington IV', fig: 'm4', low: 0xe8788f, wear: 'chip', hold: 'vape', stance: 'vape', gait: { swing: 1.1, sway: 1.1 }, hp: 160 },
  goon: { name: 'Worthington Security', fig: 'm1', top: POLO, low: KHAKI, wear: 'goon', stance: 'crossed', hp: 60, also: ['goon2', 'goon3'] },
  goon2: { name: 'Worthington Security', fig: 'm4', top: POLO, low: KHAKI, wear: 'goon', stance: 'behind', hp: 60 },
  goon3: { name: 'Worthington Security', fig: 'f1', top: POLO, low: KHAKI, wear: 'goon', stance: 'hips', hp: 50 },
  boss: { name: 'Worthington Muscle', fig: 'm1', size: 1.13, top: POLO, low: 0x23262b, wear: 'goon', stance: 'crossed', hp: 140, gait: { foot: 1.4, sway: 1.3, wide: .09 } },
  cop: { name: 'Officer', fig: 'm6', top: NAVY, low: 0x182036, wear: 'cop', stance: 'belt', hp: 90, also: ['cop2', 'cop3'] },
  cop2: { name: 'Officer', fig: 'm1', top: 0x26365c, low: 0x182036, wear: 'cop', stance: 'belt', hp: 90 },
  cop3: { name: 'Officer', fig: 'f1', top: 0x26365c, low: 0x182036, wear: 'cop', stance: 'belt', hp: 90 },
  bouncer: { name: 'Tiny', fig: 'm1', size: 1.14, low: 0x1b1c20, wear: 'bouncer', stance: 'crossed', hp: 160, gait: { foot: 1.4, sway: 1.3, wide: .09 } },
  clerk: { name: 'Clerk', fig: 'f1', top: 0xf4efe4, wear: 'clerk', stance: 'loose' },
  joe: { name: 'Joe', fig: 'm2', top: 0xf4efe4, wear: 'clerk', stance: 'hips' },
  sully: { name: 'Sully', fig: 'm5', wear: 'barkeep', stance: 'hips' },
  lou: { name: 'Lucky Lou', fig: 'm2', top: 0xc23b32, low: 0xe9dfc9, wear: 'lou', stance: 'crossed' },
  stylist: { name: 'Bianca', fig: 'f4', low: 0x16161a, top: 0x16161a, wear: 'stylist', hold: 'clipboard', stance: 'notes' },
  redcoat: { name: 'Redcoat', fig: 'm6', top: 0xb3202a, low: 0xe9e3d3, wear: 'redcoat', stance: 'behind', hp: 60 },
  mascot: { name: 'Larry the Lobster', fig: 'm5', top: 0xc8281e, low: 0xc8281e, wear: 'mascot', gait: { foot: 1.7, stride: .75, sway: 1.8, wide: .22 }, hp: 90 },
  jogger: { name: 'Jogger', fig: 'm4', top: 0xb8e23a, low: 0x20242c, wear: 'jogger' },
  jogger2: { name: 'Jogger', fig: 'f2', top: 0xff5fa2, wear: 'jogger' },
  banker: { name: 'Banker', fig: 'm3', wear: 'plain', hold: 'phone' },
  tourist: { name: 'Tourist', fig: 'm2', top: 0x3f9c8f, wear: 'tourist', hold: 'phone' },
  local: { name: 'Local', fig: 'm6', wear: 'plain' },
  student: { name: 'Student', fig: 'f2', wear: 'plain' },
  kid1: { name: 'Kid', fig: 'f2', size: .735, kid: .46, girth: .2, top: 0x4f9a4a, low: 0x4f9a4a, wear: 'pajamasGreen', hp: 999, gait: { sway: 1.3, foot: .9 } },
  kid2: { name: 'Kid', fig: 'f1', size: .7, kid: .5, girth: .2, top: 0x2f8d98, low: 0x2f8d98, wear: 'pajamasTeal', hp: 999, gait: { sway: 1.3, foot: .9 } },
  kid3: { name: 'Kid', fig: 'm5', size: .68, kid: .46, girth: .2, top: 0xd9782b, low: 0xd9782b, wear: 'pajamasOrange', hp: 999, gait: { sway: 1.3, foot: .9 } },
  kid4: { name: 'Kid', fig: 'm4', size: .66, kid: .46, girth: .2, top: 0x7a55a8, low: 0x7a55a8, wear: 'pajamasPurple', hp: 999, gait: { sway: 1.3, foot: .9 } },
  owen: { name: 'Owen', fig: 'm6', size: .7, kid: .5, girth: .2, top: 0x2f6f9f, low: 0x2f6f9f, wear: 'owen', hp: 999, gait: { foot: .9 } },
  denise: { name: 'Denise', fig: 'f3', size: 1.03, top: 0xa9a3c4, low: 0xa9a3c4, wear: 'robe', stance: 'hips', hp: 999 },
  dale: { name: 'Dale', fig: 'm3', size: 1.1, girth: .31, low: 0x5a4a34, wear: 'fleece', stance: 'loose', hp: 110, gait: { foot: 1.2, sway: 1.2 } },
  dale2: { name: 'Dale\'s brother', fig: 'm2', hair: 0x4a3222, size: 1.13, girth: .32, low: 0x3c4a3a, wear: 'fleece', stance: 'crossed', hp: 90, gait: { foot: 1.3, sway: 1.2 } },
  dale3: { name: 'Dale\'s brother', fig: 'm4', size: 1.09, girth: .31, low: 0x4a4038, wear: 'fleece', stance: 'hips', hp: 90, gait: { foot: 1.3, sway: 1.2 } },
  daleZapped: { name: 'Dale', fig: 'm3', size: 1.1, girth: .31, low: 0x5a4a34, wear: 'fleeceZapped', hp: 110 },
};
for (const [k, l] of Object.entries(LOOKS)) l.key = k;
Object.assign(LOOKS, FOLK);

const CELLS = { thirteen: [.25,.024,.43,.22], ny: [.02,.04,.22,.24], worth: [.02, .80, .98, .96], police: [.02, .62, .60, .78], star: [.64, .60, .82, .78], security: [.02, .46, .70, .60], shamrock: [.84, .60, .99, .75], crest: [.74, .42, .92, .58], joe: [.02, .28, .42, .44], larry: [.46, .26, .98, .42], train1: [.46, .13, .98, .24], train2: [.46, .02, .98, .13] };
function atlas(T) {
  const c = document.createElement('canvas'), S = 1024; c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, S - 12, 12, 12); g.textAlign = 'center'; g.textBaseline = 'middle';
  const word = (id, text, font) => { const r = CELLS[id], w = (r[2] - r[0]) * S; g.font = font; const m = g.measureText(text).width; g.save(); g.translate((r[0] + r[2]) / 2 * S, (1 - (r[1] + r[3]) / 2) * S); g.scale(min(1, w * .96 / m), 1); g.fillText(text, 0, 0); g.restore(); };
  word('ny','NY','900 170px Georgia, serif'); word('train1', 'THERE IS ONLY', '700 92px "Comic Sans MS", "Chalkboard SE", sans-serif'); word('train2', 'ONE TRAIN', '700 98px "Comic Sans MS", "Chalkboard SE", sans-serif'); word('worth', 'WORTHINGTON', '800 150px Georgia, serif'); word('police', 'POLICE', '900 150px Arial, sans-serif'); word('security', 'SECURITY', '900 140px Arial, sans-serif'); word('joe', "Mug o' Joe's", 'italic 800 110px Georgia, serif'); word('larry', 'EAT ME', '900 160px Arial, sans-serif');
  const mid = id => [(CELLS[id][0] + CELLS[id][2]) / 2 * S, (1 - (CELLS[id][1] + CELLS[id][3]) / 2) * S, (CELLS[id][2] - CELLS[id][0]) / 2 * S];
  {
    const [x,y,r]=mid('thirteen')
    g.save();g.translate(x,y);g.lineWidth=7;g.strokeStyle='#fff'
    g.beginPath();g.moveTo(-81,-36);g.bezierCurveTo(-75,-98,75,-98,81,-36);g.closePath()
    g.moveTo(-80,43);g.lineTo(80,43);g.quadraticCurveTo(79,74,53,74);g.lineTo(-53,74);g.quadraticCurveTo(-79,74,-80,43)
    for(let i=0;i<4;i++){g.moveTo(-48+i*27,-55);g.lineTo(-41+i*27,-61)}
    for(const j of [-1,1])for(let i=-1;i<=1;i++){g.moveTo(54*j,i*20);g.bezierCurveTo(63*j,i*20-12,77*j,i*20+11,85*j,i*20)}
    g.stroke();g.font='900 83px Georgia';g.fillText('13',0,-5);g.restore()
  }
  { const [x, y, r] = mid('star'); g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 - PI / 2, q = i % 2 ? r * .62 : r * .95; g[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sin(a) * q); } g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, r * .3, 0, 7); g.lineWidth = r * .1; g.stroke(); g.globalCompositeOperation = 'source-over'; }
  { const [x, y, r] = mid('shamrock'); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 - PI / 2; g.beginPath(); g.arc(x + cos(a - .32) * r * .48, y + sin(a - .32) * r * .48, r * .3, 0, 7); g.arc(x + cos(a + .32) * r * .48, y + sin(a + .32) * r * .48, r * .3, 0, 7); g.fill(); } g.fillRect(x - r * .06, y, r * .12, r * .9); }
  { const [x, y, r] = mid('crest'); g.beginPath(); g.moveTo(x - r * .8, y - r * .9); g.lineTo(x + r * .8, y - r * .9); g.quadraticCurveTo(x + r * .85, y + r * .5, x, y + r); g.quadraticCurveTo(x - r * .85, y + r * .5, x - r * .8, y - r * .9); g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return share(t);
}

export function dressing(T, D, mobile) {
  const sculpt = (_, parts, opts) => ({ parts, opts });
  const group = new T.Group(), K = kit(T), shellNow = figureShells(T, D), shell = (...a) => () => shellNow(...a), mat = skinMaterial(T, D.pose, atlas(T), { alphaTest: .5 }), sets = new Map(), queue = [], most = 44, sizes = new Map();
  group.name = 'Cast clothes';
  const { ball, box, tube, ring, spun, cord, card, loft, fit, join, put } = K;

  function measure(fig) {
    if (sizes.has(fig)) return sizes.get(fig);
    const [first, count, base] = D.tab.subarray((fig * 3 + 1) * 4), G = D.geo.image.data, I = D.idx.image.data, seen = new Set(), P = [];
    for (let c = first; c < first + count; c++) seen.add(base + I[c]);
    for (const v of seen) { const o = v * 8, k = G[o + 6], w = G[o + 7], W = [(w & 255) / 255, (w >> 8) / 255]; W.push(1 - W[0] - W[1]); const i = W.indexOf(max(...W)); P.push([G[o] / 65535 * 2.4 - 1.2, G[o + 1] / 65535 * 2.4 - .2, G[o + 2] / 65535 * 2.4 - 1.2, k >> 5 * i & 31, k, W[0], W[1], v]); }
    const by = new Map(P.map(p => [p[7], p])), rowsOf = new Map(); for (let c = first; c < first + count; c += 3) { const t = [0, 1, 2].map(i => by.get(base + I[c + i])), lo = Math.floor(min(t[0][1], t[1][1], t[2][1]) * 50), hi = Math.floor(max(t[0][1], t[1][1], t[2][1]) * 50); for (let y = lo; y <= hi; y++) (rowsOf.get(y) || rowsOf.set(y, []).get(y)).push(t); }
    const J = D.bodies[fig].J, F = D.meta.figures[fig], M = { F, P, J, H: F.height, k: F.height / 1.75, fig };
    M.hit = (o, d, bones, far = .4) => { let best = 0; for (const t of rowsOf.get(Math.floor(o[1] * 50)) || []) { const [a, b, c] = t; if (!bones.includes(a[3])) continue; const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2], e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2], px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, k = e1x * px + e1y * py + e1z * pz; if (abs(k) < 1e-10) continue; const sx = o[0] - a[0], sy = o[1] - a[1], sz = o[2] - a[2], u = (sx * px + sy * py + sz * pz) / k; if (u < -.001 || u > 1.001) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) / k; if (v < -.001 || u + v > 1.001) continue; const w = (e2x * qx + e2y * qy + e2z * qz) / k; if (w > best && w < far) best = w; } return best; };
    M.weigh = (x, y, z, bones) => { let b = null, d = 9; for (const p of P) { if (!bones.includes(p[3])) continue; const q = (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2; if (q < d) { d = q; b = p; } } return b ? [b[4] & 31, b[4] >> 5 & 31, b[4] >> 10 & 31, b[5], b[6]] : [2, 2, 2, 1, 0]; };
    M.cut = (y, bones, wide = .025, near = 9) => { const S = P.filter(p => bones.includes(p[3]) && abs(p[1] - y) < wide && abs(p[0]) < near); const xs = S.map(p => p[0]), zs = S.map(p => p[2]); return S.length ? { x0: min(...xs), x1: max(...xs), z0: min(...zs), z1: max(...zs), w: (max(...xs) - min(...xs)) / 2, x: (max(...xs) + min(...xs)) / 2, d: (max(...zs) - min(...zs)) / 2, z: (max(...zs) + min(...zs)) / 2 } : { x0: -.1, x1: .1, z0: -.1, z1: .1, w: .1, x: 0, d: .1, z: 0 }; };
    const head = P.filter(p => p[3] === HEAD); M.crown = max(...head.map(p => p[1])); M.eye = F.height * .932; const e = M.cut(M.eye, [HEAD], .02), brow = M.cut(M.eye + .055, [HEAD], .02); M.face = M.cut(M.eye, [HEAD], .02, .035).z0; M.head = { w: max(e.w * .98, brow.w), z0: brow.z0, z1: max(e.z1, brow.z1), z: (brow.z0 + max(e.z1, brow.z1)) / 2, d: (max(e.z1, brow.z1) - brow.z0) / 2, x: brow.x };
    const at = i => [J[i * 3], J[i * 3 + 1], J[i * 3 + 2]]; M.at = at; const grip = s => { const w = at(HAND[s]), k = F.feet[s].knuckle; return [0, 1, 2].map(i => w[i] + (k[i] - w[i]) * .92); }; M.grip = [grip(0), grip(1)]; M.palm = [0, 1].map(s => { const w = at(HAND[s]), g = M.grip[s], l = hypot(g[0] - w[0], g[1] - w[1], g[2] - w[2]) || 1; return [0, 1, 2].map(i => (g[i] - w[i]) / l); }); M.tuck = max(0, max(...P.filter(p => p[3] === HAND[1]).map(p => { const w = at(HAND[1]); return hypot(p[0] - w[0], p[1] - w[1], p[2] - w[2]); })) - .098);
    M.round = (cast, n = 48) => { let R = [...Array(n)].map((_, i) => cast(i / n * PI * 2)); const g = i => R[(i + n * 2) % n]; R = R.map((r, i) => max(r, (g(i - 1) + g(i + 1)) / 2)); for (let k = 0; k < 3; k++) R = R.map((r, i) => max(r - .0015, (g(i - 1) + r * 2 + g(i + 1)) / 4)); return a => { const u = (a / PI / 2 % 1 + 1) % 1 * n, i = u | 0; return g(i) + (g(i + 1) - g(i)) * (u - i); }; };
    M.ring = (y0, y1 = y0) => M.round(a => { let b = 0; for (let y = y0; y < y1 + .012; y += .012) b = max(b, M.hit([M.head.x, min(y, y1), M.head.z], [sin(a), 0, -cos(a)], [HEAD], .17)); return b || .08; });
    M.hip = at(11)[1]; M.waist = J[4]; M.sho = at(5)[1]; M.knee = at(12)[1]; M.ank = at(13)[1]; M.elb = at(6)[1]; M.wri = at(7)[1];
    M.f = faces(T, K, M); sizes.set(fig, M); return M;
  }

  const above = y => p => p[1] - y, below = y => p => y - p[1], vee = (top, y0, w0, y1, w1) => p => p[2] > .015 ? 1 : p[1] > top ? 1 : abs(p[0]) - (p[1] < y0 ? w0 : w0 + (w1 - w0) * (p[1] - y0) / (y1 - y0));
  const swing = M => (x, y) => { const t = max(0, min(1, (M.waist - y) / (M.hip - .06 - M.knee + .25))), r = max(0, min(1, .5 + x / .16)), k = t * .82; return [0, 11, 15, 1 - k, k * (1 - r)]; };
  const skirt = (M, ink, y0, y1, flare, { from, to, fold = 0, out = .018, fore = 1 } = {}) => { const a = M.cut(y0, [0, 1, 11, 15]), b = M.cut(M.hip - .02, [0, 11, 15]), rows = []; for (let i = 0; i <= 7; i++) { const u = i / 7, y = y0 + (y1 - y0) * u, m = min(1, u * 2.2), w = max(a.w + (b.w - a.w) * m, a.w), z0 = a.z0 + (min(a.z0, b.z0) - a.z0) * m, z1 = a.z1 + (max(a.z1, b.z1) - a.z1) * m, z = (z0 + z1) / 2; rows.push({ y, z, w: w + out + flare * u, f: (z1 - z0) / 2 + out + flare * u * fore, b: (z1 - z0) / 2 + out + flare * u, fold: fold * u, ...(from === undefined ? {} : { from, to }) }); } return loft(rows, ink, swing(M), 32); };
  const belt = (M, y, ink, h = .045, out = .02) => { const c = M.cut(y, [0, 1]); return fit(put(new T.CylinderGeometry(1, 1.02, h, 28, 1, true), { at: [c.x, y, c.z], size: [c.w + out, 1, c.d + out] }), ink, y > M.waist ? 1 : 0); };
  const FULL = [[1, 0], [1.02, .10], [1.015, .30], [.97, .50], [.87, .69], [.70, .84], [.46, .94], [.22, .985], [0, 1]];
  const hat = (M, pts, ink, y, { out = .005, lo = y, hi = y + .03, tilt = 0 } = {}) => { const h = M.head, R = M.ring(lo, hi), g = new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 36), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const r = hypot(p.getX(i), p.getZ(i)), a = Math.atan2(p.getX(i), -p.getZ(i)), w = r * (R(a) + out); p.setXYZ(i, h.x + sin(a) * w, y + p.getY(i) + cos(a) * w * tilt, h.z - cos(a) * w); } g.computeVertexNormals(); return fit(g, ink, HEAD); };
  const dome = (M, ink, { out = .009, y = .042 } = {}) => { const b = M.eye + y, t = max(M.crown + out - b, .09); return hat(M, FULL.map(([r, v]) => [r, v * t]), ink, b, { out }); };
  const brim = (M, ink, { reach = .078, y = .044, curve = .016, wide = .62, dip = .012, out = .003 } = {}) => {
    const h = M.head, Y = M.eye + y, W = M.ring(Y - .012, Y + .012), g = [], N = 20, R = 4, top = wide * PI / 2, pt = (i, k, up) => { const u = i / N * 2 - 1, a = u * top, e = k * reach * sqrt(max(0, 1 - u * u)) ** .8, w = W(a) + out; return [h.x + sin(a) * (w + e * .55), Y - curve * u * u * (1 + k * .6) - dip * k * k + up, h.z - cos(a) * w - e]; };
    for (let i = 0; i < N; i++) { for (let r = 0; r < R; r++) for (const up of [0, .006]) { const A = pt(i, r / R, up), B = pt(i + 1, r / R, up), C = pt(i + 1, (r + 1) / R, up), E = pt(i, (r + 1) / R, up); for (const v of up ? [A, B, C, A, C, E] : [A, C, B, A, E, C]) g.push(...v); } const A = pt(i, 1, 0), B = pt(i + 1, 1, 0), C = pt(i + 1, 1, .006), E = pt(i, 1, .006); for (const v of [A, C, B, A, E, C]) g.push(...v); }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(g, 3)); o.computeVertexNormals(); return fit(o, ink, HEAD);
  };
  const front = (M, x, y) => { let z = 9; for (const r of [.022, .045, .09]) { for (const p of M.P) if (p[3] < 3 && p[2] < z && abs(p[0] - x) < r && abs(p[1] - y) < r) z = p[2]; if (z < 9) return z; } return -.1; };
  const strip = (M, pts, ink, out, bone = 2) => {
    const rows = []; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / .018)); for (let k = 0; k < n + (i + 2 === pts.length ? 1 : 0); k++) rows.push([0, 1, 2].map(q => a[q] + (b[q] - a[q]) * k / n)); }
    let Z = rows.map(([x, y, w]) => [-1, 0, 1].map(s => front(M, x + s * w, y))); for (let e = 0; e < 3; e++) Z = Z.map((z, i) => z.map((v, k) => (v * 2 + (Z[i - 1] || z)[k] + (Z[i + 1] || z)[k]) / 4)); const g = [], pt = (i, s) => [rows[i][0] + s * rows[i][2], rows[i][1], Z[i][s + 1] - out];
    for (let i = 0; i + 1 < rows.length; i++) for (const s of [-1, 0]) { const A = pt(i, s), B = pt(i, s + 1), C = pt(i + 1, s + 1), E = pt(i + 1, s); for (const v of A[1] > E[1] ? [A, B, C, A, C, E] : [A, C, B, A, E, C]) g.push(...v); }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(g, 3)); o.computeVertexNormals(); return fit(o, ink, bone);
  };
  const arm = (M, s, x, y, z, end = M.head.z + .004 - ({ f1: .055, f3: .04 }[M.F.name] || 0)) => [[x, y, z], ...[.22, .42, .62, .82, 1].map(u => { const q = z + (end - z) * u; return [M.head.x + s * min(abs(M.f.side(s, y, q) - M.head.x) + .0018, abs(x - M.head.x) + (M.F.name === 'f1' ? -.004 * u : .028)), y - .006 * max(0, u - .8) * 5, q]; })];
  const shades = (M, ink = 0x0c0d10, { up = -.001, frame = ink, r = .031 } = {}) => { const own = M.F.name === 'm2' || M.F.name === 'm6', f = M.f, c = f.x, z = min(f.near(c - f.s, f.y), f.near(c + f.s, f.y), f.near(c, f.y + .004) + .004) - .006, y = f.y + up, w = M.head.w; return [-1, 1].map(s => [fit(put(new T.SphereGeometry(1, 18, 8, 0, PI * 2, 0, PI / 2), { at: [c + s * .0335, y, z + .006], turn: [-PI / 2, s * -.14, 0], size: [r, .013, r * .8] }), ink, HEAD), !own && cord(arm(M, s, c + s * .058, y + .010, z + .012), .0034, frame, HEAD, {}, 10)]).concat([[!own && box(.03, .006, .006, frame, HEAD, { at: [c, y + .008, z - .004] })]]); };
  const peaked = (M, ink, band, badge) => { const h = M.head, y = M.eye + .042; return [hat(M, [[1, 0], [1.02, .045], [1.30, .083], [1.28, .100], [.7, .118], [0, .122]], ink, y), hat(M, [[1.015, .002], [1.03, .036]], band, y), brim(M, 0x0b0c10, { reach: .055, y: .046, curve: .018, wide: .56 }), card(.042, .042, CELLS.star, HEAD, { at: [h.x, y + .062, h.z - h.d * 1.17 - .018], turn: [.35, PI, 0] })].map((g, i) => i === 3 ? tintOf(g, badge) : g); };
  const tintOf = (g, hex) => { const C = new T.Color(hex), c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, C.r, C.g, C.b); return g; };
  const chest = (M, rect, ink, { x = 0, y, w, h, back = false, bone = 2, out = .012 }) => { const c = M.cut(y, [1, 2], .02, x ? abs(x) + .04 : .06), z = back ? max(...[-1, -.5, 0, .5, 1].map(u => M.cut(y + u * h * .5, [1, 2, 5, 8], .03, w * .5).z1)) + out + .006 : M.cut(y, [1, 2], .02, abs(x) + .03).z0 - out; return tintOf(card(w, h, rect, bone, { at: [x, y, z], turn: [0, back ? 0 : PI, 0] }, back ? 1.1 : .9), ink); };
  const collar = (M, ink, out = 0) => () => {
    if (M.F.name === 'm2') return [];
    const y = M.at(3)[1], n = M.cut(y + .02, [2, 3, 4], .025, .1), rise = a => -cos(a) * .030, N = 30, R = M.round(a => max(...[.0, .015, .03].map(u => M.hit([n.x, y + u + rise(a), n.z], [sin(a), 0, -cos(a)], [1, 2, 3], .115))) || n.w), row = (u, e, t) => [...Array(N + 1)].map((_, i) => { const a = t + (PI * 2 - t * 2) * i / N, w = R(a) + e + out; return [n.x + sin(a) * w, y + u + rise(a), n.z - cos(a) * w]; });
    const rows = [[.026, .003, .16], [.032, .008, .20], [.008, .018, .28], [-.014, .026, .36]].map(q => row(...q)); return [sheet(M, rows, ink, [2, 3], false), sheet(M, rows, ink, [2, 3], true)];
  };
  const boots = (M, ink, y) => [shell(M.fig, 0, { bones: [...SHIN, ...FOOT], clip: [below(y)], out: p => .013 + .010 * max(0, (p[1] - y + .08) / .08), ink })];

  const skin = (M, x, y, w = .012, h = .012, d = -1) => { const z = M.at(3)[2]; return z + d * max(...[-w, 0, w].flatMap(u => [-h, 0, h].map(v => M.hit([x + u, y + v, z], [0, 0, d], [0, 1, 2, NECK, 5, 8], .32)))); };
  const baldric = (M, s, r, ink, e) => { const z = M.at(3)[2], x = s * .115; let top = M.sho + .10; while (top > M.sho - .05 && !M.hit([x, top, z], [0, 0, -1], [1, 2, NECK, 5, 8], .3)) top -= .004; const run = d => [...Array(11)].map((_, i) => { const u = i / 10, a = x - s * u * .24, h = top - .035 - u * (top - .035 - M.waist + .02); return [a, h, skin(M, a, h, .02, .012, d) + d * (d > 0 ? e + .010 : e)]; }); return cord([...run(-1).reverse(), [x, top - .004, z - .045], [x, top + e * .7, z], [x, top - .004, z + .045], ...run(1)], r, ink, 2, {}, 64); };
  const loop = (M, chest, e) => {
    const y = M.at(3)[1], c = M.cut(y + .03, [2, NECK], .03, .1), N = 36; c.z = min(c.z, M.F.name === 'f4' ? .012 : M.at(3)[2] + .02); const near = q => abs(q) < 2.1 ? .118 : M.F.name === 'f4' ? .07 : .10, R = (q, h) => M.hit([c.x, h, c.z], [sin(q), 0, -cos(q)], [1, 2, NECK, 5, 8], near(q)), turn = i => (i / N * 2 - 1) * PI, wrap = (a, i) => a[(i + N) % N];
    const least = [...Array(N)].map((_, i) => { let w = 9; for (let h = y; h < y + .07; h += .01) w = min(w, R(turn(i), h) || 9); return (w > 1 ? min(c.w, near(turn(i))) : w) + .012; });
    let H = least.map((w, i) => { let h = y + .06; while (h > y + .008 && R(turn(i), h) < w) h -= .004; return h; }), W = least.map((w, i) => min(w + .03, max(w, R(turn(i), H[i]))));
    for (let k = 0; k < 6; k++) { H = H.map((v, i) => (wrap(H, i - 1) + v * 2 + wrap(H, i + 1)) / 4); W = W.map((v, i) => (wrap(W, i - 1) + v * 2 + wrap(W, i + 1)) / 4); }
    const lay = q => { const u = ((q / PI + 1) / 2 * N % N + N) % N, i = u | 0, f = u - i, w = W[i] + (wrap(W, i + 1) - W[i]) * f + e * .6; return [c.x + sin(q) * w, H[i] + (wrap(H, i + 1) - H[i]) * f + e, c.z - cos(q) * w]; };
    const side = s => { const P = typeof chest === 'function' ? chest(s) : chest.map(p => [s * p[0], p[1]]), a = P.at(-1), n = lay(s * 1.05), out = [...P, ...[.2, .4, .6, .8].map(u => [a[0] + (n[0] - a[0]) * u, a[1] + (n[1] - a[1]) * u])].map(p => [p[0], p[1], p[2] ?? skin(M, p[0], p[1]) - e]); return [...out.map((p, i) => [p[0], p[1], min(p[2], ((out[i - 1] || p)[2] + (out[i + 1] || n)[2]) / 2)]), n, ...[1.35, 1.65, 1.95, 2.25, 2.55, 2.85].map(q => lay(s * q))]; };
    return [...side(-1), lay(PI), ...side(1).reverse()];
  };
  const sling = (M, chest, r, ink, lift = .004) => cord(loop(M, chest, r + lift), r, ink, 2, {}, 84);
  const lining = g => () => { const o = g(); for (const k in o.attributes) { const t = o.attributes[k], n = t.itemSize, v = t.array; for (let i = 0; i < v.length; i += n * 3) for (let j = 0; j < n; j++) { const q = v[i + j]; v[i + j] = v[i + n + j]; v[i + n + j] = q; } } const N = o.attributes.normal.array; for (let i = 0; i < N.length; i++) N[i] = -N[i]; return o; };
  const veil = (M, ink) => {
    const f = M.f, chin = f.my - .047, zk = .02 - (M.hit([f.mx, chin - .012, .02], [0, 0, -1], [HEAD, NECK], .3) || .1) - .012, edge = p => p[2] - (-.040 + max(0, M.eye + .055 - p[1]) * .42), low = p => p[1] - f.my + .055, knot = [f.mx, chin - .014, zk], hood = { bones: [HEAD, NECK], out: .009, ink };
    const wing = s => { const wide = (u, z) => min(f.side(1, f.my + u, z) - M.head.x, M.head.x - f.side(-1, f.my + u, z)); return cord([...[[-.048, .030], [-.030, .010], [-.012, .000]].map(([u, z]) => [M.head.x + s * (wide(u, z) + .006), f.my + u, z]), [f.mx + s * .040, chin - .004, zk + .03], [f.mx + s * .012, knot[1], zk]], .0105, ink, HEAD, {}, 14); };
    return [shell(M.fig, 0, { ...hood, clip: [edge, low] }), lining(shell(M.fig, 0, { ...hood, clip: [edge, low, p => .12 - edge(p)] })), wing(1), wing(-1), ball(.017, ink, HEAD, { at: knot, size: [1.1, .85, .8] }), ...[-1, 1].map(s => fit(put(new T.ConeGeometry(.017, .058, 8), { at: [knot[0] + s * .021, knot[1] - .024, zk + .002], turn: [.15, 0, s * .62], size: [1, 1, .45] }), ink, HEAD))];
  };
  const sheet = (M, rows, ink, bones, flip) => () => {
    const m = rows[0].length, p = rows.flat(), id = [], w = p.map(v => M.weigh(...v, bones)); for (let k = 0; k + 1 < rows.length; k++) for (let q = 0; q + 1 < m; q++) { const a = k * m + q, b = a + 1, e = a + m, c = e + 1; id.push(...flip ? [a, c, b, a, e, c] : [a, b, c, a, c, e]); }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3)); o.setIndex(id); o.computeVertexNormals(); const f = fit(o, ink, 2); id.forEach((v, i) => { const r = w[v]; f.attributes.bone.setXYZ(i, r[0], r[1], r[2]); f.attributes.wt.setXY(i, r[3], r[4]); }); return f;
  };
  const wrapped = (M, list, dip = .020) => {
    const y = M.at(3)[1], bones = [1, 2, NECK, 5, 8], N = 28, c = M.cut(y + .02, [2, NECK], .03, .1), wrap = (a, i) => a[(i + N) % N];
    const R = list.map(([u, e, near]) => {
      const out = [...Array(N)].map((_, i) => { const a = i / N * PI * 2, d = [sin(a), 0, -cos(a)]; return max(...[-.012, 0, .012].map(v => M.hit([0, y + u + v, c.z], d, bones, near) || 0)) || .06; });
      let S = out.map((_, i) => max(wrap(out, i - 1), out[i], wrap(out, i + 1))); for (let k = 0; k < 3; k++) S = S.map((v, i) => (wrap(S, i - 1) + v * 2 + wrap(S, i + 1)) / 4); return [...Array(N + 1)].map((_, i) => { const a = i / N * PI * 2, q = S[i % N] + e; return [sin(a) * q, y + u - max(0, cos(a)) * dip * min(1, max(0, (u + .05) / .06)), c.z - cos(a) * q]; });
    });
    for (let e = 0; e < 2; e++) for (let k = 1; k + 1 < R.length; k++) R[k] = R[k].map((p, i) => [(R[k - 1][i][0] + p[0] * 2 + R[k + 1][i][0]) / 4, p[1], (R[k - 1][i][2] + p[2] * 2 + R[k + 1][i][2]) / 4]);
    return { R, bones, move: (r, e, u) => r.map(p => { const d = hypot(p[0], p[2] - c.z) || 1; return [p[0] * (1 + e / d), p[1] + u, c.z + (p[2] - c.z) * (1 + e / d)]; }) };
  };
  const zipped = (M, ink, trim) => {
    const { R, bones, move } = wrapped(M, [[-.10, .014, .20], [-.075, .024, .19], [-.05, .026, .18], [-.025, .025, .16], [0, .024, .14], [.02, .018, .115], [.04, .014, .10], [.062, .012, .09], [.082, .012, .085]]), top = R.at(-1);
    return [sheet(M, [...R, move(top, -.004, .004), move(top, -.009, .001), move(R.at(-3), -.008, 0)], ink, bones, true), sheet(M, [move(top, .005, -.017), move(top, .004, -.004)], trim, bones, true)];
  };
  const shawl = (M, ink, dark) => {
    const { R, bones, move } = wrapped(M, [[-.095, .032, .20], [-.07, .046, .19], [-.045, .050, .17], [-.02, .048, .15], [.006, .044, .13], [.024, .040, .115]], .03), y = M.at(3)[1] - .088, k = min(R[0][0][2], R[1][0][2]) - .012, z = (x, h, e) => min(front(M, x, h) - e, k + .035);
    const arm = s => cord([[s * -.004, y, k], [s * .026, y - .035, z(s * .03, y - .04, .050)], [s * .044, y - .10, z(s * .044, y - .10, .046)], [s * .050, y - .175, z(s * .05, y - .175, .044)]], .025, ink, 2, {}, 18), end = s => tube(.0275, .0275, .03, dark, 2, { at: [s * .050, y - .185, z(s * .05, y - .175, .044)] }, 12);
    return [sheet(M, [move(R[0], -.02, .0), ...R, move(R.at(-1), -.014, -.004)], ink, bones, true), arm(1), arm(-1), end(1), end(-1), ball(.034, ink, 2, { at: [0, y, k], size: [1.1, .85, .75] })];
  };
  const bib = (M, ink, top) => {
    const low = M.waist, N = 12, H = 9, R = [...Array(H)].map((_, j) => { const u = j / (H - 1), y = low + (top - low) * u, w = .165 - .075 * u ** 1.5; return [...Array(N + 1)].map((_, i) => { const x = (i / N * 2 - 1) * w; return [x, y, min(front(M, x, y), M.cut(y, [0, 1, 2], .03, .16).z0 + .05 + abs(x) * .3) - .036]; }); });
    for (let e = 0; e < 3; e++) for (let j = 0; j < H; j++) R[j] = R[j].map((p, i, r) => [p[0], p[1], min(p[2], (r[max(0, i - 1)][2] + r[min(N, i + 1)][2] + (R[j - 1] || R[j])[i][2] + (R[j + 1] || R[j])[i][2]) / 4)]);
    return { mesh: sheet(M, R, ink, [0, 1, 2], true), top: [R[H - 1][0], R[H - 1][N]] };
  };
  const chain = (M, ink, w, drop, r) => { const y = M.at(3)[1]; return new T.CatmullRomCurve3(loop(M, [[.001, y - .045 - drop * .36], [w * .36, y - .035 - drop * .27], [w * .5, y - .055]], .030).map(p => new T.Vector3(...p))).getSpacedPoints(58).map(p => ball(r, ink, 2, { at: [p.x, p.y, p.z], size: [1, 1, .8] }, 6)); };
  const comb = (C, x, y, z) => { const v = .80 + .24 * sin(x * 520 + sin(y * 90) * 1.5) * sin(y * 60 + z * 40); C.multiplyScalar(v + .1); };
  const tash = (M, ink, k = 1) => { const f = M.f, lip = []; for (const s of [-1, 1]) { const p = [[.004, .017], [.020, .014], [.036, .002], [.044, -.014]].map(([x, y]) => [f.mx + s * x * k, f.my + .003 + (y - .003) * k, f.near(f.mx + s * x * k, f.my + y * k) - .006 * k]); for (let i = 0; i < 3; i++) lip.push({ b: HEAD, a: p[i], c: p[i + 1], r: [.0105, .0115, .009][i] * k, e: [.0115, .009, .005][i] * k, ink, k: .010 }); } return { parts: lip, opts: { cell: mobile ? .007 : .0055, paint: comb } }; };
  const beard = (M, ink) => {
    const f = M.f, H = [HEAD], skin = (a, y) => { const d = [sin(a), 0, -cos(a)], h = M.hit([f.x, y, .0], d, H, .2) || .085; return [f.x + d[0] * h, y, d[2] * h]; }, parts = [], n = 21;
    for (let i = 0; i < n; i++) { const a = (i / (n - 1) * 2 - 1) * 1.42, q = abs(a), top = f.my + (-.022 + .030 * min(1, max(0, (q - .28) / .3)) + .016 * min(1, max(0, (q - .6) / .5)) + .040 * min(1, max(0, (q - 1.15) / .2))), low = f.my - (.060 - .034 * min(1, max(0, (q - .4) / .9))), A = skin(a, top), B = skin(a, max(low, f.my - .052)), k = max(0, 1 - q * .8); parts.push({ b: HEAD, a: A, c: [B[0] * 1.0 + sin(a) * .004, low - .034 * k, B[2] - .010 * k], r: q > 1.15 ? .008 : .011, e: .012 + .013 * k, ink, k: .034 }); }
    return [{ parts, opts: { cell: mobile ? .010 : .0075, paint: comb }, then: g => f.jaw(g) }, tash(M, ink)];
  };

  const look = (M, { eyes = {}, brows = 0x2a1c14, brow = {} } = {}) => { const f = M.f; return [eyes && f.eyes(eyes), f.brows(brows, brow)]; };
  const tricorne = (M, ink, trim) => { const h = M.head, N = 48, y = M.eye + .052, W = M.ring(y - .022, y + .03), at = (a, v) => { const t = ((cos(a * 3) + 1) / 2) ** 1.8, e = v * (.012 + .092 * t), u = v * (.086 - .062 * t) + .016 * sin(v * PI) * (1 - t); const w = W(a) + .010 + e; return [h.x + sin(a) * w, y + u, h.z - cos(a) * w]; }, rows = [0, .25, .5, .75, 1].map(v => [...Array(N + 1)].map((_, i) => at(i / N * PI * 2, v))); return [sheet(M, rows, ink, [HEAD], true), sheet(M, rows, ink, [HEAD], false), cord([...Array(N)].map((_, i) => at(i / N * PI * 2, 1)), .0042, trim, HEAD, {}, 96)]; };
  const spiked = (M, ink, pts, r = .034, high = .07) => pts.map(([y, z, a, bone], i) => fit(put(new T.ConeGeometry(r, high, 6), { at: [0, y, z], turn: [a, 0, 0], size: [.42, 1, 1] }), ink, bone));
  const pajamas = (M, ink, belly, hood = true) => {
    const h = M.head, mid = .5 * (M.hip + M.sho), high = (M.sho - M.hip) * .47, patch = p => p[2] > -.01 ? -1 : 1 - (p[0] / .098) ** 2 - ((p[1] - mid) / high) ** 2, suit = (clip, c, bones, e = 0) => shell(M.fig, 0, { bones, clip: [below(M.at(NECK)[1] + (hood ? .03 : -.005)), ...clip], out: .022 + e, ink: c }), skin = [suit([], ink, [...TORSO, NECK, ...UP, ...FORE, ...THIGH, ...SHIN]), suit([patch], belly, TORSO, .004)];
    const feet = shell(M.fig, 0, { bones: FOOT, out: .017, ink }), toes = [0, 1].flatMap(s => { const t = M.F.feet[s].toe; return [-1, 0, 1].map(k => ball(.017, 0xf6efd9, s ? 18 : 14, { at: [t[0] + k * .03, .024, t[2] + .004], size: [.8, .8, 1.3] }, 7)); });
    const back = y => M.cut(y, [0, 1, 2, 11, 15], .03, .1).z1 + .02, low = back(M.hip + .05), tail = cord([[0, M.hip + .07, low - .05], [0, M.hip - .01, low + .07], [.03, M.hip - .16, low + .17], [.10, M.hip - .27, low + .27]], .05, ink, 0, {}, 10);
    { const p = tail.attributes.position, c = [0, M.hip - .1, low]; for (let i = 0; i < p.count; i++) { const k = 1.15 - .8 * min(1, max(0, (p.getZ(i) - low) / .27)); p.setX(i, p.getX(i) * (k > .9 ? 1.2 : 1)); } void c; }
    const fins = [.06, .17, .28].map(u => { const y = M.hip + .1 + u * 1.05, z = back(y); return [y, z + .012, PI / 2 - .2, y > M.waist + .05 ? 2 : 1]; });
    const list = [...skin, feet, ...toes, tail, ...spiked(M, 0xf0a52e, fins)];
    if (!hood) return [...list, ...[[.0, .05], [.045, .035], [-.045, .035]].map(([x, z]) => ball(.06, ink, 2, { at: [x, M.at(NECK)[1] - .005, M.at(NECK)[2] + z + .035], size: [1.1, .62, .9] }, 12))];
    const edge = p => p[2] - (-.046 + max(0, M.eye + .07 - p[1]) * .42), low2 = p => p[1] - M.f.my + .062, top = M.crown + .018, over = { bones: [HEAD, NECK], out: .022, ink };
    const brim = [-1, -.5, 0, .5, 1].map(k => [h.x + k * .062, M.eye + .068 - abs(k) * .016, h.z0 - .012 + k * k * .03]);
    return [...list, look(M, { eyes: { iris: 0x4a3422, up: .5, r: .0185 }, brows: null }), shell(M.fig, 0, { ...over, clip: [edge, low2] }), lining(shell(M.fig, 0, { ...over, clip: [edge, low2, p => .12 - edge(p)] })),
      ball(1, ink, HEAD, { at: [h.x, top - .035, h.z - .01], size: [h.w + .024, .062, h.d + .03] }, 18), cord(brim, .021, ink, HEAD, {}, 12),
      ...brim.flatMap((p, i) => [0, .5].map(u => { const q = brim[i + 1]; if (u && !q) return null; const x = u ? (p[0] + q[0]) / 2 : p[0], y = u ? (p[1] + q[1]) / 2 : p[1], z = u ? (p[2] + q[2]) / 2 : p[2]; return fit(put(new T.ConeGeometry(.0085, .024, 5), { at: [x, y - .024, z - .006], turn: [PI, 0, 0] }), 0xfffdf0, HEAD); })),
      ...[-1, 1].flatMap(s => [ball(.026, 0xfffdf4, HEAD, { at: [h.x + s * .052, top + .004, h.z0 + .045] }, 12), ball(.0135, 0x14121a, HEAD, { at: [h.x + s * .054, top + .010, h.z0 + .025] }, 9), ball(.005, 0x14121a, HEAD, { at: [h.x + s * .014, M.eye + .086, h.z0 - .030] }, 6)]),
      ...spiked(M, 0xf0a52e, [[top + .035, h.z + .005, .25, HEAD], [top + .012, h.z1 - .005, 1.0, HEAD], [M.eye + .02, h.z1 + .034, 1.6, HEAD]], .034, .075)];
  };
  const badge = (M, e) => { const y = M.sho - .125; return button(M, y, min(...[-.03, 0, .03].map(u => front(M, .1 + u, y))) - e); };
  const button = (M, y, z) => [tube(.052, .052, .012, 0xffcf33, 2, { at: [.1, y, z], turn: [PI / 2, 0, 0] }, 20), ring(.0515, .0045, 0xf4f1e4, 2, { at: [.1, y, z - .006] }, 20), fit(put(new T.TorusGeometry(.015, .0055, 5, 12, PI * 1.35), { at: [.1, y + .012, z - .009], turn: [0, PI, -.95] }), 0x1b1a20, 2), box(.011, .016, .006, 0x1b1a20, 2, { at: [.1, y - .011, z - .009] }), ball(.0065, 0x1b1a20, 2, { at: [.1, y - .029, z - .009] }, 7)];
  const fleece = M => {
    const ink = 0x3d4f78, y = M.sho - .11, z = min(front(M, -.09, y), front(M, -.12, y)) - .032;
    return [look(M, { brows: 0x4b3a2c }), jacket_(M, ink), zipped(M, ink, 0xe7dfc8), box(.085, .055, .012, 0xd9ab3c, 2, { at: [-.1, y, z] }), box(.088, .012, .016, 0x2c3a5c, 2, { at: [-.1, y + .03, z - .002] }), ...boots(M, 0x6b4a2c, M.ank + .09)];
  };
  const jacket_ = (M, ink) => shell(M.fig, 0, { bones: [...TORSO, NECK, ...UP, ...FORE, 11, 15], clip: [above(M.hip - .05), (p, b) => b < 3 || b === NECK ? M.sho + .05 - p[1] : p[1] - M.wri], out: .022, ink: p => p[1] < M.hip - .015 ? 0x2c3a5c : ink });
  const WEAR = {
    pajamasGreen(M) { return pajamas(M, 0x4f9a4a, 0xe9e2b0); },
    pajamasTeal(M) { return pajamas(M, 0x2f8d98, 0xf2d9a8); },
    pajamasOrange(M) { return pajamas(M, 0xd9782b, 0xf6e3b4); },
    pajamasPurple(M) { return pajamas(M, 0x7a55a8, 0xe3cdee); },
    owen(M) {
      return [...pajamas(M, 0x2f6f9f, 0xf0dfb0, false), look(M, { brows: 0x2a1c14, brow: { r: .0042 } })];
    },
    volunteer(M) { return badge(M, .034); },
    fitzyVolunteer(M) { return [WEAR.fitzy(M), badge(M, .034)]; },
    fleece(M) { return fleece(M); },
    fleeceZapped(M) {
      const h = M.head, tufts = [...Array(mobile ? 34 : 64)].map((_, i) => { const a = i * 2.39996, u = Math.sqrt((i + .5) / (mobile ? 34 : 64)), x = sin(a) * u, z = cos(a) * u, lift = Math.sqrt(1 - u * u * .8); return fit(put(new T.ConeGeometry(.011, .10 + .03 * sin(i * 7), 4), { at: [h.x + x * h.w * 1.02, M.crown - .03 + lift * .05, h.z + .008 + z * h.d * 1.02], turn: [z * .75, 0, -x * .75] }), i % 3 ? 0x3a2b20 : 0x57422f, HEAD); });
      return [...fleece(M), ...tufts];
    },
    robe(M) {
      const ink = 0xb59ac4, dark = 0x8d739e, y = M.sho - .2;
      return [look(M, { brows: 0x6b5a50 }), shell(M.fig, 0, { bones: [...TORSO, ...UP, ...FORE], clip: [above(M.waist - .02), below(M.sho + .03)], out: .026, ink }), skirt(M, ink, M.waist + .05, M.ank + .10, .09, { fold: .02, out: .04 }), shawl(M, ink, dark), belt(M, M.waist + .035, dark, .05, .05),
        cord(loop(M, [[.001, M.at(3)[1] - .25], [.05, M.at(3)[1] - .12], [.075, M.at(3)[1] - .05]], .05), .0055, 0xd8342c, 2, {}, 60), box(.06, .085, .006, 0xf7f4ea, 2, { at: [0, y - .03, front(M, 0, y - .03) - .066] }), box(.05, .02, .004, 0x1f6fb0, 2, { at: [0, y - .008, front(M, 0, y - .03) - .071] })];
    },
    plain(M) { return look(M); },
    gala(M) {
      const y=M.sho-.023,z=front(M,0,y)-.061
      return [look(M),shawl(M,0x181922,0xfffaf3),...[-1,1].map(s=>ball(.037,0x11121d,2,{at:[s*.033,y,z],size:[1.18,.69,.56]})),ball(.019,0x282023,2,{at:[0,y,z-.015]}),box(.044,.074,.007,0xf8ead1,2,{at:[.112,y-.112,front(M,.112,y-.112)-.048],turn:[0,-.23,-.17]})]
    },
    fitzy(M) {
      const f = M.f, green = 0x118a4d, dark = 0x0a5a31, white = 0xf4f1e6, hair = 0xc24a17;
      const line = (z, u = 0) => u + (z < -.100 ? 1.678 : z < -.085 ? 1.690 : z < .03 ? 1.664 - (z + .085) * .304 : 1.629 - (z - .03) * .45);
      const crown = shell(M.fig, 0, { bones: [HEAD], clip: [p => p[1] - line(p[2]) + (abs(p[0] - f.x) > .046 && p[2] < -.02 ? .015 : 0)], out: .0035, ink: p => p[2] < -.099 ? dark : green }), logo = M.crown - .027, tip = (f.near(f.x, logo + .014) - f.near(f.x, logo - .014)) / .028, lz = min(...[-.016, 0, .016].flatMap(u => [-.014, 0, .014].map(v => f.near(f.x + u, logo + v) - tip * v)));
      return [zipped(M, green, white),
        crown, fit(put(new T.SphereGeometry(.0095, 10, 6), { at: [0, M.crown - .0055, .012], size: [1, .55, 1] }), dark, HEAD), tintOf(card(.036, .036, CELLS.shamrock, HEAD, { at: [f.x, logo, lz - .007], turn: [-Math.atan(tip), PI, 0] }, 2), 0xffffff),
        shell(M.fig, 0, { bones: [HEAD], clip: [p => line(p[2]) - p[1], p => p[2] - .035 + max(0, min(.085, (abs(p[0] - f.x) - .050) * 9)), p => p[1] - 1.565 - max(0, .035 - p[2]) * .30], out: .004, ink: hair, bite: f }), ...beard(M, hair), f.eyes({ iris: 0x3f7d5a, up: .74, low: .60, r: .0185, out: .5 }), f.brows(0xa83c10, { w: .023, r: .0070, y: .027, tilt: -.05 }),
        chain(M, 0xe8b23a, .125, .30, .0085)];
    },
    dinnerService(M) {
      const white=0xfff4dd
      return [M.F.name==='m5'?this.fitzy(M).slice(1,-1):look(M),shell(M.fig,0,{bones:[...TORSO,...UP,...FORE],clip:[above(M.hip-.037),below(M.sho+.035)],out:.014,ink:white}),shawl(M,white,0x211b24),collar(M,white),this.gala(M).slice(2)]
    },
    host(M) {return [look(M),collar(M,0xffedd9),chain(M,0xe4ab3d,.177,.42,.011)]},
    officiant(M) {
      const y=M.sho+.014,z=front(M,0,y)-.055
      return [this.fitzy(M).slice(1,-1),shell(M.fig,0,{bones:[...TORSO,...UP,...FORE],clip:[above(M.waist),below(M.sho+.03)],out:.009,ink:0x1c1b23}),zipped(M,0x171921,0xfffbe9),skirt(M,0xb7d7e4,M.waist+.015,M.knee+.03,.046,{fold:.014,out:.024}),...[-1,1].map(s=>ball(.038,0x171419,2,{at:[s*.034,y,z],size:[1.13,.77,.47]})),ball(.021,0x282023,2,{at:[0,y,z-.01]})]
    },
    wedding(M) {
      const y=M.sho-.03
      return [look(M),shawl(M,0xffefd7,0xead6ac),shell(M.fig,0,{bones:TORSO,clip:[above(M.waist),below(y)],out:.012,ink:0xfff5e7}),chain(M,0xffe3a6,.097,.18,.006),skirt(M,0xf5eddc,M.waist+.07,M.ank+.04,.21,{fold:.069,out:.05}),belt(M,M.waist+.02,0xd9c9a0,.045,.024)]
    },
    borrowedCoat(M) {
      const ink=0x2a222e,y=M.sho-.093
      return [look(M),skirt(M,0xf5eddc,M.waist+.07,M.knee+.02,.115,{fold:.05,out:.035}),shell(M.fig,0,{bones:[...TORSO,...UP,...FORE],clip:[above(M.hip-.04),below(M.sho+.026)],out:.024,ink}),shawl(M,ink,0x483544),skirt(M,ink,M.waist+.04,M.hip-.145,.044,{fold:.009,out:.064}),ball(.016,0xe6bf78,2,{at:[0,y,front(M,0,y)-.048]})]
    },
    tornBride(M) {return [look(M),shawl(M,0xffefd7,0xead6ac),chain(M,0xffe3a6,.097,.18,.006),skirt(M,0xf5eddc,M.waist+.07,M.knee+.02,.115,{fold:.05,out:.035}),belt(M,M.waist+.02,0xd9c9a0,.045,.024)]},
    bride(M) {return [look(M),skirt(M,0xf5eddc,M.waist+.07,M.ank+.05,.14,{fold:.06,out:.05}),belt(M,M.waist+.02,0xd9c9a0,.045,.024)]},
    visor(M) {
      return [look(M),hat(M,[[1,-.018],[1,.018]],0xee4a16,M.eye+.056,{out:.012}),brim(M,0xff5823,{reach:.088,y:.04})]
    },
    nanamask(M) {
      const dot=measure(figOf(LOOKS.dot)),f=dot.f
      const x=M.f.x,y=M.f.y,z=M.f.near(x,y)-.047,base=f.near(f.x,f.y)
      const rubber=0xe5a888,hair=0xb5acae,red=0xb52234
      const mould=shell(dot.fig,0,{
        bones:[HEAD],out:.003,
        clip:[p=>dot.head.z+.038-p[2],p=>p[1]-f.y+.143],
        shape:r=>{
          r.q=[x+(r.q[0]-f.x)*1.22,y+(r.q[1]-f.y)*1.13,z+(r.q[2]-base)*1.13]
          r.B=[HEAD,HEAD,HEAD];r.W=[1,0]
        },
        ink:p=>p[1]>f.y+.058||Math.abs(p[0]-f.x)>.079&&p[1]>f.y-.015?hair:rubber
      })
      const pad=(u,v,w,r,h,d,c)=>ball(r,c,HEAD,{at:[x+u,y+v,z+w],size:[1,h,d]},16)
      const parts=[mould,dome(M,hair,{out:.024}),...veil(M,0x671f36),
        pad(0,-.092,.017,.068,.51,.66,rubber),
        pad(0,-.116,.024,.05,.35,.56,0xdd9983),
        pad(0,-.029,-.013,.019,1.23,1.23,rubber),
        pad(0,-.067,-.019,.032,.41,.25,0xa33144),
        pad(0,-.066,-.025,.022,.22,.15,0x401d27),
        box(.034,.005,.005,red,HEAD,{at:[x,y+.002,z-.036]})]
      for(const s of [-1,1]){
        parts.push(pad(s*.057,-.039,.014,.043,.85,.78,0xe6a08c),pad(s*.073,-.068,.058,.036,1.32,1.46,rubber),
          pad(s*.045,.001,-.017,.023,.58,.45,0x362126),
          pad(s*.046,.001,-.026,.013,.61,.38,0xf6e6dd),
          pad(s*.044,.001,-.03,.007,1,.57,0x25212a),
          ring(.033,.0048,red,HEAD,{at:[x+s*.046,y+.001,z-.036],size:[1,.93,1]}),
          pad(s*.048,.036,-.012,.03,.19,.34,0xa99fa2),
          pad(s*.085,.052,.045,.046,1.56,1.35,hair),
          pad(s*.048,.09,.046,.062,.82,1.13,0xccc1bf))
        for(let j=0;j<3;j++)parts.push(pad(s*(.083+j*.004),-.013-j*.008,.003,.01,.12,.21,0xb77668))
      }
      return parts
    },
    dot(M) {
      const h = M.head, ink = 0x25232c, y0 = M.waist + .03, soft = 0x6e1f33, gz = min(M.f.near(M.f.x, M.f.y + .004), M.f.near(M.f.x - .0365, M.f.y - .02), M.f.near(M.f.x + .0365, M.f.y - .02)) - .004;
      return [shell(M.fig, 0, { bones: [...TORSO, NECK, ...UP, ...FORE], clip: [p => M.at(3)[1] + .012 - p[1], p => p[1] > M.sho || abs(p[0]) < .19 ? 1 : p[1] - M.wri - .02], out: .017, ink }), skirt(M, ink, y0 + .05, M.ank + .16, .075, { fold: .045, out: .024 }), belt(M, y0 + .045, 0x413d4c, .03, .03),
        ...veil(M, soft),
        look(M, { eyes: { iris: 0x4f86a8, r: .0172, up: .52, low: .46 }, brows: 0xc9c5c8, brow: { y: .034, r: .0036 } }), shell(M.fig, 0, { bones: [HEAD], clip: [p => 1 - ((p[0] - M.f.mx) / (M.f.mw * 1.06)) ** 2 - ((p[1] - M.f.my) / .0092) ** 2, p => M.f.mz + .02 - p[2], p => .003 - p[2] + M.f.near(p[0], p[1])], out: .0007, ink: 0xb01c38, bite: M.f }), ...[-1, 1].map(s => [ring(.0265, .0036, 0xc4171f, HEAD, { at: [M.f.x + s * .0365, M.f.y - .001, gz], size: [1, .92, 1] }), cord(arm(M, s, M.f.x + s * .063, M.f.y + .004, gz + .002), .0028, 0xc4171f, HEAD, {}, 10)]), box(.014, .004, .004, 0xc4171f, HEAD, { at: [M.f.x, M.f.y + .004, gz - .001] }), M.f.mark(tube(.0036, .0036, .062, 0xf6f3ec, HEAD, { at: [M.f.mx + .024, M.f.my - .008, M.f.near(M.f.mx + .014, M.f.my) - .026], turn: [PI / 2 - .25, -.42, 0] }, 8), BROW_, 0, 0, 0), M.f.mark(tube(.0038, .0038, .007, 0xff7a2a, HEAD, { at: [M.f.mx + .037, M.f.my - .017, M.f.near(M.f.mx + .014, M.f.my) - .057], turn: [PI / 2 - .25, -.42, 0] }, 8), BROW_, 0, 0, 0), ...[...Array(11)].map((_, i) => { const a = (i / 10 - .5) * 2.5; return ball(.0085, 0xf2ece0, 2, { at: [sin(a) * .078, M.sho + .012 - cos(a) * .058, M.cut(M.sho - .03, [2, 3], .03, .06).z0 - .016 + (1 - cos(a)) * .05] }, 8); })];
    },
    prof(M) {
      const h = M.head, W = 0xf3f3ee, lens = 0xff9a2e, tuft = [...Array(22)].map((_, i) => { const a = i * 2.4, r = .35 + .65 * (i / 22), s = 1 + (i * 37 % 10) / 14; return { b: HEAD, a: [h.x + sin(a) * h.w * r * .8, M.eye + .085 - r * .07, h.z + .025 + cos(a) * h.d * r * .55 + .015], c: [h.x + sin(a) * (h.w * r + .055 * s), M.eye + .135 - r * .10 + .035 * s, h.z + .045 + cos(a) * (h.d * r * .8 + .035 * s)], r: .028, e: .008, k: .012, ink: 0xe9e8e4 }; });
      return [look(M, { eyes: { iris: 0x4a7a94, up: .66, low: .60, r: .0165, out: .5 }, brows: 0xe4e2dc, brow: { r: .0068, y: .030, w: .021, tilt: .12 } }), shell(M.fig, 0, { bones: [...TORSO, ...UP, ...FORE], clip: [vee(9, M.waist, .028, M.sho + .03, .085), below(M.at(3)[1] + .004), p => p[1] > M.sho || abs(p[0]) < .2 ? 1 : p[1] - M.wri - .02], out: .020, ink: W }), shell(M.fig, 0, { bones: [...TORSO, ...UP, ...FORE], clip: [p => .10 - abs(abs(p[0]) - .19), p => M.sho + .01 - p[1], p => p[1] - M.waist + .02], out: -.014, ink: W }), skirt(M, W, M.waist + .06, M.knee + .015, .085, { from: .22, to: PI * 2 - .22, out: .026 }), shell(M.fig, 0, { bones: TORSO, clip: [p => .0 - p[2], vee(9, M.waist, .030, M.sho + .03, .087), p => { const u = (p[1] - M.waist) / (M.sho + .03 - M.waist); return .030 + .057 * u + .058 * min(1, max(0, (u - .28) * 2.2)) - abs(p[0]); }], out: .0265, ink: 0xbfc0b8 }),
        box(.10, .008, .004, 0xd9dad2, 2, { at: [-.10, M.sho - .165, M.cut(M.sho - .16, [1, 2], .03, .13).z0 - .024] }), ...[0x2f6fd0, 0xd23b32, 0x22252b].map((c, i) => box(.009, .055, .009, c, 2, { at: [-.125 + i * .022, M.sho - .148, M.cut(M.sho - .16, [1, 2], .03, .13).z0 - .024] })), sculpt(T, tuft, { cell: mobile ? .016 : .012 }),
        ...[-1, 1].map(s => [fit(put(new T.CylinderGeometry(.034, .038, .034, 20), { at: [s * .040, M.eye + .082, h.z - h.d - .010], turn: [PI / 2 - .34, 0, 0] }), 0x2a2d33, HEAD), fit(put(new T.SphereGeometry(.031, 16, 8, 0, PI * 2, 0, PI / 2), { at: [s * .040, M.eye + .087, h.z - h.d - .026], turn: [-PI / 2 - .34, 0, 0], size: [1, .45, 1] }), lens, HEAD)]), hat(M, [[1, -.013], [1, .013]], 0x1b1d22, M.eye + .074, { lo: M.eye + .062, hi: M.eye + .086, tilt: .06 })];
    },
    duggan(M) { return [...WEAR.police(M, 0xe2b13c, false), look(M, { eyes: { iris: 0x4c8a5a, up: .26, low: .40 }, brows: 0x8a3210, brow: { r: .0044, tilt: .14 } }), ...boots(M, 0x121216, M.knee - .035), shell(M.fig, 0, { bones: [0, ...THIGH], clip: [below(M.hip + .02), p => p[2] - M.at(11)[2] + .014, p => M.at(11)[2] + .014 - p[2], p => abs(p[0]) - .07], out: .006, ink: 0xe2b13c }), ...[0, 1, 2].map(i => fit(put(new T.TorusGeometry(.021, .0032, 4, 3), { at: [M.at(8)[0] + .052, M.sho - .10 - i * .017, M.at(8)[2]], turn: [0, PI / 2, PI / 2] }), 0xe2b13c, 8)), sculpt(T, [{ b: HEAD, a: [0, M.eye + .01, M.head.z1 + .012], c: [0, M.eye - .035, M.head.z1 + .045], r: .035, e: .028, ink: 0x8a3210 }, { b: 3, a: [0, M.eye - .05, M.head.z1 + .045], c: [0, M.eye - .20, M.head.z1 + .03], r: .027, e: .012, ink: 0x7a2a0c }], { cell: .012 })]; },
    police(M, badge = 0xd9b44a, open = true, shirt = 0x263a68, word = CELLS.police) {
      const y = M.waist + .015, c = M.cut(y, [0, 1]);
      return [shell(M.fig, 0, { bones: [...TORSO, NECK, ...UP, ...FORE], clip: [p => M.at(3)[1] + .012 - p[1], p => p[1] > M.sho || abs(p[0]) < .19 ? 1 : p[1] - M.wri - .015, open ? vee(9, M.waist, .0, M.sho + .03, .052) : () => 1], out: M.F.name === 'f2' ? .014 : .010, ink: shirt }), ...peaked(M, NAVY, 0x0e1322, badge), belt(M, y, 0x0c0d11, .052, .034), box(.05, .04, .014, 0xb9bcc2, 0, { at: [0, y, c.z0 - .036] }), box(.045, .13, .06, 0x121318, 0, { at: [c.x1 + .035, y - .065, c.z] }), box(.035, .06, .035, 0x17181d, 0, { at: [c.x0 - .030, y - .012, c.z - .02] }), box(.05, .055, .03, 0x17181d, 0, { at: [-.10, y - .005, c.z1 + .03] }), box(.03, .085, .03, 0x1a1b20, 2, { at: [M.at(5)[0] * .62, M.sho + .0, M.cut(M.sho - .01, [2], .03, .13).z0 - .012], turn: [-.4, 0, 0] }), collar(M, NAVY),
        chest(M, CELLS.star, badge, { x: -.085, y: M.sho - .085, w: .062, h: .062, out: .018 }), chest(M, word, 0xf4f4f0, { y: M.sho - .10, w: .25, h: .075, back: true, out: .018 })];
    },
    cop(M) { return [...WEAR.police(M), look(M, { eyes: null, brows: 0x3a2114 }), tash(M, 0x4a2a18, .82), ...shades(M, 0x1d3a3c, { frame: 0xb9bcc2, r: .034 }), strip(M, [[0, M.sho + .015, .013], [0, M.sho - .02, .012], [0, M.sho - .14, .022], [0, M.waist + .04, .026]], 0x101420, .016)]; },
    sentry(M) { return [...WEAR.police(M, 0xc9ced4, true, 0x71869c, CELLS.security), look(M, { brows: 0x3a2114 }), tash(M, 0x8d8a86, .9), strip(M, [[0, M.sho + .015, .013], [0, M.sho - .02, .012], [0, M.sho - .14, .022], [0, M.waist + .04, .026]], 0x1c2230, .016)]; },
    chip(M) {
      const ink = 0x1c2a52, z = y => M.cut(y, [1, 2], .03, .09).z0, cream = 0xf2e6cf;
      return [shell(M.fig, 0, { bones: [...TORSO, NECK, ...UP], clip: [p => M.at(3)[1] + .012 - p[1], p => .17 - abs(p[0])], out: .011, ink: 0xffc4d0 }), shell(M.fig, 0, { bones: [...TORSO, ...UP, ...FORE], clip: [vee(9, M.waist + .05, .025, M.sho + .02, .085), p => p[1] > M.sho || abs(p[0]) < .2 ? 1 : p[1] - M.wri - .04], out: .022, ink }), skirt(M, ink, M.waist + .05, M.hip - .075, .022, { from: .20, to: PI * 2 - .20, out: .026 }), ...[-1, 1].map(s => strip(M, [[s * .062, M.sho - .12, .022], [s * .030, M.waist + .09, .006]], 0x2b3d72, .034)), ...[0, 1].map(i => ball(.0095, 0xe0b84a, 1, { at: [.048, M.waist + .115 - i * .075, z(M.waist + .1) - .028] }, 8)), box(.05, .018, .008, 0xff7fa0, 2, { at: [-.105, M.sho - .135, z(M.sho - .13) - .020], turn: [0, 0, .1] }), collar(M, 0xf08aa0),
        ...shawl(M, cream, 0xd9c49c),
        ...shades(M, 0x111827, { frame: 0xe2b94c, r: .034 }), look(M, { eyes: null, brows: 0x17110e, brow: { y: .036, r: .0042 } }), shell(M.fig, 0, { bones: FOOT, clip: [below(M.ank - .005)], out: .008, ink: p => p[1] < .018 ? 0xf1ece0 : 0x7b4a2a }), sculpt(T, [...Array(7)].map((_, i) => { const u = i / 6 - .5, h = M.head; return { b: HEAD, a: [M.f.x + u * h.w * 1.25, M.crown - .020 - u * u * .05, h.z - h.d * .70 + u * u * .05], c: [M.f.x + u * h.w * 1.1 + .012, M.crown + .006 - u * u * .05, h.z + .02], r: .021, e: .012, k: .022, ink: 0x15110f }; }), { cell: .012 })];
    },
    goon(M) { return [shell(M.fig, 0, { bones: [...TORSO, NECK, ...UP, ...FORE], clip: [p => M.at(3)[1] + .012 - p[1], p => p[1] > M.sho || abs(p[0]) < .19 ? 1 : p[1] - M.elb + .042, above(M.hip - .035)], out: p => .009 + .007 * max(0, min(1, (M.elb + .05 - p[1]) / .05)) * (abs(p[0]) > .19 ? 1 : 0), ink: POLO }), look(M, { eyes: null, brows: 0x1d130e, brow: { y: .034, tilt: .22, r: .0052 } }), collar(M, 0xc25f74), sling(M, [[.003, M.waist + .19], [.025, M.sho - .14], [.045, M.sho - .06]], .0045, 0x1c2a52, .017), ...[skin(M, 0, M.waist + .155, .027, .038) - .021].flatMap(z => [box(.055, .078, .005, 0xf8f8f4, 2, { at: [0, M.waist + .155, z] }), box(.03, .03, .007, 0x7d8aa0, 2, { at: [0, M.waist + .165, z] })]), ...shades(M), chest(M, CELLS.worth, 0xfff4f2, { y: M.sho - .115, w: .29, h: .062, back: true, out: .024 }), chest(M, CELLS.crest, 0x1c2a52, { x: -.08, y: M.sho - .085, w: .045, h: .045, out: .022 }), [M.f.ear(1)].map(e => e && ball(.0085, 0x15161a, HEAD, { at: [e[0] + .0015, e[1], e[2]] }, 10))]; },
    bouncer(M) { return [look(M, { eyes: null, brows: 0x1d130e, brow: { y: .034, tilt: .22, r: .0052 } }), collar(M, 0x0d0d10), chest(M, CELLS.security, 0xf4d23c, { y: M.sho - .10, w: .28, h: .075, back: true }), chest(M, CELLS.security, 0xf4d23c, { x: -.075, y: M.sho - .085, w: .085, h: .026 }), ...shades(M), sling(M, [[-.004, M.sho - .070], [.030, M.sho - .062], [.060, M.sho - .025]], .0065, 0xcfd3da, .017)]; },
    clerk(M) { const a = 0xe2632a, y1 = M.sho - .085, apron = bib(M, a, y1); return [look(M, { eyes: { iris: 0x3a2416, up: .20 } }), apron.mesh, belt(M, M.waist + .015, 0xc94f1c, .05, .030), skirt(M, a, M.waist + .02, M.knee + .10, .03, { from: -1.25, to: 1.25, out: .024 }), sling(M, s => { const p = apron.top[s < 0 ? 0 : 1]; return [[p[0] * .93, p[1] - .012, p[2] + .002]]; }, .009, a), chest(M, CELLS.joe, 0xfff3df, { y: M.sho - .145, w: .15, h: .060, out: .070 }), brim(M, a, { reach: .075, y: .045 }), hat(M, [[1, -.022], [1, .022]], a, M.eye + .062, { lo: M.eye + .040, hi: M.eye + .084, out: M.F.name === 'f1' ? .012 : .005 })]; },
    barkeep(M) { return [look(M), skirt(M, 0x16171b, M.waist + .06, M.knee + .02, .03, { from: -1.5, to: 1.5, out: .024 }), belt(M, M.waist + .055, 0x16171b, .03, .024), box(.10, .15, .014, 0xefebe0, 0, { at: [M.cut(M.waist, [0, 1]).x1 - .03, M.waist - .06, M.cut(M.waist, [0, 1]).z0 - .02], turn: [0, -.4, 0] })]; },
    lou(M) { return [look(M, { eyes: null, brows: 0xcfcac2, brow: { y: .036 } }), collar(M, 0xf2d13d), shell(M.fig, 0, { bones: [...TORSO, ...UP, ...FORE], clip: [p => p[1] > M.sho || abs(p[0]) < .2 ? 1 : p[1] - M.elb - .02, above(M.hip - .02), below(M.at(3)[1] + .004), vee(9, M.waist, .012, M.sho + .03, .07)], out: .018, ink: p => { const a = sin(p[0] * 47 + sin(p[1] * 31) * 2) * sin(p[1] * 43 + p[2] * 29); return a > .55 ? 0xffd84a : a < -.6 ? 0x2fa35c : 0xc8322b; } }), ...shades(M, 0x5b3a14, { frame: 0xe2b94c, r: .035 }), ...[.095, .13].map((d, i) => sling(M, [[-.004, M.sho - d], [.032 + i * .008, M.sho - d + .012 + i * .004], [.062 + i * .008, M.sho - .040 - i * .012]], .0062, 0xe6b43c, .017)), hat(M, [[1.02, 0], [1.02, .055], [.86, .10], [0, .092]], 0xe9dfc9, M.eye + .045), hat(M, [[1, .008], [1.5, -.004], [1.5, .004], [1, .016]], 0xe9dfc9, M.eye + .045), hat(M, [[1.04, .006], [1.035, .032]], 0x7a1524, M.eye + .045), M.f.teeth(0xf0c040)]; },
    stylist(M) { return [look(M, { eyes: null, brow: { y: .036, r: .003 } }), ...shades(M, 0x1a1a1f, { frame: 0xffffff, r: .036 }), sling(M, [[.084, M.waist + .06], [.082, M.waist + .13], [.078, M.sho - .16], [.070, M.sho - .08]], .006, 0xf5d547, .006)]; },
    turncoat(M) { return WEAR.redcoat(M, true); },
    redcoat(M, own = false) {
      const red = 0xb01e29, white = 0xf1ece0, h = M.head, z = y => M.cut(y, [1, 2], .03, .1).z0;
      const wig = 0xf1eee6, curl = (x, y, z, r) => ({ b: HEAD, a: [x, y, z - .026], c: [x, y, z + .026], r, ink: wig, k: .006 });
      const navy = 0x1c2744, gold = 0xe0b84a, body = [...TORSO, ...UP, ...FORE], sides = [p => p[1] > M.sho || abs(p[0]) < .2 ? 1 : p[1] - M.wri - .015, p => M.at(3)[1] - (p[2] < -.02 && abs(p[0]) < .09 ? .034 : .006) - p[1]], hem = M.hip + .015, SX = M.at(8)[0], SZ = M.at(8)[2], ease = (y, a, b) => { const t = max(0, min(1, (y - a) / (b - a))); return t * t * (3 - 2 * t); }, slim = p => abs(p[0]) < .19 ? .016 : .018 - .012 * ease(p[1], M.elb + .05, M.elb + .11) + .010 * ease(p[1], M.sho - .10, M.sho);
      const coat = own ? [shell(M.fig, 0, { bones: body, clip: [...sides, (p, b) => b < 3 ? p[1] - hem : 1], out: slim, ink: red }), shell(M.fig, 0, { bones: TORSO, clip: [p => p[0] + .055, p => .055 - p[0], p => -p[2], above(hem), sides[1]], out: .019, ink: white }), shell(M.fig, 0, { bones: FORE, clip: [sides[0], below(M.wri + .10)], out: .020, ink: navy }), ...[-1, 1].map(s => shell(M.fig, 0, { bones: [...TORSO, ...UP], clip: [p => s * p[0] - abs(SX) + .050, p => abs(SX) + .040 - s * p[0], p => p[2] - SZ + .045, p => SZ + .045 - p[2], above(M.sho + .012)], out: .023, ink: gold }))]
        : [shell(M.fig, 0, { bones: body, clip: sides, out: .016, ink: p => abs(p[0]) > .21 && p[1] < M.wri + .10 ? navy : abs(p[0]) < .05 && p[2] < 0 && p[1] < M.sho ? white : red })];
      return [...coat, skirt(M, red, M.waist + .06, M.knee + .04, .10, { from: .85, to: PI * 2 - .85, out: .026, fold: .02 }), baldric(M, 1, .014, white, .022), baldric(M, -1, .014, white, .024), box(.05, .055, .012, 0xe0b84a, 2, { at: [0, M.waist + .10, skin(M, 0, M.waist + .10, .025, .027) - .044] }), collar(M, 0x1c2744, .010), shell(M.fig, 0, { bones: [...SHIN, ...FOOT], clip: [below(M.knee - .03)], out: .010, ink: 0x15151a }), dome(M, 0x15151a, { out: .010, y: .045 }), ...tricorne(M, 0x17171d, 0xe9e2cf), ...(own ? [] : [look(M, { eyes: { iris: 0x56789a, up: .50 }, brows: 0x8a7a66, brow: { y: .026 } }), shell(M.fig, 0, { bones: [HEAD], clip: [p => p[2] - .028, p => p[1] - M.eye + .075, below(M.eye + .062)], out: .005, ink: wig }), shell(M.fig, 0, { bones: [HEAD], clip: [p => p[1] - M.eye - .036 + max(0, abs(p[0] - M.f.x) - .040) * (p[2] < -.03 ? .5 : 1.6), below(M.eye + .058)], out: .005, ink: wig }), sculpt(T, [-1, 1].flatMap(s => [...[[.022, -.006, .0165], [-.008, -.002, .0175], [-.038, .004, .0165]].map(([y, z, r]) => curl(M.f.side(s, M.eye + y, h.z + z) + s * r * .35, M.eye + y, h.z + z, r))]), { cell: .008 }), sculpt(T, [{ b: HEAD, a: [0, M.eye - .02, h.z1 + .01], c: [0, M.eye - .13, h.z1 + .02], r: .024, e: .012, ink: 0xeeeae0 }], { cell: .011 })]), ...(own ? [] : [-1, 1].map(s => fit(put(new T.CylinderGeometry(.034, .034, .012, 14), { at: [s * M.at(8)[0], M.sho + .045, 0], size: [1.5, 1, 1.4], turn: [0, 0, s * -.25] }), 0xe0b84a, 2)))];
    },
    stevedore(M) {
      const top=shell(M.fig,0,{bones:[...TORSO,...UP,...FORE,...THIGH,...SHIN],clip:[below(M.sho+.048),above(.112)],out:.014,ink:p=>{
        if(p[1]<.297)return 0x141b26
        if(p[1]<M.waist)return 0x213447
        if(p[1]<M.waist+.067||abs(p[1]-M.sho+.186)<.038)return 0xdce1ba
        if(abs(p[0])<.016||p[1]>M.sho-.04)return 0x242b2d
        return 0xd1791a
      }})
      return [look(M),top,dome(M,0x1a2734,{out:.013,y:.054}),collar(M,0x213242,.014)]
    },
    longshore(M) {
      const y=M.elb+.124,c=M.cut(y,[8],.047)
      return [look(M,{eyes:null}),shell(M.fig,0,{bones:[8],clip:[below(M.sho-.036)],ink:0x79412c,out:.005}),tintOf(card(.088,.092,CELLS.thirteen,8,{at:[c.x1+.009,y,c.z+.034],turn:[0,PI/2,0]}),0x241d24)]
    },
    unzipped(M) {
      const parts=WEAR.mascot(M)
      return [look(M),parts[0],...parts.slice(2,-2)]
    },
    deckhand(M) {
      const parts=WEAR.mascot(M)
      return [parts[0],parts[1],...parts.slice(4)]
    },
    mascot(M) {
      const R = 0xd42a1c, Dk = 0xa81c12, y = M.eye, foam = [{ b: HEAD, a: [0, y - .06, -.01], c: [0, y + .20, .02], r: .21, e: .17, ink: R, k: .06 }, { b: HEAD, a: [0, y + .02, -.12], c: [0, y - .02, -.26], r: .13, e: .07, ink: R, k: .08 }, ...[-1, 1].flatMap(s => [{ b: HEAD, a: [s * .10, y + .28, -.09], c: [s * .13, y + .40, -.12], r: .032, e: .028, ink: R, k: .03 }, { b: HEAD, a: [s * .135, y + .44, -.13], r: .062, ink: 0xffffff, k: .004 }, { b: HEAD, a: [s * .14, y + .445, -.184], r: .026, ink: 0x101014, k: 0 }, { b: HEAD, a: [s * .06, y + .30, -.08], c: [s * .30, y + .66, .05], r: .013, e: .006, ink: Dk, k: .01 }, { b: HEAD, a: [s * .30, y + .66, .05], c: [s * .46, y + .50, .22], r: .006, e: .005, ink: Dk, k: .01 }])];
      const claw = s => { const g = M.grip[s ? 1 : 0], q = s ? 1 : -1, b = HAND[s ? 1 : 0]; return [{ b, a: [g[0], g[1] + .10, g[2]], c: [g[0], g[1] - .05, g[2]], r: .075, e: .115, s: [.62, 1, 1], ink: R, k: .04 }, { b, a: [g[0], g[1] - .06, g[2] + .06], c: [g[0], g[1] - .25, g[2] + .03], r: .078, e: .024, s: [.6, 1, 1], ink: R, k: .05 }, { b, a: [g[0], g[1] - .06, g[2] - .085], c: [g[0], g[1] - .19, g[2] - .075], r: .046, e: .018, s: [.6, 1, 1], ink: Dk, k: .03 }]; };
      const tail = [...Array(4)].map((_, i) => ({ b: 0, a: [-.07, M.hip + .05 - i * .10, .15 + i * .045], c: [.07, M.hip + .05 - i * .10, .15 + i * .045], r: .085 - i * .008, e: .085 - i * .008, s: [1, .8, .8], ink: i % 2 ? Dk : R, k: .02 })), fan = [-1, 0, 1].map(s => ({ b: 0, a: [s * .05, M.hip - .33, .30], c: [s * .15, M.hip - .44, .34], r: .05, e: .055, s: [1, 1, .45], ink: Dk, k: .02 }));
      let at = []; const head = { ...sculpt(T, foam, { cell: mobile ? .026 : .02 }), then: g => { at = g.toNonIndexed().attributes.position.array; } }, snout = (x, h) => { let z = 0; for (let i = 0; i < at.length; i += 9) { const ax = at[i] - x, ay = at[i + 1] - h, bx = at[i + 3] - x, by = at[i + 4] - h, cx = at[i + 6] - x, cy = at[i + 7] - h, u = bx * cy - cx * by, v = cx * ay - ax * cy, w = ax * by - bx * ay, k = u + v + w; if (k && u / k >= 0 && v / k >= 0 && w / k >= 0) z = min(z, (at[i + 2] * u + at[i + 5] * v + at[i + 8] * w) / k); } return z; };
      return [shell(M.fig, 0, { bones: [...TORSO, NECK, ...UP, ...FORE, ...THIGH, ...SHIN], out: .028, ink: (p, b) => TORSO.includes(b) && p[2] < -.02 && abs(p[0]) < .13 ? 0xf2b79a : (p[1] * 11 % 1 + 1) % 1 < .12 ? Dk : R }), head, sculpt(T, [...claw(0)], { cell: .02 }), sculpt(T, [...claw(1)], { cell: .02 }), sculpt(T, [...tail, ...fan], { cell: .024 }), chest(M, CELLS.larry, 0x7a1010, { y: M.sho - .17, w: .22, h: .072, out: .062 }), ...[0, 1].map(i => { const f = M.F.feet[i], h = f.heel, t = f.toe; return sculpt(T, [{ b: i ? 17 : 13, a: [h[0], .055, h[2] - .035], c: [t[0], .055, t[2] + .045], r: .082, e: .095, s: [1, .86, 1], ink: Dk }], { cell: .022 }); }), () => cord([...Array(13)].map((_, i) => { const x = (i / 6 - 1) * .088, h = y - .075 + .055 * (x / .088) ** 2; return [x, h, snout(x, h) - .004]; }), .010, 0x3a0806, HEAD, {}, 28), () => sheet(M, [...Array(5)].map((_, j) => [...Array(11)].map((_, i) => { const x = (i / 5 - 1) * .062, h = y - .100 - j * .013; return [x, h, snout(x, h) - .006]; })), 0x120404, [HEAD], false)];
    },
    stripes(M) {
      const ink=0x131f38,white=0xe6e5dc
      const seam=s=>cord(Array.from({length:14},(_,i)=>{
        const y=M.sho-.025-(M.sho-M.waist)*i/13,x=s*.108
        return [x,y,skin(M,x,y,.009,.008)-.005]
      }),.006,white,2,{},32)
      const y=M.eye+.081,z=M.f.near(M.f.x,y)-.023
      return [look(M),tintOf(card(.059,.042,CELLS.ny,HEAD,{at:[M.f.x,y,z],turn:[-.16,PI,0]},2),0xffffff),dome(M,ink,{out:.015}),brim(M,ink,{reach:.082,y:.046}),seam(-1),seam(1)]
    },
    jogger(M) { return [look(M), hat(M, [[1, -.017], [1, .017]], 0xffffff, M.eye + .062, { lo: M.eye + .044, hi: M.eye + .080, out: .003, tilt: .08 }), ...[-1, 1].map(s => { const e = M.f.ear(s); return e && [ball(.0078, 0xf6f6f6, HEAD, { at: [e[0] + s * .0015, e[1], e[2]] }, 10), tube(.0032, .0028, .022, 0xf6f6f6, HEAD, { at: [e[0] + s * .0062, e[1] - .012, e[2] - .003], turn: [-.12, 0, 0] }, 8)]; })]; },
    tourist(M) { return [look(M), dome(M, 0xe8dcc0, { y: .040 }), hat(M, [[1, .008], [1.5, -.018], [1.5, -.010], [1, .018]], 0xe8dcc0, M.eye + .042, { out: .008 }), box(.13, .09, .07, 0x17181c, 1, { at: [0, M.waist + .17, M.cut(M.waist + .17, [1, 2], .03, .09).z0 - .05] }), tube(.034, .038, .06, 0x0d0e11, 1, { at: [0, M.waist + .17, M.cut(M.waist + .17, [1, 2], .03, .09).z0 - .11], turn: [PI / 2, 0, 0] }), sling(M, s => [[s * .06, M.waist + .20, M.cut(M.waist + .2, [1, 2], .03, .09).z0 - .03], [s * .085, M.sho - .06]], .006, 0xd8463a)]; },
  };

  Object.assign(WEAR, folkWear({ T, K, shell, look, skirt, hat, dome, brim, front, strip, collar, boots, belt, veil, beard, tash, tintOf, aimed, cells: CELLS, above, below }));

  const TONE = { m1: 0xaf7871, f1: 0xb88066, m2: 0x945f52, f2: 0xaa8479, m3: 0x65534e, f3: 0xaf6f71, m4: 0x845344, f4: 0xa0766c, m5: 0xb58a76, m6: 0xb08181 };
  const PROPS = {
    larry(M) {
      const [x,y,z]=M.grip[1],b=HAND[1],red=0xd42a1c
      return [ball(.241,red,b,{at:[x+.118,y+.051,z-.118]}),ball(.124,red,b,{at:[x+.118,y+.037,z-.309]}),...[-1,1].map(s=>[
        ball(.057,0xfefdf2,b,{at:[x+.121+.106*s,y+.316,z-.157]}),
        ball(.026,0x17171a,b,{at:[x+.121+.106*s,y+.326,z-.205]}),
        cord([[x+.121+.064*s,y+.221,z-.108],[x+.121+.216*s,y+.503,z-.078],[x+.121+.368*s,y+.433,z+.128]],.011,red,b)
      ])]
    },
    register(M) {
      const [x,y,z]=M.grip[1],b=HAND[1]
      return [box(.224,.299,.054,0xd2b987,b,{at:[x,y-.079,z]}),box(.028,.321,.074,0x48221a,b,{at:[x-.112,y-.079,z]}),...[-1,1].map(s=>box(.242,.321,.009,0x683329,b,{at:[x,y-.079,z+s*.032]})),box(.104,.069,.008,0xb48644,b,{at:[x,y-.026,z+.042]})]
    },
    cymbals(M) {
      return M.grip.map(([x,y,z],i)=>[tube(.268,.219,.026,0xd79431,HAND[i],{at:[x,y,z],turn:[1.29,0,i?.5:-.5]}),ball(.079,0xb47c21,HAND[i],{at:[x,y,z-.049]})])
    },
    bait(M) {
      return aimed(M,[tube(.084,.079,.106,0x4d7476,10,{at:[0,.036,0]}),tube(.088,.088,.019,0xc0b59a,10,{at:[0,.098,0]}),tube(.036,.036,.035,0xec2714,10,{at:[0,.122,0]})])
    },
    band(M) {
      return aimed(M,[cord(Array.from({length:17},(_,i)=>[.039*sin(i*PI/8),.042+.039*cos(i*PI/8),-.037]),.006,0xf9b830,10)])
    },
    roast(M) {
      const [x,y,z]=M.grip[1],b=HAND[1]
      return [[-.024,.039,0xd48635],[.011,.033,0x813429],[.035,.014,0xffc650],[.066,.043,0xe69e4b]].map(([h,r,c])=>ball(.111,c,b,{at:[x,y+h,z],size:[1,r/.111,.937]}))
    },
    duck(M) {
      const [x,y,z]=M.grip[1],b=HAND[1]
      return [ball(.145,0xad4e1c,b,{at:[x,y-.304,z],size:[.88,1.47,1.08]}),...[-1,1].map(s=>[
        ball(.076,0xcb6825,b,{at:[x,y-.168,z+s*.08],size:[.84,1.61,.8]}),
        cord([[x,y,z],[x,y-.082,z+s*.069],[x,y-.154,z+s*.08]],.024,0xf4daa4,b),
        ball(.058,0x853716,b,{at:[x,y-.352,z+s*.122],size:[1.1,1.54,.66]})])]
    },
    fists(M) {
      const ink = TONE[M.F.name] || 0xaf7871, z = M.F.name[0] === 'f' ? .84 : 1;
      return [0, 1].map(s => { const b = HAND[s], w = M.at(b), d = M.palm[s], q = s ? 1 : -1, at = (u, x, y) => [w[0] + d[0] * (u + M.tuck) + x * q, w[1] + d[1] * (u + M.tuck), w[2] + d[2] * (u + M.tuck) + y];
        return sculpt(T, [{ b, a: at(.045, -.004, -.017 * z), c: at(.047, -.004, .017 * z), r: .037 * z, e: .035 * z, ink }, { b, a: at(.012, 0, 0), c: at(.03, 0, 0), r: .028 * z, e: .032 * z, ink, k: .02 }, ...[-1.5, -.5, .5, 1.5].map(i => ({ b, a: at(.074 * z, .004, i * .0175 * z), c: at(.066 * z, -.026 * z, i * .0165 * z), r: .0125 * z, e: .0125 * z, ink, k: .005 })), { b, a: at(.022, -.020 * z, -.036 * z), c: at(.062 * z, -.034 * z, -.012 * z), r: .0125 * z, e: .0115 * z, ink, k: .006 }], { cell: mobile ? .013 : .0095 }); });
    },
    bag(M) { const g = M.grip[1], x = g[0], y = g[1], z = g[2], b = 10; return [sculpt(T, [{ b, a: [x, y - .20, z - .10], c: [x, y - .20, z + .10], r: .062, s: [.75, 1, 1], ink: 0x7d1626, k: .03 }, { b, a: [x, y - .27, z - .115], c: [x, y - .27, z + .115], r: .062, s: [.85, 1, 1], ink: 0x7d1626, k: .05 }], { cell: .018 }), box(.012, .018, .20, 0xd8b04a, b, { at: [x, y - .142, z] }), ball(.014, 0xd8b04a, b, { at: [x, y - .128, z] }, 8), ...[-1, 1].map(s => cord([[x + s * .018, y - .15, z - .075], [x + s * .012, y - .05, z - .055], [x, y - .005, z], [x + s * .012, y - .05, z + .055], [x + s * .018, y - .15, z + .075]], .007, 0x4a0d18, b))]; },
    vape(M) { return aimed(M, [tube(.010, .010, .11, 0xff4f8b, 10, { at: [0, .03, 0] }), tube(.006, .009, .024, 0x15161a, 10, { at: [0, .095, 0] }), ball(.006, 0x7dffea, 10, { at: [0, -.027, 0] }, 8)]); },
    gun(M) { return aimed(M, [box(.028, .034, .19, 0x26282b, 10, { at: [0, .055, -.075] }), box(.026, .10, .045, 0x15161a, 10, { at: [0, .0, .0], turn: [.18, 0, 0] }), tube(.007, .007, .02, 0x0a0a0c, 10, { at: [0, .058, -.178], turn: [PI / 2, 0, 0] }), box(.006, .03, .05, 0x15161a, 10, { at: [0, .022, -.045] })]); },
    tommy(M) { return aimed(M, [box(.036, .05, .25, 0x1d1f23, 10, { at: [0, .055, -.10] }), tube(.011, .011, .24, 0x2a2c30, 10, { at: [0, .058, -.34], turn: [PI / 2, 0, 0] }), tube(.017, .017, .05, 0x1d1f23, 10, { at: [0, .058, -.45], turn: [PI / 2, 0, 0] }), box(.03, .09, .035, 0x6b3a1e, 10, { at: [0, .005, -.31], turn: [.25, 0, 0] }), box(.026, .10, .045, 0x6b3a1e, 10, { at: [0, 0, 0], turn: [.18, 0, 0] }), tube(.072, .072, .046, 0x23252a, 10, { at: [0, -.02, -.145], turn: [PI / 2, 0, 0] }), fit(put(new T.TorusGeometry(.046, .023, 10, 22), { at: [0, -.02, -.118] }), 0xff7fb0, 10), fit(put(new T.TorusGeometry(.046, .023, 10, 22), { at: [0, -.02, -.172] }), 0xff7fb0, 10)]); },
    phone(M) { return aimed(M, [box(.074, .152, .009, 0x15161a, 10, { at: [-.01, .04, 0], turn: [0, .3, 0] }), box(.066, .138, .001, 0x9fc4e6, 10, { at: [-.01, .04, .006], turn: [0, .3, 0] })]); },
    cup(M) { return aimed(M, [tube(.041, .031, .108, 0xf3ede0, 10, { at: [0, .03, -.01] }), tube(.0415, .0365, .05, 0xe2632a, 10, { at: [0, .034, -.01] }), tube(.040, .043, .012, 0x26221f, 10, { at: [0, .087, -.01] })]); },
    beer(M) { return aimed(M, [tube(.042, .034, .15, 0xd98d1f, 10, { at: [0, .04, -.01] }), tube(.044, .042, .022, 0xfff6e2, 10, { at: [0, .122, -.01] })]); },
    donut(M) { return aimed(M, [fit(put(new T.TorusGeometry(.036, .020, 10, 20), { at: [0, .05, -.02], turn: [.2, 0, 0] }), 0xc98a4b, 10), fit(put(new T.TorusGeometry(.036, .0195, 10, 20), { at: [0, .052, -.013], turn: [.2, 0, 0] }), 0xff7fb0, 10)]); },
    cash(M) { return aimed(M, [box(.075, .16, .022, 0x6f9b62, 10, { at: [0, .05, -.01] }), box(.078, .03, .025, 0xf0ead6, 10, { at: [0, .05, -.01] })]); },
    clipboard(M) { return aimed(M, [box(.22, .30, .008, 0x8b5a33, 10, { at: [-.06, .07, 0], turn: [-.5, 0, 0] }), box(.20, .27, .004, 0xf8f6ee, 10, { at: [-.06, .068, .009], turn: [-.5, 0, 0] })]); },
    bat(M) { return aimed(M, [tube(.033, .013, .74, 0xb98148, 10, { at: [0, .33, 0] }), ball(.033, 0xb98148, 10, { at: [0, .70, 0] }, 12), tube(.017, .017, .02, 0x7a5229, 10, { at: [0, -.05, 0] })]); },
    hacksaw(M) { return aimed(M, [box(.024, .12, .034, 0xe06a1c, 10, { at: [0, .0, 0] }), box(.012, .05, .09, 0x24282d, 10, { at: [0, .07, .035] }), box(.010, .40, .016, 0xaab2b9, 10, { at: [0, .27, .082] }), box(.010, .018, .10, 0xaab2b9, 10, { at: [0, .465, .037] }), box(.003, .41, .016, 0xd9dfe3, 10, { at: [0, .265, -.006] })]); },
    tongue(M) { const f = M.f; return [ball(.017, 0xd9606c, HEAD, { at: [f.mx, f.my - .002, f.near(f.mx, f.my) - .016], size: [1, .45, 1.9] })]; },
    flashlight(M) { return aimed(M, [tube(.018, .018, .18, 0x1c2025, 10, { at: [0, .05, 0] }), tube(.034, .02, .05, 0x2c3138, 10, { at: [0, .16, 0] }), tube(.030, .030, .006, 0xfffbe6, 10, { at: [0, .187, 0] })]); },
    mop(M) { return aimed(M, [tube(.014, .014, 1.15, 0xc79a5c, 10, { at: [0, .36, 0] }), box(.17, .04, .05, 0x3c6cae, 10, { at: [0, .94, 0] }), ...[-3, -2, -1, 0, 1, 2, 3].map(i => cord([[i * .022, .94, 0], [i * .034, 1.03, .03], [i * .045, 1.10, .09 + .02 * (i % 2)]], .013, i % 2 ? 0xe9e3d3 : 0xd3ccb8, 10))]); },
    megaphone(M) { return aimed(M, [spun([[.022, .10], [.028, 0], [.045, -.09], [.095, -.21]], 0xf4f2ea, 10, { at: [0, .07, -.02], turn: [-PI / 2, 0, 0] }), spun([[.09, -.21], [.04, -.09], [0, -.05]], 0x9a2020, 10, { at: [0, .07, -.02], turn: [-PI / 2, 0, 0] }), box(.024, .08, .03, 0x15161a, 10, { at: [0, .01, .01] })]); },
    weddingGun(M) { return aimed(M,[...[-1,1].map(s=>tube(.018,.018,.57,0x343135,10,{at:[s*.017,.047,.073],turn:[1.57,0,0]})),box(.069,.078,.21,0x5b3822,10,{at:[0,.034,.387]}),box(.079,.125,.33,0x824734,10,{at:[0,-.014,.65],turn:[.19,0,0]})]); },
    musket(M) { return aimed(M, [tube(.014, .016, 1.1, 0x55585e, 10, { at: [0, .05, -.55], turn: [PI / 2, 0, 0] }), box(.036, .05, .95, 0x6b3f22, 10, { at: [0, .022, -.36] }), box(.04, .10, .32, 0x6b3f22, 10, { at: [0, -.01, .2], turn: [-.16, 0, 0] })]); },
  };
  function aimed(M, list) { const g = M.grip[1], m = new T.Matrix4().makeRotationX(-PI / 2).setPosition(...g); return list.map(q => q.applyMatrix4(m)); }

  function* settle(x, list) {
    if (Array.isArray(x)) for (const q of x) yield* settle(q, list);
    else if (typeof x === 'function') { yield; yield* settle(x(), list); }
    else if (x?.parts) { const g = yield* sculptSteps(T, x.parts, x.opts); x.then?.(g); list.push(g); }
    else list.push(x);
  }
  function* steps(s) { const M = measure(s.fig), list = []; yield; yield* settle(s.build(M), list); yield; const all = join(list); yield; s.mesh = skinMesh(T, all, mat, most, 'Cast wear'); group.add(s.mesh.mesh); }
  function set(key, fig, build) {
    let s = sets.get(key); if (s) return s; s = { mesh: null, fig, build }; sets.set(key, s); queue.push(s); return s;
  }
  const figOf = def => max(0, D.meta.figures.findIndex(f => f.name === def.fig));
  function make(ms) {
    const s = queue[0], t = performance.now(); try { s.steps ||= steps(s); do { if (s.steps.next().done) { queue.shift(); s.steps = null; return; } } while (performance.now() - t < ms); } catch (e) { console.error('cast wear', e); queue.shift(); }
  }
  const wearOf = def => def.wear && WEAR[def.wear] ? set(def.wear + '|' + def.fig, figOf(def), WEAR[def.wear]) : null;
  const propOf = (def, prop) => prop && PROPS[prop] ? set('prop ' + prop + '|' + def.fig, figOf(def), PROPS[prop]) : null;
  return {
    group, mat, measure, PROPS, WEAR, K,
    want(def, prop) { wearOf(def); propOf(def, prop); },
    clear() { if (queue.length) make(mobile ? 1.5 : 3); for (const s of sets.values()) s.mesh?.clear(); },
    show(def, prop, row, face) { wearOf(def)?.mesh?.add(row, face); if (prop) propOf(def, prop)?.mesh?.add(row); },
    hold(def, prop, row) { if (prop && prop !== 'fists') propOf(def, prop)?.mesh?.add(row); },
    ready: key => !!sets.get(key)?.mesh, flush() { for (const s of sets.values()) s.mesh?.flush(); }, get waiting() { return queue.length; }, finish() { while (queue.length) make(1e9); },
  };
}

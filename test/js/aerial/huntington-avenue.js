import { rng } from './kit.js';
import { bar as beam } from './west-parts.js';
import { announce, atlas, poster, sheet, streetStretch, swing, write } from './cambridge-parts.js';
import { Glasshouse } from './glasshouse.js';
import { huntington } from './huntington-plan.js';
import * as B from './huntington-buildings.js';
import { ballast, trackbed, fences, wires, stops, portal, garden, adPanel } from './huntington-tracks.js';

const sans = 'Helvetica, Arial, sans-serif';
const fill = (c, q, ...r) => { c.fillStyle = q; c.fillRect(...r); };
const line = (c, text, x, y, size, q, { font = sans, weight = 700, max, align = 'center' } = {}) => { c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = q; c.fillText(text, x, y, max); };
const board = (name, way) => (c, W, H) => { fill(c, '#15704a', 0, 0, W, H); fill(c, '#f3f4f0', 0, H * .56, W, H); line(c, name, W / 2, H * .3, H * .4, '#fff', { max: W - 16 }); line(c, `GREEN LINE - (E) ${way}`, W / 2, H * .79, H * .25, '#1c2a24', { max: W - 20 }); };
const SIGNS = [
  ['museumIn', 420, 126, board('MUSEUM OF FINE ARTS', 'UNION SQUARE')], ['museumOut', 420, 126, board('MUSEUM OF FINE ARTS', 'HEATH STREET')], ['northeasternIn', 420, 126, board('NORTHEASTERN', 'UNION SQUARE')], ['northeasternOut', 420, 126, board('NORTHEASTERN', 'HEATH STREET')],
  ['map', 132, 204, (c, W, H) => { fill(c, '#f4f3ee', 0, 0, W, H); fill(c, '#15704a', 0, 0, W, 24); line(c, 'GREEN LINE', W / 2, 13, 14, '#fff'); const go = (q, ...p) => { c.strokeStyle = q; c.lineWidth = 5; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }; go('#2f8f5b', [18, 150], [58, 108], [78, 88], [112, 44]); go('#2f8f5b', [14, 96], [58, 108]); go('#2f8f5b', [22, 180], [58, 108]); go('#c9362c', [20, 44], [70, 96], [112, 168]); go('#e08a2c', [104, 40], [70, 96], [44, 190]); go('#2b62a8', [122, 72], [78, 88]); for (const [x, y] of [[58, 108], [78, 88], [70, 96]]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } for (let i = 0; i < 3; i++) fill(c, '#8b918d', 72, 178 + i * 7, 44 - i * 8, 3); }],
  ['banner', 84, 190, (c, W, H) => { fill(c, '#a8202a', 0, 0, W, H); line(c, 'N', W / 2, 62, 74, '#fff', { font: 'Georgia, serif' }); line(c, 'NORTHEASTERN', W / 2, 122, 14, '#fff', { max: W - 10 }); fill(c, '#1b1b1c', 0, 146, W, H); line(c, 'University', W / 2, 168, 15, '#fff', { weight: 400, max: W - 12 }); }],
  ['stearns', 420, 40, write('STEARNS CENTER', '#f2efe6', { weight: 600, spread: '4px' })], ['knowles', 420, 36, write('ASA S. KNOWLES CENTER', '#eceeed', { weight: 600, spread: '2px' })], ['law', 520, 52, write('SCHOOL OF LAW', '#efefeb', { weight: 600, spread: '8px' })],
  ['cargill', 420, 54, write('CARGILL HALL', '#3a3436', { weight: 700, spread: '4px' })], ['westvillage', 340, 34, write('WEST VILLAGE H', '#2c3a44', { weight: 700, spread: '3px' })], ['rubenstein', 340, 34, write('RUBENSTEIN HALL', '#4a443a', { font: 'Georgia, serif', spread: '2px' })],
  ['n525', 110, 40, write('525', '#4a4032', { font: 'Georgia, serif' })], ['n491', 110, 40, write('491', '#4a4032', { font: 'Georgia, serif' })], ['n407', 110, 40, write('407', '#4a4032', { font: 'Georgia, serif' })], ['n450', 90, 40, write('450', '#3a2d24', {})],
  ['mural', 760, 64, (c, W, H) => { const R = rng(31), q = ['#e8a33d', '#d8503a', '#2f7f8f', '#6b4a8a', '#3f9a62', '#f0d9a8', '#1f3f63']; fill(c, '#2f7f8f', 0, 0, W, H); for (let i = 0; i < 46; i++) { c.fillStyle = q[i % 7]; c.globalAlpha = .92; c.beginPath(); const x = R() * W, y = R() * H, r = 12 + R() * 34; if (i % 3) { c.arc(x, y, r * .7, 0, 7); } else { c.moveTo(x - r, H); c.quadraticCurveTo(x, y - r, x + r * 1.5, H); } c.fill(); } c.globalAlpha = 1; for (let i = 0; i < 9; i++) { c.strokeStyle = q[(i * 3) % 7]; c.lineWidth = 4; c.beginPath(); c.arc(40 + i * 86, H * .6, 20, 3.3, 6.1); c.stroke(); } }],
  ['carving', 300, 330, (c, W, H) => { c.lineCap = c.lineJoin = 'round'; const line = (w, a, d) => { for (const [o, q] of [[2.2, 'rgba(52,44,60,.8)'], [0, 'rgba(188,178,197,' + a + ')']]) { c.strokeStyle = q; c.lineWidth = w; c.save(); c.translate(o, o); c.stroke(new Path2D(d)); c.restore(); } }; c.fillStyle = '#978ea0'; c.fill(new Path2D('M150 62C128 66 118 84 120 112C122 142 112 184 96 318L204 318C188 184 178 142 180 112C182 84 172 66 150 62Z'));
    line(4, .95, 'M150 62C128 66 118 84 120 112C122 142 112 184 96 318M150 62C172 66 182 84 180 112C178 142 188 184 204 318M88 318L212 318'); line(3.6, .95, 'M150 20C138 20 132 30 133 41C134 52 142 60 150 60C158 60 166 52 167 41C168 30 162 20 150 20Z'); line(3, .9, 'M132 36C142 41 158 41 168 36M134 42C144 47 156 47 166 42M131 26C138 12 162 12 169 26');
    line(4, .95, 'M178 80C198 82 220 74 238 52M176 100C204 104 232 92 246 62M238 52C240 46 246 46 247 52L246 62'); line(3, .95, 'M242 48L242 34M206 42L278 30M206 42L194 82M206 42L220 82M194 82C198 92 216 92 220 82ZM278 30L266 70M278 30L292 70M266 70C270 80 288 80 292 70Z'); line(4, .95, 'M122 82C104 92 92 116 84 142M124 108C112 122 104 138 98 150M84 142L98 150'); line(4, .95, 'M88 140L60 262M96 148L68 264M60 262L62 282L68 264M76 138L106 154');
    line(2.6, .8, 'M140 74C146 90 154 90 160 74M122 130C138 138 162 138 178 130M134 138C132 196 124 260 118 312M150 140C150 200 148 262 146 314M166 138C170 196 176 260 182 312M142 138C140 180 134 220 132 250M158 138C162 190 164 226 166 262'); }],
  ['ad', 150, 264, poster('#1e4f63', '#e9b64b', '#f1eadb', 47)],
];
const SCREEN = (F, p, i) => {
  if (p.s < 0 || p.x < 530 || p.x > 760 || !F.s) return; const d = -p.s, f = { u: [0, -d], n: [d, 0], at: (t, o, y) => [p.x + d * o, y, p.z - d * (.2 + t)] };
  for (const y of [3.35, 5.2]) beam(F.k, [p.x, y, p.z], [p.x, y, p.z - d * .95], .035, '#1b1e20'); F.s.on(f, 'banner', .43, .012, 4.28, .8); F.s.on(f, 'banner', .43, -.012, 4.28, .8, true);
};
const fuse = k => { const { body: a, metal: b } = k.batches, n = a.s.length; for (const key of ['p', 'n', 'u', 'c', 's']) for (const v of b[key]) a[key].push(v); for (const v of b.i) a.i.push(v + n); for (const key of ['p', 'n', 'u', 'c', 's', 'i']) b[key].length = 0; };

function part(name, x0, x1, draw, { height = 9, outline = null, solid = outline, court = [] } = {}) {
  const more = (k, glow) => {
    const near = !k.lod, g = near ? new Glasshouse(k, 1.3) : null, s = near ? sheet(k.T) : null, A = near ? atlas(k.T, 'huntington-avenue', SIGNS, { size: 1024, scale: k.mobile ? 1 : 2, lit: .5 }) : null, F = { k, g, s, glow, far: k.lod > 1 };
    if (s) s.on = (f, id, t, o, y, w, flip = false) => { const r = A.at[id], h = w / r[4], n = [f.n[0], 0, f.n[1]], a = t - w / 2, b = t + w / 2; s.add(flip ? [f.at(b, o, y - h / 2), f.at(a, o, y - h / 2), f.at(a, o, y + h / 2), f.at(b, o, y + h / 2)] : [f.at(a, o, y - h / 2), f.at(b, o, y - h / 2), f.at(b, o, y + h / 2), f.at(a, o, y + h / 2)], flip ? n.map(v => -v) : n, r); };
    if (s) s.lean = (f, id, t, y0, y1, o) => { const r = A.at[id], w = (y1 - y0) * r[4], l = Math.hypot(1, .27); s.add([f.at(t - w / 2, o(y0), y0), f.at(t + w / 2, o(y0), y0), f.at(t + w / 2, o(y1), y1), f.at(t - w / 2, o(y1), y1)], [f.n[0] / l, .27 / l, f.n[1] / l], r); };
    draw?.(F); trackbed(k, x0, x1); fences(k, x0, x1); wires(k, x0, x1); stops(F, x0, x1); ballast(k);
    if (near) { huntington.plan.lamps.forEach((p, i) => p.x >= x0 && p.x < x1 && SCREEN(F, p, i)); g.finish(); if (s.size) k.extras.push(s.mesh(A.material)); }
    fuse(k);
  };
  const base = streetStretch(huntington, name, x0, x1, -24, 24, { home: 'fenway', more, height }), { place } = huntington;
  return { ...base, ...(outline && { bare: false, wide: true, ghost: true, outline: [...outline, ...court].map(r => r.map(place)), walls: solid.map(r => [...r, r[0]].map(place)) }), error: [.15, .8, 3], build(k, at, world) { if (k.lod < 2) return base.build(k, at, world); more(k, []); swing(k, huntington.axis); } };
}

const R = B.RINGS, block = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ruggles = [R.burstein, R.slabH, R.bodyH, R.wingH, R.cargill, R.stearns, R.knowles, R.dorm];
export const huntingtonAvenue = [
  part('Huntington Avenue, museum', -66, 290, F => { B.apartments525(F); B.apartments491(F); B.rubenstein(F); }, { height: 24, outline: [R.apartments525, R.apartments491, R.rubenstein] }),
  part('Huntington Avenue, Ruggles Street', 290, 528, F => { B.burstein(F); B.westVillage(F); B.cargill(F); B.stearns(F); B.knowles(F); B.dorm(F); }, { height: 63, outline: ruggles, solid: [...ruggles, block(403.4, 417.5, 22.4, 25), block(403, 417, 21, 21.5), block(482, 498.6, 20.7, 21.1), block(425.6, 436, 20, 21.5)], court: [[[439, -32], [443, -32], [443, -29], [439, -29]]] }),
  part('Huntington Avenue, Northeastern', 528, 700),
  part('Huntington Avenue, Green Line portal', 700, 912, F => { portal(F); garden(F); adPanel(F); }),
];
announce('huntington-avenue', SIGNS, { size: 1024, lit: .5 });

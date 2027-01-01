import { Glasshouse } from './glasshouse.js';
import { lawnCuts } from '../lawns.js';
import { announce, slab, tone, quad, frame, rack, seat, paper, bin, cabinet, post, bollard, atlas, sheet, swing, write, poster } from './cambridge-parts.js';
import { steel } from './main-kendall-north.js';
import { lamps, glows, fence, tray, treebed, stairwell } from './common-edge-kit.js';
import { terrain, flat } from '../terrain.js';
import { convert } from './maps.js';
import { streets, axes, places, fences, troughs, medianLamps, beds, cribs, stairs, stations, benches, bins, shelters, mail } from './common-edge-plan.js';
import { garden, common } from './common-edge-boylston.js';
import { south, north } from './common-edge-tremont.js';

const SERIF = 'Georgia, serif', tall = (text, colour, bg) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); c.font = `700 ${W * .62}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = colour; c.fillText(text, 0, W * .04, H * .92); c.restore(); };
const round = (c, W, H) => { c.fillStyle = '#16181a'; c.beginPath(); c.arc(W / 2, H / 2, W * .48, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(W / 2, H / 2, W * .42, 0, 7); c.fill(); c.fillStyle = '#16181a'; c.fillRect(W * .2, H * .26, W * .6, H * .15); c.fillRect(W * .425, H * .26, W * .15, H * .52); };
const park = (title, line) => (c, W, H) => { c.fillStyle = '#1f4a34'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d9c78a'; c.lineWidth = 4; c.strokeRect(8, 8, W - 16, H - 16); write(title, '#f4efdc', { font: SERIF, size: .34, y: .4 })(c, W, H); write(line, '#d9c78a', { font: SERIF, weight: 400, size: .15, y: .76 })(c, W, H); };
const menu = (c, W, H) => { c.fillStyle = '#221f1c'; c.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { c.fillStyle = '#f0c36a'; c.fillRect(W * (.04 + i * .24), H * .1, W * .14, H * .1); c.fillStyle = '#e9e4d8'; for (let j = 0; j < 5; j++) c.fillRect(W * (.04 + i * .24), H * (.3 + j * .13), W * (.12 + ((i * 3 + j * 5) % 4) * .02), H * .045); } };
const dark = (text, colour, o) => write(text, colour, { size: .66, ...o });
const SIGNS = [
  ['n300', 128, 64, dark('300', '#f3ead2', { font: SERIF })], ['hermes', 230, 52, dark('HERMÈS', '#2c2622', { font: SERIF, spread: '5px' })], ['heritage', 330, 42, dark('HERITAGE ON THE GARDEN', '#2f2b26', { font: SERIF })], ['n272', 110, 46, dark('272', '#2f2b26', { font: SERIF })], ['n250', 230, 46, dark('250 BOYLSTON', '#2f2b26', { font: SERIF })],
  ['seasons', 400, 52, dark('FOUR SEASONS HOTEL', '#f3e3b8', { font: SERIF, spread: '2px' })], ['steinway', 340, 46, dark('STEINWAY & SONS', '#2b2724', { font: SERIF })], ['steinert', 300, 46, dark('STEINERT HALL', '#2b2724', { font: SERIF, spread: '3px' })], ['steinertup', 46, 288, tall('STEINERT', '#f0e3bd', '#20282c')], ['artavian', 260, 46, dark('ARTAVIAN', '#26282a', { spread: '4px' })],
  ['emerson', 380, 56, dark('EMERSON COLLEGE', '#f4f1f8', { bg: '#4b2a7b', size: .6 })], ['emersonpurple', 300, 50, dark('EMERSON COLLEGE', '#4b2a7b')], ['emersonup', 46, 276, tall('EMERSON', '#ffffff', '#4b2a7b')], ['emporium', 420, 50, dark('EMERSON EMPORIUM', '#ecd9a6', { font: SERIF, spread: '2px' })], ['n150', 90, 46, dark('150', '#f2f0ea')], ['n144', 90, 46, dark('144', '#2f2b26')], ['n120', 90, 46, dark('120', '#2f2b26', { font: SERIF })], ['n172', 90, 46, dark('172', '#f2f0ea')], ['n145', 90, 46, dark('145', '#2f2b26')], ['n141', 90, 46, dark('141', '#f2f0ea')], ['n140', 130, 46, dark('140', '#f0e3bd', { font: SERIF })], ['n131', 230, 46, dark('131 TREMONT', '#f0e6c8')],
  ['crab', 420, 64, dark('the shaking crab', '#fff4e6', { bg: '#b4271f', font: SERIF })], ['pick', 300, 46, dark('PICK N ROLL', '#fff4e6')], ['sushi', 260, 50, dark('SUSHI BAR', '#f4efe2')], ['place', 330, 46, dark('BOYLSTON PLACE', '#f0e3bd', { font: SERIF, bg: '#1a1d1c' })],
  ['boylston', 280, 46, dark('BOYLSTON', '#ffffff', { bg: '#1f7a46' })], ['green', 400, 46, dark('BOYLSTON  GREEN LINE', '#ffffff', { bg: '#1f7a46' })], ['t', 96, 96, round],
  ['suffolk', 360, 50, dark('SUFFOLK UNIVERSITY', '#22365f', { font: SERIF })], ['suffolkup', 64, 278, tall('SUFFOLK', '#f2e6b8', '#1f4f95')], ['dunkin', 300, 64, dark("DUNKIN'", '#f26a21', { weight: 900, size: .8 })], ['burger', 340, 56, dark("McDonald's", '#f6c21c', { bg: '#1f2123' })], ['bagel', 300, 46, dark('BLACK SEED BAGEL', '#f4efe2')], ['epic', 120, 46, dark('epic', '#f4efe2')], ['paul', 620, 44, dark('CATHEDRAL CHURCH OF ST PAUL', '#3a342c', { font: SERIF, spread: '3px' })],
  ['boa', 380, 46, dark('BANK OF AMERICA', '#1f3f8f')], ['retail', 210, 120, (c, W, H) => { c.fillStyle = '#f0c93a'; c.fillRect(0, 0, W, H); write('RETAIL SPACE', '#26282a', { size: .24, y: .38 })(c, W, H); write('AVAILABLE', '#26282a', { size: .2, y: .68 })(c, W, H); }], ['king', 300, 54, dark('BURGER KING', '#fbe8c4')],
  ['common', 300, 130, park('Boston Common', 'Founded 1634')], ['garden', 300, 130, park('Public Garden', 'City of Boston Parks')], ['menu', 300, 90, menu], ['atm', 90, 46, dark('ATM', '#ffffff', { bg: '#1f3f8f' })], ['adA', 110, 170, poster('#2c6e8f', '#f1c64a', '#f3efe4', 7)], ['adB', 110, 170, poster('#b4473a', '#f3e6cf', '#26282a', 12)],
];

function mailbox(k, x, z, s) {
  const f = frame([x + .28 * s, z], [x - .28 * s, z]), c = '#23489a'; slab(k, f, 0, .56, .18, 1.1, -.26, .26, c, { rear: true, lo: .8 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI, b = (i + 1) / 5 * Math.PI, P = q => [-Math.cos(q) * .26, 1.1 + Math.sin(q) * .26], [o0, y0] = P(a), [o1, y1] = P(b), m = (a + b) / 2; quad(k, [f.at(0, o0, y0), f.at(.56, o0, y0), f.at(.56, o1, y1), f.at(0, o1, y1)], [tone(k, c)], [f.n[0] * -Math.cos(m), Math.sin(m), f.n[1] * -Math.cos(m)]); for (const e of [0, .56]) quad(k, [f.at(e, 0, 1.1), f.at(e, o0, y0), f.at(e, o1, y1)], [tone(k, c, .85)], [f.u[0] * (e ? 1 : -1), 0, f.u[1] * (e ? 1 : -1)]); }
  for (const t of [.05, .51]) for (const o of [-.21, .21]) { const p = f.p(t, o); k.box(p[0], p[1], .06, .06, 0, .18, c); } slab(k, f, .1, .46, .72, .92, .26, .27, '#e8e6df');
}
function shelter(k, x, z) {
  const c = '#33383a', f = frame([x + 2.3, z + 1.4], [x - 2.3, z + 1.4]), o = { rear: true };
  for (const t of [.05, 1.55, 3.05, 4.55]) slab(k, f, t - .045, t + .045, 0, 2.5, -.045, .045, c, o); for (const t of [.05, 4.55]) slab(k, f, t - .045, t + .045, 0, 2.5, 1.25, 1.34, c, o);
  slab(k, f, -.15, 4.75, 2.5, 2.62, -.2, 1.6, c, o); for (const y of [.25, 2.3]) slab(k, f, 0, 4.6, y, y + .06, -.03, .03, c, o); slab(k, f, 1.4, 4.1, .44, .5, .2, .58, '#7d5b3c', o); for (const t of [1.6, 3.9]) slab(k, f, t - .03, t + .03, 0, .44, .3, .48, c, o);
  const a = [x + 2.25, z + .15], b = [x + 2.25, z + 1.3]; for (const g of [frame(a, b), frame(b, a)]) slab(k, g, 0, 1.15, .4, 2.2, 0, .05, c);
}
const boards = { bw: [[123.6, -26.8, 'garden'], [138.6, -26.9, 'garden']], be: [[55.2, -14.8, 'common'], [203.6, -12, 'common']], ts: [[33, -27, 'common'], [148, -24.4, 'common']], tn: [[62.6, -25.9, 'common'], [139.4, -23.9, 'common']] };
function furnish(k, s, pools, F) {
  const { plan } = streets[s], place = places[s], spots = plan.lamps.map(p => ({ x: p.x, z: p.z }));
  if (s === 'bw') { medianLamps.forEach(([x, z]) => spots.push({ x, z, one: true, tall: 3.3 })); troughs.forEach(([a, b, z, d], i) => tray(k, a, b, z - d / 2, z + d / 2, .46, 900 + i, { lip: true, tall: .42 })); }
  lamps(F, place, spots, pools);
  plan.trees.forEach((p, i) => treebed(k, p.x, p.z, 700 + i * 3)); plan.racks.forEach((p, i) => rack(k, p, i)); plan.benches.forEach(p => seat(k, p)); plan.papers.forEach((p, i) => paper(k, p, i)); plan.bins.forEach(p => bin(k, p)); plan.boxes.forEach((p, i) => cabinet(k, p, i)); plan.posts.forEach((p, i) => post(k, p, i));
  benches[s].forEach(([x, z, e]) => seat(k, { x, z, s: e })); bins[s].forEach(([x, z]) => bin(k, { x, z, s: -1 }));
  for (const run of fences[s]) { fence(k, run, { kerb: s === 'bw' || s === 'be' ? .24 : .12 }); }
  fences[s].forEach((run, i) => { if (!i) return; const a = fences[s][i - 1].at(-1), b = run[0], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > 4 && l < 9) for (const e of [.36, .64]) bollard(k, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, '#1c1f20', '#c9c6bb'); });
  beds[s].forEach(([a, b, z], i) => tray(k, a, b, z - .48, z + .48, .2, 950 + i, { rim: .12 })); cribs[s].forEach(([a, b, z], i) => tray(k, a, b, z - .5, z + .5, .56, 980 + i, { stone: '#b6b1a6', finish: 16, tall: .46 }));
  shelters[s].forEach(([x, z]) => shelter(k, x, z)); mail[s].forEach(([x, z, e]) => mailbox(k, x, z, e)); if (s === 'tn') stairs.forEach(r => stairwell(k, r));
  for (const [x, z] of boards[s]) { for (const e of [-.82, .82]) k.box(x + e, z, .09, .09, 0, 1.75, '#1c1f20'); k.box(x, z, 1.6, .07, .88, 1.6, '#1f4a34'); }
}
function signs(D, s) {
  const P = places[s], face = (a, b) => frame(P(a), P(b));
  for (const [x, z, name] of boards[s]) for (const [e, d] of [[1, 1], [-1, -1]]) { const f = face([x + .8 * e, z + .04 * d], [x - .8 * e, z + .04 * d]); D.on(f, name, .8, .01, 1.24, 1.56); }
  for (const [x, z] of shelters[s]) for (const [a, b, n] of [[.15, 1.3, 'adA'], [1.3, .15, 'adB']]) { const f = face([x + 2.25, z + a], [x + 2.25, z + b]); D.on(f, n, .575, .06, 1.3, 1.02); }
}
const pane = () => {}, ENDS = { bw: [], be: [[221.6, -10.6]], ts: [[258, -15.3], [6.2, -18.8]], tn: [[6, -16.6]] }, CLAIM = { bw: [[24.3, 12.5], [33.9, 13.4], [52.7, 13.2], [70.9, 13.1], [89.6, 13.2], [99.1, 12.4], [99.1, 11.5]], be: [], ts: [], tn: [[37.5, 28.9]] };
function edge(s, name, set, home = 'common') {
  const place = places[s], rings = [...set.rings, ...CLAIM[s].map(([x, z]) => [[x - .5, z - .5], [x + .5, z - .5], [x + .5, z + .5], [x - .5, z + .5]]), ...ENDS[s].map(([x, z]) => [[x - .2, z - .2], [x + .2, z - .2], [x + .2, z + .2], [x - .2, z + .2]])].map(r => r.map(place));
  return {
    name, home, wide: true, ghost: true, height: 50, error: [.1, .25, .45], outline: rings,
    build(k, at, world) {
      const signed = !k.lod, A = signed && atlas(k.T, 'common-edge', SIGNS, { size: 1024, scale: k.mobile ? 1 : 2 }), S = signed ? sheet(k.T) : null, g = new Glasshouse(k, 1.3), pools = [];
      if (k.mobile || k.lod) g.pane = pane; if (k.lod) g.room = g.crate = pane;
      const on = S && ((f, n, t, o, y, w, flip = false) => { const r = A.at[n], h = w / r[4], N = [f.n[0], 0, f.n[1]], a = t - w / 2, b = t + w / 2; if (!flip) S.add([f.at(a, o, y - h / 2), f.at(b, o, y - h / 2), f.at(b, o, y + h / 2), f.at(a, o, y + h / 2)], N, r); else S.add([f.at(b, o, y - h / 2), f.at(a, o, y - h / 2), f.at(a, o, y + h / 2), f.at(b, o, y + h / 2)], N.map(v => -v), r); });
      if (S) S.on = on; const D = S ?? { on: pane }, F = { k, g, s: D };
      if (world && s === 'ts') { const { at: [X, Z], turn } = axes.ts, c = Math.cos(turn), q = Math.sin(turn); lawnCuts.set('common-stations', { world, inside: (x, z) => { const u = (x - X) * c + (z - Z) * q, v = (z - Z) * c - (x - X) * q; return stations.some(([a, b, e, f]) => u > a - 4.2 && u < b + 1.2 && v > e - .9 && v < f + 1.8); } }); }
      if (k.lod < 2) { furnish(k, s, pools, F); swing({ batches: { body: k.batches.body }, extras: [], T: k.T }, axes[s]); }
      set.draw(F, D); if (S) signs(D, s);
      g.finish(); if (S?.size) k.extras.push(S.mesh(A.material)); glows(k, pools.map(place));
    },
  };
}
const lift = (k, home, at, rings) => {
  const H = terrain(at), pts = rings.flat(), mid = n => { const v = pts.map(p => p[n]); return (Math.min(...v) + Math.max(...v)) / 2; };
  const rise = (x, z) => H(...convert(home, at, x, z)), base = rise(mid(0), mid(1));
  for (const b of Object.values(k.batches)) for (let i = 0; i < (b.p?.length ?? 0); i += 3) b.p[i + 1] += rise(b.p[i], b.p[i + 2]) - base;
  for (const e of k.extras) {
    const p = e.geometry?.attributes.position; if (!p) continue;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + rise(p.getX(i), p.getZ(i)) - base);
    p.needsUpdate = true; e.geometry.computeBoundingSphere();
  }
};
const solid = f => { const made = steel(f.build); return { ...f, build(k, at, world) { made(k, at, world); if (at && at !== f.home && terrain(at) !== flat) lift(k, f.home, at, f.outline); } }; };
export const commonEdge = [edge('bw', 'Boylston Street by the Public Garden', garden), edge('be', 'Boylston Street by the Common', common), edge('ts', 'Tremont Street by Boylston station', south), edge('tn', 'Tremont Street by Park Street station', north)].map(solid);
announce('common-edge', SIGNS, { size: 1024 });

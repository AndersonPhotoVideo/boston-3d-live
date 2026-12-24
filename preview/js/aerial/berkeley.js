import { SURF, inset, circle, tidy } from './kit.js';
import { front, xyz, slab, pane, archBand } from './theatres-parts.js';
import { onTod } from '../night.js';
import { glassPyramid, skin, face, hvac } from './prudential.js';

const O = [404.44, 107.1], U = [.99716, -.07531], V = [.07991, .9968];
const at = (e, t) => [O[0] - U[0] * e + V[0] * t, O[1] - U[1] * e + V[1] * t];
const block = (e0, e1, t0, t1) => [at(e0, t0), at(e0, t1), at(e1, t1), at(e1, t0)];
const sides = ring => { const r = tidy(ring); return r.map((p, i) => front(p, r[(i + 1) % r.length])); };

const STONE = '#bfb39b', PALE = '#cfc5af', WHITE = '#d9dbd6', GRANITE = '#c0a08c', GLASS = '#5b6f82';
const TOWER = block(20, 74, 21.7, 55), LEFT = block(20, 74, 14.2, 21.7), RIGHT = block(20, 74, 55, 62.5);
const NORTH = block(0, 78, 0, 14.2), SOUTH = block(0, 78, 62.5, 78), LOBBY = block(4.8, 20, 14.2, 62.5);
const BROWN = block(79, 153.6, 0, 78), LINKING = block(74, 79, 14.2, 62.5);

function strips(k, f, y0, y1, { bay = 2.9, end = 3.4, floor = 3.95, colour = STONE } = {}) {
  const L = f.L - 2 * end;
  if (L < bay) return k.wall(f.a, f.b, y0, y1, { wall: colour, finish: SURF.ASHLAR, blank: true });
  const n = Math.max(1, Math.round(L / bay)), step = L / n, a = f.at(end), b = f.at(f.L - end);
  k.wall(f.a, a, y0, y1, { wall: colour, finish: SURF.ASHLAR, blank: true }); k.wall(b, f.b, y0, y1, { wall: colour, finish: SURF.ASHLAR, blank: true });
  k.wall(a, b, y0, y1, { wall: k.lod > 1 ? '#c6bea9' : WHITE, glass: GLASS, refl: .35, bay: step, floor, win: [k.lod > 1 ? .42 : .92, .52], recess: .1, bars: [0, 1] });
  if (k.lod > 1) return;
  const w = step * .56;
  for (let i = 0; i <= n; i++) slab(k, f, end + step * i - (i ? w / 2 : 0), end + step * i + (i < n ? w / 2 : 0), 0, .32, y0, y1, colour, { finish: SURF.ASHLAR });
  slab(k, f, end, f.L - end, 0, .34, y1 - 2.4, y1, colour, { finish: SURF.ASHLAR, bottom: true });
}
function volume(k, ring, y0, y1, o = {}, skip = () => false) {
  for (const f of sides(ring)) if (!skip(f)) strips(k, f, y0, y1, { end: f.L < 20 ? 2.2 : 3.4, ...o });
  k.roof(ring, y1, { floor: '#a9a59a', wall: o.colour || STONE, height: 1.1, thick: .5 });
  if (k.lod < 2) k.sweep(ring, y1 + .75, [[0, -.5], [.18, -.45], [.18, .4], [0, .4]], PALE);
}

function crown(k) {
  const base = inset(TOWER, 1.5);
  face(k, base, 117, 121, { wall: '#c9c2b0', glass: '#3f5160', refl: .4, bay: 2.6, floor: 4, win: [.72, .6], recess: .3, bars: [0, 0] });
  k.sweep(base, 121, [[0, -.6], [.5, -.3], [.5, .1], [0, .2]], '#b7bcbd');
  const top = [[376.2, 141.7], [377.2, 153.4], [344.8, 155.9], [343.8, 144.1]].reverse(), foot = tidy(inset(TOWER, 2)), head = foot.map(p => top.map(q => [q, Math.hypot(q[0] - p[0], q[1] - p[1])]).sort((a, b) => a[1] - b[1])[0][0]);
  const n = [15, 8, 1][k.lod], ring = t => foot.map((p, i) => [p[0] + (head[i][0] - p[0]) * t, p[1] + (head[i][1] - p[1]) * t]);
  for (let i = 0; i < n; i++) {
    const y = 121 + 15 * i / n, h = 15 / n;
    k.loft(ring(i / n), y, ring((i + .82) / n), y + h * .45, '#b4babd');
    if (n > 1) k.loft(ring((i + .82) / n), y + h * .45, ring((i + 1) / n), y + h, '#7d878e');
    else k.loft(ring((i + .82) / n), y + h * .45, ring(1), y + h, '#99a1a6');
  }
  k.roof(head, 136, { floor: '#8f8c84', wall: '#a7a598', height: 1.4 });
  const [x, z] = [361.8, 148.2];
  if (k.lod < 2) for (const [e, t] of [[-13, -2.6], [-13, 2.8], [13, -2.6], [13, 2.8]]) hvac(k, x + e, z + t, 4.2, 4.2, 1.8, 136);
  for (const [r, a, b, c] of [[4.4, 136, 139, '#b3a88f'], [3.5, 139, 141, PALE], [2.7, 141, 150.4, '#8d8874'], [3.1, 150.4, 151.2, PALE], [1.7, 151.2, 154.4, '#a59b83'], [.9, 154.4, 157, '#8d8874']]) k.prism(circle(x, z, r, 8), a, b, c, '#a39a84');
  if (k.lod < 2) {
    for (let i = 0; i < 8; i++) { const a = Math.PI * 2 * i / 8, c = Math.cos(a), s = Math.sin(a); k.box(x + c * 2.7, z + s * 2.7, .5, .7, 139, 151.6, PALE, { rot: a }); k.box(x + c * 3.6, z + s * 3.6, .6, .6, 136, 141.8, PALE, { rot: a }); }
    face(k, circle(x, z, 2.55, 8), 141.5, 150, '#9fb4bf');
  }
  const lamp = new k.T.MeshStandardMaterial({ color: 0x0b1a40, emissive: 0x2f6bff, emissiveIntensity: 2.2, roughness: .4 }), beacon = new k.T.Mesh(new k.T.CylinderGeometry(1.05, 1.05, 18, 12), lamp);
  onTod('berkeley-beacon-' + k.lod, cur => { lamp.emissiveIntensity = 2.2 + 3 * cur.night; });
  beacon.position.set(x, 167.15, z); beacon.name = 'berkeley-beacon'; k.extras.push(beacon);
  k.cyl(x, z, .45, .3, 157, 167, '#6f7479', { seg: 8 }); k.cyl(x, z, .26, .06, 167, 180, '#7a7f84', { seg: 6 });
}

function entrance(k) {
  const f = front(at(1.2, 62.5), at(1.2, 14.2)), W = f.L, H = 9.6, T = 12;
  k.wall(front(at(4, 62.5), at(4, 14.2)).a, at(4, 14.2), 0, H, { wall: '#3d3631', glass: '#2a3338', refl: .4, bay: 2.4, floor: H, win: [.9, .92], recess: .15, bars: [0, 1] });
  const roof = block(1.2, 7, 14.2, 62.5);
  k.prism(roof, H, T, { wall: GRANITE, finish: SURF.ASHLAR, blank: true }, '#a39a8c');
  k.cap(roof, H, '#8d7364', 0, true);
  volume(k, block(7, 20, 14.2, 62.5), T, T + 2.6, { end: 99, colour: PALE });
  if (k.lod > 1) return;
  const n = 8, step = (W - 3) / n;
  for (let i = 0; i <= n; i++) slab(k, f, 1.5 + step * i - .75, 1.5 + step * i + .75, -1.3, .05, 0, H, GRANITE, { finish: SURF.ASHLAR });
  slab(k, f, 0, W, 0, .35, H, H + .45, '#a58674', { bottom: true }); slab(k, f, 0, W, 0, .5, T - .3, T + .2, PALE, { bottom: true });
  for (const i of [3, 4, 5]) for (const u of [-.9, .9]) { const s = 1.5 + step * (i - .5) + u; pane(k, front(at(3.9, 62.5), at(3.9, 14.2)), s - .8, s + .8, 0, 3, '#b08d4a', { d: .05, metal: true }); pane(k, front(at(3.9, 62.5), at(3.9, 14.2)), s - .66, s + .66, .25, 2.85, '#1f2528', { d: .09 }); }
  k.sign(...xyz(f, W / 2, .4, 11), 21, 1, f.n, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#d8b04c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${h * .8}px Georgia, serif`;
    if ('letterSpacing' in g) g.letterSpacing = `${h * .22}px`;
    g.fillText('TWO HUNDRED BERKELEY', w / 2, h * .54, w * .97);
  }, { px: 1024, glow: .4 });
}

function brown(k) {
  const H = 32, LIME = '#cdc4ae', body = { wall: LIME, finish: SURF.ASHLAR, glass: '#3c4a52', refl: .32, bay: 3.9, floor: 3.9, win: [.48, .6], recess: .4, bars: [1, 1] };
  for (const f of sides(BROWN)) {
    if (f.n[0] > .8) { k.wall(f.a, f.b, 0, H, LIME); continue; }
    const n = Math.round(f.L / 5.9), step = f.L / n;
    k.wall(f.a, f.b, 0, 9.6, { wall: LIME, finish: SURF.ASHLAR, glass: '#2c383e', refl: .35, bay: step, floor: 9.6, win: [.52, .7], recess: .55, bars: [2, 3] });
    k.wall(f.a, f.b, 9.6, 27.4, { ...body, bay: step / 2, floor: 4.45 }); k.wall(f.a, f.b, 27.4, H, { ...body, bay: step / 2, floor: 4.6, win: [.48, .5] });
    if (k.lod > 1) continue;
    slab(k, f, 0, f.L, 0, .4, 0, 1.2, '#a89f8a'); slab(k, f, 0, f.L, 0, .5, 9.4, 10.1, PALE, { bottom: true }); slab(k, f, 0, f.L, 0, .35, 27.1, 27.6, PALE, { bottom: true });
    if (!k.lod && !k.mobile) for (let i = 0; i < n; i++) archBand(k, f, step * (i + .5), 8.1, step * .27, step * .27 + .4, 0, .22, PALE, { seg: 10 });
  }
  k.sweep(BROWN, H, [[0, -1.1], [.3, -1], [.35, -.5], [1.1, -.1], [1.15, .3], [0, .4]], PALE);
  k.roof(BROWN, H, { floor: '#c3bdae', wall: LIME, height: 1.1, thick: .5 });
  const sky = [[316.9, 127.8], [266.7, 131.6], [270.6, 179.9], [320.8, 176.2]], mid = inset(sky, 15);
  skin(k, sky, H, H + 1.4, '#b7bcb8');
  k.loft(tidy(sky), H + 1.4, tidy(mid), H + 6.4, '#62787e', 0, true);
  if (k.lod < 2) { const a = tidy(sky), b = tidy(mid); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const t = (j + 1) / 5, r = a.map((p, q) => [p[0] + (b[q][0] - p[0]) * t, p[1] + (b[q][1] - p[1]) * t]), p = r[i], q = r[(i + 1) % 4], f = front(p, q); slab(k, f, 0, f.L, -.1, .12, H + 1.4 + 5 * t - .02, H + 1.4 + 5 * t + .14, '#d3d8d6'); } }
  k.prism(mid, H + 6.4, H + 8, '#c9c1ad', false);
  glassPyramid(k, inset(mid, -.6), H + 8, H + 11, { glass: '#a5664c', frame: '#8c5340' });
}

export const berkeley = [{
  name: 'Berkeley Building', home: 'backbay', outline: [[[257.28, 196.46], [254.03, 155.83], [251.06, 118.68], [404.44, 107.1], [405.86, 124.89], [409.08, 165], [410.67, 184.88]]], height: 180, replaces: 'berkeley-building', error: [.25, 1.2, 4],
  build(k) {
    volume(k, NORTH, 0, 37); volume(k, SOUTH, 0, 37);
    if (k.lod < 2) for (const ring of [NORTH, SOUTH]) for (const f of sides(ring)) if (f.n[0] > .8) { slab(k, f, 0, f.L, 0, .4, 0, 6.8, GRANITE, { finish: SURF.ASHLAR }); slab(k, f, 0, f.L, 0, .5, 6.8, 7.2, PALE, { finish: SURF.ASHLAR, bottom: true }); }
    volume(k, LEFT, 0, 101, {}, f => f.n[1] > .8); volume(k, RIGHT, 0, 101, {}, f => f.n[1] < -.8);
    volume(k, TOWER, 0, 117);
    k.prism(LINKING, 0, 24, STONE, '#8f8b80'); k.prism(LOBBY, 0, 12, STONE, '#8f8b80');
    if (k.lod < 2) for (const f of sides(TOWER)) { const n = Math.round((f.L - 6.8) / 2.9), q = (f.L - 6.8) / n; for (let i = 0; i < n && !k.lod && !k.mobile; i++) for (let j = 0; j < 3; j++) slab(k, f, 3.4 + q * (i + .5) - .55, 3.4 + q * (i + .5) + .55, .3, .46, 110.4 + j * .8, 110.95 + j * .8, '#aba08a'); slab(k, f, 0, f.L, 0, .3, 115.8, 116.8, PALE, { bottom: true }); }
    for (const [ring, y] of [[NORTH, 37], [SOUTH, 37]]) { const c = ring.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]); k.box(c[0], c[1], 14, 6, y, y + 3, '#a8a191', { rot: -.0754 }); }
    crown(k); entrance(k); brown(k);
  },
}];

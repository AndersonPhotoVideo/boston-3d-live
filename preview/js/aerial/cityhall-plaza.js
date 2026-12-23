import { SURF, beam, circle, inset, inside, rng, tidy, area } from './kit.js';
import { nightOnly } from './hub.js';
import { foliageAtlas } from '../canopy.js';
import { lawnCuts } from '../lawns.js';
import { Glasshouse, rgb } from './glasshouse.js';
import { Signs, paint, facing, front, xyz } from './northend-parts.js';

const granite = '#aba59b', graniteDark = '#85817a', pale = '#d3ccbf', brick = '#a5604c', mulch = '#5e4232', black = '#1b1c1e', teak = '#b39877', steel = '#a9adad', rubber = '#a4553f', blue = '#2f79b8', orange = '#d2602c';
const GREENS = ['#4d6b36', '#5f7f41', '#6f8f4a', '#45612f', '#7f8f55'], BLOOMS = ['#8b7cb8', '#a493c9', '#c9b95a', '#b9b48a', '#9d6f9c'];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], UP = [0, 1, 0];
const slab = (k, f, s0, s1, d0, d1, y0, y1, c, o = {}) => { const p = f.at((s0 + s1) / 2, (d0 + d1) / 2); k.box(p[0], p[1], s1 - s0, d1 - d0, y0, y1, c, { rot: f.rot, ...o }); };

const BEDS = {
  west: [
    [[-261, -92], [-242, -104], [-238, -98], [-241, -96], [-243, -93], [-245, -88], [-246, -84], [-246, -81], [-245, -77], [-249, -74]], [[-241, -73], [-245, -70], [-243, -67], [-224, -60], [-221, -67], [-227, -66], [-233, -67], [-238, -69]],
    [[-238, -107], [-230, -112], [-217, -102], [-220, -99], [-225, -101], [-231, -101], [-233, -100]], [[-214, -100], [-206, -92], [-210, -87], [-211, -91], [-214, -95], [-216, -96]], [[-217, -121], [-210, -111], [-213, -107], [-224, -116]], [[-206, -107], [-209, -104], [-202, -97], [-201, -99]],
    [[-238, -57.5], [-225.8, -54.6], [-226.2, -52.4], [-235.5, -54.6]],
  ],
  fountain: [[[-176, -116], [-174, -112], [-182, -106], [-189, -101], [-193, -105]], [[-151, -132], [-148, -120], [-170, -112], [-173, -117], [-168, -121]], [[-185, -94], [-174, -101], [-168, -105], [-156, -110], [-146, -113], [-144, -100], [-153, -98], [-155, -105], [-165, -100], [-180, -91]], [[-157.5, -61.8], [-152, -63.6], [-151.6, -58.4], [-154.5, -58]]],
  north: [[[-190, -134], [-200, -128], [-196, -122], [-187, -128]], [[-166, -137], [-162, -131], [-171, -124], [-175, -131]], [[-144, -151], [-148, -162], [-163, -152], [-159, -146]], [[-115, -184], [-125, -178], [-119, -169], [-114, -171]]],
  play: [[[-77.4, -157], [-80, -142.5], [-84, -136.4], [-87, -132], [-72.5, -133], [-73.4, -145]], [[-131, -139.5], [-111.5, -149], [-109.6, -141.4], [-121, -138.8]], [[-145, -121.5], [-122, -127.8], [-98, -132.4], [-90, -138.6], [-88.6, -137.2], [-97, -130.4], [-122, -125.6], [-144.5, -119.6]]],
};
const VENTS = [[[-195.7, -121.8], [-185.5, -127.8], [-182.7, -124.1], [-193.4, -117.1]], [[-177.6, -133.4], [-167.4, -140.4], [-165.1, -137.1], [-174.8, -130.1]], [[-158.7, -144.4], [-145.9, -153.4], [-143.3, -150], [-156.3, -141.4]]];
const FIELD = [[-271, -92], [-262, -74], [-250, -53], [-239, -31], [-230.5, -8], [-226.5, 7], [-216, 8.5], [-206.5, -6.5], [-203, -9], [-167, -33], [-164.5, -16], [-196, 33], [-176, 26], [-160, 20.5], [-122, 16], [-120.5, -6], [-128, -10], [-131.5, -14], [-137, -60], [-139, -98], [-128, -99], [-128, -117], [-88, -127.5], [-81, -140], [-78.5, -160], [-91, -163], [-111, -186], [-128, -181], [-204, -129], [-268, -89]];
const TERRACE = [[-181.5, -90.5], [-168.3, -98.6], [-154.9, -104.2], [-153, -98], [-143.3, -98.7], [-142.3, -87.9], [-145.6, -84.6], [-146, -78.1], [-148.4, -73.5], [-152.1, -67.9], [-152, -63.6], [-157, -62]];
const HUB = [-227.3, -82.5];

let leafy = null;
class Foliage {
  constructor(k) { this.k = k; this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  bush(x, z, r, y, h, dice, bloom) {
    const { k } = this, cards = k.lod ? 3 : k.mobile ? 5 : 9, turn = dice() * 6.283, tone = [1.5 + dice() * .9, 1.55 + dice() * .8, 1.3 + dice() * .6], slot = dice() * 3 | 0;
    for (let q = 0; q < cards; q++) {
      const a = turn + q * 2.4, lean = q % 3 ? .55 + dice() * .5 : .12, c = Math.cos(a), s = Math.sin(a), L = h * (1.15 + dice() * .5), W = r * (.62 + dice() * .3), bx = x + c * r * .18, bz = z + s * r * .18, base = this.p.length / 3, shade = .62 + dice() * .38;
      for (const [i, j] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) {
        const o = Math.sin(lean) * L * j, px = bx + c * o - s * i * W, pz = bz + s * o + c * i * W, l = shade * (j ? 1.05 : .55);
        this.p.push(px, y + .15 - .03 + Math.cos(lean) * L * j, pz); this.n.push(c * .35, .9, s * .35); this.u.push((slot % 2 + (i + 1) / 2 * .98 + .01) / 2, ((slot < 2 ? 1 : 0) + j * .98 + .01) / 2); this.c.push(tone[0] * l, tone[1] * l, tone[2] * l);
      }
      this.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    if (!bloom || k.lod) return;
    const tip = BLOOMS[dice() * 5 | 0];
    for (let i = 0; i < (k.mobile ? 5 : 12); i++) { const a = dice() * 6.283, q = r * Math.sqrt(dice()) * .8, px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q, y0 = y + h * (.75 + dice() * .2), y1 = y0 + .14 + dice() * .12, w = .022, c = Math.cos(a * 3) * w, s = Math.sin(a * 3) * w; for (const e of [1, -1]) k.poly([[px - c * e, y0, pz - s * e], [px + c * e, y0, pz + s * e], [px, y1, pz]], tip, 0, [-s * e, .02, c * e]); }
  }
  done() {
    if (!this.i.length) return; const { k } = this, T = k.T, g = new T.BufferGeometry(), set = (n, a, s) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s));
    set('position', this.p, 3); set('normal', this.n, 3); set('uv', this.u, 2); set('color', this.c, 3); g.setIndex(this.i); g.computeBoundingSphere();
    leafy ||= new T.MeshStandardMaterial({ map: foliageAtlas(T), alphaTest: .3, side: T.DoubleSide, vertexColors: true, roughness: .8 });
    const m = new T.Mesh(g, leafy); m.name = 'plaza-planting'; m.receiveShadow = true; k.extras.push(m);
  }
}
function planter(k, grow, ring, r, { h = .45, dense = .32, most = 60 } = {}) {
  k.cap(ring, h - .07, mulch, SURF.GRAVEL);
  if (k.lod > 1) return;
  const t = tidy(ring), q = inset(t, .36), n = t.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = t[i], b = t[j], o = [a[1] - b[1], 0, b[0] - a[0]], P = (p, y) => [p[0], y, p[1]];
    k.poly([P(a, 0), P(b, 0), P(b, h), P(a, h)], granite, SURF.GRANITE, o); k.poly([P(a, h), P(b, h), P(q[j], h), P(q[i], h)], '#bab4a9', SURF.GRANITE, UP); k.poly([P(q[i], h - .1), P(q[j], h - .1), P(q[j], h), P(q[i], h)], granite, 0, [-o[0], 0, -o[2]]);
  }
  const xs = t.map(p => p[0]), zs = t.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), want = Math.min(most, Math.abs(area(t)) * dense) * (k.mobile ? .45 : 1) * (k.lod ? .4 : 1);
  for (let made = 0, go = 0; made < want && go < want * 9; go++) {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!inside([x, z], inset(t, .75))) continue;
    const bloom = made % 3 === 0, s = (bloom ? .4 : .5) + r() * .5; made++;
    grow.bush(x, z, s * (k.lod ? 1.5 : 1.1), h - .1, s * .7 + r() * .22, r, bloom);
  }
}
function wallLine(k, pts, { w = .55, h = .48, colour = granite, teakTop = false } = {}) {
  for (let i = 0; i < pts.length - 1; i++) {
    const f = front(pts[i], pts[i + 1]), n = Math.max(1, Math.round(f.L / (k.lod ? 12 : 2.4)));
    for (let q = 0; q < n; q++) slab(k, f, f.L * q / n + (k.lod ? 0 : .012), f.L * (q + 1) / n - (k.lod ? 0 : .012), -w / 2, w / 2, 0, h, q % 3 ? colour : '#b5afa4', { finish: SURF.GRANITE });
    if (teakTop && k.lod === 0) for (let s = .4; s + 3 < f.L; s += 3.6) for (let q = 0; q < 3; q++) slab(k, f, s, s + 3, -.24 + q * .17, -.1 + q * .17, h + .02, h + .07, teak);
  }
}
function bench(k, x, z, rot, L = 2.4) {
  const c = Math.cos(rot), s = Math.sin(rot);
  if (k.lod) return k.box(x, z, L, .6, .2, .46, teak, { rot });
  for (let q = 0; q < 4; q++) { const d = -.24 + q * .16; k.box(x - s * d, z + c * d, L, .13, .41, .46, teak, { rot, bottom: true }); }
  for (const e of [-1, 1]) k.box(x + c * e * L * .4, z + s * e * L * .4, .08, .56, 0, .41, '#4d5052', { rot, metal: true });
}
function lamp(k, x, z, bulbs, h = 8.4) {
  k.cyl(x, z, .1, .065, 0, h, black, { seg: 8, metal: true }); k.cyl(x, z, .2, .2, 0, .12, black, { seg: 8, metal: true });
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4, y = h - .5 - (i % 2) * .75, p = [x + Math.cos(a) * .34, z + Math.sin(a) * .34]; if (!k.lod) { beam(k, [x, y, z], [p[0], y, p[1]], .05, black, { metal: true }); k.cyl(p[0], p[1], .12, .09, y - .2, y + .12, black, { seg: 8, metal: true }); } bulbs.push([p[0], y - .23, p[1], '#ffe2b8']); }
}
function bollards(k, a, b, every, { h = .8, r = .11, colour = '#5b5148' } = {}) { if (k.lod > 1) return; const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / every); for (let i = 0; i <= n; i += k.lod ? 2 : 1) { const p = mix(a, b, i / n); k.cyl(p[0], p[1], r, r * .85, 0, h, colour, { seg: 8, finish: SURF.GRANITE }); } }
const disc = (k, c, r0, r1, y, colour, finish, n = 40) => { const a = circle(c[0], c[1], r1, n); if (!r0) return k.cap(a, y, colour, finish); const b = circle(c[0], c[1], r0, n); for (let i = 0; i < n; i++) { const j = (i + 1) % n; k.poly([[a[i][0], y, a[i][1]], [a[j][0], y, a[j][1]], [b[j][0], y, b[j][1]], [b[i][0], y, b[i][1]]], colour, finish, UP); } };
const bay = (c, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
function rows(ring, dir, every, first) {
  const m = [-dir[1], dir[0]], s = ring.map(p => p[0] * m[0] + p[1] * m[1]), out = [];
  for (let h = Math.ceil(Math.min(...s) / every) * every + first; h < Math.max(...s); h += every) {
    const hit = []; ring.forEach((p, i) => { const j = (i + 1) % ring.length; if ((s[i] < h) !== (s[j] < h)) hit.push(mix(p, ring[j], (h - s[i]) / (s[j] - s[i]))); });
    hit.sort((a, b) => (a[0] - b[0]) * dir[0] + (a[1] - b[1]) * dir[1]); for (let q = 0; q + 1 < hit.length; q += 2) out.push([hit[q], hit[q + 1]]);
  }
  return out;
}
const strip = (k, a, b, w, y, c, finish = SURF.GRANITE) => { const f = front(a, b), P = (s, d) => xyz(f, s, d, y); k.poly([P(0, -w / 2), P(f.L, -w / 2), P(f.L, w / 2), P(0, w / 2)], c, finish, UP); };

function fieldAndCircle(k, home, world) {
  const mid = k.lod < 2, near = k.lod === 0, bulbs = [], r = rng(1968), S = new Signs(k), grow = new Foliage(k);
  if (world) lawnCuts.set('cityhall-plaza', { world, inside: (x, z) => x < -66 && x > -275 && z > -190 && z < 25 && inside([x, z], FIELD) });
  k.cap(FIELD, .035, brick, SURF.PAVING);
  if (mid) for (let i = 0; i < 6; i++) strip(k, FIELD[i], FIELD[i + 1], .5, .05, granite);
  const J = [[-302, -138], [-268.5, -88.5], [-203.5, -129], [-209, -137], [-216.2, -134.3], [-241.5, -172.6], [-262, -196]];
  k.cap(J, .05, '#cfc6b4', SURF.CONCRETE); if (mid) for (const d of [[.838, -.545], [.545, .838]]) for (const [a, b] of rows(J, d, 6.1, 1.2)) strip(k, a, b, .55, .062, '#6f6862');
  if (mid) { strip(k, [-270, -86.6], [-203.5, -128], 2.4, .07, graniteDark); for (const [a, b] of [[[-205, -57], [-160, -40]], [[-199, -83], [-161, -55]], [[-199, -70], [-168, -52]]]) strip(k, a, b, .16, .05, '#cbbfb0'); }
  disc(k, HUB, 0, 17, .06, pale, SURF.GRAVEL, mid ? 48 : 20); disc(k, HUB, 7.9, 8.9, .075, graniteDark, SURF.GRANITE, mid ? 48 : 20); if (mid) { disc(k, HUB, 0, .9, .078, graniteDark, SURF.GRANITE, 16); disc(k, HUB, 16.6, 17.3, .08, granite, SURF.GRANITE, 48); }
  k.cap([[-210.5, -88], [-200.2, -86.6], [-217, -57.5], [-224, -60], [-220.5, -67.6], [-213.5, -73.5]], .065, '#b9b8b2', SURF.GRANITE); k.cap([[-242, -104.5], [-237.2, -107.8], [-232.5, -100.5], [-236.8, -97]], .068, '#b9b8b2', SURF.GRANITE);
  BEDS.west.forEach((b, i) => planter(k, grow, b, r, { h: i === 6 ? .6 : .45, most: 46 })); grow.done(); 
  if (mid) {
    wallLine(k, bay(HUB, 17.6, 152, 208, 7), { w: .7, h: .45, colour: pale }); wallLine(k, bay(HUB, 16.7, 154, 206, 7), { w: .7, h: .25, colour: pale }); wallLine(k, bay(HUB, 17.4, 82, 141, 7), { w: .7, h: .45, colour: pale }); wallLine(k, bay(HUB, 16.5, 84, 139, 7), { w: .7, h: .25, colour: pale });
    for (const [a, b] of [[[-270, -85.6], [-261, -71.5]], [[-255.4, -62.6], [-246.6, -48.9]], [[-244.8, -46], [-236, -32.4]], [[-233.6, -28.6], [-226.4, -17.4]]]) wallLine(k, [a, b], { w: .7, h: .5, teakTop: true });
    const f = front([-233.6, -28.6], [-226.4, -17.4]); slab(k, f, 1.2, 8.6, .36, .62, 0, .95, '#b5afa4', { finish: SURF.GRANITE }); S.words(facing(f, 4.9, .52, .63), 'fira', 'BOSTON CITY HALL', { h: .46, w: 6.9, depth: .03, col: '#2a2a2b', lit: .1 });
    wallLine(k, [[-221.3, -43.8], [-222.6, -36], [-223.4, -27], [-223.6, -17.4]], { w: .8, h: .5, teakTop: true }); for (let i = 0; i < 3; i++) wallLine(k, [[-227 + i * .3, -54 + i * .7], [-220.8 + i * .2, -52.6 + i * .7]], { w: .6, h: .45 - i * .14, colour: '#bdb7ac' });
    for (const [x, z, a] of [[-260.2, -86, 1], [-261.8, -77.6, 1], [-244.2, -50.9, 1], [-240.8, -46, 1], [-232.4, -44.1, 1], [-230.8, -30.6, 1]]) bench(k, x, z, a, 2.6);
    for (const a of [20, 45, 235, 262, 290, 318]) bench(k, HUB[0] + Math.cos(a / 57.3) * 13.2, HUB[1] + Math.sin(a / 57.3) * 13.2, a / 57.3 + 1.57, 2.4);
    bollards(k, [-247.5, -40], [-239.8, -13], 1.35, { h: .95, r: .07, colour: black });
    for (const p of [[-243.6, -92.3], [-239.5, -61], [-222.4, -57.6], [-208.5, -103], [-236, -40], [-228, -24], [-206, -60], [-265, -90]]) lamp(k, p[0], p[1], bulbs);
  }
  k.cap([[-212.6, -36], [-209, -39.4], [-167, -33], [-190, -18], [-200.5, -23.8], [-211, -30]], .055, '#c4b3a3', SURF.PAVING); k.cap([[-167, -32.6], [-164.6, -16], [-197, 33], [-208, 41], [-226, 24], [-206.6, -6.4], [-205, -9]], .06, '#8f908d', SURF.GRANITE);
  if (mid) {
    for (const o of [[[-211.1, -32.6], [-208, -34.6], [-202.3, -31.2], [-186.2, -20.6]], [[-210.8, -27.8], [-208.2, -29.4], [-199.9, -24.2], [-190.2, -17.6]]]) for (let i = 0; i < 3; i++) wallLine(k, o.slice(2).map(p => [p[0] + i * .42, p[1] - i * .66]), { w: .74, h: .45 - i * .15, colour: '#bab4a9' }), i || wallLine(k, o.slice(0, 3), { w: .5, h: .6 });
    wallLine(k, [[-212.3, -35.4], [-211, -27], [-209.8, -12.6]], { w: .5, h: .6 }); wallLine(k, [[-166.9, -33.2], [-189.6, -18.2]], { w: .4, h: .75, colour: '#5c5d5c' });
    wallLine(k, [[-165.4, -7.8], [-162.6, 7.6], [-167, 12.6], [-177.4, 19.4]], { w: .8, h: .45 });
    for (const p of [[-208.5, -38.3], [-197, -36.2], [-185.5, -34], [-174, -32.2], [-165.6, -5.6], [-172, 13], [-187, 27]]) lamp(k, p[0], p[1], bulbs);
    if (near) for (const [x, z, a] of [[-203, -36, .1], [-194, -33, .6], [-184, -29, .6]]) bench(k, x, z, a);
  }
  S.done(); if (mid) { k.bulbs(bulbs, .1, 2.8); nightOnly(k); }
}

function fountain(k) {
  const mid = k.lod < 2, near = k.lod === 0, r = rng(77), bulbs = [], a = [-168.6, -103.6], b = [-150.4, -71.2], f = front(a, b), grow = new Foliage(k);
  k.cap(TERRACE, .06, pale, SURF.GRAVEL); BEDS.fountain.forEach((q, i) => planter(k, grow, q, r, { most: 60, h: .45 })); grow.done(); 
  strip(k, a, b, 2.6, .08, graniteDark); strip(k, a, b, 1.5, .1, '#46565c', 0);
  if (!mid) return;
  for (let s = 1.2, i = 0; s < f.L - 1; s += 1.55, i++) { const d = [-.75, .7, -.2, .85, -.9][i % 5], w = .8 + r() * .7; slab(k, f, s, s + w, d - .42, d + .42, 0, .18 + (i % 3) * .16, i % 2 ? '#8d8983' : '#a39d95', { finish: SURF.GRANITE }); }
  if (near) for (let s = 2; s < f.L; s += 4.2) { const c = f.at(s, .1); for (let q = 0; q < 3; q++) k.cyl(c[0], c[1], .13 - q * .03, .1 - q * .03, .1 + q * .2, .34 + q * .22, '#e9f1f3', { seg: 7 }); }
  for (let i = 0; i < 3; i++) wallLine(k, [[-176.8 + i * .5, -84 - i * .5], [-155.8 + i * .5, -63.4 - i * .5]], { w: .72, h: .45 - i * .14, colour: '#bab4a9' });
  wallLine(k, [[-193.8, -104.4], [-184.4, -94.2], [-179, -88]], { w: .8, h: .5 });
  for (const [x, z, a] of [[-172, -92, .9], [-166, -85, .9], [-160, -78, .9], [-157, -98, 1.1], [-152, -88, 1.1], [-147.5, -92, 1.4]]) bench(k, x, z, a);
  if (near) for (const [x, z] of [[-170, -87], [-163, -80], [-158, -73], [-153, -94], [-150, -82]]) { k.cyl(x, z, .42, .42, .7, .74, '#d9792f', { seg: 12, metal: true }); k.cyl(x, z, .035, .035, .05, .7, steel, { seg: 6, metal: true }); for (const d of [-.8, .8]) { k.box(x + d, z, .42, .42, .42, .46, '#d9792f'); k.box(x + d * 1.24, z, .05, .42, .46, .86, '#d9792f'); k.cyl(x + d, z, .03, .16, .05, .42, steel, { seg: 6, metal: true, cap: false }); } }
  for (const p of [[-172, -84], [-158.5, -92.5], [-163.5, -73.5], [-147.6, -104], [-188, -100]]) lamp(k, p[0], p[1], bulbs);
  k.bulbs(bulbs, .1, 2.8); nightOnly(k);
}

function northTerrace(k) {
  const mid = k.lod < 2, near = k.lod === 0, r = rng(5), bulbs = [], grow = new Foliage(k);
  BEDS.north.forEach(q => planter(k, grow, q, r, { most: 34, h: .5 })); grow.done(); 
  VENTS.forEach(v => { k.prism(v, 0, .62, { wall: granite, finish: SURF.GRANITE, blank: true }, '#4c5a62'); if (!mid) return; const [a, b, c, d] = v, n = near ? 13 : 5; for (let i = 0; i <= n; i++) { const p = mix(a, b, i / n), q = mix(d, c, i / n); beam(k, [p[0], .68, p[1]], [q[0], .68, q[1]], .13, '#7e8d95', { metal: true }); } });
  if (!mid) return;
  wallLine(k, [[-192.6, -104.8], [-175.8, -115.6], [-153.6, -130.2]], { w: .7, h: .5 }); wallLine(k, [[-148.6, -133.6], [-130, -146.4], [-107.6, -162]], { w: .7, h: .6 });
  bollards(k, [-203.5, -132.4], [-125, -184.4], 2.05, { h: .55, r: .24, colour: '#8c7a5e' });
  if (near) { const d = [.82, -.57]; for (let i = 0; i < 26; i++) { const t = i / 25, p = mix([-171, -115.5], [-150, -129.5], t), o = (i % 3 - 1) * 1.7; k.box(p[0] - d[1] * o, p[1] + d[0] * o, 1.2 + r(), .42, .3, .62 + r() * .2, '#bab4a9', { rot: -.6, finish: SURF.GRANITE }); } }
  for (const [x, z, a] of [[-190, -113, -.6], [-180, -119.6, -.6], [-160, -133.4, -.6], [-150, -140, -.6], [-140, -147, -.6], [-128, -155, -.6], [-131, -170, -.6], [-151, -166, -.6], [-172, -148, -.6]]) bench(k, x, z, a);
  for (const p of [[-196, -112], [-180, -139.5], [-162, -127], [-146, -139], [-153, -164], [-133, -152], [-122, -160.5], [-130, -178]]) lamp(k, p[0], p[1], bulbs);
  k.bulbs(bulbs, .1, 2.8); nightOnly(k);
}

function tube(k, pts, r, colour) {
  const n = k.lod ? 6 : 12, R = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = b.map((v, q) => v - a[q]), l = Math.hypot(...d), t = d.map(v => v / l), h = Math.hypot(t[0], t[2]) || 1, u = [-t[2] / h, 0, t[0] / h], w = [t[1] * u[2], t[2] * u[0] - t[0] * u[2], -t[1] * u[0]];
    return Array.from({ length: n }, (_, q) => { const g = q / n * 6.283, c = Math.cos(g), s = Math.sin(g), m = [0, 1, 2].map(z => u[z] * c + w[z] * s); return { p: p.map((v, z) => v + m[z] * r), m }; });
  });
  for (let i = 0; i < R.length - 1; i++) for (let q = 0; q < n; q++) { const e = (q + 1) % n, A = R[i][q], B = R[i][e]; k.poly([A.p, B.p, R[i + 1][e].p, R[i + 1][q].p], colour, 0, [0, 1, 2].map(z => A.m[z] + B.m[z]), true); }
}
function sail(k, P, colour) {
  const n = k.lod ? 2 : 6, at = (u, v) => [0, 1, 2].map(q => (P[0][q] * (1 - u) + P[1][q] * u) * (1 - v) + (P[3][q] * (1 - u) + P[2][q] * u) * v - (q === 1 ? .9 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI) : 0)), pull = t => t;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = [at(i / n, j / n), at((i + 1) / n, j / n), at((i + 1) / n, (j + 1) / n), at(i / n, (j + 1) / n)].map(pull), e = [0, 1, 2].map(z => q[2][z] - q[0][z]), g = [0, 1, 2].map(z => q[3][z] - q[1][z]); let m = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]; if (m[1] < 0) m = m.map(v => -v); k.poly(q, colour, 0, m); k.poly(q.slice().reverse(), '#5e8ca3', 0, m.map(v => -v)); }
}
const PLAY = [[-117, -153.4], [-104, -162.4], [-92, -163.4], [-83, -163.4], [-81.4, -157], [-84.4, -148.6], [-89.4, -140.8], [-95.4, -135.4], [-104, -132], [-128, -127], [-130, -133.4], [-120, -138.2], [-109.2, -140.6], [-111, -149.8]];
const HILL = Array.from({ length: 7 }, (_, i) => i);
function play(k) {
  const mid = k.lod < 2, near = k.lod === 0, r = rng(12), bulbs = [], grow = new Foliage(k), turn = -.122, C = Math.cos(turn), Sn = Math.sin(turn), O = [-98.6, -157.4], w = (u, v) => [O[0] + u * C - v * Sn, O[1] + u * Sn + v * C];
  k.cap(PLAY, .075, rubber, SURF.MEMBRANE); BEDS.play.forEach(q => planter(k, grow, q, r, { most: 60, h: .45 })); grow.done(); 
  if (mid) { const band = [[-112, -140.6], [-104, -142.4], [-97.4, -146.6], [-93, -152.4], [-90.6, -160]]; for (let i = 0; i < 4; i++) strip(k, band[i], band[i + 1], 1.1, .09, '#d5c3a8', SURF.MEMBRANE); }
  HILL.forEach(i => { const c = w(0, -(i * 1 + 7.2) / 2 - .1); k.box(c[0], c[1], 13 - i * .35, 7.2 - i * 1, i * .45, (i + 1) * .45, i % 2 ? '#a59f96' : '#948e86', { rot: turn, finish: SURF.GRANITE }); });
  const post = (x, z, h, lean = 0) => k.cyl(x, z, .17, .14, 0, h, steel, { seg: 10, metal: true });
  const A = [-103.6, 6.9, -153.2], B = [-95.2, 7.9, -161.4], D = [-90.6, 6.4, -160.2], E = [-94.2, 4.7, -150.6], F = [-97.2, 5.6, -146.6];
  sail(k, [A, B, D, E], '#79b0c8'); sail(k, [[-104.2, 5.9, -152.2], [-99, 5.3, -151.4], E, F], '#6fa6bf'); for (const p of [A, B, D, E, F]) post(p[0], p[2], p[1] + .5);
  const tx = -109.4, tz = -153.4; for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) k.box(tx + a, tz + b, .4, .4, 0, 7.8, '#b5afa6', { rot: turn });
  for (const [y0, y1, c] of [[2.6, 5, orange], [5.1, 7.7, blue]]) { k.box(tx, tz, 2.9, 2.9, y0 - .12, y0, '#8d8a85', { rot: turn, bottom: true }); const n = near ? 9 : 3; for (let i = 0; i <= n; i++) for (const [a, b] of [[i / n * 3 - 1.5, -1.5], [i / n * 3 - 1.5, 1.5], [-1.5, i / n * 3 - 1.5], [1.5, i / n * 3 - 1.5]]) k.box(tx + a, tz + b, near ? .16 : .5, near ? .16 : .5, y0, y1 + (i % 3) * .16, c, { rot: turn }); }
  const T = Array.from({ length: near ? 19 : 8 }, (_, i, n = near ? 18 : 7) => { const t = i / n, g = 2.3 - t * 3.9; return [-107.2 + Math.sin(t * 3.1) * 2.6 + t * 2.6, 5.5 - t * 4.9 - Math.sin(t * 3.14) * .35, -153.4 - Math.sin(t * 2.4) * 3 + t * 6.2]; });
  tube(k, T, .52, steel);
  if (!mid) return;
  for (const u of [-3.2, .2, 3.4]) { const f = front(w(u - .55, 0), w(u + .55, 0)), top = 3.3; for (let s = 0; s < 1; s++) { const P = (a, d, y) => xyz(f, a, d, y); k.poly([P(0, .9, .12), P(1.1, .9, .12), P(1.1, -6.6, top), P(0, -6.6, top)], '#c4c8c8', 0, [f.n[0] * .42, .9, f.n[1] * .42], true); for (const a of [0, 1.1]) beam(k, P(a, .9, .26), P(a, -6.6, top + .16), .12, '#b3b0a8'); } }
  const cx = -103.4, cz = -146.4, q = [[-2.2, -1.9], [2.2, -1.9], [2.2, 1.9], [-2.2, 1.9]].map(([a, b]) => [cx + a * C - b * Sn, cz + a * Sn + b * C]);
  q.forEach((p, i) => { const e = q[(i + 1) % 4]; for (const y of [.1, 3.1]) beam(k, [p[0], y, p[1]], [e[0], y, e[1]], .2, blue); beam(k, [p[0], 0, p[1]], [p[0], 3.2, p[1]], .2, blue); if (near) { for (let t = .1; t < 1; t += .1) { const m = mix(p, e, t); beam(k, [m[0], .1, m[1]], [m[0], 3.1, m[1]], .025, '#2a4f73'); } for (let y = .5; y < 3; y += .4) beam(k, [p[0], y, p[1]], [e[0], y, e[1]], .025, '#2a4f73'); } });
  k.box(cx, cz, 2.4, 2, .1, 1.5, blue, { rot: turn }); k.box(cx + .4, cz - .3, 1.3, 1.2, 1.5, 2.5, '#c9bba9', { rot: turn });
  for (const [x, z, s, t] of [[-93.6, -145.2, 2.6, .35], [-107.8, -148.8, 1.7, -.5]]) { const g = tidy([[-s / 2, -s / 2], [s / 2, -s / 2], [s / 2, s / 2], [-s / 2, s / 2]].map(([a, b]) => [x + a * Math.cos(t) - b * Math.sin(t), z + a * Math.sin(t) + b * Math.cos(t)])), hi = [s * .42, s * .42, s * .95, s * .95], P = (i, y) => [g[i][0], y, g[i][1]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.poly([P(i, 0), P(j, 0), P(j, hi[j]), P(i, hi[i])], '#c9b7a2', SURF.CONCRETE, [g[i][1] - g[j][1], 0, g[j][0] - g[i][0]]); } const u = [(g[1][0] - g[2][0]) / s, (g[1][1] - g[2][1]) / s], up = [u[0] * .53, 1, u[1] * .53]; k.poly([0, 1, 2, 3].map(i => P(i, hi[i])), blue, 0, up); const m = [x, s * .685 + .02, z]; if (near) k.poly(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, dx = Math.cos(a) * s * .23, dz = Math.sin(a) * s * .23; return [m[0] + dx, m[1] - (dx * u[0] + dz * u[1]) * .53, m[2] + dz]; }), '#e6ddd0', 0, up); }
  k.cyl(-86.8, -156.2, .16, .16, 0, .45, steel, { seg: 8, metal: true }); k.cyl(-86.8, -156.2, 1.1, 1.15, .42, .56, blue, { seg: 22 });
  k.cyl(-90.5, -150, .06, .06, 0, 2.9, steel, { seg: 6, metal: true }); for (let i = 0; i < 6; i++) { const a = i * 1.047; beam(k, [-90.5, 2.7, -150], [-90.5 + Math.cos(a) * 1.1, 2.5, -150 + Math.sin(a) * 1.1], .05, steel, { metal: true }); }
  const M = near ? 34 : 12; for (let i = 0; i < M; i++) { const t = (i + .5) / M, c = mix([-126.6, -129.6], [-108.6, -133], t), o = ((i * 7) % 5) * .95 - 2.2, h = .3 + Math.max(0, 1.7 - Math.abs(o + 1.8) * .55) * (.55 + r() * .45); k.box(c[0] + .18 * o, c[1] + o, 1.3 + r() * 1.3, 1.1 + r() * .9, 0, h, ['#cfc7b8', '#bdb5a6', '#d8d1c4'][i % 3], { rot: turn + (r() - .5) * .3, finish: SURF.CONCRETE }); }
  for (const [x, z] of [[-113, -127.6], [-119, -126.8]]) k.cap(circle(x, z, 2, 14, 1), .1, '#7fa0a8'); if (near) for (const [x, z] of [[-113, -127.6], [-118.6, -126.8], [-111.6, -128]]) for (let i = 0; i < 3; i++) k.cyl(x, z, .1 - i * .025, .08 - i * .025, .1 + i * .28, .4 + i * .3, '#e9f1f3', { seg: 7 });
  if (near) for (const [x, z, a, h] of [[-122.4, -131.6, .5, 1.5], [-116.4, -132.6, 1.2, 1.7]]) { beam(k, [x, .3, z], [x + Math.cos(a) * 1.8, h + .4, z + Math.sin(a) * 1.8], .24, steel, { metal: true }); k.cyl(x + Math.cos(a) * 1.9, z + Math.sin(a) * 1.9, .62, .62, h + .2, h + .34, steel, { seg: 14, metal: true }); }
  for (const [x, z] of [[-97.4, -138.6], [-94.6, -141.6], [-103.2, -137.4], [-101, -136.4], [-129, -129.4], [-133, -127.4], [-125.4, -125.4], [-95, -140]]) k.box(x, z, .8, .8, 0, .55, '#d0c8ba', { rot: r() * 1.5, finish: SURF.CONCRETE });
  const arc = [[-82.2, -159], [-85.2, -149.6], [-90, -141.8], [-95.8, -136.2], [-104, -132.8]]; wallLine(k, arc, { w: .7, h: .48, teakTop: true });
  for (const p of [[-88, -164], [-83.4, -147], [-106, -129.6], [-118, -150], [-128, -141]]) lamp(k, p[0], p[1], bulbs, 7.4);
  k.bulbs(bulbs, .1, 2.8); nightOnly(k);
}

const JFK = [[-101.8, -209.2], [-127.7, -247.1], [-241.5, -172.6], [-216.2, -134.3]], COURT = [[-157, -190.5], [-165.8, -203.8], [-197.6, -182.6], [-188.8, -169.4]];
function jfk(k) {
  const mid = k.lod < 2, near = k.lod === 0, wall = '#c0bbb0', out = tidy(JFK), court = tidy(COURT), H = 19.2, spec = { wall, finish: SURF.CONCRETE, glass: '#28333b', refl: .38, bay: 1.6, floor: 3.75, win: [.84, .56], recess: .3, bars: [0, 0] };
  out.forEach((a, i) => {
    const b = out[(i + 1) % 4], f = front(a, b), n = Math.round(f.L / 6.4), m = f.L / n;
    k.wall(f.at(0, -1.2), f.at(f.L, -1.2), 0, 4.2, { wall: '#8d8a84', finish: SURF.CONCRETE, glass: '#33424a', refl: .32, bay: m / 4, floor: 4.2, win: [.92, .84], recess: .12, bars: [0, 1], seed: i });
    k.wall(a, b, 4.2, H, { ...spec, bay: m / 4, seed: i + 4 }); k.poly([xyz(f, 0, 0, 4.2), xyz(f, f.L, 0, 4.2), xyz(f, f.L, -1.3, 4.2), xyz(f, 0, -1.3, 4.2)], '#a29d94', 0, [0, -1, 0]); k.wall(a, b, H, H + 1, wall);
    if (!mid) return;
    for (let q = 0; q <= n; q++) { const s = Math.min(f.L - .4, Math.max(.4, q * m)); slab(k, f, s - .4, s + .4, -.05, .42, 0, H + 1.7, '#cbc6bb', { finish: SURF.CONCRETE }); if (near) slab(k, f, s - .4, s + .4, -1.2, -.05, 0, 4.2, '#aaa59b', { finish: SURF.CONCRETE }); }
    for (let y = 0; y < 5; y++) k.sweep([a, b], 4.2 + y * 3.75, [[0, -.32], [.26, -.32], [.26, .3], [0, .42]], '#cbc6bb', { finish: SURF.CONCRETE, closed: false });
    if (near && !k.mobile) for (let y = 0; y < 4; y++) for (let q = 0; q < n * 4; q++) if (q % 4) { const s = q * m / 4; k.poly([xyz(f, s - .07, .13, 5 + y * 3.75), xyz(f, s + .07, .13, 5 + y * 3.75), xyz(f, s + .07, .13, 7.5 + y * 3.75), xyz(f, s - .07, .13, 7.5 + y * 3.75)], '#d2cdc2', 0, [f.n[0], 0, f.n[1]]); }
  });
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, near4 = p => court.reduce((m, c) => Math.hypot(c[0] - p[0], c[1] - p[1]) < Math.hypot(m[0] - p[0], m[1] - p[1]) ? c : m); k.poly([out[i], out[j], near4(out[j]), near4(out[i])].map(p => [p[0], H + .3, p[1]]), '#d6d5cf', SURF.MEMBRANE, UP); k.wall(court[j], court[i], 0, H + .8, { ...spec, floor: 4 }); }
  for (const r of [[[-166.1, -210.4], [-137.2, -229.3], [-122.4, -207], [-151.3, -188]], [[-203.9, -185.7], [-224.4, -172.2], [-209.6, -149.9], [-189.1, -163.3]]]) k.prism(r, H, H + 3.8, { wall: '#aaa69d', finish: SURF.CONCRETE, blank: true }, { floor: '#dad9d3', wall: '#aaa69d', height: .4, thick: .3 });
  for (const r of [[[-217.2, -188.5], [-210.8, -192.7], [-212.4, -195.3], [-218.9, -191]], [[-147.6, -179.2], [-141, -183.5], [-139.4, -181], [-145.9, -176.7]]]) k.prism(r, 3.4, 4.4, '#b5b0a6', '#b5b0a6');
  const link = [[-232.3, -158.7], [-228, -152.1], [-239.6, -144.5], [-244, -151.1]]; k.prism(link, 6.7, 11.2, { wall: '#8d8a84', glass: '#3c4c55', refl: .5, bay: 1.7, floor: 4.5, win: [.93, .8], recess: .06, bars: [0, 0] }, '#7f7d78'); k.cap(link, 6.7, '#8d8a84', 0, true);
}

const ROOM = [[-93, -168.4], [-95, -185.9], [-111.1, -184], [-109.1, -166.6]];
function pavilion(k) {
  const mid = k.lod < 2, near = k.lod === 0, f = front(ROOM[0], ROOM[1]), L = f.L, stone = '#3b3c3e', G = new Glasshouse(k, 1), T = k.T, wood = ['#b98450', '#c69361', '#a97544'], y = s => 4.3 + .5 * s / L, bulbs = [];
  const P = (s, d, h) => xyz(f, s, d, h), n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], neg = v => v.map(q => -q);
  for (const [i, j] of [[1, 2], [2, 3], [3, 0]]) k.wall(ROOM[i], ROOM[j], 0, 5.6, { wall: stone, finish: SURF.GRANITE, blank: true });
  slab(k, f, 0, .8, -2, .02, 0, 5.6, stone, { finish: SURF.GRANITE }); slab(k, f, L - .8, L, -2, .02, 0, 5.6, stone, { finish: SURF.GRANITE }); k.poly([P(.8, .02, y(0)), P(L - .8, .02, y(L)), P(L - .8, .02, 5.6), P(.8, .02, 5.6)], stone, SURF.GRANITE, n);
  const N = near ? 34 : mid ? 10 : 1; for (let i = 0; i < N; i++) { const a = .8 + (L - 1.6) * i / N, b = .8 + (L - 1.6) * (i + 1) / N - (mid ? .02 : 0); k.poly([P(a, .02, y(a)), P(b, .02, y(b)), P(b, -2, y(b) - .5), P(a, -2, y(a) - .5)], wood[i % 3], 0, [n[0] * .2, -1, n[2] * .2]); }
  for (const [s, v] of [[.8, u], [L - .8, neg(u)]]) k.poly([P(s, .02, 0), P(s, -2, 0), P(s, -2, y(s)), P(s, .02, y(s))], wood[1], 0, v);
  const warm = rgb(T, '#b57a3c'), floor = rgb(T, '#8c8780'); G.room([P(.8, -9, .1), P(L - .8, -9, .1), P(L - .8, -9, 4.2), P(.8, -9, 4.2)], warm); G.room([P(.8, -2, .1), P(L - .8, -2, .1), P(L - .8, -9, .1), P(.8, -9, .1)], floor); G.room([P(.8, -2, 4.2), P(L - .8, -2, 4.2), P(L - .8, -9, 4.2), P(.8, -9, 4.2)], rgb(T, '#d3a45f')); for (const s of [.8, L - .8]) G.room([P(s, -2, .1), P(s, -9, .1), P(s, -9, 4.2), P(s, -2, 4.2)], rgb(T, '#c8975b'));
  G.pane([P(.8, -2, .1), P(L - .8, -2, .1), P(L - .8, -2, y(L) - .5), P(.8, -2, y(0) - .5)], 'clear');
  if (near) for (let s = 1.4; s < L - 1; s += .42) G.room([P(s, -8.95, .1), P(s + .1, -8.95, .1), P(s + .1, -8.95, 4.2), P(s, -8.95, 4.2)], rgb(T, '#8f5c2a'));
  if (mid) { for (let i = 0; i <= 8; i++) { const s = .8 + (L - 1.6) * i / 8; slab(k, f, s - .05, s + .05, -2.08, -1.94, 0, y(s) - .5, black, { metal: true }); } slab(k, f, .8, L - .8, -2.08, -1.94, 2.45, 2.54, black, { metal: true }); }
  k.cap(ROOM, 5.6, '#9b8f86', SURF.PAVING);
  if (mid) {
    const r = tidy(ROOM); r.forEach((a, i) => { const b = r[(i + 1) % 4], q = front(a, b); beam(k, xyz(q, .1, -.12, 6.7), xyz(q, q.L - .1, -.12, 6.7), .07, black, { metal: true }); const m = Math.round(q.L / (near ? .16 : 1.6)); for (let j = 0; j <= m; j++) beam(k, xyz(q, .1 + (q.L - .2) * j / m, -.12, 5.6), xyz(q, .1 + (q.L - .2) * j / m, -.12, 6.7), j % 10 ? .025 : .06, black, { metal: true }); });
    for (const [d, a, b, h] of [[3.4, 0, 9, .5], [3.4, 11.5, 17, .5], [6.2, 2, 14, .42], [8.4, 5, 17.4, .36]]) wallLine(k, [f.at(a, d), f.at(b, d)], { w: .95, h, colour: '#8a8781' });
    for (let s = 1.6; s < L - 1; s += 1.6) bulbs.push([...P(s, -.9, y(s) - .32), '#ffd494']); k.bulbs(bulbs, .08, 2.6); nightOnly(k);
  }
  k.cap([f.at(-3, 0), f.at(L + 2, 0), f.at(L + 2, 9.6), f.at(-3, 9.6)], .06, '#a7a39c', SURF.GRANITE); G.finish();
}

const HALL = [[-223.5, 22], [-206.5, -4.8], [-193.6, 3.2], [-210.7, 29.9]], NAVE = [[-213.6, 34.5], [-206.6, 38.9], [-183.7, 2.5], [-190.5, -1.7]];
const tee = (c, W, H) => { c.fillStyle = '#17181a'; c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(W / 2, H / 2, W * .455, 0, 7); c.fill(); c.fillStyle = '#17181a'; c.fillRect(W * .2, H * .28, W * .6, H * .15); c.fillRect(W * .42, H * .28, W * .16, H * .52); };
function headhouse(k) {
  const mid = k.lod < 2, near = k.lod === 0, G = new Glasshouse(k, 1.1), S = new Signs(k), T = k.T, dark = '#3a3b3d', white = '#e8ebea', bulbs = [];
  const h = tidy(HALL), o = inset(h, -1.1), faces = h.map((a, i) => front(a, h[(i + 1) % 4]));
  k.cap(o, 3.75, '#e9e6de', 0, true); k.prism(o, 3.75, 4.35, '#c9cccb', '#dfe0dd'); if (mid) k.sweep(o, 3.75, [[0, 0], [.05, 0], [.05, .12], [0, .12]], '#8d9192', { metal: true });
  const floor = rgb(T, '#9a9a96'), wallC = rgb(T, '#d9dcda'), sign = rgb(T, '#ece9e0');
  G.rooms.poly(h.map(p => [p[0], .1, p[1]]).reverse(), floor); G.rooms.poly(h.map(p => [p[0], 3.72, p[1]]), sign);
  faces.forEach((f, i) => { const inner = Math.abs((f.a[0] + f.b[0]) / 2 + 202.1) < 1.6 && Math.abs((f.a[1] + f.b[1]) / 2 - 16.5) < 1.6; if (inner) { const P = (s, y) => xyz(f, s, -3.4, y); G.room([P(0, .1), P(f.L, .1), P(f.L, 3.7), P(0, 3.7)], rgb(T, '#5b5d60')); return; }
    G.pane([xyz(f, 0, 0, .1), xyz(f, f.L, 0, .1), xyz(f, f.L, 0, 3.75), xyz(f, 0, 0, 3.75)], 'clear'); const n = Math.round(f.L / 1.9); if (mid) for (let q = 0; q <= n; q++) slab(k, f, Math.min(f.L - .08, f.L * q / n), Math.min(f.L, f.L * q / n + .08), -.06, .07, 0, 3.75, q % 3 ? '#a6abab' : '#7d8283', { metal: true });
    if (mid) { slab(k, f, 0, f.L, -.06, .07, 2.45, 2.55, '#a6abab', { metal: true }); slab(k, f, f.L / 2 - 4.2, f.L / 2 + 4.2, .1, .2, 2.72, 3.4, black); S.board(facing(f, f.L / 2, 3.06, .22), 8.2, .62, (c, W, H) => { c.fillStyle = '#17181a'; c.fillRect(0, 0, W, H); paint(c, 'fira', 'GOVERNMENT CENTER', W * .4, H * .5, H * .4, W * .62, '#ffffff'); c.fillStyle = '#1f8a4c'; c.fillRect(W * .74, H * .2, W * .11, H * .6); c.fillStyle = '#1f5fa8'; c.fillRect(W * .87, H * .2, W * .11, H * .6); }, { lit: .9 }); } });
  if (near) for (const [t, u] of [[.3, .3], [.3, .55], [.65, .35]]) { const p = mix(mix(h[0], h[1], t), mix(h[3], h[2], t), u); G.crate(p[0], p[1], 2.6, .5, .1, 1.3, wallC, { rot: 1 }); }
  const dc = front([-210.7, 29.9], [-193.6, 3.2]), side = dc.n[0] < 0 ? 1 : -1; slab(k, dc, 0, dc.L, side * .1 - 1.7 * -side - 1.7, side * .1 - 1.7 * -side + 1.7, 0, 6.4, dark, { finish: SURF.GRANITE });
  const [E, F, Q, H] = NAVE, tall = 12.6, low = 4.9, lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t], up = (p, y) => [p[0], y, p[2]], roof = t => tall + (low - tall) * t, n = mid ? 20 : 1;
  k.cap(NAVE, .07, '#5f6062', SURF.GRANITE);
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, a = lerp(E, H, t0), b = lerp(E, H, t1), c = lerp(F, Q, t0), d = lerp(F, Q, t1); G.pane([up(a, .1), up(b, .1), up(b, roof(t1)), up(a, roof(t0))], 'roof'); G.pane([up(c, .1), up(d, .1), up(d, roof(t1)), up(c, roof(t0))], 'roof'); G.pane([up(a, roof(t0)), up(b, roof(t1)), up(d, roof(t1)), up(c, roof(t0))], 'roof'); }
  for (const [p, q, y] of [[E, F, tall], [Q, H, low]]) G.pane([[p[0], .1, p[1]], [q[0], .1, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]], 'roof');
  if (mid) {
    for (let i = 0; i <= n; i++) { const t = i / n, a = lerp(E, H, t), c = lerp(F, Q, t), y = roof(t), big = i % 4 === 0, w = big ? .2 : .06, col = big ? white : '#93a0a3'; for (const p of [a, c]) beam(k, up(p, 0), up(p, y), w, col, { metal: !big }); beam(k, up(a, y), up(c, y), w, col, { metal: !big }); if (big && i < n && near) { const b = lerp(E, H, (i + 4) / n), d = lerp(F, Q, (i + 4) / n), y2 = roof((i + 4) / n); beam(k, up(a, y - .1), up(d, y2 - .1), .08, white); beam(k, up(c, 0), up(d, y2), .1, white); } }
    for (const [p, q] of [[E, H], [F, Q]]) for (let y = 2.5; y < tall; y += 2.5) { const t = Math.min(1, (tall - y) / (tall - low)), e = lerp(p, q, t); beam(k, [p[0], y, p[1]], [e[0], y, e[2]], .06, '#93a0a3', { metal: true }); }
    for (const [p, q] of [[E, F]]) { for (let y = 2.5; y <= tall; y += 2.52) beam(k, [p[0], y, p[1]], [q[0], y, q[1]], .07, '#93a0a3', { metal: true }); for (const t of [.25, .5, .75]) { const m = mix(p, q, t); beam(k, [m[0], 0, m[1]], [m[0], tall, m[1]], .06, '#93a0a3', { metal: true }); } }
    for (const [t, c] of [[.28, '#6f7274'], [.62, '#8f8d88']]) { const a = mix(E, F, t), b = mix(H, Q, t), p = mix(a, b, .25), q = mix(a, b, .92); beam(k, [p[0], .3, p[1]], [q[0], 3.4, q[1]], 1, c, { ends: true }); for (const e of [-.7, .7]) beam(k, [p[0] + e, 1.4, p[1] + e * .6], [q[0] + e, 4.4, q[1] + e * .6], .09, black, { metal: true }); }
    for (let i = 0; i < 10; i++) { const t = (i + .5) / 10, p = mix(mix(E, H, t), mix(F, Q, t), .5); bulbs.push([p[0], roof(t) - .35, p[1], '#bfe3ff']); } const a = mix(HALL[0], HALL[3], .5), b = mix(HALL[1], HALL[2], .5); for (let i = 0; i < 12; i++) { const p = mix(a, b, (i + .5) / 12); bulbs.push([p[0], 3.68, p[1], '#fff3da']); }
    const at = [-229, 15.5]; k.cyl(at[0], at[1], .08, .08, 0, 4.3, black, { seg: 8, metal: true }); k.cyl(at[0], at[1], .22, .22, 0, .15, black, { seg: 10, metal: true }); for (const e of [1, -1]) S.board({ o: [at[0] - .8 * e * .07, 4.9, at[1] + .6 * e * .07], r: [.6 * e, .8 * e], n: [-.8 * e, .6 * e] }, 1.4, 1.4, tee, { lit: .9 });
    const f = front(E, F); S.board(facing(f, f.L / 2, 9.6, .1), 2, 2, tee, { lit: .9 }); k.bulbs(bulbs, .11, 2.4); nightOnly(k);
  }
  G.finish(); S.done();
}

const thick = (pts, w = .35) => { const a = pts.map((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(0, i - 1)], d = [q[0] - o[0], q[1] - o[1]], l = Math.hypot(...d); return [-d[1] / l * w, d[0] / l * w]; }); return [...pts.map((p, i) => [p[0] + a[i][0], p[1] + a[i][1]]), ...pts.map((p, i) => [p[0] - a[i][0], p[1] - a[i][1]]).reverse()]; };
const bare = (name, outline, walls, build, height = 9) => ({ name, home: 'civic', bare: true, open: true, ghost: true, height, outline: [outline], walls: walls.map(r => [...r, r[0]]), error: [.1, .6, 2.4], build });
export const cityhallPlaza = [
  bare('City Hall Plaza', [[-268, -108], [-205, -108], [-196, 24], [-232, 14]], [...BEDS.west, thick(bay(HUB, 17.3, 152, 208, 7), .7), thick(bay(HUB, 17.1, 82, 141, 7), .7), thick([[-255.4, -62.6], [-246.6, -48.9]]), thick([[-244.8, -46], [-236, -32.4]]), thick([[-233.6, -28.6], [-226.4, -17.4]]), thick([[-221.3, -43.8], [-222.6, -36], [-223.6, -17.4]]), thick([[-212.3, -35.4], [-209.8, -12.6]]), thick([[-202.3, -31.2], [-186.2, -20.6]]), thick([[-166.9, -33.2], [-189.6, -18.2]])], fieldAndCircle),
  bare('City Hall Plaza fountain terrace', TERRACE, [...BEDS.fountain, thick([[-176.8, -84], [-155.8, -63.4]], .5)], fountain),
  bare('City Hall Plaza north terrace', [[-200, -128], [-192, -105], [-110, -163], [-116, -184]], [...BEDS.north, ...VENTS, thick([[-192.6, -104.8], [-153.6, -130.2]]), thick([[-148.6, -133.6], [-107.6, -162]])], northTerrace),
  bare('City Hall Plaza play area', PLAY, [...BEDS.play, [[-111, -155], [-107.8, -155], [-107.8, -151.8], [-111, -151.8]], [[-105.6, -148.4], [-101.2, -148.4], [-101.2, -144.4], [-105.6, -144.4]], [[-127, -132.6], [-109, -136], [-108, -130.6], [-126.4, -127.2]], [[-105.4, -164.8], [-92.4, -166.2], [-91.6, -159], [-104.6, -157.4]]], play),
  { name: 'JFK Federal Building, low wing', home: 'civic', wide: true, ghost: true, height: 23, outline: [JFK, [[-217.2, -188.5], [-210.8, -192.7], [-212.4, -195.3], [-218.9, -191]], [[-147.6, -179.2], [-141, -183.5], [-139.4, -181], [-145.9, -176.7]], [[-232.3, -158.7], [-228, -152.1], [-239.6, -144.5], [-244, -151.1]]], walls: [[...JFK, JFK[0]]], open: true, error: [.12, .7, 3], build: jfk },
  { name: 'City Hall Plaza civic pavilion', home: 'civic', wide: true, ghost: true, height: 6.7, outline: [ROOM], error: [.1, .6, 2.4], build: pavilion },
  { name: 'Government Center station', home: 'civic', wide: true, ghost: true, height: 12.6, outline: [[[-206.6, 38.9], [-213.6, 34.5], [-210.7, 29.9], [-223.5, 22], [-206.5, -4.8], [-193.6, 3.2], [-190.5, -1.7], [-183.7, 2.5]]], error: [.1, .6, 2.4], build: headhouse },
];

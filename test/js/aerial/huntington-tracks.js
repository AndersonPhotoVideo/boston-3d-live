import { share, makers } from './shared.js';
import { SURF, rng } from './kit.js';
import { frame, quad, slab, tone } from './cambridge-parts.js';
import { acorn, bench, shrub } from './park-parts.js';
import { hole } from '../crest.js';
import { along, mid, dip, INBOUND, OUTBOUND, SIDING, SWITCHES, NORTH_EDGE, SOUTH_EDGE, BEDS, WALLS, MOUTH, TOP, DEPTH, STOPS, MASTS, SPANS, FENCES, BED } from './huntington-plan.js';
import { bar as beam, rail } from './west-parts.js';

const UP = [0, 1, 0], BALLAST = '#564e45', TIE = '#64503f', STEEL = '#c4c0b8', RUST = '#6d4d3a', WEED = '#85884f', PALE = '#cfc6b4', BLACK = '#212527', MAROON = '#4c2723', GAUGE = .7175, WIRE = 5.35;
const clip = (a, b, x0, x1) => [Math.max(a, x0), Math.min(b, x1)];
const cuts = (a, b, step) => { const n = Math.max(1, Math.ceil((b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
const span = (k, a, b, fine = 4) => cuts(a, b, k.lod > 1 ? 30 : k.lod ? 12 : fine);

function strip(k, xs, lo, hi, y, colour, finish = 0) {
  const C = tone(k, colour), h = typeof y === 'function' ? y : () => y;
  for (let i = 1; i < xs.length; i++) { const a = xs[i - 1], b = xs[i]; if (hi(a) - lo(a) < .12 && hi(b) - lo(b) < .12) continue; quad(k, [[a, h(a), lo(a)], [b, h(b), lo(b)], [b, h(b), hi(b)], [a, h(a), hi(a)]], [C], UP, finish); }
}
function side(k, xs, z, y0, y1, colour, way, finish = 0, lo = .7) {
  const A = tone(k, colour, lo), B = tone(k, colour); const h = v => typeof v === 'function' ? v : () => v, p = h(y0), q = h(y1);
  for (let i = 1; i < xs.length; i++) { const a = xs[i - 1], b = xs[i]; quad(k, [[a, p(a), z(a)], [b, p(b), z(b)], [b, q(b), z(b)], [a, q(a), z(a)]], [A, A, B, B], [0, 0, way], finish); }
}
const wallOf = (k, xs, z, w, y0, y1, colour, finish = 0, cap = colour) => { side(k, xs, x => z(x) - w / 2, y0, y1, colour, -1, finish); side(k, xs, x => z(x) + w / 2, y0, y1, colour, 1, finish); strip(k, xs, x => z(x) - w / 2, x => z(x) + w / 2, y1, cap, finish); };
const ends = (k, x, z, w, y0, y1, colour, way, finish = 0) => quad(k, [[x, y0, z - w / 2], [x, y0, z + w / 2], [x, y1, z + w / 2], [x, y1, z - w / 2]], [tone(k, colour, .7), tone(k, colour, .7), tone(k, colour), tone(k, colour)], [way, 0, 0], finish);

function rails(k, line, a, b, base) {
  if (b - a < .2) return;
  const xs = span(k, a, b, 6).concat(line.map(p => p[0]).filter(x => x > a && x < b)).sort((p, q) => p - q);
  for (const o of [-GAUGE, GAUGE]) {
    const z = x => along(line, x) + o, top = x => base(x) + .085;
    strip(k, xs, x => z(x) - .036, x => z(x) + .036, top, STEEL, SURF.IRON); if (k.lod) continue;
    side(k, xs, x => z(x) - .036, base, top, RUST, -1); side(k, xs, x => z(x) + .036, base, top, RUST, 1); strip(k, xs, x => z(x) - .07, x => z(x) + .07, x => base(x) + .022, RUST);
  }
}
function ties(k, line, a, b, base) {
  if (k.lod) return;
  const R = rng(Math.round(a * 7) + 3), step = k.mobile ? .8 : .62;
  for (let x = a + .4; x < b - .3; x += step) {
    const z = along(line, x), y = base(x), t = (R() - .5) * .05, e = 1.27 + (R() - .5) * .08, m = .78 + R() * .36, C = tone(k, TIE, m), D = tone(k, TIE, m * .5);
    quad(k, [[x - .115 + t, y, z - e], [x + .115 + t, y, z - e], [x + .115 - t, y, z + e], [x - .115 - t, y, z + e]], [C], UP);
    for (const s of [-1, 1]) quad(k, [[x + s * .115 + t, y - .05, z - e], [x + s * .115 - t, y - .05, z + e], [x + s * .115 - t, y, z + e], [x + s * .115 + t, y, z - e]], [D], [s, 0, 0]);
  }
}
function weeds(k, lo, hi, a, b, y, seed, thick = 1) {
  if (k.lod) return;
  const R = rng(seed), g = k.batches.body, put = (x, h, z, c) => g.v([x, h + .15, z], [0, .9, .3], x, z, c, 0), tint = ['#7f8f45', '#98965a', '#6b7d3c', '#a89b62'];
  for (let x = a; x < b; x += (k.mobile ? .5 : .3) / thick) {
    const w = hi(x) - lo(x); if (w < .25) continue;
    const z = lo(x) + w * (.08 + R() * .84), tall = .16 + R() * R() * .5, n = k.mobile ? 6 : 9, c = tint[Math.floor(R() * 4)], A = tone(k, c, .5), B = tone(k, c, 1.15);
    for (let i = 0; i < n; i++) { const q = i * 2.4 + R(), d = .03 + R() * .1, s = Math.cos(q), t = Math.sin(q), h = tall * (.6 + R() * .5), f = h * (.25 + R() * .4), v = [-t * .018, s * .018]; g.tri(put(x + s * d - v[0], y, z + t * d - v[1], A), put(x + s * d + v[0], y, z + t * d + v[1], A), put(x + s * (d + f), y + h, z + t * (d + f), B), [(i % 2 ? 1 : -1) * s, .3, (i % 2 ? 1 : -1) * t]); }
    if (tall > .42 && R() < .5) { const h = tall * 1.25, e = '#8f92c9'; beam(k, [x, y, z], [x + .05, y + h, z + .03], .012, '#77803f'); k.cyl(x + .05, z + .03, .035, .05, y + h - .03, y + h, e, { seg: 5 }); }
  }
}

let crushed = null;
function gravel(T) {
  if (crushed) return crushed;
  const size = 512, cv = document.createElement('canvas'), R = rng(77), c = (cv.width = cv.height = size, cv.getContext('2d')), tint = [[126, 117, 105], [98, 92, 85], [146, 137, 124], [82, 78, 74], [113, 99, 84], [136, 131, 124]]; c.fillStyle = '#2f2a26'; c.fillRect(0, 0, size, size);
  for (let i = 0; i < 2300; i++) {
    const x = R() * size, y = R() * size, r = 5 + R() * 7, a = R() * 6.3, m = 5 + Math.floor(R() * 3), q = tint[Math.floor(R() * 6)], e = .78 + R() * .34, P = Array.from({ length: m }, (_, j) => { const t = a + j * 6.283 / m, d = r * (.72 + R() * .4); return [Math.cos(t) * d, Math.sin(t) * d * .82]; });
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      if (x + ox < -14 || x + ox > size + 14 || y + oy < -14 || y + oy > size + 14) continue;
      const draw = (dx, dy, k, f) => { c.beginPath(); P.forEach(([u, v], j) => c[j ? 'lineTo' : 'moveTo'](x + ox + dx + u * k, y + oy + dy + v * k)); c.closePath(); c.fillStyle = f; c.fill(); }, rgb = l => `rgb(${q.map(v => Math.round(Math.min(255, v * e * l))).join()})`;
      draw(1.6, 2, 1.06, 'rgba(18,15,13,.75)'); draw(0, 0, 1, rgb(.82)); draw(-.9, -1.1, .74, rgb(1.08));
    }
  }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  return crushed = share(new T.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.6, roughness: .96, metalness: 0 }), 'gravel');
}
makers.set('gravel', gravel);
function stones(k, xs, lo, hi, y) {
  const B = k.ballast ||= { p: [], u: [], i: [] };
  for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1], n = B.p.length / 3; for (const [x, z] of [[a, lo(a)], [b, lo(b)], [b, hi(b)], [a, hi(a)]]) { B.p.push(x, (typeof y === 'function' ? y(x) : y) + .15, z); B.u.push(x / 1.7, z / 1.7); } B.i.push(n, n + 2, n + 1, n, n + 3, n + 2); }
}
export function ballast(k) {
  const B = k.ballast; if (!B) return; const { T } = k, g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(B.p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(B.u, 2)); g.setIndex(B.i); g.computeBoundingSphere();
  const m = new T.Mesh(g, gravel(T)); m.receiveShadow = true; m.name = 'huntington-ballast'; k.extras.push(m);
}
const lowN = x => along(INBOUND, x) - 1.72, lowS = x => Math.max(along(OUTBOUND, x), x > 389 && x < 492 ? along(SIDING, x) : -9) + 1.72;
const kerbN = x => along(NORTH_EDGE, x) + .34, kerbS = x => along(SOUTH_EDGE, x) - .34;
const flat = () => .045;

export function trackbed(k, x0, x1) {
  for (const [p, q] of BEDS) {
    const [a, b] = clip(p, Math.min(q, TOP), x0, x1); if (b <= a) continue;
    const xs = span(k, a, b);
    (k.lod ? strip : stones)(k, xs, x => Math.max(lowN(x), kerbN(x)), x => Math.min(lowS(x), kerbS(x)), .03, BALLAST, SURF.GRAVEL);
    const parts = []; let from = a; for (const s of STOPS) { const [u, v] = clip(s.x0, s.x1, a, b); if (v > u) { if (u > from) parts.push([from, u]); from = v; } } if (b > from) parts.push([from, b]);
    for (const [u, v] of parts) {
      const t = span(k, u, v); strip(k, t, kerbN, lowN, .05, WEED, SURF.GRASS); strip(k, t, lowS, kerbS, .05, WEED, SURF.GRASS);
      weeds(k, kerbN, lowN, u + .5, v - .5, .05, 11 + Math.round(u)); weeds(k, lowS, kerbS, u + .5, v - .5, .05, 17 + Math.round(u)); weeds(k, x => mid(x) - .3, x => mid(x) + .3, u + 1, v - 1, .03, 23 + Math.round(u), .5);
    }
    for (const L of [INBOUND, OUTBOUND]) { ties(k, L, a + 3, b - (q > TOP ? 0 : 3), flat); rails(k, L, a + 3, b - (q > TOP ? 0 : 3), flat); }
    for (const e of [p, q]) if (q <= TOP || e === p) if (e >= x0 && e < x1) apron(k, e, e === p ? -1 : 1);
  }
  for (const L of [SIDING, ...SWITCHES]) { const [a, b] = clip(L[0][0], L[L.length - 1][0], x0, x1); if (b > a) { rails(k, L, a, b, flat); if (L === SIDING) ties(k, L, a + 8, b - 8, flat); } }
  for (let i = 1; i < BEDS.length; i++) { const [a, b] = clip(BEDS[i - 1][1] + 1.7, BEDS[i][0] - 1.7, x0, x1); if (b > a) for (const L of [INBOUND, OUTBOUND]) flush(k, L, a, b, () => -.128); }
  for (const x of [161.5, 680.5]) if (x >= x0 && x < x1) { const xs = cuts(x - 1.6, x + 1.6, 1.6); strip(k, xs, kerbN, kerbS, .137, '#9b9890', SURF.CONCRETE); for (const s of [-1, 1]) { const C = tone(k, '#9b9890', .6); quad(k, [[x + s * 1.6, .03, kerbN(x)], [x + s * 1.6, .03, kerbS(x)], [x + s * 1.6, .137, kerbS(x)], [x + s * 1.6, .137, kerbN(x)]], [C], [s, 0, 0]); } for (const L of [INBOUND, OUTBOUND]) flush(k, L, x - 1.6, x + 1.6, () => .139); }
}
function flush(k, L, a, b, y) {
  const xs = span(k, a, b, 4);
  for (const o of [-GAUGE, GAUGE]) { strip(k, xs, x => along(L, x) + o - .035, x => along(L, x) + o + .035, x => y(x) + .012, STEEL, SURF.IRON); strip(k, xs, x => along(L, x) + o - Math.sign(o) * .09 - .05, x => along(L, x) + o - Math.sign(o) * .09 + .05, x => y(x) + .006, '#2b2a28'); }
}
function apron(k, e, s) {
  const y = x => { const t = (x - e) * s; return t < -3 ? .13 : t < .5 ? .13 - (t + 3) / 3.5 * .09 : .04 - (t - .5) / 1.3 * .17; }, xs = [-3.1, -1.4, .5, 1.15, 1.8].map(d => e + d * s).sort((a, b) => a - b);
  strip(k, xs, x => along(INBOUND, x) - 1.55, x => along(OUTBOUND, x) + 1.55, y, '#98958d', SURF.CONCRETE); for (const L of [INBOUND, OUTBOUND]) flush(k, L, xs[0], xs[xs.length - 1], y);
}

export function fences(k, x0, x1) {
  for (const [p, q] of FENCES) { const [a, b] = clip(p, q, x0, x1); if (b - a < 1) continue; const xs = cuts(a, b, 12); for (let i = 1; i < xs.length; i++) rail(k, frame([xs[i - 1], mid(xs[i - 1])], [xs[i], mid(xs[i])]), 0, Math.hypot(xs[i] - xs[i - 1], mid(xs[i]) - mid(xs[i - 1])), 0, 1.16, { colour: BLACK, y: .03, every: 2.4, bars: .15 }); }
}

export function wires(k, x0, x1) {
  const w = k.lod ? .05 : .028, run = (L, a, b, h = WIRE) => beam(k, [a, h, along(L, a)], [b, h, along(L, b)], w, '#1c1e20');
  for (const x of MASTS) if (x >= x0 && x < x1) {
    const z = mid(x), n = along(INBOUND, x), s = along(OUTBOUND, x), h = 7.1; k.cyl(x, z, .15, .1, 0, h, BLACK, { seg: 8, finish: SURF.IRON }); if (k.lod > 1) continue; k.cyl(x, z, .24, .2, 0, .3, BLACK, { seg: 8, finish: SURF.IRON });
    beam(k, [x, h - .55, n - .5], [x, h - .55, s + .5], .075, BLACK); for (const t of [n, s]) { beam(k, [x, h - .1, z], [x, h - .52, t], .03, BLACK); beam(k, [x, h - .55, t], [x, WIRE, t], .045, '#7b4a33'); }
  }
  if (k.lod > 1) return;
  const all = [...MASTS, ...SPANS, MOUTH]; for (let i = 1; i < all.length; i++) { const a = all[i - 1], b = all[i]; if (a < x0 || a >= x1) continue; const h = x => x > TOP + 30 ? WIRE + dip(x) * 1.36 : WIRE; for (const L of [INBOUND, OUTBOUND]) beam(k, [a, h(a), along(L, a)], [b, h(b), along(L, b)], w, '#1c1e20'); }
  for (const x of SPANS) if (x >= x0 && x < x1) { const a = along(WALLS.north, x) - .3, b = along(WALLS.south, x) + .3, y = WIRE + (x > TOP + 30 ? dip(x) * 1.36 : 0); for (const z of [a, b]) { k.cyl(x, z, .15, .1, 0, 7.2, MAROON, { seg: 8, finish: SURF.IRON }); k.cyl(x, z, .2, .2, .0, .5, MAROON, { seg: 8, finish: SURF.IRON }); } beam(k, [x, 6.7, a], [x, 6.35, (a + b) / 2], .03, '#1c1e20'); beam(k, [x, 6.35, (a + b) / 2], [x, 6.7, b], .03, '#1c1e20'); for (const L of [INBOUND, OUTBOUND]) beam(k, [x, 6.45, along(L, x)], [x, y, along(L, x)], .025, '#1c1e20'); }
}

function shelter(k, F, s, c, L, way) {
  const a = c - L / 2, b = c + L / 2, back = way > 0 ? along(SOUTH_EDGE, c) - 1 : along(NORTH_EDGE, c) + 1, y0 = .2, h = y0 + 2.55, deep = 2.2, at = (x, d, y) => [x, y, back - way * d], n = Math.round(L / 4), C = s.frame, top = s.name === 'museum' ? '#3b4246' : '#3a3d3d';
  const arc = [[-.45, -.1], [.1, .12], [.9, .26], [1.7, .22], [deep, .02]], xs = cuts(a - .3, b + .3, L);
  for (let i = 1; i < arc.length; i++) { const [d0, e0] = arc[i - 1], [d1, e1] = arc[i], P = (u, o) => [at(a - .3, d0, h + e0 + o), at(b + .3, d0, h + e0 + o), at(b + .3, d1, h + e1 + o), at(a - .3, d1, h + e1 + o)], N = [0, d1 - d0, way * (e1 - e0)]; quad(k, P(0, .07), [tone(k, top)], N, SURF.MEMBRANE); quad(k, P(0, 0), [tone(k, top, .55)], N.map(v => -v)); for (const [x, e] of [[a - .3, -1], [b + .3, 1]]) quad(k, [at(x, d0, h + e0), at(x, d1, h + e1), at(x, d1, h + e1 + .07), at(x, d0, h + e0 + .07)], [tone(k, top, .8)], [e, 0, 0]); }
  quad(k, [at(a - .3, deep, h + .02), at(b + .3, deep, h + .02), at(b + .3, deep, h + .09), at(a - .3, deep, h + .09)], [tone(k, C)], [0, 0, -way]);
  for (let i = 0; i <= n; i++) { const x = a + L * i / n; beam(k, at(x, 0, y0), at(x, 0, h + .1), .1, C); if (k.lod > 1) continue; beam(k, at(x, 0, h - .35), at(x, 1.5, h + .2), .07, C); beam(k, at(x, -.4, h - .06), at(x, deep - .1, h + .02), .06, C); }
  if (k.lod > 1) return;
  for (const y of [y0 + .35, y0 + 2.2]) beam(k, at(a, 0, y), at(b, 0, y), .05, C);
  F.g?.pane([at(a, 0, y0 + .35), at(b, 0, y0 + .35), at(b, 0, y0 + 2.2), at(a, 0, y0 + 2.2)], 'clear');
  for (const x of [a + L * .3, a + L * .7]) bench(k, x, back - way * .75, [0, -way], { y: y0, w: 2.1, colour: '#8d8f8e' });
  if (!k.lod && F.s) { const f = way > 0 ? frame([b, back - .06], [a, back - .06]) : frame([a, back + .06], [b, back + .06]); slab(k, f, L * .5 - .5, L * .5 + .5, y0 + .7, y0 + 2.1, -.03, .03, '#2b2f31', { rear: true, finish: SURF.IRON }); F.s.on(f, 'map', L * .5, .045, y0 + 1.4, .88); }
  F.glow?.push([c - L * .25, h + .05, back - way, '#fff0d2', .2], [c + L * .25, h + .05, back - way, '#fff0d2', .2]);
}

export function stops(F, x0, x1) {
  const { k, glow } = F, near = !k.lod;
  for (const s of STOPS) {
    if (s.x0 < x0 || s.x0 >= x1) continue;
    for (const way of [-1, 1]) {
      const inner = x => along(way < 0 ? s.north : s.south, x), edge = way < 0 ? NORTH_EDGE : SOUTH_EDGE, outer = x => along(edge, x) - way * .3, lo = way < 0 ? outer : inner, hi = way < 0 ? inner : outer, xs = span(k, s.x0, s.x1), ramp = x => .2 - .17 * Math.max(0, 1 - Math.min(x - s.x0, s.x1 - x) / 2.2), pts = [s.x0, s.x0 + 2.2, ...xs.filter(x => x > s.x0 + 2.4 && x < s.x1 - 2.4), s.x1 - 2.2, s.x1];
      strip(k, pts, lo, hi, ramp, '#a8a69e', SURF.CONCRETE); side(k, pts, inner, -.01, ramp, '#b9b5aa', -way, SURF.CONCRETE, .6);
      const band = (a, b, y, c, f = 0) => strip(k, pts, x => Math.min(inner(x) + way * a, inner(x) + way * b), x => Math.max(inner(x) + way * a, inner(x) + way * b), x => ramp(x) + y, c, f);
      if (k.lod < 2) { band(.02, .1, .004, '#ece9df'); band(.1, .68, .006, '#d9a92c'); }
      const wall = [s.x0 + 1, ...pts.filter(x => x > s.x0 + 2 && x < s.x1 - 2), s.x1 - 1], z = x => along(edge, x) - way * .41;
      wallOf(k, wall, z, .2, 0, .72, '#c3bdb0', SURF.CONCRETE, '#d2ccbf'); ends(k, wall[0], z(wall[0]), .2, 0, .72, '#c3bdb0', -1); ends(k, wall[wall.length - 1], z(wall[wall.length - 1]), .2, 0, .72, '#c3bdb0', 1);
      if (k.lod < 2) for (let i = 1; i < wall.length; i++) { const p = [wall[i - 1], 1.12, z(wall[i - 1])], q = [wall[i], 1.12, z(wall[i])]; beam(k, p, q, .065, s.rail); if (near) { beam(k, [p[0], .92, p[2]], [q[0], .92, q[2]], .04, s.rail); beam(k, [q[0], .7, q[2]], q, .055, s.rail); } }
      if (near) for (let i = 1, t = cuts(s.x0 + 3, s.x1 - 3, 2.4); i < t.length; i++) { const x = t[i], A = tone(k, '#87857e'); quad(k, [[x - .012, ramp(x) + .003, lo(x)], [x + .012, ramp(x) + .003, lo(x)], [x + .012, ramp(x) + .003, hi(x)], [x - .012, ramp(x) + .003, hi(x)]], [A], UP); }
      for (const x of way < 0 ? s.signN : s.signS) { const zz = along(edge, x) - way * .78, f = frame([x - 1.25, zz], [x + 1.25, zz]); for (const d of [-1.15, 1.15]) beam(k, [x + d, .2, zz], [x + d, 2.75, zz], .075, BLACK); slab(k, f, .02, 2.48, 1.95, 2.72, -.035, .035, '#f1f2ee', { rear: true, finish: SURF.PAINT }); if (F.s) { F.s.on(f, s.name + (way < 0 ? 'In' : 'Out'), 1.25, .045, 2.335, 2.4); F.s.on(f, s.name + (way < 0 ? 'In' : 'Out'), 1.25, -.045, 2.335, 2.4, true); } else if (k.lod < 2) slab(k, f, .02, 2.48, 2.3, 2.72, -.04, .04, '#15704a', { rear: true, finish: SURF.PAINT }); }
      if (k.lod < 2) for (let i = 0, m = Math.round((s.x1 - s.x0) / 21); i < m; i++) { const x = s.x0 + 5 + (s.x1 - s.x0 - 10) * (i + (way < 0 ? .15 : .7)) / m; if (s.shelters.some(([c, L, w]) => w === way && Math.abs(c - x) < L / 2 + .5)) continue; acorn(k, x, along(edge, x) - way * .85, glow, { y: .19, h: 3.5 }); }
    }
    for (const [c, L, way] of s.shelters) shelter(k, F, s, c, L, way);
    if (!near) continue;
    for (const [x, way] of s.salt) { const z = along(way < 0 ? NORTH_EDGE : SOUTH_EDGE, x) - way * .95; k.box(x, z, 1.15, .62, .2, .78, '#d9b02c', { finish: SURF.PAINT }); k.box(x, z, 1.22, .7, .78, .88, '#c39a20', { finish: SURF.PAINT }); k.box(x + 2, z, .66, .66, .2, 1.28, '#2c3a33', { finish: SURF.PAINT }); k.box(x + 2, z, .7, .7, 1.28, 1.36, '#1f2925', { finish: SURF.PAINT }); k.box(x + 2, z - way * .34, .44, .06, .98, 1.12, '#101413', { finish: SURF.PAINT }); }
  }
}

export function portal(F) {
  const { k } = F, { north, south } = WALLS, N = x => along(north, x), S = x => along(south, x), xs = span(k, TOP, MOUTH, 6), far = k.lod > 1, pale = '#c9bfad';
  for (const [z, way] of [[N, -1], [S, 1]]) {
    const o = x => z(x) + way * .4, b = x => z(x) + way * .46; side(k, xs, b, 0, .22, pale, way, SURF.ASHLAR, .6); side(k, xs, o, .2, .98, pale, way, SURF.ASHLAR, .85); strip(k, xs, x => z(x) + way * .43 - .03, x => z(x) + way * .43 + .03, .22, pale);
    strip(k, xs, x => Math.min(z(x) - way * .05, z(x) + way * .46), x => Math.max(z(x) - way * .05, z(x) + way * .46), 1.1, PALE, SURF.LIMESTONE); side(k, xs, x => z(x) + way * .46, .98, 1.1, PALE, way); side(k, xs, x => z(x) - way * .05, .98, 1.1, PALE, -way);
    side(k, xs, z, far ? 0 : x => dip(x) - .1, .98, '#b5ac9c', -way, SURF.CONCRETE, .62);
    quad(k, [[TOP, 0, z(TOP)], [TOP, 0, z(TOP) + way * .46], [TOP, 1.1, z(TOP) + way * .46], [TOP, 1.1, z(TOP)]], [tone(k, pale, .8)], [-1, 0, 0], SURF.ASHLAR);
    if (k.lod < 2) for (let i = 1, t = cuts(TOP + .3, MOUTH, 12); i < t.length; i++) { const p = [t[i - 1], z(t[i - 1]) + way * .2], q = [t[i], z(t[i]) + way * .2], f = frame(p, q); rail(k, f, 0, f.L, 0, .92, { colour: BLACK, y: 1.1, every: 2.4, bars: .15 }); }
    if (!k.lod) for (let x = TOP + 8.5; x < MOUTH - 2; x += 8.6) { const c = tone(k, '#7d7466', .9); quad(k, [[x - .02, dip(x), z(x) - way * .006], [x + .02, dip(x), z(x) - way * .006], [x + .02, .97, z(x) - way * .006], [x - .02, .97, z(x) - way * .006]], [c], [0, 0, -way]); }
  }
  const a = N(MOUTH) - .46, b = S(MOUTH) + .46, face = (z0, z1, y0, y1, c, x = MOUTH, lo = .8, fin = SURF.CONCRETE) => quad(k, [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], [tone(k, c, lo), tone(k, c, lo), tone(k, c), tone(k, c)], [-1, 0, 0], fin);
  k.box(MOUTH + .25, (a + b) / 2, .5, b - a, 0, 1.1, pale, { finish: SURF.ASHLAR }); k.box(MOUTH + .25, (a + b) / 2, .62, b - a + .1, 1.1, 1.22, PALE, { finish: SURF.LIMESTONE });
  if (k.lod < 2) rail(k, frame([MOUTH + .25, a + .2], [MOUTH + .25, b - .2]), 0, b - a - .4, 0, .85, { colour: BLACK, y: 1.22, every: 2.4, bars: .15 });
  if (far) { strip(k, xs, N, S, .03, '#4a453e'); return; }
  (k.lod ? strip : stones)(k, xs, N, S, x => dip(x) - .03, '#4f4840', SURF.GRAVEL);
  for (const L of [INBOUND, OUTBOUND]) { ties(k, L, TOP, MOUTH + 4, x => dip(x) + .0); rails(k, L, TOP, MOUTH + 8, x => dip(x) + .01); }
  face(N(MOUTH), S(MOUTH), -.85, 0, '#b5ac9c', MOUTH); face(N(MOUTH), N(MOUTH) + .55, -DEPTH - .1, -.85, '#a79e8f'); face(S(MOUTH) - .55, S(MOUTH), -DEPTH - .1, -.85, '#a79e8f'); const m = mid(MOUTH); face(m - .28, m + .28, -DEPTH - .1, -.85, '#a79e8f');
  const t = [MOUTH, MOUTH + 5, MOUTH + 16], D = ['#4b463e', '#1c1a17', '#0a0a09'];
  for (let i = 1; i < 3; i++) for (const [P, n] of [[[[t[i - 1], -DEPTH - .05, N(MOUTH)], [t[i], -DEPTH - .05, N(MOUTH)], [t[i], -DEPTH - .05, S(MOUTH)], [t[i - 1], -DEPTH - .05, S(MOUTH)]], UP], [[[t[i - 1], -.85, N(MOUTH)], [t[i], -.85, N(MOUTH)], [t[i], -.85, S(MOUTH)], [t[i - 1], -.85, S(MOUTH)]], [0, -1, 0]], [[[t[i - 1], -DEPTH, N(MOUTH) + .5], [t[i], -DEPTH, N(MOUTH) + .5], [t[i], -.85, N(MOUTH) + .5], [t[i - 1], -.85, N(MOUTH) + .5]], [0, 0, 1]], [[[t[i - 1], -DEPTH, S(MOUTH) - .5], [t[i], -DEPTH, S(MOUTH) - .5], [t[i], -.85, S(MOUTH) - .5], [t[i - 1], -.85, S(MOUTH) - .5]], [0, 0, -1]]]) quad(k, P, [tone(k, D[i - 1]), tone(k, D[i]), tone(k, D[i]), tone(k, D[i - 1])], n);
  face(N(MOUTH), S(MOUTH), -DEPTH - .1, -.85, '#050505', t[2], 1, 0);
  const g = new k.T.BufferGeometry(), v = []; for (let i = 1; i < xs.length; i++) { const p = xs[i - 1], q = xs[i], A = [p, .17, N(p) - .02], B = [q, .17, N(q) - .02], C = [q, .17, S(q) + .02], E = [p, .17, S(p) + .02]; v.push(...A, ...C, ...B, ...A, ...E, ...C); }
  g.setAttribute('position', new k.T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new k.T.Float32BufferAttribute(v.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.computeBoundingSphere(); const h = hole(k.T)(g); h.name = 'Huntington portal'; k.extras.push(h);
}

export function garden(F) {
  const { k } = F, out = BED, n = out.length, c = out.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), BRICK = '#9a4a39', CAP = '#cdc5b6', turn = out.reduce((s, p, j) => { const q = out[(j + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;
  const dir = j => { const p = out[j % n], q = out[(j + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l * turn, -(q[0] - p[0]) / l * turn]; }, move = d => out.map((p, j) => { const a = dir(j + n - 1), b = dir(j), m = [a[0] + b[0], a[1] + b[1]], l = Math.max(.5, (m[0] * m[0] + m[1] * m[1]) / 2); return [p[0] + m[0] * d / l, p[1] + m[1] * d / l]; }), inner = move(-.34), lip = move(.05), back = move(-.39), post = move(-.17);
  for (let j = 0; j < n; j++) {
    const e = (j + 1) % n, N = [dir(j)[0], 0, dir(j)[1]], M = N.map(v => -v), A = tone(k, BRICK, .7), B = tone(k, BRICK), C = tone(k, CAP), V = (r, i, y) => [r[i][0], y, r[i][1]];
    quad(k, [V(out, j, 0), V(out, e, 0), V(out, e, .62), V(out, j, .62)], [A, A, B, B], N, SURF.BRICK); quad(k, [V(lip, j, .62), V(lip, e, .62), V(lip, e, .74), V(lip, j, .74)], [C], N, SURF.LIMESTONE); quad(k, [V(lip, j, .74), V(lip, e, .74), V(back, e, .74), V(back, j, .74)], [C], UP, SURF.LIMESTONE); quad(k, [V(back, j, .4), V(back, e, .4), V(back, e, .74), V(back, j, .74)], [tone(k, CAP, .7)], M);
    if (k.lod > 1) continue;
    beam(k, V(post, j, 1.2), V(post, e, 1.2), .05, BLACK); const l = Math.hypot(out[e][0] - out[j][0], out[e][1] - out[j][1]), m = Math.max(1, Math.round(l / 2.2)); for (let i = 0; i < m; i++) { const x = post[j][0] + (post[e][0] - post[j][0]) * i / m, z = post[j][1] + (post[e][1] - post[j][1]) * i / m; beam(k, [x, .72, z], [x, 1.2, z], .045, BLACK); }
  }
  k.cap(inner, .5, '#6f8a45', SURF.GRASS); if (k.lod) return;
  const inside = (x, z) => { let r = false; for (let i = 0, j = n - 1; i < n; j = i++) if ((inner[i][1] > z) !== (inner[j][1] > z) && x < (inner[j][0] - inner[i][0]) * (z - inner[i][1]) / (inner[j][1] - inner[i][1]) + inner[i][0]) r = !r; return r; }, R = rng(77);
  for (let i = 0; i < 260; i++) { const x = 834 + R() * 64, z = -11 + R() * 16; if (!inside(x, z) || x > 886) continue; const g = k.batches.body, t = tone(k, '#5f7a38', .6), q = tone(k, '#8ba553', 1.1); for (let j = 0; j < 4; j++) { const a = j * 1.9 + R(), s = Math.cos(a), u = Math.sin(a), h = .09 + R() * .09; g.tri(g.v([x - u * .015, .65, z + s * .015], UP, 0, 0, t, 0), g.v([x + u * .015, .65, z - s * .015], UP, 0, 0, t, 0), g.v([x + s * .07, .65 + h, z + u * .07], UP, 0, 0, q, 0), [s * (j % 2 ? 1 : -1), .3, u * (j % 2 ? 1 : -1)]); } }
  for (let i = 0; i < 15; i++) { const x = 886.5 + (i % 8) * 1.35 + R() * .4, z = along([[886, -6.6], [898, -10.2]], x) + (i > 7 ? .75 : -.65) + R() * .3; if (inside(x, z)) shrub(k, x, z, .52, .72, i % 3 ? '#4d6b3b' : '#5d7a41', { y: .48, seed: i, bloom: i % 2 ? '#d86f8b' : '#e8e2d4', leaves: 14 }); }
}

export function adPanel(F) { const { k } = F, x = 902.4, z = -11.6, f = frame([x + .55, z + .5], [x + .45, z - .9]); slab(k, f, 0, f.L, .18, 2.45, -.11, .11, BLACK, { rear: true, finish: SURF.IRON }); k.box(x + .5, z - .2, .5, 1.2, 0, .18, BLACK, { rot: f.rot + Math.PI / 2, finish: SURF.IRON }); if (F.s) { F.s.on(f, 'ad', f.L / 2, .125, 1.35, 1.16); F.s.on(f, 'ad', f.L / 2, -.125, 1.35, 1.16, true); } }

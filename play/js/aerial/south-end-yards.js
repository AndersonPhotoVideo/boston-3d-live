import { MAPS, convert, out } from './maps.js';
import { beam, rect, rng, SURF } from './kit.js';

const HOME = 'northeastern', N = MAPS[HOME], CELL = 75, DEEP = 9;
const WOOD = ['#7d6248', '#8c7f70', '#6a4f3a', '#94846e', '#5b5751'];
const LEAF = ['#47702f', '#5f8a3b', '#38602f', '#6f8f45'];
const iron = '#23282a';
const into = ([e, s]) => [(e - N.e) / N.k, s - N.s];

function room(world, x, z, o) {
  let d = .6;
  for (; d < DEEP; d += .8) {
    const px = x + o[0] * d, pz = z + o[1] * d;
    if (world.collide(px, pz, .25).hit) break;
    const r = world.nearestRoadPoint(px, pz);
    if (r && r.dist < r.width / 2 + .5) break;
  }
  return Math.min(d - .5, DEEP);
}
function lots(world, key, cell) {
  if (!world.southYards) {
    const front = new Set(world.facades.map(f => f.building + ':' + f.p0[0] + ',' + f.p0[1])), cells = world.southYards = new Map();
    for (const b of world.buildings) {
      if (b.isPart || b.minH > .2 || b.h < 8.5 || b.h > 24 || b.ring.length > 14) continue;
      const [e, s] = out(MAPS[key], ...b.c), id = Math.floor(e / CELL) + ',' + Math.floor(s / CELL);
      let size = 0;
      for (let i = 0; i < b.ring.length - 1; i++) size += (b.ring[i][0] * b.ring[i + 1][1] - b.ring[i + 1][0] * b.ring[i][1]) / 2;
      if (Math.abs(size) < 45 || Math.abs(size) > 330) continue;
      if (!cells.has(id)) cells.set(id, []);
      cells.get(id).push({ b, e, s, front });
    }
  }
  return world.southYards.get(cell) || [];
}
function yard(k, a, b, depth, seed, deckAt) {
  const r = rng(seed), x = b[0] - a[0], z = b[1] - a[1], w = Math.hypot(x, z), u = [x / w, z / w], n = [-u[1], u[0]], rot = Math.atan2(u[1], u[0]);
  const at = (s, d) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d];
  const slab = (s0, s1, d0, d1, y0, y1, c, f = 0) => k.box(...at((s0 + s1) / 2, (d0 + d1) / 2), s1 - s0, d1 - d0, y0, y1, c, { rot, finish: f });
  const floor = (s0, s1, d0, d1, y, c, f = 0) => k.cap([at(s0, d0), at(s1, d0), at(s1, d1), at(s0, d1)], y, c, f);
  const dice = r(), kind = dice < .42 ? 'patio' : dice < .76 ? 'garden' : 'park', wood = WOOD[Math.floor(r() * WOOD.length)], brick = r() < .35;
  floor(.05, w - .05, .05, depth, .03, kind === 'patio' ? '#8d5a47' : kind === 'garden' ? '#4f6d36' : '#6b6a66', kind === 'patio' ? SURF.BRICK : kind === 'garden' ? SURF.GRASS : 0);
  if (k.lod > 1) return;
  const high = brick ? 1.9 : 1.75, c = brick ? '#844734' : wood, f = brick ? SURF.BRICK : SURF.CLAPBOARD;
  if (depth > 2.6) {
    slab(-.06, .06, .1, depth, 0, high, c, f);
    if (brick) slab(-.1, .1, .1, depth, high, high + .07, '#b7a68d');
    if (kind !== 'park') {
      const g = .8 + r() * (w - 2.4);
      if (g > .5) slab(0, g, depth - .12, depth, 0, high, c, f);
      if (w - g - 1 > .5) slab(g + 1, w, depth - .12, depth, 0, high, c, f);
      slab(g, g + 1, depth - .1, depth - .04, .05, high - .1, ['#2f4a3c', '#33414f', '#5a2f2a', '#3a3a38'][Math.floor(r() * 4)]);
    }
  }
  const bush = (s, d, h, wide) => k.dome(...at(s, d), wide, .02, h, LEAF[Math.floor(r() * LEAF.length)], { seg: k.lod ? 6 : 9, rings: k.lod ? 2 : 4, finish: SURF.SHRUB });
  if (kind !== 'park' && depth > 3) {
    const many = k.lod || k.mobile ? 2 : 4;
    for (let i = 0; i < many; i++) bush(.6 + r() * (w - 1.2), depth - .6 - r() * .5, .7 + r() * 1.1, .4 + r() * .35);
    if (kind === 'garden') { floor(w * .3, w * .7, .1, Math.min(depth - 1.2, 3.2), .045, '#a79c8a', 0); if (depth > 4.5) { const s = w * (.25 + r() * .5), [px, pz] = at(s, depth - 1.7); k.cyl(px, pz, .09, .06, 0, 2.6, '#54432f', { seg: 6 }); for (let i = 0; i < (k.lod || k.mobile ? 3 : 8); i++) { const q = i * 2.4 + r(), h = i / 8, w = k.lod || k.mobile ? 1.1 : .62; k.dome(px + Math.cos(q) * (.95 - h * .6), pz + Math.sin(q) * (.95 - h * .6), w + r() * .25, 1.7 + h * 1.9 + r() * .3, .8 + r() * .5, LEAF[Math.floor(r() * 4)], { seg: 7, rings: 3, finish: SURF.SHRUB }); } } }
  }
  if (deckAt && depth > 3.4 && r() < .5) {
    const s0 = .5, s1 = Math.min(w - .4, 3.6), y = 2.55, d = 1.9;
    slab(s0, s1, .02, d, y - .16, y, '#8a7358');
    for (const s of [s0 + .08, s1 - .08]) slab(s - .06, s + .06, d - .14, d - .02, 0, y + 1, '#6f5a44');
    slab(s0, s1, d - .08, d - .02, y + .94, y + 1, iron);
    for (const s of [s0, s1 - .05]) slab(s, s + .05, .05, d, y + .94, y + 1, iron);
    if (!k.lod) {
      const gap = k.mobile ? .34 : .17;
      for (let s = s0 + gap; s < s1; s += gap) slab(s - .023, s + .023, d - .08, d - .03, y, y + .95, iron);
      for (let i = 0; i < 9; i++) slab(s1 + .02 + i * .24, s1 + .28 + i * .24, d - .95, d - .1, y - .3 - i * .27, y - .24 - i * .27, '#8a7358');
      for (const o of [d - .9, d - .15]) { const p = at(s1 + .02, o), q = at(s1 + 2.12, o); beam(k, [p[0], y - .36, p[1]], [q[0], .06, q[1]], .1, '#6f5a44', { ends: true }); }
    }
  }
  if (kind === 'patio' && depth > 3.6 && !k.lod) {
    const [px, pz] = at(w * .6, depth * .55);
    k.cyl(px, pz, .5, .5, .68, .72, '#d9d4c8', { seg: 12 }); k.cyl(px, pz, .04, .04, 0, .7, iron, { seg: 6 });
    for (const q of [0, 2.1, 4.2]) { const cx = px + Math.cos(q) * .85, cz = pz + Math.sin(q) * .85; k.box(cx, cz, .42, .42, .4, .45, '#4a4f50', { rot: q, bottom: true }); for (const i of [-.18, .18]) for (const j of [-.18, .18]) k.box(cx + Math.cos(q) * i - Math.sin(q) * j, cz + Math.sin(q) * i + Math.cos(q) * j, .06, .06, 0, .4, iron, { rot: q }); k.box(cx + Math.cos(q) * .2, cz + Math.sin(q) * .2, .05, .42, .45, .9, '#4a4f50', { rot: q }); }
  }
}
function plots(world, key, cell) {
  const kept = world.southPlots ??= new Map();
  if (kept.has(cell)) return kept.get(cell);
  const list = [];
  for (const { b, e, s, front } of lots(world, key, cell)) {
    const street = b.edges.filter(o => front.has(b.id + ':' + o.p0[0] + ',' + o.p0[1]));
    let best = null;
    for (const w of b.edges) {
      if (w.l < 3.4 || w.l > 11 || street.includes(w) || !street.some(o => o.out[0] * w.out[0] + o.out[1] * w.out[1] < -.8)) continue;
      const ux = (w.p1[0] - w.p0[0]) / w.l, uz = (w.p1[1] - w.p0[1]) / w.l;
      let d = DEEP;
      for (const t of [.12, .88]) if (d > 2) d = Math.min(d, room(world, w.p0[0] + ux * w.l * t, w.p0[1] + uz * w.l * t, w.out));
      if (d > 2 && (!best || d > best.d)) best = { w, d };
    }
    if (!best) continue;
    const { w, d } = best, turn = -(w.p1[1] - w.p0[1]) * w.out[0] + (w.p1[0] - w.p0[0]) * w.out[1] > 0, [p, q] = turn ? [w.p0, w.p1] : [w.p1, w.p0];
    list.push([convert(key, HOME, ...p), convert(key, HOME, ...q), d, Math.round(e * 3) * 7919 + Math.round(s * 3)]);
  }
  kept.set(cell, list);
  return list;
}
function build(k, key, world, cell) {
  if (world) for (const [a, b, d, seed] of plots(world, key, cell)) yard(k, a, b, d, seed, true);
}

export const southEndYards = [];
for (let i = Math.floor(-1520 / CELL); i <= Math.floor(-640 / CELL); i++) for (let j = Math.floor(1010 / CELL); j <= Math.floor(1840 / CELL); j++) {
  const x = (i + .5) * CELL, z = (j + .5) * CELL, cell = i + ',' + j;
  southEndYards.push({ name: 'Back yards ' + cell, home: HOME, outline: [rect(...into([x, z]), 1, 1)], bare: true, open: true, height: 3, error: [.1, .13, .9], build: (k, key, world) => build(k, key, world, cell) });
}

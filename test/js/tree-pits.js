import { swap } from './street-share.js';

const SY = .15, IRON = [.011, .012, .014], IRON_WORN = [.03, .024, .02];
const SIZES = [[2.3, 1.44], [2.05, 1.3], [1.75, 1.2], [1.4, 1.1], [1.08, .98]], ROUND = 2.1;
const PLANTED = /Newbury|Commonwealth|Marlborough|Beacon Street|Mount Vernon|Chestnut|Pinckney|Charles Street|Hanover|Tremont|Boylston/;

function soilMaterial(T) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPit;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vPit = position.xz + (instanceMatrix[3].xz - floor(instanceMatrix[3].xz / 64.) * 64.) * 3.7;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vPit;
      float pitHash(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 43.7); }
      float pitNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(pitHash(i), pitHash(i + vec2(1., 0.)), f.x), mix(pitHash(i + vec2(0., 1.)), pitHash(i + 1.), f.x), f.y); }
      vec3 pitChips(vec2 p, float size) {
        vec2 g = p / size, c = floor(g); float best = 9.; vec3 got = vec3(0.);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          vec2 o = c + vec2(float(i), float(j)); float a = pitHash(o) * 6.2832, h = pitHash(o + 7.3);
          vec2 d = g - o - .5 - (vec2(pitHash(o + 1.7), pitHash(o + 4.1)) - .5) * .7; d = vec2(d.x * cos(a) + d.y * sin(a), (d.y * cos(a) - d.x * sin(a)) * 2.6);
          float r = length(d) - h * .3; if (r < best) { best = r; got = vec3(h, pitHash(o + 9.9), r); }
        }
        return got;
      }`).replace('#include <color_fragment>', `#include <color_fragment>
      float pitFar = clamp(fwidth(vPit.x) + fwidth(vPit.y), 0., 1.), pitNear = 1. - smoothstep(.02, .07, pitFar);
      vec3 pitA = pitChips(vPit, .055), pitB = pitChips(vPit + 3.1, .032);
      float pitGap = mix(.72, smoothstep(.62, .12, pitA.z), pitNear), pitDamp = pitNoise(vPit * 2.6) * .6 + pitNoise(vPit * 9.) * .4;
      vec3 pitTone = mix(vec3(.62, .5, .4), mix(vec3(1.5, 1.08, .74), vec3(.7, .62, .56), pitA.y), pitNear * step(.3, pitA.x)) * mix(1., .75 + .5 * pitB.x, pitNear);
      diffuseColor.rgb *= pitTone * (.35 + .75 * pitGap) * (.72 + .56 * pitDamp);`);
  };
  m.customProgramCacheKey = () => 'tree-pit-soil';
  return m;
}

function soilGeometry(T, round) {
  const p = [], c = [], ix = [], n = 7;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    let u = i / n * 2 - 1, v = j / n * 2 - 1;
    const rim = Math.max(Math.abs(u), Math.abs(v)), bump = Math.sin(i * 2.7 + j * 1.9) * .006;
    if (round && rim > 0) { const k = rim / Math.hypot(u, v); u *= k; v *= k; }
    p.push(u / 2, rim > .99 ? .004 : .014 + .05 * (1 - rim * rim) + bump, v / 2);
    const s = rim > .99 ? .6 : .88 + .12 * Math.sin(i * 1.3 + j * 2.1); c.push(.25 * s, .162 * s, .104 * s);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}

function ironwork(T) {
  const p = [], n = [], c = [], ix = [];
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const bar = (path, w, sides, worn = false) => {
    let ring0 = -1;
    for (let k = 0; k < path.length; k++) {
      const t = V(0, 0, 0).subVectors(path[Math.min(path.length - 1, k + 1)], path[Math.max(0, k - 1)]).normalize();
      const a = Math.abs(t.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), u = V(0, 0, 0).crossVectors(t, a).normalize(), v = V(0, 0, 0).crossVectors(u, t).normalize(), base = p.length / 3;
      if (sides === 2) for (const s of [-1, 1]) { const q = path[k].clone().addScaledVector(path.face ? V(...path.face).cross(t) : u, s * w / 2); p.push(q.x, q.y, q.z); n.push(...(path.face ?? [v.x, v.y, v.z])); c.push(...IRON); }
      else for (let s = 0; s < sides; s++) { const e = (s + .5) / sides * Math.PI * 2, d = V(0, 0, 0).addScaledVector(u, Math.cos(e)).addScaledVector(v, Math.sin(e)); p.push(path[k].x + d.x * w * .6, path[k].y + d.y * w * .6, path[k].z + d.z * w * .6); n.push(d.x, d.y, d.z); c.push(...(worn && path[k].y < .1 ? IRON_WORN : IRON)); }
      if (ring0 >= 0) for (let s = 0; s < (sides === 2 ? 1 : sides); s++) { const s2 = (s + 1) % sides; ix.push(ring0 + s, base + s, ring0 + s2, ring0 + s2, base + s, base + s2); if (sides === 2) ix.push(ring0 + s, ring0 + s2, base + s, ring0 + s2, base + s2, base + s); }
      ring0 = base;
    }
  };
  return { V, bar, done() { const g = new T.BufferGeometry(); for (const [k, a] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); return g; } };
}
const TOP = .47, RAIL = .3, FOOT = .09;
function hoops(I, at, count, fine) {
  const seg = fine ? 7 : 4;
  for (let h = 0; h < count; h++) {
    const s = (h + .5) / count, half = .31 / count, path = [], P = (q, y) => { const [x, z] = at(q); return I.V(x, y, z); };
    if (fine) path.push(P(s - half, .02));
    path.push(P(s - half, fine ? RAIL + .05 : .04));
    for (let k = 0; k <= seg; k++) { const a = Math.PI * (1 - k / seg); path.push(P(s + Math.cos(a) * half, RAIL + .07 + Math.sin(a) * (TOP - RAIL - .07))); }
    path.push(P(s + half, fine ? RAIL + .05 : .04)); if (fine) path.push(P(s + half, .02));
    if (!fine) { const [ax, az] = at(s - .01), [bx, bz] = at(s + .01), l = Math.hypot(bx - ax, bz - az) || 1; path.face = [-(bz - az) / l, 0, (bx - ax) / l]; }
    I.bar(path, fine ? .016 : .02, fine ? 4 : 2, fine);
  }
}
const SIDES = [[[-.5, -.5], [.5, -.5], 8], [[.5, -.5], [.5, .5], 5], [[.5, .5], [-.5, .5], 8], [[-.5, .5], [-.5, -.5], 5]];
function fence(T, round, fine, only = -1) {
  const I = ironwork(T), [L, W] = SIZES[0], R = ROUND / 2;
  if (round) for (let q = 0; q < 4; q++) {
    if (only >= 0 && q !== only) continue;
    const at = s => { const a = (q + s) * Math.PI / 2; return [Math.cos(a) * R, Math.sin(a) * R]; }, n = fine ? 6 : 3;
    for (const y of [FOOT, RAIL]) I.bar(Array.from({ length: n + 1 }, (_, i) => { const [x, z] = at(i / n); return I.V(x, y, z); }), fine ? .026 : .024, fine ? 4 : 3);
    hoops(I, at, 6, fine);
  } else SIDES.forEach(([a, b, count], q) => {
    if (only >= 0 && q !== only) return;
    const at = s => [(a[0] + (b[0] - a[0]) * s) * L, (a[1] + (b[1] - a[1]) * s) * W];
    for (const y of [FOOT, RAIL]) I.bar([0, 1].map(s => { const [x, z] = at(s); return I.V(x, y, z); }), fine ? .026 : .024, fine ? 4 : 3);
    const [x, z] = at(0); I.bar([I.V(x, -.03, z), I.V(x, RAIL + .06, z)], fine ? .034 : .03, fine ? 4 : 3);
    hoops(I, at, count, fine);
  });
  return I.done();
}

function planting(T, BGU) {
  const parts = [], [L, W] = SIZES[0];
  const put = (g, x, y, z, col) => { g = g.index ? g.toNonIndexed() : g; g.translate(x, y, z); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = .55 + .6 * Math.min(1, Math.max(0, g.attributes.position.getY(i) / .22)) + .12 * Math.sin(i * 7.7); a.set(col.map(c => c * k), i * 3); } g.setAttribute('color', new T.BufferAttribute(a, 3)); g.computeVertexNormals(); parts.push(g); };
  const ball = (x, z, r, col) => { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .09 * Math.sin(p.getX(i) * 90 + p.getZ(i) * 70); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .92, p.getZ(i) * k); } put(g, x, r * .8 + .02, z, col); };
  const tuft = (x, z, h, blades, col) => {
    const p = []; for (let b = 0; b < blades; b++) { const a = b / blades * 6.283 + x * 9, c = Math.cos(a), s = Math.sin(a), l = h * (.75 + .4 * Math.abs(Math.sin(b * 5.1))), w = .028; p.push(-s * w, 0, c * w, s * w, 0, -c * w, c * l * .8, l, s * l * .8, s * w, 0, -c * w, -s * w, 0, c * w, c * l * .8, l, s * l * .8); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); put(g, x, .03, z, col);
  };
  const box = [.075, .17, .035], ivy = [.05, .12, .04], hosta = [.13, .22, .075], bloom = [.42, .16, .2];
  ball(-L * .36, W * .3, .1, box); ball(L * .37, -W * .28, .11, box); ball(L * .34, W * .3, .085, box);
  for (const [x, z, h, col] of [[-.3, -.3, .17, hosta], [-.2, .32, .12, ivy], [.2, .33, .15, hosta], [.16, -.34, .12, ivy], [-.4, 0, .12, ivy], [.41, .06, .13, ivy]]) tuft(x * L, z * W, h, 11, col);
  for (const [x, z] of [[-.31, .12], [.28, -.1], [.02, .37], [-.05, -.37]]) tuft(x * L, z * W, .1, 7, bloom);
  return BGU.mergeGeometries(parts);
}

function panel(T, round, q) {
  const geometry = fence(T, round, true, q); geometry.computeBoundingBox();
  const b = geometry.boundingBox, at = [(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2], a = (q + .5) * Math.PI / 2, along = round ? [-Math.sin(a), Math.cos(a)] : q % 2 ? [0, 1] : [1, 0];
  geometry.translate(-at[0], 0, -at[1]); return { geometry, at, along };
}
const kit = new WeakMap();
function shapes(T, BGU) {
  let k = kit.get(T); if (k) return k;
  k = { soil: [soilGeometry(T, false), soilGeometry(T, true)], near: [fence(T, false, true), fence(T, true, true)], far: [fence(T, false, false), fence(T, true, false)], piece: [0, 1].map(r => [0, 1, 2, 3].map(q => panel(T, !!r, q))), plants: planting(T, BGU) };
  kit.set(T, k); return k;
}
const outline = (x, z, d, L, W, round) => (round ? Array.from({ length: 8 }, (_, k) => { const a = (k + .5) * Math.PI / 4; return [Math.cos(a) * ROUND / 2, Math.sin(a) * ROUND / 2]; }) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * L / 2, b * W / 2])).map(([a, b]) => [x + d[0] * a + d[1] * b, z + d[1] * a - d[0] * b]);
const holds = (x, z, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };

export function* pitSteps(T, BGU, world, { trees, grass, grounds = [], keep = [], elevation = () => 0, inst, body, mine = null, owed = null }) {
  const G = shapes(T, BGU), soil = [[], []], iron = [[], []], green = [], rad = [.36, .27, .2];
  const boxes = grounds.map(r => [Math.min(...r.map(p => p[0])), Math.max(...r.map(p => p[0])), Math.min(...r.map(p => p[1])), Math.max(...r.map(p => p[1])), r]);
  const lawn = (x, z) => !!grass?.(x, z), own = (x, z) => boxes.some(b => x > b[0] && x < b[1] && z > b[2] && z < b[3] && holds(x, z, b[4]));
  const paved = (x, z) => !world.street || world.street.level(x, z) > SY - .001;
  let n = 0;
  for (const t of trees) {
    if (++n % 60 === 0) yield;
    const { x, z } = t; if (t.solid?.gone || lawn(x, z) || own(x, z)) continue;
    const road = world.nearestRoadPoint(x, z), verge = road ? road.dist - road.width / 2 : 99;
    if (!road || verge < .5) continue;
    const round = verge > 3.4, trunk = rad[t.v] * t.s, h = road.heading, d = [Math.sin(h), -Math.cos(h)], side = [x - road.x, z - road.z], l = Math.hypot(...side) || 1, o = [side[0] / l, side[1] / l];
    let off = 0; const P = (a, b) => [x + d[0] * a + o[0] * (b + off), z + d[1] * a + o[1] * (b + off)];
    const free = (L, W) => {
      off = Math.max(0, W / 2 + .07 - verge); if (Math.min(L / 2, W / 2 - off) < trunk * 1.4 + .05) return false;
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 4; j++) {
        const a = (i / 6 - .5) * L, b = (j / 4 - .5) * W, edge = i === 0 || i === 6 || j === 0 || j === 4;
        if (Math.hypot(a, b + off) < trunk + .24) continue;
        const q = P(a, b); if (!paved(...q) || lawn(...q) || world.collide(...q, edge ? .07 : .16).hit) return false;
      }
      return true;
    };
    const room = (L, W) => [-.42, 0, .42].every(k => { const q = P(k * L, W / 2 + .52); return paved(...q) && !world.collide(...q, .44).hit; });
    let size = null, fenced = true;
    if (round) { if (free(ROUND, ROUND)) size = [ROUND, ROUND]; }
    if (!size) for (const s of SIZES) if (free(...s) && room(...s)) { size = s; break; }
    if (!size) { fenced = false; for (const s of [SIZES[3], SIZES[4], [.96, .86]]) if (free(...s)) { size = s; break; } }
    if (!size) continue;
    const [px, pz] = P(0, 0); if (keep.some(k => Math.hypot(k.x - x, k.z - z) < k.r + .9)) fenced = false;
    const r = round && size[0] === ROUND ? 1 : 0, rot = Math.atan2(-d[1], d[0]), y = t.y - elevation(x, z);
    soil[r].push({ x: px, z: pz, y, rot, sx: size[0], sz: size[1] });
    if (!fenced) continue;
    const it = { x: px, z: pz, y, rot, sx: r ? 1 : size[0] / SIZES[0][0], sz: r ? 1 : size[1] / SIZES[0][1] }; t.pit = it;
    const ring = r ? Array.from({ length: 8 }, (_, k) => { const a = (k + .5) * Math.PI / 4; return P(Math.cos(a) * ROUND / 2, Math.sin(a) * ROUND / 2); }) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => P(a * size[0] / 2, b * size[1] / 2));
    soil[r].at(-1).fence = it; it.solid = world.addObstacle(ring); it.k = iron[r].push(it) - 1;
    const dice = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
    if (!r && dice < (PLANTED.test(road.name || '') ? .55 : .16)) green.push(it.plant = { x: px, z: pz, y, rot, sx: it.sx, sz: it.sz, anchor: it });
  }
  if (owed) {
    for (const list of [...soil, ...iron, green]) swap(list, mine);
    for (const { round: r, kind, ...at } of owed) {
      soil[r].push(at);
      if (!kind) continue;
      const it = { ...at, sx: r ? 1 : at.sx / SIZES[0][0], sz: r ? 1 : at.sz / SIZES[0][1] };
      at.fence = it; iron[r].push(it);
      it.solid = world.addObstacle(outline(at.x, at.z, [Math.cos(at.rot), -Math.sin(at.rot)], at.sx, at.sz, r));
      if (kind > 1) green.push(it.plant = { ...it, anchor: it });
    }
    for (const list of iron) list.forEach((it, k) => { it.k = k; });
  }
  yield;
  const mat = soilMaterial(T), leaf = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: T.DoubleSide }), out = [];
  for (const r of [0, 1]) {
    if (soil[r].length) out.push(inst(G.soil[r].clone(), mat, soil[r], false, 150, 2, true));
    if (!iron[r].length) continue;
    const near = inst(G.near[r].clone(), body, iron[r], true, 34, 2, true), far = inst(G.far[r].clone(), body, iron[r], false, 105, 2, true); far.from = near;
    for (const it of iron[r]) it.solid.breakable = { item: it, batch: near, i: it.k, pieces: G.piece[r] };
    out.push(near, far);
  }
  if (green.length) out.push(inst(G.plants.clone(), leaf, green, false, 62, 2, true));
  for (const b of out) b.pit = true;
  return { soil: soil[0].length + soil[1].length, fences: iron[0].length + iron[1].length, planted: green.length, all: [...soil[0], ...soil[1]] };
}

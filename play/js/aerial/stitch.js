// One continuous city in flight. Every district keeps its own map frame, so the neighbours are
// built in theirs and hung on a group that turns them into the current one:
//   shells    real footprints, heights, colours and roofs instead of the grey horizon boxes
//   landmarks and heroes of the neighbours, so the Prudential stands behind Long Wharf
//   crossing  which district lies past the edge, and where you are in it (walk.js changes over)
// Shells are kept when the district changes. Phones keep the horizon boxes, but can cross.
import { Kit, SURF, tidy, area, inside, rng } from './kit.js';
import { HEROES, claim, replaced, createHeroes, createMaterials, createHighways, createCanopyFar, dress } from './index.js';
import { stripLandmarks, landmarkSteps } from '../landmarks.js';
import { clearLent, lentSteps, lentAway, twinned, twinHeroes } from '../lent.js';
import { pace } from '../steps.js';
import { condenseSteps } from '../pack.js';
import { prepareCivic } from '../civic.js';
import { applySurface } from '../surfaces.js';
import { zakim } from '../river-parks.js';
import { stopAtFar } from './far.js';
import { MAPS, KEYS, out, within, margin, convert, crossing, storeys, southTerrace, dormitory } from './maps.js';
import { unruled, mixOf } from '../seam.js';
import { narrowed } from '../narrow-rows.js';
import { VERGES } from '../road-verges.js';
import { surveyed } from './surveyed.js';
import { MODE as FACADES, PROTECTED as KEEP, classify as facadeFrom, kept as facadeKept } from '../facade-data.js';

export { convert, crossing };

const texts = new Map();
export function mapText(key) {
  if (!texts.has(key)) texts.set(key, fetch(MAPS[key].file).then(r => {
    if (!r.ok) throw new Error('Could not load ' + MAPS[key].file);
    return r.text();
  }).catch(e => { texts.delete(key); throw e; }));
  return texts.get(key);
}
const meterSpots = key => fetch('data/meters/' + key + '.json').then(r => r.ok ? r.json() : []).catch(() => []);
export const mapData = async key => {
  const [text, all, meters] = await Promise.all([mapText(key), fixes(), meterSpots(key)]), t = text.trim();
  const data = surveyed(usual(correct(JSON.parse(key === 'backbay' ? t.slice('window.BACKBAY='.length, -1) : t), all[key]), key), (x, z) => out(MAPS[key], x, z));
  data.meters = meters;
  data.roads.forEach((r, i) => { r.at = i; });
  return data;
};
// A building OpenStreetMap gives no height got its map's usual one (_tools/districts.py), so the same house
// stood 13.8 m high in one map and 18 m in the next and jumped when you crossed. Each map now gives it the
// usual height of the nearest map centre that covers it (Back Bay's core, nearest its own centre, is unchanged).
// The North End map is an add-on strip: its centre never claims another map's buildings, so none of them changed height.
const USUAL = { backbay: 15, civic: 22, zakim: 17, beacon: 13.8, common: 18, southend: 14.8, dorchester: 10.8, seaport: 16, chinatown: 16, kendall: 12, fenway: 13, eastcambridge: 10, charlestown: 10, northend: 22, northeastern: 14.2, cambridgeport: 10.6 };
const ADDED = new Set(['northeastern', 'cambridgeport']);
function usual(data, key) {
  for (const b of data.buildings) {
    const f = b[8], n = f.length / 2 - 1;
    if (b[4] || b[7] || b[0] !== USUAL[key] || n < 3) continue;
    let x = 0, z = 0, a = 0, l = 0;
    for (let i = 0; i < n; i++) { const j = 2 * i; x += f[j] / n; z += f[j + 1] / n; a += f[j] * f[j + 3] - f[j + 2] * f[j + 1]; l += Math.hypot(f[j + 2] - f[j], f[j + 3] - f[j + 1]); }
    if (Math.abs(a) < 120 || Math.abs(a) / l < 3.2) { b[0] = 3.6; b[4] = 1; b[2] = b[3] = 0; continue; }   // kiosks and sheds, as claim() in index.js
    const [e, s] = out(MAPS[key], x, z);
    let best = key, far = ADDED.has(key) ? Infinity : Math.hypot(e - MAPS[key].e, s - MAPS[key].s);
    for (const k of KEYS) { if (k === 'northend' && key !== 'northend' || ADDED.has(k)) continue; const m = MAPS[k], d = Math.hypot(e - m.e, s - m.s); if (d < far && within(m, ...convert(key, k, x, z))) { far = d; best = k; } }
    b[0] = USUAL[best];
  }
  return data;
}
// Records that cannot be right (a garage under the street, a ship, a skywalk standing on the road) and
// the courtyard buildings the map files miss. Made by _tools/tidy.py, so the map files stay untouched.
let tidied;
export const fixes = () => tidied ??= fetch('data/tidy.json').then(r => { if (!r.ok) throw new Error('Could not load data/tidy.json'); return r.json(); })
  .catch(e => { tidied = null; throw e; });
function tucked(b, by) {
  const f = b[8], n = f.length / 2 - (f[0] === f[f.length - 2] && f[1] === f[f.length - 1] ? 1 : 0), ring = [];
  let turn = 0;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; turn += f[i * 2] * f[j * 2 + 1] - f[j * 2] * f[i * 2 + 1]; }
  const side = Math.sign(turn) * by, normal = (i, j) => { const x = f[j * 2] - f[i * 2], z = f[j * 2 + 1] - f[i * 2 + 1], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; };
  for (let i = 0; i < n; i++) {
    const a = normal((i + n - 1) % n, i), c = normal(i, (i + 1) % n), k = side / Math.max(.4, 1 + a[0] * c[0] + a[1] * c[1]);
    ring.push(f[i * 2] + (a[0] + c[0]) * k, f[i * 2 + 1] + (a[1] + c[1]) * k);
  }
  if (n * 2 < f.length) ring.push(ring[0], ring[1]);
  const copy = [...b]; copy[8] = ring; return copy;
}
function correct(data, fix) {
  if (!fix) return data;
  for (const [i, w] of fix.roads || []) data.roads[i][1] = w;
  for (const [i, h, minH, levels] of fix.set) { const b = data.buildings[i]; b[0] = h; b[1] = minH; b[4] = levels; }
  for (const row of fix.through || []) data.buildings[row[0]][11] = row;
  const drop = new Set(fix.drop), add = [...fix.add], raw = data.buildings.length;
  for (const [i, n] of fix.tuck || []) { const list = i < raw ? data.buildings : add, k = i < raw ? i : i - raw; list[k] = tucked(list[k], n * .04); }
  for (const i of fix.sealed || []) (i < raw ? data.buildings[i] : add[i - raw])[9] = 1;
  data.buildings = data.buildings.filter((b, i) => !drop.has(i)).concat(add);
  data.parks = data.parks.filter((p, i) => !fix.bare?.includes(i)).concat(fix.parks);
  for (const k in fix.dry) data[k] = data[k].filter((r, i) => !fix.dry[k].includes(i));
  data.water.push(...fix.water);
  if (fix.river) data.river.push(...fix.river);
  if (fix.shore) (data.shore ??= []).push(...fix.shore);
  return data;
}

const WALLS = { brick: ['#8a5344', '#7c4638', '#94604d', '#80503f'], brownstone: ['#6f4f41', '#7a5a4a'], limestone: ['#a89f8f', '#b3aa9a', '#9a9387'],
  concrete: ['#a09b92', '#8f8b83'], metal: ['#9aa3a8', '#a9b1b6'], clapboard: ['#e2ddcf', '#d6d0bf', '#bfc5c2'], plaster: ['#cdbfa6', '#c4b59a'] };   // the last four: ?facades=data only
const TAR = ['#57534e', '#6b665f', '#7d7870', '#8d8980', '#4c4a48'];

// Outline, colour, windows and roof shape: what is left of a house from half a kilometre away.
export function shell(k, b) {
  const r = rng(b.id + 7), pick = list => list[Math.floor(r() * list.length)];
  const wall = b.colour?.startsWith('#') && b.h > 25 ? b.colour : pick(WALLS[b.style] || ['#a39c90', '#b4ada0', '#8f8a82', '#a08d7b']);
  const tall = b.h > 60, mid = b.h > 25;
  const spec = { wall, seed: b.id % 17, finish: b.style === 'brick' ? SURF.BRICK : SURF.NONE, floor: mid ? 3.7 : 3.3, bay: mid ? 3 : 2.5,
    win: tall ? [.8, .62] : mid ? [.6, .55] : [.4, .55], recess: .16, refl: tall ? .6 : .25, glass: tall ? '#54697a' : '#2e3840', bars: mid ? [1, 0] : [0, 1] };
  const ring = b.ring, top = b.h, rise = Math.min(b.roofH || 3, top * .5), size = Math.abs(area(ring));
  if (b.roof === 3 && size < 900) {            // mansard
    const eave = top - Math.min(3.2, top * .35), up = ring;
    k.prism(ring, b.minH, eave, spec, false);
    k.loft(up, eave, shrink(ring, .9), top, '#4b4d52', SURF.SLATE);
    k.cap(shrink(ring, .9), top, pick(TAR));
    if (b.terrace) {
      // Two slate-cheeked dormers per narrow end, visible from Back Bay.
      for (let i=0;i<ring.length;i++) {
        const a=ring[i], c=ring[(i+1)%ring.length], dx=c[0]-a[0], dz=c[1]-a[1], L=Math.hypot(dx,dz);
        if (L<5 || L>9.5) continue;
        for(const t of [.27,.73]){
          const x=a[0]+dx*t, z=a[1]+dz*t, rot=Math.atan2(dz,dx);
          k.box(x+dz*.4/L,z-dx*.4/L,1.45,1.25,eave,eave+2.4,'#74675d',{rot});
          k.wall([x-dx*.53/L-dz*.24/L,z-dz*.53/L+dx*.24/L],[x+dx*.53/L-dz*.24/L,z+dz*.53/L+dx*.24/L],eave+.25,eave+2.23,'#28313b');
        }
      }
    }
  } else if ([1, 2, 7].includes(b.roof) && size < 1500) {
    k.prism(ring, b.minH, top - rise, spec, pick(TAR));
    k.pitched(ring, top - rise, top, '#55575b', { hip: b.roof === 2 ? 1 : 0, gable: wall, eaves: .1 });
  } else k.prism(ring, b.minH, top, spec, pick(TAR));
}
function shrink(ring, by) {    // straight toward the middle: safe on any outline
  const n = ring.length, c = ring.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]);
  const reach = Math.max(...ring.map(p => Math.hypot(p[0] - c[0], p[1] - c[1])));
  return ring.map(p => [p[0] + (c[0] - p[0]) * by / reach, p[1] + (c[1] - p[1]) * by / reach]);
}

// The same reading of the records as world.js: guessed heights, and parts in place of their whole.
function records(data, key) {
  const list = data.buildings.map(([h, minH, roof, roofH, levels, colour, material, isPart, f, sealed], id) => {
    const raw = [];
    for (let i = 0; i < f.length; i += 2) raw.push([f[i], f[i + 1]]);
    const ring = tidy(raw), c = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]), r = rng(id + 31)();
    if (!levels && h === 15) { levels = storeys(key, f); h = levels * 3.6 + 1.2; }
    const rec = { id, ring, h, minH, roof, roofH, levels, colour, material, isPart: !!isPart, sealed, c, style: h > 60 ? 'glass' : h > 25 ? 'stone' : r < .5 ? 'brick' : r < .85 ? 'brownstone' : 'limestone' };
    if (FACADES && facadeKept(key, rec.id)) {   // ?facades=data or a kept cluster, as world.js
      if (!KEEP.has(key)) rec.facadeVary = true;
      const want = facadeFrom(rec, key, Math.abs(area(ring)), rec.style);
      if (want && !(KEEP.has(key) && !(FACADES === 'data-all' && want.strong))) Object.assign(rec, { style: want.style, kit: want.kit, fam: want.fam, wood: want.wood, tint: want.tint });
    }
    Object.assign(rec, dormitory(key, rec));
    if (southTerrace(key,rec,Math.abs(area(ring))) && !rec.wood && !rec.kit) {
      rec.style='brick'; rec.roof=3; rec.terrace=true;
    }
    return rec;
  }).filter(b => b.ring.length > 2 && b.h > .5);
  const cells = new Map(), cell = (x, z) => x + ',' + z;
  for (const b of list) if (b.isPart) { const k = cell(Math.floor(b.c[0] / 50), Math.floor(b.c[1] / 50)); (cells.get(k) || cells.set(k, []).get(k)).push(b); }
  return list.filter(b => {
    if (b.sealed) return false;
    if (b.isPart) return true;
    const x = Math.floor(b.c[0] / 50), z = Math.floor(b.c[1] / 50);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const p of cells.get(cell(x + i, z + j)) || []) if (inside(p.c, b.ring)) return false;
    return true;
  });
}

const breathe = () => new Promise(requestAnimationFrame);

// Each map read once, the way world.js reads it, with every building's middle in shared metres.
// A map file holds every building that touches its square (Back Bay's patchily farther), and the maps
// were cut from OpenStreetMap at different times, so only the records can say who else has a building.
const prepared = new Map(), CELL = 25;
const slot = s => Math.floor(s[0] / CELL) + ',' + Math.floor(s[1] / CELL);
export function prep(key) {   // also read by _tools/stitch_check.mjs
  if (!prepared.has(key)) prepared.set(key, mapData(key).then(data => {
    if (key === 'backbay') stripLandmarks(data);
    if (key === 'civic') prepareCivic(data);
    clearLent(data, key);
    claim(data, key);
    const list = records(data, key), grid = new Map();
    for (const b of list) { b.s = out(MAPS[key], ...b.c); const c = slot(b.s); (grid.get(c) || grid.set(c, []).get(c)).push(b); }
    texts.delete(key);
    return { data, list, grid };
  }).catch(e => { prepared.delete(key); throw e; }));
  return prepared.get(key);
}
const unprep = keep => { for (const k of [...prepared.keys()]) if (!keep.includes(k)) { prepared.delete(k); texts.delete(k); } };
const box = k => { const m = MAPS[k], [a, b, c, d] = m.box; return [a + m.e, b + m.s, c + m.e, d + m.s]; };
// Metres from a shared point to a map's box, 0 inside it.
export const gap = (k, e, s) => { const [a, b, c, d] = box(k); return Math.hypot(Math.max(a - e, 0, e - c), Math.max(b - s, 0, s - d)); };
const touching = k => { const [a, b, c, d] = box(k); return KEYS.filter(o => { if (o === k) return false; const [p, q, r, t] = box(o); return p < c + 400 && r > a - 400 && q < d + 400 && t > b - 400; }); };
const reaches = (b, q) => q.h > b.h - 1.5 && q.minH <= b.minH + 1;
const rim = b => b.rim ??= b.ring.flatMap((p, i) => {
  const q = b.ring[(i + 1) % b.ring.length], u = q[0] - p[0], v = q[1] - p[1], l = Math.hypot(u, v);
  if (l < 1) return [];
  const at = s => [(p[0] + q[0]) / 2 + v / l * s, (p[1] + q[1]) / 2 - u / l * s];
  return [inside(at(1), b.ring) ? at(1) : at(-1)];
});
const share = (b, key, o, hit) => rim(b).reduce((n, p) => n + hit(convert(key, o, ...p)), 0) / (rim(b).length || 1);
const covers = (b, q, key, o) => reaches(b, q) && share(b, key, o, v => inside(v, q.ring)) > .8;
function covered(b, p, key, o, x, z) {
  const near = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (const q of p.grid.get((x + i) + ',' + (z + j)) || []) if (reaches(b, q)) near.push(q);
  return share(b, key, o, v => near.some(q => inside(v, q.ring))) > .8;
}
const crowned = (key, b, marks) => marks.reduce((mask, h) => h.height > b.h - 3 && (h.outline.some(r => inside(convert(key, h.home, ...b.c), r)) || b.ring.length > 8 && share(b, key, h.home, p => h.outline.some(r => inside(p, r))) > .7) ? mask | 1 << KEYS.length + KEYS.indexOf(h.home) : mask, 0);
// Bits of the other maps that hold the same building: middles within 2 m, or each middle inside the other.
export function holders(key, b, others) {
  let mask = 0;
  const x = Math.floor(b.s[0] / CELL), z = Math.floor(b.s[1] / CELL);
  for (const [o, p] of others) {
    found: for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const q of p.grid.get((x + i) + ',' + (z + j)) || [])
      if (Math.hypot(q.s[0] - b.s[0], q.s[1] - b.s[1]) < 2 || (inside(convert(key, o, ...b.c), q.ring) ? inside(convert(o, key, ...q.c), b.ring) || covers(b, q, key, o) : Math.abs(q.h - b.h) < 1.5 && inside(convert(o, key, ...q.c), b.ring) && covered(b, p, key, o, x, z))) { mask |= 1 << KEYS.indexOf(o); break found; }
    if (b.h > 20 && b.ring.length > 5 && !(mask >> KEYS.indexOf(o) & 1) && covered(b, p, key, o, x, z)) mask |= 1 << KEYS.indexOf(o);
  }
  return mask;
}

// Streets, parks and water of a neighbour, flat, so the pavement past the edge of a map carries on.
// Drawn like world.js draws its own ground (in order, over the pavement), and never inside the current map.
const ROADS = 12;   // motorway .. service; footways and plazas stay pavement
function flats(k, key, data, keep) {
  const P = f => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([f[i], f[i + 1]]); return r; };
  const sheet = (f, y, colour, finish) => { const r = P(f); if (r.length > 2 && keep(r)) k.cap(r, y, colour, finish); };
  // The river is left to far.js, which draws all the water there is with the river's own shader.
  for (const f of data.water) sheet(f, -.45, '#33484f', SURF.NONE);
  for (const [, , f] of data.parks) sheet(f, 0, '#435a2c', SURF.GRASS);
  for (const f of VERGES[key] || []) sheet(f, 0, '#435a2c', SURF.GRASS);
  for (const [type, width, , flags, f] of narrowed(key, data.roads)) {
    if (type > ROADS || flags & 10) continue;     // bridges and roads below ground are not on the pavement
    const r = P(f);
    for (let i = 0; i + 1 < r.length; i++) {
      const [a, b] = [r[i], r[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < .1 || !keep([a, b])) continue;
      const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], w = width / 2, n = [-u[1] * w, u[0] * w], o = Math.min(w, 4);
      const A = [a[0] - u[0] * o, a[1] - u[1] * o], B = [b[0] + u[0] * o, b[1] + u[1] * o];
      k.poly([[A[0] + n[0], -.15, A[1] + n[1]], [B[0] + n[0], -.15, B[1] + n[1]], [B[0] - n[0], -.15, B[1] - n[1]], [A[0] - n[0], -.15, A[1] - n[1]]], '#4d4c4a', SURF.ASPHALT, [0, 1, 0]);
    }
  }
}

export function createStitch(T, scene, { mobile, wire, linked }) {
  const root = new T.Group();
  root.name = 'Neighbour districts';
  scene.add(root);
  // From the street the neighbours show this far past the edge of the map. Phones build only this band.
  const reach = mobile ? 420 : 700;
  const made = new Map(), failed = new Set(), spot = [0, 0];
  let materials, pavement, current = null, joined = [], whole = [], busy = false, lift = 0, air = null, airAt = null;
  const cut = { cutMate: { value: [new T.Vector4(), new T.Vector4()] }, cutPlan: { value: new T.Vector4() }, cutBox: { value: new T.Vector4() }, cutTurn: { value: new T.Vector3(1, 0, 1) } };
  function surfaces() {
    if (materials) return;
    materials = createMaterials(T, mobile);
    const m = applySurface(T, new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, depthWrite: false }), 'attr'), surf = m.onBeforeCompile;
    pavement = { body: m };
    m.onBeforeCompile = (sh, r) => {
      surf(sh, r);
      Object.assign(sh.uniforms, cut);
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec2 vInSight;\nvoid main() {').replace('#include <project_vertex>', `#include <project_vertex>
  float over = max(.85, cameraPosition.y - (modelMatrix * vec4(transformed, 1.)).y); vInSight = vec2(-projectionMatrix[2][2], projectionMatrix[3][2] * over / ((over - .75) * .5));`);
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform vec4 cutBox, cutPlan, cutMate[2]; uniform vec3 cutTurn; varying vec2 vInSight;
void main() {
  gl_FragDepth = min(.99999, (vInSight.x + vInSight.y * gl_FragCoord.w) * .5 + .5);
  vec2 cutAt = vec2((cutTurn.x * vSWorld.x + cutTurn.y * vSWorld.z) * cutTurn.z, cutTurn.x * vSWorld.z - cutTurn.y * vSWorld.x);
  if (all(greaterThan(cutAt, cutBox.xy)) && all(lessThan(cutAt, cutBox.zw))) discard;
  for (int i = 0; i < 2; i++) if (all(greaterThan(cutAt + cutPlan.xy, cutMate[i].xy)) && all(lessThan(cutAt + cutPlan.xy, cutMate[i].zw))) discard;`);
    };
    m.customProgramCacheKey = () => 'boston-surface-3-attr-cut';
  }

  async function build(key) {
    const band = mobile ? current : null;
    const [p, ...more] = await Promise.all([key, ...touching(key)].map(prep));
    const { data, list } = p, others = touching(key).map((o, i) => [o, more[i]]), group = new T.Group();
    group.name = key;
    // Phones keep only what can be seen from the street of the map they are in.
    const near = (x, z) => !band || margin(MAPS[band], ...convert(key, band, x, z)) > -(reach + 150);
    await breathe();
    const tiles = new Map(), size = 800, marks = HEROES.filter(h => !h.wide && !h.bare && others.some(([o]) => o === h.home));
    let start = performance.now();
    for (const b of list) {
      if (!near(...b.c)) continue;
      const id = Math.floor(b.c[0] / size) + ',' + Math.floor(b.c[1] / size) + ',' + (holders(key, b, others) | crowned(key, b, marks));
      (tiles.get(id) || tiles.set(id, []).get(id)).push(b);
      if (performance.now() - start > 5) { await breathe(); start = performance.now(); }
    }
    const entry = { key, band, group, tiles: [], heroes: null };
    const add = (tile, mask) => attach(entry, tile, mask);
    for (const [id, list] of tiles) {
      const k = new Kit(T, 2, mobile), tile = new T.Group();
      for (const b of list) {
        const kind = b.kit === 'block' ? 'tower' : b.style === 'glass' ? 'glass' : b.style === 'stone' ? 'tower' : 'plain';
        if (kind === 'plain' || !dress(b, { kind, seed: b.id, ring: b.ring }, k, key)) shell(k, b);
        if (performance.now() - start > 5) { await breathe(); start = performance.now(); }
      }
      tile.userData.spots = list;   // the records, for _tools/stitch_check.mjs
      add(k.build(materials, tile), +id.split(',')[2]);
      await pace(condenseSteps(tile));
      await breathe(); start = performance.now();
    }
    // The ground in one piece: one draw for all of a neighbour's streets, parks and water.
    const ground = new Kit(T, 2, mobile);
    flats(ground, key, data, r => r.some(p => near(...p)));
    const sheet = ground.build(pavement);
    sheet.userData.flat = true;
    add(sheet, 0);
    await pace(condenseSteps(sheet));
    await breathe();
    const lent = await pace(lentSteps(T, key, null, { mobile }));
    if (lent && lent.rings.some(r => near(...r[0]))) { const tile = new T.Group().add(lent.group); tile.userData.lent = true; add(tile, 0); }
    if (!mobile) {
      entry.heroes = createHeroes(T, null, key, { mobile, wire: g => { wire(g); unruled(g); }, materials });
      group.add(entry.heroes.group);
      entry.landmarks = ['backbay', 'civic', 'zakim'].includes(key);
    }
    group.visible = false;
    await linked(group);
    if (band !== (mobile ? current : null)) return release(entry);   // the player moved on to another map meanwhile
    root.add(group);
    made.set(key, entry);
    for (const e of made.values()) place(e);
    if (entry.landmarks && key !== 'backbay') await landmarks(entry);   // Back Bay's are the most work: they wait for the first flight
  }
  function attach(entry, tile, mask) {
    if (!tile.children.length) return;
    tile.traverse(o => { o.castShadow = o.receiveShadow = false; });
    wire(tile);
    unruled(tile);
    const b = new T.Box3().setFromObject(tile);
    tile.userData = { ...tile.userData, x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, box: [b.min.x, b.min.z, b.max.x, b.max.z], mask };
    entry.group.add(tile);
    entry.tiles.push(tile);
  }
  // Landmarks of a neighbour, one by one, so the street shows only the near ones.
  async function landmarks(e) {
    e.landmarks = false;
    const { data } = await prep(e.key), nowhere = { addObstacle() {} }, special = new T.Group();
    await breathe();
    if (e.key === 'zakim') zakim(special, nowhere);
    else special.add((await pace(landmarkSteps(T, nowhere, { monuments: data.monuments, mobile, replaced, skip: [...lentAway, ...twinned] }))).group);
    for (const c of special.children.flatMap(c => c.isMesh ? [c] : [...c.children])) attach(e, new T.Group().add(c), 0);
    place(e);
  }
  function release(e) {
    root.remove(e.group);
    e.group.traverse(o => o.geometry?.dispose());
    made.delete(e.key);
  }
  function place(e) {
    if (!current) return;
    const m = MAPS[e.key], here = MAPS[current], [x, z] = convert(e.key, current, 0, 0);
    e.group.position.set(x, 0, z);
    e.group.rotation.y = m.angle - here.angle;
    e.group.scale.x = m.angle || here.angle ? 1 : m.k / here.k;     // east-west scale of each map's own latitude
    e.group.updateMatrixWorld(true);
    // A building the current map holds is drawn by it in detail; one that a loaded map earlier in the list holds, by that one.
    let skip = 1 << KEYS.indexOf(current);
    for (const k of whole) skip |= 1 << KEYS.indexOf(k);
    skip |= skip << KEYS.length;
    KEYS.slice(0, KEYS.indexOf(e.key)).forEach((k, i) => { if (made.has(k)) skip |= 1 << i; });
    for (const t of e.tiles) {
      t.userData.off = !!(t.userData.mask & skip) || !!t.userData.lent && (current === 'backbay' || whole.includes('backbay'));
      if (t.userData.flat) t.traverse(o => { if (o.isMesh) o.renderOrder = ['beacon', 'common', 'civic'].includes(current) ? -6.5 : -4.5; });   // under the draped hill
    }
    const twin = current === 'backbay';
    for (const h of e.heroes?.list || []) h.base = !(twin && twinHeroes.has(h.h.name)) && !within(here, ...convert(e.key, current, h.x, h.z)) && !whole.some(k => within(MAPS[k], ...convert(e.key, k, h.x, h.z)));
    e.group.visible = e.key !== current && !whole.includes(e.key);
  }
  async function load(e, s, aloft) {
    busy = true;
    const list = KEYS.filter(k => k !== current && !made.has(k) && !failed.has(k)), [x, y] = out(MAPS[current], 0, 0);
    const close = list.filter(k => gap(k, e, s) < reach + 300).sort((a, b) => gap(a, e, s) - gap(b, e, s));
    const next = close[0] || (aloft ? list.filter(k => Math.hypot(MAPS[k].e - x, MAPS[k].s - y) < 4200)
      .sort((a, b) => Math.hypot(MAPS[a].e - x, MAPS[a].s - y) - Math.hypot(MAPS[b].e - x, MAPS[b].s - y))[0] : null);
    const late = aloft && [...made.values()].find(m => m.landmarks);
    if (late && !close[0]) await landmarks(late).catch(err => console.error(err));
    else if (next) await build(next).catch(err => { console.error(err); failed.add(next); });
    busy = false;
  }
  let airing = null;   // one build of the air layer, however many frames ask while it loads
  const airLayer = () => airing ??= Promise.all([
    createHighways(T, scene, { mobile, wire }),
    createCanopyFar(T, scene, { mobile, wire }),
  ]).then(([hw, cp]) => {
    air = [hw, cp];
    for (const a of air) stopAtFar(a.root);
    if (airAt) for (const a of air) a.enter(airAt);
    return air;
  }).catch(e => { airing = null; throw e; });
  const smooth = T.MathUtils.smoothstep;
  function seat() {
    if (!current) return;
    const m = MAPS[current];
    cut.cutPlan.value.set(m.e, m.s, 0, 0);
    cut.cutMate.value.forEach((v, i) => { const o = whole[i] && MAPS[whole[i]], b = o?.box; if (b) v.set(b[0] + o.e, b[1] + o.s, b[2] + o.e, b[3] + o.s); else v.set(0, 0, 0, 0); });
  }
  function hand() {
    const now = joined.filter(k => mixOf(k) >= 1);
    if (now.join() === whole.join()) return;
    whole = now;
    seat();
    for (const e of made.values()) place(e);
  }
  return {
    root,
    get loaded() { return [...made.keys()]; },
    get complete() {
      if (!current) return false;
      const [x, y] = out(MAPS[current], 0, 0);
      return !busy && KEYS.every(k => k === current || made.has(k) || failed.has(k) || Math.hypot(MAPS[k].e - x, MAPS[k].s - y) >= 4200);
    },
    enter(key) {
      current = key; airAt = key;
      surfaces();
      const m = MAPS[key], [a, b, c, d] = m.box;
      cut.cutBox.value.set(a, b, c, d);
      cut.cutTurn.value.set(Math.cos(m.angle), Math.sin(m.angle), m.k);
      if (mobile) { for (const e of [...made.values()]) if (e.band !== key) release(e); unprep([key, ...touching(key), ...touching(key).flatMap(touching)]); }
      seat();
      for (const e of made.values()) place(e);
      for (const a of air || []) a.enter(key);
    },
    join(keys) {
      joined = keys;
      hand();
    },
    // Once a frame. y: height above the ground. outer: the horizon boxes, by district.
    update(camera, pixels, y, flying, outer) {
      if (!current) return;
      hand();
      const p = camera.position, edge = margin(MAPS[current], p.x, p.z);
      lift = flying ? smooth(y, 5, 36) : 0;
      // Phones fly over the horizon boxes as before; up to rooftop height they show the street past the edge.
      const street = edge < reach ? 1 - lift : 0, aloft = !mobile && lift > 0;
      root.visible = street > 0 || aloft;
      if (aloft) airLayer().catch(e => console.error(e));
      for (const layer of air || []) layer.update(camera, flying, lift);   // also on landing, so the highways go
      if (!root.visible) return;
      [spot[0], spot[1]] = out(MAPS[current], p.x, p.z);
      if (!busy) load(spot[0], spot[1], aloft).catch(e => console.error(e));
      for (const e of made.values()) {
        const box = outer?.get(e.key);
        if (box) box.visible = mobile || e.key === current || !e.group.visible;
        if (!e.group.visible) continue;
        const [x, z] = convert(current, e.key, p.x, p.z);
        for (const t of e.tiles) {
          const u = t.userData;
          if (u.off) { t.visible = false; continue; }
          const [a, b, c, d] = u.box, near = Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d));
          const s = Math.max(aloft ? lift * (1 - smooth(Math.hypot(u.x - x, u.z - z), 3700, 4300)) : 0, street * (1 - smooth(near, reach - 150, reach)));
          t.visible = s > .002;
          t.scale.y = Math.max(.001, s);
        }
        if (!e.heroes) continue;
        for (const h of e.heroes.list) h.holder.visible = h.base && (aloft || Math.hypot(h.x - x, h.z - z) - h.half < reach);
        e.heroes.update(camera, pixels);
      }
    },
  };
}

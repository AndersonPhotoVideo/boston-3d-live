// Back Bay streetscape: street trees (OSM positions), Boston gas lamps (OSM positions).
// createStreetscape(THREE, BGU, world, B, opts) -> { group, update(x, z, force, overview, camera), stats, trees, lamps }
// opts.keepClear: [{x, z, r}] areas with no trees or lamps (spawn). Trees and lamps are instanced with a near/far LOD.
import { lotLines } from './lots.js';
import { LOTS } from './road-lots.js';
import { streetView, uploadInstances } from './furniture.js';
import { LINE_TREES } from './aerial/line-trees.js';
import { onTod } from './night.js';
import { applySurface, microFinish, SURF, SURF_U } from './surfaces.js';
import { foliageAtlas, growTree } from './canopy.js';
import { plantLawns } from './lawns.js';
import { finish } from './steps.js';
import { soften, reach, watch, REACH_V, eyeUniform } from './dissolve.js';
import { narrowSteps } from './narrow.js';
import { swap } from './street-share.js';
import { sparse } from './sight.js';
import { cardShape, cardMaterial } from './tree-cards.js';
import { streetTrees } from './aerial/streets.js';
import { terrain } from './terrain.js';

const GONE = { fenway: [[600.4, -15.6]], civic: [[452, -190.5]], eastcambridge: [[-390.2, 324.3]], northend: [[111.8, 209.7]] };

export function createStreetscape(THREE, BGU, world, B, opts = {}) { return finish(streetscapeSteps(THREE, BGU, world, B, opts)); }
// The same, a piece at a time (js/steps.js).
// How far trees are drawn: farther while driving, and farther again as you rise, until the whole district is in view.
export const treesTo = (mobile, k, above, overview) => { const g = (mobile ? 275 : 480) * k, high = mobile ? 520 : 900, u = overview ? 1 : Math.min(1, Math.max(0, (above - 12) / 45)); return Math.max(g, g + (high - g) * u); };
export function* streetscapeSteps(THREE, BGU, world, B, opts = {}) {
  const mobile = !!opts.mobile;
  const SY = 0.15;
  let NEAR_TREE = opts.nearTree ?? (mobile ? 52 : 83), FAR_TREE = opts.farTree ?? (mobile ? 275 : 480);
  let NEAR_LAMP = mobile ? 110 : 170;
  const view = streetView(THREE, mobile);
  const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const group = new THREE.Group(); group.name = 'BackBayStreetscape';
  const V3 = THREE.Vector3;

  // ---------- leaf card texture ----------
  const leafTex = opts.district ? foliageAtlas(THREE) : (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(7);
    // Twigs radiating from the card centre, with paired lanceolate leaves.
    for (let i = 0; i < 30; i++) {
      const angle = i * 2.4, length = 55 + r() * 57;
      g.save(); g.translate(128, 128); g.rotate(angle);
      g.strokeStyle = '#50442b'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(length, 0); g.stroke();
      for (let k = 0; k < 23; k++) {
        const x = length * (k + 1) / 23, side = k % 2 ? 1 : -1, shade = x / 112 + r() * 0.45;
        g.fillStyle = 'rgb(' + (42 + 40 * shade | 0) + ',' + (62 + 42 * shade | 0) + ',' + (26 + r() * 26 | 0) + ')';
        g.save(); g.translate(x, 0); g.rotate(side * (0.5 + r() * 0.95));
        const h = 10 + r() * 11;
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(h * 0.4, -10, h, 0);
        g.quadraticCurveTo(h * 0.5, 9, 0, 0); g.fill();
        g.strokeStyle = 'rgba(198,182,95,0.32)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(h * 0.8, 0); g.stroke();
        g.restore();
      }
      g.restore();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const M = Object.assign({
    bark: applySurface(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), SURF.BARK),
    leaves: new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: opts.district ? .245 : .33, side: THREE.DoubleSide, vertexColors: true, roughness: 0.75 }),
    iron: microFinish(THREE, new THREE.MeshStandardMaterial({ color: opts.district === 'cambridgeport' ? 0x253935 : 0x0d0e10, roughness: 0.45, metalness: 0.6 }), { scale: 3.1, slope: .16, tone: .1, rough: .2, pits: .2, wave: .02 }),
    lampGlass: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc982, emissiveIntensity: opts.lampGlow ?? 0.6, roughness: 0.2 }),
  }, opts.materials || {});
  // backlit leaves glow when the camera looks toward the sun through the canopy
  const sunDir = opts.sunDir || new THREE.Vector3(0.5, 0.3, 0.8).normalize(), glowDir = sunDir.clone();
  M.leaves.onBeforeCompile = sh => {
    sh.uniforms.uSunDir = { value: glowDir };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLW;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec4 lw = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    lw = instanceMatrix * lw;
  #endif
    vLW = (modelMatrix * lw).xyz; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLW;\nuniform vec3 uSunDir;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal *= faceDirection;')
      .replace('#include <opaque_fragment>', `{ float tr = pow(max(dot(normalize(vLW - cameraPosition), uSunDir), 0.0), 5.0);
    outgoingLight += diffuseColor.rgb * vec3(1.0, 0.82, 0.5) * tr * 2.4; }
  #include <opaque_fragment>`);
  };
  M.leaves.customProgramCacheKey = () => 'leaf-translucent';

  // ---------- small builder ----------
  class GB {
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
    v(p, n, uv, c) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(uv[0], uv[1]); this.c.push(c[0], c[1], c[2]); return this.p.length / 3 - 1; }
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      g.setIndex(this.i); g.computeBoundingSphere(); return g;
    }
  }
  function tube(gb, a, b, r0, r1, seg, col) {
    const ax = new V3().subVectors(b, a).normalize();
    const t = Math.abs(ax.y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0);
    const u = new V3().crossVectors(ax, t).normalize(), w = new V3().crossVectors(ax, u);
    const base = gb.p.length / 3, L = a.distanceTo(b);
    for (let k = 0; k <= seg; k++) {
      const ang = k / seg * Math.PI * 2, n = new V3().addScaledVector(u, Math.cos(ang)).addScaledVector(w, Math.sin(ang));
      gb.v(new V3().copy(a).addScaledVector(n, r0), n, [k / seg, 0], col);
      gb.v(new V3().copy(b).addScaledVector(n, r1), n, [k / seg, L], col);
    }
    for (let k = 0; k < seg; k++) { const i = base + k * 2; gb.i.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); }
  }

  // ---------- procedural trees ----------
  const SPECIES = {
    elm: { trunk: 3.2, rad: 0.36, limbs: 3, limbTilt: 0.42, len: 5.6, depth: 3, lenK: 0.7, spread: 0.55, clump: 3.4, droop: 0.25, bark: [0.075, 0.066, 0.056] },
    maple: { trunk: 2.4, rad: 0.27, limbs: 4, limbTilt: 0.75, len: 3.6, depth: 3, lenK: 0.72, spread: 0.7, clump: 2.9, droop: 0.05, bark: [0.085, 0.074, 0.062] },
    locust: { trunk: 2.3, rad: 0.2, limbs: 3, limbTilt: 0.6, len: 3.1, depth: 3, lenK: 0.7, spread: 0.65, clump: 2.2, droop: 0.12, bark: [0.07, 0.06, 0.05] },
  };
  function makeTree(sp, seed, lod) {
    const S = SPECIES[sp], r = rng(seed), wood = new GB(), clumps = [];
    const seg = lod ? 4 : 9;
    const top = new V3((r() - 0.5) * 0.4, S.trunk, (r() - 0.5) * 0.4);
    const flare = new V3(0, 0.45, 0);
    if (!lod) {
      tube(wood, new V3(0, -0.07, 0), flare, S.rad * 1.55, S.rad, seg, S.bark);
      for (let k = 0; k < 5; k++) {
        const theta = k * Math.PI * 0.4;
        tube(wood, flare, new V3(Math.cos(theta) * S.rad * 1.86, -0.04, Math.sin(theta) * S.rad * 1.86), S.rad * 0.7, 0.06, 4, S.bark);
      }
    }
    tube(wood, lod ? new V3(0, -0.2, 0) : new V3(0, 0.4, 0), top, S.rad * 1.04, S.rad * 0.74, seg, S.bark);
    function limb(p, dir, len, rad, depth) {
      const end = new V3().copy(p).addScaledVector(dir, len);
      const origin = new V3().copy(p).addScaledVector(dir, -rad * 0.7);
      if (!lod || depth === S.depth) tube(wood, origin, end, rad, rad * 0.61, lod ? 3 : depth + 3, S.bark);
      if (lod) {
        clumps.push([end, S.clump * 2.35]);
        clumps.push([end.clone().addScaledVector(dir, len * 0.74), S.clump * 2.6]);
        return;
      }
      if (depth <= 1) clumps.push([end, S.clump * (0.9 + r() * 0.42)]);
      if (depth === 0) return;
      const kids = 2;
      for (let k = 0; k < kids; k++) {
        const d = new V3().copy(dir);
        const axis = new V3(r() - 0.5, 0, r() - 0.5).normalize();
        d.applyAxisAngle(axis, S.spread * (0.6 + r() * 0.6));
        d.y = Math.max(-0.18, d.y - S.droop * (S.depth - depth + 1) * 0.45); d.normalize();
        limb(end, d, len * S.lenK * (0.8 + r() * 0.4), rad * 0.56, depth - 1);
      }
    }
    const a0 = r() * Math.PI * 2;
    for (let k = 0; k < S.limbs; k++) {
      const a = a0 + k / S.limbs * Math.PI * 2 + (r() - 0.5) * 0.5;
      const dir = new V3(Math.sin(a) * Math.sin(S.limbTilt), Math.cos(S.limbTilt), Math.cos(a) * Math.sin(S.limbTilt)).normalize();
      limb(top, dir, S.len * (0.85 + r() * 0.3), S.rad * 0.63, S.depth);
    }
    // Normals point out of the crown for soft volume shading.
    const cen = new V3(); clumps.forEach(([p]) => cen.add(p)); cen.multiplyScalar(1 / clumps.length);
    let R = 0.1; clumps.forEach(([p]) => { R = Math.max(R, p.distanceTo(cen)); });
    const leaves = new GB();
    for (const [p, s] of clumps) {
      const out = new V3().subVectors(p, cen), outer = Math.min(1, out.length() / R);
      const nrm = out.normalize().multiplyScalar(0.8).add(new V3(0, 0.45, 0)).normalize();
      const shade = 0.28 + 0.72 * (0.45 * outer + 0.55 * Math.min(1, (p.y - cen.y + R) / (2 * R)));
      const col = [shade * (0.9 + r() * 0.2), shade, shade * (0.85 + r() * 0.2)];
      for (let q = 0; q < (lod || mobile ? 2 : 3); q++) {
        const a = new V3(r() - 0.5, (r() - 0.5) * 0.6, r() - 0.5).normalize();
        const b = new V3().crossVectors(a, new V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize()).normalize();
        const base = leaves.p.length / 3, h = s / 2;
        for (const [sa, sb, uv] of [[-1, -1, [0, 0]], [1, -1, [1, 0]], [1, 1, [1, 1]], [-1, 1, [0, 1]]])
          leaves.v(new V3().copy(p).addScaledVector(a, sa * h).addScaledVector(b, sb * h), nrm, uv, col);
        leaves.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    return { wood: wood.geo(), leaves: leaves.geo(), height: cen.y + R };
  }

  // ---------- Boston gas lamp ----------
  function makeLamp() {
    const parts = [], glass = [];
    const cyl = (r0, r1, h, y, seg = 8) => parts.push(new THREE.CylinderGeometry(r1, r0, h, seg).translate(0, y + h / 2, 0));
    cyl(0.18, 0.15, 0.21, -0.09); cyl(0.13, 0.11, 0.45, 0.12); cyl(0.11, 0.095, 0.08, 0.57);
      cyl(0.085, 0.06, 2.0, 0.65, 12); cyl(0.095, 0.095, 0.06, 1.25); cyl(0.07, 0.07, 0.06, 2.55);
      // Cast base flutes, collars and turned moulding below the lantern.
      for(let j=0;j<10;j++)parts.push(new THREE.CylinderGeometry(.016,.02,.42,5)
        .translate(.117,.343,0).rotateY(j*Math.PI*.2));
      for(const h of [.1,.52,.595,1.26,2.52,2.66]){
        const r=h<.25?.158:h<.62?.129:h<2?.098:.092;
        cyl(r,r,.031,h,12);
      }
    parts.push(new THREE.BoxGeometry(0.62, 0.035, 0.035).translate(0, 2.5, 0));          // ladder rest
    cyl(0.1, 0.13, 0.1, 2.65, 8);
    // tapered square lantern, wider at the top
    const lant = new THREE.CylinderGeometry(0.24, 0.15, 0.55, 4, 1, true).rotateY(Math.PI / 4).translate(0, 3.025, 0);
    glass.push(lant);
    // Each rib follows the precise taper of the glass, from sill to cap.
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2;
      parts.push(new THREE.BoxGeometry(0.026, 0.57, 0.026).rotateZ(-Math.atan2(0.09, 0.55))
        .translate(0.195, 3.025, 0).rotateY(a));
    }
    parts.push(new THREE.CylinderGeometry(0.18, 0.15, 0.04, 4).rotateY(Math.PI / 4).translate(0, 2.75, 0));
    cyl(0.08, 0.045, 0.06, 3.49);
    parts.push(new THREE.CylinderGeometry(0.06, 0.28, 0.2, 4).rotateY(Math.PI / 4).translate(0, 3.4, 0));
    parts.push(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 4).rotateY(Math.PI / 4).translate(0, 3.31, 0));
    parts.push(new THREE.SphereGeometry(0.05, 6, 4).translate(0, 3.55, 0));
    const strip = g => { const n = g.toNonIndexed(); for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; };
    return { iron: BGU.mergeGeometries(parts.map(strip)), glass: BGU.mergeGeometries(glass.map(strip)) };
  }

  // ---------- placement ----------
  const r = rng(opts.seed ?? 4242);
  const treeVariants = ['elm', 'maple', 'locust'].map((sp, i) => opts.district ? {
    near: growTree(THREE, i, false, mobile), far: growTree(THREE, i, true, mobile),
  } : ({
    near: makeTree(sp, i * 101 + 5, 0), far: makeTree(sp, i * 101 + 5, 1),
  }));
  yield;
  const keep = opts.keepClear || [], elevation = opts.elevation || (() => 0);
  const clear = (x, z, pad) => !keep.some(k => Math.hypot(k.x - x, k.z - z) < pad + k.r);
  const trees = [], lamps = [];
  const hill = opts.district === 'tiles' && terrain('common');
  const rows = hill && streetTrees.map(t => ({ x: t.x, z: t.z, y: SY + hill(t.x, t.z) + t.up, generated: true, own: false, v: t.v, rot: t.rot, s: t.size, tint: t.tint }));
  function plant(x, z, rd, generated = false, own = null) {
    const q = own || r;
    if (!clear(x, z, 0.38) || world.submerged?.(x, z)) return;
    if (rd && rd.dist < rd.width * 0.5 + 0.24) return;
    const mall = rd && rd.name === 'Commonwealth Avenue' && rd.dist < 26;
    const tight = rd && (rd.width < 7 || opts.district === 'beacon');
    // A park tree a hero asks for (`own`): an elm or a maple, from its own dice so no street tree's look changes.
    const v = own ? (q() < 0.55 ? 0 : 1) : tight ? (r() < 0.7 ? 2 : 1) : mall ? (r() < 0.85 ? 0 : 1) : (r() < 0.25 ? 0 : r() < 0.6 ? 1 : 2);
    const s = own ? 0.95 + q() * 0.3 : (tight ? 0.8 : 0.85) + r() * (tight ? 0.23 : 0.38);
    const tree = { x, z, y: SY + elevation(x, z), generated, own: !!own, v, rot: q() * Math.PI * 2, s,
      tint: [0.75 + q() * 0.55, 0.85 + q() * 0.32, 0.75 + q() * 0.26] };
    // A mapped tree whose point falls inside a building (a mis-placed OSM node) is dropped; the dice above are already rolled, so every other tree keeps its look.
    if (opts.district === 'backbay' && !generated && world.collide?.(x, z, 0).hit) return;
    trees.push(tree);
    trunk(tree);
  }
  function trunk(t) {
    if (!world.addObstacle) return;
    const o = [], radius = [0.36, 0.27, 0.2][t.v] * t.s;
    for (let k = 0; k < 6; k++) o.push([t.x + Math.cos(k * Math.PI / 3) * radius, t.z + Math.sin(k * Math.PI / 3) * radius]);
    t.solid = world.addObstacle(o);
  }
  function foot(l) {
    if (world.addObstacle) l.solid = world.addObstacle([[l.x - 0.15, l.z - 0.15], [l.x + 0.15, l.z - 0.15], [l.x + 0.15, l.z + 0.15], [l.x - 0.15, l.z + 0.15]]);
  }
  function lamp(x, z, rd, generated = false) {
    if (!clear(x, z, 0.2) || (rd && rd.dist < rd.width * 0.5 + 0.1)) return;
    const post = { x, z, y: SY + elevation(x, z), generated, rot: rd ? Math.atan2(-rd.dir[1], rd.dir[0]) : r() * Math.PI };
    if (opts.district === 'backbay' && !generated && world.collide?.(x, z, 0).hit) return; // a lamp node inside a building
    if (opts.district === 'cambridgeport' && rd?.name === 'Memorial Drive') post.tall = true;
    lamps.push(post);
    foot(post);
  }
  // A hero marked `ghost` takes over some buildings: until everything is planted they still stand here as solids, so the dice fall as they always did.
  const ghosts = (B.ghosts || []).map(f => { const ring = []; for (let i = 0; i < f.length; i += 2) ring.push([f[i], f[i + 1]]); return world.addObstacle(ring); });
  for (let i = 0; i < (B.trees?.length || 0); i += 2) {
    const x = B.trees[i], z = B.trees[i + 1];
    plant(x, z, world.nearestRoadPoint(x, z));
    yield;
  }
  for (let i = 0; i < (B.lamps?.length || 0); i += 2) {
    const x = B.lamps[i], z = B.lamps[i + 1];
    lamp(x, z, world.nearestRoadPoint(x, z));
    yield;
  }
  // District extracts can omit OSM nodes. Fill sparse areas from the kerb
  // geometry, keeping mapped trees and lamps authoritative.
  const streets = world.pieces.filter(p => !p.service && p.name && !p.bridge && p.drawn &&
      /^(residential|unclassified|secondary|tertiary|living_street)$/.test(p.type));
  const span = streets.reduce((sum, p) => sum + p.L, 0);
  const addTrees = trees.length < span / 50, addLamps = lamps.length < span / 90;
  if (addTrees || addLamps) for (const pc of streets) {
    yield;
    const line = pc.drawn;
    for (const side of [-1, 1]) {
      let s = 5 + 5 * r();
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i], len = Math.hypot(b[0]-a[0], b[1]-a[1]);
        if (len < 0.01) continue;
        const dx = (b[0]-a[0])/len, dz = (b[1]-a[1])/len;
        for (; s < len; s += 9 + r()*7) {
          if (i === line.length - 1 && len - s < 4) continue;
          const light = addLamps && (!addTrees || r() < 0.36);
          if (!light && !addTrees) continue;
          const off = side * (pc.w/2 + (light ? 0.57 : 0.88));
          const x = a[0] + dx*s - dz*off, z = a[1] + dz*s + dx*off;
          if (world.collide?.(x, z, light ? 0.65 : 1.05).hit) continue;
          const rd = world.nearestRoadPoint(x, z);
          if (!rd || rd.name !== pc.name) continue;
          if (light) {
            if (!lamps.some(l => (l.x-x)**2 + (l.z-z)**2 < 15*15)) lamp(x, z, rd, true);
          } else if (!trees.some(t => (t.x-x)**2 + (t.z-z)**2 < 8*8)) plant(x, z, rd, true);
        }
        s -= len;
      }
    }
  }
  // Lamp posts standing on bridge decks (overpasses.js): no obstacle, they are far above any street below
  for (const d of world.overpass?.lamps?.() ?? []) lamps.push({ x: d.x, z: d.z, y: elevation(d.x, d.z) + d.h, generated: false, rot: d.rot });
  if (opts.district === 'cambridgeport') for (const pc of world.pieces) {
    if (pc.name !== 'Memorial Drive' || !pc.drawn || B.roads[pc.ri][3] & 2) continue;
    for (const side of [-1, 1]) {
      let s = side < 0 ? 8 : 15;
      for (let i = 1; i < pc.drawn.length; i++) {
        const [x, z] = pc.drawn[i - 1], dx = pc.drawn[i][0] - x, dz = pc.drawn[i][1] - z, len = Math.hypot(dx, dz);
        for (; s < len; s += 14) {
          const off = side * (pc.w / 2 + 1.45), a = x + (dx * s - dz * off) / len, b = z + (dz * s + dx * off) / len;
          const rd = world.nearestRoadPoint(a, b);
          if (rd?.name !== pc.name || rd.dist < rd.width / 2 + .65 || world.collide?.(a, b, 1).hit || world.submerged?.(a, b)) continue;
          if (!lamps.some(l => Math.hypot(l.x - a, l.z - b) < 29)) lamp(a, b, rd, true);
          else if (!trees.some(t => Math.hypot(t.x - a, t.z - b) < 9)) plant(a, b, rd, true);
        }
        s -= len;
      }
    }
    yield;
  }
  const bays = B.lots || LOTS[opts.district];
  if (bays?.length) group.add(lotLines(THREE, bays));

  yield;
  for (const o of ghosts) o.minH = 99;
  // Trees that heroes ask for (the Prado, Copp's Hill): the same elms and maples, planted last with their own dice.
  { const own = rng(9001); for (let i = 0; i < (B.heroTrees?.length || 0); i += 2) plant(B.heroTrees[i], B.heroTrees[i + 1], null, false, own); }
  const late = [], line = LINE_TREES[opts.district];
  const settle = () => { for (const o of late.splice(0)) o.minH = 0; };
  if (line) {
    const solid = (x, z, radius, n) => { const o = world.addObstacle?.(Array.from({ length: n }, (_, k) => { const a = (k + .5) * 2 * Math.PI / n; return [x + Math.cos(a) * radius, z + Math.sin(a) * radius]; })); if (o) { o.minH = 99; late.push(o); } return o; };
    for (const [x, z, v, s, rot, ...tint] of line.trees) {
      trees.push({ x, z, y: SY + elevation(x, z), generated: true, v, rot, s, tint, solid: solid(x, z, [.36, .27, .2][v] * s, 6) });
    }
    for (const [x, z, rot] of line.lamps) lamps.push({ x, z, y: SY + elevation(x, z), generated: true, rot, solid: solid(x, z, .2, 4) });
  }

  // ---------- instanced meshes ----------
  yield;
  const WHITE = new THREE.Color(1, 1, 1);
  const mk = (geo, mat, n, shadow = true, tinted = false) => {
    soften(mat);
    const m = sparse(new THREE.InstancedMesh(geo, mat, Math.max(1, n))); m.castShadow = shadow; m.receiveShadow = true;
    if (tinted) m.setColorAt(0, WHITE);
    m.count = 0; group.add(m); return m;
  };
  const perVar = treeVariants.map((_, v) => trees.filter(t => t.v === v).length);
  const treeMesh = treeVariants.map((tv, v) => ({
    nearWood: mk(tv.near.wood, M.bark, perVar[v]), nearLeaf: mk(tv.near.leaves, M.leaves, perVar[v]),
    farWood: mk(tv.far.wood, M.bark, perVar[v], false), farLeaf: mk(tv.far.leaves, M.leaves, perVar[v], false, true),
  }));
  treeMesh.forEach(tm => { tm.nearLeaf.setColorAt(0, WHITE); });
  if (opts.cards) {
    const card = cardMaterial(THREE, glowDir), crowns = treeVariants.map(tv => { const b = new THREE.Box3().setFromBufferAttribute(tv.near.leaves.attributes.position).union(new THREE.Box3().setFromBufferAttribute(tv.near.wood.attributes.position)), s = b.getBoundingSphere(new THREE.Sphere()); s.radius *= 1.25; return s; });
    treeMesh.forEach((tm, v) => { tm.card = mk(cardShape(THREE, v), card, perVar[v], false, true); tm.card.sparse.reach = crowns[v]; tm.card.name = 'Tree cards'; tm.nearWood.name = 'Tree wood'; tm.nearLeaf.name = 'Tree leaves'; });
  }
  const sets = treeMesh.flatMap(tm => [[tm.nearWood, tm.nearLeaf], [tm.farWood, tm.farLeaf, ...(tm.card ? [tm.card] : [])]]);
  const pool = (set, n) => {
    const old = set[0].instanceMatrix, tint = set[1].instanceColor;
    set[0].instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16).setUsage(THREE.DynamicDrawUsage);
    if (old.count <= n) set[0].instanceMatrix.array.set(old.array);
    const next = tint && new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    if (next && tint.count <= n) next.array.set(tint.array);
    for (const m of set) { m.instanceMatrix = set[0].instanceMatrix; if (m.instanceColor) m.instanceColor = next; }
  };
  const room = (set, n) => { if (opts.cards && n >= set[0].instanceMatrix.count) pool(set, Math.max(64, n + 1, set[0].instanceMatrix.count * 2)); };
  if (opts.cards) for (const set of sets) pool(set, 64);
  const sizes = treeVariants.map(tv => { const b = new THREE.Box3().setFromBufferAttribute(tv.near.leaves.attributes.position); return [b.max.y, Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z)]; });
  const lead = treeMesh.map(() => 0), all = treeMesh.map(() => 0);
  for (const [v, tm] of treeMesh.entries()) for (const m of [tm.farWood, tm.farLeaf]) {
    let n = 0;
    m.castShadow = true;
    m.onBeforeShadow = (r, o, c, sc) => { n = m.count; if (!sc.userData.wide) m.count = lead[v]; else if (tm.card) m.count = all[v]; };
    m.onAfterShadow = () => { m.count = n; };
  }
  const lampGeo = makeLamp();
  const lampIron = mk(lampGeo.iron, M.iron, lamps.length), lampGlass = mk(lampGeo.glass, M.lampGlass, lamps.length, false);
  // By night each lantern gets a soft additive glow that always faces the viewer (the ground pool is baked: js/materials.js).
  const haloMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uGain: { value: 1 }, uEye: eyeUniform },
    vertexShader: REACH_V + 'varying vec2 vUv; void main(){ vUv=uv; vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,3.1,0.,1.); c.xy+=position.xy*3.4*(1.-reachOf(instanceMatrix[3].xz).y); gl_Position=projectionMatrix*c; }',
    fragmentShader: 'uniform float uGain; varying vec2 vUv; void main(){ float d=length(vUv-.5)*2.; float g=exp(-d*d*14.)*.9+exp(-d*d*4.5)*.14; float e=clamp(1.-d,0.,1.); gl_FragColor=vec4(vec3(1.,.66,.34)*g*uGain*e*e,1.); }',
  });
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), haloMat, Math.max(1, lamps.length));
  sparse(halos, new THREE.Sphere(new V3(0, 3.1, 0), 4)); halos.count = 0; halos.renderOrder = 4; halos.name = 'Lamp glow'; group.add(halos);
  let night = 0;
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new V3(), pos = new V3(), UPV = new V3(0, 1, 0), colr = new THREE.Color();

  const tilt = new THREE.Quaternion();
  const stats = { trees: trees.length, lamps: lamps.length,
    generatedTrees: trees.filter(t => t.generated).length, generatedLamps: lamps.filter(t => t.generated).length,
    nearTrees: 0, farTrees: 0, lampsShown: 0 };
  let again = false;
  yield;
  const lawns=opts.district ? plantLawns(world,mobile) : null;
  yield;
  const base = [NEAR_TREE, FAR_TREE, NEAR_LAMP];
  let reachNow = 1, reachTo = 1, treeEnd = FAR_TREE, bandsFor = '';
  const spread = k => { reachNow = k; [NEAR_TREE, FAR_TREE, NEAR_LAMP] = base.map((d, i) => d*(i ? k : Math.min(k, 1.15))); };
  // `now`: at once (a district built aside). Otherwise the reach grows over about half a second, so nothing jumps as you get in the car.
  const setReach = (k, now) => { reachTo = k; if (now) spread(k); };
  function bands() {
    const key = NEAR_TREE + ',' + treeEnd + ',' + NEAR_LAMP;
    if (key === bandsFor) return;
    bandsFor = key;
    for (const tm of treeMesh) {
      for (const m of [tm.nearWood, tm.nearLeaf]) reach(m.geometry, 0, 1, NEAR_TREE, SWAP);
      for (const m of [tm.farWood, tm.farLeaf, tm.card]) if (m) reach(m.geometry, NEAR_TREE, SWAP, treeEnd, treeEnd*.2);
    }
    for (const m of [lampIron, lampGlass, halos]) reach(m.geometry, 0, 1, NEAR_LAMP, NEAR_LAMP*.28);
  }
  const inSharp = (x, z, tall, crown, sun, flat) => Math.abs(x*sun.z - z*sun.x)/flat < 62 + crown && Math.abs((x*sun.x + z*sun.z)/flat*sun.y) < 66 + tall;
  const SWAP = mobile ? 18 : 22;   // metres over which the near and far tree trade places
  // above: metres of the eye over the ground. Distances are measured to the eye, so rising thins things out the way driving away does.
  function update(x, z, force = false, overview = false, camera, above = 0) {
    if (again) { again = false; force = true; }
    if (rows && trees[trees.length - 1] !== rows[rows.length - 1]) { trees.push(...rows); force = true; }
    settle();
    if (reachNow !== reachTo) { spread(Math.abs(reachTo - reachNow) < .03 ? reachTo : reachNow + Math.sign(reachTo - reachNow)*.025); force = true; }
    const end = Math.round(treesTo(mobile, reachNow, above, overview)/4)*4;
    if (end !== treeEnd) { treeEnd = end; force = true; }
    bands();
    watch(x, above, z);
    glowDir.copy(sunDir).multiplyScalar(1 - .45 * Math.max(0, night * 2 - 1));
    lawns?.(x,z,overview,reachTo>1.2);
    if (!view.refresh(x, z, force, overview, camera)) return false;
    const sun = view.face(sunDir, group), flat = Math.hypot(sun.x, sun.z) || 1;
    lead.fill(0);
    const batches = group.children.filter(m => m.isInstancedMesh);
    for (let i = 0; i < batches.length; i++) batches[i].count = 0;
    stats.nearTrees = stats.farTrees = 0;
    const far = treeEnd, up2 = above*above, slack = overview ? 13 : 4;   // the lists are made again every few metres, so they reach a little past the bands
    const nearTo = (NEAR_TREE + slack)**2, farFrom = Math.max(0, NEAR_TREE - SWAP - slack)**2, lampTo = (NEAR_LAMP + slack)**2;
    for (let i = 0; i < trees.length; i++) {
      const t = trees[i], d2 = (t.x-x)**2 + (t.z-z)**2;
      if (d2 + up2 > (far + slack)**2 || !view.visible(t, d2, 21) && !view.shades(t, d2, sizes[t.v][0]*t.s, sizes[t.v][1]*t.s)) continue;
      const tm = treeMesh[t.v], near = d2 + up2 < nearTo;
      q.setFromAxisAngle(UPV, t.rot); sc.setScalar(t.s); pos.set(t.x, t.y, t.z); mtx.compose(pos, q, sc);
      colr.setRGB(t.tint[0], t.tint[1], t.tint[2]);
      if (near) { room(sets[t.v*2], tm.nearWood.count); tm.nearWood.setMatrixAt(tm.nearWood.count++, mtx); if (!opts.cards) tm.nearLeaf.setMatrixAt(tm.nearLeaf.count, mtx); tm.nearLeaf.setColorAt(tm.nearLeaf.count++, colr); stats.nearTrees++; }
      if (d2 + up2 > farFrom) {
        let n = tm.farWood.count++;
        room(sets[t.v*2 + 1], n); if (tm.card) tm.card.count++;
        tm.farLeaf.count++; stats.farTrees++;
        if (!near && !overview && inSharp(t.x-x, t.z-z, sizes[t.v][0]*t.s, sizes[t.v][1]*t.s, sun, flat)) {
          const k = lead[t.v]++;
          if (k < n) for (const a of new Set([tm.farWood.instanceMatrix, tm.farLeaf.instanceMatrix, tm.farLeaf.instanceColor])) a.array.copyWithin(n*a.itemSize, k*a.itemSize, (k + 1)*a.itemSize);
          n = k;
        }
        tm.farWood.setMatrixAt(n, mtx); if (!opts.cards) tm.farLeaf.setMatrixAt(n, mtx); tm.farLeaf.setColorAt(n, colr);
      }
    }
    if (up2 < lampTo) for (let i = 0; i < lamps.length; i++) {
      const l = lamps[i], d2 = (l.x-x)**2 + (l.z-z)**2;
      if (d2 + up2 > lampTo || !view.visible(l, d2, 4)) continue;
      q.setFromAxisAngle(UPV, l.rot); sc.set(1, l.tall ? 2.25 : 1, 1); pos.set(l.x, l.y, l.z); mtx.compose(pos, q, sc);
      lampIron.setMatrixAt(lampIron.count++, mtx); lampGlass.setMatrixAt(lampGlass.count++, mtx);
      if (night > .02) halos.setMatrixAt(halos.count++, mtx);
    }
    stats.lampsShown = lampIron.count;
    for (let i = 0; i < batches.length; i++) uploadInstances(batches[i]);
    if (opts.cards) treeMesh.forEach((tm, v) => { all[v] = tm.farWood.count; tm.farWood.count = tm.farLeaf.count = 0; });
    return true;
  }
  onTod('lamps:' + (opts.district || 'sim'), cur => {
    if (cur.night > .02 !== night > .02) again = true;
    night = cur.night;
    M.lampGlass.emissiveIntensity = (opts.lampGlow ?? 0.6) + 7 * cur.night;
    haloMat.uniforms.uGain.value = .75 * cur.night;
  });
  // Original stoops kept their places in the collision grid through the last tree and lamp.
  for (const o of world.shopObstacles || []) o.minH = 99;
  for (const o of world.shopBays || []) world.addObstacle(o);
  function prune() {
    for (const [x, z] of GONE[opts.district] || []) for (let i = trees.length - 1; i >= 0; i--) if (Math.hypot(trees[i].x - x, trees[i].z - z) < 1) {
      const [t] = trees.splice(i, 1);
      if (t.solid) { t.solid.minH = 99; t.solid.gone = true; }
    }
  }
  const widen = (mesh, n) => {
    if (mesh.instanceMatrix.count >= n) return;
    mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16);
    if (mesh.instanceColor) { mesh.instanceColor = null; mesh.setColorAt(0, WHITE); }
  };
  function adopt(mine) {
    if (!opts.street) return;
    settle();
    swap(trees, mine); swap(lamps, mine);
    for (const { up, ...t } of opts.street.trees) { trunk(t); trees.push({ ...t, y: SY + elevation(t.x, t.z) + up, generated: true, own: false }); }
    for (const { up, ...l } of opts.street.lamps) { if (up < .5) foot(l); lamps.push({ ...l, y: SY + elevation(l.x, l.z) + up, generated: true }); }
    treeMesh.forEach((tm, v) => { const n = trees.filter(t => t.v === v).length; for (const m of Object.values(tm)) widen(m, n); });
    for (const m of [lampIron, lampGlass, halos]) widen(m, lamps.length);
    Object.assign(stats, { trees: trees.length, lamps: lamps.length });
    again = true;
  }
  const narrow = opts.district ? yield* narrowSteps(THREE, BGU, world, B, opts) : null;
  return { settle, prune, adopt, group, sizes, update, grass: lawns?.grass, setReach, get reach() { return reachNow; }, stats, trees, lamps, materials: M, narrow };
}

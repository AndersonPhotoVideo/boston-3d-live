// Back Bay street furniture: street-name signs, traffic signals (animated), hydrants, Big Belly bins,
// parking meters, manholes and storm drains. Placed from world.junctions / world.pieces / data/meters.
// update(t, x, z, force, overview, camera) also accepts the driving sim's update(t).
import { pitSteps } from './tree-pits.js';
import { streetView, uploadInstances, uploadPrefix } from './furniture.js';
import { finish } from './steps.js';
import { soften, reach } from './dissolve.js';
import { microFinish } from './surfaces.js';
import { share } from './squeeze.js';
import { swap } from './street-share.js';
import { sparse } from './sight.js';
import { furnitureKit, extras, jets, HALF } from './street-furniture.js';

export function createProps(THREE, BGU, world, opts = {}) { return finish(propsSteps(THREE, BGU, world, opts)); }
// The same, a piece at a time (js/steps.js).
export function* propsSteps(THREE, BGU, world, opts = {}) {
  const SY = 0.15, group = new THREE.Group(); group.name = 'BackBayProps';
  const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const r = rng(4242);
  const mobile = !!opts.mobile, keep = opts.keepClear || [], owed = opts.street || null;
  const view = streetView(THREE, mobile);
  const elevation = opts.elevation || (() => 0);
  function clear(x, z, radius) {
    if (keep.some(k => Math.hypot(k.x-x, k.z-z) < k.r+radius) || world.collide?.(x, z, radius).hit) return false;
    if (world.street && [[0, 0], [radius, 0], [-radius, 0], [0, radius], [0, -radius]].some(([a, b]) => world.street.level(x + a, z + b) < SY - .001)) return false;
    const rd = world.nearestRoadPoint(x, z);
    return !rd || rd.dist > rd.width/2 + radius;
  }
  const V3 = THREE.Vector3, UP = new V3(0, 1, 0), AXIS = new V3(1, 0, 0);
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const perp = d => [-d[1], d[0]];
  const obstacle = (x, z, h) => world.addObstacle && world.addObstacle([[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]]);

  // ---------- geometry helpers: vertex-coloured, non-indexed parts merged into one geometry ----------
  const paint = (g, c) => {
    g = g.index ? g.toNonIndexed() : g;
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set(c, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    return g;
  };
  const merge = parts => BGU.mergeGeometries(parts);
  const cyl = (r0, r1, h, y, seg, c) => paint(new THREE.CylinderGeometry(r1, r0, h, seg).translate(0, y + h / 2, 0), c);
  const box = (w, h, d, x, y, z, c) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);

  const M = {
    body: microFinish(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.35 }), { scale: 2.6, slope: .035, tone: .06, rough: .16, pits: .04, wave: .03 }),
    lens: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    iron: microFinish(THREE, new THREE.MeshStandardMaterial({ color: 0x1b1a19, roughness: 0.6, metalness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }), { scale: 2.8, slope: .24, tone: .14, rough: .2, pits: .2, wave: 0 }),
  };
  const batches = [];
  const lay = batch => {
    const { list, slope } = batch;
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3(), p = new V3();
    const normal = new V3(), tilt = new THREE.Quaternion();
    const transforms = new Float32Array(list.length * 16);
    for (let i = 0; i < list.length; i++) {
      const it = list[i], anchor = it.anchor || it;
      q.setFromAxisAngle(UP, it.rot || 0);
      if (it.lean) q.multiply(tilt.setFromAxisAngle(AXIS, it.lean));
      if (opts.elevation && slope) {
        const { x, z } = it;
        normal.set(elevation(x-0.5, z) - elevation(x+0.5, z), 1, elevation(x, z-0.5) - elevation(x, z+0.5)).normalize();
        q.premultiply(tilt.setFromUnitVectors(UP, normal));
      }
      s.set(it.sx || 1, it.sy || 1, it.sz || 1);
      p.set(it.x, (it.y ?? SY) + elevation(anchor.x, anchor.z), it.z);
      mtx.compose(p, q, s).toArray(transforms, i * 16);
    }
    if (opts.spatial) {
      const grid = batch.grid = new Map();
      batch.local = [];
      for (let i = 0; i < list.length; i++) {
        const p = list[i].anchor || list[i], k = Math.floor(p.x / 80) * 65536 + Math.floor(p.z / 80);
        (grid.get(k) || grid.set(k, []).get(k)).push(i);
      }
    }
    batch.transforms = transforms;
    if (batch.active) batch.active = new Uint32Array(list.length);
  };
  const inst = (geo, mat, list, shadow = true, distance = 110, radius = 4, slope = false) => {
    soften(mat);
    const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
    mesh.count = 0; mesh.castShadow = shadow; mesh.receiveShadow = true;
    // The shared instance buffer's bounds are stale after compaction. Cull the
    // individual anchors explicitly instead of testing a district-sized sphere.
    sparse(mesh);
    group.add(mesh);
    const batch = { mesh, list, slope, radius, distance: distance * (mobile ? 0.74 : 1), active: mat === M.lens };
    lay(batch);
    batches.push(batch);
    return batch;
  };
  const rotTo = d => Math.atan2(-d[1], d[0]);       // local +X -> world (d.x, d.z)

  // ---------- junction corners ----------
  const corners = [];                                // {J, x, z, out:[x,z], arms}
  const signalArms = [];
  for (const j of world.junctions) {
    yield;
    const J = j.J, arms = j.list, n = arms.length;
    const major = arms.filter(e => !e.pc.service && e.pc.name);
    if (major.length < 2) continue;
    for (let i = 0; i < n; i++) {
      const a = arms[i], b = arms[(i + 1) % n];
      if (a.pc.service && b.pc.service) continue;
      const ha = a.pc.w / 2, hb = b.pc.w / 2;
      const A = [J[0] + a.d[0] * a.t + perp(a.d)[0] * ha, J[1] + a.d[1] * a.t + perp(a.d)[1] * ha];
      const C = [J[0] + b.d[0] * b.t - perp(b.d)[0] * hb, J[1] + b.d[1] * b.t - perp(b.d)[1] * hb];
      const mid = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2], out = norm([mid[0] - J[0], mid[1] - J[1]]);
      let gap = Math.atan2(b.d[1], b.d[0]) - Math.atan2(a.d[1], a.d[0]); if (gap <= 0) gap += Math.PI * 2;
      if (gap > Math.PI * 0.9) continue;           // straight-through side: no corner
      corners.push({ j, x: mid[0] + out[0] * 2.4, z: mid[1] + out[1] * 2.4, out, a, b });
    }
    const signal = major.length >= 3 && major.some(e => e.pc.w >= 9) && !major.every(e => e.pc.oneway && e.pc.w < 9);
    if (signal) {
      const d0 = major[0].d, off = r() * 50;
      for (const e of major) signalArms.push({ j, e, axis: Math.abs(e.d[0] * d0[0] + e.d[1] * d0[1]) > 0.7 ? 0 : 1, off });
    }
  }

  // ---------- street-name signs: green blades, white text, two per post ----------
  const abbrev = s => s.replace(/\bStreet\b/, 'St').replace(/\bAvenue\b/, 'Ave').replace(/\bRoad\b/, 'Rd').replace(/\bBoulevard\b/, 'Blvd')
    .replace(/\bPlace\b/, 'Pl').replace(/\bSquare\b/, 'Sq').replace(/\bDrive\b/, 'Dr').replace(/\bTerrace\b/, 'Ter').replace(/\bCourt\b/, 'Ct');
  const signPosts = [], usedJ = new Set();
  for (const c of corners) {
    yield;
    if (usedJ.has(c.j) || !clear(c.x, c.z, 0.29)) continue;
    const names = [...new Map(c.j.list.filter(e => e.pc.name && !e.pc.service).map(e => [e.pc.name, e])).values()].slice(0, 2);
    if (names.length < 2) continue;
    usedJ.add(c.j); c.used = 'sign';
    signPosts.push({ x: c.x, z: c.z, blades: names.map(e => ({ name: abbrev(e.pc.name), d: e.d })) });
  }
  if (opts.moreSigns) {
    const namesAt = j => [...new Map(j.list.filter(e => e.pc.name && !e.pc.service).map(e => [e.pc.name, e])).values()].slice(0, 2);
    const plant = (j, x, z) => signPosts.push({ x, z, blades: namesAt(j).map(e => ({ name: abbrev(e.pc.name), d: e.d })) });
    const groups = new Map();
    for (const c of corners) groups.has(c.j) ? groups.get(c.j).push(c) : groups.set(c.j, [c]);
    for (const [j, list] of groups) {
      yield;
      if (typeof opts.moreSigns === 'function' && !opts.moreSigns(...j.J)) continue;
      if (namesAt(j).length < 2) continue;
      if (!usedJ.has(j)) {
        const tries = [];
        for (const c of list) {
          for (const back of [1, 1.4, 1.8, 2.05]) tries.push([c.x - c.out[0] * back, c.z - c.out[1] * back, back]);
          for (const [e, side] of [[c.a, 1], [c.b, -1]]) for (const off of [.4, .3]) for (let s = .5; s < 9; s += .5) {
            const h = side * (e.pc.w / 2 + off), n = perp(e.d);
            tries.push([j.J[0] + e.d[0] * (e.t + s) + n[0] * h, j.J[1] + e.d[1] * (e.t + s) + n[1] * h, 2 + s]);
          }
        }
        const at = tries.sort((p, q) => p[2] - q[2]).find(p => clear(p[0], p[1], .16) && !signPosts.some(q => Math.hypot(q.x - p[0], q.z - p[1]) < 5));
        if (at) { usedJ.add(j); plant(j, at[0], at[1]); }
      } else if (j.list.some(e => !e.pc.service && e.pc.w >= 9)) {
        const first = signPosts.filter(p => Math.hypot(p.x - j.J[0], p.z - j.J[1]) < 32);
        const far = list.filter(c => !c.used && clear(c.x, c.z, .29)).map(c => [c, Math.min(...first.map(p => Math.hypot(p.x - c.x, p.z - c.z)))]).sort((p, q) => q[1] - p[1])[0];
        if (far && far[1] > 11) { far[0].used = 'sign'; plant(j, far[0].x, far[0].z); }
      }
    }
  }
  const names = [...new Set([...signPosts, ...owed?.signs || []].flatMap(p => p.blades.map(b => b.name)))];
  if (names.length) {
    // Single POT atlas. Select a smaller cell for districts with many street
    // names rather than exceeding the 2048 texture budget.
    let CW = mobile ? 128 : 256;
    while (names.length > (2048/CW) * (8192/CW)) CW /= 2;
    const CH = CW/4;
    const COLS = Math.min(2048 / CW, 2**Math.ceil(Math.log2(Math.max(1, Math.sqrt(names.length / 4)))));
    const rows = Math.ceil(names.length / COLS);
    const atlas = document.createElement('canvas');
    atlas.width = CW * COLS; atlas.height = 2**Math.ceil(Math.log2(rows * CH));
    const ag = atlas.getContext('2d');
    ag.fillStyle = '#12462e'; ag.fillRect(0, 0, atlas.width, atlas.height);
    ag.textAlign = 'center'; ag.textBaseline = 'middle';
    ag.strokeStyle = '#e4e9d9'; ag.lineWidth = CW/96;
    ag.font = 'bold ' + CH*0.55 + 'px Arial, Helvetica, sans-serif';
    ag.fillStyle = '#f6f9ed';
    const cells = new Map();
    names.forEach((nm, i) => {
      const x = (i % COLS)*CW, y = Math.floor(i/COLS)*CH, off = CW/48;
      ag.strokeRect(x + off, y + off, CW - 2*off, CH - 2*off);
      ag.fillText(nm, x+CW/2, y+CH*0.54, CW*0.88);
      cells.set(nm, [x/atlas.width, 1-(y+CH)/atlas.height]);
    });
    const atlasTex = new THREE.CanvasTexture(atlas);
    atlasTex.colorSpace = THREE.SRGBColorSpace; atlasTex.anisotropy = mobile ? 2 : 4; share(atlasTex);
    const blades = signPosts.blades = [], plates = signPosts.plates = p => p.blades.map((b, k) => ({ x:p.x, z:p.z, y:SY + 2.875 + k*0.26, anchor:p,
        rot:rotTo(b.d), cell:cells.get(b.name), sx:Math.max(1, Math.min(1.5, b.name.length/12)) }));
    for (const p of signPosts) {
      blades.push(...plates(p));
      p.solid = obstacle(p.x, p.z, 0.12);
    }
    const blade = new THREE.BoxGeometry(1.03, 0.24, 0.035);
    const uv = blade.attributes.uv;
    for (let i=0; i<uv.count; i++) {
      if (i < 16) uv.setXY(i, 0, 0);
      else uv.setXY(i, uv.getX(i)*CW/atlas.width, uv.getY(i)*CH/atlas.height);
    }
    blade.setAttribute('cellOrigin', new THREE.InstancedBufferAttribute(new Float32Array(blades.length*2), 2));
    const enamel = new THREE.MeshStandardMaterial({ map: atlasTex, roughness: 0.48, metalness: 0.09 });
    enamel.onBeforeCompile = sh => {
      sh.vertexShader = 'attribute vec2 cellOrigin;\n' + sh.vertexShader
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv += cellOrigin;');
    };
    inst(blade, enamel, blades, true, 130);
    inst(cyl(0.045, 0.04, 2.79, -0.02, 8, [0.16, 0.17, 0.16]), M.body, signPosts, true, 130);
  }

  // ---------- traffic signals: pole + mast arm over the arm's lanes, far-side heads facing the junction ----------
  const sigPole = [], sigArm = [], sigHead = [], lensItems = [[], [], []];
  for (const s of signalArms) {
    yield;
    const { j, e } = s, J = j.J, h = e.pc.w / 2, n = perp(e.d);
    const P = [J[0] + e.d[0] * (e.t + 0.6), J[1] + e.d[1] * (e.t + 0.6)];
    if (opts.bridge) { const [u, v] = opts.bridge, L = Math.hypot(v[0] - u[0], v[1] - u[1]), under = q => { const x = q[0] - u[0], z = q[1] - u[1], t = (x * (v[0] - u[0]) + z * (v[1] - u[1])) / L; return t > -1 && t < L + 1 && Math.abs(x * (v[1] - u[1]) - z * (v[0] - u[0])) / L < 3.2; };
      for (let m = 0; m < 12; m++) { const b0 = [P[0] - n[0] * (h + 1), P[1] - n[1] * (h + 1)]; if (![0, .25, .5, .75, 1].some(k => under([b0[0] + n[0] * k * Math.min(h + .6, 9.5), b0[1] + n[1] * k * Math.min(h + .6, 9.5)]))) break; P[0] += e.d[0]; P[1] += e.d[1]; } }
    const base = [P[0] - n[0] * (h + 1.0), P[1] - n[1] * (h + 1.0)];
    for (let m = 0; m < 12 && world.overpass?.foot?.(base[0], base[1]); m++) { base[0] -= n[0]; base[1] -= n[1]; }
    const reach = Math.min(h + 0.6, 9.5);
    if (world.overpass?.aloft?.(e.pc.ri, J[0], J[1])) continue;
    if (!clear(base[0], base[1], 0.4)) {
      const at = [.8, 1.6, 2.4, 3.2].flatMap(a => [0, .8].map(b => [base[0] + e.d[0] * a - n[0] * b, base[1] + e.d[1] * a - n[1] * b])).find(q => clear(...q, .4));
      if (!at) continue;
      base[0] = at[0]; base[1] = at[1];
    }
    const anchor = { x: base[0], z: base[1] };
    mast(anchor, n, reach, s, e.d);
  }
  function mast(anchor, n, reach, sig, d) {
    sigPole.push(Object.assign(anchor, { rise: sig }));
    sigArm.push({ anchor, x: anchor.x, z: anchor.z, y: SY + 5.9, rot: rotTo(n), sx: reach });
    anchor.solid = obstacle(anchor.x, anchor.z, 0.2);
    const heads = reach > 6 ? [reach * 0.55, reach - 0.5] : [reach - 0.4];
    for (const at of heads) {
      const hx = anchor.x + n[0] * at, hz = anchor.z + n[1] * at, face = [-d[0], -d[1]];
      const rot = Math.atan2(face[0], face[1]);      // head local +Z faces `face`
      const it = { anchor, x: hx, z: hz, y: SY + 5.05, rot };
      sigHead.push(it);
      for (let k = 0; k < 3; k++) lensItems[k].push({ ...it, y: SY + 5.05 + (1 - k) * 0.3 + 0.0, sig });
    }
  }
  const HOUSING = [0.62, 0.5, 0.08], BLACK = [0.02, 0.02, 0.02], POLE = [0.13, 0.13, 0.12];
  const headGeo = merge([
    box(0.36, 0.98, 0.26, 0, 0, 0, HOUSING), box(0.6, 1.2, 0.02, 0, 0, -0.14, BLACK),
    ...[0.3, 0, -0.3].map(y => box(0.26, 0.04, 0.16, 0, y + 0.13, 0.2, HOUSING)),
    box(0.06, 0.5, 0.06, 0, 0.68, 0, POLE),
  ]);
  const lensGeo = new THREE.CircleGeometry(0.11, 16).translate(0, 0, 0.132);
  if (sigPole.length || owed?.poles.length) {
    inst(merge([cyl(0.13, 0.1, 6.1, 0, 12, POLE), cyl(0.2, 0.18, 0.5, 0, 12, POLE)]), M.body, sigPole, true, 195, 12);
    inst(merge([box(1, 0.13, 0.13, 0.5, 0, 0, POLE)]), M.body, sigArm, true, 195, 12);
    inst(headGeo, M.body, sigHead, true, 195, 12);
  }
  const lensMesh = lensItems.map(list => {
    const batch = inst(lensGeo, M.lens, list, false, 195, 12);
    batch.mesh.setColorAt(0, new THREE.Color(0, 0, 0));
    return batch;
  });
  const ON = [new THREE.Color(5, 0.25, 0.15), new THREE.Color(5, 2.6, 0.2), new THREE.Color(0.3, 4.5, 1.8)];
  const OFF = [new THREE.Color(0.08, 0.01, 0.01), new THREE.Color(0.08, 0.05, 0.0), new THREE.Color(0.0, 0.06, 0.03)];
  // 46 s cycle: axis 0 green 20, yellow 3, all-red 2, axis 1 green 16, yellow 3, all-red 2
  let lastPhaseT = -1;
  let reachNow = 1, reachTo = 1, bandsFor = 0;
  const setReach = (k, now) => { reachTo = k; if (now) reachNow = k; };
  function update(t, x = 0, z = 0, force = false, overview = false, camera, above = 0) {
    const all = arguments.length === 1, slack = overview ? 13 : 4;
    if (reachNow !== reachTo) { reachNow = Math.abs(reachTo - reachNow) < .03 ? reachTo : reachNow + Math.sign(reachTo - reachNow)*.02; force = true; }
    if (!all && bandsFor !== reachNow) { bandsFor = reachNow; for (const b of batches) { const f = b.from ? b.from.distance*reachNow : 0; reach(b.mesh.geometry, f, f ? f*.28 : 1, b.distance*reachNow, b.distance*reachNow*.28); } }
    stepDebris();
    const changed = view.refresh(x, z, force, overview, camera) || knockDirty;
    knockDirty = false;
    if (changed) {
      stats.shown = 0;
      for (let k = 0; k < batches.length; k++) {
        const {mesh, list, transforms, active, distance, radius} = batches[k], dist2 = (distance*reachNow + slack)**2 - above*above;
        const cell = mesh.geometry.attributes.cellOrigin;
        mesh.count = 0;
        const {grid, local} = batches[k];
        if (grid && !all) {
          const r = distance * reachNow + slack;
          local.length = 0;
          for (let a = Math.floor((x-r)/80); a <= Math.floor((x+r)/80); a++)
            for (let b = Math.floor((z-r)/80); b <= Math.floor((z+r)/80); b++) {
              const items = grid.get(a*65536+b);
              if (items) local.push(...items);
            }
        }
        const nearby = grid && !all ? local : null;
        if (all || dist2 > 0) for (let q=0; q<(nearby || list).length; q++) {
          const i = nearby ? nearby[q] : q;
          const it = list[i], anchor = it.anchor || it;
          const d2 = (anchor.x-x)**2 + (anchor.z-z)**2;
          if (anchor.knocked || (!all && (d2 > dist2 || !view.visible(anchor, d2, radius)))) continue;
          const j = mesh.count++;
          if (active) active[j] = i;
          if (cell) cell.setXY(j, it.cell[0], it.cell[1]);
          for (let a=0; a<16; a++) mesh.instanceMatrix.array[j*16 + a] = transforms[i*16 + a];
        }
        if (cell) uploadPrefix(cell, mesh.count);
        uploadInstances(mesh);
        stats.shown += mesh.count;
      }
    }
    if (above > 200 || (!changed && Math.abs(t - lastPhaseT) < 0.25)) return changed;
    lastPhaseT = t;
    for (let k = 0; k < 3; k++) {
      const {mesh, active, list} = lensMesh[k];
      for (let i=0; i<mesh.count; i++) {
        const sig = list[active[i]].sig;
        mesh.setColorAt(i, lampOf(sig.axis, t + sig.off) === k ? ON[k] : OFF[k]);
      }
      uploadPrefix(mesh.instanceColor, mesh.count);
    }
    return changed;
  }

  // ---------- hydrants and Big Belly bins on the remaining corners ----------
  const hyd = [], bins = [];
  for (const c of corners) {
    yield;
    if (c.used) continue;
    const roll = r();
    const side = perp(c.out), sh = (r() - 0.5) * 2.5;
    const x = c.x + side[0] * sh, z = c.z + side[1] * sh;
    if (!clear(x, z, 0.55)) continue;
    if (roll < 0.4) { const it = { x, z, rot: r() * 6.28 }; hyd.push(it); it.solid = obstacle(x, z, 0.2); }
    else if (roll < 0.72) { const it = { x, z, rot: rotTo(side) + (r() < 0.5 ? 0 : Math.PI) }; bins.push(it); it.solid = obstacle(x, z, 0.4); }
  }
  const meters = [], spots = opts.meters || [];
  for (let i = 0; i < spots.length; i += 3) {
    if (i % 120 === 0) yield;
    const x = spots[i], z = spots[i + 1];
    if (clear(x, z, 0.2)) meters.push({ x, z, rot: spots[i + 2], solid: obstacle(x, z, 0.08) });
  }
  const kit = furnitureKit(THREE, mobile), more = extras(opts.furniture), stock = [], standing = [], bags = [], plain = [0, 0], iron = [6, 0];
  const gather = () => {
    for (const it of bins) it.cell ??= plain; for (const it of meters) it.cell ??= plain; for (const it of hyd) it.cell ??= iron;
    for (const list of [stock, standing, bags]) list.length = 0;
    stock.push(...bins, ...hyd, ...more.stock); standing.push(...hyd, ...more.stock.filter(it => it.cell[0] !== 4)); bags.push(...more.stock.filter(it => it.cell[0] === 4));
  };
  gather();
  const close = (names, list, d) => inst(kit.mesh(names, false, list.length), kit.mat, list, false, d);
  const mixed = inst(kit.mesh(['bin', 'hydrant', 'mail', 'relay', 'pay', 'bag', 'carton'], true, stock.length), kit.mat, stock, true, 110), posts = inst(kit.mesh(['meter'], true, meters.length), kit.mat, meters, true, 110);
  mixed.mesh.customDepthMaterial = kit.shade; posts.fixed = 'meter';
  mixed.near = mixed.from = close(['hydrant', 'mail', 'relay', 'pay', 'carton'], standing, 32); close(['bag'], bags, 32); posts.near = posts.from = close(['meter'], meters, 26);

  // ---------- manholes on centrelines, storm drains at kerbs ----------
  const holes = [], drains = [];
  for (const pc of world.pieces) {
    yield;
    if (pc.service || !pc.drawn || pc.w < 6) continue;
    const L = pc.drawn; let acc = r() * 30;
    for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], b = L[i + 1], seg = Math.hypot(b[0] - a[0], b[1] - a[1]), d = norm([b[0] - a[0], b[1] - a[1]]), n = perp(d);
      for (; acc < seg; acc += 38 + r() * 30) {
        const s = acc;
        const o = (r() - 0.5) * pc.w * 0.4;
        holes.push({ x: a[0] + d[0] * s + n[0] * o, z: a[1] + d[1] * s + n[1] * o, y: 0.004, rot: r() * 6.28 });
        if (r() < 0.6) { const sd = r() < 0.5 ? 1 : -1, k = pc.w / 2 - 0.25; drains.push({ x: a[0] + d[0] * s + n[0] * k * sd, z: a[1] + d[1] * s + n[1] * k * sd, y: 0.005, rot: rotTo(d) }); }
      }
      acc = Math.max(0, acc - seg);
    }
  }
  yield;
  const holeTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#aaa'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
    g.strokeStyle = '#333'; g.lineWidth = 3;
    for (let k = 1; k < 6; k++) { g.beginPath(); g.arc(64, 64, k * 11, 0, 7); g.stroke(); }
    for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(k * 0.52) * 60, 64 + Math.sin(k * 0.52) * 60); g.stroke(); }
    g.fillStyle = '#69655a'; g.fillRect(22, 54, 84, 20);
    g.fillStyle = '#bebfb8'; g.font='bold 16px Arial'; g.textAlign='center';
    g.fillText('BOSTON', 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const holeMat = M.iron.clone(); holeMat.map = holeTex; holeMat.color.set(0x76685e);
  inst(new THREE.CircleGeometry(0.34, 20).rotateX(-Math.PI / 2), holeMat, holes, false, 62, 1, true);
  const rim = [0.082, 0.071, 0.063];
  const drainGeo = merge([
    paint(new THREE.PlaneGeometry(0.92, 0.39).rotateX(-Math.PI/2), [0.003, 0.003, 0.004]),
    ...[-1, 1].map(s => box(0.92, 0.008, 0.04, 0, 0.002, s*0.178, rim)),
    ...Array.from({ length: 12 }, (_, i) => box(0.04, 0.008, 0.32, (i-5.5)*0.08, 0.001, 0, rim)),
  ]);
  inst(drainGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.64, metalness: 0.53,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3 }), drains, false, 62, 1, true);

  // ---------- break-away furniture: the car knocks meters, hydrants, bins and sign posts flying ----------
  const loosen = () => { for (const b of batches) if (b.near || b.list === signPosts)
    b.list.forEach((it, i) => { if (it.solid) it.solid.breakable = { item: it, batch: b, i, ...b.near && kit.model(b.fixed || kit.nameOf(it), it.cell?.[1]) }; }); };
  loosen();
  const jet = jets(THREE, group);
  let knockDirty = false, lastDebrisT = 0;
  const spare = new THREE.Mesh(new THREE.BoxGeometry(.01, .01, .01), M.body); spare.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(72), 3)); spare.name = 'debris shader'; spare.visible = false; group.add(spare);
  const spare2 = new THREE.Mesh(kit.model('bin').geometry, kit.mat); spare2.name = 'debris shader 2'; spare2.visible = false; group.add(spare2);
  const debris = [], dm = new THREE.Matrix4(), dq = new THREE.Quaternion(), dp = new V3(), ds = new V3();
  function knock(o, vx = 0, vz = 0) {
    const k = o.breakable; if (!k || k.item.knocked) return;
    k.item.knocked = true; knockDirty = true;
    dm.fromArray(k.batch.transforms, k.i * 16); dm.decompose(dp, dq, ds);
    const sp = Math.hypot(vx, vz), keep = Math.min(1, 14 / Math.max(1, sp));
    for (const piece of k.pieces || [null]) {
    const m = new THREE.Mesh(piece ? piece.geometry : k.geometry || k.batch.mesh.geometry, k.batch.mesh.material), ax = new V3(vz, 0, -vx).normalize();
    m.position.copy(dp);
    if (piece) {
      m.position.add(new V3(piece.at[0] * ds.x, 0, piece.at[1] * ds.z).applyQuaternion(dq));
      const along = new V3(piece.along[0], 0, piece.along[1]).applyQuaternion(dq); ax.copy(along.multiplyScalar(along.dot(ax) < 0 ? -1 : 1));
    }
    if (k.flat) { const side = [new V3(1, 0, 0), new V3(0, 0, 1)].map(v => v.applyQuaternion(dq)).sort((a, b) => Math.abs(b.dot(ax)) - Math.abs(a.dot(ax)))[0]; ax.copy(side.multiplyScalar(Math.sign(side.dot(ax)) || 1)); }
    m.quaternion.copy(dq); m.scale.copy(ds); m.castShadow = true; m.frustumCulled = false;
    group.add(m);
    debris.push({ m, vx: vx * 0.75 * keep + (Math.random() - 0.5), vz: vz * 0.75 * keep + (Math.random() - 0.5), vy: 2 + Math.min(5, sp * 0.25),
      ax, w: 4 + Math.random() * 4, tip: 0, age: 0, rest: false, soft: k.soft });
    if (k.soft) { const d = debris.at(-1); d.vy = 1 + Math.min(2.4, sp * .16); d.mid = k.lift * ds.y; d.centre = new V3(0, d.mid, 0); d.hold = dp.clone().setY(dp.y + d.mid); }
    if (k.jet) jet.burst(dp.x, dp.y, dp.z);
    if (debris.length > 24) { const d = debris.shift(); group.remove(d.m); }
    }
  }
  const under = (x, z) => elevation(x, z) + (world.pavementY?.(x, z) ?? SY);
  const lowest = m => { const a = m.geometry.attributes.position, { x, y, z, w } = m.quaternion, e = 2 * (x * y + w * z) * m.scale.x, f = (1 - 2 * (x * x + z * z)) * m.scale.y, g = 2 * (y * z - w * x) * m.scale.z; let low = 0; for (let i = 0, n = a.count > 400 ? 2 : 1; i < a.count; i += n) low = Math.min(low, e * a.getX(i) + f * a.getY(i) + g * a.getZ(i)); return low; };
  function stepDebris() {
    const now = performance.now() / 1000, dt = Math.min(0.05, lastDebrisT ? now - lastDebrisT : 0); lastDebrisT = now;
    jet.step(dt);
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i]; d.age += dt;
      if (d.age > 25) { group.remove(d.m); debris.splice(i, 1); continue; }
      if (d.rest) continue;
      if (d.soft) {
        d.vy -= 9.8 * dt; d.hold.x += d.vx * dt; d.hold.z += d.vz * dt; d.hold.y += d.vy * dt;
        const run = Math.hypot(d.vx, d.vz);
        d.m.quaternion.premultiply(dq.setFromAxisAngle(d.ax, Math.min(9, run / Math.max(.12, d.mid)) * dt * .8));
        const raise = dp.copy(d.centre).applyQuaternion(d.m.quaternion).y - lowest(d.m) + under(d.hold.x, d.hold.z);
        if (d.hold.y <= raise) { d.hold.y = raise; d.vy = d.vy < -2.5 ? -d.vy * .14 : 0; const drag = Math.exp(-3.2 * dt); d.vx *= drag; d.vz *= drag; if (!d.vy && run < .15) d.rest = true; }
        d.m.position.copy(d.centre).applyQuaternion(d.m.quaternion).negate().add(d.hold); d.m.updateMatrixWorld();
        continue;
      }
      d.vy -= 9.8 * dt; d.m.position.x += d.vx * dt; d.m.position.z += d.vz * dt; d.m.position.y += d.vy * dt;
      const turn = Math.min(Math.PI / 2 - d.tip, d.w * dt); d.tip += turn;
      d.m.quaternion.premultiply(dq.setFromAxisAngle(d.ax, turn));
      const floor = under(d.m.position.x, d.m.position.z) - lowest(d.m);
      if (d.m.position.y <= floor) {
        d.m.position.y = floor; d.vy = Math.abs(d.vy) > 2 ? -d.vy * 0.25 : 0; d.vx *= 0.5; d.vz *= 0.5;
        if (!d.vy && d.tip >= Math.PI / 2 - 0.01 && Math.hypot(d.vx, d.vz) < 0.4) d.rest = true;
      }
      d.m.updateMatrixWorld();
    }
  }

  const stats = { signs: signPosts.length, names: names.length, signals: sigPole.length, heads: sigHead.length, hydrants: hyd.length, bins: bins.length, meters: meters.length, manholes: holes.length, drains: drains.length, extras: more.stock.length };
  update(0);
  // Every signalled arm of every junction, for js/life: lamp(clock) is 0 red, 1 amber, 2 green, the same as the lens shows.
  const signals = signalArms.map(s => ({ J: s.j.J, piece: s.e.pc, d: s.e.d, t: s.e.t, lamp: t => lampOf(s.axis, t + s.off) }));
  function adopt(mine) {
    if (!owed) return;
    const put = (list, more, half) => { swap(list, mine); for (const it of more) { if (half) it.solid = obstacle(it.x, it.z, half); list.push(it); } };
    for (const it of more.stock) it.solid = obstacle(it.x, it.z, HALF[kit.nameOf(it)] * (it.sx || 1));
    for (let i = 0; i < more.face.length; i += 2) owed.meters[more.face[i]].rot = more.face[i + 1] / 1000;
    put(hyd, more.hyd || owed.hyd, .2); put(bins, owed.bins, .4); put(meters, owed.meters, .08);
    put(holes, owed.holes); put(drains, owed.drains); put(signPosts, owed.signs, .12);
    if (signPosts.plates) signPosts.blades.splice(0, Infinity, ...signPosts.flatMap(signPosts.plates));
    for (const list of [sigPole, sigArm, sigHead, ...lensItems]) swap(list, mine);
    for (const p of owed.poles) mast({ x: p.x, z: p.z }, p.n, p.reach, p, [p.n[1], -p.n[0]]);
    for (const s of signalArms) if (!mine(...s.j.J)) {
      const o = owed.arms.find(a => Math.hypot(a.J[0] - s.j.J[0], a.J[1] - s.j.J[1]) < 2.5 && a.d[0] * s.e.d[0] + a.d[1] * s.e.d[1] > .9);
      if (o) { s.was ??= [s.off, s.axis]; s.off = o.off; s.axis = o.axis; }
    }
    gather();
    for (const b of batches) {
      if (b.pit) continue;
      const { mesh, list } = b;
      lay(b);
      if (mesh.instanceMatrix.count < list.length) {
        mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 16), 16);
        if (mesh.geometry.attributes.cellOrigin) mesh.geometry.setAttribute('cellOrigin', new THREE.InstancedBufferAttribute(new Float32Array(list.length * 2), 2));
        if (b.active) { mesh.instanceColor = null; mesh.setColorAt(0, new THREE.Color(0, 0, 0)); }
      }
    }
    loosen();
    knockDirty = true;
  }
  const pits = function* (trees, grass, grounds, mine) { const p = yield* pitSteps(THREE, BGU, world, { trees, grass, grounds, keep, elevation, inst, body: M.body, mine, owed: owed?.pits }); bandsFor = ''; stats.pits = p; return p; };
  return { group, update, setReach, stats, signals, knock, pits, adopt, skin: kit.mat, furniture: { hyd, bins, meters, signPosts, holes, drains, sigArm }, arms: signalArms };
}

export function lampOf(axis, t) {
    const c = ((t % 46) + 46) % 46;
    const g0 = c < 20 ? 2 : c < 23 ? 1 : 0, g1 = c >= 25 && c < 41 ? 2 : c >= 41 && c < 44 ? 1 : 0;
    return axis === 0 ? g0 : g1;
  };

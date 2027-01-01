import { refine, across, finer, press, lift, tag, facet, cracks, mark, grain, bytes } from './crush.js';
import { createDebris } from './debris.js';

const { abs, max, min, hypot, sign, sin, cos, exp, random, round } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const PAINT = 0, GLASS = 1, HEAD = 3, TAIL = 4, AMBER = 5, PLATE = 7, UNDER = 11, DRL = 17;
const FRONT = 1, REAR = 2, BONNET = 3, DOOR = 4, MIRROR = 6;
const FACES = { front: { cap: .42, long: 1.15, gain: .029 }, rear: { cap: .38, long: 1, gain: .028 }, side: { cap: .21, long: .5, gain: .026 }, roof: { cap: .12, long: .4, gain: .014 } };

export function createDents(G, { fx, floor, visible, kinds, sims, mobile = G.mobile }) {
  const { T, scene, camera } = G, all = new Map(), wait = [], MOST = mobile ? 6 : 12, ROOM = 8 * 1048576, fine = mobile ? .115 : .075, SLICE = mobile ? 3 : 4;
  const stat = { hits: 0, dents: 0, ms: 0, worst: 0, bytes: 0, evicted: 0, slices: 0 }; let clock = 0, on = true;
  const debris = createDebris(T, {
    scene, most: mobile ? 8 : 16, ground: (x, z) => floor(x, z), solid: (x, z) => { const b = G.city.world.collide(x, z, .22); return b.hit ? b : null; },
    onHit(d, v) { if (v > 1.6 && d.hits < 5) { if (d.metal) fx.sparks(d.p.x, d.floor + .05, d.p.z, min(5, 1 + v | 0)); G.mods.sound?.play?.('crash', { at: G.there(d.p.x, d.p.z), vol: min(.28, v * .045), rate: 1.7 + random() * .5 }); } },
  });
  const m4 = new T.Matrix4(), v3 = new T.Vector3(), q0 = new T.Quaternion(), turn = new T.Matrix4(), one = new T.Vector3(1, 1, 1);

  function shape(b, on = {}, role) {
    const { x: hw, front, rear, top, lampF, lampR, glassF, belt, doorF, doorR, long } = b, planes = [], P = (axis, at, inside) => planes.push(across(axis, at, inside)), bf = front + .4, br = rear - .4, yf = lampF - .13, yr = lampR - .15;
    if (on[FRONT]) { P(2, bf, (x, y) => y < yf + .04); P(1, yf, (x, y, z) => z < bf + .04); } if (on[REAR]) { P(2, br, (x, y) => y < yr + .04); P(1, yr, (x, y, z) => z > br - .04); }
    if (b.mirrors) for (const k of [0, 1]) if (on[MIRROR + k]) P(0, (k ? 1 : -1) * (hw + .012), (x, y) => y > belt - .25);
    const lid = glassF - .05, wide = hw - .15, nose = front + .2;
    if (b.bonnet && on[BONNET] && role !== 'kit') { P(2, lid, (x, y) => y > lampF - .1); P(2, nose, (x, y) => y > lampF - .1); P(0, wide, (x, y, z) => y > lampF - .1 && z < lid + .05); P(0, -wide, (x, y, z) => y > lampF - .1 && z < lid + .05); }
    const sill = .34, head = top - .17, skinX = hw - .3;
    const ajar = b.doors && (on[DOOR] || on[DOOR + 1]); if (ajar) for (const at of [doorF, doorR]) P(2, at, (x, y) => abs(x) > skinX - .1 && y > sill - .05); if (ajar) P(1, sill, (x, y, z) => abs(x) > skinX && z > doorF && z < doorR);
    return { planes, rule: (...a) => { const id = pick(...a); return on[id] ? id : 0; } }; function pick(x, y, z, nx, ny, nz, glass, under, paint) {
      if (under) return 0; if (b.mirrors && abs(x) > hw + .012 && y > belt - .2) return MIRROR + (x > 0 ? 1 : 0);
      if (z < bf && y < yf) return FRONT; if (z > br && y < yr) return REAR;
      if (b.bonnet && paint && z < lid && z > nose && abs(x) < wide && y > lampF - .1 && ny > 1.5) return BONNET;
      if (b.doors && z > doorF && z < doorR && y > sill && y < head && abs(x) > skinX && abs(nx) > 1.5) return DOOR + (x > 0 ? 1 : 0);
      return 0;
    }
  }

  function add(t, e) {
    const b = t.box, n = Math.abs(e.nx) + Math.abs(e.ny || 0) + Math.abs(e.nz); let dx = n ? e.nx : 0, dy = n ? (e.ny || 0) : 0, dz = n ? e.nz : 1, x = clamp(e.x, -b.x, b.x), y = clamp(e.y ?? .55, .3, b.top), z = clamp(e.z, b.front, b.rear);
    const mid = (b.front + b.rear) / 2; let face = e.kind === 'roof' || abs(dy) > .75 && y > b.top * .6 ? 'roof' : abs(dz) >= abs(dx) ? (z < mid ? 'front' : 'rear') : 'side';
    if (face === 'roof') { dx *= .3; dz *= .3; dy = -1; y = b.top; } else { if (dx * (0 - x) + dz * (mid - z) < 0) { dx = -dx; dz = -dz; } dy = -.05; }
    const l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; const f = FACES[face], dv = e.dv, pole = e.kind === 'pole', flat = e.kind === 'wall' && abs(dz) > .85;
    if (face !== 'roof') y = clamp(y, .42, pole ? .7 : min(.75, b.belt - .15)); if (face === 'front') z = b.front; else if (face === 'rear') z = b.rear; else if (face === 'side') { x = sign(x) * b.x; }
    if (flat) x *= .35; if (dv < 1.2) return null;
    const scrape = dv < 2.6, want = scrape ? 0 : min(f.cap, f.gain * (dv - 1.4) * (pole ? 1.45 : 1)); stat.hits++;
    let h = t.hits.find(o => o.face === face && hypot(o.x - x, o.z - z) < (face === 'side' ? .45 : .4));
    if (h) { const more = min(f.cap * (pole ? 1.2 : 1), h.depth + want * .4); if (more < h.depth + .012 && !(dv > h.dv + 2) && !scrape) { h.dv = max(h.dv, dv); } h.depth = max(h.depth, want, more); h.dv = max(h.dv, dv); h.reach = min(1.2, h.reach + .04); }
    else {
      if (t.hits.length > 6) { const old = t.hits.findIndex(o => o.depth < .05); if (old < 0 && scrape) return null; t.hits.splice(max(0, old), 1); }
      let near = 0; for (const o of t.hits) if (o.face === face && hypot(o.x - x, o.z - z) < 1.1) near = max(near, o.depth * .7);
      h = { face, x, y, z, dx, dy, dz, dv, depth: max(0, min(want, f.cap * 1.05 - near)), r0: pole ? .1 : flat ? .85 : face === 'side' ? .16 : face === 'roof' ? .35 : .42, r1: pole ? .62 : flat ? 1.75 : face === 'side' ? .66 + min(.3, dv * .018) : face === 'roof' ? 1 : 1.15, long: f.long, squat: face === 'side' ? 1 : .8, fold: 2.7 + random() * .7, seed: random() * 9, reach: scrape ? .42 : .75 + min(.35, dv * .02) }; t.hits.push(h);
    }
    h.crease = h.depth ? min(.062, .016 + h.depth * (face === 'side' ? .2 : .14)) : 0; h.lift = face === 'front' || face === 'rear' ? 1.5 : .35; hurt(t, h, dv, x); t.dirty = 3; t.at = clock; return h;
  }

  function hurt(t, h, dv, x) {
    const b = t.box, P = t.parts, G0 = t.glass, side = x > 0 ? 1 : 0, bump = (k, to) => { if ((P[k]?.state || 0) < to) P[k] = { state: to, side: x >= 0 ? 1 : -1, born: clock, fresh: to === 2, dv }; };
    const lamps = (head, y) => { for (const s of [-1, 1]) if (abs(s * b.lampX - h.x) < h.r0 + .38 && dv > 3.6) t.lamps |= (head ? 1 : 4) << (s > 0 ? 1 : 0); };
    if (h.face === 'front') { lamps(true); if (dv > 4.5) bump(FRONT, dv > 10.5 || P[FRONT]?.state === 1 && dv > 5.5 && clock - P[FRONT].born > .6 ? 2 : 1); if (dv > 7.5 && b.bonnet) bump(BONNET, dv > 19 ? 2 : 1); G0.f = max(G0.f, dv > 17 ? .8 : dv > 8 ? .42 : 0); }
    if (h.face === 'rear') { lamps(false); if (dv > 4.5) bump(REAR, dv > 10 || P[REAR]?.state === 1 && dv > 5.5 && clock - P[REAR].born > .6 ? 2 : 1); G0.r = max(G0.r, dv > 11 ? .8 : dv > 6 ? .42 : 0); }
    if (h.face === 'side') { if (dv > 2.2 && b.mirrors) bump(MIRROR + side, 2); if (dv > 6.5 && b.doors && abs(h.z - (b.doorF + b.doorR) / 2) < 1.2) bump(DOOR + side, 1); const k = side ? 'R' : 'L'; G0[k] = max(G0[k], dv > 6.5 ? .85 : dv > 4 ? .42 : 0); }
    if (h.face === 'roof') { for (const k of 'frLR') G0[k] = max(G0[k], dv > 4 ? .85 : .42); for (const s of [0, 1]) if (b.mirrors) bump(MIRROR + s, 2); }
  }

  const pane = (b, x, z, nx) => abs(nx) > .56 ? (x > 0 ? 'R' : 'L') : z < (b.glassF + b.glassR) / 2 ? 'f' : 'r';
  function* work(S, t, rule, planes, scar, dark) {
    const b = t.box; if (Object.keys(t.parts).length) { yield* refine(S, (ax, ay, az, bx, by, bz) => { for (const f of planes) { const v = f(ax, ay, az, bx, by, bz); if (v > 0) return v; } return 0; }, 5); yield* tag(S, rule); }
    for (const h of t.hits) if (h.depth > .008) { yield* refine(S, finer(h, fine), 3, 60000); yield* press(S, h, b.wheels); } else yield* refine(S, finer({ ...h, r1: .5, long: .3 }, fine * 1.3), 2, 60000);
    yield* scar(S); const out = {};
    for (const [id, p] of Object.entries(t.parts)) { const k = +id, part = yield* lift(S, k, k >= MIRROR ? null : dark); if (part && (p.state === 1 || p.fresh)) out[k] = part; }
    return out;
  }

  function hinge(t, id, p) {
    const b = t.box, s = p.side, age = clock - p.born, shake = 1 + .5 * exp(-age * 2.6) * sin(age * 19), v = min(1, (t.speed || 0) / 14), buzz = sin(clock * 41 + id) * .010 * v;
    let px, py, pz; if (id === FRONT || id === REAR) { px = -s * b.x * .82; py = (id === FRONT ? b.lampF : b.lampR) - .2; pz = id === FRONT ? b.front + .3 : b.rear - .3; turn.makeRotationZ(-s * (.095 * shake + buzz)); }
    else if (id === BONNET) { px = 0; py = b.lidY; pz = b.glassF - .06; turn.makeRotationX((.2 + min(.2, p.dv * .008)) * (1 + .3 * exp(-age * 2) * sin(age * 11)) + buzz * 2); }
    else { px = (id === DOOR ? -1 : 1) * b.x; py = 0; pz = b.doorF; turn.makeRotationY((id === DOOR ? -1 : 1) * (.3 * shake + sin(clock * 3.1) * .05 * v)); }
    const e = turn.elements; turn.setPosition(px - (e[0] * px + e[4] * py + e[8] * pz), py - (e[1] * px + e[5] * py + e[9] * pz), pz - (e[2] * px + e[6] * py + e[10] * pz)); return turn;
  }
  const span = part => { const a = [9, 9, 9], z = [-9, -9, -9]; for (let i = 0; i < part.n * 3; i++) { const k = i % 3, v = part.P[i]; if (v < a[k]) a[k] = v; if (v > z[k]) z[k] = v; } return { c: new T.Vector3((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, (a[2] + z[2]) / 2), size: [(z[0] - a[0]) / 2, (z[1] - a[1]) / 2, (z[2] - a[2]) / 2] }; };
  function toss(d, t, id, frame) {
    const p = t.parts[id], s = id >= DOOR ? (id & 1 ? 1 : -1) : p.side, k = min(1, p.dv / 16), out = new T.Vector3(id >= DOOR ? s * (1 + 2.5 * k) : s * .8 * random(), id === BONNET ? 4.2 + 2 * k : 1.6 + 1.8 * k, id === REAR ? 1.5 + 2 * k : id === BONNET ? 1 : -(1 + 2.4 * k)).transformDirection(frame).multiplyScalar(id === BONNET ? 5 : 2.2 + 2.6 * k);
    d.v.set((t.vx || 0) * .75, 0, (t.vz || 0) * .75).add(out); d.w.set((random() - .5) * 9, (random() - .5) * 6, (random() - .5) * 9); d.metal = id !== MIRROR && id !== MIRROR + 1; p.fresh = false; return debris.add(d);
  }

  function streetBox(c) {
    const k = kinds[c.kind], n = k.name, car = n !== 'bus' && n !== 'van', gf = n === 'van' ? -1.9 : 0;
    return { x: k.hw, front: -k.hl, rear: k.hl, top: k.H, lampF: k.lamp[0], lampR: k.lamp[1], lampX: k.lamp[2], belt: k.cabin[0], glassF: gf, glassR: 9, lidY: k.lamp[0] + .2, doorF: k.cabin[1] - .72, doorR: k.cabin[1] + .36, bonnet: car, doors: n !== 'bus', mirrors: true,
      wheels: [-1, 1].flatMap(side => [-(k.hl - k.nose), k.base + k.nose - k.hl].map(z => ({ side, x: k.track, z, r: k.R }))) };
  }
  function* packed(S, own) {
    const n = S.n, position = new Int16Array(n * 4), normal = new Int8Array(n * 4), u = 1 / own.UNIT;
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { if (!k && !(i & 2047)) yield; position[i * 4 + k] = round(S.P[i * 3 + k] * u); normal[i * 4 + k] = round(S.N[i * 3 + k] * 127); }
    return { position, normal, kind: S.C.slice(0, n * 4), index: n > 65535 ? new Uint32Array(S.I) : new Uint16Array(S.I) };
  }
  function street(c, art) {
    const b = streetBox(c), k = kinds[c.kind], own = art.own, t = {
      c, art, key: c, street: true, born: c.born, box: b, hits: [], parts: {}, glass: { f: 0, r: 0, L: 0, R: 0 }, lamps: 0, dirty: 0, sets: [null, null], hung: [{}, {}], size: [0, 0], at: clock, frame: new T.Matrix4(), seen: false,
      job: null, want: 1,
      shell(l) { if (own.mobile) l = 1; t.want = l; const stale = t.dirty >> l & 1; if (stale) ask(t); return (stale ? null : t.sets[l]) || (t.dirty >> 1 - l & 1 ? null : t.sets[1 - l]) || t.sets[l] || t.sets[1 - l]; },
      make() { return t.dirty >> t.want & 1 ? build(t.want) : null; },
      hang(put, a, tint, fade, type) {
        const l = own.mobile || t.sets[0]?.a !== a ? 1 : 0; t.frame.set(a[0], a[3], a[6], a[9], a[1], a[4], a[7], a[10], a[2], a[5], a[8], a[11], 0, 0, 0, 1); t.seen = true;
        for (const id in t.hung[l]) { m4.multiplyMatrices(t.frame, hinge(t, +id, t.parts[id])); const e = m4.elements; put(t.hung[l][id], e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10], e[12], e[13], e[14], tint, fade, 0, 0, 0, type); }
      },
      strip() { for (const l of [0, 1]) { if (t.sets[l]) own.drop(t.sets[l]); t.sets[l] = null; for (const id in t.hung[l]) own.drop(t.hung[l][id]); t.hung[l] = {}; t.size[l] = 0; } },
      free() { t.job = null; t.strip(); if (c.torn === t) c.torn = null; },
    };
    function* build(l) {
      t.dirty &= ~(1 << l); const v = still(t), r = own.raw(l, k.body), n = r.position.length / 4, P = new Float32Array(n * 3), N = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) { if (!q && !(i & 2047)) yield; P[i * 3 + q] = r.position[i * 4 + q] * own.UNIT; N[i * 3 + q] = r.normal[i * 4 + q] / 127; }
      const S = { n, P, N, C: r.kind.slice(), stride: 4, I: Array.from(r.index), part: new Uint8Array(n) }; yield;
      if (b.glassR === 9) { let lo = 9, hi = -9, lid = 0; for (let i = 0; i < n; i++) if (S.C[i * 4] === GLASS && abs(P[i * 3]) < .35 && P[i * 3 + 1] > b.belt - .25) { lo = min(lo, P[i * 3 + 2]); hi = max(hi, P[i * 3 + 2]); } if (lo < 9) { b.glassF = lo; b.glassR = hi; } for (let i = 0; i < n; i++) if (S.C[i * 4] === PAINT && abs(P[i * 3]) < .3 && P[i * 3 + 2] < b.glassF && N[i * 3 + 1] > .5) lid = max(lid, P[i * 3 + 1]); if (lid) b.lidY = lid; }
      yield; const z = shape(b, v.parts), parts = yield* work(S, v, (x, y, zz, nx, ny, nz, C, o) => C[o] === UNDER || C[o] === 12 ? 0 : C[o] === PLATE ? (v.parts[zz < 0 ? FRONT : REAR] ? zz < 0 ? FRONT : REAR : 0) : z.rule(x, y, zz, nx, ny, nz, C[o] === GLASS, false, C[o] === PAINT), z.planes, S => scarStreet(S, v), (C, o) => { C[o] = UNDER; C[o + 1] = max(70, C[o + 1] * .6); C[o + 2] = 255; });
      const d = yield* packed(S, own), made = []; for (const [id, part] of Object.entries(parts)) made.push([id, part, yield* packed(part, own)]); yield;
      if (t.sets[l]) own.drop(t.sets[l]); for (const id in t.hung[l]) own.drop(t.hung[l][id]); t.hung[l] = {};
      t.sets[l] = own.add(d, l, k.body, 'dented'); t.size[l] = d.position.byteLength * 2 + d.index.byteLength;
      for (const [id, part, e] of made) { const p = t.parts[id]; if (v.parts[id].state === 1) { t.hung[l][id] = own.add(e, l, k.body, 'hanging'); t.size[l] += e.position.byteLength * 2 + e.index.byteLength; } else if (p.fresh) { p.fresh = false; loose(t, +id, part, e, l); } }
    }
    return t;
  }
  function loose(t, id, part, e, l) {
    const own = t.art.own, g = Object.assign(new T.InstancedBufferGeometry(), { name: 'dented' }), { c, size } = span(part), a = new Float32Array(own.STRIDE), buf = new T.InstancedInterleavedBuffer(a, own.STRIDE, 1).setUsage(T.DynamicDrawUsage), i = t.c.id * 3;
    g.setAttribute('position', new T.BufferAttribute(e.position, 4)); g.setAttribute('normal', new T.BufferAttribute(e.normal, 4, true)); g.setAttribute('aKind', new T.BufferAttribute(e.kind, 4, true)); g.setIndex(new T.BufferAttribute(e.index, 1));
    let at = 0; for (const [key, n] of [['iR', 3], ['iU', 3], ['iB', 3], ['iP', 3], ['iCol', 4], ['iState', 4]]) { g.setAttribute(key, new T.InterleavedBufferAttribute(buf, n, at)); at += n; } g.instanceCount = 1; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e6);
    a[12] = own.colour[i]; a[13] = own.colour[i + 1]; a[14] = own.colour[i + 2]; a[15] = 1; a[19] = t.c.livery || 0;
    const mesh = new T.Mesh(g, own.coat(l, kinds[t.c.kind].body)); mesh.name = 'Loose car part'; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
    pose(t); const p = new T.Vector3(), q = new T.Quaternion(); t.frame.decompose(p, q, v3); p.copy(c).applyMatrix4(t.frame);
    const d = { mesh, geometry: g, p, q, v: new T.Vector3(), w: new T.Vector3(), size, show(fade) { m4.makeRotationFromQuaternion(d.q); const m = m4.elements; for (let k = 0; k < 3; k++) { a[k] = m[k]; a[3 + k] = m[4 + k]; a[6 + k] = m[8 + k]; a[9 + k] = (k ? k === 1 ? d.p.y : d.p.z : d.p.x) - m[k] * c.x - m[4 + k] * c.y - m[8 + k] * c.z; } a[15] = fade; buf.needsUpdate = true; } };
    toss(d, t, id, t.frame);
  }
  function pose(t) { if (t.street && !t.seen) { const c = t.c, s = sin(c.h), w = cos(c.h), y = c.lift ? c.lift.y : c.y; t.frame.set(w, 0, -s, c.x, 0, 1, 0, y, s, 0, w, c.z, 0, 0, 0, 1); } else if (!t.street) t.frame.copy(t.node.matrixWorld).multiply(FLIP); return t.frame; }
  const FLIP = new T.Matrix4().makeRotationY(Math.PI);
  function* scarStreet(S, t) {
    const { C, P, N } = S;
    for (const h of t.hits) yield* mark(S, { x: h.x + h.dx * h.depth, y: h.y, z: h.z + h.dz * h.depth }, h.reach, (C, o, k, x, y, z) => { if (C[o] === GLASS || C[o] === UNDER || C[o] === HEAD || C[o] === TAIL || C[o] === DRL || C[o] === AMBER) return; const v = min(1, k * 1.25) * min(1, .45 + h.dv * .035) * (.8 + .4 * grain(round(x * 9), round(y * 9), round(z * 9))); C[o + 2] = max(C[o + 2], min(255, v * 255)); });
    for (let i = 0; i < S.n; i++) {
      const o = i * 4, k = C[o]; if (k === GLASS) { const v = t.glass[pane(t.box, P[i * 3], P[i * 3 + 2], N[i * 3])]; C[o + 2] = v * 255; }
      else if (k === HEAD || k === TAIL || k === AMBER || k === DRL) { const s = P[i * 3] > 0 ? 1 : 0, bit = (P[i * 3 + 2] < 0 ? 1 : 4) << s; C[o + 2] = t.lamps & bit ? 255 : 0; }
    }
  }

  function model(group, key) {
    const u = group.userData, mats = u.materials || u.mats, node = u.body; if (!node || !mats?.paint) return null; const skip = new Set(); for (const n of ['rider', 'colours', 'helm']) if (u.nodes?.[n]) u.nodes[n].traverse(o => skip.add(o));
    const list = [], plates = []; let glow = null; group.updateWorldMatrix(true, true); const back = new T.Matrix4().multiplyMatrices(node.matrixWorld, FLIP).invert();
    node.traverse(o => { if (o.name === 'lamp glow') glow = o; if (o.isMesh && mats.plate && o.material === mats.plate) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const mid = o.geometry.boundingBox.getCenter(new T.Vector3()), c = mid.clone().applyMatrix4(o.matrixWorld).applyMatrix4(back); plates.push({ o, at: o.position.clone(), turn: o.rotation.clone(), mid, front: c.z < 0, x: c.x }); } if (!o.isMesh || skip.has(o) || o.isInstancedMesh || !o.geometry.attributes.aSurf || !o.geometry.index) return; const role = o.material === mats.paint ? 'paint' : o.material === mats.glass ? 'glass' : o.material === mats.head ? 'head' : o.material === mats.tail ? 'tail' : 'kit'; list.push({ o, role, was: o.geometry, to: back.clone().multiply(o.matrixWorld), hung: {}, made: null }); });
    const paint = list.find(p => p.role === 'paint'); if (!paint) return null; const box = new T.Box3(), pb = new T.Box3(), at = p => pb.setFromBufferAttribute(p.was.attributes.position).applyMatrix4(p.to); for (const p of list) if (p.role !== 'kit') box.union(at(p));
    const gl = list.find(p => p.role === 'glass'), hd = list.find(p => p.role === 'head'), tl = list.find(p => p.role === 'tail'), g = gl ? at(gl).clone() : box, a = hd ? at(hd).clone() : null, z = tl ? at(tl).clone() : null;
    const wheels = (u.wheels || []).map(w => { w.steer.updateWorldMatrix(true, false); v3.setFromMatrixPosition(w.steer.matrixWorld).applyMatrix4(back); return { side: v3.x > 0 ? 1 : -1, x: abs(v3.x), z: v3.z, r: w.r || .34 }; });
    const b = { x: (box.max.x - box.min.x) / 2 - .02, front: box.min.z, rear: box.max.z, top: box.max.y, lampF: clamp(a ? (a.min.y + a.max.y) / 2 : .65, .5, .95), lampR: clamp(z ? (z.min.y + z.max.y) / 2 : .75, .55, 1.05), lampX: a ? max(abs(a.max.x), .3) * .8 : .65, belt: g.min.y + .12, glassF: g.min.z, glassR: g.max.z, lidY: min(g.min.y, box.max.y), bonnet: g.min.z - box.min.z > .55, doors: false, mirrors: false, wheels }; b.doorF = 0; b.doorR = 0;
    const t = { key, node, group, box: b, hits: [], parts: {}, glass: { f: 0, r: 0, L: 0, R: 0 }, lamps: 0, dirty: 0, size: [0, 0], at: clock, frame: new T.Matrix4(), list, job: null, seen: true,
      make() { return t.dirty ? t.build() : null; },
      *build() {
        t.dirty = 0; const v = still(t), off = [], hung = [], made = [];
        for (const p of list) {
          yield; const z = shape(b, v.parts, p.role);
          const near = pb.copy(at(p)); if (p.role === 'kit' || p.role === 'paint') { if (!v.hits.some(h => near.distanceToPoint(v3.set(h.x, h.y, h.z)) < h.r1 + .1)) continue; }
          const S = yield* read(p.was, p.to), rule = p.role === 'glass' || p.role === 'head' || p.role === 'tail' ? () => 0 : (x, y, zz, nx, ny, nz) => p.o.parent !== paint.o.parent ? 0 : p.role === 'kit' && abs(x) < b.x * .9 && zz > b.front + .3 && zz < b.rear - .3 ? 0 : z.rule(x, y, zz, nx, ny, nz, false, false, p.role === 'paint');
          const parts = yield* work(S, v, rule, p.role === 'paint' || p.role === 'kit' ? z.planes : [], S => scarModel(S, v, p.role), (C, o) => { C[o] = C[o + 1] = C[o + 2] = 38; C[o + 3] *= .4; if (p.role === 'paint') C[o + 7] = 0; });
          let size = weigh(S); const geo = yield* write(S, p.to, p.was);
          for (const [id, part] of Object.entries(parts)) { const geo = yield* write(part, p.to, p.was), mesh = new T.Mesh(geo, p.o.material); mesh.castShadow = p.o.castShadow; size += weigh(part); if (v.parts[id].state === 1) hung.push([id, mesh, p]); else off.push([+id, part, geo, mesh, p]); }
          made.push([p, geo, size]);
        }
        yield;
        for (const [p, geo, size] of made) { for (const id in p.hung) drop(p.hung[id]); p.hung = {}; if (p.made) p.made.dispose(); p.o.geometry = p.made = geo; p.size = size; }
        for (const [id, mesh, p] of hung) { mesh.matrixAutoUpdate = false; node.add(mesh); p.hung[id] = mesh; }
        const gone = new Map(); for (const [id, part, geo, mesh, p] of off) { if (t.parts[id].fresh) t.parts[id].fresh = false; mesh.matrixAutoUpdate = false; mesh.matrix.copy(p.to); const g = gone.get(id) || { parts: [], n: 0, P: [] }; gone.set(id, g); g.parts.push([geo, mesh]); for (let i = 0; i < part.n * 3; i++) g.P.push(part.P[i]); g.n += part.n; }
        for (const [id, g] of gone) {
          const { c, size: s } = span(g), F = pose(t), pos = new T.Vector3(), q = new T.Quaternion(), hold = new T.Group(), shift = new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z); F.decompose(pos, q, v3); pos.copy(c).applyMatrix4(F);
          hold.name = 'Loose car part'; hold.matrixAutoUpdate = false; for (const [, m] of g.parts) hold.add(m);
          const d = { mesh: hold, geometry: { dispose() { for (const [geo] of g.parts) geo.dispose(); } }, p: pos, q, v: new T.Vector3(), w: new T.Vector3(), size: s, show(fade) { hold.matrix.compose(d.p, d.q, one.setScalar(max(.02, fade))).multiply(shift); hold.matrixWorldNeedsUpdate = true; } }; toss(d, t, id, F);
        }
        if (glow) { const k = glow.geometry.attributes.kind, pos = glow.geometry.attributes.position; glow.userData.sizes ||= k.array.slice(); for (let i = 0; i < k.count; i++) { const front = k.getX(i) < .5, s = -pos.getX(i) > 0 ? 1 : 0; k.setY(i, abs(pos.getX(i)) > .05 && t.lamps & (front ? 1 : 4) << s ? 0 : glow.userData.sizes[i * 2 + 1]); } k.needsUpdate = true; }
        for (const p of plates) { p.o.position.copy(p.at); p.o.rotation.copy(p.turn); const { front, x } = p; p.o.visible = !v.parts[front ? FRONT : REAR]; let deep = 0; for (const h of t.hits) if (h.face === (front ? 'front' : 'rear')) deep = max(deep, h.depth * clamp(1.4 - abs(x - h.x) / h.r1, 0, 1)); p.o.position.z += (front ? -1 : 1) * deep; if (deep) { p.o.rotation.z += .16 * (h0(t) > 0 ? 1 : -1); p.o.position.add(p.mid.clone().applyEuler(p.turn)).sub(v3.copy(p.mid).applyEuler(p.o.rotation)); } }
        t.size[0] = list.reduce((sum, p) => sum + (p.made ? p.size : 0), 0); 
      },
      swing() { for (const p of list) for (const id in p.hung) { const m = p.hung[id]; m.matrix.multiplyMatrices(FLIP, hinge(t, +id, t.parts[id])).multiply(p.to); m.matrixWorldNeedsUpdate = true; } },
      free() { t.job = null; for (const p of plates) { p.o.position.copy(p.at); p.o.rotation.copy(p.turn); p.o.visible = true; } for (const p of list) { for (const id in p.hung) drop(p.hung[id]); p.hung = {}; if (p.made) { if (p.o.geometry === p.made) p.o.geometry = p.was; p.made.dispose(); p.made = null; } } if (glow?.userData.sizes) { const k = glow.geometry.attributes.kind; k.array.set(glow.userData.sizes); k.needsUpdate = true; } },
    };
    return t;
  }
  const h0 = t => t.hits[0]?.x || 1, drop = m => { m.removeFromParent(); m.geometry.dispose(); }, weigh = S => S.n * 26 + S.I.length * 2;
  function* read(g, to) {
    const raw = a => { const d = a.data, A = d ? d.array : a.array; return [A, d ? d.stride : a.itemSize, d ? a.offset : 0, a.normalized ? 1 / (A instanceof Int8Array ? 127 : A instanceof Int16Array ? 32767 : A instanceof Uint8Array ? 255 : 65535) : 1]; };
    const at = g.attributes, n = at.position.count, [pa, ps, po, pk] = raw(at.position), [na, ns, no, nk] = raw(at.normal), [ta, ts, to4, tk] = raw(at.aTint), [sa, ss, so, sk] = raw(at.aSurf), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Uint8Array(n * 8), e = to.elements;
    for (let i = 0; i < n; i++) {
      if (!(i & 1023)) yield;
      const j = i * ps + po, m = i * ns + no, x = pa[j] * pk, y = pa[j + 1] * pk, z = pa[j + 2] * pk, u = na[m] * nk, v = na[m + 1] * nk, w = na[m + 2] * nk, o = i * 3, c = i * 8, a = i * ts + to4, b = i * ss + so;
      P[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; const X = e[0] * u + e[4] * v + e[8] * w, Y = e[1] * u + e[5] * v + e[9] * w, Z = e[2] * u + e[6] * v + e[10] * w, l = Math.sqrt(X * X + Y * Y + Z * Z) || 1; N[o] = X / l; N[o + 1] = Y / l; N[o + 2] = Z / l;
      for (let q = 0; q < 4; q++) { C[c + q] = ta[a + q] * tk * 255 + .5; C[c + 4 + q] = sa[b + q] * sk * 255 + .5; }
    }
    return { n, P, N, C, stride: 8, I: Array.from(g.index.array), part: new Uint8Array(n) };
  }
  function* write(S, to, was) {
    const n = S.n, g = Object.assign(new T.BufferGeometry(), { name: 'dented' }), P = new Float32Array(n * 3), N = new Int16Array(n * 3), A = new Uint8Array(n * 4), B = new Uint8Array(n * 4), e = to.clone().invert().elements;
    for (let i = 0; i < n; i++) { if (!(i & 1023)) yield; const o = i * 3, x = S.P[o], y = S.P[o + 1], z = S.P[o + 2], u = S.N[o] * 32767, v = S.N[o + 1] * 32767, w = S.N[o + 2] * 32767; P[o] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; N[o] = e[0] * u + e[4] * v + e[8] * w; N[o + 1] = e[1] * u + e[5] * v + e[9] * w; N[o + 2] = e[2] * u + e[6] * v + e[10] * w; for (let k = 0; k < 4; k++) { A[i * 4 + k] = S.C[i * 8 + k]; B[i * 4 + k] = S.C[i * 8 + 4 + k]; } }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('aTint', new T.BufferAttribute(A, 4, true)); g.setAttribute('aSurf', new T.BufferAttribute(B, 4, true)); g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(S.I) : new Uint16Array(S.I), 1)); if (!was.boundingSphere) was.computeBoundingSphere(); g.boundingSphere = was.boundingSphere.clone(); g.boundingSphere.radius += .3; return g;
  }
  function* scarModel(S, t, role) {
    const { P, N, C } = S;
    if (role === 'paint' || role === 'kit') for (const h of t.hits) yield* mark(S, { x: h.x + h.dx * h.depth, y: h.y, z: h.z + h.dz * h.depth }, h.reach, (C, o, k, x, y, z) => {
      const v = k * min(1, .5 + h.dv * .03), streak = grain(round((x + z) * 3), round(y * 30), 1) * .6 + grain(round(x * 14), round(y * 14), round(z * 14)) * .4;
      if (role === 'paint' && v * .85 + streak * .35 > .82) { const g = 62 + 60 * streak; C[o] = C[o + 1] = C[o + 2] = g; C[o + 7] = 0; } else for (let q = 0; q < 3; q++) C[o + q] *= 1 - .22 * v; if (role === 'paint' && k > .25 && h.depth > .03) C[o + 6] = 0;
    });
    if (role === 'paint') yield* facet(S, (x, y, z) => { let k = 0; for (const h of t.hits) if (h.depth > .02) k = max(k, 1 - max(0, hypot(x - h.x - h.dx * h.depth, y - h.y, z - h.z - h.dz * h.depth) - h.r0) / (h.r1 - h.r0 + .2)); return k; }, .5);
    if (role === 'head' || role === 'tail') for (let i = 0; i < S.n; i++) { const s = P[i * 3] > 0 ? 1 : 0; if (t.lamps & (role === 'head' ? 1 : 4) << s) { const o = i * 8, g = 20 + 60 * grain(round(P[i * 3] * 30), round(P[i * 3 + 1] * 30), 2); C[o] = C[o + 1] = C[o + 2] = g; C[o + 7] = 0; } }
    if (role === 'glass') {
      const out = []; const I = S.I; for (let i = 0; i < I.length; i += 3) { const a = I[i], v = t.glass[pane(t.box, P[a * 3], P[a * 3 + 2], N[a * 3])]; if (v < .7) out.push(a, I[i + 1], I[i + 2]); } S.I = out;
      if (['f', 'r', 'L', 'R'].some(k => t.glass[k] > .2 && t.glass[k] < .7)) { const cut = (x, z, n) => { const v = t.glass[pane(t.box, x, z, n)]; return v > .2 && v < .7; }; yield* refine(S, (ax, ay, az, bx, by, bz) => cut((ax + bx) / 2, (az + bz) / 2, 0) && hypot(ax - bx, ay - by, az - bz) > .2 ? .36 + .28 * grain(round((ax + bx) * 200), round((ay + by) * 200), round((az + bz) * 200)) : 0, 3, 5000); yield* cracks(S, (x, y, z, n, g) => cut(x, z, n) && g > .42, .0026); }
    }
  }

  const still = t => ({ box: t.box, hits: t.hits.map(h => ({ ...h })), parts: Object.fromEntries(Object.entries(t.parts).map(([k, p]) => [k, { ...p }])), glass: { ...t.glass }, lamps: t.lamps }), ask = t => { if (!wait.includes(t)) wait.push(t); };
  function labour() {
    const from = performance.now(); let ms = 0; while (wait.length && ms < SLICE) {
      const t = wait[0]; if (all.get(t.key) !== t) { wait.shift(); continue; } t.job ||= t.make(); if (!t.job) { wait.shift(); continue; }
      if (t.job.next().done) { t.job = null; stat.dents++; tally(); break; } ms = performance.now() - from;
    }
    stat.ms = performance.now() - from; stat.worst = max(stat.worst, stat.ms); stat.slices++;
  }
  function tally() { let sum = 0; for (const t of all.values()) sum += t.size[0] + t.size[1]; stat.bytes = sum; }
  const mine = t => t.key === G.session?.rig?.carGroup || t.c?.driven;
  function clean(key) { const t = all.get(key); if (!t) return; all.delete(key); t.free(); }
  function room() {
    let sum = 0; for (const t of all.values()) sum += t.size[0] + t.size[1]; stat.bytes = sum;
    while (all.size >= MOST || sum > ROOM * .9) { let old = null; for (const t of all.values()) { if (mine(t)) continue; const x = t.c ? t.c.x : t.group.position.x, z = t.c ? t.c.z : t.group.position.z; if (!visible(x, z) && (!old || t.at < old.at)) old = t; } if (!old) return all.size < MOST; sum -= old.size[0] + old.size[1]; stat.evicted++; clean(old.key); }
    return true;
  }
  function target(e) {
    const s = G.session, c = e.car, own = s && (c === s.car || e.group && e.group === s.rig?.carGroup), drive = own ? G.mods.motors?.debug?.mine : null;
    if (drive) return { key: drive, c: drive, art: sims.mine() }; if (own) return { key: s.rig.carGroup, group: s.rig.carGroup, u: { body: s.rig.body, materials: s.rig.mats, wheels: s.rig.wheels, nodes: s.rig.carGroup.userData.nodes }, car: s.car };
    if (!c) return null; if (c.group) return { key: c.group, group: c.group, car: c }; if (c.kind == null || c.gone) return null; return { key: c, c, art: c.lift ? sims.mine() : sims.traffic() };
  }
  function hit(e) {
    if (!on || !e || !(e.dv > 0) || !Number.isFinite(e.x + e.y + e.z + e.nx + e.nz)) return null; const w = target(e); if (!w || !w.group && !w.art?.own) return null; let t = all.get(w.key); if (t && t.street && (t.c.gone || !t.c.lift && t.born !== t.c.born)) { clean(w.key); t = null; }
    if (!t) { if (e.dv < 1.2 || e.kind === 'ground' && e.dv < 6 || !room()) return null; if (w.group && w.u) Object.assign(w.group.userData, { body: w.u.body, materials: w.u.materials, wheels: w.u.wheels }); t = w.group ? model(w.group, w.key) : street(w.c, w.art); if (!t) return null; }
    if (e.kind === 'ground') return t; const broke = t.lamps, glass = { ...t.glass }; t.vx = e.vx ?? (w.c ? w.c.vx : 0); t.vz = e.vz ?? (w.c ? w.c.vz : 0); if (w.car && w.car.heading !== undefined) { t.vx = sin(w.car.heading) * w.car.vx; t.vz = -cos(w.car.heading) * w.car.vx; }
    const h = add(t, e); if (!h) { return all.has(w.key) ? t : null; } if (!all.has(w.key)) { all.set(w.key, t); if (t.street) t.c.torn = t; } if (!t.street) ask(t);
    const F = pose(t), p = v3.set(h.x, h.y, h.z).applyMatrix4(F), px = p.x, py = p.y, pz = p.z, y0 = floor(px, pz), n = min(1, e.dv / 18);
    if (fx.wreckage) { const f = F.elements; fx.wreckage.crash({ key: w.key, x: px, y: py, z: pz, nx: -(f[0] * e.nx + f[8] * e.nz), nz: -(f[2] * e.nx + f[10] * e.nz), vx: t.vx, vz: t.vz, dv: e.dv, paint: t.c ? t.c.fresh || w.art?.coat?.(t.c) || t.c.paint : t.list?.find(p => p.role === 'paint')?.o.material.color.toArray() }); }
    if (e.dv > 3) { for (let i = 0; i < 1 + n * (fx.wreckage ? 1 : 4); i++) fx.dust(px, y0, pz, .7 + n); } if (e.dv > 1.2) fx.sparks(px, py, pz, round(2 + n * 10));
    let panes = 0; for (const k in glass) if (t.glass[k] > .7 && glass[k] < .7) { panes++; const b = t.box; p.set(k === 'L' ? -b.x : k === 'R' ? b.x : 0, b.belt + .2, k === 'f' ? b.glassF + .3 : k === 'r' ? b.glassR - .3 : 0).applyMatrix4(F); fx.glass(p.x, p.y, p.z, mobile ? 9 : 18, y0, true); } if (broke !== t.lamps) { fx.glass(px, py, pz, 6, y0, true); panes ||= 1; }
    if (panes) G.mods.sound?.play?.('glass', { at: G.there(px, pz), vol: .35 + .3 * n }); return t;
  }
  function update(dt) {
    clock += dt; if (wait.length) labour();
    for (const [key, t] of all) {
      if (t.street) { const c = t.c; if (c.gone || !c.lift && (t.born !== c.born || t.art !== sims.traffic())) { clean(key); continue; } t.speed = hypot(c.vx || 0, c.vz || 0); t.vx = c.vx; t.vz = c.vz; if (c.torn !== t) c.torn = t; }
      else { if (!t.group.parent) { clean(key); continue; } const p = t.group.position, d = dt > 0 ? hypot(p.x - (t.px ?? p.x), p.z - (t.pz ?? p.z)) / dt : 0; t.speed = d; if (d < 90) { t.vx = (p.x - (t.px ?? p.x)) / (dt || 1); t.vz = (p.z - (t.pz ?? p.z)) / (dt || 1); } t.px = p.x; t.pz = p.z; t.swing(); }
      const b = t.parts[BONNET]; if (b?.state === 1 && t.speed > 19 && clock - b.born > 1.6) { b.state = 2; b.fresh = true; b.dv = 16; t.dirty = 3; if (!t.street) ask(t); }
      for (const id of [FRONT, REAR]) { const q = t.parts[id]; if (q?.state === 1 && t.speed > 7 && random() < dt * 14) { v3.set(q.side * t.box.x * .8, .1, id === FRONT ? t.box.front + .2 : t.box.rear - .2).applyMatrix4(pose(t)); fx.sparks(v3.x, v3.y, v3.z, 1); } }
    }
    debris.update(dt);
  }
  function scrub() { for (const k of [...all.keys()]) clean(k); wait.length = 0; debris.clear(); }
  return { hit, clean, scrub, update, debris, stat, get count() { return all.size; }, get on() { return on; }, set on(v) { on = !!v; if (!on) scrub(); }, of: key => all.get(key), move(from, to) { const t = all.get(from); if (t && !t.street && to?.isObject3D) { const { hits, parts, glass, lamps } = t, n = model(to, to); clean(from); if (!n) return; Object.assign(n, { hits, parts, glass, lamps, dirty: 3 }); for (const p of Object.values(parts)) p.fresh = false; all.set(to, n); ask(n); return; } if (!t?.street || !to || from.kind !== to.kind) return; const { hits, parts, glass, lamps } = t; clean(from); const n = street(to, sims.mine()); Object.assign(n, { hits, parts, glass, lamps, dirty: 3 }); for (const p of Object.values(parts)) p.fresh = false; all.set(to, n); to.torn = n; }, home(move) { for (const [k, t] of [...all]) if (t.street && !t.c.lift) clean(k); debris.home(move); } };
}

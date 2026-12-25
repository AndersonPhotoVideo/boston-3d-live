import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';
import { pick, clamp, smooth } from './chaos-kit.js';

const { sin, cos, abs, min, max, hypot, random, PI, atan2, exp, sqrt } = Math;

export function shipShape(T) {
  const parts = [], ink = (g, r, gg, b) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gg; a[i * 3 + 2] = b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); parts.push(g); return g; };
  const LEN = 22, beam = u => 2.7 * Math.pow(max(0, sin(PI * min(1, .06 + u * .97) * .93 + .08)), .55), sheer = u => 3.1 + 1.5 * Math.pow(abs(u - .55) * 1.9, 2), hull = new T.PlaneGeometry(1, 1, 24, 10), P = hull.attributes.position;
  for (let i = 0; i < P.count; i++) { const u = P.getX(i) + .5, v = (P.getY(i) + .5) * 2 - 1, w = beam(u), k = abs(v), y = k < .35 ? 0 : (k - .35) / .65; P.setXYZ(i, Math.sign(v) * w * (k < .35 ? k / .35 * .62 : .62 + .38 * sin(y * PI * .62)), y * sheer(u) + (u < .1 ? (1 - u / .1) * 1.4 * (1 - y) : 0), (u - .5) * LEN); }
  hull.computeVertexNormals(); ink(hull, .5, 1, .8);
  const deck = new T.PlaneGeometry(1, 1, 16, 1), D = deck.attributes.position; for (let i = 0; i < D.count; i++) { const u = .04 + (D.getX(i) + .5) * .93; D.setXYZ(i, (D.getY(i)) * 2 * beam(u) * .9, sheer(u) - .7, (u - .5) * LEN); } deck.computeVertexNormals(); ink(deck, .16, .4, .34);
  for (const [z, h, s] of [[-6, 12.5, 1], [.4, 14.5, 1.15], [6.4, 10.5, .82]]) {
    ink(new T.CylinderGeometry(.09, .2, h, 7).translate(0, 2 + h / 2, z), .35, .8, .66);
    for (const [y, w, t] of [[.36, 6.6, 3.3], [.66, 5, 2.8], [.88, 3.2, 1.7]]) {
      const Y = 2 + h * y, W = w * s; ink(new T.CylinderGeometry(.06, .06, W + .5, 5).rotateZ(PI / 2).translate(0, Y + t * s * .5, z), .35, .8, .66);
      const sail = new T.PlaneGeometry(W, t * s, 10, 6).toNonIndexed(), S = sail.attributes.position, keep = []; for (let i = 0; i < S.count; i++) { const a = S.getX(i) / W, b = S.getY(i) / t / s; S.setXYZ(i, S.getX(i) * (1 - (b + .5) * .12), S.getY(i) + Y, z - .15 - 1.05 * s * cos(a * PI) * cos(b * PI * .9)); }
      for (let i = 0; i < S.count; i += 3) { const n = abs(sin(i * 12.9 + z * 7 + y * 31)) * 43.7 % 1, edge = i > S.count * .72; if (n < (edge ? .42 : .07)) continue; for (let j = 0; j < 9; j++) keep.push(S.array[i * 3 + j]); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(keep, 3)); g.computeVertexNormals(); ink(g, .62, 1, .86);
    }
  }
  ink(new T.CylinderGeometry(.05, .16, 6.5, 6).rotateX(-1.15).translate(0, 5.2, -13.2), .35, .8, .66); ink(new T.BoxGeometry(4.1, 1.9, 3.6).translate(0, 4.9, 8.4), .4, .85, .7);
  for (const [x, y, z] of [[-1.5, 6.6, 10.4], [1.5, 6.6, 10.4], [0, 5.9, -10.4], [0, 14.4, .4]]) ink(new T.SphereGeometry(.24, 8, 6).translate(x, y, z), 9, 4.6, 1);
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) ink(new T.CylinderGeometry(.13, .16, .9, 7).rotateZ(PI / 2).translate(q * 2.75, 2.25, -5.2 + i * 2), .3, .7, .6);
  for (const [a, b] of [[-6, 11.6], [.4, 13.4], [6.4, 10]]) for (const q of [-1, 1]) for (const z of [-1.4, 1.4]) { const p = new T.Vector3(q * 2.5, 3.1, a + z), t = new T.Vector3(0, b, a), l = p.distanceTo(t), g = new T.CylinderGeometry(.022, .022, l, 3).translate(0, l / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), t.sub(p).normalize())); g.translate(p.x, p.y, p.z); ink(g, .3, .7, .6); }
  const out = mergeGeometries(parts, false); parts.forEach(p => p.dispose()); return out;
}

function fogBank(K, N) {
  const { T } = K, geo = new T.InstancedBufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); const a = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4), b = new T.InstancedBufferAttribute(new Float32Array(N * 2), 2); a.setUsage(T.DynamicDrawUsage); geo.setAttribute('iA', a); geo.setAttribute('iB', b); geo.instanceCount = N; geo.boundingSphere = new T.Sphere(new T.Vector3(), 1e6);
  const u = { uTime: { value: 0 }, uFade: { value: 0 }, uTint: { value: new T.Color(.1, .15, .15) } };
  const mat = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 iA; attribute vec2 iB; varying vec2 v; varying float vS, vN; void main(){ v = position.xy; vS = iB.x; vec4 p = viewMatrix*vec4(iA.xyz, 1.); vN = smoothstep(1.5, 9., -p.z); p.xy += position.xy*iA.w*vec2(1.7, iB.y); gl_Position = projectionMatrix*p; }',
    fragmentShader: 'uniform float uTime, uFade; uniform vec3 uTint; varying vec2 v; varying float vS, vN; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); } void main(){ float q = n(v*1.7 + vec2(vS + uTime*.12, vS*.7))*.65 + n(v*3.9 - vec2(uTime*.17, vS))*.35, d = length(v), k = smoothstep(1., .1, d + (q - .4)*.9)*(1. - smoothstep(.8, 1., d))*.52*uFade*vN; if (k < .004) discard; gl_FragColor = vec4(uTint*(.75 + .5*q)*k, k);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const m = new T.Mesh(geo, mat); m.name = 'Chaos fog'; m.frustumCulled = false; m.renderOrder = 6; return { mesh: m, a, b, u, N, free() { m.removeFromParent(); } };
}

const ghost = {
  id: 'ghost', title: 'The USS Constipation', icon: 'boat', weight: 1.1, rare: true, foot: true, car: true, night: true,
  start(K, e) {
    const { G, T } = K, L = K.lane({ back: 100, fore: 190 }), car = G.me.car; if (!L) return null; e.L = L; const s0 = min(L.len - 6, L.me + (car ? 150 : 74)); if (s0 - L.me < 40) return null;
    K.shipGeo ||= shipShape(T); K.shipMat ||= new T.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uFade: { value: 0 } }, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'uniform float uTime; varying vec3 vN, vV, vC; varying float vY; varying vec3 vP; void main(){ vec3 p = position; p.x += sin(uTime*1.3 + p.y*.35 + p.z*.2)*.012*p.y; p.z += sin(uTime*2.1 + p.x*1.4 + p.y)*.05*step(5., p.y); vP = position; vY = position.y; vC = color; vec4 m = modelViewMatrix*vec4(p, 1.); vV = -m.xyz; vN = normalMatrix*normal; gl_Position = projectionMatrix*m; }',
      fragmentShader: 'uniform float uTime, uFade; varying vec3 vN, vV, vC, vP; varying float vY; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); } void main(){ float r = 1. - abs(dot(normalize(vN), normalize(vV))), q = n(vec2(vP.z*.55 + uTime*.25, vP.y*.6 - uTime*.5)), plank = .82 + .18*step(.12, fract(vP.y*2.2)), lamp = step(2., vC.r), glow = .16 + .95*pow(r, 1.7) + .28*q, k = mix((.20 + .52*r + .18*q), .95, lamp)*uFade*smoothstep(-.2, 1.7, vY + q); vec3 c = mix(vec3(.10, .62, .46)*vC*glow*plank*1.15, vC*.5, lamp); gl_FragColor = vec4(c*k*1.5, k*.72);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const ship = K.thing(Object.assign(new T.Mesh(K.shipGeo, K.shipMat), { name: 'Chaos ghost ship', renderOrder: 5, frustumCulled: false }), 0, 0, { mid: 0, dead: true, last: .1 }); L.set(ship, s0, 0, -1); ship.v = car ? 9 : 6.4;
    const N = G.mobile ? 34 : 64, fog = K.fog ||= fogBank(K, N), U = fog.u, puffs = Array.from({ length: N }, (_, i) => ({ s: L.me - 22 + (i / N) * min(118, L.len - L.me + 20), q: (random() - .5) * (L.w + 14), y: .6 + random() * random() * 4, r: 3.4 + random() * 4.5, d: (random() - .5) * .8 })); G.scene.add(fog.mesh); K.own({ quiet: true, free() { fog.free(); } });
    puffs.forEach((p, i) => { fog.b.array[i * 2] = random() * 30; fog.b.array[i * 2 + 1] = .5 + random() * .25; }); fog.b.needsUpdate = true; const crew = G.mobile ? 2 : 3, hands = Array.from({ length: crew }, (_, i) => { const a = K.person(i ? 'redcoat' : { like: 'redcoat', fig: 'm3', name: 'Captain' }, ship.x, ship.z, 0, { solid: false, floor: () => ship.y + ship.up + (i ? 3 : 4.6) }); if (a) a.seat = i ? [(i - 1.5) * 2.4, -7.5] : [0, 6]; return a; }).filter(Boolean);
    const wind = K.loop('crowd', ship, .01); K.toast('Fog. Off the harbor. In a hurry.', 'boat', 'info', 3400); K.sound('horn', ship, { vol: .8, rate: .32 }); G.mods.sound?.music?.duck?.(); let toll = 0, said = 0, gold = 9, near_ = 999, bell = 2.4;
    return dt => {
      const t = e.t; K.shipMat.uniforms.uTime.value = U.uTime.value = t; const n = G.host.tod?.night ?? 1; U.uTint.value.setRGB(.055 + .5 * (1 - n), .075 + .52 * (1 - n), .078 + .54 * (1 - n)); U.uFade.value = smooth(t / 3) * smooth((29 - t) / 4); K.shipMat.uniforms.uFade.value = smooth((t - 2) / 3) * smooth((27 - t) / 3.5) * (.75 + .25 * n);
      if (ship.s > 6 && t > 1.5) L.roll(ship, dt); ship.up = .15 + .35 * sin(t * .8); ship.rz = .045 * sin(t * .67); ship.rx = .025 * sin(t * .93);
      const c = cos(ship.h), f = sin(ship.h); hands.forEach((a, i) => { if (a.freed || a.body) return; const [q, z] = a.seat; a.x = ship.x + q * c - z * f + ship.vx * dt; a.z = ship.z + q * f + z * c + ship.vz * dt; a.vx = a.vz = 0; a.h = ship.h + (i ? 0 : .3 * sin(t)); a.hidden = K.shipMat.uniforms.uFade.value < .35; if (!a.act && random() < dt * .4) a.play(i ? 'wave' : 'point'); });
      const A = fog.a.array; for (let i = 0; i < N; i++) { const p = puffs[i], w = L.at(clamp(p.s + sin(t * .2 + i) * 2, 2, L.len - 2), p.q + p.d * t), g = i * 4; if (!(i + (t * 60 | 0) & 3) || t < .1) p.g = G.ground(w.x, w.z); A[g] = w.x; A[g + 1] = (p.g ?? 0) + p.y + p.r * .18; A[g + 2] = w.z; A[g + 3] = p.r; } fog.a.needsUpdate = true;
      const d = hypot(ship.x - G.me.x, ship.z - G.me.z); near_ = min(near_, d); if ((bell -= dt) < 0 && t < 24) { bell = 3.4; K.sound('tick', ship, { rate: .28, vol: 1 }); K.sound('horn', ship, { rate: .3, vol: d < 40 ? .5 : .25 }); if (d < 30) K.shake(.12); }
      if (d < 38 && !said) { said = 1; K.toast('That ship is illegally parked in 1812.', 'boat'); if (hands[0]) K.say(hands[0], 'IS THIS THE WAY TO CANADA?', { who: 'sailor', s: 3.4, up: 2.4 }); } if (said === 1 && t > 14 && d < 45 && hands[0]) { said = 2; K.say(hands[0], 'WE HAVE BEEN CIRCLING FOR PARKING SINCE THE WAR!', { who: 'sailor', s: 4, up: 2.4 }); }
      if (d < 26 && gold > 0 && (toll -= dt) < 0) { toll = .55; gold--; const q = (random() - .5) * 5; K.cash(ship.x + c * q, ship.z + f * q, 24); K.confetti(ship.x + c * q, ship.y + 4, ship.z + f * q, 6, [0xffd23c, 0xffef9f], { size: .09 }); if (!e.told) { e.told = true; K.toast('It is dropping GOLD. Grab it!', 'cash', 'good'); } }
      K.folk(ship.x, ship.z, 16, (a, p) => { if (random() < dt * .4) p.bang?.(ship.x, ship.z); }); if (t > 27.2 && !e.bye) { e.bye = true; if (near_ < 40) K.toast('Back to the harbor. Without paying the meter.', 'boat'); }
      return t > 29.2;
    };
  },
};

const molasses = {
  id: 'molasses', title: 'Molasses, again', icon: 'coffee', weight: 1.1, rare: true, foot: true, car: true,
  start(K, e) {
    const { G, T } = K, L = K.lane({ back: 130, fore: 170 }), car = G.me.car; if (!L) return null; e.L = L; const s0 = L.see(car ? 95 : 44, { r: 0, lo: car ? 58 : 27, hi: 150 }) ?? (L.len - 8 - L.me > 30 ? min(L.len - 8, L.me + (car ? 95 : 44)) : null); if (s0 == null) return null; const run = car ? 8.6 : 4.7, W = L.w / 2 + 2.6, COL = G.mobile ? 13 : 19, ROW = G.mobile ? 30 : 46, LONG = 30, H = 2.5;
    const n = COL * ROW, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = []; for (let r = 0; r < ROW - 1; r++) for (let c = 0; c < COL - 1; c++) { const a = r * COL + c; idx.push(a, a + 1, a + COL, a + 1, a + COL + 1, a + COL); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3).setUsage(T.DynamicDrawUsage)); geo.setIndex(idx); geo.boundingSphere = new T.Sphere(new T.Vector3(), 1e6);
    const mat = K.goo ||= new T.MeshStandardMaterial({ color: '#241207', roughness: .22, metalness: 0, envMapIntensity: .55, side: T.DoubleSide, emissive: '#2c1405', emissiveIntensity: .12 }), mesh = new T.Mesh(geo, mat); mesh.name = 'Chaos molasses'; mesh.frustumCulled = false; G.light.wire?.(mesh); G.scene.add(mesh); K.own({ quiet: true, free() { mesh.removeFromParent(); geo.dispose(); } });
    const along = Array.from({ length: ROW }, (_, r) => { const u = r / (ROW - 1); return -1.2 + LONG * u * u * .55 + LONG * u * .45; }), base = new Map(), floor = (s, c) => { const k = Math.round(s) * 32 + c; let y = base.get(k); if (y === undefined) { const p = L.at(clamp(s, 1, L.len - 1), (c / (COL - 1) * 2 - 1) * W); y = G.ground(p.x, p.z); base.set(k, y); } return y; };
    let front = s0, amp = 0, stuck = 0, best = 0, ran = 0, was = 0, paid = false, gulp = 0, lost = false; const swell = (d, q, t) => { const lob = .7 * sin(q * 5.3 + t * .7) + .5 * sin(q * 11 - t * 1.1), x = d + lob * .8, rise = x < 0 ? 0 : x < 1.5 ? sqrt(1 - (1 - x / 1.5) ** 2) : 1; return rise * (exp(-max(0, x - 1.5) * .15) * .8 + .2 + .06 * sin(x * 1.7 - t * 3 + q * 4)) * (1 - .22 * q * q) * sqrt(max(0, 1 - Math.pow(abs(q), 7))); };
    const drift = [['barrel', .8, -.5], ['barrel', 1.6, .35], ['couch', 3, -.1], ['chair', 1.4, .7], ['cone', .9, .1], ['barrel', 4.2, -.65], ['toilet', 2.4, .5]].slice(0, G.mobile ? 5 : 7).map(([k, d, q]) => { const p = L.at(s0, q * W); return Object.assign(K.thing(k, p.x, p.z, { mid: .3, dead: true, size: .01, stretch: true, last: 3 }), { d, q }); });
    const roar = K.loop('fire', L.at(s0), .9); K.toast('Do you smell... syrup?', 'question', 'bad', 2600); K.shake(.35); K.sound('boom', L.at(s0), { rate: .45, vol: 1 }); G.after(1.7, () => { if (K.now === e) K.toast(G.me.car ? 'MOLASSES! REVERSE! REVERSE!' : 'MOLASSES! RUN!', 'run', 'bad', 3000); });
    return dt => {
      const t = e.t, live = t < 21 && front > 14; amp += ((live ? 1 : 0) - amp) * (1 - exp(-dt * (live ? 1.5 : .8))); if (t > 1 && live) front -= run * smooth((t - 1) / 1.6) * dt;
      const me = K.inMe(); for (let r = 0; r < ROW; r++) { const s = clamp(front + along[r], 1, L.len - 1), p = L.at(s), c0 = cos(p.h), s1 = sin(p.h); for (let c = 0; c < COL; c++) { const q = c / (COL - 1) * 2 - 1, i = (r * COL + c) * 3, x = p.x + c0 * q * W, z = p.z + s1 * q * W, near = 1 - smooth((hypot(x - me.x, z - me.z) - 2.4) / 5), tall = swell(along[r], q, t) * H * amp, h = tall > .95 ? tall + (.95 - tall) * near : tall; pos[i] = x; pos[i + 1] = floor(s, c) + h - .12 + (r === 0 ? -.2 : 0); pos[i + 2] = z; } }
      for (let r = 0; r < ROW; r++) for (let c = 0; c < COL; c++) { const a = (r * COL + max(0, c - 1)) * 3, b = (r * COL + min(COL - 1, c + 1)) * 3, u = (max(0, r - 1) * COL + c) * 3, d = (min(ROW - 1, r + 1) * COL + c) * 3, ax = pos[b] - pos[a], ay = pos[b + 1] - pos[a + 1], az = pos[b + 2] - pos[a + 2], bx = pos[d] - pos[u], by = pos[d + 1] - pos[u + 1], bz = pos[d + 2] - pos[u + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; if (y < 0) { x = -x; y = -y; z = -z; } const l = hypot(x, y, z) || 1, i = (r * COL + c) * 3; nor[i] = x / l; nor[i + 1] = y / l; nor[i + 2] = z / l; }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
      const lead = L.at(front); roar.move(lead.x, lead.z); drift.forEach((o, i) => { const p = L.at(clamp(front + o.d, 1, L.len - 1), o.q * W); o.x = p.x; o.z = p.z; o.y = G.ground(p.x, p.z) + swell(o.d, o.q, t) * H * amp - .3; o.up = 0; o.size = min(1, amp * 1.3); o.stretch = false; o.h += dt * .4; o.rx = .5 * sin(t * 1.3 + i * 2); o.rz = .6 * cos(t * 1.1 + i * 3); });
      K.traffic(c => { const s = L.near(c.x, c.z) - front; if (s > -2 && s < 10 && amp > .4) { const p = L.at(front); if (abs((c.x - p.x) * cos(p.h) + (c.z - p.z) * sin(p.h)) < W && (c.gooAt || 0) < t - .35) { c.gooAt = t; c.knock(-sin(p.h) * run * .55, cos(p.h) * run * .55, c.x + (random() - .5), c.z + (random() - .5)); } } else if (c.gooAt > t) c.gooAt = 0; });
      K.folk(lead.x, lead.z, 4.5, a => { if (amp > .4) K.topple(a, -sin(lead.h), cos(lead.h), 4); }); if (random() < dt * 3) K.folk(lead.x, lead.z, 26, (a, p) => p.bang?.(lead.x, lead.z));
      const m = K.inMe(), q = L.at(L.near(m.x, m.z)), off = abs((m.x - q.x) * cos(q.h) + (m.z - q.z) * sin(q.h)), ms = L.near(m.x, m.z), deep = off < W ? ms - front : -99; if (t > 1 && deep < 0 && deep > -45) ran += dt;
      if (deep > .4 && deep < LONG - 6 && amp > .35) {
        stuck += dt; const k = exp(-dt * 3.2); if (G.me.car) { const c = G.session?.car; if (c) { c.vx = c.vx * k; c.vy *= k; const s = sin(c.heading), g = -cos(c.heading), w = run * .7 * dt; c.x -= sin(q.h) * w; c.z += cos(q.h) * w; } } else if (deep < 9) { const st = { x: G.state.x, z: G.state.z }; G.city.world.moveWalker(st, -sin(q.h) * run * .86 * dt, cos(q.h) * run * .86 * dt, .31); G.state.x = st.x; G.state.z = st.z; }
        if (stuck > .1 && !lost) { lost = true; K.sound('splash', null, { vol: 1, rate: .6 }); K.shake(.6); G.mods.cast?.fight?.hurt?.('molasses', 8, -sin(q.h), cos(q.h)); K.toast(G.me.car ? 'You are now a pancake topping.' : 'Slow? In January? It\'s DECEMBER.', 'coffee', 'bad'); }
        if ((gulp -= dt) < 0) { gulp = .7; K.sound('burp', null, { rate: .5, vol: .5 }); for (let i = 0; i < 4; i++) K.confetti(m.x + random() - .5, G.me.y + .9, m.z + random() - .5, 3, [0x2a1006, 0x4a2008, 0x6b3410], { speed: 2.4, size: .08 }); }
      }
      if (!live && !paid) { paid = true; e.end = t; if (!lost && ran > 5) { K.win(150, 'Outran molasses', 400); K.toast('You outran molasses. Put it on a resume.', 'trophy', 'good'); } else if (lost) { K.win(40, 'Hazard pay, sticky'); K.toast('You will be sticky until Easter.', 'coffee'); } else K.toast('A hundred years. Nobody fixed the tank.', 'coffee'); }
      if (paid) roar.vol(max(0, .9 - (t - e.end) * .4)); return paid && t - e.end > 5.5;
    };
  },
};

export const RARE = [ghost, molasses];

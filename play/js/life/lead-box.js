import { GLTFLoader } from '../loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../vendor/three-addons/libs/meshopt_decoder.module.js';
import { SURF_U } from '../surfaces.js';
import { STREET } from './people-draw.js';
import { steer } from './people-motion.js';

const DIR = new URL('../../assets/people/box/', import.meta.url).href;
const { sin, cos, min, max, abs, hypot, sqrt, exp, floor, atan2, acos, random, PI } = Math, TAU = PI * 2;
const near = a => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; }, sat = t => t < 0 ? 0 : t > 1 ? 1 : t, ease = t => (t = sat(t), t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t;
const GAITS = ['walk', 'brisk', 'jog', 'run', 'sprint'], HAUL = 6, SETTLE = .3;

function mul(o, i, a, j, b, k) {
  const ax = a[j], ay = a[j + 1], az = a[j + 2], aw = a[j + 3], bx = b[k], by = b[k + 1], bz = b[k + 2], bw = b[k + 3];
  o[i] = aw * bx + ax * bw + ay * bz - az * by; o[i + 1] = aw * by - ax * bz + ay * bw + az * bx; o[i + 2] = aw * bz + ax * by - ay * bx + az * bw; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
function undo(o, i, a, j, b, k) { H[0] = -a[j]; H[1] = -a[j + 1]; H[2] = -a[j + 2]; H[3] = a[j + 3]; mul(o, i, H, 0, b, k); }
function spin(o, i, q, j, x, y, z) {
  const a = q[j], b = q[j + 1], c = q[j + 2], w = q[j + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
  o[i] = x + w * tx + b * tz - c * ty; o[i + 1] = y + w * ty + c * tx - a * tz; o[i + 2] = z + w * tz + a * ty - b * tx;
}
function swing(o, ax, ay, az, bx, by, bz) {
  const l = 1 / (hypot(ax, ay, az) || 1), m = 1 / (hypot(bx, by, bz) || 1); ax *= l; ay *= l; az *= l; bx *= m; by *= m; bz *= m;
  const w = 1 + ax * bx + ay * by + az * bz, x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, n = 1 / (hypot(x, y, z, w) || 1); o[0] = x * n; o[1] = y * n; o[2] = z * n; o[3] = w * n;
}
const about = (o, x, y, z, t) => { const s = sin(t / 2); o[0] = x * s; o[1] = y * s; o[2] = z * s; o[3] = cos(t / 2); return o; };
const H = new Float64Array(4), q1 = new Float64Array(4), q2 = new Float64Array(4), v1 = new Float64Array(3);

async function moves() {
  const r = await fetch(DIR + 'moves.bin'); if (!r.ok) throw Error('moves.bin ' + r.status);
  const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = b[0] | b[1] << 8 | b[2] << 16, head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), lo = 4 + n, half = (b.length - lo) / 2, wide = head.bones.length * 4 + 3;
  for (const [name, c] of Object.entries(head.clips)) {
    c.name = name; c.fps ||= 30; c.data = new Int16Array(c.n * wide); let i = lo + c.at;
    for (let k = 0; k < wide; k++) { let v = 0; for (let f = 0; f < c.n; f++, i++) { v += b[i] | b[i + half] << 8; c.data[f * wide + k] = v; } }
    c.down = [c.downL, c.downR].map(s => Float32Array.from(s, Number));
  }
  return head;
}

function locks(T, o, heart) {
  const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, out = new Float32Array(p.count * 3), a = new T.Vector3(), b = new T.Vector3();
  for (let i = 0; i < p.count; i++) { o.localToWorld(o.getVertexPosition(i, a)).sub(heart).normalize(); b.fromBufferAttribute(n, i); if (b.dot(a) < 0) b.negate(); a.addScaledVector(b, .3).normalize().toArray(out, i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(out, 3));
}

function dress(T, m, own) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uAO: SURF_U.uAO, uIrradiance: SURF_U.uIrradiance, uAOBox: SURF_U.uAOBox, uNight: SURF_U.uNight, uLampGain: SURF_U.uLampGain });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPWorld;').replace('#include <project_vertex>', '#include <project_vertex>\nvPWorld = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPWorld; uniform sampler2D uAO, uIrradiance; uniform vec4 uAOBox; uniform float uNight, uLampGain;').replace('#include <lights_fragment_end>', STREET);
    if (own === 'f') {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float _deep; varying float vDeep;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDeep = _deep;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDeep;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directDiffuse *= vDeep; reflectedLight.indirectDiffuse *= vDeep; reflectedLight.directSpecular *= vDeep * vDeep; reflectedLight.indirectSpecular *= vDeep * vDeep;');
    }
    if (own[0] === 'h') s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')).replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= .3; material.specularF90 = .08;');
  };
  m.customProgramCacheKey = () => 'lead-box' + own;
}

function blob(T) {
  const g = new T.BufferGeometry(), p = new Float32Array(36), k = new Float32Array(12); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('k', new T.BufferAttribute(k, 1));
  g.setAttribute('u', new T.BufferAttribute(new Float32Array([0, 1, 2].flatMap(() => [-1, -1, -1, 1, 1, 1, 1, -1])), 2)); g.setIndex([0, 4, 8].flatMap(i => [i, i + 1, i + 2, i, i + 2, i + 3]));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, uniforms: { uNight: SURF_U.uNight },
    vertexShader: 'attribute vec2 u; attribute float k; varying vec2 vU; varying float vK; void main() { vU = u; vK = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uNight; varying vec2 vU; varying float vK; void main() { float d = 1. - min(1., length(vU)); gl_FragColor = vec4(0., 0., 0., vK * d * d * (3. - 2. * d) * (1. - .35 * uNight)); }' });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; o.name = 'Lead shade';
  o.userData.put = (i, x, y, z, s, a) => { for (let c = 0; c < 4; c++) { const j = i * 4 + c; p[j * 3] = x + (c > 1 ? s : -s); p[j * 3 + 1] = y + .012; p[j * 3 + 2] = z + (c === 1 || c === 2 ? s : -s); k[j] = a; } g.attributes.position.needsUpdate = g.attributes.k.needsUpdate = true; };
  return o;
}

export async function createLead(T, { mobile, wire }) {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const [M, file] = await Promise.all([moves(), loader.loadAsync(DIR + 'mack.glb')]), C = M.clips, N = M.bones.length, WIDE = N * 4 + 3;
  const group = new T.Group(), body = new T.Group(), shade = blob(T), parts = []; let wisps = null; body.add(file.scene); group.add(body, shade); group.name = 'Lead';
  file.scene.traverse(o => { if (o.isMesh) parts.push(o); });
  for (const o of parts) {
    const m = o.material, hair = /opacity/.test(m.name); o.frustumCulled = false; o.castShadow = false; o.receiveShadow = true;
    if (hair) { m.transparent = false; m.alphaTest = .5; m.depthWrite = true; m.side = T.DoubleSide; m.roughness = .85; }
    m.envMapIntensity = .6; dress(T, m, hair ? 'h' : /head/.test(m.name) ? 'f' : 'b');
    if (hair) { const heart = new T.Vector3(); file.scene.updateMatrixWorld(true); file.scene.getObjectByName('Bip01_Head').getWorldPosition(heart); heart.y += .07; heart.z += .02; o.skeleton.update(); locks(T, o, heart); wisps = o; }
  }
  if (wisps) { const m = wisps.material.clone(), o = new T.SkinnedMesh(wisps.geometry, m); m.transparent = true; m.alphaTest = .03; m.depthWrite = false; dress(T, m, 'hw'); o.bind(wisps.skeleton, wisps.bindMatrix); o.frustumCulled = false; o.receiveShadow = true; o.renderOrder = 4; o.name = 'Lead wisps'; wisps.parent.add(o); parts.push(o); }
  wire?.(file.scene);
  const node = name => file.scene.getObjectByName(name.replaceAll(' ', '_')), bones = M.bones.map(node), at = n => M.bones.indexOf('Bip01 ' + n), par = bones.map(b => bones.indexOf(b.parent)), L = Float64Array.from(bones.flatMap(b => b.position.toArray()));
  const LEG = ['L', 'R'].map(s => [at(s + ' Thigh'), at(s + ' Calf'), at(s + ' Foot'), at(s + ' Toe0')]), ARM = ['L', 'R'].map(s => [at(s + ' UpperArm'), at(s + ' Forearm'), at(s + ' Hand')]), NECK = at('Neck'), HEAD = at('Head'), CHEST = at('Spine2'), SPINE = [at('Spine'), at('Spine1'), at('Spine2')];
  const span = (a, b) => hypot(L[b * 3], L[b * 3 + 1], L[b * 3 + 2]), size = LEG.map(l => [span(l[0], l[1]), span(l[1], l[2])]), reach = ARM.map(l => [span(l[0], l[1]), span(l[1], l[2])]);

  const raw = new Float64Array(WIDE), out = new Float64Array(WIDE), gap = new Float64Array(WIDE), WR = new Float64Array(N * 4), WP = new Float64Array(N * 3), down = [1, 1];
  const feel = new Float64Array(8), last = new Float64Array(8);

  function add(c, t, w, first) {
    const d = c.data, i = max(0, min(c.n - 2, floor(t))), f = sat(t - i), a = i * WIDE, b = a + WIDE;
    for (let k = 0; k < N * 4; k += 4) {
      let x = mix(d[a + k], d[b + k], f), y = mix(d[a + k + 1], d[b + k + 1], f), z = mix(d[a + k + 2], d[b + k + 2], f), q = mix(d[a + k + 3], d[b + k + 3], f), s = w / 32767;
      if (first) { raw[k] = x * s; raw[k + 1] = y * s; raw[k + 2] = z * s; raw[k + 3] = q * s; } else { if (x * raw[k] + y * raw[k + 1] + z * raw[k + 2] + q * raw[k + 3] < 0) s = -s; raw[k] += x * s; raw[k + 1] += y * s; raw[k + 2] += z * s; raw[k + 3] += q * s; }
    }
    for (let k = N * 4; k < WIDE; k++) { const v = mix(d[a + k], d[b + k], f) * w / 16384; raw[k] = first ? v : raw[k] + v; }
    for (let s = 0; s < 2; s++) { const v = mix(c.down[s][min(c.down[s].length - 1, i)], c.down[s][min(c.down[s].length - 1, i + 1)], f) * w; down[s] = first ? v : down[s] + v; }
  }
  const unit = p => { for (let k = 0; k < N * 4; k += 4) { const l = 1 / (hypot(p[k], p[k + 1], p[k + 2], p[k + 3]) || 1); p[k] *= l; p[k + 1] *= l; p[k + 2] *= l; p[k + 3] *= l; } };
  function fk(p, from = 0) {
    if (!from) { for (let e = 0; e < 4; e++) WR[e] = p[e]; for (let e = 0; e < 3; e++) WP[e] = p[N * 4 + e]; from = 1; }
    for (let b = from; b < N; b++) { const q = par[b]; mul(WR, b * 4, WR, q * 4, p, b * 4); spin(v1, 0, WR, q * 4, L[b * 3], L[b * 3 + 1], L[b * 3 + 2]); WP[b * 3] = WP[q * 3] + v1[0]; WP[b * 3 + 1] = WP[q * 3 + 1] + v1[1]; WP[b * 3 + 2] = WP[q * 3 + 2] + v1[2]; }
  }
  const local = (p, b) => undo(p, b * 4, WR, par[b] * 4, WR, b * 4);

  for (const c of Object.values(C)) {
    const f = c.feel = new Float64Array(c.n * 8), v = c.kind === 'go' ? c.go : null;
    for (let i = 0; i < c.n; i++) { add(c, i, 1, true); unit(raw); fk(raw); LEG.forEach((l, s) => { f[i * 8 + s * 4] = WP[l[2] * 3 + 2]; f[i * 8 + s * 4 + 1] = WP[l[2] * 3 + 1]; }); }
    for (let i = 0; i < c.n; i++) for (const s of [0, 4]) for (const e of [0, 1]) { const a = max(0, i - 1), b = min(c.n - 1, i + 1); f[i * 8 + s + 2 + e] = (f[b * 8 + s + e] - f[a * 8 + s + e]) / (b - a) * c.fps; }
  }
  const unlike = (c, i) => { let d = 0; for (let e = 0; e < 8; e++) d += ((c.feel[i * 8 + e] - feel[e]) * (e % 4 < 2 ? 1 : .06)) ** 2; return d; };

  const S = { mode: 'idle', t: 0, ph: 0, dist: 0, clip: C.idle, scale: 1, rate: 1, blend: 0, span: SETTLE, wait: 0, gaze: 0, talk: 0, v: 0, bank: 0, push: 0, sink: 0, low: 0, still: 0, pace: 0 };
  const foot = [0, 1].map(() => ({ on: false, slip: false, x: 0, z: 0, ox: 0, oz: 0, yaw: 0, oy: 0, g: 0, tilt: 0, k: 1 }));
  const face = { blink: 0, next: 2, gx: 0, gz: 0, to: [0, 0], look: 1, track: null, t: 0, live: {} };
  const heads = parts.filter(o => o.morphTargetDictionary), eyes = ['LEye', 'REye'].map(n => node('Bip01 ' + n)).filter(Boolean).map(b => ({ b, q: b.quaternion.clone() }));

  function enter(mode, clip, t = 0, secs = SETTLE) { S.mode = mode; S.clip = clip; S.t = t; S.dist = 0; S.blend = S.span = secs; S.fresh = true; S.age = 0; }
  const table = (list, x) => { let i = 0; while (i < list.length - 2 && list[i + 1] < x) i++; const a = list[i], b = list[i + 1]; return i + (b > a ? sat((x - a) / (b - a)) : 0); };
  function setOff(aim) {
    let best = 1e9, pick = null, from = 0;
    for (const n of aim > 2.7 ? ['runGo', 'runGoM'] : ['walkGo', 'walkGoM']) { const c = C[n], i = Math.round(table(c.go, .012)), d = unlike(c, i); if (d < best) { best = d; pick = c; from = i; } }
    enter('go', pick, from, .22); S.dist = pick.go[from];
  }
  function gaits(v) { let i = 0; const s = GAITS.map(n => C[n].stride / (C[n].n - 1) * 30); while (i < s.length - 2 && s[i + 1] < v) i++; return [C[GAITS[i]], C[GAITS[i + 1]], sat((v - s[i]) / (s[i + 1] - s[i]))]; }
  function move(v, secs = .25) {
    const [a, b, k] = gaits(v), c = k < .5 ? a : b; let best = 1e9, i = 0; for (let f = 0; f < c.n - 1; f++) { const d = unlike(c, f); if (d < best) { best = d; i = f; } }
    enter('move', c, 0, secs); S.pace = v; S.ph = (i / (c.n - 1) - c.ahead + 1) % 1;
  }
  const halt = v => { const c = HAUL * .8, e = c / 13; return v > e ? (v * v - e * e) / (2 * c) + e / 13 : v / 13; };
  function finish(v) {
    const d = halt(v); let best = 1e9, pick = null, from = 0;
    for (const n of v > 2.5 ? ['runEnd', 'runEndM'] : ['walkEnd', 'walkEndM']) { const c = C[n], all = c.go[c.n - 1]; for (let f = 0; f < c.n - 4; f++) { const e = unlike(c, f) + ((all - c.go[f] - d) * .55) ** 2; if (e < best) { best = e; pick = c; from = f; } } }
    enter('end', pick, from, .26);
  }
  function pivot(off, rate) { const c = C[(off > 0 ? 'right' : 'left') + (abs(off) > 2.3 ? 180 : 90)], full = abs(c.yaw[c.n - 1]); let t = 0; while (abs(c.yaw[t]) < full * .015) t++; enter('turn', c, max(0, t - 2), .2); S.scale = abs(off) / full; S.rate = rate; }
  const yawAt = (c, t) => { const i = max(0, min(c.n - 2, floor(t))); return mix(c.yaw[i], c.yaw[i + 1], sat(t - i)); };

  function think(a, dt, v, going, goal, aim, gaze) {
    const off = near(goal - a.h), go = going != null; S.age += dt; let quick = 1;
    if (S.mode === 'idle' || S.mode === 'talk') {
      const c = S.clip = S.talk > 0 ? C.talk : C.idle; if ((S.mode === 'talk') !== S.talk > 0) enter(S.talk > 0 ? 'talk' : 'idle', c, 0, .45);
      S.t = (S.t + dt * c.fps) % (c.n - 1); S.gaze = abs(gaze) > 1.25 ? S.gaze + dt : 0;
      if (go && abs(off) > 1 && v < 1.3) pivot(off, 2.1); else if (go && v > .12) setOff(aim); else if (v > .9) move(v); else if (S.gaze > .45) { pivot(gaze, 1.25); S.gaze = 0; }
    } else if (S.mode === 'turn') {
      const c = S.clip, was = yawAt(c, S.t), end = c.yaw[c.n - 1]; S.t += dt * 30 * S.rate;
      const to = yawAt(c, S.t); if (go) { const left = end - was; if (abs(left) > .05) S.scale += (max(.2, min(1.7, -off / left)) - S.scale) * min(1, dt * 12); }
      a.h = near(a.h - (to - was) * S.scale); a.wh = 0;
      if (go && (abs(off) < .5 || off * end > 0)) setOff(aim); else if (S.t >= c.n - 2 || !go && abs(end - to) < .02 && S.t > c.n * .8) enter('idle', C.idle, 0, .4); return;
    } else if (S.mode === 'go') {
      const c = S.clip, all = c.go[c.n - 1]; S.dist += v * dt; const to = table(c.go, S.dist), step = dt * 30; S.t = max(S.t + step * .8, min(S.t + step * 2.7, to));
      if (!go) v > .7 ? finish(v) : S.age > .1 && enter('idle', C.idle, 0, .3); else if (S.dist >= all * .97 || S.t >= c.n - 2) move(v); else if (v < .1 && S.age > .5) enter('idle', C.idle, 0, .3);
    } else if (S.mode === 'move') {
      S.pace += (v - S.pace) * (1 - exp(-dt * 8)); const [p, q, k] = gaits(S.pace), stride = mix(p.stride, q.stride, k), slow = mix(p.stride / (p.n - 1), q.stride / (q.n - 1), k) * 30; S.ph = (S.ph + dt * (v < slow ? v / (stride * mix(.72, 1, sat(v / slow))) : v / stride)) % 1;
      S.still = v < .2 ? S.still + dt : 0; if (!go && v > .5) finish(v); else if (S.still > .12 || !go && v <= .5) enter('idle', C.idle, 0, .3);
    } else if (S.mode === 'end') {
      const c = S.clip, all = c.go[c.n - 1], step = dt * 30; if (v > .08) { const to = table(c.go, all - halt(v)); S.t = max(S.t + step * .6, min(S.t + step * 2.4, to)); } else S.t += step * 1.15;
      if (go && v > .1) abs(off) > 1.2 && v < 1.2 ? pivot(off, 2.1) : v > .8 ? move(v) : setOff(aim); else if (S.t >= c.n - 2) enter('idle', C.idle, 0, .4);
    }
    steer(a, S.mode === 'idle' || S.mode === 'talk' ? a.h : goal, dt, .8);
  }

  function pose() {
    if (S.mode === 'move') { const [p, q, k] = gaits(S.pace), t = c => (S.ph + c.ahead) % 1 * (c.n - 1); add(p, t(p), 1 - k, true); if (k > 0) add(q, t(q), k, false); } else add(S.clip, min(S.t, S.clip.n - 1.001), 1, true);
    unit(raw);
  }
  function settle(dt) {
    if (S.fresh) { S.fresh = false; for (let k = 0; k < N * 4; k += 4) { q1[0] = -raw[k]; q1[1] = -raw[k + 1]; q1[2] = -raw[k + 2]; q1[3] = raw[k + 3]; mul(gap, k, out, k, q1, 0); if (gap[k + 3] < 0) for (let e = 0; e < 4; e++) gap[k + e] *= -1; } for (let k = N * 4; k < WIDE; k++) gap[k] = out[k] - raw[k]; }
    S.blend = max(0, S.blend - dt); const u = S.blend / S.span, w = u * u * u * (u * (u * 6 - 15) + 10);
    if (w > 0) { for (let k = 0; k < N * 4; k += 4) { q1[0] = gap[k] * w; q1[1] = gap[k + 1] * w; q1[2] = gap[k + 2] * w; q1[3] = 1 - w + gap[k + 3] * w; const l = 1 / hypot(q1[0], q1[1], q1[2], q1[3]); q1[0] *= l; q1[1] *= l; q1[2] *= l; q1[3] *= l; mul(q2, 0, q1, 0, raw, k); out[k] = q2[0]; out[k + 1] = q2[1]; out[k + 2] = q2[2]; out[k + 3] = q2[3]; } for (let k = N * 4; k < WIDE; k++) out[k] = raw[k] + gap[k] * w; } else out.set(raw);
  }
  const turnAll = (p, b, q) => { mul(q2, 0, q, 0, WR, b * 4); for (let e = 0; e < 4; e++) WR[b * 4 + e] = q2[e]; local(p, b); };

  const fin = new Float64Array(WIDE), goalAt = [new Float64Array(3), new Float64Array(3)], sole = [new Float64Array(4), new Float64Array(4)];
  function limb(l, len, tx, ty, tz, px, py, pz, k = 1) {
    const [a, b, c] = l, hx = WP[a * 3], hy = WP[a * 3 + 1], hz = WP[a * 3 + 2]; let dx = tx - hx, dy = ty - hy, dz = tz - hz, d = hypot(dx, dy, dz); const far = (len[0] + len[1]) * .9993; if (d > far) { dx *= far / d; dy *= far / d; dz *= far / d; d = far; }
    const ux = dx / d, uy = dy / d, uz = dz / d, x = len[0] * max(-1, min(1, (len[0] ** 2 + d * d - len[1] ** 2) / (2 * len[0] * d))), y = sqrt(max(0, len[0] ** 2 - x * x)), f = px * ux + py * uy + pz * uz; px -= f * ux; py -= f * uy; pz -= f * uz; const n = 1 / (hypot(px, py, pz) || 1);
    const kx = ux * x + px * n * y, ky = uy * x + py * n * y, kz = uz * x + pz * n * y, ex = WP[c * 3] - WP[b * 3], ey = WP[c * 3 + 1] - WP[b * 3 + 1], ez = WP[c * 3 + 2] - WP[b * 3 + 2];
    swing(q1, WP[b * 3] - hx, WP[b * 3 + 1] - hy, WP[b * 3 + 2] - hz, kx, ky, kz); if (k < 1) { q1[0] *= k; q1[1] *= k; q1[2] *= k; q1[3] = 1 - k + q1[3] * k; const m = 1 / hypot(q1[0], q1[1], q1[2], q1[3]); for (let e = 0; e < 4; e++) q1[e] *= m; } turnAll(fin, a, q1);
    swing(q1, ex, ey, ez, dx - kx, dy - ky, dz - kz); if (k < 1) { q1[0] *= k; q1[1] *= k; q1[2] *= k; q1[3] = 1 - k + q1[3] * k; const m = 1 / hypot(q1[0], q1[1], q1[2], q1[3]); for (let e = 0; e < 4; e++) q1[e] *= m; } turnAll(fin, b, q1);
  }

  function ground(a, dt, floor, look, chest) {
    fk(out); const A = PI - a.h, ca = cos(A), sa = sin(A), wx = (x, z) => a.x + x * ca + z * sa, wz = (x, z) => a.z - x * sa + z * ca; let low = 0;
    LEG.forEach((l, s) => {
      const f = foot[s], t = l[3] * 3, k = l[2] * 3, x = wx(WP[t], WP[t + 2]), z = wz(WP[t], WP[t + 2]), dx = WP[t] - WP[k], dz = WP[t + 2] - WP[k + 2], yaw = atan2(dx, dz) + A, on = down[s] > .5;
      if (!on) { f.on = f.slip = false; } else if (!f.on && !f.slip) { f.on = true; f.x = x + f.ox; f.z = z + f.oz; f.yaw = yaw + f.oy; }
      if (f.on) { f.ox = f.x - x; f.oz = f.z - z; f.oy = near(f.yaw - yaw); if (hypot(f.ox, f.oz) > .2 || abs(f.oy) > .7) { f.on = false; f.slip = true; } }
      if (!f.on) { const q = exp(-dt * 11); f.ox *= q; f.oz *= q; f.oy *= q; }
      const ax = wx(WP[k], WP[k + 2]) + f.ox, az = wz(WP[k], WP[k + 2]) + f.oz, bx = x + f.ox, bz = z + f.oz, ga = floor(ax, az) - a.y, gb = floor(bx, bz) - a.y, g = max(-.32, min(.32, max((ga + gb) / 2, gb))), q = 1 - exp(-dt * (on ? 22 : 12)); f.g += (g - f.g) * q;
      const flat = hypot(dx, dz) || .15; f.tilt += (max(-.4, min(.4, abs(ga - gb) > .11 ? 0 : atan2(gb - ga, flat))) - f.tilt) * q; f.k += ((on ? 1 : .45) - f.k) * q;
      const G = goalAt[s], ix = f.ox * ca - f.oz * sa, iz = f.ox * sa + f.oz * ca; G[0] = WP[k] + ix; G[1] = WP[k + 1] + f.g; G[2] = WP[k + 2] + iz;
      about(q1, dz / flat, 0, -dx / flat, -f.tilt * f.k); mul(q2, 0, q1, 0, WR, l[2] * 4); about(q1, 0, 1, 0, f.oy); mul(sole[s], 0, q1, 0, q2, 0); low = min(low, f.g);
    });
    S.sink += (max(-.3, low) - S.sink) * (1 - exp(-dt * 9));
    fin.set(out); const e = N * 4; fin[e + 1] += S.sink;
    const bank = S.bank, push = S.push; about(q1, 0, 0, 1, bank); about(q2, 1, 0, 0, push); mul(H2, 0, q1, 0, q2, 0); spin(v1, 0, H2, 0, fin[e], fin[e + 1], fin[e + 2]); fin[e] = v1[0]; fin[e + 1] = v1[1]; fin[e + 2] = v1[2]; mul(q1, 0, H2, 0, fin, 0); for (let i = 0; i < 4; i++) fin[i] = q1[i];
    fk(fin); let need = 0;
    LEG.forEach((l, s) => { const h = l[0] * 3, G = goalAt[s], r = (size[s][0] + size[s][1]) * .998, w = hypot(G[0] - WP[h], G[2] - WP[h + 2]), y = G[1] + sqrt(max(0, r * r - w * w)); need = max(need, WP[h + 1] - y); });
    S.low += (min(.12, need) - S.low) * (need > S.low ? 1 - exp(-dt * 30) : 1 - exp(-dt * 8)); fin[e + 1] -= S.low; fk(fin);
    LEG.forEach((l, s) => { const G = goalAt[s], [t, c, f] = l; limb(l, size[s], G[0], G[1], G[2], WP[c * 3] - WP[t * 3] * .5 - WP[f * 3] * .5, WP[c * 3 + 1] - WP[t * 3 + 1] * .5 - WP[f * 3 + 1] * .5, WP[c * 3 + 2] - WP[t * 3 + 2] * .5 - WP[f * 3 + 2] * .5 + .02); for (let i = 0; i < 4; i++) WR[f * 4 + i] = sole[s][i]; local(fin, f); });
    if (abs(chest) > .002) { for (const b of SPINE) { about(q1, 0, 1, 0, chest / 3); mul(q2, 0, q1, 0, WR, b * 4); for (let i = 0; i < 4; i++) WR[b * 4 + i] = q2[i]; local(fin, b); fk(fin, b + 1); } }
    ARM.forEach((l, s) => { const t = s ? a.armR : a.armL; if (t.k < .01) return; const sx = s ? -1 : 1, c = CHEST * 3; limb(l, reach[s], WP[c] * .5 + sx * t.x, WP[l[0] * 3 + 1] - .16 + t.y, WP[c + 2] - t.z + .02, sx * t.out, -1, -.35, min(1, t.k)); fk(fin, l[0] + 1); });
    for (const [b, k] of [[NECK, .4], [HEAD, .6]]) { about(q1, 0, 1, 0, look * k); mul(q2, 0, q1, 0, WR, b * 4); about(q1, 0, 0, 1, -bank * .35); mul(WR, b * 4, q1, 0, q2, 0); local(fin, b); if (b === NECK) fk(fin, b + 1); }
    shade.userData.put(0, a.x, a.y, a.z, .42, .34); LEG.forEach((l, s) => { const k = l[2] * 3, t = l[3] * 3, x = (WP[k] + WP[t]) / 2, z = (WP[k + 2] + WP[t + 2]) / 2, h = max(0, WP[t + 1] - .02 - foot[s].g); shade.userData.put(s + 1, wx(x, z), a.y + foot[s].g, wz(x, z), .19, .5 * (1 - ease((h - .02) / .17))); });
  }
  const H2 = new Float64Array(4);

  function show(dt) {
    for (let b = 0; b < N; b++) bones[b].quaternion.set(fin[b * 4], fin[b * 4 + 1], fin[b * 4 + 2], fin[b * 4 + 3]); bones[0].position.set(fin[N * 4], fin[N * 4 + 1], fin[N * 4 + 2]);
    const f = face, live = f.live; f.next -= dt; if (f.next < 0) { f.next = random() < .15 ? .25 : 1.8 + random() * 3.4; f.blink = .16; } f.blink = max(0, f.blink - dt); const shut = f.blink > 0 ? sin(PI * f.blink / .16) ** .7 : 0;
    f.look -= dt; if (f.look < 0) { f.look = .5 + random() * 1.9; f.to = [(random() - .5) * .22, (random() - .5) * .09]; } f.gx += (f.to[0] - f.gx) * min(1, dt * 26); f.gz += (f.to[1] - f.gz) * min(1, dt * 26);
    const say = f.track; let on = null; if (say) { f.t += dt; const i = f.t * say.fps, j = floor(i); if (j >= say.rows.length - 1) f.track = null; else on = say.keys.map((k, n) => mix(say.rows[j][n], say.rows[j + 1][n], i - j) / 100); }
    for (const o of heads) { const d = o.morphTargetDictionary, m = o.morphTargetInfluences; for (const k in d) { const want = k.includes('EyeBlink') ? shut : on && say.keys.includes(k) ? on[say.keys.indexOf(k)] : live[k] || 0; m[d[k]] = k.includes('EyeBlink') || on ? want : m[d[k]] + (want - m[d[k]]) * min(1, dt * 14); } }
    for (const { b, q } of eyes) { b.quaternion.copy(q); b.rotateX(f.gx); b.rotateZ(f.gz); }
  }

  const facts = { triangles: parts.reduce((n, o) => n + o.geometry.index.count / 3, 0), draws: parts.length + 1, cost: 0 };
  let born = false;
  return {
    group, body, parts, S, clips: C, face, facts, haul: HAUL,
    say(track, at = 0) { face.track = track; face.t = at; S.talk = track ? track.rows.length / track.fps + .4 - at : 0; }, place() { born = false; },
    move(a, dt, vx, vz, { going, aim, gaze, floor, look, first }) {
      const t0 = performance.now(), v = hypot(vx, vz); if (first || !born) { born = true; enter('idle', C.idle, 0, .01); S.blend = 0; S.fresh = false; for (const f of foot) f.on = f.slip = false, f.ox = f.oz = f.oy = f.g = 0; pose(); out.set(raw); S.v = 0; S.bank = S.push = S.sink = S.low = 0; }
      S.talk = max(0, S.talk - dt); const h0 = a.h, acc = dt ? max(-7, min(7, (v - S.v) / dt)) : 0; S.v = v;
      if (dt > 0) { fk(out); LEG.forEach((l, s) => { const y = WP[l[2] * 3 + 1], z = WP[l[2] * 3 + 2]; feel[s * 4 + 2] = (z - last[s * 4]) / dt; feel[s * 4 + 3] = (y - last[s * 4 + 1]) / dt; feel[s * 4] = last[s * 4] = z; feel[s * 4 + 1] = last[s * 4 + 1] = y; }); think(a, dt, v, going, going ?? (v > .25 ? atan2(vx, -vz) : a.h), aim || 0, gaze); }
      pose(); settle(dt); const w = dt ? near(a.h - h0) / dt : 0, lean = S.mode === 'turn' ? 0 : max(-.26, min(.26, v * w / 9.8 * .62)); S.bank += (lean - S.bank) * (1 - exp(-dt * 8)); S.push += ((v > .1 ? max(-.09, min(.12, acc * .016)) : 0) + a.lean * .8 - S.push) * (1 - exp(-dt * 7));
      body.position.set(a.x, a.y, a.z); body.rotation.y = PI - a.h; ground(a, dt, floor, look, a.chest); show(dt); facts.cost += (performance.now() - t0 - facts.cost) * .02;
    },
  };
}

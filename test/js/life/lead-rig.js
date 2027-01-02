import { SURF_U } from '../surfaces.js';
import { share } from '../squeeze.js';
import { HEAD_TEXELS, STREET, ROOM } from './people-draw.js';
import { aim } from './people-motion.js';
import { createMoves, SAME } from './lead-moves.js';
import { createNanaKit } from './nana-kit.js';
import { COATS, loadCoat, coatShape, bareShape, coatMaterial, createTails } from './lead-coat.js';

const BASE = new URL('../../assets/people/', import.meta.url).href, kept = {};
const { sin, cos, min, max, abs, hypot, sqrt, exp, atan2, PI } = Math, TAU = PI * 2;
const sat = t => t < 0 ? 0 : t > 1 ? 1 : t, ease = t => (t = sat(t), t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t;
const FROM = { Hips: 0, Spine: 1, Spine1: 2, Spine2: 2, Neck: 3, Head: 4, Beard: 4, Jaw: 4, LeftShoulder: 2, LeftArm: 5, LeftForeArm: 6, LeftHand: 7, RightShoulder: 2, RightArm: 8, RightForeArm: 9, RightHand: 10, LeftUpLeg: 11, LeftLeg: 12, LeftFoot: 13, LeftToeBase: 14, RightUpLeg: 15, RightLeg: 16, RightFoot: 17, RightToeBase: 18 };
const BACK = ['Hips', 'Spine', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
const FISTS = new Set(['guard', 'windup', 'jab', 'punch', 'hook']), HOLDS = new Set(['phone', 'text', 'drink', 'puff', 'steer', 'ride', 'shoot', 'aim']);


const h4 = new Float64Array(4), r4 = new Float64Array(4), s4 = new Float64Array(4), v3 = new Float64Array(3);
function mul(o, i, a, j, b, k) {
  const ax = a[j], ay = a[j + 1], az = a[j + 2], aw = a[j + 3], bx = b[k], by = b[k + 1], bz = b[k + 2], bw = b[k + 3];
  o[i] = aw * bx + ax * bw + ay * bz - az * by; o[i + 1] = aw * by - ax * bz + ay * bw + az * bx; o[i + 2] = aw * bz + ax * by - ay * bx + az * bw; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
function back(o, i, a, j, b, k) { h4[0] = -a[j]; h4[1] = -a[j + 1]; h4[2] = -a[j + 2]; h4[3] = a[j + 3]; mul(o, i, h4, 0, b, k); }
function spin(o, i, q, j, x, y, z) {
  const a = q[j], b = q[j + 1], c = q[j + 2], w = q[j + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
  o[i] = x + w * tx + b * tz - c * ty; o[i + 1] = y + w * ty + c * tx - a * tz; o[i + 2] = z + w * tz + a * ty - b * tx;
}
function swing(o, ax, ay, az, bx, by, bz) {
  const l = 1 / (hypot(ax, ay, az) || 1), m = 1 / (hypot(bx, by, bz) || 1); ax *= l; ay *= l; az *= l; bx *= m; by *= m; bz *= m;
  const w = 1 + ax * bx + ay * by + az * bz, x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, n = 1 / (hypot(x, y, z, w) || 1); o[0] = x * n; o[1] = y * n; o[2] = z * n; o[3] = w * n;
}
const about = (o, x, y, z, a) => { const l = sin(a / 2) / (hypot(x, y, z) || 1); o[0] = x * l; o[1] = y * l; o[2] = z * l; o[3] = cos(a / 2); };

async function read(who, kind) {
  const DIR = BASE + who + '/', get = async f => { const r = await fetch(DIR + f); if (!r.ok) throw Error(f + ' ' + r.status); return r; };
  const picture = f => get(f).then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
  const [bin, colour, normal] = await Promise.all([get(kind + '.bin').then(r => r.arrayBuffer()).then(b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), picture(kind + '-colour.webp'), picture(kind + '-normal.webp')]);
  const src = new Uint8Array(bin), size = new DataView(bin).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(src.subarray(4, 4 + size))); let at = 4 + size;
  const wide = (n, k) => { const o = new Uint16Array(n * k); for (let j = 0; j < k; j++) { let v = 0; for (let i = 0; i < n; i++) o[i * k + j] = v = v + (src[at + i] | src[at + n + i] << 8) & 65535; at += n * 2; } return o; };
  const slim = (n, k) => { const o = new Uint8Array(n * k); for (let j = 0; j < k; j++) { let v = 0; for (let i = 0; i < n; i++) o[i * k + j] = v = v + src[at + i] & 255; at += n; } return o; };
  for (const m of head.meshes) {
    const n = m.points, p = wide(n, 3), o = slim(n, 2); m.bone = slim(n, 4); m.weight = slim(n, 4); m.pos = new Float32Array(n * 3); m.nor = new Int8Array(n * 4);
    for (let i = 0; i < n * 3; i++) m.pos[i] = p[i] / 65535 * m.span + m.lo[i % 3];
    for (let i = 0; i < n; i++) { let x = o[i * 2] / 127.5 - 1, y = o[i * 2 + 1] / 127.5 - 1; const z = 1 - abs(x) - abs(y); if (z < 0) { const q = x; x = (1 - abs(y)) * (q < 0 ? -1 : 1); y = (1 - abs(q)) * (y < 0 ? -1 : 1); } const l = 127 / hypot(x, y, z); m.nor[i * 4] = x * l; m.nor[i * 4 + 1] = y * l; m.nor[i * 4 + 2] = z * l; }
    if (m.tint) { const c = slim(n, 3); m.col = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) m.col[i] = (c[i] / 255) ** 2.2; } else m.uv = wide(n, 2);
    if (head.parts) m.part = slim(n, 1);
    const d = wide(m.corners, 1); m.index = new Uint16Array(m.corners); let next = 0; for (let i = 0; i < m.corners; i++) { m.index[i] = next - d[i]; if (!d[i]) next++; }
    await new Promise(r => setTimeout(r));
  }
  const N = head.bones.length;
  for (const c of Object.values(head.clips)) { const q = wide(c.n, N * 4), p = wide(c.n, 3); c.q = Float32Array.from(q, v => v / 32767 - 1); c.p = Float32Array.from(p, v => v / 16383 - 2); }
  return { head, colour, normal };
}

function dress(T, m, hair, parts, tint) {
  const own = { uRoom: ROOM, ...tint }; for (const k of ['uAO', 'uIrradiance', 'uAOBox', 'uNight', 'uLampGain']) own[k] = SURF_U[k];
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPWorld; varying float vNeck; varying vec3 vRest;' + (parts ? ' attribute float part; flat varying float vPart; uniform float uHat;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>' + (parts ? '\nif (part > 2.5 && uHat > .5) { vec3 c = vec3(0., 1.655, .012); transformed = c + (transformed - c) * mix(1., .84, smoothstep(1.655, 1.72, position.y)); }' : '')).replace('#include <project_vertex>', '#include <project_vertex>\nvPWorld = (modelMatrix * vec4(transformed, 1.)).xyz; vNeck = position.y - 1.40; vRest = position;' + (parts ? ' vPart = part;' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPWorld; varying float vNeck; varying vec3 vRest; uniform vec4 uVest; vec3 pVest(vec3 c, float l) { float up = clamp((vRest.y - uVest.y) / (uVest.z - uVest.y), 0., 1.), gap = vRest.z < -.015 ? 1. : abs(vRest.x) - .02 - .05 * up, arm = uVest.w - .02 * sin(up * 3.1416) - abs(vRest.x), hem = vRest.y - uVest.x - .02, d = min(min(gap, arm), hem), on = smoothstep(0., .003, d), rim = smoothstep(.009, .012, min(gap, arm)) * smoothstep(.028, .031, hem); return mix(c, mix(vec3(.075, .006, .009), vec3(.42, .016, .025), rim) * (.72 + 9. * l), on); } uniform sampler2D uAO, uIrradiance; uniform vec4 uAOBox; uniform float uNight, uLampGain, uRoom;' + (parts ? ' flat varying float vPart; uniform vec4 uTop, uLow, uHair; uniform float uShoe; vec3 pInk(vec3 c, vec4 k) { float l = dot(c, vec3(.2126, .7152, .0722)); return k.rgb * k.rgb * clamp(pow(l / max(k.a, .0005) + .02, mix(.45, .75, smoothstep(.01, .12, k.a))), .12, 2.2); }' : ''))
      .replace('#include <map_fragment>', '#include <map_fragment>' + (parts ? '\nif (vPart > .5 && vPart < 1.5) { float vestLight = min(.03, dot(diffuseColor.rgb, vec3(.2126, .7152, .0722))); if (uTop.a > .0005) diffuseColor.rgb = pInk(diffuseColor.rgb, uTop); if (uVest.w > .01) diffuseColor.rgb = pVest(diffuseColor.rgb, vestLight); } if (vPart > 1.5 && vPart < 2.5 && uLow.a > .0005) diffuseColor.rgb = pInk(diffuseColor.rgb, uLow); if (vPart > 2.5 && vPart < 3.5 && uHair.a > .0005) diffuseColor.rgb = pInk(diffuseColor.rgb, uHair); if (uShoe > .5 && vPart < .5 && vRest.y < .17) diffuseColor.rgb *= vec3(.034, .030, .029);' :''))
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\nmaterial.specularColor *= ${hair ? '.12' : 'mix(.1, .3, smoothstep(-.02, .03, vNeck))'};`)
      .replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= smoothstep(0., .16, dot(nonPerturbedNormal, directLight.direction));'))
      .replace('#include <lights_fragment_end>', STREET + '\ntotalEmissiveRadiance += diffuseColor.rgb * uRoom * (.75 + .25 * inverseTransformDirection(normal, viewMatrix).y);');
  };
  m.customProgramCacheKey = () => 'lead-rig' + (hair ? 'h' : 'b') + (parts ? 'p' : '');
}

export async function createLead(T, D, who, { mobile, most = 2, fig = 'm5' } = {}) {
  const kind = mobile ? 'light' : 'full', { head, colour, normal } = await (kept[who] ||= read(who, kind).catch(e => { delete kept[who]; throw e; })), N = head.bones.length, names = head.bones.map(b => b.name), at = Object.fromEntries(names.map((n, i) => [n, i])), up = head.bones.map(b => b.up);
  const tex = (im, space) => { const t = new T.Texture(im); t.flipY = false; t.colorSpace = space; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return share(t); };
  const extra = head.extra || [], X = extra.length, whose = i => i < N ? i : extra[i - N].own;
  const map = head.map ||= tex(colour, T.SRGBColorSpace), bump = head.bump ||= tex(normal, T.NoColorSpace);
  const inks = () => { const tint = { uTop: { value: new T.Vector4() }, uLow: { value: new T.Vector4() }, uHair: { value: new T.Vector4() }, uHat: { value: 0 }, uShoe: { value: 0 }, uVest: { value: new T.Vector4() } }, skin = new T.MeshStandardMaterial({ map, normalMap: bump, normalScale: new T.Vector2(1, -1), roughness: 1, metalness: 0, envMapIntensity: .3 }), locks = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: .3, side: T.DoubleSide });
  if (head.meshes[1]?.tint) locks.vertexColors = true; else locks.map = map;
  dress(T, skin, false, !!head.parts, tint); dress(T, locks, true, !!head.parts, tint); return { skin, locks, tint }; };
  const shapes = head.shapes ||= head.meshes.map(m => {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(m.nor, 4, true)); g.setAttribute('skinIndex', new T.BufferAttribute(m.bone, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(m.weight, 4, true));
    if (m.part) g.setAttribute('part', new T.BufferAttribute(m.part, 1)); if (m.uv) g.setAttribute('uv', new T.BufferAttribute(m.uv, 2, true)); if (m.col) g.setAttribute('color', new T.BufferAttribute(m.col, 3)); g.setIndex(new T.BufferAttribute(m.index, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4); return g;
  });

  const RR = new Float64Array(N * 4), RP = new Float64Array(N * 3), RL = new Float64Array(N * 4), OFF = new Float64Array(N * 3), half = [0, 1, 0, 0];
  head.bones.forEach((b, i) => { mul(RR, i * 4, half, 0, b.q, 0); RP[i * 3] = -b.at[0]; RP[i * 3 + 1] = b.at[1]; RP[i * 3 + 2] = -b.at[2]; });
  for (let i = 0; i < N; i++) { const u = up[i]; if (u < 0) { for (let e = 0; e < 4; e++) RL[i * 4 + e] = RR[i * 4 + e]; continue; } back(RL, i * 4, RR, u * 4, RR, i * 4); h4[0] = -RR[u * 4]; h4[1] = -RR[u * 4 + 1]; h4[2] = -RR[u * 4 + 2]; h4[3] = RR[u * 4 + 3]; const q = h4.slice(); spin(OFF, i * 3, q, 0, RP[i * 3] - RP[u * 3], RP[i * 3 + 1] - RP[u * 3 + 1], RP[i * 3 + 2] - RP[u * 3 + 2]); }
  const inverse = head.bones.map(b => new T.Matrix4().compose(new T.Vector3(...b.at), new T.Quaternion(...b.q), new T.Vector3(1, 1, 1)).invert());
  for (const x of extra) inverse.push(new T.Matrix4().compose(new T.Vector3(...x.at), new T.Quaternion(...x.q), new T.Vector3(1, 1, 1)).invert());
  const rest = (a, b) => [RP[b * 3] - RP[a * 3], RP[b * 3 + 1] - RP[a * 3 + 1], RP[b * 3 + 2] - RP[a * 3 + 2]], long = (a, b) => hypot(...rest(a, b));
  const ARM = [['LeftArm', 'LeftForeArm', 'LeftHand', 'LeftShoulder'], ['RightArm', 'RightForeArm', 'RightHand', 'RightShoulder']].map(l => l.map(n => at[n])), LEG = [['LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase'], ['RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase']].map(l => l.map(n => at[n]));
  const ua = ARM.map(l => long(l[0], l[1])), fa = ARM.map(l => long(l[1], l[2])), th = LEG.map(l => long(l[0], l[1])), sn = LEG.map(l => long(l[1], l[2])), wideArm = ARM.map((l, s) => { const d = rest(l[0], l[1]); return abs(d[0]) / hypot(...d); });
  const fingers = names.map((n, i) => /Hand(Index|Middle|Ring|Pinky|Thumb)\d/.test(n) ? { i, thumb: /Thumb/.test(n), index: /Index/.test(n), s: n[0] === 'L' ? 0 : 1, tip: /2$/.test(n) } : null).filter(Boolean);
  for (const f of fingers) {
    const own = head.fingers?.[names[f.i]]; f.gain = own ? own[3] : f.thumb ? .35 : f.tip ? .95 : .8; if (own) { f.axis = own; continue; }
    const side = f.s ? 'Right' : 'Left', dir = n => { const a = rest(at[side + 'Hand' + n + 1], at[side + 'Hand' + n + 2]), b = rest(at[side + 'Hand'], at[side + 'Hand' + n + 1]); return [b[1] * a[2] - b[2] * a[1], b[2] * a[0] - b[0] * a[2], b[0] * a[1] - b[1] * a[0]]; };
    const list = f.thumb ? [dir('Thumb')] : ['Index', 'Middle', 'Ring', 'Pinky'].map(dir), x = [0, 1, 2].map(e => list.reduce((t, d) => t + d[e] / (hypot(...d) || 1), 0)), j = f.i * 4; h4[0] = -RR[j]; h4[1] = -RR[j + 1]; h4[2] = -RR[j + 2]; h4[3] = RR[j + 3]; const q = h4.slice(), o = [0, 0, 0]; spin(o, 0, q, 0, ...x); f.axis = o;
  }

  const F = D.meta.figures.findIndex(f => f.name === fig), J = D.bodies[F].J, B5 = D.bodies[F], fit = new Float64Array(N * 4);
  for (let i = 0; i < N; i++) {
    const n = names[i], b = FROM[n]; if (b === undefined) continue; let c = [0, 0, 0, 1];
    const kids = { Arm: 'ForeArm', ForeArm: 'Hand', Hand: 0, UpLeg: 'Leg', Leg: 'Foot' }, m = /^(Left|Right)(ForeArm|Arm|Hand|UpLeg|Leg)$/.exec(n);
    if (m) { const p = m[2] === 'Hand' ? [b - 1, b, at[m[1] + 'ForeArm'], i] : [b, b + 1, i, at[m[1] + kids[m[2]]]], q5 = new Float64Array(4), q0 = new Float64Array(4); aim(q5, 0, J[p[1] * 3] - J[p[0] * 3], J[p[1] * 3 + 1] - J[p[0] * 3 + 1], J[p[1] * 3 + 2] - J[p[0] * 3 + 2], 0, 0, 1); aim(q0, 0, ...rest(p[2], p[3]), 0, 0, 1); q0[0] *= -1; q0[1] *= -1; q0[2] *= -1; c = new Float64Array(4); mul(c, 0, q5, 0, q0, 0); }
    else if (/Foot|Toe/.test(n)) { const s = n[0] === 'L' ? 0 : 1, d = rest(LEG[s][2], LEG[s][3]), y = B5.side[s].yaw - atan2(d[0], -d[2]); c = [0, sin(-y / 2), 0, cos(y / 2)]; }
    mul(fit, i * 4, c, 0, RR, i * 4);
  }
  const stand = (RP[LEG[1][2] * 3] - RP[LEG[0][2] * 3]) / 2;
  const lift = LEG.map((l, s) => RP[l[2] * 3 + 1] - J[(s ? 17 : 13) * 3 + 1]);

  const C = head.clips, gait = ['walk', 'jog', 'sprint'].map(n => { const c = C[n] || C.walk, f = c.n - 1; return { c, f, pace: c.pace || { walk: 1.83, jog: 2.36, sprint: 5.84 }[n], shift: 0 }; }), moves = head.moves ? createMoves(head, N, at, up) : null; for (const g of gait) g.go = g.pace * g.c.secs;
  const la = new Float64Array(N * 4 + 3), lb = new Float64Array(N * 4 + 3), lc = new Float64Array(N * 4 + 3), WR = new Float64Array(N * 4), WP = new Float64Array(N * 3), GR = new Float64Array(N * 4), GP = new Float64Array(57);
  function sample(o, c, u, w, first) {
    const f = (u - Math.floor(u)) * (c.n - 1), i = min(c.n - 2, Math.floor(f)), t = f - i, a = i * N * 4, b = a + N * 4;
    for (let k = 0; k < N * 4; k += 4) { const s = first || o[k] * c.q[a + k] + o[k + 1] * c.q[a + k + 1] + o[k + 2] * c.q[a + k + 2] + o[k + 3] * c.q[a + k + 3] >= 0 ? w : -w; for (let e = k; e < k + 4; e++) { const v = mix(c.q[a + e], c.q[b + e], t) * s; o[e] = first ? v : o[e] + v; } }
    for (let e = 0; e < 3; e++) { const v = mix(c.p[i * 3 + e], c.p[i * 3 + 3 + e], t) * w; o[N * 4 + e] = first ? v : o[N * 4 + e] + v; }
  }
  const unit = (o, k) => { const l = 1 / (hypot(o[k], o[k + 1], o[k + 2], o[k + 3]) || 1); o[k] *= l; o[k + 1] *= l; o[k + 2] *= l; o[k + 3] *= l; };
  function chain(l) {
    for (let i = 0; i < N; i++) { const u = up[i]; if (u < 0) { for (let e = 0; e < 4; e++) WR[i * 4 + e] = l[i * 4 + e]; for (let e = 0; e < 3; e++) WP[i * 3 + e] = l[N * 4 + e]; continue; } mul(WR, i * 4, WR, u * 4, l, i * 4); spin(v3, 0, WR, u * 4, OFF[i * 3], OFF[i * 3 + 1], OFF[i * 3 + 2]); for (let e = 0; e < 3; e++) WP[i * 3 + e] = WP[u * 3 + e] + v3[e]; }
  }
  const rolls = [0, 1].map(s => { const n = s ? 'Right' : 'Left', i = at[n + 'ForeArmRoll'], h = at[n + 'Hand'], f = at[n + 'ForeArm']; if (i === undefined) return null; const d = [OFF[h * 3], OFF[h * 3 + 1], OFF[h * 3 + 2]], l = hypot(...d); return { i, h, x: d[0] / l, y: d[1] / l, z: d[2] / l }; }).filter(Boolean);
  function twist(l) { for (const r of rolls) { const h = r.h * 4, i = r.i * 4; h4[0] = -RL[h]; h4[1] = -RL[h + 1]; h4[2] = -RL[h + 2]; h4[3] = RL[h + 3]; const q = h4.slice(); mul(r4, 0, l, h, q, 0); let a = 2 * atan2(r4[0] * r.x + r4[1] * r.y + r4[2] * r.z, r4[3]); a -= Math.round(a / TAU) * TAU; about(q, r.x, r.y, r.z, a * .62); mul(l, i, q, 0, RL, i); } }
  const facing = l => { r4.set(l.subarray(0, 4)); mul(l, 0, half, 0, r4, 0); l[N * 4] *= -1; l[N * 4 + 2] *= -1; };
  for (const g of gait) { let best = 9; for (let i = 0; i < g.f; i++) { sample(la, g.c, i / g.f, 1, true); facing(la); chain(la); const z = WP[LEG[0][2] * 3 + 2] - WP[LEG[1][2] * 3 + 2]; if (z < best) { best = z; g.shift = i / g.f; } } }

  function limb(root, mid, end, l1, l2, tx, ty, tz, kx, ky, kz) {
    const x = WP[root * 3], y = WP[root * 3 + 1], z = WP[root * 3 + 2]; let dx = tx - x, dy = ty - y, dz = tz - z, d = hypot(dx, dy, dz) || 1e-6; const far = (l1 + l2) * .999, low = abs(l1 - l2) * 1.02; if (d > far) { const f = far / d; dx *= f; dy *= f; dz *= f; d = far; } if (d < low) d = low;
    const ux = dx / d, uy = dy / d, uz = dz / d, c = max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), a = l1 * c, b = l1 * sqrt(max(0, 1 - c * c)), f = kx * ux + ky * uy + kz * uz; let px = kx - f * ux, py = ky - f * uy, pz = kz - f * uz; const l = 1 / (hypot(px, py, pz) || 1); px *= l; py *= l; pz *= l;
    const mx = x + ux * a + px * b, my = y + uy * a + py * b, mz = z + uz * a + pz * b, ex = x + dx, ey = y + dy, ez = z + dz;
    point(root, mid, mx - x, my - y, mz - z); WP[mid * 3] = mx; WP[mid * 3 + 1] = my; WP[mid * 3 + 2] = mz; point(mid, end, ex - mx, ey - my, ez - mz); WP[end * 3] = ex; WP[end * 3 + 1] = ey; WP[end * 3 + 2] = ez;
  }
  function point(b, kid, dx, dy, dz) { spin(v3, 0, WR, b * 4, OFF[kid * 3], OFF[kid * 3 + 1], OFF[kid * 3 + 2]); swing(s4, v3[0], v3[1], v3[2], dx, dy, dz); r4.set(WR.subarray(b * 4, b * 4 + 4)); mul(WR, b * 4, s4, 0, r4, 0); }
  const hang = b => { const u = up[b]; spin(v3, 0, WR, u * 4, OFF[b * 3], OFF[b * 3 + 1], OFF[b * 3 + 2]); for (let e = 0; e < 3; e++) WP[b * 3 + e] = WP[u * 3 + e] + v3[e]; };

  const palm = ARM.map((l, s) => { const n = s ? 'Right' : 'Left', d = rest(l[2], at[n + 'HandMiddle1']); h4[0] = -RR[l[2] * 4]; h4[1] = -RR[l[2] * 4 + 1]; h4[2] = -RR[l[2] * 4 + 2]; h4[3] = RR[l[2] * 4 + 3]; const q = h4.slice(), o = [0, 0, 0]; spin(o, 0, q, 0, ...d); return o; });
  const own_ = [0, RP[at.Hips * 3 + 1], RP[at.Neck * 3 + 1], head.meshes[0].tall || 1.786], usual = [0, .97, 1.465, 1.786], fitY = y => { if (!head.meshes[0].tall) return y; let i = 0; while (i < 2 && y > usual[i + 1]) i++; return own_[i] + (y - usual[i]) / (usual[i + 1] - usual[i]) * (own_[i + 1] - own_[i]); };
  const AROUND = 24, tubes = [['Hips', .72, .95, ['Hips', 'Spine', 'LeftUpLeg', 'RightUpLeg']], ['Spine', .93, 1.10, ['Hips', 'Spine', 'Spine1']], ['Spine1', 1.08, 1.22, ['Spine', 'Spine1', 'Spine2']], ['Spine2', 1.20, 1.42, ['Spine1', 'Spine2', 'Neck', 'LeftShoulder', 'RightShoulder']], ['Head', 1.38, 1.78, ['Head', 'Beard', 'Jaw', 'Neck']], ['LeftUpLeg', .50, .86, ['LeftUpLeg', 'LeftLeg']], ['RightUpLeg', .50, .86, ['RightUpLeg', 'RightLeg']]].map(([bone, lo, hi, list]) => { lo = fitY(lo); hi = fitY(hi);
    const b = at[bone], own = new Set(list.map(n => at[n])), leg = /UpLeg/.test(bone), k = leg ? at[bone.replace('Up', '')] : b, rows = Math.ceil((hi - lo) / .03), R = new Float32Array(rows * AROUND), m = head.meshes[0], top = leg ? [RP[b * 3], RP[b * 3 + 1], RP[b * 3 + 2]] : [0, 1, 0], low = leg ? [RP[k * 3], RP[k * 3 + 1], RP[k * 3 + 2]] : [0, 0, 0];
    const mid = y => { const u = leg ? sat((y - low[1]) / (top[1] - low[1])) : 0; return [mix(low[0], top[0], u), mix(low[2], top[2], u)]; };
    for (let i = 0; i < m.points; i++) { const y = m.pos[i * 3 + 1]; if (y < lo || y >= hi) continue; let w = 0; for (let e = 0; e < 4; e++) if (own.has(whose(m.bone[i * 4 + e]))) w += m.weight[i * 4 + e]; if (w < 200) continue; const c = mid(y), x = -m.pos[i * 3] - c[0], z = -m.pos[i * 3 + 2] - c[1], q = Math.floor((y - lo) / .03) * AROUND + Math.floor((atan2(z, x) / TAU + 1) * AROUND) % AROUND; R[q] = max(R[q], hypot(x, z)); }
    return { b, lo, hi, rows, R, mid };
  });
  const out3 = [0, 0, 0], loc = [0, 0, 0];
  function away(x, y, z, thick) {
    out3[0] = out3[1] = out3[2] = 0; let deep = 0;
    for (const u of tubes) {
      const b = u.b * 4, p = u.b * 3; h4[0] = -WR[b]; h4[1] = -WR[b + 1]; h4[2] = -WR[b + 2]; h4[3] = WR[b + 3]; spin(loc, 0, h4, 0, x - WP[p], y - WP[p + 1], z - WP[p + 2]); spin(loc, 0, RR, b, loc[0], loc[1], loc[2]);
      const ry = loc[1] + RP[p + 1]; if (ry < u.lo || ry >= u.hi) continue; const c = u.mid(ry), rx = loc[0] + RP[p] - c[0], rz = loc[2] + RP[p + 2] - c[1], d = hypot(rx, rz) || 1e-4, turn = (atan2(rz, rx) / TAU + 1) * AROUND - .5, i = Math.floor(turn), f = turn - i, row = Math.floor((ry - u.lo) / .03) * AROUND, A = u.R[row + i % AROUND], B = u.R[row + (i + 1) % AROUND]; if (!A && !B) continue;
      const need = (A && B ? mix(A, B, f) : max(A, B)) + thick - d; if (need <= deep) continue; deep = need; h4[0] = -RR[b]; h4[1] = -RR[b + 1]; h4[2] = -RR[b + 2]; h4[3] = RR[b + 3]; spin(loc, 0, h4, 0, rx / d * need, 0, rz / d * need); spin(out3, 0, WR, b, loc[0], loc[1], loc[2]);
    }
    return deep;
  }
  function reach(s, X, Y, Z, cx, cy, cz, thin = 1) {
    const [a, b, c] = ARM[s], A = a * 3, B = b * 3, E = c * 3, o = palm[s];
    for (let n = 0; ; n++) {
      limb(a, b, c, ua[s], fa[s], X, Y, Z, cx, cy, cz); if (n === 4) return; let ex = 0, ey = 0, ez = 0, hx = 0, hy = 0, hz = 0, hit = false;
      const at_ = (P, Q, u, thick, e, h) => { if (away(mix(WP[P], WP[Q], u), mix(WP[P + 1], WP[Q + 1], u), mix(WP[P + 2], WP[Q + 2], u), thick * thin) <= 0) return; hit = true; for (const [w, k] of [[e, 0], [h, 1]]) if (w) { const l = hypot(out3[0], out3[1], out3[2]), was = k ? hypot(hx, hy, hz) : hypot(ex, ey, ez); if (l * w > was) { if (k) { hx = out3[0] * w; hy = out3[1] * w; hz = out3[2] * w; } else { ex = out3[0] * w; ey = out3[1] * w; ez = out3[2] * w; } } } };
      at_(A, B, .7, .062, 1.4, 0); at_(A, B, 1, .068, 1, 0); at_(B, E, .33, .062, 1, .3); at_(B, E, .66, .052, .5, .9); at_(B, E, 1, .044, 0, 1);
      for (const f of [.6, 1.4]) { spin(v3, 0, WR, c * 4, o[0] * f, o[1] * f, o[2] * f); if (away(WP[E] + v3[0], WP[E + 1] + v3[1], WP[E + 2] + v3[2], .03 * thin) > hypot(hx, hy, hz)) { hx = out3[0]; hy = out3[1]; hz = out3[2]; hit = true; } }
      if (!hit) return; X = WP[E] + hx; Y = WP[E + 1] + hy; Z = WP[E + 2] + hz; cx = WP[B] + ex * 1.3 - (WP[A] + X) / 2; cy = WP[B + 1] + ey * 1.3 - (WP[A + 1] + Y) / 2; cz = WP[B + 2] + ez * 1.3 - (WP[A + 2] + Z) / 2;
    }
  }

  const tail = [0, 1].map(s => names.map((n, i) => i).filter(i => new RegExp('^' + (s ? 'Right' : 'Left') + '(ForeArmRoll|Hand)').test(names[i]))), keep = new Float64Array(N * 4), spot = new Float64Array(9), shift = new Float64Array(6), slack = .6;
  function clear(S, s, dt) {
    const [a, b, c] = ARM[s], A = a * 3, B = b * 3, E = c * 3, o = palm[s], push = S.push[s]; let hit = away(WP[B], WP[B + 1], WP[B + 2], .068 * slack) > 0;
    for (const u of [.33, .66, 1]) hit ||= away(mix(WP[B], WP[E], u), mix(WP[B + 1], WP[E + 1], u), mix(WP[B + 2], WP[E + 2], u), .052 * slack) > 0;
    if (!hit) for (const f of [.6, 1.4]) { spin(v3, 0, WR, c * 4, o[0] * f, o[1] * f, o[2] * f); hit ||= away(WP[E] + v3[0], WP[E + 1] + v3[1], WP[E + 2] + v3[2], .03 * slack) > 0; }
    if (!hit && !push.some(v => abs(v) > .001)) { push.fill(0); return; }
    keep.set(WR); for (let e = 0; e < 3; e++) { spot[e] = WP[B + e]; spot[3 + e] = WP[E + e]; }
    const cx = spot[0] - (WP[A] + spot[3]) / 2, cy = spot[1] - (WP[A + 1] + spot[4]) / 2, cz = spot[2] - (WP[A + 2] + spot[5]) / 2;
    if (hit) { reach(s, spot[3], spot[4], spot[5], cx, cy, cz, slack); for (let e = 0; e < 3; e++) { shift[e] = WP[E + e] - spot[3 + e]; shift[3 + e] = WP[B + e] - spot[e]; } WR.set(keep); for (let e = 0; e < 3; e++) { WP[B + e] = spot[e]; WP[E + e] = spot[3 + e]; } } else shift.fill(0);
    const k = 1 - exp(-dt * (hit ? 26 : 9)); for (let e = 0; e < 6; e++) push[e] += (shift[e] - push[e]) * k;
    const X = spot[3] + push[0], Y = spot[4] + push[1], Z = spot[5] + push[2]; limb(a, b, c, ua[s], fa[s], X, Y, Z, spot[0] + push[3] - (WP[A] + X) / 2, spot[1] + push[4] - (WP[A + 1] + Y) / 2, spot[2] + push[5] - (WP[A + 2] + Z) / 2);
    const f = b * 4; h4[0] = -keep[f]; h4[1] = -keep[f + 1]; h4[2] = -keep[f + 2]; h4[3] = keep[f + 3]; q0.set(h4); mul(q1, 0, WR, f, q0, 0); for (const i of tail[s]) mul(WR, i * 4, q1, 0, keep, i * 4); for (const i of tail[s]) hang(i);
  }

  function follow(a, data, o, call) {
    const c = cos(a.h / 2), s = sin(a.h / 2), turn = [0, s, 0, c];
    for (let b = 0; b < 19; b++) { const k = o + b * 8; mul(GR, b * 4, turn, 0, data, k); spin(v3, 0, data, k, J[b * 3], J[b * 3 + 1], J[b * 3 + 2]); spin(GP, b * 3, turn, 0, v3[0] + data[k + 4], v3[1] + data[k + 5], v3[2] + data[k + 6]); }
    for (let i = 0; i < N; i++) { const b = FROM[names[i]]; if (b === undefined) mul(WR, i * 4, WR, up[i] * 4, RL, i * 4); else mul(WR, i * 4, GR, b * 4, fit, i * 4); unit(WR, i * 4); }
    spin(v3, 0, GR, 0, RP[0] - J[0], RP[1] - J[1], RP[2] - J[2]); for (let e = 0; e < 3; e++) WP[e] = GP[e] + v3[e];
    const foot = [0, 1].map(s => { const b = s ? 17 : 13; spin(v3, 0, GR, b * 4, 0, lift[s], 0); const w = a.body || a.sit > .5 ? 0 : (s ? 1 : -1) * max(0, stand - B5.half * (a.foot || 1)) * (1 - sat((a.gv || 0) / 1.2)); return [GP[b * 3] + v3[0] + w, GP[b * 3 + 1] + v3[1], GP[b * 3 + 2] + v3[2]]; });
    if (!a.body) { let drop = 0; for (let s = 0; s < 2; s++) { if (a.up[s] && a.sit < .5) continue; hang(LEG[s][0]); const h = LEG[s][0] * 3, dx = foot[s][0] - WP[h], dz = foot[s][2] - WP[h + 2], L = (th[s] + sn[s]) * .997, lim = foot[s][1] + sqrt(max(.01, L * L - dx * dx - dz * dz)); drop = max(drop, WP[h + 1] - lim); } WP[1] -= min(drop, .16); }
    for (let i = 1; i < N; i++) hang(i);
    for (let s = 0; s < 2; s++) { const l = LEG[s], b = (s ? 15 : 11) * 3, m = b + 3, e = b + 6; limb(l[0], l[1], l[2], th[s], sn[s], foot[s][0], foot[s][1], foot[s][2], GP[m] - (GP[b] + GP[e]) / 2, GP[m + 1] - (GP[b + 1] + GP[e + 1]) / 2, GP[m + 2] - (GP[b + 2] + GP[e + 2]) / 2); }
    for (let s = 0; s < 2; s++) {
      const l = ARM[s], b = (s ? 8 : 5) * 3, m = b + 3, e = b + 6, sx = s ? 1 : -1, t = s ? a.armR : a.armL, k = a.body ? 0 : ease(t.k); hang(l[0]);
      spin(v3, 0, WR, l[0] * 4, OFF[l[1] * 3], OFF[l[1] * 3 + 1], OFF[l[1] * 3 + 2]); let dx = v3[0], dy = v3[1], dz = v3[2];
      const n = 1 / ua[s], G = GR, w = [0, 0, 0]; { const g = [-G[8], -G[9], -G[10], G[11]]; spin(w, 0, g, 0, dx * n, dy * n, dz * n); const need = mix(wideArm[s], -1, sat((-w[2] - .35) / .4)) * sat(-w[1] * 2), have = w[0] * sx; if (have < need) { w[0] = need * sx; const r = 1 / hypot(...w); spin(v3, 0, G, 8, w[0] * r * ua[s], w[1] * r * ua[s], w[2] * r * ua[s]); dx = v3[0]; dy = v3[1]; dz = v3[2]; } }
      spin(v3, 0, WR, l[1] * 4, OFF[l[2] * 3], OFF[l[2] * 3 + 1], OFF[l[2] * 3 + 2]); const hx = WP[l[0] * 3] + dx + v3[0], hy = WP[l[0] * 3 + 1] + dy + v3[1], hz = WP[l[0] * 3 + 2] + dz + v3[2];
      const X = mix(hx, GP[e], k), Y = mix(hy, GP[e + 1], k), Z = mix(hz, GP[e + 2], k), cx = mix(WP[l[0] * 3] + dx, GP[m], k) - (mix(WP[l[0] * 3], GP[b], k) + X) / 2, cy = mix(WP[l[0] * 3 + 1] + dy, GP[m + 1], k) - (mix(WP[l[0] * 3 + 1], GP[b + 1], k) + Y) / 2, cz = mix(WP[l[0] * 3 + 2] + dz, GP[m + 2], k) - (mix(WP[l[0] * 3 + 2], GP[b + 2], k) + Z) / 2;
      const p = s ? call : 0; reach(s, X, Y, Z, mix(cx, .10, p), mix(cy, -.24, p), mix(cz, -.17, p));
    }
    for (let i = 0; i < N; i++) { const u = up[i]; if (u < 0) { for (let e = 0; e < 4; e++) lb[e] = WR[e]; for (let e = 0; e < 3; e++) lb[N * 4 + e] = WP[e]; } else back(lb, i * 4, WR, u * 4, WR, i * 4); }
  }

  const flip = v => v && [-v[0], v[1], -v[2]], XR = new Float64Array(X * 4), XD = new Float64Array((N + X) * 4), XP = new Float64Array(X * 3), bend = new Float64Array(N), qa = new Float64Array(4), qb = new Float64Array(4);
  const rigs = extra.map((x, i) => { mul(XR, i * 4, half, 0, x.q, 0); const base = x.kind === 'half' || x.kind === 'twist' ? x.joint : x.b === x.a || x.kind === 'curl' ? x.b : x.a; return { ...x, base, off: flip([0, 1, 2].map(e => x.at[e] - head.bones[base].at[e])), push: flip(x.push), axis: x.kind === 'curl' ? x.axis : flip(x.axis), move: x.move && Object.entries(x.move).map(([k, v]) => [k, flip(v)]) }; });
  function helpers() {
    for (let i = 0; i < N; i++) { const k = i * 4; h4[0] = -RR[k]; h4[1] = -RR[k + 1]; h4[2] = -RR[k + 2]; h4[3] = RR[k + 3]; qa.set(h4); mul(XD, k, WR, k, qa, 0); }
    for (let i = 0; i < X; i++) {
      const x = rigs[i], A = x.a * 4, B = x.b * 4, O = (N + i) * 4, P = i * 3, K = x.base * 3; let ox = x.off[0], oy = x.off[1], oz = x.off[2];
      if (x.kind === 'curl') { about(qa, x.axis[0], x.axis[1], x.axis[2], bend[x.b] * x.gain); mul(r4, 0, WR, B, qa, 0); XR.set(r4, i * 4); spin(XP, P, XD, B, ox, oy, oz); for (let e = 0; e < 3; e++) XP[P + e] += WP[K + e]; continue; }
      else {
        back(qa, 0, XD, A, XD, B); if (qa[3] < 0) for (let e = 0; e < 4; e++) qa[e] *= -1; const s2 = 1 - qa[3] * qa[3];
        if (x.kind === 'half') { for (let e = 0; e < 4; e++) qa[e] *= x.k; qa[3] += 1 - x.k; unit(qa, 0); mul(XD, O, XD, A, qa, 0); }
        else if (x.kind === 'twist') { about(qb, x.axis[0], x.axis[1], x.axis[2], -2 * atan2(qa[0] * x.axis[0] + qa[1] * x.axis[1] + qa[2] * x.axis[2], qa[3]) * (1 - x.k)); mul(XD, O, XD, B, qb, 0); }
        else for (let e = 0; e < 4; e++) XD[O + e] = XD[A + e];
        if (x.push) { ox += x.push[0] * s2; oy += x.push[1] * s2; oz += x.push[2] * s2; }
      }
      spin(XP, P, XD, O, ox, oy, oz); for (let e = 0; e < 3; e++) XP[P + e] += WP[K + e]; mul(XR, i * 4, XD, O, rigs[i].half ||= turned(x.q), 0);
    }
  }
  const turned = q => { const o = new Float64Array(4); mul(o, 0, half, 0, q, 0); return o; };

  const onHead = names.map((n, i) => i).filter(i => up[i] === at.Head), ONE = new Set(['jab', 'cross', 'hook', 'throw', 'shrug', 'hitf', 'hitb', 'kick', 'drink']);
  const armOf = names.map(n => /^Left(Shoulder|Arm|ForeArm|Hand)/.test(n) ? 0 : /^Right(Shoulder|Arm|ForeArm|Hand)/.test(n) ? 1 : -1), q0 = new Float64Array(4), q1 = new Float64Array(4);
  function stride(S, a, dt) {
    const v = max(0, a.gv ?? a.v), on = ease(v / 1.35), j = ease((v - 1.85) / .55), p = ease((v - 3) / 2.4), w = [on * (1 - j), on * j * (1 - p), on * j * p], go = max(.5, gait[0].go * w[0] + gait[1].go * w[1] + gait[2].go * w[2]);
    if (on < .02) S.ph = a.ph; else S.ph += v * dt / (go * a.size); S.ph -= Math.floor(S.ph); S.t += dt; sample(la, C.idle, S.t / C.idle.secs, max(1e-4, 1 - on), true);
    gait.forEach((g, i) => { if (w[i] > .001) sample(la, g.c, S.ph + g.shift, w[i], false); }); for (let k = 0; k < N * 4; k += 4) unit(la, k); facing(la);
  }
  function put(S, a, data, o, dt) {
    const mv = moves && (S.moves ||= moves.begin(a.seed || 0)), ctl = a.ctl, doing = a.act || a.base, says = mv && moves.has(doing) ? doing : SAME[doing] || doing, clip = mv && !a.body && !a.mount_ && !a.warp && says !== 'idle' && moves.has(says) ? says : '';
    const plain = mv && !a.body && !a.mount_ && (ctl || clip) && !(ctl && ctl.off) ? true : !a.body && !a.mount_ && a.sit < .05 && !a.act && a.crouch < .06 && (a.v > .6 || a.base === 'idle') && !(a.mind && a.v < .6) && !(a.v < .3 && abs(a.wh || 0) > .5), kept_ = !!head.holds?.includes(a.prop), still = plain && !ctl?.off && (!!ctl || !!clip || !a.prop || kept_);
    const goal = plain ? 1 : 0; S.k = S.fresh ? goal : S.k + (goal - S.k) * (1 - exp(-dt * (a.body ? 30 : 7))); if (abs(goal - S.k) < .002) S.k = goal; S.fresh = false; const K = ease(S.k);
    for (const s of [0, 1]) { const g = still ? 0 : ease((s ? a.armR : a.armL).k); S.arm[s] += (g - S.arm[s]) * (1 - exp(-dt * 9)); if (S.arm[s] < .002) S.arm[s] = 0; }
    S.call += (((a.act || a.base) === 'phone' ? 1 : 0) - S.call) * (1 - exp(-dt * 9));
    if (K > 0) { if (mv) { mv.pose(la, a, dt, ctl || (clip ? { play: clip, id: a.actN || 0, ...(ONE.has(clip) ? { at: a.actT } : null) } : null)); facing(la); } else stride(S, a, dt); } if (K < 1 || S.arm[0] || S.arm[1]) follow(a, data, o, S.call);
    for (let i = 0; i < N; i++) { const s = armOf[i], w = s < 0 ? K : K * (1 - S.arm[s]), k = i * 4; if (w <= 0 || w >= 1) { const q = w <= 0 ? lb : la; for (let e = k; e < k + 4; e++) lc[e] = q[e]; continue; } const d = la[k] * lb[k] + la[k + 1] * lb[k + 1] + la[k + 2] * lb[k + 2] + la[k + 3] * lb[k + 3] < 0 ? -w : w; for (let e = k; e < k + 4; e++) lc[e] = la[e] * d + lb[e] * (1 - w); unit(lc, k); }
    for (let e = N * 4; e < N * 4 + 3; e++) lc[e] = K <= 0 ? lb[e] : K >= 1 ? la[e] : mix(lb[e], la[e], K);
    if (mv && S.moves.S.pitch) { chain(lc); const p = S.moves.S.pitch / 3; for (const b of [at.Spine, at.Spine1, at.Spine2]) { const u = up[b] * 4; about(q0, 1, 0, 0, p); back(q1, 0, WR, u, q0, 0); mul(r4, 0, q1, 0, WR, u); q1.set(lc.subarray(b * 4, b * 4 + 4)); mul(lc, b * 4, r4, 0, q1, 0); } }
    const now = a.act || a.base, held = a.prop || HOLDS.has(now) ? .8 : 0, fist = FISTS.has(now) ? 1.25 : 0, two = now === 'steer' || now === 'ride' || now === 'aim' || now === 'shoot', ease_ = 1 - exp(-dt * 14); S.grip[0] += ((fist || (two ? held : 0)) - S.grip[0]) * ease_; S.grip[1] += ((fist || held || (now === 'point' ? 1.1 : 0)) - S.grip[1]) * ease_; S.aim += ((now === 'point' ? 1 : 0) - S.aim) * ease_;
    if (mv && K > .5) { const c = S.moves.S.curl; S.grip[0] = c[0] * 1.1; S.grip[1] = c[1] * 1.1; if (kept_) S.grip[1] = max(S.grip[1], 1.05); }
    for (const f of fingers) { const g = S.grip[f.s] * (f.index && f.s ? (mv && K > .5 && S.moves.S.curl[2] < .8 ? S.moves.S.curl[2] : 1 - S.aim * 1.2) : 1); bend[f.i] = g; if (abs(g) < .01) continue; about(q0, f.axis[0], f.axis[1], f.axis[2], g * f.gain); r4.set(lc.subarray(f.i * 4, f.i * 4 + 4)); mul(lc, f.i * 4, r4, 0, q0, 0); }
    const open = a.face_?.open || 0; if (at.Beard !== undefined) { chain(lc); { const c = at.Spine2 * 4, h = at.Head * 4; back(q0, 0, WR, c, WR, h); h4[0] = -RR[h]; h4[1] = -RR[h + 1]; h4[2] = -RR[h + 2]; h4[3] = RR[h + 3]; const q = h4.slice(), f = [0, 0, 0]; spin(f, 0, q, 0, 0, 0, -1); spin(f, 0, q0, 0, ...f); spin(f, 0, RR, c, ...f); S.chin = sat((-f[1] - .02) / .5); } about(q0, 1, 0, 0, .42 * S.chin - .16 * open); { const i = at.Beard * 4; back(q1, 0, RR, i, q0, 0); mul(r4, 0, q1, 0, RR, i); q1.set(lc.subarray(i, i + 4)); mul(lc, i, q1, 0, r4, 0); } }
    if (at.Jaw !== undefined) { const i = at.Jaw * 4, w = head.jaw || .24; S.open += (open - S.open) * (1 - exp(-dt * 30)); about(q0, 1, 0, 0, -w * S.open); back(q1, 0, RR, i, q0, 0); mul(r4, 0, q1, 0, RR, i); q1.set(lc.subarray(i, i + 4)); mul(lc, i, q1, 0, r4, 0); }
    twist(lc);
    chain(lc);
    if (K > 0) { for (const [b, y, x] of [[at.Neck, .4, .35], [at.Head, 1, 1]]) { about(q0, 0, 1, 0, (a.look || 0) * y * K); about(q1, 1, 0, 0, ((a.nod || 0) + (a.tilt || 0)) * x * K); mul(s4, 0, q0, 0, q1, 0); r4.set(WR.subarray(b * 4, b * 4 + 4)); mul(WR, b * 4, s4, 0, r4, 0); if (b === at.Head) for (const e of onHead) { r4.set(lc.subarray(e * 4, e * 4 + 4)); mul(WR, e * 4, WR, b * 4, r4, 0); } } hang(at.Head); for (const e of onHead) hang(e); }
    if (mv && K > .5 && !a.body && !ctl?.armed && a.prop !== 'gun') for (const s of [0, 1]) clear(S, s, dt);
    S.tint.uVest.value.set(RP[LEG[0][0] * 3 + 1], RP[at.Spine * 3 + 1], RP[ARM[0][0] * 3 + 1], (a.dye || a.def)?.wear === 'volunteer' ? .172 : 0);
    if (head.parts) { S.tint.uHat.value = a.hat ? 1 : 0;  const d = a.dye || a.def || {}, k = (d.top || 0) + ',' + (d.low || 0) + ',' + (d.hair || 0); if (k !== S.dye) { S.dye = k; [d.top, d.low, d.hair].forEach((c, i) => { const u = [S.tint.uTop, S.tint.uLow, S.tint.uHair][i].value; c = c || 0; u.set((c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, c ? head.lum[i] : 0); }); } }
    const g = S.group; g.position.set(a.x, a.y, a.z); g.rotation.y = -a.h; g.scale.setScalar(a.size); g.visible = true;
    for (let i = 0; i < N; i++) { const b = S.bones[i]; b.position.set(WP[i * 3], WP[i * 3 + 1], WP[i * 3 + 2]); b.quaternion.set(WR[i * 4], WR[i * 4 + 1], WR[i * 4 + 2], WR[i * 4 + 3]); }
    if (X) {
      helpers();
      for (let i = 0; i < X; i++) { const b = S.bones[N + i]; b.position.set(XP[i * 3], XP[i * 3 + 1], XP[i * 3 + 2]); b.quaternion.set(XR[i * 4], XR[i * 4 + 1], XR[i * 4 + 2], XR[i * 4 + 3]); }
    }
    suit(S, a, dt);
    S.kit?.(kept_ && !a.body && !a.down && !a.mount_ && !(a.sit > .3), dt);
    const turn = [0, sin(-a.h / 2), 0, cos(a.h / 2)];
    for (let b = 0; b < 19; b++) { const i = at[BACK[b]], k = o + b * 8; q0.set(fit.subarray(i * 4, i * 4 + 4)); q0[0] *= -1; q0[1] *= -1; q0[2] *= -1; mul(q1, 0, WR, i * 4, q0, 0); mul(r4, 0, turn, 0, q1, 0); const p = [0, 0, 0]; spin(p, 0, turn, 0, WP[i * 3], WP[i * 3 + 1], WP[i * 3 + 2]); spin(v3, 0, r4, 0, J[b * 3], J[b * 3 + 1], J[b * 3 + 2]); for (let e = 0; e < 4; e++) data[k + e] = r4[e]; for (let e = 0; e < 3; e++) data[k + 4 + e] = p[e] - v3[e]; }
  }

  const group = new T.Group(), all = []; group.name = who;
  const suits = COATS[who] || {}, sewn = {}, hipQ = new T.Quaternion(), legQ = [new T.Quaternion(), new T.Quaternion()], hipP = new T.Vector3();
  function want(wear) {
    const n = suits[wear]; if (!n || n in sewn) return sewn[n] || null; sewn[n] = null;
    return loadCoat(who, n, kind).then(async C => { const made = all.map(S => coatOn(S, n, C)); await self.fresh?.(made); sewn[n] = C; }).catch(e => { console.warn(e); delete suits[wear]; self.torn?.(); });
  }
  function coatOn(S, n, C) {
    if (S.coats?.[n]) return S.coats[n].mesh; const g = S.group, tails = createTails(T, C, head.bones[at.Hips].at); for (const b of tails.bones) g.add(b);
    const m = new T.SkinnedMesh(coatShape(T, C, [...names, ...extra.map(x => x.name)]), coatMaterial(T, dress, S.tint)); m.name = who + ' ' + n; m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 2; m.visible = false; m.bind(new T.Skeleton([...S.bones, ...tails.bones], [...inverse, ...tails.inverse]), new T.Matrix4()); g.add(m); (S.coats ||= {})[n] = { mesh: m, tails }; return m;
  }
  function suit(S, a, dt) {
    const n = suits[(a.dye || a.def)?.wear], C = n && (n in sewn ? sewn[n] : (want((a.dye || a.def).wear), null)), on = C ? n : '';
    if (on !== (S.suit || '')) { if (S.suit) S.coats[S.suit].mesh.visible = false; S.suit = on; const body = S.group.children.find(c => c.name === who + ' body'); body.geometry = on ? bareShape(T, shapes[0], head.meshes[0], Object.fromEntries(head.bones.map(b => [b.name, b.at]))) : shapes[0]; if (on) { coatOn(S, n, C); S.coats[n].mesh.visible = true; } }
    S.tint.uShoe.value = on ? 1 : 0; if (!on) return; S.tint.uHat.value = 1; const q = (o, i) => o.set(XD[i * 4], XD[i * 4 + 1], XD[i * 4 + 2], XD[i * 4 + 3]);
    S.coats[n].tails.move(q(hipQ, at.Hips), hipP.set(WP[at.Hips * 3], WP[at.Hips * 3 + 1], WP[at.Hips * 3 + 2]), [q(legQ[0], at.LeftUpLeg), q(legQ[1], at.RightUpLeg)], abs(a.v || 0), dt);
  }
  function make() {
    const { skin, locks, tint } = inks(), g = new T.Group(), bones = [...names, ...extra.map(x => x.name)].map(n => { const b = new T.Bone(); b.name = n; g.add(b); return b; }), skeleton = new T.Skeleton(bones, inverse);
    for (const [i, s] of shapes.entries()) { const m = new T.SkinnedMesh(s, i ? locks : skin); m.name = who + (i ? ' hair' : ' body'); m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 2; m.bind(skeleton, new T.Matrix4()); g.add(m); }
    g.visible = false; group.add(g); const S = { group: g, tint, dye: '', bones, who: null, k: 0, ph: 0, t: 0, grip: [0, 0], aim: 0, call: 0, chin: 0, open: 0, arm: [0, 0], push: [new Float64Array(6), new Float64Array(6)], fresh: true, used: false }; g.userData.rig = S; if (head.holds) S.kit = createNanaKit(T, bones, at, g); all.push(S); return S;
  }
  for (let i = 0; i < (head.parts ? most : 1); i++) make();
  const self = {
    fresh: null, torn: null, want, wears: wear => wear in suits,
    group, textures: [map, bump], kind, names, all, moves, head, bone: (a, n) => { const S = all.find(q => q.who === a); return S && S.bones[at[n]]; },
    add(a, data, o, dt) {
      let S = all.find(q => q.who === a) || all.find(q => !q.used && (!q.who || q.who.freed || !q.group.visible)); if (!S) { if (all.length >= most) return false; S = make(); S.group.traverse(q => { if (q.isSkinnedMesh) q.material = all[0].group.children.find(c => c.name === q.name).material; }); }
      if (S.used) return false; if (S.who !== a) { S.who = a; S.fresh = true; S.grip[0] = S.grip[1] = S.aim = S.call = 0; S.arm[0] = S.arm[1] = 0; for (const p of S.push) p.fill(0); S.t = a.seed; S.ph = a.ph; } S.used = true; put(S, a, data, o, dt); return true;
    },
    flush() { for (const S of all) { if (!S.used) S.group.visible = false; S.used = false; } },
  };
  return self;
}

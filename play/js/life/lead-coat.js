const BASE = new URL('../../assets/people/', import.meta.url).href, kept = {}, { min, max, hypot, sin, cos, exp, atan2 } = Math;

export const COATS = { mack: { turncoat: 'redcoat' } };

async function read(who, name, kind) {
  const r = await fetch(`${BASE}${who}/${name}-${kind}.bin`); if (!r.ok) throw Error(name + ' ' + r.status);
  const bin = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), size = new DataView(bin).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, size))), n = head.points; let at = 4 + size;
  const flat = (Kind, k, pad = k) => { const s = new Kind(bin.slice(at, at + n * k * Kind.BYTES_PER_ELEMENT)), o = new Kind(n * pad); at += s.byteLength; for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) o[i * pad + j] = s[j * n + i]; return o; };
  const p = flat(Uint16Array, 3); head.pos = Float32Array.from(p, (v, i) => v / 65535 * head.span + head.lo[i % 3]); head.index = new Uint16Array(bin.slice(at, at + head.corners * 2)); at += head.corners * 2;
  head.nor = flat(Int8Array, 3, 4); head.bone = flat(Uint8Array, 4); head.weight = flat(Uint8Array, 4); head.ink = flat(Uint8Array, 4); return head;
}

export const loadCoat = (who, name, kind) => kept[who + name + kind] ||= read(who, name, kind).catch(e => { delete kept[who + name + kind]; throw e; });

export function coatShape(T, C, names) {
  if (C.shape) return C.shape; const all = [...names, 'TailL', 'TailR'], to = C.names.map(n => all.indexOf(n)), bone = C.bone.map(b => max(0, to[b])), g = C.shape = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(C.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(C.nor, 4, true)); g.setAttribute('skinIndex', new T.BufferAttribute(bone, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(C.weight, 4, true)); g.setAttribute('ink', new T.BufferAttribute(C.ink, 4, true));
  g.setIndex(new T.BufferAttribute(C.index, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4); return g;
}

export function bareShape(T, shape, mesh, joints) {
  if (mesh.bare) return mesh.bare; const { pos, part, index } = mesh, n = mesh.points, hide = new Uint8Array(n), arms = ['Left', 'Right'].map((side, i) => { const h = joints[side + 'Hand'], e = joints[side + 'ForeArm'], d = h.map((v, k) => v - e[k]), l = hypot(...d); return { s: i ? -1 : 1, h, d: d.map(v => v / l) }; });
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], k = part[i]; if (k === 1 || k === 2 && y < .43) { hide[i] = 1; continue; } if (k !== 0 || y < .6) continue;
    for (const a of arms) if (x * a.s > .13 && (x - a.h[0]) * a.d[0] + (y - a.h[1]) * a.d[1] + (z - a.h[2]) * a.d[2] < -.008) hide[i] = 1;
  }
  const o = []; for (let i = 0; i < index.length; i += 3) if (!(hide[index[i]] | hide[index[i + 1]] | hide[index[i + 2]])) o.push(index[i], index[i + 1], index[i + 2]);
  const g = mesh.bare = new T.BufferGeometry(); for (const k of Object.keys(shape.attributes)) g.setAttribute(k, shape.attributes[k]); g.setIndex(new T.BufferAttribute(new Uint16Array(o), 1)); g.boundingSphere = shape.boundingSphere; return g;
}

export function coatMaterial(T, dress, tint) {
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: .45, side: T.DoubleSide }); dress(T, m, true, false, tint); const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ink; varying vec4 vInk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvInk = vec4(pow(ink.rgb, vec3(2.2)), ink.a);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vInk;
float cHash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float cNoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(cHash(i), cHash(i + vec3(1., 0., 0.)), f.x), mix(cHash(i + vec3(0., 1., 0.)), cHash(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(cHash(i + vec3(0., 0., 1.)), cHash(i + vec3(1., 0., 1.)), f.x), mix(cHash(i + vec3(0., 1., 1.)), cHash(i + vec3(1.)), f.x), f.y), f.z); }`)
      .replace('#include <map_fragment>', `float cWool = 1. - smoothstep(.02, .1, vInk.a), cMetal = smoothstep(.5, .7, vInk.a), cNap = cNoise(vRest * 38.), cFine = cNoise(vRest * 420.); float cNear = 1. - smoothstep(1.2, 4., length(vViewPosition)); diffuseColor.rgb = vInk.rgb * mix(1., (.86 + .22 * cNap) * (1. + (cFine - .5) * .34 * cNear), cWool);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.95, .5, smoothstep(.05, .42, vInk.a)), .3, cMetal);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = .5 * cMetal;')
      .replace('#include <normal_fragment_maps>', `{ vec3 f = normalize(cross(dFdx(vRest), dFdy(vRest))); float u = abs(f.x) > abs(f.z) ? vRest.z : vRest.x, t = (u + vRest.y) * 1900., far = fwidth(t); normal = normalize(normal + normalize(dFdx(vViewPosition) + dFdy(vViewPosition)) * sin(t) * .16 * cWool * (1. - smoothstep(.7, 2., far))); }`)
      .replace('material.specularColor *= .12;', 'material.specularColor *= mix(mix(.12, .5, smoothstep(.05, .42, vInk.a)), 1., cMetal);');
  };
  m.customProgramCacheKey = () => 'lead-coat'; return m;
}

export function createTails(T, C, hips) {
  const bones = ['TailL', 'TailR'].map(n => { const b = new T.Bone(); b.name = n; return b; }), pivot = C.pivot, off = pivot.map(p => [-(p[0] - hips[0]), p[1] - hips[1], -(p[2] - hips[2])]), swing = [0, 0], wide = [0, 0], half = new T.Quaternion(0, 1, 0, 0), q = new T.Quaternion(), inv = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3();
  return {
    bones, inverse: pivot.map(p => new T.Matrix4().makeTranslation(-p[0], -p[1], -p[2])),
    move(hip, hipAt, legs, speed, dt) {
      for (const s of [0, 1]) {
        inv.copy(hip).invert().multiply(legs[s]); v.set(0, -1, 0).applyQuaternion(inv); const side = s ? 1 : -1, back = atan2(v.z, max(.2, -v.y)), out = atan2(v.x * side, max(.2, -v.y)), rise = max(0, -back), push = max(0, back - .05) + .05 * min(1, speed / 3), open = max(0, out - .04) + min(.3, rise * .16);
        swing[s] = max(push, swing[s] + (push - swing[s]) * (1 - exp(-dt * 7))); wide[s] = max(open, wide[s] + (open - wide[s]) * (1 - exp(-dt * 7)));
        e.set(-min(1.5, swing[s]), 0, side * min(.9, wide[s]), 'ZXY'); q.setFromEuler(e); bones[s].quaternion.copy(hip).multiply(q).multiply(half); v.set(...off[s]).applyQuaternion(hip).add(hipAt); bones[s].position.copy(v);
      }
    },
  };
}

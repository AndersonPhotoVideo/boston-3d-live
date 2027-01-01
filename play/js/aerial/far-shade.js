const CELL = 12, SPAN = 512;

export const SHADE = `
uniform sampler2D farShade; uniform mat3 farInto; uniform vec3 farFrom; uniform float farOwn;
float farness(vec3 w){ return smoothstep(farOwn, farOwn * 1.5, distance(w.xz, farFrom.xz)); }
vec2 farLight(vec3 n, vec3 w){
  float much = farness(w);
  if (much <= 0.) return vec2(1.);
  vec2 q = (farInto * vec3(w.xz + n.xz * 15., 1.)).xy, rim = min(q, 1. - q);
  much *= smoothstep(0., .04, min(rim.x, rim.y));
  if (much <= 0.) return vec2(1.);
  vec2 s = texture2D(farShade, q).rg * 255.;
  return mix(vec2(1.), vec2(smoothstep(s.x - 3., s.x + 5., w.y), mix(.5, 1., clamp((w.y + 5.) / (s.y * 1.4 + 5.), 0., 1.))), much);
}
`;

export function farShade(T) {
  const tops = new Uint8Array(SPAN * SPAN), texels = new Uint8Array(SPAN * SPAN * 2), cast = new Float32Array(SPAN * SPAN);
  const map = new T.DataTexture(texels, SPAN, SPAN, T.RGFormat, T.UnsignedByteType);
  map.minFilter = map.magFilter = T.LinearFilter;
  const uniforms = { farShade: { value: map }, farInto: { value: new T.Matrix3().set(0, 0, 0, 0, 0, 0, 0, 0, 1) }, farFrom: { value: new T.Vector3() }, farOwn: { value: 1e6 } };
  const into = new T.Matrix4(), local = new T.Vector3(), last = new T.Vector3();
  let x0 = 0, z0 = 0, ready = false;

  function place(boxes) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [p, q, r, s, , slide = 0] of boxes) { a = Math.min(a, p - slide, r - slide); c = Math.max(c, p - slide, r - slide); b = Math.min(b, q + slide, s + slide); d = Math.max(d, q + slide, s + slide); }
    x0 = (a + c) / 2 - CELL * SPAN / 2; z0 = (b + d) / 2 - CELL * SPAN / 2;
  }
  function spot(x, z, h) {
    const i = Math.floor((x - x0) / CELL), j = Math.floor((z - z0) / CELL);
    if (i < 0 || j < 0 || i >= SPAN || j >= SPAN) return;
    const k = j * SPAN + i; if (h > tops[k]) tops[k] = Math.min(250, h);
  }
  function line(ax, az, bx, bz, h) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (CELL * .7)));
    for (let i = 0; i <= n; i++) spot(ax + (bx - ax) * i / n, az + (bz - az) * i / n, h);
  }
  function settle() {
    const R = 5, rows = new Float32Array(SPAN * SPAN);
    for (let j = 0; j < SPAN; j++) { let s = 0; for (let i = -R; i < SPAN; i++) { if (i + R < SPAN) s += tops[j * SPAN + i + R]; if (i - R - 1 >= 0) s -= tops[j * SPAN + i - R - 1]; if (i >= 0) rows[j * SPAN + i] = s; } }
    for (let i = 0; i < SPAN; i++) { let s = 0; for (let j = -R; j < SPAN; j++) { if (j + R < SPAN) s += rows[(j + R) * SPAN + i]; if (j - R - 1 >= 0) s -= rows[(j - R - 1) * SPAN + i]; if (j >= 0) texels[(j * SPAN + i) * 2 + 1] = Math.min(255, s / (2 * R + 1) ** 2); } }
    ready = true; last.set(0, 0, 0);
  }
  function sweep(x, y, z) {
    const wide = Math.abs(x) >= Math.abs(z), main = wide ? x : z, side = (wide ? z : x) / Math.abs(main), way = main > 0 ? 1 : -1;
    const flat = Math.hypot(x, z), fall = y / Math.max(flat, .001) * CELL * Math.hypot(1, side), down = wide ? SPAN : 1, along = wide ? 1 : SPAN;
    cast.fill(0);
    for (let m = 1; m < SPAN; m++) {
      const at = way > 0 ? SPAN - 1 - m : m, from = at + way;
      for (let s = 0; s < SPAN; s++) {
        const t = s + side, lo = Math.floor(t), f = t - lo;
        if (lo < 0 || lo + 1 >= SPAN) continue;
        const a = from * along + lo * down, b = a + down;
        const h = Math.max(tops[a], cast[a]) * (1 - f) + Math.max(tops[b], cast[b]) * f - fall;
        if (h > 0) cast[at * along + s * down] = h;
      }
    }
    for (let k = 0; k < cast.length; k++) texels[k * 2] = cast[k];
    map.needsUpdate = true;
  }
  function turn(root, sun, eye, own) {
    uniforms.farFrom.value.copy(eye); uniforms.farOwn.value = own;
    if (!ready) return;
    local.copy(sun);
    if (local.y < .03) local.y = .03;
    into.copy(root.matrixWorld).invert(); local.transformDirection(into);
    if (local.dot(last) > .99998) return;
    last.copy(local); sweep(local.x, local.y, local.z);
    const e = into.elements, k = 1 / (CELL * SPAN);
    uniforms.farInto.value.set(e[0] * k, e[8] * k, (e[12] - x0) * k, e[2] * k, e[10] * k, (e[14] - z0) * k, 0, 0, 1);
  }
  return { uniforms, place, spot, line, settle, turn, get tops() { return tops; } };
}

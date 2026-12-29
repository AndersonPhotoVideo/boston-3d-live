const VERT = 'varying vec2 at; void main(){ at = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const FRAG = `precision mediump float; varying vec2 at; uniform sampler2D map; uniform float ghost, soft, rich, wide, t, tall;
vec3 see(vec2 p){ vec2 d = vec2(tall, 1.) * soft; return (texture2D(map, p).rgb * 2. + texture2D(map, p + d).rgb + texture2D(map, p - d).rgb + texture2D(map, p + vec2(d.x, -d.y)).rgb + texture2D(map, p + vec2(-d.x, d.y)).rgb) / 6.; }
void main(){
  vec2 c = at - .5, p = .5 + c * (1. + wide * (dot(c, c) - .5)), off = vec2(sin(t * .8) * .7 + .5 * sign(sin(t * .8)), cos(t * 1.1) * .3) * ghost;
  vec3 k = see(p); if (ghost > .0004) k = mix(k, see(clamp(p + off, 0., 1.)), .46);
  float l = dot(k, vec3(.3, .59, .11)); k = mix(vec3(l), k, 1. + rich) * mix(vec3(1.), vec3(1.05, 1.01, .95), min(1., rich * 2.));
  gl_FragColor = vec4(k, 1.);
}`;

export function createLens(G) {
  const { T, renderer } = G, post = G.host.post, size = new T.Vector2(), zero = new T.Vector2(); let kit = null, w = 0, h = 0;
  function make() {
    const u = { map: { value: null }, ghost: { value: 0 }, soft: { value: 0 }, rich: { value: 0 }, wide: { value: 0 }, t: { value: 0 }, tall: { value: 1 } }, mat = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false }), quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat), scene = new T.Scene(); quad.frustumCulled = false; scene.add(quad);
    return { u, mat, quad, scene, eye: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tex: null };
  }
  function pass() {
    renderer.getDrawingBufferSize(size); if (!kit.tex || w !== size.x || h !== size.y) { kit.tex?.dispose(); w = size.x; h = size.y; kit.tex = new T.FramebufferTexture(w, h); kit.tex.minFilter = kit.tex.magFilter = T.LinearFilter; kit.u.map.value = kit.tex; kit.u.tall.value = h / w; }
    renderer.copyFramebufferToTexture(zero, kit.tex); const auto = renderer.autoClear; renderer.autoClear = false; renderer.render(kit.scene, kit.eye); renderer.autoClear = auto;
  }
  function off() { if (!kit) return; post.after = null; kit.tex?.dispose(); kit.mat.dispose(); kit.quad.geometry.dispose(); kit = null; w = h = 0; }
  return {
    set({ ghost = 0, soft = 0, rich = 0, wide = 0 } = {}) {
      if (!post || ghost + soft + rich + wide < .0006) { off(); return; } kit ||= make(); const u = kit.u; u.ghost.value = ghost; u.soft.value = soft; u.rich.value = rich; u.wide.value = wide; u.t.value = G.time % 1000; post.after = pass;
    },
    off, get on() { return !!kit; },
  };
}

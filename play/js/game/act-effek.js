const KIT = new URL('../../vendor/effekseer/', import.meta.url).href, ART = new URL('../../assets/fx/', import.meta.url).href, NAMES = ['blast', 'spark', 'plume'];
let asked = null, player = null;

const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('no ' + src)); document.head.append(s); });

async function open(G) {
  if (!globalThis.effekseer) await script(KIT + 'effekseer.min.js');
  const lib = globalThis.effekseer; await new Promise((ok, no) => lib.initRuntime(KIT + 'effekseer.wasm', ok, no));
  const gl = G.renderer.getContext(), ctx = lib.createContext(), { T } = G, keep = state(gl, G.renderer);
  keep(() => { ctx.init(gl, { instanceMaxCount: G.mobile ? 700 : 2000, squareMaxCount: G.mobile ? 900 : 3000 }); ctx.setRestorationOfStatesFlag(true); });
  const set = {}; await Promise.all(NAMES.map(n => new Promise((ok, no) => { keep(() => { set[n] = ctx.loadEffect(ART + n + '.efk', 1, ok, (why, path) => no(new Error(why + ' ' + path))); }); })));
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)); geo.boundingSphere = new T.Sphere(new T.Vector3(), 1e7);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, colorWrite: false })); mesh.name = 'Effekseer'; mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.visible = false;
  let live = 0, due = 0;
  mesh.onAfterRender = (r, scene, cam) => {
    if (cam !== G.camera || live <= 0) return;
    keep(() => { ctx.setProjectionMatrix(cam.projectionMatrix.elements); ctx.setCameraMatrix(cam.matrixWorldInverse.elements); ctx.draw(); });
  };
  return {
    mesh, ctx, play(name, x, y, z, size = 1, secs = 2.3) { const h = ctx.play(set[name], x, y, z); if (size !== 1) h?.setScale(size, size, size); live = Math.max(live, secs); mesh.visible = true; return h; },
    update(dt) { if (live <= 0) return; live -= dt; due = dt * 60; keep(() => ctx.update(Math.min(4, due))); if (live <= 0) { mesh.visible = false; ctx.stopAll(); } },
    stop() { live = 0; mesh.visible = false; ctx.stopAll(); },
  };
}

function state(gl, renderer) {
  return fn => {
    const vao = gl.getParameter(gl.VERTEX_ARRAY_BINDING), array = gl.getParameter(gl.ARRAY_BUFFER_BINDING), unit = gl.getParameter(gl.ACTIVE_TEXTURE), target = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING), held = [];
    for (let i = 0; i < 16; i++) { gl.activeTexture(gl.TEXTURE0 + i); held.push([gl.getParameter(gl.TEXTURE_BINDING_2D), gl.getParameter(gl.SAMPLER_BINDING)]); gl.bindSampler(i, null); }
    const on = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST].map(k => [k, gl.isEnabled(k)]), blend = [gl.BLEND_SRC_RGB, gl.BLEND_DST_RGB, gl.BLEND_SRC_ALPHA, gl.BLEND_DST_ALPHA].map(k => gl.getParameter(k)), eq = [gl.BLEND_EQUATION_RGB, gl.BLEND_EQUATION_ALPHA].map(k => gl.getParameter(k)), mask = gl.getParameter(gl.DEPTH_WRITEMASK), depth = gl.getParameter(gl.DEPTH_FUNC), cull = gl.getParameter(gl.CULL_FACE_MODE), front = gl.getParameter(gl.FRONT_FACE), colour = gl.getParameter(gl.COLOR_WRITEMASK), flip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), pre = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL), align = gl.getParameter(gl.UNPACK_ALIGNMENT);
    renderer.state.useProgram(null); gl.useProgram(null); gl.bindVertexArray(null); gl.colorMask(true, true, true, true);
    try { fn(); } finally {
      for (const [k, v] of on) v ? gl.enable(k) : gl.disable(k); gl.blendFuncSeparate(...blend); gl.blendEquationSeparate(...eq); gl.depthMask(mask); gl.depthFunc(depth); gl.cullFace(cull); gl.frontFace(front); gl.colorMask(...colour); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); gl.pixelStorei(gl.UNPACK_ALIGNMENT, align);
      held.forEach(([t, s], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.bindSampler(i, s); }); gl.activeTexture(unit); renderer.state.useProgram(null); gl.useProgram(null); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, array); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, target);
    }
  };
}

export function loadBlasts(G) { return asked ||= open(G).then(p => player = p, e => { console.warn('effekseer', e); return null; }); }

export function createBlasts(G) {
  loadBlasts(G); let added = false, hitAt = 0;
  const go = (...a) => { if (!player) return null; if (!added) { added = true; G.scene.add(player.mesh); } return player.play(...a); };
  return {
    get on() { return !!player; },
    car(x, y, z) { return go('blast', x, y + .4, z, 1); },
    big(x, y, z) { return go('blast', x, y + .4, z, 1.7, 2.6); },
    hit(p) { if (G.time - hitAt < .05) return; hitAt = G.time; go('spark', p.x, p.y, p.z, 1, .3); },
    trail(o) { if ((o.puffed = (o.puffed || 0) + 1) % 4) return; go('plume', o.px, o.py + .3, o.pz, 1.1, 1.4); },
    update(dt) { player?.update(dt); },
    free() { player?.stop(); player?.mesh.removeFromParent(); added = false; },
  };
}

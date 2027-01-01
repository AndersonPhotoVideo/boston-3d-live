import * as T from 'three';

export function createEye(renderer, u) {
  const gl = renderer.getContext(), side = 8, bytes = new Uint8Array(side * side * 4);
  if (!gl.fenceSync) return null;
  let on = false, seen = null, beat = 0, fence = null, buffer = null, target = null;
  const stage = new T.Scene(), flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const glass = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { tColor: u.tColor, scale: u.scale }, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 p; void main() { p = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D tColor; uniform vec2 scale; varying vec2 p;
    void main() {
      float sum = 0.;
      for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
        vec2 q = p + (vec2(float(x), float(y)) - 1.5) / 32.;
        sum += clamp(log2(dot(max(texture2D(tColor, q * scale).rgb, 0.), vec3(.2126, .7152, .0722)) + 1e-4), -10., 6.);
      }
      gl_FragColor = vec4(vec3((sum / 16. + 10.) / 16.), 1.);
    }`,
  }));
  stage.add(glass);
  function collect() {
    const state = gl.clientWaitSync(fence, 0, 0); if (state === gl.TIMEOUT_EXPIRED) return;
    gl.deleteSync(fence); fence = null; if (state === gl.WAIT_FAILED) return;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, bytes); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    let sum = 0, all = 0;
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const w = 1 - .09 * Math.hypot(x - 3.5, y - 3.5); sum += bytes[(y * side + x) * 4] * w; all += w; }
    seen = sum / all / 255 * 16 - 10;
  }
  return {
    get seen() { return on ? seen : null; },
    watch(v) { if (v === on) return; on = v; seen = null; },
    draw() {
      if (fence) collect();
      if (!on || fence || ++beat % 8) return;
      target ||= new T.WebGLRenderTarget(side, side, { depthBuffer: false });
      if (!buffer) { buffer = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer); gl.bufferData(gl.PIXEL_PACK_BUFFER, bytes.length, gl.STREAM_READ); }
      renderer.setRenderTarget(target); renderer.render(stage, flat);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer); gl.readPixels(0, 0, side, side, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    },
  };
}

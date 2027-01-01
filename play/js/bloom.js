import * as T from 'three';

const KEEP = .85, SHARE = 9;
const PASS = `varying vec2 p; void main(){p=uv; gl_Position=vec4(position.xy,0.,1.);}`;

export const BLOOM_PARS = `
    uniform sampler2D tBloom;
    uniform vec2 uBloomTexel;`;
export const BLOOM_MIX = `
      if(uWide>0.){
        vec2 s=p/scale, h=uBloomTexel*.5;
        vec3 g=texture2D(tBloom,s+h).rgb+texture2D(tBloom,s-h).rgb+texture2D(tBloom,s+vec2(h.x,-h.y)).rgb+texture2D(tBloom,s+vec2(-h.x,h.y)).rgb;
        c+=g*(.25*uWide);
      }`;

export function createBloom(renderer, u, mobile) {
  const count = mobile ? 4 : 5, total = Array.from({ length: count }, (_, i) => KEEP ** i).reduce((a, b) => a + b), stage = new T.Scene(), eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const levels = Array.from({ length: count }, () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }));
  const from = { tFrom: { value: null }, uStep: { value: new T.Vector2() } };
  Object.assign(u, { tBloom: { value: levels[0].texture }, uBloomTexel: { value: new T.Vector2() } });
  const shader = (body, more = {}) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending, vertexShader: PASS, fragmentShader: body, ...more });
  const pick = shader(`
    uniform sampler2D tColor;
    uniform vec2 scale, texel, uStep;
    uniform float uWideAt;
    varying vec2 p;
    void main(){
      vec3 sum=vec3(0.);
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 q=(p+uStep*vec2(float(x),float(y))*.3333)*scale;
        vec3 source=texture2D(tColor,clamp(q,.5*texel,scale-.5*texel)).rgb;
        float peak=max(source.r,max(source.g,source.b));
        float windowLight=smoothstep(.14,.51,peak)*(1.-smoothstep(.7,1.8,peak));
        sum+=clamp(source-uWideAt,0.,3.5)+source*(windowLight*.32);
      }
      gl_FragColor=vec4(sum*${(SHARE / 9 / total).toFixed(5)},1.);
    }`, { uniforms: { tColor: u.tColor, scale: u.scale, texel: u.texel, uWideAt: u.uWideAt, uStep: from.uStep } });
  const down = shader(`
    uniform sampler2D tFrom;
    uniform vec2 uStep;
    varying vec2 p;
    void main(){
      vec2 h=uStep*.5;
      gl_FragColor=(texture2D(tFrom,p)*4.+texture2D(tFrom,p+h)+texture2D(tFrom,p-h)+texture2D(tFrom,p+vec2(h.x,-h.y))+texture2D(tFrom,p+vec2(-h.x,h.y)))*.125;
    }`, { uniforms: from });
  const up = shader(`
    uniform sampler2D tFrom;
    uniform vec2 uStep;
    varying vec2 p;
    void main(){
      vec2 h=uStep*.5;
      vec4 g=texture2D(tFrom,p+vec2(uStep.x,0.))+texture2D(tFrom,p-vec2(uStep.x,0.))+texture2D(tFrom,p+vec2(0.,uStep.y))+texture2D(tFrom,p-vec2(0.,uStep.y));
      g+=2.*(texture2D(tFrom,p+h)+texture2D(tFrom,p-h)+texture2D(tFrom,p+vec2(h.x,-h.y))+texture2D(tFrom,p+vec2(-h.x,h.y)));
      gl_FragColor=g*${(KEEP / 12).toFixed(5)};
    }`, { uniforms: from, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), pick); quad.frustumCulled = false; stage.add(quad);
  for (const m of [up, down, pick]) { quad.material = m; renderer.compile(stage, eye); }
  function pass(material, to, step, source) {
    quad.material = material; from.uStep.value.set(1 / step.width, 1 / step.height); if (source) from.tFrom.value = source.texture;
    renderer.setRenderTarget(to); renderer.render(stage, eye);
  }
  return {
    size(w, h) {
      levels.forEach((t, i) => t.setSize(Math.max(2, Math.round(w / (4 << i))), Math.max(2, Math.round(h / (4 << i)))));
      u.uBloomTexel.value.set(1 / levels[0].width, 1 / levels[0].height);
    },
    draw() {
      if (u.uWide.value <= 0) return;
      const clears = renderer.autoClear;
      pass(pick, levels[0], levels[0]);
      for (let i = 1; i < count; i++) pass(down, levels[i], levels[i - 1], levels[i - 1]);
      renderer.autoClear = false;
      for (let i = count - 1; i > 0; i--) pass(up, levels[i - 1], levels[i], levels[i]);
      renderer.autoClear = clears;
    },
  };
}

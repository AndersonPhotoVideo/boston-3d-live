import * as T from 'three';

const SLOW = 18, FAST = 42, OPEN = 1 / 62, MOST = .05, ROOF = 1.2;

export const rushPars = mobile => `
    uniform vec2 uView;
    uniform vec3 uRush, uBoxRush[${mobile ? 2 : 5}];
    uniform mat4 uBox[${mobile ? 2 : 5}];
    uniform vec4 uMine;
    uniform float uRushing, uBoxes, uWide2High;
    vec3 spot(vec2 q,float far){return vec3((q/scale*2.-1.)*uView,-1.)*far;}
    bool close(vec2 q){vec2 s=q/scale;return s.x>uMine.x&&s.y>uMine.y&&s.x<uMine.z&&s.y<uMine.w;}
    bool within(mat4 m,vec3 r){vec3 b=abs((m*vec4(r,1.)).xyz);return max(b.x,max(b.y,b.z))<1.;}`;

export const rushMix = mobile => `
      if(uRushing>0.){
        vec3 r=spot(p,depth), go=uRush;
        bool mine=close(p)&&within(uBox[0],r);
        if(mine)go=vec3(0.);
        else for(int i=1;i<${mobile ? 2 : 5};i++)if(float(i)<uBoxes-.5&&within(uBox[i],r)){go=uBoxRush[i];break;}
        r+=go; r.z=min(r.z,-.25);
        vec2 way=(r.xy/-r.z/uView*.5+.5)-p/scale;
        float reach=length(way*vec2(uWide2High,1.));
        way*=scale*min(1.,${MOST.toFixed(3)}/max(reach,1e-5));
        float lines=min(reach,${MOST.toFixed(3)})*scale.y/texel.y, much=smoothstep(1.,3.,lines);
        if(much>0.){
          float n=0., j=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
          vec3 sum=vec3(0.);
          for(int i=0;i<${mobile ? 6 : 10};i++){
            vec2 s=bound(p+way*((float(i)+j)/${mobile ? '6.' : '10.'}-.5));
            if(close(s)&&within(uBox[0],spot(s,z(s))))continue;
            sum+=min(texture2D(tColor,s).rgb,vec3(8.)); n+=1.;
          }
          if(n>0.)c=max(vec3(0.),c+(sum/n-rgb(p))*much);
        }
      }`;

export function createRush(u, mobile) {
  const N = mobile ? 2 : 5, boxes = Array.from({ length: N }, () => new T.Matrix4()), rush = Array.from({ length: N }, () => new T.Vector3());
  Object.assign(u, { uView: { value: new T.Vector2(1, 1) }, uRush: { value: new T.Vector3() }, uBoxRush: { value: rush }, uBox: { value: boxes }, uRushing: { value: 0 }, uBoxes: { value: 0 }, uMine: { value: new T.Vector4(0, 0, 1, 1) }, uWide2High: { value: 1 } });
  const m = new T.Matrix4(), size = new T.Matrix4(), look = new T.Matrix3(), up = new T.Vector3(0, 1, 0), near = new Array(N - 1).fill(null), far = new Float64Array(N - 1);
  const box = (out, from, view, hw, low, high, hl, mid) => { size.makeScale(hw, (high - low) / 2, hl).setPosition(0, (high + low) / 2, mid); out.multiplyMatrices(view, from).multiply(size).invert(); };
  const corner = new T.Vector3(), whole = new T.Matrix4();
  function frame(into, tall, aspect) {
    const q = u.uMine.value.set(1, 1, 0, 0); whole.copy(into).invert();
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1).applyMatrix4(whole); if (corner.z > -.2) { q.set(0, 0, 1, 1); return; }
      const x = corner.x / -corner.z / (tall * aspect) * .5 + .5, y = corner.y / -corner.z / tall * .5 + .5;
      q.x = Math.min(q.x, x); q.y = Math.min(q.y, y); q.z = Math.max(q.z, x); q.w = Math.max(q.w, y);
    }
  }
  const api = {
    on: true,
    aim(camera, session, cars) {
      const car = session?.car, pace = car ? Math.hypot(car.vx, car.vy) : 0, k = api.on ? T.MathUtils.smoothstep(pace, SLOW, FAST) : 0;
      u.uRushing.value = k; if (!k) return;
      const s = Math.sin(car.heading), c = Math.cos(car.heading), vx = s * car.vx - c * car.vy, vz = -c * car.vx - s * car.vy, open = OPEN * k, tall = Math.tan(camera.fov * Math.PI / 360) / camera.zoom;
      const view = camera.matrixWorldInverse; look.setFromMatrix4(view);
      u.uView.value.set(tall * camera.aspect, tall); u.uWide2High.value = camera.aspect;
      u.uRush.value.set(vx * open, 0, vz * open).applyMatrix3(look);
      const o = session.outline, g = session.rig.carGroup, h = session.rig.size?.height || 1.3;
      box(boxes[0], g.matrixWorld, view, o.hw + .12, .02, h + ROOF, o.hl + .14, o.mid || 0); frame(boxes[0], tall, camera.aspect);
      let n = 0; near.fill(null);
      if (cars) for (const q of cars) {
        if (q.gone && !q.v) continue;
        const d = (q.x - car.x) ** 2 + (q.z - car.z) ** 2; if (d > 3600) continue;
        let i = n < N - 1 ? n++ : d < far[N - 2] ? N - 2 : -1; if (i < 0) continue;
        while (i > 0 && far[i - 1] > d) { near[i] = near[i - 1]; far[i] = far[i - 1]; i--; }
        near[i] = q; far[i] = d;
      }
      for (let i = 0; i < n; i++) {
        const q = near[i], S = Math.sin(q.h), C = -Math.cos(q.h);
        box(boxes[i + 1], m.makeRotationAxis(up, Math.PI - q.h).setPosition(q.x, q.y, q.z), view, q.hw + .15, .02, q.hl > 3.4 ? 4 : 2.1, q.hl + .2, 0);
        rush[i + 1].set((vx - S * q.v) * open, 0, (vz - C * q.v) * open).applyMatrix3(look);
      }
      u.uBoxes.value = n + 1;
    },
  };
  return api;
}

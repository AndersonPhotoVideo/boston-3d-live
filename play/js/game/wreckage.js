import { createBurst, force } from '../drive/burst.js';
import { onTod } from '../night.js';

const { random, min, max, sin, cos, hypot, round, PI } = Math;
const GLASS = [.5, .68, .66], STEEL = [.5, .51, .53], DARK = [.025, .025, .028], SOOT = [.05, .045, .04];

export function createWreckage(G, { fx, floor }) {
  const { T, scene, mobile } = G, MOST = mobile ? 110 : 320, HOT = mobile ? 70 : 220, ground = (x, z, y) => floor.at(x, z, y);
  const solid = (x, z, r) => { const b = G.city.world.collide(x, z, r); return b.hit ? b : null; };
  const bits = createBurst({ most: MOST, ground, solid }), sparks = createBurst({ most: HOT, ground, bounce: .42, drag: .9, grip: 3 });
  const shard = new T.BufferGeometry(), P = [[-.5, -.5, -.42], [.5, -.5, -.3], [.18, -.5, .5], [-.36, .5, -.2], [.32, .5, .1]], F = [0, 1, 2, 3, 4, 1, 3, 1, 0, 4, 2, 1, 3, 0, 2, 3, 2, 4];
  shard.setAttribute('position', new T.BufferAttribute(new Float32Array(F.flatMap(i => P[i])), 3)); shard.computeVertexNormals();
  const mesh = new T.InstancedMesh(shard, new T.MeshStandardMaterial({ roughness: .3, metalness: .15, side: T.DoubleSide }), MOST), tint = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), lean = new T.Quaternion(), at = new T.Vector3(), size = new T.Vector3(), axis = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  mesh.name = 'Motors: crash pieces'; mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false; mesh.setColorAt(0, tint); mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.instanceColor.setUsage(T.DynamicDrawUsage); scene.add(mesh); G.light?.wire?.(mesh);
  const streak = new T.InstancedBufferGeometry(), E = 8, data = new T.InstancedInterleavedBuffer(new Float32Array(HOT * E), E, 1).setUsage(T.DynamicDrawUsage), a = data.array;
  streak.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); streak.setIndex([0, 1, 2, 0, 2, 3]); streak.setAttribute('iA', new T.InterleavedBufferAttribute(data, 4, 0)); streak.setAttribute('iB', new T.InterleavedBufferAttribute(data, 4, 4)); streak.instanceCount = 0;
  const glow = new T.Mesh(streak, new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { uNight: { value: 0 } },
    vertexShader: `
      attribute vec4 iA, iB;
      varying vec2 vUv; varying float vHeat;
      void main() {
        vec4 head = viewMatrix*vec4(iA.xyz, 1.), tail = viewMatrix*vec4(iA.xyz - iB.xyz*.028, 1.);
        vec2 way = head.xy/max(.1, -head.z) - tail.xy/max(.1, -tail.z); float l = length(way); way = l > 1e-5 ? way/l : vec2(0., 1.);
        vec4 p = mix(tail, head, position.y); float w = iA.w*(.35 + .65*position.y) + .0009*-head.z;
        p.xy += vec2(-way.y, way.x)*position.x*w + way*(position.y*2. - 1.)*w; vUv = position.xy; vHeat = iB.w;
        gl_Position = head.z > -.3 || tail.z > -.3 ? vec4(2., 2., 2., 1.) : projectionMatrix*p;
      }`,
    fragmentShader: `
      uniform float uNight;
      varying vec2 vUv; varying float vHeat;
      void main() {
        float k = (1. - vUv.x*vUv.x)*smoothstep(0., .8, vUv.y)*smoothstep(0., .25, vHeat);
        vec3 c = mix(vec3(1.3, .2, .02), vec3(3.1, 1.25, .28), vHeat);
        gl_FragColor = vec4(c*k*(1. + .5*uNight), 0.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  glow.name = 'Motors: crash sparks'; glow.frustumCulled = false; glow.renderOrder = 5; glow.visible = false; scene.add(glow);
  onTod('game-wreckage', cur => { glow.material.uniforms.uNight.value = cur.night; });
  const last = new Map(); let clock = 0, drawn = 0, warm = 4;

  function burst(x, y, z, o) {
    const { nx, nz, vx, vz, power: k, paint } = o, n = part => round(MOST * part * k), from = { x, y, z, nx, nz, vx, vz, speed: 3 + 7 * k };
    bits.spray({ ...from, n: n(.3), size: [.022, .05], life: [7, 11], tint: GLASS, kind: 0, spot: .5, y: y + .25 });
    bits.spray({ ...from, n: n(.09), size: [.05, .13], life: [8, 13], tint: paint, flat: .14, long: 2.2, kind: 1 });
    bits.spray({ ...from, n: n(.1), size: [.05, .15], life: [8, 13], tint: DARK, flat: .3, long: 2.6, kind: 2 });
    bits.spray({ ...from, n: n(.05), size: [.04, .1], life: [8, 13], tint: STEEL, flat: .35, long: 2, kind: 3 });
    sparks.spray({ ...from, n: round(HOT * .62 * k), speed: 5 + 10 * k, size: [.006, .014], life: [.35, 1.25], up: 1.15, wide: 1.5, spot: .2 });
    const g = ground(x, z, y + .5), c = .44 * (1 - .8 * fx.night), rings = round((mobile ? 3 : 6) * k);
    for (let i = 0; i < rings; i++) { const h = random() * PI * 2, s = 2 + random() * 4 * k; fx.emit(0, x + cos(h) * .5, g + .2, z + sin(h) * .5, cos(h) * s + nx * 2 * k + vx * .25, .35 + random() * .9, sin(h) * s + nz * 2 * k + vz * .25, 1 + random() * .7, .3, 1.1 + .8 * k, c, c * .95, c * .87, .24, { drag: 2.6, floor: g }); }
    if (k > .55) for (let i = 0; i < (mobile ? 2 : 3); i++) { const w = .72 * (1 - .78 * fx.night); fx.emit(0, x + fx.j(.5), y + .3, z + fx.j(.5), vx * .2 + fx.j(.8), 1.6 + random() * 1.6, vz * .2 + fx.j(.8), 1.2 + random() * .9, .25, 1.3, w, w, w * 1.02, .2, { drag: 1.1, floor: g }); }
  }
  const api = {
    bits, sparks, stat: { crashes: 0, ms: 0 },
    crash({ key, x, y, z, nx, nz, vx = 0, vz = 0, dv, paint }) {
      let power = force(dv); if (!power || hypot(x - G.me.x, z - G.me.z) > 75) return;
      const was = last.get(key); if (was && clock - was.at < .6) { if (power <= was.power + .08) return; const all = power; power -= was.power; was.power = all; } else { if (last.size > 24) last.clear(); last.set(key, { at: clock, power }); }
      const l = hypot(nx, nz), away = l > .01; burst(x, y, z, { nx: away ? nx / l : 0, nz: away ? nz / l : 0, vx, vz, power, paint: paint && paint[0] >= 0 ? paint : SOOT }); api.stat.crashes++;
    },
    blast(x, y, z, k = 1) {
      if (hypot(x - G.me.x, z - G.me.z) > 110) return; const wide = 2, n = part => round(MOST * part * min(1.4, k)), from = { x, y: y + .8, z, nx: 1, nz: 0, wide, speed: 9 * k, up: 1.7 };
      bits.spray({ ...from, n: n(.14), size: [.022, .05], life: [7, 11], tint: GLASS, spot: .7 }); bits.spray({ ...from, n: n(.16), size: [.06, .2], life: [9, 14], tint: SOOT, flat: .2, long: 2.4, kind: 2, spot: .7 });
      sparks.spray({ ...from, n: round(HOT * .75 * min(1.3, k)), speed: 13 * k, size: [.008, .018], life: [.5, 1.6], spot: .4 });
    },
    spit(x, y, z, k, nx, nz) { const l = hypot(nx, nz), away = l > .2; sparks.spray({ n: k, x, y, z, nx: away ? nx / l : 1, nz: away ? nz / l : 0, wide: away ? 1.3 : 2, speed: 5, size: [.005, .011], life: [.25, .7], spot: .06 }); },
    glass(x, y, z, k) { bits.spray({ n: k, x, y, z, nx: 1, nz: 0, wide: 2, speed: 2.6, size: [.022, .045], life: [7, 11], tint: GLASS, spot: .45 }); },
    update(dt) {
      clock += dt; const t0 = performance.now(), busy = bits.moving;
      if (bits.live) { const s = G.session, o = s?.outline; if (o && G.me.car) bits.sweep({ x: s.car.x, z: s.car.z, h: s.car.heading, hl: o.hl, hw: o.hw, v: s.car.vx }); }
      bits.step(dt); sparks.step(dt);
      if (busy || bits.moving || bits.live !== drawn || warm) {
        let n = 0; bits.each(p => {
          const k = min(1, (p.life - p.age) / .6) * p.size; axis.set(p.ax, p.ay, p.az); q.setFromUnitVectors(UP, axis); lean.setFromAxisAngle(UP, p.turn); q.multiply(lean);
          mesh.setMatrixAt(n, m.compose(at.set(p.x, p.y, p.z), q, size.set(k * p.long, k * p.flat, k))); mesh.setColorAt(n++, tint.setRGB(p.r, p.g, p.b));
        });
        drawn = n; if (!n && warm) { mesh.setMatrixAt(n, m.makeScale(0, 0, 0)); mesh.setColorAt(n++, tint); }
        mesh.count = n; mesh.visible = n > 0; if (n) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; }
      }
      let n = 0; if (sparks.live) { sparks.each(p => { const o = n++ * E, heat = max(0, 1 - p.age / p.life); a[o] = p.x; a[o + 1] = p.y; a[o + 2] = p.z; a[o + 3] = p.size; a[o + 4] = p.vx; a[o + 5] = p.vy; a[o + 6] = p.vz; a[o + 7] = p.rest ? 0 : heat; }); data.needsUpdate = true; }
      if (!n && warm) { a.fill(0, 0, E); n = 1; data.needsUpdate = true; } if (warm) warm--; else if (!drawn) mesh.visible = false;
      streak.instanceCount = n; glow.visible = n > 0; api.stat.ms = performance.now() - t0;
    },
    home(move) { bits.shift(move); sparks.shift(move); },
    clear() { bits.clear(); sparks.clear(); },
  };
  return api;
}

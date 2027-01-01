import { onTod } from '../night.js';

const { random, max, min, exp, sin, cos, PI } = Math;
export const PUFF = 0, GLOW = 1, FLAME = 2, SHARD = 3, POOL = 4;

export function createFx(G) {
  const { T, scene, camera, mobile } = G, N = mobile ? 130 : 260, LIVE = mobile ? 90 : 150, MAX = N + LIVE, F = 12;
  const geo = new T.InstancedBufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const buffer = new T.InstancedInterleavedBuffer(new Float32Array(MAX * F), F, 1).setUsage(T.DynamicDrawUsage), a = buffer.array;
  ['iA', 'iB', 'iC'].forEach((k, i) => geo.setAttribute(k, new T.InterleavedBufferAttribute(buffer, 4, i * 4)));
  geo.instanceCount = 0; geo.boundingSphere = new T.Sphere(new T.Vector3(), 1e6);
  const uniforms = { uTime: { value: 0 } };
  const material = new T.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `
      attribute vec4 iA, iB, iC;
      varying vec2 vUv; varying vec4 vCol; flat varying int vType; varying float vSeed, vLift;
      void main() {
        vUv = position.xy; vCol = iB; vType = int(iC.y + .5); vSeed = iC.z;
        float c = cos(iC.x), s = sin(iC.x); vec2 q = vec2(position.x*c - position.y*s, position.x*s + position.y*c)*iA.w;
        vec4 p;
        if (vType == 4) p = viewMatrix*vec4(iA.xyz + vec3(q.x, .06, q.y), 1.);
        else { q = position.xy*iA.w*vec2(1., vType == 0 ? 1. : iC.w); q = vec2(q.x*c - q.y*s, q.x*s + q.y*c); p = viewMatrix*vec4(iA.xyz, 1.); p.xy += q; if (vType == 1) p.z += iA.w*.12; }
        vLift = vType == 0 ? (iC.w + position.y*iA.w*.95)/(.25 + .45*iA.w) : 1.;
        gl_Position = projectionMatrix*p;
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv; varying vec4 vCol; flat varying int vType; varying float vSeed, vLift;
      float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
      float no(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float d = length(vUv), k = 0., add = 0.; vec3 c = vCol.rgb;
        if (vType == 0) { float n = no(vUv*2.1 + vSeed)*.62 + no(vUv*4.7 - vSeed)*.38; k = smoothstep(1., .25, d + (n - .5)*.75); c *= .72 + .5*n + vUv.y*.12; k *= smoothstep(0., 1., vLift); }
        else if (vType == 1 || vType == 4) { k = exp(-d*d*(vType == 1 ? 5.5 : 3.4))*(1. - smoothstep(.75, 1., d)); add = 1.; }
        else if (vType == 2) { vec2 u = vUv; u.x *= 1.25 + u.y*.8; float n = no(vec2(u.x*2.4, u.y*2. - uTime*7. + vSeed)); k = smoothstep(.95, .1, length(vec2(u.x, u.y*.92)) + (n - .5)*.8); c = mix(c, vec3(1.7, 1.45, .95), pow(k, 3.)*.85); add = 1.; }
        else k = step(max(abs(vUv.x), abs(vUv.y)), .9);
        k *= vCol.a; if (k < .004) discard;
        gl_FragColor = vec4(c*k, k*(1. - add));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Mesh(geo, material); mesh.name = 'Motors: sparks and smoke'; mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.visible = false; scene.add(mesh);
  const pool = []; for (let i = 0; i < N; i++) pool.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, age: 0, life: 1, s0: 1, s1: 1, r: 1, g: 1, b: 1, a: 1, rot: 0, turn: 0, type: 0, tall: 1, seed: 0, drag: 1, fall: 0, floor: -1e9 });
  let next = 0, n = 0, night = 0, clock = 0;
  onTod('game-motors', cur => { night = cur.night; });
  function put(x, y, z, size, r, g, b, alpha, type, rot = 0, tall = 1, seed = 0) {
    if (n >= MAX) return; const o = n++ * F;
    a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = size; a[o + 4] = r; a[o + 5] = g; a[o + 6] = b; a[o + 7] = alpha; a[o + 8] = rot; a[o + 9] = type; a[o + 10] = seed; a[o + 11] = tall;
  }
  function emit(type, x, y, z, vx, vy, vz, life, s0, s1, r, g, b, alpha, more) {
    const p = pool[next]; next = (next + 1) % N;
    p.on = true; p.type = type; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.age = 0; p.life = life; p.s0 = s0; p.s1 = s1; p.r = r; p.g = g; p.b = b; p.a = alpha;
    p.rot = random() * 6.28; p.turn = (random() - .5) * 1.4; p.seed = random() * 40; p.tall = 1; p.drag = 1.3; p.fall = 0; p.floor = -1e9; if (more) Object.assign(p, more); return p;
  }
  const j = k => (random() - .5) * 2 * k;
  const shade = () => 1 - .8 * night;
  const api = {
    put, emit, j, get night() { return night; }, get time() { return clock; },
    smoke(x, y, z, dark = 0, size = 1, vx = 0, vz = 0) { const c = (dark > .5 ? .05 : .5 - dark * .6) * shade(); emit(PUFF, x + j(.25), y, z + j(.25), vx * .3 + j(.5), 1.3 + random() * 1.1, vz * .3 + j(.5), 1.5 + random() * .9, .28 * size, 1.7 * size, c, c, c * 1.03, dark > .5 ? .62 : .4); },
    dust(x, y, z, k = 1) { const c = .42 * shade(); emit(PUFF, x + j(.5), y + .15, z + j(.5), j(1.6), .5 + random(), j(1.6), .9 + random() * .5, .3 * k, 1.5 * k, c, c * .95, c * .86, .3, { floor: y }); },
    sparks(x, y, z, k, nx = 0, nz = 0) { if (api.wreckage) return api.wreckage.spit(x, y, z, k, nx, nz); for (let i = 0; i < k; i++) emit(GLOW, x, y, z, nx * 3 + j(4), 1 + random() * 3.5, nz * 3 + j(4), .28 + random() * .35, .09, .03, 2.4, 1.35, .45, 1, { fall: 11, drag: .6 }); },
    glass(x, y, z, k, ground, small) { if (api.wreckage) return api.wreckage.glass(x, y, z, k); const c = .55 * shade(); for (let i = 0; i < k; i++) emit(SHARD, x + j(.4), y + random() * .5, z + j(.4), j(4), 1.5 + random() * 3, j(4), .8 + random() * .5, small ? .026 : .05, small ? .02 : .035, c, c * 1.05, c * 1.1, .9, { fall: 13, drag: .5, floor: ground, turn: j(12) }); },
    fire(x, y, z, k = 1) { emit(FLAME, x + j(.35 * k), y, z + j(.35 * k), j(.3), 1.7 + random() * 1.4, j(.3), .38 + random() * .3, .55 * k, .16 * k, 2, .62, .12, .95, { rot: j(.25), turn: 0, tall: 1.5 }); },
    boom(x, y, z, k = 1) {
      api.wreckage?.blast(x, y, z, k);
      emit(GLOW, x, y + 1, z, 0, 0, 0, .22, 4 * k, 7.5 * k, 1.8, 1.15, .5, .9);
      emit(POOL, x, y, z, 0, 0, 0, .5, 9 * k, 13 * k, 1.5, .7, .22, .55);
      for (let i = 0; i < (mobile ? 12 : 20); i++) { const h = random() * 6.28, s = 2 + random() * 5; emit(FLAME, x + cos(h) * .7, y + .5 + random(), z + sin(h) * .7, cos(h) * s, 2 + random() * 5, sin(h) * s, .5 + random() * .45, 1.5 * k, .5 * k, 2.1, .75, .15, 1, { tall: 1.2, drag: 2.4 }); }
      const c = .06 * shade(); for (let i = 0; i < (mobile ? 12 : 22); i++) { const h = random() * 6.28, s = 1 + random() * 3.5; emit(PUFF, x + cos(h), y + .8 + random() * 1.5, z + sin(h), cos(h) * s, 2.2 + random() * 3.4, sin(h) * s, 2 + random() * 1.8, 1.1 * k, 4.2 * k, c, c, c, .75); }
      for (let i = 0; i < (mobile ? 14 : 26); i++) emit(SHARD, x, y + 1, z, j(9), 4 + random() * 8, j(9), 1.6 + random(), .13, .1, .03, .03, .035, 1, { fall: 14, drag: .3, floor: y, turn: j(14) });
    },
    update(dt) {
      clock += dt; uniforms.uTime.value = clock % 100;
      for (let i = 0; i < N; i++) {
        const p = pool[i]; if (!p.on) continue;
        p.age += dt; if (p.age >= p.life) { p.on = false; continue; }
        const u = p.age / p.life, d = exp(-p.drag * dt); p.vx *= d; p.vz *= d; if (p.fall) p.vy -= p.fall * dt; else p.vy *= exp(-.5 * dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.turn * dt;
        if (p.y < p.floor + .04) { p.y = p.floor + .04; p.vy = Math.abs(p.vy) * .3; p.vx *= .6; p.vz *= .6; p.turn *= .5; }
        const near = p.type === PUFF ? min(1, max(.06, (Math.hypot(p.x - camera.position.x, p.y - camera.position.y, p.z - camera.position.z) - 1.6) / 5)) : 1;
        put(p.x, p.y, p.z, p.s0 + (p.s1 - p.s0) * (p.type === PUFF ? Math.sqrt(u) : u), p.r, p.g, p.b, p.a * near * (p.type === PUFF ? min(1, u * 9) * (1 - u) ** 1.3 : 1 - u * u), p.type, p.rot, p.type === PUFF ? min(50, p.y - p.floor) : p.tall, p.seed);
      }
      mesh.visible = n > 0; geo.instanceCount = n;
      if (n) { const part = buffer.part ||= { start: 0, count: 0 }; part.count = n * F; if (!buffer.updateRanges.length) buffer.updateRanges.push(part); buffer.needsUpdate = true; }
      n = 0;
    },
    home(move) { for (const p of pool) if (p.on) { [p.x, p.z] = move(p.x, p.z); } },
  };
  return api;
}

const BARS = { police: [[1, .03, .02], [.04, .13, 1]], medic: [[1, .03, .02], [1, .9, .8]], amber: [[1, .42, .02], [1, .42, .02]] };
export function createBars(G, fx) {
  const { T, scene } = G, MAX = 14, EACH = 3, mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), MAX * EACH), m = new T.Matrix4(), c = new T.Color(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
  mesh.name = 'Motors: light bars'; mesh.frustumCulled = false; mesh.count = 0; mesh.setColorAt(0, c); scene.add(mesh);
  let n = 0;
  function box(o, r, u, f, dx, dy, dz, sx, sy, sz, col, k) {
    m.makeBasis(X.copy(r).multiplyScalar(sx), Y.copy(u).multiplyScalar(sy), Z.copy(f).multiplyScalar(sz)); m.setPosition(o.x + r.x * dx + u.x * dy + f.x * dz, o.y + r.y * dx + u.y * dy + f.y * dz, o.z + r.z * dx + u.z * dy + f.z * dz);
    mesh.setMatrixAt(n, m); mesh.setColorAt(n++, c.setRGB(col[0] * k, col[1] * k, col[2] * k));
  }
  const DARK = [.03, .03, .035];
  return {
    draw(car, r, u, f, at) {
      if (n > (MAX - 1) * EACH) return;
      const cols = BARS[car.bar], t = (fx.time * 2.3 + car.id * .31) % 1, on = car.lights, blink = q => q < .1 || q > .17 && q < .27, A = on && blink(t) ? 1 : 0, B = on && blink((t + .5) % 1) ? 1 : 0;
      const y = car.H + .06, z = car.kind === 3 ? 1.35 : car.kind === 4 ? .5 : -.12, dim = .25 + .45 * (1 - fx.night);
      box(at, r, u, f, 0, y - .035, z, 1.12, .05, .27, DARK, 1);
      box(at, r, u, f, -.31, y + .045, z, .5, .12, .23, cols[0], A ? 4 : dim * .5); box(at, r, u, f, .31, y + .045, z, .5, .12, .23, cols[1], B ? 4 : dim * .5);
      if (!on) return;
      const nite = fx.night, day = 1 - nite;
      for (const [k, s, col] of [[A, -1, cols[0]], [B, 1, cols[1]]]) if (k) {
        const x = at.x + r.x * .33 * s + u.x * y + f.x * z, yy = at.y + r.y * .33 * s + u.y * (y + .06) + f.y * z, zz = at.z + r.z * .33 * s + u.z * y + f.z * z;
        fx.put(x, yy, zz, .75 + nite * .9, col[0] * 1.5, col[1] * 1.5, col[2] * 1.5, .55 + nite * .35, GLOW); fx.put(x, yy, zz, .22, 1.6, 1.5, 1.7, .8, GLOW);
        fx.put(at.x + r.x * 2.4 * s, at.y, at.z + r.z * 2.4 * s, 5.5, col[0], col[1], col[2], .1 * day + .42 * nite, POOL);
      }
    },
    flush() { mesh.count = n; mesh.visible = n > 0; if (n) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; } n = 0; },
  };
}

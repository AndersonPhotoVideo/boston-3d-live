// The boats on the Charles: Community Boating style sloops under sail, rowing shells, kayaks, and the moorings.
// Who goes where is fleet.js; this draws it. One instanced mesh for each part, in shared metres (maps.js out()) like the
// bridges, so a boat is the same boat from every district. By night four of them stay out, under navigation lights.
import { onTod } from '../night.js';
import { MAPS, convert } from './maps.js';
import { createFleet, waters, dice } from './fleet.js';
import { sparse } from '../sight.js';

const WATER = -.6, REACH = 2600;

// A small builder: triangles with flat or given normals and a colour each.
function builder(T) {
  const p = [], n = [], c = [], col = new T.Color(), A = new T.Vector3(), B = new T.Vector3(), N = new T.Vector3();
  const tri = (a, b, d, hex, f = 1) => { A.subVectors(new T.Vector3(...b), new T.Vector3(...a)); B.subVectors(new T.Vector3(...d), new T.Vector3(...a)); N.crossVectors(A, B).normalize(); col.set(hex).multiplyScalar(f); for (const v of [a, b, d]) { p.push(...v); n.push(N.x, N.y, N.z); c.push(col.r, col.g, col.b); } };
  const quad = (a, b, d, e, hex, f) => { tri(a, b, d, hex, f); tri(a, d, e, hex, f); };
  // A box from corner to corner, its six faces outward.
  const box = (x0, y0, z0, x1, y1, z1, hex) => {
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], hex); quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], hex); quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], hex);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], hex); quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], hex); quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], hex);
  };
  // A round bar from a to b.
  const bar = (a, b, r, hex, k = 5, r1 = r) => {
    const d = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize(), u = Math.abs(d.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), s = new T.Vector3().crossVectors(d, u).normalize(), t = new T.Vector3().crossVectors(s, d);
    const ring = (o, r) => Array.from({ length: k }, (_, i) => { const w = i / k * 2 * Math.PI; return [0, 1, 2].map(j => o[j] + (s.getComponent(j) * Math.cos(w) + t.getComponent(j) * Math.sin(w)) * r); });
    const P = ring(a, r), Q = ring(b, r1); for (let i = 0; i < k; i++) { const j = (i + 1) % k; quad(P[i], P[j], Q[j], Q[i], hex); }
  };
  // A hull: stations [x, half beam, keel y, sheer y]; topsides, bottom, deck.
  const hull = (S, side, bottom, deck, line = .12) => {
    for (let i = 1; i < S.length; i++) for (const g of [-1, 1]) {
      const ring = ([x, w, k, h]) => [[x, k, 0], [x, k + (line - k) * .45, g * w * .62], [x, line, g * w * .93], [x, h, g * w]], a = ring(S[i - 1]), b = ring(S[i]);
      for (let j = 1; j < 4; j++) { const q = [a[j - 1], b[j - 1], b[j], a[j]]; if (g > 0) q.reverse(); quad(...q.reverse(), j < 3 ? bottom : side); }
      const top = [[S[i - 1][0], S[i - 1][3], 0], [S[i][0], S[i][3], 0], [S[i][0], S[i][3], g * S[i][1]], [S[i - 1][0], S[i - 1][3], g * S[i - 1][1]]]; if (g > 0) top.reverse();
      quad(...top, deck);
    }
    const e = S[S.length - 1]; for (const g of [-1, 1]) { const q = [[e[0], e[2], 0], [e[0], e[3], 0], [e[0], e[3], g * e[1]], [e[0], line, g * e[1] * .93]]; if (g < 0) q.reverse(); quad(...q, side); }
  };
  const done = () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; };
  return { tri, quad, box, bar, hull, done };
}

export function createBoats(T, { mobile, light }) {
  const root = new T.Group(), mirror = new T.Group(); root.name = 'Boats on the Charles'; root.visible = false;
  const cloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0, side: T.DoubleSide });
  const wet = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  // People: only what is white on the model (vest and sleeves) takes the boat's colour, not face and hands.
  const people = cloth.clone(); people.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <color_vertex>', 'vColor = color.rgb; if (min(color.r, color.b) > .9) vColor *= instanceColor;'); }; people.customProgramCacheKey = () => 'crew';
  let fleet = null, here = null, last = null, night = 0, parts = null;
  const shade = { value: 1 }, glow = { value: 0 }, pixels = { value: 900 }, sun = { value: new T.Color() };

  // Sails hang in a frame of their own: x forward, the luff at x = 0. `camber` (each boat its own, signed) pushes the belly out
  // to leeward and bends the light with it; thin cloth lets some light through from behind.
  const belly = m => {
    m.onBeforeCompile = s => {
      s.uniforms.through = sun;
      s.vertexShader = 'attribute float camber; attribute vec2 cut; varying vec3 vCut;\n' + s.vertexShader
        .replace('#include <beginnormal_vertex>', `float chord = cut.y, t = clamp(-cut.x, 0., 1.);
          vec3 objectNormal = normalize(vec3(camber * .62 * (1. - 1.65 * t), .05, 1.));`)
        .replace('#include <begin_vertex>', 'vCut = vec3(position.y, -cut.x, cut.y); vec3 transformed = position; transformed.z += camber * chord * .62 * t * (1. - t) * (1.35 - .5 * t);');
      s.fragmentShader = 'uniform vec3 through; varying vec3 vCut;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        // Seams between the panels, the battens at the leech, the hems: thin, and gone before they could shimmer.
        float y = vCut.x / .78 - vCut.y * .18, px = max(fwidth(y), 1e-4), seam = 1. - smoothstep(.02, .02 + px, abs(fract(y) - .5)), z = vCut.x / 1.35 + .1, pz = max(fwidth(z), 1e-4);
        float batten = (1. - smoothstep(.022, .022 + pz, abs(fract(z) - .5))) * step(1. - .95 / max(vCut.z, .95), vCut.y), fade = 1. - smoothstep(.12, .4, px);
        diffuseColor.rgb *= 1. - fade * (.13 * seam + .17 * batten) - .1 * smoothstep(.965, .985, vCut.y) * fade;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * through;');
    };
    m.customProgramCacheKey = () => 'sail';
    return m;
  };
  const sailM = belly(new T.MeshStandardMaterial({ roughness: .8, metalness: 0, side: T.DoubleSide }));
  const sailWet = new T.MeshBasicMaterial({ side: T.DoubleSide });
  function sail(tack, head, clew, roach) {
    const U = mobile ? 4 : 6, V = mobile ? 5 : 8, p = [], cut = [], n = [], ix = [];
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
      const v = j / V, u = i / U, lx = tack[0] + (head[0] - tack[0]) * v, ly = tack[1] + (head[1] - tack[1]) * v;
      const ex = clew[0] + (head[0] - clew[0]) * v - roach * Math.sin(v * Math.PI) * (1 - v * .3), ey = clew[1] + (head[1] - clew[1]) * v;
      p.push(lx + (ex - lx) * u, ly + (ey - ly) * u, 0); cut.push(-u, Math.abs(ex - lx)); n.push(0, 0, 1);
    }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i; ix.push(a, a + 1, a + U + 2, a, a + U + 2, a + U + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('cut', new T.Float32BufferAttribute(cut, 2)); g.setIndex(ix); return g;
  }

  const shapes = () => {
    const sloop = builder(T); sloop.hull([[2.75, .02, .05, .74], [2.1, .36, -.1, .66], [1.1, .74, -.2, .58], [0, .93, -.24, .53], [-1.1, .9, -.2, .52], [-2.3, .7, -.06, .55]], '#ffffff', '#39424a', '#cfc6b2', .1);
    sloop.box(-1.95, .56, -.5, .3, .575, .5, '#54514a'); for (const g of [-1, 1]) { sloop.box(-1.95, .53, g * .53 - .03, .33, .66, g * .53 + .03, '#e8e4d8'); sloop.box(-1.8, .57, g * .38 - .12, 0, .62, g * .38 + .12, '#a58a62'); } sloop.box(.3, .53, -.56, .36, .68, .56, '#e8e4d8');
    const mast = [.72, .5, 0], rig = builder(T); rig.bar(mast, [.66, 7.3, 0], .045, '#b9bcbb', 5, .03);
    for (const g of [-1, 1]) rig.bar([.5, .55, g * .85], [.68, 5.6, 0], .012, '#8b8f90', 3); rig.bar([2.68, .74, 0], [.69, 5.7, 0], .012, '#8b8f90', 3);
    rig.box(-2.42, -.2, -.03, -2.3, .7, .03, '#6d5136');
    const boom = builder(T); boom.bar([0, 0, 0], [-2.85, .04, 0], .04, '#b9bcbb');
    const roll = builder(T); roll.bar([0, .1, 0], [-2.7, .13, 0], .12, '#2d4a78', 6, .08);                                     // a furled sail in its cover
    // A person sitting, knees up, facing aft (-x): hull-coloured vest, skin, dark trousers.
    const crew = builder(T); crew.bar([0, .05, 0], [.03, .5, 0], .16, '#ffffff', 6, .19); crew.bar([.03, .5, 0], [.03, .56, 0], .19, '#ffffff', 6, .06);
    crew.bar([.02, .56, 0], [.02, .7, 0], .085, '#b98a6a', 6, .1); crew.bar([.02, .7, 0], [.02, .8, 0], .105, '#4a3a2c', 6, .05);
    for (const g of [-1, 1]) { crew.bar([-.05, .12, g * .1], [-.45, .24, g * .1], .07, '#2f3540', 4); crew.bar([-.45, .24, g * .1], [-.75, .06, g * .1], .055, '#2f3540', 4); crew.bar([0, .44, g * .2], [-.42, .34, g * .12], .05, '#ffffff', 4); }
    const eight = builder(T); eight.hull([[8.6, .02, .1, .28], [6.5, .17, -.02, .27], [3, .28, -.08, .26], [-3, .28, -.08, .26], [-6.5, .17, -.02, .27], [-8.6, .02, .1, .28]], '#ffffff', '#e8e6df', '#3d3f41', .06);
    const kayak = builder(T); kayak.hull([[2.2, .02, .08, .34], [1.3, .24, -.06, .28], [0, .32, -.1, .27], [-1.3, .24, -.06, .28], [-2.2, .02, .08, .34]], '#ffffff', '#ffffff', '#ffffff', .05);
    const oar = builder(T); oar.bar([0, 0, -.75], [0, 0, 2.35], .024, '#d9d4c6', 4); oar.box(-.01, -.11, 2.3, .015, .11, 2.85, '#a3262a');
    const paddle = builder(T); paddle.bar([0, 0, -1.05], [0, 0, 1.05], .02, '#2b2e30', 4); for (const g of [-1, 1]) paddle.box(-.01, -.09, g > 0 ? .75 : -1.15, .012, .09, g > 0 ? 1.15 : -.75, '#e0b23a');
    const buoy = builder(T); buoy.bar([0, -.15, 0], [0, .22, 0], .26, '#f2f0ea', 8, .2); buoy.bar([0, .06, 0], [0, .13, 0], .265, '#2c5ea8', 8, .25); buoy.bar([0, .22, 0], [0, .24, 0], .2, '#f2f0ea', 8, .02);
    return { sloop: sloop.done(), rig: rig.done(), boom: boom.done(), roll: roll.done(), crew: crew.done(), eight: eight.done(), kayak: kayak.done(), oar: oar.done(), paddle: paddle.done(), buoy: buoy.done(),
      main: sail([0, .12], [-.05, 5.95], [-2.75, .1], .34), jib: sail([0, 0], [-1.86, 4.6], [-1.75, .12], -.06) };
  };

  const V = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), H = new T.Matrix4(), M = new T.Matrix4(), ONE = new T.Vector3(1, 1, 1), S = new T.Vector3();
  const local = (x, y, z, rx, ry, rz) => M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), ONE);

  function build({ f, data }) {
    fleet = createFleet(waters({ f, data }), mobile ? { sloops: 17, eights: 1, sculls: 2, kayaks: 2, moored: 12 } : { sloops: 30, eights: 2, sculls: 3, kayaks: 5, moored: 20 });
    const G = shapes(), roll = dice(77), pick = list => list[Math.floor(roll() * list.length)], of = kind => fleet.boats.filter(b => b.kind === kind);
    const sloops = of('sloop'), rowers = [...of('eight'), ...of('scull')], kayaks = of('kayak'), moored = fleet.moorings;
    // The four that stay out at night are sloops near the middle of the list; they come first in every mesh.
    const mesh = (g, n, m = cloth, inWater = true) => {
      const o = sparse(new T.InstancedMesh(g, m, n)); o.instanceMatrix.setUsage(T.DynamicDrawUsage); root.add(o);
      if (inWater) { const r = new T.InstancedMesh(g, m === sailM ? sailWet : wet, n); r.instanceMatrix = o.instanceMatrix; r.frustumCulled = false; mirror.add(r); o.twin = r; }
      return o;
    };
    const paint = (o, list) => { const c = new T.Color(); for (let i = 0; i < o.instanceMatrix.count; i++) o.setColorAt(i, c.set(list(i))); if (o.twin) o.twin.instanceColor = o.instanceColor; };
    const HULLS = ['#f4f2ec', '#f4f2ec', '#f4f2ec', '#e9e6dc', '#27507f', '#b5332e', '#e7c04d', '#f4f2ec', '#2f6b5d'], CLOTH = ['#fbfaf5', '#fbfaf5', '#f6f4ec', '#fbfaf5', '#f1eee2', '#fbfaf5', '#2f62a6', '#c8352f', '#fbfaf5', '#f0b63a', '#f6f4ec', '#fbfaf5'], VESTS = ['#d8622b', '#c93a33', '#e2b23a', '#2f62a6', '#d8622b', '#4d7f58', '#e8e4da'];
    const n = sloops.length, k = moored.length, seats = [];
    const p = {
      hull: mesh(G.sloop, n + k), rig: mesh(G.rig, n + k), boom: mesh(G.boom, n + k, cloth, false), furled: mesh(G.roll, k, cloth, false),
      main: mesh(G.main, n, sailM), jib: mesh(G.jib, n, sailM), shell: mesh(G.eight, rowers.length), kayak: mesh(G.kayak, kayaks.length), paddle: mesh(G.paddle, kayaks.length, cloth, false), buoy: mesh(G.buoy, k),
    };
    for (const b of sloops) for (let i = 0; i < (b.size > 1.2 ? 3 : 2); i++) seats.push({ b, kind: 'sit', x: -.75 - i * .62, side: i % 2 ? -.35 : 1 });
    const firstRow = seats.length; let oars = 0;
    for (const b of rowers) { const eight = b.kind === 'eight', m = eight ? 8 : 1; b.scale = eight ? 1 : .5; for (let i = 0; i < m; i++) { seats.push({ b, kind: 'row', x: eight ? 4.6 - i * 1.3 : 0, oars: eight ? [i % 2 ? 1 : -1] : [-1, 1], at: oars }); oars += eight ? 1 : 2; } if (eight) seats.push({ b, kind: 'cox', x: -6.1 }); }
    for (const b of kayaks) seats.push({ b, kind: 'cox', x: -.15, up: .1 });
    p.crew = mesh(G.crew, seats.length, people, false); p.oar = mesh(G.oar, oars, cloth, false);
    paint(p.hull, i => i < n ? HULLS[Math.floor(roll() * HULLS.length)] : pick(HULLS)); paint(p.crew, () => pick(VESTS)); paint(p.shell, () => pick(['#f1ecdc', '#c9b27c', '#f4f2ec', '#8d2a2c'])); paint(p.kayak, () => pick(['#d4452f', '#e2a52c', '#2f7fb0', '#6a9d3c']));
    const sails = sloops.map(() => pick(CLOTH)); paint(p.main, i => sails[i]); paint(p.jib, i => sails[i]);
    const bend = new T.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(T.DynamicDrawUsage); G.main.setAttribute('camber', bend); G.jib.setAttribute('camber', bend);

    // Wakes: one strip behind each moving hull, two arms and a churned middle, fading aft.
    const movers = [...sloops, ...rowers, ...kayaks], strip = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), force = new T.InstancedBufferAttribute(new Float32Array(movers.length * 2), 2).setUsage(T.DynamicDrawUsage); strip.setAttribute('force', force);
    p.wake = new T.InstancedMesh(strip, new T.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, uniforms: { shade, sun },
      vertexShader: 'attribute vec2 force; varying vec2 q, k; varying vec3 w; varying float far; void main(){ q = vec2(.5 - position.x, position.z * 2.); k = force; vec4 o = modelMatrix * instanceMatrix * vec4(position, 1.); w = o.xyz; o = viewMatrix * o; far = -o.z; gl_Position = projectionMatrix * o; }',
      fragmentShader: `uniform float shade; varying vec2 q, k; varying vec3 w; varying float far;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float f(vec2 p){ vec2 i = floor(p), u = fract(p); u = u * u * (3. - 2. * u); return mix(mix(h(i), h(i + vec2(1., 0.)), u.x), mix(h(i + vec2(0., 1.)), h(i + 1.), u.x), u.y); }
        void main(){ float a = q.x, s = abs(q.y), n = mix(f(w.xz * 3.1), .5, smoothstep(40., 160., far)), arm = .1 + a * .8;
          float v = exp(-pow((s - arm) / (.035 + .06 * a), 2.)) * (1. - a) * .42, mid = exp(-pow(s / (.1 + .1 * a), 2.)) * exp(-a * 3.4) * .8;
          float o = (v + mid) * smoothstep(.3, .75, n + .16) * k.x * smoothstep(0., .03, a) * (1. - smoothstep(500., 1500., far));
          gl_FragColor = vec4(vec3(.74, .82, .88) * shade, o); }`,
    }), movers.length); sparse(p.wake); p.wake.renderOrder = 1; p.wake.instanceMatrix.setUsage(T.DynamicDrawUsage); root.add(p.wake);

    // Navigation lights: red to port, green to starboard, white at the masthead.
    const spots = new T.BufferGeometry(), at = new T.BufferAttribute(new Float32Array(4 * 9), 3).setUsage(T.DynamicDrawUsage), tint = []; for (let i = 0; i < 4; i++) tint.push(1, .12, .08, .1, 1, .35, 1, .93, .8);
    spots.setAttribute('position', at); spots.setAttribute('tint', new T.Float32BufferAttribute(tint, 3));
    const lampM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { glow, pixels },
      vertexShader: 'attribute vec3 tint; uniform float pixels; varying vec3 c; varying float b; void main(){ c = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); float s = .9 * pixels / gl_Position.w; gl_PointSize = clamp(s, 3., 26.); b = min(1., s / 2. + .25); }',
      fragmentShader: 'uniform float glow; varying vec3 c; varying float b; void main(){ float k = max(0., 1. - length(gl_PointCoord - .5) * 2.); gl_FragColor = vec4(c * glow * b * (1.3 * smoothstep(.5, .9, k) + .5 * k * k), 1.); }' });
    p.lights = new T.Points(spots, lampM); p.lights.frustumCulled = false; p.lights.renderOrder = 3; root.add(p.lights); const twin = new T.Points(spots, lampM); twin.frustumCulled = false; mirror.add(twin);

    // What lies at its mooring only turns and nods a little.
    const basis = (b, y, heel, pitch, size) => H.compose(V.set(b.x, WATER + y, b.z), Q.setFromEuler(E.set(heel, -b.a, pitch, 'YXZ')), S.setScalar(size));
    const put = (o, i, m) => o.setMatrixAt(i, m), T1 = new T.Matrix4(), T2 = new T.Matrix4();
    const still = { next: 0 };
    p.draw = clock => {
      if (clock >= still.next || clock < still.next - 1) { still.next = clock + .06; moored.forEach((b, i) => {
        const a = b.a, w = { x: b.x, z: b.z, a: a + .1 * Math.sin(clock * .13 + b.seed * 9) }; basis(w, .02 * Math.sin(clock * 1.1 + b.seed * 20), .03 * Math.sin(clock * 1.3 + b.seed * 14), .012 * Math.sin(clock * 1.7 + b.seed * 30), b.size);
        put(p.hull, n + i, H); put(p.rig, n + i, H); T1.multiplyMatrices(H, local(.7, 1.02, 0, 0, 0, 0)); put(p.boom, n + i, T1); put(p.furled, i, T1);
        const c = Math.cos(a), s = Math.sin(a); H.makeTranslation(b.x + c * 4.6 * b.size, WATER + .02 * Math.sin(clock * 1.4 + b.seed * 8), b.z + s * 4.6 * b.size); put(p.buoy, i, H);
      }); }
      sloops.forEach((b, i) => {
        basis(b, .015 * Math.sin(clock * 1.5 + b.seed * 20), b.heel, .02 * Math.sin(clock * 1.2 + b.seed * 31), b.size); put(p.hull, i, H); put(p.rig, i, H); b.m ??= new T.Matrix4(); b.m.copy(H);
        const flap = b.luff * .16 * Math.sin(clock * 11 + b.seed * 40);
        T1.multiplyMatrices(H, local(.7, .98, 0, 0, b.side * b.trim + flap, 0)); put(p.boom, i, T1); put(p.main, i, T1);
        T1.multiplyMatrices(H, local(2.62, .8, 0, 0, b.side * (b.trim * .62 + .12) + flap, 0)); put(p.jib, i, T1);
        bend.array[i] = b.side * .42 * (1 - .75 * b.luff) + flap;
      });
      rowers.forEach((b, i) => { basis(b, .01 * Math.sin(clock * 1.6 + b.seed * 20), 0, .006 * Math.sin(b.row), 1); (b.m ??= new T.Matrix4()).copy(H); T1.copy(H).scale(S.set(b.scale, 1, b.scale < 1 ? .8 : 1)); put(p.shell, i, T1); });
      kayaks.forEach((b, i) => { basis(b, .01 * Math.sin(clock * 1.9 + b.seed * 20), .05 * Math.sin(b.row), 0, 1); (b.m ??= new T.Matrix4()).copy(H); put(p.kayak, i, H); T1.multiplyMatrices(H, local(.32, .62, 0, .55 * Math.sin(b.row), .35 * Math.cos(b.row), 0)); put(p.paddle, i, T1); });
      seats.forEach((s, i) => {
        const b = s.b, c = Math.cos(b.row);
        if (s.kind === 'sit') local(s.x, .52, -b.side * s.side * .62, -b.heel * .6, b.side * s.side > 0 ? -1.15 : 1.15, 0);             // up to windward, looking in
        else if (s.kind === 'row') local(s.x + .24 * c, .2, 0, 0, 0, -.32 * c);
        else local(s.x, .16 + (s.up || 0) * .2, 0, 0, Math.PI, 0);
        T2.multiplyMatrices(b.m, M); put(p.crew, i, T2);
        if (s.kind === 'row') s.oars.forEach((g, j) => { const drive = Math.sin(b.row) > 0; T2.multiplyMatrices(b.m, local(s.x - .3, .42, g * .62, g * (drive ? .16 : .03), (g < 0 ? Math.PI : 0) + g * .72 * c, 0)); put(p.oar, s.at + j, T2); });
      });
      movers.forEach((b, i) => {
        const sloop = b.kind === 'sloop', L = sloop ? 11 * b.size : b.kind === 'eight' ? 15 : b.kind === 'scull' ? 9 : 6, W = sloop ? 5.2 * b.size : b.kind === 'eight' ? 4 : 2.6, o = sloop ? -1.6 * b.size : b.kind === 'eight' ? -5 : 0, c = Math.cos(b.a), s = Math.sin(b.a);
        H.compose(V.set(b.x + c * (o - L / 2 + (sloop ? 3 : 1)), WATER + .035, b.z + s * (o - L / 2 + (sloop ? 3 : 1))), Q.setFromEuler(E.set(0, -b.a - b.w * .5, 0, 'YXZ')), S.set(L, 1, W)); put(p.wake, i, H); force.setX(i, Math.min(1, Math.max(0, b.v - .5) / 1.9) * (sloop ? 1 : .6));
      });
      for (let i = 0; i < 4; i++) [[2.3, .78, -.3], [2.3, .78, .3], [.66, 7.4, 0]].forEach((q, j) => { V.set(...q).applyMatrix4(sloops[i].m); at.setXYZ(i * 3 + j, V.x, V.y, V.z); });
      for (const o of [p.hull, p.rig, p.boom, p.furled, p.main, p.jib, p.shell, p.kayak, p.paddle, p.buoy, p.crew, p.oar, p.wake]) o.instanceMatrix.needsUpdate = true;
      bend.needsUpdate = force.needsUpdate = at.needsUpdate = true;
    };
    // By night: four sloops and the moorings. The sloops under way come first in their meshes, the moored ones after them, so
    // the ones that went in are drawn at no size.
    p.hide = () => {
      const dark = night > .5, out = dark ? 4 : n; p.main.count = p.jib.count = p.main.twin.count = p.jib.twin.count = out;
      for (const o of [p.shell, p.kayak, p.paddle, p.oar]) { o.visible = !dark; if (o.twin) o.twin.visible = !dark; }
      p.crew.count = dark ? seats.findIndex(s => s.b === sloops[4]) : seats.length; p.wake.count = out === 4 ? 4 : movers.length; p.lights.visible = twin.visible = night > .05;
      if (dark) { H.makeScale(0, 0, 0); for (let i = 4; i < n; i++) for (const o of [p.hull, p.rig, p.boom]) put(o, i, H); }
    };
    parts = p; light.wire(root);
    for (let i = 0; i < 120; i++) fleet.step(.2);      // already under way
    p.draw(0); p.hide();
  }

  onTod('boats', cur => {
    night = cur.night; glow.value = night; shade.value = 1 - .9 * night;
    wet.color.setRGB(.8, .83, .88).multiplyScalar(1 - .93 * night); sailWet.color.copy(wet.color);
    sun.value.setRGB(.13, .13, .125).multiplyScalar(1 - .9 * night);
    parts?.hide();
  });
  return {
    root, mirror,
    get fleet() { return fleet; }, get parts() { return parts; },
    ready(open) { if (!fleet && open) build(open); },
    enter(key) { here = key; const m = MAPS[key], [x, z] = convert('common', key, 0, 0); root.position.set(x, 0, z); root.rotation.y = -m.angle; root.scale.set(1 / m.k, 1, 1); root.updateMatrixWorld(true); },
    // Once a frame; out of sight of the river nothing moves and nothing is drawn.
    update(clock, away, px) {
      const on = !!fleet && !!here && away < REACH; root.visible = on; mirror.visible = on;
      const dt = last === null ? 0 : Math.min(.1, Math.max(0, clock - last)); last = clock; if (!on) return;
      pixels.value = px; if (dt) fleet.step(dt); parts.draw(clock); if (night > .5) parts.hide();
    },
  };
}

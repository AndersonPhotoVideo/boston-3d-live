// Back Bay streetscape: street trees (OSM positions), Boston gas lamps (OSM positions), parked cars along kerbs.
// createStreetscape(THREE, BGU, world, B, opts) -> { group, update(x, z, force, overview, camera), stats, parked, setCarsVisible(on) }
// opts.keepClear: [{x, z, r}] areas with no parked cars (spawn). Trees and lamps are instanced with a near/far LOD.
import { lotLines } from './lots.js';
import { streetView, uploadInstances } from './furniture.js';
import { LINE_TREES } from './aerial/line-trees.js';
import { onTod } from './night.js';
import { applySurface, SURF, SURF_U } from './surfaces.js';
import { foliageAtlas, growTree } from './canopy.js';
import { plantLawns } from './lawns.js';
import { finish } from './steps.js';
import { soften, reach, watch, REACH_V, eyeUniform } from './dissolve.js';
import { narrowSteps } from './narrow.js';

export function createStreetscape(THREE, BGU, world, B, opts = {}) { return finish(streetscapeSteps(THREE, BGU, world, B, opts)); }
// The same, a piece at a time (js/steps.js).
// How far trees are drawn: farther while driving, and farther again as you rise, until the whole district is in view.
export const treesTo = (mobile, k, above, overview) => { const g = (mobile ? 275 : 480) * k, high = mobile ? 520 : 900, u = overview ? 1 : Math.min(1, Math.max(0, (above - 12) / 45)); return Math.max(g, g + (high - g) * u); };
export function* streetscapeSteps(THREE, BGU, world, B, opts = {}) {
  const mobile = !!opts.mobile;
  const SY = 0.15;
  let NEAR_TREE = opts.nearTree ?? (mobile ? 52 : 83), FAR_TREE = opts.farTree ?? (mobile ? 275 : 480);
  let NEAR_LAMP = mobile ? 110 : 170, NEAR_CAR = mobile ? 104 : 165;
  const view = streetView(THREE, mobile);
  const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const group = new THREE.Group(); group.name = 'BackBayStreetscape';
  const V3 = THREE.Vector3;

  // ---------- leaf card texture ----------
  const leafTex = opts.district ? foliageAtlas(THREE) : (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(7);
    // Twigs radiating from the card centre, with paired lanceolate leaves.
    for (let i = 0; i < 30; i++) {
      const angle = i * 2.4, length = 55 + r() * 57;
      g.save(); g.translate(128, 128); g.rotate(angle);
      g.strokeStyle = '#50442b'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(length, 0); g.stroke();
      for (let k = 0; k < 23; k++) {
        const x = length * (k + 1) / 23, side = k % 2 ? 1 : -1, shade = x / 112 + r() * 0.45;
        g.fillStyle = 'rgb(' + (42 + 40 * shade | 0) + ',' + (62 + 42 * shade | 0) + ',' + (26 + r() * 26 | 0) + ')';
        g.save(); g.translate(x, 0); g.rotate(side * (0.5 + r() * 0.95));
        const h = 10 + r() * 11;
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(h * 0.4, -10, h, 0);
        g.quadraticCurveTo(h * 0.5, 9, 0, 0); g.fill();
        g.strokeStyle = 'rgba(198,182,95,0.32)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(h * 0.8, 0); g.stroke();
        g.restore();
      }
      g.restore();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  })();
  const M = Object.assign({
    bark: applySurface(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), SURF.BARK),
    leaves: new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: opts.district ? .245 : .33, side: THREE.DoubleSide, vertexColors: true, roughness: 0.75 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x0d0e10, roughness: 0.45, metalness: 0.6 }),
    lampGlass: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc982, emissiveIntensity: opts.lampGlow ?? 0.6, roughness: 0.2 }),
    paint: new THREE.MeshStandardMaterial({ roughness: 0.19, metalness: 0.36 }),
    carTrim: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.24 }),
  }, opts.materials || {});
  // Parked cars' red tail lamps glow by night (the trim's brake colour is the only strong red in the model).
  if (!opts.materials?.carTrim) M.carTrim.onBeforeCompile = sh => {
    sh.uniforms.uNight = SURF_U.uNight;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1., .035, .02) * uNight * 2.4 * step(.3, vColor.r) * step(vColor.g * 4., vColor.r) * step(vColor.b * 4., vColor.r);`);
  };
  // backlit leaves glow when the camera looks toward the sun through the canopy
  const sunDir = opts.sunDir || new THREE.Vector3(0.5, 0.3, 0.8).normalize();
  M.leaves.onBeforeCompile = sh => {
    sh.uniforms.uSunDir = { value: sunDir };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLW;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec4 lw = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    lw = instanceMatrix * lw;
  #endif
    vLW = (modelMatrix * lw).xyz; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLW;\nuniform vec3 uSunDir;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal *= faceDirection;')
      .replace('#include <opaque_fragment>', `{ float tr = pow(max(dot(normalize(vLW - cameraPosition), uSunDir), 0.0), 5.0);
    outgoingLight += diffuseColor.rgb * vec3(1.0, 0.82, 0.5) * tr * 2.4; }
  #include <opaque_fragment>`);
  };
  M.leaves.customProgramCacheKey = () => 'leaf-translucent';

  // ---------- small builder ----------
  class GB {
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
    v(p, n, uv, c) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(uv[0], uv[1]); this.c.push(c[0], c[1], c[2]); return this.p.length / 3 - 1; }
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      g.setIndex(this.i); g.computeBoundingSphere(); return g;
    }
  }
  function tube(gb, a, b, r0, r1, seg, col) {
    const ax = new V3().subVectors(b, a).normalize();
    const t = Math.abs(ax.y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0);
    const u = new V3().crossVectors(ax, t).normalize(), w = new V3().crossVectors(ax, u);
    const base = gb.p.length / 3, L = a.distanceTo(b);
    for (let k = 0; k <= seg; k++) {
      const ang = k / seg * Math.PI * 2, n = new V3().addScaledVector(u, Math.cos(ang)).addScaledVector(w, Math.sin(ang));
      gb.v(new V3().copy(a).addScaledVector(n, r0), n, [k / seg, 0], col);
      gb.v(new V3().copy(b).addScaledVector(n, r1), n, [k / seg, L], col);
    }
    for (let k = 0; k < seg; k++) { const i = base + k * 2; gb.i.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); }
  }

  // ---------- procedural trees ----------
  const SPECIES = {
    elm: { trunk: 3.2, rad: 0.36, limbs: 3, limbTilt: 0.42, len: 5.6, depth: 3, lenK: 0.7, spread: 0.55, clump: 3.4, droop: 0.25, bark: [0.075, 0.066, 0.056] },
    maple: { trunk: 2.4, rad: 0.27, limbs: 4, limbTilt: 0.75, len: 3.6, depth: 3, lenK: 0.72, spread: 0.7, clump: 2.9, droop: 0.05, bark: [0.085, 0.074, 0.062] },
    locust: { trunk: 2.3, rad: 0.2, limbs: 3, limbTilt: 0.6, len: 3.1, depth: 3, lenK: 0.7, spread: 0.65, clump: 2.2, droop: 0.12, bark: [0.07, 0.06, 0.05] },
  };
  function makeTree(sp, seed, lod) {
    const S = SPECIES[sp], r = rng(seed), wood = new GB(), clumps = [];
    const seg = lod ? 4 : 9;
    const top = new V3((r() - 0.5) * 0.4, S.trunk, (r() - 0.5) * 0.4);
    const flare = new V3(0, 0.45, 0);
    if (!lod) {
      tube(wood, new V3(0, -0.07, 0), flare, S.rad * 1.55, S.rad, seg, S.bark);
      for (let k = 0; k < 5; k++) {
        const theta = k * Math.PI * 0.4;
        tube(wood, flare, new V3(Math.cos(theta) * S.rad * 1.86, -0.04, Math.sin(theta) * S.rad * 1.86), S.rad * 0.7, 0.06, 4, S.bark);
      }
    }
    tube(wood, lod ? new V3(0, -0.2, 0) : new V3(0, 0.4, 0), top, S.rad * 1.04, S.rad * 0.74, seg, S.bark);
    function limb(p, dir, len, rad, depth) {
      const end = new V3().copy(p).addScaledVector(dir, len);
      const origin = new V3().copy(p).addScaledVector(dir, -rad * 0.7);
      if (!lod || depth === S.depth) tube(wood, origin, end, rad, rad * 0.61, lod ? 3 : depth + 3, S.bark);
      if (lod) {
        clumps.push([end, S.clump * 2.35]);
        clumps.push([end.clone().addScaledVector(dir, len * 0.74), S.clump * 2.6]);
        return;
      }
      if (depth <= 1) clumps.push([end, S.clump * (0.9 + r() * 0.42)]);
      if (depth === 0) return;
      const kids = 2;
      for (let k = 0; k < kids; k++) {
        const d = new V3().copy(dir);
        const axis = new V3(r() - 0.5, 0, r() - 0.5).normalize();
        d.applyAxisAngle(axis, S.spread * (0.6 + r() * 0.6));
        d.y = Math.max(-0.18, d.y - S.droop * (S.depth - depth + 1) * 0.45); d.normalize();
        limb(end, d, len * S.lenK * (0.8 + r() * 0.4), rad * 0.56, depth - 1);
      }
    }
    const a0 = r() * Math.PI * 2;
    for (let k = 0; k < S.limbs; k++) {
      const a = a0 + k / S.limbs * Math.PI * 2 + (r() - 0.5) * 0.5;
      const dir = new V3(Math.sin(a) * Math.sin(S.limbTilt), Math.cos(S.limbTilt), Math.cos(a) * Math.sin(S.limbTilt)).normalize();
      limb(top, dir, S.len * (0.85 + r() * 0.3), S.rad * 0.63, S.depth);
    }
    // Normals point out of the crown for soft volume shading.
    const cen = new V3(); clumps.forEach(([p]) => cen.add(p)); cen.multiplyScalar(1 / clumps.length);
    let R = 0.1; clumps.forEach(([p]) => { R = Math.max(R, p.distanceTo(cen)); });
    const leaves = new GB();
    for (const [p, s] of clumps) {
      const out = new V3().subVectors(p, cen), outer = Math.min(1, out.length() / R);
      const nrm = out.normalize().multiplyScalar(0.8).add(new V3(0, 0.45, 0)).normalize();
      const shade = 0.28 + 0.72 * (0.45 * outer + 0.55 * Math.min(1, (p.y - cen.y + R) / (2 * R)));
      const col = [shade * (0.9 + r() * 0.2), shade, shade * (0.85 + r() * 0.2)];
      for (let q = 0; q < (lod || mobile ? 2 : 3); q++) {
        const a = new V3(r() - 0.5, (r() - 0.5) * 0.6, r() - 0.5).normalize();
        const b = new V3().crossVectors(a, new V3(r() - 0.5, r() - 0.5, r() - 0.5).normalize()).normalize();
        const base = leaves.p.length / 3, h = s / 2;
        for (const [sa, sb, uv] of [[-1, -1, [0, 0]], [1, -1, [1, 0]], [1, 1, [1, 1]], [-1, 1, [0, 1]]])
          leaves.v(new V3().copy(p).addScaledVector(a, sa * h).addScaledVector(b, sb * h), nrm, uv, col);
        leaves.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    return { wood: wood.geo(), leaves: leaves.geo(), height: cen.y + R };
  }

  // ---------- Boston gas lamp ----------
  function makeLamp() {
    const parts = [], glass = [];
    const cyl = (r0, r1, h, y, seg = 8) => parts.push(new THREE.CylinderGeometry(r1, r0, h, seg).translate(0, y + h / 2, 0));
    cyl(0.18, 0.15, 0.21, -0.09); cyl(0.13, 0.11, 0.45, 0.12); cyl(0.11, 0.095, 0.08, 0.57);
      cyl(0.085, 0.06, 2.0, 0.65, 12); cyl(0.095, 0.095, 0.06, 1.25); cyl(0.07, 0.07, 0.06, 2.55);
      // Cast base flutes, collars and turned moulding below the lantern.
      for(let j=0;j<10;j++)parts.push(new THREE.CylinderGeometry(.016,.02,.42,5)
        .translate(.117,.343,0).rotateY(j*Math.PI*.2));
      for(const h of [.1,.52,.595,1.26,2.52,2.66]){
        const r=h<.25?.158:h<.62?.129:h<2?.098:.092;
        cyl(r,r,.031,h,12);
      }
    parts.push(new THREE.BoxGeometry(0.62, 0.035, 0.035).translate(0, 2.5, 0));          // ladder rest
    cyl(0.1, 0.13, 0.1, 2.65, 8);
    // tapered square lantern, wider at the top
    const lant = new THREE.CylinderGeometry(0.24, 0.15, 0.55, 4, 1, true).rotateY(Math.PI / 4).translate(0, 3.025, 0);
    glass.push(lant);
    // Each rib follows the precise taper of the glass, from sill to cap.
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2;
      parts.push(new THREE.BoxGeometry(0.026, 0.57, 0.026).rotateZ(-Math.atan2(0.09, 0.55))
        .translate(0.195, 3.025, 0).rotateY(a));
    }
    parts.push(new THREE.CylinderGeometry(0.18, 0.15, 0.04, 4).rotateY(Math.PI / 4).translate(0, 2.75, 0));
    cyl(0.08, 0.045, 0.06, 3.49);
    parts.push(new THREE.CylinderGeometry(0.06, 0.28, 0.2, 4).rotateY(Math.PI / 4).translate(0, 3.4, 0));
    parts.push(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 4).rotateY(Math.PI / 4).translate(0, 3.31, 0));
    parts.push(new THREE.SphereGeometry(0.05, 6, 4).translate(0, 3.55, 0));
    const strip = g => { const n = g.toNonIndexed(); for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; };
    return { iron: BGU.mergeGeometries(parts.map(strip)), glass: BGU.mergeGeometries(glass.map(strip)) };
  }

  // ---------- parked car (sedan / SUV / hatch) ----------
  function makeCar(kind) {
    const suv = kind === 'suv', hatch = kind === 'hatch';
    const l = suv ? 2.39 : hatch ? 2.04 : 2.3, w = suv ? 0.96 : 0.9;
    const belt = suv ? 1.09 : 0.94, roof = suv ? 1.72 : 1.45;
    const front = -l + 1.32, rear = l - (suv || hatch ? 0.18 : 0.74);
    const roofF = front + 0.7, roofR = rear - (suv || hatch ? 0.27 : 0.57);
    const upperW = w * 0.78;
    const shell = [], trim = [];
    const white = [1, 1, 1], glass = [0.022, 0.039, 0.054], black = [0.009, 0.01, 0.012];
    const chrome = [0.38, 0.39, 0.4], brake = [0.42, 0.007, 0.006];
    function part(g, c, out = trim) {
      const n = g.index ? g.toNonIndexed() : g;
      const attr = new Float32Array(n.attributes.position.count * 3);
      for (let i = 0; i < attr.length; i += 3) attr.set(c, i);
      n.setAttribute('color', new THREE.BufferAttribute(attr, 3));
      out.push(n);
    }
    const box = (dx, dy, dz, x, y, z, c, out) => part(new THREE.BoxGeometry(dx, dy, dz).translate(x, y, z), c, out);
    function strip(a, b, c, d, color, out) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(12), 2));
      g.computeVertexNormals();
      part(g, color, out);
    }
    // Rings run from the nose around the passenger side. Narrowed roof, recessed
    // glass and explicit fascias keep the glass and lights clear of the paint.
    const ring = (x, y, f, b, k) => [[x-k,y,f],[x,y,f+k],[x,y,b-k],[x-k,y,b],[-x+k,y,b],[-x,y,b-k],[-x,y,f+k],[-x+k,y,f]];
    const layers = [ring(w-0.07, 0.21, -l+0.05, l-0.05, 0.18), ring(w, 0.45, -l, l, 0.16),
      ring(w, belt-0.16, -l, l, 0.16), ring(w-0.04, belt, -l+0.2, l-0.14, 0.18),
      ring(w-0.06, belt+0.018, front, rear, 0.1), ring(upperW, roof-0.064, roofF, roofR, 0.10),
      ring(upperW-0.09, roof, roofF+0.09, roofR-0.09, 0.11)];
    for (let k = 1; k < layers.length; k++) {
      const a = layers[k-1], b = layers[k];
      for (let i = 0; i < a.length; i++) {
        const j = (i+1) % a.length, gl = k === 5 && i % 2;
        strip(a[i], b[i], b[j], a[j], gl ? glass : white, gl ? trim : shell);
      }
    }
    const top = layers[6];
    for (let i = 1; i < 7; i += 2) strip(top[0], top[i+2], top[i+1], top[i], white, shell);
    for (const s of [-1, 1]) {
      const pillar = (roofF + roofR) / 2;
      strip([s*(w-0.056),belt,pillar-s*0.06], [s*upperW,roof-0.05,pillar-s*0.06],
        [s*upperW,roof-0.05,pillar+s*0.06], [s*(w-0.056),belt,pillar+s*0.06], black);
      box(0.23, 0.115, 0.16, s * (w + 0.032), belt + 0.098, front + 0.28, white, shell);
      box(0.1, 0.12, 0.075, s*(w-0.069), belt+0.041, front+0.28, black);
      box(0.03, 0.13, 2*l-1.1, s*(w - 0.025), 0.29, 0, black);
      for (const z of [pillar-0.14, roofR-0.04]) box(0.026, 0.03, 0.18, s*(w+0.005), belt-0.195, z, chrome);
      for (const z of [-l+0.83, l-0.81]) {
        const tyre = new THREE.CylinderGeometry(0.33, 0.33, 0.23, 14).rotateZ(Math.PI / 2).translate(s*(w-0.089), 0.33, z);
        part(tyre, black);
        part(new THREE.CircleGeometry(0.225, 12).rotateY(s*Math.PI/2).translate(s*(w+0.028), 0.33, z), chrome);
        part(new THREE.CircleGeometry(0.18, 10).rotateY(s*Math.PI/2).translate(s*(w+0.03), 0.33, z), [0.044,0.046,0.048]);
        for (let i = 0; i < 3; i++) {
          part(new THREE.PlaneGeometry(0.36,0.033).rotateZ(i*Math.PI/3).rotateY(s*Math.PI/2).translate(s*(w+0.032), 0.33, z), chrome);
        }
      }
      box(0.37, 0.128, 0.046, s*(w-0.35), belt-0.22, -l, [0.6,0.66,0.68]);
      box(0.39, 0.145, 0.04, s*(w-0.36), belt-0.225, l, brake);
      box(0.27, 0.022, 0.045, s*(w-0.36), belt-0.24, l, [0.58,0.27,0.12]);
    }
    box(0.74, 0.21, 0.035, 0, belt-0.28, -l, black);
    box(1.12, 0.106, 0.08, 0, 0.365, -l, black);
    for (const s of [-1, 1]) {
      box(0.32, 0.15, 0.023, 0, 0.505, s*(l+0.011), [0.65,0.61,0.52]);
      box(0.21, 0.03, 0.024, 0, 0.51, s*(l+0.012), [0.15,0.046,0.035]);
    }
    const paint = BGU.mergeGeometries(shell); paint.deleteAttribute('color');
    return { paint, trim: BGU.mergeGeometries(trim), len: 2*l, width: 2*w };
  }

  // ---------- placement ----------
  const r = rng(opts.seed ?? 4242);
  const treeVariants = ['elm', 'maple', 'locust'].map((sp, i) => opts.district ? {
    near: growTree(THREE, i, false, mobile), far: growTree(THREE, i, true, mobile),
  } : ({
    near: makeTree(sp, i * 101 + 5, 0), far: makeTree(sp, i * 101 + 5, 1),
  }));
  yield;
  const keep = opts.keepClear || [], elevation = opts.elevation || (() => 0);
  const clear = (x, z, pad) => !keep.some(k => Math.hypot(k.x - x, k.z - z) < pad + k.r);
  const trees = [], lamps = [];
  function plant(x, z, rd, generated = false, own = null) {
    const q = own || r;
    if (!clear(x, z, 0.38) || world.submerged?.(x, z)) return;
    if (rd && rd.dist < rd.width * 0.5 + 0.24) return;
    const mall = rd && rd.name === 'Commonwealth Avenue' && rd.dist < 26;
    const tight = rd && (rd.width < 7 || opts.district === 'beacon');
    // A park tree a hero asks for (`own`): an elm or a maple, from its own dice so no street tree's look changes.
    const v = own ? (q() < 0.55 ? 0 : 1) : tight ? (r() < 0.7 ? 2 : 1) : mall ? (r() < 0.85 ? 0 : 1) : (r() < 0.25 ? 0 : r() < 0.6 ? 1 : 2);
    const s = own ? 0.95 + q() * 0.3 : (tight ? 0.8 : 0.85) + r() * (tight ? 0.23 : 0.38);
    const grate=rd&&rd.dist-rd.width*.5>.81&&rd.dist-rd.width*.5<2.18&&!mall;
    const tree = { x, z, y: SY + elevation(x, z), generated, v, grate, rot: q() * Math.PI * 2, s,
      tint: [0.75 + q() * 0.55, 0.85 + q() * 0.32, 0.75 + q() * 0.26] };
    // A mapped tree whose point falls inside a building (a mis-placed OSM node) is dropped; the dice above are already rolled, so every other tree keeps its look.
    if (opts.district === 'backbay' && !generated && world.collide?.(x, z, 0).hit) return;
    trees.push(tree);
    if (world.addObstacle) {
      const o = [], radius = [0.36, 0.27, 0.2][v] * s;
      for (let k = 0; k < 6; k++) o.push([x + Math.cos(k * Math.PI / 3) * radius, z + Math.sin(k * Math.PI / 3) * radius]);
      tree.solid = world.addObstacle(o);
    }
  }
  function lamp(x, z, rd, generated = false) {
    if (!clear(x, z, 0.2) || (rd && rd.dist < rd.width * 0.5 + 0.1)) return;
    const post = { x, z, y: SY + elevation(x, z), generated, rot: rd ? Math.atan2(-rd.dir[1], rd.dir[0]) : r() * Math.PI };
    if (opts.district === 'backbay' && !generated && world.collide?.(x, z, 0).hit) return; // a lamp node inside a building
    lamps.push(post);
    if (world.addObstacle) post.solid = world.addObstacle([[x - 0.15, z - 0.15], [x + 0.15, z - 0.15], [x + 0.15, z + 0.15], [x - 0.15, z + 0.15]]);
  }
  // A hero marked `ghost` takes over some buildings: until everything is planted they still stand here as solids, so the dice fall as they always did.
  const ghosts = (B.ghosts || []).map(f => { const ring = []; for (let i = 0; i < f.length; i += 2) ring.push([f[i], f[i + 1]]); return world.addObstacle(ring); });
  for (let i = 0; i < (B.trees?.length || 0); i += 2) {
    const x = B.trees[i], z = B.trees[i + 1];
    plant(x, z, world.nearestRoadPoint(x, z));
    yield;
  }
  for (let i = 0; i < (B.lamps?.length || 0); i += 2) {
    const x = B.lamps[i], z = B.lamps[i + 1];
    lamp(x, z, world.nearestRoadPoint(x, z));
    yield;
  }
  // District extracts can omit OSM nodes. Fill sparse areas from the kerb
  // geometry, keeping mapped trees and lamps authoritative.
  const streets = world.pieces.filter(p => !p.service && p.name && !p.bridge && p.drawn &&
      /^(residential|unclassified|secondary|tertiary|living_street)$/.test(p.type));
  const span = streets.reduce((sum, p) => sum + p.L, 0);
  const addTrees = trees.length < span / 50, addLamps = lamps.length < span / 90;
  if (addTrees || addLamps) for (const pc of streets) {
    yield;
    const line = pc.drawn;
    for (const side of [-1, 1]) {
      let s = 5 + 5 * r();
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i], len = Math.hypot(b[0]-a[0], b[1]-a[1]);
        if (len < 0.01) continue;
        const dx = (b[0]-a[0])/len, dz = (b[1]-a[1])/len;
        for (; s < len; s += 9 + r()*7) {
          if (i === line.length - 1 && len - s < 4) continue;
          const light = addLamps && (!addTrees || r() < 0.36);
          if (!light && !addTrees) continue;
          const off = side * (pc.w/2 + (light ? 0.57 : 0.88));
          const x = a[0] + dx*s - dz*off, z = a[1] + dz*s + dx*off;
          if (world.collide?.(x, z, light ? 0.65 : 1.05).hit) continue;
          const rd = world.nearestRoadPoint(x, z);
          if (!rd || rd.name !== pc.name) continue;
          if (light) {
            if (!lamps.some(l => (l.x-x)**2 + (l.z-z)**2 < 15*15)) lamp(x, z, rd, true);
          } else if (!trees.some(t => (t.x-x)**2 + (t.z-z)**2 < 8*8)) plant(x, z, rd, true);
        }
        s -= len;
      }
    }
  }
  // Lamp posts standing on bridge decks (overpasses.js): no obstacle, they are far above any street below
  for (const d of world.overpass?.lamps?.() ?? []) lamps.push({ x: d.x, z: d.z, y: elevation(d.x, d.z) + d.h, generated: false, rot: d.rot });
  // parked cars: both kerbs where the carriageway leaves room for the travel lanes
  const NO_PARK_TYPES = new Set(['motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link']);
  const NO_PARK_NAMES = /Storrow|Turnpike|Charlesgate|Mugar|Leverett|Fiedler/;
  const carKinds = ['sedan', 'suv', 'hatch'].map(makeCar);
  const PALETTE = [[0.6, 0.6, 0.59], [0.6, 0.6, 0.59], [0.03, 0.03, 0.035], [0.03, 0.03, 0.035], [0.3, 0.31, 0.33], [0.3, 0.31, 0.33], [0.12, 0.13, 0.14],
    [0.04, 0.07, 0.16], [0.3, 0.025, 0.025], [0.42, 0.41, 0.37], [0.07, 0.1, 0.07], [0.36, 0.26, 0.16]];
  const parked = [], carObstacles = [];   // obstacles kept so setCarsVisible(false) can lift them
  const lean = (x, z) => opts.elevation && new V3(elevation(x - 0.5, z) - elevation(x + 0.5, z), 1, elevation(x, z - 0.5) - elevation(x, z + 0.5)).normalize();
  function block(car) {
    if (!world.addObstacle) return;
    const { x, z, h } = car, K = carKinds[car.kind], fx = Math.sin(h), fz = -Math.cos(h), hx = Math.cos(h), hz = Math.sin(h), hl = K.len / 2, hw = K.width / 2;
    carObstacles.push(car.solid = world.addObstacle([[x + fx * hl + hx * hw, z + fz * hl + hz * hw], [x + fx * hl - hx * hw, z + fz * hl - hz * hw], [x - fx * hl - hx * hw, z - fz * hl - hz * hw], [x - fx * hl + hx * hw, z - fz * hl + hz * hw]]));
  }
  function moveCar(car, x, z) {
    const was = car.solid, up = was?.minH;
    if (was) { was.minH = 99; was.gone = true; }
    Object.assign(car, { x, z, y: elevation(x, z), slope: lean(x, z) });
    block(car);
    if (was) car.solid.minH = up;
  }
  // A parking slot belongs to its own street's kerb lane. Where it falls inside a different street's carriageway
  // (a cross street's lanes, an alley mouth, a junction) the car would sit across traffic, so the slot stays empty.
  const CC = 25, laneIndex = new Map();
  if (opts.district === 'backbay') for (const pc of world.pieces) {
    const line = pc.drawn || pc.line, h = pc.w / 2 + 0.9;
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1];
      for (let cx = Math.floor((Math.min(a[0], b[0]) - h) / CC); cx <= Math.floor((Math.max(a[0], b[0]) + h) / CC); cx++)
        for (let cz = Math.floor((Math.min(a[1], b[1]) - h) / CC); cz <= Math.floor((Math.max(a[1], b[1]) + h) / CC); cz++) {
          const k = cx * 65536 + cz; (laneIndex.get(k) || laneIndex.set(k, []).get(k)).push([pc, a, b, h]);
        }
    }
  }
  const acrossOtherStreet = (x, z, pc) => (laneIndex.get(Math.floor(x / CC) * 65536 + Math.floor(z / CC)) || []).some(([o, a, b, h]) => {
    if (o === pc || (o.name && o.name === pc.name)) return false;
    const abx = b[0] - a[0], abz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * abx + (z - a[1]) * abz) / (abx * abx + abz * abz || 1)));
    return Math.hypot(x - a[0] - abx * t, z - a[1] - abz * t) < h;
  });
  for (const pc of world.pieces) {
    yield;
    if (pc.service || pc.bridge || !pc.name || NO_PARK_TYPES.has(pc.type) || NO_PARK_NAMES.test(pc.name)) continue;
    const lanes = pc.oneway ? 3.4 : 6.4, sides = Math.min(2, Math.floor((pc.w - lanes) / 2.2));
    if (sides <= 0) continue;
    const line = pc.drawn || pc.line;
    let total = 0; const segL = []; for (let i = 0; i < line.length - 1; i++) { const l = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); segL.push(l); total += l; }
    if (total < 19) continue;
    const sideList = sides === 2 ? [1, -1] : [1];
    const lifted = pc.ri !== undefined ? world.overpass?.lift(pc.ri, true) : null;   // stretch of this street now on a bridge deck
    for (const side of sideList) {
      let s = 8 + r() * 3;
      while (s < total - 8) {
        let i = 0, acc = 0; while (i < segL.length - 1 && acc + segL[i] < s) { acc += segL[i]; i++; }
        const t = (s - acc) / (segL[i] || 1), a = line[i], b = line[i + 1];
        const dx = (b[0] - a[0]) / (segL[i] || 1), dz = (b[1] - a[1]) / (segL[i] || 1);
        const rx = -dz, rz = dx, off = side * (pc.w / 2 - 1.12);
        const x = a[0] + (b[0] - a[0]) * t + rx * off, z = a[1] + (b[1] - a[1]) * t + rz * off;
        const kind = Math.floor(r() * carKinds.length), K = carKinds[kind];
        const gap = r() < 0.32;
        if (!gap && clear(x, z, 2.4) && !world.collide?.(x, z, 1.05).hit) {
          const faceFwd = pc.oneway || side === 1;
          const hd = Math.atan2(dx, -dz) + (faceFwd ? 0 : Math.PI);
          const col = PALETTE[Math.floor(r() * PALETTE.length)];
          if ((lifted && lifted(x, z) > world.overpass.ground) || (laneIndex.size && acrossOtherStreet(x, z, pc))) { s += K.len + 1.0 + r() * 1.8; continue; }   // no parking on the deck or across another street (same random draws as before)
          parked.push({ x, z, y: elevation(x, z), slope: lean(x, z), h: hd, kind, col });
          block(parked.at(-1));
        }
        s += K.len + 1.0 + r() * 1.8;
      }
    }
  }

  if (B.lots) {
    const own = rng(4177);
    for (const [x, z, turn, full] of B.lots) {
      const kind = Math.floor(own() * carKinds.length), col = PALETTE[Math.floor(own() * PALETTE.length)], back = own() < .3 ? Math.PI : 0;
      if (!full || (opts.keepClear || []).some(k => Math.hypot(k.x - x, k.z - z) < k.r + 3) || world.collide?.(x, z, 1.05).hit) continue;
      parked.push({ x, z, y: elevation(x, z), slope: lean(x, z), h: turn * Math.PI / 180 + back, kind, col });
      block(parked.at(-1));
    }
    group.add(lotLines(THREE, B.lots));
  }

  yield;
  for (const o of ghosts) o.minH = 99;
  // Trees that heroes ask for (the Prado, Copp's Hill): the same elms and maples, planted last with their own dice.
  { const own = rng(9001); for (let i = 0; i < (B.heroTrees?.length || 0); i += 2) plant(B.heroTrees[i], B.heroTrees[i + 1], null, false, own); }
  const late = [], line = LINE_TREES[opts.district];
  const settle = () => { for (const o of late.splice(0)) o.minH = 0; };
  if (line) {
    const solid = (x, z, radius, n) => { const o = world.addObstacle?.(Array.from({ length: n }, (_, k) => { const a = (k + .5) * 2 * Math.PI / n; return [x + Math.cos(a) * radius, z + Math.sin(a) * radius]; })); if (o) { o.minH = 99; late.push(o); } return o; };
    for (const [x, z, v, s, rot, ...tint] of line.trees) {
      const rd = world.nearestRoadPoint(x, z), verge = rd.dist - rd.width * .5;
      trees.push({ x, z, y: SY + elevation(x, z), generated: true, v, grate: verge > .81 && verge < 2.18, rot, s, tint, solid: solid(x, z, [.36, .27, .2][v] * s, 6) });
    }
    for (const [x, z, rot] of line.lamps) lamps.push({ x, z, y: SY + elevation(x, z), generated: true, rot, solid: solid(x, z, .2, 4) });
  }

  // ---------- instanced meshes ----------
  yield;
  const WHITE = new THREE.Color(1, 1, 1);
  const mk = (geo, mat, n, shadow = true, tinted = false) => {
    soften(mat);
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, n)); m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = true;
    if (tinted) m.setColorAt(0, WHITE);
    m.count = 0; group.add(m); return m;
  };
  const perVar = treeVariants.map((_, v) => trees.filter(t => t.v === v).length);
  const treeMesh = treeVariants.map((tv, v) => ({
    nearWood: mk(tv.near.wood, M.bark, perVar[v]), nearLeaf: mk(tv.near.leaves, M.leaves, perVar[v]),
    farWood: mk(tv.far.wood, M.bark, perVar[v], false), farLeaf: mk(tv.far.leaves, M.leaves, perVar[v], false, true),
  }));
  treeMesh.forEach(tm => { tm.nearLeaf.setColorAt(0, WHITE); });
  // Far trees cast only into the wide shadow map (js/light.js). The sharp one around you has the near trees.
  for (const tm of treeMesh) for (const m of [tm.farWood, tm.farLeaf]) {
    let n = 0;
    m.castShadow = true;
    m.onBeforeShadow = (r, o, c, sc) => { n = m.count; if (!sc.userData.wide) m.count = 0; };
    m.onAfterShadow = () => { m.count = n; };
  }
  // Cast iron grate made from concentric bands and radial ribs. Instantiate
  // only at trees on the paved verge, and follow Beacon Hill's local slope.
  const bars=[];
  for(const r of [.36,.49,.64,.74])bars.push(new THREE.RingGeometry(r,r+.035,36).rotateX(-Math.PI/2).translate(0,.016,0));
  for(let i=0;i<32;i++)bars.push(new THREE.BoxGeometry(.395,.016,.022).translate(.561,.01,0).rotateY(Math.PI*i/16));
  const grates=mk(BGU.mergeGeometries(bars),M.iron,trees.filter(t=>t.grate).length,false);
  grates.name='Sidewalk tree grates';
  for(const part of bars)part.dispose();
  for(const t of trees)if(t.grate){
    const normal=new V3(elevation(t.x-.5,t.z)-elevation(t.x+.5,t.z),1,
      elevation(t.x,t.z-.5)-elevation(t.x,t.z+.5)).normalize();
    t.grate=new THREE.Matrix4().compose(new V3(t.x,t.y,t.z),
      new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),normal),new V3(1,1,1));
  }
  const lampGeo = makeLamp();
  const lampIron = mk(lampGeo.iron, M.iron, lamps.length), lampGlass = mk(lampGeo.glass, M.lampGlass, lamps.length, false);
  // By night each lantern gets a soft additive glow that always faces the viewer (the ground pool is baked: js/materials.js).
  const haloMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uGain: { value: 1 }, uEye: eyeUniform },
    vertexShader: REACH_V + 'varying vec2 vUv; void main(){ vUv=uv; vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,3.1,0.,1.); c.xy+=position.xy*3.4*(1.-reachOf(instanceMatrix[3].xz).y); gl_Position=projectionMatrix*c; }',
    fragmentShader: 'uniform float uGain; varying vec2 vUv; void main(){ float d=length(vUv-.5)*2.; float g=exp(-d*d*14.)*.9+exp(-d*d*4.5)*.14; float e=clamp(1.-d,0.,1.); gl_FragColor=vec4(vec3(1.,.66,.34)*g*uGain*e*e,1.); }',
  });
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), haloMat, Math.max(1, lamps.length));
  halos.frustumCulled = false; halos.count = 0; halos.renderOrder = 4; halos.name = 'Lamp glow'; group.add(halos);
  let night = 0;
  const carMesh = carKinds.map((K, k) => {
    const n = parked.filter(p => p.kind === k).length;
    return { paint: mk(K.paint, M.paint, n, true, true), trim: mk(K.trim, M.carTrim, n, !mobile) };
  });
  for (const cm of carMesh) cm.paint.name = cm.trim.name = 'Parked cars';
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new V3(), pos = new V3(), UPV = new V3(0, 1, 0), colr = new THREE.Color();

  const tilt = new THREE.Quaternion();
  const stats = { trees: trees.length, lamps: lamps.length, parked: parked.length,
    generatedTrees: trees.filter(t => t.generated).length, generatedLamps: lamps.filter(t => t.generated).length,
    nearTrees: 0, farTrees: 0, cars: 0, lampsShown: 0 };
  let carsVisible = true, lastView = null;
  yield;
  const lawns=opts.district ? plantLawns(world,mobile) : null;
  yield;
  const base = [NEAR_TREE, FAR_TREE, NEAR_LAMP, NEAR_CAR];
  let reachNow = 1, reachTo = 1, treeEnd = FAR_TREE, bandsFor = '';
  const spread = k => { reachNow = k; [NEAR_TREE, FAR_TREE, NEAR_LAMP, NEAR_CAR] = base.map((d, i) => d*(i ? k : Math.min(k, 1.15))); };
  // `now`: at once (a district built aside). Otherwise the reach grows over about half a second, so nothing jumps as you get in the car.
  const setReach = (k, now) => { reachTo = k; if (now) spread(k); };
  function bands() {
    const key = NEAR_TREE + ',' + treeEnd + ',' + NEAR_LAMP;
    if (key === bandsFor) return;
    bandsFor = key;
    for (const tm of treeMesh) {
      for (const m of [tm.nearWood, tm.nearLeaf]) reach(m.geometry, 0, 1, NEAR_TREE, SWAP);
      for (const m of [tm.farWood, tm.farLeaf]) reach(m.geometry, NEAR_TREE, SWAP, treeEnd, treeEnd*.2);
    }
    for (const m of [lampIron, lampGlass, halos]) reach(m.geometry, 0, 1, NEAR_LAMP, NEAR_LAMP*.28);
    for (const c of carMesh) for (const m of [c.paint, c.trim]) reach(m.geometry, 0, 1, NEAR_CAR, NEAR_CAR*.25);
  }
  const SWAP = mobile ? 11 : 16;   // metres over which the near and far tree trade places
  // above: metres of the eye over the ground. Distances are measured to the eye, so rising thins things out the way driving away does.
  function update(x, z, force = false, overview = false, camera, above = 0) {
    lastView = [x, z, true, overview, camera, above];
    settle();
    if (reachNow !== reachTo) { spread(Math.abs(reachTo - reachNow) < .03 ? reachTo : reachNow + Math.sign(reachTo - reachNow)*.025); force = true; }
    const end = Math.round(treesTo(mobile, reachNow, above, overview)/4)*4;
    if (end !== treeEnd) { treeEnd = end; force = true; }
    bands();
    watch(x, above, z);
    lawns?.(x,z,overview);
    if (!view.refresh(x, z, force, overview, camera)) return false;
    const batches = group.children.filter(m => m.isInstancedMesh);
    for (let i = 0; i < batches.length; i++) batches[i].count = 0;
    stats.nearTrees = stats.farTrees = stats.cars = 0;
    const far = treeEnd, up2 = above*above, slack = overview ? 13 : 4;   // the lists are made again every few metres, so they reach a little past the bands
    const nearTo = (NEAR_TREE + slack)**2, farFrom = Math.max(0, NEAR_TREE - SWAP - slack)**2, lampTo = (NEAR_LAMP + slack)**2, carTo = (NEAR_CAR + slack)**2;
    for (let i = 0; i < trees.length; i++) {
      const t = trees[i], d2 = (t.x-x)**2 + (t.z-z)**2;
      if (d2 + up2 > (far + slack)**2 || !view.visible(t, d2, 21)) continue;
      const tm = treeMesh[t.v], near = d2 + up2 < nearTo;
      if(near&&t.grate&&d2<(mobile?625:1600))grates.setMatrixAt(grates.count++,t.grate);
      q.setFromAxisAngle(UPV, t.rot); sc.setScalar(t.s); pos.set(t.x, t.y, t.z); mtx.compose(pos, q, sc);
      colr.setRGB(t.tint[0], t.tint[1], t.tint[2]);
      if (near) { tm.nearWood.setMatrixAt(tm.nearWood.count++, mtx); tm.nearLeaf.setMatrixAt(tm.nearLeaf.count, mtx); tm.nearLeaf.setColorAt(tm.nearLeaf.count++, colr); stats.nearTrees++; }
      if (d2 + up2 > farFrom) { tm.farWood.setMatrixAt(tm.farWood.count++, mtx); tm.farLeaf.setMatrixAt(tm.farLeaf.count, mtx); tm.farLeaf.setColorAt(tm.farLeaf.count++, colr); stats.farTrees++; }
    }
    if (up2 < lampTo) for (let i = 0; i < lamps.length; i++) {
      const l = lamps[i], d2 = (l.x-x)**2 + (l.z-z)**2;
      if (d2 + up2 > lampTo || !view.visible(l, d2, 4)) continue;
      q.setFromAxisAngle(UPV, l.rot); sc.setScalar(1); pos.set(l.x, l.y, l.z); mtx.compose(pos, q, sc);
      lampIron.setMatrixAt(lampIron.count++, mtx); lampGlass.setMatrixAt(lampGlass.count++, mtx);
      if (night > .02) halos.setMatrixAt(halos.count++, mtx);
    }
    stats.lampsShown = lampIron.count;
    if (up2 < carTo && carsVisible) for (let i = 0; i < parked.length; i++) {
      const p = parked[i], d2 = p.gone ? Infinity : (p.x-x)**2 + (p.z-z)**2;
      if (d2 + up2 > carTo || !view.visible(p, d2, 3)) continue;
      const cm = carMesh[p.kind];
      q.setFromAxisAngle(UPV, -p.h);
      if (p.slope) q.premultiply(tilt.setFromUnitVectors(UPV, p.slope));
      sc.set(1, p.flat || 1, 1); pos.set(p.x, p.y, p.z); mtx.compose(pos, q, sc);
      cm.paint.setMatrixAt(cm.paint.count, mtx); cm.paint.setColorAt(cm.paint.count++, colr.setRGB(p.col[0], p.col[1], p.col[2]));
      cm.trim.setMatrixAt(cm.trim.count++, mtx);
      stats.cars++;
    }
    for (let i = 0; i < batches.length; i++) uploadInstances(batches[i]);
    return true;
  }
  // Street cars on / off: hide the parked cars and lift their collision above both the car and the walker
  // (world.collide and world.moveWalker skip obstacles that start overhead).
  function setCarsVisible(on) {
    carsVisible = on;
    for (const o of carObstacles) o.minH = on && !o.gone ? 0 : 99;
    if (lastView) update(...lastView);
  }
  onTod('lamps:' + (opts.district || 'sim'), cur => {
    night = cur.night;
    M.lampGlass.emissiveIntensity = (opts.lampGlow ?? 0.6) + 7 * cur.night;
    haloMat.uniforms.uGain.value = .75 * cur.night;
    if (lastView) update(...lastView);
  });
  // Original stoops kept their places in the collision grid through the last tree, lamp and car.
  for (const o of world.shopObstacles || []) o.minH = 99;
  for (const o of world.shopBays || []) world.addObstacle(o);
  const narrow = opts.district ? yield* narrowSteps(THREE, BGU, world, B, opts) : null;
  return { settle, group, update, setReach, get reach() { return reachNow; }, stats, parked, trees, lamps, materials: M, setCarsVisible, moveCar, narrow };
}

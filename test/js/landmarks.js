import { chapels, southTrim, arlingtonStreet } from './chapels.js';
import { OLD_SOUTH_PORCH, oldSouthMass, oldSouthPart, oldSouthPiers, oldSouthTrim } from './oldsouth.js';
import { buildCivic } from './civic.js';
import { sculpt } from './relief.js';
import { detailTrinity } from './trinity.js';
import { buildLibrary } from './library.js';
import { finish } from './steps.js';
// Back Bay landmarks: hand-checked massing for the skyline and Copley Square buildings.
// Data (OSM footprints + researched heights/colours) lives in landmarks-data.js; facts and sources in _landmarks/LANDMARKS.md.
// stripLandmarks(BACKBAY)  : call BEFORE createWorld. Removes the generic OSM records inside each landmark outline,
//                            so world.js / buildings.js do not also build them (no rowhouse stoops on Trinity, etc).
// createLandmarks(THREE, world) -> { group, stats } : call after createWorld. Builds the landmark meshes and their collision walls.
import { applySurface, SURF } from './surfaces.js';
import { onTod } from './night.js';
import { LANDMARKS } from './landmarks-data.js';
import { citgoSign } from './citgo.js';

const SY = 0.15; // sidewalk level (world.js)
const LIBRARY = 'boston-public-library-mckim';   // drawn by library.js; only its footprints are used here
const inside = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

export function stripLandmarks(B) {
  const before = B.buildings.length, removed = [];
  // Trinity's boundary is split into consecutive open chains. A point test
  // against the individual chains cuts straight through the nave.
  const outlines = LANDMARKS.flatMap(l => l.slug==='trinity-church' ? [l.outline.flat()] : l.outline);
  // The two L-shaped buttresses have their mean vertex outside the
  // building. Match their shared boundary nodes at the map's 10 cm precision.
  const trinityNodes=LANDMARKS.find(l=>l.slug==='trinity-church').outline.flat();
  B.buildings = B.buildings.filter(b => {
    const f = b[8]; let x = 0, z = 0, n = 0;
    for (let i = 0; i < f.length - 2; i += 2) { x += f[i]; z += f[i + 1]; n++; }
    const c = [x / n, z / n];
    let hit = outlines.some(r => inside(c, r));
    if(!hit&&b[7]&&Math.abs(c[0]-185)<36&&Math.abs(c[1]-70)<35){
      let shared=0;
      for(let i=0;i<f.length-2;i+=2){
        if(trinityNodes.some(([x,z])=>Math.hypot(x-f[i],z-f[i+1])<.1))shared++;
      }
      hit=shared>=3;
    }
    if (hit) removed.push(b);
    return !hit;
  });
  return { before, removed: removed.length, removedRecords: removed };
}

export function createLandmarks(THREE, world, opts = {}) { return finish(landmarkSteps(THREE, world, opts)); }
// The same, a piece at a time (js/steps.js).
export function* landmarkSteps(THREE, world, opts = {}) {
  const lin = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };   // sRGB hex -> linear (ColorManagement)
  class GB {
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.s = []; this.i = []; }
    v(x, y, z, n, u, v, col, s = 0) { this.p.push(x, y, z); this.n.push(n[0], n[1], n[2]); this.u.push(u, v); this.c.push(col[0], col[1], col[2]); this.s.push(s); return this.p.length / 3 - 1; }
    tri(a, b, c, n) {
      const P = this.p, ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
      const e1 = [P[b * 3] - ax, P[b * 3 + 1] - ay, P[b * 3 + 2] - az], e2 = [P[c * 3] - ax, P[c * 3 + 1] - ay, P[c * 3 + 2] - az];
      const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] >= 0) this.i.push(a, b, c); else this.i.push(a, c, b);
    }
    // planar polygon with auto normal + world-metre UVs
    poly(P, col, s = 0, nrm = null) {
      let n = nrm;
      if (!n) { const a = P[0], b = P[1], c = P[2]; const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l); }
      const up = Math.abs(n[1]) > 0.7, tx = -n[2], tz = n[0], tl = Math.hypot(tx, tz) || 1;
      const idx = P.map(p => this.v(p[0], p[1], p[2], n, up ? p[0] : (p[0] * tx + p[2] * tz) / tl, up ? p[2] : p[1], col, s));
      for (let k = 1; k < idx.length - 1; k++) this.tri(idx[0], idx[k], idx[k + 1], n);
    }
    get empty() { return this.i.length === 0; }
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      g.setAttribute('surf', new THREE.Float32BufferAttribute(this.s, 1));
      g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
      g.computeBoundingSphere(); this.p = this.n = this.u = this.c = this.s = this.i = null; return g;
    }
  }
  // ---------- materials ----------
  const body = applySurface(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }), 'attr');
  const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.55 });
  const dark = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.5, envMapIntensity: 0.9 });
  const glassCache = new Map();
  function glassMat(grid, darkGrid) {        // curtain wall: pane colour x mullion grid; grid = [pane width, pane height] m
    const k = grid.join('x') + (darkGrid ? 'd' : '');
    if (glassCache.has(k)) return glassCache.get(k);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64);
    if (darkGrid) { g.fillStyle = '#5a6068'; g.fillRect(0, 34, 64, 30); g.fillStyle = '#e6e2d8'; g.fillRect(0, 0, 4, 64); }   // Pru: light spandrel band + dark glass band
    else { g.fillStyle = '#9aa4ae'; g.fillRect(0, 0, 3, 64); g.fillRect(0, 0, 64, 2); }                                     // thin mullions
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / grid[0], 1 / grid[1]); t.anisotropy = 8;
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: t, roughness: darkGrid ? 0.3 : 0.06, metalness: darkGrid ? 0.35 : 0.85, envMapIntensity: darkGrid ? 0.8 : 1.3 });
    // A subtle per-pane change in normal breaks the continuous mirror.
    // Fine mullions and reflected silhouettes fade to their mean at distance.
    m.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        vec2 pane = floor(vMapUv);
        float tint = fract(sin(dot(pane,vec2(46.27,15.91)))*1532.72);
        float sharp = 1.-smoothstep(.22,.92,length(fwidth(vMapUv)));
        normal.xy += sharp * vec2(.013,-.009)*(tint-.5);
        normal = normalize(normal);
        diffuseColor.rgb *= 1.+sharp*(tint-.5)*.26;
      `).replace('#include <opaque_fragment>', `
        vec3 rd = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        vec2 street = vec2(atan(rd.z,rd.x)*14.,0.);
        float edge = .018+.137*fract(sin(dot(floor(street),vec2(9.7,7.3)))*87.5);
        float reflected = 1.0 - smoothstep(edge-.009,edge+.009,rd.y);
        vec2 reflectionCell=fract(vec2(street.x*7.,rd.y*62.));
        float reflectedWindows=step(.4,reflectionCell.x)*step(.36,reflectionCell.y);
        outgoingLight *= mix(1.,.47+.15*reflectedWindows,reflected);
        float cloud=sin(rd.z*26.+rd.y*38.)*.046+sin(rd.z*42.-rd.y*71.)*.019;
        outgoingLight*=1.+cloud;
        outgoingLight += vec3(.065,.11,.155)*(1.-reflected)*pow(1.-abs(rd.y),2.);
        #include <opaque_fragment>
      `);
    };
    glassCache.set(k, m); return m;
  }
  const groups = new Map();      // material -> GB
  const gbFor = m => { if (!groups.has(m)) groups.set(m, new GB()); return groups.get(m); };
  const surfOf = p => p.surf ?? (p.mat === 'stone' ? SURF.ASHLAR : 0);
  const roofSurf = m => m === 'slate' ? SURF.SLATE : m === 'tile' ? SURF.SLATE : m === 'stone' ? SURF.ASHLAR : 0;

  // ---------- footprint helpers ----------
  const open = r => (r.length > 2 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]) ? r.slice(0, -1) : r;
  const areaS = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const centroid = r => { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [x / r.length, z / r.length]; };
  function obb(r) {               // minimum-area oriented box: centre, long axis u, short axis v, half sizes a >= b
    let best = null;
    for (let i = 0; i < r.length; i++) {
      const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.3) continue;
      const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], v = [-u[1], u[0]];
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const s of r) { const du = s[0] * u[0] + s[1] * u[1], dv = s[0] * v[0] + s[1] * v[1]; a0 = Math.min(a0, du); a1 = Math.max(a1, du); b0 = Math.min(b0, dv); b1 = Math.max(b1, dv); }
      const ar = (a1 - a0) * (b1 - b0);
      if (!best || ar < best.ar) best = { ar, u, v, a0, a1, b0, b1 };
    }
    let { u, v, a0, a1, b0, b1 } = best;
    if (b1 - b0 > a1 - a0) { [u, v] = [v, [-u[0], -u[1]]]; [a0, a1, b0, b1] = [b0, b1, -a1, -a0]; }
    const cu = (a0 + a1) / 2, cv = (b0 + b1) / 2;
    return { c: [u[0] * cu + v[0] * cv, u[1] * cu + v[1] * cv], u, v, a: (a1 - a0) / 2, b: (b1 - b0) / 2 };
  }
  const at = (o, s, t) => [o.c[0] + o.u[0] * s + o.v[0] * t, o.c[1] + o.u[1] * s + o.v[1] * t];

  // ---------- one OSM part: walls + roof shape ----------
  function emitPart(p, lm) {
    const r = open(p.ring); if (r.length < 3) return;
    const ccw = areaS(r) > 0;
    const wallCol = lin(p.wall || '#999999'), roofCol = lin(p.roofColour || p.wall || '#777777');
    const wm = p.mat === 'glass' ? glassMat(p.grid || [1.5, 3.6], p.gridDark) : p.mat === 'metal' ? metal : body;
    const roofM = p.roofMat ? body : (p.mat === 'glass' ? body : wm === metal ? metal : body);
    const g = gbFor(wm), gr = gbFor(roofM);
    const shaped = p.roof && p.roof !== 'flat';
    const o = obb(r);
    // The transept ridges run back into the crossing along the short axis.
    if(p.crossRidge) {
      const {u,v,a,b}=o;
      Object.assign(o,{u:v,v:[-u[0],-u[1]],a:b,b:a});
    }
    let rh = p.roofH ?? (p.roof === 'dome' || p.roof === 'round' ? o.b : shaped ? Math.min(o.b * 0.8, 8) : 0);
    if (!shaped) rh = 0;
    const y0 = SY + (p.minH || 0), yTop = SY + p.h, y1 = Math.max(y0 + 0.5, yTop - rh);
    const ws = surfOf(p), rs = p.roofMat ? roofSurf(p.roofMat) : ws;
    for (let i = 0; i < r.length; i++) {            // walls
      const a = r[i], b = r[(i + 1) % r.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.02) continue;
      const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), out = ccw ? [d[1] / l, 0, -d[0] / l] : [-d[1] / l, 0, d[0] / l];
      g.poly([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], wallCol, ws, out);
    }
    // cap (flat roof, or the base the roof shape sits on)
    const v2 = r.map(q => new THREE.Vector2(q[0], q[1]));
    const capCol = shaped ? roofCol : (p.mat === 'glass' ? lin('#6d7277') : roofCol.map(c => c * 0.8));
    const idx = r.map(q => gr.v(q[0], y1, q[1], [0, 1, 0], q[0], q[1], capCol, shaped ? rs : 0));
    for (const t of THREE.ShapeUtils.triangulateShape(v2, [])) gr.tri(idx[t[0]], idx[t[1]], idx[t[2]], [0, 1, 0]);
    if (!shaped) return;
    const yR = y1 + rh;
    if (p.roof === 'pyramidal') {
      // Boundary nodes are not necessarily spaced evenly around a roof.
      const c = lm.slug==='trinity-church' ? o.c : centroid(r);
      for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; gr.poly([[a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], yR, c[1]]], roofCol, rs); fixUp(gr); }
    } else if (p.roof === 'dome' || p.roof === 'round') {
      dome(gr, o.c[0], o.c[1], o.a, o.b, o.u, y1, rh, roofCol, rs, 24, 8);
    } else if (p.roof === 'gabled' || p.roof === 'hipped') {
      const k = p.roof === 'hipped' ? Math.max(0, o.a - o.b) : o.a;
      const A = at(o, -o.a, -o.b), Bq = at(o, o.a, -o.b), Cq = at(o, o.a, o.b), Dq = at(o, -o.a, o.b), R0 = at(o, -k, 0), R1 = at(o, k, 0);
      const P3 = (q, y) => [q[0], y, q[1]];
      gr.poly([P3(A, y1), P3(Bq, y1), P3(R1, yR), P3(R0, yR)], roofCol, rs); fixUp(gr);
      gr.poly([P3(Cq, y1), P3(Dq, y1), P3(R0, yR), P3(R1, yR)], roofCol, rs); fixUp(gr);
      const endCol = p.roof === 'gabled' ? wallCol : roofCol, endS = p.roof === 'gabled' ? ws : rs, eg = p.roof === 'gabled' ? g : gr;
      eg.poly([P3(Dq, y1), P3(A, y1), P3(R0, yR)], endCol, endS); fixOut(eg, o, -1);
      eg.poly([P3(Bq, y1), P3(Cq, y1), P3(R1, yR)], endCol, endS); fixOut(eg, o, 1);
    } else if (p.roof === 'skillion') {
      const A = at(o, -o.a, -o.b), Bq = at(o, o.a, -o.b), Cq = at(o, o.a, o.b), Dq = at(o, -o.a, o.b);
      gr.poly([[A[0], y1, A[1]], [Bq[0], y1, Bq[1]], [Cq[0], yR, Cq[1]], [Dq[0], yR, Dq[1]]], roofCol, rs); fixUp(gr);
      g.poly([[Bq[0], y1, Bq[1]], [Cq[0], y1, Cq[1]], [Cq[0], yR, Cq[1]]], wallCol, ws);
      g.poly([[Dq[0], y1, Dq[1]], [A[0], y1, A[1]], [Dq[0], yR, Dq[1]]], wallCol, ws);
      g.poly([[Cq[0], y1, Cq[1]], [Dq[0], y1, Dq[1]], [Dq[0], yR, Dq[1]], [Cq[0], yR, Cq[1]]], wallCol, ws);
    }
  }
  // flip the last polygon so its normal points up / outward (poly() derives normals from winding)
  function lastN(gb, count) { return gb.n.slice(gb.n.length - count * 3); }
  function fixUp(gb) { const k = gb.n.length - 3; if (gb.n[k + 1] < 0) flipLast(gb); }
  function fixOut(gb, o, sgn) { const k = gb.n.length - 3; if ((gb.n[k] * o.u[0] + gb.n[k + 2] * o.u[1]) * sgn < 0) flipLast(gb); }
  function flipLast(gb) {     // last emitted triangle(s) of one poly: flip normals and winding
    // find vertices sharing the last normal block (poly emits contiguous verts)
    let n = 0; const L = gb.n.length / 3, nx = gb.n[(L - 1) * 3], ny = gb.n[(L - 1) * 3 + 1], nz = gb.n[(L - 1) * 3 + 2];
    while (n < L && gb.n[(L - 1 - n) * 3] === nx && gb.n[(L - 1 - n) * 3 + 1] === ny && gb.n[(L - 1 - n) * 3 + 2] === nz) n++;
    for (let j = L - n; j < L; j++) { gb.n[j * 3] *= -1; gb.n[j * 3 + 1] *= -1; gb.n[j * 3 + 2] *= -1; }
    const first = L - n; for (let t = gb.i.length - 3; t >= 0 && gb.i[t] >= first; t -= 3) { const tmp = gb.i[t + 1]; gb.i[t + 1] = gb.i[t + 2]; gb.i[t + 2] = tmp; }
  }
  function dome(gb, cx, cz, ra, rb, u, y, h, col, s, seg = 24, rings = 8) {
    const v = [-u[1], u[0]], rows = [];
    for (let j = 0; j <= rings; j++) {
      const ph = (j / rings) * Math.PI / 2, cr = Math.cos(ph), sy = Math.sin(ph), row = [];
      for (let i = 0; i <= seg; i++) {
        const th = (i / seg) * Math.PI * 2, ca = Math.cos(th) * ra * cr, sb = Math.sin(th) * rb * cr;
        const x = cx + u[0] * ca + v[0] * sb, z = cz + u[1] * ca + v[1] * sb, yy = y + sy * h;
        let n = [(x - cx) / (ra * ra || 1), (yy - y) / (h * h || 1), (z - cz) / (rb * rb || 1)]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l);
        row.push(gb.v(x, yy, z, n, th * ra, ph * h, col, s));
      }
      rows.push(row);
    }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a = rows[j][i], b = rows[j][i + 1], c = rows[j + 1][i + 1], d = rows[j + 1][i];
      const P = gb.p, mx = (P[a * 3] + P[c * 3]) / 2 - cx, my = 1, mz = (P[a * 3 + 2] + P[c * 3 + 2]) / 2 - cz;
      gb.tri(a, b, c, [mx, my * 0.2, mz]); gb.tri(a, c, d, [mx, my * 0.2, mz]);
    }
  }
  function cyl(gb, x, z, r0, r1, y0, y1, col, seg = 12, s = 0, cap = true) {
    for (let i = 0; i < seg; i++) {
      const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
      const P = (a, r, y) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
      gb.poly([P(a0, r0, y0), P(a1, r0, y0), P(a1, r1, y1), P(a0, r1, y1)], col, s, [Math.cos((a0 + a1) / 2), 0.1, Math.sin((a0 + a1) / 2)]);
      if (cap && r1 > 0.01) gb.poly([P(a0, r1, y1), P(a1, r1, y1), [x, y1, z]], col, s, [0, 1, 0]);
    }
  }
  function boxAt(gb, x, z, w, y0, y1, col, s = 0, rot = 0) {
    const c = Math.cos(rot), sn = Math.sin(rot), h = w / 2;
    const Q = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => [x + a * c - b * sn, z + a * sn + b * c]);
    for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4], mx = (a[0] + b[0]) / 2 - x, mz = (a[1] + b[1]) / 2 - z, l = Math.hypot(mx, mz);
      gb.poly([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], col, s, [mx / l, 0, mz / l]); }
    gb.poly(Q.map(q => [q[0], y1, q[1]]), col, s, [0, 1, 0]);
  }
  // decorative horizontal string courses around chosen parts
  function bands(lm, f) {
    const sel = f.parts === 'all' ? lm.parts : f.parts === 'mck' ? lm.parts.filter(p => Math.max(...p.ring.map(q => q[0])) > -55) : f._parts;
    const col = lin(f.colour), g = gbFor(body);
    for (const p of sel) {
      const r = open(p.ring), ccw = areaS(r) > 0;
      for (const yb of f.ys) { if (yb > p.h - 0.5 || yb < (p.minH || 0)) continue;
        for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); if (l < 0.5) continue;
          const o = ccw ? [d[1] / l, -d[0] / l] : [-d[1] / l, d[0] / l], e = f.depth, A = [a[0] + o[0] * e, a[1] + o[1] * e], Bq = [b[0] + o[0] * e, b[1] + o[1] * e];
          g.poly([[A[0], SY + yb, A[1]], [Bq[0], SY + yb, Bq[1]], [Bq[0], SY + yb + f.h, Bq[1]], [A[0], SY + yb + f.h, A[1]]], col, SURF.ASHLAR, [o[0], 0, o[1]]);
          g.poly([[A[0], SY + yb + f.h, A[1]], [Bq[0], SY + yb + f.h, Bq[1]], [b[0], SY + yb + f.h, b[1]], [a[0], SY + yb + f.h, a[1]]], col, SURF.ASHLAR, [0, 1, 0]); } }
    }
  }
  // window openings (dark glass decals 6 cm proud of the wall) on long outer walls
  function windows(lm, f) {
    const g = gbFor(dark), col = lin(f.colour);
    const outer = lm.outline.map(open);
    for (const p of lm.parts) {
      if (Math.max(...p.ring.map(q => q[0])) < f.minX || p.h < 8) continue;
      const r = open(p.ring), ccw = areaS(r) > 0;
      for (let i = 0; i < r.length; i++) {
        const a = r[i], b = r[(i + 1) % r.length], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); if (l < f.minLen) continue;
        const o = ccw ? [d[1] / l, -d[0] / l] : [-d[1] / l, d[0] / l], ud = [d[0] / l, d[1] / l];
        if (lm.slug === 'fairmont-copley-plaza' && o[1] < -.9) continue;
        const mid = [(a[0] + b[0]) / 2 + o[0] * 1.5, (a[1] + b[1]) / 2 + o[1] * 1.5];
        if (outer.some(R => inside(mid, R)) || lm.parts.some(q => q !== p && q.h >= 8 && inside(mid, open(q.ring)))) continue;   // interior wall
        for (const row of f.rows) {
          if (row.y1 > p.h - (p.roofH || 0) - 0.3) continue;
          const n = Math.floor((l - row.spacing * 0.5) / row.spacing); if (n < 1) continue;
          const start = (l - (n - 1) * row.spacing) / 2;
          for (let k = 0; k < n; k++) {
            const s = start + k * row.spacing, P = (du, y) => [a[0] + ud[0] * (s + du) + o[0] * 0.06, SY + y, a[1] + ud[1] * (s + du) + o[1] * 0.06];
            const w = row.w / 2, top = row.arch ? row.y1 - w : row.y1;
            g.poly([P(-w, row.y0), P(w, row.y0), P(w, top), P(-w, top)], col, 0, [o[0], 0, o[1]]);
            if (row.arch) { const pts = [P(0, top)]; for (let j = 0; j <= 8; j++) { const t = Math.PI * j / 8; pts.push(P(Math.cos(t) * w, top + Math.sin(t) * w)); }
              g.poly(pts, col, 0, [o[0], 0, o[1]]); }
          }
        }
      }
    }
  }
  const extra = [];
  function features(lm) {
    for (const f of lm.features) {
      if (f.type === 'bands') { f._parts = Array.isArray(f.parts) ? lm.parts.filter((p, i) => f.parts.includes(lm._ids[i])) : null; bands(lm, f); }
      else if (f.type === 'windows') windows(lm, f);
      else if (f.type === 'turrets') { const g = gbFor(body); for (const [x, z] of f.pts) { cyl(g, x, z, f.r, f.r, SY + f.y0, SY + f.y1, lin(f.wall), 10, SURF.ASHLAR, false); cyl(g, x, z, f.r * 1.15, 0.02, SY + f.y1, SY + f.y1 + f.coneH, lin(f.roofColour), 10, SURF.SLATE); } }
      else if (f.type === 'mast') cyl(gbFor(metal), f.x, f.z, f.r0, f.r1, SY + f.y0, SY + f.y1, lin(f.colour), 8);
      else if (f.type === 'beacon') {
        const lamp = new THREE.MeshStandardMaterial({ color: 0x0b1a40, emissive: new THREE.Color(f.colour), emissiveIntensity: 2.2, roughness: 0.4 });
        onTod('beacon-' + f.x + ',' + f.z, cur => { lamp.emissiveIntensity = 2.2 + 3 * cur.night; });
        const m = new THREE.Mesh(new THREE.CylinderGeometry(f.r, f.r, f.y1 - f.y0, 12), lamp);
        m.position.set(f.x, SY + (f.y0 + f.y1) / 2, f.z); m.name = 'lm-beacon'; extra.push(m);
      }
      else if (f.type === 'ribdome') {
        const g = gbFor(metal), col = lin(f.colour), h = f.y1 - f.y0;
        for (let i = 0; i < f.ribs; i++) { const th = i / f.ribs * Math.PI * 2; let prev = null;
          for (let j = 0; j <= 10; j++) { const ph = j / 10 * Math.PI / 2, x = f.x + Math.cos(th) * f.rx * Math.cos(ph), z = f.z + Math.sin(th) * f.rz * Math.cos(ph), y = SY + f.y0 + Math.sin(ph) * h;
            if (prev) { const tx = -Math.sin(th) * 0.35, tz = Math.cos(th) * 0.35, n = [Math.cos(th), 0.3, Math.sin(th)];
              g.poly([[prev[0] - tx, prev[1], prev[2] - tz], [prev[0] + tx, prev[1], prev[2] + tz], [x + tx, y, z + tz], [x - tx, y, z - tz]], col, 0, n);
              g.poly([[prev[0] + tx, prev[1], prev[2] + tz], [prev[0] - tx, prev[1], prev[2] - tz], [x - tx, y, z - tz], [x + tx, y, z + tz]], col, 0, n.map(v => -v)); }
            prev = [x, y, z]; } }
        for (const t of f.rings) { const ph = t * Math.PI / 2, y = SY + f.y0 + Math.sin(ph) * h, cr = Math.cos(ph);
          for (let i = 0; i < 32; i++) { const a0 = i / 32 * Math.PI * 2, a1 = (i + 1) / 32 * Math.PI * 2, P = (a, yy) => [f.x + Math.cos(a) * f.rx * cr, yy, f.z + Math.sin(a) * f.rz * cr];
            const n = [Math.cos(a0), 0, Math.sin(a0)]; g.poly([P(a0, y - 0.4), P(a1, y - 0.4), P(a1, y + 0.4), P(a0, y + 0.4)], col, 0, n); g.poly([P(a1, y - 0.4), P(a0, y - 0.4), P(a0, y + 0.4), P(a1, y + 0.4)], col, 0, n.map(v => -v)); } }
      }
      else if (f.type === 'innerdome') { const g = gbFor(glassMat([1.5, 4.0])); cyl(g, f.x, f.z, f.r, f.r, SY + f.y0 - 2, SY + f.y0, lin(f.colour), 20, 0, false); dome(g, f.x, f.z, f.r, f.r, [1, 0], SY + f.y0, f.y1 - f.y0, lin(f.colour), 0, 20, 6); }
      else if (f.type === 'belfry') {   // dark louvred openings on the campanile's upper stage
        const p = lm.parts[lm._ids.indexOf(f.part)]; const r = open(p.ring), ccw = areaS(r) > 0, g = gbFor(dark), col = lin(f.colour);
        for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); if (l < 3) continue;
          const o = ccw ? [d[1] / l, -d[0] / l] : [-d[1] / l, d[0] / l], ud = [d[0] / l, d[1] / l], m = l / 2, w = Math.min(1.1, l * 0.18);
          for (const off of [-w * 1.2, w * 1.2]) { const P = (du, y) => [a[0] + ud[0] * (m + off + du) + o[0] * 0.06, SY + y, a[1] + ud[1] * (m + off + du) + o[1] * 0.06];
            const pts = [P(-w, f.y0), P(w, f.y0), P(w, f.y1 - w)]; for (let j = 0; j <= 6; j++) { const t = Math.PI * j / 6; pts.push(P(Math.cos(t) * w, f.y1 - w + Math.sin(t) * w)); } pts.push(P(-w, f.y1 - w));
            g.poly(pts, col, 0, [o[0], 0, o[1]]); } }
      }
      else if (f.type === 'steeple') {
        const g = gbFor(body), col = lin(f.colour); let y = 0;
        for (const [shape, w, y1] of f.stages) {
          if (shape === 'box') boxAt(g, f.x, f.z, w, SY + y, SY + y1, col, SURF.BROWNSTONE);
          else if (shape === 'oct') cyl(g, f.x, f.z, w / 2 / Math.cos(Math.PI / 8), w / 2 / Math.cos(Math.PI / 8), SY + y, SY + y1, col, 8, SURF.BROWNSTONE);
          else if (shape === 'cone') cyl(g, f.x, f.z, w / 2, 0.05, SY + y, SY + y1, lin('#8a7466'), 8, SURF.BROWNSTONE);
          y = y1;
        }
      }
      else if (f.type === 'sign') for (const m of citgoSign(THREE, f, { SY, g: gbFor(metal), lin, rot: 15.945 })) extra.push(m);
    }
  }
  // One local frame for every part of Trinity's crossing. The mapped
  // perimeter includes intermediate points along its west edge.
  const crossing=obb(open(LANDMARKS.find(m=>m.slug==='trinity-church').parts.find(p=>p.id==='way/240278719').ring));
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const towerRing=inset=>corners.map(([s,t])=>at(crossing,s*(crossing.a-inset),t*(crossing.b-inset)));
  // The porch has its own pitched and carved profile. Keep the OSM
  // footprints as collision walls, excluding the old box infill from the mesh.
  function revised(p,lm) {
    if(lm.slug===LIBRARY)return null;
    if(lm.slug==='trinity-church') {
      if(['714','715','716','717','718','720','722'].includes(p.id.slice(-3)))return null;
      const h=p.h===45?34:p.h===64?54:p.h;
      const part={...p,h,roofH:h===34?8.5:p.roofH,wall:'#aa8d79',surf:15,roofColour:'#714032',roofMat:'slate'};
      // The L-shaped garden walk is open below its timber fascia.
      if(p.id==='way/240387884')Object.assign(part,{minH:4.05,roof:null,roofColour:'#534843'});
      if(p.id==='way/240387882')Object.assign(part,{roofColour:'#704338',roofH:4.1});
      if(p.id==='way/240278719')part.ring=towerRing(0);
      if(p.id==='way/240278712'||p.id==='way/240278713')
        Object.assign(part,{crossRidge:true,h:30.8,roofH:7.8,roofColour:'#474546'});
      if(p.id==='way/240387883')Object.assign(part,{h:26.15,roofH:4.4,roofColour:'#424748'});
      if(p.id==='way/240387877'||p.id==='way/240387881')
        Object.assign(part,{roofH:4.3,roofColour:'#424748'});
      return part;
    }
    if(lm.slug==='old-south-church')return oldSouthPart(p);
    // Mother Church: the 1906 extension is pale Bedford limestone, the 1894 church grey Concord granite (Tylers_205854).
    if(lm.slug==='first-church-christ-scientist')return p.wall==='#a9a49c'?{...p,wall:'#958d86',roofColour:'#5d6064',surf:7}:{...p,wall:'#dbd7cd',roofColour:'#d3d0c7'};
    if(lm.slug==='berkeley-building' && p.mat==='stone')return {...p,wall:'#aaa59b',surf:18};
    if(lm.slug==='prudential-tower'&&p.mat==='glass') return {...p,wall:'#444f59'};
    if(p.mat==='glass') return {...p,wall:'#38657c'};
    return p;
  }
  // ---------- build ----------
  const selected = opts.monuments ? [] : LANDMARKS.filter(l => opts.only ? opts.only.includes(l.slug) : !opts.replaced?.has(l.slug) && !opts.skip?.includes(l.slug));
  const stats = { landmarks: 0, parts: 0, obstacles: 0 };
  for (const lm of selected) {
    yield;
    stats.landmarks++;
    for (const p of lm.parts) { const v=revised(p,lm); if(v){emitPart(v,lm); stats.parts++;} }
    if (world && world.addObstacle) for (const p of lm.parts) if ((p.minH || 0) < 2.5) for (const ring of p.id === OLD_SOUTH_PORCH ? oldSouthPiers() : [open(p.ring)]) { world.addObstacle(ring); stats.obstacles++; }
  }
  // features need OSM ids for part selection
  for (const lm of selected) { yield; lm._ids = lm.parts.map(p => p.id); if(lm.slug!=='trinity-church'&&lm.slug!==LIBRARY)features(lm); }
  yield;
  const tools=sculpt({g:gbFor(body),lin,cyl,THREE,extra,landmarks:!opts.monuments&&!opts.only,crossing,replaced:opts.replaced});
  if(opts.monuments){
    buildCivic(tools,{world,g:gbFor(body),lin,cyl,dome,monuments:opts.monuments});
    stats.landmarks=2;
  }else if(opts.only){
    if(opts.only.includes('arlington-street-church'))arlingtonStreet(tools,{lin});
  }else{
    yield* chapels(tools,{lin,cyl,g:gbFor(body),dome,arlington:!opts.skip?.includes('arlington-street-church')});
    yield;
    oldSouthMass(tools,{lin,cyl,g:gbFor(body),dome});
    yield;
    const masonry=new GB();
    const near=sculpt({g:masonry,lin,cyl,THREE,extra,landmarks:false});
    southTrim(near,lin);
    yield;
    oldSouthTrim(near,{lin});
    yield;
    const south=new THREE.LOD(), close=new THREE.Mesh(masonry.geo(),body);
    south.name='Old South ? porch and tower trim';
    south.position.set(-14,0,6);
    close.position.copy(south.position).negate();
    close.receiveShadow=true;
    south.addLevel(close,0);
    south.addLevel(new THREE.Group(),100,.08);
    extra.push(south);
    yield;
    // A separate, tightly bounded buffer keeps this detail out of other views.
    const trim=new GB();
    yield* detailTrinity(sculpt({g:trim,lin,cyl,THREE,extra,landmarks:false}),{
      lin,cyl,g:trim,mobile:opts.mobile,parts:LANDMARKS.find(m=>m.slug==='trinity-church').parts
    });
    yield;
    const ornament=new THREE.Mesh(trim.geo(),body);
    ornament.name='Trinity · carved masonry and glazing';
    ornament.castShadow=ornament.receiveShadow=true;
    extra.push(ornament);
    yield;
    if(selected.some(l=>l.slug===LIBRARY))extra.push(yield* buildLibrary(THREE,{GB,lin,mobile:opts.mobile}));
    yield;
    for(const [x,z] of towerRing(.62)){
      const b=gbFor(body);
      cyl(b,x,z,.42,1.48,26.2,28,lin('#693b31'),16,3,false);
      cyl(b,x,z,1.48,1.48,28,40.4,lin('#9e7768'),16,15,false);
      cyl(b,x,z,1.52,1.7,40.13,40.4,lin('#663225'),16,0,false);
      for(const y of [29,33.1,37.7,39.94])cyl(b,x,z,1.53,1.54,y,y+.19,lin('#693b31'),16);
      cyl(b,x,z,1.7,1.7,40.4,40.81,lin('#663225'),16);
      cyl(b,x,z,1.7,.045,40.81,45.7,lin('#733627'),16,4);
      cyl(b,x,z,.081,.065,45.67,46.45,lin('#382f26'),8);
    }
  }
  const group = new THREE.Group(); group.name = 'BackBayLandmarks';
  yield;
  for (const [m, gb] of groups) { yield; if (gb.empty) continue; const mesh = new THREE.Mesh(gb.geo(), m); mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh); }
  for (const m of extra) group.add(m);
  return { group, stats, landmarks: selected };
}

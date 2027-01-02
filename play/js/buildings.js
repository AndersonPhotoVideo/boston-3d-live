// Footprint massing and district-specific, seeded facade details.
// createBuildings(THREE, world, opts) -> { group, update(x, z, force), obstacles, stats }
// LOD 0 (near): recessed windows with reveals, sills, lintels, sashes, stoops, railings, fences, gardens.
// LOD 1 (mid):  same massing (bays, mansards, dormers, cornices, chimneys) with flush window panes.
// LOD 2 (far):  the plain world tiles (world.buildingGroup).
import { applySurface, SURF, TUNING } from './surfaces.js';
import { carve } from './passage.js';
import { HEROES, dress, whole, roofTop, Kit, createMaterials, townOf } from './aerial/index.js';
import { frontages } from './aerial/frontages.js';
import { elevation, relief } from './elevations.js';
import { finishCrossings } from './crossings.js';
import { groundParts } from './grounding.js';
import { bite } from './sight.js';
import { createBlocks } from './aerial/blocks.js';
import { shrink, seat, lighten, lightenStreets, corners } from './pack.js';
import { crossfade } from './dissolve.js';
import { createNewbury } from './newbury.js';
import { finish } from './steps.js';
import { frontage } from './chinatown.js';
import { claims, claimed } from './aerial/northend-data.js';
import { MAPS, convert } from './aerial/maps.js';
import { mover } from './looks.js';

export function createBuildings(THREE, world, opts = {}) { return finish(buildingSteps(THREE, world, opts)); }
export function* buildingSteps(THREE, world, opts = {}) {
  const mobile = !!opts.mobile;
  let reach = 1;   // how much farther detail loads while driving
  let NEAR = opts.near ?? (mobile ? 38 : 95), MID = opts.mid ?? (mobile ? 420 : 700), BUDGET = opts.budgetMs ?? 5;
  let house, federal, decker, victorian, southEnd, shopWalls, bowed;
  const walls = new Map(), here = (x, z) => house === opts.district ? [x, z] : convert(house, opts.district, x, z);
  const BOWED = new Set([1584, 1608, 1665, 1700, 1747, 1754, 1761, 1775, 1793, 1821, 1850, 3791]), NONE = new Set();
  function dwell(k) {
    house = k;
    federal = k === 'beacon'; decker = k === 'dorchester';
    victorian = !k || k === 'backbay' || k === 'southend' || k === 'northeastern';
    southEnd = k === 'southend' || k === 'northeastern';
    bowed = k === 'backbay' ? BOWED : NONE;
    if (!walls.has(k)) walls.set(k, MAPS[k] ? [...claims(k, convert), ...HEROES.filter(h => h.shopLine).map(h => h.shopLine.map(p => convert(h.home, k, ...p)))] : []);
    shopWalls = walls.get(k);
  }
  dwell(opts.district);
  const SY = 0.15, TILE = 100;

  // ---------- geometry builder (auto-winding, vertex colours) ----------
  const START = 1024, twice = a => { const b = new a.constructor(a.length * 2); b.set(a); return b; };
  class GB {
    constructor(body=false, panes=false) {
      this.count=0; this.used=0; this.room=0;
      this.p=this.n=this.u=this.c=this.s=this.i=null;
      this.weather=body?[]:null;
      this.panes=panes?[]:null;
    }
    grow() {
      if (this.room) { for (const k of 'pnucs') this[k] = twice(this[k]); this.room *= 2; return; }
      this.room = START;
      this.p = new Float32Array(START * 3); this.n = new Int8Array(START * 3); this.u = new Float32Array(START * 2); this.c = new Uint8Array(START * 3); this.s = new Uint8Array(START); this.i = new Uint32Array(START * 2);
    }
    v(x, y, z, nx, ny, nz, u, v, c) {
      if (this.count === this.room) this.grow();
      const k = this.count++, a = k * 3, P = this.p, N = this.n, C = this.c;
      P[a] = x; P[a + 1] = y; P[a + 2] = z;
      N[a] = Math.round(nx * 127); N[a + 1] = Math.round(ny * 127); N[a + 2] = Math.round(nz * 127);
      this.u[k * 2] = u; this.u[k * 2 + 1] = v;
      C[a] = Math.round(c[0] * 255); C[a + 1] = Math.round(c[1] * 255); C[a + 2] = Math.round(c[2] * 255);
      this.s[k] = c.k || 0;
      return k;
    }
    tri(a, b, c, nx, ny, nz) {
      const P = this.p, ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
      const e1x = P[b * 3] - ax, e1y = P[b * 3 + 1] - ay, e1z = P[b * 3 + 2] - az;
      const e2x = P[c * 3] - ax, e2y = P[c * 3 + 1] - ay, e2z = P[c * 3 + 2] - az;
      const cx = e1y * e2z - e1z * e2y, cy = e1z * e2x - e1x * e2z, cz = e1x * e2y - e1y * e2x, out = cx * nx + cy * ny + cz * nz >= 0;
      if (this.used + 3 > this.i.length) this.i = twice(this.i);
      const I = this.i, k = this.used; this.used = k + 3;
      I[k] = a; I[k + 1] = out ? b : c; I[k + 2] = out ? c : b;
    }
    get empty() { return this.used === 0; }
    geo() {
      const g = new THREE.BufferGeometry(), n = this.count;
      g.setAttribute('position', new THREE.BufferAttribute(this.p.slice(0, n * 3), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(this.n.slice(0, n * 3), 3, true));
      g.setAttribute('uv', new THREE.BufferAttribute(this.u.slice(0, n * 2), 2));
      g.setAttribute('color', new THREE.BufferAttribute(this.c.slice(0, n * 3), 3, true));
      g.setAttribute('surf', new THREE.BufferAttribute(this.s.slice(0, n), 1));
      if (this.beds) g.userData.beds = this.beds;
      if(this.weather){
        const mask=new Uint8Array(n*4);
        for(let j=0;j<this.weather.length;j+=2)mask.set(this.weather[j+1],4*this.weather[j]);
        g.setAttribute('weather',new THREE.Uint8BufferAttribute(mask,4,true));
      }
      if(this.panes){
        const pane=new Uint16Array(n*4), edge=new Uint8Array(n*4), flank=new Uint8Array(n*4);
        for(const [first,spots,e,f] of this.panes){
          pane.set(spots,first*4);
          for(let k=0;k<4;k++){edge.set(e,(first+k)*4);flank.set(f,(first+k)*4);}
        }
        g.setAttribute('pane',new THREE.Uint16BufferAttribute(pane,4,true));
        g.setAttribute('edge',new THREE.Uint8BufferAttribute(edge,4,true));
        g.setAttribute('flank',new THREE.Uint8BufferAttribute(flank,4,true));
      }
      const I = this.i.subarray(0, this.used);
      g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
      g.computeBoundingSphere();
      return g;
    }
  }
  const uvOf = (p, n) => {
    if (Math.abs(n[1]) > 0.7) return [p[0], p[2]];
    const tx = -n[2], tz = n[0], l = Math.hypot(tx, tz) || 1;
    return [(p[0] * tx + p[2] * tz) / l, p[1]];
  };
  function poly(gb, P, n, col) {
    const idx = P.map(p => { const t = uvOf(p, n); return gb.v(p[0], p[1], p[2], n[0], n[1], n[2], t[0], t[1], col); });
    for (let k = 1; k < idx.length - 1; k++) gb.tri(idx[0], idx[k], idx[k + 1], n[0], n[1], n[2]);
  }
  const worn = new Set([0, SURF.BROWNSTONE, SURF.ASHLAR, SURF.GRANITE, SURF.CONCRETE, SURF.LACQUER]);
  function hewn(gb, P, n, col, left, right, low, high) {
    const first = gb.count, z = (left + 3 * right + 9 * low + 27 * high) * 3;
    poly(gb, P, n, col);
    if (TUNING.edge > 0 && gb.weather && worn.has(col.k || 0)) gb.weather.push(first, [0, 0, z, 230, 255, 0, z, 230, 255, 255, z, 230, 0, 255, z, 230]);
  }
  // railing panels: vs = per-vertex v (0 bottom rail, 1 top rail); u in 0.5 m texture repeats along the panel
  const WHITE = [1, 1, 1];
  function ironPoly(gb, P, n, vs) {
    const tx = -n[2], tz = n[0];
    const idx = P.map((p, k) => gb.v(p[0], p[1], p[2], n[0], n[1], n[2], (p[0] * tx + p[2] * tz) / 0.5, vs[k], WHITE));
    for (let k = 1; k < idx.length - 1; k++) gb.tri(idx[0], idx[k], idx[k + 1], n[0], n[1], n[2]);
  }
  const nrm3 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

  // ---------- facade frame: u along the wall, d outward, y up ----------
  const frame = (P0, U, N) => ({ P0, U, N });
  const W = (f, u, d, y) => [f.P0[0] + f.U[0] * u + f.N[0] * d, y, f.P0[1] + f.U[1] * u + f.N[1] * d];
  const vN = f => [f.N[0], 0, f.N[1]], vU = f => [f.U[0], 0, f.U[1]], neg = v => [-v[0], -v[1], -v[2]];
  const UP = [0, 1, 0], DOWN = [0, -1, 0];
  function rect(gb, f, u0, u1, y0, y1, d, col, back = false) {
    poly(gb, [W(f, u0, d, y0), W(f, u1, d, y0), W(f, u1, d, y1), W(f, u0, d, y1)], back ? neg(vN(f)) : vN(f), col);
  }
  function box(gb, f, u0, u1, y0, y1, d0, d1, col, bottom = false) {
    const N = vN(f), U = vU(f), low = bottom ? 1 : 0;
    hewn(gb, [W(f, u0, d1, y0), W(f, u1, d1, y0), W(f, u1, d1, y1), W(f, u0, d1, y1)], N, col, 1, 1, low, 1);
    hewn(gb, [W(f, u0, d0, y0), W(f, u0, d1, y0), W(f, u0, d1, y1), W(f, u0, d0, y1)], neg(U), col, 2, 1, low, 1);
    hewn(gb, [W(f, u1, d0, y0), W(f, u1, d1, y0), W(f, u1, d1, y1), W(f, u1, d0, y1)], U, col, 2, 1, low, 1);
    hewn(gb, [W(f, u0, d0, y1), W(f, u1, d0, y1), W(f, u1, d1, y1), W(f, u0, d1, y1)], UP, col, 1, 1, 2, 1);
    if (bottom) hewn(gb, [W(f, u0, d0, y0), W(f, u1, d0, y0), W(f, u1, d1, y0), W(f, u0, d1, y0)], DOWN, col, 1, 1, 2, 1);
  }
  // profile [[out, up], ...] from the wall at the bottom, outward, up, back to the wall; swept along a (u, d) polyline
  const profTris = new Map();
  function sweep(gb, f, pts, yb, prof, col, caps = true) {
    const n = pts.length; if (n < 2) return;
    const sN = [];
    for (let i = 0; i < n - 1; i++) { const du = pts[i + 1][0] - pts[i][0], dd = pts[i + 1][1] - pts[i][1], l = Math.hypot(du, dd) || 1; sN.push([-dd / l, du / l]); }
    const mit = pts.map((_, i) => {
      if (i === 0) return sN[0]; if (i === n - 1) return sN[n - 2];
      const a = sN[i - 1], b = sN[i], k = 1 + a[0] * b[0] + a[1] * b[1];
      return k < 0.2 ? b : [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
    });
    const at = (i, k) => W(f, pts[i][0] + mit[i][0] * prof[k][0], pts[i][1] + mit[i][1] * prof[k][0], yb + prof[k][1]);
    const hz = nn => [f.U[0] * nn[0] + f.N[0] * nn[1], f.U[1] * nn[0] + f.N[1] * nn[1]];
    const turn = k => {
      if (k < 1 || k > prof.length - 2) return 2;
      const [a, b, c] = [prof[k - 1], prof[k], prof[k + 1]], x = b[0] - a[0], y = b[1] - a[1], u = c[0] - b[0], v = c[1] - b[1];
      const s = (x * v - y * u) / (Math.hypot(x, y) * Math.hypot(u, v) || 1);
      return s > .25 ? 1 : s < -.25 ? 2 : 0;
    };
    for (let i = 0; i < n - 1; i++) {
      const h = hz(sN[i]);
      for (let k = 0; k < prof.length - 1; k++) {
        const dO = prof[k + 1][0] - prof[k][0], dY = prof[k + 1][1] - prof[k][1], l = Math.hypot(dO, dY) || 1;
        const po = dY / l, py = -dO / l;
        hewn(gb, [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)], nrm3([h[0] * po, py, h[1] * po]), col, caps && i === 0 ? 1 : 0, caps && i === n - 2 ? 1 : 0, turn(k), turn(k + 1));
      }
    }
    if (!caps) return;
    if (!profTris.has(prof)) profTris.set(prof, THREE.ShapeUtils.triangulateShape(prof.map(p => new THREE.Vector2(p[0], p[1])), []));
    for (const [i, s] of [[0, -1], [n - 1, 1]]) {
      const seg = i === 0 ? 0 : n - 2, du = pts[seg + 1][0] - pts[seg][0], dd = pts[seg + 1][1] - pts[seg][1], l = Math.hypot(du, dd) || 1;
      const h = hz([du / l * s, dd / l * s]), nn = [h[0], 0, h[1]];
      const idx = prof.map((_, k) => { const p = at(i, k), t = uvOf(p, nn); return gb.v(p[0], p[1], p[2], nn[0], 0, nn[2], t[0], t[1], col); });
      for (const t of profTris.get(prof)) gb.tri(idx[t[0]], idx[t[1]], idx[t[2]], nn[0], 0, nn[2]);
    }
  }
  const P_CORNICE = [[0, -0.62], [0.07, -0.62], [0.07, -0.5], [0.14, -0.44], [0.14, -0.3], [0.22, -0.3], [0.22, -0.22], [0.42, -0.1], [0.5, 0], [0.5, 0.1], [0, 0.1]];
  const P_BAND = [[0, -0.14], [0.06, -0.14], [0.07, 0.02], [0, 0.04]];
  const P_TOWER_CORNICE = [[0, -0.5], [0.12, -0.5], [0.12, -0.2], [0.35, 0], [0.35, 0.25], [0, 0.25]];
  const P_BAY_CAP = [[0, -0.3], [0.1, -0.3], [0.18, -0.12], [0.22, 0], [0.22, 0.08], [0, 0.08]];
  const P_HOOD = [[0, 0], [.062, 0], [.062, .09], [.1, .11], [.1, .14], [.163, .185], [.17, .226], [0, .24]];
  const P_SILL = [[0, -.13], [.05, -.13], [.065, -.10], [.115, -.085], [.12, -.02], [0, 0]];
  const P_EAVES = [[0, -.34], [.08, -.34], [.08, -.2], [.15, -.17], [.23, -.07], [.23, .06], [0, .06]];
  const P_MID = [[0, -.31], [.25, -.16], [.25, .06], [0, .06]];
  const P_MID_CORNICE = [[0, -.62], [.14, -.44], [.22, -.24], [.5, 0], [.5, .1], [0, .1]], P_MID_BAND = [[0, -.14], [.07, 0], [0, .04]];
  const P_NOSE = mobile ? [[-.045,-.05],[.027,-.05],[.027,-.015],[.012,0],[-.045,0]]
                        : [[-.055,-.055],[.012,-.055],[.027,-.04],[.027,-.015],[.012,0],[-.055,0]];
  const P_COPING = [[0,-.092],[.106,-.092],[.132,-.063],[.132,-.021],[.108,0],[0,0]];
  const P_GUTTER = [[.46,-.04],[.53,-.04],[.585,.01],[.6,.11],[.61,.13],[.48,.13]];

  // Turn a profile [height, radius] about the vertical axis, or the door
  // normal for a knob. Adjacent facets share the same ring of smooth normals.
  function turned(gb, f, u, d, y, profile, color, sides, horizontal = false) {
    const axis = horizontal ? vN(f) : UP;
    const radial = horizontal ? UP : vN(f);
    const center = W(f, u, d, y), U = vU(f);
    let prev;
    for (let j = 0; j < profile.length; ++j) {
      const [h, radius] = profile[j], ring = [];
      const a = profile[Math.max(0, j-1)], b = profile[Math.min(profile.length-1, j+1)];
      for (let i = 0; i < sides; ++i) {
        const t = 2*Math.PI*i/sides;
        const r = U.map((x,k) => x*Math.cos(t) + radial[k]*Math.sin(t));
        const p = center.map((x,k) => x + h*axis[k] + radius*r[k]);
        const n = nrm3(r.map((x,k) => x*(b[0]-a[0]) - axis[k]*(b[1]-a[1])));
        ring.push(gb.v(...p, ...n, u + t*radius, y + h, color));
      }
      if (prev) for (let i = 0; i < sides; ++i) {
        const k = (i+1)%sides, id = ring[i]*3;
        const nx = gb.n[id], ny = gb.n[id+1], nz = gb.n[id+2];
        gb.tri(prev[i],prev[k],ring[k],nx,ny,nz);
        gb.tri(prev[i],ring[k],ring[i],nx,ny,nz);
      }
      prev = ring;
    }
    const cap = profile.at(-1);
    const at = center.map((x,k) => x + axis[k]*cap[0]);
    const face = prev.map(i => gb.v(gb.p[3*i], gb.p[3*i+1], gb.p[3*i+2], ...axis, at[0], at[2], color));
    for (let i=2; i<sides; i++) gb.tri(face[0], face[i-1], face[i], ...axis);
  }

  function raisedPanel(gb, f, x, a, b, d, paint, shade) {
    const w = .158, bevel = .025, front = d+.029;
    rect(gb,f,x-w-.011,x+w+.011,a-.011,b+.011,d+.004,shade);
    rect(gb,f,x-w+bevel,x+w-bevel,a+bevel,b-bevel,front,paint);
    const N = vN(f), U = vU(f);
    for (const s of [-1,1]) {
      const u = x+s*w, v = u-s*bevel;
      const y = s<0 ? a : b, z = y-s*bevel;
      poly(gb,[W(f,u,d+.004,a),W(f,u,d+.004,b),W(f,v,front,b-bevel),W(f,v,front,a+bevel)],
        nrm3([N[0]+s*U[0],0,N[2]+s*U[2]]), paint);
      poly(gb,[W(f,x-w,d+.004,y),W(f,x+w,d+.004,y),W(f,x+w-bevel,front,z),W(f,x-w+bevel,front,z)],
        nrm3([N[0],s,N[2]]), paint);
    }
  }

  // A rectangular reveal is closed above the spring line by two masonry
  // spandrels. The fan and spoke muntins sit at the back of the curved soffit.
  function fanlight(T, f, o, masonry, y) {
    const mid = (o.u0 + o.u1) / 2, a = (o.u1 - o.u0) / 2, h = o.v1 - y;
    const dp = -o.depth, N = vN(f), trim = T.trim, n = mobile ? 8 : 14;
    const point = (t, pad, d) => W(f, mid + (a + pad) * Math.cos(t), d, y + (h + pad) * Math.sin(t));
    for (let k = 0; k < n; k++) {
      const t = Math.PI * k / n, s = Math.PI * (k + 1) / n;
      const arc = point(t, 0, 0), end = point(s, 0, 0);
      const ex = -Math.cos((t + s) / 2) * h;
      const inside = nrm3([ex * f.U[0], -Math.sin((t + s) / 2) * a, ex * f.U[1]]);
      poly(T.body, [arc, end, W(f, mid + Math.sign(Math.cos((t+s)/2)) * a, 0, o.v1)], N, masonry);
      poly(T.body, [point(t, 0, dp), point(s, 0, dp), point(s, 0, .085), point(t, 0, .085)], inside, trim);
      poly(T.body, [point(t, 0, .085), point(s, 0, .085), point(s, .105, .085), point(t, .105, .085)], N, trim);
      poly(T.body, [point(t, .105, .085), point(s, .105, .085), point(s, .105, 0), point(t, .105, 0)], neg(inside), trim);
      poly(T.glass, [W(f, mid, dp + .015, y), point(t, 0, dp + .015), point(s, 0, dp + .015)], N, T.transom);
    }
    for (let k = 1; k < 8; k++) {
      const t = Math.PI * k / 8, d = dp + .04;
      const x = mid + a * Math.cos(t), u = .013 * Math.sin(t), dy = .013 * Math.cos(t);
      const yy = y + h * Math.sin(t);
      poly(T.body, [W(f, mid - u, d, y + dy), W(f, x - u, d, yy + dy), W(f, x + u, d, yy - dy), W(f, mid + u, d, y - dy)], N, T.frame);
    }
  }

  function entrance(T, f, o, col) {
    const { u0, u1, v0, v1, col: paint } = o;
    const u = (u0 + u1) / 2, dp = -o.depth, top = v1 - (o.arch ? .56 : .42);
    if (o.arch) fanlight(T, f, o, col, top);
    else {
      rect(T.glass, f, u0, u1, top, v1, dp + .015, T.transom);
      sweep(T.body, f, [[u0 - .19, 0], [u1 + .19, 0]], v1, P_HOOD, T.trim);
    }
    box(T.body, f, u0, u1, top - .06, top, dp, dp + .08, T.frame, true);
    const half = Math.min(.49, (u1 - u0) * .5 - .04);
    const panel = K(paint.map(x => x * .32), SURF.PAINT);
    for (const side of [-1, 1]) {
      const jamb = side < 0 ? u0 : u1;
      const bar = u + side * half;
      box(T.body, f, jamb + Math.min(0, .11 * side), jamb + Math.max(0, .11 * side), v0, o.arch ? top : v1, 0, .09, T.trim);
      if (Math.abs(jamb - bar) > .09) {
        const a = Math.min(bar, jamb), b = Math.max(bar, jamb);
        rect(T.glass, f, a, b, v0 + .35, top - .04, dp + .02, T.transom);
        for (let k = 1; k < 5; k++) {
          const y = v0 + .35 + (top - v0 - .39) * k / 5;
          rect(T.body, f, a, b, y, y + .025, dp + .04, T.frame);
        }
      }
      box(T.body, f, bar - .035, bar + .035, v0, top, dp, dp + .07, T.frame);
      const cx = u + side * .201;
      const rails = [v0+.1, v0+.88, top-.59, top-.075];
      for (let k = 0; k < 3; k++) {
        const a = rails[k]+.035, b = rails[k+1]-.055;
        if (b-a > .08) raisedPanel(T.body, f, cx, a, b, dp, paint, panel);
      }
    }
    const handle = u+.409;
    box(T.body,f,handle-.034,handle+.034,v0+.89,v0+1.105,dp,dp+.014,BRASS,true);
    turned(T.body,f,handle,dp+.014,v0+1.04,[[0,.021],[.034,.018],[.053,.04],[.078,.037],[.095,.013]],BRASS,mobile?6:10,true);
    rect(T.body,f,handle-.006,handle+.006,v0+.927,v0+.953,dp+.016,IRON);
    box(T.body,f,u-.147,u+.147,v0+.824,v0+.912,dp,dp+.021,BRASS,true);
    rect(T.body,f,u-.123,u+.123,v0+.842,v0+.887,dp+.024,IRON);
    box(T.body, f, u0, u1, v0 - .085, v0 + .012, dp, 0, T.trim);
  }

  // ---------- wall with openings ----------
  // Store a local coordinate field, independent of the UV origin and the
  // district elevation. The fragment shader can then follow the real trim.
  function wallPanel(gb,f,a,b,y0,y1,stone,openings,top){
    let x=a;
    while(x<b-1e-5){
      let end=b;
      for(const o of openings){
        const mid=(o.u0+o.u1)/2;
        if(mid>x+.001&&mid<end-.001)end=mid;
      }
      const u=(x+end)*.5;
      let lip=top,edge=u+4;
      for(const o of openings){
        const jamb=Math.abs(u-o.u0)<Math.abs(u-o.u1)?o.u0:o.u1;
        if(Math.abs(jamb-u)>1.2)continue;
        const h=o.v0>=y1-.001?o.v0:o.v1;
        if(h<y1-.001||h>lip+.001)continue;
        if(Math.abs(h-lip)<.001&&Math.abs(jamb-u)>Math.abs(edge-u))continue;
        lip=h;edge=jamb;
      }
      const first=gb.count;
      rect(gb,f,x,end,y0,y1,0,stone);
      const mask=[];
      for(const [p,y] of [[x,y0],[end,y0],[end,y1],[x,y1]]){
        mask.push(Math.min(255,Math.abs(p-edge)*128),Math.min(255,Math.max(0,lip-y)*64),
          Math.min(255,(top-y)*64),lip===top?64:128);
      }
      gb.weather.push(first,mask);
      x=end;
    }
  }
  const byte = c => Math.max(0, Math.min(255, Math.round(c * 255))), metre = v => Math.max(0, Math.min(65535, Math.round((v + 1) / 16 * 65535)));
  function paintedWindow(T, f, o, col) {
    const win = o.kind === 'win', side = !win ? 0 : o.shutters ? .482 : .12, low = win ? .12 : 0, high = win ? .18 : 0;
    const w = o.u1 - o.u0, h = o.v1 - o.v0, first = T.glass.count;
    rect(T.glass, f, o.u0 - side, o.u1 + side, o.v0 - low, o.v1 + high, .03, o.col);
    const spots = [[-side, -low], [w + side, -low], [w + side, h + high], [-side, h + high]].flatMap(([x, y]) => [metre(x), metre(y), Math.round(w / 16 * 65535), Math.round(h / 16 * 65535)]);
    const sash = Math.max(0, FRAMES.indexOf(T.frame)), trim = T.trim;
    T.glass.panes.push([first, spots, [byte(trim[0]), byte(trim[1]), byte(trim[2]), sash * 32 + Math.round(o.depth * 40)], [byte(col[0]), byte(col[1]), byte(col[2]), win ? o.shutters ? 255 : 128 : 0]]);
  }
  // ops: {u0,u1,v0,v1,depth,kind:'win'|'door'|'shop'|'base',col}
  function wall(T, f, u0, u1, y0, y1, ops, col, lod, decalOnly = false) {
    ops = ops.filter(o => o.u0 >= u0 - 1e-6 && o.u1 <= u1 + 1e-6 && o.v0 >= y0 - 1e-6 && o.v1 <= y1 + 1e-6);
    if (lod > 0 || decalOnly || !ops.length) {
      rect(T.body, f, u0, u1, y0, y1, 0, col);
      for (const o of ops) { if (o.kind === 'sf') nb.flat(T, f, o); else if (T.glass.panes && o.kind !== 'door' && o.u1 - o.u0 < 14 && o.v1 - o.v0 < 14) paintedWindow(T, f, o, col); else rect(o.kind === 'door' ? T.body : T.glass, f, o.u0, o.u1, o.v0, o.v1, 0.03, o.col); }
      return;
    }
    const us = [...new Set([u0, u1, ...ops.flatMap(o => [o.u0, o.u1])])].sort((a, b) => a - b);
    const rows = new Set([y0, y1, ...ops.flatMap(o => [o.v0, o.v1])]);
    if (T.baseHeight > y0 && T.baseHeight < y1) rows.add(T.baseHeight);
    const ys = [...rows].sort((a, b) => a - b);
    for (let j = 0; j < ys.length - 1; j++) {
      const yA = ys[j], yB = ys[j + 1]; if (yB - yA < 1e-4) continue;
      const ym = (yA + yB) / 2, stone = ym < T.baseHeight ? T.base : col;
      let run = null;
      for (let i = 0; i < us.length - 1; i++) {
        const uA = us[i], uB = us[i + 1], um = (uA + uB) / 2;
        const solid = !ops.some(o => um > o.u0 && um < o.u1 && ym > o.v0 && ym < o.v1);
        if (solid && run === null) run = uA;
        if (!solid && run !== null) { if (uA - run > 1e-4) wallPanel(T.body,f,run,uA,yA,yB,stone,ops,y1); run = null; }
      }
      if (run !== null && u1 - run > 1e-4) wallPanel(T.body,f,run,u1,yA,yB,stone,ops,y1);
    }
    const N = vN(f), U = vU(f);
    for (const o of ops) {
      if (o.kind === 'sf') { nb.storefront(T, f, o, col); continue; }
      const dp = -o.depth, rc = o.kind === 'shop' ? T.trim : o.kind === 'base' && T.baseHeight ? T.base : col;
      poly(T.body, [W(f, o.u0, 0, o.v1), W(f, o.u1, 0, o.v1), W(f, o.u1, dp, o.v1), W(f, o.u0, dp, o.v1)], DOWN, rc);
      poly(T.body, [W(f, o.u0, 0, o.v0), W(f, o.u1, 0, o.v0), W(f, o.u1, dp, o.v0), W(f, o.u0, dp, o.v0)], UP, rc);
      poly(T.body, [W(f, o.u0, 0, o.v0), W(f, o.u0, dp, o.v0), W(f, o.u0, dp, o.v1), W(f, o.u0, 0, o.v1)], U, rc);
      poly(T.body, [W(f, o.u1, 0, o.v0), W(f, o.u1, dp, o.v0), W(f, o.u1, dp, o.v1), W(f, o.u1, 0, o.v1)], neg(U), rc);
      rect(o.kind === 'door' ? T.body : T.glass, f, o.u0, o.u1, o.v0, o.arch ? o.v1 - .56 : o.v1, dp, o.col);
      if (o.kind === 'win') {
        const close = o.v0 < (mobile ? 5 : 10);
        if (o.ornate && close) {
          sweep(T.body, f, [[o.u0 - .09, 0], [o.u1 + .09, 0]], o.v0, P_SILL, T.trim);
          sweep(T.body, f, [[o.u0 - .13, 0], [o.u1 + .13, 0]], o.v1, P_HOOD, T.trim);
        } else {
          box(T.body, f, o.u0 - .085, o.u1 + .085, o.v0 - .12, o.v0, 0, .09, T.trim, true);
          box(T.body, f, o.u0 - .12, o.u1 + .12, o.v1, o.v1 + .18, 0, .07, T.trim, true);
        }
        const um = (o.u0 + o.u1) / 2, vm = o.v0 + (o.v1 - o.v0) * 0.52, fd0 = dp + 0.02, fd1 = dp + 0.07;
        if (close) box(T.body, f, o.u0, o.u1, vm - .035, vm + .035, fd0, fd1, T.frame, true);
        else rect(T.body, f, o.u0, o.u1, vm - .035, vm + .035, fd1, T.frame);
        if (close && o.ornate) {
          // The lower sash slides behind the upper one. Stop each glazing
          // bar at the meeting rail so its sides remain visible in profile.
          for (const [lo,hi,d] of [[o.v0,vm-.035,fd0+.013],[vm+.035,o.v1,fd1-.009]]) {
            box(T.body,f,um-.019,um+.019,lo,hi,dp,d,T.frame);
            if (!mobile && hi-lo > .79) {
              const y = (hi+lo)/2;
              box(T.body,f,o.u0+.058,o.u1-.058,y-.015,y+.015,dp,d+.003,T.frame,true);
            }
          }
          for (const side of [-1,1]) {
            const x = side < 0 ? o.u0 : o.u1, inner = x-side*.058;
            rect(T.body,f,Math.min(x,inner),Math.max(x,inner),o.v0,o.v1,fd1+.011,T.frame);
            poly(T.body,[W(f,inner,dp,o.v0),W(f,inner,fd1+.011,o.v0),W(f,inner,fd1+.011,o.v1),W(f,inner,dp,o.v1)],side < 0 ? U : neg(U),T.frame);
          }
          for (const y of [o.v0,o.v1-.065]) box(T.body,f,o.u0+.058,o.u1-.058,y,y+.065,dp,fd1+.008,T.frame,true);
        } else {
          rect(T.body, f, um - .021, um + .021, o.v0, o.v1, fd1 - .012, T.frame);
          rect(T.body, f, o.u0, o.u1, o.v1 - .065, o.v1, fd1, T.frame);
          for (const edge of [o.u0, o.u1 - .057]) rect(T.body, f, edge, edge + .057, o.v0, o.v1, fd0 + .01, T.frame);
        }
        if (o.shutters) {
          for (const edge of [o.u0 - .482, o.u1 + .036]) {
            box(T.body, f, edge, edge + .446, o.v0, o.v1, 0, .054, SHUTTER, true);
            for (const y of [o.v0, vm, o.v1 - .056]) rect(T.body, f, edge, edge + .446, y, y + .056, .063, IRON);
          }
          for (const y of [(o.v0 + vm)/2, (vm + o.v1)/2]) rect(T.body, f, o.u0, o.u1, y, y + .029, fd0 + .02, T.frame);
        }
      } else if (o.kind === 'door') {
        entrance(T, f, o, col);
      } else if (o.kind === 'shop') {
        const n = Math.max(1, Math.round((o.u1 - o.u0) / 1.6));
        for (let k = 1; k < n; k++) { const um = o.u0 + (o.u1 - o.u0) * k / n; box(T.body, f, um - 0.03, um + 0.03, o.v0, o.v1, dp, dp + 0.06, T.frame); }
        box(T.body, f, o.u0, o.u1, o.v1 - 0.6, o.v1 - 0.55, dp, dp + 0.06, T.frame, true);
      }
    }
  }

  // ---------- palettes ----------
  // colour arrays may carry .k = SURF kind (procedural detail in the body shader); jit keeps it
  const jit = (c, r, s = 0.1) => { const k = 1 - s + r() * 2 * s, o = c.map(x => Math.min(1, x * k)); o.k = c.k; return o; };
  const K = (c, k) => (c.k = k, c);
  const STY = {
    brick: { wall: K([0.22, 0.072, 0.036], SURF.BRICK), trims: [[0.34, 0.23, 0.17], [0.68, 0.64, 0.56], [0.55, 0.5, 0.42]] },
    brownstone: { wall: K([0.27, 0.16, 0.11], SURF.BROWNSTONE), trims: [[0.28, 0.18, 0.13], [0.36, 0.25, 0.19]] },
    limestone: { wall: K([0.66, 0.61, 0.52], SURF.ASHLAR), trims: [[0.74, 0.7, 0.62], [0.6, 0.56, 0.48]] },
    stone: { wall: K([0.6, 0.57, 0.52], SURF.ASHLAR), trims: [[0.7, 0.67, 0.62], [0.5, 0.48, 0.45]] },
    glass: { wall: [0.2, 0.26, 0.32], trims: [[0.3, 0.32, 0.35]] },
    // ?facades=data walls (js/facade-data.js); never looked up otherwise
    concrete: { wall: K([0.46, 0.45, 0.42], SURF.CONCRETE), trims: [[0.55, 0.54, 0.5]] },
    metal: { wall: [0.5, 0.54, 0.57], trims: [[0.38, 0.4, 0.42]] },
    clapboard: { wall: K([0.62, 0.6, 0.53], SURF.CLAPBOARD), trims: [[0.78, 0.74, 0.65]] },
    plaster: { wall: [0.6, 0.53, 0.43], trims: [[0.72, 0.68, 0.6]] },
  };
  const FRAMES = [[0.82, 0.8, 0.75], [0.82, 0.8, 0.75], [0.06, 0.06, 0.06], [0.1, 0.15, 0.11], [0.3, 0.2, 0.12]];
  const DOORS = [[0.1, 0.06, 0.035], [0.04, 0.045, 0.04], [0.06, 0.1, 0.07], [0.2, 0.05, 0.04]];
  for (const c of [...DOORS, ...FRAMES]) K(c, SURF.PAINT);
  const SHUTTER = K([.018, .024, .023], SURF.SHUTTER), IRON = K([.017, .019, .021],SURF.IRON);
  const BRASS = K([.75,.43,.135],SURF.BRASS), COPPER = K([.178,.247,.19],SURF.COPPER);
  const SIDING = [[.35, .43, .49], [.59, .56, .42], [.33, .41, .38], [.56, .58, .62], [.52, .35, .28]];
  const SLATE = K([0.17, 0.18, 0.2], SURF.SLATE), TAR = [0.2, 0.2, 0.2], BRICK = K([0.36, 0.15, 0.1], SURF.BRICK), GARDEN = K([0.16, 0.2, 0.1],SURF.GRASS), SHRUB = [0.12, 0.22, 0.08];
  // The blue channel of a window colour is never read by day (js/surfaces.js overwrites the pane colour). At night it is a
  // per-building number that decides how many of the building's windows are lit and in what colour. Same r() calls as before.
  let bldNight = 0.5;
  const winCol = r => K([0.2 + r() * 0.3, 0.2 + r() * 0.3, (r(), 0.2 + bldNight * 0.3)], SURF.WINDOW);
  const shopCol = r => K([0.2 + r() * 0.3, 0.2 + r() * 0.3, 0.2 + r() * 0.3], SURF.SHOP);

  // Newbury Street street level (paved forecourts, shopfronts, stoops): js/newbury.js. Other streets never touch it.
  const nb = yield* createNewbury(THREE, { poly, rect, box, ironPoly, turned, W, vN, vU, neg, UP, K, mobile, rng, SY, GB, applySurface, district: opts.district });

  // ---------- planning (deterministic per building, independent of LOD) ----------
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const facadesOf = new Map();
  for (const fc of world.facades) (facadesOf.get(fc.building) || facadesOf.set(fc.building, []).get(fc.building)).push(fc);
  const SHOP_STREETS = new Set(['Newbury Street', 'Boylston Street', 'Massachusetts Avenue', 'Charles Street']);

  // is this point inside some other building? (coarse grid over the footprints, built on first use)
  let cover = null;
  function coveredAt(x, z, except) {
    if (!cover) {
      cover = new Map();
      for (const bb of world.buildings) {
        if (bb.sealed) continue;
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
        for (const p of bb.ring) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
        for (let i = Math.floor(x0 / 40); i <= Math.floor(x1 / 40); i++) for (let j = Math.floor(z0 / 40); j <= Math.floor(z1 / 40); j++) {
          const k = i + ',' + j; if (!cover.has(k)) cover.set(k, []); cover.get(k).push(bb);
        }
      }
    }
    for (const bb of cover.get(Math.floor(x / 40) + ',' + Math.floor(z / 40)) || []) {
      if (bb.id === except) continue;
      let inside = false; const R = bb.ring;
      for (let i = 0, j = R.length - 1; i < R.length; j = i++) {
        if ((R[i][1] > z) !== (R[j][1] > z) && x < (R[j][0] - R[i][0]) * (z - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) inside = !inside;
      }
      if (inside) return true;
    }
    return false;
  }

  // North End shopfronts (js/aerial/northend-shops.js) stand in front of these walls: no house door, step or cellar vent behind them.
  // Every random draw and obstacle stays as it was, so nothing else in the district moves.
  const shopAt = (f, u) => shopWalls.length > 0 && claimed(shopWalls, f.P0[0] + f.U[0] * u, f.P0[1] + f.U[1] * u);

  let ghostPlan = false, chinaEdge = false;   // ghostPlan: plan a building as if it were not a Chinatown shopfront (see the obstacles below)
  // Edge starts are the original ring points, shared by the obstacle plan and both detail levels.
  const stores = new WeakMap(), retired = new Set();
  let asDrawn = false;
  const fronting = p => p[1] + 67 + .0695 * p[0] > -17;
  function flatFront(ring) {
    const n = ring.length, s = ring.findIndex((p, i) => fronting(p) && !fronting(ring[(i + n - 1) % n]));
    if (s < 0) return null;
    let k = 1; while (k < n && fronting(ring[(s + k) % n])) k++;
    const a = ring[s], b = ring[(s + k - 1) % n], rest = Array.from({ length: n - k }, (_, i) => ring[(s + k + i) % n]);
    ring.splice(0, n, a, b, ...rest);
    return { p0: a, p1: b, road: 'Newbury Street' };
  }
  const ROOFING = ['#4a4b4e', '#57534d', '#5d5b58', '#4d453e', '#3f4246'];
  function compact(ring, size) {
    let best = Infinity;
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i], q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      const a = ring.map(v => v[0] * u[0] + v[1] * u[1]), c = ring.map(v => v[1] * u[0] - v[0] * u[1]);
      best = Math.min(best, (Math.max(...a) - Math.min(...a)) * (Math.max(...c) - Math.min(...c)));
    }
    return Math.abs(size) > .74 * best;
  }
  let asPlanned = false;
  const shown = b => b.now ? { ...b, ...b.now, now: null } : b;
  function plan(b) {
    if (!asPlanned) b = shown(b);
    chinaEdge = false;
    const r = rng(b.id * 2654435761 + 977);
    const raw = b.ring, ring = [];
    for (let i = 0; i < raw.length - 1; i++) { const p = raw[i], q = ring[ring.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05) ring.push(p); }
    if (ring.length > 2 && Math.hypot(ring[0][0] - ring[ring.length - 1][0], ring[0][1] - ring[ring.length - 1][1]) < 0.05) ring.pop();
    const front = !asDrawn && bowed.has(b.id) && flatFront(ring);
    let A = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; A += p[0] * q[1] - q[0] * p[1]; }
    const ccw = A > 0, n = ring.length;
    const edges = ring.map((p0, i) => {
      const p1 = ring[(i + 1) % n], du = p1[0] - p0[0], dz = p1[1] - p0[1], l = Math.hypot(du, dz) || 1;
      const U = [du / l, dz / l], N = ccw ? [U[1], -U[0]] : [-U[1], U[0]];
      return { p0, p1, l, U, N, f: frame(p0, U, N), fac: null };
    });
    const y0 = SY + b.minH, H = SY + b.h;
    const low = b.h <= 25 && b.minH < 1;
    const wood = (decker && low && b.h >= 8 && b.h <= 20 && Math.abs(A) < 680) || !!b.wood;   // b.wood: ?facades=data, a wood-tagged frame house
    const style = federal && low ? 'brick' : southEnd && low && b.style === 'limestone' ? 'brownstone' : b.style;
    const st = STY[style] || STY.brick;
    const P = {
      ring, edges, y0, H, Hw: H, style, wood, obstacles: [],
      wallCol: jit(st.wall, r, 0.12), trim: jit(st.trims[Math.floor(r() * st.trims.length)], r, 0.06),
      frame: FRAMES[Math.floor(r() * FRAMES.length)], door: DOORS[Math.floor(r() * DOORS.length)],
      slate: jit(SLATE, r, 0.15), seed: b.id,
    };
    if ((federal && low) || wood) {
      P.frame = FRAMES[0];
      P.trim = jit([.78, .74, .65], r, .08);
      P.wallCol = wood ? K(jit(SIDING[Math.floor(r() * SIDING.length)], r), SURF.CLAPBOARD)
                       : K(jit([.235, .057, .033], r, .26), SURF.FLEMISH);
    }
    if (b.tint && b.facadeTag !== undefined && !wood && (style === 'plaster' || style === 'concrete' || style === 'metal' || style === 'clapboard')) {   // ?facades=data: the tag's own colour
      const c = new THREE.Color(b.tint); P.wallCol = K([c.r, c.g, c.b], st.wall.k || 0);
    }
    if (b.brick) { const c = new THREE.Color(b.brick); P.wallCol = K([c.r, c.g, c.b], st.wall.k || 0); }   // a known brick colour (aerial/northend-data.js)
    P.base = K(P.trim.map(c => c * .73), SURF.RUSTIC);
    P.kind = style === 'glass' ? 'glass' : style === 'stone' ? 'tower' : 'row';
    if (b.kit === 'block') P.kind = 'tower';          // ?facades=data: a block, shed or lab (fabric.js BLOCK / FAMILY), no stoops, shutters or mansard
    else if (b.kit === 'plain') P.kind = 'plain';
    if (b.minH > 1 || H - y0 < 4 || n < 3) P.kind = 'plain';
    if (front) {
      P.newFront = edges[0];
      const e = edges[0], near = world.nearestRoadPoint(...here((front.p0[0] + front.p1[0]) / 2 + e.N[0] * 2, (front.p0[1] + front.p1[1]) / 2 + e.N[1] * 2), front.road);
      front.roadDist = near?.dist ?? 14; front.width = near?.width ?? 8;
    }
    for (const fc of front ? [...b.fronts || facadesOf.get(b.id) || [], front] : b.fronts || facadesOf.get(b.id) || []) {
      const e = edges.find(e => Math.abs(e.p0[0] - fc.p0[0]) < 1e-6 && Math.abs(e.p0[1] - fc.p0[1]) < 1e-6);
      if (!e || e.l < 2.5) continue;
      const width = fc.width ?? world.nearestRoadPoint(...here((e.p0[0] + e.p1[0]) / 2, (e.p0[1] + e.p1[1]) / 2), fc.road)?.width ?? 8;
      // World probes roads from two metres in front of the wall.
      const setback = Math.max(0, fc.roadDist + 2 - width / 2);
      const ct = !ghostPlan && frontage(house, fc.road, fc.p0, fc.p1);   // Chinatown shopfronts: js/chinatown.js
      if (ct) chinaEdge = true;
      e.fac = { road: fc.road, garden: ct || shopAt(e.f,e.l/2) ? 0 : Math.max(0, Math.min(8, setback - 2.25)), shop: ct || SHOP_STREETS.has(fc.road) || (b.terrace || southEnd) && /^(Columbus Avenue|Tremont Street|Washington Street)$/.test(fc.road), setback, nb: fc.road === 'Newbury Street' };
    }
    // Pedestrian-market and wharf frontages often have no vehicular road.
    if ((house==='civic' || house==='northend') && P.kind==='row') for(const e of edges){
      if(!e.fac && e.l>5.6)e.fac={road:'',garden:0,shop:true,setback:0};
    }
    const hasFac = edges.some(e => e.fac);
    if (house === 'cambridgeport' && wood && P.kind === 'row' && (b.roof === 1 || b.roof === 2 || b.roof === 7) && b.roofH > 1.2 && compact(ring, A / 2)) {
      P.pitch = { rise: Math.min(b.roofH, (H - y0) * .42), hip: b.roof === 2 ? .8 : 0, top: H };
      P.H = P.Hw = H - P.pitch.rise;
    }
    if (P.kind === 'row' && hasFac && H - y0 >= 11 && !wood && (b.roof === 3 || (victorian && b.roof === 0 && r() < .7))) {
      P.mansard = true; P.roofH = b.roofH > 1.5 && b.roofH < 6 ? b.roofH : 3.2 + r() * 0.6; P.Hw = H - P.roofH; P.dm = P.roofH * 0.32;
    }
    // floors
    if (P.kind === 'row') {
      const shopAny = edges.some(e => e.fac && e.fac.shop);
      const yard = edges.reduce((m, e) => Math.max(m, e.fac?.garden || 0), 0);
      P.risers = federal || shopAny ? 1 : wood ? 3 : Math.max(1, Math.min(9, 1 + Math.floor((yard - (b.terrace ? -.08 : .92)) / .28)));
      P.fl1 = y0 + (shopAny ? 3.9 : P.risers * .165);
      const avail = P.Hw - P.fl1 - .75, nF = b.terrace && !shopAny && avail>=7.2 && avail<12.6 ? 3 : P.pitch ? Math.max(1, Math.round(avail / 2.9)) : wood ? 3 : Math.max(1, Math.floor(avail / 3.5 + .42));
      P.floors = []; for (let k = 0; k < nF; k++) P.floors.push(P.fl1 + k * avail / nF);
      P.fh = avail / nF;
      if (P.fh < 2.2) { P.kind = 'plain'; P.mansard = false; P.Hw = P.H; }
    } else if (P.kind === 'tower') {
      P.fl1 = y0 + 4.6; P.fh = 3.7; P.floors = [];
      for (let y = P.fl1; y + P.fh < H - 1.0; y += P.fh) P.floors.push(y);
    }
    // facade modules
    for (const e of edges) if (e.fac && P.kind === 'row') {
      const F = e.fac, L = e.l, nm = Math.max(1, Math.round(L / 7.6)), mw = L / nm;
      F.mods = [];
      for (let m = 0; m < nm; m++) {
        const m0 = m * mw, m1 = (m + 1) * mw, M = { m0, m1, cols: [], bay: null, door: null };
        if (!federal && !F.shop && mw >= 5.65 && F.setback > 2.45 && r() < (b.terrace ? .94 : wood ? .85 : style === 'brownstone' || southEnd ? .82 : .62)) {
          const bw = Math.min(4.6, Math.max(2.9, mw * .51)), left = r() < .5;
          const u0 = left ? m0 + 0.45 : m1 - 0.45 - bw;
          M.bay = { u0, u1: u0 + bw, p: 1.13, bow: !wood && r() < (b.terrace ? .96 : .65), y0 };
        }
        const flats = M.bay ? [[m0, M.bay.u0], [M.bay.u1, m1]] : [[m0, m1]];
        for (const [a, c] of flats) {
          const w = c - a - 0.7; if (w < 1.2) continue;
          const k = Math.max(1, Math.floor((federal ? w + .65 : w) / (federal ? 2.23 : 2.25)));
          for (let i = 0; i < k; i++) M.cols.push(a + 0.35 + w * (i + 0.5) / k);
        }
        if (!F.shop && M.cols.length) {
          const di = M.bay ? (M.bay.u0 - m0 > m1 - M.bay.u1 ? 0 : M.cols.length - 1) : (r() < 0.5 ? 0 : M.cols.length - 1);
          const u = M.cols[di], porch = wood && F.setback >= 2.75;
          const landing = porch ? 1.45 : P.risers > 1 ? .92 : .42;
          const rise = Math.min(P.risers, Math.max(1, 1 + Math.floor((F.setback - 1.25 - landing) / .28)));
          M.door = { u, rise, porch, landing, end: landing + (rise - 1) * .28, floor: y0 + rise * .165 };
        }
        F.mods.push(M);
      }
      if (F.nb) F.mods.forEach((M, mi) => nb.planModule(P, e, F, M, mi));
    }
    // a side wall beside a Newbury corner, open to the street rather than hidden by a neighbour, carries the shopfronts round
    if (P.kind === 'row') edges.forEach((e, i) => {
      const F = e.fac; if (F?.nb || e.l < 5.5) return;
      const nx = edges[(i + 1) % edges.length], pv = edges[(i + edges.length - 1) % edges.length];
      const atEnd = nx.fac?.nb, atStart = !atEnd && pv.fac?.nb;
      if (!atEnd && !atStart) return;
      const w = nb.wrapSpan(F || { mods: [] }, e.l, !!atStart);
      if (!w) return;
      for (const u of [w.u0 + .5, (w.u0 + w.u1) / 2, w.u1 - .5]) if (coveredAt(...here(e.p0[0] + e.U[0] * u + e.N[0] * 1.8, e.p0[1] + e.U[1] * u + e.N[1] * 1.8), b.host ?? b.id)) return;
      e.wrapNb = w; if (F) F.wrap = w;
    });
    // obstacles: bays, stoops, garden fences
    for (const e of edges) if (e.fac && e.fac.mods) for (const M of e.fac.mods) {
      const point = ([u, d]) => { const p = W(e.f, u, d, 0); return [p[0], p[2]]; };
      if (M.bay) P.obstacles.push(baySpine(M.bay).map(point));
      if (M.door) {
        const { u, end } = M.door;
        M.step = P.obstacles.length;
        P.obstacles.push([[u - .95, 0], [u + .95, 0], [u + .95, end], [u - .95, end]].map(point));
      }
      if (M.nb?.pit) { const { u0, u1, D } = M.nb.pit; P.obstacles.push([[u0 - .2, 0], [u1 + .2, 0], [u1 + .2, D + .2], [u0 - .2, D + .2]].map(point)); }
    }
    for (const e of edges) if (e.fac && e.fac.garden >= 1.2 && P.kind === 'row' && !e.fac.nb) {
      const g = e.fac.garden;
      e.fac.fences = [];
      walkFence(e.fac.mods, e.l, (a, b) => {
        e.fac.fences.push(P.obstacles.length);
        P.obstacles.push([[a, g - .1], [b, g - .1], [b, g + .1], [a, g + .1]].map(([uu, dd]) => { const p = W(e.f, uu, dd, 0); return [p[0], p[2]]; }));
      });
    }
    for (const e of edges) {
      const shops = stores.get(e.p0);
      if (shops && e.fac) e.fac.stores = shops;
      else if (shops) e.ped = shops;
    }
    P.chinaEdge = chinaEdge;
    opts.veil?.(b, P);
    return P;
  }

  // inset top ring: facade edges move in by dm (mansard), others stay
  function topRing(P) {
    const n = P.ring.length, E = P.edges, off = E.map(e => (P.mansard && e.fac ? P.dm : 0));
    return P.ring.map((v, i) => {
      const a = E[(i - 1 + n) % n], b = E[i], oa = off[(i - 1 + n) % n], ob = off[i];
      if (!oa && !ob) return v;
      const pa = [v[0] - a.N[0] * oa, v[1] - a.N[1] * oa], pb = [v[0] - b.N[0] * ob, v[1] - b.N[1] * ob];
      const cr = a.U[0] * b.U[1] - a.U[1] * b.U[0];
      if (Math.abs(cr) < 0.08) return oa > ob ? pa : pb;
      const t = ((pb[0] - pa[0]) * b.U[1] - (pb[1] - pa[1]) * b.U[0]) / cr;
      const q = [pa[0] + a.U[0] * t, pa[1] + a.U[1] * t];
      const mv = Math.hypot(q[0] - v[0], q[1] - v[1]), lim = 3 * Math.max(oa, ob);
      return mv > lim ? [v[0] + (q[0] - v[0]) * lim / mv, v[1] + (q[1] - v[1]) * lim / mv] : q;
    });
  }

  // A wall nothing leans against: no other building a metre away from its middle or either third.
  function openWall(b, e) {
    if (b.minH > 1 || b.h - b.minH < 5 || e.l < 3) return false;
    return e.open ??= b.open ? b.open.has(e.p0) : [.25, .5, .75].every(t => !world.collide(...here(e.p0[0] + (e.p1[0] - e.p0[0]) * t + e.N[0], e.p0[1] + (e.p1[1] - e.p0[1]) * t + e.N[1]), .2).hit);
  }

  // ---------- emit one building ----------
  const movers = new Map();
  function emit(b, lod, T) {
    if (b.detached || !b.look) return draw(b, lod, T);
    if (b.look.gone) return;
    stock(b.look);
    abroad(b.look, lod, T);
  }
  function stock(look) { if (!look.ready) { look.ready = true; for (const [p, shops] of look.stores) stores.set(p, shops); } }
  function abroad(look, lod, T, P) {
    const into = movers.get(look.home) || movers.set(look.home, mover(look.home, opts.district)).get(look.home);
    const list = [T.body, T.glass, T.iron, T.shop, T.sign, ...Object.values(T.kit?.batches || {})], from = list.map(g => g.count === undefined ? g.p.length : g.count * 3), extra = T.kit?.extras.length;
    dwell(look.home);
    try { draw(look, lod, T, P); } finally { dwell(opts.district); }
    list.forEach((g, i) => into.solid(g, from[i]));
    T.kit?.extras.slice(extra).forEach(into.loose);
  }
  function draw(b, lod, T, P = b.detached ? null : plan(b)) {
    if (!P) return;
    b = shown(b);
    if (b.through) (T.open ??= []).push(b.through);
    const r = rng(P.seed * 7919 + 13);
    elevation(b,P,house);
    // Only apply relief after the fabric builder accepts a wall. Upper
    // parts, suppressed duplicates and setback shafts don't own a street base.
    if (T.kit && P.detail) {
      if (P.kind==='tower') P.decorate=()=>relief(T.kit,P,e=>openWall(b,e),shopAt);
      else relief(T.kit,P,e=>openWall(b,e),shopAt);
    }
    bldNight = rng(P.seed * 40503 + 29)();
    T.trim = P.trim; T.frame = P.frame; T.transom = [.052, .081, .101];
    T.base = P.base; T.baseHeight = 0;
    const { y0, H, Hw, edges } = P, col = P.wallCol;
    const top = topRing(P), n = P.ring.length;
    if (T.kit) frontages(T.kit, P, house, shopAt);
    if (T.kit && dress(b, P, T.kit, house)) {   // towers, blocks and roofs: js/aerial/fabric.js
      if (P.kind !== 'row' && lod < 2) for (const e of edges) if (e.fac?.nb) nb.blockBase(P, e, T, lod);
      return;
    }
    if (P.kind === 'glass') return emitGlass(P, lod, T, top);
    // walls
    edges.forEach((e, i) => {
      if (e.wrapNb) nb.cornerWrap(P, e, T, lod, e.wrapNb);
      const t0 = top[i], t1 = top[(i + 1) % n];
      const sloped = P.mansard && e.fac;
      if (e.fac && P.kind === 'row') emitRowFacade(P, e, lod, T, r);
      else if (e.fac && P.kind === 'tower') emitTowerFacade(P, e, lod, T, r, false);
      else if (P.kind === 'tower' && e.l > 4) emitTowerFacade(P, e, lod, T, r, true);
      if (sloped) {
        const nn = nrm3([e.N[0] * P.roofH, P.dm, e.N[1] * P.roofH]);
        poly(T.body, [[e.p0[0], Hw, e.p0[1]], [e.p1[0], Hw, e.p1[1]], [t1[0], H, t1[1]], [t0[0], H, t0[1]]], nn, P.slate);
        if (P.kind === 'row') emitDormers(P, e, lod, T, r);
      } else if ((!e.fac && !(P.kind === 'tower' && e.l > 4)) || P.kind === 'plain') {
        const prev = edges[(i - 1 + n) % n], next = edges[(i + 1) % n];
        const h0 = P.mansard && prev.fac ? Hw : H, h1 = P.mansard && next.fac ? Hw : H;
        if (e.ped) {
          // Keep the free wall above the new ground floor, including its original roof line.
          const n = Math.max(1, Math.round(e.l / 7.6));
          const mods = Array.from({ length: n }, (_, i) => ({ m0: e.l * i / n, m1: e.l * (i + 1) / n, cols: [] }));
          const fac = { mods, garden: 0, stores: e.ped };
          emitRowFacade({ ...P, Hw: y0 + 3.9 }, { ...e, fac }, lod, T, rng(P.seed));
        }
        const base = e.ped ? y0 + 3.9 : y0;
        const hb = T.kit && (!e.fac || P.kind==='plain') && (e.ped || P.detail && e.fac || openWall(b, e)) ? Math.min(h0, h1) : base;   // rear and free side walls get windows
        if (hb > base) {
          const turn = -e.U[1] * e.N[0] + e.U[0] * e.N[1] < 0, [u, v] = turn ? [e.p1, e.p0] : [e.p0, e.p1];
          const start = T.kit.batches.facade.p.length;
          T.kit.wall(u, v, base - SY, hb - SY, { wall: col, finish: col.k || 0, glass: '#39434a', refl: .22, bay: P.detail ? 2.48+P.seed%6*.2 : 2.9, floor: P.fh || 3.3, win: P.detail ? [.54, .65] : [.36, .52], recess: P.detail ? .47 : .14, bars: [0, 1], seed: P.seed % 17 });
          if (T.kit.stones && P.detail && !P.wood && !e.ped && e.l >= 3 && hb-base >= 7 && T.kit.batches.facade.p.length > start) T.kit.stones.push([start / 3, P.detail.trim, 1]);
          if (hb >= H) return;
        }
        const pts = [[e.p0[0], hb, e.p0[1]], [e.p1[0], hb, e.p1[1]], [e.p1[0], h1, e.p1[1]]];
        if (h1 < H) pts.push([t1[0], H, t1[1]]);
        if (h0 < H) pts.push([t0[0], H, t0[1]]);
        pts.push([e.p0[0], h0, e.p0[1]]);
        const band = P.mansard && hb > base && hb < H;
        poly(T.body, pts, band ? nrm3([e.N[0] * P.roofH, P.dm, e.N[1] * P.roofH]) : [e.N[0], 0, e.N[1]], band ? P.slate : col);
      } else if (P.kind === 'tower') { /* facade emitted above */ }
    });
    // roof
    if (P.pitch && T.kit) {
      T.kit.pitched(P.ring, H - SY, P.pitch.top - SY, ROOFING[P.seed % ROOFING.length], { hip: P.pitch.hip, finish: SURF.NONE, gable: col, gableFinish: col.k || 0, eaves: .32 });
    } else if (!T.kit || !roofTop(b, P, T.kit, house, top, H - SY)) {
      const tris = THREE.ShapeUtils.triangulateShape(top.map(p => new THREE.Vector2(p[0], p[1])), []);
      const ri = top.map(p => T.body.v(p[0], H, p[1], 0, 1, 0, p[0], p[1], TAR));
      for (const t of tris) T.body.tri(ri[t[0]], ri[t[1]], ri[t[2]], 0, 1, 0);
    }
    if (P.kind === 'tower' && !lod) for (const e of edges) if (e.l > 2) sweep(T.body, e.f, [[0, 0], [e.l, 0]], H - 0.25, P_TOWER_CORNICE, P.trim);
    if (P.kind === 'row') emitChimneys(P, T, r, lod);
    if (!lod && P.kind === 'row' && !P.pitch && (P.wood || house === 'civic' || house === 'northend') && P.seed % 5 === 0) roofWalk(P, T);
  }

  // No shop tags in the district exports. Estimated retail stretches, in the named map's
  // metres so the same blocks agree across seams. Keep projecting bays and residential yards.
  const shoppingBlocks = {
    'Hanover Street':    ['civic', 1, -641, -302],
    'Salem Street':      ['civic', 1, -596, -344],
    'Tremont Street':    ['common', 1, -132, 317],
    'Washington Street': ['common', 1, -168, 178],
    'Winter Street':     ['common', 0, 258, 402],
    'Summer Street':     ['common', 0, 402, 558],
    'Cambridge Street':  ['beacon', 0, -186, 362],
  };
  // These three pedestrian runs are missing from world.facades. Match the mapped centreline,
  // outward normal and pavement distance, not every wall inside a shopping-area rectangle.
  const pedestrian = [
    ['Winter Street', 258.3, -95.6, 401.9, -5.9],
    ['Washington Street', 342.9, 66.2, 547.9, -177.2],
    ['Summer Street', 401.9, -5.9, 462.6, 49.6],
  ];
  function pedestrianRoad(e) {
    if (e.l < 4 || !['common', 'civic', 'beacon'].includes(opts.district)) return;
    const [x, z] = convert(opts.district, 'common', (e.p0[0] + e.p1[0]) / 2, (e.p0[1] + e.p1[1]) / 2);
    if (x < 245 || x > 562 || z < -193 || z > 83) return;
    for (const [name, a, b, c, d] of pedestrian) {
      const dx = c - a, dz = d - b, l = Math.hypot(dx, dz);
      const t = ((x - a) * dx + (z - b) * dz) / (l * l);
      if (t < 0 || t > 1 || Math.abs(dx * e.N[0] + dz * e.N[1]) > .35 * l) continue;
      const gap = (a + t * dx - x) * e.N[0] + (b + t * dz - z) * e.N[1];
      if (gap > 3 && gap < 13) return name;
    }
  }
  function shopFront(e, F) {
    const [x, z] = e.p0;
    if (house === 'civic' && x > 65 && x < 280 && z > -112 && z < 32) return false;
    if (F.shop) return true;
    const block = shoppingBlocks[F.road];
    if (!block || F.garden >= 1.2 || e.l < 4 || !MAPS[house]) return false;
    const [map, axis, lo, hi] = block;
    const p = convert(house, map, (x + e.p1[0]) / 2, (z + e.p1[1]) / 2);
    // Exclude streets of the same name in Cambridge, Charlestown and the South End.
    if (map === 'beacon' && (p[1] > -280 || p[1] < -370 || e.N[1] > 0)) return false;
    if (map === 'civic' && (p[0] < 30 || p[0] > 346)) return false;
    if (map === 'common' && (p[0] < 55 || p[0] > 570 || p[1] < -190 || p[1] > 330)) return false;
    if (F.road === 'Tremont Street' && e.N[0] > -.4) return false;
    return p[axis] >= lo && p[axis] <= hi;
  }

  // Choose once in map order, never in camera/tile order. Keep the same room behind every pane.
  const neighbours = new Map(), totals = new Map(); let turns = null;
  const paints = [...DOORS, [.025, .065, .12], [.18, .14, .09], [.09, .12, .135], [.28, .22, .16],
    [.06, .14, .15], [.16, .09, .06], [.35, .31, .23], [.08, .06, .12], [.14, .16, .08],
    [.21, .09, .09], [.14, .18, .2], [.03, .085, .075]];
  function fascia(x, z, room, pick) {
    const a = Math.floor(x / 12), b = Math.floor(z / 12), key = a * 65536 + b;
    const used = new Set();
    for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) {
      for (const q of neighbours.get(i * 65536 + j) || [])
        if (q.room === room && Math.hypot(q.x - x, q.z - z) < 12) used.add(q.paint);
    }
    let paint = Math.floor(pick() * 8); // reserve the second set for densely packed rows
    for (let i = 0; i < paints.length && used.has(paint); i++) paint = (paint + 1) % paints.length;
    if (turns) return paint;
    if (!neighbours.has(key)) neighbours.set(key, []);
    neighbours.get(key).push({ x, z, room, paint });
    return paint;
  }
  function takeTurns(street, seed, p0, U, mods) {
    const list = [];
    for (const m of mods) {
      const parts = m.m1 - m.m0 > 9 ? 2 : 1;
      for (let i = 0; i < parts; i++) {
        const u = m.m0 + (i + .5) * (m.m1 - m.m0) / parts;
        const x = p0[0] + U[0] * u, z = p0[1] + U[1] * u;
        const pick = rng(seed * 3571 + Math.round(10 * (x + z * 37)));
        const food = street === 'Hanover Street' || street === 'Salem Street';
        const count = (totals.get(street) || 0) + 1;
        if (!turns) totals.set(street, count);
        let room = count % 12 === 0 ? 1 : food || pick() < .38 ? 2 : pick() < .55 ? 0 : 3;
        // Adjacent display bays on a long frontage should not show the same fixtures.
        if (!food && list.at(-1)?.room === room) room = room === 3 ? 2 : room === 2 ? 0 : 3;
        const paint = fascia(x, z, room, pick);
        list.push({ street, room, paint, side: pick() < .5 ? -1 : 1, style: Math.floor(pick() * 6),
          theme: pick() * .39, kind: room === 2 ? 'cafe' : 'shop' });
      }
    }
    return list;
  }
  const oldShops = (world.vacant || []).flatMap(v => HEROES.filter(h => h.oldShops).flatMap(h => {
    const at = p => h.home === opts.district ? p : convert(h.home, opts.district, ...p), { spot, street, wall, bays } = h.oldShops;
    const [x, z] = at(spot);
    if (Math.hypot(v.c[0] - x, v.c[1] - z) > 1) return [];
    const [a, b] = wall.map(at), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [{ id: v.id, street, p0: a, U: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], mods: Array.from({ length: bays }, (_, i) => ({ m0: l * i / bays, m1: l * (i + 1) / bays })) }];
  }));
  function planStores(P, e) {
    if (P.kind !== 'row' || P.chinaEdge || (e.wrapNb && !e.fac) || P.Hw - P.y0 < 3.9) return;
    let F = e.fac;
    const road = !F?.road && pedestrianRoad(e);
    if (!F && road) {
      const n = Math.max(1, Math.round(e.l / 7.6));
      F = { road, garden: 0, mods: Array.from({ length: n }, (_, i) => ({ m0: e.l * i / n, m1: e.l * (i + 1) / n })) };
    }
    if (!F?.mods || F.nb || !shopFront(e, F) || F.mods.some(m => m.bay)) return;
    if (shopWalls.some(wall => {
      const a = wall[0], b = wall[1], pad = wall.slim ? 1.7 : .8;
      if (wall.length === 2 && (Math.min(a[0], b[0]) > Math.max(e.p0[0], e.p1[0]) + pad ||
          Math.max(a[0], b[0]) < Math.min(e.p0[0], e.p1[0]) - pad ||
          Math.min(a[1], b[1]) > Math.max(e.p0[1], e.p1[1]) + pad ||
          Math.max(a[1], b[1]) < Math.min(e.p0[1], e.p1[1]) - pad)) return false;
      const inset = wall.slim ? .9 : 0, ends = [e.p0.map((v, i) => v + e.U[i] * inset), e.p1.map((v, i) => v - e.U[i] * inset)];
      return ends.some(p => claimed([wall], ...p)) || wall.some(p => claimed([ends], ...p));
    })) return;
    for (const index of F.fences || []) retired.add(P.obstacles[index]);
    const street = road || F.road;
    for (const m of F.mods) if (m.step !== undefined) retired.add(P.obstacles[m.step]);
    const shops = takeTurns(street, P.seed, e.p0, e.U, F.mods), had = turns?.get(e.p0);
    stores.set(e.p0, had?.length === shops.length ? had : shops);
  }

  function planShops(b, P) {
    if (b.before) {
      const now = Object.fromEntries(Object.keys(b.before).map(k => [k, b[k]])), had = new Map();
      Object.assign(b, b.before);
      const W = plan(b);
      Object.assign(b, now);
      for (const e of W.edges) { planStores(W, e); if (stores.has(e.p0)) { had.set(e.p0, stores.get(e.p0)); stores.delete(e.p0); } }
      turns = had;
    }
    for (const e of P.edges) planStores(P, e);
    turns = null;
  }

  function emitRowFacade(P, e, lod, T, r) {
    const F = e.fac, f = e.f, { y0, Hw } = P, col = P.wallCol;
    const openShop = !!F.stores;
    let storeIndex = 0;
    const ornate = victorian && !F.shop && !openShop && !P.wood;
    T.baseHeight = ornate ? Math.min(P.fl1, y0 + 1.5) : F.nb ? y0 + (F.mods.some(M => M.nb?.kind === 'stoop') ? 1.0 : .45) : 0;
    const ops = [], outline = [[0, 0]];
    for (const M of F.mods) {
      // Vary individual houses within a single mapped row without moving a
      // landing or consuming any draws from the building's random stream.
      const chestnut = federal && F.road === 'Chestnut Street';
      const house = (P.seed + Math.round(M.m0 / (M.m1-M.m0))) % 5;
      if (chestnut && !lod && M.door) {
        const u = M.door.u, y = M.door.floor + 2.88;
        box(T.body,f,u-.96,u+.96,y,y+.15,0,.18,P.trim);
        if (house%2) for (const s of [-1,1]) {
          const t = u+s*.85;
          box(T.body,f,t-.073,t+.073,M.door.floor,y,0,.12,P.trim);
        }
        box(T.body,f,M.m0,M.m1,Hw-.43,Hw-.29,0,.16+house*.05,house%2 ? P.trim : IRON);
      }
      // flat-part openings
      for (const u of M.cols) {
        const isDoor = !F.nb && M.door && Math.abs(M.door.u - u) < 1e-6;      // Newbury stoop doors come from nb.shopOps
        P.floors.forEach((fy, k) => {
          const sill = fy + (k === 0 ? 0.45 : 0.75), topY = fy + P.fh + (k===0 ? P.detail?.lift||0 : 0) - (k === 0 ? 0.3 : 0.55), w = P.detail ? .48 + (house%5)*.052 : chestnut ? .47 + house*.036 : k === 0 ? 0.6 : 0.55;
          if (isDoor && (k === 0 || M.door.porch)) {
            const bottom = k === 0 ? M.door.floor : fy;
            const arch = (chestnut ? house!==1 && house!==3 : federal || (ornate && P.seed % 3 === 1)) && k === 0;
            const wd = arch ? .79 : .64;
            ops.push({ u0: u - wd, u1: u + wd, v0: bottom, v1: Math.min(bottom + 2.88, fy + P.fh - .15), depth: P.wood ? .16 : federal ? .32 : .41, kind: 'door', arch, col: chestnut ? DOORS[house%4] : P.door });
          } else ops.push({ u0: u - w, u1: u + w, v0: sill, v1: Math.max(sill + 1.12, topY), depth: P.wood ? .11 : .2, kind: 'win', col: winCol(r), ornate, shutters: federal && (k > 0 || !F.shop) && (!chestnut || house===0 || house===2 && k>0 || house===4 && k<2) });
        });
        if (F.shop) continue;
        if (!isDoor && P.fl1 - y0 > 1.2) ops.push({ u0: u - 0.45, u1: u + 0.45, v0: y0 + 0.35, v1: Math.min(P.fl1 - .3, y0 + 1.18), depth: 0.18, kind: 'base', col: winCol(r) });
      }
      if (F.nb) {
        // Newbury: own shopfronts. Same number of draws from r as the generic shop path, so roofs and dormers stay as they were.
        if (M.m1 - M.m0 >= 2) nb.burnShop(r, M.m1 - M.m0 > 9 ? 2 : 1);
        nb.shopOps(P, M, ops, winCol, rng(P.seed * 3571 + Math.round(M.m0 * 10)));
      } else if (F.shop || openShop) {
        const a = M.m0, c = M.m1;
        const w = c - a; if (w < 2) continue;
        const parts = w > 9 ? 2 : 1;
        for (let k = 0; k < parts; k++) {
          const s0 = a + 0.45 + (w - 0.9) * k / parts + (k ? 0.25 : 0), s1 = a + 0.45 + (w - 0.9) * (k + 1) / parts - (k < parts - 1 ? 0.25 : 0);
          const col = F.shop ? shopCol(r) : null;
          const opening = { u0: s0, u1: s1, v0: y0 + .12, v1: y0 + 3.1, depth: .3 };
          if (!openShop) { ops.push({ ...opening, kind: 'shop', col }); continue; }
          const store = F.stores[storeIndex++], doorW = 1.22;
          // The hand-built Newbury return stands proud of these panes. Leave its own fascia clear.
          const wrapped = F.wrap && s0 < F.wrap.u1 && s1 > F.wrap.u0;
          const doorU = (s0 + s1) / 2 + store.side * (s1 - s0 - doorW) / 2;
          ops.push({ ...opening, kind: 'sf', part: { doorU, doorW }, nb: store });
          if (wrapped) continue;
          // Blank painted fascia, with a projecting cap and a narrow lower rail.
          const paint = paints[store.paint];
          if (lod) {
            rect(T.body, f, s0 - .16, s1 + .16, y0 + 3.12, y0 + 3.74, .07, paint);
            continue;
          }
          box(T.body, f, s0 - .16, s1 + .16, y0 + 3.12, y0 + 3.74, 0, .12, paint, true);
          for (const h of [3.12, 3.7]) box(T.body, f, s0 - .2, s1 + .2, y0 + h, y0 + h + .06, 0, .18, P.trim, true);
        }
      }
      if (M.bay) {
        const B = M.bay, pts = baySpine(B);
        outline.push(...pts);
        for (let s = 0; s < pts.length - 1; s++) {
          const a = pts[s], c = pts[s + 1], du = c[0] - a[0], dd = c[1] - a[1], l = Math.hypot(du, dd);
          const Uw = [f.U[0] * du / l + f.N[0] * dd / l, f.U[1] * du / l + f.N[1] * dd / l];
          const Nw = [f.U[0] * (-dd / l) + f.N[0] * (du / l), f.U[1] * (-dd / l) + f.N[1] * (du / l)];
          const p0 = W(f, a[0], a[1], 0), ff = frame([p0[0], p0[2]], Uw, Nw), bops = [];
          if (l >= .86) {
            const w = Math.min(0.52, (l - 0.35) / 2), um = l / 2;
            P.floors.forEach((fy, k) => bops.push({ u0: um - w, u1: um + w, v0: fy + (k === 0 ? .45 : .75), v1: fy + P.fh - (k === 0 ? .3 : .55), depth: P.wood ? .11 : .18, kind: 'win', col: winCol(r), ornate }));
            if (B.y0 <= y0 + 0.01 && P.fl1 - y0 > 1.2) bops.push({ u0: um - Math.min(0.42, w), u1: um + Math.min(0.42, w), v0: y0 + 0.35, v1: P.fl1 - 0.3, depth: 0.16, kind: 'base', col: winCol(r) });
          }
          wall(T, ff, 0, l, B.y0, Hw, bops, col, lod);
          if (P.detail && !lod) for (const fy of P.floors.slice(1))
            box(T.body,ff,0,l,fy-.22,fy+.11,0,.14,P.trim,true);
        }
        poly(T.body, pts.map(p => W(f, p[0], p[1], Hw + .012)), UP, SLATE);
      }
    }
    outline.push([e.l, 0]);
    // On a converted house front only, the shop takes the place of the ground-floor sash row.
    // Build the original openings first so the upper storeys keep their random colours.
    if (openShop && P.fl1 < y0 + 3.1) {
      for (let i = ops.length - 1; i >= 0; i--)
        if (ops[i].kind !== 'sf' && ops[i].v0 < y0 + 3.8) ops.splice(i, 1);
    } else if (openShop || shopWalls.length) for (let i = ops.length - 1; i >= 0; i--) {
      const o = ops[i]; if (o.kind !== 'door' && o.kind !== 'base' || (!openShop && !shopAt(f, (o.u0 + o.u1) / 2))) continue;
      const w = o.kind === 'door' && ops.find(q => q.kind === 'win' && Math.abs(q.v0 - P.floors[0] - .45) < .01);      // the door's bay gets the same window above the shop as its neighbours
      if (w) { const u = (o.u0 + o.u1) / 2; ops[i] = { ...w, u0: u - .6, u1: u + .6 }; } else ops.splice(i, 1);
    }
    // Size projecting surrounds to the openings after shops have claimed their bays.
    if (P.detail && !lod && F.mods.length && Hw===P.Hw) {
      const accent = P.detail.seed%3 ? [.68,.56,.4] : [.46,.42,.37];
      for (const o of ops) {
        if (!['win','door','shop'].includes(o.kind) || (openShop || P.chinaEdge) && o.v0<4 || shopAt(f,(o.u0+o.u1)/2)) continue;
        const a=o.u0, b=o.u1, y=o.v1;
        if (o.kind==='win') {
          if (mobile) rect(T.body,f,a-.1,b+.1,y,y+.21,.12,accent);
          else {
            box(T.body,f,a-.135,b+.135,y-.012,y+.23,0,.2,accent,true);
            box(T.body,f,a-.17,b+.17,o.v0-.17,o.v0+.012,0,.27,accent,true);
            if (P.detail.seed%2) box(T.body,f,(a+b)/2-.12,(a+b)/2+.12,y-.04,y+.32,.15,.24,P.trim,true);
          }
        } else {
          for(const u of [a-.11,b+.11])box(T.body,f,u-.1,u+.1,o.v0,y,0,.23,accent);
          box(T.body,f,a-.31,b+.31,y-.012,y+.23,0,.42,accent,true);
        }
      }
    }
    // flat walls between bays
    let u = 0;
    const bays = F.mods.filter(M => M.bay).map(M => M.bay);
    for (const B of bays) { wall(T, f, u, B.u0, y0, Hw, ops, col, lod); u = B.u1; }
    wall(T, f, u, e.l, y0, Hw, ops, col, lod);
    // cornice, water table, shop sign band
    sweep(T.body, f, outline, Hw, lod ? ornate ? P_MID_CORNICE : P_MID : ornate ? P_CORNICE : P_EAVES, P.trim, !lod);
    if (lod && ornate) {
      if (F.mods.every(m => !m.door || m.door.floor >= P.fl1)) sweep(T.body, f, outline, P.fl1, P_MID_BAND, P.trim, false);
      if (P.floors.length > 1) sweep(T.body, f, outline, P.floors[1], P_MID_BAND, P.trim, false);
    }
    if (!lod && ornate) {
      if (F.mods.every(m => !m.door || m.door.floor >= P.fl1)) sweep(T.body, f, outline, P.fl1, P_BAND, P.trim, false);
      if (P.floors.length>1) sweep(T.body,f,outline,P.floors[1],P_BAND,P.trim,false);
      rainGoods(P,e,T,outline);
      ornament(P, e, T);
    }
    if (F.nb) { jit([0.12, 0.12, 0.13], r, 0.5); nb.fasciaAndAwnings(P, e, T, lod); }
    else if (openShop) { if (F.shop) r(); } // original sign-band jitter
    else if (F.shop) box(T.body, f, 0, e.l, y0 + 3.15, y0 + 3.75, 0, 0.12, jit([0.12, 0.12, 0.13], r, 0.5), true);
    if (lod === 0) emitStreetEdge(P, e, T, r, openShop);
  }
  function baySpine(B) {
    const { u0, u1, p } = B;
    if (!B.bow) return [[u0, 0], [u0 + p * 0.75, p], [u1 - p * 0.75, p], [u1, 0]];
    const pts = [], uc = (u0 + u1) / 2, hw = (u1 - u0) / 2;
    for (let k = 0; k <= 5; k++) { const a = Math.PI - k * Math.PI / 5; pts.push([uc + hw * Math.cos(a), p * Math.sin(a)]); }
    return pts;
  }

  function rainGoods(P,e,T,outline) {
    const f=e.f, H=P.Hw;
    sweep(T.body,f,outline,H,P_GUTTER,COPPER);
    for (let i=1; i<outline.length; ++i) {
      const [u,d]=outline[i-1], du=outline[i][0]-u, dd=outline[i][1]-d;
      const length=Math.hypot(du,dd), count=Math.floor(length/(mobile ? .41 : .29));
      if (!count) continue;
      const p=W(f,u,d,0);
      const along=f.U.map((v,j)=>(v*du+f.N[j]*dd)/length);
      const out=f.U.map((v,j)=>(f.N[j]*du-v*dd)/length);
      const face=frame([p[0],p[2]],along,out);
      for(let j=0;j<count;j++) {
        const x=(j+.5)*length/count;
        if (mobile) {
          rect(T.body,face,x-.062,x+.062,H-.44,H-.30,.222,P.trim);
          poly(T.body,[W(face,x-.062,.137,H-.44),W(face,x+.062,.137,H-.44),
            W(face,x+.062,.222,H-.44),W(face,x-.062,.222,H-.44)],DOWN,P.trim);
        } else box(T.body,face,x-.062,x+.062,H-.44,H-.30,.137,.222,P.trim,true);
      }
    }
    for (const m of e.fac.mods) {
      // Choose the wider pier, staying clear of door casings and consoles.
      const u = m.bay && m.bay.u0-m.m0 < .5 ? m.m1-.37 : m.m0+.37;
      if (m.door && Math.abs(m.door.u-u)<.99) continue;
      turned(T.body,f,u,.117,P.y0,[[0,.051],[H-P.y0-.49,.051]],COPPER,mobile?6:10);
      for(let y=P.y0+.45; y<H-.6; y+=P.fh) {
        box(T.body,f,u-.076,u+.076,y-.023,y+.023,0,.177,COPPER,true);
      }
    }
  }

  // S-scroll consoles with a pair of opposed volutes. The profile closes
  // against the wall and is shared by all brackets in a tile.
  const P_SCROLL = [[0,-.94],[.12,-.94],[.175,-.89],[.17,-.82],[.13,-.76],[.14,-.69],
                    [.21,-.58],[.32,-.51],[.39,-.46],[.412,-.37],[.38,-.28],[.31,-.24],[0,-.22]];
  function ornament(P, e, T) {
    const f = e.f, H = P.Hw;
    const shadow = P.trim.map(c => c * .48);
    for (const m of e.fac.mods) {
      for (const u of [m.m0 + .19, m.m1 - .19]) {
        sweep(T.body, f, [[u - .099, 0], [u + .099, 0]], H, P_SCROLL, P.trim);
        if (mobile) continue;
        for (const side of [-1, 1]) {
          const normal = side > 0 ? vU(f) : neg(vU(f));
          for (const [d, y, rad, dir] of [[.3, -.365, .1, 1], [.09, -.853, .069, -1]]) {
            const at = (i, edge) => {
              const a = i * dir * Math.PI / 5, r = rad * (.87 - i * .055 + edge);
              return W(f, u + side * .104, d + r * Math.cos(a), H + y + r * Math.sin(a));
            };
            for (let i = 0; i < 12; i++) poly(T.body, [at(i,0), at(i+1,0), at(i+1,.21), at(i,.21)], normal, shadow);
          }
        }
      }
      // A shallow pediment with moulded rakes and leaf acroteria.
      if (m.door && P.seed % 3 !== 1 && P.fh >= 3.1) {
        const { u, floor } = m.door, h = floor + 3.1;
        poly(T.body, [W(f, u-.9, .065, h), W(f, u, .065, h+.28), W(f, u+.9, .065, h)], vN(f), P.trim);
        for (const side of [-1, 1]) {
          const x = u + side * .9;
          const a = W(f, x, .19, h), b = W(f, u, .19, h + .28);
          const c = W(f, u, .19, h + .34), d = W(f, x, .19, h + .06);
          poly(T.body, [a,b,c,d], vN(f), P.trim);
          poly(T.body, [a,b,W(f,u,0,h+.28),W(f,x,0,h)], nrm3([-side*f.U[0]*.28,-.9,-side*f.U[1]*.28]), shadow);
          poly(T.body, [c,d,W(f,x,0,h+.06),W(f,u,0,h+.34)], nrm3([side*f.U[0]*.28,.9,side*f.U[1]*.28]), P.trim);
          box(T.body, f, x-.085, x+.085, h+.04,h+.115,0,.16,P.trim);
          const bud = W(f, x, .09, h+.302);
          for (const s of [-1, 1]) poly(T.body, [W(f,x+s*.068,.105,h+.115), W(f,x,.157,h+.115), bud], nrm3([f.N[0]+s*f.U[0],.22,f.N[1]+s*f.U[1]]), P.trim);
        }
      }
    }
  }

  function roofWalk(P, T) {
    const e = P.edges.find(e => e.fac && e.l >= 5.2);
    if (!e) return;
    const f = e.f, u = e.l/2, H = P.H, d = -3.2;
    // Reject decks whose corners would hang over a stepped or shallow footprint.
    const within = ([x, , z]) => {
      let inside = false;
      for (const {p0: a, p1: b} of P.edges) if ((a[1] > z) !== (b[1] > z) &&
          x < (b[0]-a[0]) * (z-a[1]) / (b[1]-a[1]) + a[0]) inside = !inside;
      return inside;
    };
    for (const x of [-1.8, 1.8]) for (const s of [-1.6,1.6]) if (!within(W(f,u+x,d+s,H))) return;
    box(T.body, f, u-1.8,u+1.8,H,H+.15,d-1.6,d+1.6,P.trim);
    rect(T.body, f, u-1.8,u+1.8,H,H+.15,d-1.6,P.trim,true);
    for (const sign of [-1,1]) {
      const x = u+sign*1.74, s = d+sign*1.54;
      ironPoly(T.iron, [W(f,u-1.74,s,H+.15),W(f,u+1.74,s,H+.15),W(f,u+1.74,s,H+1.1),W(f,u-1.74,s,H+1.1)],vN(f),[0,0,1,1]);
      ironPoly(T.iron, [W(f,x,d-1.54,H+.15),W(f,x,d+1.54,H+.15),W(f,x,d+1.54,H+1.1),W(f,x,d-1.54,H+1.1)],vU(f),[0,0,1,1]);
    }
    const corner = (i,r,h) => W(f, u + Math.cos(i*Math.PI/4)*r, d + Math.sin(i*Math.PI/4)*r, H+h);
    for (let i=0; i<8; i++) {
      const angle = (i + .5)*Math.PI/4, a = Math.cos(angle), b = Math.sin(angle);
      const N = [a*f.U[0]+b*f.N[0],0,a*f.U[1]+b*f.N[1]];
      poly(T.body,[corner(i,.82,.15),corner(i+1,.82,.15),corner(i+1,.82,2.35),corner(i,.82,2.35)],N,P.trim);
      poly(T.glass,[corner(i+.1,.84,.95),corner(i+.9,.84,.95),corner(i+.9,.84,2.16),corner(i+.1,.84,2.16)],N,T.transom);
      poly(T.body,[corner(i,1.06,2.35),corner(i+1,1.06,2.35),W(f,u,d,H+3.25)],nrm3([N[0],1.1,N[2]]),SLATE);
    }
  }

  function walkFence(mods, length, emit) {
    let a = 0;
    for (const {door} of mods) if (door) {
      if (door.u - .98 > a + .2) emit(a,door.u - .98);
      a = door.u + .98;
    }
    if (length > a + .2) emit(a,length);
  }

  function porch(P, T, f, door) {
    const {u, landing: d} = door, tiers = P.pitch ? 1 : P.floors.length;
    for (let i=0; i<tiers; i++) {
      const y = i ? P.floors[i] : door.floor, top = i===P.floors.length-1 ? P.Hw - .18 : P.floors[i+1];
      box(T.body,f,u-1.02,u+1.02,top-.18,top,0,d+.12,P.trim,true);
      if (i) {
        ironPoly(T.iron,[W(f,u-.9,d,y),W(f,u+.9,d,y),W(f,u+.9,d,y+.88),W(f,u-.9,d,y+.88)],vN(f),[0,0,1,1]);
        box(T.body,f,u-.91,u+.91,y+.81,y+.91,d-.04,d+.04,P.trim,true);
      }
      for (const s of [-1,1]) {
        const x = u+s*.87;
        box(T.body,f,x-.072,x+.072,y,top-.16,d-.17,d-.02,P.trim);
        rect(T.body,f,x-.072,x+.072,y,top-.16,d-.17,P.trim,true);
        for (const h of [y,top-.39]) box(T.body,f,x-.102,x+.102,h,h+.21,d-.2,d+.01,P.trim,true);
        if (i) ironPoly(T.iron,[W(f,x,0,y),W(f,x,d,y),W(f,x,d,y+.88),W(f,x,0,y+.88)],vU(f),[0,0,1,1]);
      }
    }
  }

  // Overlapping lobes with a scalloped canopy, darker on the underside.
  function shrub(gb,f,u,d,y,s,h,colour) {
    const n=mobile ? 7 : 10;
    for (const lobe of [-1,0,1]) {
      const radius=s*(lobe ? .56 : .75), height=h*(1-.21*Math.abs(lobe)+.077*lobe);
      const x=u+lobe*s*.46, z=d+s*(lobe ? -.16 : .16);
      let prev;
      for (const [level,width] of [[0,.61],[.53,1],[.84,.72]]) {
        const rim=[];
        for(let i=0;i<n;i++) {
          const a=i*2*Math.PI/n+lobe, ca=Math.cos(a), sa=Math.sin(a);
          const v=Math.sin(i*19.3+lobe*4+u+level*5);
          const r=radius*width*(1+.122*v);
          const col=K(colour.map(c=>c*(.42+.64*level+.21*v)),SURF.SHRUB);
          const p=W(f,x+r*ca,z+r*sa,y+height*level*(1+.095*v));
          const normal=nrm3([f.U[0]*ca+f.N[0]*sa,level*2-.86,f.U[1]*ca+f.N[1]*sa]);
          rim.push(gb.v(...p,...normal,p[0],p[1],col));
          if(level>0 && (!mobile||i%2===0)){
            // Break up the silhouette with pairs of outward leaf tips.
            const tip=gb.v(p[0]+normal[0]*.09,p[1]+.07+.04*v,p[2]+normal[2]*.09,...normal,0,0,col);
            const root=gb.v(p[0]-normal[0]*.022,p[1]-.053,p[2]-normal[2]*.022,...normal,0,0,col);
            for(const side of [-1,1]){
              const q=gb.v(p[0]+side*.045*normal[2],p[1]+v*.033,p[2]-side*.045*normal[0],...normal,0,0,col);
              gb.tri(root,q,tip,...normal);
            }
          }
        }
        if (prev) for (let i=0;i<n;i++) {
          const j=(i+1)%n, k=rim[i]*3;
          const nx=gb.n[k], nz=gb.n[k+2];
          gb.tri(prev[i],prev[j],rim[j],nx,0,nz);
          gb.tri(prev[i],rim[j],rim[i],nx,0,nz);
        }
        prev=rim;
      }
      const peak=gb.v(...W(f,x,z,y+height),...UP,x,z,K(colour,SURF.SHRUB));
      for(let i=0;i<n;i++) gb.tri(prev[i],prev[(i+1)%n],peak,...UP);
    }
  }

  // stoops, railings, garden, fence (LOD 0 only)
  function emitStreetEdge(P, e, T, r, openShop) {
    const F = e.fac, f = e.f, y0 = P.y0, g = F.garden;
    const stone = P.style === 'brick' ? jit([0.36, 0.26, 0.2], r, 0.08) : P.trim.slice();
    if (!P.wood) K(stone,SURF.GRANITE);
    for (const M of F.mods) {
      if (!M.door) continue;
      const { u, floor: top, rise: risers, landing: land, end } = M.door;
      if (openShop || shopAt(f, u)) continue;
      const rise = (top - y0) / risers, steps = risers - 1, tread = .28;
      box(T.body, f, u - 0.95, u + 0.95, y0, top, 0, land, stone);
      sweep(T.body,f,[[u-.958,land],[u+.958,land]],top+.006,P_NOSE,stone);
      if (house==='backbay' && !F.shop && !F.nb &&
          /^(Beacon Street|Marlborough Street|Commonwealth Avenue)$/.test(F.road)) {
        const variant = (P.seed + Math.round(M.m0/(M.m1-M.m0))) % 4;
        const trim = variant%2 ? P.trim : stone, y = top + Math.min(P.fh-.18,2.92);
        for (const s of [-1,1]) {
          const post=u+s*.84;
          if (variant!==2) box(T.body,f,post-.096,post+.096,top,y,0,.19,trim);
          box(T.body,f,post-.14,post+.14,top,top+.43,land-.34,land,trim);
          if (variant===1 || variant===3) {
            turned(T.body,f,post,land-.17,top+.43,[[0,.14],[.14,.19],[.26,.21],[.32,.23]],stone,8);
            turned(T.body,f,post,land-.17,top+.74,[[0,.22],[.16,.26],[.36,.12],[.42,.02]],[.052,.113,.032],8);
          }
        }
        box(T.body,f,u-1.04,u+1.04,y,y+.18,0,.27+variant*.09,trim);
        if (variant===0) for(let j=0;j<5;j++)
          box(T.body,f,u-.91+j*.16,u+.91-j*.16,y+.18+j*.095,y+.28+j*.095,0,.28,stone);
      }
      if (M.door.porch) porch(P,T,f,M.door);
      if (!steps) continue;
      for (let k = 0; k < steps; k++) {
        const d=land+(k+1)*tread, y=top-(k+1)*rise;
        box(T.body,f,u-.85,u+.85,y0,y,d-tread,d,stone);
        // Last four vertices are the horizontal tread. X measures traffic
        // across its width and Y runs from riser to leading edge.
        T.body.weather.push(T.body.count-4,[0,0,0,255,255,0,0,255,255,255,0,255,0,255,0,255]);
        sweep(T.body,f,[[u-.858,d],[u+.858,d]],y+.006,P_NOSE,stone);
      }
      for (const s of [-1, 1]) {
        const uu = u + s * 0.88;
        box(T.body, f, uu - 0.07, uu + 0.07, y0, top + 0.1, 0, land, stone);
        const q = (d, y) => W(f, uu, d, y), nn = [f.U[0] * s, 0, f.U[1] * s];
        ironPoly(T.iron, [q(0, top), q(land, top), q(land, top + .95), q(0, top + .95)], nn, [0,0,1,1]);
        ironPoly(T.iron, [q(land, top), q(end, y0+rise), q(end, y0+rise+.95), q(land, top+.95)], nn, [0,0,1,1]);
        box(T.body, f, uu - 0.12, uu + 0.12, y0, y0 + 1.1, end - 0.25, end, stone);
        rect(T.body,f,uu-.12,uu+.12,y0,y0+1.1,end-.25,stone,true);
        sweep(T.body,f,[[uu-.137,end],[uu+.137,end]],y0+1.115,P_NOSE,stone);
        turned(T.body,f,uu,end-.115,y0+1.1,[[0,.079],[.055,.052],[.119,.082],[.162,.065],[.216,.01]],IRON,mobile?5:8);
        // Solid handrails follow the stair pitch, including the return to the wall.
        const run=frame([f.P0[0]+uu*f.U[0],f.P0[1]+uu*f.U[1]],f.N,f.U);
        const rail=(a,b,ya,yb)=>{
          const p=(x,z,y,t)=>W(run,x,z,y+t);
          for(const side of [-1,1]){
            const z=side*.031;
            poly(T.body,[p(a,z,ya,.884),p(b,z,yb,.884),p(b,z,yb,.944),p(a,z,ya,.944)],side===1?vU(f):neg(vU(f)),IRON);
          }
          poly(T.body,[p(a,-.031,ya,.944),p(b,-.031,yb,.944),p(b,.031,yb,.944),p(a,.031,ya,.944)],
               nrm3([f.N[0]*(ya-yb),b-a,f.N[1]*(ya-yb)]),IRON);
        };
        rail(0,land,top,top);
        rail(land,end,top,y0+rise);
      }
    }
    if (openShop) {
      nb.burnGarden(r, F, e, g);
      if (F.wrap) nb.wrapGround(P, e, T, g, F.wrap);
      return;
    }
    if (F.nb) { nb.burnGarden(r, F, e, g); nb.forecourt(P, e, T, g); return; }
    if (g < 1.2) return;
    // garden bed and low iron fence on the property line
    const gaps = [];
    for (const {door, bay} of F.mods) {
      if (door) gaps.push((door.u-1.14)/e.l, (door.u+1.14)/e.l, 1);
      if (bay) gaps.push((bay.u0-.2)/e.l, (bay.u1+.2)/e.l, (bay.p+.18)/g);
    }
    (T.body.beds ||= []).push([T.body.count*3, gaps]);
    poly(T.body, [W(f, 0, 0, SY + 0.03), W(f, e.l, 0, SY + 0.03), W(f, e.l, g, SY + 0.03), W(f, 0, g, SY + 0.03)], UP, jit(GARDEN, r, 0.2));
    for (const {door} of F.mods) if (door && g > door.end) {
      const x = door.u;
      box(T.body, f, x-.92,x+.92,SY+.03,SY+.043,door.end,g,stone);
    }
    const fence = (u0, u1) => {
      if (u1-u0 < .2) return;
      const base=y0+.23, crown=y0+1.05;
      const solid=(a,b,y,z,w,c)=>{
        box(T.body,f,a,b,y,z,g-w,g+w,c,true);
        rect(T.body,f,a,b,y,z,g-w,c,true);
      };
      solid(u0,u1,y0,base-.008,.1,stone);
      sweep(T.body,f,[[u0,g],[u1,g]],base,P_COPING,stone);
      ironPoly(T.iron, [W(f,u0,g,base),W(f,u1,g,base),W(f,u1,g,crown),W(f,u0,g,crown)],vN(f),[0,0,1,1]);
      solid(u0,u1,base+.042,base+.077,.022,IRON);
      solid(u0,u1,crown-.084,crown-.049,.028,IRON);
      const spans=Math.ceil((u1-u0)/2.05);
      for (let i=0;i<=spans;i++) {
        const x=u0+.04+(u1-u0-.08)*i/spans;
        solid(x-.028,x+.028,base,crown,.028,IRON);
        if (!mobile) solid(x-.044,x+.044,crown-.036,crown+.019,.044,IRON);
      }
    };
    const wr = F.wrap, fenceC = !wr ? fence : (a, c) => { if (c <= wr.u0 || a >= wr.u1) fence(a, c); else { if (a < wr.u0) fence(a, wr.u0); if (c > wr.u1) fence(wr.u1, c); } };
    if (wr) nb.wrapGround(P, e, T, g, wr);
    walkFence(F.mods,e.l,fenceC);
    for (let k = 0; k < Math.floor(e.l / 3.5); k++) {
      const uu = 0.8 + r() * (e.l - 1.6), dd = 0.5 + r() * Math.max(0.1, g - 1.1);
      if (F.mods.some(({door,bay}) => door && Math.abs(door.u - uu)<1.52 || bay && dd < bay.p + .65 && uu>bay.u0-.4 && uu<bay.u1+.4)) continue;
      const s = Math.min(0.35 + r()*.45, dd, g-dd-.06), h = 0.4 + r() * 0.9, sc = jit(SHRUB,r,.3);
      if (wr && uu > wr.u0 - .5 && uu < wr.u1 + .5) continue;
      shrub(T.body,f,uu,dd,y0,s,h,sc);
    }
  }

  function emitDormers(P, e, lod, T, r) {
    const f = e.f, Hw = P.Hw, k = P.dm / P.roofH;
    const cols = [];
    for (const M of e.fac.mods || []) { cols.push(...M.cols); if (M.bay) cols.push((M.bay.u0 + M.bay.u1) / 2); }
    const yb = Hw + 0.45, yt = Math.min(P.H - 0.6, Hw + 2.25);
    if (yt - yb < 1.2) return;
    const back = -(P.dm + 0.2);
    for (const u of cols) {
      if (u < 1.0 || u > e.l - 1.0) continue;
      const a = u - 0.62, c = u + 0.62, dF = -(yb - Hw) * k - 0.02;
      wall(T, frame(W(f, a, dF, 0).filter((_, i) => i !== 1), f.U, f.N), 0, c - a, yb, yt, [{ u0: 0.2, u1: c - a - 0.2, v0: yb + 0.15, v1: yt - 0.12, depth: 0.12, kind: 'win', col: winCol(r) }], P.trim, lod);
      for (const [uu, s] of [[a, -1], [c, 1]]) poly(T.body, [W(f, uu, dF, yb), W(f, uu, back, yb), W(f, uu, back, yt), W(f, uu, dF, yt)], [f.U[0] * s, 0, f.U[1] * s], P.slate);
      const pk = yt + 0.42, o = 0.1;
      const L0 = [W(f, a - o, dF + 0.12, yt - 0.05), W(f, u, dF + 0.12, pk), W(f, u, back, pk), W(f, a - o, back, yt - 0.05)];
      const R0 = [W(f, c + o, dF + 0.12, yt - 0.05), W(f, u, dF + 0.12, pk), W(f, u, back, pk), W(f, c + o, back, yt - 0.05)];
      poly(T.body, L0, nrm3([-f.U[0] * 0.42, 0.7, -f.U[1] * 0.42]), P.slate);
      poly(T.body, R0, nrm3([f.U[0] * 0.42, 0.7, f.U[1] * 0.42]), P.slate);
      poly(T.body, [W(f, a - o, dF + 0.12, yt - 0.05), W(f, c + o, dF + 0.12, yt - 0.05), W(f, u, dF + 0.12, pk)], vN(f), P.trim);
    }
  }

  function emitChimneys(P, T, r, lod) {
    const E = P.edges, n = E.length;
    E.forEach((e, i) => {
      if (e.fac || e.l < 5) return;
      const prevF = E[(i - 1 + n) % n].fac, nextF = E[(i + 1) % n].fac;
      if (!prevF && !nextF) return;
      const u = prevF ? Math.min(e.l * 0.4, 2.6 + (P.mansard ? P.dm : 0)) : Math.max(e.l * 0.6, e.l - 2.6 - (P.mansard ? P.dm : 0));
      const top = P.H + 1.3 + r() * 0.7, c = jit(BRICK, r, 0.15);
      box(T.body, e.f, u - 0.55, u + 0.55, P.H - 0.4, top, -0.35, 0.35, c);
      box(T.body, e.f, u - 0.62, u + 0.62, top, top + 0.14, -0.42, 0.42, P.trim);
      if (!lod) {
        rect(T.body,e.f,u-.55,u+.55,P.H-.4,top,-.35,c,true);
        rect(T.body,e.f,u-.62,u+.62,top,top+.14,-.42,P.trim,true);
        box(T.body,e.f,u-.59,u+.59,top-.17,top-.09,-.39,.39,c,true);
        rect(T.body,e.f,u-.59,u+.59,top-.17,top-.09,-.39,c,true);
      }
      for (const x of [u-.25,u+.2]) {
        const clay = [.38,.139,.071];
        if (!lod && !mobile) turned(T.body,e.f,x,0,top+.14,[[0,.143],[.28,.095],[.30,.122],[.37,.122]],clay,8);
        else box(T.body,e.f,x-.1,x+.1,top+.14,top+.45,-.1,.1,clay);
      }
    });
  }

  function emitTowerFacade(P, e, lod, T, r, side) {
    const f = e.f, { y0, H } = P, ops = [];
    const pitch = 2.4, n = Math.max(1, Math.floor((e.l - 1.0) / pitch)), m = (e.l - n * pitch) / 2;
    for (let i = 0; i < n; i++) {
      const uc = m + (i + 0.5) * pitch;
      for (const fy of P.floors) ops.push({ u0: uc - 0.7, u1: uc + 0.7, v0: fy + 0.9, v1: fy + 2.8, depth: 0.25, kind: 'win', col: winCol(r) });
    }
    if (!side) {
      const gn = Math.max(1, Math.floor((e.l - 1) / 3.2)), gm = (e.l - gn * 3.2) / 2;
      for (let i = 0; i < gn; i++) ops.push({ u0: gm + i * 3.2 + 0.35, u1: gm + (i + 1) * 3.2 - 0.35, v0: y0 + 0.15, v1: y0 + 3.9, depth: 0.35, kind: 'shop', col: shopCol(r) });
    }
    wall(T, f, 0, e.l, y0, H, ops, P.wallCol, lod, side);
    if (lod === 0 && !side) box(T.body, f, 0, e.l, y0 + 4.05, y0 + 4.5, 0, 0.15, P.trim, true);
  }

  function emitGlass(P, lod, T, top) {
    const { y0, H } = P;
    for (const e of P.edges) {
      if (e.l < 0.3) continue;
      rect(T.glass, e.f, 0, e.l, y0, H, 0, jit([0.16, 0.21, 0.27], rng(P.seed), 0.08));
      for (let y = y0 + 3.9; y < H - .5; y += 3.9) {
        if (lod || y > 24) rect(T.body, e.f, 0,e.l,y-.18,y+.18,.08,P.trim);
        else box(T.body,e.f,0,e.l,y-.18,y+.18,0,.05,P.trim,true);
      }
      if (lod === 0 && H < 200) for (let u = 1.5; u < e.l - 0.3; u += 1.5) box(T.body, e.f, u - 0.04, u + 0.04, y0 + 4, H, 0, 0.18, P.trim);
    }
    const tris = THREE.ShapeUtils.triangulateShape(top.map(p => new THREE.Vector2(p[0], p[1])), []);
    const ri = top.map(p => T.body.v(p[0], H, p[1], 0, 1, 0, p[0], p[1], TAR));
    for (const t of tris) T.body.tri(ri[t[0]], ri[t[1]], ri[t[2]], 0, 1, 0);
  }

  // ---------- materials ----------
  const railTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    g.scale(2,4);
    g.fillStyle = g.strokeStyle = '#fff';
    g.fillRect(0, 8, 128, 5); g.fillRect(0, 116, 128, 5);
    g.lineWidth = 2.55;
    for (let x = 16; x < 128; x += 32) {
      g.fillRect(x-2, 7, 4, 113);
      g.beginPath(); g.moveTo(x-5,8); g.lineTo(x,0); g.lineTo(x+5,8); g.fill();
      for (const y of [20,59,69,107]) g.fillRect(x-4,y,8,3);
      for (const s of [-1,1]) {
        g.beginPath();
        g.moveTo(x,59); g.bezierCurveTo(x,41,x+s*20,38,x+s*13,26);
        g.bezierCurveTo(x+s*10,21,x+s*3,24,x+s*7,29);
        g.stroke();
      }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
    return t;
  })();
  const M = Object.assign({
    body: applySurface(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), 'masonry'),
    glass: applySurface(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.07, metalness: 0.8, envMapIntensity: 1.2, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -6 }), 'glass'),
    iron: new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.55, metalness: 0.5, map: railTex, alphaTest: 0.5, side: THREE.DoubleSide }),
  }, opts.materials || {});
  const air = opts.aerial || createMaterials(THREE, mobile);
  // ---------- tiles and LOD streaming ----------
  const tiles = new Map();
  for (const b of world.buildings) {
    if (b.sealed) continue;
    const tk = Math.floor(b.c[0] / TILE) + ',' + Math.floor(b.c[1] / TILE);
    if (!tiles.has(tk)) { const [i, j] = tk.split(',').map(Number); tiles.set(tk, { tk, i, j, list: [], lod: 2, obj: null, plain: world.buildingGroup.getObjectByName('bld-' + tk) }); }
    tiles.get(tk).list.push(b);
  }
  const group = new THREE.Group(); group.name = 'BackBayBuildings';
  const obstacles = [], shopBays = [];
  // ?facades=data swaps a building's kit, and the new kit has other stoops and fences. Street trees, lamps and props are
  // placed around those obstacles, so they would all move. The old kit's obstacles stay as `ghost`s: placement sees them (collide),
  // the walker does not (moveWalker), so the street furniture lands exactly where it does by default.
  const dataGhosts = [], passing = [];
  const ghosts = [];   // Chinatown: the stoop, bay and fence footprints the shopfronts no longer have
  let turn = 0;
  yield;
  for (const b of world.buildings) {
    if (++turn % 6 === 0) yield;
    for (; oldShops[0]?.id < b.id; oldShops.shift()) { const s = oldShops[0]; takeTurns(s.street, s.id, s.p0, s.U, s.mods); }
    const mapped = facadesOf.has(b.id);
    if (bowed.has(b.id)) {
      const P = plan(b); shopBays.push(...P.obstacles); planShops(b, P);
      for (const e of P.edges) if (e.fac?.nb) shopBays.push(...nb.bays(e));
      if (mapped) { asDrawn = true; dataGhosts.push(...plan(b).obstacles); asDrawn = false; }
      continue;
    }
    if (!mapped && !['civic', 'northend', 'common', 'beacon'].includes(opts.district)) continue;
    asPlanned = !!b.now; const P = plan(b); asPlanned = false;
    planShops(b, P);
    if (!mapped) continue; // roadless edges never supplied obstacles
    if (b.now) { const now = new Set(plan(b).obstacles.map(o => JSON.stringify(o))); for (const o of P.obstacles) if (now.has(JSON.stringify(o))) obstacles.push(o); else passing.push(o); }
    else (b.sealed ? ghosts : obstacles).push(...P.obstacles);
    for (const e of P.edges) if (e.fac?.nb) shopBays.push(...nb.bays(e));
    if (b.styleDice !== undefined && b.facadeTag !== undefined) {
      const now = { style: b.style, kit: b.kit, fam: b.fam, wood: b.wood, tint: b.tint };
      Object.assign(b, { style: b.styleDice, kit: undefined, fam: undefined, wood: undefined, tint: undefined });
      dataGhosts.push(...plan(b).obstacles);
      Object.assign(b, now);
    }
    if (!P.chinaEdge) continue;
    // The trees and lamps that streetscape.js places in the gaps depend on every obstacle already in the world, and it draws from one random
    // sequence, so a missing stoop would move filler trees all over the district. They stay in the world until the streetscape is laid out,
    // then js/chinatown.js lifts them (minH 99) so nobody bumps into a stoop that is not there.
    ghostPlan = true; const old = new Set(P.obstacles.map(o => JSON.stringify(o))); const G = plan(b); ghostPlan = false;
    for (const o of G.obstacles) if (!old.has(JSON.stringify(o))) ghosts.push(o);
  }
  neighbours.clear();
  yield;
  if (world.addObstacle) {
    world.shopBays = shopBays;
    world.shopObstacles = [];
    for (const o of obstacles) {
      const solid = world.addObstacle(o);
      if (retired.has(o)) world.shopObstacles.push(solid);
    }
    retired.clear();
    world.ghostObstacles = ghosts.map(o => world.addObstacle(o));
    for (const o of passing) world.openUp(world.addObstacle(o));
    for (const o of dataGhosts) world.addObstacle(o).ghost = true;
  }

  const FULL = opts.raw ? 60000 : 24000;
  const fresh = lod => {
    const kit = new Kit(THREE, lod, mobile);
    if (opts.instancedTrim && lod === 0) kit.stones = [];
    return { body: new GB(true), glass: new GB(false, lod === 1), iron: new GB(), shop: new GB(), sign: new GB(), kit };
  };
  function start(t) {
    const g = new THREE.Group(); g.name = 'bt-' + t.tk + '-L' + t.want;
    return { tile: t, lod: t.want, next: 0, group: g, parts: [], made: [], ...fresh(t.want) };
  }
  const ROLES = { body: () => M.body, glass: () => M.glass, iron: () => M.iron, shop: () => nb.materials.shop, sign: () => nb.materials.sign };
  const roleOf = m => { for (const k in ROLES) if (m.material === ROLES[k]()) return k; for (const k of ['body', 'facade', 'metal']) if (m.name === 'aerial-' + k) return m.name; throw Error('no role for ' + m.name); };
  const fits = m => [M.body, M.glass, nb.materials.shop, air.body, air.facade].includes(m.material);
  const materialOf = role => ROLES[role]?.() || air[role.slice(7)];
  function brief(b) {
    if (b.detached || b.look?.gone) return null;
    const own = b.look || b;
    if (b.look) { stock(own); dwell(own.home); }
    try {
      const P = plan(own);
      nb.nameAll(P);
      for (const e of P.edges) if (!e.fac || P.kind === 'plain') openWall(own, e);
      return { P, own, frame: FRAMES.indexOf(P.frame), home: b.look && own.home, town: own.town || null, b: { ...own, veil: undefined, look: undefined, edges: undefined, stores: undefined, open: undefined, fronts: undefined, here: undefined } };
    } finally { dwell(opts.district); }
  }
  function bake(T, one, last) {
    if (one?.frame >= 0) one.P.frame = FRAMES[one.frame];
    if (one?.home) abroad(one.b, T.lod, T, one.P); else if (one) draw(one.b, T.lod, T, one.P);
    pack(T, last);
    while (T.parts.length) assemble(T);
    if (T.kit.extras.length) throw Error('needs the page');
  }
  const begin = lod => ({ lod, parts: [], made: [], ...fresh(lod) });
  const PARTS = [['body', () => M.body, true], ['glass', () => M.glass, true], ['iron', () => M.iron, !mobile], ['shop', () => nb.materials.shop, true], ['sign', () => nb.materials.sign, true]];
  function pack(T, all) {
    const next = fresh(T.lod), cut = g => T.open ? carve(THREE, g, T.open, SY) : g;
    for (const [name, mat, shadow] of PARTS) {
      const gb = T[name];
      if (gb.empty || !all && gb.count < FULL) continue;
      T[name] = next[name];
      T.parts.push(g => { const m = new THREE.Mesh(cut(gb.geo()), mat()); m.castShadow = shadow; m.receiveShadow = true; g.add(m); stats.tris += gb.used / 3; });
    }
    const kit = T.kit;
    if (kit.triangles && (all || kit.triangles > FULL / 2)) { T.kit = next.kit; T.parts.push(g => { kit.build(air, g); for (const m of g.children) if (m.isMesh && !m.isInstancedMesh) cut(m.geometry); stats.tris += kit.triangles; return kit.stones; }); }
  }
  function assemble(T) {
    const g = new THREE.Group(), stones = T.parts.shift()(g); opts.onTile?.(g);
    for (const m of g.children) if (m.geometry?.userData.beds) {
      const p = m.geometry.attributes.position.array;
      m.userData.yards = m.geometry.userData.beds.map(([i, gaps]) => [p.slice(i,i+12), gaps]);
      delete m.geometry.userData.beds;
    }
    if (stones?.length) {
      const m = g.getObjectByName('aerial-facade'), { position: p, cell } = m.geometry.attributes;
      m.userData.sills = stones.map(([i, trim, first]) => [
        p.getX(i), p.getY(i), p.getZ(i), p.getX(i+1), p.getY(i+1), p.getZ(i+1), p.getY(i+3)-p.getY(i),
        cell.getX(i), cell.getY(i), cell.getZ(i), cell.getW(i), trim, first
      ]);
    }
    if (!opts.raw) T.loose = g.children.filter(m => m.isMesh && !m.isInstancedMesh);
    T.made.push(...g.children);
  }
  function show(T, m, unseen) {
    T.group.add(m);
    if (!unseen || !m.geometry.index) return;
    m.userData.waits = [m.geometry.drawRange.count, m.frustumCulled]; m.geometry.setDrawRange(0, 0); m.frustumCulled = false;
  }
  function scrap(T) {
    group.remove(T.group);
    for (const m of [...T.group.children, ...T.made]) { stats.tris -= corners(m.geometry) / 3; m.geometry.dispose(); }
  }
  const stats = { tris: 0, tiles: tiles.size, lod0: 0, lod1: 0, buildMs: 0 };
  const queue = [], all = Array.from(tiles.values());
  const blocks = createBlocks(THREE, group, mobile ? 2 : 4);
  let pending = null;
  function tileDist(t, x, z) {
    const x0 = t.i * TILE, z0 = t.j * TILE;
    const dx = Math.max(x0 - x, 0, x - (x0 + TILE)), dz = Math.max(z0 - z, 0, z - (z0 + TILE));
    return Math.hypot(dx, dz);
  }
  // With `soft` the old version stays until the new one has dissolved in over it.
  const yards = new Map();
  function apply(t, lod, buffers, soft = false) {
    t.settle?.();
    const old = t.obj, was = t.plain?.visible;
    if (old && t.lod === 1) blocks?.leave(t);
    t.obj = null;
    if (lod < 2) {
      t.obj = buffers.group;
      if (lod === 0 && opts.trimTile) stats.tris += opts.trimTile(t.obj);
      group.add(t.obj);
      for (const m of t.obj.children) if (m.userData.waits) { [m.geometry.drawRange.count, m.frustumCulled] = m.userData.waits; delete m.userData.waits; }
    }
    t.lod = lod;
    const obj = t.obj;
    if (old) yards.delete(old);
    if (lod === 0) {
      for (const m of obj.children) if (m.userData.yards) {
        if (!yards.has(obj)) yards.set(obj, []);
        yards.get(obj).push(...m.userData.yards);
      }
    }
    if (t.plain) { t.plain.userData.detailed = lod !== 2; t.plain.visible = lod === 2; }
    const finish = () => {
      t.settle = null;
      if (old) {
        group.remove(old);
        for (const mesh of old.children) {
          stats.tris -= corners(mesh.geometry) / 3 * (mesh.isInstancedMesh ? mesh.count : 1);
          mesh.geometry.dispose();
        }
      }
      if (t.plain) t.plain.visible = t.lod === 2;
      if (lod === 1 && t.obj === obj) blocks?.enter(t);
    };
    const from = old || (was ? t.plain : null), to = obj || t.plain;
    if (!soft || !from || !to || from === to) return finish();
    from.visible = true;
    t.settle = crossfade(from, to, finish);
  }
  function priority(a, b) {
    // Retire stale geometry before requesting new buffers on a teleport.
    return (b.want === 2) - (a.want === 2) || a.dist - b.dist;
  }
  // height: metres above the ground in flight, 0 on foot. From the air the middle version of
  // each tile stays on to FLIGHT metres, so roofs, bays and dormers no longer fall back to boxes.
  const FLIGHT = mobile ? 900 : 2600, SKYLINE = mobile ? 1400 : 2200;
  for (const t of all) t.reach = Math.min(SKYLINE, 12 * t.list.reduce((h, b) => Math.max(h, b.h || 0), 0));
  const NEAR0 = NEAR, setReach = k => { if (k !== reach) { reach = k; NEAR = NEAR0*k; BUDGET = (opts.budgetMs ?? 5)*(k > 1 ? 1.5 : 1); } };
  let settled = false, before = 0, asking = null, closed = false;
  const sent = new Set(), helper = opts.helper, mine = new WeakSet();
  function ask(t) {
    const J = asking ||= { tile: t, lod: t.want, next: 0, job: helper.open(opts.district, t.want) };
    const items = [], end = Math.min(t.list.length, J.next + 4), from = performance.now();
    do items.push(brief(t.list[J.next++])); while (J.next < end && performance.now() - from < BUDGET);
    const last = J.next === t.list.length, towns = [...new Set([opts.district, ...items.map(i => i?.town).filter(Boolean)])];
    J.job.add(items, last, towns);
    if (!last) return true;
    asking = null; sent.add(J);
    J.job.done(made => {
      sent.delete(J);
      if (closed) return;
      if (!made) { mine.add(t); return; }
      if (t.want !== J.lod || t.lod === J.lod) return;
      const g = new THREE.Group(); g.name = 'bt-' + t.tk + '-L' + J.lod;
      const T = { tile: t, lod: J.lod, group: g, made: [] };
      for (const q of made) {
        const m = new THREE.Mesh(q.geometry, materialOf(q.role));
        if (q.yards) m.userData.yards = q.yards;
        if (q.sills) m.userData.sills = q.sills;
        m.castShadow = q.cast; m.receiveShadow = true; if (q.role.startsWith('aerial-')) m.name = q.role;
        if (q.geometry.userData.pack) seat(m);
        stats.tris += corners(q.geometry) / 3;
        T.made.push(m);
      }
      const all = new THREE.Group(); for (const m of T.made) all.add(m); opts.wire?.(all); T.made = [...all.children];
      if (J.lod === 0) for (const m of T.made) lighten(m.geometry);
      landing.push(T);
    });
    return false;
  }
  const landing = [], UPLOAD = mobile ? 30000 : 90000, HOLD = 45, SOON = 45;
  function along(t, x, z, ox, oz) {
    let d = Infinity;
    for (let k = 0; k <= 4; k++) d = Math.min(d, tileDist(t, ox + (x - ox) * k / 4, oz + (z - oz) * k / 4));
    return d;
  }
  function land() {
    let room = UPLOAD;
    while (landing.length && room > 0) {
      const T = landing[0], t = T.tile;
      if (t.want !== T.lod) { scrap(T); landing.shift(); continue; }
      if (T.group.parent !== group) group.add(T.group);
      while (T.made.length && room > 0) { const m = T.made.shift(); room -= m.geometry.attributes.position?.count || 0; show(T, m, true); }
      if (T.made.length) return;
      landing.shift();
      apply(t, T.lod, T, true);
    }
  }
  function build(T) {
    if (T.loose?.length) { const m = T.loose.pop(); if (!fits(m) || !shrink(m, true)) bite(m.geometry); if (T.lod === 0) lighten(m.geometry); }
    else if (T.parts.length) assemble(T);
    else if (T.next < T.tile.list.length) { emit(T.tile.list[T.next++], T.lod, T); pack(T, T.next === T.tile.list.length); }
    return T.loose?.length > 0 || T.parts.length > 0 || T.next < T.tile.list.length;
  }
  function update(x, z, force = false, overview = false, height = 0, soft = false, rush = 0, ox = x, oz = z, landed = false) {
    if (!settled) { groundParts(tiles, opts.district); finishCrossings(world); lightenStreets(world); settled = true; }
    const late = Math.min(120, Math.max(0, rush - 15)*4), wx = x - ox, wz = z - oz, going = Math.hypot(wx, wz) > 5;
    queue.length = 0;
    for (let i = 0; i < all.length; i++) {
      const t = all[i], flat = going ? along(t, x, z, ox, oz) : tileDist(t, x, z), d = overview ? Math.hypot(flat, height) : flat;
      const far = Math.max(overview ? FLIGHT : MID, t.reach);
      const back = going && ((t.i + .5) * TILE - ox) * wx + ((t.j + .5) * TILE - oz) * wz < -.5 * Math.hypot(wx, wz) * Math.hypot((t.i + .5) * TILE - ox, (t.j + .5) * TILE - oz), close = back ? NEAR * .75 : NEAR;
      let want = d < close ? 0 : d < far ? 1 : 2;
      t.kept = (landed || t.kept || t.lod === 0) && d < close + HOLD;
      if (t.kept && want === 1) want = 0;
      if (t.lod === 1 && want === 2 && d < far + 20) want = 1;
      t.want = want;
      t.dist = d + (t.lod === 1 && want === 0 ? late : 0);
      if (going && ((t.i + .5) * TILE - ox) * wx + ((t.j + .5) * TILE - oz) * wz < 0) t.dist += 60;
      if (want !== t.lod) queue.push(t);
    }
    if (pending && pending.tile.want !== pending.lod) { scrap(pending); pending = null; }
    if (!soft || force) for (const T of landing.splice(0)) scrap(T);
    if (!queue.length) { land(); stats.buildMs = 0; before = 0; return landing.length; }
    queue.sort(priority);
    const t0 = performance.now(), gap = before ? Math.min(50, t0 - before) : 16;
    before = t0;
    if (soft && !force) {
      land();
      const next = queue.find(t => t.want < 2 && !landing.some(T => T.tile === t)), urgent = next && (next.lod === 2 ? next.dist < 60 : next.want === 0 && tileDist(next, ox, oz) < SOON);
      const spend = Math.min(BUDGET * 1.6, Math.max(3, gap * (urgent ? .3 : .18))), over = () => performance.now() - t0 > spend;
      for (const t of queue) if (t.want === 2) apply(t, 2, null, true);
      if (asking && asking.tile.want !== asking.lod) { asking.job.drop(); asking = null; }
      const ready = helper?.ready() && !pending;
      if (ready) for (const t of [asking?.tile, ...queue]) {
        if (!t || t.want === 2 || t.lod === t.want || mine.has(t) || over() || sent.size + landing.length > 3) continue;
        if (landing.some(T => T.tile === t) || [...sent].some(J => J.tile === t && J.lod === t.want)) continue;
        if (asking && asking.tile !== t) continue;
        let more = true;
        while (more && !over()) more = ask(t);
        if (more) break;
      }
      for (const t of [pending?.tile, ...queue]) {
        if (!t || t.want === 2 || t.lod === t.want || ready && !mine.has(t) || over() || landing.length > 1) continue;
        if (landing.some(T => T.tile === t)) continue;
        const T = pending ||= start(t);
        if (T.tile !== t) continue;
        let more = true;
        while (more && !over()) more = build(T);
        if (more) break;
        landing.push(T); pending = null;
      }
    } else {
      const over = () => !force && performance.now() - t0 > BUDGET;
      if (pending) {
        const i = queue.indexOf(pending.tile);
        queue[i] = queue[0]; queue[0] = pending.tile;
      }
      for (const t of queue) {
        if (t.want === 2) { apply(t, 2, null, false); continue; }
        const T = pending ||= start(t);
        let more = true;
        while (more && !over()) more = build(T);
        if (more) break;
        while (T.made.length) show(T, T.made.shift(), false);
        apply(t, t.want, T, false);
        pending = null;
        if (over()) break;
      }
    }
    stats.buildMs = performance.now() - t0;
    stats.lod0 = 0; stats.lod1 = 0; for (const t of tiles.values()) { if (t.lod === 0) stats.lod0++; else if (t.lod === 1) stats.lod1++; }
    return queue.length + landing.length;
  }
  function dispose() {
    closed = true; asking?.job.drop(); asking = null;
    if (pending) scrap(pending); pending = null;
    for (const T of landing.splice(0)) scrap(T);
    blocks?.dispose();
    for (const t of all) { t.settle?.(); if (t.obj) apply(t,2); }
    railTex.dispose(); nb.dispose();
    for (const k of Object.keys(M)) if (!opts.materials?.[k]) M[k].dispose();
  }
  // Between builds, join one block of distant tiles per call to save draw calls.
  const settle = () => blocks?.join();
  return { group, yards, tiles: all, whole: b => whole(b, opts.district), update, setReach, settle, obstacles, stats, materials: M, spares: () => Object.values(ROLES).map(f => f()).filter(Boolean), plan, dispose, brief, begin, bake, roleOf };
}

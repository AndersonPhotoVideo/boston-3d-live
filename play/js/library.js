// Boston Public Library, Copley Square: the McKim building (1895) round its courtyard and the Johnson building (1972, street floor opened
// up in 2016). The massing, all the street fronts, the roofs and the courtyard live here. js/landmarks.js keeps the mapped footprints as
// collision walls and draws none of its own boxes for this building. The seated bronzes are in js/aerial/library-statues.js.
// Sources: Commons photographs of every side, the 2025 MassGIS overhead photo, OpenStreetMap corners. Heights and bay widths were measured
// on the straight-on photograph of Dartmouth Street: 13 arches 4.77 m apart there, 11 on Boylston Street, eaves 21 m above the pavement, ridge 27 m.
//   S stone and roofs   W glass (windows, lamps, skylights)   D fine ornament, near only   L carved lettering, near only
// `glow` on a vertex is how much of the night floodlighting reaches it. It travels in the fraction of the surface number.
import { applySurface, SURF, SURF_U } from './surfaces.js';
import { share } from './squeeze.js';
import { lettering, panes, PANE, LW, LH, GW, GH } from './library-sheets.js';

const SY = .15, pi = Math.PI;
// McKim corners (map), then its ridge, then the courtyard's edge
const NE = [13.46, 44.42], SE = [18.11, 113.53], SW = [-50.05, 119.07], NW = [-56.61, 49.19];
const RIDGE = [[3.07, 56.31], [7.43, 104.04], [-40.93, 108.23], [-45.3, 60.51]];
const COURT = { nw: [-42.38, 62.94], ne: [-11.92, 60.29], se: [-8.04, 102.7], sw: [-38.5, 105.34] };
const FRONT = 69.27, MID = FRONT / 2, PITCH = 4.77;

// The granite terrace and steps on Dartmouth Street: height above the pavement, for the geometry and for walkers (see after() in library-statues.js).
const FLIGHT = [...[0, 1, 2].map(i => ({ y: .15 * i, d: 9.3 - .38 * i, u: MID + .9 - .38 * i })), ...[0, 1, 2, 3].map(i => ({ y: .45 + .15 * i, d: 7.3 - .38 * i, u: 13.6 - .38 * i }))];
export const frontAxes = (() => { const l = Math.hypot(NE[0] - SE[0], NE[1] - SE[1]), u = [(NE[0] - SE[0]) / l, (NE[1] - SE[1]) / l]; return { o: [(NE[0] + SE[0]) / 2, (NE[1] + SE[1]) / 2], u, n: [-u[1], u[0]] }; })();
export function terrace(x, z) {
  const { o, u, n } = frontAxes, a = Math.abs((x - o[0]) * u[0] + (z - o[1]) * u[1]), d = (x - o[0]) * n[0] + (z - o[1]) * n[1];
  let h = 0;
  if (d > -2) for (const s of FLIGHT) if (a < s.u && d < s.d) h = s.y + .15;
  return h;
}

function canvas(THREE, w, h, k, draw) {
  const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k;
  const g = cv.getContext('2d'); g.scale(k, k); draw(g);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return share(t);
}

function materials(THREE, mobile) {
  const body = applySurface(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 }), 'attr');
  const compile = body.onBeforeCompile, key = body.customProgramCacheKey();
  body.onBeforeCompile = function (sh, r) {
    compile.call(this, sh, r);
    // Milford granite is one even warm grey: hold back the block-to-block colour change of the general ashlar, keep its joints and grain.
    sh.fragmentShader = sh.fragmentShader.replace('diffuseColor.rgb = c;', `
        if (k == 1 || k == 3 || k == 16) { float lum = dot(c, vec3(.3, .59, .11)) / max(dot(vColor.rgb, vec3(.3, .59, .11)), .001); c = mix(c, vColor.rgb * mix(1., lum, k == 16 ? .3 : .5), .88); }
        diffuseColor.rgb = c;`)
      .replace('totalEmissiveRadiance += sEmit;', `totalEmissiveRadiance += sEmit;
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .66, .3) * max(0., vSurf - floor(vSurf + .5)) * uNight * 2.5;`);
  };
  body.customProgramCacheKey = () => key + '-library';
  const glass = new THREE.MeshStandardMaterial({ vertexColors: true, map: canvas(THREE, GW, GH, mobile ? .5 : 1, panes), roughness: .22, metalness: 0, envMapIntensity: .5 });
  // surf > 0: windows and lamps that only burn at night. surf < 0: a lit room seen through clear glass, by day as well.
  glass.onBeforeCompile = sh => {
    sh.uniforms.uNight = SURF_U.uNight;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float surf; varying float vLit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = surf;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying float vLit;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vLit > 0. ? vec3(1., .42, .07) * vLit * uNight * .42 * smoothstep(.01, .04, dot(sampledDiffuseColor.rgb, vec3(.3, .59, .11))) : -sampledDiffuseColor.rgb * vLit * (.3 + .7 * uNight);`);
  };
  glass.customProgramCacheKey = () => 'library-glass-1';
  const letters = new THREE.MeshStandardMaterial({ map: canvas(THREE, LW, LH, mobile ? .5 : 1, lettering), transparent: true, opacity: .64, roughness: .95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return { body, glass, letters };
}

export function* buildLibrary(THREE, { GB, lin, mobile }) {
  const S = new GB(), W = new GB(), D = new GB(), L = new GB();
  const C = Object.fromEntries(Object.entries({ granite: '#bda998', light: '#c9b7a4', deep: '#a6947f', johnson: '#c8bbab', under: '#8f867c', tile: '#6f3a2f', copper: '#7fb3a0', copperD: '#5d8f7e',
    iron: '#141517', bronze: '#3a3028', slate: '#5f6468', white: '#d4d3ce', dark: '#33322f', brick: '#c4a683', marble: '#cfc8ba', seal: '#d2cabc', step: '#a99a88', red: '#8f2430', cream: '#dcd8cf', navy: '#232b4b', mast: '#39433e', pool: '#2c4346' }).map(([k, v]) => [k, lin(v)]));
  const A = SURF.ASHLAR, G = SURF.GRANITE, K = SURF.CONCRETE, WHITE = [1, 1, 1], ARC = mobile ? 10 : 22, glow = v => v * .45;

  // ---------- drawing on one wall: u to the right, y up from the pavement, d out of the wall ----------
  function wall(a, b, base = 0) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, nx = -uz, nz = ux;
    const P = (u, y, d = 0) => [a[0] + ux * u + nx * d, SY + y, a[1] + uz * u + nz * d];
    const vec = n => [ux * n[0] + nx * n[2], n[1], uz * n[0] + nz * n[2]];
    // pts: [u, y, d, glow]. n is in wall axes.
    function poly(g, pts, c, s = 0, n = [0, 0, 1], gl = 0) {
      const l = Math.hypot(...n) || 1, m = vec(n.map(v => v / l)), flat = Math.abs(m[1]) > .75, side = Math.abs(n[0]) > Math.abs(n[2]);
      const id = pts.map(p => { const q = P(p[0], p[1], p[2] || 0); return g.v(q[0], q[1], q[2], m, flat ? q[0] : side ? p[2] || 0 : p[0], flat ? q[2] : p[1], c, s + glow(Math.max(base, p[3] ?? gl))); });
      for (let i = 1; i < id.length - 1; i++) g.tri(id[0], id[i], id[i + 1], m);
    }
    const rect = (g, u0, u1, y0, y1, d, c, s = 0, gl = 0, g1 = gl) => poly(g, [[u0, y0, d, gl], [u1, y0, d, gl], [u1, y1, d, g1], [u0, y1, d, g1]], c, s);
    // hide: any of t(op) b(ottom) l(eft) r(ight) f(ront)
    function box(g, u0, u1, y0, y1, d0, d1, c, s = 0, hide = '', gl = 0) {
      if (!hide.includes('f')) rect(g, u0, u1, y0, y1, d1, c, s, gl);
      if (!hide.includes('t')) poly(g, [[u0, y1, d0], [u1, y1, d0], [u1, y1, d1], [u0, y1, d1]], c, s, [0, 1, 0], gl);
      if (!hide.includes('b')) poly(g, [[u0, y0, d0], [u1, y0, d0], [u1, y0, d1], [u0, y0, d1]], c, s, [0, -1, 0], gl);
      if (!hide.includes('l')) poly(g, [[u0, y0, d0], [u0, y0, d1], [u0, y1, d1], [u0, y1, d0]], c, s, [-1, 0, 0], gl);
      if (!hide.includes('r')) poly(g, [[u1, y0, d0], [u1, y0, d1], [u1, y1, d1], [u1, y1, d0]], c, s, [1, 0, 0], gl);
    }
    // A moulding: [d, y, glow] from the bottom up. At a corner of the building (mitre) each point runs on by its own d, so two walls meet.
    function sweep(g, prof, u0, u1, c, s = 0, mitre = [0, 0]) {
      for (let i = 0; i < prof.length - 1; i++) {
        const [d0, y0, g0 = 0] = prof[i], [d1, y1, g1 = 0] = prof[i + 1];
        poly(g, [[u0 - d0 * mitre[0], y0, d0, g0], [u1 + d0 * mitre[1], y0, d0, g0], [u1 + d1 * mitre[1], y1, d1, g1], [u0 - d1 * mitre[0], y1, d1, g1]], c, s, [0, d0 - d1, y1 - y0]);
        for (const [e, sg, u] of [[0, -1, u0], [1, 1, u1]]) if (!mitre[e]) poly(g, [[u, y0, 0], [u, y0, d0], [u, y1, d1], [u, y1, 0]], c, s, [sg, 0, 0]);
      }
    }
    const arc = (u, y, r, n = ARC) => Array.from({ length: n + 1 }, (_, j) => [u + Math.cos(pi * j / n) * r, y + Math.sin(pi * j / n) * r]);
    // wall with one arched opening, and the faces that lead back into it
    function arch(g, u, r, y0, spring, top, uL, uR, d, back, c, s, gl = 0) {
      const p = arc(u, spring, r), m = p.length - 1;
      rect(g, uL, u - r, y0, top, d, c, s); rect(g, u + r, uR, y0, top, d, c, s);
      for (let j = 0; j < m; j++) poly(g, [[p[j + 1][0], p[j + 1][1], d], [p[j][0], p[j][1], d], [p[j][0], top, d], [p[j + 1][0], top, d]], c, s);
      reveal(g, u, r, y0, spring, d, back, c, s, gl);
    }
    function reveal(g, u, r, y0, spring, d, back, c, s, gl = 0) {
      const p = arc(u, spring, r);
      for (const k of [-1, 1]) poly(g, [[u + k * r, y0, back, gl], [u + k * r, y0, d, gl], [u + k * r, spring, d, gl * .5], [u + k * r, spring, back, gl * .5]], c, s, [-k, 0, 0]);
      for (let j = 0; j < p.length - 1; j++) { const t = pi * (j + .5) / (p.length - 1); poly(g, [[...p[j], back], [...p[j], d], [...p[j + 1], d], [...p[j + 1], back]], c, 0, [-Math.cos(t), -Math.sin(t), 0], gl * .6); }
    }
    function ring(g, u, y, r0, r1, d0, d1, c, { full = false, s = 0, n = full ? ARC + 4 : ARC, gl = 0 } = {}) {
      const e = (full ? 2 : 1) * pi / n;
      for (let j = 0; j < n; j++) {
        const a = [j * e, (j + 1) * e].map(t => [Math.cos(t), Math.sin(t)]), q = (i, r, d) => [u + a[i][0] * r, y + a[i][1] * r, d], m = (j + .5) * e;
        poly(g, [q(0, r0, d1), q(0, r1, d1), q(1, r1, d1), q(1, r0, d1)], c, s, [0, 0, 1], gl);
        poly(g, [q(0, r1, d0), q(0, r1, d1), q(1, r1, d1), q(1, r1, d0)], c, s, [Math.cos(m), Math.sin(m), 0], gl);
        poly(g, [q(0, r0, d0), q(0, r0, d1), q(1, r0, d1), q(1, r0, d0)], c, s, [-Math.cos(m), -Math.sin(m), 0], gl);
      }
    }
    const uv = ([x, y, w, h], s, t, w2, h2) => [(x + w * s) / w2, 1 - (y + h * (1 - t)) / h2];
    function pane(pts, d, kind, lit, [u0, u1, y0, y1], tint = WHITE) {
      const id = pts.map(([u, y, dd]) => { const q = P(u, y, dd ?? d); return W.v(q[0], q[1], q[2], vec([0, 0, 1]), ...uv(PANE[kind], (u - u0) / (u1 - u0), (y - y0) / (y1 - y0), GW, GH), tint, lit); });
      for (let i = 1; i < id.length - 1; i++) W.tri(id[0], id[i], id[i + 1], vec([0, 0, 1]));
    }
    const glass = (u0, u1, y0, y1, d, kind, lit) => pane([[u0, y0], [u1, y0], [u1, y1], [u0, y1]], d, kind, lit, [u0, u1, y0, y1]);
    const archGlass = (u, r, y0, spring, d, kind, lit) => pane([[u - r, y0], [u + r, y0], ...arc(u, spring, r)], d, kind, lit, [u - r, u + r, y0, spring + r]);
    // a patch of the lettering sheet, in its pixels
    function carve(u0, u1, y0, y1, d, r) {
      const id = [[u0, y0, 0, 0], [u1, y0, 1, 0], [u1, y1, 1, 1], [u0, y1, 0, 1]].map(([u, y, s, t]) => { const q = P(u, y, d + .02); return L.v(q[0], q[1], q[2], vec([0, 0, 1]), ...uv(r, s, t, LW, LH), WHITE); });
      L.tri(id[0], id[1], id[2], vec([0, 0, 1])); L.tri(id[0], id[2], id[3], vec([0, 0, 1]));
    }
    function tube(g, path, r, c, n = 6) {
      const V = (p, q) => p.map((v, i) => v - q[i]), X = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], U = p => { const l = Math.hypot(...p) || 1; return p.map(v => v / l); };
      const rows = path.map((p, i) => {
        const t = U(V(path[Math.min(i + 1, path.length - 1)], path[Math.max(0, i - 1)])), e = U(X(t, Math.abs(t[0]) > .8 ? [0, 1, 0] : [1, 0, 0])), f = X(t, e), q = Array.isArray(r) ? r[i] : r;
        return Array.from({ length: n }, (_, j) => { const a = 2 * pi * j / n, m = [0, 1, 2].map(k => e[k] * Math.cos(a) + f[k] * Math.sin(a)); return [p.map((v, k) => v + m[k] * q), m]; });
      });
      for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, m = rows[i][j][1].map((v, h) => v + rows[i][k][1][h]); poly(g, [rows[i][j][0], rows[i][k][0], rows[i + 1][k][0], rows[i + 1][j][0]], c, 0, m); }
    }
    // wall with square openings: cells of the grid their edges make, joined along each row
    function pierced(g, u0, u1, y0, y1, holes, d, c, s) {
      const ys = [...new Set([y0, y1, ...holes.flatMap(h => [h.y0, h.y1])])].sort((p, q) => p - q);
      for (let j = 0; j < ys.length - 1; j++) {
        let u = u0;
        for (const h of holes.filter(h => h.y0 < ys[j + 1] - .001 && h.y1 > ys[j] + .001).sort((p, q) => p.u0 - q.u0)) { if (h.u0 > u) rect(g, u, h.u0, ys[j], ys[j + 1], d, c, s); u = h.u1; }
        if (u < u1) rect(g, u, u1, ys[j], ys[j + 1], d, c, s);
      }
      for (const h of holes) {
        const e = h.deep || .4, f = h.frame ?? .2;
        poly(g, [[h.u0, h.y0, d - e], [h.u0, h.y0, d], [h.u0, h.y1, d], [h.u0, h.y1, d - e]], c, 0, [1, 0, 0]); poly(g, [[h.u1, h.y0, d - e], [h.u1, h.y0, d], [h.u1, h.y1, d], [h.u1, h.y1, d - e]], c, 0, [-1, 0, 0]);
        poly(g, [[h.u0, h.y1, d - e], [h.u1, h.y1, d - e], [h.u1, h.y1, d], [h.u0, h.y1, d]], c, 0, [0, -1, 0]); poly(g, [[h.u0, h.y0, d - e], [h.u1, h.y0, d - e], [h.u1, h.y0, d], [h.u0, h.y0, d]], c, 0, [0, 1, 0]);
        glass(h.u0, h.u1, h.y0, h.y1, d - e, 'small', h.lit ?? 0);
        if (!f) continue;
        for (const [a0, a1] of [[h.u0 - f, h.u0], [h.u1, h.u1 + f]]) box(D, a0, a1, h.y0, h.y1 + f, d, d + .08, C.light, 0, 'b');
        box(D, h.u0, h.u1, h.y1, h.y1 + f, d, d + .08, C.light, 0, 'lr');
        box(D, h.u0 - f - .08, h.u1 + f + .08, h.y0 - .16, h.y0, d, d + .14, C.light);
        if (h.hood) box(D, h.u0 - f - .12, h.u1 + f + .12, h.y1 + f + .22, h.y1 + f + .42, d, d + .3, C.light);
      }
    }
    return { len, P, poly, rect, box, sweep, arch, reveal, ring, glass, archGlass, pane, arc, carve, tube, pierced };
  }
  const rnd = i => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
  function cone(g, x, z, r0, r1, y0, y1, c, n = 10, s = 0) {
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map(j => [Math.cos(j / n * 2 * pi), Math.sin(j / n * 2 * pi)]), m = [(a[0] + b[0]) / 2, (r0 - r1) / Math.max(.01, y1 - y0), (a[1] + b[1]) / 2], l = Math.hypot(...m);
      g.poly([[x + a[0] * r0, SY + y0, z + a[1] * r0], [x + b[0] * r0, SY + y0, z + b[1] * r0], [x + b[0] * r1, SY + y1, z + b[1] * r1], [x + a[0] * r1, SY + y1, z + a[1] * r1]], c, s, m.map(v => v / l));
      if (r1 > .03) g.poly([[x, SY + y1, z], [x + a[0] * r1, SY + y1, z + a[1] * r1], [x + b[0] * r1, SY + y1, z + b[1] * r1]], c, s, [0, 1, 0]);
    }
  }

  // ---------- McKim: the order shared by the street fronts ----------
  const BASE = [[.42, 0], [.42, 2.9], [.52, 2.98], [.52, 3.18], [.32, 3.4], [.1, 3.5]];
  const BELT = [[.1, 7.7], [.16, 7.72], [.16, 8.5], [.3, 8.55], [.44, 8.72], [.44, 8.95], [.22, 9.12], [.22, 9.36], [0, 9.5]];
  const CAP = [[0, 14.7], [.1, 14.76], [.1, 14.92], [.26, 15.08], [.26, 15.2], [0, 15.22]];
  const CORNICE = [[0, 19.3, .25], [.12, 19.36, .5], [.12, 19.5, .5], [.03, 19.56, .5], [.03, 19.74, .55], [.1, 19.78, .6], [.1, 20.16, .7], [.46, 20.24, .9], [.54, 20.46, .9], [1.22, 20.52, .9], [1.22, 20.74, .5], [1.5, 20.86, .4], [1.5, 20.96, .3], [0, 20.97]];
  const LOW = mobile ? CORNICE.filter((_, i) => [0, 1, 6, 8, 9, 10, 12, 13].includes(i)) : CORNICE;

  function arcade(w, centres, p, u0, u1, { mitre = [1, 1], seals = [], blind = false, small = 1, seed = 0 } = {}) {
    const R1 = Math.min(1.72, .345 * p), R2 = R1 - .36, SPR = 15.2, TOP = 17.95, SILL = 11.9, first = centres[0] - p / 2, last = centres[centres.length - 1] + p / 2;
    for (const [a, b] of [[u0, first], [last, u1]]) if (b - a > .01) w.rect(S, a, b, 9.5, TOP, 0, C.granite, A);
    w.rect(S, u0, u1, TOP, 19.3, 0, C.granite, A, 0, .25);
    centres.forEach((u, i) => {
      const lit = rnd(i + seed) > .18 ? 1.15 + .5 * rnd(i + seed + 40) : .12, back = blind ? -.55 : -1.0;
      w.arch(S, u, R1, 9.5, SPR, TOP, u - p / 2, u + p / 2, 0, back, C.granite, A, 1);
      if (blind) {
        // Blagden Street, west half: closed arches with two small windows one above the other
        w.rect(S, u - R1, u + R1, 9.5, SPR, back, C.light, A, .8, .3); w.poly(S, [[u - R1, 9.5, back], [u + R1, 9.5, back], [u + R1, 9.5, 0], [u - R1, 9.5, 0]], C.light, 0, [0, 1, 0], .9);
        w.poly(S, w.arc(u, SPR, R1).map(q => [...q, back]), C.light, A, [0, 0, 1], .2);
        for (const [a, e] of [[10.1, 11.5], [13.1, 15.3]]) { w.glass(u - .48, u + .48, a, e, back + .03, 'small', rnd(i * 7 + a) > .5 ? 1 : .1); w.box(D, u - .62, u + .62, a - .14, a, back, back + .12, C.light); }
      } else {
        // sill panel with the carved names, then the second order and the bronze grille deep behind it
        w.rect(S, u - R1, u + R1, 9.5, 11.7, -.5, C.light, 0, 1.1, .55);
        w.poly(S, [[u - R1, 11.7, -.5, .5], [u + R1, 11.7, -.5, .5], [u + R1, SILL, back, .5], [u - R1, SILL, back, .5]], C.light, 0, [0, 1, .3]);
        for (const k of [-1, 1]) w.rect(S, u + (k < 0 ? -R1 : R2), u + (k < 0 ? -R2 : R1), SILL, SPR, back, C.light, 0, .7, .4);
        w.ring(S, u, SPR, R2, R1, back - .35, back, C.light, { gl: .35 });
        w.reveal(S, u, R2, SILL, SPR, back, back - .35, C.deep, 0, .4);
        w.archGlass(u, R2, SILL, SPR, back - .35, 'hall', lit); w.poly(S, [[u - R1, 9.5, -.56], [u + R1, 9.5, -.56], [u + R1, 9.5, 0], [u - R1, 9.5, 0]], C.light, 0, [0, 1, 0], 1.1);
        if (seals.includes(i)) {
          w.box(D, u - R1 + .06, u + R1 - .06, 9.62, 11.66, -.5, -.3, C.seal, 0, 'b', .8);
          w.carve(u - R1 + .1, u + R1 - .1, 9.66, 11.62, -.3, [(4 + seals.indexOf(i)) * 256, 1262, 256, 232]);
          w.ring(D, u, 10.6, .62, .78, -.3, -.2, C.seal, { full: true, gl: .7 });
          for (const k of [-1, 1]) { w.tube(D, [[u + k * 1.12, 9.8, -.22], [u + k * 1.2, 10.5, -.16], [u + k * 1.1, 11.05, -.2]], [.17, .15, .08], C.seal, 5); w.tube(D, [[u + k * 1.1, 11.08, -.18], [u + k * 1.1, 11.34, -.18]], [.12, .09], C.seal, 5); }
        } else {
          const n = (i + seed) % 16, at = m => [(m % 8) * 256, 920 + (m >> 3) * 160, 256, 160];
          w.box(D, u - R1 + .08, u + R1 - .08, 10.72, 11.6, -.5, -.44, C.light, 0, 'b', .8); w.carve(u - R1 + .1, u + R1 - .1, 10.74, 11.58, -.44, at(n));
          for (const k of [-1, 1]) { const a = u + k * (R1 + .34) / 2, h = (R1 - .5) / 2; w.box(D, a - h, a + h, 9.66, 10.6, -.5, -.44, C.light, 0, 'b', 1); w.carve(a - h, a + h, 9.68, 10.58, -.44, at((n + 6 + k) % 16)); }
          for (let j = 0; j < small; j++) { const a = u + (j - (small - 1) / 2) * .5, h = small > 1 ? .16 : .2; w.glass(a - h, a + h, 9.66, 10.6, -.42, 'small', .2); }
        }
      }
      // archivolt in three rolls
      for (const [a, b, d] of mobile ? [[0, .5, .16]] : [[.02, .2, .08], [.2, .42, .17], [.42, .52, .26]]) w.ring(S, u, SPR, R1 + a, R1 + b, 0, d, d > .2 ? C.light : C.granite, { gl: .12 });
    });
    // pier caps and feet, and the marks of the early printers between the arches
    [first, ...centres.map(u => u + p / 2)].forEach((u, i) => {
      const lo = i ? centres[i - 1] + R1 : u0, hi = i < centres.length ? centres[i] - R1 : u1, m = [i || !mitre[0] ? 0 : 1, i === centres.length && mitre[1] ? 1 : 0];
      w.sweep(S, CAP, lo, hi, C.light, 0, m);
      w.sweep(S, [[0, 9.5, .6], [.14, 9.52, .3], [.14, 9.75], [0, 9.9]], lo, hi, C.granite, A, m);
      w.ring(D, u, 17.18, .5, .64, 0, .12, C.deep, { full: true }); w.carve(u - .46, u + .46, 16.72, 17.64, .01, [(i + seed) % 4 * 256 + 12, 1262, 232, 232]);
    });
  }
  function courses(w, u0, u1, mitre, gaps = [], motto) {
    let a = u0;
    for (const [g0, g1] of [...gaps, [u1, u1]]) { w.sweep(S, BASE, a, g0, C.granite, A, [a === u0 ? mitre[0] : 0, g0 === u1 ? mitre[1] : 0]); a = g1; }
    w.sweep(S, BELT, u0, u1, C.granite, 0, mitre); cornice(w, u0, u1, mitre);
    for (let u = u0; u < u1 - .2; u += 12.8) { const e = Math.min(12.8, u1 - u); for (const [a, b] of motto ? [[u, Math.min(u + e, motto[0])], [Math.max(u, motto[1]), u + e]] : [[u, u + e]]) if (b - a > .05) w.carve(a, b, 7.82, 8.44, .16, [160 * (a - u), 768, 160 * (b - a), 64]); }
  }
  function cornice(w, u0, u1, mitre) {
    w.sweep(S, LOW, u0, u1, C.light, 0, mitre);
    const a = u0 - 1.4 * mitre[0], b = u1 + 1.4 * mitre[1];
    if (!mobile) { const n = Math.round((u1 - u0) / .38), q = (u1 - u0) / n; for (let i = 0; i < n; i++) w.box(D, u0 + q * (i + .22), u0 + q * (i + .78), 19.8, 20.14, .1, .36, C.light, 0, 't', .9); }
    // copper cresting: a gutter with discs 2.1 m apart and a palmette between each pair, seen from both sides
    w.box(S, a, b, 20.94, 21.08, 1.2, 1.46, C.copperD, SURF.COPPER);
    const n = Math.round((b - a) / 2.1), q = (b - a) / n;
    const leaf = (m, r, y) => {
      const pts = [[m - r * .28, y], [m + r * .28, y], [m + r * .62, y + r * .55], [m + r * .5, y + r * 1.05], [m + r * .3, y + r * 1.2], [m, y + r * 1.5], [m - r * .3, y + r * 1.2], [m - r * .5, y + r * 1.05], [m - r * .62, y + r * .55]];
      w.poly(S, pts.map(v => [...v, 1.38]), C.copper, SURF.COPPER); w.poly(S, pts.map(v => [...v, 1.3]), C.copperD, SURF.COPPER, [0, 0, -1]);
      if (mobile) return;
      for (const e of [-1, 0, 1]) { const t = y + r * (1.25 - Math.abs(e) * .25), h = m + e * r * .42; w.poly(D, [[m - .03 + e * .04, y + .05, 1.385], [m + .03 + e * .04, y + .05, 1.385], [h + .03, t, 1.43], [h - .03, t, 1.43]], C.copperD, SURF.COPPER); }
      if (r > .4) w.ring(D, m, y + .36, .15, .3, 1.3, 1.47, C.copper, { full: true, n: 12, s: SURF.COPPER }); else for (const k of [-1, 1]) w.tube(D, [[m + k * .2, y + .04, 1.4], [m + k * .42, y + .2, 1.42], [m + k * .62, y + .05, 1.4]], [.07, .06, .04], C.copper, 5);
    };
    for (let i = 0; i < n; i++) { const u = a + q * (i + .5); leaf(u, .43, 21.06); leaf(u + q / 2, .35, 21.06); }
    if (mitre[1]) { const c = w.P(u1 + 1.36, 0, 1.36); cone(S, c[0], c[2], .3, .42, 21, 21.4, C.copper, 8, SURF.COPPER); cone(S, c[0], c[2], .42, .04, 21.4, 22, C.copper, 8, SURF.COPPER); }
  }
  // Wrought-iron lantern: six panes tapering down, an open crown and a ring of spikes.
  function lantern(w, u, y, d, k = 1) {
    const q = w.P(u, y, d), [x, z] = [q[0], q[2]], n = 6, t = PANE.lamp, uv = [(t[0] + 20) / GW, 1 - (t[1] + 20) / GH];
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map(j => [Math.cos(j / n * 2 * pi), Math.sin(j / n * 2 * pi)]), m = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], v = [[a, .13, .12], [b, .13, .12], [b, .2, .55], [a, .2, .55]];
      const id = v.map(([p, r, h]) => W.v(x + p[0] * r * k, SY + y + h * k, z + p[1] * r * k, m, ...uv, WHITE, 6)); W.tri(id[0], id[1], id[2], m); W.tri(id[0], id[2], id[3], m);
      if (!mobile) { cone(D, x + a[0] * .17 * k, z + a[1] * .17 * k, .016 * k, .016 * k, y + .1 * k, y + .56 * k, C.iron, 4); cone(D, x + a[0] * .25 * k, z + a[1] * .25 * k, .018 * k, .003, y + .68 * k, y + 1.06 * k, C.iron, 4); }
    }
    cone(D, x, z, .05 * k, .15 * k, y, y + .12 * k, C.iron, 6); cone(D, x, z, .23 * k, .26 * k, y + .55 * k, y + .7 * k, C.iron, 6); cone(D, x, z, .24 * k, .05 * k, y + .7 * k, y + .88 * k, C.iron, 6); cone(D, x, z, .035 * k, .004, y + .88 * k, y + 1.5 * k, C.iron, 4);
  }
  function bracket(w, u, count, y = 4.75, reach = 2.15) {
    const n = mobile ? 4 : 6, T = (p, r) => w.tube(D, p, r, C.iron, n), foot = w.P(u, 0, .16);
    for (const s of [-1, 1]) T([[u + s * .06, 7.5, .1], [u + s * .1, 7.62, .5], [u + s * .16, 7.35, .95], [u + s * .22, 6.5, 1.15], [u + s * .2, 5.4, 1.45], [u + s * .06, y - .05, reach - .25], [u, y - .1, reach]], .06);
    cone(D, foot[0], foot[2], .2, .2, 7.4, 7.72, C.iron, 8);
    T([[u, 3.1, .12], [u, 3.5, .36], [u, 3.9, .28], [u, 4.1, .6], [u, 4.35, 1.2], [u, y - .35, reach]], .05);          // lower scroll
    const curl = (y0, d0, r) => T(Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 5; return [u, y0 + Math.sin(t) * r * (1 - i / 11), d0 + Math.cos(t) * r * (1 - i / 11)]; }), .03);
    if (!mobile) { curl(4.35, .55, .26); curl(3.45, .42, .2); curl(5.05, .75, .28); curl(6.9, 1.35, .2); }
    T([[u, y - .5, reach], [u, y - .15, reach], [u, y + .25, reach]], [.04, .13, .05]);
    lantern(w, u, y + .25, reach, 1.15);
    for (let i = 0; i < count; i++) { const a = -.35 + i * (pi + .7) / (count - 1), r = .82, c = [u + Math.cos(a) * r, reach + Math.sin(a) * r * .85]; T([[u, y - .25, reach], [u + Math.cos(a) * r * .6, y - .34, reach + Math.sin(a) * r * .5], [c[0], y - .2, c[1]], [c[0], y - .02, c[1]]], .035); lantern(w, c[0], y - .04, c[1]); }
  }
  // three round-arched doors side by side; returns the stretch of wall they take
  function entrance(w, u, p, floor, lamps) {
    const R = 1.7, SPR = 5.3, gap = p - 2 * R;
    for (const i of [-1, 0, 1]) {
      const c = u + i * p; w.arch(S, c, R, floor, SPR, 7.7, c - p / 2, c + p / 2, .1, -1.5, C.granite, A, .35); w.archGlass(c, R, floor, SPR, -1.5, 'gate', .55);
      for (const [a, b, d] of mobile ? [[0, .42, .24]] : [[.02, .14, .2], [.14, .3, .27], [.3, .46, .34]]) w.ring(S, c, SPR, R + a, R + b, .1, d, C.light);
      w.box(D, c - .3, c + .3, 6.85, 7.72, .1, .5, C.light); w.tube(D, [[c - .3, 7.45, .52], [c + .3, 7.45, .52]], .16, C.light); w.tube(D, [[c - .26, 7.0, .46], [c + .26, 7.0, .46]], .12, C.light);
      if (!i && lamps > 4) w.tube(D, [[c, 7.0, .62], [c, 7.3, .72], [c, 7.62, .66], [c, 7.86, .6]], [.12, .2, .21, .05], C.light, 8);   // Minerva on the middle keystone
      // open iron gate leaves folded back against the jambs
      for (const k of [-1, 1]) for (let j = 0; j < (mobile ? 3 : 6); j++) w.box(D, c + k * (R - .06) - .03, c + k * (R - .06) + .03, floor, SPR - .2, -.2 - j * .2, -.15 - j * .2, C.iron, 0, 'b');
    }
    for (const i of [-1.5, -.5, .5, 1.5]) { const c = u + i * p, h = Math.abs(i) > 1 ? .2 : gap / 2; w.sweep(S, [[.1, 5.0], [.26, 5.1], [.26, 5.3], [.1, 5.34]], c - h, c + h, C.light, 0); bracket(w, c, lamps); }
    return [u - 1.5 * p, u + 1.5 * p];
  }

  // Dartmouth Street
  {
    const w = wall(SE, NE, .07), thirteen = Array.from({ length: 13 }, (_, i) => MID + (i - 6) * PITCH), [a, b] = entrance(w, MID, PITCH, 1.05, 5), hole = i => { const u = MID + i * 4.87; return { u0: u - .62, u1: u + .62, y0: 3.75, y1: 6.2, frame: .3, lit: 1.6 }; };
    w.pierced(S, 0, a, 3.5, 7.7, [-6, -5, -4, -3, -2].map(hole), .1, C.granite, A); w.pierced(S, b, w.len, 3.5, 7.7, [2, 3, 4, 5, 6].map(hole), .1, C.granite, A);
    courses(w, 0, w.len, [1, 1], [[a, b]], [MID - 2, MID + 2]); arcade(w, thirteen, PITCH, 0, w.len, { seals: [5, 6, 7], seed: 1 });
    for (let r = 0; r < 3; r++) w.carve(1.6 + r * (w.len - 3.2) / 3, 1.6 + (r + 1) * (w.len - 3.2) / 3, 18.15, 19.17, 0, [0, r * 96, 2048, 96]);
    w.carve(MID - 1.9, MID + 1.9, 7.83, 8.43, .17, [1240, 840, 400, 68]);
    // terrace, steps, a bench along the foot of the wall
    for (const s of FLIGHT) {
      const l = MID - s.u, r = MID + s.u; w.box(S, l, r, s.y, s.y + .15, -1.6, s.d, C.step, G, 'b');
      if (!mobile) w.poly(D, [[l, s.y + .154, s.d - .06], [r, s.y + .154, s.d - .06], [r, s.y + .154, s.d], [l, s.y + .154, s.d]], C.light, 0, [0, 1, 0]);
    }
    for (const [l, r] of [[.5, a - 5.4], [b + 5.4, w.len - .5]]) w.box(S, l, r, .45, .92, .4, 1.15, C.granite, G, 'b');
    if (!mobile) for (const u of [MID - 4.2, MID + 4.2]) { w.tube(D, [[u, 1.95, 5.9], [u, 1.95, 6.3], [u, 1.4, 7.6]], .03, C.iron); for (const [y, d] of [[1.05, 5.95], [.6, 7.5]]) w.tube(D, [[u, y, d], [u, y + .88, d]], .025, C.iron); }
    // flags over the entrance and near each end
    for (const i of [2, 5, 6, 7, 10]) {
      const u = thirteen[i], at = t => [u, 11.95 + 3.1 * t, -.2 + 3.7 * t], F = mobile ? 2 : 5; w.tube(D, [at(0), at(1)], [.05, .03], C.cream, 5);
      const pt = (h, f) => { const p = at(.97 - h * .42); return [u + (.12 * Math.sin(f * 6 + h * 5) + .75 * h) * f, p[1] - f * 2.3, p[2] - f * .35 + h * f * .25]; };
      for (let j = 0; j < 13; j++) for (let f = 0; f < F; f++) { const q = [pt(j / 13, f / F), pt((j + 1) / 13, f / F), pt((j + 1) / 13, (f + 1) / F), pt(j / 13, (f + 1) / F)], c = j < 7 && f < F * .4 ? C.navy : j % 2 ? C.cream : C.red; w.poly(D, q, c, 0, [1, 0, .1]); w.poly(D, q, c, 0, [-1, 0, .1]); }
    }
  }
  // Boylston Street: eleven arches, three doors under the middle ones
  {
    const w = wall(NE, NW, .07), p = 5.5, m = w.len / 2, eleven = Array.from({ length: 11 }, (_, i) => m + (i - 5) * p), [a, b] = entrance(w, m, p * .92, 0, 3), hole = i => ({ u0: m + i * p - .62, u1: m + i * p + .62, y0: 3.75, y1: 6.2, frame: .3, lit: rnd(i + 70) > .4 ? 1.6 : .1 });
    w.pierced(S, 0, a, 3.5, 7.7, [-5, -4, -3, -2].map(hole), .1, C.granite, A); w.pierced(S, b, w.len, 3.5, 7.7, [2, 3, 4, 5].map(hole), .1, C.granite, A);
    courses(w, 0, w.len, [1, 1], [[a, b]]); arcade(w, eleven, p, 0, w.len, { seed: 14 });
    for (let r = 0; r < 3; r++) w.carve(2.4 + r * (w.len - 4.8) / 3, 2.4 + (r + 1) * (w.len - 4.8) / 3, 18.12, 19.2, 0, [0, 288 + r * 96, 2048, 96]);
  }
  // Blagden Street: six full arches at the Dartmouth corner, then the plainer bookstack half with closed arches
  {
    const w = wall(SW, SE, .07), split = w.len - 34.8, p = 4.8, six = Array.from({ length: 6 }, (_, i) => w.len - 5.4 - (5 - i) * p), q = 3.98, eight = Array.from({ length: 8 }, (_, i) => split - 2.7 - (7 - i) * q), holes = [];
    six.forEach((u, i) => {
      if (i === 5 || i === 0) holes.push({ u0: u - .62, u1: u + .62, y0: 3.75, y1: 6.2, frame: .28, hood: true, lit: 1 });
      else for (const s of [-.75, .75]) for (const [y0, y1] of [[3.55, 4.95], [5.55, 6.75]]) holes.push({ u0: u + s - .42, u1: u + s + .42, y0, y1, frame: 0, lit: rnd(u + s + y0) > .5 ? 1.2 : .1 });
    });
    w.pierced(S, split, w.len, 3.5, 7.7, holes, .1, C.granite, A);
    w.pierced(S, 0, split, 3.5, 7.7, eight.flatMap((u, i) => [[3.55, 4.95], [5.7, 6.9]].map(([y0, y1]) => ({ u0: u - .45, u1: u + .45, y0, y1, frame: 0, lit: rnd(i + y0) > .6 ? 1.2 : .1 }))), .1, C.granite, A);
    courses(w, 0, w.len, [1, 1]); arcade(w, six, p, split, w.len, { mitre: [0, 1], seed: 27, small: 2 }); arcade(w, eight, q, 0, split, { mitre: [1, 0], blind: true, seed: 5 });
    w.box(S, split - .25, split + .25, 3.5, 19.3, 0, .14, C.granite, A, 'tb');
    for (let r = 0; r < 2; r++) w.carve(split + 1.2 + r * 16.2, split + 1.2 + (r + 1) * 16.2, 18.2, 19.12, 0, [0, 576 + r * 96, 2048, 96]);
  }
  { const w = wall(NW, SW); w.rect(S, 0, w.len, 0, 19.3, 0, C.granite, A); cornice(w, 0, w.len, [1, 1]); }

  // ---------- McKim: roof ----------
  // Every slope is drawn from the eaves line to the ridge corners of the map, so neighbouring slopes share an edge. (The map's triangles were
  // each given a lean-to roof of their own over a box round the triangle. Those boxes crossed, and stood up past the walls as loose slabs.)
  const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const flatCap = (g, ring, y, c, s = 0) => { const id = ring.map(p => g.v(p[0], SY + y, p[1], [0, 1, 0], p[0], p[1], c, s)); for (const t of THREE.ShapeUtils.triangulateShape(ring.map(p => new THREE.Vector2(...p)), [])) g.tri(id[t[0]], id[t[1]], id[t[2]], [0, 1, 0]); };
  const grow = (ring, e) => { const c = [0, 1].map(k => ring.reduce((s, p) => s + p[k] / ring.length, 0)); return ring.map(p => p.map((v, i) => v + Math.sign(v - c[i]) * e)); };
  function slope(g, a, b, ya, yb, c, s, tile = false) {      // band between two rings with the same corners
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length, q = [[a[i][0], SY + ya, a[i][1]], [a[j][0], SY + ya, a[j][1]], [b[j][0], SY + yb, b[j][1]], [b[i][0], SY + yb, b[i][1]]];
      const e = q[1].map((v, k) => v - q[0][k]), f = q[3].map((v, k) => v - q[0][k]); let n = unit([e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]); if (n[1] < 0) n = n.map(v => -v);
      g.poly(q, c, s, n);
      // rows of half-round tiles running down the slope
      if (tile && !mobile) {
        const len = Math.hypot(e[0], e[2]), m = Math.round(len / .62), ed = [e[0] / len, 0, e[2] / len], off = (p, k, h) => p.map((v, x) => v + ed[x] * k + n[x] * h);
        for (let k = 1; k < m; k++) { const lo = mix(q[0], q[1], k / m), hi = mix(q[3], q[2], k / m); for (const sg of [-1, 1]) g.poly([off(lo, sg * .12, .01), off(hi, sg * .12, .01), off(hi, 0, .1), off(lo, 0, .1)], C.tile, 0, unit(n.map((v, x) => v + ed[x] * sg))); }
      }
      // rolled hip
      const d = [b[i][0] - a[i][0], b[i][1] - a[i][1]], l = Math.hypot(...d), o = [-d[1] / l * .2, d[0] / l * .2];
      for (const sg of [-1, 1]) g.poly([[a[i][0] + o[0] * sg, SY + ya + .02, a[i][1] + o[1] * sg], [b[i][0] + o[0] * sg, SY + yb + .02, b[i][1] + o[1] * sg], [b[i][0], SY + yb + .24, b[i][1]], [a[i][0], SY + ya + .24, a[i][1]]], c, 0, unit([o[0] * sg * 3, .7, o[1] * sg * 3]));
    }
  }
  const TOPY = 27.2, GUT = 23.9, upper = [RIDGE[3], [-9.49, 57.4], [-5.12, 105.13], RIDGE[2]], court = [COURT.nw, COURT.ne, COURT.se, COURT.sw], walk = upper.map((p, i) => mix(p, court[i], .36));
  yield;
  slope(S, grow([NE, SE, SW, NW], 1.15), RIDGE, 20.98, TOPY, C.tile, SURF.SLATE, true);
  slope(S, upper, walk, TOPY, TOPY - .02, C.deep, 0); slope(S, walk, court, TOPY - .02, GUT, C.tile, SURF.SLATE);
  // the flat roof over Bates Hall and its skylights, a little below the ridge walk
  const deck = [upper[1], RIDGE[0], RIDGE[1], upper[2]], along = (s, t) => mix(mix(deck[0], deck[3], t), mix(deck[1], deck[2], t), s);
  flatCap(S, deck, TOPY - .5, C.dark, SURF.MEMBRANE); slope(S, deck, deck.map(p => mix(p, along(.5, .5), .06)), TOPY, TOPY - .5, C.deep, 0);
  function skylight(x, z, a, b, y, h, rot = -.09) {
    const c = Math.cos(rot), s = Math.sin(rot), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * a / 2 * c - j * b / 2 * s, z + i * a / 2 * s + j * b / 2 * c]), t = PANE.sky, V = (u, v) => [(t[0] + 4 + u * (t[2] - 8)) / GW, 1 - (t[1] + 4 + v * (t[3] - 8)) / GH];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, m = [(q[i][0] + q[j][0]) / 2 - x, 0, (q[i][1] + q[j][1]) / 2 - z], n = unit([m[0], 1.2, m[2]]);
      S.poly([[q[i][0], SY + y, q[i][1]], [q[j][0], SY + y, q[j][1]], [q[j][0], SY + y + .5, q[j][1]], [q[i][0], SY + y + .5, q[i][1]]], C.copperD, 0, unit(m));
      W.tri(W.v(q[i][0], SY + y + .5, q[i][1], n, ...V(0, 1), WHITE, .25), W.v(q[j][0], SY + y + .5, q[j][1], n, ...V(1, 1), WHITE, .25), W.v(x, SY + y + .5 + h, z, n, ...V(.5, 0), WHITE, .25), n);
    }
  }
  yield;
  for (const [s, t, a, b] of [[.24, .06, 4, 4.6], [.24, .19, 4, 3], [.55, .36, 2.4, 3.6], [.55, .47, 2.4, 4.6], [.55, .58, 2.4, 3.6], [.3, .93, 4, 4.4], [.66, .72, 2.6, 2.6]]) { const p = along(s, t); skylight(p[0], p[1], a, b, TOPY - .5, 1.1); }
  // copper masts on the four corners of the ridge
  RIDGE.forEach((p, i) => {
    const k = i < 2 ? 1 : .8, y = TOPY; cone(S, ...p, .75 * k, .45 * k, y - .1, y + .4 * k, C.mast, 8);
    for (let j = 0; j < 4; j++) cone(S, p[0] + Math.cos(j * pi / 2) * .48 * k, p[1] + Math.sin(j * pi / 2) * .48 * k, .15 * k, .05, y + .4 * k, y + 1.2 * k, C.mast, 5);
    cone(S, ...p, .3 * k, .2 * k, y + .4 * k, y + 2.7 * k, C.mast, 6); for (let j = 0; j < 5; j++) cone(S, ...p, .42 * k, .34 * k, y + (1.1 + j * .34) * k, y + (1.24 + j * .34) * k, C.mast, 8);
    cone(S, ...p, .09, .05, y + 2.7 * k, y + 5.2 * k, C.mast, 5);
  });

  // ---------- courtyard: cream brick over a marble arcade on three sides, the stair hall on the fourth ----------
  yield;
  for (const [a, b, n] of [[COURT.nw, COURT.ne, 7], [COURT.sw, COURT.nw, 9], [COURT.se, COURT.sw, 7], [COURT.ne, COURT.se, 0]]) {
    const w = wall(a, b, .05), m = n || 9, p = w.len / m, r = w.len;
    w.rect(S, 0, r, 0, GUT - .6, 0, C.brick, SURF.BRICK); w.sweep(S, [[0, GUT - .7], [.12, GUT - .6], [.45, GUT - .3], [.45, GUT], [0, GUT]], 0, r, C.marble); w.box(S, 0, r, GUT, GUT + .22, .3, .42, C.copper, SURF.COPPER);
    for (const y of [7.9, 14.2]) w.box(S, 0, r, y, y + .3, 0, .12, C.marble, 0, 'lr');
    for (let i = 0; i < m; i++) {
      const u = p * (i + .5); w.archGlass(u, .95, 15.2, 18.9, .05, 'court', rnd(i + n) > .5 ? 1 : .15); w.ring(mobile ? D : S, u, 18.9, .97, 1.3, 0, .14, C.marble);
      for (const y of [9, 11.6]) { w.glass(u - .42, u + .42, y, y + 1.5, .05, 'small', rnd(i * 3 + y) > .6 ? 1 : .1); w.box(D, u - .56, u + .56, y - .16, y, 0, .14, C.marble); }
    }
    if (!n) continue;
    // the arcade stands 4.1 m out from the wall under a flat terrace
    const o = 4.1, R = p * .42, spr = 4.3, h = p * .08;
    for (let i = 0; i < n; i++) {
      const u = p * (i + .5), q = w.arc(u, spr, R, mobile ? 8 : 14);
      for (let j = 0; j < q.length - 1; j++) { const t = pi * (j + .5) / (q.length - 1); w.poly(S, [[...q[j], o], [...q[j + 1], o], [q[j + 1][0], 7, o], [q[j][0], 7, o]], C.marble); w.poly(S, [[...q[j], o], [...q[j + 1], o], [...q[j + 1], o - .45], [...q[j], o - .45]], C.marble, 0, [-Math.cos(t), -Math.sin(t), 0]); }
      w.ring(D, u, spr, R, R + .22, o, o + .07, C.marble);
    }
    for (let i = 0; i <= n; i++) {
      const u = p * i, q = w.P(Math.min(r - .3, Math.max(.3, u)), 0, o - .22); w.rect(S, Math.max(0, u - h), Math.min(r, u + h), spr, 7, o, C.marble);
      cone(S, q[0], q[2], .26, .22, .5, spr - .35, C.marble, mobile ? 6 : 10); cone(S, q[0], q[2], .24, .42, spr - .35, spr, C.marble, 8); cone(S, q[0], q[2], .4, .3, .2, .5, C.marble, 8); w.ring(D, u, 6.1, .22, .34, o, o + .07, C.marble, { full: true, n: 10 });
    }
    w.sweep(S, [[o, 7], [o + .3, 7.2], [o + .3, 7.5], [o, 7.55]], 0, r, C.marble); w.poly(S, [[0, 7.55, 0], [r, 7.55, 0], [r, 7.55, o], [0, 7.55, o]], C.deep, SURF.MEMBRANE, [0, 1, 0]); w.box(S, 0, r, -.4, .2, 0, o + .9, C.step, G, 'b');
  }
  {   // stair hall: one hipped roof to a single point on the east wall, and the two square stair towers beside it
    const e = [[-10.2, 73.5], [-18.76, 74.24], [-17.3, 90.14], [-8.7, 89.4]], tip = [-9.99, SY + 25.4, 81.49];
    for (let i = 0; i < 3; i++) {
      const w = wall(e[i], e[i + 1]), m = i === 1 ? 3 : 1; w.rect(S, 0, w.len, -.3, 20.6, 0, C.brick, SURF.BRICK); w.sweep(S, [[0, 20], [.35, 20.35], [.35, 20.7], [0, 20.75]], 0, w.len, C.light, 0, [i ? 1 : 0, i < 2 ? 1 : 0]);
      for (let j = 0; j < m; j++) { const u = w.len * (j + .5) / m; w.archGlass(u, 1.2, 9.2, 14, .05, 'court', 1); w.ring(S, u, 14, 1.22, 1.6, 0, .16, C.light); w.box(S, u - 1.7, u + 1.7, 8.7, 9, 0, .5, C.light); w.archGlass(u, 1, .6, 3.6, .05, 'gate', .7); }
      const a = w.P(i ? -.3 : 0, 20.7, .3), b = w.P(w.len + (i < 2 ? .3 : 0), 20.7, .3), o = unit([(a[0] + b[0]) / 2 - tip[0], 0, (a[2] + b[2]) / 2 - tip[2]]); S.poly([a, b, tip], C.tile, SURF.SLATE, [o[0] * .5, .86, o[2] * .5]);
    }
    for (const [x, z] of [[-15.4, 68.6], [-13.5, 94.6]]) {
      const h = 2.9, r = [[x + h, z - h], [x - h, z - h + .5], [x - h + .5, z + h], [x + h + .5, z + h - .5]], k = grow(r, .3);
      r.forEach((a, i) => { const w = wall(a, r[(i + 1) % 4]); w.rect(S, 0, w.len, 0, 22, 0, C.brick, SURF.BRICK); for (const y of [10, 14.5, 18.6]) w.archGlass(w.len / 2, .5, y, y + 1.6, .05, 'court', .8); });
      slope(S, k, k.map(p => mix(p, [x, z], .97)), 22, 23.5, C.tile, SURF.SLATE);
    }
    // square pool with MacMonnies' dancing Bacchante on a low pedestal
    const p = wall([-33.5, 77.6], [-24.0, 76.8]), w = p.len, c = p.P(w / 2, 0, 4.6); p.box(S, 0, w, -.4, .32, 0, 11, C.marble, G, 'b');
    p.poly(S, [[.7, .34, .7], [w - .7, .34, .7], [w - .7, .34, 10.3], [.7, .34, 10.3]], C.pool, 0, [0, 1, 0]);
    cone(S, c[0], c[2], .75, .6, .3, 1.0, C.bronze, 10); const f = (pts, r) => p.tube(D, pts.map(([u, y, d]) => [w / 2 + u, y, d + 4.6]), r, C.bronze, 7);
    f([[0, 1, 0], [.02, 1.5, .02], [.04, 1.95, 0]], [.07, .11, .14]); f([[.06, 1.95, 0], [.3, 1.8, .25], [.16, 1.4, .3]], [.13, .09, .05]); f([[.04, 1.9, 0], [0, 2.2, 0], [0, 2.55, 0], [.02, 2.7, 0]], [.17, .12, .17, .06]); f([[.02, 2.7, 0], [.04, 2.82, 0], [.04, 3.0, 0]], [.07, .12, .05]);
    f([[-.15, 2.55, 0], [-.32, 2.85, .05], [-.2, 3.2, .1]], [.06, .05, .04]); f([[.15, 2.55, 0], [.34, 2.4, .12], [.28, 2.55, .25]], [.06, .05, .09]); f([[-.28, 3.2, .1], [-.2, 3.34, .1], [-.1, 3.2, .1]], [.04, .07, .04]);
  }

  // ---------- Johnson building ----------
  const jn = [-63.3, 49.57], jw = [-132.78, 54.72], js = [-127.97, 124.35], je = [-59.49, 119.42], J = C.johnson, EAVE = 20.9, PIER = -.6, DEEP = -3.1, up = [0, 1, 0], down = [0, -1, 0];
  function johnson(a, b, kind) {
    const w = wall(a, b), k = w.len / 69.7, corner = 4.9 * k, bay = 16.7 * k, pier = (w.len - 2 * corner - 3 * bay) / 2, lit = -1, spans = [[.6, corner]];
    const shelf = (g, u0, u1, y, d0, d1, c, n, s = 0) => w.poly(g, [[u0, y, d0], [u1, y, d0], [u1, y, d1], [u0, y, d1]], c, s, n);
    for (let i = 0; i < 3; i++) {
      const u0 = corner + i * (bay + pier), u1 = u0 + bay, c = (u0 + u1) / 2, half = 5.2, r = (half * half + 3.5 * 3.5) / 7, mid = 10.7 - r, t0 = Math.asin((7.2 - mid) / r), n = mobile ? 10 : 24;
      const pts = Array.from({ length: n + 1 }, (_, j) => { const t = t0 + (pi - 2 * t0) * j / n; return [c + Math.cos(t) * r, mid + Math.sin(t) * r]; });
      spans.push([u1, i < 2 ? u1 + pier : w.len - .6]);
      // top panel, standing proud of the piers, with the long slot of windows in its shadow
      w.box(S, u0 - .3, u1 + .3, 15.1, EAVE, PIER, 0, J, K, 'b'); shelf(S, u0 - .3, u1 + .3, 15.1, 0, PIER, C.under, down);
      w.poly(S, [[u0, 15.1, PIER], [u1, 15.1, PIER], [u1, 15.5, -2.3], [u0, 15.5, -2.3]], C.under, 0, down);
      w.glass(u0, u1, 13.3, 15.5, -2.3, 'strip', lit); shelf(S, u0, u1, 13.3, -2.3, PIER, J, up); w.rect(S, u0, u1, 12.3, 13.3, PIER, J, K);
      // the wall below leans inward to its foot and carries the great segmental window
      const lean = y => PIER - 1.75 * (12.3 - y) / 5.1, nl = [0, -.33, .94];
      for (const [p, q] of [[u0, c - half], [c + half, u1]]) w.poly(S, [[p, 7.2, lean(7.2)], [q, 7.2, lean(7.2)], [q, 12.3, PIER], [p, 12.3, PIER]], J, K, nl);
      for (let j = 0; j < n; j++) { const p = pts[j], q = pts[j + 1]; w.poly(S, [[...p, lean(p[1])], [...q, lean(q[1])], [q[0], 12.3, PIER], [p[0], 12.3, PIER]], J, K, nl); w.poly(S, [[...p, lean(p[1])], [...q, lean(q[1])], [...q, DEEP], [...p, DEEP]], C.under, 0, [2 * c - p[0] - q[0], 2 * mid - p[1] - q[1], 0]); }
      w.pane(pts, DEEP, 'lunette', lit, [c - half, c + half, 7.2, 10.7]);
      shelf(S, u0, u1, 7.2, DEEP, PIER, J, up); w.rect(S, u0, u1, 5.4, 7.2, PIER, J, K); shelf(S, u0, u1, 5.4, DEEP, PIER, C.under, down);
      for (const [u, s] of [[u0, 1], [u1, -1]]) w.poly(S, [[u, 0, DEEP], [u, 0, PIER], [u, 15.5, PIER], [u, 15.5, DEEP]], J, K, [s, 0, 0]);
      // clear glass at the pavement on Boylston and Exeter; Blagden keeps a stone wall under its windows
      const y0 = kind === 'service' ? 3.2 : .12; w.glass(u0, u1, y0, 5.4, DEEP, 'street', -1.15);
      if (y0 > 1) { w.rect(S, u0, u1, 0, y0, DEEP + .25, J, K); shelf(S, u0, u1, y0, DEEP, DEEP + .25, J, up); } else w.box(S, u0, u1, 0, .12, DEEP, PIER, C.step, G, 'blr');
      if (kind !== 'entrance' || i !== 1) continue;
      w.carve(c - 7.2, c + 7.2, 5.78, 6.82, PIER, [0, 834, 1240, 82]); w.carve(c - .8, c + .8, 3.35, 4.0, -.98, [1620, 838, 120, 70]);
      w.box(D, c - 3, c + 3, 2.95, 3.25, DEEP, -1, C.iron); for (const u of [-3, -1, 1, 2.9]) w.box(D, c + u, c + u + .1, .12, 2.95, -1.1, -1, C.iron); w.glass(c - 3, c + 3, .14, 2.95, -1.05, 'small', .5);
      for (let j = 0; j < 8; j++) { const q = w.P(u0 + (j + .5) * bay / 8, 0, -1.4); cone(D, q[0], q[2], .12, .12, 5.22, 5.4, C.iron, 6); }
    }
    for (const [p, q] of spans) w.rect(S, p, q, 0, EAVE, PIER, J, K);
    w.poly(S, [[.6, EAVE, PIER], [w.len - .6, EAVE, PIER], [w.len - 1.6, EAVE, -1.6], [1.6, EAVE, -1.6]], J, 0, up); w.poly(S, [[1.6, EAVE, -1.6], [w.len - 1.6, EAVE, -1.6], [w.len - 1.6, 19.9, -1.6], [1.6, 19.9, -1.6]], J, 0, [0, 0, -1]);
  }
  yield;
  johnson(jn, jw, 'entrance'); johnson(jw, js, 'street'); johnson(js, je, 'service');
  { const w = wall(je, jn); w.rect(S, .6, w.len - .6, 0, EAVE, PIER, J, K); }
  const top = [[-73.32, 61.03], [-68.67, 111.77], [-119.11, 116.16], [-123.76, 65.41]];
  slope(S, grow([jn, je, js, jw], -1.4), top, 20.2, 23.8, C.slate, SURF.MEMBRANE); flatCap(S, top, 23.8, C.white, SURF.MEMBRANE);
  yield;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) skylight(-101.3 + i * 5.35 + j * .42, 82.1 + j * 5.35 - i * .42, 5.2, 5.2, 23.8, 1.5);
  // the low link between the two buildings, with its six cooling fans
  const link = [[-63.1, 54.4], [-60.0, 114.25], [-50.57, 113.44], [-56.24, 53.91]]; flatCap(S, link, 17.6, C.white, SURF.MEMBRANE);
  yield;
  for (const [a, b] of [[link[3], link[0]], [link[1], link[2]]]) { const w = wall(a, b); w.rect(S, 0, w.len, 0, 18.1, 0, C.deep, A); w.glass(w.len / 2 - 1.2, w.len / 2 + 1.2, 1, 16, .04, 'small', .12); }
  S.poly([[-61.6, 77.5], [-56.2, 77], [-53.9, 102.4], [-59.3, 102.9]].map(p => [p[0], SY + 17.7, p[1]]), C.dark, 0, up);
  yield;
  for (let i = 0; i < 6; i++) {
    const x = -58.1 + i * .33, z = 81 + i * 3.78; cone(S, x, z, 1.75, 1.75, 17.7, 18.7, C.white, mobile ? 8 : 14); cone(S, x, z, 1.5, 1.5, 18.7, 18.75, C.dark, 10);
    for (let k = 0; k < 6; k++) { const a = k * pi / 3; D.poly([[x, SY + 18.8, z], [x + Math.cos(a) * 1.4, SY + 18.8, z + Math.sin(a) * 1.4], [x + Math.cos(a + .5) * 1.4, SY + 18.8, z + Math.sin(a + .5) * 1.4]], C.white, 0, up); }
  }
  const plant = (x, z, a, b, y0, y1, c) => { const r = [[x + a / 2, z - b / 2], [x - a / 2, z - b / 2], [x - a / 2, z + b / 2], [x + a / 2, z + b / 2]]; r.forEach((p, i) => { const w = wall(p, r[(i + 1) % 4]); w.rect(S, 0, w.len, y0, y1, 0, c); }); flatCap(S, r, y1, c); };
  plant(-80.2, 80, 5.6, 7.4, 23.8, 26.6, C.slate); plant(-84, 66.5, 7, 1.2, 23.8, 25, C.white); plant(-75.4, 74, 1.2, 12, 23.8, 25, C.white); plant(-80, 87, 4, 2.4, 23.8, 24.9, C.white);

  // ---------- meshes ----------
  yield;
  const M = materials(THREE, mobile), out = new THREE.Group(); out.name = 'Boston Public Library';
  yield;
  const mesh = (g, m, name, shadow) => { const o = new THREE.Mesh(g.geo(), m); o.name = name; o.castShadow = shadow; o.receiveShadow = true; return o; };
  out.add(mesh(S, M.body, 'Library · stone and roofs', true), mesh(W, M.glass, 'Library · glass', false));
  yield;
  const lod = new THREE.LOD(), near = new THREE.Group(), [x, z] = [-20, 82]; lod.position.set(x, 10, z); near.position.set(-x, -10, -z);
  near.add(mesh(D, M.body, 'Library · ornament', true), mesh(L, M.letters, 'Library · lettering', false));
  lod.addLevel(near, 0); lod.addLevel(new THREE.Group(), mobile ? 170 : 420, .06); out.add(lod);
  return out;
}

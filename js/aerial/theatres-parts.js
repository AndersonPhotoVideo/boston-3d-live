import { SURF } from './kit.js';
import { MASS } from './theatres-data.js';

// Pieces shared by the Washington Street theatres. A "front" is a street wall from a (south end) to b (north end):
// s metres along it, d metres out into the street, y metres up. Faces carry lettering and bulbs as canvas textures
// (Kit.sign), which glow; everything with depth is real geometry.
export const front = (a, b) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), u = [dx / L, dz / L], n = [-u[1], u[0]];
  const at = (s, d = 0) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d];
  return { a, b, L, u, n, at, rot: Math.atan2(u[1], u[0]) };
};
export const xyz = (f, s, d, y) => { const [x, z] = f.at(s, d); return [x, y, z]; };
const N = f => [f.n[0], 0, f.n[1]];

// A flat panel on the wall, d out from it.
export const pane = (k, f, s0, s1, y0, y1, colour, { d = .06, finish = 0, metal = false } = {}) =>
  k.poly([xyz(f, s0, d, y0), xyz(f, s1, d, y0), xyz(f, s1, d, y1), xyz(f, s0, d, y1)], colour, finish, N(f), metal);
// A block standing on or out from the wall: s0..s1 along, d0..d1 out.
export const slab = (k, f, s0, s1, d0, d1, y0, y1, colour, o = {}) => k.box(...f.at((s0 + s1) / 2, (d0 + d1) / 2), s1 - s0, d1 - d0, y0, y1, colour, { rot: f.rot, ...o });
// Moulding along the wall only.
export const course = (k, f, y, profile, colour, o = {}) => k.sweep([f.a, f.b], y, profile, colour, { closed: false, ...o });
// A lettered or painted face (canvas), w x h metres, centred on s, y at d out. Transparent canvas pixels show what is behind.
export const face = (k, f, s, y, d, w, h, draw, { px = 512, glow = 0 } = {}) => k.sign(...xyz(f, s, d, y), w, h, f.n, draw, { px, glow });
// Same for a vertical face that looks along the street (blades and banners): dir = +1 north, -1 south.
export const sideFace = (k, f, s, y, d, w, h, dir, draw, { px = 256, glow = 0 } = {}) => k.sign(...xyz(f, s, d, y), w, h, [f.u[0] * dir, f.u[1] * dir], draw, { px, glow });

// ---------- canvas painting ----------
export const dots = (ctx, x0, y0, x1, y1, r, col, alt = null) => {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (r * 2.7)));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, c = alt && i % 2 ? alt : col;
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.arc(x - r * .2, y - r * .25, r * .38, 0, 7); ctx.fill();
  }
};
export const frame = (ctx, x, y, w, h, r, col, alt) => { dots(ctx, x, y, x + w, y, r, col, alt); dots(ctx, x, y + h, x + w, y + h, r, col, alt); dots(ctx, x, y, x, y + h, r, col, alt); dots(ctx, x + w, y, x + w, y + h, r, col, alt); };
export const zig = (ctx, x0, x1, y, amp, step, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let x = x0, i = 0; x <= x1; x += step, i++) ctx.lineTo(x, y + (i % 2 ? amp : -amp)); ctx.stroke(); };

// ---------- arches ----------
// A half-ring (or any arc) band: centre s, yc; inner radius r0, outer r1; the wall face at d0, the band's front at d1.
export function archBand(k, f, s, yc, r0, r1, d0, d1, colour, { finish = 0, seg = 16, a0 = 0, a1 = Math.PI, metal = false } = {}) {
  seg = Math.max(4, Math.round(seg / (1 + .7 * k.lod)));
  const P = (r, a, d) => xyz(f, s + Math.cos(a) * r, d, yc + Math.sin(a) * r);
  for (let i = 0; i < seg; i++) {
    const a = a0 + (a1 - a0) * i / seg, b = a0 + (a1 - a0) * (i + 1) / seg, m = (a + b) / 2, cx = Math.cos(m), cy = Math.sin(m);
    k.poly([P(r0, a, d1), P(r1, a, d1), P(r1, b, d1), P(r0, b, d1)], colour, finish, N(f), metal);
    if (d1 - d0 > .02) {
      k.poly([P(r0, a, d0), P(r0, b, d0), P(r0, b, d1), P(r0, a, d1)], colour, finish, [-cx * f.u[0], -cy, -cx * f.u[1]], metal);
      k.poly([P(r1, a, d0), P(r1, b, d0), P(r1, b, d1), P(r1, a, d1)], colour, finish, [cx * f.u[0], cy, cx * f.u[1]], metal);
    }
  }
}
// A round-headed opening: glass or wall fill, a stone ring round it, jambs below the springline and a sill.
// s centre, y0 sill height, w clear width, h clear height to the crown.
export function archWindow(k, f, s, y0, w, h, { glass = '#26303a', stone = '#d8d0c0', ring = .28, depth = .22, sill = true, finish = SURF.ASHLAR, bars = true, fill = null } = {}) {
  const r = w / 2, yc = y0 + h - r, d = .05;
  const P = (ss, y) => xyz(f, ss, d, y), seg = Math.max(5, Math.round(12 / (1 + .7 * k.lod)));
  const shape = [P(s - r, y0), P(s + r, y0), P(s + r, yc)];
  for (let i = 1; i < seg; i++) { const a = i / seg * Math.PI; shape.push(P(s + Math.cos(a) * r, yc + Math.sin(a) * r)); }
  shape.push(P(s - r, yc));
  k.poly(shape, fill || glass, 0, N(f));
  archBand(k, f, s, yc, r, r + ring, 0, depth, stone, { finish });
  slab(k, f, s - r - ring, s - r, 0, depth, y0 - (sill ? .12 : 0), yc, stone, { finish });
  slab(k, f, s + r, s + r + ring, 0, depth, y0 - (sill ? .12 : 0), yc, stone, { finish });
  if (sill) slab(k, f, s - r - ring - .15, s + r + ring + .15, 0, depth + .18, y0 - .16, y0 + .06, stone, { finish });
  if (bars && k.lod < 2) {
    slab(k, f, s - .04, s + .04, .0, .09, y0, y0 + h - .05, stone);
    slab(k, f, s - r, s + r, .0, .09, y0 + (h - r) * .55, y0 + (h - r) * .55 + .07, stone);
  }
}
// A rectangular window with a stone surround, lintel and sill.
export function boxWindow(k, f, s, y0, w, h, { glass = '#26303a', stone = '#d8d0c0', ring = .2, depth = .2, finish = SURF.ASHLAR, mullion = true, pediment = false } = {}) {
  pane(k, f, s - w / 2, s + w / 2, y0, y0 + h, glass, { d: .05 });
  slab(k, f, s - w / 2 - ring, s - w / 2, 0, depth, y0, y0 + h, stone, { finish });
  slab(k, f, s + w / 2, s + w / 2 + ring, 0, depth, y0, y0 + h, stone, { finish });
  slab(k, f, s - w / 2 - ring, s + w / 2 + ring, 0, depth, y0 + h, y0 + h + ring * 1.1, stone, { finish });
  slab(k, f, s - w / 2 - ring - .12, s + w / 2 + ring + .12, 0, depth + .15, y0 - .14, y0 + .04, stone, { finish });
  if (mullion && k.lod < 2) { slab(k, f, s - .035, s + .035, 0, .08, y0, y0 + h, stone); slab(k, f, s - w / 2, s + w / 2, 0, .08, y0 + h * .62, y0 + h * .62 + .06, stone); }
  if (pediment) { const ym = y0 + h + ring * 1.1; k.poly([xyz(f, s - w / 2 - ring - .1, depth, ym), xyz(f, s + w / 2 + ring + .1, depth, ym), xyz(f, s, depth, ym + w * .22)], stone, finish, N(f)); }
}

// ---------- entrances ----------
// A pair of glazed doors in a bronze frame, lit from inside. s centre, width w, height h.
export function doors(k, f, s, w, h, { d = .12, frame: fr = '#5d4a2c' } = {}) {
  pane(k, f, s - w / 2 - .12, s + w / 2 + .12, 0, h + .12, fr, { d: d - .02, metal: true });
  face(k, f, s, h / 2, d, w, h, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d9c590'); g.addColorStop(1, '#7a5f38'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#4a3a22'; ctx.lineWidth = W * .028;
    for (const [x0, x1] of [[.04, .48], [.52, .96]]) { ctx.strokeRect(W * x0, H * .03, W * (x1 - x0), H * .94); ctx.beginPath(); ctx.moveTo(W * x0, H * .62); ctx.lineTo(W * x1, H * .62); ctx.stroke(); }
    ctx.fillStyle = '#e8c870'; ctx.fillRect(W * .4, H * .42, W * .03, H * .2); ctx.fillRect(W * .57, H * .42, W * .03, H * .2);
  }, { px: 128, glow: .3 });
}
// Box-office window or shopfront glass with a lit interior.
export function glazing(k, f, s0, s1, y0, y1, { d = .1, frame: fr = '#5d4a2c', label = null, light = '#e8d3a0', dark = '#8f7a52' } = {}) {
  pane(k, f, s0 - .1, s1 + .1, y0 - .1, y1 + .1, fr, { d: d - .02, metal: true });
  face(k, f, (s0 + s1) / 2, (y0 + y1) / 2, d, s1 - s0, y1 - y0, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, light); g.addColorStop(1, dark); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(30,40,50,.35)'; ctx.fillRect(0, 0, W, H * .12);
    if (label) { ctx.fillStyle = '#3a2d18'; ctx.font = `bold ${H * .2}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, W / 2, H * .22); }
    ctx.strokeStyle = '#4a3a22'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, W - 4, H - 4);
  }, { px: 128, glow: .22 });
}
// A framed poster case with a lit poster.
export function poster(k, f, s, y0, w, h, seed = 1) {
  pane(k, f, s - w / 2 - .08, s + w / 2 + .08, y0 - .08, y0 + h + .08, '#2c2a28', { d: .08, metal: true });
  face(k, f, s, y0 + h / 2, .1, w, h, (ctx, W, H) => {
    const c = [['#6f1f2a', '#e8c878'], ['#1d3050', '#f0e6d0'], ['#2f4a3a', '#e8d098']][seed % 3];
    ctx.fillStyle = c[0]; ctx.fillRect(0, 0, W, H); ctx.fillStyle = c[1]; ctx.fillRect(W * .12, H * .1, W * .76, H * .45);
    ctx.fillStyle = c[1]; for (let i = 0; i < 4; i++) ctx.fillRect(W * .15, H * (.62 + i * .08), W * (.7 - i * .1), H * .03);
  }, { px: 64, glow: .3 });
}

// ---------- the period street lamp: a fluted post with a twin-globe head ----------
export function lamp(k, x, z, rot = 0, h = 4.1) {
  k.cyl(x, z, .2, .15, 0, .55, '#232629', { seg: 8, metal: true });
  k.cyl(x, z, .1, .07, .55, h - .5, '#232629', { seg: 8, metal: true });
  k.cyl(x, z, .14, .1, h - .55, h - .4, '#232629', { seg: 8, metal: true });
  const c = Math.cos(rot), s = Math.sin(rot);
  for (const e of [-1, 1]) {
    const gx = x + c * e * .55, gz = z + s * e * .55;
    k.box((x + gx) / 2, (z + gz) / 2, .55, .05, h - .45, h - .4, '#232629', { rot, metal: true });
    k.cyl(gx, gz, .09, .12, h - .42, h - .25, '#232629', { seg: 8, metal: true });
    k.dome(gx, gz, .24, h - .25, .3, '#fff1d6', { seg: 8, rings: 3 });
    k.cyl(gx, gz, .18, .22, h - .25, h + .02, '#f6e8c8', { seg: 8, cap: false });
  }
}

// ---------- shared ----------
export const brick = '#8a5846', roofing = '#6d6a64', stone = '#cdc7b8';
export const blank = (wall = brick, finish = SURF.BRICK) => ({ wall, finish, blank: true });
export const flat = (wall = brick) => ({ floor: roofing, wall, height: .9 });
export const FR = {
  para: front([239.2, 196.5], [251.1, 175.6]), n1: front([251.1, 175.6], [260.5, 162]), opera: front([260.5, 162], [271.6, 145.7]),
  b2: front([273.8, 143.6], [279.7, 135.8]), modern: front([279.7, 135.8], [286.33, 127.02]), infill: front([286.33, 127.02], [290.8, 121.3]),
};
const isWall = (p, q, f) => [[f.a, f.b], [f.b, f.a]].some(([m, o]) => Math.hypot(p[0] - m[0], p[1] - m[1]) < .6 && Math.hypot(q[0] - o[0], q[1] - o[1]) < .6);
// A wall spec that gives the street wall `onStreet` and every other wall `side`.
export const shell = (f, onStreet, side) => (i, p, q) => isWall(p, q, f) ? onStreet : side;
// Roof volumes behind the street fronts: BPDA plateaus, plain brick or a given facade.
export const volumes = (k, name, pick) => { for (const [h, ring] of MASS[name]) k.prism(ring, 0, h, pick(h, ring), flat(h > 30 ? '#a09a90' : brick)); };

// ---------- bulbs ----------
// Collect lit bulbs along a line in frontage coordinates: a, b = [s, d, y]. Pass the list to k.bulbs() once the building is drawn.
export function bulbLine(out, f, a, b, gap, cols) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / gap));
  for (let i = 0; i <= n; i++) { const t = i / n, [x, y, z] = xyz(f, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); out.push([x, y, z, cols[i % cols.length]]); }
}
// The four edges of a rectangle on a vertical plane d out from the wall.
export function bulbBox(out, f, s0, s1, y0, y1, d, gap, cols) {
  bulbLine(out, f, [s0, d, y0], [s1, d, y0], gap, cols); bulbLine(out, f, [s0, d, y1], [s1, d, y1], gap, cols);
  bulbLine(out, f, [s0, d, y0 + gap], [s0, d, y1 - gap], gap, cols); bulbLine(out, f, [s1, d, y0 + gap], [s1, d, y1 - gap], gap, cols);
}
// A window set back into the wall: the wall stays solid, so the reveal is made by standing the surround out from it.
// The glass sits at the wall face and the four reveal walls run `depth` out from it, so the opening reads as that deep.
export function reveal(k, f, s0, s1, y0, y1, { depth = .4, thick = .3, colour = '#b9bbb7', finish = SURF.ASHLAR } = {}) {
  slab(k, f, s0 - thick, s0, 0, depth, y0 - thick, y1 + thick, colour, { finish }); slab(k, f, s1, s1 + thick, 0, depth, y0 - thick, y1 + thick, colour, { finish });
  slab(k, f, s0, s1, 0, depth, y1, y1 + thick, colour, { finish }); slab(k, f, s0, s1, 0, depth, y0 - thick, y0, colour, { finish });
}

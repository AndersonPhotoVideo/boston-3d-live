import { SURF, PROFILE, tidy, disc, ledge } from './kit.js';
import { front, pane, slab as block, course, face, sideFace, xyz, archBand } from './theatres-parts.js';
export { front, pane, course, face, sideFace, xyz };
const atLeast = (a, b, m = .05) => b - a < m ? [(a + b - m) / 2, (a + b + m) / 2] : [a, b];
export const slab = (k, f, s0, s1, d0, d1, y0, y1, colour, o) => block(k, f, ...atLeast(s0, s1), ...atLeast(d0, d1), y0, y1, colour, o);

export const edges = ring => { const r = tidy(ring); return r.map((p, i) => front(p, r[(i + 1) % r.length])); };
export const toward = (ring, nx, nz, least = 3, dot = .8) => edges(ring).filter(f => f.L >= least && f.n[0] * nx + f.n[1] * nz > dot);

export const LAMPLIT = { glass: '#3a4148', refl: .3 };

export function glazed(k, f, s0, s1, y0, y1, { cols = 1, rows = 1, frame = '#26282a', glass = '#2c3840', refl = .35, d = .04, win = [.93, .93], recess = .07, bars = [0, 0], metal = .6, finish = 0 } = {}) {
  k.wall(f.at(s0, d), f.at(s1, d), y0, y1, { wall: frame, finish, glass, refl, bay: (s1 - s0) / cols, floor: (y1 - y0) / rows, win, recess, bars, metal });
  if (d >= .06 && !k.lod) ledge(k, f.at(s0), f.at(s1), d, y0, y1, frame, { finish, face: false });
}

export function words(k, f, s, y, d, w, h, text, { fg = '#f2efe6', bg = null, font = '700 {}px Arial, sans-serif', glow = .3, px = 512, size = .7, lines = null } = {}) {
  if (k.lod > 1) { if (bg) pane(k, f, s - w / 2, s + w / 2, y - h / 2, y + h / 2, bg, { d }); return; }
  face(k, f, s, y, d, w, h, (ctx, W, H) => {
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); }
    const rows = lines || [text];
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    rows.forEach((t, i) => {
      let z = H * size / rows.length;
      ctx.font = font.replace('{}', z);
      const m = ctx.measureText(t).width;
      if (m > W * .94) { z *= W * .94 / m; ctx.font = font.replace('{}', z); }
      ctx.fillText(t, W / 2, H * (i + .52) / rows.length);
    });
  }, { px, glow });
}

export function blade(k, f, s, y0, y1, out, text, { fg = '#ffffff', bg = '#1d3a63', edge = '#c9c4b6', thick = .35, gap = .25 } = {}) {
  slab(k, f, s - thick / 2, s + thick / 2, gap, gap + out, y0, y1, bg);
  slab(k, f, s - thick / 2 - .05, s + thick / 2 + .05, gap - .05, gap + .06, y0 - .1, y1 + .1, edge);
  slab(k, f, s - thick / 2 - .05, s + thick / 2 + .05, gap + out - .06, gap + out + .05, y0 - .1, y1 + .1, edge);
  for (const y of [y0 + .5, y1 - .5]) slab(k, f, s - .06, s + .06, 0, gap, y - .06, y + .06, '#33363a', { metal: true });
  if (k.lod > 1) return;
  for (const dir of [1, -1]) sideFace(k, { ...f, at: (q, d) => f.at(q + dir * (thick / 2 + .02), d) }, s, (y0 + y1) / 2, gap + out / 2, out - .12, y1 - y0 - .1, dir, (ctx, W, H) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const step = H / (text.length + .6), z = Math.min(W * .86, step * .95); ctx.font = `800 ${z}px Arial, sans-serif`;
    [...text].forEach((c, i) => ctx.fillText(c, W / 2, step * (i + .8)));
  }, { px: 128, glow: .35 });
}

export function awning(k, f, s0, s1, y, { out = 1.1, drop = .95, colour = '#8c1d24', round = false } = {}) {
  const P = (s, d, h) => xyz(f, s, d, h), n = [f.n[0], .8, f.n[1]];
  if (round) {
    const seg = k.lod ? 3 : 6, r = (s1 - s0) / 2, m = (s0 + s1) / 2;
    for (let i = 0; i < seg; i++) {
      const a = Math.PI * i / seg, b = Math.PI * (i + 1) / seg, p = [m + Math.cos(a) * r, y + Math.sin(a) * r], q = [m + Math.cos(b) * r, y + Math.sin(b) * r];
      k.poly([P(p[0], .02, p[1]), P(p[0], out * (1 - Math.sin(a) * .75), y + (p[1] - y) * .45 - drop), P(q[0], out * (1 - Math.sin(b) * .75), y + (q[1] - y) * .45 - drop), P(q[0], .02, q[1])], colour, 0, [f.n[0] + f.u[0] * Math.cos((a + b) / 2), .7, f.n[1] + f.u[1] * Math.cos((a + b) / 2)]);
    }
  }
  k.poly([P(s0, .02, y), P(s1, .02, y), P(s1, out, y - drop), P(s0, out, y - drop)], colour, 0, n);
  k.poly([P(s0, out, y - drop), P(s1, out, y - drop), P(s1, out, y - drop - .25), P(s0, out, y - drop - .25)], colour, 0, [f.n[0], 0, f.n[1]]);
  for (const [s, e] of [[s0, -1], [s1, 1]]) k.poly([P(s, .02, y), P(s, out, y - drop), P(s, .02, y - drop)], colour, 0, [f.u[0] * e, 0, f.u[1] * e]);
}

export function doorway(k, f, s, w, h, { frame = '#2b2d2f', glass = '#39444b', leaves = 2, d = .1 } = {}) {
  glazed(k, f, s - w / 2, s + w / 2, 0, h, { cols: leaves, rows: 1, frame, glass, refl: .3, d, win: [.84, .88] });
  if (k.lod) return;
  slab(k, f, s - w / 2, s + w / 2, d, d + .05, h * .77, h * .77 + .08, frame, { metal: true });
  for (const e of leaves > 1 ? [-1, 1] : [1]) slab(k, f, s + e * .1 - .02, s + e * .1 + .02, d, d + .09, .85, 1.5, '#c8c5bc', { metal: true });
}

export function shop(k, f, s0, s1, h, { name = '', fg = '#ffffff', bg = '#24282c', frame = '#23262a', pier = '#8f877a', finish = SURF.GRANITE, sill = .5, fascia = .95, cols = 0, door = .5, font, glow = .45, lines = null, signW = 0, step = 1.35, d = .05, top = 0 } = {}) {
  const L = s1 - s0, n = cols || Math.max(1, Math.round(L / step)), y1 = h - fascia, dw = Math.min(1.9, L * .4), ds = s0 + L * door, e = Math.max(0, d - .05);
  slab(k, f, s0, s1, 0, .16 + e, 0, sill, pier, { finish });
  glazed(k, f, s0, s1, sill, y1, { cols: n, rows: top ? 2 : 1, frame, d, win: [.92, .95] });
  slab(k, f, s0, s1, 0, .2 + e, y1, h, bg);
  if (k.lod < 2) { slab(k, f, s0, s1, 0, .3 + e, h - .1, h, frame, { metal: true }); slab(k, f, s0, s1, 0, .26 + e, y1 - .06, y1 + .03, frame, { metal: true }); }
  if (door !== null) doorway(k, f, ds, dw, Math.min(2.5, y1 - .2), { frame, d: .18 + e });
  if (name) words(k, f, s0 + L / 2, h - fascia / 2, .215 + e, signW || Math.min(L * .8, fascia * .62 * name.length), fascia * .74, name, { fg, bg, font, glow, lines });
}

export function balustrade(k, f, s0, s1, y, h, d0, d1, colour, { posts = 3, finish = SURF.ASHLAR } = {}) {
  slab(k, f, s0, s1, d0, d1, y, y + h * .2, colour, { finish });
  slab(k, f, s0, s1, d0 - .04, d1 + .04, y + h * .82, y + h, colour, { finish });
  const L = s1 - s0, g = L / posts;
  for (let i = 0; i <= posts; i++) slab(k, f, Math.max(s0, s0 + g * i - .3), Math.min(s1, s0 + g * i + .3), d0 - .02, d1 + .02, y, y + h, colour, { finish });
  if (k.lod) return pane(k, f, s0, s1, y + h * .2, y + h * .82, '#8f8b80', { d: (d0 + d1) / 2 });
  const m = Math.round(L / .34);
  for (let i = 0; i < m; i++) { const s = s0 + L * (i + .5) / m; if ([...Array(posts + 1)].some((_, j) => Math.abs(s0 + g * j - s) < .42)) continue; const [x, z] = f.at(s, (d0 + d1) / 2); k.cyl(x, z, .1, .07, y + h * .2, y + h * .82, colour, { seg: 5, cap: false }); }
}

export function railing(k, f, s0, s1, y, h, d, colour = '#1d1f21', gap = .16) {
  slab(k, f, s0, s1, d - .03, d + .03, y + h - .05, y + h, colour, { metal: true });
  slab(k, f, s0, s1, d - .03, d + .03, y + .05, y + .1, colour, { metal: true });
  if (k.lod) return;
  const n = Math.max(1, Math.round((s1 - s0) / gap));
  for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; pane(k, f, s - .012, s + .012, y + .05, y + h, colour, { d: d + .031, metal: true }); }
}

export function quoins(k, f, s, y0, y1, colour, { w = .55, out = .07, side = 0, step = .62, finish = SURF.ASHLAR } = {}) {
  if (k.lod) return slab(k, f, s - w / 2, s + w / 2, 0, out, y0, y1, colour, { finish });
  const n = Math.round((y1 - y0) / step);
  for (let i = 0; i < n; i++) { const q = i % 2 ? w * .62 : w; slab(k, f, side > 0 ? s : side < 0 ? s - q : s - q / 2, side > 0 ? s + q : side < 0 ? s : s + q / 2, 0, out, y0 + (y1 - y0) * i / n + .015, y0 + (y1 - y0) * (i + 1) / n - .015, colour, { finish }); }
}

export function dentils(k, f, s0, s1, y, h, d0, d1, colour, step = .45) {
  if (k.lod) return;
  const n = Math.max(1, Math.round((s1 - s0) / step));
  for (let i = 0; i < n; i++) { const s = s0 + (s1 - s0) * (i + .5) / n; slab(k, f, s - step * .28, s + step * .28, d0, d1, y, y + h, colour); }
}

export function crenels(k, ring, y, h, colour, { every = 1.5, thick = .5, finish = SURF.GRANITE, skip = () => false } = {}) {
  for (const f of edges(ring)) {
    if (f.L < .6 || skip(f)) continue;
    const n = Math.max(1, Math.round(f.L / every));
    for (let i = 0; i < n; i++) slab(k, f, f.L * (i + .18) / n, f.L * (i + .82) / n, -thick, .02, y, y + h, colour, { finish });
  }
}

export function lancet(k, f, s, y0, w, h, { glass = '#262d33', trim = '#b3aba0', band = .7, finish = SURF.GRANITE, d = .04, arch = true } = {}) {
  const r = w / 2, yc = y0 + h - r, seg = k.lod ? 5 : 9, S = [xyz(f, s - r, d, y0), xyz(f, s + r, d, y0)];
  for (let i = 0; i <= seg; i++) { const a = Math.PI * i / seg; S.push(xyz(f, s + Math.cos(a) * r, d, yc + Math.sin(a) * r)); }
  k.poly(S, glass, 0, [f.n[0], 0, f.n[1]], true);
  if (arch && k.lod < 2) archBand(k, f, s, yc, r, r + band, 0, .24, trim, { finish, seg: 14 });
  if (!k.lod) {
    slab(k, f, s - .035, s + .035, 0, .08, y0, y0 + h - .1, '#1d2023', { metal: true });
    for (let y = y0 + .8; y < yc; y += .8) slab(k, f, s - r, s + r, 0, .07, y, y + .05, '#1d2023', { metal: true });
    slab(k, f, s - r - .15, s + r + .15, 0, .3, y0 - .2, y0, trim, { finish });
  }
}
export const seal = (k, f, s, y, r, colour, { d = .1, finish = SURF.ASHLAR } = {}) => { const [x, z] = f.at(s, d); disc(k, x, y, z, r, f.n, colour, { finish }); };
export { PROFILE, SURF };

function settle(k) {
  const T = k.T, m = new T.Matrix4(), c = new T.Color();
  k.extras = k.extras.map(e => {
    if (!e.isInstancedMesh) {
      e.updateMatrix(); e.geometry.applyMatrix4(e.matrix); e.geometry.computeBoundingSphere();
      e.position.set(0, 0, 0); e.rotation.set(0, 0, 0);
      return e;
    }
    const one = e.geometry.index ? e.geometry.toNonIndexed() : e.geometry, from = one.attributes.position, v = new T.Vector3(), p = [], q = [];
    for (let i = 0; i < e.count; i++) {
      e.getMatrixAt(i, m); e.getColorAt(i, c);
      for (let j = 0; j < from.count; j++) { v.fromBufferAttribute(from, j).applyMatrix4(m); p.push(v.x, v.y, v.z); q.push(c.r, c.g, c.b); }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); g.computeBoundingSphere();
    one.dispose(); e.dispose();
    return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true }));
  });
}
export const grounded = list => list.map(h => ({ ...h, build(k, ...rest) { h.build(k, ...rest); settle(k); } }));

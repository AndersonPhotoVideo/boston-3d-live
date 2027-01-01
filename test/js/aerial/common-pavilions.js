import { SURF, centre, inset, circle, rng, tidy } from './kit.js';
import { bandstands } from './bandstand.js';
import { grounded, edges, front, slab, pane, xyz, glazed, words, awning, doorway, railing } from './stuart-parts.js';

const base = { home: 'common', wide: true, clear: true, error: [.06, .35, 1.4] };

const FLOUR = [[-82.4, 117.7], [-85, 117], [-87.7, 118.4], [-89, 122.1], [-86.7, 125.4], [-84.1, 126], [-80.6, 123.5], [-80.2, 120.2]];
const TABLES = [[-75.4, 116.2], [-72, 118.6], [-75, 120.4], [-71.4, 122.6], [-74.6, 124.6], [-68.6, 119.8]];
const flour = {
  ...base, name: 'Flour Bakery + Cafe, Boston Common', height: 6.4, outline: [FLOUR],
  build(k) {
    const stone = '#b3a393', pale = '#c2b3a3', H = 5.1, cloth = '#26343d';
    k.prism(FLOUR, 0, H, { wall: stone, finish: SURF.GRANITE, blank: true }, false);
    const es = edges(FLOUR);
    k.sweep(tidy(FLOUR), 0, [[0, 0], [.22, 0], [.22, .55], [.1, .68], [0, .68]], stone, { finish: SURF.GRANITE });
    k.sweep(tidy(FLOUR), 3.55, [[0, 0], [.1, .08], [.24, .16], [.24, .3], [0, .42]], pale, { finish: SURF.GRANITE });
    k.sweep(tidy(FLOUR), H, [[0, -.25], [.16, -.1], [.16, .3], [-.3, .3], [-.3, 0]], pale, { finish: SURF.GRANITE });
    k.pyramid(inset(FLOUR, .3), H + .05, H + 1, '#6d726f', SURF.SLATE);
    es.forEach((f, i) => {
      if (f.L < 1.5) return;
      const w = Math.min(1.9, f.L * .62), m = f.L / 2;
      if (k.lod < 2) for (const s of [0, f.L]) slab(k, f, s ? s - .3 : 0, s || .3, 0, .13, .5, 3.6, pale, { finish: SURF.GRANITE });
      slab(k, f, m - w / 2 - .12, m + w / 2 + .12, 0, .08, 4.12, 4.78, '#2e3436'); if (k.lod < 2) glazed(k, f, m - w / 2, m + w / 2, 4.18, 4.72, { cols: 3, rows: 1, frame: '#2e3436', glass: '#a88e5a', d: .1, win: [.84, .8] });
      if (i === 6) { doorway(k, f, m, 1.2, 2.5, { leaves: 1, d: .1, frame: '#2b3034' }); return; }
      glazed(k, f, m - w / 2, m + w / 2, 1.15, 3.2, { cols: 2, rows: 1, frame: '#2b3034', glass: i % 2 ? '#6d6350' : '#4d5a60', d: .08, win: [.86, .9] });
      if (k.lod < 2) slab(k, f, m - w / 2 - .1, m + w / 2 + .1, 0, .28, 1.05, 1.15, '#d9d5cb', { metal: true });
      awning(k, f, m - w / 2 - .25, m + w / 2 + .25, 3.5, { out: 1.05, drop: .5, colour: cloth });
      words(k, f, m, 2.88, 1.09, w + .1, .23, 'flour bakery + cafe', { fg: '#f2ecdc', font: '700 {}px Arial, sans-serif', glow: .4, size: 1 });
    });
    if (k.lod > 1) return;
    k.poly([[-79.2, .04, 114.4], [-66.4, .04, 114.4], [-66.4, .04, 126.6], [-79.2, .04, 126.6]], '#a7988a', SURF.PAVING, [0, 1, 0]);
    for (const [x, z] of TABLES) {
      k.cyl(x, z, .03, .03, 0, 2.6, '#d8d4c8', { seg: 6, metal: true }); k.cyl(x, z, .45, .45, .7, .74, '#3a3d3f', { seg: 10, metal: true }); k.cyl(x, z, .28, .28, 0, .05, '#3a3d3f', { seg: 8, metal: true });
      const r = circle(x, z, 1.45, 8); k.pyramid(r, 2.15, 2.75, cloth); k.loft(circle(x, z, 1.45, 8), 2, circle(x, z, 1.45, 8), 2.15, cloth);
      if (!k.lod) for (let i = 0; i < 3; i++) { const a = i * 2.1 + x, cx = x + Math.cos(a) * .85, cz = z + Math.sin(a) * .85; k.box(cx, cz, .42, .42, .42, .47, '#7d2229', { rot: a }); k.box(cx + Math.cos(a) * .2, cz + Math.sin(a) * .2, .06, .4, .47, .9, '#7d2229', { rot: a }); for (const e of [-.17, .17]) for (const g of [-.17, .17]) k.box(cx + e, cz + g, .06, .06, 0, .42, '#3a3d3f'); }
    }
    for (const [a, b] of [[[-66.4, 114.4], [-66.4, 126.6]], [[-66.4, 126.6], [-79.2, 126.6]]]) { const f = front(a, b); railing(k, f, 0, f.L, 0, 1, 0, '#24282a', .5); }
  },
};

const stand = (name, ring, field) => ({
  ...base, name, height: 2.4, outline: [ring],
  build(k) {
    const f = edges(ring).filter(e => e.L > 20).sort((p, q) => (q.n[0] * field[0] + q.n[1] * field[1]) - (p.n[0] * field[0] + p.n[1] * field[1]))[0], L = f.L, alu = '#b7babb', n = 5, D = 2.7;
    const row = i => [-D * (i + .1) / n, -D * (i + .55) / n, .42 + i * .36];
    for (let i = 0; i < n; i++) {
      const [a, b, y] = row(i);
      for (const [s0, s1] of [[.1, L / 2 - .5], [L / 2 + .5, L - .1]]) {
        slab(k, f, s0, s1, b, a, y - .05, y, alu, { metal: true, bottom: k.lod < 2 });
        if (k.lod < 2 && i) slab(k, f, s0, s1, a + .02, a + .27, y - .4, y - .36, '#989c9d', { metal: true });
      }
    }
    if (k.lod > 1) return;
    for (let i = 0, m = Math.round(L / 1.9); i <= m; i++) {
      const s = Math.min(L - .12, Math.max(.12, L * i / m));
      for (let j = 0; j < n; j++) { const [a, b, y] = row(j), d = (a + b) / 2; slab(k, f, s - .025, s + .025, d - .025, d + .025, 0, y - .05, '#7f8486', { metal: true }); }
      slab(k, f, s - .03, s + .03, -D, 0, .02, .07, '#7f8486', { metal: true });
    }
    const back = front(f.at(L, -D), f.at(0, -D));
    railing(k, back, .1, L - .1, 1.85, 1, 0, '#8b9091', 1.2);
    for (let i = 0, m = Math.round(L / 1.9); i <= m; i++) { const s = Math.min(L - .1, Math.max(.1, L * i / m)); slab(k, back, s - .025, s + .025, -.025, .025, 0, 2.85, '#8b9091', { metal: true }); }
  },
});
const bleachers = [
  stand('Boston Common ballfield bleachers, Boylston side', [[-126.8, 248], [-101.2, 236.1], [-100, 238.7], [-125.6, 250.5]], [-.4, -.9]),
  stand('Boston Common ballfield bleachers, Charles side', [[-165.5, 200.9], [-153.7, 226.3], [-156.3, 227.5], [-168.1, 202.1]], [.9, -.4]),
];

const HUT = [[-138.7, 254.2], [-134.1, 251.7], [-132.3, 255.1], [-136.9, 257.6]];
const hut = {
  ...base, name: 'Boston Common ballfield brick hut', height: 4.4, outline: [HUT],
  build(k) {
    k.prism(HUT, 0, 2.9, { wall: '#7d4a3a', finish: SURF.BRICK, blank: true }, false);
    k.pitched(HUT, 2.9, 4.2, '#5c5f60', { hip: 1, eaves: .35 });
    for (const [i, f] of edges(HUT).entries()) {
      slab(k, f, 0, f.L, 0, .06, 0, .35, '#a49c8e', { finish: SURF.GRANITE }); slab(k, f, -.05, f.L + .05, 0, .3, 2.72, 2.9, '#d5cfc0');
      if (f.L > 4.5) { if (i < 2) doorway(k, f, f.L / 2, 1.1, 2.1, { leaves: 1, frame: '#2f4a3a', glass: '#35523f' }); else for (const s of [1.4, f.L - 1.4]) { glazed(k, f, s - .45, s + .45, 1.5, 2.3, { cols: 1, rows: 1, frame: '#d5cfc0', glass: '#38424a', win: [.8, .8] }); slab(k, f, s - .55, s + .55, 0, .12, 1.38, 1.5, '#a49c8e'); } }
    }
  },
};

const kiosk = (name, ring, doorsAt = 0) => ({
  ...base, name, height: 5.6, outline: [ring],
  build(k) {
    const r = tidy(ring), H = 3.5, c = centre(r), pale = '#c0bbb0', dark = '#33383b';
    k.prism(ring, 0, H, { wall: dark, metal: .6, blank: true }, false);
    k.sweep(r, 0, [[0, 0], [.5, 0], [.5, .16], [0, .16]], '#b5b0a5', { finish: SURF.GRANITE });
    edges(ring).forEach((f, i) => {
      const w = Math.min(.7, f.L * .14);
      for (const [a, b] of [[-.12, w], [f.L - w, f.L + .12]]) slab(k, f, a, b, -.1, .2, 0, H - .25, pale, { finish: SURF.GRANITE });
      const s0 = w + .15, s1 = f.L - w - .15, n = Math.max(2, Math.round((s1 - s0) / .95));
      glazed(k, f, s0, s1, .3, 2.7, { cols: n, rows: 1, frame: dark, glass: '#3d4a4e', refl: .45, d: .06, win: [.88, .93] });
      if (k.lod < 2) { slab(k, f, s0, s1, 0, .1, 2.7, 2.78, '#80898b', { metal: true }); for (let j = 0; j < 4; j++) if (!k.lod) slab(k, f, s0, s1, 0, .08, 2.86 + j * .1, 2.9 + j * .1, '#5b6366', { metal: true }); }
      if (i === doorsAt % r.length) { doorway(k, f, f.L / 2, 1.9, 2.4, { d: .12, frame: '#5a6265' }); if (f.L > 3.4) words(k, f, f.L / 2, 3.02, .14, Math.min(4.6, f.L - 1.8), .36, 'BOSTON COMMON GARAGE', { fg: '#f3f3ee', bg: '#1f4f8a', glow: .6 }); }
    });
    const eave = inset(r, -.55), top = r.map(p => [c[0] + (p[0] - c[0]) * .26, c[1] + (p[1] - c[1]) * .26]), n = Math.min(eave.length, top.length);
    k.prism(eave, H - .22, H + .08, { wall: '#4a4f51', metal: .5, blank: true }, false);
    k.cap(eave, H - .22, '#8d8f8c', 0, true);
    k.loft(eave.slice(0, n), H + .08, top.slice(0, n), H + .95, '#b9bab4', SURF.MEMBRANE);
    k.prism(top, H + .9, H + 1.5, { wall: dark, glass: '#59686c', bay: .8, floor: .6, win: [.8, .7], recess: .05, fit: true }, false);
    k.cap(inset(top, -.18), H + 1.62, '#6e7270'); k.cap(inset(top, -.18), H + 1.48, '#4a4f51', 0, true); k.prism(inset(top, -.18), H + 1.48, H + 1.62, '#4a4f51', false);
  },
});
const headhouses = [
  kiosk('Boston Common Garage headhouse, parade ground', [[-125.5, 57.9], [-124.1, 61.3], [-125.5, 64.8], [-128.9, 66.3], [-132.4, 65.3], [-134.1, 61.4], [-132.6, 57.9], [-129, 56.5]], 1),
  kiosk('Boston Common Garage headhouse, Frog Pond side', [[-195.1, -87.5], [-191.8, -79.4], [-183.6, -82.9], [-187, -91]], 1),
  kiosk('Boston Common Garage headhouse, Beacon at Charles', [[-269, -47.3], [-272, -55.1], [-264.4, -58], [-261.4, -50.2]], 2),
  kiosk('Boston Common Garage headhouse, Charles Street', [[-226.1, 77], [-229.8, 68.5], [-221.4, 64.9], [-217.7, 73.4]], 2),
];

function tube(k, pts, colour, seg = k.mobile ? 4 : 6) {
  const rings = pts.map(([p, r], i) => {
    const a = pts[Math.max(0, i - 1)][0], b = pts[Math.min(pts.length - 1, i + 1)][0], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1;
    const h = Math.hypot(d[0], d[2]) || 1e-6, w = h < 1e-5 ? [1, 0, 0] : [-d[2] / h, 0, d[0] / h], v = [(d[1] * w[2] - d[2] * w[1]) / L, (d[2] * w[0] - d[0] * w[2]) / L, (d[0] * w[1] - d[1] * w[0]) / L];
    return Array.from({ length: seg }, (_, j) => { const q = Math.PI * 2 * (j + .5) / seg, c = Math.cos(q) * r, e = Math.sin(q) * r; return [p[0] + w[0] * c + v[0] * e, p[1] + w[1] * c + v[1] * e, p[2] + w[2] * c + v[2] * e]; });
  });
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < seg; j++) {
    const n = (j + 1) % seg, P = [rings[i][j], rings[i][n], rings[i + 1][n], rings[i + 1][j]], m = [0, 1, 2].map(q => P.reduce((t, x) => t + x[q], 0) / 4 - (pts[i][0][q] + pts[i + 1][0][q]) / 2);
    k.poly(P, colour, 0, m);
  }
}

const RIDE = [-111.9, -61.2], RR = 4.4;
const carousel = {
  ...base, name: 'Frog Pond Carousel', height: 7, outline: [circle(...RIDE, RR, 14)],
  build(k) {
    const [x, z] = RIDE, n = 16, at = (a, r, y) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r], r = rng(7), cols = ['#b3242c', '#f0e8d4'];
    k.cyl(x, z, RR, RR, 0, .32, '#7a5a3e', { seg: 24 }); k.cyl(x, z, 1.15, 1.15, .32, 3.4, '#e9dfc6', { seg: 12 });
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 2 * i / n, b = Math.PI * 2 * (i + 1) / n, m = (a + b) / 2, N = [Math.cos(m), .9, Math.sin(m)], F = [Math.cos(m), 0, Math.sin(m)];
      k.poly([at(a, RR + .35, 3.9), at(b, RR + .35, 3.9), at(b, .3, 6.1), at(a, .3, 6.1)], cols[i % 2], 0, N);
      k.poly([at(a, RR + .3, 3.2), at(b, RR + .3, 3.2), at(b, RR + .35, 3.92), at(a, RR + .35, 3.92)], i % 2 ? '#d9b45a' : '#22477c', 0, F);
      k.poly([at(a, RR + .3, 3.2), at(b, RR + .3, 3.2), at(b, 1, 3.35), at(a, 1, 3.35)], '#cfc3a6', 0, [0, -1, 0]);
    }
    k.cyl(x, z, .3, .05, 6.05, 6.8, '#d9b45a', { seg: 8, metal: true });
    if (k.lod > 1) return;
    const lamps = []; for (let i = 0; i < n * 2; i++) { const p = at(Math.PI * i / n, RR + .4, 3.25); lamps.push([p[0], p[1], p[2], '#ffe3a0']); } k.bulbs(lamps, .05, 2);
    const coat = ['#efe9dc', '#6b4226', '#2f2a28', '#b98a52', '#d7d2c6'], cloth = ['#b3242c', '#22477c', '#2f7a4d', '#d9b45a'];
    for (const [rad, num] of [[RR - .75, 14], [RR - 2, 9]]) for (let i = 0; i < num; i++) {
      const a = Math.PI * 2 * i / num + rad, [px, , pz] = at(a, rad, 0), rot = a + Math.PI / 2, y = .75 + (i % 3) * .16, c = coat[Math.floor(r() * 5)], u = [Math.cos(rot), Math.sin(rot)], put = (s, w, d, y0, y1, col) => k.box(px + u[0] * s, pz + u[1] * s, w, d, y + y0, y + y1, col, { rot, bottom: true });
      k.cyl(px, pz, .03, .03, .32, 3.3, '#d9b45a', { seg: 6, metal: true, cap: false });
      if (k.lod) { put(0, 1, .3, .3, .7, c); continue; }
      const limb = (pts, col) => tube(k, pts.map(([s, h, r, t = 0]) => [[px + u[0] * s - u[1] * t, y + h, pz + u[1] * s + u[0] * t], r]), col);
      limb([[-.62, .5, .07], [-.5, .52, .19], [-.15, .47, .19], [.25, .48, .18], [.48, .55, .17], [.58, .6, .06]], c);
      limb([[.42, .6, .16], [.6, .86, .11], [.7, 1.08, .085]], c);
      limb([[.6, 1.14, .05], [.72, 1.1, .1], [.88, .98, .07], [1, .9, .055]], c);
      limb([[.36, .74, .05], [.5, .98, .055], [.62, 1.18, .045]], '#3a2c22');
      limb([[-.58, .6, .05], [-.76, .5, .07], [-.8, .2, .03]], '#3a2c22');
      for (const t of [-.1, .1]) {
        limb([[.42, .46, .085, t], [.56 + t, .2, .05, t], [.42 + t, -.04, .05, t]], c);
        limb([[-.42, .46, .1, t], [-.54 + t, .16, .055, t], [-.66 + t, -.14, .05, t]], c);
      }
      put(0, .4, .42, .5, .68, cloth[i % 4]); put(-.02, .3, .2, .68, .74, '#5a3420');
    }
    for (let i = 0; i < 14; i++) {
      const p = at(Math.PI * 2 * i / 14, RR + 1.3, 0), q = at(Math.PI * 2 * (i + 1) / 14, RR + 1.3, 0);
      if (i === 3) continue;
      for (const [a, b] of [[q, p], [p, q]]) { const f = front([a[0], a[2]], [b[0], b[2]]); railing(k, f, 0, f.L, 0, 1, 0, '#24282a', .3); }
    }
  },
};

export const commonPavilions = grounded([...bandstands, flour, ...bleachers, hut, ...headhouses, carousel]);

import { SURF, beam } from './kit.js';
import { frame, quad, slab, tone } from './cambridge-parts.js';

const IRON = '#17191a';
export const LANTERN = { seg: 6, far: [[0, .1], [.46, .2]], near: [[0, .1], [.46, .2]] };
export const within = (to, from) => { const d = from.turn - to.turn, c = Math.cos(d), s = Math.sin(d), a = Math.cos(to.turn), b = Math.sin(to.turn), x = from.at[0] - to.at[0], z = from.at[1] - to.at[1], X = x * a + z * b, Z = z * a - x * b; return ([u, v]) => [X + u * c - v * s, Z + u * s + v * c]; };
export function lanterns(k, x, z, glow) {
  const h = 3.75, seg = k.lod ? 6 : 12, arm = .52;
  k.cyl(x, z, .26, .2, 0, .5, IRON, { seg }); k.cyl(x, z, .15, .13, .5, 1, IRON, { seg }); k.cyl(x, z, .085, .06, 1, h, IRON, { seg: k.lod ? 5 : 8, cap: false });
  if (!k.lod) { for (const y of [.5, 1, 2.9]) k.cyl(x, z, .15, .15, y, y + .07, IRON, { seg: 10 }); k.cyl(x, z, .07, .012, h + .02, h + .42, IRON, { seg: 6 }); }
  beam(k, [x - arm, h - .1, z], [x + arm, h - .1, z], .07, IRON);
  for (const e of [-1, 1]) {
    const p = x + e * arm; if (!k.lod) beam(k, [x, h - .62, z], [x + e * arm * .8, h - .14, z], .04, IRON);
    k.cyl(p, z, .05, .12, h - .1, h, IRON, { seg: 6 }); k.cyl(p, z, .26, .1, h + .46, h + .64, IRON, { seg: 6 }); if (!k.lod) k.cyl(p, z, .06, .015, h + .64, h + .82, IRON, { seg: 6 });
    if (k.lod > 1) k.cyl(p, z, .1, .2, h, h + .46, '#efe2c2', { seg: 6, cap: false }); else glow.push([p, h, z]);
    if (!k.lod) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; beam(k, [p + Math.cos(a) * .11, h, z + Math.sin(a) * .11], [p + Math.cos(a) * .215, h + .47, z + Math.sin(a) * .215], .024, IRON); }
  }
}
export function cobra(k, x, z, s, glow, banner = -1) {
  const h = 9.2, e = -s, far = z + e * 2.3; k.cyl(x, z, .2, .17, 0, .7, IRON, { seg: k.lod ? 6 : 10 }); k.cyl(x, z, .11, .07, .7, h, IRON, { seg: k.lod ? 5 : 8, cap: false });
  beam(k, [x, h - .1, z], [x, h + .42, z + e * 1.3], .08, IRON); beam(k, [x, h + .42, z + e * 1.3], [x, h + .46, far], .08, IRON); k.box(x, far, .34, .95, h + .38, h + .5, '#2b2f31'); glow.push([x, h + .37, far, [.13, .38]]);
  if (banner < 0) return;
  for (const u of [-1, 1]) {
    const f = frame([x, z], [x + u, z]), c = ['#1f4f9c', '#c0342c'][(banner + (u > 0 ? 1 : 0)) % 2]; for (const y of [4.5, 6.3]) beam(k, f.at(.06, 0, y), f.at(.86, 0, y), .04, IRON);
    slab(k, f, .14, .82, 4.54, 6.26, -.012, .012, c, { rear: true, finish: SURF.CANVAS }); if (!k.lod) for (const o of [.016, -.016]) { const q = frame(f.p(o > 0 ? .14 : .82, o), f.p(o > 0 ? .82 : .14, o)); quad(k, [q.at(.08, 0, 5.1), q.at(.6, 0, 5.1), q.at(.6, 0, 5.35), q.at(.08, 0, 5.35)], [tone(k, '#f2efe6')], [q.n[0], 0, q.n[1]]); quad(k, [q.at(.08, 0, 5.5), q.at(.45, 0, 5.5), q.at(.45, 0, 5.6), q.at(.08, 0, 5.6)], [tone(k, '#f2efe6')], [q.n[0], 0, q.n[1]]); }
  }
}
export function plank(k, p) {
  const f = frame([p.x - .9, p.z], [p.x + .9, p.z]); for (const o of [-.19, -.06, .07, .2]) slab(k, f, 0, 1.8, .42, .47, o - .05, o + .05, IRON, { rear: true, left: !k.lod, right: !k.lod });
  for (const t of [.2, 1.6]) { slab(k, f, t - .03, t + .03, 0, .42, -.2, -.14, IRON, { rear: true, top: false }); slab(k, f, t - .03, t + .03, 0, .42, .14, .2, IRON, { rear: true, top: false }); slab(k, f, t - .03, t + .03, .36, .42, -.2, .2, IRON, { rear: true }); }
}
export function kerbside(k, p, i) {
  const f = frame([p.x + .5 * p.s, p.z], [p.x - .5 * p.s, p.z]), kind = i % 4;
  if (kind === 0) { slab(k, f, .22, .78, .16, 1.02, -.25, .25, '#1d4f9c', { rear: true, lo: .8 }); for (const t of [.28, .72]) slab(k, f, t - .03, t + .03, 0, .16, -.2, .2, '#153b75', { rear: true }); const n = k.lod ? 4 : 8; for (let j = 0; j < n; j++) { const a = j / n * Math.PI, b = (j + 1) / n * Math.PI; quad(k, [f.at(.22, Math.cos(a) * .25, 1.02 + Math.sin(a) * .25), f.at(.78, Math.cos(a) * .25, 1.02 + Math.sin(a) * .25), f.at(.78, Math.cos(b) * .25, 1.02 + Math.sin(b) * .25), f.at(.22, Math.cos(b) * .25, 1.02 + Math.sin(b) * .25)], [tone(k, '#2359ad')], [f.n[0] * Math.cos((a + b) / 2), Math.sin((a + b) / 2), f.n[1] * Math.cos((a + b) / 2)]); } for (const [t, s] of [[.22, -1], [.78, 1]]) quad(k, Array.from({ length: n + 1 }, (_, j) => f.at(t, Math.cos(j / n * Math.PI) * .25, 1.02 + Math.sin(j / n * Math.PI) * .25)), [tone(k, '#1d4f9c')], [f.u[0] * s, 0, f.u[1] * s]); slab(k, f, .32, .68, .62, .8, .25, .26, '#eef0f2'); }
  if (kind === 1) { k.cyl(p.x, p.z, .15, .1, 0, 1.15, '#a3211f', { seg: 8, cap: false }); slab(k, f, .3, .7, 1.15, 1.72, -.13, .13, '#b82623', { rear: true }); slab(k, f, .36, .64, 1.22, 1.5, .13, .15, '#efe9da'); k.pyramid([f.p(.27, -.16), f.p(.73, -.16), f.p(.73, .16), f.p(.27, .16)], 1.72, 1.95, '#8d1c1a'); }
  if (kind === 2) { slab(k, f, .2, .8, .1, 1.05, -.22, .22, '#d8641f', { rear: true, lo: .8 }); slab(k, f, .26, .74, .55, .95, .22, .235, '#f4efe2'); slab(k, f, .2, .8, 1.05, 1.13, -.22, .14, '#b34f15', { rear: true }); }
  if (kind === 3) { k.cyl(p.x, p.z, .16, .16, 0, .08, '#2a2d2e', { seg: 8 }); k.cyl(p.x, p.z, .11, .11, .08, .62, '#26292a', { seg: 8, cap: false }); k.dome(p.x, p.z, .135, .6, .2, '#e6a222', { seg: 8, rings: 3 }); beam(k, [p.x - .2, .44, p.z], [p.x + .2, .44, p.z], .11, '#e6a222', { ends: true }); }
}
export function railing(k, a, b, { high = 1.1, every = .16, colour = IRON, posts = 2.6 } = {}) {
  const f = frame(a, b), step = k.lod ? 1.3 : k.mobile ? every * 2.2 : every * 1.3, N = [f.n[0], 0, f.n[1]];
  for (const [y, w] of [[high - .05, .07], [.14, .05]]) slab(k, f, 0, f.L, y, y + .05, -w / 2, w / 2, colour, { rear: true });
  for (let t = 0; t <= f.L + .01; t += f.L / Math.round(f.L / posts)) slab(k, f, t - .035, t + .035, 0, high + .08, -.035, .035, colour, { rear: true });
  if (k.lod < 2) for (let t = step; t < f.L; t += step) for (const s of [1, -1]) quad(k, [f.at(t - .011, 0, .16), f.at(t + .011, 0, .16), f.at(t + .011, 0, high - .05), f.at(t - .011, 0, high - .05)], [tone(k, colour)], N.map(v => v * s));
}
export function chain(k, a, b) {
  const f = frame(a, b), h = 1.9, c = '#8d9496', N = [f.n[0], 0, f.n[1]], step = k.mobile ? .6 : .36;
  for (let t = 0; t <= f.L + .01; t += f.L / Math.round(f.L / 3)) k.cyl(...f.p(t), .035, .035, 0, h + .05, c, { seg: 5 });
  for (const y of [.08, h]) beam(k, f.at(0, 0, y), f.at(f.L, 0, y), .045, c);
  if (!k.lod) for (let t = -h; t < f.L; t += step) for (const e of [1, -1]) { const lo = Math.max(0, t), hi = Math.min(f.L, t + h), y = v => e > 0 ? v - t : h - (v - t); if (hi - lo > .1) for (const s of [1, -1]) quad(k, [f.at(lo, 0, y(lo) + .05), f.at(lo, 0, y(lo) + .066), f.at(hi, 0, y(hi) + .066), f.at(hi, 0, y(hi) + .05)], [tone(k, c)], N.map(v => v * s)); }
}

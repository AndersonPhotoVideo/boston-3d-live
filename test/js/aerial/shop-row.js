import { SURF } from './kit.js';
import { place, label, shop } from './avenue.js';
import { Shop, Signs, CAFE, facing, along } from './northend-parts.js';

class Stall extends Shop {
  constructor(k, line, deep, gap, signs) { super(k, line, deep, gap); this.signs = signs; signs.shut = this.hour; }
  done() { const signs = this.signs; this.signs = { done() {} }; super.done(); this.signs = signs; }
}
function stall(k, signs, name, a, b, col, ink, { stripe, blade, door, frame = '#363331', font, theme = CAFE[2], offset = .12 } = {}) {
  const S = new Stall(k, [a, b], .32, offset, signs), L = S.L, opening = [.23, 1.52, 0, 2.95], display = [1.68, L - .22, .46, 2.95];
  S.skin(0, 0, 3.94, [opening, display], frame, { finish: SURF.PAINT });
  S.door(0, opening, { frame, solid: door, theme: CAFE[0] }); S.window(0, display, { frame, cols: Math.ceil((L - 2) / 2.2), theme, bar: 2.38 });
  S.box(.04, L - .04, 0, .16, 3.04, 3.89, col); signs.board(facing(S.f, L / 2, 3.47, .18), L - .25, .78, label(name, col, ink, font), { lit: .75 });
  if (!door) S.awning(0, 0, 2.44, 3.03, .98, { col, stripe, s0: .09, s1: L - .09, v: .18 });
  if (blade) { S.box(L - .38, L - .3, -.1, 1.46, 3.94, 4.04, frame); for (const d of [-1, 1]) signs.board(along(S.f, L - .34 + d * .045, 3.52, .91, d), 1.06, .79, label(blade, col, ink, font), { lit: .85 }); }
  if (S.near) for (const s of [.25, L - .25]) S.globe(S.f, s, 2.85, .11);
  S.done();
}
function gather(k, from) {
  const by = new Map(), rest = k.extras.splice(0, from);
  for (const m of k.extras.splice(0)) { const like = m.isInstancedMesh || !m.isMesh ? null : [...by.values()].find(l => l[0].material === m.material && Object.keys(l[0].geometry.attributes).join() === Object.keys(m.geometry.attributes).join()); if (like) like.push(m); else by.set(m, [m]); }
  for (const list of by.values()) {
    const first = list[0]; if (list.length > 1) {
      const g = new k.T.BufferGeometry(), index = []; let n = 0;
      for (const m of list) { const c = m.geometry.attributes.position.count, I = m.geometry.index?.array ?? Array.from({ length: c }, (_, i) => i); for (const i of I) index.push(i + n); n += c; }
      for (const key of Object.keys(first.geometry.attributes)) { const A = first.geometry.attributes[key], out = new A.array.constructor(n * A.itemSize); let at = 0; for (const m of list) { const a = m.geometry.attributes[key].array; out.set(a, at); at += a.length; } g.setAttribute(key, new k.T.BufferAttribute(out, A.itemSize, A.normalized)); }
      g.setIndex(index); g.computeBoundingSphere(); first.geometry = g;
    }
    rest.push(first);
  }
  k.extras.push(...rest);
}
export const shopOf = (...args) => ({ ...shop(...args), stall: args });
export function shopRow(name, list) {
  const home = list[0].home;
  return [...list.map(h => ({ ...h, build() {} })), { ...place(name, list[0].outline[0], 4.4, k => {
    if (k.lod > 1) return;
    const signs = new Signs(k), from = k.extras.length; for (const h of list) stall(k, signs, ...h.stall); signs.done(); gather(k, from);
  }, home), outline: list.flatMap(h => h.outline), bare: true, open: true, wide: false, clear: false, ghost: false }];
}

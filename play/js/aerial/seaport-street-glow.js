import { onTod } from '../night.js';
import { Sheet, Glasshouse } from './glasshouse.js';
import { atlas } from './cambridge-parts.js';
import { nightOnly } from './hub.js';
import { share, makers } from './shared.js';

let night = 0, clear = null, pool = null;
const lit = [];
const mix = (a, b) => a + (b - a) * night, blank = { pane() {}, room() {}, crate() {} }, still = { add() {}, on() {} };
const follow = () => { for (const m of lit) m.color.setRGB(mix(.5, 1.12), mix(.52, .98), mix(.55, .76)); if (pool) pool.opacity = night; if (clear) clear.opacity = mix(.27, .12); };
onTod('seaport-street', cur => { night = cur.night; follow(); });

class Rooms extends Glasshouse {
  constructor(k, spot) { super(k); const put = this.rooms.poly.bind(this.rooms); this.rooms.poly = (P, colour, n, uv) => put(P, colour, n, uv ?? P.map(() => spot)); }
  pane(P) { if (!this.k.lod) super.pane(P); }
}
const GLOBE = { far: [[0, .11], [.32, .215], [.57, .03]], near: [[0, .11], [.12, .17], [.32, .215], [.46, .17], [.56, .05]], seg: 0 };
function globes(k, g, list, shape) {
  const n = shape.seg || (k.lod ? 6 : k.mobile ? 10 : 14), rows = k.lod ? shape.far : shape.near, warm = [2.05, 1.93, 1.6];
  for (const [x, y, z, head] of list) {
    if (head) { const [w, d] = head; g.rooms.poly([[x - w, y, z - d], [x + w, y, z - d], [x + w, y, z + d], [x - w, y, z + d]], warm, [0, -1, 0]); continue; }
    for (let j = 1; j < rows.length; j++) for (let i = 0; i < n; i++) {
      const at = (i, [h, r]) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]; }, m = .84 + .16 * Math.min(1, j / 2);
      g.rooms.poly([at(i, rows[j - 1]), at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j - 1])], warm.map(v => v * m));
    }
  }
}
const poolOf = T => pool ||= share(new T.MeshBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false }), 'glow-pool');
const clearOf = T => clear ||= share(new T.MeshStandardMaterial({ color: '#a9bcc2', metalness: .8, roughness: .07, transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true }), 'glow-clear');
makers.set('glow-pool', T => { poolOf(T); follow(); return pool; }); makers.set('glow-clear', T => { clearOf(T); follow(); return clear; });
function pools(k, list) {
  const T = k.T, n = k.lod ? 10 : 20, p = [], c = [], idx = [];
  for (const [x, , z] of list) { const s = p.length / 3; p.push(x, .2, z); c.push(.22, .185, .13); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push(x + Math.cos(a) * 5.5, .2, z + Math.sin(a) * 5.5); c.push(0, 0, 0); idx.push(s, s + 1 + (i + 1) % n, s + 1 + i); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeBoundingSphere();
  poolOf(T);
  const m = new T.Mesh(g, pool); m.name = 'seaport-lamp-pools'; k.extras.push(m); nightOnly(k);
}
export const dresser = (name, { shape = GLOBE, size = 1024 } = {}) => {
 let own = null;
 makers.set('glow-' + name, () => own);
 return (k, signs, draw, lamps = []) => {
  if (k.lod > 1) return draw({ k, g: blank, s: still }, still);
  const T = k.T, A = atlas(T, name, [['white', 24, 24, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); }], ...signs], { scale: k.mobile ? 1 : 2, size }), w = A.at.white, spot = [(w[0] + w[2]) / 2, (w[1] + w[3]) / 2], g = new Rooms(k, spot);
  const S = {
    add(P, n, r) { g.rooms.poly(P, [1.5, 1.45, 1.4], n, [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]); },
    on(f, name, t, o, y, w, flip = false) { const r = A.at[name], h = w / r[4], s = flip ? -1 : 1, a = t - s * w / 2, b = t + s * w / 2; S.add([f.at(a, o, y - h / 2), f.at(b, o, y - h / 2), f.at(b, o, y + h / 2), f.at(a, o, y + h / 2)], [f.n[0] * s, 0, f.n[1] * s], r); },
  };
  if (!own) lit.push(own = share(new T.MeshBasicMaterial({ map: A.material.map, vertexColors: true, side: T.DoubleSide, alphaTest: .4 }), 'glow-' + name));
  clearOf(T);
  follow(); draw({ k, g, s: S }, S); globes(k, g, lamps, shape); if (lamps.length) pools(k, lamps); follow();
  const rooms = g.rooms.mesh(T, own); rooms.name = name + '-shop-rooms'; k.extras.push(rooms);
  const panes = g.sheets.get('clear'); if (panes) { const m = panes.mesh(T, clear, { order: 2 }); m.name = name + '-shop-glass'; k.extras.push(m); }
};
};
export const dressFronts = dresser('seaport');

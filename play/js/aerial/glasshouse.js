import { onTod } from '../night.js';
import { share, makers } from './shared.js';

// See-through glass with lit rooms behind it, shared by the glass buildings (Congress Square, The Exchange, Sephora, the taproom).
//   Panes   clear glass: quads collected into one mesh per material. The glass is a thin mirror laid over the room behind it, so by day
//           it shows sky and street, and at night it clears and the room shows through.
//   Glow    the rooms: plain coloured quads with their own light, dim by day and warm at night (js/night.js).
// Points are [x, y, z] in home-district metres, y above the pavement, as in kit.js.
const GROUND = .15;
const day = [], mats = new Map();
let night = 0;
const mix = (a, b) => a + (b - a) * night;
onTod('glasshouse', cur => { night = cur.night; for (const f of day) f(); });
const follow = f => { day.push(f); f(); };

// look: 'silver' (mirror-like office glass), 'clear' (shop glass), 'roof' (glass overhead), 'shop' (thin panes, often several deep)
const LOOK = { silver: ['#cbd8df', .8, .6, .2], clear: ['#a9bcc2', .8, .27, .12], roof: ['#b9ccd2', .8, .34, .14], shop: ['#a9c4c6', .8, .2, .07] };
function glass(T, look) {
  if (!mats.has(look)) {
    const [color, metalness, d, n] = LOOK[look];
    const m = new T.MeshStandardMaterial({ color, metalness, roughness: .07, transparent: true, depthWrite: false, side: T.DoubleSide });
    follow(() => { m.opacity = mix(d, n); });
    mats.set(look, share(m, 'glass', look));
  }
  return mats.get(look);
}
// level: how bright the rooms are at night (1.5 for offices seen through mirror glass, less for a white hall)
function room(T, level) {
  const key = 'room' + level;
  if (!mats.has(key)) {
    const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
    follow(() => { m.color.setRGB(mix(.5, level), mix(.52, level * .88), mix(.55, level * .68)); });
    mats.set(key, share(m, 'room', level));
  }
  return mats.get(key);
}
makers.set('glass', glass); makers.set('room', room);
// A surface that is lit by the sun by day and by its own lamps at night (timber soffits, sign letters).
export function lamplit(T, key, { color, emissive, map = null, d = 0, n = 1, roughness = .6 }) {
  if (!mats.has(key)) {
    const m = new T.MeshStandardMaterial({ color, emissive, map, emissiveMap: map, roughness, side: T.DoubleSide });
    follow(() => { m.emissiveIntensity = mix(d, n); });
    mats.set(key, m);
  }
  return mats.get(key);
}

const normal = P => {
  const [a, b, c] = P, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
  return n.map(q => q / l);
};
export class Sheet {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.i = []; }
  // Flat convex polygon. colour is an [r, g, b] triple, or one per corner. uv: one [u, v] per corner.
  poly(P, colour = [1, 1, 1], n = normal(P), uv = null) {
    const s = this.p.length / 3, per = Array.isArray(colour[0]);
    P.forEach((q, j) => { this.p.push(q[0], q[1] + GROUND, q[2]); this.n.push(...n); this.c.push(...(per ? colour[j] : colour)); this.uv.push(...(uv ? uv[j] : [0, 0])); });
    for (let j = 1; j < P.length - 1; j++) this.i.push(s, s + j, s + j + 1);
    return this;
  }
  mesh(T, material, { shadow = false, order = 0 } = {}) {
    const g = new T.BufferGeometry(), set = (k, a, s) => g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), s));
    set('position', this.p, 3); set('normal', this.n, 3); set('color', this.c, 3); set('uv', this.uv, 2);
    g.setIndex(this.i); g.computeBoundingSphere();
    const m = new T.Mesh(g, material); m.castShadow = m.receiveShadow = shadow; m.renderOrder = order;
    return m;
  }
}
// The glass skins and rooms of one building: call finish() at the end of build().
export class Glasshouse {
  constructor(k, level = 1.5) { this.k = k; this.level = level; this.sheets = new Map(); this.rooms = new Sheet(); }
  pane(P, look = 'clear') { if (!this.sheets.has(look)) this.sheets.set(look, new Sheet()); this.sheets.get(look).poly(P); }
  room(P, colour) { this.rooms.poly(P, colour); }
  // Upright box seen from inside or out, e.g. counters and back walls. top: colour of the top face.
  crate(x, z, w, d, y0, y1, colour, { rot = 0, top = colour } = {}) {
    const c = Math.cos(rot), s = Math.sin(rot), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * w / 2 * c - j * d / 2 * s, z + i * w / 2 * s + j * d / 2 * c]);
    const shade = [1, .82, .92, .74];
    q.forEach((a, i) => { const b = q[(i + 1) % 4]; this.rooms.poly([[b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]]], colour.map(v => v * shade[i])); });
    this.rooms.poly(q.map(a => [a[0], y1, a[1]]).reverse(), top);
  }
  finish() {
    const { k } = this;
    if (this.rooms.i.length) k.extras.push(this.rooms.mesh(k.T, room(k.T, this.level)));
    for (const [look, s] of this.sheets) k.extras.push(s.mesh(k.T, glass(k.T, look), { order: 2 }));
  }
}
export const rgb = (T, c) => { const q = new T.Color(c); return [q.r, q.g, q.b]; };

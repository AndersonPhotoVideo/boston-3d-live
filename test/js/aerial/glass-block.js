import { tidy, inset } from './kit.js';
import { front, slab, pane } from './shop-parts.js';
import { onBoulevard } from './seaport-street-plan.js';

const GROUND = 5.4;
const lobby = { wall: '#3a3f43', glass: '#4a5f6a', refl: .6, bay: 3.1, floor: GROUND, win: [.94, .9], recess: .12, bars: [1, 0], metal: .5 };
const SKINS = {
  blue: { wall: '#9aa8b2', glass: '#6d808c', refl: .92, bay: 1.6, floor: 3.95, win: [.94, .86], recess: .05, bars: [0, 0], metal: .8 },
  green: { wall: '#6f8a86', glass: '#4b6d67', refl: .88, bay: 1.6, floor: 3.95, win: [.93, .82], recess: .05, bars: [0, 0], metal: .7 },
  tint: { wall: '#5b7f79', glass: '#5a7f78', refl: .85, bay: 1.5, floor: 3.95, win: [.95, .9], recess: .04, bars: [0, 0], metal: .7, fit: false },
  grid: { wall: '#a4adb1', glass: '#40585f', refl: .7, bay: 3.2, floor: 3.95, win: [.8, .78], recess: .28, bars: [1, 0], metal: .2 },
  dark: { wall: '#4a5358', glass: '#38525c', refl: .85, bay: 1.7, floor: 3.95, win: [.92, .8], recess: .06, bars: [0, 0], metal: .6 },
  condo: { wall: '#b4bdc0', glass: '#5c6e79', refl: .85, bay: 2.4, floor: 3.4, win: [.95, .8], recess: .1, bars: [1, 0], metal: .4 },
  punch: { wall: '#dcd9d1', glass: '#46535a', refl: .55, bay: 3.3, floor: 3.4, win: [.56, .6], recess: .3, bars: [1, 0], metal: 0 },
  slate: { wall: '#7d8387', glass: '#4b5a63', refl: .6, bay: 2.2, floor: 3.4, win: [.56, .62], recess: .22, bars: [0, 0], metal: .4 },
  bronze: { wall: '#8b7a69', glass: '#5b6a70', refl: .8, bay: 2.2, floor: 3.4, win: [.84, .8], recess: .16, bars: [0, 0], metal: .5 },
  band: { wall: '#98a2a7', glass: '#566872', refl: .8, bay: 3.4, floor: 3.5, win: [.97, .6], recess: .14, bars: [2, 0], metal: .3 },
};
const long = r => tidy(r).map((p, i, a) => front(p, a[(i + 1) % a.length])).filter(f => f.L > 7);

export function block(k, ring, top, skin, { y0 = 0, side = skin, mech = 0, posts = null, balcony = false, coping = '#c9cdcc' } = {}) {
  const r = tidy(ring), base = y0 ? y0 : Math.min(GROUND, top), a = SKINS[skin], b = SKINS[side], edges = long(r), widest = Math.max(...edges.map(f => f.L));
  const open = f => !y0 && k.lod < 2 && onBoulevard(f.a, f.b);
  if (!y0) {
    const shell = top <= GROUND ? { ...lobby, floor: top } : lobby;
    r.forEach((p, i) => {
      const f = front(p, r[(i + 1) % r.length]), back = q => [q[0] - f.n[0] * 7.4, q[1] - f.n[1] * 7.4];
      if (open(f)) k.wall(back(f.a), back(f.b), 0, base, '#22282b'); else k.wall(f.a, f.b, 0, base, shell, 0, i + 1);
    });
    if (k.lod < 2 && edges.some(open)) k.cap(r, base - .36, '#4d4f4d', 0, true);
  }
  if (top > base) k.prism(r, base, top, (i, p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > widest * .72 ? a : b, false);
  k.roof(r, top, { floor: '#c4c5c1', wall: coping, height: 1.1, coping });
  if (mech) k.prism(inset(r, mech), top, top + 4.6, k.lod ? '#8d979b' : { wall: '#8d979b', glass: '#5a666b', refl: .3, bay: 1.1, floor: .8, win: [1, .5], recess: .1, bars: [0, 0], metal: .5 }, '#a9adab');
  if (k.lod === 2) return;
  if (posts) for (const f of edges) k.fins(f.a, f.b, base, top + 1.1, { every: k.lod ? posts * 2 : posts, w: .3, out: .3, colour: a.wall });
  if (!y0 && top > GROUND) for (const f of edges) {
    slab(k, f, 0, f.L, 0, .35, base - .35, base + .25, coping, { bottom: true });
    if (k.lod || f.L < 14 || open(f)) continue;
    const m = f.L / 2;
    slab(k, f, m - 3.4, m + 3.4, .36, 2.6, 3.5, 3.75, '#e4e6e3', { bottom: true });
    for (const d of [-1.5, 1.5]) { pane(k, f, m + d - 1.35, m + d + 1.35, 0, 3.1, '#1f2a30', { d: .05 }); slab(k, f, m + d - .05, m + d + .05, .05, .12, 0, 3.1, '#c3c8c9'); }
    for (let s = 6.2; s < f.L - 1; s += 6.2) if (Math.abs(s - m) > 4) slab(k, f, s - .3, s + .3, 0, .4, 0, base - .35, coping);
  }
  if (balcony) for (const f of edges) {
    const n = Math.max(1, Math.round(f.L / 11)), w = f.L / n;
    for (let y = base + 3.4; y < top - 2; y += k.lod ? 6.8 : 3.4) for (let i = 0; i < n; i++) {
      slab(k, f, i * w + .9, (i + 1) * w - .9, 0, 1.5, y - .15, y + .1, '#c6cdcf', { bottom: !k.lod });
      if (!k.lod) pane(k, f, i * w + .9, (i + 1) * w - .9, y + .1, y + 1.15, '#a9c2cc', { d: 1.45 });
    }
  }
}
export const building = (name, plot, height, build, more = {}) => ({ name, home: 'seaport', wide: true, ghost: true, outline: plot, height, error: [.2, 1.2, 4], build, ...more });

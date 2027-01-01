import { nearest } from './motors-road.js';

const { sin, cos, atan2, hypot, abs, min, max, random, PI } = Math;
export const near = a => atan2(sin(a), cos(a));
export { nearest };

export function merge(T, parts) {
  const pos = [], nor = [], col = [], c = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
  for (const { g, at = [0, 0, 0], turn = [0, 0, 0], size = [1, 1, 1], ink = '#888' } of parts) {
    const f = g.index ? g.toNonIndexed() : g.clone(); f.applyMatrix4(m.compose(new T.Vector3(...at), q.setFromEuler(e.set(...turn)), new T.Vector3(...size))); c.set(ink); const P = f.attributes.position, N = f.attributes.normal;
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(c.r, c.g, c.b); } f.dispose();
  }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return out;
}

export function createKit(G) {
  const kit = {};
  kit.sight = (ax, az, bx, bz) => { const w = G.city.world, d = hypot(bx - ax, bz - az), n = Math.ceil(d / 2.4); for (let i = 1; i < n; i++) if (w.buildingAt(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; };
  kit.cars = () => G.mods.motors?.debug?.cars || null;
  const eye = new G.T.Vector3();
  kit.visible = (x, z) => {
    const c = kit.cars(); if (c) return c.visible(x, z); const p = G.camera.position, e = G.camera.matrixWorld.elements, dx = x - p.x, dz = z - p.z;
    eye.set(dx, 0, dz); return -(dx * e[8] + dz * e[10]) > -.1 * hypot(dx, dz) && kit.sight(p.x, p.z, x, z);
  };
  kit.graph = () => kit.cars()?.roads() || null;
  kit.street = (x = G.me.x, z = G.me.z) => { const g = kit.graph(), at = g && nearest(g, x, z); return at?.e.name || G.city.world.nearestRoadPoint(x, z)?.name || 'the street'; };
  kit.wet = (x, z) => { const w = G.city.world; if (!w.submerged?.(x, z)) return false; const r = w.nearestRoadPoint(x, z); return !r || hypot(r.x - x, r.z - z) > (r.width || 6) / 2 + 2; };
  kit.clear = (x, z, r = .5) => { const w = G.city.world; if (w.buildingAt(x, z) || kit.wet(x, z)) return false; const c = w.collide(x, z, r); return !c.hit; };

  kit.kerb = (lo, hi, { hidden = true, tries = 60 } = {}) => {
    const w = G.city.world, m = G.me; let spare = null;
    for (let i = 0; i < tries; i++) {
      const a = random() * PI * 2, d = lo + random() * (hi - lo), r = w.nearestRoadPoint(m.x + sin(a) * d, m.z - cos(a) * d); if (!r) continue;
      const off = (r.width || 7) / 2 + 1.3, s = random() < .5 ? 1 : -1, x = r.x + cos(r.heading) * off * s, z = r.z + sin(r.heading) * off * s, far = hypot(x - m.x, z - m.z);
      if (far < lo * .7 || far > hi * 1.3 || !kit.clear(x, z)) continue;
      const p = { x, z, h: near(r.heading - s * PI / 2), road: r }; if (!hidden || !kit.visible(x, z)) return p; spare ||= p;
    }
    return hidden ? null : spare;
  };

  kit.nook = (lo, hi, tries = 90) => { const m = G.me; for (let i = 0; i < tries; i++) { const a = random() * PI * 2, d = lo + random() * (hi - lo), x = m.x + sin(a) * d, z = m.z - cos(a) * d; if (kit.clear(x, z) && !kit.visible(x, z)) return { x, z, h: near(a + PI) }; } return null; };

  kit.road = (lo, hi, test = () => true) => {
    const g = kit.graph(), m = G.me; if (!g) return null; let best = null, top = 1e9;
    for (const e of g.edges) {
      const f = e.pts[0]; if (e.w < 5 || abs(f[0] - m.x) + abs(f[1] - m.z) > hi * 1.5 + e.len) continue;
      for (let i = 1; i < e.pts.length; i++) {
        const a = e.pts[i - 1], b = e.pts[i], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue; const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
        for (let q = min(5, l / 2); q < l; q += 12) { const x = a[0] + ux * q, z = a[1] + uz * q, dx = m.x - x, dz = m.z - z, d = hypot(dx, dz); if (d < lo || d > hi || dx * ux + dz * uz < 0) continue; const s = d + random() * 25; if (s < top && !kit.visible(x, z) && kit.clear(x, z, 1.5) && test(x, z)) { top = s; best = { x, z, h: atan2(ux, -uz) }; } }
      }
    }
    return best;
  };

  kit.ahead = (lo, hi, test) => {
    const g = kit.graph(), s = G.session?.car; if (!g || !s || !G.me.car) return null; const at = nearest(g, s.x, s.z); if (!at || at.d > 14) return null;
    const vx = sin(s.heading) * Math.sign(s.vx || 1), vz = -cos(s.heading) * Math.sign(s.vx || 1); let e = at.ux * vx + at.uz * vz >= 0 ? at.e : at.e.back, gone = -(e === at.e ? at.s : e.len - at.s); const been = new Set();
    while (gone < hi) {
      been.add(e); been.add(e.back);
      for (let i = 1; i < e.pts.length; i++) {
        const a = e.pts[i - 1], b = e.pts[i], l = hypot(b[0] - a[0], b[1] - a[1]) || .01, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
        for (let q = 6; q < l - 5; q += 9) { const d = gone + q; if (d < lo || d > hi || e.w < 6 || e.w > 22) continue; const x = a[0] + ux * q, z = a[1] + uz * q; if (!kit.visible(x, z) && test(x, z, atan2(ux, -uz), e.w)) return { x, z, h: atan2(ux, -uz), w: e.w, name: e.name }; }
        gone += l;
      }
      const p = e.pts[e.pts.length - 1], o = e.pts[e.pts.length - 2], h = atan2(p[0] - o[0], -(p[1] - o[1])); let best = null, top = -9;
      for (const n of e.b.out) { if (been.has(n)) continue; const q = n.pts[1], t = -abs(near(atan2(q[0] - n.pts[0][0], -(q[1] - n.pts[0][1])) - h)) + min(n.w, 14) * .03 - (n.wrong ? .3 : 0); if (t > top) { top = t; best = n; } }
      if (!best) return null; e = best;
    }
    return null;
  };

  kit.merge = parts => merge(G.T, parts);
  kit.push = max;
  return kit;
}

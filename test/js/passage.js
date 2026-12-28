const NARROW = 1e-4;

function part(poly, far) {
  const inside = [], outside = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], p = far(a), q = far(b);
    if (p <= 0) inside.push(a);
    if (p >= 0) outside.push(a);
    if (p * q < 0) { const t = p / (p - q), m = a.map((v, k) => v + (b[k] - v) * t); inside.push(m); outside.push(m); }
  }
  return [inside, outside];
}
const thin = poly => {
  if (poly.length < 3) return true;
  let x = 0, y = 0, z = 0;
  for (let i = 1; i < poly.length - 1; i++) { const [a, b, c] = [poly[0], poly[i], poly[i + 1]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; x += u[1] * v[2] - u[2] * v[1]; y += u[2] * v[0] - u[0] * v[2]; z += u[0] * v[1] - u[1] * v[0]; }
  return Math.hypot(x, y, z) < NARROW;
};

function prisms(passages, ground) {
  return passages.flatMap(([, top, cuts]) => cuts.map(f => {
    const turn = Math.sign((f[2] - f[0]) * (f[5] - f[1]) - (f[3] - f[1]) * (f[4] - f[0])), sides = [p => p[1] - ground - top];
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, x = f[i * 2], z = f[i * 2 + 1], dx = f[j * 2] - x, dz = f[j * 2 + 1] - z, l = Math.hypot(dx, dz) * turn; sides.push(p => ((p[0] - x) * dz - (p[2] - z) * dx) / l); }
    return { sides, x0: Math.min(f[0], f[2], f[4]), x1: Math.max(f[0], f[2], f[4]), z0: Math.min(f[1], f[3], f[5]), z1: Math.max(f[1], f[3], f[5]), top: ground + top };
  }));
}

export function carve(T, geometry, passages, ground) {
  const holes = prisms(passages, ground);
  if (!holes.length || !geometry.index) return geometry;
  const names = Object.keys(geometry.attributes).sort((a, b) => (b === 'position') - (a === 'position')), from = names.map(n => geometry.attributes[n]), P = geometry.attributes.position.array, I = geometry.index.array;
  const read = i => from.flatMap(a => Array.from(a.array.subarray(i * a.itemSize, (i + 1) * a.itemSize)));
  const kept = [], more = [], born = [], count = geometry.attributes.position.count;
  for (let i = 0; i < I.length; i += 3) {
    const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], x0 = Math.min(P[a], P[b], P[c]), x1 = Math.max(P[a], P[b], P[c]), z0 = Math.min(P[a + 2], P[b + 2], P[c + 2]), z1 = Math.max(P[a + 2], P[b + 2], P[c + 2]), y = Math.min(P[a + 1], P[b + 1], P[c + 1]);
    const near = holes.filter(h => y < h.top - .01 && x0 < h.x1 && x1 > h.x0 && z0 < h.z1 && z1 > h.z0);
    let list = [[read(I[i]), read(I[i + 1]), read(I[i + 2])]], cut = false;
    for (const h of near) {
      const next = [];
      for (const poly of list) {
        const out = []; let rest = poly;
        for (const side of h.sides) { const [inner, outer] = part(rest, side); if (!thin(outer)) out.push(outer); rest = inner; if (thin(rest)) break; }
        if (thin(rest)) next.push(poly); else { cut = true; next.push(...out); }
      }
      list = next;
    }
    if (!cut) { kept.push(I[i], I[i + 1], I[i + 2]); continue; }
    for (const poly of list) { const n = count + more.length; more.push(...poly); born.push(...poly.map(() => I[i])); for (let k = 1; k < poly.length - 1; k++) kept.push(n, n + k, n + k + 1); }
  }
  if (kept.length === I.length && !more.length) return geometry;
  let at = 0;
  from.forEach((a, n) => {
    const size = a.itemSize, array = new a.array.constructor((count + more.length) * size), whole = !(array instanceof Float32Array);
    array.set(a.array.subarray(0, count * size));
    more.forEach((v, i) => { for (let k = 0; k < size; k++) array[(count + i) * size + k] = whole ? Math.round(v[at + k]) : v[at + k]; });
    at += size;
    geometry.setAttribute(names[n], new T.BufferAttribute(array, size, a.normalized));
  });
  geometry.setIndex(new T.BufferAttribute(count + more.length > 65535 ? new Uint32Array(kept) : new Uint16Array(kept), 1));
  geometry.userData.born = born;
  geometry.computeBoundingSphere();
  return geometry;
}

export function lining(gb, { through: [, top, , , sides, ceiling] }, ground) {
  const wall = [.5, .48, .45], under = [.4, .39, .37], y = ground + top;
  for (const [x, z, X, Z] of sides) {
    const l = Math.hypot(X - x, Z - z), n = [(z - Z) / l, (X - x) / l], v = (a, b, h) => gb.v(a, h, b, n[0], 0, n[1], 0, 0, wall);
    gb.quad(v(x, z, ground), v(X, Z, ground), v(X, Z, y), v(x, z, y), n[0], 0, n[1]);
  }
  for (const f of ceiling) { const [a, b, c] = [0, 2, 4].map(k => gb.v(f[k], y, f[k + 1], 0, -1, 0, 0, 0, under)); gb.tri(a, b, c, 0, -1, 0); }
}

const ringOf = f => { const r = []; for (let i = 0; i < f.length; i += 2) r.push([f[i], f[i + 1]]); return r; };
export function remade(b) {
  const now = b.through?.[6];
  return now && { h: now[0] || b.h, minH: now[1], ring: now[2] ? ringOf(now[2]) : b.ring };
}
export function blocks(b, edgesOf) {
  const like = (ring, more = {}) => Object.create(b, Object.fromEntries(Object.entries({ ring, edges: edgesOf(ring), ...more }).map(([k, value]) => [k, { value, writable: true }])));
  return b.now ? [like(b.now.ring, { h: b.now.h, minH: b.now.minH })] : b.through[3].map(f => like(ringOf(f)));
}

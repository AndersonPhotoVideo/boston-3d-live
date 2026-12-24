const { abs, max, min, hypot, random, exp } = Math;

export function createDebris(T, { scene, ground, solid, most = 14, onHit }) {
  const list = [], q = new T.Quaternion(), v = new T.Vector3(), up = new T.Vector3(), axis = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  function free(d) { const i = list.indexOf(d); if (i >= 0) list.splice(i, 1); d.mesh.removeFromParent(); d.geometry.dispose(); }
  function add(o) {
    while (list.length >= most) free(list[0]);
    const d = { age: 0, life: 12, rest: false, hits: 0, floor: -1e9, floorAt: 0, thin: 1, size: [.7, .05, .4], ...o };
    d.thin = d.size[0] < d.size[1] ? d.size[0] < d.size[2] ? 0 : 2 : d.size[1] < d.size[2] ? 1 : 2; scene.add(d.mesh); list.push(d); d.show(1); return d;
  }
  function reach(d) { let r = 0; for (let k = 0; k < 3; k++) { axis.set(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0).applyQuaternion(d.q); r += abs(axis.y) * d.size[k]; } return r; }
  function update(dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const d = list[i]; d.age += dt; if (d.age > d.life) { free(d); continue; }
      const fade = min(1, (d.life - d.age) / 1.4);
      if (!d.rest) {
        for (let left = min(dt, .1); left > 1e-5;) {
          const h = min(left, 1 / 90); left -= h; d.v.y -= 9.81 * h; const drag = exp(-.35 * h); d.v.x *= drag; d.v.z *= drag; d.p.addScaledVector(d.v, h);
          const w = hypot(d.w.x, d.w.y, d.w.z); if (w > .01) { q.setFromAxisAngle(v.copy(d.w).divideScalar(w), w * h); d.q.premultiply(q).normalize(); }
          d.floor = ground(d.p.x, d.p.z, d.p.y); const r = reach(d);
          if (d.p.y - r < d.floor) {
            const fast = -d.v.y; d.p.y = d.floor + r; if (fast > .9) { d.hits++; onHit?.(d, fast); }
            d.v.y = fast > .7 ? fast * .3 : 0; const rub = exp(-(fast > .7 ? 2.2 : 5) * h * 6); d.v.x *= rub; d.v.z *= rub;
            d.w.multiplyScalar(exp(-6 * h)); if (fast > 1.2) { d.w.x += (random() - .5) * fast * 1.6; d.w.z += (random() - .5) * fast * 1.6; }
            up.set(d.thin === 0 ? 1 : 0, d.thin === 1 ? 1 : 0, d.thin === 2 ? 1 : 0).applyQuaternion(d.q); if (up.y < 0) up.negate(); axis.crossVectors(up, Y); const lean = axis.length();
            if (lean > .001) { q.setFromAxisAngle(axis.divideScalar(lean), min(Math.asin(min(1, lean)), 5.5 * h)); d.q.premultiply(q); }
            if (hypot(d.v.x, d.v.z) < .12 && lean < .06 && fast < .7) { d.rest = true; d.v.set(0, 0, 0); }
          }
          if (solid && abs(d.v.x) + abs(d.v.z) > 1.5) { const b = solid(d.p.x, d.p.z); if (b) { const n = d.v.x * b.nx + d.v.z * b.nz; d.p.x = b.x; d.p.z = b.z; if (n < 0) { d.v.x -= 1.3 * n * b.nx; d.v.z -= 1.3 * n * b.nz; } } }
        }
      }
      if (!d.rest || fade < 1) d.show(fade);
    }
  }
  return { list, add, free, update, clear() { while (list.length) free(list[0]); }, home(move) { for (const d of list) { [d.p.x, d.p.z] = move(d.p.x, d.p.z); d.rest = false; } } };
}

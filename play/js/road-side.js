const FAST = /^motorway(_link)?$/, STEP = 4, CHUNK = 240;

function barrier(T) {
  const p = [], index = [], side = [[.3, -.15], [.3, .08], [.17, .33], [.09, .81]], ring = [...side, ...side.map(([z, y]) => [-z, y]).reverse()];
  const quad = v => { const n = p.length / 3; for (const q of v) p.push(...q); index.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  for (let i = 1; i < ring.length; i++) { const [a, b] = ring[i - 1], [c, d] = ring[i]; quad([[-2, b, a], [2, b, a], [2, d, c], [-2, d, c]]); }
  for (const x of [-2, 2]) for (let i = 0; i < 3; i++) { const [a, b] = side[i], [c, d] = side[i + 1], f = [[x, b, a], [x, b, -a], [x, d, -c], [x, d, c]]; quad(x > 0 ? f : f.reverse()); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(index); g.computeVertexNormals();
  return g;
}

export function* roadSideSteps(T, world, group) {
  const chunks = new Map(), used = new Map(), cell = (x, z) => Math.floor(x / 3) * 65536 + Math.floor(z / 3);
  const taken = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if ((used.get(cell(x + i * 3, z + j * 3)) || []).some(q => Math.hypot(q[0] - x, q[1] - z) < 2.6)) return true; return false; };
  for (const pc of world.pieces) {
    if (!FAST.test(pc.type) || /^Storrow/.test(pc.name) || !pc.lanes || !pc.drawn || world.overpass?.lift(pc.ri)) continue;
    yield;
    const line = pc.drawn, L = [0];
    for (let i = 1; i < line.length; i++) L.push(L[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const at = (s, o) => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const [a, b] = [line[i - 1], line[i]], l = L[i] - L[i - 1] || 1, t = (s - L[i - 1]) / l, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + (b[0] - a[0]) * t - u[1] * o, a[1] + (b[1] - a[1]) * t + u[0] * o]; };
    for (const side of [1, -1]) {
      const o = side * (pc.w / 2 + 1.7);
      let run = [];
      const close = () => {
        if (run.length > 4) for (let i = 0; i < run.length; i++) {
          const { a, b } = run[i], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, k = Math.floor(x / CHUNK) + ',' + Math.floor(z / CHUNK), c = cell(x, z);
          (chunks.get(k) || chunks.set(k, []).get(k)).push([x, z, Math.atan2(-(b[1] - a[1]) * -side, (b[0] - a[0]) * -side), Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP]);
          (used.get(c) || used.set(c, []).get(c)).push([x, z]);
        }
        if (run.length > 4) for (let i = 0; i < run.length; i += 12) {
          const part = run.slice(i, i + 12), line = [part[0].a, ...part.map(q => q.b)], edge = d => line.map((q, j) => { const u = line[Math.max(0, j - 1)], v = line[Math.min(line.length - 1, j + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [q[0] - (v[1] - u[1]) / l * d, q[1] + (v[0] - u[0]) / l * d]; });
          world.addObstacle([...edge(-.12), ...edge(.12).reverse()]);
        }
        run = [];
      };
      for (let s = 9; s + STEP < L.at(-1) - 9; s += STEP) {
        const a = at(s, o), b = at(s + STEP, o), clear = [0, .5, 1].every(t => [0, .4].every(d => { const p = at(s + STEP * t, o + side * d); return world.street.level(...p) > 0; }) && !world.collide(...at(s + STEP * t, o), .5).hit) && !taken((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        if (clear) run.push({ a, b }); else close();
      }
      close();
    }
  }
  if (!chunks.size) return;
  const geometry = barrier(T), material = new T.MeshStandardMaterial({ color: '#a9a69d', roughness: .92 }), root = new T.Group(), m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
  for (const list of chunks.values()) {
    const mesh = new T.InstancedMesh(geometry, material, list.length);
    list.forEach(([x, z, turn, l], i) => mesh.setMatrixAt(i, m.compose(new T.Vector3(x, .15, z), q.setFromAxisAngle(up, turn), new T.Vector3(l, 1, 1))));
    mesh.name = 'Barriers'; mesh.receiveShadow = true; mesh.computeBoundingSphere();
    root.add(mesh);
  }
  root.name = 'Road edge';
  group.add(root);
}

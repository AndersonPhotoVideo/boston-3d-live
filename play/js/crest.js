const OPEN = 1, RIVER = 2, PONDS = 4, HOLE = 16, ROAD = 64, SINK = .05, DEEP = .5;

export const HILLSIDE = new Set(['beacon', 'common', 'civic', 'backbay', 'zakim', 'chinatown', 'northend']);

export function hole(T) {
  const test = { colorWrite: false, side: T.DoubleSide, stencilWrite: true, stencilRef: HOLE, stencilFuncMask: HOLE, stencilWriteMask: HOLE, fragmentShader: 'void main(){ gl_FragColor=vec4(0.); }' };
  const seen = new T.ShaderMaterial({ ...test, depthWrite: false, stencilZPass: T.ReplaceStencilOp,
    vertexShader: 'varying float bias; void main(){ vec4 at = modelMatrix * vec4(position, 1.); bias = projectionMatrix[3][2] * .15 / (max(.35, cameraPosition.y - at.y) - .3); gl_Position = projectionMatrix * viewMatrix * at; }',
    fragmentShader: 'varying float bias; void main(){ gl_FragDepth = clamp(gl_FragCoord.z + bias * gl_FragCoord.w, 0., 1.); gl_FragColor = vec4(0.); }' });
  const open = new T.ShaderMaterial({ ...test, depthFunc: T.AlwaysDepth, depthWrite: true, stencilFunc: T.EqualStencilFunc,
    vertexShader: 'void main(){ gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww; }' });
  return geometry => {
    const o = new T.Mesh(geometry, open), mark = new T.Mesh(geometry, seen);
    o.renderOrder = -.5; mark.renderOrder = -.55; mark.name = 'hole in sight';
    return o.add(mark);
  };
}

export function* refine(T, geometry, height, slack = .02) {
  const from = geometry.attributes, names = Object.keys(from), size = names.map(n => from[n].itemSize), all = names.map(n => Array.from(from[n].array)), p = all[names.indexOf('position')];
  const halves = new Map(), done = [], todo = Array.from(geometry.index.array);
  let count = from.position.count;
  const limit = count + 60000;
  const half = (a, b) => {
    const id = a < b ? a * 4194304 + b : b * 4194304 + a;
    if (halves.has(id)) return halves.get(id);
    const ax = p[a * 3], az = p[a * 3 + 2], bx = p[b * 3], bz = p[b * 3 + 2], long = Math.hypot(ax - bx, az - bz), at = (u, v) => height(ax + (bx - ax) * u, az + (bz - az) * u) - v;
    let k = -1;
    if (long > 5 && count < limit) {
      const y0 = at(0, 0), y1 = at(1, 0);
      if ([.25, .5, .75].some(u => Math.abs(at(u, y0 + (y1 - y0) * u)) > slack)) {
        k = count++;
        all.forEach((list, i) => { for (let j = 0; j < size[i]; j++) { const v = (list[a * size[i] + j] + list[b * size[i] + j]) / 2; list.push(v); } });
      }
    }
    halves.set(id, k);
    return k;
  };
  let turn = 0;
  yield;
  while (todo.length) {
    if (++turn % 250 === 0) yield;
    const c = todo.pop(), b = todo.pop(), a = todo.pop();
    let cut = -1, u, v, w, longest = 0;
    for (const [i, j, k] of [[a, b, c], [b, c, a], [c, a, b]]) {
      const long = Math.hypot(p[i * 3] - p[j * 3], p[i * 3 + 2] - p[j * 3 + 2]);
      if (long > longest && half(i, j) >= 0) { longest = long; cut = half(i, j); [u, v, w] = [i, j, k]; }
    }
    if (cut < 0) done.push(a, b, c);
    else todo.push(u, cut, w, cut, v, w);
  }
  yield;
  names.forEach((n, i) => geometry.setAttribute(n, new T.BufferAttribute(new from[n].array.constructor(all[i]), size[i], from[n].normalized)));
  geometry.setIndex(done);
  return geometry;
}

export function* sheet(T, size, cells, y, height, slack = .15) {
  const p = [], uv = [], index = [], seen = new Map(), todo = [], leaves = [], wide = size / cells;
  const v = (x, z) => {
    const id = x + ',' + z;
    if (!seen.has(id)) { seen.set(id, p.length / 3); p.push(x, y, z); uv.push(x, z); }
    return seen.get(id);
  };
  for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) todo.push([i * wide - size / 2, j * wide - size / 2, wide]);
  let turn = 0;
  while (todo.length) {
    if (++turn % 400 === 0) yield;
    const [x, z, w] = todo.pop(), a = height(x, z), b = height(x + w, z), c = height(x, z + w), d = height(x + w, z + w);
    let off = false;
    for (let i = 0; i <= 8 && !off && w > 6; i++) for (let j = 0; j <= 8 && !off; j++) {
      const s = i / 8, t = j / 8, at = s + t < 1 ? a + (b - a) * s + (c - a) * t : d + (c - d) * (1 - s) + (b - d) * (1 - t);
      off = Math.abs(height(x + w * s, z + w * t) - at) > slack;
    }
    if (off) { const h = w / 2; todo.push([x, z, h], [x + h, z, h], [x, z + h, h], [x + h, z + h, h]); continue; }
    leaves.push([x, z, w]);
    v(x, z); v(x, z + w); v(x + w, z + w); v(x + w, z);
  }
  const edge = (ax, az, bx, bz) => {
    const mx = (ax + bx) / 2, mz = (az + bz) / 2;
    return seen.has(mx + ',' + mz) ? [...edge(ax, az, mx, mz), ...edge(mx, mz, bx, bz)] : [v(ax, az)];
  };
  for (const [x, z, w] of leaves) {
    if (++turn % 400 === 0) yield;
    const ring = [...edge(x, z, x, z + w), ...edge(x, z + w, x + w, z + w), ...edge(x + w, z + w, x + w, z), ...edge(x + w, z, x, z)];
    if (ring.length === 4) { index.push(ring[0], ring[1], ring[3], ring[1], ring[2], ring[3]); continue; }
    const mid = p.length / 3;
    p.push(x + w / 2, y, z + w / 2); uv.push(x + w / 2, z + w / 2);
    ring.forEach((a, i) => index.push(mid, a, ring[(i + 1) % ring.length]));
  }
  const g = new T.BufferGeometry(), up = new Float32Array(p.length);
  for (let i = 1; i < up.length; i += 3) up[i] = 1;
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(up, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}

export function crest(T, group) {
  const mesh = n => group.getObjectByName(n), ground = mesh('ground'), far = mesh('ground far');
  const pass = (of, name, order, state, move = '') => {
    const o = new T.Mesh(of.geometry, new T.ShaderMaterial({ colorWrite: false, depthWrite: false, ...state,
      vertexShader: `void main(){ vec4 at = modelMatrix * vec4(position, 1.); ${move} }`, fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }' }));
    Object.defineProperty(o, 'geometry', { get: () => of.geometry, set() {} });
    o.name = name; o.renderOrder = order; o.frustumCulled = of.frustumCulled;
    of.parent.add(o);
  };
  const mark = bit => ({ stencilWrite: true, stencilRef: bit, stencilWriteMask: bit, stencilFunc: T.AlwaysStencilFunc, stencilZPass: T.ReplaceStencilOp });
  const only = (ref, mask) => ({ stencilWrite: true, stencilRef: ref, stencilFuncMask: mask, stencilWriteMask: 0, stencilFunc: T.EqualStencilFunc });
  const plain = 'vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;';
  if (far) {
    far.material = Object.assign(ground.material.clone(), { onBeforeCompile: ground.material.onBeforeCompile, customProgramCacheKey: ground.material.customProgramCacheKey });
    Object.assign(far.material, { depthFunc: T.AlwaysDepth, depthWrite: false });
  }
  if (far) pass(far, 'far depth', -6.9, { depthWrite: true }, `at.y -= ${DEEP}; gl_Position = projectionMatrix * viewMatrix * at;`);
  if (far) pass(ground, 'hill', -6.4, { depthWrite: true }, `at.y -= ${SINK}; gl_Position = projectionMatrix * viewMatrix * at;`);
  for (const n of ['ground', 'parks', 'paths']) if (mesh(n)) Object.assign(mesh(n).material, only(0, OPEN), { depthFunc: T.LessEqualDepth, depthWrite: false });
  const cutter = mesh('street opening');
  if (cutter) { pass(cutter, 'street opening in sight', -6.3, mark(OPEN), plain); Object.assign(cutter.material, only(OPEN, OPEN)); }
  const roads = mesh('roads');
  if (cutter && roads) {
    const floor = new T.Mesh(roads.geometry, Object.assign(roads.material.clone(), { onBeforeCompile: roads.material.onBeforeCompile, customProgramCacheKey: roads.material.customProgramCacheKey }));
    Object.defineProperty(floor, 'geometry', { get: () => roads.geometry, set() {} });
    Object.assign(floor.material, only(OPEN, OPEN | ROAD), { depthFunc: T.AlwaysDepth, depthWrite: false });
    Object.assign(roads.material, mark(ROAD));
    floor.name = 'opening floor'; floor.renderOrder = -.97; floor.position.y = .15; floor.receiveShadow = true; floor.frustumCulled = roads.frustumCulled;
    roads.parent.add(floor);
  }
  for (const [n, bit, lift] of [['river', RIVER, .85], ['ponds', PONDS, .55]]) if (mesh(n)) {
    pass(mesh(n), n + ' in sight', -6.3, mark(bit), `float over = max(.1 + ${lift}, cameraPosition.y - at.y); ${plain} gl_Position.z += projectionMatrix[3][2] * ${lift} / (over - ${lift});`);
    Object.assign(mesh(n).material, only(bit, bit | OPEN));
  }
  pass(ground, 'ground depth', -1.6, { depthWrite: true, ...only(0, OPEN | RIVER | PONDS) }, plain);
}

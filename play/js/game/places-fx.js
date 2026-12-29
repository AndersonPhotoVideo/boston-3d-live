const { sin, cos, floor, random, PI, abs } = Math;
const INK = [[1, .16, .62], [.12, .8, 1], [.5, .22, 1], [1, .6, .1], [.6, 1, .16], [1, .3, .16]];

export function createFx(G) {
  const { T, scene } = G, made = new Map(); let live = null, t = 0, beat = null, last = -1;
  const glow = () => new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide });

  function club() {
    const g = new T.Group(), tile = new T.PlaneGeometry(.84, .84).rotateX(-PI / 2), n = 6, s = .92, floorTiles = new T.InstancedMesh(tile, glow(), n * n), m = new T.Matrix4(), c = new T.Color();
    for (let i = 0; i < n * n; i++) { floorTiles.setMatrixAt(i, m.makeTranslation(.7 + (i % n - 2.5) * s, .072, -6.4 + (floor(i / n) - 2.5) * s)); floorTiles.setColorAt(i, c.setRGB(0, 0, 0)); }
    const dots = new T.InstancedMesh(new T.PlaneGeometry(.13, .13), glow(), 84), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), at = new T.Vector3(); for (let i = 0; i < 84; i++) dots.setColorAt(i, c.setRGB(...INK[i % 6]).multiplyScalar(.8));
    const cone = new T.CylinderGeometry(.05, .62, 3.2, 14, 1, true).translate(0, -1.6, 0), fade = new Float32Array(cone.attributes.position.count * 3); for (let i = 0; i < fade.length / 3; i++) fade.fill(Math.pow(Math.max(0, cone.attributes.position.getY(i) + 3.2) / 3.2, 1.6) * .16, i * 3, i * 3 + 3); cone.setAttribute('color', new T.BufferAttribute(fade, 3));
    const beams = INK.slice(0, 4).map((k, i) => { const mt = glow(); mt.vertexColors = true; mt.color.setRGB(...k); const b = new T.Mesh(cone, mt); b.position.set(.7 + (i % 2 ? 2.3 : -2.3), 3.36, i < 2 ? -4.4 : -8.6); g.add(b); return b; });
    for (const o of [floorTiles, dots, ...beams]) o.frustumCulled = false; g.add(floorTiles, dots);
    return { g, tick(dt, b) {
      const k = floor(b), f = 1 - (b - k), mode = floor(k / 8) % 4; for (let i = 0; i < n * n; i++) { const x = i % n, z = floor(i / n), on = mode === 0 ? (x + z + k) % 2 : mode === 1 ? floor(Math.max(abs(x - 2.5), abs(z - 2.5))) === k % 3 : mode === 2 ? (x + k) % 3 === 0 : (x * 7 + z * 13 + k * 5) % 4 === 0, v = on ? .12 + .5 * f : 0, p = INK[(k + x + z * 2) % 6]; floorTiles.setColorAt(i, c.setRGB(p[0] * v, p[1] * v, p[2] * v)); } floorTiles.instanceColor.needsUpdate = true;
      for (let i = 0; i < 84; i++) { const a = i * 2.39996 + t * (G.reduced ? .05 : .32), u = 1 - 2 * ((i * 37 % 84) + .5) / 84, h = Math.sqrt(1 - u * u), dx = cos(a) * h, dz = sin(a) * h, px = .7, py = 2.95, pz = -6.4; let d = 99, w = 0; for (const [v, o, lo, hi, id] of [[dx, px, -4.785, 4.785, 0], [u, py, .02, 3.68, 1], [dz, pz, -12.98, -.02, 2]]) { const r = v > 0 ? (hi - o) / v : v < 0 ? (lo - o) / v : 99; if (r < d) { d = r; w = id; } } at.set(px + dx * d, py + u * d, pz + dz * d); m.compose(at, q.setFromEuler(w === 0 ? e.set(0, PI / 2, 0) : w === 1 ? e.set(PI / 2, 0, 0) : e.set(0, 0, 0)), one); dots.setMatrixAt(i, m); } dots.instanceMatrix.needsUpdate = true;
      beams.forEach((o, i) => { const w = b * .4 + i * 1.6; o.rotation.set(sin(w) * .5, 0, cos(w * .8) * .5); o.visible = !G.reduced; });
    } };
  }
  function lab() {
    const g = new T.Group(), N = 7, J = 7, pos = new Float32Array(N * J * 6), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); const mat = new T.LineBasicMaterial({ color: 0xbfe2ff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }), arcs = new T.LineSegments(geo, mat), halo = new T.Mesh(new T.SphereGeometry(.52, 14, 10), glow()); halo.material.color.setRGB(.05, .09, .16); halo.position.set(1.9, 1.88, -5.6); arcs.frustumCulled = false; g.add(arcs, halo); let wait = 0;
    return { g, tick(dt) { if ((wait -= dt) > 0) return; wait = G.reduced ? .5 : .05 + random() * .06; let o = 0; for (let i = 0; i < N; i++) { const a = i / N * 6.28 + random() * .9, up = random() * .8 - .1, far = .35 + random() * .65; let p = [1.9 + cos(a) * .37, 1.86, -5.6 + sin(a) * .37]; for (let j = 1; j <= J; j++) { const r = .37 + far * j / J, w = a + (random() - .5) * .34, n = [1.9 + cos(w) * r, 1.86 + up * j / J * .7 + (random() - .5) * .12, -5.6 + sin(w) * r]; pos.set([...p, ...n], o); o += 6; p = n; } } geo.attributes.position.needsUpdate = true; mat.opacity = .55 + random() * .45; halo.scale.setScalar(.9 + random() * .3); } };
  }
  function pot() {
    const g = new T.Group(), c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#ffffffff'); r.addColorStop(1, '#ffffff00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); const map = new T.CanvasTexture(c), puffs = Array.from({ length: 5 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, color: 0xfff4e4 })); s.userData.p = i / 5; g.add(s); return s; });
    return { g, tick(dt) { for (const s of puffs) { const p = s.userData.p = (s.userData.p + dt * .28) % 1; s.position.set(-1.44 + sin(p * 5 + s.id) * .05, 1.26 + p * .55, -6.9 + p * .05); s.scale.setScalar(.12 + p * .3); s.material.opacity = sin(p * PI) * .2; } } };
  }
  function smoke(list, col) {
    const g = new T.Group(), c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, '#ffffffff'); r.addColorStop(.5, '#ffffff55'); r.addColorStop(1, '#ffffff00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); const map = new T.CanvasTexture(c), puffs = [];
    for (const [px, y, z, n, rise, size, dim, pace] of list) for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, color: col, fog: false })); s.userData = { p: i / n, px, y, z, rise, size, dim, pace, k: i * 2.4 }; g.add(s); puffs.push(s); }
    return { g, tick(dt) { for (const s of puffs) { const u = s.userData, p = u.p = (u.p + dt * u.pace) % 1; s.position.set(u.px + sin(p * 5 + u.k) * u.size * .35, u.y + p * u.rise, u.z + cos(p * 4 + u.k) * u.size * .35); s.scale.setScalar(u.size * (.35 + p * .9)); s.material.opacity = sin(p * PI) * u.dim; } } };
  }
  const parlour = () => smoke([[1.85, -1.95, -12.3, 4, .9, .3, .2, .13], [-1.12, -2.07, -12.85, 4, .9, .28, .2, .12], [-.6, -1.55, -13.74, 3, .7, .24, .18, .14], [.4, -1.0, -10.4, 3, .35, 2.4, .05, .03], [-1.4, -.95, -12.4, 3, .3, 2.6, .05, .025], [1.6, -1.05, -12.8, 3, .35, 2.4, .06, .03]], 0xe8d8c0);
  const steam = () => smoke([[-2.3, 1.05, -8.98, 3, .8, .4, .22, .3], [-1.1, 1.05, -8.98, 3, .8, .4, .22, .27], [.1, 1.05, -8.98, 3, .8, .4, .22, .33]], 0xffffff);
  const KIND = { club, prof: lab, nana: pot, sigari: parlour, giacomos: steam };
  return {
    on(id, room) { this.off(); const make = KIND[id]; if (!make || !room) return; let f = made.get(id); if (!f) { f = make(); f.g.name = 'Place effects'; f.g.userData.indoors = true; made.set(id, f); } f.g.position.copy(room.position); f.g.rotation.copy(room.rotation); f.g.visible = true; scene.add(f.g); live = f; },
    off() { if (live) scene.remove(live.g); live = null; beat = null; }, beat(b) { beat = b; last = t; },
    tick(dt) { if (!live) return; t += dt; live.tick(dt, beat !== null && t - last < .5 ? beat : t * 2.05); },
  };
}

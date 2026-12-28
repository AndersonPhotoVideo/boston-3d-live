// A loop of Back Bay streets. Same corners the simulator uses for its route.
// Start line, then three checkpoints, then the start line again. Best lap stays in localStorage.

const CORNERS = [
  ['Dartmouth Street', 'Beacon Street'],
  ['Dartmouth Street', 'Boylston Street'],
  ['Clarendon Street', 'Boylston Street'],
  ['Clarendon Street', 'Beacon Street'],
];
const KEY = 'gt3bestlap';

export function createRace(THREE, scene, getCity) {
  const group = new THREE.Group();
  group.name = 'Drive race';
  group.visible = false;
  scene.add(group);
  const gates = [];
  let built = null;
  let next = 0, running = false, t0 = 0, lastLap = 0;
  let best = Number(localStorage.getItem(KEY)) || 0;
  const hot = [false, false, false, false];

  function clear() {
    for (const o of [...group.children]) {
      o.geometry?.dispose();
      for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose?.(); }
      group.remove(o);
    }
    gates.length = 0;
    built = null;
  }
  function checker() {
    const c = document.createElement('canvas');
    c.width = c.height = 8;
    const g = c.getContext('2d');
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      g.fillStyle = (x + y) % 2 ? '#f6d597' : '#142328';
      g.fillRect(x * 4, y * 4, 4, 4);
    }
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(10, 2);
    return t;
  }
  function rebuild() {
    clear();
    const city = getCity();
    if (!city || !city.one && city.key !== 'backbay') { group.visible = false; return false; }
    const world = city.world;
    const pts = CORNERS.map(([a, b]) => world.junctionOf(a, b)).filter(Boolean);
    if (pts.length !== 4) { group.visible = false; return false; }
    const yOf = (x, z) => city.height(x, z) + world.pavementY(x, z) + 0.05;
    const tex = checker();
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4];
      const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
      const nx = dx / len, nz = dz / len;
      const lx = -nz, lz = nx;
      const half = 16;
      gates.push({ x: a.x, z: a.z, nx, nz, lx, lz, half, i });
      const y = yOf(a.x, a.z);
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(half * 2, 1.4).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ map: i ? null : tex, color: i ? 0xf6d597 : 0xffffff, transparent: true, opacity: i ? 0.85 : 1, depthWrite: false }),
      );
      line.position.set(a.x, y, a.z);
      line.rotation.y = Math.atan2(-lz, lx);
      group.add(line);
      const postMat = new THREE.MeshStandardMaterial({ color: i ? 0xf6d597 : 0xfffaf1, roughness: 0.45, emissive: i ? 0x3a2a10 : 0x222018, emissiveIntensity: 0.4 });
      for (const s of [1, -1]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), postMat);
        post.position.set(a.x + lx * half * s, y + 1.15, a.z + lz * half * s);
        group.add(post);
      }
    }
    built = world;
    group.visible = true;
    return true;
  }
  function crossed(g, x0, z0, x1, z1) {
    const s0 = (x0 - g.x) * g.nx + (z0 - g.z) * g.nz;
    const s1 = (x1 - g.x) * g.nx + (z1 - g.z) * g.nz;
    if (!(s0 < 0 && s1 >= 0)) return false;
    const t = s0 / (s0 - s1 || 1);
    const cx = x0 + (x1 - x0) * t, cz = z0 + (z1 - z0) * t;
    const lat = Math.abs((cx - g.x) * g.lx + (cz - g.z) * g.lz);
    return lat < g.half;
  }
  function finish() {
    lastLap = performance.now() - t0;
    if (!best || lastLap < best) {
      best = lastLap;
      localStorage.setItem(KEY, String(best));
    }
  }
  function hit(i) {
    if (i !== next) return;
    if (i === 0) {
      if (running) finish();
      running = true;
      t0 = performance.now();
      next = 1;
      return;
    }
    next = i + 1;
    if (next >= gates.length) next = 0;
  }
  function update(car, x0, z0) {
    const city = getCity();
    if (!city || (city.one ? city.world.district(car.x, car.z) : city.key) !== 'backbay') { group.visible = false; return; }
    if (built !== city.world) rebuild();
    if (!gates.length) return;
    group.visible = true;
    const speed = Math.hypot(car.x - x0, car.z - z0);
    if (speed < 0.02) return;
    for (let i = 0; i < gates.length; i++) {
      const g = gates[i];
      const dist = Math.hypot(car.x - g.x, car.z - g.z);
      if (dist > 18) hot[i] = false;
      if (i !== next) continue;
      const forward = (car.x - x0) * g.nx + (car.z - z0) * g.nz;
      if (forward <= 0) continue;
      if (crossed(g, x0, z0, car.x, car.z) || (!hot[i] && dist < 8)) {
        hot[i] = true;
        hit(i);
      }
    }
  }
  function info() {
    return {
      ready: gates.length === 4,
      running, next, lastLap, best,
      time: running ? performance.now() - t0 : 0,
      gates: gates.map(g => ({ x: g.x, z: g.z, nx: g.nx, nz: g.nz })),
    };
  }
  return { rebuild, update, info, hide() { group.visible = false; }, dispose: clear };
}

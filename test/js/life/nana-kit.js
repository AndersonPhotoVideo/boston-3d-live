const WOOD = 0x5a3118, RUBBER = 0x1b1a1a, BRASS = 0xd8b04a, WINE = 0x7d1626, STRAP = 0x4a0d18;

export function createNanaKit(T, bones, at, group) {
  const mat = (c, rough = .55, metal = 0) => new T.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal }), add = (to, geo, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.receiveShadow = true; to.add(q); return q; };
  const cane = new T.Group(), wood = mat(WOOD, .4), brass = mat(BRASS, .3, .2), bag = new T.Group(), wine = mat(WINE, .42), strap = mat(STRAP, .5);
  const hook = new T.CatmullRomCurve3([[0, -.055, .004], [0, -.02, -.004], [0, .025, -.004], [0, .062, .010]].map(p => new T.Vector3(p[1] === undefined ? 0 : p[2], p[1], 0)));
  add(cane, new T.TubeGeometry(hook, 14, .0135, 9), wood); for (const y of [-.055, .062]) add(cane, new T.SphereGeometry(.0138, 9, 7), wood, y > 0 ? .010 : .004, y, 0);
  add(cane, new T.CylinderGeometry(.0105, .0085, .665, 10), wood, -.345, 0, 0).rotation.z = -Math.PI / 2; add(cane, new T.CylinderGeometry(.0125, .0125, .022, 10), brass, -.03, 0, 0).rotation.z = Math.PI / 2; add(cane, new T.CylinderGeometry(.0135, .0155, .035, 10), mat(RUBBER, .9), -.683, 0, 0).rotation.z = -Math.PI / 2;
  cane.position.set(-.085, -.004, .028); bones[at.RightHand].add(cane);
  const body = new T.CapsuleGeometry(.058, .115, 6, 14); body.rotateZ(Math.PI / 2); add(bag, body, wine, 0, -.215, 0).scale.set(1, 1, .72); const low = body.clone(); add(bag, low, wine, 0, -.255, 0).scale.set(1.08, .9, .84); add(bag, new T.BoxGeometry(.165, .013, .022), brass, 0, -.158, 0); add(bag, new T.SphereGeometry(.011, 8, 6), brass, 0, -.145, 0);
  for (const z of [-.012, .012]) add(bag, new T.TubeGeometry(new T.CatmullRomCurve3([[-.068, -.16, z], [-.058, -.06, z], [-.03, -.004, z], [0, .008, z], [.03, -.004, z], [.058, -.06, z], [.068, -.16, z]].map(p => new T.Vector3(...p))), 20, .0062, 7), strap);
  group.add(bag);
  const E = bones[at.LeftForeArm].position, H = bones[at.LeftHand].position; let sway = 0, last = 0;
  return (on, dt) => {
    cane.visible = bag.visible = on; if (!on) return;
    const dx = H.x - E.x, dy = H.y - E.y, dz = H.z - E.z, l = Math.hypot(dx, dy, dz) || 1, flat = Math.hypot(dx, dz) / l, k = .16 + .20 * flat * flat, yaw = flat > .15 ? Math.atan2(dx, dz) : last; last = yaw;
    const x = E.x + dx * k, y = E.y + dy * k + .046, z = E.z + dz * k; sway += ((z - bag.position.z) * -5 - sway) * Math.min(1, dt * 6); bag.position.set(x, y, z); bag.rotation.set(Math.max(-.3, Math.min(.3, sway)), yaw, 0, 'YXZ');
  };
}

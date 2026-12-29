// Compact each instanced draw into a visible prefix. The padded frustum covers
// movement between refreshes and keeps local off-camera shadow casters alive.
export function streetView(THREE, mobile) {
  const frustum = new THREE.Frustum(), vp = new THREE.Matrix4(), sphere = new THREE.Sphere();
  const direction = new THREE.Vector3(), last = new THREE.Vector3(), sun = new THREE.Vector3(), into = new THREE.Matrix4(), tip = new THREE.Vector3();
  let x = Infinity, z = Infinity, y = Infinity, overhead, fov, aspect, clipping;
  function refresh(px, pz, force, overview, camera) {
    const py = camera ? camera.position.y : 0;
    const step = overview ? 10 : 2.5;
    if (camera) camera.getWorldDirection(direction);
    if (!force && overview === overhead && !!camera === clipping &&
        Math.abs(py - y) < step && (px - x) ** 2 + (pz - z) ** 2 < step * step &&
        (!camera || (direction.dot(last) > 0.997 && camera.fov === fov && camera.aspect === aspect))) return false;
    x = px; z = pz; y = py; overhead = overview; clipping = !!camera;
    if (camera) {
      fov = camera.fov; aspect = camera.aspect; last.copy(direction);
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(vp);
    }
    return true;
  }
  const local = mobile ? 28 * 28 : 40 * 40, wide = mobile ? 280 * 280 : 420 * 420;
  function visible(it, d2, radius) {
    if (!clipping || d2 < local) return true;
    sphere.center.set(it.x, it.y ?? radius / 2, it.z);
    sphere.radius = radius + (overhead ? 18 : 5) + Math.sqrt(d2 + y * y) * 0.09;
    return frustum.intersectsSphere(sphere);
  }
  const face = (dir, group) => sun.copy(dir).transformDirection(into.copy(group.matrixWorld).invert());
  function shades(it, d2, tall, crown) {
    if (overhead || d2 > wide || sun.y < .02) return false;
    const drop = Math.min(tall / sun.y, 160), pad = crown + 3 + Math.sqrt(d2) * .05, y = it.y + tall;
    sphere.center.set(it.x, y, it.z);
    tip.set(it.x - sun.x * drop, y - sun.y * drop, it.z - sun.z * drop);
    return frustum.planes.every(p => Math.max(p.distanceToPoint(sphere.center), p.distanceToPoint(tip)) > -pad);
  }
  return { refresh, visible, face, shades };
}

export function uploadPrefix(attribute, count) {
  if (!count) return;
  attribute.clearUpdateRanges();
  attribute.addUpdateRange(0, count * attribute.itemSize);
  attribute.needsUpdate = true;
}

export function uploadInstances(mesh) {
  mesh.visible = mesh.count > 0;
  if (!mesh.visible) return;
  uploadPrefix(mesh.instanceMatrix, mesh.count);
  if (mesh.instanceColor) uploadPrefix(mesh.instanceColor, mesh.count);
}

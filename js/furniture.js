// Compact each instanced draw into a visible prefix. The padded frustum covers
// movement between refreshes and keeps local off-camera shadow casters alive.
export function streetView(THREE, mobile) {
  const frustum = new THREE.Frustum(), vp = new THREE.Matrix4(), sphere = new THREE.Sphere();
  const direction = new THREE.Vector3(), last = new THREE.Vector3();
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
  const local = mobile ? 28 * 28 : 40 * 40;
  function visible(it, d2, radius) {
    if (!clipping || d2 < local) return true;
    sphere.center.set(it.x, it.y ?? radius / 2, it.z);
    sphere.radius = radius + (overhead ? 18 : 5) + Math.sqrt(d2 + y * y) * 0.09;
    return frustum.intersectsSphere(sphere);
  }
  return { refresh, visible };
}

export function uploadInstances(mesh) {
  mesh.visible = mesh.count > 0;
  if (!mesh.visible) return;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

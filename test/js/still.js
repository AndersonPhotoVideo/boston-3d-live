import * as T from 'three';

const { add, updateMatrixWorld: place } = T.Object3D.prototype, here = new T.Matrix4(), roots = new WeakMap();
T.Object3D.prototype.add = function (...list) {
  add.apply(this, list);
  for (let o = this; o; o = o.parent) { const r = roots.get(o); if (r) r.stale = true; }
  return this;
};
export function still(root) {
  if (roots.has(root)) return root;
  const r = { stale: true, at: new T.Matrix4() };
  roots.set(root, r);
  root.updateMatrixWorld = function () {
    if (this.matrixAutoUpdate) this.updateMatrix();
    if (this.parent) here.multiplyMatrices(this.parent.matrixWorld, this.matrix); else here.copy(this.matrix);
    if (!r.stale && here.equals(r.at)) return;
    r.stale = false; r.at.copy(here);
    place.call(this, true);
  };
  return root;
}

export function fixed(mesh) {
  const g = mesh.geometry;
  if (!g.boundingSphere) g.computeBoundingSphere();
  mesh.updateMatrix();
  mesh.matrixAutoUpdate = false;
  mesh.fixedSphere = g.boundingSphere.clone();
  mesh.updateMatrixWorld = function (force) {
    place.call(this, force);
    this.fixedSphere.copy(g.boundingSphere).applyMatrix4(this.matrixWorld);
  };
  return mesh;
}

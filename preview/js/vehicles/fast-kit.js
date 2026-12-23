// Shared wheel, lamp and plate parts for the fast cars.
// Frame matches js/car.js: +Z forward, +Y up, origin on the ground under the centre of gravity.
// The body itself is a CC0 mesh (see glb-body.js), not a loft of boxes.
import * as BGU from '../../vendor/BufferGeometryUtils.js';

export function createKit(THREE, { paint, rim }) {
  const M = {
    paint: new THREE.MeshPhysicalMaterial({ color: paint, metalness: 0.2, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x14202c, metalness: 0.05, roughness: 0.08, envMapIntensity: 1.2 }),
    black: new THREE.MeshStandardMaterial({ color: 0x141516, roughness: 0.62, metalness: 0.15 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xc8c9cc, roughness: 0.28, metalness: 0.9 }),
    tyre: new THREE.MeshStandardMaterial({ color: 0x1a1a1b, roughness: 0.9 }),
    rim: new THREE.MeshStandardMaterial({ color: rim, roughness: 0.38, metalness: 0.82 }),
    tail: new THREE.MeshStandardMaterial({ color: 0x2a0404, emissive: 0xc01010, emissiveIntensity: 1.2, roughness: 0.25 }),
    head: new THREE.MeshPhysicalMaterial({ color: 0xe7eef6, emissive: 0xfff6e4, emissiveIntensity: 0.7, roughness: 0.08 }),
    fog: new THREE.MeshStandardMaterial({ color: 0xfff1cc, emissive: 0xffe2a0, emissiveIntensity: 0.4, roughness: 0.3 }),
  };
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  function add(geo, mat, parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    (parent || body).add(mesh);
    return mesh;
  }
  function box(w, h, d, x, y, z, mat = M.paint, rx = 0, ry = 0, rz = 0) {
    return add(new THREE.BoxGeometry(w, h, d), mat, body, x, y, z, rx, ry, rz);
  }

  // Low-profile tyre and a multi-spoke face that sits outside the sidewall.
  function wheel(R, width, side, spokes) {
    const steer = new THREE.Group(), spin = new THREE.Group();
    steer.add(spin);
    const hw = width / 2;
    const bead = R * 0.70;
    const prof = [
      [bead, -hw * 0.72], [R * 0.86, -hw * 0.95], [R, -hw * 0.42],
      [R, hw * 0.42], [R * 0.86, hw * 0.95], [bead, hw * 0.72],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    add(new THREE.LatheGeometry(prof, 18).rotateZ(Math.PI / 2), M.tyre, spin, 0, 0, 0);
    const rimR = bead * 0.98;
    const face = side * hw * 0.62;
    add(new THREE.CylinderGeometry(rimR * 0.98, rimR * 0.9, hw * 0.55, 16).rotateZ(Math.PI / 2), M.rim, spin, side * hw * 0.2, 0, 0);
    for (let k = 0; k < spokes; k++) {
      const ang = (k / spokes) * Math.PI * 2;
      const spoke = add(new THREE.BoxGeometry(0.022, rimR * 0.92, 0.016), M.rim, spin, face, Math.cos(ang) * rimR * 0.46, Math.sin(ang) * rimR * 0.46);
      spoke.rotation.x = ang;
    }
    add(new THREE.CylinderGeometry(rimR * 0.16, rimR * 0.16, 0.03, 10).rotateZ(Math.PI / 2), M.rim, spin, face + side * 0.008, 0, 0);
    add(new THREE.TorusGeometry(rimR, 0.01, 5, 18).rotateY(Math.PI / 2), M.rim, spin, face, 0, 0);
    steer.traverse(m => { if (m.isMesh) m.castShadow = true; });
    return { steer, spin, r: R };
  }

  function plate(text, x, y, z, rear) {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 256;
    const g = cv.getContext('2d');
    g.fillStyle = '#f3f1ea'; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#222'; g.lineWidth = 14; g.strokeRect(10, 10, 492, 236);
    g.fillStyle = '#1b1b1b'; g.textAlign = 'center';
    g.font = 'bold 150px Arial, sans-serif'; g.fillText(text, 256, 180);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.05 });
    const mesh = add(new THREE.PlaneGeometry(0.30, 0.15), mat, body, x, y, z, 0, rear ? Math.PI : 0, 0);
    mesh.castShadow = false;
  }

  function shadow(length, width) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const g = cv.getContext('2d');
    const grd = g.createRadialGradient(32, 32, 6, 32, 32, 32);
    grd.addColorStop(0, 'rgba(0,0,0,1)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    const mesh = add(new THREE.PlaneGeometry(width, length).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.4, depthWrite: false }),
      group, 0, 0.02, 0);
    mesh.castShadow = false;
  }

  function eye(x, y, z) {
    const o = new THREE.Object3D();
    o.name = 'cockpitEye';
    o.position.set(x, y, z);
    body.add(o);
  }
  function placeWheels(wheels) {
    for (const w of wheels) group.add(w.steer);
  }
  function seal(wheels) {
    mergeSame(body);
    for (const w of wheels) mergeSame(w.spin);
    group.userData.body = body;
    group.userData.wheels = wheels;
    group.userData.tailMat = M.tail;
    group.userData.materials = M;
    let tris = 0;
    group.traverse(o => {
      if (!o.isMesh) return;
      const g = o.geometry;
      tris += g.index ? g.index.count / 3 : g.attributes.position.count / 3;
    });
    group.userData.tris = tris | 0;
    return group;
  }
  function mergeSame(parent) {
    const by = new Map();
    for (const m of [...parent.children]) if (m.isMesh && !m.children.length) (by.get(m.material) || by.set(m.material, []).get(m.material)).push(m);
    for (const [mat, list] of by) {
      if (list.length < 2) continue;
      const uv = list.every(m => m.geometry.attributes.uv);
      const geos = list.map(m => {
        m.updateMatrix();
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(uv && k === 'uv')) g.deleteAttribute(k);
        return g.applyMatrix4(m.matrix);
      });
      const merged = new THREE.Mesh(BGU.mergeGeometries(geos), mat);
      merged.castShadow = list.some(m => m.castShadow);
      for (const m of list) parent.remove(m);
      parent.add(merged);
    }
  }
  return { M, body, group, box, wheel, plate, shadow, eye, placeWheels, seal, add };
}

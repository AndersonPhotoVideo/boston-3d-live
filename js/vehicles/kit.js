import { GLTFLoader } from '../../vendor/three-addons/loaders/GLTFLoader.js';

// Loads the CC0 car shells and pulls their wheel nodes out so the drive code can steer and spin them.
// build(THREE) still receives the page's own three build.

export function cityMaterials(THREE, colors) {
  const paint = (color, rough = 0.32) => new THREE.MeshPhysicalMaterial({
    color, metalness: 0.04, roughness: rough, clearcoat: 1, clearcoatRoughness: 0.07,
  });
  return {
    paint: paint(colors.paint),
    roof: paint(colors.roof == null ? colors.paint : colors.roof, 0.28),
    cell: new THREE.MeshStandardMaterial({ color: colors.cell, roughness: 0.42, metalness: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0c1218, metalness: 0, roughness: 0.05, envMapIntensity: 1.3 }),
    black: new THREE.MeshStandardMaterial({ color: 0x141618, roughness: 0.62, metalness: 0.12 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xd8dbe0, roughness: 0.2, metalness: 1 }),
    tyre: new THREE.MeshStandardMaterial({ color: 0x1a1a1b, roughness: 0.9 }),
    rim: new THREE.MeshStandardMaterial({ color: colors.rim == null ? 0xc5c8cc : colors.rim, roughness: 0.32, metalness: 0.82 }),
    head: new THREE.MeshPhysicalMaterial({ color: 0xf4f7fa, emissive: 0xfff6e4, emissiveIntensity: 0.85, roughness: 0.06 }),
    tail: new THREE.MeshStandardMaterial({ color: 0x2a0608, emissive: 0xd01018, emissiveIntensity: 1.35, roughness: 0.28 }),
    amber: new THREE.MeshStandardMaterial({ color: 0x5a3208, emissive: 0xff9a22, emissiveIntensity: 0.7, roughness: 0.35 }),
  };
}

export function add(THREE, parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// side: +1 left, -1 right. The axle is local X, so session/drive spin with rotation.x and steer with rotation.y.
export function makeWheel(THREE, M, R, width, side, spokes) {
  const steer = new THREE.Group();
  const spin = new THREE.Group();
  steer.add(spin);
  const Rrim = R * 0.66;
  const prof = [
    [Rrim, -width / 2],
    [R - 0.018, -width / 2 - 0.004],
    [R, -width / 2 + 0.02],
    [R, width / 2 - 0.02],
    [R - 0.018, width / 2 + 0.004],
    [Rrim, width / 2],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  spin.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 18).rotateZ(Math.PI / 2), M.tyre));
  spin.add(new THREE.Mesh(new THREE.CylinderGeometry(Rrim * 0.98, Rrim * 0.98, width * 0.82, 16, 1, true).rotateZ(Math.PI / 2), M.rim));
  const face = side * width * 0.34;
  const spokeGeo = new THREE.BoxGeometry(0.018, Rrim * 0.72, 0.016);
  for (let k = 0; k < spokes; k++) {
    const a = (k / spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(spokeGeo, M.rim);
    sp.position.set(face, Math.cos(a) * Rrim * 0.4, Math.sin(a) * Rrim * 0.4);
    sp.rotation.x = a;
    spin.add(sp);
  }
  const capR = spokes <= 5 ? 0.09 : 0.042;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(capR, capR, 0.028, 12).rotateZ(Math.PI / 2), spokes <= 5 ? M.cell : M.rim);
  cap.position.x = face + side * 0.008;
  spin.add(cap);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(Rrim * 0.98, 0.009, 5, 16).rotateY(Math.PI / 2), M.rim);
  lip.position.x = face + side * 0.01;
  spin.add(lip);
  steer.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { steer, spin, r: R };
}

function mergeBuffer(THREE, geos) {
  let count = 0;
  for (const g of geos) count += g.attributes.position.count;
  const pos = new Float32Array(count * 3);
  const norm = new Float32Array(count * 3);
  let offset = 0;
  for (const g of geos) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    pos.set(p.array.subarray(0, p.count * 3), offset);
    if (n) norm.set(n.array.subarray(0, n.count * 3), offset);
    offset += p.count * 3;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  return geo;
}

// One draw call per material, in the parent group's frame. Same idea as js/car.js.
export function mergeSame(THREE, parent) {
  const by = new Map();
  for (const m of [...parent.children]) {
    if (!m.isMesh || m.children.length) continue;
    const list = by.get(m.material) || [];
    list.push(m);
    by.set(m.material, list);
  }
  for (const [mat, list] of by) {
    if (list.length < 2) continue;
    const geos = list.map(m => {
      m.updateMatrix();
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      return g.applyMatrix4(m.matrix);
    });
    const merged = new THREE.Mesh(mergeBuffer(THREE, geos), mat);
    merged.castShadow = list.some(m => m.castShadow);
    merged.receiveShadow = true;
    const gone = new Set();
    for (const m of list) {
      parent.remove(m);
      if (!gone.has(m.geometry)) { gone.add(m.geometry); m.geometry.dispose(); }
    }
    for (const g of geos) g.dispose();
    parent.add(merged);
  }
}

// Boston plate with a parody name. No manufacturer marks.
export function plate(THREE, text) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = '#f4f3ee';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#9a1b22';
  g.lineWidth = 10;
  g.strokeRect(12, 12, 488, 232);
  g.fillStyle = '#9a1b22';
  g.textAlign = 'center';
  g.font = 'italic bold 40px Georgia, serif';
  g.fillText('Massachusetts', 256, 62);
  g.font = 'bold 92px Arial, sans-serif';
  g.fillText(text, 256, 176);
  g.font = 'italic 24px Georgia, serif';
  g.fillText('The Spirit of America', 256, 226);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.05 });
  return { mat, plane: (yaw) => new THREE.PlaneGeometry(0.26, 0.13).rotateY(yaw) };
}

export function contactShadow(THREE, width, length) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 6, 32, 32, 32);
  grd.addColorStop(0, 'rgba(0,0,0,0.9)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.5, depthWrite: false }),
  );
  mesh.position.y = 0.015;
  mesh.castShadow = false;
  return mesh;
}

function loadScene(url) {
  const loader = new GLTFLoader();
  return new Promise((resolve, reject) => {
    loader.load(url, gltf => resolve(gltf.scene), undefined, reject);
  });
}

// The Kenney cars keep their own wheel nodes. Pull those out so the drive code can steer and spin them,
// and sit the shell on the road with the front axle at axleFront (metres ahead of the centre of gravity).
export async function assembleCar(THREE, url, axleFront, scale, dress) {
  const scene = await loadScene(url);
  scene.scale.setScalar(scale);
  scene.updateMatrixWorld(true);
  const front = scene.getObjectByName('wheel-front-left');
  const frontZ = front.getWorldPosition(new THREE.Vector3()).z;
  const ground = new THREE.Box3().setFromObject(scene);
  scene.position.y -= ground.min.y;
  scene.position.x -= (ground.min.x + ground.max.x) / 2;
  scene.position.z += axleFront - frontZ;
  scene.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3());

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  body.add(scene);

  const names = ['wheel-front-left', 'wheel-front-right', 'wheel-back-left', 'wheel-back-right'];
  const wheels = [];
  for (const name of names) {
    const node = scene.getObjectByName(name);
    const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3();
    node.updateWorldMatrix(true, false);
    node.matrixWorld.decompose(pos, quat, scl);
    node.parent.remove(node);
    node.position.set(0, 0, 0);
    node.quaternion.copy(quat);
    node.scale.copy(scl);
    const spin = new THREE.Group(), steer = new THREE.Group();
    steer.add(spin);
    spin.add(node);
    steer.position.copy(pos);
    root.add(steer);
    node.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    wheels.push({ steer, spin, r: pos.y, front: name.includes('front') });
  }
  scene.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    const mats = [].concat(o.material);
    for (const m of mats) {
      if (!m) continue;
      m.side = THREE.DoubleSide;
      if (m.map) { m.map.colorSpace = THREE.SRGBColorSpace; m.map.needsUpdate = true; }
      m.roughness = m.roughness == null ? 0.55 : m.roughness;
    }
  });
  const paint = scene.getObjectByName('body')?.material || new THREE.MeshStandardMaterial({ color: 0xdddddd });
  if (paint) paint.name = 'paint';
  const head = new THREE.MeshPhysicalMaterial({ color: 0xf4f7fa, emissive: 0xfff6e0, emissiveIntensity: 0.9, roughness: 0.08 });
  const tail = new THREE.MeshStandardMaterial({ color: 0x2a0608, emissive: 0xd01018, emissiveIntensity: 1.4, roughness: 0.3 });
  const black = new THREE.MeshStandardMaterial({ color: 0x141618, roughness: 0.55, metalness: 0.2 });
  const roof = new THREE.MeshPhysicalMaterial({ color: 0xf3f5f7, roughness: 0.28, metalness: 0.04, clearcoat: 1, clearcoatRoughness: 0.08 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd8dbe0, roughness: 0.22, metalness: 1 });
  const M = { paint, head, tail, black, roof, chrome };
  const box = new THREE.Box3().setFromObject(body);
  if (dress) dress(THREE, body, box, M);
  const shadow = contactShadow(THREE, Math.max(1.4, size.x * 1.15), Math.max(2.2, (box.max.z - box.min.z) * 1.05));
  shadow.position.z = (box.min.z + box.max.z) / 2;
  root.add(shadow);
  return finish(THREE, root, body, wheels, M, {
    lamps: [
      { x: size.x * 0.22, y: size.y * 0.42, z: box.max.z - 0.05, aimZ: box.max.z + 16 },
      { x: -size.x * 0.22, y: size.y * 0.42, z: box.max.z - 0.05, aimZ: box.max.z + 16 },
    ],
    hood: { x: 0, y: box.max.y * 0.72, z: box.max.z * 0.45 },
  });
}

export function finish(THREE, group, body, wheels, materials, extra) {
  mergeSame(THREE, body);
  for (const w of wheels) mergeSame(THREE, w.spin);
  group.userData.body = body;
  group.userData.wheels = wheels;
  group.userData.materials = materials;
  Object.assign(group.userData, extra);
  return group;
}

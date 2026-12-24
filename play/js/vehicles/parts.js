// Small mesh helpers for the two-wheelers. Low segment counts; static parts share a material
// and get merged so a phone is not drawing a part per tube.

let _T = null;
export function useThree(THREE) { _T = THREE; }

export function std(THREE, opts) {
  return new THREE.MeshStandardMaterial(opts);
}

export function gloss(THREE, color) {
  return new THREE.MeshPhysicalMaterial({
    color, metalness: 0.04, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12,
  });
}

export function add(parent, geo, mat, x, y, z, rx, ry, rz) {
  const m = new _T.Mesh(geo, mat);
  m.position.set(x || 0, y || 0, z || 0);
  if (rx) m.rotation.x = rx;
  if (ry) m.rotation.y = ry;
  if (rz) m.rotation.z = rz;
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function tube(THREE, parent, mat, a, b, r, seg = 10) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz) || 0.001;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg, 1), mat);
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  m.castShadow = true;
  parent.add(m);
  return m;
}

// Major radius is chosen so the rubber's outside meets R. The tyre stands in the YZ plane and rolls on X.
export function makeWheel(THREE, R, width) {
  const steer = new THREE.Group();
  const spin = new THREE.Group();
  steer.add(spin);
  const tyre = std(THREE, { color: 0x1a1a1c, roughness: 0.92 });
  const rim = std(THREE, { color: 0xc5c8cc, roughness: 0.32, metalness: 0.82 });
  const tubeR = width * 0.46;
  const major = R - tubeR;
  const tire = new THREE.Mesh(new THREE.TorusGeometry(major, tubeR, 8, 44), tyre);
  tire.rotation.y = Math.PI / 2;
  tire.castShadow = true;
  spin.add(tire);
  const spoke = new THREE.CylinderGeometry(0.0022, 0.0022, major - tubeR, 4);
  for (let i = 0; i < 24; i++) {
    const s = new THREE.Mesh(spoke, rim);
    const a = (i / 24) * Math.PI * 2, r = (major - tubeR) / 2;
    s.position.set((i % 2 - 0.5) * width * 0.3, Math.cos(a) * r, Math.sin(a) * r);
    s.rotation.x = a;
    spin.add(s);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, width * 1.1, 14).rotateZ(Math.PI / 2), rim);
  hub.castShadow = true;
  spin.add(hub);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(major - tubeR * 1.05, 0.0085, 6, 44).rotateY(Math.PI / 2), rim);
  spin.add(lip);
  mergeStatic(THREE, spin);
  return { steer, spin, r: R };
}

// Half-torus over the tyre. Arc 0..PI in XY, then yawed so it runs rear-top-front in YZ.
export function fender(THREE, parent, mat, R, y, z, span) {
  const arc = new THREE.Mesh(new THREE.TorusGeometry(R + 0.03, Math.max(0.01, span * 0.18), 6, 30, Math.PI), mat);
  arc.rotation.y = Math.PI / 2;
  arc.position.set(0, y, z);
  arc.castShadow = true;
  parent.add(arc);
  return arc;
}

export function contactShadow(THREE, group, w, len) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  grd.addColorStop(0, 'rgba(0,0,0,0.85)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, len).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.45, depthWrite: false }),
  );
  mesh.position.y = 0.015;
  mesh.userData.keep = true;
  group.add(mesh);
}

export function label(THREE, parent, text, color, x, y, z, w, h, ry) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 128;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, 256, 128);
  g.fillStyle = color;
  g.font = '700 78px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 128, 68);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  if (ry) mesh.rotation.y = ry;
  parent.add(mesh);
  return mesh;
}

export function mergeStatic(THREE, parent) {
  const by = new Map();
  for (const m of [...parent.children]) {
    if (!m.isMesh || m.userData.keep) continue;
    (by.get(m.material) || by.set(m.material, []).get(m.material)).push(m);
  }
  for (const [material, list] of by) {
    if (list.length < 2) continue;
    let count = 0;
    const parts = [];
    for (const m of list) {
      m.updateMatrix();
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
      g = g.clone();
      g.applyMatrix4(m.matrix);
      if (!g.attributes.normal) g.computeVertexNormals();
      parts.push(g);
      count += g.attributes.position.count;
    }
    const pos = new Float32Array(count * 3);
    const nor = new Float32Array(count * 3);
    let o = 0;
    for (const g of parts) {
      const p = g.attributes.position.array;
      const n = g.attributes.normal.array;
      pos.set(p, o);
      nor.set(n, o);
      o += p.length;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    for (const m of list) parent.remove(m);
    parent.add(mesh);
  }
}

// Cylinder of height 1 along Y. Caller sets scale.y to the bone length.
function bone(THREE, mat, r) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.72, 1, 12), mat);
  m.castShadow = true;
  return m;
}

function placeBone(THREE, mesh, from, to) {
  const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2];
  const len = Math.hypot(dx, dy, dz) || 0.001;
  mesh.position.set((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2);
  mesh.scale.y = len;
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
}

// Legs are solved in the sagittal plane so the feet stay on the pedals.
function poseLeg(thigh, shin, lu, ll, hip, ped) {
  let dy = ped[1] - hip[1], dz = ped[2] - hip[2];
  let d = Math.hypot(dy, dz);
  const max = lu + ll - 0.02;
  const min = Math.abs(lu - ll) + 0.02;
  if (d > max) { const s = max / d; dy *= s; dz *= s; d = max; }
  if (d < min) { const s = min / d; dy *= s; dz *= s; d = min; }
  const toPedal = Math.atan2(dz, -dy);
  const cosA = (lu * lu + d * d - ll * ll) / (2 * lu * d);
  const bend = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const thighAim = toPedal + bend;
  const theta = -thighAim;
  thigh.rotation.set(theta, 0, 0);
  const knee = [hip[0], hip[1] - lu * Math.cos(theta), hip[2] - lu * Math.sin(theta)];
  const sy = ped[1] - knee[1], sz = ped[2] - knee[2];
  const shinAim = Math.atan2(sz, -sy);
  shin.rotation.set(-shinAim - theta, 0, 0);
  return knee;
}

export function pedalingRider(THREE, parent, o) {
  useThree(THREE);
  const cloth = std(THREE, { color: o.jacket, roughness: 0.78 });
  const pants = std(THREE, { color: 0x24262b, roughness: 0.86 });
  const skin = std(THREE, { color: 0xc68642, roughness: 0.62 });
  const helmetM = std(THREE, { color: o.helmet || 0x202226, roughness: 0.4, metalness: 0.15 });
  const shoe = std(THREE, { color: 0x111111, roughness: 0.7 });
  const lu = o.lu, ll = o.ll;
  const hip = o.hip;

  const pelvis = add(parent, new THREE.SphereGeometry(0.15, 18, 12).scale(1.05, 0.72, 0.88), pants, hip[0], hip[1] + 0.01, hip[2]);
  pelvis.userData.keep = true;
  const trunk = [[0.001, -0.22], [0.12, -0.215], [0.145, -0.16], [0.138, -0.05], [0.158, 0.06], [0.168, 0.13], [0.150, 0.19], [0.095, 0.225], [0.052, 0.24], [0.048, 0.30], [0.001, 0.30]].map(p => new THREE.Vector2(...p));
  const torso = add(parent, new THREE.LatheGeometry(new THREE.SplineCurve(trunk).getPoints(26), 22).scale(1.1, 1, 0.72), cloth, hip[0], hip[1] + 0.24, hip[2] + 0.02);
  torso.userData.keep = true;
  torso.rotation.x = 0.1;
  const head = add(parent, new THREE.SphereGeometry(0.1, 20, 14).scale(0.84, 1.12, 0.98), skin, hip[0], hip[1] + 0.60, hip[2] + 0.07);
  const nose = add(parent, new THREE.SphereGeometry(0.022, 8, 6), skin, hip[0], hip[1] + 0.59, hip[2] + 0.17); nose.userData.keep = true;
  const shades = add(parent, new THREE.CylinderGeometry(0.096, 0.096, 0.032, 18, 1, true, -1.15, 2.3).scale(0.9, 1, 1), std(THREE, { color: 0x0a0b0d, roughness: 0.1, metalness: 0.4 }), hip[0], hip[1] + 0.622, hip[2] + 0.078); shades.userData.keep = true;
  head.userData.keep = true;
  const helm = add(parent, new THREE.SphereGeometry(0.118, 22, 10, 0, Math.PI * 2, 0, 1.62), helmetM, hip[0], hip[1] + 0.642, hip[2] + 0.055);
  helm.scale.set(0.95, 0.82, 1.2); helm.rotation.x = -0.12;
  for (const x of [-0.045, 0, 0.045]) { const vent = add(parent, new THREE.TorusGeometry(0.1, 0.008, 5, 18, 1.9).rotateY(Math.PI / 2).rotateX(-0.62), shoe, hip[0] + x, hip[1] + 0.648 - Math.abs(x) * 0.12, hip[2] + 0.055); vent.scale.z = 1.28; vent.userData.keep = true; }
  helm.userData.keep = true;

  function leg(x) {
    const thigh = new THREE.Group();
    thigh.position.set(x, hip[1], hip[2]);
    const tMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, lu - 0.03, 5, 14), pants);
    tMesh.position.y = -lu / 2;
    tMesh.castShadow = true;
    thigh.add(tMesh);
    const shin = new THREE.Group();
    shin.position.y = -lu;
    const sMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, ll - 0.05, 5, 12), pants);
    sMesh.position.y = -ll / 2;
    sMesh.castShadow = true;
    shin.add(sMesh);
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.13, 4, 10).rotateX(Math.PI / 2).scale(1.05, 0.8, 1), shoe);
    foot.position.set(0, -ll + 0.02, 0.04);
    foot.castShadow = true;
    shin.add(foot);
    thigh.add(shin);
    parent.add(thigh);
    return { thigh, shin };
  }
  const left = leg(0.09);
  const right = leg(-0.09);

  const armMat = cloth;
  const arms = [bone(THREE, armMat, 0.042), bone(THREE, armMat, 0.042)], hands = [0, 1].map(() => new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 8), skin)), caps = [0.155, -0.155].map(x => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 10), armMat); m.position.set(x, hip[1] + 0.40, hip[2] + 0.035); return m; });
  parent.add(...arms, ...hands, ...caps);
  const shoulderY = hip[1] + 0.40;
  const shoulderZ = hip[2] + 0.02;

  const crank = new THREE.Group();
  crank.position.set(o.bb[0], o.bb[1], o.bb[2]);
  parent.add(crank);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, o.crank * 2), std(THREE, { color: 0x888888, metalness: 0.7, roughness: 0.35 }));
  crank.add(arm);
  const pedalGeo = new THREE.BoxGeometry(0.045, 0.012, 0.08);
  const pedalMat = std(THREE, { color: 0x222222, roughness: 0.6 });
  const pedL = new THREE.Mesh(pedalGeo, pedalMat);
  pedL.position.set(0.07, 0, o.crank);
  const pedR = new THREE.Mesh(pedalGeo, pedalMat);
  pedR.position.set(-0.07, 0, -o.crank);
  crank.add(pedL, pedR);

  let angle = 0.4;
  function tick(dt, car) {
    const dir = car.vx < -0.05 ? -1 : 1;
    angle += dir * Math.abs(car.wRL || 0) / (o.gearRatio || 2.6) * dt;
    crank.rotation.x = angle;
    const cy = o.bb[1], cz = o.bb[2], r = o.crank;
    const ped = (phase, x) => [x, cy - Math.sin(angle + phase) * r, cz + Math.cos(angle + phase) * r];
    poseLeg(left.thigh, left.shin, lu, ll, [0.09, hip[1], hip[2]], ped(0, 0.09));
    poseLeg(right.thigh, right.shin, lu, ll, [-0.09, hip[1], hip[2]], ped(Math.PI, -0.09));
    const yaw = car.steer || 0;
    const grip = (x) => {
      const lx = x, ly = o.bar[1] - 0, lz = o.bar[2];
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const px = o.pivot[0], pz = o.pivot[2];
      const dx = lx - px, dz = lz - pz;
      return [px + dx * c + dz * s, o.bar[1], pz - dx * s + dz * c];
    };
    placeBone(THREE, arms[0], [0.16, shoulderY, shoulderZ], grip(o.bar[0])); hands[0].position.set(...grip(o.bar[0]));
    placeBone(THREE, arms[1], [-0.16, shoulderY, shoulderZ], grip(-o.bar[0])); hands[1].position.set(...grip(-o.bar[0]));
  }
  tick(0, { wRL: 0, vx: 0, steer: 0 });
  return { tick, crank };
}

// Loads a CC0 body and hangs steer/spin wheels in its arches.
// glTF frame is +X right, +Y up, +Z toward the nose. We keep that X axis:
// the mesh is symmetric, and vehicle.js only needs the axles on the track.
import { GLTFLoader } from '../loaders/GLTFLoader.js';
import { createKit } from './fast-kit.js';

const loader = new GLTFLoader();
const templates = new Map();

export function loadBody(url) {
  if (!templates.has(url)) templates.set(url, loader.loadAsync(url));
  return templates.get(url);
}

// axles are one entry per axle, positive-x side, in the source mesh (metres of the GLB).
// scale and ground lift the mesh so the tyres touch y = 0 and the roof is about car height.
export function mountBody(THREE, gltf, spec) {
  const k = createKit(THREE, { paint: spec.paint, rim: spec.rim });
  const { M, box, wheel, plate, shadow, eye, placeWheels, seal } = k;
  const S = spec.scale;
  const ground = spec.ground;
  const shift = spec.zShift || 0;
  const to = (x, y, z) => [x * S, (y - ground) * S, z * S + shift];

  let src = null;
  gltf.scene.traverse(o => { if (o.isMesh && !src) src = o; });
  const mesh = new THREE.Mesh(src.geometry.clone(), src.material.clone());
  mesh.geometry.scale(S, S, S);
  mesh.geometry.translate(0, -ground * S, shift);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const mat = mesh.material;
  mat.metalness = 0.16;
  mat.roughness = 0.48;
  mat.envMapIntensity = 0.75;
  if (mat.normalScale) mat.normalScale.set(0.35, 0.35);
  mat.side = THREE.FrontSide;
  k.body.add(mesh);

  // FL, FR, RL, RR. y sits at the tyre radius so the contact patch is on the road.
  const wheels = [];
  for (const axle of spec.axles) {
    const R = axle.r * S;
    for (const side of [1, -1]) {
      const w = wheel(R, axle.width, side, axle.spokes);
      const [x, , z] = to(side * axle.x, axle.y, axle.z);
      w.steer.position.set(x, R, z);
      wheels.push(w);
    }
  }
  placeWheels(wheels);

  for (const bar of spec.bars || []) {
    const [x, y, z] = to(bar.x, bar.y, bar.z);
    box(bar.w, bar.h, bar.d, x, y, z, bar.head ? M.head : M.tail);
  }
  if (spec.plate) {
    const [fx, fy, fz] = to(0, spec.plate.y, spec.plate.nose);
    const [rx, ry, rz] = to(0, spec.plate.y, spec.plate.tail);
    plate(spec.plate.text, fx, fy, fz, false);
    plate(spec.plate.text, rx, ry, rz, true);
  }
  shadow(spec.shadow[0], spec.shadow[1]);
  const [ex, ey, ez] = to(spec.eye[0], spec.eye[1], spec.eye[2]);
  eye(ex, ey, ez);

  const group = seal(wheels);
  // The body keeps its recolored texture. The kit's flat paint stays for nothing on the shell.
  group.userData.materials.paint = mat;
  group.userData.lamps = (spec.lamps || []).map(([x, y, z]) => {
    const p = to(x, y, z);
    return { x: p[0], y: p[1], z: p[2] };
  });
  group.userData.hood = to(spec.hood[0], spec.hood[1], spec.hood[2]);
  return group;
}

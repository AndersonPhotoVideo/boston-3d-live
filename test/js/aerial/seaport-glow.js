import { onTod } from '../night.js';

// Parts of the Seaport landmarks that light up at night (js/night.js onTod). Every glowing surface is a plain mesh
// with one shared material per kind, so the three levels of detail of a hero share it and a rebuilt district never piles up callbacks.
const mats = {};
export function glowMat(T, key, { color = '#ffffff', emissive = '#ffd9a0', day = .02, night = 1.2, map = null, emissiveMap = map, roughness = .6, metalness = 0, side = T.DoubleSide } = {}) {
  if (mats[key]) return mats[key];
  const m = new T.MeshStandardMaterial({ color, map, emissive, emissiveMap, emissiveIntensity: day, roughness, metalness, side });
  mats[key] = m;
  onTod('seaport-' + key, cur => { m.emissiveIntensity = day + night * cur.night; });
  return m;
}

// A flat four-sided panel through 3D points (all in metres, y up), lit on the side the winding faces.
export function panel(T, P, material, { uv = null } = {}) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P.flat()), 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv || [0, 0, 1, 0, 1, 1, 0, 1]), 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  const m = new T.Mesh(g, material);
  return m;
}

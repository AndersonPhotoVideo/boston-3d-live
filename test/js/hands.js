import { GLTFLoader } from './loaders/GLTFLoader.js';

export async function loadHands(T, wire) {
  const at = name => new URL('../assets/hands/' + name, import.meta.url).href, bitmap = new T.ImageBitmapLoader().setOptions({ premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const picture = async (name, colour) => { const t = new T.Texture(await bitmap.loadAsync(at(name))); t.flipY = false; if (colour) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  const [file, map, normalMap, orm] = await Promise.all([new GLTFLoader().loadAsync(at('hands.glb')), picture('colour.webp', true), picture('normal.webp'), picture('orm.webp')]);
  const mat = new T.MeshStandardMaterial({ map, normalMap, roughnessMap: orm, metalnessMap: orm, aoMap: orm, roughness: 1, metalness: 1, vertexColors: true }), arm = mat.clone(), parts = {};
  file.scene.updateMatrixWorld(true);
  file.scene.traverse(o => { if (!o.isMesh) return; const old = o.material; o.material = /_arm$/.test(o.name) ? arm : mat; o.frustumCulled = false; parts[o.name] = o; old?.dispose(); });
  wire?.(file.scene);
  const pack = (...names) => { const g = new T.Group(); for (const n of names) if (parts[n]) g.add(parts[n].clone()); return g; };
  const sleeves = hex => { arm.map = hex == null ? map : null; arm.color.set(hex ?? 0xffffff); arm.needsUpdate = true; };
  return { mat, parts, pack, sleeves };
}

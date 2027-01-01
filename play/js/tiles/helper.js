import * as T from '../../vendor/three.module.min.js';
import { townOf } from '../aerial/index.js';
import { dress } from '../pack.js';

const stub = b => ({ id: b.id, ring: b.ring, c: b.c, h: b.h, minH: b.minH, colour: b.colour, material: b.material, fam: b.fam, tint: b.tint, facadeVary: b.facadeVary });

let first = null;
export const sharedHelper = (mobile, instancedTrim) => first ||= createHelper(mobile, instancedTrim);
export function createHelper(mobile, instancedTrim = false) {
  let worker = null, up = false, serial = 0;
  const jobs = new Map(), told = new WeakMap();
  const fail = () => { up = false; worker?.terminate(); worker = null; for (const f of jobs.values()) f(null); jobs.clear(); };
  try {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    worker.onerror = e => { e.preventDefault(); fail(); };
    worker.onmessage = ({ data }) => {
      if (data.up) { up = true; return; }
      const f = jobs.get(data.id); jobs.delete(data.id);
      f?.(data.cargo || data.parts && data.parts.map(unpack));
    };
    worker.postMessage({ mobile, instancedTrim });
  } catch { worker = null; }
  return {
    ready: () => up,
    hero(hero, lod, home, f) { const id = ++serial; jobs.set(id, f); worker.postMessage({ id, hero, lod, home, mobile }); },
    open(district, lod) {
      const id = ++serial;
      return {
        add(items, last, names) {
          const towns = [];
          for (const name of names) { const list = townOf(name); if (list && !told.has(list)) { told.set(list, new Map(list.map((b, i) => [b, i]))); towns.push([name, list.map(stub)]); } }
          worker?.postMessage({ id, district, lod, items: items.map(i => { if (!i) return null; const { own, ...rest } = i; return { ...rest, at: told.get(townOf(i.town || district))?.get(own) }; }), last, towns });
        },
        done(f) { if (up) jobs.set(id, f); else f(null); },
        drop() { worker?.postMessage({ id, drop: true }); },
      };
    },
  };
}
function unpack({ role, cast, bag, attributes, index, ball, bites, yards, sills }) {
  if (bag) return { role, cast, geometry: dress(bag), yards, sills };
  const geometry = new T.BufferGeometry();
  for (const [name, array, size, norm] of attributes) geometry.setAttribute(name, new T.BufferAttribute(array, size, norm));
  geometry.setIndex(new T.BufferAttribute(index, 1));
  geometry.boundingSphere = new T.Sphere(new T.Vector3(ball[0], ball[1], ball[2]), ball[3]);
  geometry.userData.bites = bites;
  return { role, cast, geometry, yards, sills };
}

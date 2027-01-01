const pen = new Proxy({}, { get: (t, k) => k in t ? t[k] : /Gradient|Pattern/.test(k) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' || k === 'createImageData' ? (...a) => ({ data: new Uint8ClampedArray((a.at(-2) || 1) * (a.at(-1) || 1) * 4) }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
self.document ||= { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => pen, addEventListener() {} }), createElementNS: () => ({ style: {} }), addEventListener() {}, getElementById: () => null };
self.window ||= self;

const makers = new Map(), jobs = new Map(), lists = new Map(), waiting = [];
let mobile = false, instancedTrim = false, go = null;
addEventListener('message', e => { if (go) go(e.data); else waiting.push(e.data); });

const T = await import('../../vendor/three.module.min.js'), { createBuildings } = await import('../buildings.js'), { town } = await import('../aerial/index.js'), { settleOn } = await import('../terrain.js'), { squeeze, buffers, FITS } = await import('../pack.js'), { bite } = await import('../sight.js'), { load } = await import('../aerial/ferry.js');

const maker = district => makers.get(district) || makers.set(district, createBuildings(T, { buildings: [], facades: [], vacant: [], buildingGroup: new T.Group() }, { mobile, district, raw: true, instancedTrim, onTile: settleOn(district) })).get(district);
function known(one, district) {
  const own = one && lists.get(one.town || district)?.[one.at];
  if (own) one.b = Object.assign(own, one.b);
  return one;
}
function send(B, id, made) {
  const move = [], parts = made.map(m => {
    const role = B.roleOf(m), bag = FITS.has(role) && squeeze(m.geometry, true);
    const { yards, sills } = m.userData;
    if (bag) { move.push(...buffers(bag)); return { role, cast: m.castShadow, bag, yards, sills }; }
    const g = m.geometry, s = g.boundingSphere, attributes = Object.entries(g.attributes).map(([name, a]) => { move.push(a.array.buffer); return [name, a.array, a.itemSize, a.normalized]; });
    move.push(g.index.array.buffer);
    bite(g);
    return { role, cast: m.castShadow, attributes, index: g.index.array, ball: [s.center.x, s.center.y, s.center.z, s.radius], bites: g.userData.bites, yards, sills };
  });
  postMessage({ id, parts }, move);
}
go = d => {
  if (d.id === undefined) { mobile = d.mobile; instancedTrim = d.instancedTrim; postMessage({ up: true }); return; }
  if (d.drop) { jobs.delete(d.id); return; }
  if (d.hero >= 0) { try { const { cargo, move } = load(T, d); postMessage({ id: d.id, cargo }, move); } catch { postMessage({ id: d.id }); } return; }
  for (const [name, list] of d.towns) { town(name, list); lists.set(name, list); }
  const B = maker(d.district), job = jobs.get(d.id) || jobs.set(d.id, B.begin(d.lod)).get(d.id);
  if (!job.bad) try { d.items.forEach((one, i) => B.bake(job, known(one, d.district), d.last && i === d.items.length - 1)); } catch (error) { job.bad = String(error?.stack || error); }
  if (!d.last) return;
  jobs.delete(d.id);
  if (job.bad) postMessage({ id: d.id, error: job.bad }); else send(B, d.id, job.made);
};
for (const d of waiting.splice(0)) go(d);

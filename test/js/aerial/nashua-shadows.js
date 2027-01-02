const marks = new WeakMap();
export const BOTH = 2, NEAR = 1, NONE = 0;

export function cast(k, level) {
  if (!marks.has(k)) marks.set(k, []);
  marks.get(k).push([k.batches.body.i.length, level]);
}

function packed(I) {
  let n = 0;
  for (let i = 0; i < I.length; i += 3, n += 6) {
    const one = [I[i], I[i + 1], I[i + 2]];
    if (i + 5 < I.length && [I[i + 3], I[i + 4], I[i + 5]].filter(v => one.includes(v)).length === 2) i += 3;
  }
  return n;
}

function sort(k) {
  const body = k.batches.body, list = marks.get(k) || [], parts = [[], [], []];
  list.forEach(([from, level], i) => { const to = list[i + 1]?.[0] ?? body.i.length; for (let j = from; j < to; j++) parts[level].push(body.i[j]); });
  const wide = parts[BOTH], near = wide.concat(parts[NEAR]);
  body.i = near.concat(parts[NONE]);
  return { wide: [wide.length, packed(wide)], near: [near.length, packed(near)] };
}

export function settle(k) {
  if (!k.ready) k.casts = sort(k);
  const casts = k.ready ? k.ready.casts : k.casts, build = k.build;
  k.build = (...a) => {
    const g = build.apply(k, a);
    g.traverse(m => {
      let all;
      if (m.name === 'aerial-body') {
        if (k.mobile) m.onBeforeRender = () => { m.geometry.userData.singleRange = true; delete m.onBeforeRender; };
        m.onBeforeShadow = (r, o, c, view) => { const q = m.geometry, d = q.drawRange; all = d.count; d.count = Math.min(all, casts[view.userData.wide ? 'wide' : 'near'][q.userData.pack?.quads ? 1 : 0]); };
        m.onAfterShadow = () => { m.geometry.drawRange.count = all; };
      } else if (m.name === 'foliage') {
        m.onBeforeShadow = (r, o, c, view) => { all = m.count; if (view.userData.wide) m.count = 0; };
        m.onAfterShadow = () => { m.count = all; };
      }
    });
    return g;
  };
}

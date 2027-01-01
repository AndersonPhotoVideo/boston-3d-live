const random = seed => { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const lerp = (line, x, c = 1) => { for (let i = 1; i < line.length; i++) if (x <= line[i][0]) { const a = line[i - 1], b = line[i], f = Math.max(0, x - a[0]) / (b[0] - a[0] || 1); return a[c] + (b[c] - a[c]) * f; } return line[line.length - 1][c]; };
const box = (x, z, w, d = w) => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
const shade = R => [.92 + R() * .16, .94 + R() * .14, .9 + R() * .14];

export const RULES = {
  trees: [11, { space: 8.4, r: 1.5, off: 1.15, gap: 4.6, chance: .96, door: .9, each: R => ({ v: R() < .7 ? 2 : 1, size: .74 + R() * .2 }) }],
  racks: [23, { space: 24, r: 1.3, off: 1.1, gap: 4, door: .6, each: R => ({ bikes: R() < .75 ? 2 : 1 }) }],
  benches: [31, { space: 30, r: 1.25, off: 1.25, gap: 4.4, door: .8 }],
  papers: [41, { space: 46, r: 1.15, off: .95, gap: 3.8, door: .6, each: R => ({ n: 2 + Math.floor(R() * 2.5) }) }],
  bins: [53, { space: 30, r: .6, off: .95, gap: 3, door: .4 }],
  boxes: [61, { space: 62, r: .8, off: 1, gap: 4, door: 1 }],
  posts: [71, { space: 21, r: .35, off: .5, gap: 2.4, door: .2 }],
  meters: [83, { space: 6.2, r: .35, off: .5, gap: 3.4, chance: .8 }],
  pots: [97, { space: 17, r: .75, off: 1, gap: 3.6, door: .3 }],
};

function planter(line, [x0, x1], { inset, ease }) {
  const first = line[0][0], last = line[line.length - 1][0], step = .5, count = Math.ceil((x1 - x0) / step), hold = x => Math.min(last, Math.max(first, x));
  const edge = s => {
    const tight = x => { let v = -Infinity; for (let d = -ease; d <= ease; d += step) v = Math.max(v, -s * lerp(line, hold(x + d), s < 0 ? 1 : 2)); return -s * v; };
    const row = Array.from({ length: count + 1 }, (_, i) => { let sum = 0, n = 0; for (let d = -ease; d <= ease; d += step) { sum += tight(x0 + (x1 - x0) * i / count + d); n++; } return sum / n - s * inset; });
    return x => { const t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0))) * count, i = Math.min(count - 1, Math.floor(t)); return row[i] + (row[i + 1] - row[i]) * (t - i); };
  };
  const top = edge(-1), low = edge(1), mid = x => (top(x) + low(x)) / 2, half = x => (low(x) - top(x)) / 2, n = Math.max(2, Math.ceil((x1 - x0) / 2)), along = Array.from({ length: n + 1 }, (_, i) => x0 + (x1 - x0) * i / n);
  const nose = (x, d) => [[x + d * half(x) * .62, mid(x) - d * half(x) * .62], [x + d * half(x) * .9, mid(x)], [x + d * half(x) * .62, mid(x) + d * half(x) * .62]];
  return { x0, x1, mid, half, along, ring: [...along.map(x => [x, top(x)]), ...nose(x1, 1), ...along.slice().reverse().map(x => [x, low(x)]), ...nose(x0, -1)] };
}

export function layout({ left = [], right = [], crossings = [], island = [], planters = [], taken = [], doors = [], twins = [], grove = [], solids = [], narrow = [], rules = {}, lampEvery = 27, inset = .3, ease = 3.5, seed = 907, axis = null }) {
  const c = axis ? Math.cos(axis.turn) : 1, n = axis ? Math.sin(axis.turn) : 0, o = axis ? axis.at : [0, 0];
  const place = axis ? ([x, z]) => [o[0] + x * c - z * n, o[1] + x * n + z * c] : p => p, back = axis ? (x, z) => [(x - o[0]) * c + (z - o[1]) * n, (z - o[1]) * c - (x - o[0]) * n] : (x, z) => [x, z];
  const edge = (x, side) => { const m = island.find(l => x >= l[0][0] && x <= l[l.length - 1][0]); return m && lerp(m, x, side < 0 ? 1 : 2); };
  const beds = planters.map(p => planter(island.find(l => p[0] >= l[0][0] && p[1] <= l[l.length - 1][0]), p, { inset: p[2] ?? inset, ease }));
  const hit = (x, z, grow) => beds.some(b => { const e = Math.min(b.x1, Math.max(b.x0, x)); return x > b.x0 - b.half(b.x0) - grow && x < b.x1 + b.half(b.x1) + grow && Math.abs(z - b.mid(e)) < b.half(e) + grow; });
  const plan = { trees: [], lamps: [], twins: [], benches: [], racks: [], bins: [], papers: [], meters: [], posts: [], boxes: [], pots: [] };
  const used = taken.map(([x, z]) => [x, z, .5]), lines = [...left.map(l => [l, -1]), ...right.map(l => [l, 1])];
  const free = (x, z, r) => used.every(q => Math.hypot(q[0] - x, q[1] - z) > q[2] + r), clear = (x, gap) => crossings.every(q => Math.abs(q - x) > gap);
  const open = (x, side, gap) => doors.every(([d, w, s = -1]) => s !== side || Math.abs(d - x) > w + gap);
  const tight = (x, side) => narrow.some(([a, b, s]) => s === side && x > a && x < b);
  for (const [line, s] of lines) {
    const x0 = line[0][0] + 4, x1 = line[line.length - 1][0] - 4, count = lampEvery && Math.max(1, Math.round((x1 - x0) / lampEvery));
    for (let i = 0; i < count; i++) for (let j = 0; j < 24; j++) {
      const x = x0 + (x1 - x0) * (i + (s < 0 ? .3 : .7)) / count + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * .7;
      if (x < x0 || x > x1 || tight(x, s)) continue;
      const z = lerp(line, x) + s * .62;
      if (!clear(x, 2.8) || !open(x, s, .4) || !free(x, z, .6)) continue;
      plan.lamps.push({ x, z, s }); used.push([x, z, .7]); break;
    }
  }
  for (const x of twins) { const a = edge(x, 1); if (a === undefined) continue; const z = (a + edge(x, -1)) / 2; if (free(x, z, .5)) { plan.twins.push({ x, z }); used.push([x, z, .7]); } }
  for (const [kind, [from, base]] of Object.entries(RULES)) {
    if (rules[kind] === false) continue;
    const { space, r, off = .95, gap = 3.6, chance = 1, tries = 60, side = 0, door = 0, start = -Infinity, end = Infinity, each = null } = { ...base, ...rules[kind] }, R = random(from);
    for (const [line, s] of lines) {
      if (side && side !== s) continue;
      const x0 = Math.max(start, line[0][0]) + 2.6, x1 = Math.min(end, line[line.length - 1][0]) - 2.6, mine = [];
      if (x1 <= x0) continue;
      for (let i = 0; i < tries * Math.max(1, (x1 - x0) / 20); i++) {
        const x = x0 + R() * (x1 - x0), z = lerp(line, x) + s * (off + (R() - .5) * .12), q = R();
        if (q > chance || tight(x, s) || !clear(x, gap) || door && !open(x, s, door) || !free(x, z, r) || mine.some(p => Math.hypot(p.x - x, p.z - z) < space)) continue;
        const p = { x, z, s, q: R(), ...(each ? each(R, x) : {}) };
        mine.push(p); plan[kind].push(p); used.push([x, z, r]);
      }
    }
  }
  const R = random(seed), rows = [];
  for (const b of beds) { const count = Math.max(1, Math.round((b.x1 - b.x0) / 8.2)); for (let i = 0; i < count; i++) { const x = b.x0 + (b.x1 - b.x0) * (i + .5) / count + (R() - .5) * 1.2; rows.push({ x, z: b.mid(x) + (R() - .5) * .3, v: 2, size: .82 + R() * .2, up: .3 }); } }
  const extra = grove.map(([x, z, v, size]) => ({ x, z, v, size }));
  const trees = [...rows, ...plan.trees, ...extra].map(t => { const [x, z] = place([t.x, t.z]); return { up: 0, ...t, x, z, rot: R() * 6.28, tint: shade(R) }; });
  const blocks = [
    ...solids, ...beds.map(b => b.ring), ...[...plan.trees, ...extra].map(t => box(t.x, t.z, .5)), ...plan.lamps.map(t => box(t.x, t.z, .5)), ...plan.twins.map(t => box(t.x, t.z, .6)),
    ...plan.benches.map(t => box(t.x, t.z, 1.9, .6)), ...plan.racks.map(t => box(t.x, t.z, 1.9, .7)), ...plan.papers.map(t => box(t.x, t.z, t.n * .55, .5)), ...plan.bins.map(t => box(t.x, t.z, .6)), ...plan.boxes.map(t => box(t.x, t.z, 1, .6)), ...plan.pots.map(t => box(t.x, t.z, 1)),
  ].map(r => r.map(place));
  return { axis, place, plan, beds, rows, trees, solids: blocks, bedded: (x, z, grow = .35) => hit(...back(x, z), grow) };
}

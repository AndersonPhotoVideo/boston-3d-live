// Where every district lies, with no imports, so anything can ask.
// origin and turn repeat the meta of each data file, so nothing has to load to know the layout.
// box is the area really mapped: metres west, north, east, south of the origin (true compass).
// Where two maps overlap, the first in this list supplies the buildings.
export const MAPS = {
  backbay: { file: 'backbay-data.js', origin: [42.3502, -71.0779], turn: 15.945, box: [-1183, -1125, 1012, 706], south: 6 },
  civic: { origin: [42.35982, -71.05685], box: [-720, -720, 720, 720] },
  zakim: { origin: [42.36855, -71.06306], box: [-610, -610, 610, 610] },
  beacon: { origin: [42.35826, -71.06805], box: [-510, -510, 510, 510] },
  common: { origin: [42.3554, -71.0654], box: [-565, -565, 565, 565] },
  southend: { origin: [42.3433, -71.07193], box: [-520, -520, 520, 520] },
  cambridgeport: { origin: [42.3585, -71.1065], box: [-850, -850, 850, 845] },
  seaport: { origin: [42.3500, -71.0455], box: [-720, -720, 720, 720] },
  chinatown: { origin: [42.3490, -71.0590], box: [-660, -660, 660, 660] },
  kendall: { origin: [42.3622, -71.0890], box: [-800, -800, 800, 800], south: 6 },
  fenway: { origin: [42.3440, -71.0975], box: [-750, -750, 750, 750] },
  eastcambridge: { origin: [42.3690, -71.0770], box: [-700, -700, 700, 700] },
  charlestown: { origin: [42.3755, -71.0580], box: [-650, -650, 650, 650] },
  northend: { origin: [42.3680, -71.0553], box: [-380, -380, 380, 380] },   // last: where it overlaps civic, civic supplies the buildings
  northeastern: { origin: [42.33984, -71.08332], box: [-550, -550, 550, 550] },
  dorchester: { origin: [42.31068, -71.05817], box: [-510, -510, 510, 510] },
};
export const KEYS = Object.keys(MAPS), LAT = 42.3554, LON = -71.0654;
for (const k of KEYS) {
  const m = MAPS[k];
  m.file ??= `data/${k}.json`;
  m.angle = (m.turn || 0) * Math.PI / 180;
  m.e = (m.origin[1] - LON) * 111320 * Math.cos(LAT * Math.PI / 180);
  m.s = (LAT - m.origin[0]) * 110540;
  m.k = Math.cos(LAT * Math.PI / 180) / Math.cos(m.origin[0] * Math.PI / 180);   // each map measured east-west at its own latitude
}
// District metres -> shared east, south metres, and back.
export const out = (m, x, z) => { const c = Math.cos(m.angle), s = Math.sin(m.angle); return [(c * x + s * z) * m.k + m.e, c * z - s * x + m.s]; };
const into = (m, e, s) => { const c = Math.cos(m.angle), n = Math.sin(m.angle); e = (e - m.e) / m.k; s -= m.s; return [c * e - n * s, n * e + c * s]; };
export const convert = (from, to, x, z) => into(MAPS[to], ...out(MAPS[from], x, z));
// The rowhouse district straddles three map files. Use one boundary
// in South End metres, south of the Pike and west of the expressway.
export function southTerrace(key,b,size) {
  if (!['southend','backbay','chinatown','northeastern'].includes(key) || b.minH>.2 || b.isPart ||
      b.h<11 || b.h>19.5 || size<58 || size>335 || b.roof && b.roof!==3) return false;
  const [x,z]=convert(key,'southend',...b.c);
  return x>-910 && x<500 && z<540 && z>Math.max(-490,-395-.29*x);
}
export function dormitory(key,b) {
  if (key !== 'cambridgeport' || b.h < 10 || b.c[0] < 150 || b.c[0] >= 705 || b.material && !['brick','cement','concrete'].includes(b.material)) return null;
  const cross = b.c[1] + .43 * b.c[0];
  if (cross <= 488 || cross >= 612) return null;
  const concrete = b.material === 'cement' || b.material === 'concrete' || b.h > 60;
  return { style: concrete ? 'concrete' : 'brick', kit: 'block', roof: 0, fam: concrete ? 'precast' : b.c[0] < 430 ? 'brick' : 'brickwall',
    tint: concrete ? b.colour || '#b9b2a6' : b.c[0] < 430 ? '#a95e48' : b.c[0] < 550 ? '#995541' : '#81503e' };
}
export const within = (m, x, z, gap = 0) => { const [e, s] = out(m, x, z), [a, b, c, d] = m.box; return e - m.e > a + gap && e - m.e < c - gap && s - m.s > b + gap && s - m.s < d - Math.min(gap, m.south ?? gap); };
// Metres from a point to the nearest edge of the mapped area, negative outside it.
export const margin = (m, x, z) => { const [e, s] = out(m, x, z), [a, b, c, d] = m.box; return Math.min(e - m.e - a, c - e + m.e, s - m.s - b, d - s + m.s); };
// The mapped area's corners in its own frame.
export const corners = (key, gap = 0) => { const m = MAPS[key], [a, b, c, d] = m.box; return [[a + gap, b + gap], [c - gap, b + gap], [c - gap, d - gap], [a + gap, d - gap]].map(([e, s]) => into(m, e + m.e, s + m.s)); };
// The neighbour that holds a point past the edge of `from`, or null.
const LINKS = [
  { keys: ['beacon', 'kendall'], a: [-728, -665], b: [-1141, -710], half: 22 },
  { keys: ['backbay', 'fenway'], a: [-2192, 437], b: [-2397, 531], half: 60 },
  { keys: ['kendall', 'eastcambridge'], a: [-1141, -615], b: [-1081, -803], half: 70 },
  { keys: ['cambridgeport', 'fenway'], a: [-2960, 436], b: [-2960, 576], half: 430 },
];
export function link(from, x, z) {
  const [e, s] = out(MAPS[from], x, z);
  for (const { keys, a, b, half } of LINKS) {
    if (!keys.includes(from)) continue;
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), t = ((e - a[0]) * dx + (s - a[1]) * dy) / L / L;
    if (t < -.25 || t > 1.25 || Math.abs((e - a[0]) * dy - (s - a[1]) * dx) / L > half) continue;
    const first = keys[0] === from;
    return { key: keys[first ? 1 : 0], past: first ? t > .53 : t < .47 };
  }
  return null;
}
export function crossing(from, x, z, gap = 60, early = false) {
  for (const key of KEYS) if (key !== from) {
    const p = convert(from, key, x, z);
    if (within(MAPS[key], ...p, gap)) return { key, x: p[0], z: p[1], turn: MAPS[key].angle - MAPS[from].angle };
  }
  const l = gap > 0 ? link(from, x, z) : null;
  if (!l || !l.past && !early) return null;
  const p = convert(from, l.key, x, z);
  return { key: l.key, x: p[0], z: p[1], turn: MAPS[l.key].angle - MAPS[from].angle };
}

// Which map supplies the building at a point seen from `from`, or '' for open country.
export const owner = (from, x, z) => KEYS.find(key => key !== from && within(MAPS[key], ...convert(from, key, x, z))) || '';

// Four or five storeys for a Back Bay house the map gives no height, decided by where it stands in the city
// (not by its place in a file), so every map that holds the house builds it the same.
export function storeys(key, f) {
  const n = f.length / 2 - 1; let x = 0, z = 0;
  for (let i = 0; i < n; i++) { x += f[2 * i] / n; z += f[2 * i + 1] / n; }
  const [e, s] = out(MAPS[key], x, z), h = Math.sin(Math.round(e) * 12.9898 + Math.round(s) * 78.233) * 43758.5453;
  return h - Math.floor(h) < .55 ? 4 : 5;
}

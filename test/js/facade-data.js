// Facades from the map data instead of dice.   ?facades=data   ?facades=data-all   ?facades=off
//
// Which buildings get them:
//   (no flag)      only the clusters listed in data/facade-keep.json (cluster ids; the clusters themselves, with their building ids,
//                  are in data/facade-clusters.json; data/facade-drop.json lists single buildings of those clusters that stay as main). An empty keep list changes nothing: every building is drawn exactly as on main.
//   ?facades=data  every building the data changes, kept or not (to compare)     ?facades=data-all  Back Bay and Beacon Hill too
//   ?facades=off   nothing, whatever the keep list says (to compare)
//
// Without data facades nothing here runs and every building is drawn exactly as before (world.js still draws the same two
// random numbers per building, buildings.js and fabric.js never see a b.fam). With them, a building's wall comes from its
// OpenStreetMap `material` tag first, then its `colour` tag, then a default for the district for the big untagged blocks.
//
//   data       every map except Back Bay and Beacon Hill, which keep their hand-finished streets untouched
//   data-all   Back Bay and Beacon Hill too, but only where an explicit `material` tag contradicts what the dice drew
//
// classify() is pure (no THREE, no DOM) so _tools/facade_report.py and node can run it over the raw map files.

const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('facades') : '';
// The keep list is read once, before any building is made (top-level await). Only the tiny keep file is fetched unless it names a cluster.
let KEPT = null;   // Set of 'district:buildingId' when the keep list is in force
if (!q && typeof location !== 'undefined' && typeof fetch === 'function') {
  try {
    const ids = await fetch(new URL('../data/facade-keep.json', import.meta.url)).then(r => r.ok ? r.json() : []);
    if (Array.isArray(ids) && ids.length) {
      const want = new Set(ids), all = await fetch(new URL('../data/facade-clusters.json', import.meta.url)).then(r => r.json());
      KEPT = new Set();
      for (const c of all.clusters) if (want.has(c.id)) for (const id of c.ids) KEPT.add(c.district + ':' + id);
      // buildings inside a kept cluster that stay exactly as on main: data/facade-drop.json, a list of 'district:buildingId'
      const drop = await fetch(new URL('../data/facade-drop.json', import.meta.url)).then(r => r.ok ? r.json() : []).catch(() => []);
      for (const k of drop) KEPT.delete(k);
    }
  } catch (e) { KEPT = null; }
}
// 'data' | 'data-all' (all buildings the data changes) | 'keep' (only the kept clusters) | '' (nothing: main as it is)
export const MODE = q === 'data' || q === 'data-all' ? q : KEPT ? 'keep' : '';
// Does this building (district key, building id) get a data facade? Everyone does under ?facades=data; under the keep list only the kept clusters.
export const kept = (key, id) => MODE !== 'keep' || KEPT.has(key + ':' + id);
export const PROTECTED = new Set(['backbay', 'beacon']);
export const BIG = 1500;   // m2 of footprint: below this a low building is a house, above it a block

const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const luma = c => { const [r, g, b] = hx(c); return (.2126 * r + .7152 * g + .0722 * b) / 255; };
const NAMED = { white: '#f2f0ea', grey: '#9d9d9b', gray: '#9d9d9b', silver: '#b9bcbe', brown: '#8a6a52', yellow: '#d8c27a', orange: '#d68a55', red: '#a8503f', black: '#3a3a3a', green: '#7e9486', blue: '#8fa3b8', beige: '#cdbfa6', tan: '#c1ae98' };
export const colourOf = c => !c ? '' : c[0] === '#' ? (/^#[0-9a-f]{6}$/i.test(c) ? c : '') : NAMED[c.toLowerCase()] || (/^[0-9a-f]{6}$/i.test(c) ? '#' + c : '');

// ---------- material tag -> wall ----------
// style: the wall. Rows draw it as brick / brownstone / limestone / clapboard / plaster, blocks as a family (see fabric.js BLOCK).
const TOKEN = {
  brick: 'brick', bricks: 'brick', cream_city_brick: 'brick', red_brick: 'brick',
  stone: 'stone', limestone: 'stone', marble: 'stone', granite: 'stone', sandstone: 'stone', slate: 'stone',
  concrete: 'concrete', cement: 'concrete', cement_block: 'concrete', reinforced_concrete: 'concrete', precast_concrete: 'concrete', concrete_block: 'concrete',
  metal: 'metal', steel: 'metal', aluminium: 'metal', aluminum: 'metal', metal_sheet: 'metal', copper: 'metal', iron: 'metal', zinc: 'metal', tin: 'metal',
  glass: 'glass', mirror: 'glass',
  wood: 'clapboard', timber_framing: 'clapboard', timber: 'clapboard', vinyl: 'clapboard', vinyl_siding: 'clapboard', siding: 'clapboard', wood_siding: 'clapboard', clapboard: 'clapboard', shingle: 'clapboard', plastic: 'clapboard',
  plaster: 'plaster', stucco: 'plaster', render: 'plaster',
};
// 'masonry' and 'terrazzo' say too little: brick, stone and concrete all qualify. They are left to the dice.
export function readMaterial(material) {
  if (!material || material[0] === '#') return null;
  const parts = material.toLowerCase().split(/[;/,\s]+/).filter(Boolean).map(t => TOKEN[t]).filter(Boolean);
  if (!parts.length) return null;
  const set = new Set(parts);
  if (set.has('clapboard')) return 'clapboard';                     // aluminum/vinyl_siding is siding, not metal
  if (set.has('glass') && (set.has('concrete') || set.has('metal'))) return 'lab';   // concrete/glass: frame and glazing
  if (set.has('glass') && set.has('stone')) return 'glass';          // marble;glass: a glass building with stone trim
  return parts[0];
}

// ---------- districts inside a map: Fort Point (brick warehouses on the peninsula), the Leather District ----------
// Boxes in the map's own metres [x0, z0, x1, z1], read off the street files: Farnsworth, Melcher, Stillings and A Street for
// Fort Point; Lincoln, Utica, South and Tufts Street for the Leather District. Neither map is turned, so the boxes are plain.
const ZONES = { fortpoint: ['seaport', -470, -300, -95, 115], leather: ['chinatown', 0, -330, 165, -60] };
const inZone = (name, key, x, z) => { const Z = ZONES[name]; return Z[0] === key && x >= Z[1] && x <= Z[3] && z >= Z[2] && z <= Z[4]; };
const fortPoint = (key, x, z) => inZone('fortpoint', key, x, z);

// A big low untagged building: what it most likely is, by where it stands.
const BIG_DEFAULT = {
  kendall: 'lab', eastcambridge: 'lab',
  seaport: 'metalshed', fenway: 'brickwall', zakim: 'brickwall', dorchester: 'brickwall',   // Fenway, Dorchester and the West End are brick apartment and rowhouse country: concrete only when the tag says so
  civic: 'brickwall', northend: 'brickwall', northeastern: 'brickwall', cambridgeport: 'brickwall', chinatown: 'brickwall', common: 'brickwall', charlestown: 'warehouse', southend: 'warehouse',   // loading docks only where the streets have them (Navy Yard, South End yards, Fort Point, Leather District)
};
// Mid-rise (25 to 60 m) untagged: where the district is known for a kind of wall, the families it draws from (by hash of the building).
// The dice's own six looks (cream, grey, tan, brick, granite, limestone) are what everyone else keeps.
const MID_DEFAULT = {
  kendall: ['precast', 'brickwall', 'infill', 'precast', 'lab', 'buffbrick', 'metal', 'brickwall'],   // MIT and Ames Street refs: buff brick, white tile panel, concrete, glass
  eastcambridge: ['precast', 'infill', 'lab', 'brickwall'],
  common: ['limestone', 'terracotta', 'terracotta', 'granite', 'paintedbrick', 'brickwall', 'limestone'],          // Theatre District, Downtown Crossing, Boylston
  chinatown: ['granite', 'paintedbrick', 'terracotta', 'buffbrick', 'brickwall', 'limestone', 'paintedbrick'],
  fenway: ['brickwall', 'brickwall', 'paintedbrick', 'limestone', 'infill', 'brickwall', 'precast', 'limestone'],                      // Kenmore, Fenway, Longwood
  northeastern: ['brickwall', 'buffbrick', 'precast', 'brickwall', 'limestone', 'infill', 'paintedbrick', 'brickwall'],
  seaport: ['infill', 'precast', 'lab', 'metal'],
  cambridgeport: ['brickwall', 'lab', 'precast', 'brickwall', 'infill', 'buffbrick'],
};
const MID_ZONE = { leather: ['warehouse', 'brickwall', 'warehouse', 'paintedbrick', 'brickwall'], fortpoint: ['warehouse', 'brickwall', 'warehouse'] };
// the palette name (world.js, buildings.js) for a wall or a block family
const WALL_OF = { lab: 'concrete', precast: 'concrete', metalshed: 'metal', infill: 'glass', granite: 'stone', warehouse: 'brick', brickwall: 'brick', buffbrick: 'limestone', paintedbrick: 'plaster', terracotta: 'limestone', buff: 'limestone' };
const hash = id => { let h = Math.imul(id + 1, 2654435761) >>> 0; h ^= h >>> 15; return (h >>> 0) / 4294967296; };

// Which block family a tagged wall becomes, by height.
const FAM_OF = {
  brick: { low: 'warehouse', mid: 'brickwall' },
  stone: { low: 'granite', mid: 'limestone' },
  concrete: { low: 'concrete', mid: 'precast' },
  metal: { low: 'metalshed', mid: 'metal' },
  glass: { low: 'infill', mid: 'infill' },
  lab: { low: 'lab', mid: 'lab' },
  clapboard: { low: 'clapboard', mid: 'clapboard' },
  plaster: { low: 'plaster', mid: 'plaster' },
};
// Walls a row house cannot wear: these low buildings get a block however small (but not a shed under 150 m2).
const NOT_ROW = new Set(['concrete', 'metal', 'glass', 'lab']);
// Rowhouse country: a low building here keeps its stoops, doors and bays however big OSM's merged footprint is. Only a tag
// a row house never has (NOT_ROW: concrete, metal, glass; the record carries a material, not a use) turns it into a block.
// (Fort Point and the Leather District are warehouse country: they are not listed.)
const ROW_DISTRICT = new Set(['charlestown', 'southend', 'fenway', 'dorchester', 'zakim', 'chinatown', 'northend', 'beacon', 'backbay', 'cambridgeport']);
const rowCountry = (key, x, z) => (ROW_DISTRICT.has(key) && !inZone('leather', key, x, z)) || (key === 'civic' && z < -250);   // civic z < -250: the North End
const MATCHES = {   // what the dice may already have drawn that agrees with the tag
  brick: ['brick'], stone: ['limestone', 'brownstone', 'stone'], plaster: [], clapboard: [], concrete: [], metal: [], glass: ['glass'], lab: [],
};

// b: the building record { h, minH, roof, colour, material, isPart, id, c }.  area: footprint m2.  diceStyle: what the old
// code drew.  Returns null when the old drawing stays, else { style, kit, fam, wood, tint, tag, why, strong }.
//   style  the wall name for palettes and rows         kit 'row' | 'block'      fam  block family (fabric.js BLOCK)
export function classify(b, key, area, diceStyle) {
  const h = b.h, low = h <= 25, mid = h > 25 && h <= 60, tall = h > 60;
  const mat = readMaterial(b.material), col = colourOf(b.colour);
  const big = low && b.minH < 1 && area >= BIG && !(b.roof > 0);
  let style = '', tag = '', strong = false, why = '';
  if (mat) { style = mat; tag = 'material=' + b.material; strong = true; why = 'material tag'; }
  else if (col) {
    const [r, g, bl] = hx(col), l = luma(col), red = r > bl + 28 && l < .62;
    // a colour only overrules the dice where it says something the dice cannot: pale walls are not brick
    if (low && l > .8 && (diceStyle === 'brick' || diceStyle === 'brownstone')) { style = 'stone'; tag = 'colour=' + b.colour; why = 'pale colour tag'; }
    else if (low && red && diceStyle === 'limestone') { style = 'brick'; tag = 'colour=' + b.colour; why = 'red colour tag'; }
  }
  const out = (o) => ({ strong, tint: col || '', tag, why, style: WALL_OF[o.style] || o.style, kit: o.kit || 'row', fam: o.fam || '', wood: !!o.wood });

  if (tall) {
    // the tag, not a forced glass: brick, concrete, stone and plaster towers are not glass towers
    const TALL = { brick: 'brick', concrete: 'precast', stone: 'granite', plaster: 'precast', metal: 'ribbon', lab: 'ribbon' };
    return TALL[style] ? out({ style, kit: 'block', fam: TALL[style] }) : null;
  }
  if (mid) {
    let fam = style && FAM_OF[style]?.mid;
    if (style === 'stone') { const L = MID_DEFAULT[key]?.includes('terracotta') ? ['limestone', 'terracotta', 'granite'] : ['limestone', 'granite']; fam = L[Math.floor(hash(b.id) * L.length)]; }
    if (style === 'brick' && (key === 'chinatown' || key === 'common')) fam = ['brickwall', 'paintedbrick', 'brickwall'][Math.floor(hash(b.id) * 3)];
    if (!fam && !mat) {
      const zone = Object.keys(MID_ZONE).find(z => inZone(z, key, b.c[0], b.c[1])), L = zone ? MID_ZONE[zone] : MID_DEFAULT[key];
      if (L) { fam = L[Math.floor(hash(b.id) * L.length)]; tag = 'district default: ' + (zone || key); why = 'untagged 25-60 m'; }
    }
    if (!fam) return null;
    return out({ style: style || 'stone', kit: 'block', fam });
  }
  // low: 25 m and under
  if (b.minH >= 1 || h < 4) return null;
  const rows = rowCountry(key, b.c[0], b.c[1]) && !NOT_ROW.has(style);
  if (!rows && (big || (NOT_ROW.has(style) && area >= 150 && !(b.roof > 0)))) {
    let fam = style && FAM_OF[style]?.low;
    if (fam === 'warehouse' && !['seaport', 'charlestown', 'southend'].includes(key) && !inZone('leather', key, b.c[0], b.c[1])) fam = 'brickwall';   // downtown brick blocks are stores and offices, not dock yards
    if (!fam) {
      fam = BIG_DEFAULT[key];
      if (key === 'seaport' && fortPoint(key, b.c[0], b.c[1])) fam = 'warehouse';
      if (key === 'chinatown' && inZone('leather', key, b.c[0], b.c[1])) fam = 'warehouse';
      if (!fam) return null;
      tag = 'district default: ' + key + (fam === 'warehouse' && key === 'seaport' ? ' (Fort Point)' : ''); why = 'big untagged block';
    }
    return out({ style: style || (fam === 'warehouse' ? 'brick' : fam), kit: 'block', fam });
  }
  // a low house: a row wall, or no row at all where the wall is one a row house never has
  const wood = h >= 8 && h <= 20 && (area < 900 || rows);
  if (style === 'clapboard') return wood ? out({ style: 'clapboard', wood: true }) : out({ style: 'clapboard', kit: 'plain' });
  if (NOT_ROW.has(style)) return out({ style: style === 'lab' ? 'concrete' : style, kit: 'plain' });   // under 150 m2 or a pitched roof: a plain box
  if (style === 'plaster') return out({ style: 'plaster' });
  if (style && MATCHES[style].includes(diceStyle)) return null;                  // the dice already agree with the tag
  if (style === 'brick') return out({ style: 'brick' });
  if (style === 'stone') return out({ style: 'limestone' });
  return null;
}

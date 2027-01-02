// Detail for the city seen from the air. Two jobs:
//   heroes   named buildings modelled by hand. Each has three versions; the one shown is the
//            coarsest whose error stays under about one pixel, so a swap cannot be seen (the Nanite rule).
//   dress    better towers, blocks and roofs for everything else (called from buildings.js, per tile).
// A hero file exports an array of
//   { name, home:'civic', outline:[ring,...], height, build(k) {...}, error:[.15,.8,3], open:false }
//   outline  footprints that replace the map's plain buildings (any whose middle falls inside)
//   build    draws with a Kit (kit.js) in home-district metres; k.lod is 0, 1 or 2
//   open     true when people can walk through it (arches, pergolas): no collision walls
//   ghost    true: streets and lamps are planned as if this hero were not there and the buildings it replaces still stood;
//            its collision walls arrive afterwards (heroes.settle()), so no neighbouring tree, lamp or car changes
//   ghostObstacles  with `ghost`: flat [x, z, x, z, ...] stoop, bay and fence rings that buildings.js planned for the buildings it replaces,
//            so cars, trees and lamps next to them keep their places (the footprints alone leave those obstacles out)
//   trees    [[x, z], ...] park trees, grown by streetscape.js like the street trees
//   walls    open or closed polylines that stop the walker even when `open` (a fence with a gate left out of it)
//   replaces slug in landmarks-data.js whose older model this one takes over, e.g. 'prudential-tower'
import { Kit, createMaterials, inside, tidy } from './kit.js';
import { harbour } from './harbour.js';
import { prudential } from './prudential.js';
import { hynes } from './hynes.js';
import { boylstonStations } from './boylston-stations.js';
import { transitBuilding } from './transit-building.js';
import { berkeley } from './berkeley.js';
import { backStreet } from './back-street.js';
import * as fabric from './fabric.js';
import { KEYS, MAPS, convert, within } from './maps.js';

import { statehouse } from './statehouse.js';
import { garden } from './garden.js';
import { hub } from './hub.js';
import { fenway } from './fenway.js';
import { southstation } from './southstation.js';
import { CORNERS } from './corners.js';
import { sidneyWorks } from './sidney-works.js';
import { sidneyStreet } from './sidney-street.js';
import { osbornCorner } from './osborn-corner.js';
import { mit } from './mit.js';
import { constitution } from './constitution.js';
import { bunkerhill } from './bunkerhill.js';
import { science } from './science.js';
import { plaza, adminBuilding, reflectingPool, pavers } from './plaza.js';
import { sundaySchool } from './sunday-school.js';
import { motherChurch } from './mother-church.js';
import { postoffice } from './postoffice.js';
import { oldstatehouse } from './oldstatehouse.js';
import { faneuilhall } from './faneuilhall.js';
import { newbury } from './newbury.js';
import { lenox } from './lenox.js';
import { naturalHistory } from './natural-history.js';
import { theatres } from './theatres.js';
import { parkstreet } from './parkstreet.js';
import { downtown } from './downtown.js';
import { statuesEast } from './statues-east.js';
import { owned } from '../night.js';
import { condenseSteps } from '../pack.js';
import { discard } from '../squeeze.js';
import { sparse } from '../sight.js';
import { finish } from '../steps.js';
import { unload } from './ferry.js';
import { harvest } from '../turf.js';
import { chinatown } from './chinatown.js';
import { signs } from './signs.js';
import { seaport } from './seaport.js';
import { northend } from './northend.js';
import { northendShops } from './northend-shops.js';
import { hanoverShops } from './hanover-shops.js';
import { statuesWest } from './statues-west.js';
import { libraryStatues } from './library-statues.js';
import { symphony } from './symphony.js';
import { symphonyQuarter } from './symphony-quarter.js';
import { symphonyGrounds } from './symphony-grounds.js';
import { berkleeShops } from './berklee-shops.js';
import { postofficeSquare } from './postofficesq.js';
import { congressSquare } from './congress-square.js';
import { exchange } from './exchange.js';
import { sephora } from './sephora.js';
import { niketown } from './niketown.js';
import { cityhallSteps } from './cityhall-steps.js';
import { samadams } from './samadams.js';
import { marketBlocks } from './marketblocks.js';
import { marketplace } from './marketplace.js';
import { copleySquare } from './copley-square.js';
import { boylstonStores } from './boylston-stores.js';
import { crossfade } from '../dissolve.js';
import { southEnd } from './south-end.js';
import { centerPlaza } from './center-plaza.js';
import { oldCorner } from './old-corner.js';
import { cityhallPlaza } from './cityhall-plaza.js';
import { publicMarket } from './public-market.js';
import { southEndYards } from './south-end-yards.js';
import { southEndTrees } from './south-end-trees.js';
import { southEndParks } from './south-end-parks.js';
import { squareFronts } from './south-end-fronts.js';
import { avenue } from './avenue.js';
import { greenway } from './greenway.js';
import { streetBlocks } from './street-blocks.js';
import { theatreRow } from './theatre-row.js';
import { washingtonStreet } from './washington-street.js';
import { commonRow } from './common-row.js';
import { highStreetBuildings } from './high-street.js';
import { commonPavilions } from './common-pavilions.js';
import { parkSquare } from './park-square.js';
import { westend } from './westend.js';
import { causewayStreet } from './causeway-street.js';
import { congressStreet } from './congress-street.js';
import { rowesWharf } from './roweswharf.js';
import { columbusPark } from './columbus-park.js';
import { harborGrounds } from './harbor-grounds.js';
import { greenwaySouth } from './greenway-south.js';
import { dewey } from './dewey.js';
import { huntingtonSide } from './huntington-side.js';
import { riversideShops } from './riverside-shops.js';
import { memorialTower } from './memorial-tower.js';
import { morseSchool } from './morse-school.js';
import { magazineBridge } from './magazine-bridge.js';
import { fordAssembly } from './ford-assembly.js';
import { regency } from './regency.js';
import { riverBoathouse } from './river-boathouse.js';
import { microCenter } from './micro-center.js';
import { lansdowne } from './lansdowne.js';
import { kenmore } from './kenmore.js';
import { teaParty } from './tea-party.js';
import { warrenTavern } from './warren-tavern.js';
import { fortPoint } from './fort-point.js';
import { conventionCenter } from './convention-center.js';
import { landmarkCenter } from './landmark-center.js';
import { atlanticWharf } from './atlantic-wharf.js';
import { cambridgeSide } from './cambridgeside.js';
import { commonwealthPier } from './commonwealth-pier.js';
import { moakley } from './moakley.js';
import { fanPier } from './fan-pier.js';
import { seaportBoulevard } from './seaport-boulevard.js';
import { seaportStretches } from './seaport-street.js';
import { seaportCorners } from './seaport-street-corners.js';
import { summerStreets } from './summer-street.js';
import { atlanticAvenue } from './atlantic-avenue.js';
import { greenwayEdge } from './greenway-edge.js';
import { fishPier } from './fish-pier.js';
import { cassinYoung } from './cassin-young.js';
import { navyYard } from './navy-yard.js';
import { northPoint } from './north-point.js';
import { nashuaStreet } from './nashua-street.js';
import { backBayFensTrees } from './back-bay-fens-trees.js';
import { backBayFens } from './back-bay-fens.js';
import { langonePark } from './langone-park.js';
import { unionChurch } from './union-church.js';
import { hurleyBuilding } from './hurley-building.js';
import { stata } from './stata.js';
import { greenBuilding } from './green-building.js';
import { riverfront } from './riverfront.js';
import { kendallStation } from './kendall-station.js';
import { kendallNorth } from './main-kendall-north.js';
import { kendallSouth } from './main-kendall-south.js';
import { kendallFronts } from './main-kendall-fronts.js';
import { kendallStreet } from './main-kendall-street.js';
import { commonEdge } from './common-edge.js';
import { commonNorthHeroes } from './common-north.js';
import { wharves } from './wharves.js';
import { stateblock } from './stateblock.js';
import { mercantile } from './mercantile.js';
import { ashburton } from './ashburton.js';
import { commercialstreet } from './commercialstreet.js';
import { mfa } from './mfa.js';
import { gardner } from './gardner.js';
import { boylstonFenway } from './boylston-fenway.js';
import { fenwayBoylston } from './fenway-boylston.js';
import { huntingtonAvenue } from './huntington-avenue.js';
import { isec } from './isec.js';
import { grainExchange } from './grain-exchange.js';
import { oldCityHall } from './old-city-hall.js';
import { kingsChapel } from './kings-chapel.js';
import { hatchShell } from './hatch-shell.js';
import { churchAdvent } from './church-advent.js';
import { lucas } from './lucas.js';
import { franklinUnion } from './franklin-union.js';
import { bostonBallet } from './boston-ballet.js';
import { atelier505 } from './atelier-505.js';
import { concordChurch } from './concord-church.js';
import { torreUnidad } from './torre-unidad.js';
import { tentCity } from './tent-city.js';
import { stMarys } from './st-marys.js';
import { thompsonSquare } from './thompson-square.js';
import { building149 } from './building-149.js';
import { chainForge } from './chain-forge.js';
import { ropewalk } from './ropewalk.js';
import { musterHouse } from './muster-house.js';
import { commandantsHouse } from './commandants-house.js';
import { citySquare } from './city-square.js';
import { bunkerHillMuseum } from './bunker-hill-museum.js';
import { hoosacStores } from './hoosac-stores.js';
import { wharfIslands } from './wharf-islands.js';
import { medians } from './road-medians.js';
import { leverettCircle } from './leverett-clubs.js';
import { hancockSide } from './stuart-hancock.js';
import { arlingtonSide } from './stuart-arlington.js';
import { theatreSide } from './stuart-theatre.js';
import { stuartFronts } from './stuart-fronts.js';
import { stuartStreet } from './stuart-street.js';
import { boylstonBridge } from './boylston-bridge.js';
import { museumDam } from './museum-dam-list.js';
import { charlesStreetEdge } from './charles-street-edge.js';
import { parkCornerHeroes } from './park-corner-plaza.js';
export const HEROES = [...CORNERS, ...osbornCorner, ...sidneyWorks, ...sidneyStreet, ...atlanticAvenue, ...greenwayEdge, ...huntingtonSide, ...highStreetBuildings, ...commonRow, ...commonPavilions, ...theatreRow, ...washingtonStreet, ...parkSquare, ...westend, ...causewayStreet, ...congressStreet, ...symphonyQuarter, ...symphonyGrounds, ...berkleeShops, ...southstation, ...mit, ...constitution, ...bunkerhill, ...science, ...plaza, ...adminBuilding, ...reflectingPool, ...pavers, ...sundaySchool, ...motherChurch, ...postoffice, ...newbury, ...lenox, ...naturalHistory, ...theatres, ...downtown, ...chinatown, ...parkstreet, ...signs, ...fenway, ...garden, ...statehouse, ...oldstatehouse, ...faneuilhall, ...harbour, ...prudential, ...seaport, ...northend, ...hub, ...statuesWest, ...statuesEast, ...symphony, ...postofficeSquare, ...congressSquare, ...exchange, ...sephora, ...cityhallSteps, ...samadams, ...northendShops, ...hanoverShops, ...copleySquare, ...libraryStatues, ...boylstonStores, ...streetBlocks, ...greenway, ...avenue, ...southEnd, ...southEndParks, ...southEndTrees, ...southEndYards, ...centerPlaza, ...oldCorner, ...cityhallPlaza, ...publicMarket, ...marketBlocks, ...marketplace, ...rowesWharf, ...columbusPark, ...harborGrounds, ...greenwaySouth, ...dewey, ...hynes, ...boylstonStations, ...transitBuilding, ...berkeley, ...backStreet, ...riversideShops, ...memorialTower, ...morseSchool, ...magazineBridge, ...fordAssembly, ...regency, ...riverBoathouse, ...microCenter, ...lansdowne, ...kenmore, ...teaParty, ...warrenTavern, ...fortPoint, ...conventionCenter, ...landmarkCenter, ...atlanticWharf, ...cambridgeSide, ...commonwealthPier, ...moakley, ...fanPier, ...seaportBoulevard, ...seaportStretches, ...seaportCorners, ...summerStreets, ...fishPier, ...cassinYoung, ...navyYard, ...northPoint, ...nashuaStreet, ...backBayFens, ...backBayFensTrees, ...langonePark, ...unionChurch, ...hurleyBuilding, ...stata, ...greenBuilding, ...riverfront, ...kendallStation, ...wharves, ...stateblock, ...mercantile, ...ashburton, ...commercialstreet, ...mfa, ...gardner, ...boylstonFenway, ...fenwayBoylston, ...huntingtonAvenue, ...isec, niketown, ...grainExchange, ...oldCityHall, ...kingsChapel, ...hatchShell, ...churchAdvent, ...lucas, ...franklinUnion, ...bostonBallet, ...atelier505, ...concordChurch, ...torreUnidad, ...tentCity, ...stMarys, ...thompsonSquare, ...building149, ...chainForge, ...ropewalk, ...musterHouse, ...commandantsHouse, ...citySquare, ...bunkerHillMuseum, ...hoosacStores, ...wharfIslands, ...medians, ...hancockSide, ...arlingtonSide, ...theatreSide, ...stuartFronts, ...stuartStreet, ...kendallNorth, ...kendallSouth, ...kendallFronts, ...kendallStreet, ...commonEdge, ...boylstonBridge, ...commonNorthHeroes, ...leverettCircle, ...museumDam, ...charlesStreetEdge, ...parkCornerHeroes];
export { Kit, createMaterials };
export { createHighways } from './highways.js';
export { createCanopyFar } from './canopy-far.js';
export const dress = fabric.dress, whole = fabric.whole;
export const town = fabric.town;
export const leaveTown = fabric.leaveTown;
export const townOf = fabric.townOf;
// The flat top of a building buildings.js drew itself: true when fabric.js drew it, plant and all.
export const roofTop = (b, P, k, district, ring, y) => !!fabric.roofTop?.(b, P, k, district, ring, y);

// A building is written once, in its home district. Every district whose map covers it shows it too.
const spot = h => { const pts = h.outline.flat(), xs = pts.map(p => p[0]), zs = pts.map(p => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2]; };
const here = key => HEROES.filter(h => h.home === key || within(MAPS[key], ...convert(h.home, key, ...spot(h)), -4));
const moved = (h, key) => h.home === key ? h.outline : h.outline.map(r => r.map(p => convert(h.home, key, ...p)));
// The distant boxes standing where a hero marked `clear` is built: world.js leaves them out of the horizon layer.
// world.js asks this for every horizon box, so each district's cleared outlines are worked out once.
const boxes = new WeakMap();
const holds = (p, r) => {
  let b = boxes.get(r);
  if (!b) { b = [Infinity, Infinity, -Infinity, -Infinity]; for (const [x, z] of r) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], z); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], z); } boxes.set(r, b); }
  return p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3] && inside(p, r);
};
const clearRings = new Map();
const probe = [0, 0];
export const horizonCleared = (home, x, z) => {
  if (!clearRings.has(home)) clearRings.set(home, here(home).filter(h => h.clear).flatMap(h => moved(h, home)));
  probe[0] = x; probe[1] = z; const rings = clearRings.get(home);
  for (let i = 0; i < rings.length; i++) if (holds(probe, rings[i])) return true;
  return false;
};

const middle = f => { let x = 0, z = 0; const n = f.length / 2 - 1; for (let i = 0; i < n; i++) { x += f[2 * i]; z += f[2 * i + 1]; } return [x / n, z / n]; };

export const replaced = new Set(HEROES.map(h => h.replaces).filter(Boolean));
const size = f => { let a = 0; for (let i = 0; i < f.length - 2; i += 2) a += f[i] * f[i + 3] - f[i + 2] * f[i + 1]; return Math.abs(a) / 2; };

const slim = f => { let l = 0; for (let i = 0; i < f.length - 2; i += 2) l += Math.hypot(f[i + 2] - f[i], f[i + 3] - f[i + 1]); return 2 * size(f) / l; };   // about the width of a long shed

// Call before createWorld: takes the plain versions out of the map data.
export function claim(data, home) {
  // Kiosks, sheds and stair heads carry no height in OpenStreetMap, so each was given the
  // district's usual height and stood up as a 22 m pillar. One storey is right for these.
  const heights = new Map();
  for (const b of data.buildings) if (!b[4] && !b[7]) heights.set(b[0], (heights.get(b[0]) || 0) + 1);
  const guess = [...heights].sort((a, b) => b[1] - a[1])[0]?.[0];
  for (const b of data.buildings) if (b[0] === guess && !b[4] && !b[7] && (size(b[8]) < 60 || slim(b[8]) < 3.2)) { b[0] = 3.6; b[4] = 1; b[2] = b[3] = 0; }
  // A map file also holds buildings just past its own edge, so a hero marked `wide` is cleared from every map.
  // Those records stay in the list with height 0 and the old height in minH (world.js skips them but still spends their share of the
  // random numbers), so every other building keeps the id, style and colour it had before the hero was added.
  // Park trees a hero asks for (`trees`, points in its home map) go to the street planter, which grows them like any other.
  data.heroTrees = here(home).flatMap(h => (h.trees || []).flatMap(p => h.home === home ? p : convert(h.home, home, ...p)));
  const mine = here(home).filter(h => !h.wide && !h.bare), wide = HEROES.filter(h => h.wide);
  const rings = mine.flatMap(h => moved(h, home)), gone = wide.flatMap(h => moved(h, home)), ghosts = wide.filter(h => h.ghost).flatMap(h => moved(h, home)), stands = wide.filter(h => h.stands).flatMap(h => moved(h, home));
  const cuts = here(home).flatMap(h => h.cut ? moved({ home: h.home, outline: h.cut }, home) : []), hit = (c, set) => set.some(r => holds(c, r));
  data.stands = [];
  data.ghosts = [];   // old footprints of the buildings a `ghost` hero takes over, for the street planner
  for (const h of wide) if (h.ghost && h.home === home) for (const f of h.ghostObstacles || []) data.ghosts.push(f);   // plus the stoops and bays those buildings planned (see pos-obstacles.js)
  for (const h of HEROES) if (h.lawn && (h.home === home || within(MAPS[home], ...convert(h.home, home, ...h.anchor), 60))) for (const r of h.lawn) data.parks.push(['park', h.name, r.flatMap(p => h.home === home ? p : convert(h.home, home, ...p))]);
  if (rings.length || gone.length || cuts.length) data.buildings = data.buildings.flatMap(b => { const c = middle(b[8]); if (hit(c, rings)) return []; if (hit(c, cuts)) { if (hit(c, ghosts)) data.ghosts.push(b[8]); return []; } if (b[0] !== 0 && hit(c, gone)) { if (hit(c, ghosts)) data.ghosts.push(b[8]); if (hit(c, stands)) data.stands.push(b[8]); return [[0, b[0], 0, 0, b[4], b[5], b[6], b[7], b[8]]]; } return [b]; });
  squareFronts(data, home);
}

export function createHeroes(T, world, home, { mobile = false, streamed = false, crew = null, wire = () => {}, materials = createMaterials(T, mobile) } = {}) {
  const group = new T.Group();
  group.name = 'Aerial heroes';
  // Without a world this is a neighbour drawn from afar: the first district that covers a building shows it.
  const taken = new Set(world ? [] : KEYS.slice(0, KEYS.indexOf(home)).flatMap(here)), mine = here(home).filter(h => !taken.has(h));
  const late = [];   // collision walls of `ghost` heroes, added by settle() once the streets are planned
  const list = mine.map(h => {
    const rings = moved(h, home), pts = rings.flat(), [x, z] = spot({ outline: rings });
    const holder = new T.Group();
    holder.name = h.name;
    if (h.home !== home) { const [a, b] = convert(h.home, home, 0, 0); holder.position.set(a, 0, b); holder.rotation.y = MAPS[h.home].angle - MAPS[home].angle; }
    const lay = world && h.drape && h.home !== home ? (holder.updateMatrix(), holder.matrix.clone()) : null;
    if (lay) { holder.position.set(0, 0, 0); holder.rotation.y = 0; }
    if (!streamed) group.add(holder);
    const solid = r => h.ghost ? late.push(r) : world.addObstacle(r);
    if (world && !h.open) for (const r of rings) solid(tidy(r));
    if (world && h.walls) for (const l of h.walls) solid(h.home === home ? l : l.map(q => convert(h.home, home, ...q)));
    return { h, rings, holder, x, z, half: Math.max(...pts.map(p => Math.hypot(p[0] - x, p[1] - z))), error: h.error || [.15, .8, 3], made: [], lod: -1, lay };
  });
  function* raise(e, lod, cargo = null) {
      const k = new Kit(T, lod, mobile);
      if (cargo) yield* unload(T, k, e.h, cargo, world ? home : null, world); else e.h.build(k, world ? home : null, world);
      yield;
      const made = k.build(materials);
      for (const o of k.extras) if (o.isInstancedMesh && o.name === 'foliage') sparse(o);
      made.userData.triangles = k.triangles;
      // Beacon's tile callback drapes raw vertices, before district transforms.
      // Sample the ground at the base instead so the landmark stays level.
      if (e.lay) {
        made.traverse(m => { if (m.geometry) m.geometry.applyMatrix4(e.lay); });
        wire(made);
      } else if (world && e.h.home !== home) {
        const [x,z] = e.h.anchor ? convert(e.h.home, home, ...e.h.anchor) : [e.x,e.z];
        const probes = new T.Group(), parts = [];
        made.traverse(m => {
          if (!m.material) return;
          parts.push(m);
          probes.add(new T.Mesh(new T.BufferGeometry().setFromPoints([new T.Vector3(x,0,z)]), m.material));
        });
        wire(probes);
        parts.forEach((m, i) => { m.material = probes.children[i].material; m.customDepthMaterial ??= probes.children[i].customDepthMaterial; });
        e.holder.position.y = probes.children[0]?.geometry.attributes.position.getY(0) || 0;
        for (const p of probes.children) p.geometry.dispose();
      } else wire(made);
      if (streamed && lod < 2 && !e.turf) { yield; e.turf = harvest(made, e.h.open || e.half < 9); }
      yield* condenseSteps(made);
      if (streamed && !e.holder.parent) group.add(e.holder);
      e.holder.add(made);
      return made;
  }
  function show(e, lod, soft) {
    if (!e.made[lod]) e.made[lod] = finish(raise(e, lod));
    if (e.job) { e.job.dead = true; e.job = null; }
    e.settle?.();
    const from = e.made[e.lod], to = e.made[lod];
    const settled = () => { e.settle = null; e.made.forEach((m, i) => { if (m) m.visible = i === e.lod; }); };
    e.lod = lod;
    settled();
    if (soft && from && from !== to) { from.visible = true; e.settle = crossfade(from, to, settled); }
  }
  const local = new T.Vector3(), front = new T.Vector3(), inward = new T.Matrix4();
  // Returns true when something changed, so shadows can refresh. `all` makes every swap at once.
  function update(camera, pixels, all = false, soft = false) {
    local.copy(camera.position);
    group.worldToLocal(local);
    const scale = pixels / (2 * Math.tan(camera.fov * Math.PI / 360)), limit = mobile ? 2 : 1.1;
    camera.getWorldDirection(front).transformDirection(inward.copy(group.matrixWorld).invert());
    let changed = false, first = null, best = Infinity;
    for (const e of list) {
      const flat = Math.max(0, Math.hypot(local.x - e.x, local.z - e.z) - e.half);
      const d = Math.max(1, Math.hypot(flat, Math.max(0, local.y - e.h.height)));
      let want = 2;
      while (want > 0 && e.error[want] * scale / d > limit * (want === e.lod ? 1.15 : 1)) want--;
      if (mobile && want === 0 && d > 45) want = 1;
      if (want === e.lod) continue;
      if (soft && e.job) continue;
      if (all) { show(e, want, soft); changed = true; continue; }
      const seen = (e.x - local.x) * front.x + (e.z - local.z) * front.z > -e.half, rank = (e.lod < 0 ? 0 : 1) * 1e4 + (want > e.lod && e.lod >= 0 ? 1e5 : 0) + d * (seen ? 1 : 4);
      if (rank < best) { best = rank; first = [e, want]; }
    }
    if (first && soft && crew?.up() && !first[0].made[first[1]]) order(...first);
    else if (first) { show(...first, soft); changed = true; }
    return changed;
  }
  const queue = [];
  function order(e, lod) {
    if (!crew.room()) return;
    const job = e.job = { e, lod, dead: false };
    crew.send(e.h, lod, world ? home : null, cargo => { if (!job.dead) { job.steps = raise(e, lod, cargo); queue.push(job); } });
  }
  function work(until) {
    let changed = false;
    while (queue.length && performance.now() < until) {
      const job = queue[0], { e, lod } = job;
      if (!job.dead || job.begun) {
        job.begun = true;
        const step = job.steps.next();
        if (!step.done) continue;
        if (job.dead) { step.value.removeFromParent(); step.value.traverse(m => { m.geometry?.dispose(); if (m.isInstancedMesh) m.dispose(); discard(m); }); }
        else { e.job = null; e.made[lod] = step.value; show(e, lod, true); changed = true; }
      }
      queue.shift();
    }
    return changed;
  }
  // A hero's `after(world, streets, to)` runs here too: the lamps and trees are planted, so it may take one out without moving the others.
  // `to(x, z)` turns the hero's home-district metres into this district's.
  const settle = streets => {
    if (!world) return;
    for (const r of late.splice(0)) world.addObstacle(r);
    for (const e of list) e.h.after?.(world, streets, (x, z) => e.h.home === home ? [x, z] : convert(e.h.home, home, x, z));
  };
  return { group, update: owned(update), work: owned(work), list, settle, materials, get triangles() { return list.reduce((a, e) => a + (e.made[e.lod]?.userData.triangles || 0), 0); } };
}

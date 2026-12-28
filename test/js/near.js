import { convert } from './aerial/maps.js';

const CLOSE = .11, OPEN = .4, HIGH = .6, CELL = 20, floor = Math.floor;

function walled(world, x, z, r, top) {
  const hash = world?.edgeHash;
  if (!hash) return false;
  for (let i = floor((x - r) / CELL); i <= floor((x + r) / CELL); i++) for (let j = floor((z - r) / CELL); j <= floor((z + r) / CELL); j++) {
    const cell = hash.get(i * 65536 + j);
    if (!cell) continue;
    for (let k = 0; k < cell.length; k++) {
      const [b, e] = cell[k];
      if (b.broken || b.ghost || b.minH > top) continue;
      const ax = e.p0[0], az = e.p0[1], ux = e.p1[0] - ax, uz = e.p1[1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)));
      if ((x - ax - ux * t) ** 2 + (z - az - uz * t) ** 2 < r * r) return true;
    }
  }
  return false;
}

function bulky(world, x, z, r) {
  if (!world?.bulk) return false;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a) * r, s = Math.sin(a) * r; if (world.bulk(x + c, z + s) || world.bulk(x + c / 2, z + s / 2)) return true; }
  return false;
}

function beside(list, x, z, r) {
  if (list) for (let i = 0; i < list.length; i++) { const o = list[i], q = r + (o.hl || o.r || .35); if ((o.x - x) ** 2 + (o.z - z) ** 2 < q * q) return true; }
  return false;
}

export function createNear({ scene, camera, state, walker }) {
  const page = document.documentElement;
  let open = false;
  function crowded(city, mates, game, eye) {
    const { x, y, z } = camera.position, up = y - eye, k = open ? 1 : 1.3;
    if (up < .55 || /\b(bars|atlot)\b/.test(page.className) || state.push) return true;
    if (!state.fly && !state.overview && walker.mix > 0 && !(walker.reach > 1.15 * k)) return true;
    for (const o of scene.children) if (o.visible && (o.isMesh || o.children.length) && (o.position.x || o.position.z) && o.position.distanceToSquared(camera.position) < 1.44) return true;
    const r = (up > 2.1 ? 1.9 : .95) * k;
    if (walled(city.world, x, z, r, up + 1) || bulky(city.world, x, z, r) || city.world.buildingAt?.(x, z)?.h > up) return true;
    for (const m of mates) { const [a, b] = convert(city.key, m.city.key, x, z); if (walled(m.city.world, a, b, r, up + 1) || bulky(m.city.world, a, b, r)) return true; }
    if (up > 4) return false;
    if (beside(game?.mods?.cast?.actors, x, z, .7 * k) || beside(game?.mods?.motors?.cars, x, z, .7 * k)) return true;
    for (const c of [city, ...mates.map(m => m.city)]) {
      if (!c.life) continue;
      const [a, b] = c === city ? [x, z] : convert(city.key, c.key, x, z);
      if (beside(c.life.traffic?.sim?.list, a, b, .7 * k) || beside(c.life.traffic?.sim?.guests, a, b, .7 * k) || c.life.people?.hit(a, b, .7 * k)) return true;
    }
    return false;
  }
  return {
    get open() { return open; },
    update({ city, mates, game, inside, high, eye }) {
      open = !high && !inside && !crowded(city, mates, game, eye);
      const near = high ? HIGH : open ? OPEN : CLOSE, far = high ? 4600 : 2250;
      if (camera.near === near && camera.far === far) return;
      camera.near = near; camera.far = far; camera.updateProjectionMatrix();
    },
  };
}

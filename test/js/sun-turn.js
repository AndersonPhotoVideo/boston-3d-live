import { MAPS, out } from './aerial/maps.js';

const EDGE = [[-1145, -550], [-735, -550], [-565, -500], [-545, -280], [-400, -10], [-285, 170], [-135, 520], [-85, 780], [-20, 800], [-20, 845], [-240, 905], [-400, 1060], [-740, 1190], [-900, 1285],
  [-1880, 1285], [-2095, 1190], [-2150, 900], [-2150, 530], [-2195, 440], [-2205, 60], [-2160, -15], [-1830, -110], [-1490, -205], [-1145, -305]], SPARE = 75, EASE = 220;

function outside(e, s) {
  let best = Infinity, within = false;
  for (let i = 0, j = EDGE.length - 1; i < EDGE.length; j = i++) {
    const [ax, az] = EDGE[j], [bx, bz] = EDGE[i], dx = bx - ax, dz = bz - az;
    if (bz > s !== az > s && e < (ax - bx) * (s - bz) / (az - bz) + bx) within = !within;
    const t = Math.min(1, Math.max(0, ((e - ax) * dx + (s - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(ax + t * dx - e, az + t * dz - s));
  }
  return within ? 0 : Math.max(0, best - SPARE);
}

export function sunTurn(key, x, z) {
  const t = Math.min(1, outside(...out(MAPS[key], x, z)) / EASE);
  return (1 - t * t * (3 - 2 * t)) * MAPS.backbay.angle - MAPS[key].angle;
}

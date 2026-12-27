import { SURF, rng, centre } from './kit.js';
import { front, xyz, slab, pane, beam, glazed, sashWindow, archedWindow, ironRail } from './wall-parts.js';
import { BACKS, GARAGE, FENCE } from './back-street-data.js';

const IRON = '#23262a', SILL = '#a79c8b', BROWNSTONE = '#6b4a3c', WOOD = '#8a7358', COPING = '#a09688';
const FRAMES = ['#2b3033', '#e4dfd2', '#26382f', '#4a2f28', '#d9d4c6'], DOORS = ['#e3ded2', '#4b5a50', '#5a3a30', '#33383d', '#8d8a80'];
const A = SURF.ASHLAR;

function rollDoor(k, f, s, w, h, colour, y = .02) {
  pane(k, f, s - w / 2, s + w / 2, y, y + h, colour, { d: .07 });
  if (k.lod > 1) return;
  slab(k, f, s - w / 2 - .16, s + w / 2 + .16, 0, .16, y + h, y + h + .26, SILL, { finish: A, bottom: true });
  for (const e of [-1, 1]) slab(k, f, s + e * (w / 2 + .06) - .06, s + e * (w / 2 + .06) + .06, 0, .14, y, y + h, '#cfc9bb');
  if (k.lod) return;
  for (let i = 1; i < 4; i++) slab(k, f, s - w / 2, s + w / 2, .05, .1, y + h * i / 4 - .02, y + h * i / 4 + .02, '#6f6c65');
  if (w > 2) for (let i = 0; i < 4; i++) pane(k, f, s - w / 2 + w * (i + .18) / 4, s - w / 2 + w * (i + .82) / 4, y + h * .8, y + h * .94, '#3b464c', { d: .1 });
}
function backDoor(k, f, s, y, colour) {
  pane(k, f, s - .5, s + .5, y, y + 2.15, colour, { d: .08 }); if (k.lod > 1) return;
  slab(k, f, s - .62, s + .62, 0, .16, y + 2.15, y + 2.35, SILL, { finish: A, bottom: true });
  for (const e of [-1, 1]) slab(k, f, s + e * .56 - .06, s + e * .56 + .06, 0, .13, y, y + 2.15, '#cfc9bb');
  pane(k, f, s - .3, s + .3, y + 1.2, y + 1.95, '#47535a', { d: .1 });
}
function bayWindow(k, f, s, w, y0, y1, floors, frame, wall) {
  const d = 1.05, c = .75, P = [[s - w / 2, .02], [s - w / 2 + c, d], [s + w / 2 - c, d], [s + w / 2, .02]].map(([a, b]) => f.at(a, b));
  for (let i = 0; i < 3; i++) {
    const g = front(P[i], P[i + 1]);
    k.wall(g.a, g.b, y0, y1, { wall, finish: SURF.PAINT, blank: true });
    for (const y of floors) glazed(k, g, g.L / 2, y + .85, g.L - .36, 1.95, { frame, bars: [i === 1 ? 1 : 0, 1], d: .04 });
  }
  const ring = [...P, f.at(s + w / 2, -.05), f.at(s - w / 2, -.05)];
  k.poly(ring.map(p => [p[0], y1, p[1]]), '#54575a', 0, [0, 1, 0]); k.poly(ring.map(p => [p[0], y0, p[1]]), wall, 0, [0, -1, 0]);
  if (k.lod < 2) for (const y of [y0, y1]) k.sweep(P, y - .08, [[0, 0], [.14, 0], [.14, .2], [0, .2]], frame, { closed: false });
}
function decks(k, f, s, w, floors, wood) {
  const d = 1.75, col = wood ? WOOD : IRON;
  for (const y of floors) {
    slab(k, f, s - w / 2, s + w / 2, .02, d, y - .14, y, wood ? '#7b6750' : '#34383c', { bottom: true });
    if (k.lod > 1) continue;
    ironRail(k, f, s - w / 2 + .04, s + w / 2 - .04, d - .05, y, 1.02, col, wood ? .22 : .18);
    for (const e of [-1, 1]) { const q = s + e * (w / 2 - .04); slab(k, f, q - .03, q + .03, .05, d, y + .97, y + 1.02, col); if (!k.lod) for (let i = 1; i < 6; i++) slab(k, f, q - .03, q + .03, d * i / 6, d * i / 6 + .07, y, y + 1, col); beam(k, xyz(f, q, .06, y - 1.2), xyz(f, q, d - .15, y - .14), .09, col); }
  }
}

function rear(k, W) {
  const [bx, bz, ax, az, lo, hi, wall, seed] = W, f = front([ax, az], [bx, bz]), L = f.L, r = rng(seed * 7919 + 5), H = hi - lo;
  const ground = lo < .5, frame = FRAMES[Math.floor(r() * FRAMES.length)], trim = r() < .55 ? SILL : BROWNSTONE, arched = r() < .3;
  const first = ground ? 3.3 : Math.ceil((lo - 3.3) / 3.35 - .01) * 3.35 + 3.3, usable = hi - 3.3 - .5, nF = Math.max(1, Math.round(usable / 3.35)), fh = usable / nF, floors = [];
  for (let i = 0; i < nF; i++) { const y = 3.3 + i * fh; if (y + .7 >= lo) floors.push(y); }
  const style = r(), wide = L > 5.2, mid = L * (r() < .5 ? .32 : .68), special = wide && floors.length > 1 ? style < .34 ? 'bay' : style < .7 ? 'deck' : 'flat' : 'flat';
  const sw = Math.min(3.3, L * .42), n = Math.max(1, Math.round((L - .8) / 2.15));
  if (special === 'bay') bayWindow(k, f, mid, sw, floors[0] + .2, floors[Math.min(2, floors.length - 1)] + fh - .15, floors.slice(0, 3), frame, r() < .5 ? wall : '#6e6a5e');
  if (special === 'deck') { const fl = floors.slice(ground ? 0 : 1, 4); decks(k, f, mid, sw, fl, r() < .45); }
  floors.forEach((y, i) => {
    for (let j = 0; j < n; j++) {
      const s = .4 + (L - .8) * (j + .5) / n, near = Math.abs(s - mid) < sw / 2 + .55;
      if (special === 'bay' && i < 3 && near) continue;
      if (special === 'deck' && near && i >= (ground ? 0 : 1) && i < 4) continue;
      const w = Math.min(1.12, (L - .8) / n - .5), h = i === floors.length - 1 ? Math.min(1.6, fh - 1.35) : Math.min(1.95, fh - 1.2);
      if (w < .55) continue;
      if (arched && !k.mobile) archedWindow(k, f, s, y + .8, w, h + .15, { wall, ring: BROWNSTONE, width: .2, jamb: 0, frame, bars: [0, 1], depth: .1, finish: SURF.BRICK, wallFinish: SURF.BRICK });
      else sashWindow(k, f, s, y + .8, w, h, { trim, frame, bars: [0, 1], finish: A });
      if (arched && !k.lod) slab(k, f, s - w / 2 - .14, s + w / 2 + .14, 0, .2, y + .64, y + .8, trim, { finish: A, bottom: true });
    }
    if (special === 'deck' && i >= (ground ? 0 : 1) && i < 4) glazed(k, f, mid, y + .04, Math.min(2.1, sw - .6), 2.25, { frame, bars: [1, 0], d: .07 });
  });
  if (ground) {
    const colour = DOORS[Math.floor(r() * DOORS.length)], doorS = L - .95;
    if (L > 4.4) { const w = Math.min(L - 2.9, r() < .4 && L > 7.6 ? 4.7 : 2.6); rollDoor(k, f, .55 + w / 2, w, 2.35, colour); }
    if (L > 2.6) backDoor(k, f, doorS, .02, DOORS[Math.floor(r() * DOORS.length)]);
    if (k.lod < 2) slab(k, f, 0, L, 0, .12, 2.92, 3.08, trim, { finish: A, bottom: true });
    k.bulbs([[...xyz(f, doorS - .85, .18, 2.3), '#ffdba6']], .08, 1.7);
  }
  if (k.lod > 1) return;
  slab(k, f, 0, L, -.02, .22, hi - .34, hi - .06, trim, { finish: A, bottom: true });
  const [x, z] = f.at(.16, .13); k.cyl(x, z, .07, .07, lo + .02, hi - .3, '#5c4a3c', { seg: 6, cap: false });
}

function garage(k, walls) {
  for (const [bx, bz, ax, az] of walls) {
    const f = front([ax, az], [bx, bz]), L = f.L, n = Math.max(1, Math.round(L / 5.6)), step = L / n, h = GARAGE.h;
    for (let i = 0; i < n; i++) { const s = step * (i + .5); if (step < 3) continue; rollDoor(k, f, s, step - 1.7, 2.6, ['#d9d3c4', '#5b6259', '#c9c2b2', '#48403a'][(i * 5 + 1) % 4]); k.bulbs([[...xyz(f, s, .22, 3.2), '#ffdba6']], .08, 1.7); }
    if (k.lod > 1) continue;
    for (let i = 0; i <= n; i++) { const s = Math.min(L - .3, Math.max(.3, step * i)); slab(k, f, s - .3, s + .3, 0, .16, 0, h - .1, '#7a5145', { finish: SURF.BRICK }); }
    slab(k, f, 0, L, -.25, .24, h - .1, h + .16, COPING, { finish: A, bottom: true });
    ironRail(k, f, .1, L - .1, -.1, h + .16, 1, IRON, .5);
    const r = rng(77 + Math.round(L));
    for (let i = 0; i < n; i++) { const s = step * (i + .5); slab(k, f, s - 1.1, s + 1.1, -1.1, -.55, h + .02, h + .55, '#4b3d33'); if (!k.lod) for (let j = 0; j < 5; j++) { const [x, z] = f.at(s - .85 + j * .42, -.82); k.dome(x, z, .28 + r() * .08, h + .5, .4 + r() * .35, ['#3f5a34', '#4c6a3b', '#35502f'][j % 3], { seg: 7, rings: 3 }); } }
  }
}

function fence(k, line) {
  if (k.lod > 1) return;
  for (let i = 0; i < line.length - 1; i++) {
    const f = front(line[i], line[i + 1]), n = Math.max(1, Math.round(f.L / 3));
    for (const y of [.12, 1.42]) slab(k, f, 0, f.L, -.035, .035, y, y + .06, IRON);
    for (let j = 0; j <= n; j++) { const [x, z] = f.at(f.L * j / n); k.cyl(x, z, .045, .045, 0, 1.58, IRON, { seg: 6 }); }
    if (k.lod || k.mobile) continue;
    for (let j = 0; j < f.L / .38; j++) for (const e of [-1, 1]) { const a = j * .38, b = a + e * 1.3; if (b < 0 || b > f.L) continue; const p = xyz(f, a, 0, .15), q = xyz(f, b, 0, 1.42), w = .007; for (const o of [-1, 1]) k.poly([[p[0] - f.u[0] * w, p[1], p[2] - f.u[1] * w], [p[0] + f.u[0] * w, p[1], p[2] + f.u[1] * w], [q[0] + f.u[0] * w, q[1], q[2] + f.u[1] * w], [q[0] - f.u[0] * w, q[1], q[2] - f.u[1] * w]], IRON, 0, [f.n[0] * o, 0, f.n[1] * o]); }
  }
}

const BLOCK = 90, groups = new Map();
for (const w of BACKS) { const key = Math.floor((w[0] + w[2]) / 2 / BLOCK); (groups.get(key) || groups.set(key, []).get(key)).push(w); }
const ringOf = pts => { const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs) + .5; return [[a, c], [b, c], [b, d], [a, d]]; };
export const backStreet = [...groups].map(([key, list]) => ({
  name: 'Back Street ' + key, home: 'backbay', bare: true, open: true, outline: [ringOf(list.flatMap(w => [[w[0], w[1]], [w[2], w[3]]]))], height: Math.max(...list.map(w => w[5])), error: [.15, .8, 3],
  build(k) { for (const w of list) rear(k, w); },
}));
for (const [name, walls] of [['west', GARAGE.walls.slice(0, 3)], ['east', GARAGE.walls.slice(3)]]) backStreet.push({ name: 'Back Street garage ' + name, home: 'backbay', bare: true, open: true, outline: [ringOf(walls.flatMap(w => [[w[0], w[1]], [w[2], w[3]]]))], height: 6, error: [.15, .8, 3], build: k => garage(k, walls) });
FENCE.forEach((line, i) => backStreet.push({ name: 'Back Street fence ' + i, home: 'backbay', bare: true, open: true, outline: [ringOf(line)], height: 2, error: [.1, .5, 2], build: k => fence(k, line) }));

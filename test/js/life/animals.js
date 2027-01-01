import { onTod } from '../night.js';
import { drawSteps, ROW } from './animals-draw.js';
import { rig, Pose, facing } from './animals-motion.js';

const { min, max, abs, hypot, sin, cos, sqrt, floor, PI } = Math, TAU = PI * 2, DIR = new URL('../../assets/animals/', import.meta.url).href;
const turn = a => a - TAU * Math.round(a / TAU), clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => t * t * (3 - 2 * t), step = (a, b, v) => ease(clamp((v - a) / (b - a), 0, 1));
const hash = (x, z) => { let h = Math.imul(Math.round(x * 10), 374761393) ^ Math.imul(Math.round(z * 10), 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const rnd = (a = 1, b = 0) => b + (a - b) * Math.random(), pick = list => list[floor(Math.random() * list.length)];
const LEVEL = { lagoon: -.3, storrow: -.3, charles: -.6 }, TOP = [2.5, 2.1, 1.9], GROUND = .4, WET = .55;

const FLOCKS = [
  ['lagoon', -338, 226, 'swan swan'], ['lagoon', -392, 62, 'swan swan'],
  ['lagoon', -352, 196, 'drake hen drake hen hen', 2], ['lagoon', -366, 268, 'drake hen drake', 1], ['lagoon', -300, 206, 'hen+7', 0],
  ['lagoon', -398, 48, 'drake hen hen drake', 2], ['lagoon', -368, 100, 'hen+5', 0], ['lagoon', -374, 128, 'drake hen', 1],
  ['lagoon', -312, 244, 'drake hen drake hen hen drake', 3], ['lagoon', -345, 160, 'drake hen hen', 2], ['lagoon', -408, 92, 'drake drake hen hen', 2], ['lagoon', -330, 280, 'hen+6', 0],
  ['storrow', -830, -95, 'drake hen drake hen', 2], ['storrow', -960, -15, 'drake hen drake', 2], ['storrow', -1075, 26, 'hen+7', 0], ['storrow', -1250, 90, 'drake hen hen drake', 2], ['storrow', -1320, 122, 'swan swan'],
  ['storrow', -775, -138, 'swan swan'], ['storrow', -770, -120, 'drake hen drake hen', 2], ['storrow', -905, -40, 'drake hen hen', 1], ['storrow', -1020, 12, 'hen+6', 0], ['storrow', -1120, 32, 'drake drake hen hen', 2],
  ['storrow', -1180, 62, 'swan swan'], ['storrow', -1390, 150, 'drake hen drake hen hen', 2], ['storrow', -1480, 178, 'swan'], ['storrow', -1540, 200, 'hen+5', 0],
  ['charles', -880, -92, 'swan swan'], ['charles', -930, -72, 'drake hen drake hen', 1], ['charles', -1090, -48, 'drake hen hen', 0], ['charles', -1230, 16, 'swan'], ['charles', -1290, 36, 'drake hen drake', 1],
  ['charles', -1480, 92, 'hen+6', 0], ['charles', -1610, 150, 'swan swan'], ['charles', -1640, 190, 'drake hen drake hen', 1], ['charles', -760, -208, 'drake hen', 0],
];

async function load() {
  const get = async f => { const r = await fetch(DIR + f); if (!r.ok) throw Error(f + ' ' + r.status); return r; };
  const [info, trunks, bytes] = await Promise.all([get('places.json').then(r => r.json()), get('trunks.json').then(r => r.json()), get('places.bin').then(r => r.arrayBuffer())]);
  let raw = bytes; const b = new Uint8Array(bytes);
  if (b[0] === 31 && b[1] === 139) raw = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const maps = {};
  for (const m of info.maps) {
    const d = new Int8Array(raw, m.at, m.w * m.h), { w, h, step: s } = m, at = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? -127 : d[j * w + i];
    maps[m.name] = (x, z) => { const u = (x - m.x) / s - .5, v = (z - m.z) / s - .5, i = floor(u), j = floor(v), a = u - i, c = v - j; return ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - c) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * c) * .1; };
    maps[m.name].box = [m.x, m.z, m.x + w * s, m.z + h * s];
  }
  return { maps, trunks };
}

function* plan(T, { world, height, mobile, trees }) {
  const draw = yield* drawSteps(T, mobile), { maps, trunks } = yield load(), skel = rig(draw.meta.skeletons, draw.clips);
  const sees = mobile ? { bird: 78, swan: 150, squirrel: 46, wake: 78 } : { bird: 120, swan: 240, squirrel: 74, wake: 120 }, most = mobile ? 16 : 28, near = mobile ? [7, 22] : [12, 34];
  const live = [], squirrels = [], homes = new Map(), q = new Float32Array(4), q2 = new Float32Array(4), danger = [], rings = [], stats = { live: 0, rows: [0, 0, 0], decals: 0 };
  let night = 0, clock = 0, look = 0, order = 0, woods = [], woodsOf = null, woodsAt = 0, hush = true, px = 0, pz = 0;
  const offTod = onTod('animals', c => { night = c.night; });
  const floorAt = (x, z) => height(x, z) + world.pavementY(x, z);

  function base(key, x, z) {
    return { key, s: skel[key], pose: new Pose(skel[key]), x, z, y: 0, h: rnd(TAU), v: 0, vy: 0, t: rnd(9), clip: '', from: '', ft: 0, w: 1, blend: .2, rate: 1, size: rnd(1.06, .95), tint: rnd(1.07, .93), fade: 0, want: 1, does: '', left: 0, ly: 0, lp: 0, wy: 0, wp: 0, gaze: 0, pitch: 0, roll: 0, d: 0, lod: 2, calm: 0, seed: rnd(), gx: x, gz: z, yx: 1e9, yz: 1e9, yy: 0, flick: -1, bob: 0 };
  }
  function play(a, clip, blend = .22, from = 0) { if (a.clip === clip) return; a.from = a.clip; a.ft = a.t; a.w = a.from ? 0 : 1; a.blend = blend; a.clip = clip; a.t = from; a.rate = 1; }
  const face = (a, h, most, dt) => { const e = turn(h - a.h); a.h = turn(a.h + clamp(e * 5, -most, most) * dt); return e; };
  function footing(a) { if (hypot(a.x - a.yx, a.z - a.yz) > .12) { a.yx = a.x; a.yz = a.z; a.yy = floorAt(a.x, a.z); } return a.yy; }

  function threat(a, r) {
    let best = 0, tx = 0, tz = 0;
    for (const o of danger) {
      const dx = a.x - o.x, dz = a.z - o.z, d = hypot(dx, dz) + .001, reach = r * o.k + (o.v > 2.4 ? min(o.v, 22) * (o.car ? .75 : .35) * max(0, (dx * o.ux + dz * o.uz) / d) : 0);
      if (d < reach * 2) { const k = clamp(2 - d / reach, 0, 2); if (k > best) best = k; tx += dx / d * k * k; tz += dz / d * k * k; }
    }
    const l = hypot(tx, tz) || 1; threat.x = tx / l; threat.z = tz / l; return best;
  }
  function gather(sight) {
    let n = 0; const p = sight.player, put = (x, z, v, h, k, car) => { const o = danger[n] ||= {}; n++; o.x = x; o.z = z; o.v = abs(v); o.ux = sin(h) * Math.sign(v || 1); o.uz = -cos(h) * Math.sign(v || 1); o.k = k; o.car = car; };
    if (p.y === undefined || abs(p.y - sight.camera.position.y) < 9) put(p.x, p.z, p.speed || 0, p.yaw, p.car ? 1.7 : p.speed > 3.2 ? 1.5 : 1, p.car);
    const R = sees.bird + 12, life = plan.life;
    if (life?.people) for (const a of life.people.list) if (abs(a.x - sight.x) < R && abs(a.z - sight.z) < R && n < 60) put(a.x, a.z, a.v, a.h, a.v > 2.4 ? .8 : .5, false);
    if (life?.traffic) for (const a of life.traffic.list) if (abs(a.x - sight.x) < R && abs(a.z - sight.z) < R && n < 60) put(a.x, a.z, a.v, a.h, .9, true);
    danger.length = n;
  }

  function trunk(t, h, angle, out) {
    const rows = trunks[t.v], k = clamp((h / t.s - .1) / .2, 0, rows.length - 1.001), i = floor(k), f = k - i, a = angle + t.rot, u = ((a / TAU * 16) % 16 + 16) % 16, j = floor(u), g = u - j, r0 = rows[i], r1 = rows[i + 1];
    const mix = r => r[2 + j] * (1 - g) + r[2 + (j + 1) % 16] * g, R = (mix(r0) * (1 - f) + mix(r1) * f) * .001, cx = (r0[0] * (1 - f) + r1[0] * f) * .001, cz = (r0[1] * (1 - f) + r1[1] * f) * .001, lx = cx + cos(a) * R, lz = cz + sin(a) * R, c = cos(t.rot), s = sin(t.rot);
    out.x = t.x + (lx * c + lz * s) * t.s; out.z = t.z + (-lx * s + lz * c) * t.s; out.nx = cos(angle); out.nz = sin(angle); return out;
  }
  const bark = {};
  function frame(out, X, Y, Z) {
    const [a, b, c] = X, [d, e, f] = Y, [g, h, i] = Z, t = a + e + i; let x, y, z, w, s;
    if (t > 0) { s = .5 / sqrt(t + 1); w = .25 / s; x = (f - h) * s; y = (g - c) * s; z = (b - d) * s; }
    else if (a > e && a > i) { s = 2 * sqrt(1 + a - e - i); w = (f - h) / s; x = .25 * s; y = (d + b) / s; z = (g + c) / s; }
    else if (e > i) { s = 2 * sqrt(1 + e - a - i); w = (g - c) / s; x = (d + b) / s; y = .25 * s; z = (h + f) / s; }
    else { s = 2 * sqrt(1 + i - a - e); w = (b - d) / s; x = (g + c) / s; y = (h + f) / s; z = .25 * s; }
    out[0] = x; out[1] = y; out[2] = z; out[3] = w; return out;
  }
  const ax = [0, 0, 0], ay = [0, 0, 0], az = [0, 0, 0];
  function clinging(out, nx, nz, way) {
    const tx = -nz, tz = nx, fy = cos(way), fs = sin(way);
    az[0] = -tx * fs; az[1] = -fy; az[2] = -tz * fs; ay[0] = nx; ay[1] = 0; ay[2] = nz;
    ax[0] = ay[1] * az[2] - ay[2] * az[1]; ax[1] = ay[2] * az[0] - ay[0] * az[2]; ax[2] = ay[0] * az[1] - ay[1] * az[0]; return frame(out, ax, ay, az);
  }
  function toward(out, a, b, t) { let s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, l = 0; for (let i = 0; i < 4; i++) { out[i] = a[i] * (1 - t) + b[i] * s * t; l += out[i] * out[i]; } l = 1 / sqrt(l); for (let i = 0; i < 4; i++) out[i] *= l; return out; }

  const open = (x, z) => maps.ground(x, z) > GROUND, free = (x, z, but) => { for (const t of woods) if (t !== but && abs(t.x - x) < .9 && abs(t.z - z) < .9 && hypot(t.x - x, t.z - z) < .5 * t.s + .12) return false; return true; };
  const clear = (x, z, X, Z, but) => { const l = hypot(X - x, Z - z), n = max(1, Math.ceil(l / .7)); for (let i = 1; i <= n; i++) { const u = x + (X - x) * i / n, v = z + (Z - z) * i / n; if (!open(u, v) && (!but || hypot(u - but.x, v - but.z) > 1.6) || !free(u, v, but)) return false; } return true; };
  const bare = (x, z) => maps.path(x, z) > -.25;
  function spot(a, r0, r1) {
    const t = a.home;
    let best = 1e9, found = 0;
    if (maps.path(t.x, t.z) > -10 && Math.random() < .72) for (let k = 0; k < 30 && found < (a.bold ? 5 : 1); k++) { const g = rnd(TAU), r = rnd(11, r0), x = t.x + cos(g) * r, z = t.z + sin(g) * r; if (bare(x, z) && open(x, z) && hypot(x - a.x, z - a.z) > .7 && free(x, z) && clear(a.x, a.z, x, z, a.home)) { found++; const s = abs(hypot(x - px, z - pz) - 5.5); if (s < best) { best = s; a.gx = x; a.gz = z; a.dash = hypot(x - a.x, z - a.z) > 3.5; } } }
    if (found) return true;
    for (let k = 0; k < 9; k++) { const g = rnd(TAU), r = rnd(r1, r0), x = t.x + cos(g) * r, z = t.z + sin(g) * r; if (open(x, z) && free(x, z) && clear(a.x, a.z, x, z, a.home)) { a.gx = x; a.gz = z; return true; } } return false;
  }

  function mind(a, does, left) { a.does = does; a.left = left; }
  function squirrel(t) {
    const a = base('squirrel', t.x, t.z); a.home = t; a.up = 0; a.g = rnd(TAU); a.cling = 0; a.way = 0; a.on = null; a.bold = hash(t.z, t.x) < .55; a.size = rnd(1.25, 1.1); a.tint = rnd(1.18, 1.02);
    for (let k = 0; k < 30; k++) { const g = rnd(TAU), r = rnd(k < 18 ? 10 : 6, 1.1), x = t.x + cos(g) * r, z = t.z + sin(g) * r; if (open(x, z) && free(x, z) && (k > 17 || bare(x, z))) { a.x = x; a.z = z; break; } if (k === 29) return null; }
    const r = Math.random(); if (r < .5) { mind(a, 'eat', rnd(7, 2)); play(a, 'forage'); } else if (r < .8) { mind(a, 'sit', rnd(9, 3)); play(a, 'sit'); } else { mind(a, 'still', rnd(3, 1)); play(a, 'freeze'); }
    a.gx = a.x; a.gz = a.z; return a;
  }
  function flee(a) {
    let best = null, score = 1e9;
    for (const t of woods) { const dx = t.x - a.x, dz = t.z - a.z, d = hypot(dx, dz); if (d > 15 || maps.ground(t.x, t.z) < .2) continue; const s = d * (1.5 - (dx * threat.x + dz * threat.z) / (d + .1)) + (d > .8 && !clear(a.x, a.z, t.x, t.z, t) ? 12 : 0); if (s < score) { score = s; best = t; } }
    a.to = best || a.home; mind(a, 'flee', 9); play(a, 'run', .08); a.flick = -1;
  }
  function squirrelStep(a, dt) {
    const fear = a.mute > 0 ? 0 : threat(a, a.on ? 2.8 : a.bold ? 2.7 : 4); a.mute = max(0, (a.mute || 0) - dt); a.bored = max(0, (a.bored || 0) - dt); a.left -= dt; a.roll = 0;
    if (a.on) {
      const t = a.on, top = TOP[t.v] * t.s; let speed = 0;
      if (a.does === 'up') {
        speed = 2.3 * clamp((a.goal - a.up) * 4, .12, 1); a.way *= 1 - min(1, dt * 7);
        if (a.up >= a.goal - .05) { mind(a, 'hold', rnd(9, 4)); }
      } else if (a.does === 'hold') {
        if (fear > .9) { const g = Math.atan2(threat.z, threat.x), e = turn(g - a.g); if (abs(e) > .5) { a.g = turn(a.g + clamp(e, -1, 1) * 2.6 * dt); a.way += (Math.sign(e) * 1.5 - a.way) * min(1, dt * 10); speed = .8; } else a.way *= 1 - min(1, dt * 7); a.left = max(a.left, 3); if (a.goal < top && fear > 1.3) { a.goal = top; mind(a, 'up', 9); } }
        else { const head = a.left < 2.2 ? PI : 0; a.way += turn(head - a.way) * min(1, dt * 6); if (abs(turn(head - a.way)) > .3) speed = .35; if (a.left < 0) mind(a, 'down', 9); else if (a.flick < 0 && Math.random() < dt * .5) a.flick = 0; }
      } else {
        a.way += turn(PI - a.way) * min(1, dt * 8); speed = 1.1; a.up -= speed * dt;
        if (fear > 1) { a.goal = min(top, a.up + rnd(1.4, .6)); mind(a, 'up', 9); }
        if (a.up < .16) { a.h = Math.atan2(cos(a.g), -sin(a.g)); a.off = 0; a.on = null; trunk(t, .1, a.g, bark); a.x = bark.x + bark.nx * .16; a.z = bark.z + bark.nz * .16; a.yx = 1e9; a.home = t; a.mute = 1.2; play(a, 'hop', .15); if (spot(a, 1.3, 4.5)) mind(a, 'go', 9); else mind(a, 'still', 1); return; }
      }
      if (a.does === 'up') a.up = min(a.goal, a.up + speed * dt);
      if (a.does === 'hold' && speed === 0 && abs(a.way) % PI < .35) { play(a, 'cling', .22); a.rate = 1; } else { play(a, 'climb', .1); a.rate = speed / .9; } a.cling = min(1, a.cling + dt * 7); a.v = speed;
      trunk(t, a.up, a.g, bark); a.x = bark.x; a.z = bark.z; a.y = t.y + a.up; a.nx = bark.nx; a.nz = bark.nz; return;
    }
    a.cling = max(0, a.cling - dt * 6);
    if (fear > 1 && a.does !== 'flee') flee(a);
    else if (fear > .35 && a.does !== 'flee' && a.does !== 'watch' && !(a.bored > 0)) { mind(a, 'watch', rnd(2.6, 1.2)); play(a, a.clip === 'sit' || Math.random() < .4 ? 'alert' : 'freeze', .12); a.v = 0; if (Math.random() < .7) a.flick = 0; }
    if (a.does === 'flee') {
      const t = a.to, dx = t.x - a.x, dz = t.z - a.z, d = hypot(dx, dz), R = trunks[t.v][0][2] * .001 * t.s + .13; a.v = min(5.2, a.v + 22 * dt); face(a, Math.atan2(dx, -dz), 15, dt); a.rate = max(.7, a.v / 2.4);
      const k = min(d, a.v * dt), e = cos(turn(Math.atan2(dx, -dz) - a.h)); if (e > .2) { a.x += dx / d * k * e; a.z += dz / d * k * e; }
      if (d < R + .14) { a.on = t; a.up = .12; a.g = Math.atan2(a.z - t.z, a.x - t.x); a.way = 0; a.goal = TOP[t.v] * t.s * rnd(1, .62); mind(a, 'up', 9); }
    } else if (a.does === 'go') {
      const dx = a.gx - a.x, dz = a.gz - a.z, d = hypot(dx, dz), e = face(a, Math.atan2(dx, -dz), 7, dt); a.v = abs(e) < 1 ? a.dash ? 2.6 : .95 : .2; play(a, a.dash ? 'run' : 'hop', .12); a.rate = a.dash ? a.v / 2.4 : a.v / .714;
      const nx = a.x + sin(a.h) * a.v * dt, nz = a.z - cos(a.h) * a.v * dt; if (d < .12 || a.left < 0 || d > .4 && (!open(nx, nz) && hypot(nx - a.home.x, nz - a.home.z) > 1.4 || !free(nx, nz))) { a.v = 0; a.dash = false; const r = Math.random(); if (r < .5) { mind(a, 'eat', rnd(8, 2.5)); play(a, 'forage'); } else if (r < .8) { mind(a, 'sit', rnd(10, 3)); play(a, 'sit', .28); } else { mind(a, 'still', rnd(2, .5)); play(a, 'freeze', .12); } }
      else { a.x = nx; a.z = nz; }
    } else {
      a.v = 0;
      if (a.does === 'watch') { a.wy = turn(Math.atan2(-threat.x, threat.z) - a.h); if (abs(a.wy) > 1.2) a.wy = 0; if (a.left < 0) a.bored = rnd(12, 6); }
      if (a.flick < 0 && Math.random() < dt * (a.does === 'eat' ? .05 : .22)) a.flick = 0;
      if (a.left < 0) { const r = Math.random(); if (r < .72) { let ok = false; if (Math.random() < .25) { const t = pick(woods); if (t && t !== a.home && hypot(t.x - a.x, t.z - a.z) < 16 && maps.ground(t.x, t.z) > .2) { const was = a.home; a.home = t; ok = spot(a, .9, 3); if (!ok) a.home = was; else a.dash = true; } } if (!ok) ok = spot(a, .8, 6); if (ok) { mind(a, 'go', 9); play(a, 'hop', .12); } else mind(a, 'eat', 3); } else if (r < .9) { mind(a, 'sit', rnd(9, 3)); play(a, 'sit', .28); } else { mind(a, 'still', rnd(2.4, .8)); play(a, 'freeze', .15); } }
    }
    a.lift = (a.lift || 0) + ((bare(a.x, a.z) ? 0 : .04) - (a.lift || 0)) * min(1, dt * 6); a.y = footing(a) + a.lift; a.cool = a.cool || 0;
    if (a.v > 0 && (a.cool -= dt) < 0) { a.cool = .2; const f = .25; a.pitch = clamp(Math.atan2(floorAt(a.x + sin(a.h) * f, a.z - cos(a.h) * f) - floorAt(a.x - sin(a.h) * f, a.z + cos(a.h) * f), 2 * f), -.5, .5); }
  }

  function settle(W, x, z, room) { let best = W(x, z), X = x, Z = z; for (let r = 1; r < 40 && best < room; r += 1) for (let k = 0; k < 12; k++) { const u = x + cos(k * TAU / 12) * r, v = z + sin(k * TAU / 12) * r, w = W(u, v); if (w > best) { best = w; X = u; Z = v; } } return [X, Z]; }
  function shore(W, x, z) { let best = null, far = 1e9; for (let k = 0; k < 32; k++) { const c = cos(k * TAU / 32), s = sin(k * TAU / 32); for (let r = 1; r < 46; r += .5) { const w = W(x + c * r, z + s * r); if (w < .05) { if (r < far && maps.ground(x + c * (r + 2.2), z + s * (r + 2.2)) > .8 && W(x + c * (r + 2.2), z + s * (r + 2.2)) < -1.2) { far = r; best = { x: x + c * r, z: z + s * r, nx: c, nz: s }; } break; } } } return best; }
  const flocks = FLOCKS.map(([water, x, z, who, ashore = 0]) => { const W = maps[water], big = who.includes('swan'), [X, Z] = settle(W, x, z, big ? 5 : 4), names = who.split(' '); return { water, W, y: LEVEL[water], x: X, z: Z, names, ashore, big, birds: null, bank: undefined, R: big ? sees.swan : sees.bird }; });
  function hatch(f) {
    f.birds = []; f.bank ??= shore(f.W, f.x, f.z); f.gx = f.x; f.gz = f.z; f.wait = rnd(6);
    const add = (key, x, z, lead) => { const a = base(key, x, z); a.f = f; a.lead = lead || null; a.air = false; a.y = f.y; a.need = key === 'swan' ? 1.15 : key === 'duckling' ? .3 : .55; a.top = key === 'swan' ? .62 : key === 'duckling' ? .5 : .42; if (key === 'duckling') a.size *= rnd(1.1, .95); a.does = 'swim'; a.left = rnd(5); play(a, 'swim'); a.v = .1; f.birds.push(a); live.push(a); return a; };
    f.names.forEach((n, i) => {
      const [key, brood] = n.split('+'), g = i * 2.4 + f.x, r = i * (key === 'swan' ? 1.5 : .8), x = f.x + cos(g) * r, z = f.z + sin(g) * r, a = add(key, x, z);
      if (brood) { let lead = a; for (let k = 0; k < +brood; k++) lead = add('duckling', a.x - sin(a.h) * (.4 + k * .2), a.z + cos(a.h) * (.4 + k * .2), lead); }
      else if (i < f.ashore && f.bank) { const b = f.bank, u = rnd(2.6, 1.3), v = (i - .5) * 1.1 + rnd(.3); a.x = b.x + b.nx * u - b.nz * v; a.z = b.z + b.nz * u + b.nx * v; if (maps.ground(a.x, a.z) > .5) loaf(a); else { a.x = x; a.z = z; } }
    });
  }
  function drop(f) { for (const a of f.birds) { const i = live.indexOf(a); if (i >= 0) { live[i] = live[live.length - 1]; live.pop(); } } f.birds = null; }
  function loaf(a) { a.land = true; const r = Math.random(); a.does = 'loaf'; a.v = 0; if (r < .45 || night > .5) { a.left = rnd(22, 8); play(a, 'rest', .5); } else if (r < .7) { a.left = rnd(6, 2); play(a, 'stand', .3); } else { a.left = rnd(8, 2.6); play(a, 'graze', .3); } }
  function ring(x, y, z, size, a) { if (rings.length > 14) rings.shift(); rings.push({ x, y, z, size, a, t: 0 }); }

  function afloat(a, dt, hx, hz, v, rush = 1) {
    const W = a.f.W, w = W(a.x, a.z), e = .6, gx = W(a.x + e, a.z) - W(a.x - e, a.z), gz = W(a.x, a.z + e) - W(a.x, a.z - e), gl = hypot(gx, gz) || 1, room = a.need + .9;
    if (w < room) { const k = (room - w) / .9 * 1.4; hx += gx / gl * k; hz += gz / gl * k; }
    for (const b of a.f.birds) if (b !== a && !b.air && !b.land) { const dx = a.x - b.x, dz = a.z - b.z, d = hypot(dx, dz), R = (a.need + b.need) * (a.lead === b || b.lead === a ? .55 : .85); if (d < R && d > .001) { hx += dx / d * (R - d) / R * 2; hz += dz / d * (R - d) / R * 2; } }
    const l = hypot(hx, hz); let want = 0;
    if (l > .05) { const h = Math.atan2(hx, -hz), off = face(a, h, (a.key === 'swan' ? .7 : a.key === 'duckling' ? 4 : 1.5) * rush, dt); want = v * max(.15, cos(off)) * min(1, l * 2); }
    a.v += clamp(want - a.v, -.7 * dt, (rush > 1 ? 2.6 : .5) * dt * (a.key === 'duckling' ? 3 : 1));
    const nx = a.x + sin(a.h) * a.v * dt, nz = a.z - cos(a.h) * a.v * dt, n = W(nx, nz);
    if (n > a.need || n >= w) { a.x = nx; a.z = nz; } else { const s = -gz / gl, c = gx / gl, along = (sin(a.h) * s - cos(a.h) * c) * a.v * dt; if (W(a.x + s * along, a.z + c * along) > min(w, a.need) - .02) { a.x += s * along; a.z += c * along; } a.v *= 1 - min(1, dt * 2); }
  }
  function seaway(W, x, z, X, Z, room) { const l = hypot(X - x, Z - z), n = Math.ceil(l / 1.5); for (let i = 1; i <= n; i++) if (W(x + (X - x) * i / n, z + (Z - z) * i / n) < room) return false; return true; }
  function fly(a) {
    const W = a.f.W; let best = null, score = -1e9;
    for (let k = 0; k < 16; k++) { const g = Math.atan2(threat.z, threat.x) + rnd(1.3, -1.3), r = rnd(48, 20), x = a.x + cos(g) * r, z = a.z + sin(g) * r, w = W(x, z); if (w < 2.2) continue; const sx = a.land ? a.f.bank.x - a.f.bank.nx : a.x, sz = a.land ? a.f.bank.z - a.f.bank.nz : a.z; if (!seaway(W, sx, sz, x, z, a.land ? .2 : .7)) continue; const s = r + rnd(8); if (s > score) { score = s; best = [x, z]; } }
    if (!best) return false;
    a.sx = a.x; a.sz = a.z; a.sy = a.y; a.ex = best[0]; a.ez = best[1]; a.far = hypot(a.ex - a.x, a.ez - a.z); a.gone = 0; a.top2 = clamp(a.far * .11, 1.6, 4.4) * rnd(1.15, .85); a.air = true; a.land = false; a.does = 'fly'; a.v = 1.5; play(a, 'rise', .05, rnd(.1)); if (!a.lead) ring(a.x, a.f.y, a.z, 1.3, .8); return true;
  }
  function flying(a, dt) {
    const h = Math.atan2(a.ex - a.x, -(a.ez - a.z)), e = face(a, h, a.gone < 1 ? 7 : 3, dt), u = a.gone / a.far; a.v = min(u > .72 ? max(4.2, a.v - 9 * dt) : 11.5, a.v + 8.5 * dt); a.gone += a.v * dt;
    const k = clamp(a.gone / a.far, 0, 1), lift = k < .35 ? ease(k / .35) : k > .5 ? 1 - ease((k - .5) / .5) : 1, was = a.y; a.x = a.sx + (a.ex - a.sx) * k; a.z = a.sz + (a.ez - a.sz) * k; a.y = a.sy + (a.f.y - a.sy) * min(1, k * 3) + a.top2 * lift;
    a.roll = clamp(-e * .8, -.6, .6); a.pitch = clamp((a.y - was) / max(.02, a.v * dt) * .35, -.3, .5);
    if (k > .78) play(a, 'brake', .18); else if (a.gone > 3.2) play(a, 'fly', .25);
    if (k >= 1) { a.air = false; a.pitch = a.roll = 0; a.does = 'swim'; a.left = rnd(4, 2); a.v = 1.1; a.y = a.f.y; play(a, 'swim', .05); ring(a.x, a.f.y, a.z, 1.7, 1); a.f.gx = a.x; a.f.gz = a.z; a.calm = 2; }
  }
  function cross(a, dt) {
    a.hop += dt / .55; const k = min(1, a.hop); a.x = a.sx + (a.ex - a.sx) * k; a.z = a.sz + (a.ez - a.sz) * k; a.y = a.sy + (a.ey - a.sy) * ease(k) + sin(k * PI) * .22; face(a, Math.atan2(a.ex - a.sx, -(a.ez - a.sz)), 9, dt);
    if (k < 1) return; a.yx = 1e9; if (a.land) { play(a, 'walk', .1); a.does = 'stroll'; const b = a.f.bank; a.gx = b.x + b.nx * rnd(3.4, 1.6) - b.nz * rnd(1.8, -1.8); a.gz = b.z + b.nz * rnd(3.4, 1.6) + b.nx * rnd(1.8, -1.8); a.left = 12; } else { play(a, 'swim', .08); a.does = 'swim'; a.left = rnd(4, 2); a.v = .5; ring(a.x, a.f.y, a.z, .9, .8); }
  }
  function leap(a, ashore) { const b = a.f.bank; a.does = 'cross'; a.hop = 0; a.land = ashore; a.sx = a.x; a.sz = a.z; a.sy = a.y; const s = (a.x - b.x) * -b.nz + (a.z - b.z) * b.nx; let u = ashore ? 1 : -.9; for (let k = 0; k < 5 && !ashore && a.f.W(b.x + b.nx * u - b.nz * s, b.z + b.nz * u + b.nx * s) < .4; k++) u -= .3; a.ex = b.x + b.nx * u - b.nz * s; a.ez = b.z + b.nz * u + b.nx * s; a.ey = ashore ? floorAt(a.ex, a.ez) : a.f.y; play(a, a.key === 'duckling' ? 'swim' : 'rise', .06); }

  function birdStep(a, dt) {
    a.left -= dt; a.calm = max(0, a.calm - dt); const f = a.f, duck = a.key === 'hen' || a.key === 'drake';
    if (a.air) return flying(a, dt);
    if (a.does === 'cross') return cross(a, dt);
    const fear = a.calm > 0 ? 0 : threat(a, a.key === 'swan' ? 2.6 : a.land ? 2.7 : 2.9);
    if (a.land) {
      const b = f.bank, out = (a.x - b.x) * b.nx + (a.z - b.z) * b.nz;
      if (fear > 1.45 && fly(a)) return;
      if (fear > 1 || a.does === 'leave') {
        if (a.does !== 'leave') { a.does = 'leave'; play(a, 'walk', .1); }
        const s = (a.x - b.x) * -b.nz + (a.z - b.z) * b.nx, tx = b.x + b.nx * .5 - b.nz * s * .8, tz = b.z + b.nz * .5 + b.nx * s * .8; face(a, Math.atan2(tx - a.x, -(tz - a.z)), 6, dt); a.v = fear > .6 ? .75 : .3; a.rate = a.v / .18; a.x += sin(a.h) * a.v * dt; a.z -= cos(a.h) * a.v * dt; if (out < .75) leap(a, false);
      } else if (a.does === 'stroll') {
        const dx = a.gx - a.x, dz = a.gz - a.z; face(a, Math.atan2(dx, -dz), 2.6, dt); a.v = .2; a.rate = a.v / (a.s.moves.walk.speed || .18); const nx = a.x + sin(a.h) * a.v * dt, nz = a.z - cos(a.h) * a.v * dt;
        if (hypot(dx, dz) < .15 || a.left < 0 || maps.ground(nx, nz) < .5 && hypot(nx - b.x, nz - b.z) > hypot(a.x - b.x, a.z - b.z) || !free(nx, nz)) loaf(a); else { a.x = nx; a.z = nz; }
      } else { a.v = 0; if (fear > .5 && a.clip === 'rest') { play(a, 'stand', .35); a.left = rnd(3, 1.5); } if (fear > .3) a.wy = clamp(turn(Math.atan2(-threat.x, threat.z) - a.h), -1, 1); if (a.left < 0) { const r = Math.random(); if (r < .5) loaf(a); else if (r < .8 || night > .5) { a.does = 'stroll'; a.left = 9; a.gx = b.x + b.nx * rnd(3.6, 1.4) - b.nz * rnd(2.4, -2.4); a.gz = b.z + b.nz * rnd(3.6, 1.4) + b.nx * rnd(2.4, -2.4); play(a, 'walk', .2); } else a.does = 'leave'; } }
      a.y = footing(a); return;
    }
    a.y = f.y;
    if (a.lead) {
      const L = a.lead, back = L.key === 'duckling' ? .2 : .42, tx = L.x - sin(L.h) * back, tz = L.z + cos(L.h) * back, dx = tx - a.x, dz = tz - a.z, d = hypot(dx, dz), k = min(1, d * 3); if (a.does !== 'swim' && (a.left < 0 || d > .7)) { a.does = 'swim'; play(a, 'swim', .15); a.left = rnd(9, 3); }
      if (a.does === 'swim') { afloat(a, dt, dx / (d + .01) * k, dz / (d + .01) * k, clamp(d * 1.5, .05, 1.1)); a.rate = clamp(a.v / .22, .5, 2.6); if (a.left < 0 && a.v < .12 && d < .5) { a.does = 'dip'; a.left = a.s.moves.dabble.len * 2; play(a, 'dabble', .15); } } else a.v *= 1 - min(1, dt * 3); return;
    }
    if (fear > 1 && a.does !== 'rush') {
      if (duck && !f.birds.some(b => b.lead === a) && fear > 1.5 && Math.random() < .8 && fly(a)) return;
      a.does = 'rush'; a.left = rnd(2.4, 1.4); play(a, a.key === 'swan' ? 'busk' : 'swim', .25); if (duck) ring(a.x, f.y, a.z, .8, .6);
    }
    if (a.does === 'rush') { afloat(a, dt, threat.x, threat.z, a.key === 'swan' ? .75 : 1.25, 2.4); a.rate = clamp(a.v / a.s.moves.swim.speed, .8, 2.3); if (fear > .8) a.left = max(a.left, .6); if (a.left < 0) { a.does = 'swim'; a.left = rnd(6, 3); play(a, 'swim', .5); } return; }
    if (a.does === 'come') { const b = f.bank, tx = b.x - b.nx * .55, tz = b.z - b.nz * .55, dx = tx - a.x, dz = tz - a.z, d = hypot(dx, dz), need = a.need; a.need = .15; if (d > .5) afloat(a, dt, dx / d * 3, dz / d * 3, .4); a.need = need; a.rate = 1; if (d <= .6 || f.W(a.x, a.z) < .5 && d < 1.3) leap(a, true); else if (a.left < 0) a.does = 'swim'; return; }
    if (a.does === 'swim') {
      const i = f.birds.indexOf(a), g = i * 2.4, r = a.key === 'swan' ? i * 1.9 : .6 + i * .55, dx = f.gx + cos(g) * r - a.x, dz = f.gz + sin(g) * r - a.z, d = hypot(dx, dz), k = d > .7 ? 1 / d : 0;
      afloat(a, dt, dx * k, dz * k, a.top * (d > 4 ? 1.15 : .8)); a.rate = clamp(a.v / a.s.moves.swim.speed, .35, 1.8);
      if (a.left < 0) {
        const c = Math.random(); a.left = rnd(9, 4);
        if (a.key === 'swan') { if (c < .28) { a.does = 'dip'; play(a, 'feed', .4); } else if (c < .5) { a.does = 'dip'; play(a, 'preen', .4); } else if (c < .56 && night < .5) { a.does = 'dip'; play(a, 'flap', .1); ring(a.x, f.y, a.z, 1.8, .8); } }
        else if (c < .3) { a.does = 'dip'; play(a, 'dabble', .2); } else if (c < .55 && f.W(a.x, a.z) > .9) { a.does = 'dip'; play(a, 'upend', .1); ring(a.x, f.y, a.z, .8, .7); } else if (c < .6) { a.does = 'dip'; play(a, 'flap', .08); ring(a.x, f.y, a.z, 1, .7); }
        else if (c < .72 && f.bank && f.ashore && !f.birds.some(b => b.lead) && hypot(f.bank.x - a.x, f.bank.z - a.z) < 16) { a.does = 'come'; a.left = 40; }
        if (a.does === 'dip') { const m = a.s.moves[a.clip]; a.left = m.len * (m.loop && a.key !== 'swan' ? 1 + floor(rnd(3)) : 1) - .05; }
      }
    } else { a.v *= 1 - min(1, dt * 1.6); a.x += sin(a.h) * a.v * dt; a.z -= cos(a.h) * a.v * dt; if (f.W(a.x, a.z) < a.need) { a.x -= sin(a.h) * a.v * dt; a.z += cos(a.h) * a.v * dt; a.v = 0; } if ((a.ripple = (a.ripple || 0) - dt) < 0 && a.clip !== 'preen') { a.ripple = rnd(1.5, .8); ring(a.x + sin(a.h) * (a.clip === 'upend' ? 0 : .25), f.y, a.z - cos(a.h) * (a.clip === 'upend' ? 0 : .25), a.key === 'duckling' ? .25 : .6, .5); } if (a.left < 0) { a.does = 'swim'; a.left = rnd(8, 3); play(a, 'swim', .25); } }
  }
  function flockStep(f, dt) { f.wait -= dt; if (f.wait > 0) return; f.wait = rnd(16, 7); for (let k = 0; k < 14; k++) { const g = rnd(TAU), r = rnd(f.big ? 22 : 13, 3), x = f.x + cos(g) * r, z = f.z + sin(g) * r, room = f.big ? 2.2 : 1.1, w = f.W(x, z); if (w > room && w < (f.big ? 8 : 5.5) && seaway(f.W, f.gx, f.gz, x, z, .8)) { f.gx = x; f.gz = z; return; } } }

  function census(x, z) {
    woods = []; const b = maps.ground.box, R = sees.squirrel; if (x < b[0] - R || z < b[1] - R || x > b[2] + R || z > b[3] + R) return;
    for (const t of trees()) { const dx = t.x - x, dz = t.z - z; if (abs(dx) < R + 14 && abs(dz) < R + 14 && maps.ground(t.x, t.z) > -.5) woods.push(t); }
    woods.sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z));
    for (const t of woods) { const d = hypot(t.x - x, t.z - z), id = Math.round(t.x * 10) + ':' + Math.round(t.z * 10); if (squirrels.length >= most) break; if (d > R || d < (hush ? 0 : 3.5) || homes.has(id) || hash(t.x, t.z) > (maps.path(t.x, t.z) > -8 ? .8 : .38) * (night > .5 ? .3 : 1)) continue; const a = squirrel(t); if (a && !hush && d < 26) { a.on = t; a.up = TOP[t.v] * t.s; a.g = Math.atan2(t.z - z, t.x - x) + rnd(.9, -.9); a.cling = 1; mind(a, 'hold', rnd(3, .4)); play(a, 'cling'); } if (a) { a.id = id; a.y = footing(a); homes.set(id, a); squirrels.push(a); live.push(a); } }
  }
  function remove(a, i) { squirrels.splice(i, 1); homes.delete(a.id); const k = live.indexOf(a); live[k] = live[live.length - 1]; live.pop(); }

  const face3 = new T.Vector3(), n = [0, 0, 0], group = draw.group; group.userData.moves = true; group.name = 'Animals'; let shown = false;
  function still() { if (shown) { draw.flush([0, 0, 0], 0, 0); shown = false; } stats.live = 0; }
  function update(dt, sight) {
    dt = min(dt, .05); const { x, z, camera } = sight; if (sight.high) return still();
    clock += dt; look -= dt; px = x; pz = z;
    if (look < 0) {
      look = .5; for (const f of flocks) { const d = hypot(f.x - x, f.z - z); if (!f.birds && d < f.R + 8) hatch(f); else if (f.birds && d > f.R + 40) drop(f); }
      census(x, z); hush = false;
      for (let i = squirrels.length - 1; i >= 0; i--) { const a = squirrels[i]; if (hypot(a.x - x, a.z - z) > sees.squirrel + 8) remove(a, i); }
    }
    if (!live.length) { hush = !homes.size; return still(); }
    gather(sight); for (const f of flocks) if (f.birds) flockStep(f, dt);
    for (const a of live) { a.wy *= 1 - min(1, dt * 3); if (a.key === 'squirrel') squirrelStep(a, dt); else birdStep(a, dt); }
    for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt / 1.7) >= 1) rings.splice(i, 1);
    show(dt, camera);
  }
  function show(dt, camera) {
    const e = camera.position; camera.getWorldDirection(face3); const fov = camera.fov * PI / 360, cone = cos(min(1.45, Math.atan(Math.tan(fov) * hypot(1, camera.aspect)) + .12)), zoom = Math.tan(fov) / .55;
    for (const a of live) a.d = hypot(a.x - e.x, a.y - e.y, a.z - e.z);
    if (++order % 8 === 0) live.sort((a, b) => a.d - b.d);
    n[0] = n[1] = n[2] = 0; let d = 0, m = 0; const S = draw.spots, spot = draw.decal.geometry.attributes.spot.array, kind = draw.decal.geometry.attributes.look.array, mark = (x, y, z, g, s, k, t, type) => { if (d >= S) return; const o = d++ * 4; spot[o] = x; spot[o + 1] = y; spot[o + 2] = z; spot[o + 3] = g; kind[o] = s; kind[o + 1] = k; kind[o + 2] = t; kind[o + 3] = type; };
    for (const a of live) {
      const far = a.key === 'swan' ? sees.swan : a.key === 'squirrel' ? sees.squirrel : a.key === 'duckling' ? sees.bird * .6 : sees.bird, fade = 1 - step(far * .8, far, a.d); a.fade = min(1, a.fade + dt * 1.6); a.t += dt * a.rate; a.ft += dt * .5; if (a.w < 1) a.w = min(1, a.w + dt / a.blend);
      if (fade <= .01) continue; const dx = a.x - e.x, dz = a.z - e.z, dy = a.y + .1 - e.y; if (a.d > 2.5 && dx * face3.x + dy * face3.y + dz * face3.z < cone * a.d) continue;
      const k = a.d * zoom / (a.key === 'swan' ? 1.7 : 1); let l = k < near[0] * (a.lod === 0 ? 1.12 : 1) ? 0 : k < near[1] * (a.lod < 2 ? 1.08 : 1) ? 1 : 2; while (l < 3 && n[l] >= draw.rows[l]) l++; if (l > 2) continue; a.lod = l;
      const row = draw.first[l] + n[l]++, p = a.pose.clear(), w = ease(a.w); if (w < 1) p.add(a.from, a.ft, 1 - w); p.add(a.clip, a.t, w);
      if (a.flick >= 0) { p.add('flick', a.flick); a.flick += dt; if (a.flick > 1.1) a.flick = -1; }
      if (l < 2 && (a.clip === 'swim' || a.clip === 'stand' || a.clip === 'rest' || a.clip === 'freeze' || a.clip === 'alert' || a.clip === 'walk')) { if ((a.gaze -= dt) < 0) { a.gaze = rnd(4, 1.2); a.lp = Math.random() < .45 ? 0 : rnd(.9, -.9); } } else a.lp *= 1 - min(1, dt * 6);
      a.ly += ((a.wy || a.lp) - a.ly) * min(1, dt * 7); if (abs(a.ly) > .01) p.look(-a.ly * (a.clip === 'feed' || a.clip === 'preen' ? 0 : 1), 0);
      const wet = a.f && !a.land && !a.air && a.does !== 'cross', bob = wet ? sin(clock * 1.7 + a.seed * 40) * .008 : 0;
      facing(q, a.h, a.on ? 0 : a.pitch, a.roll + (wet ? sin(clock * 1.3 + a.seed * 30) * .02 : 0)); let y = a.y + bob;
      if (a.nx !== undefined && a.cling > 0) { clinging(q2, a.nx, a.nz, a.way); toward(q, q, q2, ease(a.cling)); }
      const body = a.air || wet ? 0 : .004; p.write(draw.data, row, a.x, y + body, a.z, a.size, q); const o = row * ROW; draw.data[o + 4] = draw.kind[a.key][/^(fly|rise|brake|flap)$/.test(a.clip) ? 1 : 0][l]; draw.data[o + 5] = fade * a.fade; draw.data[o + 6] = a.tint; draw.data[o + 7] = a.f && !a.land ? a.f.y : -1e3;
      if (a.f && a.d < sees.wake * (a.key === 'swan' ? 1.3 : .5) && !a.land && a.y - a.f.y < 2.5 && m < draw.twins.array.length) draw.twins.array[m++] = row;
      const long = a.key === 'swan' ? .62 : a.key === 'duckling' ? .07 : a.key === 'squirrel' ? .15 : .25, look = fade * a.fade;
      if (wet) { if (a.d < sees.wake) { mark(a.x, y + .012, a.z, a.h, long * .95, .42 * look, 0, 0); if (a.v > .07) mark(a.x - sin(a.h) * long * .1, a.y + .014, a.z + cos(a.h) * long * .1, a.h, long * (1.5 + min(1.6, a.v * 2)), min(.34, a.v * .55) * look, clock + a.seed * 9, 1); } }
      else if (!a.on && !a.air && a.d < sees.wake * .6) mark(a.x, a.y + .012, a.z, a.h, long * (a.key === 'squirrel' ? .95 : .8), .55 * look, 0, 0);
    }
    for (const r of rings) mark(r.x, r.y + .013, r.z, 0, r.size * (.25 + .75 * sqrt(r.t)), r.a * .5 * (1 - r.t), .9 * r.t, 2);
    draw.flush(n, d, m); shown = true; stats.live = live.length; stats.woods = woods.length; stats.rows = [...n]; stats.decals = d; stats.twins = m;
  }
  return { group, update, stats, live, squirrels, flocks, maps, draw, scare(a, x = 1, z = 0) { threat.x = x; threat.z = z; if (a.key === 'squirrel') flee(a); else return fly(a); }, dispose() { draw.dispose(); offTod?.(); } };
}

export async function animals(T, ctx) {
  const it = plan(T, ctx); let s = it.next();
  while (!s.done) { const v = s.value; s = it.next(v && v.then ? await v : v); if (!(v && v.then)) await new Promise(r => setTimeout(r)); }
  return { ...s.value, follow(life) { plan.life = life; } };
}

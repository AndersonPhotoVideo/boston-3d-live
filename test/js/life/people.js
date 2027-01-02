// People on foot: who is where, where they are going, and what they do about each other, the lights and your car.
// Contract: js/life/index.js. The ways they know: people-graph.js. How they move: people-motion.js; hit by your car: people-fall.js. Drawing: people-draw.js.
//
// The whole district is peopled when it is built and stays so. Nobody is made or removed near you: people walk into
// view and out of it. Those far away are moved on a few at a time; those in sight get footsteps and a pose every frame.
import { graphSteps, WALK, CROSS, PATH } from './people-graph.js';
import { feet, step, pose, ang, mix, sat, smooth } from './people-motion.js';
import { drawSteps, HEAD_TEXELS, ROW, footing } from './people-draw.js';
import { launch, fall, write, getUp, shove, release, AIR, LIE, RISE, DONE } from './people-fall.js';
import { moves, street } from './people-clips.js';
import { itemSteps, PHONE, CUP, TOTE, PACK } from './people-items.js';
import { tod } from '../night.js';
import { convert } from '../aerial/maps.js';

const GO = 0, POST = 1, DODGE = 2, BACK = 3, DOWN = 4;         // what someone is doing
export const DOING = { GO, POST, DODGE, BACK, DOWN };
const { sin, cos, sqrt, min, max, abs, hypot, floor } = Math;
const SEE = { desktop: 190, phone: 95 }, NEAR = { desktop: 14, phone: 9 }, MID = { desktop: 38, phone: 22 }, MOST = { desktop: 4400, phone: 1100 };
const HIT = .22;                                               // how near the middle of a body comes to a wall or a trunk

// How someone takes a car that comes at them, fixed for life: 0 alert, jumps aside in time; 1 slow, sees it late; 2 not looking.
export const waryOf = seed => { const r = seed * 97.31 % 1; return r < .66 ? 0 : r < .84 ? 1 : 2; };
const NOTICE = [1.5, .55, 0], CRAWL = 2;                       // seconds before the car is here; and below this speed (m/s) it only pushes people aside

// Everyday clothes and hair, as seen (sRGB). 0 keeps what the figure wears.
export const TOPS = [0x2b3442, 0x8d949b, 0xd9d6cd, 0x6b2f33, 0x3d5a4a, 0xb9a583, 0x23262b, 0x5b7590, 0xc98f7e, 0x7d7a52, 0x9aa9b5, 0xe4dfd3, 0x4a3b52, 0xa8573e, 0x31557a];
const DEEP = [0x2b3442, 0x23262b, 0x3d4650, 0x4a2a2e, 0x2f4238, 0x3a3344, 0x4b4238, 0x28405a];
const WARM = [0xb9a583, 0xc98f7e, 0x7d7a52, 0xa8573e, 0x6b2f33, 0xa97f45];        // for a shirt whose own orange shows in the folds
export const LOWS = [0x2c3a52, 0x47586f, 0x24272d, 0x8a7d66, 0x4b4d50, 0x1e2126, 0xb3a78e, 0x5d6f86, 0x39352f];
const HAIRS = [0x1c1714, 0x2d211a, 0x47321f, 0x5c432d, 0x7a5c41], SILVER = [...HAIRS, 0x7c7872];

let live = null;                                               // the district whose people were last on screen, for the hand-over at a border

export function* peopleSteps(T, ctx) {
  const { key, world, mobile } = ctx, kind = mobile ? 'phone' : 'desktop', signals = ctx.props?.signals || [];
  const G = ctx.walks || (yield* graphSteps(world, signals)), D = yield* drawSteps(T, mobile), I = yield* itemSteps(T, mobile, D);
  const { X, Z, NX, NZ, LO, HI, SEG, near, edges, nodes } = G, figs = D.meta.figures, bodies = D.bodies, data = D.data;
  D.group.add(I.group);
  const floorAt = (x, z) => ctx.height(x, z) + world.pavementY(x, z);
  let seed = key === 'common' ? 0x51f15e : 0x2c1b3d;
  const rand = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[floor(rand() * a.length)];

  // ---------- who ----------
  const all = [], often = figs.reduce((n, F) => n + (F.often || 1), 0);
  function person(not = -1) {                  // not: the figure beside this one, so that no pair are twins
    let f = 0, q = rand() * often; while (q >= (figs[f].often || 1) && f < figs.length - 1) q -= figs[f++].often || 1;
    if (f === not) f = (f + 1 + floor(rand() * (figs.length - 1))) % figs.length;
    const F = figs[f], r = rand(), arm = () => ({ k: 0, x: .1, y: -.1, z: -.2, out: .5 });
    const a = { id: all.length, fig: f, B: bodies[f], F, size: .965 + rand() * .07, r: .26, rank: rand(), on: true,
      top: F.lum[0] && rand() > .22 ? pick(F.warm ? WARM : F.sport || F.lum[0] > .05 ? TOPS : DEEP) : 0, low: F.lum[1] && rand() > .3 ? pick(LOWS) : 0, hair: F.lum[2] && F.dye && rand() > .4 ? pick(F.silver ? SILVER : HAIRS) : 0,
      does: GO, e: null, was: null, old: null, dir: 1, s: 0, next: null, nextDir: 1, lane: .12 + rand() * .62, want: (F.slow ? .98 : 1.3) + (rand() - .5) * .34, jog: false, go: false, ask: 0, waited: 0, jam: 0,
      x: 0, y: 0, z: 0, h: 0, v: 0, gv: 0, wh: 0, sideV: 0, px: 0, pz: 0, mate: null, gap: .6, calm: false, talk: 0, post: false, homeX: 0, homeZ: 0, homeH: 0,
      ph: rand(), still: 0, held: 0, steps: 0, fx: [0, 0], fz: [0, 0], fh: [0, 0], fy: [0, 0], nx: [0, 0], nz: [0, 0], nh: [0, 0], ny: [0, 0], up: [0, 0],
      warm: false, seen: false, row: -1, d2: 1e9, t: rand() * 50, seed: rand() * 6.28, lean: (F.slow ? .05 : 0) + (rand() - .5) * .03, crouch: 0, look: 0, lookTo: 0, lookIn: rand() * 4, tell: 0, nod: 0, chest: 0,
      swing: (F.slow ? .55 : .75) + rand() * .5, bend: rand() * .2, wide: rand() * .03,
      stride: (F.slow ? .84 : .93) + rand() * .14, foot: (F.slow ? 1.15 : .85) + rand() * .35, toe: .03 + rand() * .16, sway: (F.slow ? 1 : .7) + rand() * .6,   // everyone's own walk: length and width of step, toes out, roll of the hips
      sit: 0, seat: .45, fall: 0, limp: rand(), high: 0, body: null, wary: 0, fear: 0, flinch: 0, hurt: 0, armL: arm(), armR: arm(), left: rand() < .4,
      item: r < .13 ? PHONE : r < .25 ? CUP : r < .39 ? TOTE : r < .5 ? PACK : 0, clock: 0, hold: 0, tx: 0, tz: 0 };
    a.wary = waryOf(a.seed); all.push(a); return a;
  }

  // ---------- along the lines ----------
  // The line `s` metres along edge e, walked in direction d. Writes at: x z, forward x z, left side x z, clear from lo to hi, and where `lane` is.
  const at = new Float64Array(9);
  function locate(e, d, s, lane) {
    const q = min(e.n - 1, max(0, (d > 0 ? s : e.len - s) / e.ds)), k = min(e.n - 2, floor(q)), f = q - k, i = e.o + k;
    let tx = X[i + 1] - X[i], tz = Z[i + 1] - Z[i]; const l = hypot(tx, tz) || 1; tx *= d / l; tz *= d / l;
    let nx = mix(NX[i], NX[i + 1], f), nz = mix(NZ[i], NZ[i + 1], f); const m = hypot(nx, nz) || 1; nx /= m; nz /= m;
    const lo = max(LO[i], LO[i + 1]), hi = min(HI[i], HI[i + 1]), w = max(0, hi - lo), j = i + (d > 0 ? 1 : -1), n = j >= e.o && j < e.o + e.n - 1 ? j : i;
    const a = max(lo, LO[n], LO[n + 1]), b = min(hi, HI[n], HI[n + 1]);   // lean early to where the next stretch is clear
    let u = w < .1 ? (lo + hi) / 2 : d > 0 ? lo + lane * w : hi - lane * w; u = a < b ? max(a, min(b, u)) : max(lo, min(hi, (a + b) / 2));
    at[0] = mix(X[i], X[i + 1], f); at[1] = mix(Z[i], Z[i + 1], f); at[2] = tx; at[3] = tz; at[4] = nx; at[5] = nz; at[6] = lo; at[7] = hi; at[8] = u;
  }
  function choose(a, not) {                    // where to at the end of this edge: busier ways, and straight on, are likelier; back again if there is nothing else
    const e = a.e, m = a.dir > 0 ? e.b : e.a, ways = nodes[m].e;
    locate(e, a.dir, e.len, .5); const tx = at[2], tz = at[3]; let sum = 0, got = e, gd = -a.dir;
    for (let i = 0; i < ways.length; i++) {
      const n = edges[ways[i]]; if (n === e || n === not) continue;
      const d = n.a === m ? 1 : -1; locate(n, d, min(.8, n.len / 2), .5);
      const on = at[2] * tx + at[3] * tz, w = n.w * (on > .5 ? 2.2 : on < -.7 ? .04 : 1) * (a.jog && n.kind !== PATH ? .1 : 1) * (n === a.was || n === a.old ? .1 : 1);   // not round and round a small corner
      sum += w; if (rand() * sum < w) { got = n; gd = d; }
    }
    a.next = got; a.nextDir = gd; a.go = false;
  }
  function put(a, e, d, s) { a.e = e; a.dir = d; a.s = s; a.next = null; a.go = false; locate(e, d, s, a.lane); a.x = at[0] + at[4] * at[8]; a.z = at[1] + at[5] * at[8]; a.h = Math.atan2(at[2], -at[3]); a.y = floorAt(a.x, a.z); a.warm = false; a.v = a.want; a.wh = 0; }
  function settle(a, e, d, s, x, z, h) { a.does = POST; a.post = true; a.e = e; a.dir = d; a.s = s; a.x = a.homeX = x; a.z = a.homeZ = z; a.h = a.homeH = h; a.v = 0; a.y = floorAt(x, z); }

  // out of walls, trunks, posts and railings
  function blocked(x, z, r) {
    const c = near(x, z);
    for (let i = 0; i < c.length; i++) { const j = c[i] * 4, ax = SEG[j], az = SEG[j + 1], ux = SEG[j + 2] - ax, uz = SEG[j + 3] - az, t = sat(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)), dx = x - ax - ux * t, dz = z - az - uz * t; if (dx * dx + dz * dz < r * r) return true; }
    return false;
  }
  function keepOut(a, r) {
    for (let pass = 0; pass < 2; pass++) {
      const c = near(a.x, a.z); let hit = false;
      for (let i = 0; i < c.length; i++) {
        const j = c[i] * 4, ax = SEG[j], az = SEG[j + 1], ux = SEG[j + 2] - ax, uz = SEG[j + 3] - az, t = sat(((a.x - ax) * ux + (a.z - az) * uz) / (ux * ux + uz * uz || 1)), dx = a.x - ax - ux * t, dz = a.z - az - uz * t, d = dx * dx + dz * dz;
        if (d < r * r && d > 1e-8) { const p = r / sqrt(d) - 1; a.x += dx * p; a.z += dz * p; hit = true; }
      }
      if (!hit) return;
    }
  }

  // ---------- peopling the district ----------
  let total = 0, made = 0;
  for (const e of G.live) if (e.kind !== CROSS) total += e.len * e.w;
  const scale = min(mobile ? 1.1 : 2.2, (ctx.walks ? mobile ? 10500 : 19000 : MOST[kind]) / total);   // up to 2.2 per unit of walkway (downtown is busy); MOST still caps the district
  for (const e of G.live) {
    if (e.kind === CROSS) continue;
    if (++made % 40 === 0) yield;
    let n = e.len * e.w * scale; n = floor(n) + (rand() < n % 1 ? 1 : 0);
    while (n-- > 0) {
      const r = rand(), a = person(), d = rand() < .5 ? 1 : -1, s = rand() * e.len, k = e.o + 1 + floor(rand() * max(1, e.n - 2));
      if (r < .07 && e.len > 8 && HI[k] - LO[k] > 1.5) {       // standing: one with a phone or a coffee, or two talking
        const left = e.kind === WALK ? HI[k] > -LO[k] : rand() < .5, inn = left ? -1 : 1, u = left ? min(HI[k], HI[k + 1], HI[k - 1]) - .12 : max(LO[k], LO[k + 1], LO[k - 1]) + .12;
        const x = X[k] + NX[k] * u, z = Z[k] + NZ[k] * u, sk = d > 0 ? (k - e.o) * e.ds : e.len - (k - e.o) * e.ds, q = rand() < .5 ? .86 : -.86, bx = x + NZ[k] * q + NX[k] * inn * .12, bz = z - NX[k] * q + NZ[k] * inn * .12;
        if (n > 0 && rand() < .7 && !(world.touches || blocked)(bx, bz, .34)) {
          const b = person(a.fig); n--; settle(a, e, d, sk, x, z, Math.atan2(bx - x, -(bz - z)) + .25 * inn); settle(b, e, d, sk, bx, bz, Math.atan2(x - bx, -(z - bz)) - .25 * inn);
          a.talk = 1; b.talk = 2; a.mate = b; b.mate = a; b.t = a.t; b.rank = a.rank; if (a.item === PHONE) a.item = 0; if (b.item === PHONE) b.item = 0;
        } else { settle(a, e, d, sk, x, z, Math.atan2(NX[k] * inn, -NZ[k] * inn) + (rand() - .5) * .9); a.item = rand() < .6 ? PHONE : CUP; }
        continue;
      }
      put(a, e, d, s);
      if (e.kind === PATH && a.F.sport && rand() < .5) { a.jog = true; a.want = 2.6 + rand() * .6; a.item = 0; }
      else if (n > 0 && rand() < .26) {        // two who walk together
        const b = person(a.fig); n--; a.want = b.want = min(a.want, 1.25); b.mate = a; b.gap = (rand() < .5 ? 1 : -1) * (.56 + rand() * .12); b.rank = a.rank; b.lane = a.lane; b.stride = a.stride + (a.stride > 1 ? -.07 : .07); if (b.item === PHONE) b.item = 0; put(b, e, d, max(0, s - .7));
      }
    }
  }
  yield;

  const N = all.length, list = [], cells = new Int32Array(2048), chain = new Int32Array(N + 2), act = new Int32Array(N), frustum = new T.Frustum(), vp = new T.Matrix4(), ball = new T.Sphere(new T.Vector3(), 1.15);
  const used = [0, 0, 0], me = { x: 1e9, z: 1e9, h: 0, v: 0, does: GO, mate: null }, car = { on: false, x: 0, z: 0, fx: 0, fz: 0, v: 0, vy: 0, hl: 2.3, hw: 1, top: 1.3, y: 0, mx: 0, mz: 0, gone: 0, lost: 0, thump: 0 }, mine = { c: null, frame: -9, hl: 0, hw: 0, mid: 0, top: 1.3 }, free = { x: 0, z: 0 };
  const stats = { ms: 0, people: N, active: 0, drawn: 0, hits: 0, rows: used };
  const cellOf = (x, z) => (Math.imul(floor(x / 1.6), 73856093) ^ Math.imul(floor(z / 1.6), 19349663)) & 2047;
  let frame = 0, clock = 0, level = 1, born = true, nActive = 0;

  // ---------- crossing the road ----------
  const cars = () => ctx.others?.traffic?.list;
  function mayCross(a, e) {
    const need = (e.len + .8) / max(a.want, 1.35) + .6;
    if (e.lights) for (let i = 0; i < e.lights.length; i++) for (let k = 0; k < 4; k++) if (e.lights[i].lamp(clock + need * k / 3) !== 0) return false;
    const m = e.o + (e.n >> 1), x = X[m], z = Z[m], cs = cars();
    if (cs) for (let i = 0; i < cs.length; i++) {
      const c = cs[i], dx = x - c.x, dz = z - c.z, d = hypot(dx, dz); if (d > 60) continue;
      if (d < e.len / 2 + 1.5 + c.hl && abs(c.v) > .3) return false;
      if (!e.lights && c.v > .8 && dx * sin(c.h) - dz * cos(c.h) > d * .8 && d / c.v < need + 1.2) return false;
    }
    if (car.on && abs(car.v) > 1) { const dx = x - car.x, dz = z - car.z, d = hypot(dx, dz); if ((dx * car.fx + dz * car.fz) * Math.sign(car.v) > d * .75 && d / abs(car.v) < need + 1) return false; }
    return true;
  }
  function carAhead(a) {                       // something standing on the crossing in front of you
    const cs = cars(); if (!cs) return false;
    const x = a.x + sin(a.h) * .9, z = a.z - cos(a.h) * .9;
    for (let i = 0; i < cs.length; i++) { const c = cs[i], dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz > 40) continue; const sx = sin(c.h), sz = -cos(c.h); if (abs(dx * sx + dz * sz) < c.hl + .35 && abs(dx * -sz + dz * sx) < c.hw + .35) return true; }
    return false;
  }

  // ---------- one walker, one tick ----------
  function walk(a, dt, close) {
    let e = a.e, lead = a.mate && !a.talk && a.mate.does === GO ? a.mate : null;
    if (lead && abs(lead.x - a.x) + abs(lead.z - a.z) > 14) lead = null;
    if (lead && lead.e === e && lead.dir !== a.dir) { a.dir = lead.dir; a.s = e.len - a.s; a.next = null; a.go = false; }   // a friend turned back: so do I
    if (a.fear > 0) lead = null;
    const usual = a.fear > 0 ? a.flinch > 0 ? 0 : 3.3 : a.want * (1 - .45 * a.hurt); let goal = usual; const left = e.len - a.s, e0 = e, s0 = a.s;
    if (!a.next && left < 7) {
      if (lead && lead.e === e && lead.dir === a.dir && lead.next) { a.next = lead.next; a.nextDir = lead.nextDir; a.go = false; }
      else if (lead && lead.was === e && lead.e !== e) { a.next = lead.e; a.nextDir = lead.dir; a.go = false; }
      else choose(a);
    }
    if (e.kind === CROSS) {
      goal = max(goal, 1.35);
      if (e.lights && left > .8) { const t = left / max(a.v, .6); for (let i = 0; i < e.lights.length; i++) if (e.lights[i].lamp(clock + t) !== 0) goal = 2; }
      if (close && a.waited < 7 && carAhead(a)) { goal = 0; a.waited += dt; } else if (a.v > 1) a.waited = 0;
    }
    if (a.go && a.next && a.next.lights && !mayCross(a, a.next)) { a.go = false; a.ask = .3; }   // the light went before they got to the kerb
    const kerb = a.next && a.next.kind === CROSS && !a.go;   // the island half way over is a kerb too
    if (kerb && a.fear > 0 && left < 3 && a.next !== e) choose(a, a.next);   // no waiting at the lights for someone who runs
    if (kerb) {
      a.ask -= dt; if (a.ask <= 0 && left < 4) { a.ask = .12 + rand() * .1; if (mayCross(a, a.next)) { a.go = true; a.waited = 0; } }
      if (!a.go) { const stop = left - .15 - (e.kind === CROSS ? 0 : (a.id % 4) * .16); goal = min(goal, stop < .06 ? 0 : sqrt(2.2 * stop)); if (goal < .1) { a.waited += dt; if (a.waited > 75) { a.waited = 0; choose(a, a.next); } } }
    }
    // look a little ahead and steer there: corners come out round
    const ahead = .75 + a.v * .55; let s = a.s + ahead, te = e, td = a.dir;
    if (s > e.len && a.next && !(kerb && !a.go)) { s -= e.len; te = a.next; td = a.nextDir; }
    locate(te, td, min(s, te.len), a.lane); let gx = at[0] + at[4] * at[8], gz = at[1] + at[5] * at[8];
    if (lead) {                                // beside a friend where there is room, just behind where there is not
      const room = at[7] - at[6] > 1.15, k = room ? a.gap : a.gap * .2, b = room ? 0 : -.95, fx = sin(lead.h), fz = -cos(lead.h), lx = lead.x - fz * k + fx * b, lz = lead.z + fx * k + fz * b, on = (lx - a.x) * fx + (lz - a.z) * fz;
      goal = min(goal === usual || e.kind === CROSS ? a.want * 1.45 : goal, max(0, lead.v + on * 1.6)); if (lead.v < .1 && abs(on) < .25) goal = 0;
      const u = max(at[6], min(at[7], (lx + fx * ahead - at[0]) * at[4] + (lz + fz * ahead - at[1]) * at[5])); gx = at[0] + at[4] * u; gz = at[1] + at[5] * u;
    }
    // other people: pass on the right, slow down behind someone slower
    let push = 0, face = null; const squeeze = a.jam > 1.2, held = goal;   // face to face for a moment: turn the shoulders and go by
    if (close) {
      const fx = sin(a.h), fz = -cos(a.h), look = 1 + a.v * 1.3, x0 = a.x, z0 = a.z; locate(e, a.dir, a.s, .5);
      const u = (a.x - at[0]) * at[4] + (a.z - at[1]) * at[5], flip = fx * at[5] - fz * at[4] < 0, roomR = flip ? u - at[6] : at[7] - u, roomL = flip ? at[7] - u : u - at[6];   // how far there is to go to either side
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let q = cells[cellOf(a.x + fx * .8 + i * 1.6, a.z + fz * .8 + j * 1.6)]; q; q = chain[q]) {
        const o = q > N ? me : all[act[q - 1]]; if (o === a || o.body && o.body.phase !== LIE) continue;
        const dx = o.x - a.x, dz = o.z - a.z, d = hypot(dx, dz); if (d > 3.4) continue;
        const f = dx * fx + dz * fz, l = dx * -fz + dz * fx, pal = o === a.mate || o.mate === a, space = squeeze ? .40 : pal ? .46 : .62;   // f: in front, l: to my right
        if (d < space && d > 1e-4 && !o.body) { const k = (space - d) / d * min(1, dt * (pal || d < .38 ? 12 : 5)) * (o === me || o.does !== GO ? 1 : .5); a.x -= dx * k; a.z -= dz * k; }
        if (pal || f < .05 || f > look || abs(l) > .72) continue;
        const ov = o.v * (sin(o.h) * fx - cos(o.h) * fz); if (a.v - ov < .05 && f > .9) continue; if (ov < 0 && f < 1.1) face = o;
        let to = l > -.08 ? -1 : 1; if ((to < 0 ? roomL : roomR) < .62 - abs(l) && (to < 0 ? roomR : roomL) > .62 + abs(l)) to = -to;   // no room on that side
        push += to * (1 - f / look) * (.8 - abs(l)) * 2.2; if (!squeeze && !o.body && f < 1 && abs(l) < .42) goal = min(goal, max(0, ov + (f - .62) * 1.5));
      }
      if ((a.x !== x0 || a.z !== z0) && e.kind !== CROSS && world.pavementY(a.x, a.z) === 0 && world.pavementY(x0, z0) > 0) { a.x = x0; a.z = z0; }   // nobody is pushed off the kerb
    }
    if (squeeze) {                             // still there: in a narrow gap one of the two goes back, and so does anyone who finds no way on; otherwise keep to the middle of the line, which is clear
      if (a.jam > 6 && !a.seen) {              // put back on the line, if neither this spot nor that one is in view
        locate(e, a.dir, a.s, .5); ball.center.set(at[0] + at[4] * at[8], a.y + .95, at[1] + at[5] * at[8]);
        if (!frustum.intersectsSphere(ball)) { a.x = ball.center.x; a.z = ball.center.z; a.jam = 0; a.warm = false; return; }
      }
      locate(e, a.dir, a.s, .5); if (!lead && e.kind !== CROSS && (a.jam > 5 || face && face !== me && at[7] - at[6] < .8 && a.id > face.id)) { a.dir = -a.dir; a.s = e.len - a.s; a.next = null; a.go = false; a.jam = 0; return; }
      const left = e.len - a.s; locate(left < .3 && a.next && !(kerb && !a.go) ? a.next : e, left < .3 && a.next && !(kerb && !a.go) ? a.nextDir : a.dir, left < .3 && a.next && !(kerb && !a.go) ? .5 : min(e.len, a.s + .6), .5); gx = at[0] + at[4] * at[8]; gz = at[1] + at[5] * at[8]; if (!face) push = 0;
      if (a.jam > 2.5) { locate(e, a.dir, a.s, .5); const bx = at[0] + at[4] * at[8], bz = at[1] + at[5] * at[8]; if (hypot(bx - a.x, bz - a.z) > .2) { gx = bx; gz = bz; } }
    }
    a.sideV += (max(-.75, min(.75, push)) - a.sideV) * min(1, dt * 5);
    // speed and heading ease; nobody turns on the spot at a run
    let want = Math.atan2(gx - a.x, -(gz - a.z));
    if (goal < .05 && a.v < .15) { if (kerb) { locate(a.next, a.nextDir, .1, .5); want = Math.atan2(at[2], -at[3]); } else want = a.h; }
    const off = ang(want - a.h); if (abs(off) > 1.1) goal = min(goal, .35);
    a.v += max(-2.6 * dt, min((a.fear > 0 ? 5 : 1.5) * dt, goal - a.v)); if (a.v < .02 && goal === 0) a.v = 0;
    a.wh += (max(a.fear > 0 ? -6 : -2.9, min(a.fear > 0 ? 6 : 2.9, off * 4.2)) - a.wh) * min(1, dt * 8); a.h = ang(a.h + a.wh * dt);
    const fx = sin(a.h), fz = -cos(a.h), sv = a.sideV * min(1, a.v + .25); a.x += (fx * a.v - fz * sv) * dt; a.z += (fz * a.v + fx * sv) * dt;
    // how far along that is, and no further sideways than is clear
    locate(e, a.dir, a.s, .5); a.s += max(-.4 * dt, (a.x - at[0]) * at[2] + (a.z - at[1]) * at[3]);
    let over = a.s >= e.len - .02;             // round a corner, someone already walks along the next line before this one is done
    if (!over && a.next && e.len - a.s < ahead) { locate(a.next, a.nextDir, 0, .5); over = (a.x - at[0]) * at[2] + (a.z - at[1]) * at[3] > .02; }
    if (over && a.next && !(kerb && !a.go)) { a.old = a.was; a.was = e; a.e = e = a.next; a.dir = a.nextDir; a.next = null; locate(e, a.dir, 0, .5); a.s = max(0, (a.x - at[0]) * at[2] + (a.z - at[1]) * at[3]); }
    a.s = max(0, min(e.len, a.s)); locate(e, a.dir, a.s, .5);
    const u = (a.x - at[0]) * at[4] + (a.z - at[1]) * at[5], c = max(at[6], min(at[7], u)), along = (a.x - at[0]) * at[2] + (a.z - at[1]) * at[3], end = a.s < 1.3 || e.len - a.s < 1.3;
    if (c !== u && (squeeze || !(a.next && e.len - a.s < ahead && !(kerb && !a.go)))) { const k = min(1, 1.2 * dt / abs(c - u), end ? dt * 5 : 1); a.x += at[4] * (c - u) * k; a.z += at[5] * (c - u) * k; }
    if (abs(along) > .6 && !end) { const k = max(-1.2 * dt, min(1.2 * dt, along * min(1, dt * 4))); a.x -= at[2] * k; a.z -= at[3] * k; }
    keepOut(a, e.kind === CROSS ? .1 : HIT);
    a.jam = held > .5 && a.e === e0 && a.s - s0 < .12 * dt ? min(8, a.jam + dt) : max(0, a.jam - dt * .4);
  }
  // Out of sight: straight along the line, in big steps. Lights, kerbs and crossings count as they do near you.
  function drift(a, dt) {
    let lead = a.mate && !a.talk && a.mate.does === GO ? a.mate : null;
    if (lead && lead.d2 < (SEE[kind] + 12) ** 2 && hypot(lead.x - a.x, lead.z - a.z) > 14) lead = a.mate = null;   // lost each other near you: not brought back to a friend's side in plain view
    if (lead) {
      if (lead.e !== a.e && lead.e.kind === CROSS && !mayCross(a, lead.e)) return;
      a.e = lead.e; a.dir = lead.dir; a.s = max(0, lead.s - .4); a.next = lead.next; a.nextDir = lead.nextDir; a.was = lead.was; a.old = lead.old; a.go = lead.go; a.v = lead.v;
    } else {
      a.v = a.want; a.s += a.v * dt;
      for (let i = 0; i < 4 && a.s >= a.e.len - .02; i++) {
        if (!a.next) choose(a);
        if (a.next.kind === CROSS && !mayCross(a, a.next)) { a.s = max(0, a.e.len - .15 - (a.id % 4) * .16); a.v = 0; a.waited += dt; if (a.waited > 75) { a.waited = 0; choose(a, a.next); } break; }
        a.s = max(0, a.s - a.e.len); a.old = a.was; a.was = a.e; a.e = a.next; a.dir = a.nextDir; a.next = null; a.go = false; a.waited = 0;
      }
      a.s = min(a.s, a.e.len);
    }
    locate(a.e, a.dir, a.s, a.lane); const u = lead ? max(at[6], min(at[7], at[8] + a.gap)) : at[8];
    a.x = at[0] + at[4] * u; a.z = at[1] + at[5] * u; a.h = Math.atan2(at[2], -at[3]); a.wh = a.sideV = a.jam = 0;
  }
  function tell(a, dt) {
    a.tell -= dt; a.v = max(0, a.v - 2.6 * dt); a.sideV = a.jam = 0; const off = !a.tel && me.x < 1e8 && a.v < .5 ? ang(Math.atan2(me.x - a.x, -(me.z - a.z)) - a.h) : 0;
    a.wh += ((abs(off) < .05 ? 0 : max(-2.4, min(2.4, off * 3))) - a.wh) * min(1, dt * 8); a.h = ang(a.h + a.wh * dt); a.x += sin(a.h) * a.v * dt; a.z -= cos(a.h) * a.v * dt;
    if (!a.tel) { a.lookTo = -max(-1, min(1, off)); a.lookIn = .4; }
  }
  function stand(a, dt) {                      // at a post: shift about a little
    a.v = 0; const off = ang(a.homeH + sin(a.t * .13 + a.seed) * .22 - a.h); a.wh = abs(off) < .04 ? 0 : max(-1.5, min(1.5, off * 2)); a.h = ang(a.h + a.wh * dt);
  }

  // ---------- your car ----------
  function threat(a) {                         // seconds until the car is here, or 9
    if (!car.on || abs(car.v) < 2) return 9;
    const dx = a.x - car.x, dz = a.z - car.z, f = (dx * car.fx + dz * car.fz) * Math.sign(car.v), l = abs(dx * -car.fz + dz * car.fx);
    return f < -car.hl - .4 || l > car.hw + .75 + max(0, f) * .03 ? 9 : max(0, f - car.hl) / abs(car.v);
  }
  const clearWay = (a, q) => { for (let k = 1; k <= 4; k++) if (blocked(a.x - car.fz * q * k * .55, a.z + car.fx * q * k * .55, .3)) return false; return true; };
  function scare(a) {                          // off to the side they are already on, unless a wall is there
    const side = (a.x - car.x) * -car.fz + (a.z - car.z) * car.fx; let s = side >= 0 ? 1 : -1;
    if (abs(side) < .8 && !clearWay(a, s) && clearWay(a, -s)) s = -s;
    a.tx = -car.fz * s; a.tz = car.fx * s; a.does = DODGE; a.clock = .10 + rand() * .12; a.hold = 0; a.waited = 0; a.calm = false;
  }
  // Where a is in the car's own frame (f: ahead of its middle, l: to its right), and whether it touches: `gone` is how far the car came this frame.
  const spot = { f: 0, l: 0 };
  function overlaps(a, m) { const dx = a.x - car.mx, dz = a.z - car.mz, f = spot.f = dx * car.fx + dz * car.fz; spot.l = dx * -car.fz + dz * car.fx; return abs(spot.l) < car.hw + m && f < car.hl + m + max(0, -car.gone) && f > -car.hl - m - max(0, car.gone); }
  function slide(a, dx, dz) { free.x = a.x; free.z = a.z; world.moveWalker(free, dx, dz, .24); a.x = free.x; a.z = free.z; }
  const env = { floor: floorAt, slide(p, dx, dz, r) { const x = p.x + dx, z = p.z + dz; if (ctx.world.submerged?.(x, z) && !ctx.world.submerged(p.x, p.z)) return; world.moveWalker(p, dx, dz, r); }, car }, blow = { vx: 0, vz: 0, fx: 0, fz: 0, off: 0, side: 0, light: false };
  // Off their feet, as `blow` says.
  function floorThem(a) {
    if (!a.warm) { a.warm = true; feet(a, a.B, floorAt); }
    a.body = launch(a, a.B, blow); a.does = DOWN; a.hold = a.waited = a.v = a.gv = a.wh = a.crouch = a.flinch = a.fear = a.hurt = 0; a.fall = 1; a.r = .7; if (a.item !== PACK) a.item = 0;
    if (a.mate) { if (a.mate.mate === a) { a.mate.mate = null; a.mate.talk = 0; } a.mate = null; a.talk = 0; }
  }
  // js/guns.js: someone is hit from the direction (dx, dz), push in m/s. True when they went down.
  function shot(a, dx, dz, push) {
    if (a.does === DOWN || !a.B) return false;
    const h = hypot(dx, dz) || 1; blow.fx = dx / h; blow.fz = dz / h; blow.vx = blow.fx * push; blow.vz = blow.fz * push; blow.off = 0; blow.side = 0; blow.light = true;
    floorThem(a); stats.hits++; alarm(a); return true;
  }
  // The car touches someone on their feet. Hard enough, and they fly; or they are only pushed aside. True when they went down.
  function meet(a, dt) {
    const way = Math.sign(car.v || 1), { f, l } = spot, front = f * way > car.hl - .75 - abs(car.gone), vx = car.fx * car.v - car.fz * car.vy, vz = car.fz * car.v + car.fx * car.vy, into = front ? abs(car.v) : max(0, car.vy * Math.sign(l));
    const deep = abs(l) < car.hw - .06 && abs(f) < car.hl - .12;   // held there by a wall
    if (into > CRAWL || deep && abs(car.v) > .4) {
      blow.vx = vx; blow.vz = vz; blow.fx = car.fx; blow.fz = car.fz; blow.off = max(-1, min(1, l * way / car.hw)); blow.light = car.hw < .6; blow.side = !front || abs(l) > car.hw * .86 ? Math.sign(l * way) || 1 : 0;
      floorThem(a);
      const part = blow.side ? .5 : 1; car.lost = 1 - (1 - car.lost) * (1 - (blow.light ? .2 : .045) * part * min(1, into / 9)); car.thump = max(car.thump, part * min(1, .25 + into / 22)); stats.hits++; alarm(a);
      return true;
    }
    if (a.does === GO || a.does === POST) { scare(a); a.clock = 0; a.calm = true; }   // a step back, and a look
    const side = l >= 0 ? 1 : -1, need = car.hw + .3 - abs(l), ahead = car.hl + .3 - abs(f), out = min(need, (front && ahead < need ? 1.1 : 3.4) * dt), on = front && ahead < need ? min(ahead, .25) * Math.sign(f) : 0;
    slide(a, car.fx * on - car.fz * side * out, car.fz * on + car.fx * side * out);
    return false;
  }
  // Everybody near sees it: they duck, then run for a while.
  function alarm(a) {
    for (let i = 0; i < nActive; i++) {
      const b = all[act[i]], dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz); if (b === a || d > 15 || b.body) continue;
      if (b.does !== GO && b.does !== POST) { b.fear = 4 + (b.seed * 29.3 % 1) * 3; continue; }   // just out of the way themselves: they run on from there
      if (b.fear <= 0) b.flinch = .25 + (b.seed * 13.7 % 1) * .35; b.fear = 4 + (b.seed * 29.3 % 1) * 3; b.does = GO; b.jam = 0;
      locate(b.e, b.dir, b.s, .5); if (b.e.kind !== CROSS && at[2] * dx + at[3] * dz < 0) { b.dir = -b.dir; b.s = b.e.len - b.s; b.next = null; b.go = false; }   // away from it
    }
  }
  // On the ground, from the blow until they stand again.
  function down(a, dt) {
    const T = a.body; if (T.phase === LIE && car.on && overlaps(a, .35) && abs(car.v) > .2) {   // touched again: moved a little aside, no more
      const s = (spot.l >= 0 ? 1 : -1) * 1.1 * dt, f = max(-.5, min(.5, car.v * .12)) * dt; shove(T, car.fx * f - car.fz * s, car.fz * f + car.fx * s, env); a.hold = min(a.hold, T.hold - .8);
    }
    const was = T.phase, phase = fall(T, a, a.B, dt, env); a.v = 0; a.wh = 0; a.fall = phase === RISE ? a.fall : 1 + a.high;
    if (phase === AIR) return;
    if (phase === LIE) {
      if (was === AIR) a.hold = min(1.2, max(0, T.t - 3));   // a long roll counts as rest
      a.hold += dt; const road = world.pavementY(a.x, a.z) === 0; if (a.seen && a.d2 < 3600) T.watched += dt;
      if (!T.hard) { if (a.hold > T.hold && car.on && overlaps(a, .6)) {   // too near a car to get up: away from it first
        const s = (spot.l >= 0 ? 1 : -1) * .5 * dt; if (abs(car.v) < 1) shove(T, -car.fz * s, car.fx * s, env);
      } else if (a.hold > T.hold && !(car.on && abs(car.v) > 1 && hypot(a.x - car.mx, a.z - car.mz) < car.hl + 1.6)) getUp(T, a, a.B, env, 1 + a.limp * .3); }
      else if (a.hold > 3 && (!a.seen && a.d2 > 150 || a.d2 > 3600 || a.hold > (road ? 22 : 75))) { T.fade -= dt / (a.seen ? 1.6 : .01); if (T.fade <= 0) elsewhere(a); }   // a street is never shut for good
    } else if (phase === DONE) {
      recover(a); a.warm = true; a.still = a.held = 1; a.up[0] = a.up[1] = 0; nearest(a); a.does = BACK;
      if (a.limp > .62) { a.fear = 5; a.hurt = .25; } else a.hurt = 1;
    }
    if (was === LIE && T.phase === RISE) { a.x = T.sx; a.z = T.sz; a.h = T.h; a.y = floorAt(a.x, a.z); a.ph = 0; a.gv = a.v = 0; a.still = a.held = 1; feet(a, a.B, floorAt); a.look = a.nod = a.chest = a.armL.k = a.armR.k = 0; }
  }
  function recover(a) { release(a.body); a.body = null; a.fall = a.high = a.crouch = a.hold = a.waited = 0; a.r = .26; }
  const probe = { x: 0, z: 0 };
  function clear(a, x, z) {                    // can they walk straight there?
    probe.x = a.x; probe.z = a.z; let stuck = 0;
    for (let i = 0; i < 200; i++) { const dx = x - probe.x, dz = z - probe.z, d = hypot(dx, dz); if (d < .4) return true; const m = min(1, .3 / d), px = probe.x, pz = probe.z; world.moveWalker(probe, dx * m, dz * m, .24); if (hypot(probe.x - px, probe.z - pz) > .12) stuck = 0; else if (++stuck > 2) return false; }
    return false;
  }
  function nearest(a) {                        // the line to go on along: the closest to where they got up that no wall keeps them from
    const near = []; for (const e of G.live) if (e.kind !== CROSS && abs(X[e.o] - a.x) + abs(Z[e.o] - a.z) < e.len + 60) { let d = 1e9, k = 0; for (let i = 1; i < e.n - 1; i++) { const q = (X[e.o + i] - a.x) ** 2 + (Z[e.o + i] - a.z) ** 2; if (q < d) { d = q; k = i; } } if (k) near.push({ e, d, k }); }
    near.sort((p, q) => p.d - q.d); const to = near.slice(0, 12).find(n => clear(a, X[n.e.o + n.k], Z[n.e.o + n.k])) || near[0], best = to && to.e, bk = to && to.k;
    if (a.post && hypot(a.homeX - a.x, a.homeZ - a.z) < 12 || !best) return; a.post = false; a.e = best; a.dir = (X[best.o + bk + 1] - X[best.o + bk]) * sin(a.h) - (Z[best.o + bk + 1] - Z[best.o + bk]) * cos(a.h) >= 0 ? 1 : -1; a.s = a.dir > 0 ? bk * best.ds : best.len - bk * best.ds; a.next = a.was = a.old = null; a.go = false;
  }
  function elsewhere(a) {                      // taken away: they walk somewhere out of sight again
    recover(a); a.fear = a.hurt = 0; a.mate = null; a.talk = 0; a.post = false; a.does = GO; let e = a.e;
    for (let i = 0; i < 80; i++) { const n = pick(G.live); if (n.kind !== CROSS && (X[n.o] - self.at.x) ** 2 + (Z[n.o] - self.at.z) ** 2 > (SEE[kind] + 40) ** 2) { e = n; break; } }
    put(a, e, 1, rand() * e.len); a.d2 = 1e9; a.seen = false;
  }
  function react(a, dt) {
    if (a.does === DODGE) {
      a.clock -= dt; a.hold += dt;
      if (a.clock > 0) { a.v = max(0, a.v - 8 * dt); a.wh = 0; }
      else {
        const run = threat(a) < 9 || a.hold < (a.calm ? .7 : .55), off = ang(Math.atan2(a.tx, -a.tz) - a.h); a.v += max(-5 * dt, min(13 * dt, (run ? a.calm ? 1.2 : 4.3 : 0) - a.v)); a.wh = max(-9, min(9, off * 9)); slide(a, a.tx * a.v * dt, a.tz * a.v * dt);
        if (!run && a.v < .2) { a.v = 0; a.waited += dt; a.wh = max(-3, min(3, ang(Math.atan2(car.x - a.x, -(car.z - a.z)) - a.h) * 3)); if (a.waited > 1.1) { a.does = BACK; a.hold = a.waited = 0; } }   // watch it go
        a.h = ang(a.h + a.wh * dt);
      }
      a.crouch += ((a.clock > 0 ? .10 : .03) - a.crouch) * min(1, dt * 12);
    } else if (a.does === BACK) {              // back to the pavement, or the spot, they left
      let gx = a.homeX, gz = a.homeZ; if (!a.post) { locate(a.e, a.dir, a.s, a.lane); gx = at[0] + at[4] * at[8]; gz = at[1] + at[5] * at[8]; }
      const dx = gx - a.x, dz = gz - a.z, d = hypot(dx, dz), off = ang(Math.atan2(dx, -dz) + (a.waited > 0 ? a.left === (a.hold > 5 && a.hold < 16) ? 1.4 : -1.4 : 0) - a.h), ox = a.x, oz = a.z; a.wh = max(-3, min(3, off * 4)); a.h = ang(a.h + a.wh * dt); a.waited = max(0, a.waited - dt);
      a.v += max(-3 * dt, min(2 * dt, (abs(off) > 1 ? .3 : min(a.fear > 0 ? 3 : 1.6 - .9 * a.hurt, d * 1.6 + .25)) - a.v)); slide(a, sin(a.h) * a.v * dt, -cos(a.h) * a.v * dt); a.hold += dt; a.crouch *= 1 - min(1, dt * 5);
      if (a.v > .25 && hypot(a.x - ox, a.z - oz) < a.v * dt * .3) a.waited = 1.2;   // something in the way: round it, and if that leads nowhere round the other side
      if (d < .22 || (a.hold > 14 && !a.seen)) { a.does = a.post ? POST : GO; a.go = false; a.next = null; a.hold = a.waited = 0; if (d >= .22) { if (a.post) { a.x = gx; a.z = gz; } else put(a, a.e, a.dir, a.s); } }
    }
    a.y += (floorAt(a.x, a.z) - a.y) * min(1, dt * 9);
  }

  // ---------- what the arms and the head do ----------
  function gesture(a, dt) {
    a.t += dt; const H = a.B.hipY / .92, L = a.left ? a.armL : a.armR, R = a.left ? a.armR : a.armL, calm = a.does === GO || a.does === POST, quick = min(1, dt * 5);
    let k = 0, g = 0, nod = 0, chest = 0; a.lookIn -= dt;
    if (a.lookIn < 0) {
      a.lookIn = 1.2 + (a.t * 7.3 + a.seed) % 4; const r = (a.t * 3.7 + a.seed * 5) % 1, dx = me.x - a.x, dz = me.z - a.z; a.lookTo = r < .5 ? 0 : (r - .75) * 2.6;
      if (a.next && a.next.kind === CROSS && a.v < .3) a.lookTo = r < .5 ? .9 : -.9; else if (dx * dx + dz * dz < 20 && r > .35) a.lookTo = -max(-1, min(1, ang(Math.atan2(dx, -dz) - a.h)));
    }
    let look = a.lookTo; const reach = (x, y, z, out) => { L.x += (x * H - L.x) * quick; L.y += (y * H - L.y) * quick; L.z += (z * H - L.z) * quick; L.out = out; };
    if (a.item === PHONE) { if (sin(a.t * .11 + a.seed) > (a.does === POST ? -.8 : .1) && a.e.kind !== CROSS) { k = 1; reach(.085, .02, -.30, .55); nod = -.38; look = 0; } }
    else if (a.item === CUP) { const sip = smooth((sin(a.t * .31 + a.seed) - .93) / .05); k = 1; reach(mix(.17, .05, sip), mix(-.09, .20, sip), mix(-.27, -.20, sip), .5 + sip * .6); nod = sip * .18; }
    else if (a.item === TOTE) { k = .86; reach(.215, -.40, -.15, .5); }
    if (a.talk && a.does === POST) {
      const on = smooth(sin(a.t * .42) * (a.talk === 1 ? 3 : -3)); g = on * .9; R.x = (.15 + .05 * sin(a.t * 2.3)) * H; R.y = (-.06 + .06 * sin(a.t * 3.1 + 1)) * H; R.z = (-.27 - .04 * sin(a.t * 2.7)) * H; R.out = .6;
      look = .08 * sin(a.t * .9); nod = -.04 + .05 * sin(a.t * 4.1) * on - .05 * (1 - on) * smooth(sin(a.t * 1.3) * 4 - 3); chest = .07 * sin(a.t * .8) * on;
    }
    if (a.say > 0) {
      a.say -= dt; const w = sin(a.t * 3.3), q = sin(a.t * 5.9 + a.seed); if (a.tel && a.item === PHONE) { k = 1; reach(.15, .27, -.07, 1); }
      g = .62 + .3 * w; R.x = (.19 + .06 * q) * H; R.y = (-.03 + .10 * w) * H; R.z = (-.28 - .05 * q) * H; R.out = .7; nod = .05 * q; chest = .06 * w; if (a.mate && a.talk) look = 0;
    } else if (a.talk && a.mate && a.mate.say > 0) g = 0;
    if (!calm) { k = look = nod = 0; g = a.does === DODGE ? .7 : 0; if (g) { R.x = .30 * H; R.y = .02 * H; R.z = -.26 * H; R.out = .9; } }
    if (a.flinch > 0) { k = g = .95; reach(.13, .22, -.24, .8); R.x = .13 * H; R.y = .17 * H; R.z = -.26 * H; R.out = .8; nod = -.25; a.crouch += (.13 - a.crouch) * quick * 2; }   // arms up, head down
    else if (a.hurt > .3 && a.fear <= 0) { k = .9; reach(.07, -.26, -.16, .7); nod = -.16; }   // a hand on the sore side
    L.k += (k - L.k) * quick; R.k += (g - R.k) * quick; a.nod += (nod - a.nod) * quick; a.look += (look - a.look) * min(1, dt * 3.2); a.chest += (chest - a.chest) * quick;
  }

  // ---------- at a border: those in sight in the district you leave go on in this one ----------
  const KEEP = ['fig', 'B', 'F', 'size', 'top', 'low', 'hair', 'want', 'lane', 'jog', 'v', 'wh', 'ph', 'still', 'held', 't', 'seed', 'lean', 'look', 'lookTo', 'lookIn', 'nod', 'swing', 'bend', 'wide', 'item', 'left', 'talk', 'gap', 'y', 'rank', 'limp', 'go', 'gv', 'stride', 'foot', 'toe', 'sway', 'wary', 'hurt'];
  function handOver(from) {
    const R = 170, [cx, cz] = convert(from.key, key, from.at.x, from.at.z), mine = all.filter(a => (a.x - cx) ** 2 + (a.z - cz) ** 2 < R * R), grid = new Map(), twin = new Map(); let m = 0;
    for (const e of G.live) for (let k = 0; k < e.n; k++) { const x = X[e.o + k], z = Z[e.o + k]; if ((x - cx) ** 2 + (z - cz) ** 2 < R * R) { const c = floor(x / 4) * 65536 + floor(z / 4); (grid.get(c) || grid.set(c, []).get(c)).push(e, k); } }
    for (const b of from.all) {
      if (b.d2 > 150 * 150 || !b.on || m >= mine.length) continue;
      const [x, z] = convert(from.key, key, b.x, b.z), [x1, z1] = convert(from.key, key, b.x + sin(b.h), b.z - cos(b.h)), h = Math.atan2(x1 - x, -(z1 - z)); let best = null, bd = 10, bk = 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = grid.get((floor(x / 4) + i) * 65536 + floor(z / 4) + j); if (c) for (let q = 0; q < c.length; q += 2) { const d = (X[c[q].o + c[q + 1]] - x) ** 2 + (Z[c[q].o + c[q + 1]] - z) ** 2; if (d < bd) { bd = d; best = c[q]; bk = c[q + 1]; } } }
      if (!best) continue;
      const a = mine[m++], by = h - b.h, i0 = best.o + max(0, bk - 1), i1 = best.o + min(best.n - 1, bk + 1); twin.set(b, a); for (const f of KEEP) a[f] = b[f];
      a.post = b.post; a.does = b.does === POST ? POST : GO; a.x = a.homeX = x; a.z = a.homeZ = z; a.h = a.homeH = ang(h); a.on = true; a.mate = null; a.e = best; a.dir = (X[i1] - X[i0]) * sin(h) - (Z[i1] - Z[i0]) * cos(h) >= 0 ? 1 : -1; a.s = a.dir > 0 ? bk * best.ds : best.len - bk * best.ds; a.next = a.was = a.old = null; a.go = false;
      if (b.does !== GO && b.does !== POST) a.does = BACK; a.fall = a.crouch = 0; Object.assign(a.armL, b.armL); Object.assign(a.armR, b.armR); a.warm = b.warm;
      for (let s = 0; s < 2; s++) { [a.fx[s], a.fz[s]] = convert(from.key, key, b.fx[s], b.fz[s]); [a.nx[s], a.nz[s]] = convert(from.key, key, b.nx[s], b.nz[s]); a.fh[s] = b.fh[s] + by; a.nh[s] = b.nh[s] + by; a.fy[s] = b.fy[s]; a.ny[s] = b.ny[s]; a.up[s] = b.up[s]; }
    }
    for (const [b, a] of twin) if (b.mate && twin.has(b.mate)) a.mate = twin.get(b.mate);
    const away = G.live.filter(e => e.kind !== CROSS && (X[e.o] - cx) ** 2 + (Z[e.o] - cz) ** 2 > 260 * 260);   // the rest of this district's own move off, out of sight
    for (; m < mine.length && away.length; m++) { const a = mine[m], e = pick(away); a.mate = null; a.talk = 0; a.post = false; a.does = GO; put(a, e, rand() < .5 ? 1 : -1, rand() * e.len); }
    for (const a of all) if (a.mate && !a.mate.on) a.mate = null;
  }

  // ---------- every frame ----------
  const self = { key, all, at: { x: 0, z: 0 }, time: 0 };
  const zones = ctx.walks && new Map(), local = [];
  let focusX = Infinity, focusZ = Infinity, refreshAt = 0;
  function file(a) {
    const k = floor(a.x / 96) * 65536 + floor(a.z / 96);
    if (a.zone === k) return;
    zones.get(a.zone)?.delete(a.id);
    (zones.get(k) || zones.set(k, new Set()).get(k)).add(a.id);
    a.zone = k;
  }
  if (zones) for (const a of all) file(a);
  function focus(x, z, r) {
    if ((focusX-x)**2 + (focusZ-z)**2 < 225 && clock < refreshAt) return;
    for (const i of local) {
      const a = all[i];
      file(a);
      a.seen = false; a.row = -1;
      if ((a.x-x)**2 + (a.z-z)**2 > r*r) a.warm = false;
    }
    focusX = x; focusZ = z; refreshAt = clock + 2;
    local.length = 0;
    for (let i = floor((x-r)/96); i <= floor((x+r)/96); i++)
      for (let j = floor((z-r)/96); j <= floor((z+r)/96); j++) {
        const bucket = zones.get(i*65536+j);
        if (bucket) for (const id of bucket) local.push(id);
      }
  }
  function update(dt, view) {
    const t0 = performance.now(), p = view.player, cam = view.camera, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, see = SEE[kind]; dt = max(.001, min(dt, .06)); clock = view.clock; frame++;
    if (born) { born = false; if (live && live !== self && live.key !== key && t0 - live.time < 4000) handOver(live); }
    live = self; self.time = t0; self.at.x = cx; self.at.z = cz;
    car.on = !!p.car; if (car.on) {
      const own = mine.c && frame - mine.frame < 3;   // js/drive/session.js says how big your car is and how it slides
      car.x = p.x; car.z = p.z; car.fx = sin(p.yaw); car.fz = -cos(p.yaw); car.v = p.speed; car.vy = own ? -mine.c.vy : 0; car.hl = own ? mine.hl : p.hl; car.hw = own ? mine.hw : p.hw; car.top = own ? mine.top : 1.3; const mid = own ? mine.mid : 0;
      car.mx = p.x + car.fx * mid; car.mz = p.z + car.fz * mid; car.gone = p.speed * dt; car.y = floorAt(car.mx, car.mz);
    }
    if (!view.high && !p.car && cy - ctx.height(p.x, p.z) < 2.7) { me.v = min(6, abs(p.speed)); me.x = p.x; me.z = p.z; me.h = p.yaw; } else me.x = me.z = 1e9;   // flying over: nobody minds you
    level = tod.cur?.folk ?? 1;
    vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frustum.setFromProjectionMatrix(vp);
    // who is near; the rest are moved on a share at a time
    cells.fill(0); nActive = 0; list.length = 0; const share = 24, ring = (see + 12) ** 2, high = cy > 8 ? cy * cy : 0;
    if (zones) focus(cx, cz, see + 65);
    for (let k = 0; k < (zones ? local.length : N); k++) {
      const i = zones ? local[k] : k;
      const a = all[i], dx = a.x - cx, dz = a.z - cz; a.d2 = dx * dx + dz * dz + high;
      if (a.d2 < ring) {
        ball.center.set(a.x, a.y + .95 + a.high, a.z); a.seen = frustum.intersectsSphere(ball); if ((!a.seen || a.d2 > see * see) && !a.body) a.on = a.rank < level;   // the night sends people home only while nobody looks
        if (!a.on) { a.row = -1; continue; }
        act[nActive++] = i; list.push(a); if (a.d2 < 3600) { const c = cellOf(a.x, a.z); chain[nActive] = cells[c]; cells[c] = nActive; }
        continue;
      }
      a.seen = a.warm = false; a.row = -1; a.on = a.rank < level;
      if ((i + frame) % share === 0) { a.t += dt * share; a.fear = a.flinch = a.hurt = 0; if (a.does === GO) drift(a, min(.5, dt * share)); else if (a.does !== POST) { if (a.body) recover(a); a.crouch = 0; a.does = a.post ? POST : GO; if (a.post) { a.x = a.homeX; a.z = a.homeZ; } else put(a, a.e, a.dir, a.s); } }
    }
    if (me.x < 1e8) { const c = cellOf(me.x, me.z); chain[N + 1] = cells[c]; cells[c] = N + 1; }
    used[0] = used[1] = used[2] = 0; const n0 = NEAR[kind] ** 2, n1 = MID[kind] ** 2, first = D.first, most = D.rows; let drawn = 0;
    for (let i = 0; i < nActive; i++) {
      const a = all[act[i]]; a.px = a.x; a.pz = a.z; a.row = -1;
      if (zones && !a.seen && a.d2 > 6400 && a.does === GO) {
        if ((frame + a.id) % 4 === 0) drift(a, dt * 4);
        a.warm = false; continue;
      }
      if (car.on && a.d2 < 6400 && a.does !== DOWN) {
        if (!overlaps(a, .22) || !meet(a, dt)) { if (a.does !== DODGE && a.wary < 2 && threat(a) < NOTICE[a.wary]) scare(a); else if (a.wary && !a.fear && a.does === GO && threat(a) < .35) { a.flinch = .3; a.lookIn = 1; } }   // too late: no more than a start
      }
      if (a.fear > 0) { a.fear -= dt; if (a.fear <= 0 && a.post && a.does === GO) { a.does = BACK; a.hold = a.waited = 0; } } if (a.flinch > 0) a.flinch -= dt; if (a.hurt > 0) a.hurt = max(0, a.hurt - dt * .04);
      if (a.does === DOWN) { down(a, dt); if (!a.seen || a.d2 > see * see) continue; } else
      if (a.does === GO) { if (a.tell > 0 && a.e.kind !== CROSS && !(a.fear > 0)) tell(a, dt); else walk(a, dt, a.d2 < 3600); a.y += (floorAt(a.x, a.z) - a.y) * min(1, dt * 9); if (a.crouch) a.crouch *= 1 - min(1, dt * 4); } else if (a.does === POST) a.tell > 0 && !a.sit ? tell(a, dt) : stand(a, dt); else react(a, dt);
      if (!a.seen && a.d2 > 900) { a.warm = false; a.t += dt; continue; }
      if (!a.warm) { a.warm = true; feet(a, a.B, floorAt); a.still = a.held = a.v < .1 ? 1 : 0; }
      if (a.does !== DOWN) step(a, a.B, dt, (a.x - a.px) / dt, (a.z - a.pz) / dt, floorAt);
      if (!a.seen || a.d2 > see * see || a.d2 < .5) { a.t += dt; continue; }
      let l = a.d2 < n0 ? 0 : a.d2 < n1 ? 1 : 2; while (l < 3 && used[l] >= most[l]) l++; if (l > 2) continue;
      const row = first[l] + used[l]++, o = row * ROW, F = a.F; a.row = row; drawn++;
      if (a.body) { a.t += dt; if (a.move) a.move.k = 0; write(a.body, a, a.B, data, o + HEAD_TEXELS * 4); } else { gesture(a, dt); if (moves.by) street(a, dt, l < 2 && a.does === POST && !a.sit && (!a.item || a.item === PACK) && a.fear <= 0 && a.flinch <= 0 && a.hurt < .3); pose(a, a.B, data, o + HEAD_TEXELS * 4); }
      data[o] = a.x; data[o + 1] = a.y; data[o + 2] = a.z; data[o + 3] = a.size; data[o + 4] = a.fig; data[o + 5] = a.top; data[o + 6] = a.low; data[o + 7] = a.hair;
      data[o + 8] = (1 - sat((sqrt(a.d2) - see * .84) / (see * .15))) * (a.body ? max(0, a.body.fade) : 1); data[o + 9] = a.top ? F.lum[0] : 0; data[o + 10] = a.low ? F.lum[1] : 0; data[o + 11] = a.hair ? F.lum[2] : 0;
      data[o + 12] = F.joints[39]; data[o + 13] = F.joints[41] - .06; data[o + 14] = F.joints[51]; data[o + 15] = a.fall; footing(a, data, o, F.joints, floorAt, a.d2 < 1600 && (frame + a.id) % 8 === 0, 0, world.lawn);
    }
    for (let l = 0; l < 3; l++) for (let r = first[l] + used[l]; r < first[l] + most[l]; r++) data[r * ROW + 3] = 0;
    D.flush(used); I.update(all, act, nActive, data); stats.active = nActive; stats.drawn = drawn; stats.ms = performance.now() - t0;
  }
  return { group: D.group, list, update, stats, shot, bang(x, z) { alarm({ x, z }); }, all, graph: G, data, bodies,
    // js/drive/session.js, each frame at the wheel: c its car, me { hl, hw, mid, top } its outside. Hitting someone costs a little speed. Returns how loud the thump is, 0 for none.
    struck(c, me) { const n = car.thump; mine.c = c; mine.frame = frame; mine.hl = me.hl; mine.hw = me.hw; mine.mid = me.mid; mine.top = me.top; if (n) { c.vx *= 1 - min(.12, car.lost); car.thump = car.lost = 0; } return n; },
    hit(x, z, r) { for (let i = 0; i < nActive; i++) { const a = all[act[i]], q = r + a.r; if (a.does !== DOWN && (a.x - x) ** 2 + (a.z - z) ** 2 < q * q) return a; } return null; },
    dispose() { self.time = performance.now(); D.dispose(); } };
}

// How the cars drive. No three.js and no drawing (js/life/traffic.js does that), so hours of it can be run in seconds
// without a screen. Every car follows its lane (js/life/traffic-graph.js) with its front axle; the rear axle is pulled along
// behind, so bodies swing through turns the way real ones do. What it does each frame, in order:
//   route    picks the next streets ahead
//   scan     walks the path ahead and measures the gap to whatever is on it: cars, people, you
//   gates    a junction path is booked before the stop line and given back once the tail is clear of it: only on green,
//            only when nobody who holds a crossing path is still in there, and only with room to leave on the far side
//   follow   a car-following rule (IDM) turns gaps and bends into throttle and brake
// Nothing here allocates once the cars exist.
import { overlap, touch, gapTo, collideCars, scrape, result, blowOn, createTosser } from './traffic-crash.js';
import { real } from './impact.js';

const wrap = a => a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export function dice(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// kinds: [{ name, share, hl, hw, base (wheelbase), nose (bumper to front axle), pace, pull (m/s2), wide (bends no tighter than this many metres) }]
// opts: { kinds, max, reach, metres (of weighted lane per car), seed, collide(x, z, r), hides(ax, az, bx, bz), rules }
export function createSim(graph, opts) {
  const r = dice(opts.seed ?? 7719), { kinds, max, reach } = opts, rules = { lamps: true, yield: true, gates: true, hide: true, tidy: true, guard: true, lean: true, shove: true, back: true, ...opts.rules };
  const lanes = graph.links.filter(l => l.edge), near = [], list = [], guests = [], kin = [], lot = [], pool = [], none = [];
  const stat = { spawned: 0, recycled: 0, hard: 0, late: 0, knocks: 0, passes: 0, popped: 0, want: 0 };
  const fadeFrom = 165;   // beyond this a car may fade in or out in plain view
  let now = 0, nearX = Infinity, nearZ = Infinity, span = reach, midX = 0, midZ = 0, pace = 0, frameNo = 0, wide = true, share = 0, mass = 0, full = 0, folk = none, eye = null;
  for (const k of kinds) share += k.share;
  // Tightest bend of each junction path, for long vehicles.
  for (const l of graph.links) if (l.node) { let v = Infinity; for (let i = 0; i < l.n; i++) v = Math.min(v, l.v[i]); l.radius = v * v / 2.5; }
  // Where a bus can go: streets of 10 m and more that it can also get out of again by easy bends.
  { const k = kinds.find(k => k.wide) || { wide: 11 };
    for (const l of lanes) l.wide = l.edge.w >= 10 && l.edge.weight > .3 && !l.slim;
    for (let again = true; again;) { again = false; for (const l of lanes) if (l.wide && !l.exit && !l.out.some(o => o.radius >= k.wide && o.long !== false && !o.slim && o.to.wide)) { l.wide = false; again = true; } }
    for (const l of graph.links) if (l.node) l.wide = l.radius >= k.wide && l.long !== false && !l.slim && l.to.wide; }
  for (let i = 0; i < max; i++) pool.push(makeCar(i));
  const still = { x: 0, z: 0, h: 0, hl: 0, hw: 0, on: false };          // your own car, parked where you left it
  const level = c => Math.abs(c.y - you.y) < 2.5, aloft = c => !!c.link?.lift && Math.abs(c.y) > 1.5;
  const you = { on: false, x: 0, y: 0, z: 0, h: 0, hl: .3, hw: .3, v: 0, vx: 0, vz: 0, car: false, r: 0 };
  const close = new Array(24).fill(null), people = new Array(48).fill(null); let nears = 0, crowd = 0;

  function makeCar(id) {
    const c = { id, kind: 0, x: 0, z: 0, y: 0, h: 0, v: 0, hl: 2.3, hw: .9, nose: .9, live: false,
      vx: 0, vz: 0, a: 0, link: null, s: 0, odo: 0, lat: 0, latTo: 0, route: [], fx: 0, fz: 0, rx: 0, rz: 0, steer: 0, roll: 0, dive: 0, pitch: 0, spin: 0,
      brake: false, blink: 0, hazard: false, fade: 1, fadeTo: 1, tint: 0, temper: 1, mode: 0, timer: 0, w: 0,
      held: 0, gates: new Array(8).fill(null), gateClear: new Float64Array(8),
      still: 0, blocked: 0, front: null, passTill: -1, gap: 0, hold: 0, leanX: 0, leanZ: 0, leanT: 0, leanAt: -9, leanFrom: -9, push: 0, jam: 0, gone: 0, side: 1, asked: -9, misses: 0, tryAt: 0, changeAt: 0, born: 0, look: 0 };
    c.ox = c.oz = c.tip = c.high = c.rock = c.rockV = 0; c.toss = null; c.over = false;
    c.knock = (ix, iz, px, pz, dw, by) => knock(c, ix, iz, px, pz, dw, by);
    return c;
  }

  // ---------- places along the path ----------
  const P = { x: 0, z: 0, y: 0, dx: 0, dz: 0, v: 0, up: 0 };
  function at(l, s, lat) {
    const u = clamp(s / l.ds, 0, l.n - 1.0001), i = u | 0, f = u - i, x = l.x, z = l.z;
    let dx = x[i + 1] - x[i], dz = z[i + 1] - z[i]; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    P.x = x[i] + (x[i + 1] - x[i]) * f - dz * lat; P.z = z[i] + (z[i + 1] - z[i]) * f + dx * lat;
    P.y = l.y[i] + (l.y[i + 1] - l.y[i]) * f; P.v = Math.min(l.v[i], l.v[i + 1]); P.dx = dx; P.dz = dz; P.up = (l.y[i + 1] - l.y[i]) / d;
    if (s > l.L) { P.x += dx * (s - l.L); P.z += dz * (s - l.L); }
  }
  const slope = c => c.v > 8 ? .12 : c.v > 4 ? .22 : .48;   // metres sideways per metre forward

  // ---------- route ----------
  function worth(o, k, avoid) {
    if (o === avoid) return 0;
    let w = (o.turn === 0 ? 3 : .8) * (.35 + o.to.edge.weight);
    if (k.wide && !o.wide) w *= .001;
    return w;
  }
  function pick(c, l, avoid) {
    const k = kinds[c.kind], out = l.out; let sum = 0;
    for (let i = 0; i < out.length; i++) sum += worth(out[i], k, avoid);
    if (!sum) return out[0];
    let t = r() * sum;
    for (let i = 0; i < out.length; i++) { t -= worth(out[i], k, avoid); if (t <= 0) return out[i]; }
    return out[out.length - 1];
  }
  function plan(c) {
    const route = c.route;
    let far = c.link.L - c.s; for (let i = 0; i < route.length; i++) far += route[i].L;
    while (far < 75 && route.length < 14) {
      const last = route.length ? route[route.length - 1] : c.link;
      const n = last.node ? last.to : last.out.length ? pick(c, last, null) : null;
      if (!n) break;
      route.push(n); far += n.L;
    }
  }

  // ---------- gates ----------
  const space = c => 2 * c.hl + 2.5;
  function release(c, i) {
    const g = c.gates[i], k = g.cars.indexOf(c); if (k >= 0) { g.cars[k] = g.cars[g.cars.length - 1]; g.cars.pop(); }
    g.tail.inbound = g.cars.length || g.tail.inbound > space(c) ? Math.max(0, g.tail.inbound - space(c)) : 0;
    c.held--;
    for (let j = i; j < c.held; j++) { c.gates[j] = c.gates[j + 1]; c.gateClear[j] = c.gateClear[j + 1]; }
    c.gates[c.held] = null;
  }
  function releaseAll(c) { while (c.held) release(c, c.held - 1); }
  const holds = (c, g) => { for (let i = 0; i < c.held; i++) if (c.gates[i] === g) return true; return false; };
  function hold(c, g, end) {
    if (c.held >= 8) return;
    const i = c.held++; c.gates[i] = g; c.gateClear[i] = c.odo + end + 2 * c.hl - c.nose - .8;
    g.cars.push(c); if (g.waitCar === c) g.waitCar = null;
    g.tail.inbound += space(c);
  }
  // The gates ahead on this car's route, in order: how far the nose is from where it must wait, and the front axle from the
  // far end.
  const ahead = { n: 0, g: new Array(8).fill(null), stop: new Float64Array(8), end: new Float64Array(8) };
  function put(g, stop, end, c) { const n = ahead.n++; ahead.g[n] = g; ahead.stop[n] = stop - c.nose; ahead.end[n] = end; }
  function lookGates(c, far) {
    ahead.n = 0;
    let base = -c.s, l = c.link, ri = -1;
    while (base < far && ahead.n < 8) {
      const next = ri + 1 < c.route.length ? c.route[ri + 1] : null;
      if (l.edge) {
        for (let i = 0; i < l.gates.length && ahead.n < 8; i++) { const g = l.gates[i]; if (base + g.end + 2 * c.hl > 0 && base + g.at < far) put(g, base + g.at, base + g.end, c); }
        if (next && next.gate && ahead.n < 8) put(next.gate, base + l.halt, base + l.L + next.L + next.gate.end, c);
      } else if (ri < 0) put(l.gate, -1e3, base + l.L + l.gate.end, c);   // standing in the junction already
      if (!next) break;
      base += l.L; l = next; ri++;
    }
  }
  // May this car go through gate g, whose line is `stop` metres ahead of its nose?
  function open(c, g, stop, first) {
    if (g.lit && rules.lamps) {
      const lamp = g.lane.edge.lamp, eta = first ? stop > 1 ? Math.max(.3, stop / Math.max(c.v, 3.5)) : .4 : stop / 5 + (c.v < 1 ? 1.5 : 0);
      if (first && lamp(now) !== 2 || !green(lamp, eta)) { c.hold = 1; return false; }
    }
    // The car before it took another way out of this lane and has come to a stand: its tail may still be in the way.
    if (g.link.node) for (let i = 0; i < g.lane.out.length; i++) { const q = g.lane.out[i].gate; if (q !== g) for (let j = 0; j < q.cars.length; j++) if (q.cars[j] !== c && q.cars[j].link !== g.lane && q.cars[j].v < 1) { c.hold = 2; return false; } }
    for (let i = 0; i < g.clash.length; i++) {
      const q = g.clash[i];
      for (let j = 0; j < q.cars.length; j++) if (q.cars[j] !== c && !waitsFor(q.cars[j], c)) { c.hold = 2; return false; }
      // Someone has waited long enough there: let them go first, unless this car is already in the middle of it all. Nobody
      // gives way like this for more than a round of the lights, or two who are in each other's way would wait for ever.
      if (q.waitCar && q.waitCar !== c && c.still < 50 && !inside(c) && frameNo - q.waitSeen < 4 && (g.lit ? q.waitCar.still > 30 && soon(q) : now - q.waitSince > 7) && q.waitCar.still > c.still && !inWay(c, q)) { c.hold = 2; return false; }
    }
    return true;
  }
  // Does car o stand because c, or a queue that starts with c, stands in front of it? Then it will not move before c does.
  function waitsFor(o, c) { for (let n = 0; n < 8 && o && o.still > 4; n++) { o = o.front; if (o === c) return true; } return false; }
  // Has nobody stood longer than c for any of the gates i to k ahead of it, or for what crosses them?
  const older = (q, c) => q.waitCar && q.waitCar !== c && frameNo - q.waitSeen < 4 && q.waitCar.still > c.still;
  function eldest(c, i, k) { for (let j = i; j <= k; j++) { const g = ahead.g[j]; if (older(g, c)) return false; for (let n = 0; n < g.clash.length; n++) if (older(g.clash[n], c)) return false; } return true; }
  const inside = c => c.held > 0 && c.still > 4;   // standing in a junction: it has to get out before anybody else can use it
  const inWay = (c, q) => { for (let i = 0; i < c.held; i++) if (c.gates[i].clash.includes(q)) return true; return false; };
  // Room for the whole car on lane `to` beyond metre `from`.
  function room(c, to, from) {
    if (to.exit) return true;
    // Someone has stood at another line for this lane most of a round of the lights, and their turn is coming: the next space is theirs.
    const w = to.waiter; if (w && w !== c && c.still < 50 && !inside(c) && frameNo - to.waiterSeen < 4 && w.still > 25 && w.still > c.still && (w.still > 60 || soon(to.waiterGate))) return false;
    if (c.still > 25 && !to.inbound && !to.cars.length) return true;   // empty but too short: better its tail in the junction for a moment than never
    let tail = to.L + 3;
    for (let i = 0; i < to.cars.length; i++) { const o = to.cars[i]; if (o !== c) tail = Math.min(tail, o.s - (2 * o.hl - o.nose) + (o.v < 2.5 ? 0 : o.v * 1.6)); }
    return tail - to.inbound >= from + 2 * c.hl + 1.2;
  }
  const soon = g => { if (!g.lit) return true; const lamp = g.lane.edge.lamp; return lamp(now) === 2 || lamp(now + 4) === 2 || lamp(now + 8) === 2; };
  const green = (lamp, eta) => lamp(now + eta) === 2 && lamp(now + Math.max(0, eta - .5)) === 2;   // still, and for half a second already
  const tight = (k, c) => ahead.stop[k + 1] + c.nose - ahead.end[k] < 2 * c.hl + .2;   // no room to wait between gates k and k + 1
  const drop1 = (c, g) => { for (let i = 0; i < c.held; i++) if (c.gates[i] === g) { release(c, i); return; } };
  // Is there somebody before this car in lane l who has not booked a way out of it yet?
  function behind(c, l) {
    for (let i = 0; i < l.cars.length; i++) {
      const o = l.cars[i]; if (o === c || c.link === l && o.s <= c.s) continue;
      let set = false; for (let j = 0; j < o.held; j++) if (o.gates[j].lane === l) set = true;
      if (!set) return true;
    }
    return false;
  }
  // Books what can be booked; returns how far the nose may go.
  function gates(c, look) {
    lookGates(c, look + 40);
    const len = 2 * c.hl; let wait = Infinity;
    for (let i = 0; i < ahead.n; i++) {
      const g = ahead.g[i], stop = ahead.stop[i];
      if (holds(c, g)) {
        const eta = stop / Math.max(c.v, stop < 4 ? 1.5 : 5), lamp = g.lane.edge.lamp;
        if (g.lit && rules.lamps && (stop > .02 || stop > -.3 && c.v < .5) && !green(lamp, Math.max(0, eta))) {
          if (lamp(now + eta + 2) === 2 && lamp(now) !== 1) { wait = Math.min(wait, stop); continue; }   // about to turn green: roll up to it
          // It will not be green after all.
          let j = i; while (j > 0 && ahead.stop[j - 1] > -.3 && tight(j - 1, c)) j--;
          if (c.v * c.v / 2 / 8 < ahead.stop[j] + (c.v < .5 ? .3 : 0)) { for (let q = i; q < ahead.n; q++) drop1(c, ahead.g[q]); for (let q = j; q < i; q++) drop1(c, ahead.g[q]); c.hold = 1; return Math.max(0, Math.min(wait, ahead.stop[j])); }
          stat.late++;
        }
        continue;
      }
      if (stop > look) break;
      if (g.free || stop < -1.2 || !rules.gates) { hold(c, g, ahead.end[i]); continue; }   // nothing crosses, or in it already
      c.hold = 0;
      let ok = true, k = i;
      if (g.minor && !(stop < 2.2 && c.v < 2.6)) { ok = false; c.hold = 4; }   // give way: nearly stop and look first
      // Where the next line is too close to wait at, both are taken together or not at all.
      for (; ok; k++) {
        if (holds(c, ahead.g[k])) ok = true;
        else if (behind(c, ahead.g[k].lane)) { ok = false; c.hold = 5; }   // the car in front goes first
        else ok = open(c, ahead.g[k], ahead.stop[k], k === i);
        // Lights a few metres apart that are never green together: after more than a round, go on the first and wait at the second.
        if (!ok && k > i && c.hold === 1 && c.still > 55 && eldest(c, i, k)) { ok = true; k--; break; }
        if (!ok || k + 1 >= ahead.n || !tight(k, c)) break;
      }
      if (ok) {
        const q = ahead.g[k], to = q.tail, from = q.end + (q.link.node && to.edge.crossIn ? 3.6 : 0);
        if (!room(c, to, to.L - to.edge.stop < from + len + 1 ? Math.max(0, to.L - len - 2) : from)) { ok = false; c.hold = 3; }
      }
      if (ok) { for (let j = i; j <= k; j++) if (!holds(c, ahead.g[j])) hold(c, ahead.g[j], ahead.end[j]); i = k; continue; }
      // Head of the queue: after a while nobody new may take the crossing, or the space behind it, first. Claimed for every
      // junction that has to be passed in one go, and whoever has stood longest has the claim.
      if (stop < 3 && c.v < 1 && (c.hold === 2 || c.still > 25)) for (let j = i; j < ahead.n; j++) {
        const q = ahead.g[j], to = q.tail;
        if (c.hold === 2 || c.still > 40) { const old = q.waitCar, fresh = old && frameNo - q.waitSeen < 4; if (!fresh || old === c || old.still < c.still) { if (old !== c || !fresh) { q.waitCar = c; q.waitSince = now; } q.waitSeen = frameNo; } }
        if (c.still > 25 && (to.waiter === c || !to.waiter || frameNo - to.waiterSeen > 3 || to.waiter.still < c.still)) { to.waiter = c; to.waiterSeen = frameNo; to.waiterGate = g; }
        if (j + 1 >= ahead.n || !tight(j, c)) break;
      }
      return Math.max(0, Math.min(wait, stop));
    }
    return Math.max(0, wait);
  }

  // ---------- what is on the path ----------
  const seen = { gap: Infinity, v: 0, hard: Infinity, kind: 0, who: null };   // kind: 1 car, 2 you, 3 wreck or your parked car, 4 person
  function overlappedFromBehind(c, o) {
    const dx = o.x - c.x, dz = o.z - c.z, sx = Math.sin(c.h), cz = -Math.cos(c.h), along = dx * sx + dz * cz, across = Math.abs(dx * cz - dz * sx);
    if (along > 0 || along < -c.hl - o.hl || across > c.hw + o.hw || Math.abs(o.y - c.y) > 2 || Math.cos(o.h - c.h) < .7) return false;
    return along < 0 || o.born > c.born;
  }
  function gather(c, far) {
    nears = 0; crowd = 0;
    for (let i = 0; i < list.length && nears < 22; i++) {
      const o = list[i]; if (o === c || overlappedFromBehind(c, o)) continue;
      const dx = o.x - c.fx, dz = o.z - c.fz, m = far + o.hl + 3;
      if (dx * dx + dz * dz < m * m && Math.abs(o.y - c.y) < 2.5) close[nears++] = o;
    }
    for (let i = 0; i < guests.length && nears < 22; i++) {
      const o = guests[i], dx = o.x - c.fx, dz = o.z - c.fz, m = far + o.hl + 3;
      if (dx * dx + dz * dz < m * m && Math.abs(o.y - c.y) < 2.5) close[nears++] = o;
    }
    for (let i = 0; i < kin.length && nears < 22; i++) {
      const o = kin[i]; if (!o.on || o.of === c.twin || overlappedFromBehind(c, o)) continue;
      const dx = o.x - c.fx, dz = o.z - c.fz, m = far + o.hl + 3;
      if (dx * dx + dz * dz < m * m && Math.abs(o.y - c.y) < 2.5) close[nears++] = o;
    }
    if (still.on && Math.abs(still.x - c.fx) + Math.abs(still.z - c.fz) < far * 1.4 + 6) close[nears++] = still;
    if (you.on && level(c) && Math.abs(you.x - c.fx) + Math.abs(you.z - c.fz) < far * 1.4 + 12) { if (you.car) close[nears++] = you; else people[crowd++] = you; }
    for (let i = 0; i < folk.length && crowd < 48; i++) { const o = folk[i], dx = o.x - c.fx, dz = o.z - c.fz; if (dx * dx + dz * dz < (far + 3) * (far + 3)) people[crowd++] = o; }
  }
  // Walks the path `far` metres on and fills `seen`; returns the speed the bends ahead allow.
  // `shift`: a place sideways to test instead of the car's own (passing something).
  function scan(c, far, testing, shift) {
    seen.gap = seen.hard = Infinity; seen.kind = 0; seen.who = null; seen.v = 0;
    const pad = c.hw + (c.hl > 4 ? .4 : .24) + (testing ? .14 : c.v > 5 ? .06 : 0), grow = testing ? .48 : slope(c), aim = testing ? shift : c.latTo;
    let base = -c.s, l = c.link, ri = -1, pd = 0, px = c.fx, pz = c.fz, cap = Infinity;
    for (let d = 0; ; d += 1.6) {
      if (d > far) d = far;
      while (d - base > l.L && ri + 1 < c.route.length) { base += l.L; l = c.route[++ri]; }
      at(l, d - base, c.lat + clamp(aim - c.lat, -d * grow, d * grow));
      const x = P.x, z = P.z, dx = P.dx, dz = P.dz, ease = Math.sqrt(P.v * P.v + 2 * 1.9 * Math.max(0, d - 1)); if (ease < cap) cap = ease;
      for (let i = 0; i < nears; i++) {
        const o = close[i]; let m = gapTo(o, x, z), later = false;
        if (m >= pad && o === you && you.v > 1) {   // where your car will be when this one gets there
          const t = Math.min(2, d / Math.max(c.v, 3)); m = gapTo(o, x - you.vx * t, z - you.vz * t); later = true;
        }
        if (m >= pad || d === 0 && (o.x - c.fx) * dx + (o.z - c.fz) * dz < 0) continue;   // beside or behind it already
        const g = Math.max(0, pd + (d > 0 ? gapTo(o, px, pz) : 0) - c.nose), ov = o === still ? 0 : o.vx * dx + o.vz * dz, soft = ov < -.4 ? Math.max(0, g - 3.5) : g;
        if (soft < seen.gap) { seen.gap = soft; seen.v = Math.max(0, ov); seen.who = o; seen.kind = o === you ? 2 : o === still || o.mode ? 3 : 1; }
        if (!later && g < seen.hard) seen.hard = g;
      }
      if (rules.yield) for (let i = 0; i < crowd; i++) {
        const o = people[i], rad = (o.r || .3) + pad + .15; let ex = x - o.x, ez = z - o.z, hit = ex * ex + ez * ez < rad * rad; const here = hit;
        if (!hit) {   // about to step in front
          const t = Math.min(2.2, d / Math.max(c.v, 2.5)), ux = o === you ? you.vx : Math.sin(o.h) * o.v, uz = o === you ? you.vz : -Math.cos(o.h) * o.v;
          if (ux * ux + uz * uz > .04) { ex -= ux * t; ez -= uz * t; hit = ex * ex + ez * ez < rad * rad; if (!hit) { ex += ux * t * .5; ez += uz * t * .5; hit = ex * ex + ez * ez < rad * rad; } }
        }
        if (!hit) continue;
        const g = here ? Math.max(0, pd + (d > 0 ? Math.max(0, Math.hypot(px - o.x, pz - o.z) - (o.r || .3)) : 0) - c.nose) : Math.max(0, d - c.nose - .6);
        if (g < seen.gap) { seen.gap = g; seen.v = 0; seen.who = o; seen.kind = o === you ? 2 : 4; }
        if (here && g < seen.hard) seen.hard = g;
      }
      if (d >= far || d > seen.gap + c.nose + 6) return cap;
      pd = d; px = x; pz = z;
    }
  }

  // ---------- one car, one frame ----------
  function drive(c, dt) {
    if (!(c.v < 1e3)) c.v = c.a = 0;
    const k = kinds[c.kind], v = c.v;
    plan(c);
    const look = v * v / 4.2 + v * .8 + 9, far = Math.max(look, 14);
    gather(c, far);
    let cap = scan(c, far, false, 0);
    const gap = seen.gap, hard = seen.hard, kind = seen.kind, theirs = seen.v, who = seen.who;
    cap = Math.min(cap, (c.link.edge || c.link.to.edge).limit * c.temper * k.pace);
    if (c.odo < c.passTill) cap = Math.min(cap, 3.6); else { if (c.passTill > 0) c.passTill = -1; c.latTo = 0; }
    const line = gates(c, look);

    const A = k.pull, B = 2.4;
    let a = v < cap ? A * (1 - (v / Math.max(.1, cap)) ** 4) : -Math.min(4.5, (v - cap) * 2.2);
    if (gap < Infinity) {
      // Far enough behind your car or a wreck to swing out round it.
      const s0 = kind === 1 ? 1.9 : kind === 2 && you.car && c.odo < c.passTill ? 1.2 : kind === 4 || kind === 2 && !you.car ? 3.6 : 4.9, want = s0 + Math.max(0, v * (kind === 1 ? 1.15 : .9) + v * (v - theirs) / (2 * Math.sqrt(A * B)));
      a = Math.min(a, A * (1 - (v / Math.max(cap, 1)) ** 4 - (want / Math.max(.15, gap)) ** 2));
    }
    if (line < Infinity) {
      const need = v * v / (2 * Math.max(.05, line - .15));
      a = Math.min(a, line < .35 ? v > .05 ? -5 : 0 : need > 1.5 ? -need * 1.06 : A * (1 - ((.6 + v * .5 + v * v / 4.4) / line) ** 2));
    }
    a = clamp(a, -8.5, A);
    c.a += clamp(a - c.a, -(a < -4 ? 60 : 14) * dt, 5 * dt);
    if (a < 0 && c.a > 0) c.a = 0;
    let nv = Math.max(0, v + c.a * dt), step = (v + nv) / 2 * dt;
    if (nv < .06 && a <= 0) nv = step = 0;
    const free = Math.max(0, Math.min(hard - .3, line));   // whatever the rule says: never into anything, never over the line
    if (step > 0 && rules.guard && bars(c, step)) { step = nv = 0; c.a = Math.min(c.a, 0); }
    if (step > free) { if (v > 1.2) stat.hard++; step = free; nv = Math.min(nv, step / dt); }
    c.v = nv;
    move(c, step, dt);
    c.brake = a < -.7 && c.a < -.4 || nv < .25; c.gap = gap;

    // Patience: wait, then look for a way round what does not move.
    c.still = nv < .12 ? c.still + dt : 0; c.front = kind === 1 && gap < 4 ? who : null;
    c.blocked = nv < .15 && line > 1.2 && kind > 1 && gap < 8 ? c.blocked + dt : Math.max(0, c.blocked - dt * 2);
    const car = who === you && you.car || who === still;
    if (c.blocked > (car ? 1.2 : 3.2) + c.temper * 1.5 && gap < 8 && now > c.tryAt) {
      c.tryAt = now + .9;
      if (pass(c, gap, who, c.misses > 0)) c.misses = 0;
      else if (++c.misses > (car ? gap < 3 ? 0 : 1 : 6) && rules.back) { if (backUp(c)) return; }   // no room to swing out: make some
    }
    if (now - c.asked < .5 && nv < .1 && rules.back && backUp(c)) return;
    // The way out is full: take another turning instead.
    if (c.hold === 3 && c.still > 7 && line < 3 && c.link.edge && c.link.out.length > 1 && now > c.tryAt) {
      c.tryAt = now + 4; const was = c.route[0]; c.route.length = 0; c.route.push(pick(c, c.link, was)); plan(c);
    }
    // More than a whole round of the lights at the line: some pairs of close signals never go green one after the other.
    if (c.still > 50 && line < 3 && c.link.edge && now > c.tryAt) { c.tryAt = now + 10; let k = c.route.length; while (k > 0 && !(c.route[k - 1].node && holds(c, c.route[k - 1].gate))) k--; c.route.length = k; plan(c); }
    blink(c);
    if (!c.held && now > c.changeAt && c.link.edge) { c.changeAt = now + 2.5 + r() * 5; change(c); }
  }
  // Last look before moving: would the body itself, a hand's breadth further on, touch one that stands (its tail may stick out
  // of another path) or one that goes first?
  const reach1 = { x: 0, z: 0, h: 0, hl: 0, hw: 0 };
  function bars(c, step) {
    const d = step + .12, sx = Math.sin(c.h), cx = -Math.cos(c.h), aside = Math.abs(c.lat) > .15; let set = false;   // aside: out of its lane, so mind the flanks too
    for (let i = 0; i < nears; i++) {
      const o = close[i], dx = o.x - c.x, dz = o.z - c.z, m = c.hl + c.hw + o.hl + o.hw;
      if (dx * dx + dz * dz > m * m || !aside && dx * sx + dz * cx < 0 || !(o.v < .3 || o === you || o === still || o.id < c.id || o.passTill >= 0 && c.passTill < 0)) continue;
      if (!set) { set = true; reach1.x = c.x + sx * d; reach1.z = c.z + cx * d; reach1.h = c.h; reach1.hl = c.hl; reach1.hw = c.hw; }
      if (overlap(reach1, o, .04) && (!aside || deeper(c, o, .04))) return true;
    }
    return false;
  }
  function leave(c) { const a = c.link.cars, i = a.indexOf(c); if (i >= 0) { a[i] = a[a.length - 1]; a.pop(); } }
  function move(c, step, dt) {
    c.s += step; c.odo += step;
    while (c.s > c.link.L && c.route.length) {
      c.s -= c.link.L; leave(c);
      c.link = c.route[0]; for (let i = 1; i < c.route.length; i++) c.route[i - 1] = c.route[i]; c.route.length--;
      c.link.cars.push(c);
    }
    const way = slope(c) * step, was = c.lat; c.lat += clamp(c.latTo - c.lat, -way, way);
    for (let i = c.held - 1; i >= 0; i--) if (c.odo > c.gateClear[i]) release(c, i);
    at(c.link, c.s, c.lat);
    if (opts.height && !c.link.lift && Math.abs(c.lat) > .1) P.y += opts.height(P.x, P.z) - opts.height(P.x + P.dz * c.lat, P.z - P.dx * c.lat);
    pose(c, dt, step > 1e-5 ? Math.atan((c.lat - was) / step) : 0);
  }
  // Front axle to P, rear axle pulled after it. `slip`: angle to the lane while moving sideways.
  function pose(c, dt, slip) {
    const base = kinds[c.kind].base, bx = c.x, bz = c.z;
    c.fx = P.x; c.fz = P.z; c.y = P.y; c.pitch += (P.up - c.pitch) * Math.min(1, dt * 5);
    let dx = c.fx - c.rx, dz = c.fz - c.rz; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    c.rx = c.fx - dx * base; c.rz = c.fz - dz * base;
    const h = Math.atan2(dx, -dz), turn = wrap(h - c.h), back = c.hl - c.nose;
    c.h = h; c.x = c.fx - dx * back; c.z = c.fz - dz * back;
    if (dt <= 0) return;
    c.vx = (c.x - bx) / dt; c.vz = (c.z - bz) / dt;
    const ease = 1 - Math.exp(-dt * 9);
    if (c.v > .05) c.steer += (clamp(wrap(Math.atan2(P.dx, -P.dz) + slip - h), -.6, .6) - c.steer) * ease;
    c.roll += (clamp(turn / dt * c.v * .008, -.045, .045) - c.roll) * ease * .6;
    c.dive += (clamp(-c.a * .0055, -.018, .034) - c.dive) * ease * .6;
    c.spin += c.v * dt;
  }
  function blink(c) {
    let b = 0, far = c.link.L - c.s;
    if (c.link.node) b = c.link.turn;
    else for (let i = 0; i < c.route.length && far < 34; i++) { if (c.route[i].node && c.route[i].turn) { b = c.route[i].turn; break; } far += c.route[i].L; }
    if (!b && Math.abs(c.latTo - c.lat) > .8) b = Math.sign(c.latTo - c.lat);
    c.blink = b;
  }
  // Into the next lane now and then, or to the shorter queue.
  function change(c) {
    const l = c.link;
    if (c.v < 3 || l.L - c.s < 34 || c.lat !== c.latTo || c.s < 12 || c.passTill >= 0) return;
    const o = r() < .5 ? l.side[0] : l.side[1]; if (!o || !o.out.length || o.gates.length) return;
    const s = c.s / l.L * o.L; let ours = 999, theirs = 999;
    for (let i = 0; i < l.cars.length; i++) if (l.cars[i].s > c.s) ours = Math.min(ours, l.cars[i].s - c.s);
    for (let i = 0; i < o.cars.length; i++) { const q = o.cars[i], d = q.s - s; if (d > -8 - q.hl * 2 - Math.max(0, q.v - c.v) * 3 && d < 10 + c.hl * 2) return; if (d > 0) theirs = Math.min(theirs, d); }
    for (let i = 0; i < list.length; i++) { const q = list[i]; if (q !== c && !q.mode && q.link.edge === l.edge && q.lat !== q.latTo && Math.abs(q.s - c.s) < 25) return; }   // one at a time
    if (theirs < ours * .9 && r() > .25) return;
    leave(c); c.link = o; c.s = s; o.cars.push(c); c.lat -= o.off - l.off; c.latTo = 0; c.route.length = 0; plan(c);
  }
  // Something stands in the lane and does not move: find a way past it.
  // `wild`: nothing else has worked, so a wheel may go up on the pavement, where there is no wall, post or person.
  function pass(c, gap, who, wild) {
    const l = c.link, e = l.edge, strip = e => e ? 1.7 : 0;
    let right = 2.4, left = -2.4;
    if (e) { right = e.right + strip(e.parkR) - l.off - c.hw - .15; left = -(e.left + strip(e.parkL)) - l.off + c.hw + .15; }
    c.side = right > -left ? 1 : -1;
    if (wild) { right += 1.7; left -= 1.7; }
    const past = gap + 2 * (who && who.hl ? Math.max(who.hl, 1) : 1) + 2 * c.hl + 3;
    for (let i = 1; i < 11; i++) for (let sgn = -1; sgn < 2; sgn += 2) {   // the left first, like any driver
      const o = sgn * (.7 + i * .35); if (o > right || o < left) continue;
      const oncoming = e && !e.pc.oneway && l.off + o < .6, far = oncoming && c.misses < 4 ? 38 : past + (oncoming ? 10 : 2);
      gather(c, far + 2); scan(c, far, true, o);
      if (seen.gap < far - 4 || wild && walled(c, o, past)) continue;
      c.latTo = o; c.passTill = c.odo + past; c.blocked = 0; stat.passes++; return true;
    }
    return false;
  }

  function walled(c, o, past) {
    if (opts.collide && !aloft(c)) for (let d = 1; d < past; d += 1.4) { if (c.s + d > c.link.L) break; at(c.link, c.s + d, c.lat + clamp(o - c.lat, -d * .48, d * .48)); if (opts.collide(P.x, P.z, c.hw + .12).hit) return true; }
    return false;
  }
  // Would car c fit with its middle at x, z and heading h? Fills `met` with the car that is in the way, if it is one.
  const trial = { x: 0, z: 0, h: 0, hl: 0, hw: 0 }; let met = null;
  function fits(c, x, z, h) {
    trial.x = x; trial.z = z; trial.h = h; trial.hl = c.hl; trial.hw = c.hw; met = null;
    for (let i = 0; i < list.length; i++) { const o = list[i]; if (o !== c && Math.abs(o.x - x) + Math.abs(o.z - z) < 20 && Math.abs(o.y - c.y) < 2.5 && overlap(trial, o, .05) && deeper(c, o)) { met = o; return false; } }
    for (let i = 0; i < guests.length; i++) { const o = guests[i]; if (Math.abs(o.x - x) + Math.abs(o.z - z) < 20 && Math.abs(o.y - c.y) < 2.5 && overlap(trial, o, .05) && deeper(c, o)) return false; }
    if (still.on && overlap(trial, still, .05) && deeper(c, still) || you.on && you.car && level(c) && overlap(trial, you, .03) && deeper(c, you, .03)) return false;
    for (let i = 0; i < folk.length; i++) { const o = folk[i]; if (Math.abs(o.x - x) + Math.abs(o.z - z) < 9 && gapTo(trial, o.x, o.z) < (o.r || .3) + .12) return false; }
    if (you.on && !you.car && level(c) && gapTo(trial, you.x, you.z) < .5) return false;
    if (opts.collide && !aloft(c)) { const s = Math.sin(h), q = Math.cos(h), s0 = Math.sin(c.h), q0 = Math.cos(c.h); for (let e = -1; e < 2; e++) { const f = e * (c.hl - c.hw * .6); for (let w = -1; w < 2; w += 2) { const b = w * c.hw * .4; if (inWall(x + s * f + q * b, z - q * f + s * b, c.hw * .6 + .06) > inWall(c.x + s0 * f + q0 * b, c.z - q0 * f + s0 * b, c.hw * .6 + .06) + 1e-4) return false; } } }
    return true;
  }
  const inWall = (x, z, rad) => { const f = opts.collide(x, z, rad); return f.hit ? Math.max(1e-3, Math.hypot(f.x - x, f.z - z)) : 0; };   // how deep
  // Two that touch already may still come apart: right after overlap(trial, o), is that worse than where c stands now?
  const deeper = (c, o, pad = .05) => { const d = touch.depth; return !overlap(c, o, pad) || d > touch.depth + 1e-5; };
  const off = c => { releaseAll(c); leave(c); c.route.length = 0; c.front = null; c.v = c.a = 0; c.vx = c.vz = 0; c.lat = c.latTo = 0; c.passTill = -1; c.blink = 0; c.blocked = 0; };
  // Nose to nose with a car that stays: back a car's length, swinging the nose to the open side, then look again. Whoever
  // stands right behind is asked to do the same.
  function backUp(c) {
    const sx = Math.sin(c.h), cz = -Math.cos(c.h);
    if (!fits(c, c.x - sx * .4, c.z - cz * .4, c.h) && !fits(c, c.x - sx * .4, c.z - cz * .4, c.h + .03) && !fits(c, c.x - sx * .4, c.z - cz * .4, c.h - .03)) { if (met && !met.mode && met.v < .1 && Math.cos(met.h - c.h) > .7) met.asked = now; return false; }
    off(c); c.mode = 4; c.gone = 0; c.push = 0; c.jam = 0; c.still = 0; return true;
  }
  function reverse(c, dt) {
    c.push = Math.min(1.8, c.push + 1.6 * dt);
    const d = c.push * dt, x = c.x - Math.sin(c.h) * d, z = c.z + Math.cos(c.h) * d;
    let h = wrap(c.h + c.side * d * .055); if (!fits(c, x, z, h)) { h = c.h; if (!fits(c, x, z, h)) h = wrap(c.h - c.side * d * .055); }   // the other way, where somebody stands beside it
    if (fits(c, x, z, h)) { c.vx = (x - c.x) / dt; c.vz = (z - c.z) / dt; c.x = x; c.z = z; c.h = h; c.gone += d; c.spin -= d; c.jam = 0; c.steer += (-c.side * .3 - c.steer) * Math.min(1, dt * 4); }
    else { c.vx = c.vz = c.push = 0; c.jam += dt; if (met && !met.mode && met.v < .1) met.asked = now; }
    c.brake = false; c.dive = c.roll = 0;
    if (c.gone > 5 || c.jam > 1.2) { c.vx = c.vz = 0; c.mode = 2; c.still = 0; c.timer = .3; rejoin(c); if (!c.mode) c.blocked = 4; }
  }
  // Held against a car for a moment, yours shoves it along: at walking pace, for it has its brakes on. What it meets is
  // shoved in turn, or it slips off to the side.
  function shoved(c, dt) {
    const on = now - c.leanAt < .25, top = c.hl > 4 ? 1 : 2.6; let moved = false;
    c.push = on ? Math.min(top, c.push + 1.8 * dt) : Math.max(0, c.push - 5 * dt);
    if (!on && c.push < .05) { c.mode = 2; c.still = 0; c.timer = 1 + r() * 1.5; c.vx = c.vz = c.push = 0; return; }
    const turn = c.leanT * c.push * dt * .22, h = wrap(c.h + turn), along = Math.abs(c.leanX * Math.sin(c.h) - c.leanZ * Math.cos(c.h)), d = c.push * dt * (.55 + .45 * along);
    for (let i = 0; i < (c.jam > .5 ? 7 : 1) && !moved; i++) {
      const t = ((i + 1) >> 1) * .5 * (i & 1 ? c.side : -c.side), s = Math.sin(t), q = Math.cos(t), ux = c.leanX * q - c.leanZ * s, uz = c.leanX * s + c.leanZ * q, g = i ? d * .6 : d;
      if (fits(c, c.x + ux * g, c.z + uz * g, h)) c.h = h; else { if (!i && met && on) lean(met, c.leanX, c.leanZ, 0); if (!fits(c, c.x + ux * g, c.z + uz * g, c.h)) continue; }
      c.x += ux * g; c.z += uz * g; c.vx = ux * g / dt; c.vz = uz * g / dt; moved = true; if (i && !(i & 1)) c.side = -c.side;
      c.jam = Math.max(0, c.jam - (i ? dt * .3 : dt)); c.spin += (ux * Math.sin(c.h) - uz * Math.cos(c.h)) * g * .4;
    }
    if (!moved) { c.vx = c.vz = 0; c.jam = Math.min(2, c.jam + dt); }
    c.dive = c.roll = 0;
  }
  function lean(c, dx, dz, t) {
    if (!rules.shove) return;
    if (now - c.leanAt > .3) { c.leanFrom = now; c.leanX = dx; c.leanZ = dz; c.leanT = t; }
    else { c.leanX += (dx - c.leanX) * .2; c.leanZ += (dz - c.leanZ) * .2; const n = Math.hypot(c.leanX, c.leanZ) || 1; c.leanX /= n; c.leanZ /= n; c.leanT += (t - c.leanT) * .2; }
    c.leanAt = now;
  }
  // Off the lane: knocked, standing, shoved or backing. The road may rise or fall under it.
  function loose(c, dt) {
    if (!(dt > 0)) return;
    if (c.mode !== 1 && c.mode !== 3 && now - c.leanAt < .2 && now - c.leanFrom > .3) { c.mode = 3; c.jam = 0; c.push = .3; c.hazard = c.brake = true; }
    const was = opts.height && opts.height(c.x, c.z);
    if (c.mode === 3) shoved(c, dt); else if (c.mode === 4) reverse(c, dt); else slide(c, dt);
    if (opts.height && c.mode && !c.toss && !c.over && Math.abs(was - c.y) < 1.5) c.y += opts.height(c.x, c.z) - was;
  }

  // ---------- being hit ----------
  const tosser = real.on && opts.height && opts.collide ? createTosser({ floor: (x, z) => opts.height(x, z), walls: opts.collide, max: max < 40 ? 3 : 6, tell: hit => sim.onHit?.(hit) }) : null;
  function knock(c, ix, iz, atX, atZ, dw, by) {
    const m = c.hl > 4 && dw === undefined ? .25 : 1, push = Math.hypot(ix, iz);
    if (rules.lean && push < (c.mode > 1 ? 1 : .4)) {   // leaning on it is no crash
      if (push > .004) lean(c, ix / push, iz / push, clamp(((atX - c.x) * iz - (atZ - c.z) * ix) / push / c.hl, -1, 1));
      return;
    }
    stat.knocks++;
    if (!c.mode) { releaseAll(c); leave(c); c.route.length = 0; c.vx = Math.sin(c.h) * c.v; c.vz = -Math.cos(c.h) * c.v; }
    c.vx += ix * m; c.vz += iz * m;
    const ox = atX - c.x, oz = atZ - c.z;
    c.w = dw === undefined ? clamp(c.w + (ox * iz - oz * ix) * .16 * m, -2.6, 2.6) : clamp(c.w + dw, -6, 6);
    if (real.on) {
      if (push * m > 1) sim.onHit?.(blowOn(c, atX, atZ, ix / push, iz / push, push * m, 'car', by || null));
      const side = -(ix * Math.cos(c.h) + iz * Math.sin(c.h)) * m; c.rockV = clamp(c.rockV - side * .32, -1.6, 1.6);
      if (c.toss) { c.toss.vx = c.vx; c.toss.vz = c.vz; c.toss.wy = -c.w; tosser.toss(c, kinds[c.kind].H, ix * m, iz * m); } else if (tosser && push * m > 4 && !c.over && !aloft(c) && Math.hypot(c.x - you.x, c.z - you.z) < 40) tosser.toss(c, kinds[c.kind].H, ix * m, iz * m);
    }
    c.front = null; c.mode = 1; c.timer = 0; c.still = 0; c.hazard = true; c.brake = true; c.v = 0; c.a = 0; c.lat = c.latTo = 0; c.passTill = -1; c.blink = 0;
  }
  function slide(c, dt) {
    if (c.mode === 2) { c.still += dt; c.timer -= dt; if (c.over) return; if (c.rock) c.roll = c.rock *= Math.exp(-dt * 5); if (c.timer < 0) { c.timer = 1.5; rejoin(c); } return; }
    const flying = c.toss && tosser.step(c, dt, false), sp = Math.hypot(c.vx, c.vz), n = flying ? c.toss.still ? 0 : 1 : Math.max(0, sp - (c.over ? 4.5 : 7.5) * dt), k = sp > 0 ? n / sp : 0;
    if (!flying) { c.vx *= k; c.vz *= k; c.w *= Math.exp(-dt * (real.on ? 1.9 : 2.6)); c.h = wrap(c.h + c.w * dt); c.x += c.vx * dt; c.z += c.vz * dt; }
    if (opts.collide && !flying) for (let e = -1; e < 2; e += 2) {   // both ends against walls
      const ox = Math.sin(c.h) * (c.hl - c.hw) * e, oz = -Math.cos(c.h) * (c.hl - c.hw) * e, f = opts.collide(c.x + ox, c.z + oz, c.hw + .08);
      if (!f.hit) continue;
      c.x = f.x - ox; c.z = f.z - oz; if (real.on) { const l = Math.hypot(f.nx, f.nz) || 1, qx = c.x + ox - f.nx / l * c.hw, qz = c.z + oz - f.nz / l * c.hw, v = scrape(c, f.nx, f.nz, qx, qz); if (v > 1.5) sim.onHit?.(blowOn(c, qx, qz, f.nx / l, f.nz / l, v, 'wall', null)); continue; } const vn = c.vx * f.nx + c.vz * f.nz; if (vn < 0) { c.vx -= 1.2 * vn * f.nx; c.vz -= 1.2 * vn * f.nz; }
    }
    for (let i = 0; i < list.length + kin.length + lot.length; i++) {   // into the next car: some of it carries on
      const o = list[i] || kin[i - list.length] || lot[i - list.length - kin.length]; if (o === c || o.on === false || o.of && o.of === c.twin || !overlap(c, o, .02) || o.of && !o.solid()) continue;
      const nx = touch.nx, nz = touch.nz; c.x += nx * touch.depth; c.z += nz * touch.depth; if (flying) { c.toss.x = c.x; c.toss.z = c.z; }
      if (real.on) {
        const v = collideCars(c, o, nx, nz); if (v < .6) continue; const a = result.a, b = result.b, ax = a.dx, az = a.dz, aw = a.dw, px = result.x, pz = result.z;
        o.knock(b.dx, b.dz, px, pz, -b.dw, c); c.vx += ax; c.vz += az; c.w = clamp(c.w - aw, -6, 6); if (flying) c.toss.hit(px, c.toss.cy, pz, ax * c.toss.M, 0, az * c.toss.M);
        const dv = Math.hypot(ax, az); if (dv > 1) sim.onHit?.(blowOn(c, px, pz, nx, nz, dv, 'car', o)); continue;
      }
      const vn = (c.vx - o.vx) * nx + (c.vz - o.vz) * nz;
      if (vn < -.6) { c.vx -= vn * .6 * nx; c.vz -= vn * .6 * nz; o.knock(vn * .5 * nx, vn * .5 * nz, c.x, c.z); }
    }
    if (you.on && you.car && level(c) && overlap(c, you, .02)) { c.x += touch.nx * touch.depth; c.z += touch.nz * touch.depth; }
    if (real.on && !flying) { c.rockV += (-c.rock * 90 - c.rockV * 5) * dt; c.rock = clamp(c.rock + c.rockV * dt, -.13, .13); c.roll = c.over ? 0 : c.rock; c.dive = 0; } else c.dive = c.roll = 0;
    c.steer *= .95; c.spin += (c.vx * Math.sin(c.h) - c.vz * Math.cos(c.h)) * dt;
    if (n < .15 && (flying || Math.abs(c.w) < .1)) { c.mode = 2; c.vx = c.vz = c.w = 0; c.timer = 5 + r() * 5; }
  }
  // Back onto the nearest lane it still more or less points along, or onto the turn it was knocked into: past its line it
  // counts as standing in the junction, and clears it first (gates).
  function rejoin(c) { if (c.empty || c.torn && sim.mine && !sim.mine(c.x, c.z)) return; recover(c); if (!c.mode) c.seamAt = 0; }
  function recover(c) {
    const k = kinds[c.kind], fx = c.x + Math.sin(c.h) * (c.hl - c.nose), fz = c.z - Math.cos(c.h) * (c.hl - c.nose), loose = c.still > 25;
    let best = null, bs = 0, bl = 0, cost = 9;
    const fits = l => {
      for (let j = l.edge ? 2 : 0; j * l.ds < l.L - .5; j += l.edge ? 2 : 1) {
        const dx = fx - l.x[j], dz = fz - l.z[j], d = Math.hypot(dx, dz); if (d > 6.5) continue;
        at(l, j * l.ds, 0);
        const off = Math.abs(wrap(Math.atan2(P.dx, -P.dz) - c.h)), w = d + off * 4;
        const to = j * l.ds + dx * P.dx + dz * P.dz; if (to < -.3 || to > l.L + .2) continue;   // before or past it: another one fits better
        if (off < (loose ? 1.5 : 1.1) && w < cost && Math.abs(P.y - c.y) < 2) { cost = w; best = l; bs = Math.min(l.L - .1, to); bl = -dx * P.dz + dz * P.dx; }
      }
    };
    for (let i = 0; i < near.length; i++) {
      const l = near[i]; if (fx < l.x0 - 35 || fx > l.x1 + 35 || fz < l.z0 - 35 || fz > l.z1 + 35) continue;
      fits(l);
      for (let n = 0; n < l.out.length; n++) { const o = l.out[n]; if (o.node && !(k.wide && !o.wide)) fits(o); }
    }
    if (!best) return;
    for (let i = 0; i < best.cars.length; i++) { const o = best.cars[i]; if (o.s < bs && bs - o.s < 5 + o.v * 2 && o.v > .5) return; }
    c.link = best; c.s = Math.max(0, bs); c.lat = bl; c.latTo = 0; c.route.length = 0; best.cars.push(c); plan(c);
    c.fx = fx; c.fz = fz; c.rx = fx - Math.sin(c.h) * k.base; c.rz = fz + Math.cos(c.h) * k.base;
    c.mode = 0; c.hazard = false; c.v = c.a = c.still = c.w = c.vx = c.vz = 0;
  }

  // ---------- coming and going ----------
  const inSight = (x, z) => eye.sees(x, z) && !(opts.hides && !eye.high && opts.hides(eye.x, eye.z, x, z));
  const shows = c => { const dx = Math.sin(c.h) * c.hl, dz = -Math.cos(c.h) * c.hl; return inSight(c.x, c.z) || inSight(c.x + dx, c.z + dz) || inSight(c.x - dx, c.z - dz); };
  function around(x, z) {   // the lanes within reach of you
    nearX = x; nearZ = z; near.length = 0; mass = 0;
    for (const l of graph.nearby?.(x, z, span) || lanes) {
      if (l.x0 === undefined) {
        l.x0 = l.z0 = Infinity; l.x1 = l.z1 = -Infinity; l.mass = l.edge.weight * Math.max(0, l.halt - 8);
        for (let i = 0; i < l.n; i++) { l.x0 = Math.min(l.x0, l.x[i]); l.x1 = Math.max(l.x1, l.x[i]); l.z0 = Math.min(l.z0, l.z[i]); l.z1 = Math.max(l.z1, l.z[i]); }
      }
      const dx = Math.max(l.x0 - x, 0, x - l.x1), dz = Math.max(l.z0 - z, 0, z - l.z1);
      if (dx * dx + dz * dz < span * span) { near.push(l); if (l.halt > 9) mass += l.mass; }
    }
    full = Math.min(max, mass / (opts.metres ?? 34));
  }
  function spawn(fresh) {
    let t = r() * mass, l = null;
    for (let i = 0; i < near.length; i++) if (near[i].halt > 9) { l = near[i]; t -= l.mass; if (t <= 0) break; }
    let kt = r() * share, kind = 0; for (; kind < kinds.length - 1; kind++) { kt -= kinds[kind].share; if (kt <= 0) break; }
    const k = kinds[kind], s = 2 * k.hl + r() * (l ? l.halt - 2 * k.hl - 1 : 0);
    if (!l || k.wide && !l.wide || s > l.halt - 2) return;
    for (let i = 0; i < l.gates.length; i++) if (s + 4 > l.gates[i].at && s - 2 * k.hl - 2 < l.gates[i].end) return;
    for (let i = 0; i < l.out.length; i++) if (l.halt < l.L - 12 && s > l.halt - 4) return;
    at(l, s, 0);
    const x = P.x, z = P.z, dx = P.dx, dz = P.dz, y = P.y, d = Math.hypot(x - eye.x, z - eye.z), dp = Math.hypot(x - you.x, z - you.z);
    if (Math.hypot(x - midX, z - midZ) > span || dp < (fresh ? 14 : 38 + pace * 1.5) && you.on) return;
    for (let i = 0; i < list.length; i++) { const o = list[i]; if (Math.hypot(o.x - x, o.z - z) < k.hl + o.hl + 5 && Math.abs(o.y - y) < 3) return; }
    if (still.on && Math.hypot(still.x - x, still.z - z) < 12 || sim.mine && !sim.mine(x, z)) return;
    for (let i = 0; i < kin.length; i++) if (kin[i].on && Math.hypot(kin[i].x - x, kin[i].z - z) < k.hl + kin[i].hl + 5) return;
    for (let i = 0; i < guests.length; i++) if (Math.hypot(guests[i].x - x, guests[i].z - z) < 14) return;
    for (let i = 0; i < folk.length; i++) if (Math.abs(folk[i].x - x) + Math.abs(folk[i].z - z) < 6 + k.hl) return;
    // Never out of thin air in front of you: out of sight, or so far off that it can fade in.
    const shown = !fresh && rules.hide && (inSight(x, z) || inSight(x - dx * k.hl * 2, z - dz * k.hl * 2));
    if (shown && d < Math.min(fadeFrom, reach * .78) + pace * 2.6) return;
    const c = pool.pop(); if (!c) return;
    if (opts.spatial) c.deferred = 0;
    c.empty = false; c.front = null; c.kind = kind; c.hl = k.hl; c.hw = k.hw; c.nose = k.nose; c.link = l; c.s = s; c.live = true; c.fade = shown ? 0 : 1; c.fadeTo = 1; c.tint = r(); c.temper = .9 + r() * .2; c.spin = r() * 6;
    c.mode = c.held = c.still = c.blocked = c.hold = c.a = c.w = c.steer = c.roll = c.dive = c.blink = c.odo = c.tryAt = c.look = 0;
    c.lat = c.latTo = 0; c.passTill = -1; c.hazard = c.brake = false; c.changeAt = now + 2 + r() * 6; c.born = now; c.route.length = 0; l.cars.push(c);
    c.rx = x - dx * k.base; c.rz = z - dz * k.base; pose(c, 0, 0); c.pitch = P.up;
    c.v = Math.min(l.edge.limit * .75, Math.sqrt(Math.max(0, 2 * 1.8 * (l.halt - s - 3))));
    for (let i = 0; i < l.cars.length; i++) { const o = l.cars[i]; if (o !== c && o.s > s) c.v = Math.min(c.v, o.v + Math.sqrt(Math.max(0, 2 * 1.5 * (o.s - s - 2 * o.hl - 3)))); }
    c.vx = dx * c.v; c.vz = dz * c.v;
    list.push(c); stat.spawned++;
    if (!fresh && c.fade && d < fadeFrom && inSight(x, z)) stat.popped++;
  }
  function drop(i) {
    const c = list[i]; if (c.twin) { c.twin.twin = null; c.twin = null; } if (c.toss || c.over) tosser.drop(c); c.rock = c.rockV = 0; releaseAll(c); if (!c.mode) leave(c); c.live = false; c.link = null;
    list[i] = list[list.length - 1]; list.pop(); pool.push(c); stat.recycled++;
  }

  const was = { x: 0, z: 0, on: false };
  // view: js/life/index.js; look: the eye { x, z, high, sees(x, z) }; crowdList: people in the street
  function step(dt, view, look, crowdList) {
    frameNo++; now = view.clock; eye = look; folk = crowdList || none;
    const p = view.player, jump = !was.on || Math.hypot(p.x - was.x, p.z - was.z) > 14, blend = jump ? 1 : 1 - Math.exp(-dt * 10);
    you.vx += ((jump || !dt ? 0 : (p.x - was.x) / dt) - you.vx) * blend; you.vz += ((jump || !dt ? 0 : (p.z - was.z) / dt) - you.vz) * blend; you.v = Math.hypot(you.vx, you.vz); if (!(you.v < 1e3)) you.vx = you.vz = you.v = 0;
    if (you.car !== !!p.car || you.on === !!view.high) wide = true;
    you.on = !view.high; you.x = p.x; you.y = p.y ?? 0; you.z = p.z; you.h = p.yaw; you.car = !!p.car; you.hl = p.car ? p.hl : .3; you.hw = p.car ? p.hw : .3; you.r = .33;
    was.x = p.x; was.z = p.z; was.on = true;
    pace = p.car ? clamp(((p.speed || 0) - 11) * 1.4, 0, 45) : 0; const lead = you.v > 3 ? pace * 2 / you.v : 0;
    midX = p.x + you.vx * lead; midZ = p.z + you.vz * lead; span = reach + pace * 1.2;
    if (Math.abs(midX - nearX) + Math.abs(midZ - nearZ) > 25) around(midX, midZ);
    sim.lightFor -= dt; stat.want = Math.round(full * (opts.level?.() ?? 1) * (sim.lightFor > 0 ? sim.light : 1)); let spare = list.length - stat.want;

    for (let i = list.length - 1; i >= 0; i--) {
      const c = list[i], d = Math.hypot(c.x - p.x, c.z - p.z), far = Math.hypot(c.x - midX, c.z - midZ);
      if (c.fade !== c.fadeTo) c.fade = clamp(c.fade + Math.sign(c.fadeTo - c.fade) * dt * (1 + pace / 20) / 1.4, 0, 1);
      if (!c.fadeTo && !c.fade) { drop(i); continue; }
      if (jump && far > span * 1.15) { drop(i); continue; }   // you are somewhere else now
      // A jump (a new place, or into the car) may land on top of a car: that one goes.
      if (you.on && (jump || wide) && d < 14 && (p.car ? overlap(you, c, 1.2) : gapTo(c, p.x, p.z) < .8)) { drop(i); continue; }
      if (!c.mode && c.link.exit) {   // the edge of the map
        const left = c.link.L - c.s;
        if (left < 2 + c.v * 1.5 && c.fadeTo) { if (shows(c)) c.fadeTo = 0; else if (left < 3) { drop(i); continue; } }
      }
      if (spare > 1 && d > 45 && !c.mode && (c.look -= dt) <= 0) { c.look = .3 + r() * .5; if (!shows(c)) { drop(i); spare--; continue; } }
      if (far > span * 1.15 || rules.tidy && c.still > 45 && d > 30 || c.mode === 2 && c.still > 14) {
        c.look -= dt; if (c.look > 0) continue; c.look = .3 + r() * .3;
        if (!shows(c)) drop(i); else if (d > fadeFrom || c.mode === 2 && c.still > 70) c.fadeTo = 0;
      }
    }
    wide = false;
    if (mass > 0) {
      if (jump && pace < 8 && !sim.calm) for (let n = 0; n < stat.want * 12 && list.length < stat.want; n++) spawn(true);
      else for (let n = 0; n < (jump ? 60 : 3 + pace / 6) && list.length < stat.want; n++) spawn(false);
    }
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (!c.mode && c.v < .6 && now - c.leanAt < .2 && now - c.leanFrom > .3) { off(c); c.mode = 2; }
      if (opts.spatial && !c.mode && !c.held && (frameNo + c.id) % 2 && (c.x-p.x)**2 + (c.z-p.z)**2 > 8100 && !eye.sees(c.x,c.z)) {
        c.deferred = dt;
        continue;
      }
      let step = dt;
      if (opts.spatial && c.deferred) { step += c.deferred; c.deferred = 0; }
      if (c.mode) loose(c, step); else drive(c, step);
    }
  }
  function setStill(b) { still.on = !!b; if (b) { still.x = b.x; still.z = b.z; still.h = b.h; still.hl = b.hl; still.hw = b.hw; } }
  function hit(x, z, rad) { for (let i = 0; i < list.length; i++) { const c = list[i]; if (Math.abs(c.x - x) + Math.abs(c.z - z) < 12 + rad && gapTo(c, x, z) < rad) return c; } for (const c of lot) if (c.on && gapTo(c, x, z) < rad) return c; return null; }
  function body(o, x, z, h) {
    if (!pool.length) {
      let i = list.length - 1; while (i >= 0 && (list[i].twin || shows(list[i]))) i--;
      if (i < 0) return null; drop(i);
    }
    const c = pool.pop(), k = kinds[o.kind]; c.empty = false;
    c.kind = o.kind; c.hl = k.hl; c.hw = k.hw; c.nose = k.nose; c.live = true; c.link = null; c.fade = o.fade; c.fadeTo = o.fadeTo; c.tint = o.tint; c.temper = o.temper; c.spin = o.spin; c.paint = o.paint; c.livery = o.livery;
    c.held = c.blocked = c.hold = c.w = c.odo = c.tryAt = c.look = c.lat = c.latTo = c.push = c.jam = c.gone = c.misses = 0; c.still = o.still; c.passTill = -1; c.front = null; c.hazard = false; c.born = now + c.id * 1e-6; c.changeAt = now + 4 + r() * 6; c.route.length = 0;
    c.x = x; c.z = z; c.y = opts.height ? opts.height(x, z) : o.y; c.h = h; c.mode = 2;
    return c;
  }
  function wake(o) {
    const c = body(o, o.x, o.z, o.h); if (!c) return null;
    c.empty = true; c.fade = c.fadeTo = 1; c.still = c.timer = c.v = c.a = c.vx = c.vz = c.steer = c.roll = c.dive = c.blink = 0; c.pitch = o.pitch; c.y = o.y; c.brake = false;
    list.push(c); return c;
  }
  function adopt(o, x, z, h) {
    const c = body(o, x, z, h); if (!c) return null;
    recover(c);
    if (c.mode) { c.live = false; pool.push(c); return null; }
    c.v = o.v; c.a = o.a; c.vx = Math.sin(h) * o.v; c.vz = -Math.cos(h) * o.v; c.steer = o.steer; c.roll = o.roll; c.dive = o.dive; c.pitch = o.pitch; c.brake = o.brake; c.blink = o.blink; c.changeAt = now + 4 + r() * 6;
    list.push(c); return c;
  }
  const take = c => { if (c.lot) { if (!c.on) return false; c.leave(); return true; } const i = list.indexOf(c); if (i >= 0) drop(i); return i >= 0; };
  const dispose = () => { tosser?.dispose(); kin.length = lot.length = 0; for (const c of list) { if (c.twin) { c.twin.twin = null; c.twin = null; } } };
  const sim = { step, list, guests, kin, lot, wake, adopt, dispose, mine: null, calm: false, light: 1, lightFor: 0, take, hit, setStill, stat, graph, rules, you, onHit: null };
  return sim;
}

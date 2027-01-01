import { MAPS, out } from '../aerial/maps.js';
import { covered } from '../aerial/flyovers.js';

const { min, max, hypot, random, exp, abs, sin, cos, PI, round } = Math;
const FOLDER = new URL('../../assets/game/city/', import.meta.url), RATE = 24000, BUS = 5, FADE = 1.6, IDLE = 40;
const BEDS = {
  traffic: { wide: .55 }, street: { wide: .6 }, highway: { wide: .5 }, water: { wide: .7 },
  birds: { wide: .8 }, crickets: { wide: .8 }, tunnel: { wide: .4, indoors: true }, cafe: { wide: .5, indoors: true },
};
const LOUD = { motorway: 1, trunk: .85, motorway_link: .6, trunk_link: .5, primary: .62, secondary: .5, primary_link: .4, tertiary: .3, secondary_link: .3, unclassified: .14, residential: .12, living_street: .08 };
const FAST = /^(motorway|trunk)/, CROWDED = new Set(['faneuil', 'mall', 'sullys', 'joes', 'joes2']), HARD = new Set(['statehouse', 'mit', 'library', 'mall', 'faneuil', 'copley']);
const CHURCHES = [[42.34998, -71.07534, 1], [42.35002, -71.07788, .92], [42.35243, -71.07117, 1.12], [42.35662, -71.06187, 1.05], [42.36637, -71.05441, 1.2], [42.35179, -71.07522, .97], [42.34106, -71.06935, .84], [42.35824, -71.06002, .9], [42.37609, -71.06095, 1.08]];
const STATIONS = [[42.35639, -71.06242], [42.35547, -71.06046], [42.35302, -71.06459], [42.35187, -71.07089], [42.35, -71.0774], [42.3479, -71.0879], [42.3489, -71.0953], [42.3597, -71.0592], [42.363, -71.0583], [42.3657, -71.0613], [42.3589, -71.0575], [42.3598, -71.0517], [42.3523, -71.0552], [42.3525, -71.0628], [42.3497, -71.0639], [42.3474, -71.0757], [42.3415, -71.0834], [42.3364, -71.089],
  [42.3401, -71.0889, 1], [42.3376, -71.0955, 1], [42.3456, -71.0819], [42.3427, -71.0851], [42.3625, -71.0862], [42.3655, -71.1036], [42.3613, -71.0707, 1], [42.3707, -71.0766, 1], [42.3666, -71.0677, 1], [42.3738, -71.0694, 1], [42.3524, -71.0466], [42.3483, -71.0424], [42.3207, -71.0524, 1], [42.3426, -71.057], [42.3453, -71.1045, 1]];
const spots = list => list.map(([lat, lon, k]) => ({ e: (lon + 71.0654) * 111320 * cos(42.3554 * PI / 180), s: (42.3554 - lat) * 110540, k }));
const churches = spots(CHURCHES), stations = spots(STATIONS);
const RISE = new Float32Array(33), FALL = new Float32Array(33);
for (let i = 0; i < 33; i++) { RISE[i] = sin(i / 32 * PI / 2); FALL[i] = cos(i / 32 * PI / 2); }

export function createCity(G, { cfg, state }) {
  let ctx = null, bus, open, veil, room, echo = null, wet = null, clock = 0, senseIn = 0, look = 0, passIn = 0, walkIn = 0, next = 6, sweep = 0, dipped = 0, field = null, strode = null, stride = 0, foot = 0, hum = null, asked = false, level = 0;
  const store = new Map(), layers = new Map(), passing = [], live = new Set(), rested = new Map(), feet = new Map(), buses = new Map(), trod = new WeakMap();
  const near = { road: 0, fast: 0, green: 0, water: 0, shore: null, crowd: 0, cars: 0, tunnel: 0, inside: 0, night: 0, car: 0, place: '' }, stats = { started: 0, steps: 0, passes: 0, events: [] };

  const rand = (a, b) => a + random() * (b - a), pick = list => list[random() * list.length | 0], sat = v => max(0, min(1, v));
  const to = (param, v, tc = .3) => param.setTargetAtTime(v, ctx.currentTime, tc);
  const tod = () => G.host.tod?.night || 0, world = () => G.host.city()?.world;

  function start(c, master) {
    if (ctx) return; ctx = c;
    bus = ctx.createGain(); open = ctx.createGain(); room = ctx.createGain(); veil = ctx.createBiquadFilter(); veil.type = 'lowpass'; veil.frequency.value = 18000; veil.Q.value = .4; bus.gain.value = 0;
    open.connect(veil); veil.connect(bus); room.connect(bus); bus.connect(master);
  }

  function reset() { ctx = null; layers.clear(); passing.length = 0; live.clear(); echo = wet = null; level = 0; }

  function get(name) {
    let e = store.get(name); if (e) { e.used = clock; return e; }
    e = { name, used: clock, buf: null, secs: 0, onsets: null }; store.set(name, e);
    fetch(new URL(name + '.mp3', FOLDER)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))).then(decode).then(b => { e.buf = b; e.secs = b.duration; if (name.startsWith('step-')) e.onsets = marks(b); }).catch(() => { e.lost = true; setTimeout(() => store.get(name) === e && store.delete(name), 20000); });
    return e;
  }
  function decode(raw) {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, copy = raw.slice(0);
    const read = (c, d) => new Promise((ok, no) => { const p = c.decodeAudioData(d, ok, no); p?.catch?.(no); });
    try { return read(new O(1, 1, RATE), raw).catch(() => read(ctx, copy)); } catch { return read(ctx, copy); }
  }
  function marks(b) {
    const d = b.getChannelData(0), n = round(b.sampleRate * .6), list = [];
    for (let i = 0; i < round(b.duration / .6); i++) { let top = 0; const from = i * n, till = min(d.length, from + n); for (let j = from; j < till; j++) top = max(top, abs(d[j])); if (top < .02) continue; let j = from; while (j < till && abs(d[j]) < top * .12) j++; list.push(max(0, j / b.sampleRate - .004)); }
    return list;
  }

  function layer(name) {
    let l = layers.get(name); if (l) return l; const spec = BEDS[name], g = ctx.createGain(); g.gain.value = 0; g.connect(spec.indoors ? room : open);
    l = { name, spec, g, want: 0, now: 0, seen: 0, last: -9, lanes: [-1, 1].map(s => { let into = g; if (ctx.createStereoPanner) { into = ctx.createStereoPanner(); into.pan.value = s * spec.wide; into.connect(g); } return { into, next: 0, off: -9 }; }) };
    layers.set(name, l); return l;
  }
  function weave(l) {
    const e = get(l.name); if (!e.buf) return; const t = ctx.currentTime, long = e.secs - .2;
    for (const lane of l.lanes) {
      if (lane.next - t > 1.1) continue;
      const fresh = lane.next < t + .02, at = fresh ? t + .03 : lane.next, len = min(long - .1, rand(6.5, 11.5)), rate = rand(.95, 1.05); let off = 0;
      for (let i = 0; i < 6; i++) { off = rand(.08, max(.09, long - len * rate)); if (abs(off - lane.off) > 2.2 && abs(off - l.last) > 1.2) break; }
      lane.off = l.last = off; lane.next = at + len - FADE;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = e.buf; s.playbackRate.value = rate; g.gain.value = 0;
      g.gain.setValueCurveAtTime(RISE, at, FADE); g.gain.setValueCurveAtTime(FALL, at + len - FADE, FADE); s.connect(g); g.connect(lane.into); s.start(at, off); s.stop(at + len + .02); track(s, g);
    }
  }
  function track(s, ...nodes) { live.add(s); stats.started++; s.onended = () => { live.delete(s); for (const n of nodes) n.disconnect(); s.disconnect(); }; }
  function want(name, v) { const have = layers.get(name), least = have?.want ? .03 : .05; if (v < least && !have) return; layer(name).want = v < least ? 0 : v; }

  function survey() {
    const w = world(); if (!w || field?.w === w) return; field = { w, road: [], green: new Map(), props: G.host.city().props };
    for (const p of w.pieces || []) {
      const loud = LOUD[p.type]; if (!loud) continue; let rest = 0;
      for (let i = 1; i < p.line.length; i++) { const a = p.line[i - 1], b = p.line[i], d = hypot(b[0] - a[0], b[1] - a[1]); for (let q = 14 - rest; q < d; q += 28) field.road.push(a[0] + (b[0] - a[0]) * q / d, a[1] + (b[1] - a[1]) * q / d, loud, FAST.test(p.type) ? 1 : 0); rest = (rest + d) % 28; }
    }
    const geo = w.group.getObjectByName('parks')?.geometry, p = geo?.attributes.position?.array, ix = geo?.index?.array;
    if (p && ix) for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, area = abs((p[b] - p[a]) * (p[c + 2] - p[a + 2]) - (p[c] - p[a]) * (p[b + 2] - p[a + 2])) / 2; if (!(area > .05)) continue;
      const n = min(24, max(1, round(area / 220))); for (let k = 0; k < n; k++) { let u = (k + .5) / n, v = (k * .618 + .31) % 1; if (u + v > 1) { u = 1 - u; v = 1 - v; } const x = p[a] + (p[b] - p[a]) * u + (p[c] - p[a]) * v, z = p[a + 2] + (p[b + 2] - p[a + 2]) * u + (p[c + 2] - p[a + 2]) * v, id = Math.floor(x / 24) * 8192 + Math.floor(z / 24); field.green.set(id, (field.green.get(id) || 0) + area / n); }
    }
  }

  function sense() {
    survey(); const { x, z } = G.me, w = world(), h = G.host, f = field; if (!w || !f) return;
    let road = 0, fast = 0; const r = f.road; for (let i = 0; i < r.length; i += 4) { const d = (r[i] - x) ** 2 + (r[i + 1] - z) ** 2; if (d < 32400) { const v = r[i + 2] * exp(-d / 4200); if (r[i + 3]) fast += v; else road += v; } }
    let green = 0; const cx = Math.floor(x / 24), cz = Math.floor(z / 24); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) green += min(1, (f.green.get((cx + i) * 8192 + cz + j) || 0) / 576) * exp(-(i * i + j * j) / 2.4) / 6.6;
    let hit = 0, sx = 0, sz = 0; const turn = look++ % 2 * PI / 8;
    if (w.submerged) for (let i = 0; i < 8; i++) { const a = i * PI / 4 + turn, c = cos(a), s = sin(a); for (const d of [9, 26, 58, 105]) if (w.submerged(x + c * d, z + s * d)) { const v = 26 / (d + 17); hit += v / 8; sx += c * v; sz += s * v; break; } }
    const river = h.far?.toRiver?.(x, z) ?? window.boston?.far?.toRiver?.(x, z) ?? 1e4; hit = max(hit, .6 * exp(-river / 55));
    const s = h.session?.(), y = G.me.car ? s?.y ?? 0 : G.me.y, m = MAPS[G.me.k], under = !G.me.inside && y < -1.2 ? covered(...out(m, x, z)) ? 1 : .45 : 0;
    let crowd = 0; for (const a of h.city().life?.people?.list || []) { const d = (a.x - x) ** 2 + (a.z - z) ** 2; if (d < 3600) crowd += 1 - d / 3600; }
    let cars = 0; for (const c of h.city().life?.traffic?.list || []) { const d = (c.x - x) ** 2 + (c.z - z) ** 2; if (d < 8100) cars += (1 - d / 8100) * min(1, abs(c.v) / 6); }
    const ease = (k, v, q = .3) => { near[k] += (v - near[k]) * q; };
    ease('road', sat(road / 8.5)); ease('fast', sat(fast / 6)); ease('green', sat(green * 1.25)); ease('water', sat(hit * 1.5)); ease('crowd', sat(crowd / 5)); ease('cars', sat(cars / 5)); ease('tunnel', under, .55); ease('night', tod());
    near.inside = G.me.inside ? 1 : 0; near.car = G.me.car ? 1 : 0; near.place = G.me.inside ? h.inside?.place?.id || '' : ''; near.shore = hit > .16 && (sx || sz) ? [sx / hypot(sx, sz), sz / hypot(sx, sz)] : null;
  }

  function mix() {
    const n = near, day = 1 - n.night, over = 1 - n.tunnel, me = G.me;
    want('traffic', (.42 + .95 * n.road + .25 * n.cars) * (1 - .38 * n.night) * (1 - .3 * n.green) * over * (1 - .35 * n.fast));
    want('street', n.crowd * (.4 + .6 * n.road) * over * (.55 + .45 * day) * (n.inside ? 0 : 1)); want('highway', .95 * n.fast * over * (1 - .25 * n.night)); want('water', .6 * min(1, n.water * 2.4) * over * 1.6);
    want('birds', day * over * (1.05 * n.green + .2 * (1 - n.road) * (1 - n.fast))); want('crickets', n.night * over * (.72 * n.green + .2 * (1 - n.road) * (1 - n.fast)) * (1 - .6 * n.water));
    want('tunnel', n.tunnel * .9); want('cafe', CROWDED.has(n.place) ? .55 : 0);
    to(open.gain, n.inside ? n.place === 'viewboston' ? .12 : .3 : 1, .25); to(veil.frequency, n.inside ? 620 : me.car ? 5200 : 18000, .2);
    for (const l of layers.values()) { l.now += (l.want - l.now) * .5; to(l.g.gain, l.want, .9); if (l.want || l.now > .02) { l.seen = clock; if (level > .001) weave(l); } }
    if (n.tunnel > .3 && !echo) cave(); if (wet) to(wet.gain, HARD.has(n.place) ? .16 : n.tunnel * .5, .3);
  }
  function balance() {
    const { on, talking, aired, muffled } = state(), car = G.me.car, chat = G.mods.talk?.now, hit = clock < dipped;
    const v = !on || G.me.free === false || G.paused ? 0 : cfg.city ** 1.5 * 1.35 * (car ? aired ? .1 : .24 : 1 - .2 * near.night) * (talking ? .34 : chat ? .5 : 1) * (hit ? .6 : 1) * (muffled ? .4 : 1);
    if (abs(v - level) < .01 * level + 1e-5) return; to(bus.gain, v, v < level ? .08 : .45); level = v;
  }
  function cave() {
    const n = round(ctx.sampleRate * 1.5), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let low = 0; for (let i = 0; i < n; i++) { low += (random() * 2 - 1 - low) * .32; d[i] = low * exp(-i / n * 5.5) * min(1, i / 400); }
    echo = ctx.createConvolver(); echo.normalize = true; echo.buffer = b; wet = ctx.createGain(); wet.gain.value = 0; echo.connect(wet); wet.connect(room);
  }

  function side(x, z) { const dx = x - G.me.x, dz = z - G.me.z, d = hypot(dx, dz); return d < .3 ? 0 : max(-.9, min(.9, (dx * cos(G.me.yaw) + dz * sin(G.me.yaw)) / d * min(1, d / 5))); }
  function once(name, { x = G.me.x, z = G.me.z, vol = 1, rate = 1, dull = 0, wait = 0, off = 0, dur = 0, into = open, wetter = false } = {}) {
    const e = get(name); if (!e.buf || !ctx) return false; const s = ctx.createBufferSource(), g = ctx.createGain(), nodes = [g]; s.buffer = e.buf; s.playbackRate.value = rate; let tail = g; s.connect(g); const t = ctx.currentTime + wait + .004;
    if (dull) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = dull; g.connect(f); tail = f; nodes.push(f); } if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = side(x, z); tail.connect(p); tail = p; nodes.push(p); }
    tail.connect(into); if (wetter && echo) tail.connect(echo); g.gain.value = vol; if (dur) { g.gain.setValueAtTime(vol, t + dur * .75); g.gain.linearRampToValueAtTime(0, t + dur); } s.start(t, off); if (dur) s.stop(t + dur + .02); track(s, ...nodes); return true;
  }

  function roll() {
    if (hum) return hum; const e = get('roll'); if (!e.buf) return null; const b = e.buf, r = b.sampleRate, src = b.getChannelData(0), fade = round(r * .5), n = min(src.length - round(r * .2), round(r * 4.2)) - fade, from = round(r * .1); hum = ctx.createBuffer(1, n, r); const d = hum.getChannelData(0);
    for (let i = 0; i < n; i++) { d[i] = src[from + i]; if (i < fade) { const k = i / fade; d[i] = src[from + i] * sin(k * PI / 2) + src[from + n + i] * cos(k * PI / 2); } } return hum;
  }
  function pass(dt) {
    const list = near.inside ? [] : G.host.city().life?.traffic?.list || [], { x, z } = G.me, s = G.me.car && G.host.session?.()?.car, vx = s ? sin(s.heading) * s.vx : 0, vz = s ? -cos(s.heading) * s.vx : 0, found = [];
    for (const c of list) { const dx = c.x - x, dz = c.z - z, d = hypot(dx, dz), v = abs(c.v); if (d > 75 || v < 2.2) continue; found.push({ c, d, v, w: v ** 1.1 / (d + 5) ** 1.25, near: ((c.vx - vx) * dx + (c.vz - vz) * dz) / max(2, d) }); }
    found.sort((a, b) => b.w - a.w); found.length = min(found.length, G.mobile ? 3 : 4);
    for (const p of passing) { p.f = found.find(f => f.c === p.c && f.c.born === p.born) || null; if (p.f) p.f.taken = true; }
    for (const f of found) if (!f.taken && passing.length < (G.mobile ? 4 : 5)) {
      const b = roll(); if (!b) break; const q = { c: f.c, born: f.c.born, f, src: ctx.createBufferSource(), g: ctx.createGain(), low: ctx.createBiquadFilter(), pan: ctx.createStereoPanner?.() }; q.src.buffer = b; q.src.loop = true; q.tone = rand(.92, 1.1); q.low.type = 'lowpass'; q.low.Q.value = .3; q.g.gain.value = 0; q.src.connect(q.low); q.low.connect(q.g); q.g.connect(q.pan || open); q.pan?.connect(open); if (echo) q.g.connect(echo); q.src.start(0, random() * b.duration); track(q.src, q.low, q.g, ...(q.pan ? [q.pan] : [])); passing.push(q); stats.passes++;
    }
    for (let i = passing.length - 1; i >= 0; i--) {
      const p = passing[i], f = p.f; if (!f) { to(p.g.gain, 0, .16); p.src.stop(ctx.currentTime + 1); passing.splice(i, 1); continue; }
      const big = f.c.kind === BUS, loud = min(1, 6.5 / (2.5 + f.d)) ** 1.35 * min(1.25, (f.v / 11) ** 1.15) * (big ? 1.35 : 1);
      to(p.g.gain, loud * .9, .11); to(p.low.frequency, 700 + 7600 * exp(-f.d / 26) * min(1, .45 + f.v / 22), .12); to(p.src.playbackRate, p.tone * (big ? .72 : 1) * (.74 + min(20, f.v) / 38) * (1 - max(-26, min(26, f.near)) / 300), .13); if (p.pan) to(p.pan.pan, side(f.c.x, f.c.z), .1);
    }
    for (const c of list) if (c.kind === BUS) { const d = hypot(c.x - x, c.z - z), b = buses.get(c.id) || { v: 0 }; if (d < 32 && b.v > 1 && abs(c.v) < .35 && rest('kneel', 25)) once('kneel', { x: c.x, z: c.z, vol: .5 * min(1, 7 / (3 + d)), rate: rand(.94, 1.05) }); b.v = max(abs(c.v), b.v * .93); buses.set(c.id, b); } if (buses.size > 60) buses.clear();
  }

  function rest(name, secs) { if ((rested.get(name) ?? -1e9) > clock - secs) return false; rested.set(name, clock); return true; }
  const about = (d, a = random() * PI * 2) => ({ x: G.me.x + cos(a) * d, z: G.me.z + sin(a) * d });
  const shared = () => out(MAPS[G.me.k], G.me.x, G.me.z);
  function nearest(list, reach) { const [e, s] = shared(); let best = null, bd = reach; for (const p of list) { const d = hypot(p.e - e, p.s - s); if (d < bd) { bd = d; best = p; } } if (!best) return null; const a = MAPS[G.me.k].angle, dx = best.e - e, dz = best.s - s; return { d: bd, k: best.k, x: G.me.x + dx * cos(a) - dz * sin(a), z: G.me.z + dx * sin(a) + dz * cos(a) }; }
  const EVENTS = {
    gull: { every: 7, w: () => near.shore ? 5 * near.water * (1 - .85 * near.night) : near.water > .1 ? .6 * (1 - near.night) : 0, go() { const [c, s] = near.shore || [cos(random() * 6), sin(random() * 6)], a = Math.atan2(s, c) + rand(-1, 1), d = rand(22, 75); return once(pick(['gull-1', 'gull-2', 'gull-3']), { ...about(d, a), vol: .42 * 26 / (d + 12), rate: rand(.9, 1.1), dull: 1600 + 5200 * exp(-d / 45) }); } },
    robin: { every: 9, w: () => 2.2 * near.green * (1 - near.night), go: () => { const d = rand(9, 30); return once('robin', { ...about(d), vol: .32 * 10 / (d + 4), rate: rand(.88, 1.12) }); } },
    wings: { every: 38, w: () => G.me.car ? 0 : .5 * (1 - near.night) * max(near.green, near.crowd), go: () => once('wings', { ...about(rand(5, 12)), vol: .3, rate: rand(.95, 1.15) }) },
    horn: { every: 17, w: () => 1.6 * near.cars + .5 * near.road, go() { const list = (G.host.city().life?.traffic?.list || []).filter(c => { const d = hypot(c.x - G.me.x, c.z - G.me.z); return d > 22 && d < 130; }), c = list.length ? pick(list) : null, spot = c || about(rand(90, 190)), d = hypot(spot.x - G.me.x, spot.z - G.me.z); return once(pick(['horn-1', 'horn-2', 'horn-3']), { x: spot.x, z: spot.z, vol: .34 * 22 / (d + 16), rate: rand(.88, 1.12), dull: 900 + 5200 * exp(-d / 60) }); } },
    siren: { every: 95, w: () => (G.mods.law?.level || 0) > 0 ? 0 : .5 * max(near.road, near.fast), go: () => once('siren', { ...about(320), vol: .075, rate: rand(.94, 1.04), dull: rand(900, 1500) }) },
    dog: { every: 60, w: () => .4 * (1 - near.road) + .4 * near.green, go: () => { const d = rand(35, 90), at = about(d); return once('dog', { ...at, vol: .3 * 18 / (d + 10), rate: rand(.85, 1.15), dull: 2600 }) && (random() < .5 || once('dog', { ...at, wait: rand(1.1, 1.9), vol: .26 * 18 / (d + 10), rate: rand(.85, 1.15), dull: 2600 })); } },
    ship: { every: 130, w: () => near.water > .3 && near.shore ? .6 : 0, go: () => once('ship', { ...about(400, Math.atan2(near.shore[1], near.shore[0])), vol: .12, rate: rand(.8, .95), dull: 800 }) },
    reverse: { every: 110, w: () => .3 * (1 - near.night) * (1 - near.green) * (.4 + near.road), go: () => once('reverse', { ...about(rand(70, 110)), vol: .07, rate: rand(.94, 1.04), dull: 2200, dur: rand(3.4, 6.2) }) },
    bell: { every: 170, w: () => { const c = near.night > .7 ? null : nearest(churches, 330); return c ? 2 : 0; }, go() { const c = nearest(churches, 330); if (!c || !get('bell').buf) return false; const n = 3 + (random() * 3 | 0), v = .3 * min(1, 60 / (c.d + 25)), gap = rand(2.5, 2.9); for (let i = 0; i < n; i++) once('bell', { x: c.x, z: c.z, wait: i * gap, vol: v * rand(.88, 1.06), rate: c.k, dull: 900 + 4200 * exp(-c.d / 130) }); return true; } },
    train: { every: 50, w: () => nearest(stations, 95) ? 2.4 : 0, go() { const c = nearest(stations, 95); if (!c) return false; const v = min(1, 24 / (c.d + 12)); if (c.k) { once('gong', { x: c.x, z: c.z, vol: .3 * v, rate: rand(.97, 1.03), dull: 5200 }); return once('train', { x: c.x, z: c.z, wait: 1.2, vol: .5 * v, rate: rand(.72, .84), dull: 3200 }); } return once('train', { x: c.x, z: c.z, vol: .62 * v, rate: rand(.55, .66), dull: 420 }); } },
    chirp: { every: 12, w: () => G.me.car || near.inside ? 0 : light() ? 3.2 : 0, go() { const l = light(); if (!l || !get('chirp').buf) return false; const v = .16 * min(1, 9 / (l.d + 4)); for (let i = 0; i < 7; i++) once('chirp', { x: l.x, z: l.z, wait: i * 1.02, vol: v, dull: 6500 }); return true; } },
  };
  function light() { let best = null, bd = 34; for (const s of field?.props?.signals || []) { const d = hypot(s.J[0] - G.me.x, s.J[1] - G.me.z); if (d < bd) { bd = d; best = { x: s.J[0], z: s.J[1], d }; } } return best; }
  function happen() {
    if (near.inside || near.tunnel > .4) { next = clock + 3; return; } const ready = [];
    for (const [name, e] of Object.entries(EVENTS)) { if ((rested.get(name) ?? -1e9) > clock - e.every) continue; const w = e.w(); if (w > .02) ready.push([name, w]); }
    let sum = ready.reduce((a, r) => a + r[1], 1.2) * random(), went = null; for (const [name, w] of ready) if ((sum -= w) < 0) { went = name; break; }
    next = clock + rand(2.4, 6.5) * (1 + .5 * near.night); if (!went) return;
    if (EVENTS[went].go()) { rested.set(went, clock + random() * EVENTS[went].every * .5); stats.events.push([+clock.toFixed(1), went]); if (stats.events.length > 80) stats.events.shift(); } else next = clock + .9;
  }

  function lawn() { const m = world()?.group.getObjectByName('Meadow grass'); if (!m?.count) return false; const a = m.instanceMatrix.array, { x, z } = G.me; for (let i = 0, n = m.count * 16; i < n; i += 16) if ((a[i + 12] - x) ** 2 + (a[i + 14] - z) ** 2 < .16) return true; return false; }
  function ground(x, z, mine) { if (near.inside) return HARD.has(near.place) ? 'stone' : 'wood'; if (mine && lawn()) return 'grass'; const w = world(); if (!w) return 'road'; const p = w.nearestRoadPoint?.(x, z); return p && p.dist < p.width / 2 - .15 && !/foot|path|pedestrian|steps|cycle/.test(p.type) ? 'road' : 'brick'; }
  const SOLE = { brick: ['step-hard', 1.04, .5, 0], road: ['step-hard', .9, .42, 2300], stone: ['step-stone', 1, .42, 0], wood: ['step-wood', 1, .5, 0], grass: ['step-grass', .92, .34, 2600] };
  function step(kind, vol, x, z) {
    vol *= .5;
    const [file, rate, gain, dull] = SOLE[kind], e = get(file); if (!e.onsets?.length) return; let i = random() * e.onsets.length | 0; if (i === feet.get(file)) i = (i + 1) % e.onsets.length; feet.set(file, i); foot ^= 1;
    once(file, { x, z, vol: gain * vol * rand(.82, 1.1), rate: rate * rand(.94, 1.06), dull, off: e.onsets[i], dur: .5, into: room, wetter: true }); stats.steps++;
  }
  function tread(dt) {
    const me = G.me, b = G.host.walker?.body, shown = b && G.host.walker.mix > .3, v = me.speed; if (me.car || me.free === false) { strode = null; stride = 0; return; }
    if (shown) { if (strode === null || b.steps < strode || b.steps - strode > 4) strode = b.steps; else if (b.steps !== strode) { strode = b.steps; if (v > .25) step(ground(me.x, me.z, true), min(1.15, .5 + v * .11)); } return; }
    strode = null; if (v < .3 || v > 14) { stride = .3; return; } stride += v * dt; const long = v < 2.2 ? .7 + .3 * v : 1.36 + .2 * (v - 2.2); if (stride > long) { stride %= long; step(ground(me.x, me.z, true), min(1.15, .5 + v * .11)); }
  }
  function others() {
    if (G.me.car) return; let n = 0; const { x, z } = G.me;
    for (const a of G.host.city().life?.people?.list || []) { const d2 = (a.x - x) ** 2 + (a.z - z) ** 2; if (d2 > 64) continue; const was = trod.get(a); trod.set(a, a.steps); if (was === undefined || was === a.steps || n > 1 || a.steps - was > 3) continue; n++; step(ground(a.x, a.z), .34 * 2.2 / (1.4 + Math.sqrt(d2)), a.x, a.z); }
  }

  function update(dt) {
    if (!ctx || ctx.state !== 'running') return; const on = cfg.on && cfg.city > 0; if (!on) { if (asked) { asked = false; level = 0; to(bus.gain, 0, .1); quiet(); } return; }
    clock += dt; if (!asked) { asked = true; senseIn = 0; for (const n of ['roll', 'step-hard']) get(n); }
    tread(dt);
    if ((walkIn -= dt) <= 0) { walkIn = .06; others(); balance(); }
    if ((passIn -= dt) <= 0) { passIn = .1; pass(.1); }
    if ((senseIn -= dt) <= 0) { senseIn = .3; sense(); mix(); }
    if (clock > next) happen();
    if (clock > sweep) { sweep = clock + 10; for (const [k, e] of store) if (clock - e.used > IDLE && !layers.get(k)?.want) store.delete(k); for (const [k, l] of layers) if (!l.want && clock - l.seen > IDLE) { l.g.disconnect(); layers.delete(k); } }
  }
  function quiet() { for (const s of live) try { s.stop(ctx.currentTime + .6); } catch {} passing.length = 0; for (const l of layers.values()) for (const lane of l.lanes) lane.next = 0; }
  G.on('pause', on => { if (!ctx) return; level = 0; to(bus.gain, 0, .08); if (on) quiet(); else senseIn = 0; });
  G.on('home', () => { strode = null; senseIn = min(senseIn, .05); });

  return { start, reset, update, dip() { dipped = clock + .8; }, get near() { return near; }, stats, get levels() { return Object.fromEntries([...layers].map(([k, l]) => [k, +l.want.toFixed(3)])); }, get secs() { let n = hum ? hum.duration : 0; for (const e of store.values()) n += e.secs; return n; }, get playing() { return live.size; }, get bus() { return bus; }, get nodes() { return { layers, open, room, passing }; }, force(name) { return EVENTS[name].go(); } };
}

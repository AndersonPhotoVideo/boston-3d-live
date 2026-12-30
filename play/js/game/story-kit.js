import { createProps } from './story-props.js';
import { createStandins } from './story-stand.js';
import { createCut } from './story-cut.js';

const { sin, cos, atan2, hypot, min, max, abs, random, PI, round } = Math;
export const near = a => atan2(sin(a), cos(a)), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pick = a => a[Math.floor(random() * a.length)];
export class Fail extends Error { constructor(why, who) { super(why); this.fail = true; this.who = who; } }
export class Quit extends Error { constructor(why = '') { super(why); this.quit = true; } }

export function createKit(G) {
  const kit = {}, waits = new Set(), ticks = new Set(), props = createProps(G), stand = createStandins(G);
  let owned = [], broken = null, breakIt = null, ended = null, talkLine = Promise.resolve(), talkId = 0, bot = false;
  Object.defineProperties(kit, { ui: { get: () => G.mods.ui }, cast: { get: () => G.mods.cast }, motors: { get: () => G.mods.motors }, law: { get: () => G.mods.law }, snd: { get: () => G.mods.sound }, garage: { get: () => G.mods.garage }, places: { get: () => G.mods.places }, bot: { get: () => bot, set: v => { bot = v; } }, ended: { get: () => ended } });
  Object.defineProperty(kit, 'me', { get: () => G.me }); kit.game = G;
  kit.props = props; kit.hint = null; let house = null; const home = () => house?.on ? house : null; kit.indoors = h => { house = h; props.house = home; }; kit.floor = (x, z) => home() ? house.floor(x, z) : G.ground(x, z); kit.room = home;
  const guard = (fn, back) => { try { return fn(); } catch (e) { console.warn('story', e); return back; } };

  kit.sfx = (name, o) => guard(() => kit.snd?.play?.(name, o));
  kit.music = name => guard(() => kit.snd?.music?.(name));
  kit.toast = (t, o) => guard(() => kit.ui?.toast?.(t, o));

  let caption = null;
  function fallbackLine(who, text, ms) {
    if (!caption) { caption = document.createElement('div'); caption.id = 'storyLine'; caption.style.cssText = 'position:fixed;z-index:55;left:50%;bottom:calc(14% + env(safe-area-inset-bottom));transform:translateX(-50%);max-width:min(86vw,620px);padding:8px 14px;border-radius:12px;background:#111c;color:#fff;font:600 17px/1.35 system-ui,sans-serif;text-align:center;pointer-events:none'; document.body.append(caption); }
    caption.innerHTML = ''; const b = document.createElement('b'); b.textContent = who + ': '; b.style.color = '#ffd24a'; caption.append(b, text); caption.hidden = false;
    return new Promise(r => setTimeout(() => { caption.hidden = true; r(0); }, bot ? 30 : ms));
  }
  const length = text => clamp(900 + text.length * 52, 1500, 5200);
  kit.line = (who, text, o = {}) => {
    const ms = o.ms || length(text);
    if (bot && !kit.slow) return Promise.resolve(0);
    if (!o.silent && !kit.ui?.say) guard(() => kit.snd?.speak?.(text, { who }));
    const said = kit.ui?.say ? guard(() => kit.ui.say(who, text, { ms, ...o })) : null;
    return Promise.resolve(said ?? fallbackLine(who, text, ms));
  };
  kit.hush = () => { guard(() => kit.ui?.hush?.()); if (caption) caption.hidden = true; };
  kit.ready = (shots, most = .8) => { const lines = shots.filter(s => s?.say).slice(0, 3).map(s => s.say), p = !bot && lines.length && kit.snd?.tapes?.prime?.(lines); if (!p) return; let t = most, done = false; p.then(() => { done = true; }, () => { done = true; }); return kit.until(dt => done || (t -= dt) <= 0); };
  kit.cut = createCut(G, kit);

  let goes = 0;
  function begin() { ended = null; goes = 0; broken = new Promise((_, no) => { breakIt = no; }); broken.catch(() => {}); }
  function stop(why) { if (ended) return; ended = why; breakIt?.(why); for (const w of [...waits]) { waits.delete(w); w.no(why); } ticks.clear(); kit.hint = null; tidy(); }
  const check = () => { if (ended) throw ended; };
  kit.begin = begin; kit.stop = stop; kit.check = check;
  kit.until = (test, hint) => { check(); if (hint) kit.hint = hint; return new Promise((ok, no) => waits.add({ test, ok, no, hint })); };
  kit.wait = s => { let t = bot ? min(s, .25) : s; return kit.until(dt => (t -= dt) <= 0); };
  kit.hold = p => { check(); return Promise.race([p, broken]); };
  kit.each = fn => { const t = { fn }; ticks.add(t); return () => ticks.delete(t); };
  kit.fail = (why, who) => { stop(new Fail(why, who)); };
  kit.quit = why => { stop(new Quit(why)); };

  kit.own = o => { if (o && typeof o.free === 'function') owned.push(o); return o; };
  kit.free = (...list) => { for (const o of list.flat()) if (o) { guard(() => o.free()); owned = owned.filter(q => q !== o); } };
  kit.scrub = () => { house = null; for (const o of owned.splice(0)) guard(() => o.free()); bag.clear(); props.sweep(); for (const id of [...buttons]) unbutton(id); goals(); for (const id of meters) guard(() => kit.ui?.meter?.(id, null)); meters.clear(); guard(() => kit.ui?.timer?.(null)); };
  function tidy() { for (const id of [...buttons]) unbutton(id); for (const id of meters) guard(() => kit.ui?.meter?.(id, null)); meters.clear(); guard(() => kit.ui?.timer?.(null)); }
  const bag = new Map(); kit.get = (name, make) => { let o = bag.get(name); if (!o) bag.set(name, o = make()); return o; }; kit.has = n => bag.get(n); kit.drop = n => { const o = bag.get(n); bag.delete(n); if (o) kit.free(o); };

  const h = s => G.here(s.spot || s);
  kit.here = h;
  kit.gap = (a, b) => { const p = h(a), q = h(b); return hypot(p.x - q.x, p.z - q.z); };
  kit.far = s => G.dist(s.spot || s);
  kit.off = (s, r, f, yaw = 0) => { const o = s.spot || s, y = s.spot ? s.yaw || 0 : yaw; return { k: o.k, x: o.x + cos(y) * r + sin(y) * f, z: o.z + sin(y) * r - cos(y) * f }; };
  kit.yawTo = (a, b) => { const p = h(a), q = h(b); return atan2(q.x - p.x, p.z - q.z) - p.turn; };
  kit.mine = () => ({ k: G.me.k, x: G.me.x, z: G.me.z });
  kit.path = (k, list) => list.map(([x, z]) => ({ k, x, z }));
  kit.open = (spot, r = .6) => { if (G.host.inside?.on) return spot; const p = h(spot), w = G.city.world, bad = (x, z) => w.collide(x, z, r).hit || w.submerged?.(x, z); if (!bad(p.x, p.z)) return spot; for (let d = 1; d < 16; d += .8) for (let i = 0; i < 14; i++) { const q = i / 14 * PI * 2, x = p.x + sin(q) * d, z = p.z + cos(q) * d; if (!bad(x, z)) return G.there(x, z, spot.k); } return spot; };
  kit.place = (id, k, x, z) => { const s = guard(() => kit.places?.at?.(id)); return s?.k ? s : { k, x, z }; };
  kit.road = spot => { const p = h(spot), r = G.city.world.nearestRoadPoint(p.x, p.z); return r && r.dist < 60 ? { spot: G.there(r.x, r.z, spot.k), yaw: r.heading - p.turn, width: r.width } : { spot, yaw: 0, width: 8 }; };
  kit.along = (spot, d, side = 0) => {
    const w = G.city.world, p = h(spot), n = Math.ceil(abs(d) / 4), s = Math.sign(d) || 1; let r = w.nearestRoadPoint(p.x, p.z), x = r?.x ?? p.x, z = r?.z ?? p.z, y = r?.heading ?? 0;
    for (let i = 0; i < n; i++) { const q = w.nearestRoadPoint(x + sin(y) * 4 * s, z - cos(y) * 4 * s); if (!q || q.dist > 8) break; let t = q.heading; if (cos(t - y) < 0) t += PI; if (cos(t - y) < .2) break; x = q.x; z = q.z; y = t; }
    return { spot: G.there(x + cos(y) * side, z + sin(y) * side, spot.k), yaw: y - p.turn, width: r?.width || 8 };
  };
  kit.scene = async (where, shots, o = {}) => { const key = 'saw ' + shots.find(s => s?.say)?.say[1]; if (kit.skipCuts && (!o.fresh || o.fresh[key])) { for (const s of shots) if (s?.must) s.act?.(); return; } if (bot && !kit.slow) for (const s of shots) if (s) s.t = min(s.t || 3, 1.1); await kit.heard(); await kit.ready(shots, o.wait); await kit.hold(kit.cut.run(where, shots, { firm: kit.firm, ...o })); if (o.fresh) o.fresh[key] = true; check(); };
  kit.dark = (mode = 'night') => { if (G.host.tod.mode !== mode) G.host.tod.set(mode, bot, false); };
  let mine = null, peek = 0, shy = false;
  const arms = hex => G.host.guns?.hands?.().then(h => h.sleeves?.(hex), () => {});
  kit.costume = (look, { show = 5, sleeve = null } = {}) => {
    const w = G.host.walker; if (!w?.dress || !look && !mine) return;
    kit.coat = look ? [look, { show: 0, sleeve }] : null;
    if (!look) { w.dress(mine.look); arms(null); if (peek > 0 && shy) w.set(false); mine = null; peek = 0; return; }
    if (!mine) mine = { look: w.look }; w.dress({ ...look, fig: look.fig || mine.look?.fig || 'm1', hair: mine.look?.hair || 0 }); arms(sleeve);
    if (show && !(peek > 0)) { shy = !w.third; if (shy) { w.set(true); localStorage.setItem('boston.third2', 'off'); } peek = show; }
  };
  kit.dressed = () => !!mine;
  function undress(dt) { if (!(peek > 0) || kit.cut.on || (peek -= dt) > 0) return; peek = 0; if (shy) G.host.walker.set(false); }
  kit.bossOf = who => who;
  kit.behind = (d, side = 0) => { const y = G.me.yaw; return G.there(G.me.x - sin(y) * d + cos(y) * side, G.me.z + cos(y) * d + sin(y) * side); };
  kit.trail = [];

  const names = () => guard(() => kit.motors?.kinds?.(), null) || [], has = id => id === 'storrow-gt' || names().includes(id);
  const extra = { inspector: 'cop' };
  const mine_ = () => { const l = G.host.walker?.look; if (!l) return 'mack'; const d = { like: 'mack', name: 'Mack', fig: l.fig }; for (const k of ['top', 'low', 'hair', 'wear']) if (l[k]) d[k] = l[k]; return d; };
  kit.actor = (who, spot, yaw = 0, o = {}) => {
    if (who === 'mack') who = mine_();
    const s = o.exact ? spot : kit.open(spot, .35), a = guard(() => ['goose', 'horse', 'turkey', 'rat', 'lobster', 'dog'].includes(who) ? kit.cast?.beast?.(who, { spot: s, yaw, ...o }) : kit.cast?.spawn?.(typeof who === 'string' && kit.cast.looks && !kit.cast.looks[who] ? extra[who] || 'clerk' : who, { spot: s, yaw, ...o })) || stand.person(who.like || who, { spot: s, yaw });
    if (who === 'horse') a.rideable = false; if (o.hold) guard(() => a.hold?.(o.hold)); if (o.play) guard(() => a.play?.(o.play)); return kit.own(a);
  };
  kit.car = (kinds, spot, yaw = 0, o = {}) => {
    let c = null; for (const kind of [].concat(kinds).filter(has).concat('sedan')) { c = guard(() => kit.motors?.spawn?.(kind, { spot, yaw, ...o })); if (c) break; }
    return kit.own(c || stand.car([].concat(kinds)[0], { spot, yaw, ...o }));
  };
  kit.prop = (name, spot, o) => kit.own(props.put(name, spot, o));
  kit.ring = (spot, o) => kit.own(props.ring(spot, o));
  kit.pool = (spot, o) => kit.own(props.stain(spot, o));
  kit.act = (a, name) => guard(() => a?.play?.(name));

  let mark = null;
  function goals(text = null, sub) { guard(() => kit.ui?.objective?.(text, { sub })); if (text === null) unmark(); }
  function unmark() { if (mark) { mark.ring?.free(); mark = null; } guard(() => kit.ui?.map?.mark?.('goal', null)); guard(() => kit.ui?.map?.route?.(null)); }
  kit.goal = goals; kit.unmark = unmark;
  kit.mark = (spot, { r = 5, icon = 'flag', ring = true, route = true, label = '', colour = '#ffd23c', live = false } = {}) => {
    unmark(); const s = spot.spot || spot; mark = { ring: ring ? props.ring(s, { r: max(home() ? .7 : 1.2, r * .8), colour, tall: home() ? 1.8 : 3 }) : null, thing: spot.spot ? spot : null };
    guard(() => kit.ui?.map?.mark?.('goal', { spot: s, icon, colour, label, big: true })); if (route) guard(() => kit.ui?.map?.route?.(s)); mark.t = 0; mark.route = route; mark.icon = icon; mark.colour = colour; mark.label = label;
  };
  function follow(dt) {
    if (!mark?.thing) return; mark.ring?.move(mark.thing.spot); if ((mark.t += dt) < .5) return; mark.t = 0;
    guard(() => kit.ui?.map?.mark?.('goal', { spot: mark.thing.spot, icon: mark.icon, colour: mark.colour, label: mark.label, big: true })); if (mark.route && ((mark.n = (mark.n || 0) + 1) % 5 === 1) && (!mark.last || kit.gap(mark.last, mark.thing) > 18)) { mark.last = { ...mark.thing.spot }; guard(() => kit.ui?.map?.route?.(mark.last)); }
  }

  const buttons = new Set(), meters = new Set();
  function unbutton(id) { buttons.delete(id); guard(() => kit.ui?.prompt?.(id, null)); plain(id, null); }
  const chips = new Map();
  function plain(id, o) {
    let b = chips.get(id); if (!o) { b?.remove(); chips.delete(id); return; }
    if (!b) { b = document.createElement('button'); b.className = 'storyBtn'; b.style.cssText = 'position:fixed;z-index:54;right:calc(20px + env(safe-area-inset-right));bottom:46%;min-height:48px;padding:10px 18px;border-radius:24px;border:0;background:#ffd23c;color:#1a1408;font:700 16px system-ui,sans-serif'; document.body.append(b); chips.set(id, b); }
    b.textContent = o.label; b.onclick = () => o.run();
  }
  kit.button = (id, { label, key = 'E', run, cool = 0, when, near = 0, icon, also = false }) => {
    let rest = 0, shown = null; const o = { label, key, cool, near, icon, also, run() { if (rest > 0) return; rest = cool; run(); } };
    const show = v => { if (v === shown) return; shown = v; if (!v) { guard(() => kit.ui?.prompt?.(id, null)); plain(id, null); return; } if (kit.ui?.prompt) guard(() => kit.ui.prompt(id, o)); else plain(id, o); };
    buttons.add(id); const off = kit.each(dt => { if (!buttons.has(id)) { off(); return; } rest -= dt; show(rest <= .02 && (!when || when()) && !kit.cut.on); }); show(!when || when());
    return { press: o.run, label(t) { o.label = t; shown = null; }, off() { off(); unbutton(id); } };
  };
  const told = new Map();
  kit.meter = (id, o) => { const s = o ? `${o.label}|${Math.round((o.value ?? 0) * 100)}|${o.tone}|${o.text}` : ''; if (told.get(id) === s && meters.has(id) === !!o) return; told.set(id, s); if (o) meters.add(id); else meters.delete(id); guard(() => kit.ui?.meter?.(id, o)); };
  kit.timer = (s, o) => guard(() => kit.ui?.timer?.(s, o));
  kit.clock = (seconds, label, why, who) => { let t = seconds * min(2, .75 + .25 / (kit.ease || 1) + (kit.ease < 1 ? .15 : 0)); kit.timer(t, { label }); const off = kit.each(dt => { t -= dt; if (t <= 0) { off(); kit.timer(null); if (!bot) kit.fail(why, who); } }); return { get left() { return t; }, add(s) { t += s; kit.timer(t, { label }); }, off() { off(); kit.timer(null); } }; };

  kit.talk = async lines => { for (const l of lines) { if (!l) continue; await kit.hold(kit.line(...l)); } };
  let hushes = 0, unsaid = 0; kit.heard = (most = 14) => { let t = bot ? 0 : most; return unsaid > 0 && t ? kit.until(dt => unsaid <= 0 || (t -= dt) <= 0) : null; }; kit.mute = () => { hushes++; unsaid = 0; talkLine = Promise.resolve(); kit.hush(); };
  kit.veil = on => { props.veil(on); };
  kit.chat = (lines, gap = .25, aside = false) => {
    const run = broken, id = ++talkId, era = hushes; let mine = aside ? 0 : lines.length; unsaid += mine; const said = n => { if (era === hushes) unsaid = max(0, unsaid - n); mine -= n; };
    talkLine = talkLine.then(async () => { for (const l of lines) { if (run !== broken || ended || era !== hushes) return; let t = gap; await new Promise(ok => { const w = { test: dt => (t -= dt) <= 0, ok, no: ok }; waits.add(w); }); if (run !== broken || ended || era !== hushes) return; await Promise.race([kit.line(...l), run]).catch(() => {}); if (mine > 0) said(1); } }).catch(() => {}).finally(() => { if (mine > 0) said(mine); });
    return { done: talkLine, id };
  };
  const last = new Map();
  kit.bark = (who, lines, every = 7) => { const now = G.time, k = who + lines[0]; if (now - (last.get(k)?.t ?? -99) < every || kit.talking > 0 || bot) return false; const seen = last.get(k)?.i ?? -1; let i = Math.floor(random() * lines.length); if (i === seen) i = (i + 1) % lines.length; last.set(k, { t: now, i }); kit.chat([[who, lines[i], { ms: length(lines[i]) * .85 }]], 0, true); return true; };
  kit.choose = async (who, text, options) => { if (bot) { await kit.wait(.1); return 0; } const i = kit.ui?.say ? await kit.hold(kit.ui.say(who, text, { choices: options })) : await kit.hold(fallbackLine(who, text, 1200)); return clamp(+i || 0, 0, options.length - 1); };

  kit.seat = async (spot, yaw = 0) => {
    const p = G.here(spot), s = G.session;
    if ((!G.city.one || spot.k === 'dorchester') && G.key !== spot.k && !G.within(G.MAPS[G.key], p.x, p.z, 0)) { await G.teleport(spot, yaw); return; }
    const y = yaw + p.turn;
    if (G.city.one && Math.hypot(p.x - G.me.x, p.z - G.me.z) > 90) {
      if (!G.me.car || !s) { await G.teleport(spot, yaw); return; }
      await G.host.fillDestination({ x: p.x, z: p.z, yaw: y });
    }
    const ride = kit.cast?.ride;
    if (ride?.on) { ride.on.place(spot, yaw); ride.on.vx = ride.on.vz = ride.on.v = 0; }
    if (G.me.car && s) { s.car.vx = s.car.vy = s.car.yawRate = 0; s.adopt(p.x, p.z, y); G.state.x = p.x; G.state.z = p.z; G.state.yaw = y; }
    else Object.assign(G.state, { x: p.x, z: p.z, yaw: y, pitch: 0 });
  };
  kit.lookOut = () => {
    if (G.me.car) return; const w = G.city.world, { x, z } = G.me, r = w.nearestRoadPoint(x, z); let best = -1, yaw = G.state.yaw;
    for (let i = 0; i < 16; i++) { const y = (r?.heading ?? 0) + i * Math.PI / 8, a = Math.sin(y), b = -Math.cos(y); let d = 1; while (d < 40 && !w.buildingAt(x + a * d, z + b * d) && !(d < 9 && w.collide(x + a * d, z + b * d, .3).hit)) d += 1.5; if (i === 0 || i === 8) d *= 1.3; if (d > best) { best = d; yaw = y; } }
    G.state.yaw = yaw; G.state.pitch = 0;
  };
  kit.sweep = r => { const s = G.life?.traffic?.sim; if (!s?.list) return; for (let i = s.list.length - 1; i >= 0; i--) { const c = s.list[i]; if (Math.hypot(c.x - G.me.x, c.z - G.me.z) < r) s.take?.(c); } };
  kit.lane = (spot, yaw = 0) => {
    const p = G.here(spot), y = yaw + p.turn, b = G.life?.traffic?.berth?.(p.x, p.z, y); if (b && Math.cos(b.heading - y) > .8) return { spot: G.there(b.x, b.z, spot.k), yaw: b.heading - p.turn };
    const r = kit.road(spot), turn = Math.cos(r.yaw - yaw) < 0 ? Math.PI : 0; return { spot: kit.off(r.spot, r.width * .2, 0, r.yaw + turn), yaw: r.yaw + turn };
  };
  kit.drive = async (spot, yaw = 0) => {
    if (spot) await kit.seat(spot, yaw);
    if (!G.state.drive) { if (spot) { const p = G.here(spot); G.state.seat = { ...G.state.seat, x: p.x, z: p.z, heading: yaw + p.turn, glide: .01 }; } await G.host.enterDrive(); if (spot && G.session) { const p = G.here(spot); G.session.car.vx = G.session.car.vy = 0; G.session.adopt(p.x, p.z, yaw + p.turn); G.state.x = p.x; G.state.z = p.z; } }
    if (spot) { kit.sweep(18); G.session?.snapChase?.(); }
  };
  kit.walk = async (spot, yaw = 0) => { if (G.state.drive) { G.host.exitDrive(); G.host.modes?.(); } if (spot) await kit.seat(kit.open(spot, .35), yaw); };
  kit.ride = async ids => {
    const m = kit.motors; if (!m?.swap) return null; const was = kit.rideNow();
    for (const id of [].concat(ids).filter(has)) { try { const ok = await m.swap(id); if (ok !== false) return { id, was }; } catch (e) { console.warn('story ride', id, e.message); } }
    return null;
  };
  kit.rideNow = () => guard(() => kit.motors?.current ?? null);

  kit.go = (spot, { r = 9, text, sub, car, foot, slow, keep, leash = 1, ...o } = {}) => {
    if (text) goals(text, sub); const s = spot.spot || spot, first = !goes++; kit.mark(spot, { r: min(r, 7), ...o }); const start = kit.far(spot); let lost = 0, best = start, told = false, kept = start;
    return kit.until(dt => {
      const d = kit.far(spot); best = min(best, d); if (keep && d < kept - 200 && d > 60 && G.me.car && abs(G.me.speed) > 5) { const p = G.here(kit.mine()), q = G.city.world.nearestRoadPoint(p.x, p.z); if (q && q.dist < (q.width || 7) / 2 - .5) { kept = d; keep.spot = kit.mine(); keep.yaw = G.me.yaw - p.turn; } } if (foot && text && told !== (G.me.car && d < r + 12)) { told = !told; goals(text, told ? 'Stop and get out of the car' : sub); } if (foot && G.me.car && d < r + 12) kit.ui?.alight?.();
      if (leash && d > best + 420 * leash) { lost += dt; if (lost > 2 && lost < 2.1 + dt) kit.bark('fitzy', ['Wrong way! Unless this is a shortcut. It is not a shortcut.', 'Uh. The thing is BEHIND us, Mack.', 'You know where we are? Because I don\'t.'], 5); if (lost > 40) kit.fail('You wandered off. In Boston we call that "a detour".'); } else lost = max(0, lost - dt);
      if (d < r && (!car || G.me.car) && (!foot || !G.me.car) && (!slow || abs(G.me.speed) < slow)) { unmark(); kit.sfx('coin', { vol: .5 }); return true; }
    }, { kind: 'go', spot: s, thing: spot, r, car, foot, first, keep: !!keep });
  };
  kit.use = async (spot, label, { r = 3.2, text, sub, ...o } = {}) => {
    if (text) goals(text, sub); kit.mark(spot, { r: 2, ...o }); let done = false; const b = kit.button('use', { label, run: () => { done = true; }, when: () => kit.far(spot) < r });
    await kit.until(() => done, { kind: 'use', spot: spot.spot || spot, thing: spot, r, press: () => b.press() }); b.off(); unmark();
  };
  kit.lose = async (text, { level = 2, crime = 'story' } = {}) => {
    goals(text, 'Break their line of sight'); const law = kit.law; law?.hold?.(false);
    if (law?.crime) { guard(() => law.crime(crime, kit.mine(), { level })); let t = 0; await kit.until(dt => (t += dt) > 3 && !law.level, { kind: 'lose', done: () => law.clear?.() }); law.hold?.(true); return; }
    const cops = [18, 30].map(d => kit.car(['police'], kit.behind(d), G.me.yaw)); cops.forEach(c => { c.siren?.(true); c.chase({ aggression: .4 }); }); let t = 0;
    await kit.until(dt => (t = cops.every(c => kit.far(c) > 110) ? t + dt : 0) > 4, { kind: 'lose', done: () => cops.forEach(c => c.stop()) }); kit.free(cops);
  };

  let bumped = 0; const hits = new Set();
  kit.onHit = fn => { hits.add(fn); return () => hits.delete(fn); };
  function bumps(dt) { const c = G.session?.car; bumped -= dt; if (!c || !G.me.car) return; const v = c.lastImpactSpeed || 0; if (c.collided > 1 && bumped <= 0 && v > 2) { bumped = .7; for (const f of hits) guard(() => f(v)); } }
  kit.clearHits = () => hits.clear();

  kit.ram = (car, { hits: need = 3, speed = 4, text, sub, onHit, reach = 5.4 } = {}) => {
    if (text) goals(text, sub); kit.mark(car, { r: 4, ring: false, icon: 'target', colour: '#ff4a3d', route: true }); let n = 0, rest = 0; const was = car.hp;
    return kit.until(dt => {
      rest -= dt; const d = kit.far(car), a = G.me, p = h(car), y = (car.yaw || 0) + p.turn, vx = sin(a.yaw) * a.speed - sin(y) * (car.speed || 0), vz = -cos(a.yaw) * a.speed + cos(y) * (car.speed || 0), shut = d > .1 ? (vx * (p.x - a.x) + vz * (p.z - a.z)) / d : 0;
      if (rest <= 0 && a.car && d < reach && (shut > speed || car.struck)) { car.struck = false; rest = 1.3; n++; kit.sfx('crash', { at: car.spot }); onHit?.(n, car); kit.meter('ram', { label: 'Damage', value: n / need, tone: 'bad' }); }
      if (n >= need || car.hp != null && was > 0 && car.hp <= 0) { kit.meter('ram', null); unmark(); return true; }
    }, { kind: 'ram', thing: car, force: () => { n++; rest = .2; onHit?.(n, car); } });
  };

  function sees(from, yaw, range, half) {
    const a = h(from), dx = G.me.x - a.x, dz = G.me.z - a.z, d = hypot(dx, dz); if (d > range) return 0; if (abs(near(atan2(dx, -dz) - yaw - a.turn)) > half && d > 1.6) return 0; if (home()) return house.seen(from) ? 1 - .6 * d / range : 0;
    const w = G.city.world; for (let s = 1; s < d; s += 1) if (w.buildingAt(a.x + dx * s / d, a.z + dz * s / d)) return 0; return 1 - .6 * d / range;
  }
  kit.sneak = (guards, { range = 11, half = .62, rate = .9, calm = .22, label = 'Suspicion', excuse, know, why = 'Spotted. Subtle, you are not.' } = {}) => {
    let v = 0; const cones = guards.map(() => kit.own(props.sector(range, half)));
    kit.meter('sneak', { label, value: 0, tone: 'bad' }); let t = 0;
    const off = kit.each(dt => {
      let seen = 0; guards.forEach((g, i) => { const p = h(g), mind = know ? know(g) : 1, k = g.down || !mind ? 0 : sees(g, g.yaw || 0, range, half) * (know ? mind : abs(G.me.speed) > 2.6 ? 1.7 : 1); seen = max(seen, k); cones[i].mesh.visible = !g.down && mind > 0; cones[i].set(p.x, kit.floor(p.x, p.z), p.z, (g.yaw || 0) + p.turn, k); });
      const ex = excuse ? excuse() : 0; v = clamp(v + (seen > 0 ? seen * rate * (kit.ease || 1) * (1 - ex) : -calm) * dt, 0, 1); if ((t += dt) > .1) { t = 0; kit.meter('sneak', { label, value: v, tone: v > .6 ? 'bad' : 'warn' }); }
      if (v >= 1 && !bot) { off(); kit.fail(why, 'goon'); }
    });
    return { get value() { return v; }, set value(n) { v = n; }, off() { off(); kit.free(cones); kit.meter('sneak', null); } };
  };
  kit.patrol = (a, points, { speed = 1.1, rest = 1.6 } = {}) => { let i = 0, on = true; const run = broken, step = async () => { while (on && run === broken && !ended && !a.down) { i = (i + 1) % points.length; await Promise.race([a.to(points[i], { speed }), new Promise(r => setTimeout(r, 30000))]); if (!on || run !== broken) return; let t = rest; await new Promise(ok => waits.add({ test: dt => (t -= dt) <= 0, ok, no: ok })); } }; step().catch(() => {}); return { stop() { on = false; } }; };

  const strike = kit.strike = (a, n = 34, push = 2) => guard(() => { const p = h(a), dx = p.x - G.me.x, dz = p.z - G.me.z, l = hypot(dx, dz) || 1; a.hurtBy ? a.hurtBy(n, dx / l, dz / l, { push }) : a.hit(n / 100); });
  kit.brawl = async (list, { text = 'Fight!', sub, gun } = {}) => {
    goals(text, sub); if (!bot && kit.ease > 0) for (const a of list) if (a.hp > 0) a.hp = Math.round(a.hp * clamp(kit.ease, .75, 1.3)); for (const a of list) guard(() => kit.cast?.brawl?.(a, gun ? { gun: true } : { fists: true })); const own = !kit.cast?.punch && !kit.cast?.fists;
    const close = () => list.filter(a => !a.down && a.hp > 0).sort((a, b) => kit.far(a) - kit.far(b))[0], hit = () => { const a = close(); if (!a || kit.far(a) > 2.8) return; kit.sfx('punch'); strike(a, 34); };
    const b = own ? kit.button('punch', { label: 'Punch', run: hit, cool: .35, when: () => { const a = close(); return !!a && kit.far(a) < 2.8; } }) : null; let shown = null;
    await kit.until(() => { const a = close(); if (a && G.me.car && kit.far(a) < 16) kit.ui?.alight?.(); if (a !== shown) { shown = a; if (a) kit.mark(a, { r: 1.4, ring: false, icon: 'target', colour: '#ff4a3d', route: false }); } return !a; }, { kind: 'brawl', list, hit: a => strike(a, 9999) });
    b?.off(); unmark();
  };

  kit.pose = G.me;
  kit.update = dt => {
    follow(dt); undress(dt); props.update(dt); stand.update(dt); kit.cut.update(dt); bumps(dt);
    for (const t of [...ticks]) if (ticks.has(t)) { try { t.fn(dt); } catch (e) { ticks.delete(t); console.error('story tick', e); } }
    for (const w of [...waits]) if (waits.has(w)) { let v; try { v = w.test(dt); } catch (e) { waits.delete(w); w.no(e); continue; } if (v) { waits.delete(w); w.ok(v); } }
  };
  kit.idle = () => !waits.size;
  kit.S = kit.cut.S; kit.round = round;
  return kit;
}

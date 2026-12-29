import { createKit } from './law-kit.js';
import { createUnits } from './law-units.js';
import { createAir } from './law-air.js';
import { createScenes } from './law-scenes.js';
import { LINES, WHAT, CALLS, HUSHED, pick } from './law-words.js';

const { sin, cos, atan2, hypot, abs, min, max, floor, random, PI } = Math;
const RULES = {
  steal: { add: 1, cap: 2.6, see: 34, hear: 0 }, stealcop: { add: 2, cap: 4, see: 60, hear: 20 }, assault: { add: .6, cap: 2.8, see: 26, hear: 5 }, brawl: { add: .3, cap: 1.4, see: 22, hear: 5 }, coffee: { add: .4, cap: 1.9, see: 22, hear: 4 },
  hitrun: { add: .7, cap: 3.3, see: 40, hear: 12 }, gun: { add: .5, cap: 3.2, see: 45, hear: 95, quick: true }, shot: { add: 1, cap: 4.2, see: 50, hear: 95, quick: true }, boom: { add: 1.5, cap: 4.4, see: 90, hear: 170, quick: true },
  cop: { add: .8, cap: 4.4, see: 60, hear: 30, quick: true }, copdown: { add: 1, cap: 5, see: 60, hear: 30, quick: true }, wreck: { add: .8, cap: 5, see: 90, hear: 170, quick: true }, ram: { add: .3, cap: 3.6, see: 60, hear: 30, first: 1 },
  crash: { add: .15, cap: 1.6, see: 26, hear: 0 }, smash: { add: .1, cap: 1.2, see: 20, hear: 0 }, speeding: { add: 1, cap: 1, see: 0, hear: 0 }, dui: { add: 1, cap: 1.4, see: 30, hear: 0 }, run: { add: 1, cap: 2.4, see: 0, hear: 0 }, bribe: { add: .6, cap: 3.5, see: 0, hear: 0 }, horn: { add: .34, cap: 1.1, see: 0, hear: 0 }, story: { add: 1, cap: 5, see: 40, hear: 20 },
};
const HIDE = [0, 7, 11, 16, 22, 30], TELL = [null, 'one', 'two', 'three', 'four', 'five'];

export function create(G) {
  const kit = createKit(G), save = G.keep('law', { busts: 0, hurts: 0, escapes: 0, bribes: 0, tickets: 0, bribed: 0, best: 0 });
  const ui = () => G.mods.ui, sound = (n, o) => G.mods.sound?.play?.(n, o);
  let heat = 0, held = false, frozen = false, hp = 100, safe = 0, hitAt = -99, clock = 0, look = 0, call = null, arrest = 0, hide = 0, tune = '', armedAt = -99, shots = 0, shotFolk = 0, hits = 0, radioAt = 0, radioRank = 0, suit = 0, ride = '', stopT = 0, noted = 0, flag = null, honked = 0;
  const law = { level: 0, phase: 'calm', last: null, seenAt: -99, radius: 45, at: null, known: '', record: new Map(), lines: {}, save, get held() { return held; }, get armed() { return clock - armedAt < 25 || law.level >= 5; } };

  const mine = () => G.there(G.me.x, G.me.z), awake = () => !held && !scenes.on && G.busy !== 'cut' && (!ui()?.screen || ui().screen === 'play');
  law.easy = v => v * [.6, 1, 1.35][ui()?.difficulty ?? 1];
  law.price = () => [0, 20, 60, 140, 300, 600][law.level] || 20;
  law.stat = k => { save[k] = (save[k] || 0) + 1; G.dirty(); };

  law.radio = (name, rank = 1, o = {}) => {
    if (G.busy === 'cut' || held || ui()?.talking && rank < 4 || clock < radioAt && rank <= radioRank) return; const list = Array.isArray(name) ? name : LINES[name]; if (!list) return;
    const text = pick(list).replace(/@/g, o.street || kit.street()).replace(/%/g, o.what || 'somebody').replace(/^./, c => c.toUpperCase()), secs = !ui()?.talking && G.mods.sound?.speak?.(text, { who: name === 'duggan' ? 'duggan' : 'cop' }) || 0, ms = max(1700 + text.length * 42, secs * 1000 + 400); radioAt = clock + ms / 1000 + .8; radioRank = rank;
    ui()?.toast?.(text, { icon: 'radio', tone: 'info', ms, soft: true }); G.emit('radio', { text, name });
  };
  law.shout = (f, text) => { const who = f.kind === 'duggan' ? 'duggan' : 'cop'; if (G.mods.talk?.bark && G.mods.talk.say) { G.mods.talk.say(f.a, text, { who }); return; } if (f.d > 45) return; ui()?.toast?.((f.kind === 'duggan' ? 'Duggan: ' : '') + text, { icon: 'speech', ms: 2300, soft: true }); if (clock > radioAt - 1.5) G.mods.sound?.speak?.(text, { who }); G.emit('shout', { text, kind: f.kind }); };

  const units = createUnits(G, kit, law), air = createAir(G, kit, law), scenes = createScenes(G, kit, law, units);
  law.crime = crime; law.heal = heal; law.clear = clear; law.quiet = () => { air.stop(true); music(''); drop(); };
  law.grab = v => { arrest = min(1, arrest + v); };

  const outfit = () => (G.me.car ? 'car:' + (G.mods.motors?.current || '') : 'foot') + ':' + suit;
  function crowded() { const m = G.me; if (m.car || m.inside || m.speed > 2.2 || law.armed) return false; const list = G.life?.people?.list; let n = 0; if (list) for (const p of list) if (abs(p.x - m.x) < 5 && abs(p.z - m.z) < 5 && !p.body && ++n > 1) return true; return false; }
  law.spots = (x, z, h, range, wide = 1.4) => {
    const m = G.me; if (m.inside || !m.free) return false; const dx = m.x - x, dz = m.z - z, d = hypot(dx, dz); let far = range * (G.host.tod?.mode === 'night' ? .8 : 1);
    if (law.phase !== 'chase') far *= (law.known && law.known !== outfit() ? .34 : 1) * (hidden ? .3 : 1); else if (hidden) far *= .55; far = max(far, 5); if (d > far) return false;
    if (d > 7 && wide < PI) { const a = atan2(dx, -dz) - h; if (abs(atan2(sin(a), cos(a))) > wide) return false; } return kit.sight(x, z, m.x, m.z);
  };
  let hidden = false;

  function witness(p, rule, o) {
    if (o.cop) return { cop: true }; const see = rule.see * (G.host.tod?.mode === 'night' ? .65 : 1), hear = rule.hear, reach = max(see, hear); let best = null, score = 1e9, n = 0;
    const test = (w, x, z, h, type) => {
      const d = hypot(x - p.x, z - p.z); if (d > reach) return; let ok = d < hear; if (!ok && d < see) { const a = atan2(p.x - x, -(p.z - z)) - (h || 0); ok = (d < 5 || type === 'car' || abs(atan2(sin(a), cos(a))) < 1.75) && kit.sight(x, z, p.x, p.z); }
      if (!ok) return; n++; const s = type === 'cop' ? -1 : d + (d < 4 ? 6 : 0); if (s < score) { score = s; best = { who: w, type, d, cop: type === 'cop' }; }
    };
    for (const u of units.cars) if (u.role !== 'dead' && !u.car.gone) test(u.car, u.car.x, u.car.z, u.car.h, 'cop'); for (const f of units.feet) if (!f.down) test(f.a, f.a.x, f.a.z, f.a.h, 'cop');
    const m = G.me, folk = m.inside ? null : G.life?.people?.list; if (folk) for (const a of folk) if (!a.body && a !== o.victim) test(a, a.x, a.z, a.h, 'folk');
    for (const a of G.mods.cast?.actors || []) if (!a.law && !a.down && !a.body && !a.hidden && !a.hostile && a !== o.victim && !!a.indoors === !!m.inside && !a.friend) test(a, a.x, a.z, a.h, 'folk');
    if (!m.inside) for (const c of G.life?.traffic?.sim?.list || []) if (c.v < 14) test(c, c.x, c.z, c.h, 'car');
    if (best) best.n = n; return best;
  }

  function crime(kind, spot = null, o = {}) {
    const rule = RULES[kind] || RULES.story; if (o.level && !scenes.on) { held = false; charge(kind); seenNow(); raise(o.level, 5, kind, o.level); return true; }
    if (!awake() || !G.me.free) return false; const at = spot ? G.here(spot) : G.me, w = witness(at, rule, o) || (o.sure ? { who: at, type: 'victim', d: 0, n: 1 } : null); G.emit('crime', { kind, seen: !!w, cop: !!w?.cop, spot: spot || mine() }); if (!w) return false;
    if (w.cop) { charge(kind); seenNow(); raise(rule.first && heat < 1 ? rule.first : rule.add, rule.cap, kind); return true; }
    if (law.level && rule.quick) { charge(kind); raise(rule.add, rule.cap, kind); return true; }
    if (call) { call.list.push([kind, rule]); if (rule.quick) call.left = min(call.left, 1.2); return true; }
    const left = w.type === 'victim' ? 6 : rule.quick || w.n > 5 ? 1.8 : w.n > 2 ? 3 : 4.5; call = { ...w, list: [[kind, rule]], left, full: left, spot: spot || mine(), told: false }; if (rule.add > .2 && w.type === 'folk') { ui()?.toast?.(pick(CALLS), { icon: 'phone', tone: 'bad', ms: 2200 }); sound('phone', { at: G.there(w.who.x, w.who.z), vol: .6 }); } return true;
  }
  function charge(kind) { law.record.set(kind, (law.record.get(kind) || 0) + 1); }
  function seenNow() { law.last = mine(); law.seenAt = clock; law.known = outfit(); }

  function raise(add, cap, kind = 'story', least = 0) {
    if (frozen && !least) return; const was = law.level; if (heat < cap) heat = min(cap, heat + add); if (was && !least && heat >= was + 1) heat = clock - roseAt < 7 ? was + .99 : min(heat, was + 1.4); heat = min(5, max(heat, least)); law.level = floor(heat + 1e-4);
    if (law.level > was) { roseAt = clock; if (!was) { met = false; law.phase = 'chase'; law.last ||= mine(); law.seenAt = clock; law.known = outfit(); hide = 0; } save.best = max(save.best, law.level); G.dirty(); tell(); units.summon(!was); law.radio(TELL[law.level], 5, { what: WHAT[kind] || 'a situation' }); if (law.level >= 2) G.life?.people?.bang?.(G.me.x, G.me.z); }
  }
  function tell() { ui()?.stars?.(law.level); G.emit('stars', { n: law.level }); }

  function clear(silent = true) {
    const was = law.level; heat = 0; law.level = 0; law.phase = 'calm'; law.last = null; law.known = ''; law.record.clear(); arrest = hide = stopT = 0; law.radius = 45; drop(); music(''); ui()?.meter?.('arrest', null); ui()?.meter?.('hide', null); ui()?.prompt?.('bribe', null); offered = false;
    scenes.closeTicket(); air.stop(held); units.disperse(true); if (was) tell(); if (was && !silent) { save.escapes++; G.dirty(); }
  }
  function escape() { const n = law.level, paid = n >= 2 ? n * 40 : 0; clear(false); G.emit('escaped', { level: n, paid }); sound('pass', { vol: .7 }); law.radio('escaped', 6); if (paid) G.pay(paid, 'Clean getaway'); ui()?.toast?.(n > 1 ? 'You lost them. Walk normal.' : 'They got bored of you.', { icon: 'check', tone: 'good' }); }
  function hold(v = true) { if (held === !!v) return; held = !!v; if (held) { clear(true); units.purge(); air.stop(true); } }
  function freeze(v = true) { frozen = !!v; }
  function set(n, o = {}) { n = max(0, min(5, floor(n))); if (!n) { clear(true); return; } held = false; if (n < law.level) { heat = law.level = n; tell(); return; } if (n === law.level) return; law.last = mine(); raise(0, 5, o.kind || 'story', n); }
  function disguise(why = 'swap') { suit++; if (law.phase === 'search') { hide += 3; law.radio('swap', 2); } G.emit('disguise', { why }); }

  function drop() { call = null; if (flag) flag.visible = false; ui()?.prompt?.('hush', null); hush = false; }
  let hush = false, met = false, roseAt = -99;
  function caller(dt) {
    if (!call) return; call.left -= dt; const w = call.who, ped = call.type === 'folk', gone = ped && (w.body || w.down), x = w.x, z = w.z;
    if (gone) { G.emit('silenced', {}); drop(); return; }
    if (ped) {
      if (!flag) { const c = ui()?.map?.stamp?.('phone', '#c4171f'); const map = c ? new G.T.CanvasTexture(c) : null; if (map) { map.colorSpace = G.T.SRGBColorSpace; (c.wait ||= []).push(() => { map.needsUpdate = true; }); } flag = new G.T.Sprite(new G.T.SpriteMaterial({ map, color: map ? '#fff' : '#ff3322', depthTest: false, transparent: true, fog: false })); flag.name = 'Witness'; flag.renderOrder = 8; G.scene.add(flag); }
      flag.visible = true; flag.position.set(x, (w.y ?? G.ground(x, z)) + 2.25 + .08 * sin(clock * 9), z); const d = hypot(x - G.camera.position.x, z - G.camera.position.z); flag.scale.setScalar(max(.42, min(2.6, d * .05)));
      const close = !G.me.car && hypot(x - G.me.x, z - G.me.z) < 3.4; if (close !== hush) { hush = close; ui()?.prompt?.('hush', close ? { label: 'Hush money $25', icon: 'cash', near: .2, run: () => { if (!call || !G.spend(25, 'Hush money')) return; ui()?.toast?.(pick(HUSHED), { icon: 'speech', tone: 'good', soft: true }); G.emit('hushed', {}); drop(); } } : null); } if (close) call.left += dt * .7;
    }
    if (call.left <= 0) { const { list, spot } = call; drop(); if (!awake()) return; if (!law.last || law.phase !== 'chase') { law.last = spot; } const fresh = !law.level; for (const [kind, rule] of list) { charge(kind); raise(rule.add, rule.cap, kind); } if (fresh && law.level) { law.seenAt = clock; } else if (law.level && G.dist(spot) < 60) law.last = spot; }
  }

  function heal(v = 1) { hp = min(100, v <= 1 ? max(hp, v * 100) : hp + v); safe = clock + 1.6; ui()?.health?.(hp / 100); }
  function hurt({ by, amount = 0 } = {}) {
    if (scenes.on || G.busy === 'cut' || clock < safe || !amount) return; const n = law.easy(amount <= 1 && amount % 1 ? amount * 100 : amount) * (G.me.car && by !== 'boom' ? .6 : 1); hp = max(0, hp - n); hitAt = clock; ui()?.health?.(hp / 100);
    if (n > 5 && !G.me.car) ui()?.flash?.('#b3202a55'); if (hp <= 0) scenes.wasted(typeof by === 'string' ? by : by?.def?.name || 'somebody');
  }

  function music(name) { if (name === tune) return; if (!name || !G.busy) G.mods.sound?.music?.(name || null); tune = name; }
  let offered = false;
  function offers() {
    const f = units.feet.find(q => !q.down && !q.a.mind && q.d < 4.6 && q.kind !== 'duggan'), can = !!f && !scenes.ticket && !G.me.car && law.level > 0 && law.level < 5; if (can === offered) return; offered = can;
    ui()?.prompt?.('bribe', can ? { label: `Box of donuts $${law.price()}`, icon: 'donut', near: .4, run: () => { const g = units.feet.find(q => !q.down && q.d < 7) || f; scenes.bribe(g); } } : null);
  }

  function pursue(dt) {
    const m = G.me, seen = units.seen || air.sees; hidden = crowded(); if (law.at && !m.inside) law.at = null;
    if (seen) { if (law.phase === 'search') { law.phase = 'chase'; law.radio('seen', 3); G.emit('spotted', {}); hide = 0; ui()?.meter?.('hide', null); } seenNow(); if (!frozen && law.level >= 2) { heat = max(heat, min(law.level === 2 ? 3 : heat, heat + dt * .013)); if (floor(heat + 1e-4) > law.level) raise(0, 5, 'story'); } }
    const lag = clock - law.seenAt; if (seen) met = true;
    if (law.phase === 'chase' && !seen && (m.inside || lag > (met ? 2.6 : law.level > 1 || m.car ? 14 : law.last && G.dist(law.last) > 40 ? 5 : 34))) { law.phase = 'search'; hide = 0; law.radius = law.last && G.dist(law.last) > 60 ? 70 : 42; law.radio(m.inside ? 'indoors' : 'lost', 3); G.emit('hidden', {}); }
    if (law.phase === 'search') {
      law.radius = min(150, law.radius + dt * 4.2); const out = law.last ? G.dist(law.last) > law.radius : true, other = law.known !== outfit(), close = units.near(99) < 16; let k = 1; if (m.inside) k = 1.7; else { if (out) k += .6; if (hidden) k += .5; if (other) k += .6; if (close) k *= .5; if (m.car && abs(m.speed) > 22) k *= .7; }
      if (!frozen) hide += dt * k; const need = HIDE[law.level] * (.8 + .2 * law.easy(1)); if (noted <= 0) { ui()?.meter?.('hide', { label: m.inside ? 'Hiding inside' : other ? 'New look, who dis' : hidden ? 'Blending in' : out ? 'Out of the circle' : 'Lying low', value: hide / need, tone: 'good' }); if (random() < .012) law.radio('search', 1); } if (hide >= need) { escape(); return; }
    }
    if (law.level >= 4 && law.phase !== 'calm' && !m.inside) air.start();
    if (law.level === 1 && law.phase === 'chase' && !scenes.ticket) {
      const u = units.cars.find(q => q.role === 'chase' && q.near < 13 && q.sees), f = units.feet.find(q => !q.down && q.d < 1.9 && !q.guard); if (m.car && u) { stopT = abs(m.speed) < 1.2 ? stopT + dt : stopT > 0 ? 0 : stopT - dt; if (stopT > .8) { stopT = 0; scenes.pullOver(u); } else if (stopT < -16) { stopT = 0; raise(1, 2, 'run'); charge('run'); } } else if (!m.car && f && m.speed < 3) scenes.pullOver(f); else if (!m.car) stopT = 0;
    }
    if (law.level >= 2) {
      let v = 0; if (!m.inside && law.phase === 'chase') { if (m.car) { const box = units.cars.filter(u => u.role !== 'dead' && u.role !== 'leave' && u.near < 8.5).length, foot = units.feet.filter(f => !f.down && !f.a.body && f.d < 3.2).length; if (abs(m.speed) < (box ? 3.2 : 1.5) && (box || foot) && !G.mods.motors?.wrecked) v = .2 + .08 * box + .12 * foot; } else { const n = units.feet.filter(f => !f.down && !f.a.body && !f.a.mind && !(f.puffed > 0) && f.d < (f.horse && f.a.mount_ ? 2.6 : 1.7)).length; if (n) v = (.42 + .2 * (n - 1)) * (m.speed > 2.6 ? .5 : 1) * (G.mods.cast?.player?.fighting ? .5 : 1); } }
      arrest = max(0, min(1, arrest + (v ? law.easy(v) : -.7) * dt)); if (arrest > .02) ui()?.meter?.('arrest', { label: m.car ? 'Boxed in' : 'Getting cuffed', value: arrest, tone: 'bad' }); else ui()?.meter?.('arrest', null); if (arrest >= 1) { arrest = 0; scenes.bust(units.feet.filter(f => !f.down).sort((a, b) => a.d - b.d)[0]); return; }
    } else if (arrest) { arrest = 0; ui()?.meter?.('arrest', null); }
    offers(); music(law.level < 2 ? '' : law.phase === 'chase' ? 'chase' : 'tension');
  }

  function notice() {
    const guns = G.host.guns?.stats, folk = G.life?.people?.stats, m = G.me; if (guns) { if (guns.shots !== shots) { const n = guns.shots - shots; shots = guns.shots; if (n > 0) { armedAt = clock; crime('gun'); } } if (guns.people !== shotFolk) { if (guns.people > shotFolk) crime('shot'); shotFolk = guns.people; } }
    if (folk) { if (folk.hits > hits && m.car && abs(m.speed) > 2.5 && G.life.people.list.some(a => a.body && hypot(a.x - m.x, a.z - m.z) < 9)) crime('hitrun'); hits = folk.hits; }
    const now = outfit(); if (now !== ride) { ride = now; if (law.phase === 'search') { law.radio('swap', 2); } else if (law.phase === 'chase' && clock - law.seenAt < 1.5) law.known = now; }
    if (!law.level && m.car && abs(m.speed) > 5 && !G.busy && G.mods.places?.shops?.night?.level > 1) { for (const u of units.cars) if (u.role === 'beat' && u.near < 40 && u.sees) { crime('dui', null, { cop: true }); break; } }
    if (!law.level && m.car && abs(m.speed) > 24) { for (const u of units.cars) if (u.role === 'beat' && u.near < 34 && u.sees) { crime('speeding', null, { cop: true }); break; } }
  }

  function update(dt) {
    clock += dt; if (!law.lines.set) { law.lines.set = true; ui()?.health?.(hp / 100); } units.timber(dt);
    if (hp < 100 && clock - hitAt > 6 && !scenes.on) { hp = min(100, hp + dt * (law.level ? 3.5 : 9)); if ((noted -= dt) < 0) ui()?.health?.(hp / 100); }
    caller(dt); noted = noted <= 0 ? .2 : noted - dt; if (!scenes.on) { if ((look -= dt) < 0) { look = .16; notice(); } units.manage(dt); if (law.level && !held) { if (G.busy !== 'cut') pursue(dt); } else if (heat && !frozen) heat = max(0, heat - dt * .03); scenes.update(); } air.update(dt);
  }

  function draw(g, put, mid, R, scale) {
    if (!law.level) { for (const u of units.cars) if (u.role === 'beat' && u.near < 120) dot(u.car, '#2f6dff', 3.4); return; } g.save(); g.beginPath(); g.arc(mid, mid, R, 0, 7); g.clip(); const blink = clock * 2.6 % 1 < .5;
    if (law.phase === 'search' && law.last) { const [x, y] = put(law.last), r = law.radius * scale; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = blink ? '#2f6dff40' : '#e8391d3a'; g.fill(); g.lineWidth = 2; g.strokeStyle = blink ? '#2f6dff' : '#e8391d'; g.stroke(); }
    function dot(o, ink, r) { const [x, y] = put(G.there(o.x, o.z)); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = ink; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.stroke(); return [x, y]; }
    units.cars.forEach((u, i) => { if (u.role === 'dead' || u.role === 'leave') return; if (law.phase === 'search') { const s = Math.sin, c = Math.cos, [x, y] = put(G.there(u.car.x, u.car.z)), a = G.there(u.car.x + s(u.car.h - .55) * 34, u.car.z - c(u.car.h - .55) * 34), b = G.there(u.car.x + s(u.car.h + .55) * 34, u.car.z - c(u.car.h + .55) * 34), [p, q] = put(a), [v, w] = put(b); g.beginPath(); g.moveTo(x, y); g.lineTo(p, q); g.lineTo(v, w); g.closePath(); g.fillStyle = '#ffe27a88'; g.fill(); } dot(u.car, blink === !!(i & 1) ? '#2f6dff' : '#e8391d', 4.6); }); units.feet.forEach(f => { if (!f.down) dot(f.a, f.kind === 'duggan' ? '#ffb31f' : '#2f6dff', 3.4); }); g.restore();
  }

  G.on('hurt', hurt);
  G.on('steal', e => { if (/police|statie|wagon/.test(e.kind)) crime('stealcop', e.spot); else crime('steal', e.spot, { sure: !!e.occupied }); });
  G.on('struck', ({ actor, ped, beast, by, down }) => { if (beast || actor && by !== 'you' && by !== 'car' && by !== 'gun') return; if (actor?.law) { crime(down ? 'copdown' : 'cop', actor.spot, { cop: true }); actor.law.angry = true; if (!down && by === 'you' && !actor.mind && !actor.mount_ && actor.law.kind !== 'parking') G.mods.cast?.brawl?.(actor, { fists: true, cash: 0, power: 7 }); return; } if (by === 'car') { if (G.me.car) crime('hitrun', actor?.spot, { victim: actor }); return; } if (by === 'gun') return; crime(actor?.hostile ? 'brawl' : 'assault', actor?.spot || (ped && G.there(ped.x, ped.z)), { victim: actor || ped }); });
  G.on('boom', ({ by, spot }) => { if (by === 'you') crime('boom', spot); });
  G.on('crash', ({ force }) => { if (force > 7) crime('crash'); });
  G.on('smash', ({ kind, spot }) => { if (kind !== 'sawhorse') crime('smash', spot); });
  G.on('horn', ({ on }) => { if (!on || clock < honked) return; const u = units.cars.find(q => q.near < 18 && q.role === 'beat'); if (u) { honked = clock + 2; law.radio('horn', 4); crime('horn', null, { cop: true }); } });
  const coat = () => { const c = G.mods.garage?.lot?.().find(q => q.id === G.mods.motors?.current); return c ? c.id + ':' + (c.kit?.paint ?? '') : ''; }; let sprayed = '';
  G.on('look', () => { if (G.stats && clock > 2) disguise('clothes'); }); G.on('garage', ({ open }) => { if (open) sprayed = coat(); else if (coat() !== sprayed) disguise('paint'); }); G.on('heal', ({ amount }) => { if (amount > 1) heal(amount); });
  G.on('enter', () => { law.at = law.at || law.last; }); G.on('play', () => ui()?.health?.(hp / 100));
  G.on('explore', () => { clear(true); units.purge(); air.stop(true); });

  return {
    crime, clear: () => clear(true), hold, freeze, set, disguise, heal, bribe: () => scenes.bribe(null), draw, update, rules: RULES, save, units, air, scenes,
    get level() { return law.level; }, get heat() { return heat; }, get phase() { return law.phase; }, get last() { return law.last; }, get radius() { return law.radius; }, get held() { return held; }, get frozen() { return frozen; }, get health() { return hp / 100; }, set health(v) { hp = max(0, min(100, v * 100)); ui()?.health?.(hp / 100); }, get arrest() { return arrest; }, get call() { return call; }, get hide() { return hide; }, get record() { return Object.fromEntries(law.record); },
    hurt: (amount, by = 'you') => hurt({ by, amount }), bust: () => scenes.bust(null), debug: { law, kit, units, air, get hidden() { return hidden; } },
  };
}

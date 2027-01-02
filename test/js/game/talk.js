import { LINES } from './talk-lines.js';
import { WILD, suits } from './talk-cast.js';
import { createVoice } from './talk-voice.js';
import { createBubbles } from './talk-bubble.js';
import { createStage } from './talk-stage.js';
import { CLIPS } from './talk-clips.js';

const { hypot, min, max, random, sin, cos, abs, atan2, PI } = Math, REST = 1200, PHONE = 1;
const RANK = { gun: 5, shout: 5, hit: 4, dhit: 4, stolen: 4, bump: 3, nearmiss: 3, crash: 3, sidewalk: 3, dhorn: 3, dcut: 3, horn: 3, corner: 3, cop: 2, goose: 2, stare: 2, dblock: 2, win: 2, lose: 2, naked: 2, scene: 2 };
const QUIET = { gun: 4, hit: 3, bump: 5, nearmiss: 7, crash: 9, sidewalk: 9, dhorn: 4, horn: 4, dcut: 13, dhit: 6, dblock: 16, stare: 26, cop: 22, goose: 25, naked: 30, drunk: 8, high: 8, win: 12, lose: 12, stolen: 8 };
const LOUD = new Set(['gun', 'shout', 'hit', 'dhit', 'stolen', 'bump', 'nearmiss', 'crash', 'sidewalk', 'dhorn', 'dcut', 'horn', 'dblock', 'dpass', 'names', 'venue', 'win', 'naked']);
const WHERE = { eastcambridge: 'kendall', northeastern: 'college' }, CAMPUS = new Set(['kendall', 'northeastern', 'fenway', 'eastcambridge', 'backbay', 'cambridgeport']), SIGHTS = new Set(['common', 'northend', 'backbay', 'charlestown', 'civic', 'beacon']);
const SILLY = new Set(['track', 'nun', 'runner', 'paint', 'night', 'gold']), HATS = /lobster|traffic|donut|shark|tricorn|cowboy|chef/;
const LINGER = .8, BREATH = .4;
const ang = a => atan2(sin(a), cos(a)), any = a => a[random() * a.length | 0];

export function create(G) {
  const cfg = G.keep('talk', { on: true, voices: true, bubbles: true }), told = G.keep('wild', { n: {} }), voice = createVoice(G, cfg), bubbles = createBubbles(G, cfg);
  const by = new Map(), said = new Map(), rested = new Map(), tired = new WeakMap(), fell = new WeakSet(), ducked = new WeakSet(), drivers = new WeakMap(), log = [];
  for (const l of LINES) { const line = { key: l[0], tag: l[1], turns: l[2].map((t, i) => ({ cls: t[0], text: t[1], clip: t[2] || CLIPS[l[0] + '.' + i] || null, voice: t[3] || '' })) }; (by.get(line.tag) || by.set(line.tag, []).get(line.tag)).push(line); }
  for (const l of WILD) (by.get(l.tag) || by.set(l.tag, []).get(l.tag)).push(l);
  let now = null, ahead = 1, next = 6, gap = 0, shots = 0, speed = 0, gaze = null, gazeT = 0, stood = 0, curb = 0, stuck = 0, wanted = 0, beat = 0, silly = false, box = null, hear = 1, sound = 0, scene = false, other = 0, ours = 0; const spot = { x: 0, y: 0, z: 0 };

  let capped = -99; const REPLY = new Set(['horn', 'dhorn', 'bump']), heard = () => voice.allowed() && voice.awake;
  function room(tag) {
    const U = G.mods.ui; if (!cfg.bubbles || !U?.chatty && (RANK[tag] || 1) < 4) return false; if (document.body.classList.contains('armed') || (U?.heat || 0) >= 2 || (U?.secondsLeft ?? 99) < 20) return false;
    return REPLY.has(tag) || abs(G.me.speed) < 17.9 && G.time - capped > (heard() ? 8 : 5);
  }
  const replying = () => !!G.mods.ui?.replying;
  const people = () => G.life?.people?.list || [], cars = () => G.life?.traffic?.list || [];
  const isPerson = o => o && o.does !== undefined && o.fig !== undefined, isCar = o => o && o.hl !== undefined && o.hw !== undefined;
  const classOf = name => ({ m2: 'o', f3: 'n' })[name] || (name?.[0] === 'f' ? 'w' : name ? 'm' : '');

  function mouth(o) {
    if (isPerson(o)) return { o, person: true, cls: classOf(o.F?.name), fit: o.F?.name, at: p => { p.x = o.x; p.z = o.z; p.y = o.y + (o.F?.height || 1.75) * (o.size || 1) * (o.body ? .35 : 1) + (o.high || 0) + .05; }, there: () => o.on };
    if (isCar(o)) { let d = drivers.get(o); if (!d) drivers.set(o, d = random() < .5 ? 'm' : random() < .7 ? 'w' : 'o'); return { o, cls: d, at: p => { p.x = o.x; p.z = o.z; p.y = (o.y ?? G.ground(o.x, o.z)) + 1.75; }, there: () => cars().includes(o) }; }
    if (o?.spot && o.x !== undefined) return { o, cls: o.kind === 'beast' ? '' : classOf(o.F?.name || o.def?.fig), fit: o.F?.name, at: p => { p.x = o.x; p.z = o.z; p.y = o.y + (o.height || 1.75) * (o.body ? .4 : 1) + .2; }, there: () => !o.freed };
    if (o?.k) return { o, cls: '', at: p => { const h = G.here(o); p.x = h.x; p.z = h.z; p.y = G.ground(h.x, h.z) + (o.y || 2.5); }, there: () => true };
    return null;
  }

  const able = (l, fit) => !l.wild || suits(fit, l.turns[0].voice) && (voice.here(l.turns[0].clip) || void voice.need(l.turns[0].clip));
  function fresh(tag, cls, fit, need = 1) {
    const all = by.get(tag); if (!all) return [];
    const open = all.filter(l => l.tag !== 'pair' && (!cls || l.turns[0].cls === cls) && !(G.time - said.get(l.key) < REST) && able(l, fit)); if (open.length < need || !fit) return open;
    const match = open.filter(l => !l.turns[0].voice || suits(fit, l.turns[0].voice)); return match.length ? match : open;
  }
  const times = l => told.n[l.key] || 0;
  function pick(tag, who) {
    const list = fresh(tag, who.cls, who.fit), one = any(list); if (!one?.wild) return one;
    const wild = list.filter(l => l.wild), least = min(...wild.map(times)); return any(wild.filter(l => times(l) === least));
  }
  const rest = (tag, s = QUIET[tag] || 0) => rested.set(tag, G.time + s), ready = tag => !(rested.get(tag) > G.time);
  const story = () => scene || G.busy === 'cut' || !!(box ||= document.getElementById('g-say')) && !box.hidden || other > 0 && other < 14 && ours <= 0;
  const quiet = () => !cfg.on || story() || !!(G.mods.chaos?.kit?.scene || G.mods.chaos?.kit?.says) || (G.mods.ui?.screen || 'play') !== 'play';

  function start(line, mouths, { why = line.tag, behind = false, near = false, always = false, from = 0 } = {}) {
    const cap = near ? cfg.bubbles && (always || !!G.mods.ui?.chatty && !document.body.classList.contains('armed')) && (G.mods.ui?.secondsLeft ?? 99) > 20 : room(line.tag); if (!cap && !heard()) return null; if (now) stop(.06); said.set(line.key, G.time);
    now = { line, mouths, why, cap, always, behind, turn: from - 1, t: 0, bubble: null, clip: null, rank: max(line.wild ? 2 : 1, RANK[line.tag] || 1), kind: behind ? 'far' : LOUD.has(line.tag) ? 'loud' : '', rate: line.wild || line.tag === 'corner' ? 1 : .965 + random() * .07, p: { x: 0, y: 0, z: 0 } };
    for (const m of mouths) if (m.o && typeof m.o === 'object') tired.set(m.o, G.time);
    turn(); return line.key;
  }
  function turn() {
    const n = now; n.turn++; if (n.turn >= n.line.turns.length) return stop(0, true);
    const t = n.line.turns[n.turn], who = n.mouths[n.turn % n.mouths.length]; n.who = who; bubbles.hide(n.bubble); who.at(n.p);
    n.clip = voice.play(t.clip, { rate: n.rate * (!n.line.wild && n.mouths.length > 1 && n.turn % 2 ? 1.02 : 1), behind: n.behind, loud: LOUD.has(n.line.tag) ? 1.25 : 1 });
    let how = n.clip ? 'clip' : 'caption', secs = 0; if (t.aloud && voice.allowed() && G.mods.sound?.speak) { ours = 1.5 + t.text.length * .08; secs = G.mods.sound.speak(t.text, { who: t.aloud }) || 0; ours = max(ours, secs + .4); how = secs ? 'recorded' : 'browser'; }
    n.bubble = n.cap ? bubbles.show(t.text, t.cues) : null; if (n.bubble) capped = G.time; n.t = max(n.clip ? t.clip[3] / 100 / n.rate + .22 : .9, !(t.cues && n.clip) && n.bubble?.secs || 0, secs && secs + .3); if (n.line.wild) n.t += !n.line.turns[n.turn + 1] ? LINGER : n.line.turns[n.turn + 1].text.startsWith('...') ? BREATH : 0; n.long = n.t; if (n.line.turns[n.turn + 1]) voice.warm(n.line.turns[n.turn + 1].clip);
    if (who.person && !who.o.body) {
      const a = who.o, to = n.mouths.length > 1 ? n.mouths[(n.turn + 1) % 2].o : G.me; a.say = n.t; a.tel = n.line.tag === 'phone'; if (n.line.wild && n.mouths.length < 2) { a.tell = n.t; if (a.mate) a.mate.tell = n.t; } if (!a.tel) { a.lookTo = -max(-1, min(1, ang(atan2(to.x - a.x, -(to.z - a.z)) - a.h))); a.lookIn = n.t; }
    } else if (who.o?.staged) { for (const m of n.mouths) if (m.o !== who.o) m.o.play('idle'); who.o.play(n.turn && n.turn % 3 === 0 ? 'argue' : 'talk'); } else if (who.o?.play && who.o.busy === false) who.o.play('talk');
    follow(); log.push({ t: +G.time.toFixed(1), key: n.line.key, turn: n.turn, why: n.why, who: who.person ? who.fit : isCar(who.o) ? 'driver' : who.o?.who || 'spot', voice: t.voice, text: t.text, how, d: +hypot(n.p.x - G.me.x, n.p.z - G.me.z).toFixed(1), gain: +hear.toFixed(2), pan: +sound.toFixed(2), s: +n.t.toFixed(2) }); if (log.length > 300) log.shift();
  }
  function follow() {
    const n = now, p = n.p; n.who.at(p); const dx = p.x - G.me.x, dz = p.z - G.me.z, d = hypot(dx, dz), e = G.camera.matrixWorld.elements, k = max(1, hypot(p.x - e[12], p.z - e[14]));
    const full = n.line.wild || n.line.tag === 'corner' ? 16 : 7; hear = min(1, full / (full + max(0, d - 3))) * max(0, 1 - d / 60); sound = max(-.85, min(.85, ((p.x - e[12]) * e[0] + (p.z - e[14]) * e[2]) / k));
    n.clip?.place(hear, sound); if (n.bubble) { capped = G.time; if (d > (n.always ? 30 : 20) || !n.always && ((G.mods.ui?.heat || 0) >= 2 || document.body.classList.contains('armed'))) { bubbles.hide(n.bubble); n.bubble = null; } else bubbles.move(n.bubble, p.x, p.y, p.z); } return d;
  }
  function stop(fade = .15, done = false) {
    const n = now; if (!n) return; now = null; if (n.line.wild && !n.line.when) { if (done) { told.n[n.line.key] = times(n.line) + 1; G.dirty(); } else said.set(n.line.key, G.time - REST + 240); } if (!done) { n.clip?.stop(fade); stage.cut(n.line, n.turn); } bubbles.hide(n.bubble); for (const m of n.mouths) if (m.person) { m.o.say = m.o.tell = 0; m.o.tel = false; if (m.o.mate) m.o.mate.tell = 0; } else if (m.o?.staged && !m.o.freed) m.o.play('idle'); gap = n.rank > 2 ? .9 : 2.2; next = max(next, 13 + random() * 9);
  }

  function bark(target, tag = 'pass', o = {}) {
    if (quiet()) return null; const who = mouth(target), rank = RANK[tag] || 1; if (!who) return null; who.at(spot); if (hypot(spot.x - G.me.x, spot.z - G.me.z) > 42) return null;
    if (now && (now.rank >= rank || now.t > now.long - .5 && rank < 4) || !o.force && gap > 0 && rank < 3) return null;
    if (tag === 'phone' && who.person && who.o.item !== PHONE) return null;
    const line = pick(tag, who); if (!line) return null;
    if (QUIET[tag]) rest(tag); return start(line, [who], { why: o.why || tag, behind: !!o.behind });
  }

  function say(target, text, { who = 'cop', why = 'shout' } = {}) {
    if (quiet()) return null; const m = mouth(target); if (!m) return null; m.at(spot); if (hypot(spot.x - G.me.x, spot.z - G.me.z) > 45 || now && now.rank > 4) return null;
    return start({ key: 'say:' + text, tag: 'shout', turns: [{ cls: m.cls, text, clip: null, voice: '', aloud: who }] }, [m], { why });
  }

  const awake = a => a.on && !a.body && !(a.fear > 0) && a.does !== undefined, off = o => !(G.time - tired.get(o) < 45);
  const toward = (o, reach = 0) => { const dx = o.x - G.me.x, dz = o.z - G.me.z, d = hypot(dx, dz) || 1; return { d, f: (dx * sin(G.me.yaw) - dz * cos(G.me.yaw)) / d }; };
  function near(reach, test = awake, ahead = -1) { let best = null, least = reach; for (const a of people()) { if (!test(a)) continue; const { d, f } = toward(a); if (d < least && f > ahead) { least = d; best = a; } } return best; }
  function driver(reach, ahead = -1, test) { let best = null, least = reach; for (const c of cars()) { if (test && !test(c)) continue; const { d, f } = toward(c); if (d < least && f > ahead) { least = d; best = c; } } return best; }

  function mood() {
    const k = WHERE[G.district] || G.district, bag = [['pass', 1], [k, by.has(k) ? .95 : 0]], cash = G.cash;
    if (abs(G.me.speed) < (G.me.car ? 2 : 4.5)) bag.push(['wild', 3]);
    if (G.host.tod?.night > .5) bag.push(['night', .55]); if (SIGHTS.has(G.district)) bag.push(['tourist', .22]); if (CAMPUS.has(G.district)) bag.push(['college', .24]);
    if (G.raining) bag.push(['rain', .8]); if (cash > 25000) bag.push(['rich', .3]); else if (cash < 15) bag.push(['broke', .3]); if (silly) bag.push(['naked', .6]); if (G.stats.played > 240) bag.push(['names', .09]); if (wanted) bag.push(['cop', .5]); const night = G.mods.places?.shops?.night; if (night?.level > 1) bag.push(['drunk', .9]); else if (night?.high > 0) bag.push(['high', .8]);
    return bag;
  }
  function remark(a, why) {
    const who = mouth(a), bag = mood(); while (bag.length) { let r = random() * bag.reduce((s, b) => s + b[1], 0), i = bag.findIndex(b => (r -= b[1]) <= 0); if (i < 0) i = 0; const [tag] = bag.splice(i, 1)[0], line = tag === 'wild' && a.near > 16 ? null : pick(tag, who); if (line) return start(line, [who], { why }); }
    return null;
  }
  function pair(list) {
    for (const a of list) {
      const b = a.mate; if (!b || !awake(b) || !b.on || hypot(a.x - b.x, a.z - b.z) > 3.2) continue; const A = mouth(a), B = mouth(b), key = stage.pair(a, b, A, B); if (key) return key; const open = (by.get('pair') || []).filter(l => !(G.time - said.get(l.key) < REST));
      const fits = (l, p, q) => l.turns[0].cls === p.cls && l.turns[1].cls === q.cls, one = open.filter(l => fits(l, A, B)), two = open.filter(l => fits(l, B, A)), line = any([...one, ...two]); if (!line) continue;
      return start(line, one.includes(line) ? [A, B] : [B, A], { why: 'overheard argument' });
    }
    return null;
  }
  function doorway() {
    const list = [...(G.mods.places?.list || []), ...(G.host.inside?.PLACES || [])]; let best = null, least = 15;
    for (const p of list) { if (!p.doors || p.id === 'library' || p.id === 'viewboston') continue; for (const d of Object.values(p.doors)) { if (d.x === undefined) continue; const spot = { k: d.home || p.home, x: d.x, z: d.z, y: 2.7 }, m = G.dist(spot); if (m < least && m > 2.5) { least = m; best = spot; } } } return best;
  }

  const fitted = who => WILD.filter(l => suits(who.fit, l.turns[0].voice)), within = a => { if (!awake(a) || !off(a) || a.does > 1) return false; const { d, f } = toward(a); a.near = d; return d > 1.6 && d < 21 && f > (G.me.car ? 0 : .15) && a.seen !== false; };
  function fetchAhead(dt) {
    if ((ahead -= dt) > 0) return; ahead = 1; if (G.me.car || !voice.allowed()) return;
    for (const a of people().filter(within).sort((a, b) => a.near - b.near).slice(0, 6)) { const l = fitted(mouth(a)).find(l => !times(l) && !voice.here(l.turns[0].clip)); if (l) return void voice.need(l.turns[0].clip); }
  }
  function unheard(list) {
    for (const a of list) {
      if (a.near > 16) break; const who = mouth(a), open = (a.item === PHONE ? ['phone', 'wild'] : ['wild']).flatMap(tag => fresh(tag, who.cls, who.fit).filter(l => l.wild && !times(l)));
      if (open.length) return start(any(open), [who], { why: 'a story you have not heard' });
    }
    return null;
  }

  function stroll() {
    const car = G.me.car; if (car && abs(G.me.speed) > 11) return false;
    const grumble = () => { const c = driver(car ? 17 : 15, car ? -.3 : .1, o => off(o) && abs(o.v) < 6 && o.mode === 0); return !!c && !!bark(c, 'dpass', { why: 'driver muttering' }); }; if (random() < (car ? .6 : .14) && grumble()) return true;
    const list = people().filter(within).sort((a, b) => a.near - b.near); if (!car) { if (abs(G.me.speed) < 4.5 && (Object.keys(told.n).length < 6 || random() < .6) && unheard(list)) return true; const door = random() < .45 && doorway(); if (door && bark(door, 'venue', { why: 'drifting out of a door', behind: true })) return true; }
    if (!list.length) return random() < .3 && grumble(); const roll = random();
    if (roll < .75 && pair(list.filter(a => a.mate && a.near < 12))) return true;
    if (roll < .8) { const a = list.find(o => o.item === PHONE && o.near < 11 && (o.does === 1 || (G.me.x - o.x) * sin(o.h) - (G.me.z - o.z) * cos(o.h) > 0)); if (a && bark(a, 'phone', { why: 'overheard phone call' })) return true; }
    return !!remark(any(list.slice(0, 4)), car ? 'as you drive by' : 'as you pass');
  }

  function watch(dt) {
    const me = G.me, car = me.car, v = abs(me.speed), list = people(), s = G.session?.car;
    const fired = G.host.guns?.stats?.shots || 0; if (fired !== shots) { const more = fired > shots; shots = fired; if (more) stage.shot(); if (more && ready('gun')) { rest('gun', .8); G.after(.35, () => { const a = near(28, o => o.on && !o.body); if (a) bark(a, 'gun', { why: 'you fired a gun' }); }); } }
    let close = null, least = 9, front = null, best = .93;
    for (const a of list) {
      const dx = a.x - me.x, dz = a.z - me.z, d = abs(dx) + abs(dz); if (d > 34) continue; const real = hypot(dx, dz);
      if (a.body) { if (!fell.has(a)) { fell.add(a); if (real < 20 && ready('hit')) { rest('hit', 1.2); G.after(car ? 1.1 : .8, () => { if (a.on) bark(a, 'hit', { why: 'you knocked them down' }); }); } } continue; }
      fell.delete(a); if (!a.on) continue;
      if (a.does === 2) { if (!ducked.has(a)) { ducked.add(a); if (car && v > 5 && real < 9 && ready('nearmiss')) { rest('nearmiss'); G.after(.4, () => bark(a, 'nearmiss', { why: 'you nearly ran them over' })); } } } else ducked.delete(a);
      if (!car && real < least) { least = real; close = a; } if (!car && real < 3.4 && real > .5) { const f = (dx * sin(me.yaw) - dz * cos(me.yaw)) / real; if (f > best) { best = f; front = a; } }
    }
    if (!car && close && least < .56 && v > .7 && ready('bump') && off(close)) { bark(close, 'bump', { why: 'you bumped them' }); }
    stood = v < .25 && !car ? stood + dt : 0; if (front && front === gaze && stood > 1.5) { if ((gazeT += dt) > 2.6 && ready('stare') && off(front)) { gazeT = 0; bark(front, 'stare', { why: 'you stared at them' }); } } else { gaze = front; gazeT = 0; }
    if (!car || !s) { speed = 0; stuck = curb = 0; return; }
    const fast = hypot(s.vx, s.vy || 0), lost = speed - fast; speed = fast; if (lost > 3.6 && dt < .12) crashed(lost);
    if (v > 2.6 && ready('sidewalk')) { const h = G.city.world.pavementY(me.x, me.z); curb = h > .07 && h < .4 ? curb + dt : 0; if (curb > .55) { const a = near(20); if (a) { bark(a, 'sidewalk', { why: 'you drove on the pavement' }); curb = 0; } } }
    if ((beat -= dt) > 0) return; beat = .2; let behind = null;
    for (const c of cars()) {
      const dx = me.x - c.x, dz = me.z - c.z; if (abs(dx) + abs(dz) > 18) continue; const f = dx * sin(c.h) - dz * cos(c.h), l = abs(dx * cos(c.h) + dz * sin(c.h));
      if (f > 3 && f < 12 && l < 2.4) { if (c.brake && c.v > 2 && v > 3.5 && ready('dcut') && off(c)) bark(c, 'dcut', { why: 'you cut them off' }); if (v < .6 && abs(c.v) < .5 && !c.mode) behind = c; }
    }
    stuck = behind ? stuck + .2 : 0; if (stuck > 3.6 && ready('dblock')) { stuck = 0; bark(behind, 'dblock', { why: 'you are blocking them' }); }
  }
  function crashed(force) {
    if (!ready('crash') && !ready('dhit')) return; const c = driver(8.5, -1, o => o.mode === 1 || o.mode === 3 || o.hazard);
    if (c && ready('dhit')) { rest('dhit', 2); G.after(.7, () => bark(c, 'dhit', { why: 'you hit their car' })); } else if (ready('crash')) { rest('crash', 2); G.after(.8, () => { const a = near(27); if (a) bark(a, 'crash', { why: 'you crashed (' + force.toFixed(0) + ')' }); }); }
  }

  const stage = createStage(G, { start, mouth, voice, silly: e => SILLY.has(e?.outfit) || HATS.test(e?.hat || '') });
  const soon = (s, tag, reach, why) => G.after(s, () => { if (!G.me.inside) { const a = near(reach); if (a) bark(a, tag, { why }); } });
  G.on('horn', e => { if (!e?.on) return; G.after(.35, () => { const c = driver(24, .2), a = near(20, awake, -.2), dc = c ? toward(c).d : 99, da = a ? toward(a).d + 3 : 99; if (!(dc < da && bark(c, 'dhorn', { why: 'you honked' })) && a) bark(a, 'horn', { why: 'you honked' }); }); });
  G.on('crash', e => { if ((e?.force || 0) > 5) crashed(e.force); });
  G.on('nearmiss', () => { const c = driver(14); if (c && ready('dcut')) G.after(.2, () => bark(c, 'dcut', { why: 'near miss' })); });
  G.on('wreck', () => soon(1.6, 'crash', 30, 'you wrecked the car'));
  G.on('steal', e => { if (!e?.occupied) soon(1.6, 'stolen', 26, 'you took a parked car'); });
  G.on('stars', e => { const n = e?.n || 0; if (n > wanted) soon(3, 'cop', 24, 'the police are after you'); wanted = n; });
  G.on('struck', e => { if (e?.ped && !e.ped.body) bark(e.ped, 'bump', { why: 'you hit them' }); if (e?.beast?.who === 'goose') soon(1.2, 'goose', 20, 'you fought a goose'); });
  G.on('story', e => { if (e?.state === 'pass') soon(5, 'win', 22, 'mission passed'); if (e?.state === 'fail') soon(4, 'lose', 22, 'mission failed'); });
  G.on('look', e => { silly = SILLY.has(e?.outfit) || HATS.test(e?.hat || ''); if (silly) soon(6, 'naked', 14, 'your outfit'); });
  G.on('home', ({ move }) => {
    shots = G.host.guns?.stats?.shots || 0; if (!now) return;
    for (const m of now.mouths) { if (!m.person) continue; const o = m.o, [x, z] = move(o.x, o.z), twin = people().find(a => a.on && a.fig === o.fig && hypot(a.x - x, a.z - z) < 1.6); if (!twin) return stop(.2); twin.say = o.say; twin.tel = o.tel; twin.tell = o.tell; Object.assign(m, mouth(twin)); }
    if (isCar(now.who.o)) stop(.2);
  });
  G.on('cut', e => { scene = !!e?.on; if (scene) stop(.1); });
  G.on('settings', () => { if (!voice.allowed()) voice.hush(); });
  for (const e of ['quit', 'explore']) G.on(e, () => stop(.1));

  return {
    bark, say, pick, log, cfg, lines: by, voice, get now() { return now && { key: now.line.key, tag: now.line.tag, turn: now.turn, why: now.why, rank: now.rank }; }, hush: () => stop(.12), overhear: () => stroll(), said, stage, mouth, start, quiet,
    update(dt) {
      if (!cfg.on) { if (now) stop(); return; } if (G.mods.ui && G.mods.ui.screen !== 'play') { if (now) stop(.1); return; } voice.load(); ours = max(0, ours - dt); other = G.mods.sound?.talking ? other + dt : 0; const hush = quiet(); stage.update(dt, !hush && gap <= 0 && !G.mods.chaos?.kit?.says && !replying(), !!now); if (hush) { if (now) stop(.12); next = max(next, 7); return; }
      gap = max(0, gap - dt); next -= dt;
      if (now) { const d = follow(), n = now; if (!n.who.there() || d > 42 || n.who.person && n.who.o.body && n.line.tag !== 'hit' || n.mouths.length > 1 && n.mouths.some(m => m.o.body || m.o.down || m.o.fear > 0) || n.rank < 3 && n.who.person && n.who.o.fear > 0 && n.line.tag !== 'cop') stop(.1); else if ((n.t -= dt) <= 0) turn(); }
      if (G.me.inside || !G.me.free) { if (now && !now.forced && now.who.person) stop(.1); return; }
      watch(dt); fetchAhead(dt);
      if (!now && next <= 0 && gap <= 0 && !stage.near && !replying()) next = stroll() ? 13 + random() * 9 : 1.4;
    },
  };
}

import { courseOf, districtOf, STEP } from './hustle-lay.js';
import { IDEAL, ON } from './hustle-times.js';

const { min, max, hypot, abs, round, floor, random } = Math;
export const ROUTES = [
  { id: 'fenway', name: 'Lap of Lansdowne', sub: 'Once around the ballpark. Mind the sausage carts.', where: 'Fenway' },
  { id: 'dot', name: 'Dot Ave Drag', sub: 'Short, loud, and somebody\'s uncle is watching.', where: 'Dorchester' },
  { id: 'bunker', name: 'Whites of Their Headlights', sub: 'Up Bunker Hill, down Bunker Hill. History!', where: 'Charlestown' },
  { id: 'storrow', name: 'Storrowed Time', sub: 'Flat out by the river. No trucks. Seriously.', where: 'Storrow Drive' },
  { id: 'north', name: 'The Cannoli Run', sub: 'Waterfront to the Garden. Leave the sedan.', where: 'North End' },
  { id: 'kendall', name: 'Nerd Loop', sub: 'Everyone you pass holds a patent.', where: 'Kendall' },
  { id: 'smoots', name: '364 Smoots', sub: 'Over the bridge, into the Back Bay.', where: 'Cambridge to Back Bay' },
  { id: 'seaport', name: 'Glass Condo Grand Prix', sub: 'Nobody lives here. Full send.', where: 'Seaport' },
  { id: 'comm', name: 'Comm Ave Commute', sub: 'Kenmore to the brownstones. No blinkers.', where: 'Kenmore to Back Bay' },
  { id: 'southend', name: 'Brownstone Brawl', sub: 'Wake up every dog in the South End.', where: 'South End' },
  { id: 'beacon', name: 'Old Money Mile', sub: 'Over the Hill and round the Common.', where: 'Beacon Hill' },
];
const RIVALS = [
  { name: 'Big Deb', kind: 'pickup', paint: 0xb3262b, skill: 1.02, says: ['Learn to drive, ya mook!', 'That\'s a DEB pass!'], cry: ['I got a plow and I will USE it!', 'Lucky! LUCKY!'] },
  { name: 'Vinny Two-Spots', kind: 'sedan', paint: 0x1d62c4, skill: 1, says: ['I\'m parked here! And here!', 'Nice blinker, kid!'], cry: ['That was my lane! Both of them!', 'My cousin\'s a judge!'] },
  { name: 'A Guy From Quincy', kind: 'hatch', paint: 0xe3b01b, skill: .97, says: ['I took the train here! Kidding!', 'Quincy! QUINCY!'], cry: ['You\'d never do that in Quincy!', 'I got kids in here!'] },
  { name: 'Frosty Lies', kind: 'icecream', paint: 0xf3a6c0, skill: .94, says: ['Get a cone, loser!', 'Ding ding, coming through!'], cry: ['My sprinkles! You animal!', 'No cone for you!'] },
  { name: 'Todd From Biotech', kind: 'suv', paint: 0xd8dde0, skill: 1.01, says: ['It\'s a lease!', 'I\'m disrupting this lane!'], cry: ['I\'m circling back on you!', 'That\'s going in the retro!'] },
  { name: 'Uncle Paulie', kind: 'taxi', paint: 0xf2c21b, skill: 1.03, says: ['I know a shortcut! This is it!', 'Meter\'s running!'], cry: ['That\'s a surcharge!', 'I drove your mother home once!'] },
];
const ORD = ['1st', '2nd', '3rd', '4th'], PLACE = ['gold', 'silver', 'bronze', ''], RANKED = { gold: 3, silver: 2, bronze: 1 };
const PACE = [17.5, 20.5, 23.5];
export const face = t => `${floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

export function createRaces(G, { marks, count, record, prizes, board }) {
  const save = G.keep('races', { best: {} }), ui = () => G.mods.ui, sound = (n, o) => G.mods.sound?.play?.(n, o), byId = id => ROUTES.find(r => r.id === id);
  let now = null, gates = null, big = null, away = 0, stuck = 0, offered = null, look = 0, starts = null;
  const best = id => save.best[id] ||= {};
  const times = id => { const t = IDEAL[id]; return { gold: t * 1.1, silver: t * 1.28, bronze: t * 1.6 }; };

  function show(text, cls = '') { big ||= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'hs-count' })); big.className = ''; if (!text) { big.hidden = true; return; } big.hidden = false; big.textContent = text; void big.offsetWidth; big.className = 'on ' + cls; }
  const seat = (x, z, h) => { const s = G.session; if (!s) return; Object.assign(s.car, { vx: 0, vy: 0, yawRate: 0 }); s.adopt(x, z, h); s.snapChase?.(); };

  async function start(id, mode = 'race', { quick = false } = {}) {
    const R = byId(id); if (!R || now || !G.claim('race')) return false;
    const c = courseOf(G, id), U = ui(), run = now = { id, R, mode, quick, c, state: 'load', t: 0, gate: 0, i: 0, rivals: [], place: 1, splits: [], hits: 0, over: null, late: 0 };
    G.mods.law?.hold?.(true); U?.phone?.close?.(); G.held = true;
    try {
      await U?.fade?.(true, .3); const p = c.pts[0], q = c.pts[1], k = c.start, [x, z] = G.convert('common', k, p.e, p.s), [x1, z1] = G.convert('common', k, q.e, q.s);
      await G.teleport({ k, x, z }, Math.atan2(x1 - x, -(z1 - z))); if (now !== run) return false; if (!G.me.car) await G.host.enterDrive(); if (now !== run) return false;
      c.build(); place(run, 3); G.mods.motors?.repair?.(); await G.mods.motors?.ready; if (now !== run) return false;
      if (mode === 'race') grid(run);
      gates ||= [marks.gate(), marks.gate()]; aim(run); marks.chevrons().set(c, 3); U?.objective?.(R.name, { sub: mode === 'race' ? 'Beat these three idiots' : `Gold: ${face(times(id).gold)}` }); U?.map?.route?.(null);
      await G.wait(.35); await U?.fade?.(false, .35); G.mods.sound?.music?.('chase');
      for (const n of [3, 2, 1]) { if (now !== run) return false; show(n); sound('tick', { rate: .8 }); await G.wait(.75); }
      if (now !== run) return false; show('GO!', 'go'); sound('horn', { vol: .7 }); G.after(.8, () => show(''));
      G.held = false; run.state = 'run'; run.t = 0; U?.timer?.(0, { up: true }); for (const r of run.rivals) go(run, r); G.emit('race', { id, mode, state: 'start' }); return true;
    } catch (e) { console.error('race', e); stop('broke'); return false; }
  }
  function place(run, i) { const p = run.c.path; seat(p.X[i], p.Z[i], run.c.head(i)); run.i = i; }
  function grid(run) {
    const pool = [...RIVALS].sort(() => random() - .5).slice(0, 3), p = run.c;
    pool.forEach((who, n) => {
      const lane = [-.6, .6, 0][n], path = p.lay(lane), i = 5 + n * 3, h = p.head(i), spot = G.there(path.X[i], path.Z[i]);
      const car = G.mods.motors?.spawn?.(who.kind, { spot, yaw: h, paint: who.paint, speed: 0 }); if (!car) return; car.stop?.(); car.keep = true;
      run.rivals.push({ who, car, lane, path, i, done: 0, still: 0, name: who.name, ahead: true });
    });
  }
  function go(run, r) { const p = r.path, e = G.there(p.X[p.n - 1], p.Z[p.n - 1]); r.car.follow([e], { speed: () => pace(run, r), lat: 9, legal: false, tough: true }).catch?.(() => {}); r.car.path = p; }
  function pace(run, r) {
    if (r.done) return 9; const total = run.c.end - run.c.from, gap = (r.i - run.i) * STEP, late = r.i / total > .85 ? .5 : 1, base = PACE[ui()?.difficulty ?? 1] * r.who.skill * (run.t < 4 ? .8 : 1);
    const k = gap > 0 ? max(.5, 1 - gap / 180) : min(1.3, 1 - gap / 340); return base * (1 + (k - 1) * late);
  }
  function aim(run) { const g = run.c.gates; gates[0].set(g[run.gate], true); gates[1].set(g[run.gate + 1], false); const a = g[run.gate]; if (a) ui()?.map?.mark?.('race', { spot: G.there(a.x, a.z), icon: 'flag', colour: '#ffb400', label: a.last ? 'Finish' : 'Checkpoint', big: true }); if (a) ui()?.map?.route?.(G.there(a.x, a.z)); }
  function goal(run) {
    const left = run.c.gates.length - run.gate, t = run.mode === 'race' ? `${ORD[run.place - 1]} of ${run.rivals.length + 1}` : 'Time trial', s = left > 1 ? `Checkpoint ${run.gate + 1} of ${run.c.gates.length}` : 'Last one. Floor it.';
    if (t + s !== run.said) { run.said = t + s; ui()?.objective?.(t, { sub: s }); }
  }
  function update(dt) {
    if (!now) { offers(dt); return; }
    const run = now, c = run.c; if (run.state !== 'run') return;
    run.t += dt; const { x, z } = G.me, next = c.gates[run.gate]; run.i = c.find(x, z, run.i - 6, min(next.i + 8, run.i + 40)); const d = hypot(next.x - x, next.z - z);
    marks.chevrons().set(c, run.i);
    for (const r of run.rivals) {
      const p = r.path; if (r.done && r.i >= p.n - 3) continue; if (r.car.gone || r.car.wrecked) { if (!r.out) { r.out = true; ui()?.toast?.(`${r.name} is out. Tragic.`, { icon: 'car', soft: true }); } continue; }
      if (r.car.job === 'follow' && r.car.path !== p) r.car.path = p; const was = r.i; r.i = p.i; if (r.i > (r.peak ?? -1) || r.i < was - 12) { r.peak = r.i; r.still = 0; } else r.still += dt;
      if (r.still > 4 || p.off > 22) unstick(run, r); if (!r.done && r.i >= c.end * p.n / c.n) { r.done = run.t; run.late++; }
    }
    const was = run.place; run.place = 1 + run.rivals.filter(r => !r.out && (r.done ? true : r.i / r.path.n > run.i / c.n)).length;
    if (run.mode === 'race' && run.t > 4 && was !== run.place) { const up = run.place < was; const gap = q => q.i / q.path.n - run.i / c.n, r = run.rivals.filter(q => !q.out && !q.done && (up ? gap(q) < 0 : gap(q) > 0)).sort((a, b) => abs(gap(a)) - abs(gap(b)))[0]; if (r && G.time - (run.spoke || 0) > 5) { run.spoke = G.time; const list = up ? r.who.cry : r.who.says; ui()?.toast?.(`${r.name}: "${list[floor(random() * list.length)]}"`, { icon: 'speech', tone: up ? 'good' : 'bad', ms: 2600, soft: true }); } sound(up ? 'whoosh' : 'boo', { vol: .3 }); }
    if (d < 14 || run.i >= next.i && c.off < 16) pass(run);
    if (now !== run || run.state !== 'run') return; goal(run);
    away = G.me.car || run.saving ? 0 : away + dt; if (away > 12) { stop('walked'); return; }
    stuck = G.me.car && (abs(G.me.speed) < 1.2 || c.off > 30) && run.t > 3 ? stuck + dt : 0; ui()?.prompt?.('race-reset', stuck > 2.2 ? { label: 'Back on the road', key: 'KeyE', icon: 'road', run: () => rescue() } : null);
  }
  async function rescue(cost = 2, text = 'Two seconds for the tow.') {
    const run = now; if (!run || run.saving) return; if (!G.me.car) { run.saving = true; try { await G.host.enterDrive(); } finally { run.saving = false; } if (now !== run || !G.me.car) return; } if (cost > 2) G.mods.motors?.repair?.();
    const c = run.c, i = min(run.i, c.gates[run.gate].i - 2); place(run, max(3, i)); run.t += cost; away = 0; stuck = 0; now.rescues = (now.rescues || 0) + 1; ui()?.prompt?.('race-reset', null); ui()?.toast?.(text, { icon: 'wrench' });
  }
  function unstick(run, r) {
    const p = r.path; let i = min(p.n - 4, p.i + 4); const x = p.X[i], z = p.Z[i]; r.still = 0; if (hypot(G.me.x - x, G.me.z - z) < 9) return;
    p.i = r.peak = i; Object.assign(r.car, { x, z, h: run.c.head(min(run.c.n - 2, i)), vx: 0, vz: 0, w: 0 }); r.resets = (r.resets || 0) + 1;
  }
  function pass(run) {
    const n = run.gate++; run.splits[n] = run.t; if (run.gate >= run.c.gates.length) return finish(run);
    const b = best(run.id)[run.mode === 'race' ? 'splits' : 'laps']; let more = ''; if (b?.[n]) { const q = run.t - b[n]; more = ` ${q > 0 ? '+' : '−'}${abs(q).toFixed(1)}`; }
    sound('coin', { rate: 1.3, vol: .5 }); ui()?.flash?.('rgba(255,190,40,.16)'); if (more) ui()?.toast?.(`Checkpoint${more}`, { icon: 'flag', tone: more.includes('+') ? 'bad' : 'good', ms: 1300, soft: true }); const M = G.mods.motors; if (M && M.tank != null) M.tank = M.tank + .12; aim(run); G.emit('checkpoint', { id: run.id, n: run.gate, of: run.c.gates.length, t: run.t });
  }
  function clean() { gates?.forEach(g => g.set(null)); marks.chevrons().set(null); const U = ui(); U?.timer?.(null); U?.objective?.(null); U?.map?.mark?.('race', null); U?.map?.route?.(null); U?.prompt?.('race-reset', null); show(''); G.held = false; stuck = away = 0; G.mods.sound?.music?.(null); G.mods.law?.hold?.(false); }
  async function finish(run) {
    run.state = 'done'; const b = best(run.id), race = run.mode === 'race', t = run.t, T_ = times(run.id), medal = race ? PLACE[run.place - 1] : t <= T_.gold ? 'gold' : t <= T_.silver ? 'silver' : t <= T_.bronze ? 'bronze' : '', key = race ? 'medal' : 'trial', slot = race ? 'time' : 'lap';
    const firstWin = medal === 'gold' && b[key] !== 'gold', beat = !b[slot] || t < b[slot]; if ((RANKED[medal] || 0) > (RANKED[b[key]] || 0)) b[key] = medal; if (beat) { b[slot] = +t.toFixed(2); b[race ? 'splits' : 'laps'] = run.splits.map(v => +v.toFixed(1)); } G.dirty();
    const pay = round((race ? [260, 140, 80, 25][run.place - 1] : { gold: 200, silver: 120, bronze: 60 }[medal] || 20) * (.7 + run.c.length / 4000) / 5) * 5 + (firstWin ? 250 : 0);
    clean(); if (G.mods.motors?.damage > .4) G.mods.motors.repair(); G.held = true; G.mods.sound?.music?.(medal ? 'victory' : null); sound(medal ? 'pass' : 'fail'); if (medal === 'gold') sound('cheer'); G.pay(pay, run.R.name); count('race', 1); if (medal === 'gold') { count('win', 1); record('wins', board.sum('win')); }
    G.after(.25, () => { G.held = false; });
    const out = { id: run.id, mode: run.mode, state: 'finish', place: race ? run.place : 0, time: +t.toFixed(2), medal, pay, rivals: run.rivals.map(r => ({ name: r.name, time: +r.done.toFixed(1), at: r.i / r.path.n, resets: r.resets || 0 })), rescues: run.rescues || 0 }; run.over = out; G.emit('race', out); if (medal) G.emit('medal', { id: 'race:' + run.id, medal, first: firstWin }); prizes.check();
    for (const r of run.rivals) { r.car.keep = false; r.car.stop?.(); G.after(9, () => r.car.gone || r.car.free?.()); }
    const line = race ? [['Won. They hate that.', 'The podium is a milk crate.', 'Nobody saw. You\'ll tell everyone.', 'Beaten by an ice cream truck, maybe.'][run.place - 1]][0] : medal ? 'The clock is a cop you can beat.' : 'My nana parks faster than that.';
    await (ui()?.banner?.(race ? `${ORD[run.place - 1]} place` : face(t), line, { tone: medal ? 'pass' : 'fail', medal, stats: [['Time', face(t)], [beat ? 'New best' : 'Your best', face(b[slot])], ['Pay', '$' + pay]], ms: 6000 }) ?? G.wait(1)); if (now !== run) return out;
    now = null; G.release('race'); again(run); return out;
  }
  async function again(run) {
    const next = ROUTES[(ROUTES.indexOf(run.R) + 1) % ROUTES.length], U = ui(); if (!U?.ask || !(run.quick || run.over.place > 1 || !run.over.medal)) return;
    const i = await U.ask(run.R.name, [{ label: 'Run it back', sub: `Your best: ${face(best(run.id)[run.mode === 'race' ? 'time' : 'lap'])}`, icon: 'flag' }, { label: `Next: ${next.name}`, sub: next.sub, icon: 'road' }, { label: 'Pick another', sub: `${gold()} of ${ROUTES.length} golds`, icon: 'trophy' }], { close: 'I\'m good' });
    if (i === 0) start(run.id, run.mode, { quick: run.quick }); else if (i === 1) start(next.id, run.mode, { quick: run.quick }); else if (i === 2) menu(run.quick);
  }
  function stop(why = 'quit') {
    const run = now; if (!run) return; now = null; clean(); for (const r of run.rivals) { r.car.keep = false; r.car.free?.(); } G.release('race'); G.emit('race', { id: run.id, mode: run.mode, state: 'quit', why }); ui()?.fade?.(false, .2);
    if (why !== 'home') ui()?.toast?.(why === 'walked' ? 'You can\'t win on foot. Race over.' : 'Race over. We\'ll say it was the car.', { icon: 'flag', tone: 'bad' });
  }
  const gold = () => ROUTES.filter(r => save.best[r.id]?.medal === 'gold').length;
  const badge = r => { const b = save.best[r.id]; return b?.time ? `${b.medal ? b.medal[0].toUpperCase() + b.medal.slice(1) : 'No medal'}, ${face(b.time)}` : r.sub; };
  async function menu(quick = false) {
    const U = ui(); if (!U?.ask || now) return; const open = ROUTES.find(r => save.best[r.id]?.medal !== 'gold') || ROUTES[0];
    const list = [open, ...ROUTES.filter(r => r !== open)], i = await U.ask('Street races', list.map(r => ({ label: r.name, sub: `${r.where}. ${badge(r)}`, icon: save.best[r.id]?.medal === 'gold' ? 'trophy' : 'flag' })), { close: 'Not today', sub: `${gold()} of ${ROUTES.length} golds` });
    if (i >= 0) return choose(list[i].id, quick);
  }
  async function choose(id, quick = false) {
    const U = ui(), r = byId(id), b = best(id), T_ = times(id); if (!U?.ask) return start(id, 'race', { quick }); if (G.busy) { U.toast?.('Finish what you started first.', { icon: 'flag' }); return; }
    const i = await U.ask(r.name, [{ label: 'Race three idiots', sub: b.time ? `Best ${face(b.time)}` : r.sub, icon: 'flag' }, { label: 'Time trial', sub: `Gold ${face(T_.gold)}${b.lap ? `, you ${face(b.lap)}` : ''}`, icon: 'trophy' }].slice(0, ON.trial ? 2 : 1), { close: 'Back out', sub: `${r.where}, ${(G.courseLength[id] / 1609).toFixed(1)} miles` });
    if (i >= 0) return start(id, i ? 'trial' : 'race', { quick });
  }
  function offers() {
    if (G.time < look) return; look = G.time + .4; const U = ui(); if (!U || U.screen !== 'play') return;
    if (!starts) { starts = ROUTES.map(r => { const c = courseOf(G, r.id), p = c.pts[0]; return { r, spot: { k: 'common', x: p.e, z: p.s }, k: c.start, ring: null }; }).filter(s => s.k); for (const s of starts) { const [x, z] = G.convert('common', s.k, s.spot.x, s.spot.z); s.spot = { k: s.k, x, z }; U.map?.mark?.('race:' + s.r.id, { spot: s.spot, icon: 'flag', colour: '#ffb400', label: s.r.name, sub: s.r.where }); } }
    let near = null; for (const s of starts) { const d = G.dist(s.spot); if (d < 380 && !G.busy) s.ring ||= marks.ring(s.spot, { r: 5, colour: '#ffb400' }); else if (s.ring) { s.ring.free(); s.ring = null; } if (d < 8 && !G.busy) near = s; }
    if (near !== offered) { offered = near; U.prompt?.('race', near ? { label: 'Race: ' + near.r.name, key: 'KeyE', icon: 'flag', run: () => choose(near.r.id) } : null); }
  }
  G.on('home', () => { if (!now) return; const c = now.c; c.build(); for (const r of now.rivals) { const was = r.path.n, i = r.path.i; r.path = c.lay(r.lane); r.path.i = r.peak = min(r.path.n - 1, round(i * r.path.n / was)); if (r.car.job === 'follow') r.car.path = r.path; } marks.chevrons().set(null); if (now.state === 'run') aim(now); });
  G.on('quit', () => stop('home'));
  const patch = () => now?.state === 'run' && rescue(4, 'Duct tape and prayer. Four seconds.');
  G.on('burning', () => { if (now?.state === 'run') G.after(.8, patch); });
  G.on('wreck', () => { if (now?.state === 'run') G.after(2.8, patch); });
  return { start, stop, menu, choose, update, routes: ROUTES, best, gold, times, get now() { return now; } };
}
